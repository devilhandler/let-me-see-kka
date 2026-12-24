// ── Hasil ───────────────────────────────────────────────────────────────────
const todo = (s) => s.ids.filter((id) => { const g = result(s, id); return g === false || (g == null && QS.get(id).type !== "essay"); });
PAGES.hasil = (key) => {
  const s = S.sess[key]; if (!s || !s.done) return PAGES.riwayat();
  const t = tally(s), redo = todo(s), p = t.pct ?? 0, z = s.key[0] === "q" ? QZ.get(s.key.slice(2)) : null, secs = [];
  if (z && !s.mixed && (z.sections || []).length > 1) for (const sec of z.sections) { const ids = s.ids.filter((id) => QS.get(id).sec === sec), g = ids.map((id) => result(s, id)); if (ids.length) secs.push([sec.title, g.filter(Boolean).length, ids.length]); }
  const say = t.pct == null ? "Selesai" : p === 100 ? "Sempurna" : p >= 85 ? "Mantap sekali" : p >= 70 ? "Sudah bagus" : p >= 50 ? "Hampir sampai" : "Ayo ulangi lagi";
  return `${backBar()}<div class="res"><div class="res-hero"><div class="score" data-p="${p}"><span class="sc-shape a"></span><span class="sc-shape b"></span><b>${t.pct == null ? "–" : `<span id="sc">${p}</span><i>%</i>`}</b></div><h1 class="big">${say}</h1><p class="meta">${esc(s.title)} · ${mmss(s.ms)}</p>
  <div class="acts">${redo.length ? `<button class="btn l" data-act="res-redo" data-k="${esc(key)}">${icon("replay")}${t.blank ? `Kerjakan ${redo.length} yang belum benar` : `Ulangi ${redo.length} yang salah`}</button>` : `<a class="btn l" href="#beranda">${icon("home-fill")}Ke Beranda</a>`}</div></div>
  <div class="res-r"><div class="stats"><div class="${t.ok ? "ok" : ""}"><b>${t.ok}</b><span>benar</span></div><div class="${t.no ? "no" : ""}"><b>${t.no}</b><span>salah</span></div><div><b>${t.blank}</b><span>kosong</span></div></div>
  ${t.self ? `<p class="empty">${t.self} soal uraian belum kamu nilai, jadi tidak ikut dihitung.</p>` : ""}
  ${secs.length ? `<h2 class="lbl">Per bagian</h2>${group(secs.map(([n, a, b]) => `<div class="row"><span class="two"><b>${esc(n)}</b><span class="barline"><i style="--w:${a / b}"></i></span></span><span class="pct">${a}/${b}</span></div>`))}` : ""}
  <h2 class="lbl">Semua soal</h2>${group(s.ids.map((id, i) => { const g = result(s, id), q = QS.get(id); return `<details class="row ans"><summary>${badge(g === true ? "ok" : g === false ? "no" : "", i + 1)}<span class="two"><b class="clip">${esc(q.title || plain(q.q))}</b><span>${g === true ? "Benar" : g === false ? "Salah" : has(s, id) || q.type === "essay" ? "Belum dinilai" : "Kosong"}</span></span>${icon("keyboard_arrow_down", "end")}</summary><div class="ans-b">${answerHTML(q)}</div></details>`; }))}
  </div></div>`;
};
PAGES.hasil.seed = (key) => { const s = S.sess[key]; return s && QS.get(s.ids[0]).z.seed; };
PAGES.hasil.after = () => {
  const el = $(".score", main); if (!el) return; const p = +el.dataset.p, n = $("#sc", main);
  requestAnimationFrame(() => el.classList.add("on"));
  if (n && party && !calm()) { const t = performance.now(), f = (x) => { const k = clamp((x - t) / 550, 0, 1); n.textContent = Math.round(p * (1 - (1 - k) ** 3)); if (k < 1 && n.isConnected) requestAnimationFrame(f); }; n.textContent = 0; requestAnimationFrame(f); confetti(el); }
  party = false;
};
ACT["res-redo"] = (b) => { const s = S.sess[b.dataset.k], ids = todo(s), k = "x:r-" + (s.key[0] === "q" ? s.key.slice(2) : s.key.replace(/^x:(r-)?/, "")); newSession(k, s.title.replace(/^(Ulang: )?/, "Ulang: "), ids); S.last = k; save(); go("#soal/" + k); };
// konfeti = bentuk-bentuk M3, bukan kertas
function confetti(at) {
  const r = at.getBoundingClientRect(), box = document.createElement("div"), names = ["cookie4", "clover4", "sunny", "pentagon", "circle", "cookie9"], cols = ["primary", "secondary", "tertiary", "primary-container"]; box.className = "conf"; box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 26; i++) { const e = document.createElement("i"), a = Math.random() * 6.28, d = 140 + Math.random() * 230; e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 540 - 270}deg;--s:${10 + Math.random() * 20}px;clip-path:var(--shape-${names[i % 6]});background:var(--md-sys-color-${cols[i % 4]});animation-delay:${Math.random() * 90}ms`; box.append(e); }
  document.body.append(box); setTimeout(() => box.remove(), 1700);
}
// kunci + pembahasan (dipakai halaman Hasil dan Cari)
function answerHTML(q) {
  const li = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const k = { single: () => mdi(q.options[q.answer]), multi: () => li(q.answer.map((i) => mdi(q.options[i]))), short: () => q.accept.filter((x, i, a) => a.findIndex((y) => norm(y) === norm(x)) === i).map(esc).join(" / "), match: () => li(q.pairs.map((p) => `${mdi(p[0])}: <strong>${mdi(p[1])}</strong>`)), order: () => `<ol>${q.correct.map((x) => `<li>${mdi(x)}</li>`).join("")}</ol>`, essay: () => "" }[q.type]();
  return `<div class="rich"><div class="ans-q">${md(q.q)}</div>${q.image ? `<img src="${esc(q.image)}" alt="${esc(q.imageAlt || "")}" loading="lazy">` : ""}${k ? `<div class="keybox">${k}</div>` : ""}${q.model ? md(q.model) : ""}${q.explain ? md(q.explain) : ""}</div>`;
}
