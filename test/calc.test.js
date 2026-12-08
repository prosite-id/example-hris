import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';

test('operasi dasar', () => {
  assert.equal(calculate('+', 2, 3), 5);
  assert.equal(calculate('-', 2, 3), -1);
  assert.equal(calculate('*', 4, 3), 12);
  assert.equal(calculate('/', 9, 3), 3);
});

test('pembagian nol melempar error', () => {
  assert.throws(() => calculate('/', 1, 0), /nol/);
});

test('operasi atau operand tidak valid melempar error', () => {
  assert.throws(() => calculate('%', 1, 2), /tidak dikenal/);
  assert.throws(() => calculate('+', 'abc', 2), /angka/);
});
