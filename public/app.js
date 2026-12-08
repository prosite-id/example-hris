const $ = (id) => document.getElementById(id);

$('eq').addEventListener('click', async () => {
  const out = $('out');
  const res = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op: $('op').value, a: $('a').value, b: $('b').value }),
  });
  const data = await res.json();
  out.classList.toggle('error', !res.ok);
  out.textContent = res.ok ? String(data.result) : data.error;
});

$('clear').addEventListener('click', () => {
  $('a').value = '';
  $('b').value = '';
  $('out').textContent = '';
  $('out').classList.remove('error');
});
