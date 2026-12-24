// ── Progres pengguna (localStorage) ─────────────────────────────────────────
// r[idSoal] = hasil terakhir {o:1|0, n:berapa kali}, m = disimpan, sess[kunci] = sesi yang sedang berjalan
const KEY = cfg.id + ":2";
const EMPTY = () => ({ r: {}, m: {}, sess: {}, last: null, used: {}, hist: [], pref: {} });
let S = EMPTY();
try { S = { ...EMPTY(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
let saveT, saveOK = true;
const flush = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); saveOK = true; } catch { if (saveOK) toast("Progres tidak bisa disimpan di browser ini"); saveOK = false; } };
const save = () => { if (!saveT) saveT = setTimeout(flush, 250); };
addEventListener("pagehide", () => saveT && flush());
document.addEventListener("visibilitychange", () => document.hidden && saveT && flush());
// buang soal yang sudah tidak ada di konten
for (const [k, s] of Object.entries(S.sess)) { const cur = s.ids[s.i]; s.ids = s.ids.filter((id) => QS.has(id)); s.i = Math.max(0, s.ids.indexOf(cur)); if (!s.ids.length) delete S.sess[k]; }
if (!S.sess[S.last]) S.last = null;

// ── Sesi: "daftar putar" soal ───────────────────────────────────────────────
const MIX = {
  acak: { title: "Acak", desc: "10 soal dari semua kuis", icon: "casino-fill", ids: () => shuffled([...QS.keys()]).slice(0, 10) },
  ulang: { title: "Perlu diulang", desc: "Soal yang terakhir kamu jawab salah", icon: "replay", ids: () => shuffled([...QS.keys()].filter((id) => S.r[id]?.o === 0)) },
  simpan: { title: "Disimpan", desc: "Soal yang kamu tandai", icon: "bookmark-fill", ids: () => [...QS.keys()].filter((id) => S.m[id]) },
};
const quizKey = (z) => "q:" + z.id;
function newSession(key, title, ids) {
  S.sess[key] = { key, title, ids, i: 0, a: {}, c: {}, g: {}, live: S.pref.live ?? cfg.live ?? true, ms: 0 };
  // sesi campuran lama tidak perlu ditumpuk
  const mixes = Object.keys(S.sess).filter((k) => k[0] === "x" && k !== key); while (mixes.length > 5) delete S.sess[mixes.shift()];
  return S.sess[key];
}
const started = (s) => !!s && (Object.keys(s.a).length > 0 || Object.keys(s.c).length > 0 || s.i > 0);
const has = (s, id) => { const q = QS.get(id), a = s.a[id]; if (s.c[id]) return true; if (a == null) return false; return q.type === "match" ? a.some((x) => x != null) : Array.isArray(a) ? a.length > 0 : String(a).trim() !== ""; };
const full = (s, id) => { const q = QS.get(id); return q.type === "essay" || q.type === "order" ? true : q.type === "match" ? has(s, id) && s.a[id].every((x) => x != null) && s.a[id].length === q.pairs.length : has(s, id); };
const doneCount = (s) => s.ids.filter((id) => has(s, id)).length;

// ── Penilaian: true benar · false salah · null belum/tidak dinilai ──────────
const norm = (t) => String(t).toLowerCase().normalize("NFKC").replace(/[\u2018\u2019\u201c\u201d"'`]/g, "").replace(/\s+/g, " ").trim().replace(/[.;]$/, "");
const shownOrder = (q) => (q.shown ? [...q.shown] : (() => { const r = rng(hash(q.id)); let p; do p = shuffled(q.correct.map((_, i) => i), r); while (q.correct.length > 1 && p.every((v, i) => v === i)); return p; })());
function grade(q, a, self) {
  if (q.type === "essay") return self == null ? null : !!self;
  if (a == null) return null;
  if (q.type === "single") return a === q.answer;
  if (q.type === "multi") return a.length === q.answer.length && q.answer.every((x) => a.includes(x));
  if (q.type === "short") return q.accept.some((x) => norm(x) === norm(a));
  if (q.type === "match") return q.pairs.every((p, i) => a[i] != null && plain(q.pairs[a[i]][1]) === plain(p[1]));
  if (q.type === "order") return a.length === q.correct.length && a.every((v, i) => v === i || plain(q.correct[v]) === plain(q.correct[i]));
  return null;
}
const result = (s, id) => grade(QS.get(id), s.a[id], s.g[id]);
function record(id, ok) { if (ok == null) return; const r = (S.r[id] ||= { o: 0, n: 0 }); r.o = ok ? 1 : 0; r.n++; }
function tally(s) {
  const t = { ok: 0, no: 0, blank: 0, self: 0, pts: 0, max: 0 };
  for (const id of s.ids) { const q = QS.get(id), g = result(s, id), p = q.points ?? 1; if (q.type === "essay" && g == null) { t.self++; continue; } t.max += p; if (g) { t.ok++; t.pts += p; } else if (g === false) t.no++; else t.blank++; }
  t.pct = t.max ? Math.round((100 * t.pts) / t.max) : null;
  return t;
}
const quizStat = (z) => { const seen = z.ids.filter((id) => S.r[id]), ok = seen.filter((id) => S.r[id].o).length; return { n: z.ids.length, seen: seen.length, ok, pct: seen.length ? Math.round((100 * ok) / seen.length) : null }; };
const wrongIds = () => [...QS.keys()].filter((id) => S.r[id]?.o === 0);
const mmss = (ms) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(s % 60).padStart(2, "0"); };
