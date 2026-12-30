#!/usr/bin/env bash
# Credential-free checks: typecheck, release build, tests and a loopback serving check.
# Never reads .env and never calls PayPal or OpenAI.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

[ -d node_modules ] || { echo "Run scripts/agent-setup.sh first" >&2; exit 1; }
unset PAYPAL_CLIENT_ID PAYPAL_CLIENT_SECRET PAYPAL_MERCHANT_ID OPENAI_API_KEY \
  AG_STUDIO_LICENSE_KEY WEB_PUSH_VAPID_PUBLIC_KEY WEB_PUSH_VAPID_PRIVATE_KEY WEB_PUSH_CONTACT

npm run typecheck
node deploy/render/build.mjs
npm test

# GET requests only, against the built servers and a new temporary database.
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const directory = await mkdtemp(join(tmpdir(), 'commit-check-'));
const freePort = async () => {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  server.close();
  await once(server, 'close');
  return port;
};

async function check(entry, portName, routes) {
  const port = await freePort();
  const env = {
    AI_MODE: 'offline-demo',
    PAYPAL_ENVIRONMENT: 'sandbox',
    BIND_ADDRESS: '127.0.0.1',
    PRODUCT_DATABASE_PATH: join(directory, `${portName}.sqlite`),
    [portName]: String(port),
  };
  for (const name of ['PATH', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR'])
    if (process.env[name]) env[name] = process.env[name];
  const child = spawn(process.execPath, [entry], { env, stdio: ['ignore', 'ignore', 'inherit'] });
  const running = () => child.exitCode === null && child.signalCode === null;
  const get = (path) =>
    fetch(`http://127.0.0.1:${port}${path}`, { signal: AbortSignal.timeout(5_000) });
  try {
    for (let attempt = 0; ; attempt++) {
      assert.ok(running(), `${entry} exited early`);
      try { await get(routes[0][0]); break; }
      catch (error) { if (attempt === 100) throw error; await sleep(100); }
    }
    for (const [path, type] of routes) {
      const response = await get(path);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-type') ?? '', type, path);
      assert.ok((await response.text()).length > 0, `${path} is empty`);
      console.log(`ok ${path}`);
    }
    assert.equal((await get('/not-a-route')).status, 404, 'unknown route');
  } finally {
    if (running()) { const exited = once(child, 'exit'); child.kill(); await exited; }
  }
}

try {
  await check('dist/src/product/server.js', 'PRODUCT_PORT', [
    ['/group', /html/], ['/activity', /html/], ['/you', /html/],
    ['/app.js', /javascript/], ['/styles.css', /css/], ['/sw.js', /javascript/],
    ['/manifest.webmanifest', /json/], ['/api/session', /json/],
  ]);
  await check('dist/src/merchant/server.js', 'MERCHANT_PORT', [
    ['/merchant/group-demand', /html/], ['/merchant.js', /javascript/],
    ['/merchant.css', /css/], ['/api/merchant/session', /json/],
  ]);
} finally {
  await rm(directory, { recursive: true, force: true, maxRetries: 5 });
}
JS
echo "agent-check passed"
