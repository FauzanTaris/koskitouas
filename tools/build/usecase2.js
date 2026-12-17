/* Diagram Use Case UML v2 — rapi & terstruktur (revisi catatan dosen).
   Prinsip: aktor ditempatkan sesuai perannya, tak ada garis menembus ellipse,
   include di gutter, penomoran UC nyambung ke tabel. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const W = 1400, H = 860;
const D = { line: "#5A6B62", green: "#16A765", dark: "#087A49", text: "#202B25" };

/* kolom: kiri (domain pencari), tengah (bersama), kanan (domain pemilik) */
const COL = { L: 470, M: 800, R: 1090 };
const RX = 128, RY = 44;

const UC = [
  ["UC-01", "Registrasi & Masuk Akun",     "L", 126],
  ["UC-02", "Cari & Filter Kos",           "L", 230],
  ["UC-03", "Lihat Detail Kos",            "L", 334],
  ["UC-04", "Kelola Favorit",              "L", 438],
  ["UC-05", "Kirim Pesan ke Pemilik",      "L", 542],
  ["UC-06", "Ajukan Sewa Kamar",           "L", 646],
  ["UC-08", "Lihat Status Pengajuan",      "L", 750],
  ["UC-07", "Kelola Profil & Pengaturan",  "M", 172],
  ["UC-09", "Kelola Properti & Kamar",     "R", 230],
  ["UC-10", "Terima / Tolak Pengajuan",    "R", 374],
  ["UC-11", "Lihat Laporan Okupansi",      "R", 518],
  ["UC-12", "Balas Pesan Calon Penghuni",  "R", 662],
];
const byId = {};
UC.forEach(([id, label, col, y]) => { byId[id] = { id, label, col, y, x: COL[col] }; });

