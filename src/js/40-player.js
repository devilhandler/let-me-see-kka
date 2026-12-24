// ── Pemutar soal: satu layar penuh, satu soal ───────────────────────────────
let P = null;            // sesi yang sedang dibuka
let view = "soal", side = "daftar", auto = false, tick, t0 = 0;     // side = isi panel samping di desktop
const Q = () => QS.get(P.ids[P.i]);
const checked = (id) => !!P.c[id];
const q3 = () => HUGE.matches && !S.pref.noq && !focusOn;                 // daftar soal punya panel sendiri
const sideOn = () => wide() && !S.pref.noside && !focusOn;                // panel samping terlihat
const isLast = () => P.i === P.ids.length - 1;

function openPlayer(key) {
  const s = S.sess[key]; if (!s || s.done) return location.replace(s ? "#hasil/" + key : "#beranda");
  if (P === s && !player.hidden) return;
  const from = playerStart(); land();
  P = s; S.last = key; view = "soal"; side = q3() ? "bahas" : "daftar"; auto = false; save();
  player.hidden = false; root.toggleAttribute("data-player", true); drawMini(); toast.hide?.();
  player.innerHTML = `<header class="bar pbar"><button class="ib tone" data-act="shrink" aria-label="Kecilkan pemutar">${icon("keyboard_arrow_down")}</button>
    <div class="p-title w-only"><span class="art s40" id="p-art"></span><div class="two"><b>${esc(P.title)}</b><span><span id="p-done"></span> · <span id="p-time">${mmss(P.ms)}</span></span></div></div>
    <span class="grow"></span><div class="seg p-seg" id="p-seg" role="radiogroup" aria-label="Tampilan"></div><span class="grow n-only"></span>
    <span class="barline f-only" id="f-line"><i></i></span><button class="ib f-only" id="f-mod" data-act="f-mod"></button><button class="f-only" id="f-n" data-act="p-list"></button><button class="ib tone" data-act="focus" id="p-focus"></button>
    <button class="ib tone" data-act="p-more" aria-label="Pilihan soal">${icon("more_vert")}</button></header>
    <div class="p-body"><aside class="p-queue" id="p-queue"></aside>${grab("queue")}<div class="p-center"><div class="p-main" id="p-main" tabindex="-1"></div>
    <footer class="p-ctl"><div class="scrub"><button class="scrub-n" data-act="p-list" id="p-n" aria-label="Buka daftar soal"></button><span class="slider"><i></i><b></b><em></em><output></output><input type="range" min="1" step="1" id="p-range" aria-label="Nomor soal"></span><span class="scrub-n" id="p-max"></span></div>
    <div class="keys"><button class="key" data-act="p-step" data-v="-1" id="k-prev" aria-label="Soal sebelumnya">${icon("skip_previous-fill")}</button><button class="key main" data-act="p-main" id="k-main"></button><button class="key" data-act="p-next" id="k-next"></button></div></footer></div>
    ${grab("side")}<aside class="p-side" id="p-side"></aside></div>`;
  const r = $("#p-range"); r.max = P.ids.length; r.disabled = P.ids.length < 2;
  r.addEventListener("input", () => { slide(+r.value, true); }); r.addEventListener("change", () => { r.parentNode.classList.remove("drag"); jump(+r.value - 1); });
  drawQ(0); if (S.pref.focus) setFocus(true); growPlayer(from); t0 = performance.now(); clearInterval(tick);
  tick = setInterval(() => { if (document.hidden || !P) { t0 = performance.now(); return; } const n = performance.now(); P.ms += n - t0; t0 = n; save(); const c = $("#p-time"); if (c) c.textContent = mmss(P.ms); }, 1000);
  setTimeout(() => $("#p-main")?.focus({ preventScroll: true }), 30);
}
function hidePlayer() { setFocus(false); clearInterval(tick); player.hidden = true; root.toggleAttribute("data-player", false); player.innerHTML = ""; P = null; flush(); }
ACT.shrink = () => go(behind);

function slide(n, drag) { const s = $(".slider", player), N = P.ids.length; s.style.setProperty("--p", N > 1 ? (n - 1) / (N - 1) : 1); s.classList.toggle("drag", !!drag); $("output", s).textContent = n; $("#p-n").textContent = n; $("#p-range").setAttribute("aria-valuetext", `Soal ${n} dari ${N}`); }

