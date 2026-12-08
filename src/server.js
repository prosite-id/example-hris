import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

export const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'POST' && pathname === '/api/calculate') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      const { op, a, b } = JSON.parse(raw);
      return sendJson(res, 200, { result: calculate(op, a, b) });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });

  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.join(publicDir, rel);
  if (!file.startsWith(publicDir + path.sep)) return sendJson(res, 404, { error: 'Not found' });
  try {
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT ?? 3000;
  server.listen(port, () => console.log(`Kalkulator berjalan di http://localhost:${port}`));
}
