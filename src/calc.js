export function calculate(op, a, b) {
  const x = Number(a);
  const y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('Operand harus berupa angka');
  }
  switch (op) {
    case '+':
      return x + y;
    case '-':
      return x - y;
    case '*':
      return x * y;
    case '/':
      if (y === 0) throw new Error('Pembagian dengan nol tidak diperbolehkan');
      return x / y;
    default:
      throw new Error('Operasi tidak dikenal');
  }
}
