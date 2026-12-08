import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';
import { createApp } from '../src/server.js';

test('operasi dasar', () => {
  assert.equal(calculate('+', 2, 3), 5);
  assert.equal(calculate('-', 2, 3), -1);
  assert.equal(calculate('*', 4, 3), 12);
  assert.equal(calculate('/', 6, 3), 2);
});

test('pembagian nol melempar error', () => {
  assert.throws(() => calculate('/', 1, 0), /nol/);
});

test('operator dan operand tidak valid', () => {
  assert.throws(() => calculate('^', 1, 2), /Operator/);
  assert.throws(() => calculate('+', 'x', 2), /angka/);
});

test('POST /api/calculate', async () => {
  const server = createApp().listen(0);
  const { port } = server.address();
  const post = (body) => fetch(`http://localhost:${port}/api/calculate`, { method: 'POST', body: JSON.stringify(body) });
  try {
    const ok = await post({ op: '+', a: 1, b: 2 });
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { result: 3 });
    const bad = await post({ op: '/', a: 1, b: 0 });
    assert.equal(bad.status, 400);
    const page = await fetch(`http://localhost:${port}/`);
    assert.equal(page.status, 200);
  } finally {
    server.close();
  }
});
