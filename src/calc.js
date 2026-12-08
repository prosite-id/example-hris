function toNumber(value) {
  let n;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && value.trim() !== '') n = Number(value);
  if (!Number.isFinite(n)) throw new Error('Operand harus berupa angka');
  return n;
}

export function calculate(op, a, b) {
  const x = toNumber(a);
  const y = toNumber(b);
  switch (op) {
    case '+': return x + y;
    case '-': return x - y;
    case '*': return x * y;
    case '/':
      if (y === 0) throw new Error('Pembagian dengan nol tidak diperbolehkan');
      return x / y;
    default:
      throw new Error('Operator tidak dikenal');
  }
}
