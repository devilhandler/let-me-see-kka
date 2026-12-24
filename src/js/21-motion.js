// ── Gerak ───────────────────────────────────────────────────────────────────
// Prinsip: benda kecil memantul sedikit, permukaan besar tidak memantul, halaman tidak bergeser.
const spring = (name) => { const [, ms, ease] = getComputedStyle(root).getPropertyValue("--" + name).trim().match(/^([\d.]+)ms\s*(.*)$/) || [0, 200, "ease-out"]; return { duration: +ms, easing: ease || "ease-out", fill: "both" }; };
const inView = (r) => r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

// 1. Tekan: ketukan cepat pun menahan bentuk "ditekan" sebentar, supaya perubahan bentuknya sempat terlihat
const PRESS = ".key,.btn,.ib,.opt,a.row,button.row,summary,.seg button,.bigs button,.pair>*,.chip,.tile,.card a,.qc a,.fab,.go,.browse a,.callout,#nav .dest a";
let lastPress = null;
const unpress = (el, t) => setTimeout(() => el.removeAttribute("data-press"), Math.max(0, 110 - (performance.now() - t)));
const pulse = (el) => { if (!el) return; el.setAttribute("data-press", ""); unpress(el, performance.now()); };
document.addEventListener("pointerdown", (e) => {
  if (e.button) return; const el = e.target.closest(PRESS); if (!el || el.disabled) return;
  const t = performance.now(); el.setAttribute("data-press", ""); lastPress = { el, t, rect: el.getBoundingClientRect() };
  const up = () => { unpress(el, t); for (const n of ["pointerup", "pointercancel", "dragend"]) removeEventListener(n, up, true); };
  for (const n of ["pointerup", "pointercancel", "dragend"]) addEventListener(n, up, true);
}, true);
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { const el = e.target.closest?.(PRESS); if (el) { lastPress = { el, t: performance.now(), rect: el.getBoundingClientRect() }; pulse(el); } } }, true);
const pressed = () => (lastPress && performance.now() - lastPress.t < 900 ? lastPress : null);

