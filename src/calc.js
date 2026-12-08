const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

function toOperand(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && DECIMAL.test(v)) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  throw new Error('Operand harus berupa angka');
}

export function calculate(a, op, b) {
  const x = toOperand(a);
  const y = toOperand(b);
  let result;
  switch (op) {
    case '+': result = x + y; break;
    case '-': result = x - y; break;
    case '*': result = x * y; break;
    case '/':
      if (y === 0) throw new Error('Pembagian dengan nol tidak diperbolehkan');
      result = x / y;
      break;
    default:
      throw new Error('Operator tidak valid');
  }
  if (!Number.isFinite(result)) throw new Error('Hasil di luar jangkauan');
  return result;
}
