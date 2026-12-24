# Membuat lab

1. Daftarkan di `lms.config.mjs`: `labs: [{ id: "csp", title: "Visualizer CSP", desc: "…", icon: "science-fill" }]`
2. Buat `labs/csp.js`:
```js
LMS.registerLab({
  id: "csp",
  mount(el, { StepPlayer, esc, icon, md, preset, onLeave }) {
    // preset: nilai dari soal ("lab": {"id":"csp","preset":"csp1"}) atau alamat #lab/csp/csp1
    StepPlayer(el, [
      { html: "<svg>…</svg>", log: "Keadaan awal" },
      { html: "<svg>…</svg>", log: "Langkah 1" },
    ], { speed: 1400 });
  },
});
```
3. Hubungkan soal: `"lab": { "id": "csp", "preset": "csp1" }`. Tombol lab muncul di sebelah tombol simpan.

- `StepPlayer` sudah berisi penggeser, putar/jeda, dan langkah maju/mundur. Mengembalikan `{ set(i), stop() }`.
- Pakai `var(--md-sys-color-…)` dan `var(--shape-cookie9)` supaya lab ikut palet dan bentuk.
- Kelas siap pakai: `.field`, `.btn`, `.btn.tone`, `.lab-form`, `.group`, `.row`.
- `onLeave(fn)` untuk menghentikan timer. Pustaka berat dimuat di dalam `mount`, bukan di awal.
- Contoh lengkap: `labs/binary-search.js`.
