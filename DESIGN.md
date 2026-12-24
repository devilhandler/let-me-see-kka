# Desain LMSX v2

Gagasan utamanya: **LMSX adalah pemutar, soal adalah lagunya.** Kuis seperti album (sampul, daftar isi, tombol Mulai), mengerjakan soal seperti layar pemutar, dan sesi yang belum selesai menunggu di mini-player. Kesan visual mengacu ke Metrolist. Tidak ada kode Metrolist atau Let Me See lama yang dipakai.

Setiap angka dipisah: **M3** = nilai resmi Material 3 Expressive, **LMSX** = keputusan sendiri.

## Warna
- **M3**: skema *Vibrant*, spesifikasi 2025. Peran `surface`, `surface-container-*`, `primary`, `secondary-container`, dan seterusnya, dengan 3 tingkat kontras.
- **LMSX**: setiap kuis, modul, dan lab punya satu benih warna (`seed`). Palet seluruh layar mengikuti benih yang sedang dibuka; Beranda mengikuti sesi terakhir. Bisa dikunci lewat `theme.color: "fixed"`.
- **LMSX**: `success` tidak ada di M3. Hijaunya digeser ke arah benih. Benar/salah selalu disertai ikon dan kata, tidak mengandalkan warna saja.
- Pasangan teks dan latar yang dipakai minimal 4.5:1 di sepuluh benih bawaan.

## Sampul
**LMSX**: gradasi dua warna, dua bentuk M3 besar, dan tulisan pendek (`short`) atau ikon. Dibuat otomatis dari `id` + `seed`, jadi selalu sama setiap kali dibuka.

## Bentuk
- **M3**: skala 4/8/12/16/20/28/32/48. Tombol pil menjadi mengotak saat ditekan. Item daftar 4 di dalam dan jarak 2. Pustaka bentuk (cookie, clover, sunny, …).
- **LMSX**: ujung daftar 28, opsi jawaban 20 → 32 saat dipilih, sampul 28, ubin 20.
- **LMSX**: hasil jawaban mengubah bentuk nomor: lingkaran (kosong) → persegi (terisi) → cookie 9 (benar) atau cookie 4 (salah). Semua bentuk 72 titik supaya bisa morph lewat `clip-path`.

## Tipografi
**LMSX**: Google Sans Flex (sumbu `wght` dan `ROND`) dan Google Sans Code, keduanya dibundel. Judul 700–750, angka dan sampul 800 dengan `ROND` 100. Ukuran teks soal mengikuti panjangnya: 28 (sampai 110 huruf), 22 (240), 18 (420), lalu 17. Di desktop dua tingkat pertama menjadi 36 dan 26.

## Gerak
- **M3**: pegas *spatial* untuk posisi, ukuran, bentuk; *effects* untuk warna dan opasitas, tidak pernah memantul. Pindah antarhalaman utama cukup memudar cepat, tanpa gerakan.
- **LMSX**: skema bawaan "Cepat" memakai watak Expressive (redaman 0.6 sampai 0.8, jadi tetap memantul) dengan pegas lebih kaku. Lamanya sekitar 110 sampai 330 ms termasuk ekor pantulan. Skema resmi ada di Pengaturan sebagai "Ekspresif", ditambah "Minim". Angkanya di `tools/springs.mjs`.
- `--spatial-fast` untuk benda kecil, `--spatial` untuk sampul, `--spatial-slow` untuk batang nilai, `--spatial-pane` untuk permukaan besar (pemutar, lembar bawah, rel): **tanpa pantulan**.

### Pola yang dipakai (`src/js/21-motion.js`, `src/css/60-motion.css`)
Dipelajari dari cara kerja Metrolist, ditulis sendiri.
- **Pindah halaman**: halaman lama memudar di atas yang baru. Tidak bergeser, tidak terangkat, tidak pernah ada layar kosong.
- **Sampul terbang**: sampul yang ditekan berpindah ke judul kuis, dan kembali lagi saat mundur. Hanya bila asal dan tujuannya terlihat. Menggulir membuatnya langsung mendarat.
- **Pemutar**: di HP tumbuh dari mini-player atau tombol yang ditekan, lalu menyusut kembali. Di desktop memudar, dan sampulnya yang terbang.
- **Tekan**: tombol melebar dan tetangganya memberi tempat (`.keys`, `.seg`, `.pair`), sudutnya berubah. Memakai `data-press`, bukan `:active`, agar ketukan cepat tetap terlihat.
- **Dadu**: berputar sekali, mata dadunya berganti, lalu sesi acak dibuka.
- **Kisi ↔ daftar** dan **mengurutkan jawaban**: benda yang sama bergerak ke tempat barunya.
- **Warna**: seluruh palet berpindah serempak dalam 6 langkah, bukan tiap elemen sendiri-sendiri.
- **Mini-player HP**: geser kiri atau kanan untuk pindah soal, geser ke atas untuk membuka.
- Mode "Minim" mematikan semua gerakan di atas; yang tersisa hanya memudar.

