// ── Modul PDF: dirender dengan PDF.js supaya juga jalan di browser HP ───────
let pdfLib;
const loadPdf = () => (pdfLib ||= import(new URL("vendor/pdfjs/pdf.min.mjs", document.baseURI).href).then((L) => { L.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.mjs", document.baseURI).href; return L; }));
const pdfDocs = {};
async function mountModule(box, m, page = 1) {
  const driveId = (m.drive || "").match(/\/d\/([\w-]+)|id=([\w-]+)|^([\w-]{20,})$/)?.slice(1).find(Boolean), my = (box.token = {});
  // berkas PDF boleh tidak ada (mis. tidak ikut di-commit): pakai Drive sebagai cadangan
  let file = m.file; if (file && driveId && location.protocol !== "file:") try { const r = await fetch(file, { method: "HEAD" }); if (!r.ok) file = ""; } catch { file = ""; }
  if (box.token !== my) return;
  const link = file || (driveId ? `https://drive.google.com/file/d/${driveId}/view` : m.drive);
  box.innerHTML = `<div class="mod"><form class="mod-f" hidden><input type="search" placeholder="Cari kata di modul" enterkeyhint="search" aria-label="Kata yang dicari"><span role="status"></span></form><div class="mod-v" tabindex="0"><span class="load" role="status" aria-label="Memuat modul"></span></div><div class="mod-c"><button class="ib tone" data-m="-1" aria-label="Halaman sebelumnya">${icon("chevron_left")}</button><label class="mod-n"><input type="text" inputmode="numeric" aria-label="Nomor halaman"><span></span></label><button class="ib tone" data-m="1" aria-label="Halaman berikutnya">${icon("chevron_right")}</button><span class="grow"></span><button class="ib tone" data-t="cari" aria-label="Cari kata di modul">${icon("search")}</button><button class="ib tone" data-t="zoom" aria-label="Perbesar halaman">${icon("zoom_in")}</button>${link ? `<a class="ib tone" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Buka di tab baru">${icon("open_in_new")}</a>` : ""}</div></div>`;
  const v = $(".mod-v", box), num = $(".mod-n span", box), inp = $(".mod-n input", box), off = () => { $$("[data-m],[data-t]", box).forEach((b) => (b.hidden = true)); inp.hidden = true; }, fail = (t) => { v.innerHTML = `<p class="empty">${t}</p>${link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${icon("open_in_new")}Buka modul</a>` : ""}`; off(); };
  if (!file && driveId && !navigator.onLine) return fail("Modul ini ada di Google Drive, jadi butuh internet.");
  if (!file && driveId) { v.innerHTML = `<iframe title="${esc(m.title)}" src="https://drive.google.com/file/d/${driveId}/preview" allow="autoplay"></iframe>`; off(); num.textContent = page > 1 ? `Soal ini di halaman ${page}` : ""; return; }
  if (!file) return fail("Modul ini belum punya berkas PDF. Isi `file` atau `drive` di lms.config.mjs.");
  if (location.protocol === "file:") return fail("Modul tidak bisa ditampilkan saat halaman dibuka langsung dari berkas.");
  try {
    const L = await loadPdf(), doc = await (pdfDocs[file] ||= L.getDocument({ url: file, isEvalSupported: false, wasmUrl: new URL("vendor/pdfjs/wasm/", document.baseURI).href }).promise);
    let busy = 0, drawn = 0, zoom = 1, word = "";
    const show = async (n, keep) => {
      page = clamp(n || 1, 1, doc.numPages); inp.value = page; num.textContent = `/ ${doc.numPages}`; $("[data-m='-1']", box).disabled = page === 1; $("[data-m='1']", box).disabled = page === doc.numPages;
      const k = ++busy, w = (drawn = Math.max(200, v.clientWidth)) * zoom, p = await doc.getPage(page), sc = w / p.getViewport({ scale: 1 }).width, dpr = Math.min(3, devicePixelRatio || 1, 4096 / w), c = document.createElement("canvas"), V = p.getViewport({ scale: sc * dpr }), pg = document.createElement("div");
      c.width = V.width; c.height = V.height; c.setAttribute("role", "img"); c.setAttribute("aria-label", `${m.title}, halaman ${page}`);
      await p.render({ canvas: c, canvasContext: c.getContext("2d"), viewport: V }).promise;
      if (k !== busy || box.token !== my) return;
      pg.className = "pg"; pg.style.width = zoom * 100 + "%"; pg.append(c); const at = keep ? v.scrollTop / v.scrollHeight : 0; v.replaceChildren(pg); v.scrollTop = at * v.scrollHeight; box.onpage?.(page);
      if (word) { const T = p.getViewport({ scale: 1 }); for (const t of (await p.getTextContent()).items) if (t.str && sn(t.str).includes(word)) { const [x, y] = T.convertToViewportPoint(t.transform[4], t.transform[5]), h = t.height || Math.abs(t.transform[3]) || 10, e = document.createElement("i"); e.style.cssText = `left:${(x / T.width) * 100}%;top:${((y - h) / T.height) * 100}%;width:${(t.width / T.width) * 100}%;height:${((h * 1.25) / T.height) * 100}%`; pg.append(e); } $("i", pg)?.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    };
    // cari kata: maju ke halaman berikutnya yang memuat kata itu, berputar ke awal bila sudah di akhir
    const texts = [], textOf = async (n) => (texts[n] ??= sn((await (await doc.getPage(n)).getTextContent()).items.map((t) => t.str).join(" ")));
    const form = $(".mod-f", box), fi = $("input", form), fs = $("span", form); let hunt = 0;
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); const q = sn(fi.value), id = ++hunt; if (!q) { word = ""; fs.textContent = ""; return show(page, true); }
      const from = q === word ? 1 : 0; word = q;
      for (let i = from; i < doc.numPages + from; i++) { const n = ((page - 1 + i) % doc.numPages) + 1; if (i % 10 === 0) fs.textContent = `Mencari… ${n}`; const hit = (await textOf(n)).includes(q); if (id !== hunt || box.token !== my) return; if (hit) { fs.textContent = `Halaman ${n}`; return show(n); } }
      fs.textContent = "Tidak ada";
    });
    fi.addEventListener("input", () => { if (!fi.value && word) { hunt++; word = ""; fs.textContent = ""; show(page, true); } });
    inp.addEventListener("focus", () => inp.select()); inp.addEventListener("change", () => show(parseInt(inp.value, 10) || page)); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") inp.blur(); });
    $("[data-t=cari]", box).onclick = () => { form.hidden = !form.hidden; if (!form.hidden) fi.focus(); else if (word) { word = ""; fi.value = fs.textContent = ""; show(page, true); } };
    $("[data-t=zoom]", box).onclick = (e) => { zoom = { 1: 1.5, 1.5: 2.25 }[zoom] || 1; e.currentTarget.setAttribute("aria-label", zoom > 2 ? "Kembalikan ukuran halaman" : "Perbesar halaman"); e.currentTarget.setAttribute("aria-pressed", zoom > 1); show(page, true); };
    if (box.token !== my) return; await show(page); if (typeof keepModule === "function") keepModule(m, () => doc.getData());
    $(".mod-c", box).addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) show(page + +b.dataset.m); });
    let rt; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => box.token === my && v.isConnected && $("canvas", v) && Math.abs(drawn - v.clientWidth) > 2 && show(page, true), 200); }); ro.observe(v);
  } catch (e) { delete pdfDocs[file]; if (box.token === my) fail(navigator.onLine ? "Modul gagal dimuat. Pastikan berkasnya ada di folder public/modul." : "Modul ini belum tersimpan di perangkat. Buka sekali saat ada internet."); }
}
PAGES.modul = (id) => { const m = MODS.get(id); return m ? `${backBar()}<h1 class="big">${esc(m.title)}</h1><div id="mod-page"></div>` : PAGES.pustaka("modul"); };
// halaman Modul melanjutkan dari halaman terakhir yang dibaca
PAGES.modul.after = (id, p) => { if (!MODS.has(id)) return; const b = $("#mod-page"); b.onpage = (n) => { (S.pref.page ||= {})[id] = n; save(); }; mountModule(b, MODS.get(id), +p || S.pref.page?.[id] || 1); };
PAGES.modul.seed = (id) => MODS.get(id)?.seed;

// ── Lab ─────────────────────────────────────────────────────────────────────
const LAB = {};
window.LMS = { registerLab: (l) => (LAB[l.id] = l) };
function StepPlayer(el, steps, { speed = 1400 } = {}) {
  let i = 0, t = null;
  el.innerHTML = `<div class="stage" aria-live="polite"></div><p class="log"></p><div class="scrub"><span class="slider"><i></i><b></b><em></em><output></output><input type="range" min="0" max="${steps.length - 1}" step="1" aria-label="Langkah"></span></div><div class="keys"><button class="key" data-s="-1" aria-label="Langkah sebelumnya">${icon("skip_previous-fill")}</button><button class="key main" data-s="0"></button><button class="key" data-s="1" aria-label="Langkah berikutnya">${icon("skip_next-fill")}</button></div>`;
  const r = $("input", el), k = $(".main", el);
  const stop = () => { clearInterval(t); t = null; draw(); };
  const draw = () => { const s = steps[i]; $(".stage", el).innerHTML = s.html; $(".log", el).innerHTML = s.log || ""; r.value = i; $(".slider", el).style.setProperty("--p", steps.length > 1 ? i / (steps.length - 1) : 1); $("output", el).textContent = i + 1; r.setAttribute("aria-valuetext", `Langkah ${i + 1} dari ${steps.length}`); $("[data-s='-1']", el).disabled = !i; $("[data-s='1']", el).disabled = i === steps.length - 1; k.classList.toggle("sq", !!t); k.innerHTML = t ? `<span class="pause"></span><span>Jeda</span>` : `${icon(i === steps.length - 1 && steps.length > 1 ? "replay" : "play_arrow-fill")}<span>${i === steps.length - 1 && steps.length > 1 ? "Ulangi" : "Putar"}</span>`; };
  const set = (n) => { i = clamp(n, 0, steps.length - 1); draw(); };
  r.addEventListener("input", () => { clearInterval(t); t = null; set(+r.value); });
  $(".keys", el).addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (!b || b.disabled) return; const d = +b.dataset.s; if (d) { clearInterval(t); t = null; return set(i + d); } if (t) return stop(); if (i === steps.length - 1) i = 0; t = setInterval(() => { if (!el.isConnected) return clearInterval(t); if (i >= steps.length - 1) return stop(); set(i + 1); if (i >= steps.length - 1) stop(); }, speed); draw(); });
  draw(); onLeave(() => clearInterval(t));
  return { set, stop };
}
PAGES.lab = (id) => { const l = LABS.get(id); return l ? `${backBar()}<h1 class="big">${esc(l.title)}</h1>${l.desc ? `<p class="lead">${esc(l.desc)}</p>` : ""}<div id="lab"></div>` : PAGES.pustaka("lab"); };
PAGES.lab.after = (id, preset) => { if (!LABS.has(id)) return; const el = $("#lab"); if (!LAB[id]) return (el.innerHTML = `<p class="empty">Berkas labs/${esc(id)}.js belum ada.</p>`); LAB[id].mount(el, { StepPlayer, esc, icon, md, preset: preset || null, onLeave }); };
PAGES.lab.seed = (id) => LABS.get(id)?.seed;