// ── Menggambar satu soal ────────────────────────────────────────────────────
function drawQ(dir) {
  const q = Q(), text = plain(q.q), simple = !/<(table|pre|ul|ol|p)[ >]/i.test(md(q.q).replace(/^<p>|<\/p>$/g, "")), size = q.title ? "s" : simple && text.length <= 110 ? "xl" : simple && text.length <= 240 ? "l" : text.length <= 420 ? "m" : "s";
  paint(q.z.seed);
  if (auto && !checked(q.id)) { side = "daftar"; auto = false; }      // pembahasan terbuka otomatis → kembali ke daftar di soal baru
  const m = $("#p-main");
  m.innerHTML = `<article class="q ${dir > 0 ? "in-r" : dir < 0 ? "in-l" : ""}">
    <div class="q-top"><div class="two"><b>${esc(q.sec?.title && q.sec.title !== "Semua soal" ? q.sec.title : q.z.nav || q.z.title)}</b><span>${TYPE[q.type]}${q.tag ? " · " + esc(q.tag) : ""}</span></div>
      <div class="pair"><button data-act="p-save" id="p-save" aria-pressed="${!!S.m[q.id]}" aria-label="Simpan soal">${icon("bookmark")}${icon("bookmark-fill", "f")}</button>${q.lab && LABS.has(q.lab.id) ? `<a href="#lab/${q.lab.id}/${q.lab.preset || ""}" aria-label="Coba di lab">${icon("science-fill")}</a>` : `<button data-act="p-list" aria-label="Daftar soal">${icon("format_list_bulleted")}</button>`}</div></div>
    ${q.title ? `<h1 class="prompt l">${esc(q.title)}</h1>` : ""}<div class="prompt ${size} rich" ${q.title ? "" : 'role="heading" aria-level="1"'}>${md(q.q)}</div>
    ${q.image ? `<button class="shot" data-act="zoom" data-src="${esc(q.image)}" aria-label="Perbesar gambar"><img src="${esc(q.image)}" alt="${esc(q.imageAlt || "Gambar soal")}"></button>` : ""}
    <div id="ans"></div><div id="fb" aria-live="polite"></div></article>`;
  m.scrollTop = 0; slide(P.i + 1); $("#p-range").value = P.i + 1; $("#p-max").textContent = P.ids.length;
  player.dataset.type = q.type; if (wide()) $("#p-art").innerHTML = coverOf(q.z);
  drawAns(); drawSeg(); drawFb(); drawKeys(); drawSide(); document.title = `Soal ${P.i + 1} · ${P.title}`;
}
function drawKeys() {
  const id = Q().id, k = $("#k-main"), n = $("#k-next"), essay = Q().type === "essay", need = P.live && !checked(id);
  $("#k-prev").disabled = P.i === 0;
  const [t, ic, st] = need ? (essay ? ["Lihat jawaban", "visibility", ""] : ["Periksa", "check", ""]) : isLast() ? ["Selesai", "flag-fill", "sq"] : ["Lanjut", "arrow_forward", "sq"];
  k.classList.toggle("sq", st === "sq");
  if (k.dataset.t !== t) { k.innerHTML = `${icon(ic)}<span>${t}</span><kbd class="w-only">Enter</kbd>`; k.classList.toggle("swap", !!k.dataset.t); k.dataset.t = t; } k.disabled = need && !full(P, id);
  n.hidden = isLast() && !need; n.innerHTML = icon(isLast() ? "flag-fill" : "skip_next-fill"); n.setAttribute("aria-label", isLast() ? "Selesai" : "Soal berikutnya");
}
function drawSeg() {
  const w = wide(), q = Q(), mod = q.mod && MODS.has(q.mod);
  if (!mod) { if (side === "modul") side = "daftar"; view = "soal"; }
  if (q3() && side === "daftar") side = "bahas"; if (!w && side === "bahas") side = "daftar";
  const cur = w ? side : view, tabs = w ? [...(q3() ? [] : [["daftar", "Daftar", "format_list_bulleted"]]), ["bahas", "Pembahasan", "lightbulb-fill"], ["modul", "Modul", "menu_book-fill"]] : [["soal", "Soal", "quiz-fill"], ["modul", "Modul", "menu_book-fill"]];
  $("#p-seg").innerHTML = tabs.map(([v, t, ic]) => `<button role="radio" aria-checked="${v === cur && (!w || sideOn())}" data-act="p-view" data-v="${v}" ${w ? "" : `aria-label="${t}"`} ${v === "modul" && !mod ? "disabled" : ""}>${icon(ic)}${w ? `<span>${t}</span>` : ""}</button>`).join("");
  player.dataset.view = w ? "soal" : view; player.dataset.side = modOn() ? "modul" : side;
}
const queueRows = () => { let t = null; return P.ids.map((id, i) => { const q = QS.get(id), s = P.mixed || P.key[0] === "x" ? q.z.nav || q.z.title : q.sec?.title || "", st = P.live || P.done ? (checked(id) ? (result(P, id) == null ? "on" : result(P, id) ? "ok" : "no") : has(P, id) ? "on" : "") : has(P, id) ? "on" : ""; const h = P.key[0] !== "x" && !P.mixed && s !== t && s ? `</div><h3 class="lbl">${esc(s)}</h3><div class="group">` : ""; t = s; return `${h}<button class="row qi" data-act="p-jump" data-i="${i}" ${i === P.i ? 'aria-current="true"' : ""}>${badge(st, i + 1)}<span class="two"><b class="clip">${esc(q.title || plain(q.q))}</b><span>${P.key[0] === "x" || P.mixed ? esc(s) : TYPE[q.type]}${WORD[st]}</span></span>${S.m[id] ? icon("bookmark-fill", "end") : ""}</button>`; }).join(""); };
const queue = () => `<div class="group">${queueRows()}</div>`.replace('<div class="group"></div>', "");
function fillQueue(box) {
  const y = $(".q-scroll", box)?.scrollTop; box.innerHTML = `<div class="q-scroll">${queue()}</div>`;
  const sc = $(".q-scroll", box), c = $("[aria-current]", box); if (y != null) sc.scrollTop = y;
  if (c) { const a = c.getBoundingClientRect(), b = sc.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) sc.scrollTop += a.top - b.top - sc.clientHeight / 3; }
}
function drawSide() {
  const box = $("#p-side"), w = wide(), q = Q(); $("#p-done").textContent = `${doneCount(P)} dari ${P.ids.length} terisi`;
  if (q3()) fillQueue($("#p-queue")); else $("#p-queue").innerHTML = "";
  drawFocus(); const what = focusOn ? (modOn() ? "modul" : "") : w ? (sideOn() ? side : "") : view === "modul" ? "modul" : "";
  if (what === "daftar") { if (box.dataset.k !== "d") box.innerHTML = ""; box.dataset.k = "d"; fillQueue(box); }
  else if (what === "bahas") { box.dataset.k = "b"; const c = P.live && checked(q.id); box.innerHTML = `<div class="q-scroll bh">${c ? explainHTML(q) || `<p class="empty">Tidak ada pembahasan untuk soal ini.</p>` : `<div class="wait"><i></i><p>${P.live ? "Pembahasan muncul di sini setelah kamu memeriksa jawaban." : "Mode ujian: pembahasan dibuka setelah sesi selesai."}</p></div>`}</div>`; }
  else if (what === "modul") { const k = q.mod + ":" + (q.page || q.sec?.page || 1); if (box.dataset.k === k) return; box.dataset.k = k; mountModule(box, MODS.get(q.mod), q.page || q.sec?.page || 1); }
}
const redrawSide = () => { $("#p-side").dataset.k = ""; drawSeg(); drawFb(); drawSide(); };
ACT["p-view"] = (b) => { auto = false; if (wide()) { const v = b.dataset.v; if (!sideOn() || v === side) { side = v; return foldPane("side", sideOn()); } side = v; } else view = b.dataset.v; drawSeg(); drawFb(); drawSide(); };
for (const m of [WIDE, HUGE]) m.addEventListener("change", () => { if (P) { $("#p-side").dataset.k = ""; view = "soal"; drawQ(0); } });

