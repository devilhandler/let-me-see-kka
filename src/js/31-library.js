// ── Pustaka ─────────────────────────────────────────────────────────────────
PAGES.pustaka = (f = "semua") => {
  const list = (S.pref.view || "grid") === "list", G = (cfg.groups || []).filter((g) => quizzes.some((z) => z.group === g.id));
  const chips = [["semua", "Semua"], ...G.map((g) => [g.id, g.title]), ...(MODS.size ? [["modul", "Modul"]] : []), ...(LABS.size ? [["lab", "Lab"]] : [])];
  const items = [];
  const put = (href, art, t, sub, z, kind) => items.push(list ? (wide() ? tableRow(href, art, t, sub, z, kind) : row({ href, art, t: esc(t), sub })) : `<div class="card" ${z ? `data-z="${z.id}"` : ""}><a href="${href}"><span class="art">${art}</span><b>${esc(t)}</b><span>${sub}</span></a>${z ? `<button class="ib fill hov" data-act="play" data-id="${z.id}" aria-label="Mulai">${icon("play_arrow-fill")}</button>` : ""}</div>`);
  if (f === "semua") for (const k of ["ulang", "simpan"]) { const n = MIX[k].ids().length; put(`#campur/${k}`, coverMix(k), MIX[k].title, n ? plural(n, "soal") : "Belum ada", null, "Campuran"); }
  for (const z of quizzes) if (f === "semua" || z.group === f) put(`#kuis/${z.id}`, coverOf(z), z.nav || z.title, quizLine(z), z, groupTitle(z.group));
  if (f === "semua" || f === "modul") for (const m of MODS.values()) put(`#modul/${m.id}`, coverMod(m), m.title, esc(m.desc || "Modul"), null, "Modul");
  if (f === "semua" || f === "lab") for (const l of LABS.values()) put(`#lab/${l.id}`, coverLab(l), l.title, "Lab interaktif", null, "Lab");
  return `<header class="bar top"><h1>Pustaka</h1><span class="grow"></span><a class="ib" href="#riwayat" aria-label="Riwayat">${icon("history")}</a><a class="ib" href="#atur" aria-label="Pengaturan">${icon("settings")}</a></header>
  <div class="chips">${chips.map(([id, t]) => `<a class="chip" href="#pustaka/${id}" ${id === f ? 'aria-current="true"' : ""}>${esc(t)}</a>`).join("")}</div>
  <div class="tools"><span class="count">${items.length} item</span><span class="grow"></span>${seg("Tampilan", [["list", "Daftar", "view_list"], ["grid", "Kisi", "grid_view-fill"]], list ? "list" : "grid", "view").replace('class="seg"', 'class="seg icons"')}</div>
  ${items.length ? (list ? (wide() ? `<div class="table"><div class="tr th"><span>Nama</span><span>Kelompok</span><span>Terisi</span><span>Benar</span><span>Terakhir dibuka</span><span></span></div>${items.join("")}</div>` : group(items)) : `<div class="cards">${items.join("")}</div>`) : `<p class="empty">Belum ada isi di sini.</p>`}`;
};
const tableRow = (href, art, t, sub, z, kind) => { const st = z && quizStat(z); return `<div class="tr" ${z ? `data-z="${z.id}"` : ""}><a href="${href}"><span class="art s40">${art}</span><b>${esc(t)}</b></a><span>${esc(kind || "")}</span><span>${z ? `${st.seen} dari ${st.n}` : sub}</span><span>${st?.pct != null ? st.pct + "%" : "–"}</span><span>${z && S.used[z.id] ? when(S.used[z.id]) : "–"}</span>${z ? `<button class="ib" data-act="play" data-id="${z.id}" aria-label="Mulai">${icon("play_arrow-fill")}</button>` : "<span></span>"}</div>`; };
ACT.view = (b) => { if ((S.pref.view || "grid") === b.dataset.v) return; S.pref.view = b.dataset.v; save(); flip(() => $$(".art", main).filter((e) => $("[data-cv]", e)), (e) => cv($("[data-cv]", e)), () => render("pustaka", decodeURIComponent(location.hash.slice(1)).split("/").slice(1), true)); };

