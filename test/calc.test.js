import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calc.js';

test('tambah', () => assert.equal(calculate('add', 2, 3), 5));
test('kurang', () => assert.equal(calculate('subtract', 5, 3), 2));
test('kali', () => assert.equal(calculate('multiply', 4, 3), 12));
test('bagi', () => assert.equal(calculate('divide', 6, 3), 2));
test('string angka diterima', () => assert.equal(calculate('add', '2', ' 3 '), 5));
test('bagi nol menghasilkan error', () => {
  assert.throws(() => calculate('divide', 1, 0), /nol/);
});
test('operasi tidak dikenal', () => {
  assert.throws(() => calculate('pow', 1, 2), /tidak dikenal/);
});
test('operand bukan angka ditolak', () => {
  for (const bad of ['x', '', '  ', null, undefined, true, [], [5], {}, NaN, Infinity]) {
    assert.throws(() => calculate('add', bad, 1), /angka/, String(bad));
    assert.throws(() => calculate('add', 1, bad), /angka/, String(bad));
  }
});
test('hasil tak terhingga ditolak', () => {
  assert.throws(() => calculate('multiply', 1e308, 10), /jangkauan/);
});
