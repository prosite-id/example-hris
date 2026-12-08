const display = document.getElementById('display');
let a = null;
let op = null;
let fresh = true;

function reset() {
  a = null;
  op = null;
  fresh = true;
  display.value = '0';
}

async function compute() {
  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a, op, b: display.value }),
    });
    const data = await res.json();
    if (!res.ok) {
      reset();
      display.value = data.error || 'Terjadi kesalahan';
      return false;
    }
    display.value = String(data.result);
    return true;
  } catch {
    reset();
    display.value = 'Gagal menghubungi server';
    return false;
  }
}

document.querySelectorAll('[data-d]').forEach((btn) => btn.addEventListener('click', () => {
  if (fresh) {
    display.value = '';
    fresh = false;
  }
  display.value += btn.dataset.d;
}));

document.querySelectorAll('[data-op]').forEach((btn) => btn.addEventListener('click', async () => {
  if (op && !fresh && !(await compute())) return;
  a = display.value;
  op = btn.dataset.op;
  fresh = true;
}));

document.getElementById('eq').addEventListener('click', async () => {
  if (!op) return;
  if (await compute()) {
    op = null;
    a = null;
    fresh = true;
  }
});

document.getElementById('clear').addEventListener('click', reset);