## Tata letak HP (di bawah 840px)
- **M3**: bilah navigasi 80, penggeser dengan lintasan 16 dan pegangan 4×44.
- **LMSX**: 3 tujuan (Beranda, Cari, Pustaka), tombol pemutar 72 (56 di layar pendek), mini-player 80, chip 44.

## Tata letak desktop (840px ke atas): `src/css/50-desktop.css`
Bukan versi HP yang dilebarkan. Kerangkanya mengikuti *layout scaffold* M3: **bar, rail, pane**.
- **M3**: bilah dan rel memakai `surface-container`, panel isi memakai `surface`. Tiap panel menggulir sendiri. Dua panel di 840–1599, tiga panel mulai 1600. Panel tetap 360 (di bawah 1200) dan 412. Aksi muncul sebagai menu di dekat tombol, bukan lembar bawah. Hanya satu penanda aktif di rel.
- **LMSX**: rel 272 berisi tujuan, semua kuis, modul, dan lab. Bisa diciutkan ke 96, dan otomatis ciut di bawah 1200. Jarak antarpanel 12, sudut panel 28.
- Jendela tidak pernah menggulir; yang menggulir `#isi`. Karena itu tidak ada bilah menempel yang berubah warna di atas isi.
- Pencarian ada di bilah atas pada semua halaman (`/`). Hasilnya daftar di kiri dan jawaban di kanan, bisa dijelajahi dengan ↑ ↓.
- Pemutar: soal di panel utama; Daftar, Pembahasan, atau Modul di panel samping. Pembahasan terbuka otomatis setelah Periksa. Pilihan jawaban pendek disusun dua kolom.
- Kebiasaan desktop: keterangan saat diarahkan, tombol Mulai muncul saat kartu diarahkan, klik kanan pada kuis, tampilan tabel di Pustaka, pintasan papan ketik.

## Panel yang bisa diatur (`src/js/22-panes.js`, `src/css/55-panes-focus.css`)
- **M3**: *drag handle* di sela panel, 4×48, membesar menjadi 12×52 saat dipegang. Boleh menutup panel, menempel di 360, 412, atau tepat separuh, dan ukurannya diingat.
- **LMSX**: rel, hasil Cari, panel samping pemutar, dan daftar soal (1600px ke atas). Seret sampai sempit = tertutup; pegangannya tertinggal di tepi. Klik dua kali = ukuran awal. Panah = 16px, Shift+panah = 80px, Enter = tutup/buka. Klik tab yang sedang aktif juga menutup panel.
- Lebar tersimpan di `S.pref.w` lalu dibatasi lagi oleh `clamp()` di CSS; kolom soal tidak pernah lebih sempit dari sekitar 420px.
- Bila panel samping tertutup, pembahasan pindah ke bawah soal (`sideOn()`).

## Mode fokus (`src/js/42-focus.js`)
- Layar penuh lewat Fullscreen API. Yang tersisa: tombol keluar, garis progres tipis, nomor soal (membuka daftar), soal, pilihan, dan tiga tombol. Tanpa timer, panel lain, judul, dan penggeser.
- **Modul** bisa dibuka dan ditutup dengan tombol buku di atas atau **P** (`focusMod`, `modOn()`). Desktop: di samping soal. HP: di atas soal, tingginya diatur dengan pegangan yang sama (`modh`). HP dimiringkan: berdampingan, tanpa pegangan. Diseret sampai habis = tertutup. Status modul terbawa saat masuk dan keluar mode fokus.
- Keluar dari layar penuh dengan cara apa pun (Esc, tombol kembali Android) juga mematikan mode fokus. Menutup pemutar juga.
- iPhone tidak mengizinkan layar penuh dari halaman web; di sana tampilannya tetap disederhanakan.

## Penampil modul
Nomor halaman bisa diketik, tombol cari melompat ke halaman berikutnya yang memuat kata itu (barisnya ditandai), tombol perbesar berputar 100, 150, 225%. Halaman Modul melanjutkan dari halaman terakhir yang dibaca.

## Sebagai aplikasi
- Ikon: bentuk cookie dari `theme.seed` dengan satu ikon Material, digambar `tools/appicon.mjs`. Versi *maskable* memakai latar `secondary-container`.
- Tawaran memasang muncul satu kali saja sebagai pesan singkat, selebihnya ada di Pengaturan. Versi baru langsung dipakai bila halaman baru dibuka; kalau sedang dipakai, ditanyakan dulu.

## Momen istimewa
Hanya dua: kartu atau ubin besar di Beranda dan bentuk skor di Hasil (dengan konfeti bila 70% ke atas).
