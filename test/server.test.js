import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server.js';

let server;
let base;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
});

const post = (body) =>
  fetch(`${base}/api/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });

test('API menghitung dengan benar', async () => {
  const res = await post(JSON.stringify({ op: '+', a: 1, b: 2 }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { result: 3 });
});

test('API menolak bagi nol dengan 400', async () => {
  const res = await post(JSON.stringify({ op: '/', a: 1, b: 0 }));
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /nol/);
});

test('API tidak membocorkan pesan error internal', async () => {
  const res = await post('{bukan json');
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Permintaan tidak valid' });
});

test('API membalas 413 untuk body terlalu besar', async () => {
  const res = await post(JSON.stringify({ op: '+', a: 'x'.repeat(2e5), b: 1 }));
  assert.equal(res.status, 413);
});
