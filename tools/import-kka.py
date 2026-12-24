#!/usr/bin/env python3
"""
tools/import-kka.py — impor "Latihan Soal EAS" dari proyek "Let Me See: KKA" (READ-ONLY terhadap sumber).

    python3 tools/import-kka.py --src "D:/ITS/Semester3/Konsep Kecerdasan Artifisial/LetMeSeeKKA"  [--out .] [--dry-run]

Yang dibaca (tidak ada yang ditulis ke --src): index.html (bagian #latihan), docs/*.pdf.
Yang ditulis (hanya ke --out):
  content/quizzes/kka-latihan.json     studi kasus → soal bertipe "essay" (q = HTML soal, model = HTML pembahasan lengkap dengan tabel & tip)
                                       field tambahan per soal:  topic (CSP/Minimax/Logika/Fuzzy) · tag (Studi kasus/Teori) · title · lab:{id:"kka-viz", preset:"csp1"}
  content/import/kka-modules.mjs       potongan `modules: [...]` untuk PDF di docs/ (cheat sheet)
  public/modul/*.pdf                   salinan PDF dari docs/

TIDAK diimpor otomatis: visualizer interaktif (CSP/Minimax/Logika/Fuzzy + editor Python/C). Itu berupa aplikasi tersendiri; di LMSX ia dibuat
sebagai Lab (labs/*.js, lihat docs/LABS.md). Tombol "Coba di visualizer" tetap tercatat di field `lab.preset` sehingga bisa dihubungkan nanti.
"""
import argparse, collections, html, json, pathlib, re, shutil, sys
from html.parser import HTMLParser

sys.dont_write_bytecode = True
def die(m): print("✗", m, file=sys.stderr); sys.exit(1)

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--src", required=True, help="folder LetMeSeeKKA (hanya dibaca)")
ap.add_argument("--out", default=str(pathlib.Path(__file__).resolve().parent.parent))
ap.add_argument("--id", default="kka-latihan", help="id kuis hasil impor")
ap.add_argument("--group", default="eas", help="id grup di lms.config.mjs (default: eas)")
ap.add_argument("--dry-run", action="store_true")
a = ap.parse_args()
SRC, OUT = pathlib.Path(a.src).resolve(), pathlib.Path(a.out).resolve()
if not (SRC / "index.html").exists(): die(f"{SRC}/index.html tidak ada")
if OUT == SRC or SRC in OUT.parents: die("--out tidak boleh di dalam --src (sumber read-only)")

# ── DOM mini dari html.parser ──────────────────────────────────────────────────────────────────────
VOID = {"br", "hr", "img", "input", "meta", "link", "col", "wbr", "area", "base", "source", "track"}
class N:
    def __init__(s, tag, attrs): s.tag, s.attrs, s.kids = tag, dict(attrs), []
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=False); s.root = N("root", []); s.st = [s.root]
    def handle_starttag(s, tag, attrs):
        n = N(tag, attrs); s.st[-1].kids.append(n)
        if tag not in VOID: s.st.append(n)
    def handle_startendtag(s, tag, attrs): s.st[-1].kids.append(N(tag, attrs))
    def handle_endtag(s, tag):
        for k in range(len(s.st) - 1, 0, -1):
            if s.st[k].tag == tag: del s.st[k:]; break
    def handle_data(s, d): s.st[-1].kids.append(d)
    def handle_entityref(s, n): s.st[-1].kids.append(f"&{n};")
    def handle_charref(s, n): s.st[-1].kids.append(f"&#{n};")

BAD_TAG = {"script", "style", "iframe", "object", "embed"}
def ser(n, inner_only=False):
    if isinstance(n, str): return n
    if n.tag in BAD_TAG: return ""
    inner = "".join(ser(k) for k in n.kids)
    if inner_only: return inner
    attrs = "".join(f' {k}="{html.escape(v or "", quote=True)}"' for k, v in n.attrs.items() if not k.lower().startswith("on") and not (v or "").lower().strip().startswith("javascript:"))
    return f"<{n.tag}{attrs}>" if n.tag in VOID else f"<{n.tag}{attrs}>{inner}</{n.tag}>"
def text(n): return n if isinstance(n, str) else "".join(text(k) for k in n.kids)
def walk(n):
    if isinstance(n, str): return
    yield n
    for k in n.kids: yield from walk(k)
def cls(n): return (n.attrs.get("class") or "").split()

