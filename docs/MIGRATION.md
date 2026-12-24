# Impor dari Let Me See: Sisop dan KKA

> Sisop dan KKA **sudah memakai LMSX v2** sejak 25 Desember 2026. Isi lamanya ada di `_arsip-lama/` di masing-masing folder; untuk mengimpor ulang, arahkan `--src` ke sana.

Kedua folder sumber **hanya dibaca** oleh importer. Importer menulis ke folder LMSX tempat ia dijalankan dan menolak bila tujuannya di dalam folder sumber. Selalu jalankan dari **salinan** LMSX.

## Sisop
```bash
python tools/import-sisop.py --src "D:/ITS/Semester3/Sisop/LetMeSeeSisop" --dry-run   # lihat laporan dulu
python tools/import-sisop.py --src "D:/ITS/Semester3/Sisop/LetMeSeeSisop"
```
1. Hapus `content/quizzes/demo-*.json`.
2. Di `lms.config.mjs`, tambahkan `import mods from "./content/import/sisop-modules.mjs";` di baris pertama dan isi `modules: mods`. Ganti juga `id` dan `subject`.
3. `npm run validate`, lalu `npm run build`.

- Hasil uji: 9 kuis, 396 soal, 154 gambar.
- PDF yang tidak ada di `public/modul/` otomatis dibuka dari Google Drive bila `drive` terisi.
- Progres lama: isi `legacy: "sjk-state"` di `lms.config.mjs`. Bila situs baru dipasang di **alamat yang sama** dengan yang lama, progresnya pindah otomatis saat pertama dibuka. Di alamat lain: di situs lama buka konsol, salin `localStorage["sjk-state"]`, lalu tempel di Pengaturan → Pulihkan progres.
- Gambar `eas34`, `eas35`, `eas37` dipakai dua kuis di situs lama. Importer memberikannya ke `eas3`. Ubah dengan `--image-owner eas34=eas`.

## KKA
```bash
python tools/import-kka.py --src "D:/ITS/Semester3/Konsep Kecerdasan Artifisial/LetMeSeeKKA"
```
- Hasil uji: 28 studi kasus (CSP 9, Minimax 4, Logika 6, Fuzzy 9) beserta tabel pembahasan.
- Importer tidak membawa visualizer. Di situs KKA, visualizer lama disimpan di `public/visualizer/` dan dibungkus `labs/_visualizer.js` menjadi empat lab (CSP, Minimax, Logika, Fuzzy).
1. Hapus `content/quizzes/demo-*.json`, sesuaikan `id`, `subject`, `app`, dan `modules` (contoh di `content/import/kka-modules.mjs`).
2. `npm run validate`, lalu `npm run build`.

## Mengganti situs yang sudah online
1. Buat salinan LMSX, impor, lalu deploy sebagai proyek Vercel **baru** dan periksa isinya.
2. Setelah cocok, arahkan alamat lama ke proyek baru itu (Vercel → Settings → Domains), atau ganti isi repo lama. Situs lama tetap ada sampai langkah ini.
