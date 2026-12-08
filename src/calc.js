export class ValidationError extends Error {}

function toNumber(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  throw new ValidationError('Operand harus berupa angka');
}

export function calculate(op, a, b) {
  const x = toNumber(a);
  const y = toNumber(b);
  let result;
  switch (op) {
    case 'add':
      result = x + y;
      break;
    case 'subtract':
      result = x - y;
      break;
    case 'multiply':
      result = x * y;
      break;
    case 'divide':
      if (y === 0) throw new ValidationError('Pembagian dengan nol tidak diizinkan');
      result = x / y;
      break;
    default:
      throw new ValidationError('Operasi tidak dikenal');
  }
  if (!Number.isFinite(result)) throw new ValidationError('Hasil di luar jangkauan');
  return result;
}
