// ── LMSX sebagai aplikasi: pasang, offline, versi baru ──────────────────────
const standalone = matchMedia("(display-mode:standalone),(display-mode:minimal-ui),(display-mode:window-controls-overlay)").matches || navigator.standalone === true;
const canSW = "serviceWorker" in navigator && isSecureContext && /^http/.test(location.protocol);
let askInstall = null, justInstalled = false, touched = false;
for (const n of ["pointerdown", "keydown"]) addEventListener(n, () => (touched = true), { once: true, capture: true });
const redrawApp = () => { const b = $("#app-sec"); if (b) b.outerHTML = appSection(); if ($("#app-mod")) countMods(); };

addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); askInstall = e; redrawApp(); if (!S.pref.askApp && !P) { S.pref.askApp = 1; save(); toast("Situs ini bisa dipasang sebagai aplikasi", { label: "Pasang", run: () => ACT.install() }); } });
addEventListener("appinstalled", () => { askInstall = null; justInstalled = true; navigator.storage?.persist?.(); redrawApp(); toast("Aplikasi terpasang"); });
ACT.install = async () => {
  if (askInstall) { const e = askInstall; askInstall = null; e.prompt(); await e.userChoice; redrawApp(); return; }
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), hp = /Android/.test(navigator.userAgent), fx = /Firefox/.test(navigator.userAgent);
  const t = !isSecureContext ? "Aplikasi hanya bisa dipasang dari alamat yang diawali <b>https://</b>. Alamat Wi-Fi seperti ini belum bisa. Buka situsnya dari alamat online-nya." : ios ? "Buka situs ini di Safari, ketuk tombol <b>Bagikan</b>, lalu pilih <b>Tambah ke Layar Utama</b>." : hp ? "Buka menu browser (tiga titik), lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>." : fx ? "Buka situs ini di Chrome atau Edge, lalu pilih ikon pasang di ujung kanan bilah alamat." : "Pilih ikon pasang di ujung kanan bilah alamat, atau buka menu browser dan cari <b>Instal</b>. Kalau tidak ada, aplikasinya mungkin sudah terpasang.";
  sheet(`<div class="ask"><h2>Pasang sebagai aplikasi</h2><p>${t}</p></div><div class="ask-b"><button class="btn" data-act="sheet-x">Mengerti</button></div>`, "small");
};

// modul yang pernah dibuka disimpan di perangkat; berkas yang sama persis dipakai service worker
const modFiles = () => [...MODS.values()].filter((m) => m.file && m.h);
const modKey = (m) => { const u = new URL(m.file, document.baseURI); u.search = "?v=" + m.h; return u.href; };
const modCache = () => (canSW && navigator.serviceWorker.controller ? caches.open("lmsx:" + cfg.id) : Promise.resolve(null));
async function keepModule(m, bytes) { try { const c = m.h && (await modCache()); if (!c || (await c.match(modKey(m)))) return; const d = await bytes(); await c.put(modKey(m), new Response(d, { headers: { "content-type": "application/pdf", "content-length": String(d.byteLength) } })); if ($("#app-mod")) countMods(); } catch {} }
async function countMods() { const c = await modCache(), l = modFiles(); if (!c) return; let n = 0, left = 0; for (const m of l) (await c.match(modKey(m))) ? n++ : (left += m.b || 0); const s = $("#app-mod .two>span"); if (s) s.textContent = n === l.length ? "Semua modul sudah tersimpan" : `${n} dari ${l.length} tersimpan · sisa ${left < 1e6 ? "kurang dari 1" : Math.round(left / 1e6)} MB`; }
let pulling = false;
ACT["mods-all"] = async () => {
  if (pulling) return; const l = modFiles(), c = await modCache(); if (!c) return; pulling = true; let bad = 0;
  for (const [i, m] of l.entries()) { const s = $("#app-mod .two>span"); if (s) s.textContent = `Menyimpan ${i + 1} dari ${l.length}`; if (await c.match(modKey(m))) continue; try { const r = await fetch(m.file); if (!r.ok) throw 0; await keepModule(m, () => r.arrayBuffer()); if (!(await c.match(modKey(m)))) throw 0; } catch { bad++; } }
  pulling = false; countMods(); toast(bad ? `${bad} modul gagal disimpan. Cek internet atau ruang penyimpanan.` : "Semua modul bisa dibuka offline");
};
function appSection() {
  const on = canSW && !!navigator.serviceWorker.controller, l = modFiles(), rows = [standalone || justInstalled ? "" : row({ ic: "download", t: "Pasang sebagai aplikasi", sub: "Ikon sendiri, tanpa bilah alamat", act: "install" }), on && l.length ? row({ ic: "menu_book-fill", t: "Simpan semua modul", sub: "Menghitung…", act: "mods-all", extra: 'id="app-mod"' }) : "", on ? row({ ic: "check_circle-fill", t: "Siap dipakai offline", sub: "Soal, jawaban, dan progres tersimpan di perangkat ini" }) : ""];
  return `<section id="app-sec">${rows.some(Boolean) ? `<h2 class="lbl">Aplikasi</h2>${group(rows)}` : ""}</section>`;
}
PAGES.atur.after = () => { if ($("#app-mod")) countMods(); };

// versi baru: langsung dipakai kalau halaman baru saja dibuka; kalau sedang dipakai, tanya dulu
function useNew(w) { flush(); navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); w.postMessage("pakai"); }
const offerNew = (w) => (!touched && !P ? useNew(w) : toast("Ada versi baru", { label: "Muat ulang", run: () => useNew(w) }));
async function startApp() {
  if (!canSW) return;
  if (window.__DEV__) { for (const r of await navigator.serviceWorker.getRegistrations()) r.unregister(); caches.delete("lmsx:" + cfg.id); return; }      // npm run dev: jangan sampai versi lama tersangkut
  try {
    const r = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }), had = !!navigator.serviceWorker.controller; let seen = Date.now();
    if (r.waiting && had) offerNew(r.waiting);
    r.addEventListener("updatefound", () => { const w = r.installing; w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offerNew(w); }); });
    if (!had) navigator.serviceWorker.addEventListener("controllerchange", redrawApp, { once: true });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - seen > 18e5) { seen = Date.now(); r.update().catch(() => {}); } });
    if (standalone) navigator.storage?.persist?.();
  } catch {}
}
if (document.readyState === "complete") startApp(); else addEventListener("load", startApp);
