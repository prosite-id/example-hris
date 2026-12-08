const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

function toOperand(value) {
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return value;
  } else if (typeof value === 'string') {
    const text = value.trim();
    if (text !== '' && DECIMAL.test(text)) {
      const parsed = Number(text);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  throw new Error('Operand harus berupa angka');
}

export function calculate(op, a, b) {
  const x = toOperand(a);
  const y = toOperand(b);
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