p = P(); p.feed((SRC / "index.html").read_text(encoding="utf8")); p.close()
sec = next((n for n in walk(p.root) if n.attrs.get("id") == "latihan"), None)
if not sec: die("<section id=latihan> tidak ditemukan — struktur KKA berubah?")
hero = next((n for n in walk(sec) if "hero" in cls(n)), None)
intro = html.unescape(re.sub(r"\s+", " ", text(next((k for k in hero.kids if not isinstance(k, str) and k.tag == "p"), N("p", [])))).strip()) if hero else ""
arts = [n for n in walk(sec) if n.tag == "article" and "qz" in cls(n)]
if not arts: die("tidak ada <article class='qz'> di #latihan")

TOPIC = {"csp": "CSP", "minimax": "Minimax & α-β", "logika": "Logika PL & FOL", "fuzzy": "Fuzzy Logic"}
qs, sections, prev_t, counts = [], [], None, collections.Counter()
for i, art in enumerate(arts, 1):
    g = lambda tag, c=None: next((n for n in walk(art) if n.tag == tag and (c is None or c in cls(n))), None)
    t = art.attrs.get("data-t", "")
    head = g("header"); qt = next((n for n in walk(head) if "qt" in cls(n)), None); qj = next((n for n in walk(head) if "qj" in cls(n)), None)
    h3, qsd, qb = g("h3"), next((n for n in walk(art) if "qs" in cls(n)), None), next((n for n in walk(art) if "qb" in cls(n)), None)
    try_btn = next((n for n in walk(art) if n.tag == "button" and "try" in cls(n)), None)
    topic = TOPIC.get(t) or (text(qt).strip() if qt else t)
    q = {"type": "essay", "title": html.unescape(text(h3)).strip() if h3 else f"Soal {i}",
         "q": {"html": ser(qsd, True)}, "topic": topic, "tag": html.unescape(text(qj)).strip() if qj else "",
         "model": {"html": ser(qb, True)}}
    if try_btn and try_btn.attrs.get("data-k"): q["lab"] = {"id": "kka-viz", "preset": try_btn.attrs["data-k"]}
    if t != prev_t: sections.append({"from": i, "title": topic}); prev_t = t
    counts[topic] += 1; qs.append(q)

quiz = {"id": a.id, "order": 50, "group": a.group, "title": "Latihan Soal EAS (KKA)", "subtitle": intro or "Studi kasus mirip EAS: kerjakan di kertas, lalu buka pembahasan.",
        "nav": "Latihan EAS KKA", "navSub": f"{len(qs)} studi kasus", "sections": sections, "questions": qs}

mods = []
for pdf in sorted((SRC / "docs").glob("*.pdf")) if (SRC / "docs").exists() else []:
    slug = re.sub(r"[^a-z0-9]+", "-", pdf.stem.lower()).strip("-")
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "_", pdf.name)
    mods.append({"id": slug[:24], "title": pdf.stem, "desc": "Disalin dari LetMeSeeKKA/docs", "file": f"modul/{safe_name}", "pages": None, "drive": "", "_src": str(pdf), "_dst": safe_name})

if not a.dry_run:
    (OUT / "content" / "quizzes").mkdir(parents=True, exist_ok=True)
    (OUT / "content" / "quizzes" / f"{a.id}.json").write_text(json.dumps(quiz, ensure_ascii=False, indent=1), encoding="utf8")
    (OUT / "public" / "modul").mkdir(parents=True, exist_ok=True)
    for m in mods: shutil.copyfile(m["_src"], OUT / "public" / "modul" / m["_dst"])
    (OUT / "content" / "import").mkdir(parents=True, exist_ok=True)
    clean = [{k: v for k, v in m.items() if not k.startswith("_")} for m in mods]
    (OUT / "content" / "import" / "kka-modules.mjs").write_text(
        "// Dihasilkan tools/import-kka.py. Tempel ke lms.config.mjs → modules: [...]\n"
        "// Supaya kuis KKA pink seperti situs lama: tambahkan \"seed\": \"#ff2e7e\" di content/quizzes/kka-latihan.json\n"
        "// Bila memakai lab:  labs: [{ id: \"kka-viz\", title: \"Visualizer KKA\", desc: \"CSP · Minimax · Logika · Fuzzy\" }]  (lihat docs/LABS.md)\n"
        "export default " + json.dumps(clean, ensure_ascii=False, indent=2) + ";\n", encoding="utf8")

print(f"{'DRY-RUN ' if a.dry_run else ''}KKA → LMSX: {len(qs)} studi kasus → {a.id}.json  |  topik: {dict(counts)}  |  bagian: {len(sections)}  |  PDF: {[m['_dst'] for m in mods]}")
print(f"  dengan tombol visualizer: {sum(1 for q in qs if 'lab' in q)}/{len(qs)} (disimpan di field lab.preset)")
