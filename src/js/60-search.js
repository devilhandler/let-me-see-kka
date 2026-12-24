// ── Cari (sekaligus kunci jawaban) ──────────────────────────────────────────
let idx = null;
const sn = (t) => norm(t).replace(/[-\u2010-\u2014\/]/g, " ").replace(/\s+/g, " ");     // "three-way" = "three way"
const index = () => (idx ||= [...QS.values()].map((q) => ({ q, t: sn([q.title, plain(q.q), ...(q.options || []).map(plain), ...(q.pairs || []).flat().map(plain), ...(q.correct || []).map(plain), ...(q.accept || []), plain(q.explain), plain(q.model), q.topic, q.z.title].filter(Boolean).join(" ")) })));
let find = { s: "", z: "", n: 30, at: 0 };
PAGES.cari = (z = "") => {
  if (z && QZ.has(z) && find.z !== z) find = { s: "", z, n: 30, at: 0 };
  if (!z && find.z && !find.s) find.z = "";
  if (wide()) return `<h1 class="sr">Cari</h1><div class="chips" id="s-chips"></div><div id="s-out"></div>`;
  return `<header class="bar top"><h1>Cari</h1></header><label class="search">${icon("search")}<input id="s" type="search" placeholder="Cari soal, jawaban, atau topik" value="${esc(find.s)}" autocomplete="off" enterkeyhint="search" aria-label="Cari soal"></label><div class="chips" id="s-chips"></div><div id="s-out"></div>`;
};
PAGES.cari.after = () => { if (wide()) { $("#ts").value = find.s; return drawFind(); } const i = $("#s"); let t; i.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { find.s = i.value; find.n = 30; drawFind(); }, 120); }); drawFind(); };
function drawFind() {
  const out = $("#s-out"), words = sn(find.s).split(" ").filter(Boolean);
  $("#s-chips").innerHTML = words.length || find.z ? [["", "Semua kuis"], ...quizzes.map((z) => [z.id, z.nav || z.title])].map(([id, t]) => `<button class="chip" data-act="s-z" data-v="${id}" aria-pressed="${id === find.z}" ${id === find.z ? 'aria-current="true"' : ""}>${esc(t)}</button>`).join("") : "";
  if (!words.length && !find.z) { out.innerHTML = `${head("Buka kunci jawaban")}<div class="browse">${quizzes.map((z) => `<a href="#cari/${z.id}" style="--a:#${palettes[z.seed].c[0]};--b:#${palettes[z.seed].c[1]};--ink:#${palettes[z.seed].c[4]}"><b>${esc(z.nav || z.title)}</b><span>${plural(z.ids.length, "soal")}</span></a>`).join("")}</div>`; return; }
  const hit = index().filter((x) => (!find.z || x.q.z.id === find.z) && words.every((w) => x.t.includes(w)));
  if (wide()) {      // desktop: daftar di kiri, jawaban di kanan
    find.hit = hit; find.at = clamp(find.at, 0, Math.max(0, hit.length - 1));
    out.innerHTML = hit.length ? `<div class="ld"><div class="ld-l" role="listbox" aria-label="Hasil"><p class="count">${plural(hit.length, "soal")}</p>${group(hit.slice(0, Math.max(find.n, find.at + 1)).map(({ q }, i) => `<button class="row fi" role="option" data-act="s-at" data-i="${i}"><span class="art s40">${coverOf(q.z)}</span><span class="two"><b class="clip">${esc(q.title || plain(q.q))}</b><span>${esc(q.z.nav || q.z.title)} · nomor ${q.n}</span></span></button>`))}${hit.length > find.n ? `<button class="btn tone more" data-act="s-more">Tampilkan lagi</button>` : ""}</div>${grab("cari")}<article class="ld-d" id="s-d" tabindex="0"></article></div>` : `<p class="empty">Tidak ada soal yang cocok dengan “${esc(find.s)}”. Coba kata yang lebih pendek.</p>`;
    if (hit.length) pickFind(find.at); return;
  }
  out.innerHTML = `<p class="count">${hit.length ? plural(hit.length, "soal") : ""}</p>${hit.length ? group(hit.slice(0, find.n).map(({ q }) => `<details class="row ans"><summary><span class="art s40">${coverOf(q.z)}</span><span class="two"><b class="clip">${esc(q.title || plain(q.q))}</b><span>${esc(q.z.nav || q.z.title)} · nomor ${q.n}</span></span>${icon("keyboard_arrow_down", "end")}</summary><div class="ans-b" data-id="${q.id}"></div></details>`)) : `<p class="empty">Tidak ada soal yang cocok dengan “${esc(find.s)}”. Coba kata yang lebih pendek.</p>`}${hit.length > find.n ? `<button class="btn tone more" data-act="s-more">Tampilkan lagi</button>` : ""}`;
  $$("details", out).forEach((d) => d.addEventListener("toggle", () => { const b = $(".ans-b", d); if (d.open && !b.firstChild) { const q = QS.get(b.dataset.id); b.innerHTML = `${answerHTML(q)}<button class="btn tone" data-act="play-at" data-id="${q.id}">${icon("play_arrow-fill")}Kerjakan soal ini</button>`; } }));
}
ACT["s-z"] = (b) => { find.z = b.dataset.v; find.n = 30; if (!find.z && !find.s) return go("#cari"); drawFind(); };
ACT["s-more"] = () => { find.n += 60; drawFind(); };
function pickFind(i) {
  if (!find.hit?.length) return; find.at = i = clamp(i, 0, Math.min(find.hit.length, find.n) - 1); const q = find.hit[i].q;
  $$(".fi", main).forEach((b, k) => { b.toggleAttribute("aria-current", k === i); b.setAttribute("aria-selected", k === i); if (k === i) b.scrollIntoView({ block: "nearest" }); });
  $("#s-d").innerHTML = `<header><span class="art s56">${coverOf(q.z)}</span><div class="two"><b>${esc(q.z.nav || q.z.title)}</b><span>Nomor ${q.n} · ${TYPE[q.type]}</span></div><button class="btn tone" data-act="play-at" data-id="${q.id}">${icon("play_arrow-fill")}Kerjakan</button></header>${answerHTML(q)}`; $("#s-d").scrollTop = 0;
}
ACT["s-at"] = (b) => pickFind(+b.dataset.i);
