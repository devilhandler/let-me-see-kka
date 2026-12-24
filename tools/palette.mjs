// Membuat palet warna Material 3 (spesifikasi 2025, varian Vibrant) dari satu warna benih.
import * as M from "./vendor/mcu.mjs";
const D = new M.MaterialDynamicColors();
const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const MD = ["background", "surface", "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer", "surfaceContainerHigh", "surfaceContainerHighest",
  "onSurface", "onSurfaceVariant", "outline", "outlineVariant", "primary", "onPrimary", "primaryContainer", "onPrimaryContainer",
  "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer", "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer",
  "error", "onError", "errorContainer", "onErrorContainer", "inverseSurface", "inverseOnSurface"];
export const ROLES = [...MD.map(kebab), "success", "on-success", "success-container", "on-success-container"];
export const LEVELS = [0, 0.5, 1];                    // kontras: standar, sedang, tinggi
export const DEFAULT_SEEDS = ["#ff6f5c", "#6fbf3a", "#5b7cff", "#ff9f1a", "#e052c8", "#10b59a", "#9a5cff", "#d9c400", "#22a7f0", "#ff4f86"];
const hex = (h, c, t) => M.hexFromArgb(M.Hct.from(((h % 360) + 360) % 360, c, t).toInt()).slice(1);

export function palette(seed) {
  const src = M.argbFromHex(seed), H = M.Hct.fromInt(src);
  // success (tidak ada di M3): hijau yang digeser ke arah benih supaya tidak asing di palet
  const okHue = M.Hct.fromInt(M.Blend.harmonize(M.argbFromHex("#2fc46b"), src)).hue;
  const out = { d: [], l: [] };
  for (const [k, dark] of [["d", true], ["l", false]])
    for (const lv of LEVELS) {
      const s = new M.SchemeVibrant(H, dark, lv, "2025", "phone");
      const md = MD.map((r) => M.hexFromArgb(D[r]().getArgb(s)).slice(1));
      const ok = dark ? [[okHue, 60, 84], [okHue, 40, 12], [okHue, 48, lv ? 24 : 30], [okHue, 30, 94]] : [[okHue, 60, 34], [okHue, 10, 100], [okHue, 48, 88], [okHue, 48, 18]];
      out[k].push([...md, ...ok.map((x) => hex(...x))].join(""));
    }
  // warna sampul: tetap sama di mode gelap/terang, seperti sampul album
  const h = H.hue;
  out.c = [hex(h, 78, 74), hex(h + 34, 80, 66), hex(h - 34, 70, 84), hex(h + 74, 72, 58), hex(h + 6, 60, 14)];
  return out;
}
