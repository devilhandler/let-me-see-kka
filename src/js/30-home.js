// ── Beranda ─────────────────────────────────────────────────────────────────
const tile = (href, art, title, sub, cls = "", extra = "") => `<a class="tile ${cls}" href="${href}" ${extra}>${art}<span class="cap"><b>${esc(title)}</b>${sub ? `<span>${sub}</span>` : ""}</span></a>`;
const play = (z) => `<button class="ib tone" data-act="play" data-id="${z.id}" aria-label="Mulai ${esc(z.title)}">${icon("play_arrow-fill")}</button>`;
const quizLine = (z) => { const s = S.sess[quizKey(z)], st = quizStat(z); return s && !s.done && started(s) ? `Soal ${s.i + 1} dari ${s.ids.length}` : st.seen ? `${st.ok} dari ${st.n} benar` : plural(st.n, "soal"); };
const quizRow = (z) => `<div class="row split"><a class="row-a" href="#kuis/${z.id}"><span class="art s56">${coverOf(z)}</span><span class="two"><b>${esc(z.title)}</b><span>${quizLine(z)}</span></span></a>${play(z)}</div>`;

const linkRow = (l) => row({ ic: l.icon || "link", art: l.image ? `<img src="${esc(l.image)}" alt="">` : "", cls: "ln", t: esc(l.title), href: l.url, end: icon("open_in_new", "end") });

