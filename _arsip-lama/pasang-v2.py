#!/usr/bin/env python3
"""Rakit situs LMSX v2 dari folder lama.  python3 pasang.py <sisop|kka> <LMSX> <folder lama> <keluaran> [folder labs KKA]"""
import sys, os, re, json, shutil, pathlib, subprocess
sys.dont_write_bytecode = True
site, lmsx, src, out = sys.argv[1], *map(pathlib.Path, sys.argv[2:5])
shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
for n in ("src", "tools", "docs", "build.mjs", "dev.mjs", "package.json", "vercel.json", ".gitignore", "CLAUDE.md", "DESIGN.md"):
    (shutil.copytree if (lmsx/n).is_dir() else shutil.copy)(lmsx/n, out/n)
for n in ("content/quizzes", "labs", "public"): (out/n).mkdir(parents=True)
imp = subprocess.run([sys.executable, "-B", str(out/f"tools/import-{site}.py"), "--src", str(src), "--out", str(out)], capture_output=True, text=True); print(imp.stdout[-500:], imp.stderr[-800:]); imp.check_returncode()

links = '''  links: [
    { title: "myITS Classroom", url: "https://classroom.its.ac.id", icon: "school-fill" },
    { title: "myITS Portal", url: "https://portal.its.ac.id", icon: "apps" },
    { title: "myITS Academics", url: "https://mia.its.ac.id", icon: "history_edu" },
  ],
'''
C = dict(
 sisop=dict(brand="Let Me See: Sisop", subject="Sistem Operasi & Jaringan Komputer", app='name: "Sisop", icon: "lan-fill"', seed="#2563eb", extra='  legacy: "sjk-state",             // progres situs lama di alamat yang sama dipindahkan otomatis, sekali\n', groups='    { id: "latihan", title: "Latihan" },\n    { id: "eas", title: "Prediksi EAS" },\n', labs="  labs: [],\n"),
 kka=dict(brand="Let Me See: KKA", subject="Konsep Kecerdasan Artifisial", app='name: "KKA", icon: "neurology-fill"', seed="#ff2e7e", extra="", groups='    { id: "eas", title: "Latihan EAS" },\n', labs='''  labs: [
    { id: "csp", title: "CSP", desc: "Backtracking, forward checking, AC-3, MRV, dan LCV", icon: "hub-fill" },
    { id: "minimax", title: "Minimax & Alpha-Beta", desc: "Pohon permainan dan cabang yang dipangkas", icon: "account_tree-fill" },
    { id: "logika", title: "Logika PL & FOL", desc: "Tabel kebenaran, CNF, unifikasi, dan resolusi", icon: "rule-fill" },
    { id: "fuzzy", title: "Fuzzy Logic", desc: "Mamdani, Sugeno, dan Tsukamoto", icon: "ssid_chart" },
  ],
'''))[site]
(out/"lms.config.mjs").write_text(f'''// Pengaturan situs {C["brand"]}. Penjelasan tiap baris ada di lms.config.mjs milik LMSX.
import mods from "./content/import/{site}-modules.mjs";

export default {{
  id: "{site}",                     // kunci penyimpanan progres. Jangan diubah.
  brand: "{C["brand"]}",
  subject: "{C["subject"]}",
  term: "Semester 3 · 2026",
  credit: "© 2026 Simon",
  app: {{ {C["app"]} }},
{C["extra"]}
  theme: {{ mode: "dark", color: "dynamic", seed: "{C["seed"]}" }},
  live: true,

  groups: [
{C["groups"]}  ],
  modules: mods,
{C["labs"]}{links}}};
''', encoding="utf8")

if site == "kka":
    for f in pathlib.Path(sys.argv[5]).glob("*.js"): shutil.copy(f, out/"labs"/f.name)
    qf = out/"content/quizzes/kka-latihan.json"; z = json.loads(qf.read_text(encoding="utf8")); z["seed"] = "#ff2e7e"; z["nav"] = "Latihan Soal EAS"; z["short"] = "EAS"
    kind = {"C": "csp", "M": "minimax", "L": "logika", "F": "fuzzy"}
    html = (src/"index.html").read_text(encoding="utf8")
    for q in z["questions"]:
        if "lab" in q: q["lab"]["id"] = kind[q["topic"][0]]
    qf.write_text(json.dumps(z, ensure_ascii=False, indent=1), encoding="utf8")
    v = out/"public/visualizer"; v.mkdir(parents=True); (v/"app.html").write_text(re.sub(r'<link [^>]*fonts\.googleapis\.com[^>]*>\n?', "", html), encoding="utf8"); shutil.copy(src/"jscpp.js", v/"jscpp.js")

mk = (out/"CLAUDE.md").read_text(encoding="utf8"); a = mk.index("- `LetMeSeeKKA` dan `LetMeSeeSisop` sudah"); b = mk.index("\n", a)
note = {"sisop": "- Situs ini sudah memakai LMSX v2. Versi lama ada di `_arsip-lama/` (tidak ikut di-deploy) dan di riwayat Git. Soal sekarang diubah di `content/quizzes/`, bukan lagi di `src/data.py`.",
        "kka": "- Situs ini sudah memakai LMSX v2. Versi lama ada di `_arsip-lama/` (tidak ikut di-deploy) dan di riwayat Git.\n- Visualizer = `public/visualizer/app.html` (mesin lama, jangan diubah tampilannya di sana) yang dibungkus `labs/_visualizer.js`. Mode Python butuh internet karena memuat Pyodide."}[site]
(out/"CLAUDE.md").write_text(mk[:a]+note+mk[b:], encoding="utf8")
(out/".vercelignore").write_text("_arsip-lama\n_repo.zip\n")
gi = (src/".gitignore").read_text().split() if (src/".gitignore").exists() else []; mine = (out/".gitignore").read_text().rstrip("\n").split("\n"); (out/".gitignore").write_text("\n".join(mine[:-1]+[g for g in gi if g not in mine and g.strip("/") not in [m.strip("/") for m in mine]]+["_repo.zip"]*("_repo.zip" not in gi)+[mine[-1]])+"\n")
(out/"README.md").write_text(f'''# {C["brand"]}

Situs belajar {C["subject"]}: {"kuis, modul PDF, dan prediksi EAS" if site == "sisop" else "latihan soal EAS dan visualizer CSP, Minimax, Logika, serta Fuzzy"}. Memakai LMSX v2.

```bash
npm run dev        # http://localhost:5173, bangun ulang otomatis; alamat untuk HP ikut ditampilkan
npm run app        # http://localhost:5174, untuk mencoba versi aplikasi dan offline
npm run validate   # periksa soal
npm run build      # hasilnya di public/
```

- Soal: `content/quizzes/*.json` (format di `docs/CONTENT-SCHEMA.md`). Pengaturan: `lms.config.mjs`. PDF: `public/modul/`.
- Deploy: Vercel membangun sendiri lewat `vercel.json` setiap ada push ke GitHub.
- Versi lama tersimpan di `_arsip-lama/` dan di riwayat Git.

© 2026 Simon. All rights reserved.
''', encoding="utf8")
for c in (["node", "tools/validate.mjs"], ["node", "build.mjs"]):
    r = subprocess.run(c, cwd=out, capture_output=True, text=True); print(r.stdout[-900:], r.stderr[-900:]); r.check_returncode()