// ── Halaman kuis (seperti halaman album) ────────────────────────────────────
const mark = (id, s) => { const r = s && s.c[id] ? result(s, id) : S.r[id] ? !!S.r[id].o : null; return r === true ? "ok" : r === false ? "no" : s && has(s, id) ? "on" : ""; };
const badge = (st, n) => `<span class="num-b ${st}">${st === "ok" ? icon("check") : st === "no" ? icon("close") : n}</span>`;
const WORD = { ok: ", benar", no: ", salah", on: ", sudah diisi", "": "" };
const trackRow = (id, i, s, act, extra = "") => { const q = QS.get(id), st = mark(id, s); return `<button class="row qi" data-act="${act}" data-i="${i}" data-id="${id}" ${extra}>${badge(st, i + 1)}<span class="two"><b class="clip">${esc(q.title || plain(q.q))}</b><span>${TYPE[q.type]}${WORD[st]}</span></span>${S.m[id] ? icon("bookmark-fill", "end") : ""}${icon("play_arrow-fill", "go-i")}</button>`; };
function album({ art, title, sub, meta, main: btn, side, body }) {
  return `${backBar(side)}<div class="album"><div class="al-l"><span class="art al-art">${art}</span><div class="al-t"><h1 class="big">${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ""}<p class="meta">${meta}</p></div>${btn}</div><div class="al-r">${body}</div></div>`;
}
PAGES.kuis = (id) => {
  const z = QZ.get(id); if (!z) return PAGES.pustaka();
  const key = quizKey(z), s = S.sess[key], live = s && !s.done && started(s), st = quizStat(z), order = live ? s.ids : z.ids;
  const secs = []; order.forEach((qid, i) => { const q = QS.get(qid), t = live && s.mixed ? "Urutan acak" : q.sec?.title || ""; if (!secs.length || secs[secs.length - 1].t !== t) secs.push({ t, r: [] }); secs[secs.length - 1].r.push(trackRow(qid, i, s, "play-at")); });
  return album({
    art: coverOf(z), title: z.title, sub: esc(z.subtitle || ""), meta: `${groupTitle(z.group)} · ${st.n} soal${st.seen ? ` · ${st.ok} benar` : ""}`,
    side: `<button class="ib" data-act="quiz-more" data-id="${id}" aria-label="Pilihan lain">${icon("more_vert")}</button>`,
    main: `<div class="acts"><button class="ib m tone" data-act="shuffle" data-id="${id}" aria-label="Mulai dengan urutan acak">${icon("shuffle")}</button><button class="btn l grow" data-act="play" data-id="${id}">${icon("play_arrow-fill")}${live ? `Lanjutkan soal ${s.i + 1}` : st.seen ? "Mulai lagi" : "Mulai"}</button>${z.module && MODS.has(z.module) ? `<a class="ib m tone" href="#modul/${z.module}" aria-label="Buka modul">${icon("menu_book-fill")}</a>` : ""}<button class="ib m tone w-only" data-act="quiz-more" data-id="${id}" aria-label="Pilihan lain">${icon("more_vert")}</button></div>`,
    body: secs.map((x) => `${x.t ? `<h2 class="lbl">${esc(x.t)}</h2>` : ""}${group(x.r)}`).join(""),
  });
};
PAGES.kuis.seed = (id) => QZ.get(id)?.seed;
PAGES.campur = (k = "acak") => {
  const m = MIX[k] || MIX.acak, ids = k === "acak" ? [] : m.ids();
  return album({
    art: coverMix(k), title: m.title, sub: m.desc, meta: k === "acak" ? "Berganti setiap kali dimulai" : plural(ids.length, "soal"), side: "",
    main: `<div class="acts"><button class="btn l grow" data-act="mix" data-k="${k}" ${k !== "acak" && !ids.length ? "disabled" : ""}>${icon("play_arrow-fill")}Mulai</button></div>`,
    body: ids.length ? group(ids.map((id, i) => trackRow(id, i, null, "mix-at", `data-k="${k}"`))) : k === "acak" ? `<p class="empty">Sepuluh soal diambil acak dari ${quizzes.length} kuis. Warna layar ikut berganti sesuai asal soalnya.</p>` : `<p class="empty">${k === "ulang" ? "Tidak ada soal yang perlu diulang. Soal yang kamu jawab salah akan terkumpul di sini." : "Belum ada soal yang disimpan. Tekan ikon penanda saat mengerjakan soal."}</p>`,
  });
};
parent.campur = "pustaka";
PAGES.campur.seed = (k) => seedList[{ ulang: 1, simpan: 2, acak: 3 }[k] % seedList.length];

