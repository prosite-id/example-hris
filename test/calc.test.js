import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';

test('tambah', () => assert.equal(calculate('add', 2, 3), 5));
test('kurang', () => assert.equal(calculate('subtract', 5, 3), 2));
test('kali', () => assert.equal(calculate('multiply', 4, 3), 12));
test('bagi', () => assert.equal(calculate('divide', 6, 3), 2));
test('pembagian nol melempar error', () => {
  assert.throws(() => calculate('divide', 1, 0), /nol/);
});
test('operasi tidak dikenal melempar error', () => {
  assert.throws(() => calculate('pow', 1, 2), /tidak dikenal/);
});
test('operand non-angka melempar error', () => {
  assert.throws(() => calculate('add', 'x', 1), /angka/);
});
test('operand kosong, null, dan boolean ditolak', () => {
  for (const bad of ['', '  ', null, true, undefined]) {
    assert.throws(() => calculate('add', bad, 1), /angka/);
  }
});
test('string numerik diterima', () => assert.equal(calculate('add', '1.5', '2'), 3.5));
