const display = document.getElementById('display');
let current = '';
let first = null;
let op = null;

function show(text) {
  display.value = text;
}

async function equals() {
  if (op === null || current === '') return;
  const res = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, a: first, b: current }),
  });
  const data = await res.json();
  first = null;
  op = null;
  if (!res.ok) {
    current = '';
    show(data.error);
    return;
  }
  current = String(data.result);
  show(current);
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.hasAttribute('data-num')) {
    current += btn.textContent;
    show(current);
  } else if (btn.dataset.op) {
    if (current === '') return;
    first = current;
    op = btn.dataset.op;
    current = '';
  } else if (btn.hasAttribute('data-equals')) {
    equals();
  } else if (btn.hasAttribute('data-clear')) {
    current = '';
    first = null;
    op = null;
    show('0');
  }
});