PAGES.beranda = () => {
  if (wide()) return homeWide();
  const recent = [...quizzes].sort((a, b) => (S.used[b.id] || 0) - (S.used[a.id] || 0) || quizzes.indexOf(a) - quizzes.indexOf(b));
  const wrong = wrongIds().length, kept = Object.keys(S.m).filter((id) => QS.has(id)).length;
  const pool = [...recent.map((z) => tile(`#kuis/${z.id}`, coverOf(z), z.nav || z.title, quizLine(z), "", `data-z="${z.id}"`)),
    ...(cfg.modules || []).map((m) => tile(`#modul/${m.id}`, coverMod(m), m.title, "Modul")),
    ...(cfg.labs || []).map((l) => tile(`#lab/${l.id}`, coverLab(l), l.title, "Lab"))];
  const mix = [wrong ? tile("#campur/ulang", coverMix("ulang"), "Perlu diulang", plural(wrong, "soal")) : tile("#cari", cover({ seed: seedList[1], key: "xkunci", ic: "lightbulb-fill" }), "Kunci jawaban", "Semua kuis"), tile("#campur/simpan", coverMix("simpan"), "Disimpan", kept ? plural(kept, "soal") : "Kosong")];
  const n = pool.length >= 8 ? 8 : 5;
  const all = [...pool.slice(0, n - (wrong ? 1 : 0)), ...(wrong ? [mix[0]] : []), ...(wrong ? [mix[1]] : mix)].slice(0, n);
  const next = recent.filter((z) => { const s = S.sess[quizKey(z)]; return !(s && s.done); }).slice(0, 5), hist = S.hist.slice(0, 3);
  const links = cfg.links || [];
  return `<header class="bar top"><h1>${esc(cfg.subject)}</h1><span class="grow"></span><a class="ib" href="#riwayat" aria-label="Riwayat">${icon("history")}</a><a class="ib" href="#atur" aria-label="Pengaturan">${icon("settings")}</a></header>
  <div class="chips">${(cfg.groups || []).filter((g) => quizzes.some((z) => z.group === g.id)).map((g) => `<a class="chip" href="#pustaka/${g.id}">${esc(g.title)}</a>`).join("")}${MODS.size ? `<a class="chip" href="#pustaka/modul">Modul</a>` : ""}${LABS.size ? `<a class="chip" href="#pustaka/lab">Lab</a>` : ""}<a class="chip" href="#campur/simpan">Disimpan</a></div>
  ${head("Pilihan cepat", "#pustaka", "Buka Pustaka")}
  <div class="bento n${n + 1}">${all.join("")}<button class="tile dice" data-act="mix" data-k="acak" aria-label="Kerjakan 10 soal acak"><span class="pips" data-f="5">${"<i></i>".repeat(9)}</span></button></div>
  <div class="cols"><section>${head("Kerjakan berikutnya", "#pustaka")}${next.length ? group(next.map(quizRow)) : `<p class="empty">Semua kuis sudah selesai. Ulangi yang salah atau coba 10 soal acak.</p>`}</section>
  <section>${wrong ? `${head("Perlu diulang")}<button class="callout" data-act="mix" data-k="ulang"><span class="num">${wrong}</span><span class="two"><b>soal masih salah</b><span>Kerjakan lagi sampai benar</span></span><span class="ib fill">${icon("play_arrow-fill")}</span></button>` : ""}
  ${hist.length ? head("Terakhir selesai", "#riwayat") + group(hist.map(histRow)) : ""}
  ${links.length ? head("Tautan") + group(links.map(linkRow)) : ""}</section></div>`;
};
// Beranda desktop: judul + angka, kartu besar "Lanjutkan", lalu semua kuis per kelompok dalam kisi
function homeWide() {
  const s0 = S.sess[S.last], live = s0 && !s0.done && started(s0) ? s0 : null, recent = [...quizzes].sort((a, b) => (S.used[b.id] || 0) - (S.used[a.id] || 0) || quizzes.indexOf(a) - quizzes.indexOf(b));
  const z = live ? QS.get(live.ids[live.i]).z : recent.find((q) => !S.sess[quizKey(q)]?.done) || quizzes[0], q = live && QS.get(live.ids[live.i]), done = live ? doneCount(live) : 0;
  const seen = Object.keys(S.r).filter((id) => QS.has(id)), ok = seen.filter((id) => S.r[id].o).length, wrong = wrongIds().length, kept = Object.keys(S.m).filter((id) => QS.has(id)).length;
  const card = (q) => { const st = quizStat(q), s = S.sess[quizKey(q)], on = s && !s.done && started(s), v = on ? doneCount(s) / s.ids.length : st.ok / st.n; return `<div class="qc" data-z="${q.id}"><a href="#kuis/${q.id}"><span class="art">${coverOf(q)}</span><span class="two"><b class="clip">${esc(q.nav || q.title)}</b><span>${quizLine(q)}</span><span class="barline"><i style="--w:${v}"></i></span></span></a><button class="ib fill hov" data-act="play" data-id="${q.id}" aria-label="Mulai">${icon("play_arrow-fill")}</button></div>`; };
  const extra = [...[...MODS.values()].map((m) => [`#modul/${m.id}`, coverMod(m), m.title, esc(m.desc || "Modul")]), ...[...LABS.values()].map((l) => [`#lab/${l.id}`, coverLab(l), l.title, "Lab interaktif"])];
  return `<header class="w-head"><div><h1>${esc(cfg.subject)}</h1><p>${esc(cfg.term || "")}</p></div><dl><div><dd>${seen.length}<i>/${QS.size}</i></dd><dt>soal dijawab</dt></div><div><dd>${seen.length ? Math.round((100 * ok) / seen.length) + "%" : "–"}</dd><dt>terakhir benar</dt></div><div><dd>${S.hist.length}</dd><dt>sesi selesai</dt></div></dl></header>
  <div class="w-top"><section class="feat" ${live ? "" : `data-z="${z.id}"`}><div class="feat-t"><span class="lbl">${live ? "Lanjutkan" : "Mulai dari sini"}</span><h2>${esc(live ? live.title : z.title)}</h2><p class="clip">${live ? esc(q.title || plain(q.q)) : esc(z.subtitle || "")}</p><span class="grow"></span>${live ? `<div class="feat-p"><span class="barline"><i style="--w:${done / live.ids.length}"></i></span><span>${done} dari ${live.ids.length} terisi</span></div>` : ""}<div class="acts"><button class="btn" ${live ? 'data-act="resume"' : `data-act="play" data-id="${z.id}"`}>${icon("play_arrow-fill")}${live ? `Lanjutkan soal ${live.i + 1}` : "Mulai"}</button><a class="btn tone" href="#kuis/${z.id}">Daftar soal</a></div></div><div class="feat-a">${coverOf(z)}</div></section>
  <section class="quad">${tile("#campur/ulang", coverMix("ulang"), "Perlu diulang", wrong ? plural(wrong, "soal") : "Belum ada")}${tile("#campur/simpan", coverMix("simpan"), "Disimpan", kept ? plural(kept, "soal") : "Belum ada")}${tile("#cari", cover({ seed: seedList[1], key: "xkunci", ic: "lightbulb-fill" }), "Kunci jawaban", "Semua kuis")}<button class="tile dice" data-act="mix" data-k="acak" aria-label="Kerjakan 10 soal acak"><span class="pips" data-f="5">${"<i></i>".repeat(9)}</span></button></section></div>
  ${(quizzes.length <= 6 ? [[{ id: "semua", title: "Semua kuis" }, quizzes]] : (cfg.groups || []).map((g) => [g, quizzes.filter((x) => x.group === g.id)])).filter((x) => x[1].length).map(([g, a]) => `${head(esc(g.title), `#pustaka/${g.id}`)}<div class="qcs">${a.map(card).join("")}</div>`).join("")}
  ${extra.length ? `${head("Modul dan lab", "#pustaka/modul")}<div class="qcs">${extra.map(([h, a, t, d]) => `<div class="qc"><a href="${h}"><span class="art">${a}</span><span class="two"><b class="clip">${esc(t)}</b><span class="clip">${d}</span></span></a></div>`).join("")}</div>` : ""}
  ${S.hist.length || (cfg.links || []).length ? `<div class="w-2">${S.hist.length ? `<section>${head("Terakhir selesai", "#riwayat")}${group(S.hist.slice(0, 4).map(histRow))}</section>` : ""}${(cfg.links || []).length ? `<section>${head("Tautan")}${group(cfg.links.map(linkRow))}</section>` : ""}</div>` : ""}`;
}
ACT.play = (b) => startQuiz(QZ.get(b.dataset.id));
ACT.mix = async (b) => { if (rolling) return; if (b.classList.contains("dice")) { rolling = true; await roll(b); rolling = false; if (!b.isConnected) return; lastPress = { el: b, t: performance.now(), rect: b.getBoundingClientRect() }; } startMix(b.dataset.k); };

