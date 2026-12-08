import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../src/server.js';

let port;

before(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  port = server.address().port;
});

after(() => new Promise((r) => server.close(r)));

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

test('GET / menyajikan halaman', async () => {
  assert.equal((await request('GET', '/')).status, 200);
});

test('GET / dengan query string tetap 200', async () => {
  assert.equal((await request('GET', '/?x=1')).status, 200);
});

test('URL rusak dan null byte tidak mematikan server', async () => {
  assert.equal((await request('GET', '/%')).status, 400);
  assert.equal((await request('GET', '/%00')).status, 403);
  assert.equal((await request('GET', '/')).status, 200);
});

test('path traversal ditolak', async () => {
  assert.equal((await request('GET', '/..%2fpackage.json')).status, 403);
});

test('POST /api/calculate menghitung', async () => {
  const res = await request('POST', '/api/calculate', JSON.stringify({ a: 6, op: '*', b: 7 }));
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.body), { result: 42 });
});

test('POST /api/calculate pembagian nol -> 400', async () => {
  const res = await request('POST', '/api/calculate', JSON.stringify({ a: 1, op: '/', b: 0 }));
  assert.equal(res.status, 400);
});

test('POST /api/calculate overflow -> 400', async () => {
  const res = await request('POST', '/api/calculate', JSON.stringify({ a: 1e308, op: '*', b: 10 }));
  assert.equal(res.status, 400);
});