// ── Kendali ─────────────────────────────────────────────────────────────────
function jump(i) { i = clamp(i, 0, P.ids.length - 1); if (i === P.i) return slide(i + 1); const d = i - P.i; P.i = i; view = "soal"; save(); drawQ(d); $("#p-main").focus({ preventScroll: true }); }
ACT["p-step"] = (b) => jump(P.i + +b.dataset.v);
ACT["p-next"] = () => (isLast() ? finish() : jump(P.i + 1));
ACT["p-jump"] = (b) => { closeSheet(); jump(+b.dataset.i); };
ACT["p-main"] = () => {
  const q = Q();
  if (P.live && !checked(q.id)) { if (!full(P, q.id)) return; check(q); } else isLast() ? finish() : jump(P.i + 1);
};
function check(q) {
  if (q.type === "order" && !P.a[q.id]) P.a[q.id] = shownOrder(q);
  P.c[q.id] = 1; const g = result(P, q.id); record(q.id, g); save();
  if (sideOn() && side === "daftar" && explainHTML(q)) { side = "bahas"; auto = true; drawSeg(); }
  drawAns(); drawFb(true); drawKeys(); drawSide();
}
function changed() { save(); drawKeys(); drawFocus(); if (wide()) { $("#p-done").textContent = `${doneCount(P)} dari ${P.ids.length} terisi`; const c = $(".p-body .qi[aria-current] .num-b", player); if (c) c.classList.toggle("on", has(P, Q().id)); } }

