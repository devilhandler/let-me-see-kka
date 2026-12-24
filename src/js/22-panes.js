// ── Panel yang bisa diatur lebarnya (desktop) ───────────────────────────────
// Pegangan di sela dua panel: seret, tombol panah, klik dua kali = ukuran awal, Enter = tutup/buka.
// Lebar disimpan di S.pref.w sebagai piksel dan dibatasi lagi oleh clamp() di CSS, jadi aman di jendela sempit.
const PANES = {
  rail: { t: "navigasi", dir: 1, min: 208, max: 420, fold: "rail" },
  cari: { t: "hasil pencarian", dir: 1, min: 260, max: 900 },
  queue: { t: "daftar soal", dir: 1, min: 240, max: 480, fold: "noq" },
  side: { t: "samping", dir: -1, min: 280, max: 1600, fold: "noside" },      // Daftar dan Pembahasan
  wide: { t: "samping", dir: -1, min: 320, max: 1600, fold: "noside" },      // Modul dan uraian: butuh lebih lebar, jadi ingatannya terpisah
  modh: { t: "modul", dir: 1, y: true, min: 120, max: 1200, fold: "noside" },      // HP, mode fokus: modul di atas, soal di bawah
};
const grab = (k) => `<div class="grab" data-pane="${k}" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Lebar panel ${PANES[k].t}" data-tip="Seret untuk mengatur lebar. Klik dua kali untuk ukuran awal."></div>`;
const paneKey = (g) => (!wide() ? "modh" : g.dataset.pane === "side" && (player.dataset.type === "essay" || player.dataset.side === "modul") ? "wide" : g.dataset.pane);
const paneEl = (g) => ({ rail: nav, cari: $(".ld-l"), queue: $("#p-queue"), side: $("#p-side") })[g.dataset.pane];
const paneW = (g) => Math.round(paneEl(g)?.getBoundingClientRect()[wide() ? "width" : "height"] || 0);
const paneFolded = (k) => { const f = PANES[k].fold; if (f === "noside" && focusOn) return !focusMod; return f === "rail" ? root.dataset.rail === "slim" : !!f && !!S.pref[f]; };
function applyPanes() {
  for (const k in PANES) S.pref.w?.[k] ? root.style.setProperty("--w-" + k, S.pref.w[k] + "px") : root.style.removeProperty("--w-" + k);
  root.toggleAttribute("data-noside", !!S.pref.noside); root.toggleAttribute("data-noq", !!S.pref.noq);
}
function setPane(k, w) { const p = PANES[k]; (S.pref.w ||= {})[k] = Math.round(clamp(w, p.min, p.max)); root.style.setProperty("--w-" + k, S.pref.w[k] + "px"); save(); }
function foldPane(k, on) {
  const f = PANES[k].fold; if (!f || paneFolded(k) === on) return;
  if (f === "noside" && focusOn) { focusMod = !on; return redrawSide(); }
  if (f === "rail") { S.pref.rail = on ? "slim" : "full"; setRail(); } else { S.pref[f] = on; applyPanes(); if (P) redrawSide(); }
  save();
}
const grabInfo = (g) => { const k = paneKey(g); g.setAttribute("aria-orientation", PANES[k].y ? "horizontal" : "vertical"); g.setAttribute("aria-valuemin", PANES[k].min); g.setAttribute("aria-valuemax", PANES[k].max); g.setAttribute("aria-valuenow", paneFolded(k) ? 0 : paneW(g)); };
ACT["panes-reset"] = () => { for (const k of ["w", "noside", "noq", "rail"]) delete S.pref[k]; save(); applyPanes(); setRail(); if (!P) route(); toast("Ukuran panel dikembalikan"); };

document.addEventListener("pointerdown", (e) => {
  const g = e.target.closest?.(".grab"); if (!g || e.button) return; e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId);
  const k = paneKey(g), p = PANES[k], at = (v) => (p.y ? v.clientY : v.clientX), x0 = at(e), w0 = paneFolded(k) && p.fold !== "rail" ? 0 : paneW(g); const before = S.pref.w?.[k]; let x = x0, raf = 0, moved = false;
  const step = () => {
    raf = 0; const w = w0 + (x - x0) * p.dir;
    if (p.fold) { const shut = w < p.min * 0.72; foldPane(k, shut); if (shut) return; }
    setPane(k, w);
  };
  const move = (v) => { x = at(v); if (!moved) { if (Math.abs(x - x0) < 3) return; moved = true; root.setAttribute("data-resizing", ""); } raf ||= requestAnimationFrame(step); };
  const up = () => {
    g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up); if (raf) { cancelAnimationFrame(raf); step(); }
    root.removeAttribute("data-resizing"); if (!moved) return;
    // yang disimpan adalah lebar yang benar-benar terpakai; dekat 360, 412, atau tepat separuh → menempel (lebar panel anjuran M3)
    if (paneFolded(k)) { if (S.pref.w) before ? (S.pref.w[k] = before) : delete S.pref.w[k]; applyPanes(); save(); }      // ditutup: ingat lebar sebelum diseret
    else { const w = paneW(g), half = Math.round((g.parentNode.clientWidth - g.offsetWidth) / 2), snap = !p.y && [360, 412, ...(k === "wide" || k === "cari" ? [half] : [])].find((s) => Math.abs(s - w) <= 10); setPane(k, snap || w); }
    grabInfo(g);
  };
  g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
});
document.addEventListener("dblclick", (e) => { const g = e.target.closest?.(".grab"); if (!g) return; const k = paneKey(g); foldPane(k, false); delete S.pref.w?.[k]; save(); applyPanes(); grabInfo(g); });
document.addEventListener("focusin", (e) => e.target.matches?.(".grab") && grabInfo(e.target));
document.addEventListener("keydown", (e) => {
  const g = e.target.closest?.(".grab"); if (!g) return; const k = paneKey(g), p = PANES[k], d = (p.y ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 })[e.key];
  if (d) { if (paneFolded(k)) { if (d * p.dir > 0) foldPane(k, false); } else { const w = paneW(g) + d * p.dir * (e.shiftKey ? 80 : 16); if (p.fold && w < p.min) foldPane(k, true); else setPane(k, w); } }
  else if (e.key === "Enter" || e.key === " ") foldPane(k, !paneFolded(k)); else return;
  e.preventDefault(); e.stopPropagation(); setTimeout(() => g.isConnected && grabInfo(g), 300);
}, true);
