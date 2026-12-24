// Server pengembangan: bangun ulang otomatis saat berkas berubah, bisa dibuka dari HP di Wi-Fi yang sama.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const ROOT = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(ROOT, "public"), APP = process.argv.includes("--app"), PORT = +process.env.PORT || (APP ? 5174 : 5173);      // --app = tanpa muat ulang otomatis, untuk mencoba versi aplikasi/offline
const MIME = { ".html": "text/html; charset=utf-8", ".webmanifest": "application/manifest+json", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".wasm": "application/wasm", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const make = () => spawnSync(process.execPath, [path.join(ROOT, "build.mjs")], { stdio: "inherit" });
const clients = new Set();
make();
http.createServer((q, r) => {
  const url = decodeURIComponent(q.url.split("?")[0]);
  if (url === "/__reload") { r.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }); r.write(":\n\n"); clients.add(r); q.on("close", () => clients.delete(r)); return; }
  const file = path.join(PUB, url === "/" ? "index.html" : url);
  if (!file.startsWith(PUB + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end("404"); }
  let body = fs.readFileSync(file);
  if (!APP && file.endsWith("index.html")) body = body.toString().replace("<head>", "<head><script>window.__DEV__=1</script>").replace("</body>", `<script>new EventSource("/__reload").onmessage=()=>location.reload()</script></body>`);
  r.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
  r.end(body);
}).listen(PORT, "0.0.0.0", () => {
  console.log(`\n  Laptop : http://localhost:${PORT}`);
  if (!APP) for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === "IPv4" && !a.internal) console.log(`  HP     : http://${a.address}:${PORT}   (Wi-Fi yang sama)`);
  console.log("");
});
let t;
if (!APP) for (const d of ["src", "content", "labs", "tools", "lms.config.mjs"]) if (fs.existsSync(path.join(ROOT, d)))
  fs.watch(path.join(ROOT, d), { recursive: d !== "lms.config.mjs" }, () => { clearTimeout(t); t = setTimeout(() => { make(); for (const c of clients) c.write("data: 1\n\n"); }, 120); });
