// ── Pengaturan ──────────────────────────────────────────────────────────────
PAGES.atur = () => {
  const p = S.pref, sw = (ic, t, sub, k, on) => `<label class="row">${icon(ic)}<span class="two"><b>${t}</b><span>${sub}</span></span><input type="checkbox" role="switch" class="sw" data-ch="${k}" ${on ? "checked" : ""}></label>`;
  const pick = (ic, t, name, opts, v) => `<div class="row stack"><div class="rl">${icon(ic)}<b>${t}</b></div>${seg(t, opts, v, "pref-" + name)}</div>`;
  return `${backBar()}<h1 class="big">Pengaturan</h1>
  <div class="secs"><section><h2 class="lbl">Tampilan</h2>${group([pick("dark_mode-fill", "Tema", "mode", [["dark", "Gelap"], ["light", "Terang"], ["system", "Sistem"]], p.mode || cfg.theme.mode || "dark"),
    sw("palette", "Warna mengikuti kuis", "Setiap kuis punya paletnya sendiri", "color", (p.color || cfg.theme.color) !== "fixed"),
    pick("contrast", "Kontras", "contrast", [[0, "Standar"], [1, "Sedang"], [2, "Tinggi"]], p.contrast || 0), pick("animation", "Gerak", "motion", [["fast", "Cepat"], ["expressive", "Ekspresif"], ["reduced", "Minim"]], root.dataset.motion), wide() ? row({ ic: "width_normal", t: "Kembalikan ukuran panel", sub: "Lebar panel bisa diatur dengan menyeret pegangan di sela panel", act: "panes-reset" }) : ""])}</section>
  <section><h2 class="lbl">Belajar</h2>${group([sw("lightbulb-fill", "Pembahasan langsung", "Matikan untuk mode ujian. Berlaku di sesi baru.", "live-pref", p.live ?? cfg.live ?? true), sw("fullscreen", "Mode fokus otomatis", "Langsung layar penuh setiap kali membuka soal", "focus-pref", !!p.focus)])}</section>
  ${appSection()}
  <section><h2 class="lbl">Progres</h2>${group([row({ ic: "download", t: "Cadangkan progres", sub: "Unduh sebagai berkas JSON", act: "export" }), row({ ic: "upload", t: "Pulihkan progres", sub: "Dari cadangan LMSX, atau isi sjk-state dari Let Me See: Sisop", act: "import" }), row({ ic: "delete", t: "Hapus semua progres", sub: `${Object.keys(S.r).length} hasil dan ${S.hist.length} riwayat di perangkat ini`, act: "wipe", cls: "danger" })])}</section>
  <section class="kb"><h2 class="lbl kb">Pintasan papan ketik</h2>${group([["A sampai H", "Pilih jawaban"], ["Enter", "Periksa atau lanjut"], ["← →", "Pindah soal"], ["S", "Simpan soal"], ["M", "Mode fokus"], ["P", "Buka atau tutup modul"], ["Esc", "Kecilkan pemutar"], ["/", "Buka pencarian"]].map(([k, t]) => `<div class="row"><span class="two"><b>${t}</b></span><kbd>${k}</kbd></div>`)).replace('class="group"', 'class="group kb"')}</section>
  </div>
  <p class="foot">${esc(cfg.brand)}${cfg.term ? " · " + esc(cfg.term) : ""}${cfg.credit ? " · " + esc(cfg.credit) : ""}</p>`;
};
const setMotion = () => (root.dataset.motion = ["fast", "expressive", "reduced"].includes(S.pref.motion) ? S.pref.motion : matchMedia("(prefers-reduced-motion:reduce)").matches ? "reduced" : "fast");
for (const k of ["mode", "contrast", "motion"]) ACT["pref-" + k] = (b) => { S.pref[k] = k === "contrast" ? +b.dataset.v : b.dataset.v; save(); setMotion(); $$("button", b.parentNode).forEach((x) => x.setAttribute("aria-checked", x === b)); paint(homeSeed()); };
document.addEventListener("change", (e) => { const k = e.target.dataset?.ch, on = e.target.checked; if (!k) return; if (k === "color") { S.pref.color = on ? "dynamic" : "fixed"; save(); paint(homeSeed()); } if (k === "focus-pref") { S.pref.focus = on; save(); } if (k === "live-pref") { S.pref.live = on; save(); } if (k === "live" && P) { P.live = on; save(); drawAns(); drawFb(); drawKeys(); drawSide(); } });
ACT.export = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ lmsx: 2, id: cfg.id, ...S })], { type: "application/json" })); a.download = `${cfg.id}-progres.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
ACT.import = () => sheet(`<div class="ask"><h2>Pulihkan progres</h2><p>Pilih berkas cadangan, atau tempel isinya di sini. Progres yang sekarang akan digabung, bukan dihapus.</p><input type="file" id="im-f" accept=".json,application/json,text/plain"><label class="field"><span>Isi cadangan</span><textarea id="im-t" rows="4" spellcheck="false"></textarea></label></div><div class="ask-b"><button class="btn tone" data-act="sheet-x">Batal</button><button class="btn" data-act="im-go">Pulihkan</button></div>`, "small");
document.addEventListener("change", async (e) => { if (e.target.id === "im-f" && e.target.files[0]) $("#im-t").value = await e.target.files[0].text(); });
ACT["im-go"] = () => {
  let d; try { d = JSON.parse($("#im-t").value); if (typeof d === "string") d = JSON.parse(d); } catch { return toast("Isinya bukan JSON yang valid"); }
  let n = 0;
  if (d.lmsx) { for (const [id, r] of Object.entries(d.r || {})) if (QS.has(id)) { S.r[id] = r; n++; } Object.assign(S.m, d.m); for (const [k, s] of Object.entries(d.sess || {})) if (s.ids?.every((id) => QS.has(id))) S.sess[k] ||= s; S.hist = [...S.hist, ...(d.hist || [])].filter((h, i, a) => a.findIndex((x) => x.t === h.t) === i).sort((a, b) => b.t - a.t).slice(0, 100); }
  else n = importOld(d);
  if (!n && !d.lmsx) return toast("Tidak ada soal yang cocok di cadangan ini");
  flush(); closeSheet(true); route(); toast(`${n} hasil dipulihkan`);
};
ACT.wipe = async () => { if (await ask("Hapus semua progres?", "Jawaban, soal tersimpan, dan riwayat di perangkat ini akan hilang. Ini tidak bisa dibatalkan.", "Hapus")) { const pref = S.pref; S = EMPTY(); S.pref = pref; flush(); route(); toast("Progres dihapus"); } };
// progres dari situs lama "Let Me See: Sisop": { idKuis: { ans:{0:…}, checked:{0:true}, selfgrade:{0:…}, cur, done } }
function importOld(d) {
  let n = 0;
  for (const [zid, o] of Object.entries(d || {})) {
    const z = QZ.get(zid); if (!z || !o || typeof o.ans !== "object") continue;
    const s = newSession(quizKey(z), z.nav || z.title, [...z.ids]); s.i = clamp(+o.cur || 0, 0, z.ids.length - 1); s.live = o.instant !== false;
    z.questions.forEach((q, i) => {
      let a = o.ans[i]; const c = o.checked?.[i] || o.done, touched = o.touched?.[i];
      if (a == null || a === "" || (Array.isArray(a) && !a.length) || (q.type === "order" && !c && !touched)) return;
      if (q.type === "match") { a = q.pairs.map((_, k) => (a[k] === "" || a[k] == null ? null : +a[k])); if (a.every((x) => x == null)) return; }
      s.a[q.id] = a; if (o.selfgrade?.[i] != null) s.g[q.id] = o.selfgrade[i] === true || +o.selfgrade[i] > 0 ? 1 : 0;
      if (c) { s.c[q.id] = 1; const g = result(s, q.id); if (g != null) S.r[q.id] = { o: g ? 1 : 0, n: (S.r[q.id]?.n || 0) + 1 }; n++; }
    });
    if (o.done) s.done = Date.now(); else if (started(s)) S.last = s.key; S.used[z.id] = Date.now();
  }
  return n;
}
