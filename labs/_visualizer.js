// Visualizer KKA (public/visualizer/app.html) ditampilkan di dalam halaman Lab.
// Mesin algoritmanya dari situs KKA yang lama dan tidak diubah; di sini hanya kulitnya yang disamakan dengan LMSX.
const VIZ_CSS = `
:root{--bg:var(--m-bg)!important;--panel:var(--m-c2)!important;--soft:var(--m-c4)!important;--ink:var(--m-on)!important;--mute:var(--m-on2)!important;--line:var(--m-line)!important;--acc:var(--m-p)!important;--ok:var(--m-ok)!important;--brand:var(--m-p)!important;--brand-soft:var(--m-sc)!important;--brand-ink:var(--m-onsc)!important;--navy:var(--m-on)!important;--shadow:none!important}
.side,.scrim,.head,.hero,.label,#latihan,header.top{display:none!important}
html,body{background:none!important;overflow:hidden}body{font-family:Sans,system-ui,sans-serif!important;color:var(--ink)}
.app{display:block!important;min-height:0!important}.content{padding:0!important}.inner{max-width:none!important}
.wrap{padding:0!important;gap:12px!important}.pane{border:0!important;border-radius:28px!important;padding:20px!important;gap:14px!important}
h1,h2,h3,.big,.lg,.plots figcaption,.tx{font-family:Sans,system-ui,sans-serif!important}
button,select{min-height:44px!important;border:0!important;border-radius:22px!important;background:var(--m-sc)!important;color:var(--m-onsc)!important;font-weight:650!important;padding:0 16px!important;transform:none!important;box-shadow:none!important}
button:active:not(:disabled){border-radius:12px!important}
select{background:var(--m-c4)!important;color:var(--m-on)!important;border-radius:16px!important}select option{background:var(--m-c4);color:var(--m-on)}
.pri{background:var(--m-p)!important;color:var(--m-onp)!important}
button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid var(--m-p)!important}
.bar button{min-width:48px!important;padding:0 14px!important}.bar .pri{min-width:92px!important}.fsbtn{display:inline-grid!important;place-items:center}
.ed{height:420px!important;border:0!important;border-radius:20px!important}.viz{border:0!important;border-radius:20px!important;background:var(--m-bg);min-height:300px!important}
.viz svg{max-width:max(100%,720px);height:auto}.fsx .viz svg{max-width:none}
.ndcur{fill:var(--panel);stroke:var(--acc);stroke-width:6}.ndok{fill:var(--ok);stroke:var(--ok)}
.log,.outp{border:0!important;border-radius:16px!important;background:var(--m-c4)}.log li.on,.steps span.on{color:var(--m-onp)!important}
.msg{border:0!important;border-radius:16px!important;background:var(--m-sc)!important;color:var(--m-onsc);padding:12px 16px!important}.msg.good{background:var(--m-okc)!important;color:var(--m-onokc)}
.chips span,.steps span{border:0!important;background:var(--m-c4)}.steps span.on{background:var(--m-p)}
.fsx{background:var(--m-c2)!important;border-radius:0!important}
@media(min-width:820px){.wrap{grid-template-columns:minmax(0,5fr) minmax(0,7fr)!important}}
@media(max-width:600px){.pane{padding:14px!important;border-radius:24px!important}.bar input[type=range]{order:9;flex:1 1 100%!important}}`;
const VIZ_ROLE = { bg: "surface", c2: "surface-container-low", c4: "surface-container-high", on: "on-surface", on2: "on-surface-variant", line: "outline-variant", p: "primary", onp: "on-primary", sc: "secondary-container", onsc: "on-secondary-container", ok: "success", okc: "success-container", onokc: "on-success-container" };
function vizLab(id, topic) {
  LMS.registerLab({
    id,
    mount(el, { preset, onLeave }) {
      el.style.maxWidth = "1480px";
      const f = document.createElement("iframe"); f.title = "Visualizer " + topic; f.allow = "fullscreen"; f.style.cssText = "display:block;width:100%;height:900px;border:0;opacity:0;background:none;color-scheme:normal";
      const html = document.documentElement, clean = [];
      f.addEventListener("load", () => {
        const d = f.contentDocument, r = d?.documentElement; if (!r) return;
        const css = d.createElement("style"), face = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } }).filter((x) => x.type === 5).map((x) => x.cssText).join("");
        css.textContent = face + VIZ_CSS; d.head.append(css); d.body.append(css);
        const skin = () => { const c = getComputedStyle(html); for (const [k, v] of Object.entries(VIZ_ROLE)) r.style.setProperty("--m-" + k, c.getPropertyValue("--md-sys-color-" + v)); r.dataset.theme = r.style.colorScheme = f.style.colorScheme = html.dataset.mode === "light" ? "light" : "dark"; if (html.dataset.motion === "reduced") r.dataset.anim = "off"; };
        skin(); let t; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(skin, 60); }); mo.observe(html, { attributes: true, attributeFilter: ["style", "data-mode", "data-motion"] });
        if (f.clientWidth < 820) d.querySelector(".notes").open = false;      // HP: grafik jangan jauh di bawah catatan
        const fit = () => { if (!d.fullscreenElement) f.style.height = Math.ceil(d.querySelector(".app").getBoundingClientRect().height) + 2 + "px"; }, ro = new ResizeObserver(fit); ro.observe(d.querySelector(".app")); fit(); clean.push(() => { mo.disconnect(); ro.disconnect(); });
        if (preset) d.querySelector(`.try[data-k="${CSS.escape(preset)}"]`)?.click();
        f.style.opacity = 1;
      });
      f.src = "visualizer/app.html#" + topic; el.replaceChildren(f); onLeave(() => clean.forEach((x) => x()));
    },
  });
}
