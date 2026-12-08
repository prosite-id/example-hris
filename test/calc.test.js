import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';
import { createServer } from '../src/server.js';

test('tambah, kurang, kali, bagi', () => {
  assert.equal(calculate(2, '+', 3), 5);
  assert.equal(calculate(2, '-', 3), -1);
  assert.equal(calculate(4, '*', 3), 12);
  assert.equal(calculate(9, '/', 3), 3);
});

test('desimal dan input string', () => {
  assert.equal(calculate('1.5', '*', '2'), 3);
});

test('pembagian nol melempar error', () => {
  assert.throws(() => calculate(1, '/', 0), /nol/);
});

test('operator dan operand tidak valid', () => {
  assert.throws(() => calculate(1, '^', 2), /Operator/);
  assert.throws(() => calculate('x', '+', 2), /angka/);
});

test('operand longgar ditolak', () => {
  for (const bad of [null, '', ' ', true, [], '0x10', undefined, NaN, Infinity, {}]) {
    assert.throws(() => calculate(bad, '+', 1), /angka/, String(bad));
    assert.throws(() => calculate(1, '+', bad), /angka/, String(bad));
  }
});

test('string desimal ketat diterima', () => {
  assert.equal(calculate('-2.5', '+', '.5'), -2);
  assert.equal(calculate('1e+21', '/', '1e+20'), 10);
});

test('hasil tak hingga ditolak', () => {
  assert.throws(() => calculate(1e308, '*', 10), /jangkauan/);
});

async function withServer(fn) {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    await fn(`http://localhost:${server.address().port}`);
  } finally {
    server.close();
  }
}

const post = (base, body) => fetch(`${base}/api/calculate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

test('API /api/calculate sukses dan error', async () => {
  await withServer(async (base) => {
    let res = await post(base, { a: 6, op: '/', b: 3 });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { result: 2 });
    res = await post(base, { a: 1, op: '/', b: 0 });
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /nol/);
  });
});

test('API menolak body tidak sah', async () => {
  await withServer(async (base) => {
    const raw = (body, type = 'application/json') => fetch(`${base}/api/calculate`, {
      method: 'POST', headers: { 'Content-Type': type }, body,
    });
    assert.equal((await raw('null')).status, 400);
    assert.equal((await raw('[1]')).status, 400);
    assert.equal((await raw('{bad')).status, 400);
    assert.equal((await raw('{"a":null,"op":"+","b":1}')).status, 400);
    assert.equal((await raw('{"a":1,"op":"*","b":1e308}', 'text/plain')).status, 415);
    const inf = await raw('{"a":1e308,"op":"*","b":10}');
    assert.equal(inf.status, 400);
    const big = await raw(JSON.stringify({ a: 1, op: '+', b: 'x'.repeat(2048) }));
    assert.equal(big.status, 413);
  });
});

test('halaman utama disajikan', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.match(await res.text(), /Clear/);
  });
});
