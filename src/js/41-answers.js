// ── Bidang jawaban per tipe soal ────────────────────────────────────────────
function drawAns() {
  const q = Q(), box = $("#ans"), a = P.a[q.id], done = P.live && checked(q.id), dis = done ? "disabled" : "";
  if (q.type === "single" || q.type === "multi") {
    const on = (i) => (q.type === "single" ? a === i : (a || []).includes(i)), right = (i) => (q.type === "single" ? q.answer === i : q.answer.includes(i));
    const short = q.options.length % 2 === 0 && q.options.every((o) => plain(o).length <= 44);
    box.innerHTML = `<div class="opts ${short ? "duo" : ""}" role="${q.type === "single" ? "radiogroup" : "group"}" aria-label="Pilihan jawaban">${q.options.map((o, i) => { const st = done ? (right(i) ? (on(i) || q.type === "single" ? "ok" : "miss") : on(i) ? "no" : "dim") : ""; return `<button class="opt ${on(i) ? "sel" : ""} ${st}" role="${q.type === "single" ? "radio" : "checkbox"}" aria-checked="${on(i)}" data-act="opt" data-i="${i}" ${done ? 'aria-disabled="true"' : ""}><span class="let">${st === "ok" || st === "miss" ? icon("check") : st === "no" ? icon("close") : on(i) && q.type === "multi" ? icon("check") : String.fromCharCode(65 + i)}</span><span class="rich">${mdi(o)}${st === "miss" ? "<small>Terlewat, ini juga benar</small>" : ""}</span></button>`; }).join("")}</div>`;
  } else if (q.type === "short") {
    box.innerHTML = `<label class="field ${done ? (result(P, q.id) ? "ok" : "no") : ""}"><span>Jawabanmu</span><input id="a-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(a || "")}" ${dis}></label>`;
    $("#a-in").addEventListener("input", (e) => { P.a[q.id] = e.target.value; changed(); });
  } else if (q.type === "essay") {
    box.innerHTML = `<label class="field"><span>Catatan jawabanmu (opsional)</span><textarea id="a-in" rows="5">${esc(a || "")}</textarea></label>`;
    $("#a-in").addEventListener("input", (e) => { P.a[q.id] = e.target.value; save(); });
  } else if (q.type === "match") {
    const opts = shuffled(q.pairs.map((_, i) => i), rng(hash(q.id))), v = a || [];
    box.innerHTML = `<div class="group">${q.pairs.map((p, i) => { const ok = done && v[i] != null && plain(q.pairs[v[i]][1]) === plain(p[1]); return `<div class="mt ${done ? (ok ? "ok" : "no") : v[i] != null ? "sel" : ""}"><span class="rich" id="m${i}">${mdi(p[0])}</span><span class="pick"><select aria-labelledby="m${i}" data-i="${i}" ${dis}><option value="">Pilih pasangan</option>${opts.map((j) => `<option value="${j}" ${v[i] === j ? "selected" : ""}>${esc(plain(q.pairs[j][1]))}</option>`).join("")}</select>${icon("keyboard_arrow_down")}</span>${done && !ok ? `<small>Pasangannya: ${mdi(p[1])}</small>` : ""}</div>`; }).join("")}</div>`;
    $$("select", box).forEach((s) => s.addEventListener("change", () => { const n = [...(P.a[q.id] || Array(q.pairs.length).fill(null))]; n[+s.dataset.i] = s.value === "" ? null : +s.value; P.a[q.id] = n; s.closest(".mt").classList.toggle("sel", s.value !== ""); changed(); }));
  } else if (q.type === "order") {
    const v = a || shownOrder(q);
    box.innerHTML = `<div class="group ord">${v.map((x, i) => { const ok = done && plain(q.correct[x]) === plain(q.correct[i]); return `<div class="od ${done ? (ok ? "ok" : "no") : ""}" data-x="${x}"><span class="num-b ${done ? (ok ? "ok" : "no") : ""}">${i + 1}</span><span class="rich">${mdi(q.correct[x])}${done && !ok ? `<small>Seharusnya nomor ${x + 1}</small>` : ""}</span>${done ? "" : `<span class="mv"><button class="ib" data-act="mv" data-d="-1" aria-label="Naikkan" ${i ? "" : "disabled"}>${icon("keyboard_arrow_up")}</button><button class="ib" data-act="mv" data-d="1" aria-label="Turunkan" ${i < v.length - 1 ? "" : "disabled"}>${icon("keyboard_arrow_down")}</button></span><span class="drag" aria-hidden="true">${icon("drag_indicator")}</span>`}</div>`; }).join("")}</div>`;
    if (!done) dragList($(".ord", box), (arr) => { P.a[q.id] = arr; changed(); drawAns(); });
  }
}
ACT.opt = (b) => {
  const q = Q(), i = +b.dataset.i; if (P.live && checked(q.id)) return;
  if (q.type === "single") P.a[q.id] = i; else { const s = new Set(P.a[q.id] || []); s.has(i) ? s.delete(i) : s.add(i); P.a[q.id] = [...s].sort((x, y) => x - y); }
  // ubah kelas saja supaya bentuk opsi beranimasi, bukan digambar ulang
  $$(".opt", player).forEach((o, k) => { const on = q.type === "single" ? k === i : P.a[q.id].includes(k); o.classList.toggle("sel", on); o.setAttribute("aria-checked", on); if (q.type === "multi") $(".let", o).innerHTML = on ? icon("check") : String.fromCharCode(65 + k); });
  changed();
};
ACT.mv = (b) => { const q = Q(), arr = [...(P.a[q.id] || shownOrder(q))], i = arr.indexOf(+b.closest(".od").dataset.x), d = +b.dataset.d; [arr[i], arr[i + d]] = [arr[i + d], arr[i]]; const x = arr[i + d]; P.a[q.id] = arr; flip(() => $$(".od", player), (e) => e.dataset.x, () => { changed(); drawAns(); }, "spatial-fast"); const r = $(`.od[data-x="${x}"]`, player); ($(`[data-d="${d}"]:not(:disabled)`, r) || $("button:not(:disabled)", r))?.focus(); };
function dragList(list, done) {
  let el, y0, from, H;
  list.addEventListener("pointerdown", (e) => { const h = e.target.closest(".drag"); if (!h) return; e.preventDefault(); el = h.closest(".od"); y0 = e.clientY; from = [...list.children].indexOf(el); H = [...list.children].map((c) => c.offsetHeight + 4); el.classList.add("lift"); h.setPointerCapture(e.pointerId); });
  const target = (dy) => { let i = from, acc = 0; while (dy > 0 && i < H.length - 1 && dy > acc + H[i + 1] / 2) acc += H[++i]; while (dy < 0 && i > 0 && -dy > acc + H[i - 1] / 2) acc += H[--i]; return i; };
  list.addEventListener("pointermove", (e) => { if (!el) return; const dy = e.clientY - y0, t = target(dy); el.style.translate = `0 ${dy}px`; [...list.children].forEach((c, i) => { if (c !== el) c.style.translate = i > from && i <= t ? `0 ${-H[from]}px` : i < from && i >= t ? `0 ${H[from]}px` : ""; }); });
  const up = (e) => { if (!el) return; const t = target(e.clientY - y0), arr = [...list.children].map((c) => +c.dataset.x); arr.splice(t, 0, arr.splice(from, 1)[0]); el = null; done(arr); };
  list.addEventListener("pointerup", up); list.addEventListener("pointercancel", up);
}
