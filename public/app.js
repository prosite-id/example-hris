const display = document.getElementById('display');
let current = '0';
let first = null;
let op = null;
let fresh = true;

function show(text) {
  current = String(text);
  display.textContent = current;
}

function reset() {
  first = null;
  op = null;
  fresh = true;
  show('0');
}

async function compute() {
  if (op === null) return true;
  busy = true;
  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, a: first, b: current }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    show(data.result);
    first = null;
    op = null;
    fresh = true;
    return true;
  } catch (e) {
    reset();
    display.textContent = e.message;
    return false;
  } finally {
    busy = false;
  }
}

let busy = false;

async function press(key) {
  if (busy && key !== 'C') return;
  if (key === 'C') return reset();
  if (key === '=') return compute();
  if ('+-*/'.includes(key)) {
    if (op !== null && !fresh && !(await compute())) return;
    first = current;
    op = key;
    fresh = true;
    return;
  }
  if (key === '.') {
    if (fresh) show('0.');
    else if (!current.includes('.')) show(current + '.');
    fresh = false;
    return;
  }
  show(fresh || current === '0' ? key : current + key);
  fresh = false;
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const key = e.target.dataset && e.target.dataset.key;
  if (key) press(key);
});
