// ── Kerangka: rute, navigasi, lembar bawah, pesan singkat ───────────────────
const PAGES = {}, ACT = {};
const NAV = [["beranda", "Beranda", "home"], ["cari", "Cari", "search"], ["pustaka", "Pustaka", "collections_bookmark"]];
const parent = { kuis: "pustaka", modul: "pustaka", lab: "pustaka", hasil: "pustaka", riwayat: "beranda", atur: "beranda" };
const main = $("#isi"), nav = $("#nav"), mini = $("#mini"), player = $("#player"), sheetEl = $("#sheet");
let cleanup = [], here = "", behind = "#beranda";
const onLeave = (f) => cleanup.push(f);
const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

// Rel navigasi. HP: 3 tujuan di bawah. Desktop: rel lebar berisi tujuan + semua kuis, modul, lab.
function drawNav(page, args = []) {
  const on = PAGES[page] && NAV.some((n) => n[0] === page) ? page : wide() ? "" : parent[page] || "beranda", w = wide();
  if (!nav.firstChild) nav.innerHTML = `<button class="fab" data-act="fab"></button><div class="dest">${NAV.map(([id, t, ic]) => `<a href="#${id}" data-nav="${id}"><span class="ind">${icon(ic)}${icon(ic + "-fill", "f")}</span><span>${t}</span></a>`).join("")}</div><div class="lib"></div>`;
  $$(".dest a", nav).forEach((a) => (a.dataset.nav === on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  $$(".t-r a", topbar).forEach((a) => (a.hash === "#" + page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  const lib = $(".lib", nav), y = lib.scrollTop; if (!w) { lib.innerHTML = ""; return; }
  const s = S.sess[S.last], live = s && !s.done && started(s), fab = $(".fab", nav);
  fab.innerHTML = `${icon(live ? "play_arrow-fill" : "casino-fill")}<span>${live ? "Lanjutkan" : "10 soal acak"}</span>`; fab.setAttribute("aria-label", live ? `Lanjutkan ${s.title}` : "Kerjakan 10 soal acak");
  const cur = page + "/" + (args[0] || ""), link = (h, art, t, sub, z = "") => `<a href="#${h}" ${h === cur ? 'aria-current="page"' : ""} ${z ? `data-z="${z}"` : ""} ${live && z && s.key === "q:" + z ? "data-live" : ""} aria-label="${esc(t)}"><span class="art s40">${art}</span><span class="two"><b>${esc(t)}</b><span>${sub}</span></span></a>`;
  const gs = (cfg.groups || []).map((g) => [g.title, quizzes.filter((z) => z.group === g.id).map((z) => link(`kuis/${z.id}`, coverOf(z), z.nav || z.title, quizLine(z), z.id))]);
  gs.push(["Modul", [...MODS.values()].map((m) => link(`modul/${m.id}`, coverMod(m), m.title, "Modul"))], ["Lab", [...LABS.values()].map((l) => link(`lab/${l.id}`, coverLab(l), l.title, "Lab"))]);
  lib.innerHTML = gs.filter((g) => g[1].length).map(([t, a]) => `<h2>${esc(t)}</h2>${a.join("")}`).join(""); lib.scrollTop = y;
}
ACT.fab = () => { const s = S.sess[S.last]; s && !s.done && started(s) ? ACT.resume() : startMix("acak"); };

// Bilah atas desktop: tombol rel, merek, pencarian di semua halaman, riwayat, pengaturan
const topbar = $("#top");
function drawTop() {
  topbar.innerHTML = `<div class="t-l"><button class="ib" data-act="rail" aria-label="Lebarkan atau ciutkan navigasi">${icon("menu")}</button><a class="brand" href="#beranda"><i></i><b>${esc(cfg.brand)}</b></a></div>
    <label class="search">${icon("search")}<input id="ts" type="search" placeholder="Cari soal, jawaban, atau topik" autocomplete="off" aria-label="Cari soal"><kbd>/</kbd></label>
    <div class="t-r"><a class="ib" href="#riwayat" aria-label="Riwayat">${icon("history")}</a><a class="ib" href="#atur" aria-label="Pengaturan">${icon("settings")}</a></div>`;
  let t; const i = $("#ts");
  i.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { find.s = i.value; find.n = 30; find.at = 0; if (main.dataset.page !== "cari") { find.z = ""; go("#cari"); } else drawFind(); }, 110); });
  i.addEventListener("keydown", (e) => { if (main.dataset.page === "cari" && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); pickFind(find.at + (e.key === "ArrowDown" ? 1 : -1)); } if (e.key === "Escape") i.blur(); if (e.key === "Enter" && main.dataset.page !== "cari") go("#cari"); });
}
const setRail = () => (root.dataset.rail = LARGE.matches && S.pref.rail !== "slim" ? "full" : "slim");
ACT.rail = () => { S.pref.rail = root.dataset.rail === "full" ? "slim" : "full"; save(); setRail(); };
// bilah atas halaman anak: tombol kembali; judul besar mengikuti di bawahnya
const backBar = (right = "") => `<header class="bar"><button class="ib" data-act="back" aria-label="Kembali">${icon("arrow_back")}</button><span class="grow"></span>${right}</header>`;
const head = (title, href, label) => `<div class="sec"><h2>${title}</h2>${href ? `<a class="go" href="${href}" aria-label="${label || "Lihat semua"}">${icon("chevron_right")}</a>` : ""}</div>`;