/* titik tepi ellipse: sisi kiri/kanan pada y tertentu */
function edge(u, side, y) {
  const dy = (y - u.y) / RY;
  const dx = RX * Math.sqrt(Math.max(0, 1 - dy * dy));
  return { x: u.x + (side === "L" ? -dx : dx), y };
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ---------- garis asosiasi (ditarik sebelum ellipse) ---------- */
let lines = "";
function straight(x1, y1, x2, y2, opts = {}) {
  lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${opts.color || D.line}"
    stroke-width="1.6"${opts.dash ? ' stroke-dasharray="7 5"' : ""}${opts.marker ? ' marker-end="url(#arrG)"' : ""}/>`;
}
function poly(pts, opts = {}) {
  lines += `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none"
    stroke="${opts.color || D.line}" stroke-width="1.6"${opts.dash ? ' stroke-dasharray="7 5"' : ""}${opts.marker ? ' marker-end="url(#arrG)"' : ""}/>`;
}
const L = (u) => edge(u, "L", u.y);           // titik tepi kiri (sejajar y pusat)
const edgeAt = (u, side, y) => { const e = edge(u, side, y); return [e.x, e.y]; };

/* Tamu (240,140) -> UC-01/02/03 */
straight(240, 140, ...edgeAt(byId["UC-01"], "L", 138));
straight(240, 140, ...edgeAt(byId["UC-02"], "L", 222));
straight(240, 140, ...edgeAt(byId["UC-03"], "L", 326));

/* Pencari (130,460): konektor ke titik kumpul lalu fan ke kolom kiri */
straight(130, 460, 185, 460);
["UC-02", "UC-03", "UC-04", "UC-05", "UC-06", "UC-08"].forEach((id) => {
  const u = byId[id]; straight(185, 460, ...edgeAt(u, "L", u.y));
});
/* Pencari -> UC-07 lewat koridor atas (margin kiri + y=70) */
poly([[130, 460], [60, 460], [60, 70], [780, 70], [780, 128]]);

/* Pemilik (1330,400) -> kolom kanan + UC-07 lewat koridor atas kanan */
["UC-09", "UC-10", "UC-11", "UC-12"].forEach((id) => {
  const u = byId[id]; straight(1330, 400, ...edgeAt(u, "R", u.y));
});
poly([[1330, 400], [1280, 400], [1280, 110], [820, 110], [820, 128]]);

/* Sistem (1330,780) -> UC-12 «extend» (balasan simulasi) */
straight(1330, 780, ...edgeAt(byId["UC-12"], "R", 676), { dash: true, color: D.dark, marker: true });

/* «include»: UC-05 & UC-06 -> UC-01 lewat gutter (598..672) */
const inc = (fromId, gx, yEnd) => {
  const u = byId[fromId];
  poly([[u.x + RX, u.y], [gx, u.y], [gx, yEnd], edgeAt(byId["UC-01"], "R", yEnd)],
    { dash: true, color: D.dark, marker: true });
};
inc("UC-05", 615, 130);
inc("UC-06", 627, 138);

/* label relasi */
function txt(x, y, s, o = {}) {
  return `<text x="${x}" y="${y}" font-family="Segoe UI, Arial" font-size="${o.size || 13}"
    ${o.anchor ? `text-anchor="${o.anchor}"` : ""} ${o.italic ? 'font-style="italic"' : ""}
    ${o.weight ? `font-weight="${o.weight}"` : ""} fill="${o.fill || D.text}"
    ${o.halo ? 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : ""}>${s}</text>`;
}
let labels = txt(640, 364, "«include»", { italic: true, fill: D.dark });
labels += txt(1288, 716, "«extend»", { italic: true, fill: D.dark, halo: true });

/* ---------- aktor ---------- */
function actor(x, y, name, side) {
  const lx = side === "left" ? x - 26 : x;
  const ly = side === "left" ? y + 6 : y + 54;
  const anchor = side === "left" ? "end" : "middle";
  return `
  <g stroke="${D.text}" stroke-width="2.2" fill="none" stroke-linecap="round">
    <circle cx="${x}" cy="${y - 46}" r="14" fill="#fff"/>
    <line x1="${x}" y1="${y - 32}" x2="${x}" y2="${y + 4}"/>
    <line x1="${x - 20}" y1="${y - 18}" x2="${x + 20}" y2="${y - 18}"/>
    <line x1="${x}" y1="${y + 4}" x2="${x - 16}" y2="${y + 28}"/>
    <line x1="${x}" y1="${y + 4}" x2="${x + 16}" y2="${y + 28}"/>
  </g>
  <text x="${lx}" y="${ly}" text-anchor="${anchor}" font-family="Segoe UI, Arial"
        font-size="17" font-weight="600" fill="${D.text}"
        stroke="#FFFFFF" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(name)}</text>`;
}
/* generalization: Pencari Kos -> Tamu (anak -> induk, panah kosong) */
let gen = `<line x1="130" y1="414" x2="240" y2="172" stroke="${D.line}" stroke-width="1.6"/>
  <polygon points="240,166 232,182 248,182" fill="#fff" stroke="${D.line}" stroke-width="1.6"/>`;

/* ---------- ellipse + teks ---------- */
let ellipses = "";
UC.forEach(([id, label, col, y]) => {
  const x = COL[col];
  const words = label.split(" ");
  const rows = []; let cur = "";
  words.forEach((w) => {
    if ((cur + " " + w).trim().length > 20 && cur) { rows.push(cur.trim()); cur = w; }
    else cur += " " + w;
  });
  rows.push(cur.trim());
  const n = rows.length + 1;                       // +1 baris untuk ID
  const startY = -8 * (n - 1);
  const tspans = [`<tspan x="${x}" dy="${startY}" fill="${D.dark}" font-weight="700" font-size="12">${id}</tspan>`]
    .concat(rows.map((t) => `<tspan x="${x}" dy="18">${esc(t)}</tspan>`)).join("");
  ellipses += `
  <ellipse cx="${x}" cy="${y}" rx="${RX}" ry="${RY}" fill="#FFFFFF" stroke="${D.green}" stroke-width="2"/>
  <text x="${x}" y="${y}" text-anchor="middle" font-family="Segoe UI, Arial" font-size="15"
        fill="${D.text}">${tspans}</text>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <marker id="arrG" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
      <path d="M0,0 L9,3 L0,6 z" fill="${D.dark}"/>
    </marker>
  </defs>
  <rect width="${W}" height="${H}" fill="#FFFFFF"/>
  <rect x="300" y="18" width="1000" height="812" rx="14" fill="#F8FAF9" stroke="${D.text}" stroke-width="2.2"/>
  <rect x="300" y="18" width="1000" height="40" rx="14" fill="${D.green}"/>
  <rect x="300" y="44" width="1000" height="14" fill="${D.green}"/>
  <text x="800" y="45" text-anchor="middle" font-family="Segoe UI, Arial" font-size="17"
        font-weight="700" fill="#FFFFFF">Sistem Informasi KosKito</text>
  ${lines}
  ${gen}
  ${labels}
  ${actor(240, 140, "Tamu", "left")}
  ${actor(130, 460, "Pencari Kos")}
  ${actor(1330, 400, "Pemilik Kos")}
  ${actor(1330, 780, "Sistem")}
  ${ellipses}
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
  console.log("OK   usecase.png (" + W + "x" + H + ")");
})();
