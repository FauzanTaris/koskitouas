#!/usr/bin/env node
/* ==========================================================================
   KosKito — Cek kontras WCAG AA teks .cc-body di atas foto kartu daerah.

   Pemakaian:
     node tools/checks/contrast-city-card.js <path/home.css> [path/tokens.css]

   Cara kerja:
   1. Membaca aturan `.city-card::after` dari home.css (gradient overlay asli,
      bukan hard-coded) beserta inset `bottom` teks `.cc-body`.
   2. Menghitung alpha overlay pada posisi vertikal TEKS (tepi atas blok teks),
      yaitu titik paling lemah karena makin ke atas makin transparan.
   3. Kasus terburuk: foto di baliknya sepenuhnya PUTIH (rgb 255,255,255),
      sehingga komposit = campuran putih dengan warna overlay ber-alpha.
   4. Rasio kontras dihitung dengan rumus WCAG 2.1 (relative luminance),
      target ≥ 4.5:1 untuk teks biasa.

   Geometri yang dipakai (envelope konservatif, lihat MIN_CARD_HEIGHT dan
   TEXT_BLOCK_HEIGHT): kartu aspect-ratio 4/3 dengan tinggi minimum yang
   realistis di HP sempit, tinggi blok teks h3+p termasuk line-height.
   ========================================================================== */
"use strict";

const fs = require("fs");

const MIN_CARD_HEIGHT = 95; // px — kartu terpendek yang didukung (HP ~320px, 2 kolom)
const TEXT_BLOCK_HEIGHT = 48; // px — h3 (1.05rem) + margin + p (0.75rem), termasuk line-height
const TARGET = 4.5; // WCAG AA untuk teks biasa

function fail(message) {
  console.error("ERROR: " + message);
  process.exit(1);
}

const cssPath = process.argv[2];
if (!cssPath) {
  fail("usage: node contrast-city-card.js <home.css> [tokens.css]");
}

let css;
try {
  css = fs.readFileSync(cssPath, "utf8");
} catch (error) {
  fail("tidak bisa membaca " + cssPath + ": " + error.message);
}

/* ---- 1. Ambil aturan .city-card::after ---- */
const afterRule = css.match(/\.city-card::after\s*\{([^}]*)\}/);
if (!afterRule) {
  fail("aturan .city-card::after tidak ditemukan di " + cssPath);
}

const gradientIndex = afterRule[1].indexOf("linear-gradient(");
if (gradientIndex === -1) {
  fail(".city-card::after tidak memakai linear-gradient()");
}

/* Ambil isi linear-gradient(...) dengan mencocokkan kurung seimbang. */
const gradientStart = gradientIndex + "linear-gradient(".length;
let depth = 1;
let i = gradientStart;
while (i < afterRule[1].length && depth > 0) {
  if (afterRule[1][i] === "(") depth++;
  if (afterRule[1][i] === ")") depth--;
  i++;
}
if (depth !== 0) {
  fail("linear-gradient() tidak tertutup dengan benar");
}
const gradient = afterRule[1].slice(gradientStart, i - 1);

if (!/^\s*180deg\b/.test(gradient) && !/\bto bottom\b/.test(gradient)) {
  fail("gradient harus arah atas→bawah (180deg / to bottom), dapat: " + gradient.slice(0, 40));
}

/* ---- 2. Parse stop warna: rgba(r,g,b,a) P% ---- */
const stops = [];
const stopPattern = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)\s*([\d.]+)%/g;
let match;
while ((match = stopPattern.exec(gradient)) !== null) {
  stops.push({
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: Number(match[4]),
    pos: Number(match[5]) / 100,
  });
}
if (stops.length < 2) {
  fail("minimal 2 stop rgba(r,g,b,a) P% diperlukan, dapat " + stops.length);
}
stops.sort((x, y) => x.pos - y.pos);
if (stops[stops.length - 1].pos !== 1) {
  fail("stop terakhir harus berada di 100%");
}

