/* ==========================================================================
   KosKito — Generator 164 kos baru untuk js/data.js
   Hasil akhir: 180 kos (tepat 10 per 18 kecamatan), 16 kos lama dipertahankan.
   Nama kos ASLI dari kos-names.json (riset web); harga/foto/ulasan = simulasi.
   PRNG mulberry32 berbenih tetap → output reproducible.
   Pemakaian: node tools/build/gen-kos.js   (idempoten: jalan 2x = nol perubahan)
   ========================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DATA_PATH = path.join(ROOT, "js", "data.js");
const NAMES_PATH = path.join(__dirname, "kos-names.json");
const TARGET_PER_DISTRICT = 10;

/* ---------------- PRNG mulberry32 (seed tetap) ---------------- */
let _s = 0x2f6e2b1;
function rnd() {
  _s = (_s + 0x6d2b79f5) | 0;
  let t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function pickDistinct(a, n) {
  const c = a.slice(), o = [];
  while (o.length < n && c.length) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return o;
}
const j = (s) => JSON.stringify(s);

/* ---------------- Muat data sekarang ---------------- */
global.window = {};
require(DATA_PATH);
const D = window.RK_DATA;

const names = JSON.parse(fs.readFileSync(NAMES_PATH, "utf8"));
const usedIds = new Set(D.properties.map((p) => p.id));
const existingByDist = {};
D.properties.forEach((p) => { existingByDist[p.district] = (existingByDist[p.district] || 0) + 1; });

/* ---------------- Kamus ---------------- */
const OWNER_NAMES = [
  "Ibu Sari Wulandari", "Pak Hendra Nugraha", "Ibu Ratna Dewi", "Pak Agus Setiawan",
  "Ibu Marlina", "Pak Yusuf Hidayat", "Ibu Endang Sulastri", "Pak Darmawan",
  "Ibu Nurhayati", "Pak Rudi Hartono", "Ibu Lestari Ningsih", "Pak Bambang Prasetyo",
  "Ibu Wulandari", "Pak Sofyan Hakim", "Ibu Gusnawati", "Pak Irwan Saputra",
  "Ibu Rina Kurniasih", "Pak Teuku Firmansyah", "Ibu Hj. Sumiarni", "Pak Mulyono"
];
const ROOM_TRIOS = [
  ["Kamar Standard", "Kamar Deluxe", "Kamar Premium"],
  ["Kamar Ekonomi", "Kamar Standar", "Kamar AC"],
  ["Kamar Single", "Kamar Double", "Kamar Family"]
];
const SIZES = ["3 × 4 m", "3 × 3,5 m", "3,5 × 4 m", "4 × 4 m"];
const BEDS = ["Single 120 cm", "Single 100 cm", "Queen 160 cm"];
const FAC_POOL = ["ac", "wifi", "parkir", "meja", "dapur", "laundry", "cctv", "jemur", "tv", "kulkas", "air", "gym"];
const RULE_POOL = ["24jam", "karyawan", "pasutri", "tamu", "merokok", "hewan", "tenggat", "penghuni", "dokumen", "keluarga"];
const TRANSPORT = ["Stasiun Kertapati", "Terminal Karya Jaya", "Bandara Sultan Mahmud Badaruddin II"];
const KULINER = ["Pasar Cinde", "Pempek Cindo", "Pasar Plaju", "Warung Tekwan", "Pempek Lenjer"];
const BELANJA = ["Palembang Icon Mall", "Palembang Square", "Palembang Trade Center", "Bukit Indah Plaza", "Ramayana Palembang"];
const DESC_TONES = ["nyaman", "bersih", "strategis", "asri", "tenang", "modern"];
const DESC_EXTRAS = [
  "Pengelola tinggal di lokasi sehingga keluhan cepat ditangani.",
  "Halaman luas untuk parkir motor.",
  "Lingkungan sekitar tenang dan aman.",
  "Dekat warung makan dan minimarket.",
  "Sirkulasi udara baik sehingga kamar tidak pengap."
];
const TAGS = [null, null, null, null, "Pilihan", "Premium", "Dekat Kampus", "Terjangkau"];
const PROMO_LABELS = [["Diskon 100rb", 100000], ["Diskon 150rb", 150000], ["Diskon 200rb", 200000]];
const REVIEWERS = [
  "Rizky A.", "Dinda P.", "Bayu S.", "Tio W.", "Tari M.", "Fajar N.", "Salsa R.", "Hendrik J.",
  "Panji W.", "Sekar N.", "Yusuf A.", "Maya L.", "Andi K.", "Putri D.", "Reza F.", "Nadia H.",
  "Ilham B.", "Citra M.", "Dimas P.", "Fitri S.", "Agus T.", "Lina W.", "Riko A.", "Vina C.",
  "Hendra G.", "Sri M.", "Budi R.", "Yuni K.", "Rangga P.", "Ayu N."
];
const POS_OPEN = [
  "Kamar bersih dan AC-nya dingin.", "Lokasi dekat kampus, jalan kaki sebentar.",
  "Pemilik ramah dan cepat merespons chat.", "WiFi kencang, nyaman buat kuliah online.",
  "Harga sesuai fasilitas yang didapat.", "Kamar luas dan selalu terawat.",
  "Parkir aman karena ada CCTV.", "Dapur bersama rapi dan bisa masak sendiri.",
  "Air panas lancar tiap pagi.", "Lingkungan tenang, tetangga ramah.",
  "Laundry kiloan tinggal beberapa langkah.", "Kamar mandi dalam bersih dan tidak bau."
];
const POS_MID = [
  "Keluhan cepat ditangani karena pengelola tinggal di lokasi.",
  "Sirkulasi udara baik sehingga kamar tidak pengap.",
  "Bersama teman satu kos juga nyaman.", "Halaman luas untuk parkir motor.",
  "Dekat warung makan dan minimarket.", "Listrik token tidak pernah bermasalah.",
  "Kamar sesuai foto, tidak ada kejutan.", "Batas kunjungan jelas dan dijaga.",
  "Sinyal ponsel kuat di semua sudut kamar.", "Keamanan 24 jam membuat tenang.",
  "Lokasi di {dist} memudahkan mobilitas sehari-hari."
];
const POS_CLOSE = [
  "Recommended buat yang cari kos nyaman.", "Sudah dua bulan di sini, betah.",
  "Nilai lima untuk keramahan pemilik.", "Akan perpanjang sewa tahun depan.",
  "Cocok untuk mahasiswa dan pekerja."
];
const NEG_OPEN = [
  "Kamar sempit dan pengap.", "Water heater sering tidak panas.",
  "WiFi lemah, sering putus.", "Kamar mandi luar antre tiap pagi.",
  "Pemilik lambat merespons keluhan.", "Kamar tidak sesuai foto.",
  "Dapur bersama sering berantakan.", "Sering ada kecoa di kamar mandi."
];
const NEG_MID = [
  "Perbaikan lumayan lama padahal sudah dikabari.", "Kulkas bersama selalu penuh.",
  "Suara bising dari jalan masuk ke kamar.", "Air panas mati berhari-hari.",
  "Parkir kurang aman tanpa CCTV.", "Tagihan listrik kadang tidak jelas.",
  "Tetangga sering berisik malam hari."
];
const NEG_CLOSE = [
  "Semoga segera diperbaiki.", "Tidak akan saya perpanjang.",
  "Perlu pertimbangan lagi sebelum sewa.", "Cukup kecewa dengan layanannya."
];

function slugify(name) {
  let s = name.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  s = s.replace(/^(kost|kos)-/, "");
  let id = s, n = 2;
  while (usedIds.has(id)) { id = s + "-" + n; n++; }
  usedIds.add(id);
  return id;
}
function fmtKm(x) {
  if (x < 1) return Math.round(x * 1000 / 50) * 50 + " m";
  return String(Math.round(x * 10) / 10).replace(".", ",") + " km";
}
function makeReview(district, usedTexts) {
  const positive = rnd() < 0.7;
  let text = "";
  for (let tries = 0; tries < 25; tries++) {
    const open = pick(positive ? POS_OPEN : NEG_OPEN);
    const mid = pick(positive ? POS_MID : NEG_MID).replace("{dist}", district);
    const close = rnd() < 0.6 ? " " + pick(positive ? POS_CLOSE : NEG_CLOSE) : "";
    text = open + " " + mid + close;
    if (!usedTexts.has(text)) break;
  }
  usedTexts.add(text);
  const rating = positive ? pick([4, 4.5, 4.5, 5, 5, 4]) : pick([2, 2.5, 3, 1.5, 3]);
  const day = ri(1, 28), month = pick([8, 9, 10, 11]);
  return { name: pick(REVIEWERS), rating: rating, date: "2026-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0"), text: text };
}