async function startQuiz(z, { at, mixed, again } = {}) {
  const key = quizKey(z); let s = S.sess[key];
  if ((mixed || again) && s && !s.done && doneCount(s)) { if (!(await ask("Mulai dari awal?", `Jawaban di sesi ini (${doneCount(s)} soal) akan dihapus. Riwayat benar dan salah tetap tersimpan.`, "Mulai dari awal"))) return; s = null; }
  if (!s || s.done || mixed || again) { s = newSession(key, z.nav || z.title, mixed ? shuffled(z.ids) : [...z.ids]); if (mixed) s.mixed = 1; }
  if (at != null) s.i = Math.max(0, s.ids.indexOf(at));
  S.used[z.id] = Date.now(); S.last = key; save(); go("#soal/" + key);
}
function startMix(k, at) {
  const ids = MIX[k].ids(); if (!ids.length) return go("#campur/" + k);
  const key = "x:" + k, s = newSession(key, MIX[k].title, ids); if (at) s.i = Math.max(0, ids.indexOf(at));
  S.last = key; save(); go("#soal/" + key);
}
ACT["play-at"] = (b) => startQuiz(QS.get(b.dataset.id).z, { at: b.dataset.id });
ACT["mix-at"] = (b) => startMix(b.dataset.k, b.dataset.id);
ACT.shuffle = (b) => startQuiz(QZ.get(b.dataset.id), { mixed: 1 });
ACT["quiz-more"] = (b) => quizMenu(QZ.get(b.dataset.id), b);
function quizMenu(z, at) { const wrong = z.ids.filter((id) => S.r[id]?.o === 0); sheet(`${sheetHead(coverOf(z), esc(z.nav || z.title), plural(z.ids.length, "soal"))}
  ${group([row({ ic: "description-fill", t: "Buka halaman kuis", href: `#kuis/${z.id}` }), row({ ic: "shuffle", t: "Urutan acak", act: "m-shuffle", extra: `data-id="${z.id}"` }), row({ ic: "restart_alt", t: "Mulai dari awal", act: "again", extra: `data-id="${z.id}"` }), wrong.length ? row({ ic: "replay", t: "Ulangi yang salah", sub: plural(wrong.length, "soal"), act: "redo", extra: `data-id="${z.id}"` }) : "", row({ ic: "visibility", t: "Lihat kunci jawaban", href: `#cari/${z.id}` })])}`, "", at); }
ACT["m-shuffle"] = (b) => { closeSheet(true); ACT.shuffle(b); };
ACT.again = (b) => { closeSheet(true); startQuiz(QZ.get(b.dataset.id), { again: 1 }); };
ACT.redo = (b) => { closeSheet(true); const z = QZ.get(b.dataset.id), ids = z.ids.filter((id) => S.r[id]?.o === 0); newSession("x:r-" + z.id, "Ulang: " + (z.nav || z.title), ids); S.last = "x:r-" + z.id; save(); go("#soal/x:r-" + z.id); };
