#!/usr/bin/env python3
"""
tools/import-sisop.py — impor konten dari proyek "Let Me See: Sisop" (READ-ONLY terhadap sumber).

    python3 tools/import-sisop.py --src "D:/ITS/Semester3/Sisop/LetMeSeeSisop"  [--out .] [--only net1,eas] [--dry-run]

Yang dibaca (tidak ada yang ditulis ke --src):
  build.py          → dict D (kuis) & MODULES — DIPARSE dengan ast, TIDAK di-import/dijalankan (build.py menulis public/index.html)
  src/data.py, src/eas_bank.py → dieksekusi dalam namespace terisolasi (tanpa __pycache__) untuk menghasilkan daftar soal
  src/imgs.json     → gambar base64 webp → public/assets/img/<kuis>/<nomor>.webp
  public/modul/*.pdf (bila ada) → disalin ke <out>/public/modul/

Yang ditulis (hanya ke --out):
  content/quizzes/<id>.json             satu berkas per kuis (skema LMSX, lihat docs/CONTENT-SCHEMA.md)
  content/import/sisop-modules.mjs      potongan `modules: [...]` siap tempel ke lms.config.mjs
  public/assets/img/<id>/<n>.webp
ID soal LMSX = "<id kuis>-<nomor>" → cocok dengan fitur Pengaturan → "Pulihkan progres".
"""
import argparse, ast, base64, collections, html, json, os, pathlib, re, shutil, sys, types

sys.dont_write_bytecode = True          # jangan buat __pycache__ di folder sumber

def die(msg): print("✗", msg, file=sys.stderr); sys.exit(1)

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--src", required=True, help="folder LetMeSeeSisop (hanya dibaca)")
ap.add_argument("--out", default=str(pathlib.Path(__file__).resolve().parent.parent), help="folder LMSX tujuan (default: folder ini)")
ap.add_argument("--only", default="", help="daftar id kuis dipisah koma (default: semua)")
ap.add_argument("--image-owner", default="", help="selesaikan kunci gambar ambigu, mis. eas34=eas3,eas35=eas3")
ap.add_argument("--dry-run", action="store_true", help="hanya laporkan, tidak menulis apa pun")
a = ap.parse_args()
SRC, OUT = pathlib.Path(a.src).resolve(), pathlib.Path(a.out).resolve()
if not (SRC / "build.py").exists(): die(f"{SRC} bukan folder LetMeSeeSisop (build.py tidak ada)")
if OUT == SRC or SRC in OUT.parents: die("--out tidak boleh berada di dalam --src (sumber bersifat read-only)")

# ── 1. muat data soal (namespace terisolasi, tanpa pycache) ─────────────────────────────────────────
def run(path, ns):
    exec(compile(path.read_text(encoding="utf8"), str(path), "exec"), ns)
ns = {"__name__": "data"}
run(SRC / "src" / "data.py", ns)
fake = types.ModuleType("data"); fake.__dict__.update(ns); sys.modules["data"] = fake      # eas_bank bisa `from data import *`
ns2 = dict(ns); ns2["__name__"] = "eas_bank"
if (SRC / "src" / "eas_bank.py").exists(): run(SRC / "src" / "eas_bank.py", ns2)

tree = ast.parse((SRC / "build.py").read_text(encoding="utf8"))
D = MODULES = None
for n in tree.body:
    if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
        if n.targets[0].id in ("D", "MODULES"):
            v = eval(compile(ast.Expression(n.value), "build.py", "eval"), ns2)
            if n.targets[0].id == "D": D = v
            else: MODULES = v
if not D: die("dict D tidak ditemukan di build.py")
imgs = json.loads((SRC / "src" / "imgs.json").read_text(encoding="utf8")) if (SRC / "src" / "imgs.json").exists() else {}

# ── 2. teks polos → markdown/HTML aman ───────────────────────────────────────────────────────────────
SPECIAL = re.compile(r"[*`^~\[\]|>#_\n<&]|^\s*(\d+[.)]|[-*])\s", re.M)
def txt(s):
    """Sisop menyimpan teks polos (di-escape saat render). LMSX membaca string sebagai markdown, jadi
    teks yang mengandung karakter markdown dibungkus {html:...} agar tampil PERSIS sama."""
    if not isinstance(s, str): return s
    if not SPECIAL.search(s): return s
    paras = [p for p in re.split(r"\n\s*\n", s.strip("\n"))]
    return {"html": "".join("<p>" + html.escape(p, quote=False).replace("\n", "<br>") + "</p>" for p in paras)}
def txt1(s):      # satu baris (opsi/butir): tanpa <p>
    if not isinstance(s, str): return s
    return {"html": html.escape(s, quote=False)} if SPECIAL.search(s) else s
def plain(s): return s if isinstance(s, str) else str(s)