function makeEntry(rawName, district, streets, photoIdx) {
  const id = slugify(rawName);
  const street = pick(streets);
  const address = "Jl. " + street.replace(/^Jl\.\s*/, "") + " No. " + ri(1, 150) + ", " + district + ", Palembang";

  let category = "Campur";
  if (/putri/i.test(rawName)) category = "Putri";
  else if (/putra/i.test(rawName)) category = "Putra";

  const price = ri(1, 6) * 500000;                       /* 500rb – 3jt, step 500rb */
  const delta = ri(4, 16) * 50000;
  const priceMax = price + delta;
  const rating = Number((4.1 + rnd() * 0.8).toFixed(1));
  const reviewCount = ri(12, 180);

  const letters = ["a", "b", "c", "d", "e"];
  const rot = photoIdx % 5;
  const grp = (photoIdx % 16) + 1;
  const images = [];
  for (let k = 0; k < 5; k++) images.push("images/p" + grp + "-" + letters[(rot + k) % 5] + ".jpg");

  const facilities = ["kasur", "lemari"];
  if (rnd() < 0.7) facilities.push(rnd() < 0.5 ? "km-dalam" : "km-luar");
  else facilities.push("km-luar", rnd() < 0.5 ? "km-dalam" : "meja");
  pickDistinct(FAC_POOL, ri(3, 7)).forEach((f) => { if (!facilities.includes(f)) facilities.push(f); });
  const rules = pickDistinct(RULE_POOL, ri(3, 5));

  const campusIds = D.campuses.map((c) => c.id);
  const campusFull = pickDistinct(D.campuses, 2).map((c) => ({ type: "kampus", name: c.full, distance: fmtKm(0.5 + rnd() * 3.1) }));
  const nearby = campusFull.concat([
    { type: "transport", name: pick(TRANSPORT), distance: fmtKm(1 + rnd() * 4) },
    { type: "kuliner", name: pick(KULINER), distance: fmtKm(0.4 + rnd() * 1.6) },
    { type: "belanja", name: pick(BELANJA), distance: fmtKm(0.8 + rnd() * 3) }
  ]);

  const desc = "Kost " + pick(DESC_TONES) + " di " + district + " dengan " +
    (facilities.includes("ac") ? "AC dan " : "") + "WiFi serta " + pick(["kasur nyaman", "kamar terang", "jendela lebar", "lantai keramik baru"]) + ". " +
    pick(DESC_EXTRAS) + " Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.";

  const owner = {
    name: pick(OWNER_NAMES),
    phone: "08" + ri(11, 99) + "-" + ri(1000, 9999) + "-" + ri(1000, 9999),
    since: String(ri(2016, 2023)),
    responseMins: ri(2, 30),
    verified: rnd() < 0.85
  };

  const trio = pick(ROOM_TRIOS);
  const r1av = ri(0, 4), r2av = ri(0, 3), r3av = ri(0, 2);
  const r2price = price + Math.round(delta / 2 / 50000) * 50000;
  const rooms = [
    { id: "r1", name: trio[0], size: pick(SIZES), bed: BEDS[0], bath: rnd() < 0.4 ? "Dalam" : "Luar", ac: false, price: price, available: r1av, facilities: ["kasur", "lemari", rnd() < 0.5 ? "meja" : "wifi"] },
    { id: "r2", name: trio[1], size: pick(SIZES), bed: pick(BEDS), bath: "Dalam", ac: rnd() < 0.6, price: r2price, available: r2av, facilities: ["kasur", "lemari", "wifi", "meja"] },
    { id: "r3", name: trio[2], size: pick(SIZES), bed: BEDS[2], bath: "Dalam", ac: true, price: priceMax, available: r3av, facilities: ["ac", "wifi", "kasur", "lemari", rnd() < 0.4 ? "kulkas" : "meja"] }
  ];
  const availableRooms = r1av + r2av + r3av;
  const totalRooms = availableRooms + ri(4, 22);

  let tag = pick(TAGS);
  if (/syariah/i.test(rawName)) tag = "Syariah";
  const promo = rnd() < 0.25 ? (() => { const [label, amt] = pick(PROMO_LABELS); return { label, oldPrice: price + amt }; })() : null;

  const usedTexts = makeEntry.usedTexts || (makeEntry.usedTexts = new Set());
  const reviewList = [];
  const nRev = rnd() < 0.5 ? 2 : 3;
  for (let i = 0; i < nRev; i++) reviewList.push(makeReview(district, usedTexts));

  return {
    text:
      "    {\n" +
      "      id: " + j(id) + ",\n" +
      "      name: " + j(rawName) + ",\n" +
      '      city: "Palembang", province: "Sumatera Selatan", district: ' + j(district) + ",\n" +
      "      address: " + j(address) + ",\n" +
      "      category: " + j(category) + ", price: " + price + ", priceMax: " + priceMax + ",\n" +
      "      rating: " + rating + ", reviews: " + reviewCount + ", totalRooms: " + totalRooms + ", availableRooms: " + availableRooms + ",\n" +
      "      images: [" + images.map(j).join(", ") + "],\n" +
      "      facilities: [" + facilities.map(j).join(", ") + "],\n" +
      "      rules: [" + rules.map(j).join(", ") + "],\n" +
      "      nearby: [\n" +
      nearby.map((n, i) => "        nearby(" + j(n.type) + ", " + j(n.name) + ", " + j(n.distance) + ")" + (i < nearby.length - 1 ? "," : "")).join("\n") + "\n" +
      "      ],\n" +
      "      desc: " + j(desc) + ",\n" +
      "      owner: { name: " + j(owner.name) + ", phone: " + j(owner.phone) + ", since: " + j(owner.since) + ", responseMins: " + owner.responseMins + ", verified: " + owner.verified + " },\n" +
      "      rooms: [\n" +
      rooms.map((r, i) => "        { id: " + j(r.id) + ", name: " + j(r.name) + ", size: " + j(r.size) + ", bed: " + j(r.bed) + ", bath: " + j(r.bath) + ", ac: " + r.ac + ", price: " + r.price + ", available: " + r.available + ", facilities: [" + r.facilities.map(j).join(", ") + "] }" + (i < rooms.length - 1 ? "," : "")).join("\n") + "\n" +
      "      ],\n" +
      "      tag: " + (tag ? j(tag) : "null") + ", promo: " + (promo ? "{ label: " + j(promo.label) + ", oldPrice: " + promo.oldPrice + " }" : "null") + ", x: " + ri(28, 72) + ", y: " + ri(24, 68) + ", campus: " + j(pick(campusIds)) + ", daysAgo: " + ri(1, 45) + ",\n" +
      "      reviewList: [\n" +
      reviewList.map((rv, i) => "        { name: " + j(rv.name) + ", rating: " + rv.rating + ", date: " + j(rv.date) + ", text: " + j(rv.text) + " }" + (i < reviewList.length - 1 ? "," : "")).join("\n") + "\n" +
      "      ]\n" +
      "    }",
    district: district
  };
}

