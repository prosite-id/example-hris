export const OPERATIONS = ['add', 'subtract', 'multiply', 'divide'];

export function calculate(operation, a, b) {
  const x = Number(a);
  const y = Number(b);
  if (typeof a === 'boolean' || a === null || typeof b === 'boolean' || b === null ||
      a === '' || b === '' || !Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('Operand harus berupa angka');
  }
  switch (operation) {
    case 'add':
      return x + y;
    case 'subtract':
      return x - y;
    case 'multiply':
      return x * y;
    case 'divide':
      if (y === 0) throw new Error('Pembagian dengan nol tidak diperbolehkan');
      return x / y;
    default:
      throw new Error('Operasi tidak dikenal');
  }
}
