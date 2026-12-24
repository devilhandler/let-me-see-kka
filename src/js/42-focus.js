// ── Mode fokus: layar penuh, hanya soal, pilihan, dan tombolnya ─────────────
let focusMod = false;      // modul dibuka di dalam mode fokus
const modOn = () => focusOn && focusMod && !!P && MODS.has(Q().mod);
let focusOn = false, fsWas = false, fsWait = false;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function goFull() {      // ditolak browser bila bukan dari ketukan pengguna (misalnya setelah muat ulang) → dicoba lagi di ketukan pertama
  const f = root.requestFullscreen || root.webkitRequestFullscreen; fsWait = false; if (!f || fsEl()) return;
  try { Promise.resolve(f.call(root, { navigationUI: "hide" })).then(() => { if (!focusOn) leaveFull(); }, () => { fsWait = focusOn; }); } catch { fsWait = false; }
}
const leaveFull = () => { fsWait = false; if (fsEl()) try { Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document)).catch(() => {}); } catch {} };
function setFocus(on) {
  if (on === focusOn || (on && !P)) return;
  // modul yang sedang terbuka ikut terbawa saat masuk dan keluar mode fokus
  if (on) { focusMod = wide() ? sideOn() && side === "modul" : view === "modul"; view = "soal"; } else if (modOn()) wide() ? (side = "modul") : (view = "modul");
  focusOn = on; fsWas = false; root.toggleAttribute("data-focus", on); land();
  on ? goFull() : leaveFull(); if (P) { drawFocus(); redrawSide(); $("#p-main").focus({ preventScroll: true }); }
}
for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, () => { if (fsEl()) fsWas = true; else if (focusOn && fsWas) setFocus(false); });
document.addEventListener("click", () => fsWait && focusOn && goFull());
ACT.focus = () => setFocus(!focusOn);
ACT["f-mod"] = () => { if (!MODS.has(Q().mod)) return toast("Soal ini tidak punya modul"); focusMod = !focusMod; redrawSide(); };
function drawFocus() {
  const b = $("#p-focus"); if (!b) return; const t = focusOn ? "Keluar dari mode fokus" : "Mode fokus";
  if (b.getAttribute("aria-label") !== t) { b.setAttribute("aria-label", t); b.innerHTML = icon(focusOn ? "fullscreen_exit" : "fullscreen"); }
  const m = $("#f-mod"), on = modOn(); root.toggleAttribute("data-fmod", on); m.hidden = !MODS.has(Q().mod); m.setAttribute("aria-pressed", on);
  if (m.dataset.on !== String(on)) { m.dataset.on = on; m.innerHTML = icon(on ? "menu_book-fill" : "menu_book"); m.setAttribute("aria-label", on ? "Tutup modul" : "Buka modul"); }
  $("#f-n").textContent = `${P.i + 1} / ${P.ids.length}`; $("#f-n").setAttribute("aria-label", `Soal ${P.i + 1} dari ${P.ids.length}. Buka daftar soal`); $("#f-line").style.setProperty("--w", doneCount(P) / P.ids.length);
}