const explainHTML = (q) => { const essay = q.type === "essay"; return `${essay ? `<h2 class="lbl">Jawaban model</h2><div class="rich">${md(q.model)}</div>` : ""}${q.explain ? `${essay ? '<h2 class="lbl">Catatan</h2>' : ""}<div class="rich">${md(q.explain)}</div>` : ""}`; };
function drawFb(anim) {
  const q = Q(), f = $("#fb"); if (!P.live || !checked(q.id)) { f.innerHTML = ""; return; }
  const g = result(P, q.id), essay = q.type === "essay", key = q.type === "short" && !g ? esc(q.accept[0]) : "", aside = sideOn() && side === "bahas";
  f.innerHTML = `<section class="fb ${essay ? "essay" : g ? "ok" : "no"} ${anim ? "pop" : ""}">
    ${essay ? "" : `<div class="fb-h"><span class="seal">${icon(g ? "check" : "close")}</span><div class="two"><b>${g ? ["Tepat", "Benar", "Betul sekali"][hash(q.id) % 3] : "Belum tepat"}</b>${key ? `<span>Jawabannya: ${key}</span>` : ""}</div></div>`}
    ${aside ? "" : explainHTML(q)}
    ${essay ? `<div class="self"><span>Jawabanmu sudah sesuai?</span>${seg("Nilai sendiri", [[1, "Sudah", "check"], [0, "Belum", "close"]], P.g[q.id], "self")}</div>` : ""}</section>`;
  if (anim) requestAnimationFrame(() => { const m = $("#p-main"); if (!m) return; const r = f.getBoundingClientRect(), b = m.getBoundingClientRect(), need = wide() ? r.bottom > b.bottom : r.top > b.bottom - 170; if (need) m.scrollBy({ top: Math.min(r.top - b.top - 90, r.bottom - b.bottom + 24), behavior: calm() ? "auto" : "smooth" }); });
}
ACT.self = (b) => { const id = Q().id, first = P.g[id] == null; P.g[id] = +b.dataset.v; const r = (S.r[id] ||= { o: 0, n: 0 }); r.o = +b.dataset.v; if (first) r.n++; save(); $$("button", b.parentNode).forEach((x) => x.setAttribute("aria-checked", x === b)); drawSide(); };
ACT["p-save"] = () => { const id = Q().id; if (S.m[id]) delete S.m[id]; else S.m[id] = 1; save(); $("#p-save")?.setAttribute("aria-pressed", !!S.m[id]); toast(S.m[id] ? "Soal disimpan" : "Dihapus dari Disimpan"); drawSide(); };
ACT["p-list"] = (b) => { if (wide() && !focusOn) { if (q3()) return; auto = false; side = "daftar"; if (!sideOn()) return foldPane("side", false); return redrawSide(); } sheet(`<div class="q-head"><div class="two"><b>${esc(P.title)}</b><span>${doneCount(P)} dari ${P.ids.length} terisi · ${mmss(P.ms)}</span></div></div>${queue()}`, "tall", focusOn && b?.closest ? b : null); };
ACT["p-more"] = (b) => {
  const q = Q(), saved = !!S.m[q.id];
  sheet(`${sheetHead(coverOf(q.z), esc(q.z.nav || q.z.title), `Soal ${P.i + 1} dari ${P.ids.length} · ${mmss(P.ms)}`)}
  ${bigs([[saved ? "bookmark-fill" : "bookmark", saved ? "Tersimpan" : "Simpan", "m-save"], ["format_list_bulleted", "Daftar", "m-list"], ["flag-fill", "Selesai", "m-finish"]])}
  ${group([`<label class="row">${icon("lightbulb-fill")}<span class="two"><b>Pembahasan langsung</b><span>Periksa jawaban setiap selesai satu soal</span></span><input type="checkbox" role="switch" class="sw" data-ch="live" ${P.live ? "checked" : ""}></label>`,
    row({ ic: "description-fill", t: "Buka halaman kuis", href: `#kuis/${q.z.id}` }), q.mod && MODS.has(q.mod) ? row({ ic: "menu_book-fill", t: "Buka modul", sub: esc(MODS.get(q.mod).title), href: `#modul/${q.mod}/${q.page || q.sec?.page || 1}` }) : ""])}
  ${group([row({ ic: "restart_alt", t: "Kosongkan jawaban soal ini", act: "m-clear" })])}`, "", b);
};
ACT["m-save"] = () => { closeSheet(); ACT["p-save"](); }; ACT["m-list"] = () => ACT["p-list"](wide() && closeSheet(true)); ACT["m-finish"] = () => { closeSheet(true); finish(); };
ACT["m-clear"] = () => { const id = Q().id; delete P.a[id]; delete P.c[id]; delete P.g[id]; save(); closeSheet(); drawQ(0); };
ACT.zoom = (b) => sheet(`<img class="zoom" src="${b.dataset.src}" alt=""><button class="btn tone" data-act="sheet-x">Tutup</button>`, "zoomer");

async function finish() {
  const s = P, blank = s.ids.length - doneCount(s) - (s.live ? s.ids.filter((id) => s.c[id] && !has(s, id)).length : 0);
  if (blank > 0) { const ok = await ask(`${blank} soal belum dijawab`, "Soal yang kosong dihitung salah di skor. Kamu masih bisa kembali untuk mengisinya.", "Selesaikan", "Kembali"); if (!ok) { const i = s.ids.findIndex((id) => !has(s, id)); if (P === s && ok === undefined && i >= 0) jump(i); return; } }
  for (const id of s.ids) if (!s.c[id] && has(s, id)) { record(id, result(s, id)); s.c[id] = 1; }
  const t = tally(s); s.done = Date.now();
  const z = s.key[0] === "q" ? s.key.slice(2) : s.key.startsWith("x:r-") ? s.key.slice(4) : s.key.slice(2);
  S.hist.unshift({ z, title: s.title, t: s.done, ok: t.ok, n: s.ids.length - t.self, pct: t.pct, ms: Math.round(s.ms) }); S.hist.length = Math.min(S.hist.length, 100);
  flush(); party = t.pct >= 70; location.replace("#hasil/" + s.key);
}
let party = false;

// ── Papan ketik ─────────────────────────────────────────────────────────────
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || sheetEl.open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range" && e.target.type !== "checkbox";
  if (typing && e.target.closest(".mod")) return;      // nomor halaman dan pencarian di modul
  if (!P) { if (e.key === "/" && !typing) { e.preventDefault(); if (wide()) $("#ts").focus(); else go("#cari"); } else if (main.dataset.page === "cari" && wide() && !typing && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); pickFind(find.at + (e.key === "ArrowDown" ? 1 : -1)); } return; }
  if (e.key === "Escape") { if (typing) e.target.blur(); else if (focusOn) setFocus(false); else ACT.shrink(); return; }
  if (e.key === "Enter" && (!typing || (e.target.tagName === "INPUT"))) { if (e.target.closest("button,a") && !e.target.closest("#k-main")) { if (!e.target.closest(".opt")) return; } e.preventDefault(); pulse($("#k-main")); return ACT["p-main"](); }
  if (typing || e.target.type === "range") return;
  if (e.key === "ArrowRight") { pulse($("#k-next")); jump(P.i + 1); } else if (e.key === "ArrowLeft") { pulse($("#k-prev")); jump(P.i - 1); }
  else if (e.key.toLowerCase() === "s") ACT["p-save"](); else if (e.key.toLowerCase() === "m") ACT.focus(); else if (e.key.toLowerCase() === "p") focusOn ? ACT["f-mod"]() : $("#p-seg [data-v=modul]:not(:disabled)")?.click();
  else { const k = e.key.toLowerCase(), i = /^[1-9]$/.test(k) ? +k - 1 : /^[a-h]$/.test(k) ? k.charCodeAt(0) - 97 : -1; const o = i >= 0 && $$(".opt", player)[i]; if (o) { e.preventDefault(); pulse(o); o.click(); } }
});
