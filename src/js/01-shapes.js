// ── Bentuk: siluet ala pustaka bentuk M3, semuanya 72 titik sehingga bisa saling berubah (morph) ──
const PTS = 72;
const superE = (n) => (t) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), n) + Math.pow(Math.abs(Math.sin(t)), n), 1 / n);
const cookie = (n, a) => (t) => 1 + a * Math.cos(n * t);
const petals = (n, d, r) => (t) => { let m = 0; for (let k = 0; k < n; k++) { const p = t - (k * 2 * Math.PI) / n, s = r * r - (d * Math.sin(p)) ** 2; if (s > 0) m = Math.max(m, d * Math.cos(p) + Math.sqrt(s)); } return m; };
const poly = (n, round) => (t) => { const s = (2 * Math.PI) / n, p = (((t % s) + s) % s) - s / 2; return Math.min(1 / Math.cos(p), round); };
const SHAPE = {
  circle: () => 1, square: superE(6), cookie4: cookie(4, 0.13), cookie6: cookie(6, 0.09), cookie9: cookie(9, 0.065), cookie12: cookie(12, 0.05),
  clover4: petals(4, 0.52, 0.5), clover8: petals(8, 0.72, 0.31), sunny: cookie(8, 0.12), gem: poly(6, 1.12), pentagon: poly(5, 1.17), burst: (t) => 1 + 0.16 * (1 - 2 * Math.abs(((t * 12) / (2 * Math.PI)) % 1 - 0.5) * 2),
  oval: (t) => { const u = t - Math.PI / 4; return 1 / Math.hypot(Math.cos(u) / 1.25, Math.sin(u) / 0.78); },
};
const shapePts = (name) => {
  const f = SHAPE[name] || SHAPE.circle, P = Array.from({ length: PTS }, (_, i) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / PTS, r = f(t + Math.PI / 2 + (name === "square" || name === "clover4" ? 0 : 0)); return [r * Math.cos(t), r * Math.sin(t)]; });
  const m = Math.max(...P.flat().map(Math.abs));
  return P.map(([x, y]) => [x / m, y / m]);
};
const shapePath = (name, cx, cy, r, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return "M" + shapePts(name).map(([x, y]) => `${(cx + r * (x * c - y * s)).toFixed(1)} ${(cy + r * (x * s + y * c)).toFixed(1)}`).join("L") + "Z"; };
for (const n of Object.keys(SHAPE)) root.style.setProperty(`--shape-${n}`, `polygon(${shapePts(n).map(([x, y]) => `${(50 + x * 50).toFixed(1)}% ${(50 + y * 50).toFixed(1)}%`).join(",")})`);