let first = true;
function route() {
  const [page, ...args] = decodeURIComponent(location.hash.slice(1) || "beranda").split("/");
  closeSheet(true);
  if (page === "soal") { if (!here) { here = "x"; render("beranda", []); } return openPlayer(args.join("/")); }
  const wasPlayer = !player.hidden, shrink = wasPlayer ? shrinkPlayer() : null, back = wasPlayer && wide() ? $("#p-art [data-cv]") : null, art = back && { ...boxOf(back), key: cv(back) };
  if (wasPlayer) hidePlayer();
  const h = location.hash || "#beranda", same = here === h; behind = h; here = h;
  render(page, args, wasPlayer && same, wasPlayer);
  shrink?.();
  if (art && !calm()) { const c = $$(`[data-cv="${art.key}"]`).find((x) => x.closest(".mini,.al-art,.feat-a") && inView(boxOf(x).r)); if (c) fly(art, boxOf(c), c); }
  first = false;
}
// di desktop yang menggulir adalah panel isi, bukan jendela
const scrolls = {}, getY = () => (wide() ? main.scrollTop : scrollY), setY = (y) => { if (wide()) main.scrollTop = y; else scrollTo(0, y); };
function render(page, args, keep, fromPlayer) {
  if (!PAGES[page]) { page = "beranda"; args = []; }
  const hop = first || keep || !player.hidden ? null : coverHop();
  const y = getY(); cleanup.forEach((f) => f()); cleanup = [];
  main.dataset.page = page;
  const seed = PAGES[page].seed?.(...args); paint(seed || homeSeed());
  const leave = first || keep || !player.hidden || fromPlayer ? null : leavePage();
  main.innerHTML = PAGES[page](...args); leave?.();
  if (!first && !keep) { main.classList.remove("swap"); void main.offsetWidth; main.classList.add("swap"); }
  const ts = $("#ts"); if (ts && ts !== document.activeElement) ts.value = page === "cari" ? find.s : "";
  PAGES[page].after?.(...args);
  drawNav(page, args); drawMini();
  const t = $("h1", main)?.textContent; document.title = t ? `${t} · ${cfg.brand}` : cfg.brand;
  setY(keep ? y : scrolls[location.hash] || 0); hop?.();
  if (!first && !keep && document.activeElement !== ts) main.focus({ preventScroll: true });
}
const onScroll = () => { if (player.hidden) scrolls[here] = getY(); root.toggleAttribute("data-scrolled", getY() > 8); };
addEventListener("scroll", onScroll, { passive: true }); main.addEventListener("scroll", onScroll, { passive: true });
for (const m of [WIDE, LARGE]) m.addEventListener("change", () => { setRail(); if (player.hidden) { const [p, ...a] = decodeURIComponent(location.hash.slice(1) || "beranda").split("/"); render(p, a, true); } });
addEventListener("hashchange", route);

