# Kalkulator Web Sederhana

## Tech Stack (Zero External Dependencies)
- Runtime: Node.js (>=20), ESM
- Backend: Built-in `node:http` dan `node:path`/`node:fs` (DILARANG memakai Express atau package eksternal; JANGAN menjalankan `npm install`)
- Frontend: HTML, CSS, dan Vanilla JavaScript di folder `public/` yang disajikan oleh server `node:http`
- Testing: `node --test` lewat `npm test`

## Fitur Wajib
1. Halaman kalkulator web sederhana dengan operasi tambah (+), kurang (-), kali (*), bagi (/), dan tombol Clear
2. Endpoint API `POST /api/calculate` (atau fungsi kalkulator terpisah di `src/calc.js`) dengan validasi pembagian nol
3. `package.json` dengan `"type": "module"`, script `start` (`node src/server.js`) dan `test` (`node --test`), tanpa `dependencies` eksternal
4. Unit test di `test/calc.test.js` yang menguji operasi dasar dan error pembagian nol, lulus lewat `npm test`
