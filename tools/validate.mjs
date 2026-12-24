// Memeriksa konten sebelum build:  npm run validate
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = (await import(new URL("../lms.config.mjs", import.meta.url))).default;
const icons = JSON.parse(fs.readFileSync(path.join(ROOT, "src/icons.json"), "utf8"));
const err = [], warn = [], ids = new Set(), qids = new Set();
const groups = new Set((cfg.groups || []).map((g) => g.id)), mods = new Set((cfg.modules || []).map((m) => m.id)), labs = new Set((cfg.labs || []).map((l) => l.id));
const dir = path.join(ROOT, "content/quizzes"), hex = /^#[0-9a-f]{6}$/i;
let total = 0;
const checkLook = (o, at) => { if (o.seed && !hex.test(o.seed)) err.push(`${at}: seed harus #rrggbb`); if (o.icon && !icons[o.icon]) err.push(`${at}: ikon "${o.icon}" belum ada → npm run icons -- ${o.icon}`); };
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  let z; try { z = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch (e) { err.push(`${f}: JSON rusak (${e.message})`); continue; }
  if (!/^[\w-]+$/.test(z.id || "")) err.push(`${f}: id wajib, hanya huruf/angka/-/_`);
  if (ids.has(z.id)) err.push(`${f}: id "${z.id}" dipakai dua kali`); ids.add(z.id);
  if (!z.title) err.push(`${f}: title kosong`);
  if (!groups.has(z.group)) err.push(`${f}: group "${z.group}" tidak ada di lms.config.mjs`);
  for (const m of [z.module, ...(z.modmap || []).map((x) => x[1])]) if (m && !mods.has(m)) warn.push(`${f}: modul "${m}" tidak ada di lms.config.mjs`);
  checkLook(z, f);
  if (!z.questions?.length) { err.push(`${f}: belum ada soal`); continue; }
  for (const s of z.sections || []) if (!(s.from >= 1 && s.from <= z.questions.length)) err.push(`${f}: bagian "${s.title}" mulai di soal ${s.from}, di luar jangkauan`);
  z.questions.forEach((q, i) => {
    total++; const at = `${f} soal ${i + 1}`, id = q.id || `${z.id}-${i + 1}`, n = q.options?.length || 0, need = (c, m) => c || err.push(`${at}: ${m}`);
    if (qids.has(id)) err.push(`${at}: id "${id}" dipakai dua kali`); qids.add(id);
    need(q.q, "q (isi soal) kosong");
    if (q.type === "single") need(n >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < n, "answer harus indeks opsi (mulai 0)");
    else if (q.type === "multi") need(n >= 2 && Array.isArray(q.answer) && q.answer.length && q.answer.every((x) => Number.isInteger(x) && x >= 0 && x < n), "answer harus daftar indeks opsi");
    else if (q.type === "short") need(q.accept?.length, "accept kosong");
    else if (q.type === "match") need(q.pairs?.length >= 2 && q.pairs.every((p) => p.length === 2), "pairs harus [[kiri, kanan], …]");
    else if (q.type === "order") { need(q.correct?.length >= 2, "correct minimal 2 butir"); if (q.shown) need(q.shown.length === q.correct?.length && [...q.shown].sort((a, b) => a - b).every((v, k) => v === k), "shown bukan permutasi dari correct"); }
    else if (q.type === "essay") need(q.model, "model (jawaban model) kosong");
    else err.push(`${at}: tipe "${q.type}" tidak dikenal`);
    if (q.image && !/^https?:/.test(q.image) && !fs.existsSync(path.join(ROOT, "public", q.image))) err.push(`${at}: gambar public/${q.image} tidak ada`);
    if (q.lab && !labs.has(q.lab.id)) warn.push(`${at}: lab "${q.lab.id}" belum terdaftar, tombolnya disembunyikan`);
  });
}
for (const m of cfg.modules || []) { checkLook(m, `modul ${m.id}`); if (m.file && !fs.existsSync(path.join(ROOT, "public", m.file))) warn.push(`modul ${m.id}: public/${m.file} tidak ada${m.drive ? ", memakai Google Drive" : ""}`); }
for (const l of cfg.links || []) { checkLook(l, `tautan ${l.title}`); if (l.image && !fs.existsSync(path.join(ROOT, "public", l.image))) err.push(`tautan ${l.title}: public/${l.image} tidak ada`); }
for (const l of cfg.labs || []) { checkLook(l, `lab ${l.id}`); if (!fs.existsSync(path.join(ROOT, "labs", l.id + ".js"))) err.push(`lab ${l.id}: labs/${l.id}.js tidak ada`); }
const show = (a, s) => { a.slice(0, 40).forEach((x) => console.log(`${s} ${x}`)); if (a.length > 40) console.log(`${s} … dan ${a.length - 40} lagi`); };
show(warn, "!"); show(err, "✗");
console.log(err.length ? `\n${err.length} kesalahan` : `✓ ${ids.size} kuis, ${total} soal, tidak ada kesalahan`);
process.exit(err.length ? 1 : 0);