// ── Riwayat ─────────────────────────────────────────────────────────────────
const when = (t) => { const d = new Date(t), days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return days === 0 ? d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : days === 1 ? "Kemarin" : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); };
function histRow(h) { const z = QZ.get(h.z); return row({ art: z ? coverOf(z) : coverMix(MIX[h.z] ? h.z : "acak"), t: esc(h.title), sub: `${h.ok} dari ${h.n} benar · ${when(h.t)}`, href: z ? `#kuis/${z.id}` : `#campur/${MIX[h.z] ? h.z : "acak"}`, end: `<span class="pct">${h.pct == null ? "–" : h.pct + "%"}</span>` }); }
PAGES.riwayat = () => {
  const seen = Object.keys(S.r).filter((id) => QS.has(id)), ok = seen.filter((id) => S.r[id].o).length, by = {};
  for (const h of S.hist) { const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(h.t).setHours(0, 0, 0, 0)) / 864e5); (by[d <= 0 ? "Hari ini" : d === 1 ? "Kemarin" : d < 7 ? "Minggu ini" : "Lebih lama"] ||= []).push(h); }
  return `${backBar()}<h1 class="big">Riwayat</h1><div class="stats"><div><b>${seen.length}</b><span>dari ${QS.size} soal pernah dijawab</span></div><div><b>${ok}</b><span>terakhir dijawab benar</span></div><div><b>${S.hist.length}</b><span>sesi selesai</span></div></div>
  ${S.hist.length ? Object.entries(by).map(([k, v]) => `<h2 class="lbl">${k}</h2>${group(v.map(histRow))}`).join("") : `<p class="empty">Belum ada sesi yang selesai. Skor akan muncul di sini setelah kamu menyelesaikan satu kuis.</p>`}`;
};
