# Format kuis: `content/quizzes/<id>.json`

```jsonc
{
  "id": "net1",                 // wajib, unik, huruf/angka/-/_ . Jangan diubah setelah dipakai
  "order": 1,                   // urutan tampil
  "group": "latihan",           // salah satu id di lms.config.mjs → groups
  "title": "Computer Networking (Part 1)",
  "nav": "Networking 1",        // nama pendek untuk ubin dan mini-player
  "short": "NET1",              // tulisan di sampul, maks 8 huruf (bawaan: diambil dari id)
  "icon": "bolt-fill",          // opsional, pengganti tulisan di sampul
  "seed": "#6fbf3a",            // opsional, warna kuis (bawaan: bergiliran dari 10 warna)
  "subtitle": "Network edge, core, switching",
  "module": "ch1",              // modul bawaan
  "modmap": [[1,"ch1"],[16,"ch2"]],                 // opsional: mulai soal 16 memakai ch2
  "sections": [{ "from": 1, "title": "Bagian A", "page": 12 }],
  "questions": [ /* … */ ]
}
```

## Soal
Berlaku untuk semua tipe: `type`, `q`, `explain`, dan opsional `id`, `points`, `image`, `imageAlt`, `page` (halaman modul), `title`, `topic`, `tag`, `lab: {id, preset}`.

| `type` | Field | Dianggap benar bila |
|---|---|---|
| `single` | `options[]`, `answer` (indeks mulai 0) | pilihannya sama |
| `multi` | `options[]`, `answer[]` | himpunannya sama persis |
| `short` | `accept[]` | sama dengan salah satu, abaikan huruf besar, spasi, dan tanda kutip |
| `match` | `pairs[[kiri, kanan]]` | semua pasangan tepat |
| `order` | `correct[]`, opsional `shown[]` (urutan awal) | urutannya sama |
| `essay` | `model` | dinilai sendiri oleh pengguna |

Teks panjang ditampilkan lebih kecil otomatis. Soal di bawah 110 huruf tampil sebagai judul besar.

## Penulisan teks
`**tebal**`, `*miring*`, `` `kode` ``, blok kode tiga backtick, tabel `| a | b |`, daftar `-` atau `1.`, kutipan `> tip`, `^atas^`, `~bawah~`, `[teks](https://…)`, `![alt](gambar)`.
HTML tepercaya: `{"html": "<p>…</p>"}`. Dipakai oleh importer.
