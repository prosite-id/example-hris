const display = document.getElementById('display');
let current = '0';
let first = null;
let op = null;
let fresh = true;

const show = (t) => { display.value = t; };

async function evaluate() {
  const res = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, a: first, b: current }),
  });
  return res.json();
}

function reset() {
  current = '0'; first = null; op = null; fresh = true;
  show(current);
}

document.querySelectorAll('[data-key]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.key;
    if (fresh) { current = k === '.' ? '0.' : k; fresh = false; }
    else if (k !== '.' || !current.includes('.')) current += k;
    show(current);
  });
});

document.querySelectorAll('[data-op]').forEach((btn) => {
  btn.addEventListener('click', () => {
    first = current; op = btn.dataset.op; fresh = true;
  });
});

document.getElementById('equals').addEventListener('click', async () => {
  if (!op) return;
  const data = await evaluate();
  if (data.error) {
    show(data.error);
    current = '0'; first = null; op = null; fresh = true;
    return;
  }
  current = String(data.result); op = null; first = null; fresh = true;
  show(current);
});

document.getElementById('clear').addEventListener('click', reset);
