// Build LMSX: satu perintah, tanpa dependensi.   node build.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { palette, ROLES, DEFAULT_SEEDS } from "./tools/palette.mjs";
import { springs } from "./tools/springs.mjs";
import { appIcon } from "./tools/appicon.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(ROOT, ...p);
const read = (...p) => fs.readFileSync(at(...p), "utf8");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const sum = (b) => crypto.createHash("sha256").update(b).digest("hex").slice(0, 10);
const walk = (dir) => (fs.existsSync(at(dir)) ? fs.readdirSync(at(dir), { withFileTypes: true }).flatMap((e) => (e.name[0] === "." ? [] : e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])) : []);
const list = (dir, ext) => (fs.existsSync(at(dir)) ? fs.readdirSync(at(dir)).filter((f) => f.endsWith(ext)).sort() : []);

export async function build() {
  const t0 = Date.now();
  const cfg = (await import(pathToFileURL(at("lms.config.mjs")) + "?v=" + fs.statSync(at("lms.config.mjs")).mtimeMs)).default;

  // konten
  const quizzes = list("content/quizzes", ".json").map((f) => {
    try { return JSON.parse(read("content/quizzes", f)); }
    catch (e) { throw new Error(`content/quizzes/${f}: JSON tidak valid — ${e.message}`); }
  }).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.id.localeCompare(b.id));

  // satu palet per benih yang dipakai
  const palettes = {};
  const use = (seed) => ((palettes[seed] ??= palette(seed)), seed);
  use(cfg.theme.seed);
  let n = 0;
  for (const it of [...quizzes, ...(cfg.modules || []), ...(cfg.labs || [])]) it.seed = use(it.seed || DEFAULT_SEEDS[n++ % DEFAULT_SEEDS.length]);
  for (const s of DEFAULT_SEEDS.slice(0, 4)) use(s);     // dipakai sampul campuran (acak, perlu diulang, disimpan)

  // modul PDF di public/: sidik isi dan ukurannya, supaya bisa disimpan untuk offline
  for (const m of cfg.modules || []) if (m.file && fs.existsSync(at("public", m.file))) { const b = fs.readFileSync(at("public", m.file)); m.h = sum(b); m.b = b.length; }

  // aset
  const icons = JSON.parse(read("src/icons.json"));
  const font = (f) => `data:font/woff2;base64,${fs.readFileSync(at("src/fonts", f)).toString("base64")}`;
  const css = (springs() + list("src/css", ".css").map((f) => read("src/css", f)).join("\n")).replace(/url\(font:([\w.-]+)\)/g, (_, f) => `url(${font(f)})`);
  const js = list("src/js", ".js"), labs = list("labs", ".js");
  const code = [...js.filter((f) => !f.startsWith("99")).map((f) => read("src/js", f)), ...labs.map((f) => read("labs", f)), ...js.filter((f) => f.startsWith("99")).map((f) => read("src/js", f))].join("\n");
  const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");

  const first = palettes[cfg.theme.seed];
  const boot = `<script>(function(){try{var s=JSON.parse(localStorage.getItem(${json(cfg.id + ":2")})||"{}"),m=(s.pref&&s.pref.mode)||${json(cfg.theme.mode || "dark")};if(m=="system")m=matchMedia("(prefers-color-scheme:light)").matches?"light":"dark";document.documentElement.dataset.mode=m}catch(e){}})()</script>`;
  const app = { name: cfg.brand, icon: "quiz-fill", ...cfg.app }, role = (r, p = first.d[0]) => "#" + p.substr(ROLES.indexOf(r) * 6, 6);
  const fill = { APP: esc(app.name), TITLE: cfg.brand, BOOT: boot, CSS: css, DATA: `window.__LMS__=${json({ cfg, quizzes, palettes, roles: ROLES, icons })};`, JS: `(function(){"use strict";\n${code}\n})();`, BG: "#" + first.d[0].slice(0, 6) };
  const html = read("src/app.html").replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]);
  fs.mkdirSync(at("public"), { recursive: true });
  fs.writeFileSync(at("public/index.html"), html);
  fs.cpSync(at("src/vendor/pdfjs"), at("public/vendor/pdfjs"), { recursive: true });

  // aplikasi: ikon, manifest, service worker
  if (!icons[app.icon]) throw new Error(`app.icon "${app.icon}" belum ada → npm run icons -- ${app.icon}`);
  const look = { path: icons[app.icon], bg: role("secondary-container"), shape: role("primary"), ink: role("on-primary") }, put = (f, b) => { fs.mkdirSync(path.dirname(at("public", f)), { recursive: true }); fs.writeFileSync(at("public", f), b); };
  for (const [f, s, full] of [["icon-192", 192], ["icon-512", 512], ["maskable-192", 192, 1], ["maskable-512", 512, 1], ["apple-180", 180, 1]]) put(`app/${f}.png`, appIcon(s, { ...look, full }));
  const pic = (f, s, purpose) => ({ src: `app/${f}-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose });
  put("manifest.webmanifest", JSON.stringify({ id: "./?app=" + cfg.id, name: cfg.subject ? `${cfg.brand} · ${cfg.subject}` : cfg.brand, short_name: app.name, description: `Kuis dan modul ${cfg.subject || ""}`.trim(), lang: "id", start_url: "./", scope: "./", display: "standalone", background_color: "#" + first.d[0].slice(0, 6), theme_color: "#" + first.d[0].slice(0, 6), categories: ["education"],
    icons: [pic("icon", 192, "any"), pic("icon", 512, "any"), pic("maskable", 192, "maskable"), pic("maskable", 512, "maskable")],
    shortcuts: [["Cari", "cari"], ["Perlu diulang", "campur/ulang"], ["Disimpan", "campur/simpan"]].map(([name, h]) => ({ name, url: "./#" + h, icons: [pic("icon", 192, "any")] })) }, null, 1));
  const mods = Object.fromEntries((cfg.modules || []).filter((m) => m.h).map((m) => [m.file, m.h])), files = { "./": sum(html) }, big = [];
  for (const f of walk("public")) { const p = f.slice(7); if (p === "index.html" || p === "sw.js" || mods[p] || /\.pdf$/i.test(p)) continue; const b = fs.readFileSync(at(f)); if (b.length > 5e6) { big.push(p); continue; } files[encodeURI(p)] = sum(b); }
  const js1 = (o) => JSON.stringify(o), sw = { CACHE: "lmsx:" + cfg.id, CORE: js1(["./", "manifest.webmanifest", "app/icon-192.png"]), FILES: js1(files), MODUL: js1(Object.fromEntries(Object.entries(mods).map(([p, h]) => [encodeURI(p), h]))) };
  put("sw.js", read("src/sw.js").replace(/\{\{(\w+)\}\}/g, (_, k) => sw[k]));
  if (big.length) console.warn(`! di atas 5 MB, tidak ikut disimpan offline: ${big.join(", ")}`);

  const soal = quizzes.reduce((s, q) => s + q.questions.length, 0);
  console.log(`✓ public/index.html · ${Math.round(html.length / 1024)} KB · ${quizzes.length} kuis · ${soal} soal · ${Object.keys(palettes).length} palet · ${Date.now() - t0} ms`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build().catch((e) => { console.error("✗", e.message); process.exit(1); });
