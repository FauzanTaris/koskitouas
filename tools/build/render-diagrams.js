/* Render file .mmd (Mermaid) -> PNG memakai Chrome lokal. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ROOT = __dirname;
const SRC = path.join(ROOT, "diagrams");
const OUT = path.join(ROOT, "out");
const PORT = 8177;

const MIME = { ".html": "text/html", ".mmd": "text/plain", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css" };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const file = path.join(ROOT, url === "/" ? "blank.html" : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end("nf"); return;
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".mmd"));

server.listen(PORT, "127.0.0.1", async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: EXE, headless: true, args: ["--no-sandbox"] });
  let fail = 0;

  for (const f of files) {
    const name = f.replace(/\.mmd$/, "");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>body{margin:0;padding:18px;background:#fff;}#g{display:inline-block;}</style>
</head><body><div id="g">loading…</div>
<script type="module">
import mermaid from '/node_modules/mermaid/dist/mermaid.esm.min.mjs';
try {
  const src = await (await fetch('/diagrams/${f}')).text();
  mermaid.initialize({ startOnLoad:false, theme:'neutral', securityLevel:'loose',
    fontFamily:'Segoe UI, Arial, sans-serif', themeVariables:{ fontSize:'16px' },
    class:{ useMaxWidth:false }, flowchart:{ useMaxWidth:false, htmlLabels:true,
      nodeSpacing:30, rankSpacing:36, padding:8 },
    sequence:{ useMaxWidth:false, actorMargin:48, messageFontSize:15 },
    er:{ useMaxWidth:false, fontSize:18 } });
  const { svg } = await mermaid.render('dgm', src);
  // Paksa ukuran natural (beberapa SVG memakai width=100% yang collapse di inline-block)
  const holder = document.createElement('div'); holder.innerHTML = svg;
  const s = holder.querySelector('svg');
  const vb = s.viewBox && s.viewBox.baseVal;
  if (vb && vb.width > 0) { s.setAttribute('width', vb.width); s.setAttribute('height', vb.height); s.style.maxWidth = 'none'; }
  document.getElementById('g').innerHTML = s.outerHTML;
  window.__done = true;
} catch (e) { window.__err = e.message; document.getElementById('g').textContent = 'ERR: ' + e.message; }
</script></body></html>`;
    fs.writeFileSync(path.join(ROOT, `_r_${name}.html`), html);

    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    try {
      await page.goto(`http://127.0.0.1:${PORT}/_r_${name}.html`, { waitUntil: "networkidle", timeout: 30000 });
      await page.waitForFunction(() => window.__done || window.__err, { timeout: 20000 });
      const err = await page.evaluate(() => window.__err || null);
      if (err) { console.log(`FAIL ${f}: ${err}`); fail++; await ctx.close(); continue; }
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.waitForTimeout(900);           // tunggu layout Mermaid stabil
      const el = await page.$("#g");
      const box = await el.boundingBox();
      await el.screenshot({ path: path.join(OUT, name + ".png") });
      console.log(`OK   ${name}.png  (${Math.round(box.width)}x${Math.round(box.height)} css px, h/w=${(box.height / box.width).toFixed(2)})`);
    } catch (e) {
      console.log(`FAIL ${f}: ${e.message.split("\n")[0]}`); fail++;
    }
    await ctx.close();
  }

  await browser.close();
  server.close();
  console.log(fail ? `${fail} gagal` : `Semua ${files.length} diagram dirender.`);
  process.exit(fail ? 1 : 0);
});