// 2. Sampul terbang: sampul yang ditekan berpindah ke tempat barunya, isi halaman hanya memudar
const cv = (el) => el?.dataset.cv;
const boxOf = (c) => { const b = c.closest(".art,.tile,.feat-a") || c, r = b.getBoundingClientRect(); return { r, rad: parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0 }; };
let flying = [];
const land = () => { flying.forEach((f) => f()); flying = []; };
for (const n of ["wheel", "touchmove"]) addEventListener(n, () => flying.length && land(), { passive: true });      // pengguna menggulir: langsung mendarat
function fly(from, to, c) {      // from/to: {r, rad}; c: <svg> sampul tujuan
  if (calm() || !inView(from.r) || !inView(to.r)) return;
  const size = Math.max(to.r.width, 8), k = from.r.width / size, g = document.createElement("div"), s = spring("spatial");
  g.className = "fly"; g.setAttribute("aria-hidden", "true"); g.append(c.cloneNode(true));
  g.style.cssText = `left:${to.r.left}px;top:${to.r.top}px;width:${size}px;height:${size}px`;
  const m = main.getBoundingClientRect(), inside = c.closest("#isi") && inView(to.r) && from.r.left >= m.left - 1 && from.r.top >= Math.max(0, m.top) - from.r.height, box = document.createElement("div");
  box.className = "fly-box"; if (inside) { box.dataset.in = ""; if (wide()) box.style.clipPath = insetOf(m, parseFloat(css(main, "border-top-left-radius"))); } box.append(g); document.body.append(box); const slot = c.closest(".art,.feat-a") || c; slot.style.visibility = "hidden";
  const end = () => { box.remove(); slot.style.visibility = ""; };
  flying.push(end);
  g.animate([{ transform: `translate(${from.r.left - to.r.left}px,${from.r.top - to.r.top}px) scale(${k})`, borderRadius: from.rad / k + "px" }, { transform: "none", borderRadius: to.rad + "px" }], { ...s, duration: s.duration * 1.15 }).finished.then(end, end);
}
// Halaman lama tidak dihapus seketika: isinya dipindah ke lapisan mati yang memudar di atas halaman baru
function leavePage() {
  if (calm() || !main.firstChild) return () => {}; $(".leaving")?.remove();
  const g = document.createElement("main"), r = main.getBoundingClientRect(), w = wide(), y = w ? main.scrollTop : scrollY; g.className = "leaving"; g.setAttribute("aria-hidden", "true"); g.inert = true;
  g.style.cssText = `left:${r.left}px;top:${w ? r.top : 0}px;width:${r.width}px;height:${w ? r.height : innerHeight}px;padding:${css(main, "padding")};border-radius:${css(main, "border-radius")}`;
  g.append(...main.childNodes); $$("[id]", g).forEach((e) => e.closest("svg") || e.removeAttribute("id")); g.dataset.page = main.dataset.page;
  return () => { document.body.append(g); g.scrollTop = y; const done = () => g.remove(); g.animate([{ opacity: 1 }, { opacity: 0 }], spring("effects-fast")).finished.then(done, done); };
}
// ambil posisi sampul sebelum halaman diganti; panggil hasilnya setelah halaman baru digambar
function coverHop() {
  if (calm()) return () => {}; land();
  const p = pressed(), hit = p && (p.el.closest("[data-z],.row,.tile,.card,.qc,.lib a,.feat,.mini,.album") || p.el).querySelector("[data-cv]"), head = $(".al-art [data-cv]", main), src = hit || head;
  const from = src && { ...boxOf(src), key: cv(src) };
  return () => { if (!from || !inView(from.r)) return; const all = $$(`[data-cv="${from.key}"]`, main), to = all.find((c) => c.closest(".al-art")) || (!hit || hit === head ? all.find((c) => inView(boxOf(c).r)) : null); if (to) fly(from, boxOf(to), to); };
}
// kisi ↔ daftar, atau urutan berubah: benda yang sama bergerak ke tempat barunya
let flipN = 0;
function flip(list, key, paintNew, name = "spatial") {
  if (calm()) return paintNew(); const old = new Map(list().filter((e) => inView(e.getBoundingClientRect())).map((e) => [key(e), e.getBoundingClientRect()]));
  paintNew(); const s = spring(name); main.setAttribute("data-flip", ""); const run = ++flipN; let last = null;
  for (const e of list()) { const a = old.get(key(e)), b = e.getBoundingClientRect(); if (!a || !inView(b)) continue; const k = a.width / b.width; if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(k - 1) < 0.5) continue; last = e.animate([{ transformOrigin: "0 0", transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${k})` }, { transformOrigin: "0 0", transform: "none" }], { ...s, fill: "none" }); }
  const off = () => run === flipN && main.removeAttribute("data-flip"); last ? last.finished.then(off, off) : off();
}

// 3. HP: pemutar tumbuh dari mini-player (atau tombol yang ditekan) dan menyusut kembali ke sana. Desktop: memudar, sampulnya yang terbang
const insetOf = (r, rad) => `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round ${rad}px)`;
const FULL = "inset(0px 0px 0px 0px round 0px)", css = (el, p) => getComputedStyle(el).getPropertyValue(p);
function growPlayer(start) {
  if (calm()) return;
  if (wide()) { const c = $("#p-art [data-cv]"); if (start?.cover && c) fly(start.cover, boxOf(c), c); return; }
  if (!start) return; const s = spring("spatial-pane"), bg = css(player, "background-color"), done = () => root.removeAttribute("data-growing"); root.setAttribute("data-growing", "");
  player.animate([{ clipPath: insetOf(start.r, start.rad) }, { clipPath: FULL }], { ...s, fill: "none" }).finished.then(done, done);
  player.animate([{ backgroundColor: start.bg }, { backgroundColor: bg }], { duration: s.duration * 0.3, fill: "none" });
  for (const c of player.children) c.animate([{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], { duration: s.duration, fill: "none" });
}
function playerStart() {      // dari mana pemutar muncul
  const m = $(".mini"), p = pressed(), from = m && (!p || p.el.closest("#mini")) ? m : p?.el.isConnected ? p.el : null; if (!from) return null;
  const c = (from.closest(".mini,[data-z],.feat,.album,.qc,.row") || from).querySelector("[data-cv]");
  return { r: from.getBoundingClientRect(), rad: parseFloat(css(from, "border-top-left-radius")) || 0, bg: css(from, "background-color"), cover: c && boxOf(c) };
}
function shrinkPlayer() {      // dipanggil sebelum pemutar disembunyikan; hasilnya dipanggil setelah mini-player ada
  if (calm() || wide()) return () => {};
  const g = player.cloneNode(true); g.removeAttribute("id"); g.classList.add("ghost"); g.setAttribute("aria-hidden", "true"); g.inert = true; $$("[id]", g).forEach((e) => e.closest("svg") || e.removeAttribute("id")); const y = $(".p-main", player)?.scrollTop || 0, bg = css(player, "background-color");
  return () => { const m = $(".mini"), rm = () => g.remove(); document.body.append(g); if (!m) { g.animate([{ opacity: 1 }, { opacity: 0 }], spring("effects")).finished.then(rm, rm); return; } $(".p-main", g).scrollTop = y; const s = spring("spatial-pane"), r = m.getBoundingClientRect(), done = () => g.remove();
    for (const c of g.children) c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: s.duration * 0.45, fill: "forwards" });
    g.animate([{ clipPath: FULL, backgroundColor: bg, opacity: 1 }, { opacity: 1, offset: 0.75 }, { clipPath: insetOf(r, 40), backgroundColor: css(m, "background-color"), opacity: 0 }], s).finished.then(done, done); };
}

// 4. Dadu: berputar sekali sambil gepeng-memanjang, bentuknya menjadi cookie di tengah putaran, lalu sesi dibuka
let rolling = false;
async function roll(el) {
  if (calm()) return; const d = Math.max(260, spring("spatial-slow").duration), N = 12, f = Array.from({ length: N + 1 }, (_, i) => { const p = i / N, w = Math.sin(p * 2 * Math.PI); return { transform: `rotate(${p * 360}deg) scale(${1 + w * 0.16},${1 - w * 0.13})` }; }), pips = $(".pips", el);
  pips.animate(f, { duration: d, easing: "cubic-bezier(.3,0,.2,1)" });
  setTimeout(() => (pips.dataset.f = 1 + Math.floor(Math.random() * 6)), d * 0.45);
  await el.animate([{ scale: 1, borderRadius: css(el, "border-top-left-radius") }, { scale: 0.88, borderRadius: "50%", offset: 0.5 }, { scale: 1, borderRadius: css(el, "border-top-left-radius") }], { duration: d, easing: "cubic-bezier(.3,0,.2,1)" }).finished.catch(() => {});
}

// 5. Mini-player di HP: geser kiri/kanan untuk pindah soal, geser ke atas untuk membuka
{
  let x0 = null, y0 = 0, dx = 0, dy = 0, m = null, moved = false;
  mini.addEventListener("pointerdown", (e) => { if (wide() || e.pointerType === "mouse" || !(m = e.target.closest(".mini"))) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; moved = false; });
  addEventListener("pointermove", (e) => { if (x0 == null) return; dx = e.clientX - x0; dy = e.clientY - y0; if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true; if (moved && Math.abs(dx) > Math.abs(dy)) m.style.translate = `${dx * 0.7}px 0`; });
  const up = (e) => { if (x0 == null) return; x0 = null; if (!moved) return; const s = S.sess[S.last], go2 = Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : -1) : 0, from = m.style.translate || "0px 0px"; m.style.translate = "";
    if (e.type === "pointerup" && dy < -40 && Math.abs(dy) > Math.abs(dx)) return ACT.resume();
    if (go2 && s && s.ids[s.i + go2]) { s.i += go2; save(); paint(homeSeed()); drawMini(); m = $(".mini"); }
    if (m && !calm()) m.animate([{ translate: from }, { translate: "0px 0px" }], { ...spring("spatial"), fill: "none" }); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  mini.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
