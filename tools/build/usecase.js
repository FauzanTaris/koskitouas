/* Membuat diagram use case UML (SVG) lalu menyimpannya sebagai PNG via Chrome. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const W = 1180, H = 780;

/* ---- Use cases: [id, label, kolom(0|1), y] ---- */
const UC = [
  ["uc1", "Registrasi & Masuk Akun",        0, 110],
  ["uc2", "Cari & Filter Kos",              0, 210],
  ["uc3", "Lihat Detail Kos",               0, 310],
  ["uc4", "Kelola Favorit",                 0, 410],
  ["uc5", "Kirim Pesan ke Pemilik",         0, 510],
  ["uc6", "Ajukan Sewa Kamar",              0, 610],
  ["uc7", "Kelola Profil & Pengaturan",     1, 110],
  ["uc8", "Lihat Status Pengajuan",         1, 210],
  ["uc9", "Kelola Properti & Kamar",        1, 380],
  ["uc10", "Terima / Tolak Pengajuan",      1, 480],
  ["uc11", "Lihat Laporan Okupansi",        1, 580],
  ["uc12", "Balas Pesan Calon Penghuni",    1, 680],
];
const COLX = [540, 950];
const RX = 128, RY = 36;

/* ---- Relasi aktor -> use case ---- */
const PENCARI  = ["uc1", "uc2", "uc3", "uc4", "uc5", "uc6", "uc8"];
const PEMILIK  = ["uc1", "uc7", "uc9", "uc10", "uc11", "uc12"];

function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
const byId = {};
UC.forEach(([id, label, col, y]) => { byId[id] = { id, label, col, y, x: COLX[col] }; });

function actor(x, y, name) {
  return `
  <g stroke="#202B25" stroke-width="2.2" fill="none" stroke-linecap="round">
    <circle cx="${x}" cy="${y - 46}" r="14" fill="#fff"/>
    <line x1="${x}" y1="${y - 32}" x2="${x}" y2="${y + 4}"/>
    <line x1="${x - 20}" y1="${y - 18}" x2="${x + 20}" y2="${y - 18}"/>
    <line x1="${x}" y1="${y + 4}" x2="${x - 16}" y2="${y + 28}"/>
    <line x1="${x}" y1="${y + 4}" x2="${x + 16}" y2="${y + 28}"/>
  </g>
  <text x="${x}" y="${y + 54}" text-anchor="middle" font-family="Segoe UI, Arial"
        font-size="17" font-weight="600" fill="#202B25">${esc(name)}</text>`;
}

/* garis asosiasi (ditarik dulu, elips putih menutupi ujungnya) */
let lines = "";
function assoc(ax, ay, ucId) {
  const u = byId[ucId];
  lines += `<line x1="${ax}" y1="${ay}" x2="${u.x}" y2="${u.y}" stroke="#5A6B62" stroke-width="1.6"/>`;
}
PENCARI.forEach((id) => assoc(130, 240, id));
PEMILIK.forEach((id) => assoc(130, 600, id));

/* relasi «include» antar use case */
function include(fromId, toId, dx, dy) {
  const a = byId[fromId], b = byId[toId];
  lines += `<line x1="${a.x + dx}" y1="${a.y + dy}" x2="${b.x + dx}" y2="${b.y + dy}"
    stroke="#087A49" stroke-width="1.6" stroke-dasharray="7 5" marker-end="url(#arrG)"/>
    <text x="${(a.x + b.x) / 2 + dx + 8}" y="${(a.y + b.y) / 2 + dy - 6}" font-family="Segoe UI, Arial"
      font-size="13" font-style="italic" fill="#087A49">«include»</text>`;
}
include("uc6", "uc1", -70, 14);
include("uc5", "uc1", -60, 6);

/* elips use case */
let ellipses = "";
UC.forEach(([id, label, col, y]) => {
  const x = COLX[col];
  const words = label.split(" ");
  const linesTxt = [];
  let cur = "";
  words.forEach((w) => {
    if ((cur + " " + w).trim().length > 20 && cur) { linesTxt.push(cur.trim()); cur = w; }
    else cur += " " + w;
  });
  linesTxt.push(cur.trim());
  const tspans = linesTxt.map((t, i) =>
    `<tspan x="${x}" dy="${i === 0 ? `${-6 * (linesTxt.length - 1)}` : "17"}">${esc(t)}</tspan>`).join("");
  ellipses += `
  <ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${RY}" fill="#FFFFFF" stroke="#16A765" stroke-width="2"/>
  <text x="${x}" y="${y}" text-anchor="middle" font-family="Segoe UI, Arial" font-size="15"
        fill="#202B25">${tspans}</text>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <marker id="arrG" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
      <path d="M0,0 L9,3 L0,6 z" fill="#087A49"/>
    </marker>
  </defs>
  <rect width="${W}" height="${H}" fill="#FFFFFF"/>
  <rect x="300" y="34" width="850" height="716" rx="14" fill="#F8FAF9" stroke="#202B25" stroke-width="2.2"/>
  <rect x="300" y="34" width="850" height="44" rx="14" fill="#16A765"/>
  <rect x="300" y="60" width="850" height="18" fill="#16A765"/>
  <text x="725" y="63" text-anchor="middle" font-family="Segoe UI, Arial" font-size="18"
        font-weight="700" fill="#FFFFFF">Sistem Informasi KosKito</text>
  ${lines}
  ${actor(130, 240, "Pencari Kos")}
  ${actor(130, 600, "Pemilik Kos")}
  ${ellipses}
  <text x="24" y="${H - 16}" font-family="Segoe UI, Arial" font-size="13" fill="#7B8981">Gambar 2.1 - Diagram Use Case Sistem KosKito</text>
</svg>`;

fs.writeFileSync(path.join(__dirname, "diagrams", "usecase.svg"), svg);
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head>
<body>${svg}</body></html>`;
fs.writeFileSync(path.join(__dirname, "_usecase.html"), html);

(async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true, args: ["--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto("file:///" + path.join(__dirname, "_usecase.html").replace(/\\/g, "/"));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, "usecase.png"), clip: { x: 0, y: 0, width: W, height: H } });
  await browser.close();
  console.log("OK   usecase.png");
})();
