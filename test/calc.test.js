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

test('halaman utama disajikan', async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/`);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Clear/);
  });
});
