// ── Teks: markdown mini → HTML ──────────────────────────────────────────────
const inline = (s) => {
  const keep = []; const stash = (h) => `\u0001${keep.push(h) - 1}\u0002`;
  s = s.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${esc(c)}</code>`));
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => stash(`<img src="${u}" alt="${a}" loading="lazy">`))
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|#[^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u[0] === "#" ? "" : ' target="_blank" rel="noopener"'}>${t}</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/\^([^^\s]+)\^/g, "<sup>$1</sup>").replace(/~([^~\s]+)~/g, "<sub>$1</sub>");
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
};
function md(src) {
  if (src == null) return "";
  if (typeof src === "object") return wrapTables(src.html || "");
  const L = String(src).split("\n"), out = []; let i = 0, para = [];
  const flush = () => { if (para.length) out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; };
  const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
  while (i < L.length) {
    const l = L[i];
    if (/^```/.test(l)) { flush(); const b = []; i++; while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; out.push(`<pre tabindex="0"><code>${esc(b.join("\n"))}</code></pre>`); continue; }
    if (/^\s*\|/.test(l) && /^\s*\|?[\s:|-]+\|/.test(L[i + 1] || "")) { flush(); const h = cells(l); i += 2; const r = []; while (i < L.length && /^\s*\|/.test(L[i])) r.push(cells(L[i++])); out.push(`<table><thead><tr>${h.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`); continue; }
    const li = /^\s*(?:([-*])|\d+[.)])\s+/;
    if (li.test(l)) { flush(); const tag = li.exec(l)[1] ? "ul" : "ol", b = []; while (i < L.length && li.test(L[i])) b.push(`<li>${inline(L[i++].replace(li, ""))}</li>`); out.push(`<${tag}>${b.join("")}</${tag}>`); continue; }
    if (/^>\s?/.test(l)) { flush(); const b = []; while (i < L.length && /^>\s?/.test(L[i])) b.push(inline(L[i++].replace(/^>\s?/, ""))); out.push(`<blockquote>${b.join("<br>")}</blockquote>`); continue; }
    if (!l.trim()) flush(); else para.push(l);
    i++;
  }
  flush();
  return wrapTables(out.join(""));
}
const wrapTables = (h) => h.replace(/<table/g, '<div class="tbl" tabindex="0"><table').replace(/<\/table>/g, "</table></div>");
const mdi = (s) => (s == null ? "" : typeof s === "object" ? s.html || "" : inline(String(s)));      // satu baris
const plain = (s) => { const h = typeof s === "object" && s ? s.html || "" : inline(String(s ?? "").replace(/```/g, " ")); const d = document.createElement("div"); d.innerHTML = h.replace(/<(br|\/p|\/li|\/td|\/th|\/div|\/h\d)[^>]*>/gi, " $&"); return d.textContent.replace(/\s+/g, " ").trim(); };
