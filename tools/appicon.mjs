// Ikon aplikasi (PNG) digambar dari ikon di src/icons.json, tanpa dependensi: urai path → isi bentuk → tulis PNG.
import zlib from "node:zlib";

function flatten(d) {      // path SVG → daftar poligon
  const tok = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g), out = []; let i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = "", cur = null;
  const n = () => +tok[i++], to = (a, b) => { cur.push([a, b]); x = a; y = b; };
  const curve = (p) => { const [x0, y0] = [x, y], N = 14; for (let k = 1; k <= N; k++) { const t = k / N, u = 1 - t; cur.push(p.length === 2 ? [u * u * x0 + 2 * u * t * p[0][0] + t * t * p[1][0], u * u * y0 + 2 * u * t * p[0][1] + t * t * p[1][1]] : [u ** 3 * x0 + 3 * u * u * t * p[0][0] + 3 * u * t * t * p[1][0] + t ** 3 * p[2][0], u ** 3 * y0 + 3 * u * u * t * p[0][1] + 3 * u * t * t * p[1][1] + t ** 3 * p[2][1]]); } [x, y] = p.at(-1); };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) c = tok[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), X = r ? x : 0, Y = r ? y : 0;
    if (C === "Z") { x = sx; y = sy; last = C; continue; }
    if (C === "M") { cur = []; out.push(cur); to(X + n(), Y + n()); sx = x; sy = y; c = r ? "l" : "L"; }
    else { if (last === "Z") { cur = [[x, y]]; out.push(cur); }
      if (C === "L") to(X + n(), Y + n()); else if (C === "H") to(X + n(), y); else if (C === "V") to(x, Y + n());
      else if (C === "Q") { px = X + n(); py = Y + n(); curve([[px, py], [X + n(), Y + n()]]); }
      else if (C === "T") { if (last !== "Q" && last !== "T") { px = x; py = y; } px = 2 * x - px; py = 2 * y - py; curve([[px, py], [X + n(), Y + n()]]); }
      else if (C === "C" || C === "S") { let a = [2 * x - px, 2 * y - py]; if (C === "C") a = [X + n(), Y + n()]; else if (last !== "C" && last !== "S") a = [x, y]; px = X + n(); py = Y + n(); curve([a, [px, py], [X + n(), Y + n()]]); }
      else throw new Error(`perintah path "${c}" belum didukung untuk ikon aplikasi`); }
    last = C;
  }
  return out;
}
function fill(px, S, polys, [R, G, B]) {      // aturan nonzero, tepi dihaluskan
  const SUB = 8, cov = new Float32Array(S);
  for (let y = 0; y < S; y++) {
    cov.fill(0);
    for (let s = 0; s < SUB; s++) {
      const Y = y + (s + 0.5) / SUB, hit = [];
      for (const p of polys) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[1] <= Y !== b[1] <= Y) hit.push([a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); }
      hit.sort((a, b) => a[0] - b[0]);
      for (let k = 0, w = 0; k < hit.length - 1; k++) { w += hit[k][1]; if (!w) continue; const a = Math.max(0, hit[k][0]), b = Math.min(S, hit[k + 1][0]); for (let x = Math.floor(a); x < b; x++) cov[x] += (Math.min(b, x + 1) - Math.max(a, x)) / SUB; }
    }
    for (let x = 0; x < S; x++) { const a = Math.min(1, cov[x]); if (a <= 0) continue; const o = (y * S + x) * 4, A = px[o + 3] / 255, T = a + A * (1 - a); [R, G, B].forEach((c, k) => (px[o + k] = Math.round((c * a + px[o + k] * A * (1 - a)) / T))); px[o + 3] = Math.round(T * 255); }
  }
}
const CRC = Int32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1; return n; });
const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length); b.write(type, 4, "latin1"); data.copy(b, 8); let c = -1; for (let i = 4; i < 8 + data.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); b.writeUInt32BE((c ^ -1) >>> 0, 8 + data.length); return b; };
function png(px, S) {
  const raw = Buffer.alloc((S * 4 + 1) * S); for (let y = 0; y < S; y++) Buffer.from(px.buffer, y * S * 4, S * 4).copy(raw, y * (S * 4 + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(S, 0); head.writeUInt32BE(S, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace("#", "").substr(i, 2), 16));
/** full = latar penuh (maskable/iOS); selain itu hanya bentuk cookie dengan latar transparan */
export function appIcon(S, { path, bg, shape, ink, full }) {
  const px = new Uint8ClampedArray(S * S * 4), c = S / 2, r = S * (full ? 0.365 : 0.47);
  if (full) fill(px, S, [[[0, 0], [S, 0], [S, S], [0, S]]], rgb(bg));
  fill(px, S, [Array.from({ length: 360 }, (_, i) => { const t = (i * Math.PI) / 180, q = (r * (1 + 0.065 * Math.cos(9 * t))) / 1.065; return [c + q * Math.sin(t), c - q * Math.cos(t)]; })], rgb(shape));
  const k = (r * 1.12) / 960; fill(px, S, flatten(path).map((p) => p.map(([x, y]) => [c + (x - 480) * k, c + (y + 480) * k])), rgb(ink));
  return png(px, S);
}