# ── 2b. kunci gambar Sisop = id kuis + nomor soal, tanpa pemisah → bisa bertabrakan (mis. kuis "eas" soal 34 vs kuis "eas3" soal 4 → "eas34").
#        Di situs lama gambar itu muncul di KEDUA soal. Di LMSX setiap gambar dimiliki satu soal: pemilik default = kuis dengan id TERPANJANG
#        (kuis "eas3" + nomor kecil lebih wajar daripada "eas" + nomor besar); ubah lewat --image-owner bila perlu. Selalu dilaporkan.
cand = collections.defaultdict(list)
for qid_, d_ in D.items():
    for i_ in range(1, len(d_["questions"]) + 1):
        if f"{qid_}{i_}" in imgs: cand[f"{qid_}{i_}"].append(qid_)
force = dict(x.split("=", 1) for x in a.image_owner.split(",") if "=" in x)
owner = {k: force.get(k, max(v, key=len)) for k, v in cand.items()}
collisions = {k: v for k, v in cand.items() if len(v) > 1}

# ── 3. konversi ─────────────────────────────────────────────────────────────────────────────────────
only = {x.strip() for x in a.only.split(",") if x.strip()}
report, quizzes, written_imgs = [], {}, 0
for order, (qid, d) in enumerate(D.items(), 1):
    if only and qid not in only: continue
    qs = []
    for i, q in enumerate(d["questions"], 1):
        o = {"type": q["type"], "q": txt(q["prompt"])}
        t = q["type"]
        if t in ("single", "multi"):
            o["options"] = [txt1(x) for x in q["options"]]; o["answer"] = q["answer"]
        elif t == "short": o["accept"] = list(q["accept"])
        elif t == "match": o["pairs"] = [[txt1(p[0]), plain(p[1])] for p in q["pairs"]]
        elif t == "order": o["correct"] = [txt1(x) for x in q["correct"]]; o["shown"] = list(q["shown"])
        elif t == "essay": o["model"] = txt(q["model"])
        else: die(f"{qid} soal {i}: tipe tidak dikenal {t}")
        if q.get("explain"): o["explain"] = txt(q["explain"])
        key = f"{qid}{i}"
        if key in imgs and owner.get(key) == qid:
            m = re.match(r"data:image/(\w+);base64,(.*)", imgs[key], re.S)
            ext = "webp" if not m else m.group(1).replace("jpeg", "jpg")
            o["image"] = f"assets/img/{qid}/{i}.{ext}"
            if not a.dry_run:
                p = OUT / "public" / "assets" / "img" / qid / f"{i}.{ext}"; p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(base64.b64decode(m.group(2) if m else imgs[key])); written_imgs += 1
        qs.append(o)
    quiz = {"id": qid, "order": order, "title": d["title"], "subtitle": d.get("subtitle", ""), "nav": d.get("nav", d["title"]), "navSub": d.get("navSub", ""),
            "group": d.get("group", "latihan"),
            "sections": [{"from": int(s[0]), "title": s[1]} for s in d.get("sections", [])] or [{"from": 1, "title": "Semua soal"}]}
    if d.get("module"): quiz["module"] = d["module"]
    if d.get("modmap"): quiz["modmap"] = d["modmap"]
    quiz["questions"] = qs
    quizzes[qid] = quiz
    c = collections.Counter(x["type"] for x in qs)
    report.append((qid, len(qs), dict(c), sum(1 for x in qs if "image" in x)))

# ── 4. tulis ────────────────────────────────────────────────────────────────────────────────────────
for k, v in sorted(collisions.items()):
    print(f"  ⚠ kunci gambar ambigu {k}: dipakai oleh kuis {v} di situs lama → diberikan ke \"{owner[k]}\" (ubah dengan --image-owner {k}=<kuis>)")
if not a.dry_run:
    qd = OUT / "content" / "quizzes"; qd.mkdir(parents=True, exist_ok=True)
    for qid, quiz in quizzes.items():
        (qd / f"{qid}.json").write_text(json.dumps(quiz, ensure_ascii=False, indent=1), encoding="utf8")
    mods = []
    for m in (MODULES or []):
        mods.append({"id": m["id"], "title": m["title"], "desc": m.get("desc", ""), "file": m["file"], "pages": m.get("pages"), "drive": m.get("drive", "")})
        pdf = SRC / "public" / m["file"]
        if pdf.exists():
            dst = OUT / "public" / m["file"]; dst.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(pdf, dst)
    ip = OUT / "content" / "import"; ip.mkdir(parents=True, exist_ok=True)
    (ip / "sisop-modules.mjs").write_text("// Tempel ke lms.config.mjs → modules: [...]   (dihasilkan tools/import-sisop.py)\nexport default " + json.dumps(mods, ensure_ascii=False, indent=2) + ";\n", encoding="utf8")

total = sum(r[1] for r in report)
print(f"{'DRY-RUN ' if a.dry_run else ''}Sisop → LMSX: {len(report)} kuis, {total} soal, {sum(r[3] for r in report)} gambar{'' if a.dry_run else f' ({written_imgs} ditulis)'}")
for qid, n, c, im in report: print(f"  {qid:6} {n:3} soal  {c}  gambar:{im}")
if not a.dry_run:
    print(f"\nTulis ke: {OUT}\nLangkah berikut: tempel content/import/sisop-modules.mjs ke lms.config.mjs → modules, ubah subject/brand, lalu  npm run build")
