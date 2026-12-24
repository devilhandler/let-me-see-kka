// Pegas Material 3 (Cepat dan Expressive) → easing CSS linear().
// Angka skema expressive berasal dari M3; durasi = saat pegas sudah diam (hasil simulasi).
const SCHEMES = {
  // skema bawaan LMSX: pantulan sama dengan Expressive (rasio redaman 0.6 / 0.8), pegasnya lebih kaku sehingga tiba lebih cepat
  fast: { "spatial-fast": [1500, 0.6], "spatial": [900, 0.75], "spatial-slow": [500, 0.8], "spatial-pane": [900, 1], "effects-fast": [5000, 1], "effects": [3800, 1], "effects-slow": [2000, 1] },
  expressive: { "spatial-fast": [800, 0.6], "spatial": [380, 0.8], "spatial-slow": [200, 0.8], "spatial-pane": [500, 1], "effects-fast": [3800, 1], "effects": [1600, 1], "effects-slow": [800, 1] },
};
function curve([k, z]) {
  const w = Math.sqrt(k), x = (t) => z >= 1 ? 1 - Math.exp(-w * t) * (1 + w * t)
    : 1 - Math.exp(-z * w * t) * (Math.cos(w * Math.sqrt(1 - z * z) * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(w * Math.sqrt(1 - z * z) * t));
  let end = 0; for (let t = 0; t < 3; t += 0.002) if (Math.abs(1 - x(t)) > 0.004) end = t;
  const N = 28, pts = Array.from({ length: N + 1 }, (_, i) => (i === N ? 1 : +x((end * i) / N).toFixed(3)));
  return `${Math.round(end * 1000)}ms linear(${pts.join(",")})`;
}
export function springs() {
  const block = (s) => Object.entries(SCHEMES[s]).map(([n, v]) => `--${n}:${curve(v)};`).join("");
  return `:root{${block("fast")}}\n:root[data-motion=expressive]{${block("expressive")}}\n:root[data-motion=reduced]{--spatial-fast:1ms linear;--spatial:1ms linear;--spatial-slow:1ms linear;--spatial-pane:1ms linear;--effects-fast:100ms linear;--effects:120ms linear;--effects-slow:150ms linear;}\n`;
}