/* ---------------- Bangun entri per kecamatan ---------------- */
const entries = [];
let photoIdx = 0;
const summary = [];
for (const area of D.areas) {
  const dist = area.name;
  const have = existingByDist[dist] || 0;
  const need = Math.max(0, TARGET_PER_DISTRICT - have);
  if (need === 0) { summary.push(dist + ": sudah " + have); continue; }
  const src = names[dist];
  if (!src || !src.kos || src.kos.length < need) {
    throw new Error("kos-names.json kurang untuk " + dist + ": butuh " + need + ", ada " + (src && src.kos ? src.kos.length : 0));
  }
  for (let i = 0; i < need; i++) {
    entries.push(makeEntry(src.kos[i].name, dist, src.streets, photoIdx++));
  }
  summary.push(dist + ": +" + need + " (dari " + src.kos.length + " kandidat)");
}

/* ---------------- Sisipkan ke js/data.js ---------------- */
let src = fs.readFileSync(DATA_PATH, "utf8");
const chatMarker = "  /* ---------- Chat (simulasi) ---------- */";
const markerIdx = src.indexOf(chatMarker);
if (markerIdx < 0) throw new Error("Penanda 'Chat (simulasi)' tidak ditemukan");
const closeIdx = src.lastIndexOf("  ];", markerIdx);
if (closeIdx < 0) throw new Error("Penutup array properties '  ];' tidak ditemukan");

let head = src.slice(0, closeIdx);
if (!/    \}\n$/.test(head)) throw new Error("Bentuk akhir array properties tak terduga: ..." + JSON.stringify(head.slice(-20)));
head = head.slice(0, -6) + "    },\n";   /* tambahkan koma di entri lama terakhir */
const body = entries.map((e) => e.text).join(",\n") + "\n";
const out = head + body + src.slice(closeIdx);

fs.writeFileSync(DATA_PATH, out, "utf8");

console.log("=== gen-kos.js ===");
console.log(summary.join("\n"));
console.log("entri baru ditulis:", entries.length);
console.log("total properti setelah splice:", D.properties.length + entries.length);
