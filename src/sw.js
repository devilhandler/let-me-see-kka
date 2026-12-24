// Service worker LMSX: situs terbuka tanpa internet. Dibuat oleh build.mjs, jangan diubah di public/.
// Tiap berkas disimpan dengan sidik isinya (?v=…), jadi versi baru hanya mengunduh yang berubah.
const NAME = "{{CACHE}}", CORE = {{CORE}}, FILES = {{FILES}}, MODUL = {{MODUL}};
const base = new URL(self.registration.scope), all = { ...FILES, ...MODUL };
const key = (p, h) => { const u = new URL(p, base); u.search = "?v=" + h; return u.href; };
const keep = new Set(Object.entries(all).map(([p, h]) => key(p, h)));
const byUrl = new Map(Object.entries(all).map(([p, h]) => [new URL(p, base).pathname, key(p, h)]));
const clean = (r) => (r.redirected ? new Response(r.body, { status: 200, headers: r.headers }) : r);
async function store(c, p) { const k = key(p, FILES[p]); if (await c.match(k)) return; const r = await fetch(new URL(p, base), { cache: "no-cache" }); if (!r.ok) throw new Error(`${r.status} ${p}`); await c.put(k, clean(r)); }

self.addEventListener("install", (e) => e.waitUntil((async () => { const c = await caches.open(NAME); await Promise.all(CORE.map((p) => store(c, p))); await Promise.allSettled(Object.keys(FILES).map((p) => store(c, p))); })()));
self.addEventListener("activate", (e) => e.waitUntil((async () => { const c = await caches.open(NAME); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); await self.clients.claim(); })()));
self.addEventListener("message", (e) => e.data === "pakai" && self.skipWaiting());
self.addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (u.origin !== base.origin || !/^(GET|HEAD)$/.test(q.method)) return;
  const k = byUrl.get(q.mode === "navigate" && (u.pathname === base.pathname || u.pathname === base.pathname + "index.html") ? base.pathname : u.pathname); if (!k) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(k); if (hit) return q.method === "HEAD" ? new Response(null, { headers: hit.headers }) : hit;
    const r = await fetch(q); if (q.method === "GET" && r.status === 200 && !q.headers.has("range") && !/\.pdf$/i.test(u.pathname)) e.waitUntil(c.put(k, clean(r.clone())).catch(() => {}));
    return r;
  })());
});
