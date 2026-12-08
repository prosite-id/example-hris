# Kebutuhan Kalkulator Web Sederhana

## Tujuan
Halaman web kalkulator dasar yang dapat dipakai di browser tanpa dependensi eksternal.

## Kebutuhan Fungsional
1. Operasi tambah (+), kurang (-), kali (*), dan bagi (/).
2. Tombol Clear untuk mengatur ulang layar dan state.
3. `POST /api/calculate` dengan body `{ "operation": "add|subtract|multiply|divide", "a": number, "b": number }`.
   - Sukses: `200 { "result": number }`.
   - Gagal (operand tidak valid, operasi tidak dikenal, pembagian nol): `400 { "error": string }`.
4. Pembagian dengan nol ditolak dengan pesan error.

## Kebutuhan Non-Fungsional
- Node.js >= 20, ESM, hanya `node:http`/`node:path`/`node:fs`; tanpa package eksternal.
- Frontend: HTML, CSS, dan JavaScript murni di `public/`.
- Logika kalkulator terpisah di `src/calc.js`, diuji lewat `npm test`.
- Port server dapat diatur lewat variabel environment `PORT` (default 3000).

## Di Luar Cakupan
Kurung, persentase, riwayat perhitungan, dan input keyboard.

## Kriteria Penerimaan
- `npm start` menyajikan kalkulator di `http://localhost:3000`.
- `npm test` lulus, termasuk kasus pembagian nol.
