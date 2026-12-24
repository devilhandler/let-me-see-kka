// ── Dasar: data, utilitas kecil ─────────────────────────────────────────────
const { cfg, quizzes, palettes, roles, icons } = window.__LMS__;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 -960 960 960" aria-hidden="true"><path d="${icons[n] || icons.info}"/></svg>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wide = () => WIDE.matches;        // 840px ke atas = kerangka desktop
const WIDE = matchMedia("(min-width:840px)"), LARGE = matchMedia("(min-width:1200px)"), HUGE = matchMedia("(min-width:1600px)");
const calm = () => root.dataset.motion === "reduced";
const plural = (n, w) => `${n} ${w}`;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffled = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// indeks: kuis per id, soal per id
const QZ = new Map(), QS = new Map();
for (const z of quizzes) {
  QZ.set(z.id, z);
  z.ids = z.questions.map((q, i) => {
    q.id ||= `${z.id}-${i + 1}`; q.n = i + 1; q.z = z;
    q.sec = (z.sections || []).filter((s) => s.from <= i + 1).pop() || null;
    q.mod = (z.modmap || []).filter((m) => m[0] <= i + 1).pop()?.[1] || z.module || null;
    QS.set(q.id, q);
    return q.id;
  });
}
const MODS = new Map((cfg.modules || []).map((m) => [m.id, m]));
const LABS = new Map((cfg.labs || []).map((l) => [l.id, l]));
const groupTitle = (id) => (cfg.groups || []).find((g) => g.id === id)?.title || "Kuis";
const TYPE = { single: "Pilihan ganda", multi: "Pilih semua yang benar", short: "Isian singkat", match: "Menjodohkan", order: "Mengurutkan", essay: "Uraian" };
