// ── Mulai ───────────────────────────────────────────────────────────────────
$("#app").insertAdjacentHTML("beforeend", grab("rail")); applyPanes(); setMotion(); setRail(); drawTop();
addEventListener("storage", (e) => { if (e.key === KEY && e.newValue && !P && document.hidden) { S = { ...EMPTY(), ...JSON.parse(e.newValue) }; route(); } });

// situs lama yang diganti LMSX di alamat yang sama: progresnya dipindahkan sekali, data lamanya tidak dihapus
if (cfg.legacy && !S.pref.legacy) { let n = 0; try { const d = JSON.parse(localStorage.getItem(cfg.legacy) || "null"); if (d) n = importOld(d); } catch {} S.pref.legacy = 1; flush(); if (n) toast(`${n} jawaban dari situs lama dipindahkan`); }

route();
