import test from 'node:test';
import assert from 'node:assert/strict';
import { PayPalAdapter } from '../src/paypal.js';

test('official SDK adapter uses AUTHORIZE and forwards separate operation request IDs', async t => {
  t.mock.method(console, 'info', () => {});
  const adapter = new PayPalAdapter('fixture-public-id', 'fixture-secret');
  const internals = adapter as unknown as { orders: Record<string, (...args: unknown[]) => Promise<unknown>>; payments: Record<string, (...args: unknown[]) => Promise<unknown>> };
  const calls: { method: string; input: any }[] = [];
  const auth = { id: 'AUTH123', status: 'CREATED', amount: { value: '10.00', currencyCode: 'USD' } };
  const order = { id: 'ORDER123', status: 'CREATED', intent: 'AUTHORIZE', purchaseUnits: [{ amount: auth.amount, payments: { authorizations: [auth] } }] };
  const capture = { id: 'CAPTURE123', status: 'COMPLETED', amount: auth.amount };
  function response(method: string, resource: unknown) { return async (input: unknown) => { calls.push({ method, input }); return { result: resource, statusCode: 200, headers: { 'Paypal-Debug-Id': 'test-debug-id' } }; }; }
  internals.orders = { createOrder: response('createOrder', order), getOrder: response('getOrder', order), authorizeOrder: response('authorizeOrder', order) };
  internals.payments = { getAuthorizedPayment: response('getAuthorizedPayment', auth), captureAuthorizedPayment: response('captureAuthorizedPayment', capture),
    getCapturedPayment: response('getCapturedPayment', capture), voidPayment: response('voidPayment', null) };
  const created = await adapter.createAuthorizationOrder('local-id', 'create-request');
  assert.equal(created.resource.id, 'ORDER123'); assert.equal(created.debugId, 'test-debug-id');
  await adapter.getOrder('ORDER123'); await adapter.authorizeOrder('ORDER123', 'authorize-request');
  await adapter.getAuthorization('AUTH123'); await adapter.captureAuthorization('AUTH123', '10.00', 'capture-request');
  await adapter.getCapture('CAPTURE123'); assert.equal((await adapter.voidAuthorization('AUTH123', 'void-request')).resource, null);
  assert.equal(calls.find(call => call.method === 'createOrder')?.input.body.intent, 'AUTHORIZE');
  assert.equal(calls.find(call => call.method === 'createOrder')?.input.body.purchaseUnits[0].amount.value, '10.00');
  assert.equal(calls.find(call => call.method === 'authorizeOrder')?.input.paypalRequestId, 'authorize-request');
  assert.equal(calls.find(call => call.method === 'captureAuthorizedPayment')?.input.body.finalCapture, true);
  assert.equal(calls.find(call => call.method === 'captureAuthorizedPayment')?.input.paypalRequestId, 'capture-request');
  assert.equal(calls.find(call => call.method === 'voidPayment')?.input.paypalRequestId, 'void-request');
});
test('adapter never exposes raw transport errors containing secrets', async t => {
  const logs: string[] = []; t.mock.method(console, 'warn', (message: string) => { logs.push(message); });
  const adapter = new PayPalAdapter('fixture-public-id', 'fixture-secret');
  const internals = adapter as unknown as { orders: { getOrder: () => Promise<never> } };
  internals.orders = { getOrder: async () => { throw new Error('Authorization Bearer secret-token fixture-secret'); } };
  await assert.rejects(adapter.getOrder('ORDER123'), error => error instanceof Error && error.message === 'PAYPAL_NETWORK_OR_RESPONSE_ERROR');
  assert.doesNotMatch(logs.join('\n'), /secret-token|fixture-secret|Bearer/);
});
