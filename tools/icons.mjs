// Menambah ikon Material Symbols (Rounded, tebal 600) ke src/icons.json.
//   npm run icons -- calculate calculate-fill      (akhiran -fill = versi terisi)
import fs from "node:fs";
const file = new URL("../src/icons.json", import.meta.url);
const db = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
const local = process.env.ICON_DIR;
for (const name of process.argv.slice(2)) {
  let svg;
  if (local) svg = fs.readFileSync(`${local}/${name}.svg`, "utf8");
  else {
    const r = await fetch(`https://cdn.jsdelivr.net/npm/@material-symbols/svg-600/rounded/${name}.svg`);
    if (!r.ok) { console.error(`✗ ${name}: tidak ditemukan (cek nama di fonts.google.com/icons)`); process.exitCode = 1; continue; }
    svg = await r.text();
  }
  db[name] = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join("");
  console.log("✓", name);
}
fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(db).sort()), null, 0).replace(/","/g, '",\n"'));
