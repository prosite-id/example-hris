function toOperand(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return NaN;
}

export function calculate(a, op, b) {
  const x = toOperand(a);
  const y = toOperand(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('Operand harus berupa angka');
  }
  let result;
  switch (op) {
    case '+':
      result = x + y;
      break;
    case '-':
      result = x - y;
      break;
    case '*':
      result = x * y;
      break;
    case '/':
      if (y === 0) throw new Error('Pembagian dengan nol');
      result = x / y;
      break;
    default:
      throw new Error('Operator tidak dikenal');
  }
  if (!Number.isFinite(result)) throw new Error('Hasil di luar batas angka');
  return result;
}