// ── Mini-player ─────────────────────────────────────────────────────────────
function drawMini() {
  const w = wide(), s = S.sess[S.last], show = s && !s.done && started(s) && player.hidden && !(w && main.dataset.page === "beranda");      // Beranda desktop sudah punya kartu "Lanjutkan"
  root.toggleAttribute("data-mini", !!show);
  if (!show) { mini.innerHTML = ""; return; }
  const q = QS.get(s.ids[s.i]), n = s.ids.length, old = !!mini.firstChild;
  mini.innerHTML = `<div class="mini ${old ? "still" : ""}" style="--v:${(doneCount(s) / n) * 100}">
    <button class="mini-open" data-act="resume" aria-label="Lanjutkan ${esc(s.title)}, soal ${s.i + 1} dari ${n}"><span class="mini-art">${coverOf(q.z)}</span><span class="two"><b>${esc(s.title)}</b><span>Soal ${s.i + 1} dari ${n}</span></span></button>
    ${w ? `<div class="mini-bar"><span class="clip">${esc(q.title || plain(q.q))}</span><span class="slider" style="--p:${n > 1 ? s.i / (n - 1) : 1}"><i></i><b></b><em></em><output>${s.i + 1}</output><input type="range" min="1" max="${n}" value="${s.i + 1}" aria-label="Nomor soal"></span></div>` : ""}
    <button class="ib tone" data-act="mini-step" data-v="-1" aria-label="Soal sebelumnya" ${s.i ? "" : "disabled"}>${icon("skip_previous-fill")}</button>
    <button class="ib fill" data-act="resume" aria-label="Lanjutkan">${icon("play_arrow-fill")}</button>
    <button class="ib tone" data-act="mini-step" data-v="1" aria-label="Soal berikutnya" ${s.i < n - 1 ? "" : "disabled"}>${icon("skip_next-fill")}</button></div>`;
  const r = $("input", mini); if (!r) return;
  r.addEventListener("input", () => { r.parentNode.classList.add("drag"); r.parentNode.style.setProperty("--p", (r.value - 1) / (n - 1)); $("output", mini).textContent = r.value; });
  r.addEventListener("change", () => { s.i = +r.value - 1; save(); drawMini(); });
}

// ── Lembar bawah / dialog ───────────────────────────────────────────────────
let sheetDone = null;
// `at` (tombol atau {x, y}): di desktop lembar muncul sebagai menu di dekatnya
function sheet(html, cls = "", at) {
  const menu = at && wide();
  sheetEl.className = cls + (menu ? " menu" : "");
  sheetEl.innerHTML = `<div class="sheet"><div class="grip" aria-hidden="true"></div>${html}</div>`;
  if (!sheetEl.open) sheetEl.showModal();
  const s = $(".sheet", sheetEl); const c = $(".row[aria-current],.qi[aria-current]", s); s.scrollTop = c ? c.offsetTop - (s.clientHeight - c.offsetHeight) / 2 : 0; sheetEl.scrollTop = 0;      // jangan scrollIntoView: ikut menggulir <dialog> dan melawan animasi naik
  if (menu) {
    const b = at.getBoundingClientRect?.() || { left: at.x, right: at.x, bottom: at.y, top: at.y }, W = s.offsetWidth, H = s.offsetHeight, left = b.left + W > innerWidth - 12 ? b.right - W : b.left, below = b.bottom + 6 + H < innerHeight - 12;
    s.style.left = clamp(left, 12, innerWidth - W - 12) + "px"; s.style.top = (below ? b.bottom + 6 : Math.max(12, Math.min(b.top - H - 6, innerHeight - H - 12))) + "px"; s.style.transformOrigin = `${left < b.left ? "right" : "left"} ${below ? "top" : "bottom"}`;
  }
  return new Promise((r) => (sheetDone = r));
}
function closeSheet(now, v) {
  if (!sheetEl.open) return;
  const fin = () => { sheetEl.classList.remove("out"); sheetEl.close(); };
  sheetDone?.(v); sheetDone = null;
  if (now || calm()) fin(); else { sheetEl.classList.add("out"); setTimeout(fin, 100); }
}
sheetEl.addEventListener("cancel", (e) => { e.preventDefault(); closeSheet(); });
sheetEl.addEventListener("click", (e) => e.target === sheetEl && closeSheet());
{ // geser ke bawah untuk menutup
  let y0 = null, dy = 0;
  sheetEl.addEventListener("pointerdown", (e) => { if (e.target.closest(".grip")) { y0 = e.clientY; sheetEl.setPointerCapture(e.pointerId); } });
  sheetEl.addEventListener("pointermove", (e) => { if (y0 != null) { dy = Math.max(0, e.clientY - y0); $(".sheet", sheetEl).style.translate = `0 ${dy}px`; } });
  const up = () => { if (y0 == null) return; y0 = null; const el = $(".sheet", sheetEl); if (dy > 90) closeSheet(); else el.style.translate = ""; dy = 0; };
  sheetEl.addEventListener("pointerup", up); sheetEl.addEventListener("pointercancel", up);
}
const sheetHead = (art, title, sub) => `<div class="sh-head">${art ? `<span class="art s72">${art}</span>` : ""}<div class="two"><h2>${title}</h2>${sub ? `<span>${sub}</span>` : ""}</div></div>`;
const bigs = (a) => `<div class="bigs">${a.map(([ic, t, act, extra = ""]) => `<button data-act="${act}" ${extra}>${icon(ic)}<span>${t}</span></button>`).join("")}</div>`;
const row = ({ ic, t, sub, act, href, extra = "", end = "", cls = "", art = "" }) => { const tag = href ? "a" : act ? "button" : "div"; return `<${tag} class="row ${cls}" ${href ? `href="${href}"${/^http/.test(href) ? ' target="_blank" rel="noopener"' : ""}` : ""} ${act ? `data-act="${act}"` : ""} ${extra}>${art ? `<span class="art s56">${art}</span>` : ic ? icon(ic) : ""}<span class="two"><b>${t}</b>${sub ? `<span>${sub}</span>` : ""}</span>${end}</${tag}>`; };
const group = (a) => `<div class="group">${a.filter(Boolean).join("")}</div>`;
const ask = (title, body, yes, no = "Batal") => sheet(`<div class="ask"><h2>${title}</h2><p>${body}</p></div><div class="ask-b"><button class="btn tone" data-act="sheet-x">${no}</button><button class="btn" data-act="sheet-ok">${yes}</button></div>`, "small");

