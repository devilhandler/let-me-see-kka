# Let Me See: KKA

Situs belajar Konsep Kecerdasan Artifisial: latihan soal EAS dan visualizer CSP, Minimax, Logika, serta Fuzzy. Memakai LMSX v2.

```bash
npm run dev        # http://localhost:5173, bangun ulang otomatis; alamat untuk HP ikut ditampilkan
npm run app        # http://localhost:5174, untuk mencoba versi aplikasi dan offline
npm run validate   # periksa soal
npm run build      # hasilnya di public/
```

- Soal: `content/quizzes/*.json` (format di `docs/CONTENT-SCHEMA.md`). Pengaturan: `lms.config.mjs`. PDF: `public/modul/`.
- Deploy: Vercel membangun sendiri lewat `vercel.json` setiap ada push ke GitHub.
- Versi lama tersimpan di `_arsip-lama/` dan di riwayat Git.

© 2026 Simon. All rights reserved.
