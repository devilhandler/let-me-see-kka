# Panduan Claude untuk LMSX

LMSX adalah template. Tiap mata kuliah = salinan folder ini dengan konten sendiri dan **tampilan yang sama**. Pengguna: Tom. Bahasa antarmuka: Indonesia; soal boleh bahasa apa saja.

## Tugas umum: membuat situs mata kuliah baru
1. Ubah hanya `lms.config.mjs`, `content/quizzes/*.json`, `labs/*.js`, `public/modul/`, `public/assets/img/`.
2. Format soal ada di `docs/CONTENT-SCHEMA.md`. Isi soal, kunci, dan pembahasan harus berasal dari bahan yang diberikan. Bila kunci tidak ada di bahan, tandai di `explain` bahwa itu jawabanmu sendiri.
3. Beri tiap kuis `nav` yang pendek (muncul di ubin) dan `short` maksimal 8 huruf (tulisan besar di sampul).
4. Jalankan `npm run validate` lalu `npm run build`. Jangan menyunting `public/index.html` dengan tangan.
5. `id` di konfigurasi, kuis, dan soal adalah kunci progres. Jangan diubah setelah situs dipakai.

## Batas
- Situs ini sudah memakai LMSX v2. Versi lama ada di `_arsip-lama/` (tidak ikut di-deploy) dan di riwayat Git.
- Visualizer = `public/visualizer/app.html` (mesin lama, jangan diubah tampilannya di sana) yang dibungkus `labs/_visualizer.js`. Mode Python butuh internet karena memuat Pyodide.
- Tampilan v2 dibuat dari nol. **Jangan mengambil atau merujuk kode tampilan** dari LMSX v1 (`_arsip-v1/`), LetMeSeeKKA, atau LetMeSeeSisop.
- Perbaikan yang berlaku untuk semua mata kuliah dibuat di LMSX, lalu `src/`, `tools/`, `docs/`, `build.mjs`, `dev.mjs`, `package.json`, `vercel.json`, dan `DESIGN.md` disalin ke situs lain. Jangan menimpa `lms.config.mjs`, `content/`, `labs/`, dan `public/`. Setelah itu jalankan `npm run validate` dan `npm run build` di sana.

## Peta kode
`src/js/` digabung menurut urutan nama berkas ke dalam satu fungsi, jadi semua berkas berbagi cakupan yang sama.
| Berkas | Isi |
|---|---|
| `00-base` … `03-color` | indeks soal (`QZ`, `QS`), bentuk M3, markdown, palet + sampul |
| `10-state` | progres `S`, sesi (`S.sess`), penilaian (`grade`, `tally`) |
| `21-motion`, `22-panes` | gerak antarhalaman dan sampul; lebar panel yang bisa diatur |
| `42-focus`, `90-app` | mode fokus; pasang sebagai aplikasi, offline, versi baru |
| `20-shell` | rute hash, navigasi, mini-player, `sheet()`, `toast()`, daftar aksi `ACT` |
| `30`–`31` | Beranda, Riwayat, Pustaka, halaman kuis, campuran (`MIX`) |
| `40`–`41` | pemutar soal dan bidang jawaban per tipe |
| `50`–`80` | Hasil, Cari/kunci, Modul (PDF.js) dan Lab, Pengaturan |

- `sheet(html, kelas, tombol)`: lembar bawah di HP, menu di dekat tombol di desktop.
- Halaman baru: `PAGES.nama = (...arg) => html`, opsional `.after` (pasang pendengar) dan `.seed` (warna).
- Tombol: `data-act="nama"` + `ACT.nama = (tombol) => …`. Jangan memakai `onclick`.
- Teks dari konten selalu lewat `md()`, `mdi()`, atau `esc()`.

## Aturan tampilan (rinci di `DESIGN.md`)
- Warna hanya dari peran `--md-sys-color-*` atau singkatannya di `00-base.css`. Tidak ada kode hex di CSS komponen.
- Warna terang (`primary`) hanya untuk aksi utama, item aktif, dan judul bagian. Latar tetap gelap dan tenang.
- Satu tombol utama besar per layar. Daftar selalu `.group` + `.row`.
- Gerak memakai `--spatial-*` (posisi, ukuran, bentuk) atau `--effects-*` (warna, opasitas). Jangan menulis durasi sendiri.
- Desktop (840px ke atas) punya tata letak sendiri di `50-desktop.css`. Halaman boleh merender HTML berbeda bila `wide()`. Jangan sekadar melebarkan tampilan HP.
- Yang menggulir di desktop adalah `#isi`, bukan jendela. Pakai `getY()` dan `setY()`.
- Pindah halaman hanya memudar. Jangan menambah animasi geser atau angkat.
- Aplikasi/offline: `src/sw.js` dan `src/js/90-app.js`. `public/sw.js`, `public/app/`, dan `public/manifest.webmanifest` hasil build, jangan diubah tangan. Berkas baru di `public/` otomatis ikut tersimpan offline (kecuali PDF dan yang di atas 5 MB). `npm run dev` sengaja mematikan service worker; uji offline dengan `npm run app`. Untuk mata kuliah baru, isi `app` di `lms.config.mjs`.
- Di dalam `<dialog>` jangan memakai `scrollIntoView()`, dan biarkan `overflow:clip`: dialog yang ikut tergulir melawan animasi naiknya dan terlihat bergetar di HP.
- Panel samping bisa tertutup atau hilang di mode fokus. Pakai `sideOn()` dan `q3()`, bukan `wide()`/`HUGE.matches`, saat memutuskan isi pemutar.
- Keadaan ditekan memakai `[data-press]`, bukan `:active`. Gerak antarhalaman, sampul, dan pemutar ada di `src/js/21-motion.js`; elemen bergambar sampul harus lewat `cover()`/`coverOf()` supaya bisa terbang.
- Periksa di lebar 320, 390, 700, 1024, 1440, dan 1920, gelap dan terang.
