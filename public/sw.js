// Service worker LMSX: situs terbuka tanpa internet. Dibuat oleh build.mjs, jangan diubah di public/.
// Tiap berkas disimpan dengan sidik isinya (?v=…), jadi versi baru hanya mengunduh yang berubah.
const NAME = "lmsx:kka", CORE = ["./","manifest.webmanifest","app/icon-192.png"], FILES = {"./":"0679db564c","app/apple-180.png":"facfb65024","app/icon-192.png":"bd7d387f3c","app/icon-512.png":"47b7af7c12","app/maskable-192.png":"76b30a39b2","app/maskable-512.png":"adeab9ede0","manifest.webmanifest":"b1506c249a","vendor/pdfjs/LICENSE":"0d542e0c88","vendor/pdfjs/pdf.min.mjs":"522ad2c83b","vendor/pdfjs/pdf.worker.min.mjs":"b4c8353ded","vendor/pdfjs/wasm/jbig2.wasm":"466f45c2a6","vendor/pdfjs/wasm/jbig2_nowasm_fallback.js":"7015022339","vendor/pdfjs/wasm/LICENSE_JBIG2":"9e66b7f1b9","vendor/pdfjs/wasm/LICENSE_OPENJPEG":"a6af136f3e","vendor/pdfjs/wasm/LICENSE_PDFJS_JBIG2":"aad3cce098","vendor/pdfjs/wasm/LICENSE_PDFJS_OPENJPEG":"717fc62da0","vendor/pdfjs/wasm/LICENSE_PDFJS_QCMS":"508a77d2e7","vendor/pdfjs/wasm/LICENSE_PDFJS_QUICKJS":"7fdaed3d93","vendor/pdfjs/wasm/LICENSE_QCMS":"36d847ae88","vendor/pdfjs/wasm/LICENSE_QUICKJS":"598fd7fc92","vendor/pdfjs/wasm/openjpeg.wasm":"7ea4b2b046","vendor/pdfjs/wasm/openjpeg_nowasm_fallback.js":"2855f1590e","vendor/pdfjs/wasm/qcms_bg.wasm":"663d86126d","visualizer/app.html":"e90174c45b","visualizer/jscpp.js":"b6e09386bb"}, MODUL = {"modul/Cheat_Sheet_KKA_EAS_v2.pdf":"a9fcf3fbda"};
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
