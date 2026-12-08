export function calculate(op, a, b) {
  const x = toNumber(a);
  const y = toNumber(b);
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
      if (y === 0) throw new Error('Pembagian dengan nol tidak diperbolehkan');
      result = x / y;
      break;
    default:
      throw new Error('Operasi tidak dikenal');
  }
  if (!Number.isFinite(result)) throw new Error('Hasil di luar jangkauan');
  return result;
}

function toNumber(value) {
  const ok =
    typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
  const n = ok ? Number(value) : NaN;
  if (!Number.isFinite(n)) throw new Error('Operand harus berupa angka');
  return n;
}
