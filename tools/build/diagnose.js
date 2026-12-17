/* Diagnosa: ukuran natural SVG Mermaid per diagram. */
const http = require("http"); const fs = require("fs"); const path = require("path");
const { chromium } = require("playwright-core");
const EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ROOT = __dirname, PORT = 8179;
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  const mime = { ".html": "text/html", ".mmd": "text/plain", ".mjs": "text/javascript", ".js": "text/javascript" };
  res.writeHead(200, { "Content-Type": mime[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
server.listen(PORT, "127.0.0.1", async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true, args: ["--no-sandbox"] });
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 } })).newPage();
  for (const name of ["class", "arch", "flow-booking"]) {
    fs.writeFileSync(path.join(ROOT, `_d_${name}.html`), `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>body{margin:0;padding:16px}#g{display:inline-block}</style></head><body><div id="g"></div>
<script type="module">
import mermaid from '/node_modules/mermaid/dist/mermaid.esm.min.mjs';
const src = await (await fetch('/diagrams/${name}.mmd')).text();
mermaid.initialize({ startOnLoad:false, theme:'neutral', securityLevel:'loose',
  fontFamily:'Segoe UI, Arial', themeVariables:{ fontSize:'16px' },
  class:{ useMaxWidth:false }, flowchart:{ useMaxWidth:false, htmlLabels:true, nodeSpacing:30, rankSpacing:36 } });
const { svg } = await mermaid.render('dgm', src);
document.getElementById('g').innerHTML = svg;
window.__done = true;
</script></body></html>`);
    await page.goto(`http://127.0.0.1:${PORT}/_d_${name}.html`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.__done);
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(600);
    const info = await page.evaluate(() => {
      const s = document.querySelector("#g svg");
      const vb = s.viewBox && s.viewBox.baseVal;
      const r = s.getBoundingClientRect();
      return { widthAttr: s.getAttribute("width"), heightAttr: s.getAttribute("height"),
        style: s.getAttribute("style"), viewBox: vb ? `${vb.width}x${vb.height}` : "none",
        rect: `${Math.round(r.width)}x${Math.round(r.height)}` };
    });
    console.log(name, JSON.stringify(info));
  }
  await browser.close(); server.close(); process.exit(0);
});
