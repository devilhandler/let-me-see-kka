# Let Me See: KKA

Visualisasi interaktif untuk EAS Konsep Kecerdasan Artifisial: CSP, Minimax dan Alpha-Beta, Logika PL dan FOL, Fuzzy (Mamdani, Sugeno, Tsukamoto).

- Mode **Definisi soal**: tulis soal singkat, algoritma berjalan langkah demi langkah.
- Mode **Kode Python / Kode C**: tulis kode sendiri dengan fungsi `viz_*`. Baris yang sedang berjalan disorot di editor.
- Contoh dari PPT asistensi (crossword, alpha-beta, resolusi Andi, mesin cuci) tersedia di menu Contoh.

## Struktur
- `index.html`: seluruh aplikasi (satu file).
- `jscpp.js`: interpreter C (dimuat hanya saat mode C dipakai).
- `docs/`: cheat sheet A4 bolak-balik.

Mode Python memuat Pyodide dari CDN jsDelivr (sekitar 10 MB, hanya saat pertama dipakai), jadi butuh internet.

## Deploy ke Vercel
Import repo ini di Vercel, Framework Preset: **Other**, tanpa build command, output directory dibiarkan kosong (root). Situs ini statis.

© 2026 Simon. All rights reserved.
