const display = document.getElementById('display');
let current = '';
let first = null;
let op = null;
let justCalculated = false;

function show(text) {
  display.value = text;
}

async function equals() {
  if (op === null || current === '') return;
  const payload = { op, a: first, b: current };
  first = null;
  op = null;
  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    current = String(data.result);
    justCalculated = true;
  } catch (err) {
    current = '';
    show(err instanceof SyntaxError || err instanceof TypeError || !err.message
      ? 'Terjadi kesalahan'
      : err.message);
    return;
  }
  show(current);
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.hasAttribute('data-num')) {
    const key = btn.textContent;
    if (justCalculated) {
      current = '';
      justCalculated = false;
    }
    if (key === '.' && current.includes('.')) return;
    current += key;
    show(current);
  } else if (btn.dataset.op) {
    if (current === '') return;
    justCalculated = false;
    first = current;
    op = btn.dataset.op;
    current = '';
  } else if (btn.hasAttribute('data-equals')) {
    equals();
  } else if (btn.hasAttribute('data-clear')) {
    current = '';
    first = null;
    op = null;
    justCalculated = false;
    show('0');
  }
});
