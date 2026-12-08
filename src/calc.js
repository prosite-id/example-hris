export class CalcError extends Error {}

function toOperand(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

export function calculate(op, a, b) {
  const x = toOperand(a);
  const y = toOperand(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new CalcError('Operand harus berupa angka');
  }
  switch (op) {
    case 'add':
      return x + y;
    case 'subtract':
      return x - y;
    case 'multiply':
      return x * y;
    case 'divide':
      if (y === 0) throw new CalcError('Pembagian dengan nol tidak diperbolehkan');
      return x / y;
    default:
      throw new CalcError('Operasi tidak dikenal');
  }
}
