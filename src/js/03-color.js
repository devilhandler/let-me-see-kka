// ── Warna dinamis: seluruh antarmuka memakai palet milik kuis yang sedang dibuka ──
const MODE_BG = matchMedia("(prefers-color-scheme:light)");
let seedNow = null, palNow = null, palRun = 0;
// Semua peran warna dicampur bersama, 6 langkah saja: tiap langkah menghitung ulang gaya seluruh halaman
const rgb = (h) => roles.map((_, i) => [0, 2, 4].map((k) => parseInt(h.substr(i * 6 + k, 2), 16)));
const putPalette = (p) => p.forEach((c, i) => root.style.setProperty(`--md-sys-color-${roles[i]}`, `rgb(${c.map(Math.round).join(" ")})`));
function setPalette(hexes) {
  const to = rgb(hexes), from = palNow, run = ++palRun; if (!from || calm()) { palNow = to; return putPalette(to); }
  const t0 = performance.now(), N = 6, w = 0.045; let last = 0;      // pegas teredam kritis, selesai sekitar 130 ms
  const f = (t) => { if (run !== palRun) return; const x = Math.max(0, t - t0) * w, k = x > 6 ? 1 : 1 - Math.exp(-x) * (1 + x), step = Math.round(k * N); if (step !== last) { last = step; palNow = step === N ? to : from.map((c, i) => c.map((v, j) => v + ((to[i][j] - v) * step) / N)); putPalette(palNow); } if (last < N) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
const mode = () => { const m = S.pref.mode || cfg.theme.mode || "dark"; return m === "system" ? (MODE_BG.matches ? "light" : "dark") : m; };
function paint(seed) {
  if ((S.pref.color || cfg.theme.color) === "fixed" || !palettes[seed]) seed = cfg.theme.seed;
  const m = mode(), lv = +(S.pref.contrast || 0), key = seed + m + lv;
  root.dataset.mode = m;
  if (key === seedNow) return;
  seedNow = key;
  const hexes = palettes[seed][m === "dark" ? "d" : "l"][lv]; setPalette(hexes);
  $("meta[name=theme-color]").content = "#" + hexes.slice(0, 6);
}
const homeSeed = () => { const s = S.sess[S.last]; const q = s && QS.get(s.ids[s.i]); return q ? q.z.seed : cfg.theme.seed; };
MODE_BG.addEventListener("change", () => paint(homeSeed()));

// ── Sampul: gambar unik untuk tiap kuis, modul, dan lab ─────────────────────
const LAY = [ // [bentuk, x, y, jari-jari, putar]
  [["clover4", 82, 16, 46, 0.3], ["circle", 6, 92, 38, 0]], [["cookie9", 14, 14, 44, 0], ["oval", 92, 84, 48, 0.4]], [["sunny", 88, 88, 50, 0.2], ["square", 10, 12, 34, 0.5]],
  [["pentagon", 12, 84, 48, 0.5], ["circle", 90, 10, 36, 0]], [["cookie4", 86, 24, 48, 0.4], ["clover8", 8, 96, 36, 0]], [["oval", 18, 20, 54, 0], ["cookie6", 94, 94, 40, 0.2]],
  [["burst", 90, 14, 42, 0], ["gem", 8, 86, 42, 0.2]], [["gem", 50, 104, 52, 0], ["cookie12", 96, 4, 40, 0]],
];
const shortName = (z) => String(z.short || (z.id.split(/[-_]/).pop().length > 1 ? z.id.split(/[-_]/).pop() : z.id)).toUpperCase().slice(0, 8);
let gid = 0;
function cover({ seed, key, text, ic }) {
  const [a, b, c, d, ink] = (palettes[seed] || palettes[cfg.theme.seed]).c.map((x) => "#" + x), h = hash(key), lay = LAY[h % LAY.length], g = `g${gid++}`;
  const label = text ? `<text x="50" y="50" dy=".36em" text-anchor="middle" font-size="${clamp(118 / Math.max(3, text.length), 13, 38).toFixed(1)}" fill="${ink}">${esc(text)}</text>` : `<svg x="29" y="29" width="42" height="42" viewBox="0 -960 960 960"><path fill="${ink}" d="${icons[ic]}"/></svg>`;
  return `<svg class="cover" data-cv="${esc(key)}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${g})"/><path d="${shapePath(...lay[0])}" fill="${c}"/><path d="${shapePath(...lay[1])}" fill="${d}" opacity=".8"/>${label}</svg>`;
}
const coverOf = (z) => cover({ seed: z.seed, key: z.id, text: z.icon ? "" : shortName(z), ic: z.icon });
const coverMod = (m) => cover({ seed: m.seed, key: "m" + m.id, ic: m.icon || "menu_book-fill" });
const coverLab = (l) => cover({ seed: l.seed, key: "l" + l.id, ic: l.icon || "science-fill" });
const seedList = Object.keys(palettes);
const coverMix = (k) => cover({ seed: seedList[{ ulang: 1, simpan: 2, acak: 3 }[k] % seedList.length] || cfg.theme.seed, key: "x" + k, ic: MIX[k].icon });