/* ---- 3. Warna+alpha overlay pada posisi vertikal t (0 = atas, 1 = bawah) ---- */
function stopAt(t) {
  if (t <= stops[0].pos) return stops[0];
  for (let s = 1; s < stops.length; s++) {
    if (t <= stops[s].pos) {
      const prev = stops[s - 1];
      const next = stops[s];
      const span = next.pos - prev.pos;
      if (span === 0) return next;
      const ratio = (t - prev.pos) / span;
      return {
        r: prev.r + (next.r - prev.r) * ratio,
        g: prev.g + (next.g - prev.g) * ratio,
        b: prev.b + (next.b - prev.b) * ratio,
        a: prev.a + (next.a - prev.a) * ratio,
      };
    }
  }
  return stops[stops.length - 1];
}

/* ---- 4. Inset bawah teks .cc-body dari CSS (ambil yang terbesar) ---- */
const bottomMatches = [];
const bodyPattern = /\.city-card \.cc-body\s*\{([^}]*)\}/g;
while ((match = bodyPattern.exec(css)) !== null) {
  const bottom = match[1].match(/bottom:\s*([\d.]+)px/);
  if (bottom) bottomMatches.push(Number(bottom[1]));
}
const bottomInset = bottomMatches.length ? Math.max.apply(null, bottomMatches) : 13;

/* ---- 4b. Opacity teks .cc-body (h3 & p) bila ada di CSS ----
   Opacity menurunkan kontras efektif: warna teks jadi campuran putih
   dengan latar komposit. Dihitung, bukan dilarang via string. */
function textOpacity(selectorPattern) {
  const rule = css.match(selectorPattern);
  if (!rule) return 1;
  const opacity = rule[1].match(/opacity:\s*([\d.]+)/);
  return opacity ? Number(opacity[1]) : 1;
}
const opacities = [
  { name: "h3", value: textOpacity(/\.city-card \.cc-body h3\s*\{([^}]*)\}/) },
  { name: "p", value: textOpacity(/\.city-card \.cc-body p\s*\{([^}]*)\}/) },
];

/* ---- 5. Posisi tepi atas teks pada kartu terpendek ---- */
const textTopFromTop = 1 - (bottomInset + TEXT_BLOCK_HEIGHT) / MIN_CARD_HEIGHT;
if (textTopFromTop <= 0) {
  fail("teks tidak muat di dalam kartu minimum");
}
const overlay = stopAt(textTopFromTop);

/* ---- 6. Komposit di atas foto putih, lalu rasio kontras WCAG ---- */
function blend(overlayChannel, overlayAlpha) {
  return overlayAlpha * overlayChannel + (1 - overlayAlpha) * 255;
}

const composite = {
  r: blend(overlay.r, overlay.a),
  g: blend(overlay.g, overlay.a),
  b: blend(overlay.b, overlay.a),
};

function relativeLuminance(rgb) {
  const channels = [rgb.r, rgb.g, rgb.b].map(function (value) {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

const backgroundLuminance = relativeLuminance(composite);

/* Warna teks efektif: putih (255,255,255) dengan opacity atas latar komposit. */
function contrastFor(elementOpacity) {
  const textColor = {
    r: elementOpacity * 255 + (1 - elementOpacity) * composite.r,
    g: elementOpacity * 255 + (1 - elementOpacity) * composite.g,
    b: elementOpacity * 255 + (1 - elementOpacity) * composite.b,
  };
  const textLuminance = relativeLuminance(textColor);
  const lighter = Math.max(textLuminance, backgroundLuminance);
  const darker = Math.min(textLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

const results = opacities.map(function (element) {
  return {
    element: element.name,
    opacity: element.value,
    ratio: Math.round(contrastFor(element.value) * 100) / 100,
  };
});
const worst = results.reduce(function (min, current) {
  return current.ratio < min.ratio ? current : min;
});
const rounded = worst.ratio;

const result = {
  pass: rounded >= TARGET,
  ratio: rounded,
  target: TARGET,
  worstCase: {
    element: worst.element,
    opacity: worst.opacity,
    photo: "putih penuh (rgb 255,255,255)",
    cardHeightPx: MIN_CARD_HEIGHT,
    textTopPosition: Math.round(textTopFromTop * 1000) / 1000,
    overlayAlpha: Math.round(overlay.a * 1000) / 1000,
    compositeRgb: [Math.round(composite.r), Math.round(composite.g), Math.round(composite.b)],
  },
  elements: results,
  gradient: gradient.trim(),
};

process.stdout.write(JSON.stringify(result, null, 2) + "\n");
process.exit(result.pass ? 0 : 1);
