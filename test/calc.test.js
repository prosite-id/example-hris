import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';

test('tambah', () => assert.equal(calculate(2, '+', 3), 5));
test('kurang', () => assert.equal(calculate(5, '-', 3), 2));
test('kali', () => assert.equal(calculate(4, '*', 3), 12));
test('bagi', () => assert.equal(calculate(10, '/', 4), 2.5));
test('operand string numerik diterima', () => assert.equal(calculate('2', '+', '3'), 5));
test('bagi nol melempar error', () => {
  assert.throws(() => calculate(1, '/', 0), /nol/);
});
test('operator tidak dikenal', () => {
  assert.throws(() => calculate(1, '^', 2), /Operator/);
});
test('operand bukan angka', () => {
  assert.throws(() => calculate('x', '+', 2), /angka/);
});
test('operand null, kosong, boolean, array ditolak', () => {
  for (const bad of [null, '', ' ', true, [], undefined]) {
    assert.throws(() => calculate(bad, '+', 1), /angka/);
  }
});
test('hasil di luar batas ditolak', () => {
  assert.throws(() => calculate(1e308, '*', 10), /batas/);
});
