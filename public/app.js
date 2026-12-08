const display = document.getElementById('display');
const state = { a: null, op: null, input: '', fresh: false };

function show(text) {
  display.textContent = text;
}

function clear() {
  Object.assign(state, { a: null, op: null, input: '', fresh: false });
  show('0');
}

async function evaluate() {
  if (state.op === null || state.input === '') return;
  const res = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ a: state.a, op: state.op, b: state.input }),
  });
  const data = await res.json();
  if (!res.ok) {
    clear();
    show(data.error);
    return;
  }
  Object.assign(state, { a: null, op: null, input: String(data.result), fresh: true });
  show(state.input);
}

export async function press(key) {
  if (/^\d$/.test(key)) {
    state.input = state.fresh ? key : state.input + key;
    state.fresh = false;
    show(state.input);
  } else if (key === '.') {
    if (state.fresh) state.input = '';
    state.fresh = false;
    if (!state.input.includes('.')) state.input = (state.input || '0') + '.';
    show(state.input);
  } else if ('+-*/'.includes(key)) {
    if (state.op !== null && state.input !== '') await evaluate();
    if (state.input === '' && state.a === null) return;
    if (state.input !== '') state.a = state.input;
    state.op = key;
    state.input = '';
    state.fresh = false;
  } else if (key === '=') {
    await evaluate();
  } else if (key === 'C') {
    clear();
  } else if (key === 'Backspace') {
    state.input = state.input.slice(0, -1);
    show(state.input || '0');
  }
}

document.querySelectorAll('button[data-key]').forEach((btn) => {
  btn.addEventListener('click', () => press(btn.dataset.key));
});

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  let key = e.key;
  if (key === 'Enter') key = '=';
  else if (key === 'Escape' || key === 'c' || key === 'C') key = 'C';
  else if (key === ',') key = '.';
  if (/^[\d.+\-*/=]$/.test(key) || key === 'C' || key === 'Backspace') {
    e.preventDefault();
    press(key);
  }
});