let toastT;
function toast(msg, act) {
  const t = $("#toast"); clearTimeout(toastT);
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button data-act="toast">${esc(act.label)}</button>` : ""}`; t.run = act?.run; t.classList.add("on");
  toastT = setTimeout(() => t.classList.remove("on"), act ? 6000 : 3200);
}

// ── Aksi: satu pendengar klik untuk semua tombol [data-act] ─────────────────
Object.assign(ACT, {
  back: () => (history.length > 1 && !fresh ? history.back() : go("#" + (parent[main.dataset.page] || "beranda"))),
  "sheet-x": () => closeSheet(), "sheet-ok": () => closeSheet(false, true),
  toast: () => { const t = $("#toast"); t.classList.remove("on"); t.run?.(); },
  resume: () => S.last && go("#soal/" + S.last),
  "mini-step": (b) => { const s = S.sess[S.last]; s.i = clamp(s.i + +b.dataset.v, 0, s.ids.length - 1); save(); paint(PAGES[main.dataset.page].seed?.(...decodeURIComponent(location.hash.slice(1)).split("/").slice(1)) || homeSeed()); drawMini(); },
});
let fresh = true; addEventListener("hashchange", () => (fresh = false));
document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (!b || b.disabled || b.getAttribute("aria-disabled") === "true") return; const f = ACT[b.dataset.act]; if (f) { if (b.tagName === "A") e.preventDefault(); f(b, e); } });
// tombol grup tersambung (radio)
const seg = (name, opts, val, act) => `<div class="seg" role="radiogroup" aria-label="${name}">${opts.map(([v, t, ic]) => `<button role="radio" aria-checked="${String(v) === String(val)}" data-act="${act}" data-v="${v}">${ic ? icon(ic) : ""}<span>${t}</span></button>`).join("")}</div>`;

// ── Kebiasaan desktop: keterangan saat diarahkan, klik kanan pada kuis ──────
{
  const tip = document.createElement("div"); tip.id = "tip"; tip.setAttribute("aria-hidden", "true"); document.body.append(tip);
  let t, on; const hide = () => { clearTimeout(t); on = null; tip.classList.remove("on"); };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return; const b = e.target.closest(".grab,.ib[aria-label],.pair>*,.p-seg button[aria-label],[data-rail=slim] .lib a,[data-rail=slim] .fab,.seg.icons button"); if (b === on) return; hide(); if (!b || root.hasAttribute("data-resizing") || (b.matches(".grab") && (S.pref.w || S.pref.noside || S.pref.noq))) return; on = b;
    t = setTimeout(() => { if (!b.isConnected) return; tip.textContent = b.dataset.tip || b.getAttribute("aria-label") || b.textContent; const r = b.getBoundingClientRect(), side = !!b.closest("#nav,.grab"); tip.style.left = side ? (r.right + 10 + tip.offsetWidth > innerWidth - 8 ? r.left - tip.offsetWidth - 10 : r.right + 10) + "px" : clamp(r.left + r.width / 2 - tip.offsetWidth / 2, 8, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = side ? r.top + r.height / 2 - tip.offsetHeight / 2 + "px" : r.bottom + 6 + tip.offsetHeight > innerHeight - 4 ? r.top - tip.offsetHeight - 6 + "px" : r.bottom + 6 + "px"; tip.classList.add("on"); }, 350);
  });
  document.addEventListener("pointerdown", hide, true); addEventListener("hashchange", hide); document.addEventListener("scroll", hide, true);
  document.addEventListener("contextmenu", (e) => { const z = e.target.closest("[data-z]"); if (!z || !wide() || !QZ.has(z.dataset.z)) return; e.preventDefault(); quizMenu(QZ.get(z.dataset.z), { x: e.clientX, y: e.clientY }); });
}
