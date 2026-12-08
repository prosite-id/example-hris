import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server.js';

let server;
let base;

before(async () => {
  server = createServer();
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections?.();
  server.close();
});

const post = (body) =>
  fetch(`${base}/api/calculate`, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });

test('API menghitung', async () => {
  const res = await post({ op: 'add', a: 1, b: 2 });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { result: 3 });
});

test('API menolak operand longgar', async () => {
  const res = await post({ op: 'add', a: null, b: '' });
  assert.equal(res.status, 400);
});

test('API menolak overflow', async () => {
  const res = await post({ op: 'multiply', a: 1e308, b: 10 });
  assert.equal(res.status, 400);
});

test('API body null dijawab 400 generik', async () => {
  const res = await post('null');
  assert.equal(res.status, 400);
  assert.doesNotMatch((await res.json()).error, /TypeError|null/);
});

test('API body JSON rusak dijawab 400', async () => {
  assert.equal((await post('{')).status, 400);
});

test('API body terlalu besar dijawab 413', async () => {
  const res = await post(JSON.stringify({ op: 'add', a: 1, b: 'x'.repeat(20000) }));
  assert.equal(res.status, 413);
});
