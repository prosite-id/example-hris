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
