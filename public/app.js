const display = document.getElementById('display');
let current = '0';
let first = null;
let op = null;
let fresh = true; // true bila operand berikutnya belum diketik

const show = (t) => { display.value = t; };

function reset() {
  current = '0'; first = null; op = null; fresh = true;
  show(current);
}

function fail(message) {
  reset();
  show(message);
}

async function evaluate() {
  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, a: first, b: current }),
    });
    const data = await res.json();
    if (!res.ok || data.error) return { error: data.error || 'Terjadi kesalahan' };
    return data;
  } catch {
    return { error: 'Gagal menghubungi server' };
  }
}

document.querySelectorAll('[data-key]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.key;
    if (fresh) { current = k === '.' ? '0.' : k; fresh = false; }
    else if (k === '.') { if (!current.includes('.')) current += k; }
    else if (current === '0') current = k;
    else current += k;
    show(current);
  });
});

document.querySelectorAll('[data-op]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (op && !fresh) {
      const data = await evaluate();
      if (data.error) return fail(data.error);
      current = String(data.result);
      show(current);
    }
    first = current; op = btn.dataset.op; fresh = true;
  });
});

document.getElementById('equals').addEventListener('click', async () => {
  if (!op || fresh) return;
  const data = await evaluate();
  if (data.error) return fail(data.error);
  current = String(data.result); op = null; first = null; fresh = true;
  show(current);
});

document.getElementById('clear').addEventListener('click', reset);
