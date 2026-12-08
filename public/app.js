const display = document.getElementById('display');
let first = null;
let operation = null;
let current = '';

function show(text) {
  display.value = text;
}

function reset() {
  first = null;
  operation = null;
  current = '';
  show('0');
}

async function evaluate() {
  if (operation === null || current === '') return;
  const res = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operation, a: first, b: current }),
  });
  const data = await res.json();
  if (!res.ok) {
    reset();
    show(data.error);
    return;
  }
  first = null;
  operation = null;
  current = String(data.result);
  show(current);
}

document.querySelectorAll('[data-key]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.key;
    if (key === '.' && current.includes('.')) return;
    current += key;
    show(current);
  });
});

document.querySelectorAll('[data-op]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (current === '') return;
    await evaluate();
    first = current;
    current = '';
    operation = btn.dataset.op;
  });
});

document.getElementById('equals').addEventListener('click', evaluate);
document.getElementById('clear').addEventListener('click', reset);
