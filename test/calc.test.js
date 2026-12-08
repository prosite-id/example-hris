import { test } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { connect } from 'node:net';
import { calculate } from '../src/calc.js';
import { createApp } from '../src/server.js';

test('operasi dasar', () => {
  assert.equal(calculate('+', 2, 3), 5);
  assert.equal(calculate('-', 2, 3), -1);
  assert.equal(calculate('*', 4, 3), 12);
  assert.equal(calculate('/', 6, 3), 2);
  assert.equal(calculate('+', '1.5', ' 2 '), 3.5);
});

test('pembagian nol melempar error', () => {
  assert.throws(() => calculate('/', 1, 0), /nol/);
});

test('operator tidak valid', () => {
  assert.throws(() => calculate('^', 1, 2), /Operator/);
});

test('operand tidak valid ditolak', () => {
  for (const bad of ['', '   ', null, undefined, true, false, [], [5], {}, 'x', NaN, Infinity]) {
    assert.throws(() => calculate('+', bad, 1), /angka/, `a=${String(bad)}`);
    assert.throws(() => calculate('+', 1, bad), /angka/, `b=${String(bad)}`);
  }
});

// Mengirim request mentah via node:http supaya path tidak dinormalisasi klien.
function rawRequest(port, path, { method = 'GET', body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ port, path, method }, (res) => {
      let text = '';
      res.on('data', (c) => (text += c));
      res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

async function withServer(fn) {
  const server = createApp().listen(0);
  const { port } = server.address();
  const post = (body, raw = false) =>
    fetch(`http://localhost:${port}/api/calculate`, {
      method: 'POST',
      body: raw ? body : JSON.stringify(body),
    });
  try {
    await fn({ port, post });
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('POST /api/calculate sukses dan pembagian nol', () =>
  withServer(async ({ port, post }) => {
    const ok = await post({ op: '+', a: 1, b: 2 });
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { result: 3 });
    assert.equal((await post({ op: '/', a: 1, b: 0 })).status, 400);
    assert.equal((await fetch(`http://localhost:${port}/`)).status, 200);
  }));

test('operand kosong/null ditolak dengan 400', () =>
  withServer(async ({ post }) => {
    for (const body of [{ op: '+', a: '', b: '1' }, { op: '+', a: null, b: 1 }, { op: '+', a: 1 }]) {
      const res = await post(body);
      assert.equal(res.status, 400);
      assert.match((await res.json()).error, /angka/);
    }
  }));

test('body bukan objek JSON ditolak tanpa membocorkan TypeError', () =>
  withServer(async ({ post }) => {
    for (const raw of ['null', '[]', '5', '"x"', '{bukan json']) {
      const res = await post(raw, true);
      assert.equal(res.status, 400, raw);
      assert.doesNotMatch((await res.json()).error, /TypeError|Cannot read/);
    }
  }));

test('body melebihi batas dihitung dalam byte -> 413 utuh', () =>
  withServer(async ({ post }) => {
    const big = await post(JSON.stringify({ op: '+', a: 1, b: 'x'.repeat(20_000) }), true);
    assert.equal(big.status, 413);
    // 6000 karakter x 3 byte = 18000 byte, padahal < 10000 karakter
    const multibyte = await post(JSON.stringify({ op: '+', a: 1, b: '€'.repeat(6000) }), true);
    assert.equal(multibyte.status, 413);
  }));

test('karakter multibyte di bawah batas tetap terbaca benar', () =>
  withServer(async ({ post }) => {
    const res = await post(JSON.stringify({ op: '+', a: 1, b: 2, catatan: '€'.repeat(2000) }), true);
    assert.equal(res.status, 200);
  }));

test('method selain GET/POST -> 405', () =>
  withServer(async ({ port }) => {
    assert.equal((await rawRequest(port, '/', { method: 'DELETE' })).status, 405);
    assert.equal((await rawRequest(port, '/api/calculate', { method: 'PUT' })).status, 405);
  }));

test('path traversal tidak membocorkan berkas di luar public/', () =>
  withServer(async ({ port }) => {
    for (const path of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json', '/../../etc/passwd']) {
      const res = await rawRequest(port, path);
      assert.ok([403, 404].includes(res.status), `${path} -> ${res.status}`);
      assert.doesNotMatch(res.text, /example-hris|root:/);
    }
  }));

test('request-target tidak valid -> 400 dan server tetap hidup', () =>
  withServer(async ({ port, post }) => {
    assert.equal((await rawRequest(port, '//')).status, 400);
    assert.equal((await post({ op: '+', a: 1, b: 1 })).status, 200);
  }));

test('klien memutus koneksi di tengah body -> server tetap hidup', () =>
  withServer(async ({ port, post }) => {
    await new Promise((resolve) => {
      const socket = connect(port, () => {
        socket.write('POST /api/calculate HTTP/1.1\r\nHost: x\r\nContent-Length: 100\r\n\r\n{"op"');
        setTimeout(() => socket.destroy(), 20);
      });
      socket.on('error', () => {});
      socket.on('close', resolve);
    });
    await new Promise((r) => setTimeout(r, 50));
    assert.equal((await post({ op: '*', a: 2, b: 3 })).status, 200);
  }));
