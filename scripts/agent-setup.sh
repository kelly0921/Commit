#!/usr/bin/env bash
# Credential-free setup: installs exactly what package-lock.json records.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "node $(node --version), npm $(npm --version)"
node -e '
if (Number(process.versions.node.split(".")[0]) < 24) {
  console.error("Commit needs Node.js 24 or newer; see docs/ai/workspace.md");
  process.exit(1);
}'
npm ci --include=dev --no-audit --no-fund
