import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';

test('tambah', () => assert.equal(calculate('+', 2, 3), 5));
test('kurang', () => assert.equal(calculate('-', 5, 3), 2));
test('kali', () => assert.equal(calculate('*', 4, 3), 12));
test('bagi', () => assert.equal(calculate('/', 6, 3), 2));
test('bagi nol melempar error', () => {
  assert.throws(() => calculate('/', 1, 0), /nol/);
});
test('operasi tidak dikenal', () => {
  assert.throws(() => calculate('%', 1, 2), /tidak dikenal/);
});
test('hasil tak hingga ditolak', () => {
  assert.throws(() => calculate('*', 1e308, 10), /jangkauan/);
});
test('operand kosong/null/boolean ditolak', () => {
  assert.throws(() => calculate('+', '', 1), /angka/);
  assert.throws(() => calculate('+', null, 1), /angka/);
  assert.throws(() => calculate('+', true, 1), /angka/);
  assert.throws(() => calculate('+', [], 1), /angka/);
});
test('operand string numerik diterima', () => assert.equal(calculate('+', '2', '3'), 5));
test('operand bukan angka', () => {
  assert.throws(() => calculate('+', 'x', 2), /angka/);
});
