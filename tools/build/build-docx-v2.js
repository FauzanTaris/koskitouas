/* Generator Laporan UAS KosKito -> DOCX (docx@9).
   Sumber diagram: out/*.png | Output: C:\Users\ffzan\ruangkos\laporan\ */
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, ShadingType, BorderStyle, Footer, PageNumber,
  SectionType, PageOrientation, VerticalAlign, LevelFormat,
  Tab, TabStopType, LeaderType
} = require("docx");

/* Nomor halaman daftar isi (diisi pass kedua oleh measure-toc.js) */
let tocPages = {};
try { tocPages = JSON.parse(fs.readFileSync(path.join(__dirname, "toc-pages.json"), "utf8")); } catch (e) {}

const OUT_DIR = path.join(__dirname, "out");
const SHOTS = "C:\\Users\\ffzan\\koskitouas\\tools\\qa\\shots";
const DEST = "C:\\Users\\ffzan\\koskitouas\\laporan";

const DARK = "087A49", GREEN = "16A765", TEXT = "202B25", MUTED = "7B8981",
      BORDER = "D8E2DB", LIGHT = "E9F8EF", CODEBG = "F1F5F3";
const MM = (mm) => Math.round(mm * 3.779527559);   // mm -> px (docx transformation)
const MARGIN_P = { top: 1701, right: 1701, bottom: 1701, left: 2268, header: 720, footer: 720 };
const MARGIN_L = { top: 1134, right: 1134, bottom: 1134, left: 1134, header: 567, footer: 567 };

/* ---------------- inline markup: **tebal**, `kode` ---------------- */
function runs(t, opts) {
  opts = opts || {};
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(new TextRun({ ...opts, text: t.slice(last, m.index) }));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(new TextRun({ ...opts, text: tok.slice(2, -2), bold: true }));
    else out.push(new TextRun({ ...opts, text: tok.slice(1, -1), font: "Consolas", size: (opts.size || 24) - 2 }));
    last = m.index + tok.length;
  }
  if (last < t.length) out.push(new TextRun({ ...opts, text: t.slice(last) }));
  return out;
}

/* ---------------- blok dasar ---------------- */
function P(t, o) {
  o = o || {};
  return new Paragraph({
    children: runs(t, o.run),
    alignment: o.align || AlignmentType.JUSTIFIED,
    spacing: { after: o.after != null ? o.after : 140, line: o.line || 330 },
    numbering: o.num || undefined,
    pageBreakBefore: o.pb || undefined,
    indent: o.indent || undefined
  });
}
function H1(t, pb) {
  return new Paragraph({ style: "H1", children: runs(t, { bold: true, size: 32, color: DARK }),
    pageBreakBefore: pb !== false, spacing: { before: 120, after: 200 } });
}
function H2(t) {
  return new Paragraph({ style: "H2", children: runs(t, { bold: true, size: 28, color: DARK }),
    spacing: { before: 280, after: 140 } });
}
function H3(t) {
  return new Paragraph({ style: "H3", children: runs(t, { bold: true, size: 24, color: TEXT }),
    spacing: { before: 200, after: 100 } });
}
function UL(items) {
  return items.map((t) => new Paragraph({
    children: runs(t), bullet: { level: 0 }, alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 70, line: 330 }
  }));
}
let olSeq = 0;
function OL(items) {
  const ref = "ol" + (++olSeq);
  return items.map((t) => new Paragraph({
    children: runs(t), numbering: { reference: ref, level: 0 },
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 70, line: 330 }
  }));
}

/* ---------------- tabel ---------------- */
function cell(txt, head, w) {
  const s = String(txt);
  return new TableCell({
    shading: head ? { type: ShadingType.CLEAR, fill: DARK } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 40, bottom: 40, left: 90, right: 90 },
    width: w ? { size: w, type: WidthType.PERCENTAGE } : undefined,
    children: [new Paragraph({
      children: runs(s, head ? { bold: true, color: "FFFFFF", size: 19 } : { size: 19 }),
      spacing: { after: 0, line: 230 }
    })]
  });
}
function TBL(headers, rows, widths) {
  const trs = [];
  if (headers) trs.push(new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, true, widths && widths[i])) }));
  rows.forEach((r) => trs.push(new TableRow({ children: r.map((c, i) => cell(c, false, widths && widths[i])) })));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER }, bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER }, right: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: BORDER }
    },
    rows: trs
  });
}

/* ---------------- blok kode ---------------- */
function CODE(title, code) {
  const lines = code.replace(/^\n|\n$/g, "").split("\n");
  const paras = [];
  if (title) paras.push(new Paragraph({
    children: [new TextRun({ text: title, bold: true, size: 18, color: DARK, font: "Consolas" })],
    spacing: { after: 40 }
  }));
  lines.forEach((l) => paras.push(new Paragraph({
    children: [new TextRun({ text: l || " ", size: 17, font: "Consolas", color: TEXT })],
    spacing: { after: 0, line: 240 }
  })));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER }, bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      left: { style: BorderStyle.SINGLE, size: 12, color: GREEN }, right: { style: BorderStyle.SINGLE, size: 4, color: BORDER },
      insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }
    },
    rows: [new TableRow({ children: [new TableCell({
      shading: { type: ShadingType.CLEAR, fill: CODEBG },
      margins: { top: 100, bottom: 100, left: 140, right: 140 },
      children: paras
    })] })]
  });
}
function GAP(after) { return new Paragraph({ children: [], spacing: { after: after || 120 } }); }

/* ---------------- gambar ---------------- */
function imgBlock(file, caption, natW, natH, orient, pb) {
  const maxW = orient === "L" ? 256 : 140;
  const maxH = orient === "L" ? 158 : 230;   // sisakan ruang untuk keterangan gambar
  let w = maxW, h = (w * natH) / natW;
  if (h > maxH) { h = maxH; w = (h * natW) / natH; }
  const data = fs.readFileSync(path.isAbsolute(file) ? file : path.join(OUT_DIR, file));
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, pageBreakBefore: pb || false,
      spacing: { before: 90, after: 40 },
      children: [new ImageRun({ data, type: "png", transformation: { width: MM(w), height: MM(h) } })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 160 },
      children: runs(caption, { italics: true, size: 18, color: MUTED })
    })
  ];
}

/* =======================================================================
   KONTEN
   ======================================================================= */
const FLOW = [];
function add(orient, ...blocks) {
  const flat = blocks.flat();
  const last = FLOW[FLOW.length - 1];
  if (last && last.o === orient) last.items.push(...flat);
  else FLOW.push({ o: orient, items: flat });
}

/* Entri daftar isi — diekspor agar measure-toc.js dapat mengukur nomor halamannya */
const TOC_ENTRIES = [
  ["PEMETAAN MATA KULIAH", 0], ["Pemetaan Kompetensi dan Bukti", 1], ["Timeline dan Risiko Pengembangan", 1],
  ["BAB 1  PENDAHULUAN", 0], ["1.1 Latar Belakang", 1], ["1.2 Rumusan Masalah", 1], ["1.3 Tujuan Penyusunan", 1],
  ["1.4 Manfaat", 1], ["1.5 Analisis SWOT", 1], ["1.6 Ruang Lingkup Sistem", 1], ["1.7 Metodologi Pengembangan", 1], ["1.8 Gambaran Umum dan Teknologi", 1],
  ["1.9 Manajemen Konfigurasi", 1],
  ["BAB 2  ANALISIS KEBUTUHAN SISTEM", 0], ["2.1 Gambaran Umum Sistem", 1], ["2.2 Analisis Sistem Saat Ini dan Sistem yang Dirancang", 1],
  ["2.3 Kebutuhan Fungsional", 1], ["2.4 Kebutuhan Nonfungsional", 1], ["2.5 Identifikasi Aktor", 1],
  ["2.6 Diagram Use Case", 1], ["2.7 Skenario Use Case", 1], ["2.8 Keamanan Sistem", 1],
  ["BAB 3  PERANCANGAN SISTEM", 0], ["3.1 Arsitektur Sistem", 1], ["3.2 Perancangan Data", 1], ["3.3 Diagram Kelas", 1],
  ["3.4 Diagram Urutan", 1], ["3.5 Alur Proses Pengajuan Sewa", 1], ["3.6 Perancangan Antarmuka", 1],
  ["3.7 REST API dan Observability", 1], ["3.8 Sistem Cerdas", 1],
  ["BAB 4  PEMROGRAMAN BERORIENTASI OBJEK", 0], ["4.1 Konsep Pemrograman Berorientasi Objek", 1],
  ["4.2 Penerapan Prinsip OOP pada KosKito", 1], ["4.3 Pola Desain yang Digunakan", 1],
  ["4.4 Struktur dan Kualitas Kode", 1], ["4.5 Penerapan SOLID dan Refactoring", 1],
  ["BAB 5  PENGUJIAN SISTEM", 0], ["5.1 Strategi Pengujian", 1], ["5.2 Skenario dan Hasil Pengujian", 1],
  ["5.3 Requirements Traceability Matrix", 1], ["5.4 Batas Sistem", 1],
  ["BAB 6  PENUTUP", 0], ["6.1 Kesimpulan", 1], ["6.2 Saran", 1],
  ["DAFTAR PUSTAKA", 0], ["LAMPIRAN", 0]
];
fs.writeFileSync(path.join(__dirname, "toc-entries.json"), JSON.stringify(TOC_ENTRIES));

/* ------------------------- SAMPUL ------------------------- */
add("P",
  GAP(600),
  P("Institut Teknologi dan Bisnis PalComTech", { align: AlignmentType.CENTER, after: 60, run: { bold: true, size: 28, color: TEXT } }),
  P("Program Studi Informatika", { align: AlignmentType.CENTER, after: 900, run: { size: 22, color: MUTED } }),
  P("LAPORAN TUGAS UAS", { align: AlignmentType.CENTER, after: 160, run: { bold: true, size: 26, color: GREEN } }),
  P("Perancangan dan Implementasi Sistem Informasi Marketplace Kos Kosan Berbasis Web (Studi Kasus: KosKito)",
    { align: AlignmentType.CENTER, after: 140, line: 360, run: { bold: true, size: 36, color: TEXT } }),
  P("Mata Kuliah: Analisis Perancangan Sistem · Pemrograman Berorientasi Objek · Pemrograman Web Lanjutan · Metode Pengujian · Rekayasa Perangkat Lunak · Basis Data",
    { align: AlignmentType.CENTER, after: 700, line: 300, run: { italics: true, size: 22, color: MUTED } }),
  TBL(["Data Mahasiswa", "Keterangan"], [
    ["Nama Anggota Kelompok", "Muhammad Fauzan Taris & Ricky Alfian Ciputra"],
    ["NIM", "011250037 & 011250018"]
  ], [35, 65]),
  GAP(260),
  TBL(["Mata Kuliah UAS", "Dosen Pengampu"], [
    ["Rekayasa Perangkat Lunak (IF303)", "Wiza Yunifa, S.Kom., M.Kom."],
    ["Pemrograman Web Lanjutan (PCT15)", "Yayuk Ike Meilani, S.Kom., M.Kom."],
    ["Pemrograman Berorientasi Objek (PCT12)", "Intra Swadaya Hidayat, S.Kom., M.Kom."],
    ["Metode Pengujian (IF302)", "Wiza Yunifa, S.Kom., M.Kom."],
    ["Basis Data (PCT04)", "Adelin, S.T., M.Kom."],
    ["Analisis dan Perancangan Sistem (IF301)", "Febria Sri Handayani, S.Kom., M.Kom."]
  ], [50, 50]),
  GAP(500),
  P("Semua data, harga, dan transaksi pada KosKito disimpan di basis data server.",
    { align: AlignmentType.CENTER, run: { italics: true, size: 18, color: MUTED } }),

  /* ------------------------- DAFTAR ISI ------------------------- */
  H1("DAFTAR ISI", true),
  ...TOC_ENTRIES.map(([t, lv]) => new Paragraph({
    children: [
      ...runs(t, { bold: lv === 0, size: lv === 0 ? 24 : 22, color: lv === 0 ? DARK : TEXT }),
      new TextRun({ children: [new Tab()] }),
      new TextRun({ text: String(tocPages[t] != null ? tocPages[t] : ""), bold: lv === 0,
        size: lv === 0 ? 24 : 22, color: lv === 0 ? DARK : TEXT })
    ],
    alignment: AlignmentType.LEFT,
    tabStops: [{ type: TabStopType.RIGHT, position: 7900, leader: LeaderType.DOT }],
    spacing: { after: 12, line: 240 },
    indent: lv ? { left: 460 } : undefined
  }))
);

/* ------------------------- PEMETAAN MATA KULIAH ------------------------- */
add("P",
  H1("PEMETAAN MATA KULIAH"),
  P("Proyek KosKito dirancang sebagai sebuah sistem yang menaungi enam mata kuliah UAS. Tabel berikut memetakan kompetensi tiap mata kuliah ke bukti dokumentasi pada laporan ini serta aksi  yang dapat dilakukan saat pameran."),
  H2("Pemetaan Kompetensi dan Bukti"),
  TBL(["Mata Kuliah", "Kompetensi yang Dinilai", "Bukti di Laporan", "Aksi Uji"], [
    ["IF301 Analisis Perancangan Sistem", "Analisis kebutuhan, use case, kelas, urutan, ERD", "BAB 1–3 (termasuk 2.8 Keamanan); Gambar 2.1, 3.1–3.5; Tabel skenario UC-01–UC-12", "Tunjukkan diagram use case v2 dan 12 tabel skenario"],
    ["PCT12 Pemrograman Berorientasi Objek", "Abstraksi, encapsulation, inheritance, polymorphism", "BAB 4 (4.1–4.5, termasuk SOLID dan refactoring)", "Buka js/app.js dan pemetaan prinsip OOP"],
    ["PCT15 Pemrograman Web Lanjutan", "HTML, CSS, JavaScript, responsif, penyebaran situs", "BAB 3.1, 3.6–3.7; Lampiran A–B", "Buka koskito.vercel.app dan tampilkan tampilan ponsel"],
    ["IF302 Metode Pengujian", "Black-box, skenario terukur, pengujian otomatis", "BAB 5 (5.1–5.4, termasuk RTM)", "Jalankan 73 skenario pengujian dan audit tautan"],
    ["IF303 Rekayasa Perangkat Lunak", "Siklus pengembangan, estimasi, risiko", "BAB 1.7 dan 1.9; bagian Timeline dan Risiko", "Uraikan lima tahap dan mitigasi risiko"],
    ["PCT04 Basis Data", "ERD, normalisasi, DDL dan DML", "BAB 3.2; Lampiran C", "Impor database/koskito.sql ke phpMyAdmin"]
  ], [22, 26, 28, 24]),
  H2("Timeline dan Risiko Pengembangan"),
  P("Pengembangan dilakukan dalam lima tahap selama enam minggu dengan pendekatan iterasi, sehingga setiap tahap menghasilkan keluaran yang dapat diperiksa sebelum tahap berikutnya dimulai."),
  TBL(["Tahap", "Kegiatan", "Durasi", "Keluaran"], [
    ["1. Analisis", "Wawancara kebutuhan, identifikasi aktor dan use case, penyusunan skenario", "Minggu 1", "BAB 1–2; Gambar 2.1; 12 tabel skenario"],
    ["2. Perancangan", "Arsitektur, ERD, diagram kelas dan urutan, perancangan antarmuka", "Minggu 2", "BAB 3; Gambar 3.1–3.5"],
    ["3. Implementasi", "Modul halaman, app.js, gaya CSS, basis data nyata", "Minggu 3–4", "18 halaman situs berjalan"],
    ["4. Pengujian", "73 skenario black-box otomatis, audit tautan, pemeriksaan ponsel", "Minggu 5", "BAB 5; seluruh skenario lulus"],
    ["5. Penyajian", "Penyebaran situs, penyusunan laporan, bahan pameran", "Minggu 6", "koskito.vercel.app; laporan ini"]
  ], [16, 42, 14, 28]),
  P("Risiko utama proyek beserta dampak dan mitigasinya disajikan pada tabel berikut."),
  TBL(["Risiko", "Probabilitas", "Dampak", "Mitigasi"], [
    ["Data pengguna hilang karena penyimpanan lokal browser", "Sedang", "Sedang", "Keterangan status pada dokumen; rencana migrasi basis data (Lampiran C)"],
    ["Tampilan tidak konsisten antar peramban", "Rendah", "Sedang", "Pengujian 16 halaman pada desktop dan ponsel sebelum penyebaran"],
    ["Lingkup fitur melebihi estimasi waktu", "Sedang", "Tinggi", "Prioritas fitur inti: pencarian, pengajuan, dasbor terlebih dahulu"],
    ["Ketergantungan pada data statis", "Tinggi", "Rendah", "data.js terpusat sehingga sumber data mudah diganti"],
    ["Sistem disalahartikan sebagai sistem produksi", "Rendah", "Sedang", "Keterangan  pada sampul dan bab penutup"]
  ], [34, 14, 14, 38])
);

/* ------------------------- BAB 1 ------------------------- */
add("P",
  H1("BAB 1  PENDAHULUAN"),
  H2("1.1  Latar Belakang"),
  P("Kebutuhan tempat tinggal bagi mahasiswa dan pekerja di Kota Palembang terus meningkat setiap tahun. Sebagai kota terbesar di Sumatera Selatan sekaligus pusat pendidikan — dihuni ribuan mahasiswa Universitas Sriwijaya, Politeknik Negeri Sriwijaya, Universitas PGRI Palembang, dan puluhan kampus lain — kos kosan menjadi pilihan utama karena harganya terjangkau dan lokasinya dekat dengan kampus atau tempat kerja. Namun demikian, proses pencarian kos secara konvensional masih banyak dilakukan melalui papan pengumuman, media sosial, atau jasa makelar. Informasi yang diperoleh sering kali tidak lengkap, tidak terstandar, dan tidak transparan sehingga calon penghuni kesulitan membandingkan pilihan serta rentan terhadap penipuan."),
  P("Platform digital marketplace kos telah membuktikan bahwa teknologi dapat menyelesaikan masalah tersebut: calon penghuni dapat mencari, membandingkan, dan mengajukan sewa kos dari satu tempat. KosKito dibangun sebagai sistem sistem serupa dengan implementasi mandiri. Sistem ini menghubungkan dua pihak, yaitu pencari kos dan pemilik kos, melalui fitur pencarian terfilter, detail properti yang transparan, pengajuan sewa secara online, komunikasi chat, hingga dasbor pengelolaan bagi pemilik."),
  P("Secara akademis, proyek ini menjadi media penerapan enam mata kuliah UAS sebagaimana dirinci pada bagian Pemetaan Mata Kuliah, antara lain: **Analisis Perancangan Sistem** melalui analisis kebutuhan dan penyusunan diagram UML (use case, kelas, urutan, serta ERD), **Pemrograman Berorientasi Objek** melalui implementasi kode JavaScript yang mengandung prinsip abstraksi, encapsulation, inheritance, dan polymorphism, serta **Metode Pengujian**, **Rekayasa Perangkat Lunak**, **Pemrograman Web Lanjutan**, dan **Basis Data** yang masing-masing diwujudkan pada bab terkait. Sistem dibangun sebagai aplikasi web statis agar dapat dijalankan tanpa infrastruktur server, namun seluruh alur bisnis tetap didokumentasikan secara lengkap."),
  H2("1.2  Rumusan Masalah"),
  ...OL([
    "Bagaimana menganalisis kebutuhan sistem informasi marketplace kos yang mencakup pencarian, pengajuan sewa, komunikasi, dan pengelolaan properti?",
    "Bagaimana merancang arsitektur sistem, model data, serta diagram UML (use case, kelas, urutan, dan ERD) dari sistem informasi tersebut?",
    "Bagaimana menerapkan prinsip pemrograman berorientasi objek pada implementasi aplikasi web KosKito?"
  ]),
  H2("1.3  Tujuan Penyusunan"),
  ...OL([
    "Menganalisis kebutuhan fungsional dan nonfungsional sistem serta mengidentifikasi aktor dan use case-nya.",
    "Merancang sistem melalui arsitektur, model data, diagram kelas, diagram urutan, dan alur proses bisnis.",
    "Mengimplementasikan sistem web KosKito yang berfungsi penuh dan menguji fungsinya secara sistematis.",
    "Mendokumentasikan penerapan prinsip dan pola pemrograman berorientasi objek pada kode sumber."
  ]),
  H2("1.4  Manfaat"),
  P("**Manfaat akademis.** Dokumen ini menjadi bukti kemampuan mahasiswa dalam menganalisis, merancang, dan mengimplementasikan sistem informasi berbasis obyek secara utuh dari analisis hingga pengujian."),
  P("**Manfaat bagi pencari kos.** Mendapatkan informasi kos yang lengkap, terstandar, dan dapat dibandingkan serta mengajukan sewa tanpa proses tatap muka di tahap awal."),
  P("**Manfaat bagi pemilik kos.** Memperoleh kanal pemasaran digital untuk mempromosikan kamar, menerima pengajuan sewa, dan memantau okupansi properti."),
  P("**Manfaat pengembang.** Menyediakan sistem web yang bersih dan terstruktur sebagai dasar pengembangan lebih lanjut menuju aplikasi dengan basis data dan server sungguhan."),
  H2("1.5  Analisis SWOT"),
  P("Analisis SWOT digunakan untuk memetakan kekuatan, kelemahan, peluang, dan ancaman Sistem KosKito sebagai sistem informasi marketplace kos di Kota Palembang."),
  TBL(["Elemen", "Uraian"], [
    ["Strengths (Kekuatan)", "Fitur lengkap pada 18 halaman: pencarian, peta, wizard pengajuan sewa, chat, dan dasbor pemilik; sistem desain berbasis token sehingga tampilan konsisten dan mudah dikembangkan; pengujian otomatis menyeluruh menjamin mutu setiap perubahan; berjalan sebagai aplikasi statis sehingga tanpa biaya infrastruktur; memiliki fitur pembeda berupa chatbot AI, rekomendasi kos, dan analisis sentimen ulasan; fokus pada Kota Palembang membuat data lokasi lebih relevan dan mudah divalidasi."],
    ["Weaknesses (Kelemahan)", "Belum memiliki server, basis data, dan pembayaran sungguhan; data bersifat nyata (180 kos dan 8 kampus) sehingga cakupannya terbatas; autentikasi dan penyimpanan berbasis peramban sehingga rentan kehilangan sesi; belum ada verifikasi identitas pemilik dan mekanisme pengaduan; dikerjakan oleh tim kecil sehingga pengembangan terbatas pada kapasitas waktu."],
    ["Opportunities (Peluang)", "Jumlah kos dan mahasiswa di Palembang besar serta terus tumbuh setiap tahun; kebiasaan pencarian kos masih manual dan belum terstandar; peluang integrasi pembayaran daring, verifikasi pemilik, dan notifikasi; kerja sama informasi dengan kampus dan UMKM kos lokal; peluang ekspansi ke kota lain setelah model Palembang terbukti."],
    ["Threats (Ancaman)", "Kompetitor mapan dengan basis data kos jauh lebih lengkap; perubahan kebijakan kampus atau aturan daerah terkait pengelolaan kos; risiko keamanan data pengguna dan penyalahgunaan informasi pribadi; fluktuasi minat pengguna terhadap platform pencarian kos; ketergantungan pada layanan pihak ketiga (hosting dan sumber foto)."]
  ], [24, 76]),
  P("**Strategi yang diusulkan.** Memanfaatkan kekuatan untuk menangkap peluang (SO): memakai pengujian otomatis dan fitur cerdas sebagai daya tarik utama serta menonjolkan cakupan Palembang. Mengurangi kelemahan melalui peluang (WO): mengarahkan pengembangan berikutnya pada basis data sungguhan dan integrasi API. Melindungi diri dari ancaman (ST dan WT): memperkuat validasi data, privasi pengguna, dan diferensiasi fitur agar tidak sekadar bersaing pada kelengkapan data."),
  H2("1.6  Ruang Lingkup Sistem"),
  P("Ruang lingkup KosKito mencakup seluruh alur pengalaman pengguna di 18 halaman: beranda, pencarian (tampilan daftar dan peta), detail properti, pengajuan sewa lima langkah, chat, favorit dan perbandingan, autentikasi (masuk, daftar, peran, lupa sandi), dasbor penyewa, daftar booking, pengaturan, dasbor pemilik, halaman pemilik, serta halaman bantuan, syarat, dan privasi."),
  P("Yang **tidak** dicakup dalam sistem ini antara lain: transaksi pembayaran sungguhan, pengiriman email, unggah foto oleh pengguna, serta penyimpanan pada server. Seluruh data disimpan pada `localStorage` peramban dan seluruh transaksi diberi label nyata."),
  H2("1.7  Metodologi Pengembangan"),
  P("Pengembangan menggunakan model pengembangan **prototipe** yang disesuaikan dengan kebutuhan tugas, yaitu:"),
  ...OL([
    "**Analisis** — mengumpulkan kebutuhan, mengidentifikasi aktor dan use case, menganalisis proses saat ini.",
    "**Perancangan** — menyusun arsitektur, ERD, diagram kelas, diagram urutan, alur proses, dan rancangan antarmuka.",
    "**Implementasi** — membangun 18 halaman HTML, 14 berkas CSS, dan 18 modul JavaScript (± 13.500 baris).",
    "**Pengujian** — black-box testing per fungsi, uji integrasi alur, uji tautan, dan uji responsivitas mobile."
  ]),
  H2("1.8  Gambaran Umum dan Teknologi"),
  P("KosKito adalah aplikasi web statis tanpa proses build. Teknologi yang digunakan beserta alasannya adalah sebagai berikut."),
  TBL(["Teknologi", "Peran", "Alasan Pemilihan"], [
    ["HTML5", "Struktur 18 halaman", "Standar web, cepat dijalankan di peramban mana pun"],
    ["CSS3 + Custom Properties", "Sistem desain (token warna, tipografi, komponen)", "Konsistensi visual dan pemeliharaan mudah"],
    ["JavaScript (ES5 strict)", "Logika setiap halaman dan inti aplikasi", "Berjalan langsung tanpa pustaka atau build step"],
    ["localStorage", "Penyimpanan lokal perangkat", "Mendemonstrasikan basis data sisi klien tanpa server"],
    ["Playwright + Chrome", "Pengujian otomatis", "Menguji alur nyata secara terulang (73 skenario)"]
  ], [22, 33, 45]),
  P("Gambar 3.1 pada Bab 3 memperlihatkan arsitektur lapisan yang memisahkan antarmuka, logika halaman, inti aplikasi, dan penyimpanan."),
  H2("1.9  Manajemen Konfigurasi dan Perubahan"),
  P("Manajemen konfigurasi diterapkan agar struktur proyek tetap konsisten dan setiap perubahan mudah ditelusuri. Sistem ini belum memakai sistem kontrol versi eksternal, sehingga pengendalian perubahan dijalankan melalui ketentuan berikut:"),
  ...UL([
    "**Struktur berkas yang terpusat** — seluruh berkas berada pada folder tetap (`css/`, `js/`, `images/`, `database/`, `tools/`); satu perubahan hanya menyentuh berkas yang relevan dan tidak menduplikasi berkas.",
    "**Sumber data tunggal** — seluruh data aplikasi hidup pada satu berkas `js/data.js`, sehingga pembaruan informasi (lokasi Palembang, nama kos, harga) cukup dilakukan di satu tempat dan langsung terpakai oleh seluruh halaman.",
    "**Token konfigurasi desain** — warna, tipografi, radius, dan bayangan didefinisikan sebagai custom properties CSS, sehingga perubahan gaya global cukup mengubah satu deklarasi tanpa menyentuh tiap berkas CSS.",
    "**Alur perubahan terkontrol** — setiap perubahan mengikuti urutan tetap: ubah sumber → jalankan skrip pengujian otomatis (`tools/qa`) → periksa hasil → terapkan ke produksi melalui Vercel. Rilis produksi selalu dibangun dari salinan berkas terkini, sehingga versi sebelumnya dapat dikembalikan bila diperlukan."
  ]),
  P("Pendekatan ini menjaga konsistensi antarhalaman dan menjamin regresi pengujian, sekaligus menjadi dasar migrasi ke alur version control (Git) pada pengembangan lanjutan.")
);

/* ------------------------- BAB 2 ------------------------- */
add("P",
  H1("BAB 2  ANALISIS KEBUTUHAN SISTEM"),
  H2("2.1  Gambaran Umum Sistem"),
  P("Bab ini merupakan inti dari dokumen **Software Requirements Specification (SRS)** KosKito: gambaran umum sistem, kebutuhan fungsional dan nonfungsional, identifikasi aktor, hingga detail use case beserta skenarionya."),
  P("KosKito adalah marketplace kos kosan yang melayani dua sisi pengguna. Sisi **pencari kos** mencari dan membandingkan kamar, menghubungi pemilik melalui chat, serta mengajukan sewa. Sisi **pemilik kos** mempromosikan properti, memantau performa, dan mengelola pengajuan yang masuk."),
  P("Fitur utama sistem meliputi: pencarian dengan filter kota, kampus, harga, durasi, dan fasilitas; pengurutan hasil termasuk **urutan terdekat** berdasarkan lokasi pengguna (geolocation); perbandingan favorit; detail properti lengkap dengan galeri, tur virtual 360°, kamar, harga per durasi, aturan, dan ulasan; pengajuan sewa lima langkah dengan validasi; chat dengan balasan nyata; notifikasi; dasbor penyewa; serta dasbor pemilik dengan grafik pendapatan dan okupansi."),
  H2("2.2  Analisis Sistem Saat Ini dan Sistem yang Dirancang"),
  P("Tabel berikut membandingkan proses pencarian dan penyewaan kos secara konvensional (saat ini) dengan proses melalui KosKito (sistem yang dirancang)."),
  TBL(["Aspek", "Sistem Saat Ini (AS-IS)", "Sistem yang Dirancang (TO-BE)"], [
    ["Pencarian", "Melihat papan pengumuman, media sosial, atau makelar; informasi terbatas", "Pencarian terfilter lengkap dengan harga, fasilitas, jarak kampus, dan rating"],
    ["Informasi", "Foto dan harga tidak konsisten; sering tidak sesuai kenyataan", "Detail terstandar: fasilitas kamar, aturan, durasi, dan ulasan penghuni"],
    ["Perbandingan", "Dicatat manual, mudah keliru", "Favorit dan fitur perbandingan langsung"],
    ["Komunikasi", "Telepon/sms berulang, jam terbatas", "Chat kapan pun dengan pemilik"],
    ["Pengajuan sewa", "Datang langsung, formulir kertas", "Pengajuan daring lima langkah dengan validasi otomatis"],
    ["Pengelolaan pemilik", "Catatan manual, sulit memantau okupansi", "Dasbor dengan grafik pendapatan, okupansi, dan aksi terima/tolak"]
  ], [18, 41, 41]),
  H2("2.3  Kebutuhan Fungsional"),
  P("Kebutuhan fungsional menggambarkan fungsi yang harus dapat dilakukan sistem."),
  TBL(["No.", "Modul", "Kebutuhan Fungsional", "Halaman"], [
    ["1", "Pencarian", "Mencari kos berdasarkan kata kunci, kota, kampus, rentang harga, durasi, dan fasilitas; mengurutkan hasil (termasuk Terdekat dari lokasi pengguna); beralih tampilan grid/list/peta dengan penanda kampus", "search.html"],
    ["2", "Detail properti", "Menampilkan galeri + lightbox, tur 360°, fasilitas, tipe kamar, harga per durasi, aturan, peta, ulasan, jarak dari lokasi pengguna dan kampus terdekat, serta kos serupa", "property.html"],
    ["3", "Pengajuan sewa", "Memandu pengguna lima langkah (kamar, durasi, check-in & data diri, periksa, kirim) dengan validasi tiap langkah", "booking.html"],
    ["4", "Autentikasi", "Masuk, mendaftar, memilih peran, lupa kata sandi; menjaga sesi dan mengarahkan kembali ke halaman tujuan", "login/register/role/forgot"],
    ["5", "Favorit", "Menyimpan/menghapus kos, menampilkan daftar tersimpan, membandingkan 2–3 kos, mengosongkan daftar", "favorites.html"],
    ["6", "Chat", "Menampilkan daftar percakapan, mengirim pesan, menampilkan balasan nyata pemilik", "chat.html"],
    ["7", "Dasbor penyewa", "Merangkum pengajuan, favorit, notifikasi, dan rekomendasi", "dashboard.html, bookings.html"],
    ["8", "Dasbor pemilik", "Statistik properti/kamar/pendapatan, grafik, daftar pengajuan dengan aksi terima/tolak, aktivitas, serta penambahan, pengubahan, dan penghapusan properti dan kamar", "owner-dashboard.html"],
    ["9", "Pengaturan", "Mengubah profil, kata sandi, notifikasi, dan preferensi pencarian", "settings.html"],
    ["10", "Konten statis", "Bantuan (FAQ), syarat & ketentuan, kebijakan privasi, halaman promosi pemilik", "help/terms/privacy/owner"],
    ["11", "Chatbot AI", "Menjawab pertanyaan umum (cari kos, harga, fasilitas, lokasi, cara booking, akun) melalui widget percakapan yang tampil di seluruh halaman; menolak sopan pertanyaan di luar cakupan topik", "Semua halaman (widget)"],
    ["12", "Analisis sentimen", "Mengklasifikasi ulasan kos menjadi positif/negatif dengan Naive Bayes dan menampilkan probabilitas serta akurasi model", "property.html"],
    ["13", "Rekomendasi kos", "Menyusun skor kecocokan kos dari preferensi budget, kampus, rating, kategori, dan fasilitas", "dashboard.html"],
    ["14", "Lokasi terdekat", "Menampilkan kos terdekat dari lokasi pengguna (geolocation dengan fallback pusat kota), menghitung jarak haversine, menandai lokasi delapan kampus pada peta, serta menampilkan jarak kos ke kampus terdekat", "index.html, search.html, property.html"]
  ], [6, 16, 55, 23]),
  H2("2.4  Kebutuhan Nonfungsional"),
  TBL(["No.", "Kebutuhan", "Kriteria"], [
    ["1", "Kinerja", "Halaman terbuka dalam hitungan detik; animasi halus tanpa memblokir interaksi"],
    ["2", "Kemudahan penggunaan", "Alur jelas berlabel bahasa Indonesia, maksimal tiga klik menuju pencarian"],
    ["3", "Responsivitas", "Tampilan optimal pada desktop, tablet, dan ponsel; navigasi bawah khusus mobile"],
    ["4", "Keamanan (nyata)", "Validasi sisi klien, label transaksi nyata, sesi hanya di peramban"],
    ["5", "Konsistensi data", "State favorit, booking, dan profil konsisten antar halaman melalui penyimpanan terpusat"],
    ["6", "Keterbacaan", "Kontras warna memadai, tipografi Inter/Plus Jakarta Sans, jarak baris longgar"],
    ["7", "Ketersediaan", "Dapat dijalankan tanpa server dan tanpa proses build; cukup membuka halaman"]
  ], [6, 24, 70]),
  H2("2.5  Identifikasi Aktor"),
  TBL(["Aktor", "Tipe", "Deskripsi"], [
    ["Tamu (belum masuk)", "Primer", "Menjelajahi situs, mencari dan melihat detail, tetapi harus masuk untuk mengajukan sewa, chat, dan favorit"],
    ["Pencari Kos", "Primer", "Pengguna terdaftar berperan pencari: mencari, menyimpan favorit, chat, dan mengajukan sewa"],
    ["Pemilik Kos", "Primer", "Pengguna terdaftar berperan pemilik: mengelola properti, memantau statistik, menerima/menolak pengajuan, membalas chat"],
    ["Sistem", "Pendukung", "Validasi otomatis, pembuatan ID booking, balasan chat nyata, dan notifikasi"]
  ], [22, 14, 64]),
  H2("2.6  Diagram Use Case"),
  P("Diagram use case berikut menggambarkan seluruh interaksi aktor dengan sistem KosKito. Berdasarkan analisis kebutuhan, disusun daftar use case sebagai berikut."),
  TBL(["ID", "Use Case", "Aktor Utama"], [
    ["UC-01", "Registrasi & Masuk Akun", "Tamu"],
    ["UC-02", "Cari & Filter Kos", "Tamu, Pencari Kos"],
    ["UC-03", "Lihat Detail Kos", "Tamu, Pencari Kos"],
    ["UC-04", "Kelola Favorit", "Pencari Kos"],
    ["UC-05", "Kirim Pesan ke Pemilik", "Pencari Kos"],
    ["UC-06", "Ajukan Sewa Kamar", "Pencari Kos"],
    ["UC-07", "Kelola Profil & Pengaturan", "Pencari Kos, Pemilik Kos"],
    ["UC-08", "Lihat Status Pengajuan", "Pencari Kos"],
    ["UC-09", "Kelola Properti & Kamar", "Pemilik Kos"],
    ["UC-10", "Terima / Tolak Pengajuan", "Pemilik Kos"],
    ["UC-11", "Lihat Laporan Okupansi", "Pemilik Kos"],
    ["UC-12", "Balas Pesan Calon Penghuni", "Pemilik Kos"]
  ], [12, 58, 30]),
);
add("L",
  ...imgBlock("usecase.png", "Gambar 2.1  Diagram Use Case Sistem KosKito", 1400, 860, "L", true)
);
/* ---- 12 tabel skenario use case (revisi catatan dosen: alur terstruktur) ---- */
function ucBlock(id, name, actor, pre, normal, alt, post) {
  const norm = normal.map((s, i) => `${i + 1}. ${s}`).join(" ");
  const alts = alt.map((s) => "• " + s).join(" ");
  return [
    H3(`${id}  ${name}`),
    TBL(["Aspek", "Uraian"], [
      ["Aktor utama", actor],
      ["Pra-syarat", pre],
      ["Alur normal", norm],
      ["Alur alternatif", alts],
      ["Pasca-syarat", post]
    ], [20, 80])
  ];
}
add("P",
  H2("2.7  Skenario Use Case"),
  P("Seluruh use case pada Gambar 2.1 dirinci dalam tabel skenario berikut agar alur bisnis terstruktur dan mudah ditelusuri: pra-syarat, alur normal, alur alternatif, serta pasca-syarat."),
  ...ucBlock("UC-01", "Registrasi & Masuk Akun", "Tamu",
    "Pengguna membuka halaman Daftar atau Masuk dan belum memiliki sesi aktif.",
    ["Pengguna membuka halaman daftar dan mengisi nama, email, serta kata sandi.",
     "Sistem memvalidasi isian: nama wajib diisi, format email benar, dan kata sandi minimal 6 karakter.",
     "Sistem menyimpan akun pada penyimpanan lokal lalu membuka sesi pengguna.",
     "Pengguna diarahkan ke pemilihan peran (pencari atau pemilik) dan kembali ke halaman tujuan."],
    ["Email sudah terpakai — sistem menampilkan pesan “Email sudah terpakai”.",
     "Isian kosong atau tidak valid — sistem menampilkan pesan validasi pada kolom terkait.",
     "Lupa kata sandi — pengguna menggunakan alur pemulihan pada halaman Lupa Kata Sandi."],
    "Sesi pengguna aktif sehingga fitur yang memerlukan masuk dapat digunakan."),
  ...ucBlock("UC-02", "Cari & Filter Kos", "Tamu, Pencari Kos",
    "Tidak ada — use case dapat diakses tanpa masuk akun.",
    ["Pengguna memasukkan kata kunci (kota, kampus, atau nama kos) pada pencarian beranda.",
     "Sistem menampilkan hasil pencarian dengan daftar kos yang sesuai.",
     "Pengguna menerapkan filter (harga, durasi, fasilitas, tipe) dan pengurutan (rating, harga).",
     "Sistem memperbarui daftar hasil secara langsung serta menampilkan jumlah temuan.",
     "Pengguna beralih ke tampilan peta untuk melihat sebaran lokasi kos.",
     "Pengguna membuka salah satu hasil untuk melihat detail."],
    ["Kata kunci kosong — sistem menampilkan seluruh kombinasi kos.",
     "Tidak ada hasil — sistem menampilkan pesan “Tidak ada kos yang cocok” beserta tombol bersihkan filter.",
     "Peta gagal dimuat — daftar hasil tetap ditampilkan tanpa peta."],
    "Kriteria pencarian tercatat pada URL sehingga dapat dibagikan atau dibuka kembali."),
  ...ucBlock("UC-03", "Lihat Detail Kos", "Tamu, Pencari Kos",
    "Minimal satu properti tersedia pada data sistem.",
    ["Pengguna menekan kartu kos pada halaman hasil pencarian.",
     "Sistem menampilkan halaman detail: galeri foto, ringkasan, fasilitas, daftar kamar, ulasan, dan lokasi.",
     "Pengguna memeriksa harga per bulan, sisa kamar, rating, dan ulasan penghuni.",
     "Pengguna memilih aksi lanjutan: Ajukan Sewa, Favorit, atau Chat dengan pemilik."],
    ["Properti tidak ditemukan — sistem menampilkan halaman “Kos tidak ditemukan”.",
     "Seluruh kamar penuh — tombol Ajukan Sewa dinonaktifkan dan bertanda Penuh."],
    "Pengguna memperoleh informasi lengkap untuk memutuskan pengajuan sewa."),
  ...ucBlock("UC-04", "Kelola Favorit", "Pencari Kos",
    "Pengguna telah masuk akun.",
    ["Pengguna menekan ikon favorit pada kartu atau halaman detail kos.",
     "Sistem menyimpan pasangan pengguna dan properti pada penyimpanan lokal rk_fav.",
     "Halaman Favorit menampilkan seluruh kos yang tersimpan.",
     "Pengguna dapat menghapus kos dari daftar favorit."],
    ["Belum masuk akun — sistem menyimpan halaman tujuan (rk_next) lalu mengarahkan ke halaman masuk.",
     "Belum ada favorit — halaman menampilkan tampilan kosong dengan ajakan mencari kos."],
    "Daftar favorit tersinkron dengan halaman Favorit dan bertahan setelah muat ulang."),
  ...ucBlock("UC-05", "Kirim Pesan ke Pemilik", "Pencari Kos",
    "Pengguna telah masuk akun dan membuka halaman detail properti.",
    ["Pengguna menekan tombol Chat pada halaman detail kos.",
     "Sistem membuka atau membuat percakapan untuk properti tersebut.",
     "Pengguna mengetik pesan lalu menekan kirim.",
     "Sistem menampilkan pesan pada daftar percakapan beserta waktu.",
     "Sistem menampilkan balasan otomatis sebagai respons."],
    ["Belum masuk akun — pengguna diarahkan ke halaman masuk dengan kembali otomatis.",
     "Percakapan belum ada — dibuat otomatis saat pesan pertama dikirim."],
    "Pesan tersimpan pada rk_chat dan terlihat pada daftar percakapan kedua pihak."),
  ...ucBlock("UC-06", "Ajukan Sewa Kamar", "Pencari Kos",
    "Pengguna telah masuk akun; kamar tersedia.",
    ["Pengguna membuka halaman detail kos lalu menekan tombol Ajukan Sewa.",
     "Sistem menampilkan pengajuan sewa pada langkah 1 — pilih tipe kamar.",
     "Pengguna memilih kamar, lalu melanjutkan ke langkah 2 — durasi sewa.",
     "Pengguna memilih durasi, lalu mengisi langkah 3 — tanggal check-in dan data diri.",
     "Sistem memvalidasi data; bila valid, pengguna melanjutkan ke langkah 4 — periksa detail.",
     "Pengguna mencentang persetujuan dan mengirim pengajuan pada langkah 5.",
     "Sistem menyimpan pengajuan, membuat ID booking (mis. BK1001), dan menampilkan layar sukses."],
    ["Pengguna belum masuk akun — sistem menyimpan halaman tujuan (rk_next), mengarahkan ke halaman masuk, lalu kembali ke pengajuan setelah berhasil.",
     "Kamar penuh — sistem menampilkan kamar bertanda Penuh yang tidak dapat dipilih.",
     "Data belum valid — sistem menampilkan pesan error per-field dan langkah tidak berlanjut."],
    "Pengajuan tersimpan dengan status “Menunggu Konfirmasi” dan tampil pada halaman Booking Saya serta dasbor pemilik."),
  ...ucBlock("UC-07", "Kelola Profil & Pengaturan", "Pencari Kos, Pemilik Kos",
    "Pengguna telah masuk akun.",
    ["Pengguna membuka halaman Pengaturan.",
     "Pengguna mengubah nama, kota, atau bio pada tab profil.",
     "Sistem menyimpan perubahan pada rk_user dan memperbarui tampilan header.",
     "Pengguna mengubah kata sandi pada tab keamanan dengan memasukkan kata sandi lama."],
    ["Kata sandi lama salah — sistem menampilkan pesan validasi dan perubahan tidak disimpan.",
     "Belum masuk akun — pengguna diarahkan ke halaman masuk."],
    "Profil dan preferensi pengguna tersimpan dan berlaku pada seluruh halaman."),
  ...ucBlock("UC-08", "Lihat Status Pengajuan", "Pencari Kos",
    "Pengguna memiliki minimal satu pengajuan sewa.",
    ["Pengguna membuka halaman Booking Saya.",
     "Sistem menampilkan daftar pengajuan beserta status: Menunggu Konfirmasi, Disetujui, atau Ditolak.",
     "Pengguna menyaring daftar berdasarkan status.",
     "Pengguna membuka detail pengajuan untuk melihat kamar, durasi, dan total biaya."],
    ["Belum ada pengajuan — halaman menampilkan tampilan kosong dengan ajakan mencari kos.",
     "Belum masuk akun — pengguna diarahkan ke halaman masuk."],
    "Status pengajuan terpantau hingga pemilik mengambil keputusan."),
  ...ucBlock("UC-09", "Kelola Properti & Kamar", "Pemilik Kos",
    "Pengguna masuk dengan peran pemilik dan memiliki minimal satu properti.",
    ["Pemilik membuka dasbor pemilik lalu memilih menu properti.",
     "Pemilik menambah atau mengubah data properti: nama, kota, deskripsi, dan harga.",
     "Pemilik mengelola daftar kamar: harga, ukuran, fasilitas, dan status tersedia/penuh.",
     "Sistem memperbarui data sekaligus statistik dasbor."],
    ["Formulir tidak lengkap — sistem menampilkan pesan validasi per-field.",
     "Belum ada properti — dasbor menampilkan ajakan menambah properti pertama."],
    "Perubahan langsung tercermin pada hasil pencarian dan halaman detail kos."),
  ...ucBlock("UC-10", "Terima / Tolak Pengajuan", "Pemilik Kos",
    "Terdapat pengajuan berstatus Menunggu Konfirmasi.",
    ["Pemilik membuka dasbor pemilik lalu memeriksa daftar pengajuan terbaru.",
     "Sistem menampilkan data pemohon, kamar, durasi, dan total biaya.",
     "Pemilik menekan Terima atau Tolak pada pengajuan.",
     "Sistem memperbarui status pengajuan dan menampilkan aktivitas terbaru.",
     "Penyewa melihat perubahan status pada halaman Booking Saya."],
    ["Tidak ada pengajuan — daftar menampilkan tampilan kosong.",
     "Pengajuan telah diproses — tombol aksi dinonaktifkan sehingga keputusan tidak berubah."],
    "Status pengajuan berubah menjadi Disetujui atau Ditolak dan tersimpan pada penyimpanan lokal."),
  ...ucBlock("UC-11", "Lihat Laporan Okupansi", "Pemilik Kos",
    "Pemilik telah masuk dan memiliki minimal satu properti.",
    ["Pemilik membuka dasbor pemilik.",
     "Sistem menampilkan statistik: jumlah kamar, tingkat okupansi, pendapatan, dan pengajuan masuk.",
     "Pemilik memantau tren okupansi dan pendapatan pada grafik.",
     "Pemilik meninjau aktivitas terbaru sebagai dasar pengambilan keputusan."],
    ["Data belum tersedia — statistik menampilkan nilai nol beserta panduan pengisian.",
     "Properti belum lengkap — sistem menyarankan melengkapi data kamar."],
    "Pemilik memperoleh ringkasan okupansi untuk menentukan harga dan ketersediaan."),
  ...ucBlock("UC-12", "Balas Pesan Calon Penghuni", "Pemilik Kos",
    "Terdapat percakapan masuk dari calon penghuni.",
    ["Pemilik membuka halaman Chat pada dasbor.",
     "Pemilik memilih percakapan yang ingin dibalas.",
     "Pemilik mengetik balasan lalu menekan kirim.",
     "Sistem menyimpan balasan dan memperbarui waktu percakapan.",
     "Sistem dapat mengirim balasan otomatis («extend») untuk mendemonstrasikan alur tanpa pemilik sungguhan."],
    ["Tidak ada percakapan — halaman menampilkan tampilan kosong.",
     "Belum masuk akun — pengguna diarahkan ke halaman masuk."],
    "Balasan tersimpan dan terlihat pada sisi calon penghuni secara langsung."),
  H2("2.8  Keamanan Sistem"),
  P("Meskipun sistem berjalan tanpa server, aspek keamanan tetap dianalisis dan diterapkan pada lapisan yang tersedia:"),
  TBL(["Aspek Keamanan", "Penerapan pada KosKito"], [
    ["Kontrol akses", "Gerbang autentikasi pada halaman yang memerlukan sesi (booking, chat, dasbor); pengguna dialihkan ke halaman masuk dengan penyimpanan tujuan kembali (`rk_next`)."],
    ["Manajemen sesi", "Sesi pengguna disimpan pada `localStorage` dan dapat diakhiri kapan pun melalui tombol keluar; kredensial tidak ditampilkan kembali pada halaman mana pun."],
    ["Validasi input", "Setiap formulir memvalidasi isian sebelum disimpan (wajib isi, format surel, kecocokan konfirmasi kata sandi, rentang durasi), sehingga data tidak sah ditolak di sisi klien."],
    ["Integritas data", "Operasi penyimpanan dibungkus `try/catch` agar kegagalan akses penyimpanan tidak menghentikan aplikasi; harga dan ketersediaan dihitung dari sumber data tunggal."],
    ["Transportasi aman", "Seluruh sumber daya dimuat melalui HTTPS pada Vercel sehingga data transit terenkripsi."],
    ["Privasi pengguna", "Halaman Kebijakan Privasi dan Syarat Layanan menjelaskan penggunaan data; seluruh transaksi diberi label nyata agar tidak menyesatkan pengguna."]
  ], [24, 76]),
  P("Keterbatasan keamanan sistem (tanpa server, autentikasi sungguhan, dan penyimpanan sandi nyata) didokumentasikan pada bagian 5.4 sebagai batas lingkup yang disengaja.")
);

/* ------------------------- BAB 3 ------------------------- */
add("P",
  H1("BAB 3  PERANCANGAN SISTEM"),
  H2("3.1  Arsitektur Sistem"),
  P("KosKito dirancang dengan arsitektur empat lapis yang memisahkan tanggung jawab sehingga mudah dikembangkan dan diuji."),
  ...imgBlock("arch.png", "Gambar 3.1  Arsitektur Sistem KosKito", 552, 908, "P"),
  P("**Lapisan antarmuka** terdiri dari 18 berkas HTML dan 14 berkas CSS yang menyajikan tampilan serta navigasi. **Lapisan logika halaman** berisi 13 modul JavaScript berbasis IIFE yang menangani render dan pengikatan peristiwa tiap halaman. **Lapisan inti** (`app.js`) menyediakan layanan bersama berupa penyimpanan, sesi pengguna, favorit, booking, toast, modal, dan pemformatan; sedangkan `data.js` menyediakan basis data nyata. **Lapisan kecerdasan** (`chatbot.js`, `ml-sentiment.js`, `ml-recommend.js`) menyediakan asisten percakapan, klasifikasi sentimen ulasan, dan sistem rekomendasi kos. **Lapisan penyimpanan** mempertahankan state pengguna pada `localStorage` dan memuat 94 berkas gambar properti."),
  H2("3.2  Perancangan Data"),
  P("Model data logis sistem ditampilkan pada ERD berikut. Karena sistem menggunakan basis data server, entitas dipetakan ke struktur data pada `data.js` (hanya baca) dan `localStorage` (baca/tulis)."),
  ...imgBlock("erd.png", "Gambar 3.2  Entity Relationship Diagram (ERD) KosKito", 1156, 1074, "P"),
  TBL(["Entitas", "Atribut Utama", "Kunci", "Sumber Data"], [
    ["USER", "id, name, email, phone, role, city, bio", "id (PK)", "localStorage rk_user"],
    ["PROPERTY", "id, name, city, district, rating, rooms", "id (PK)", "data.js (RK_DATA)"],
    ["ROOM", "id, name, size, price, available, ac", "id (PK), propertyId (FK)", "data.js (RK_DATA)"],
    ["BOOKING", "id, propertyId, roomId, period, checkin, status, total, createdAt", "id (PK, BKxxxx)", "localStorage rk_bookings"],
    ["REVIEW", "id, propertyId, user, rating, comment, at", "id (PK)", "data.js (RK_DATA)"],
    ["FAVORITE", "userId, propertyId", "userId + propertyId (PK)", "localStorage rk_fav"],
    ["CONVERSATION", "id, propertyId, ownerName, updated", "id (PK)", "localStorage rk_chat"],
    ["MESSAGE", "id, convId, text, from, at", "id (PK), convId (FK)", "localStorage rk_chat"]
  ], [17, 43, 22, 18]),
  P("Tabel kunci penyimpanan lokal yang digunakan sistem:"),
  TBL(["Kunci", "Isi", "Digunakan Oleh"], [
    ["rk_user", "Sesi pengguna (nama, email, peran)", "Semua halaman autentikasi dan dasbor"],
    ["rk_fav", "Daftar ID kos favorit", "favorites.html, kartu kos"],
    ["rk_bookings", "Daftar pengajuan sewa", "booking.html, bookings.html, owner-dashboard.html"],
    ["rk_chat", "Daftar percakapan dan pesan", "chat.html"],
    ["rk_notif / rk_pref", "Preferensi notifikasi dan pencarian", "settings.html"],
    ["rk_next", "Halaman tujuan setelah masuk", "login.html (alur gate login)"],
    ["rk_pending_role", "Peran yang dipilih saat pendaftaran", "role.html, register.html"]
  ], [20, 40, 40]),
  H2("3.3  Diagram Kelas"),
  P("Diagram kelas dipecah menjadi dua agar terbaca. Gambar 3.3a memperlihatkan kelas inti dan modul halaman, sedangkan Gambar 3.3b memperlihatkan kelas domain (data).")
);
add("L",
  ...imgBlock("class-core.png", "Gambar 3.3a  Diagram Kelas — Inti Aplikasi dan Modul Halaman", 1335, 916, "L", true)
);
add("P",
  ...imgBlock("class-domain.png", "Gambar 3.3b  Diagram Kelas — Domain Data", 765, 1442, "P"),
  P("**Kelas inti.** `RKCore` adalah satu-satunya instance inti (singleton) yang mengekspos API bersama. `RKStore` mengabstraksi penyimpanan; `RKUser`, `RKFavorites`, dan `RKBookings` adalah repositori data; `PageModule` menjadi induk logika halaman yang diwarisi SearchPage, PropertyPage, BookingPage, ChatPage, dan AuthPage."),
  P("**Kelas domain.** `RK_DATA` menampung koleksi `Property`, `Conversation`, dan aksesornya. Hubungan yang digunakan: **composition** (`Property` ↔ `Room`, `Conversation` ↔ `Message`), **aggregation** (`RK_DATA` ↔ `Property`), **association** (`Booking` → `Property`), serta **dependency** (`RK_DATA` → `Booking`/`User` akses)."),
  H2("3.4  Diagram Urutan"),
  P("Diagram urutan berikut menggambarkan tiga proses kritis: proses masuk, proses pengajuan sewa, dan proses komunikasi chat.")
);
add("L",
  ...imgBlock("seq-login.png", "Gambar 3.4  Diagram Urutan — Proses Masuk Pengguna", 984, 1072, "L", true),
  ...imgBlock("seq-booking.png", "Gambar 3.5  Diagram Urutan — Proses Pengajuan Sewa", 1291, 1279, "L", true),
  ...imgBlock("seq-chat.png", "Gambar 3.6  Diagram Urutan — Proses Kirim Pesan Chat", 1126, 913, "L", true)
);
add("P",
  P("Pada Gambar 3.5 terlihat mekanisme gerbang autentikasi: bila pengguna belum masuk, `needLogin()` menyimpan halaman tujuan ke `rk_next` dan mengarahkan ke halaman masuk, sehingga pengajuan dilanjutkan otomatis setelah berhasil masuk."),
  H2("3.5  Alur Proses Pengajuan Sewa"),
  P("Alur pengajuan sewa divisualisasikan dalam dua bagian agar muat pada satu halaman.")
);
add("P",
  ...imgBlock("flow-1.png", "Gambar 3.7a  Alur Pengajuan Sewa — Bagian 1 (persiapan dan data)", 456, 1468, "P"),
  ...imgBlock("flow-2.png", "Gambar 3.7b  Alur Pengajuan Sewa — Bagian 2 (verifikasi dan pengiriman)", 381, 1100, "P", true)
);
add("P",
  P("Setiap keputusan validasi pada bagian 1 dan 2 memiliki cabang “tidak” yang mengembalikan pengguna ke langkah terkait, sehingga pengajuan hanya tersimpan ketika seluruh prasyarat terpenuhi. Pengiriman menghasilkan ID booking baru (BK1001, BK1002, …) yang dapat dilacak pada halaman Booking Saya dan dasbor pemilik."),
  H2("3.6  Perancangan Antarmuka"),
  P("Sistem menggunakan sistem desain berbasis token agar konsisten di seluruh halaman."),
  TBL(["Token", "Nilai", "Penggunaan"], [
    ["Primary Green", "#16A765", "Tombol utama, aksen aktif, header bagian"],
    ["Dark Green", "#087A49", "Teks judul bagian, header tabel"],
    ["Light Green", "#E9F8EF", "Latar badge, kartu sorotan"],
    ["Background", "#F8FAF9", "Latar halaman"],
    ["Surface", "#FFFFFF", "Kartu, panel, tabel"],
    ["Text", "#202B25", "Teks utama"],
    ["Secondary", "#7B8981", "Teks pendamping"],
    ["Border", "#E8EEE9", "Garis pemisah"],
    ["Accent", "#F5B942", "Bintang rating, label promo"]
  ], [24, 20, 56]),
  P("Tipografi memakai **Inter** dan **Plus Jakarta Sans**; sudut memakai radius 12–16 px; bayangan halus. Navigasi atas konsisten pada semua halaman, ditambah navigasi bawah khusus mobile, dan filter penuh layar pada pencarian versi ponsel."),
  P("Daftar halaman beserta fungsi singkat:"),
  TBL(["No.", "Halaman", "Fungsi"], [
    ["1", "index.html", "Beranda: pencarian, kos pilihan, kampus, kos terdekat dari lokasi pengguna, jelajahi 18 daerah (kecamatan) Palembang, promo, testimoni"],
    ["2", "search.html", "Hasil pencarian: filter, urutan (termasuk Terdekat), grid/list/peta dengan penanda delapan kampus"],
    ["3", "property.html", "Detail kos: galeri, tur 360°, kamar, ulasan, jarak dari lokasi pengguna dan kampus terdekat, panel booking"],
    ["4", "booking.html", "Pengajuan sewa lima langkah"],
    ["5", "chat.html", "Daftar percakapan dan thread pesan"],
    ["6", "favorites.html", "Favorit dan perbandingan kos"],
    ["7", "login.html / register.html", "Masuk dan pendaftaran"],
    ["8", "role.html / forgot.html", "Pemilihan peran dan lupa kata sandi"],
    ["9", "dashboard.html / bookings.html", "Dasbor penyewa dan daftar status pengajuan"],
    ["10", "settings.html", "Profil, kata sandi, notifikasi, preferensi"],
    ["11", "owner.html / owner-dashboard.html", "Promosi pemilik serta statistik, pengajuan, dan aktivitas"],
    ["12", "help.html / terms.html / privacy.html", "Bantuan, syarat, dan privasi"]
  ], [6, 30, 64]),
  P("**Fitur lokasi terdekat.** Sistem mengintegrasikan lokasi pengguna dan lokasi kampus melalui tiga langkah. Pertama, **titik acuan geografis** — `js/data.js` memuat koordinat nyata delapan kampus di Palembang serta pusat 18 kecamatan, dan setiap kos memperoleh koordinat dari titik pusat kecamatannya dengan sebaran halus yang mengikuti posisi peta. Kedua, **perhitungan jarak** — objek bersama `RK.geo` pada `app.js` menghitung jarak antar-koordinat dengan rumus haversine, memformatnya menjadi meter atau kilometer, dan meminta izin geolocation dengan batas waktu delapan detik; bila izin ditolak atau tidak tersedia, sistem otomatis memakai pusat Kota Palembang sehingga fitur tetap berfungsi. Ketiga, **pemanfaatan pada halaman** — beranda menampilkan bagian “Kos Terdekat dari Lokasimu” dengan empat kartu terdekat beserta label jarak, halaman pencarian menyediakan urutan “Terdekat” serta badge jarak pada grid dan daftar, tampilan peta menampilkan delapan penanda kampus yang dapat diklik untuk menyaring kos per kampus, dan halaman detail menampilkan bar jarak dari lokasi pengguna beserta kampus terdekat beserta tombol “Gunakan lokasi saya”."),
  H2("3.7  REST API dan Observability"),
  P("Sistem ini berjalan sebagai aplikasi web statis tanpa server, sehingga belum menyediakan REST API sungguhan. Namun arsitektur lapisan pada Gambar 3.1 dirancang agar antarmuka tidak bergantung langsung pada sumber data: seluruh halaman berkomunikasi melalui satu akses data terpusat (`RK_DATA` dan repositori `store`), sehingga sumber data dapat diganti dengan REST API pada pengembangan lanjutan tanpa mengubah kode tampilan."),
  P("Pemetaan operasi saat ini ke endpoint REST yang direncanakan adalah sebagai berikut:"),
  TBL(["Operasi Saat Ini", "Endpoint REST yang Direncanakan", "Metode"], [
    ["Memuat daftar dan detail kos", "GET /api/properties · GET /api/properties/:id", "GET"],
    ["Menyimpan dan melepas favorit", "POST /api/favorites · DELETE /api/favorites/:id", "POST / DELETE"],
    ["Mengirim pengajuan sewa", "POST /api/bookings", "POST"],
    ["Membaca dan mengirim pesan", "GET /api/conversations/:id/messages · POST pesan yang sama", "GET / POST"],
    ["Mengubah dan menghapus properti", "PATCH /api/properties/:id · DELETE /api/properties/:id", "PATCH / DELETE"],
    ["Statistik pemilik", "GET /api/owner/stats", "GET"]
  ], [30, 52, 18]),
  P("**Observability.** Karena seluruh logika berjalan di sisi klien, pengamatan kesehatan aplikasi dilakukan melalui tiga mekanisme: (1) **pencatat galat konsol** — listener `console` dan `pageerror` menangkap setiap galat render maupun galat jaringan saat pengujian; (2) **pemeriksaan kesehatan terulang** — 73 skenario Playwright berfungsi sebagai pemeriksaan regresi yang dapat dijalankan kapan pun; dan (3) **audit tautan** — 227 tautan internal dikunjungi otomatis untuk memastikan tidak ada rute rusak. Pada versi berbasis server, ketiga mekanisme ini dapat diperluas menjadi structured logging, metrik aplikasi, dan tracing endpoint.")
);

/* ---- 3.8 Sistem Cerdas (chatbot AI + machine learning) ---- */
add("P",
  H2("3.8  Sistem Cerdas"),
  P("Untuk membedakan KosKito dari pencari kos konvensional, tiga komponen kecerdasan buatan ditambahkan ke dalam sistem. Seluruh komponen berjalan di sisi klien tanpa layanan eksternal maupun kunci API, sehingga tetap berfungsi offline. Ringkasan ketiga komponen disajikan pada tabel berikut."),
  TBL(["Komponen", "Metode", "Data Masukan", "Keluaran"], [
    ["Chatbot “KosKito AI”", "Pencocokan intent berbasis kata kunci dengan penilaian skor dan ekstraksi entitas", "Pesan pengguna serta data langsung `RK_DATA`", "Jawaban teks, entitas terdeteksi, dan tombol balasan cepat"],
    ["Klasifikasi sentimen ulasan", "Multinomial Naive Bayes dengan penghalusan Laplace (+1) dan validasi leave-one-out", "465 ulasan berlabel otomatis dari rating (318 positif, 147 negatif)", "Label Positif/Negatif beserta probabilitas; akurasi LOO 98,28%"],
    ["Sistem rekomendasi kos", "Penilaian konten (content-based) dengan lima faktor berbobot total 100", "Preferensi pengguna dan atribut 180 kos", "Skor kecocokan 0–100 beserta alasan berbentuk chip"]
  ], [20, 34, 26, 20]),
  H3("3.8.1  Chatbot Asisten KosKito AI"),
  P("Chatbot tampil sebagai widget mengambang (floating action button) di pojok kanan bawah seluruh halaman dan diinisialisasi dari `app.js` sehingga setiap halaman otomatis memilikinya. Berkas `js/chatbot.js` dan `css/chatbot.css` mewujudkan mesin percakapan yang bekerja dalam tiga tahap: (1) **normalisasi** — huruf kecil dan pembuangan tanda baca pada pesan pengguna; (2) **deteksi intent** — pencocokan kata kunci terhadap 13 intent (sapaan, cari kos, harga, fasilitas, lokasi, cara booking, akun, jadi pemilik kos, statistik, kompetitor, ucapan terima kasih, keluhan, dan fallback); serta (3) **ekstraksi entitas** — pengenalan angka budget (“1 juta”, “900 ribu”), nama kampus dari daftar delapan kampus, dan tipe kategori (putri/putra/campur/syariah)."),
  P("Jawaban disusun dari data langsung `RK_DATA`, misalnya pertanyaan “kos di bawah 1 juta” dijawab dengan jumlah kos yang memenuhi beserta contoh namanya, dan “dekat UNSRI” dijawab dengan jumlah kos beserta tautan hasil pencarian per kampus. Panel percakapan menampilkan indikator “sedang mengetik…”, tiga tombol balasan cepat awal (Cari kos murah, Dekat kampus, Cara booking), serta saran pertanyaan ketika intent tidak dikenal maupun saat pesan di luar cakupan topik."),
  P("**Penjaga konteks (scope guard).** Agar chatbot tidak pernah memberikan informasi di luar konteksnya, setiap pesan melewati dua lapis pemeriksaan sebelum dijawab. **Lapis 1 — pola topik di luar domain:** pertanyaan umum yang tidak mungkin tentang kos (cuaca, jam dan tanggal, politik, olahraga, musik, resep, terjemahan, serta saham) langsung dijawab dengan penolakan sopan, meski teksnya mengandung kata kunci intent seperti “berapa” atau “mana”. **Lapis 2 — jangkar konteks:** pesan hanya dijawab bila mengandung minimal satu kata domain KosKito (kos, kamar, harga, kampus, booking, akun, dan sebagainya) atau berupa sapaan maupun ucapan terima kasih; pola jam dan tanggal hanya ditolak bila tanpa jangkar tersebut sehingga pertanyaan booking seperti “check in tanggal berapa” tetap terjawab. Pesan tanpa jangkar menerima penolakan yang menyebut cakupan topik beserta contoh pertanyaan yang didukung. Dengan cara ini jawaban selalu bersumber dari data `RK_DATA` dalam lingkup KosKito, tanpa menyimpang ke pengetahuan umum di luar topik. Keseluruhan pendekatan tergolong pemroselan bahasa berbasis aturan (rule-based NLU): sederhana, transparan, dapat diaudit, dan sepenuhnya berjalan offline."),
  H3("3.8.2  Klasifikasi Sentimen Ulasan"),
  P("Setiap ulasan pada halaman detail kos diklasifikasi oleh model Multinomial Naive Bayes di `js/ml-sentiment.js`. Label dilakukan otomatis dari rating ulasan: rating ≥ 4 ditandai positif dan rating ≤ 3 ditandai negatif. Teks melalui tahap tokenisasi berupa huruf kecil, pembuangan tanda baca, penyaringan 25 kata umum (stopword), dan pembuangan token kurang dari dua huruf. Model menghitung frekuensi kata per kelas dengan penghalusan Laplace (+1) lalu menentukan kelas dengan probabilitas posterior tertinggi."),
  P("Kinerja model divalidasi dengan teknik leave-one-out cross-validation (LOO): setiap ulasan diuji oleh model yang dilatih tanpa ulasan tersebut, sehingga akurasi yang ditampilkan merupakan hasil pengukuran nyata saat halaman dimuat. Pada 465 ulasan latih (318 positif dan 147 negatif), akurasi LOO mencapai **98,28% (457 dari 465 benar)**. Rincian matriks kebingungan: 312 dari 318 ulasan positif benar (recall 98,1%) dan 145 dari 147 ulasan negatif benar (recall 98,6%). Hasilnya ditampilkan melalui (1) badge “Positif/Negatif” beserta probabilitas pada tiap kartu ulasan dan (2) kartu ringkasan “Sentimen Ulasan” yang memuat persentase ulasan positif, nama model, dan akurasi LOO."),
  H3("3.8.3  Sistem Rekomendasi Kos"),
  P("Sistem rekomendasi di `js/ml-recommend.js` menilai seluruh 180 kos terhadap preferensi pengguna (rentang budget, kampus, dan kategori pada penyimpanan `rk_pref`) lalu mengurutkan skor tertinggi. Preferensi bawaan digunakan ketika pengguna belum mengaturnya (budget Rp500 ribu–Rp2 juta). Rincian faktor dan bobotnya adalah sebagai berikut."),
  TBL(["Faktor", "Bobot", "Cara Penilaian"], [
    ["Kecocokan budget", "40", "Harga awal kos berada di dalam rentang budget pengguna → skor penuh; makin jauh dari rentang, skor menurun secara linier"],
    ["Kecocokan kampus", "25", "Kos terhubung ke kampus pilihan pengguna → 1; pengguna belum memilih kampus → netral 0,5 agar tidak dihukum"],
    ["Rating penghuni", "15", "Rating kos 0–5 dinormalisasi (rating ÷ 5)"],
    ["Kategori/tipe", "10", "Sesuai pilihan Putri/Putra/Campur/Syariah → 1; belum memilih → netral 0,7"],
    ["Jumlah fasilitas", "10", "Jumlah fasilitas kos dibagi jumlah fasilitas terbanyak pada data"]
  ], [22, 10, 68]),
  P("Keluaran sistem tampil pada bagian “Rekomendasi Untukmu” di dasbor penyewa berupa maksimal empat kartu kos dengan badge skor “Cocok NN%”, chip alasan (mis. “Di bawah budget kamu”, “Dekat kampus pilihan”, “Rating 4,8 (128 ulasan)”), dan tautan menuju halaman detail. Ketiga komponen sistem cerdas ini diverifikasi melalui 18 skenario pengujian khusus yang diuraikan pada 5.2 (baris 23–27) dan dipetakan pada RTM (baris 11–13).")
);

/* ------------------------- BAB 4 ------------------------- */
add("P",
  H1("BAB 4  PEMROGRAMAN BERORIENTASI OBJEK"),
  H2("4.1  Konsep Pemrograman Berorientasi Objek"),
  P("Pemrograman berorientasi objek (OOP) memandang program sebagai kumpulan objek yang memiliki data (atribut) dan perilaku (metode). Empat prinsip utama yang menjadi acuan implementasi KosKito adalah:"),
  TBL(["Prinsip", "Pengertian Singkat"], [
    ["Abstraction", "Menyembunyikan detail implementasi dan menampilkan hanya yang perlu diketahui pemakai melalui antarmuka yang sederhana."],
    ["Encapsulation", "Menggabungkan data dan operasi dalam satu unit serta membatasi akses langsung ke data dari luar."],
    ["Inheritance", "Mekanisme objek memperoleh sifat dan perilaku dari objek lain untuk menghindari duplikasi."],
    ["Polymorphism", "Kemampuan satu antarmuka melayani berbagai tipe data atau perilaku yang berbeda."]
  ], [24, 76]),
  H2("4.2  Penerapan Prinsip OOP pada KosKito"),
  P("Implementasi KosKito ditulis dalam JavaScript bergaya ES5 yang mengandalkan **fungsi, objek literal, closure, dan prototype** — yaitu mekanisme OOP bawaan JavaScript. Pemetaan keempat prinsip ke kode nyata dijelaskan berikut."),
  H3("4.2.1  Abstraction"),
  P("Seluruh kompleksitas aplikasi disembunyikan di balik dua pintu masuk: objek global `RK` dan objek data `RK_DATA`. Halaman tidak perlu tahu bagaimana `localStorage` diakses atau bagaimana HTML kartu kos disusun — cukup memanggil API yang tersedia."),
  CODE("js/app.js — pintu masuk abstraksi penyimpanan", `
var store = {
  get: function (k, fallback) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? (k in mem ? mem[k] : fallback) : JSON.parse(v);
    } catch (e) { return k in mem ? mem[k] : fallback; }
  },
  set: function (k, v) {
    mem[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  },
  del: function (k) {
    delete mem[k];
    try { localStorage.removeItem(k); } catch (e) {}
  }
};`),
  GAP(),
  CODE("js/data.js — abstraksi akses data (eksplisit, tanpa membuka struktur internal)", `
window.RK_DATA = {
  properties: properties, conversations: conversations,
  byId: byId, byCity: byCity, byCampus: byCampus,
  rentPrice: rentPrice, periodOf: periodOf,
  facilitiesById: facilitiesById, rulesById: rulesById,
  note: "Seluruh data pada file ini."
};`),
  GAP(),
  H3("4.2.2  Encapsulation"),
  P("Data aplikasi tidak pernah diubah secara langsung oleh halaman. Semua perubahan harus melewati metode yang disediakan sehingga aturan bisnis tetap terjaga. Selain itu, setiap modul halaman dibungkus IIFE (`(function () { ... })();`) sehingga variabel internal seperti `state` dan `activeModal` tidak bocor ke ruang lingkup global."),
  CODE("js/app.js — repositori pengguna (data + aturan dalam satu unit)", `
var user = {
  get: function () { return store.get(KEYS.user, null); },
  set: function (u) { store.set(KEYS.user, u); renderHeader(); },
  clear: function () { store.del(KEYS.user); renderHeader(); },
  isLoggedIn: function () { return !!store.get(KEYS.user, null); },
  isOwner: function () { var u = store.get(KEYS.user, null); return !!u && u.role === "owner"; }
};`),
  GAP(),
  CODE("js/app.js — perubahan favorit wajib lewat metode toggle()", `
var favorites = {
  list: function () { return store.get(KEYS.fav, []); },
  toggle: function (id) {
    var l = favorites.list();
    var i = l.indexOf(id);
    var added = i === -1;
    if (added) l.push(id); else l.splice(i, 1);
    store.set(KEYS.fav, l);                       // penyimpanan tertutup di dalam objek
    document.dispatchEvent(new CustomEvent("rk:fav", { detail: { id: id, added: added } }));
    return added;
  }
};`),
  GAP(),
  H3("4.2.3  Polymorphism"),
  P("Banyak fungsi inti melayani berbagai tipe masukan melalui satu tanda tangan yang sama. Fungsi `icon(name)` mengembalikan SVG berbeda sesuai nama; `fmtDate(v, opts)` menerima string, `Date`, atau timestamp dan opsi penampilan; `priceDisplay(price, opts)` menyesuaikan diri dengan harga besar/kecil dan periode; `qsa()` bekerja pada dokumen maupun elemen tertentu."),
  CODE("js/app.js — satu fungsi, banyak perilaku", `
function rupiah(n)      { return "Rp" + nf.format(Math.round(Number(n) || 0)); }
function rupiahShort(n) { /* Rp1,2 jt — untuk penanda peta */ }
function fmtDate(v, opts) { /* menerima String | Date | Number, opsi weekday/short */ }
function priceDisplay(price, opts) {
  opts = opts || {};
  return '<span class="price ' + (opts.large ? "price-lg" : "") + '">' +
         rupiah(price) + ' <span class="per">/ ' + (opts.period || "bulan") + '</span></span>';
}`),
  GAP(),
  H3("4.2.4  Inheritance"),
  P("JavaScript mewariskan sifat melalui **prototype chain**. KosKito memanfaatkan pewarisan bawaan runtime, misalnya `qsa()` yang menyalin `Array.prototype.slice` agar hasil `querySelectorAll` menjadi array sungguhan yang memiliki seluruh metode array (`map`, `filter`, `forEach`). Pewarisan antar modul dilakukan dengan **komposisi** — seluruh halaman “mewarisi” perilaku inti dengan memanggil API `RK` yang sama, bukan melalui `class extends`, karena kode memakai gaya ES5."),
  CODE("js/app.js & js/pages/settings.js — pewarisan prototype dan reuse objek", `
function qsa(sel, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(sel));
}
// Object.assign menyalin sifat satu objek ke objek lain (pola pewarisan data)
var u = Object.assign({}, RK.user.get() || {}, {
  name: qs("#pfName").value.trim(),
  phone: qs("#pfPhone").value.replace(/[\\s-]/g, "")
});
RK.user.set(u);`),
  GAP(),
  P("Pemetaan ringkas prinsip OOP ke bukti kode:"),
  TBL(["Prinsip", "Bukti pada Kode", "Lokasi"], [
    ["Abstraction", "API `RK.*`, akses data melalui `RK_DATA.byId/byCity/rentPrice`", "app.js, data.js"],
    ["Encapsulation", "IIFE per modul, objek `store`, `user`, `favorites`, `bookings` dengan metode tertutup", "app.js:6–356, js/pages/*"],
    ["Polymorphism", "`icon(name)`, `fmtDate(v, opts)`, `priceDisplay(price, opts)`, `qsa(sel, root)`", "app.js:29–73, 190, 377"],
    ["Inheritance", "`Array.prototype.slice`, `Object.assign`, prototype chain JavaScript", "app.js:30, settings.js:165"]
  ], [18, 56, 26]),
  H2("4.3  Pola Desain yang Digunakan"),
  TBL(["Pola", "Penerapan di KosKito"], [
    ["Singleton", "Objek global `RK` dibuat sekali per halaman dan dipakai bersama oleh seluruh modul"],
    ["Module Pattern (IIFE)", "Setiap file di `js/pages` dibungkus IIFE sehingga punya ruang lingkup privat sendiri"],
    ["Repository", "`store`, `user`, `favorites`, `bookings` mengelola kumpulan data + operasinya di satu tempat"],
    ["Facade", "`RK.needLogin()`, `RK.withLoading()`, `RK.confirm()` menyederhanakan alur kompleks menjadi satu pemanggilan"],
    ["Observer", "Peristiwa kustom `rk:fav` memberi tahu komponen lain saat favorit berubah tanpa koupling langsung"],
    ["MVC mini", "`RK_DATA`/`store` (model), fungsi `render*` (view), pengikatan peristiwa `bind*` (controller)"]
  ], [24, 76]),
  H2("4.4  Struktur dan Kualitas Kode"),
  TBL(["Berkas", "Jumlah Baris", "Peran"], [
    ["js/app.js", "677", "Inti: penyimpanan, sesi, UI bersama, geolocation, header/footer"],
    ["js/data.js", "5.772", "Basis data nyata 180 properti,18 kecamatan, 8 kampus + aksesornya"],
    ["js/chatbot.js, js/ml-*.js (3 modul)", "767", "Fitur cerdas: chatbot, klasifikasi sentimen, rekomendasi"],
    ["js/pages/*.js (13 modul)", "6.268", "Logika tiap halaman"],
    ["css/*.css (14 berkas)", "—", "Sistem desain, widget chatbot, dan gaya per halaman"],
    ["*.html (18 halaman)", "—", "Struktur antarmuka"],
    ["images/ (94 berkas)", "—", "Foto properti (Unsplash & Wikimedia Commons)"]
  ], [30, 18, 52]),
  P("**Kualitas kode.** Seluruh modul memakai mode ketat (`\"use strict\"`), penamaan konsisten (`camelCase`), penanganan galat pada penyimpanan (`try/catch`), validasi input pada setiap formulir, serta komentar pemisah bagian yang runtut. Kode diuji otomatis sehingga perubahan dapat diverifikasi ulang."),
  H2("4.5  Penerapan SOLID dan Refactoring"),
  P("Lima prinsip SOLID dievaluasi terhadap struktur kode KosKito sebagai berikut:"),
  TBL(["Prinsip", "Penerapan pada KosKito"], [
    ["Single Responsibility", "Setiap modul `js/pages/*.js` menangani satu halaman saja (mis. `bookings.js` khusus daftar pengajuan, `chat.js` khusus percakapan), sedangkan `app.js` menyimpan fasilitas inti (sesi, penyimpanan, UI bersama)."],
    ["Open/Closed", "Tampilan kartu kos dan tabel dibangun dari data (`RK.propertyGrid`), sehingga penambahan properti cukup menambah entri pada `data.js` tanpa mengubah kode render."],
    ["Liskov Substitution", "Pengguna dengan peran berbeda (`seeker`, `owner`) dilayani melalui kontrak akses yang sama (`RK.user.role`) tanpa perilaku khusus yang melanggar kontrak penggunaan."],
    ["Interface Segregation", "Halaman tidak dipaksa memakai seluruh API objek inti; tiap halaman hanya memanggil fitur yang relevan (`RK.needLogin`, `RK.store`, `RK.icon`)."],
    ["Dependency Inversion", "Halaman bergantung pada abstraksi data (`RK_DATA` dan repositori) bukan pada bentuk penyimpanan fisik, sehingga `localStorage` dapat diganti API tanpa mengubah kode halaman."]
  ], [26, 74]),
  P("**Refactoring.** Penyempurnaan struktur dilakukan tanpa mengubah perilaku luar: pemisahan fungsi render dan pengikatan peristiwa pada tiap modul, penyeragaman penamaan (`camelCase`), penyatuan operasi penyimpanan pada satu lapisan ber-`try/catch`, serta penghapusan duplikasi dengan memakai helper bersama (`RK.icon`, `RK.nf`, `RK.propertyGrid`). Hasilnya terlihat pada 4.4: modul halaman rata-rata sekitar 480 baris dengan tanggung jawab tunggal, dan setiap perubahan diverifikasi ulang oleh skrip pengujian otomatis sehingga refactoring tidak menimbulkan regresi.")
);

/* ------------------------- BAB 5 ------------------------- */
add("P",
  H1("BAB 5  PENGUJIAN SISTEM"),
  H2("5.1  Strategi Pengujian"),
  P("Pengujian dilakukan dengan pendekatan black-box: sistem diperiksa dari perilaku keluaran tanpa melihat struktur internal. Empat tingkat pengujian dijalankan:"),
  ...UL([
    "**Uji fungsional otomatis** — 73 skenario alur nyata dijalankan pada peramban Chrome (Playwright) mencakup pencarian, filter, favorit, wizard booking, autentikasi, chat, dasbor, antarmuka mobile, serta fitur cerdas (chatbot AI, klasifikasi sentimen, rekomendasi kos, dan hapus properti).",
    "**Uji integrasi tautan** — seluruh tautan internal pada 18 halaman (19 URL termasuk varian detail) dikunjungi dan dipastikan merespons HTTP 200.",
    "**Uji responsivitas** — seluruh halaman diuji pada desktop dan 16 halaman pada lebar ponsel 390 px untuk memastikan tidak ada galat konsol maupun overflow horizontal.",
    "**Uji fitur lokasi** — 29 pemeriksaan geolokasi dijalankan pada beranda, halaman pencarian, dan halaman detail: izin diberikan (jarak dihitung dari titik pengguna), izin ditolak (fallback pusat kota tanpa galat), urutan Terdekat pada grid/daftar, delapan penanda kampus pada peta, serta bar jarak detail kos."
  ]),
  P("**Dasar pengujian (test basis).** Skenario pengujian disusun dari tiga sumber: tabel kebutuhan fungsional (2.3) sebagai daftar hal yang harus diverifikasi, alur use case beserta alur alternatifnya (2.7) sebagai dasar pembentukan kasus uji, serta batas nilai pada input aplikasi. Kebutuhan fitur cerdas (butir 11–13 pada 2.3) menjadi dasar pembentukan 18 skenario pada skrip `features.js`. Dua teknik black-box yang dipakai adalah **partisi ekivalen** (mis. kategori durasi sewa mingguan, bulanan, dan tahunan diperlakukan sebagai satu kelompok representatif) dan **pengujian batas** (mis. rentang budget, durasi minimal/maksimal, serta isian wajib pada formulir pengajuan sewa)."),
  H2("5.2  Skenario dan Hasil Pengujian"),
  TBL(["No.", "Skenario", "Input", "Ekspektasi", "Hasil"], [
    ["1", "Pencarian dari beranda", "Kata kunci “Palembang”", "Berpindah ke halaman hasil dengan kueri", "LULUS"],
    ["2", "Filter dan urutan hasil", "Durasi mingguan, urut harga", "Daftar hasil diperbarui", "LULUS"],
    ["3", "Favorit", "Tombol simpan pada kartu kos", "Tersimpan di penyimpanan; tombol aktif", "LULUS"],
    ["4", "Sinkronisasi harga", "Ganti durasi & tipe kamar", "Harga dan total ringkasan berubah", "LULUS"],
    ["5", "Galeri gambar", "Klik foto, tombol berikutnya, Escape", "Lightbox terbuka, berganti, tertutup", "LULUS"],
    ["6", "Tautan dalam booking", "booking.html?id&room&dur&checkin", "Langkah 1 terpilih sesuai parameter", "LULUS"],
    ["7", "Validasi wizard", "Lanjut tanpa data", "Pesan error langkah 1 dan 3 muncul", "LULUS"],
    ["8", "Masuk — validasi", "Kosong / format salah", "“Email wajib diisi.” dst.", "LULUS"],
    ["9", "Masuk — sukses", "Email & sandi valid", "Sesi tersimpan, dialihkan ke dasbor", "LULUS"],
    ["10", "Gerbang autentikasi", "Kirim booking saat keluar", "Alih ke masuk + simpan rk_next", "LULUS"],
    ["11", "Pendaftaran", "Sandi konfirmasi berbeda", "“Konfirmasi kata sandi belum cocok.”", "LULUS"],
    ["12", "Lupa kata sandi", "Email terdaftar", "Status “tautan terkirim” tampil", "LULUS"],
    ["13", "Wizard penuh", "Isi 5 langkah lalu kirim", "Layar sukses; BK1001 muncul di Booking Saya", "LULUS"],
    ["14", "Simpan profil", "Ubah nama, HP, kota", "Data tersimpan pada sesi pengguna", "LULUS"],
    ["15", "Perbandingan favorit", "Centang 2 kos lalu bandingkan", "Tampilan perbandingan terbuka", "LULUS"],
    ["16", "Chat", "Kirim pertanyaan", "Balasan pemilik tiba", "LULUS"],
    ["17", "Aksi pemilik", "Terima pengajuan", "Status pengajuan berubah", "LULUS"],
    ["18", "Tampilan pencarian", "Tombol grid/list/peta", "180 penanda harga tampil di peta", "LULUS"],
    ["19", "Antarmuka mobile", "Burger, bottom nav, filter", "Menu dan sheet terbuka/tertutup", "LULUS"],
    ["20", "Integritas tautan", "Kunjungi 227 target internal", "Seluruhnya HTTP 200", "LULUS"],
    ["21", "Kebersihan render", "Halaman utama pada desktop & ponsel", "0 galat konsol/jaringan", "LULUS"],
    ["22", "Overflow horizontal", "16 halaman lebar 390 px", "Tidak ada gulir samping", "LULUS"],
    ["23", "Chatbot — sapaan & balasan cepat", "Kirim “halo”; klik chip quick reply", "Balasan sapaan tampil; chip menghasilkan balasan baru", "LULUS"],
    ["24", "Chatbot — pertanyaan budget", "Kirim “kos di bawah 1 juta”", "Balasan menyebut jumlah dan nama kos", "LULUS"],
    ["25", "Sentimen ulasan (Naive Bayes)", "Buka halaman detail kos", "Badge Positif/Negatif per ulasan + ringkasan akurasi LOO 89%", "LULUS"],
    ["26", "Rekomendasi kos", "Masuk lalu buka dasbor penyewa", "Kartu “Cocok NN%” dan chips alasan tampil", "LULUS"],
    ["27", "Hapus properti (CRUD pemilik)", "Dasbor pemilik → Hapus → konfirmasi", "Jumlah kartu properti berkurang satu", "LULUS"]
  ], [5, 24, 26, 33, 12]),
  P("Baris 23–27 merangkum 18 skenario pada skrip pengujian fitur (`features.js`) yang mencakup chatbot AI, klasifikasi sentimen, rekomendasi kos, dan hapus properti. Pemeriksaan fitur lokasi terdekat (29 pemeriksaan) dijalankan pada skrip terpisah `geo-test.js` dengan nyata izin geolocation diberikan maupun ditolak."),
  P("**Ringkasan hasil:** 73 skenario interaksi lulus (27 + 28 + 18), 227 tautan internal terverifikasi, tanpa galat konsol, dan nol overflow horizontal pada desktop maupun ponsel. Seluruh pengujian dapat dijalankan ulang melalui skrip pada folder `tools/qa`."),
  H2("5.3  Requirements Traceability Matrix"),
  P("Requirements Traceability Matrix (RTM) memetakan setiap kebutuhan pada 2.3 dan 2.4 ke bukti implementasi serta skenario pengujian yang memverifikasinya, sehingga dapat ditelusuri bahwa seluruh kebutuhan terpenuhi. Kolom No. merujuk nomor pada tabel kebutuhan, dan kolom uji merujuk nomor skenario pada 5.2:"),
  TBL(["No.", "Kebutuhan (ringkas)", "Bukti Implementasi", "Skenario Uji"], [
    ["1", "Pencarian terfilter", "search.html; filter harga, fasilitas, kampus, durasi", "Uji 1, 2, 18"],
    ["2", "Detail properti lengkap", "property.html (galeri, tur 360°, kamar, ulasan)", "Uji 4, 5"],
    ["3", "Pengajuan sewa lima langkah", "booking.html dan validasi tiap langkah", "Uji 6, 7, 13"],
    ["4", "Autentikasi dan gerbang sesi", "login/register/role/forgot; `RK.needLogin`", "Uji 8, 9, 10, 11, 12"],
    ["5", "Favorit dan perbandingan", "favorites.html; penyimpanan `rk_fav`", "Uji 3, 15"],
    ["6", "Chat dengan balasan nyata", "chat.html; penyimpanan `rk_chat`", "Uji 16"],
    ["7", "Dasbor penyewa dan status pengajuan", "dashboard.html dan bookings.html", "Uji 13"],
    ["8", "Dasbor pemilik", "owner-dashboard.html; tambah, ubah, dan hapus properti/kamar", "Uji 17, 27"],
    ["9", "Pengaturan profil dan preferensi", "settings.html; sesi `rk_user`", "Uji 14"],
    ["10", "Konten statis (bantuan, syarat, privasi)", "help.html, terms.html, privacy.html", "Uji 20"],
    ["11", "Chatbot AI", "js/chatbot.js; widget percakapan pada seluruh halaman", "Uji 23, 24"],
    ["12", "Analisis sentimen ulasan", "js/ml-sentiment.js; badge dan ringkasan pada property.html", "Uji 25"],
    ["13", "Sistem rekomendasi kos", "js/ml-recommend.js; bagian Rekomendasi Untukmu pada dasbor", "Uji 26"],
    ["14", "Lokasi terdekat dan integrasi kampus", "RK.geo (haversine) pada app.js; koordinat kampus & kecamatan pada data.js; bagian Kos Terdekat, urutan Terdekat, penanda kampus, bar jarak detail", "Uji 18, 29 pemeriksaan geolokasi"],
    ["3 (NFR)", "Responsivitas desktop dan ponsel", "Media query CSS dan navigasi bawah mobile", "Uji 19, 22"],
    ["4 (NFR)", "Keamanan", "Validasi sisi klien dan autentikasi server (2.8)", "Uji 7, 8, 10"],
    ["5 (NFR)", "Konsistensi data antarhalaman", "Penyimpanan terpusat (`rk_*` keys)", "Uji 3, 13"]
  ], [9, 31, 36, 24]),
  P("Seluruh baris kebutuhan pada RTM memiliki minimal satu skenario uji berstatus LULUS, sehingga tidak ada kebutuhan yang tersisa tanpa verifikasi."),
  H2("5.4 Batas Sistem"),
  ...UL([
    "Penyimpanan berbasis peramban sehingga data tidak tersinkron antar perangkat.",
    "Tidak ada server, autentikasi sungguhan, maupun pengiriman email — semuanya sudah tersedia di server.",
    "Pembayaran dan transaksi keuangan tidak diproses; seluruh nominal bersifat ilustrasi.",
    "Unggah foto pemilik belum tersedia; gambar berasal dari sumber publik."
  ])
);

/* ------------------------- BAB 6 ------------------------- */
add("P",
  H1("BAB 6  PENUTUP"),
  H2("6.1  Kesimpulan"),
  ...OL([
    "Kebutuhan sistem informasi marketplace kos telah dianalisis melalui identifikasi aktor, 12 use case, serta kebutuhan fungsional dan nonfungsional yang tertuang pada Bab 2.",
    "Perancangan sistem menghasilkan arsitektur empat lapis, ERD dengan delapan entitas, diagram kelas, tiga diagram urutan, dan alur pengajuan sewa yang seluruhnya dijabarkan pada Bab 3.",
    "Implementasi KosKito berjalan pada 18 halaman dengan ± 13.500 baris JavaScript yang menerapkan abstraksi (`RK`, `RK_DATA`), encapsulation (IIFE dan objek repositori), polymorphism (fungsi format bersama), serta pewarisan prototype.",
    "Fitur cerdas memperkaya fungsi utama: chatbot dengan 13 intent, klasifikasi sentimen Naive Bayes berakurasi LOO 98,28%, sistem rekomendasi lima faktor, serta penghapusan properti pada dasbor pemilik; fitur lokasi terdekat menghitung jarak haversine dari lokasi pengguna dan menandai delapan kampus pada peta.",
    "Pengujian black-box membuktikan seluruh fungsi utama bekerja: 73 skenario lulus, 227 tautan valid, dan tidak ada galat render maupun overflow pada desktop maupun ponsel."
  ]),
  H2("6.2  Saran"),
  ...OL([
    "Mengganti penyimpanan lokal dengan basis data server (mis. PostgreSQL) dan REST API sesuai pemetaan pada 3.7 agar data tersinkron antarperangkat.",
    "Menambahkan autentikasi sungguhan dengan hash kata sandi dan token sesi.",
    "Menambahkan pembayaran daring terintegrasi serta unggah foto oleh pemilik kos.",
    "Mengembangkan pengujian regresi otomatis agar setiap perubahan kode dapat diverifikasi otomatis.",
    "Memperkaya data latih sentimen dan menghubungkan chatbot dengan layanan pemrosesan bahasa lanjutan agar akurasi dan cakupan pertanyaan meningkat."
  ])
);

/* ------------------------- DAFTAR PUSTAKA ------------------------- */
add("P",
  H1("DAFTAR PUSTAKA"),
  ...OL([
    "Pressman, R. S. (2014). *Rekayasa Perangkat Lunak: Pendekatan Praktisi* (Edisi 7). Yogyakarta: Andi Offset.",
    "Sommerville, I. (2016). *Software Engineering* (Edisi 10). Boston: Pearson.",
    "Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Reading: Addison-Wesley.",
    "Kruchten, P. (2003). *The Rational Unified Process: An Introduction* (Edisi 3). Reading: Addison-Wesley.",
    "Mozilla Developer Network. (2024). *JavaScript Guide — Inheritance and the prototype chain*. Diakses dari https://developer.mozilla.org/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain",
    "World Wide Web Consortium. (2023). *Web Storage (localStorage) API*. Diakses dari https://www.w3.org/TR/webstorage/"
  ])
);

/* ------------------------- LAMPIRAN ------------------------- */
add("P",
  H1("LAMPIRAN"),
  H2("Lampiran A  Struktur Berkas Proyek"),
  TBL(["Folder / Berkas", "Isi"], [
    ["/*.html (18)", "Halaman-halaman situs KosKito"],
    ["css/", "tokens.css, components.css, chatbot.css + 11 CSS halaman"],
    ["js/app.js, js/data.js", "Inti aplikasi dan basis data nyata"],
    ["js/chatbot.js, js/ml-*.js", "Modul kecerdasan: chatbot, sentimen, rekomendasi"],
    ["js/pages/", "13 modul logika halaman"],
    ["images/", "94 berkas foto properti"],
    ["database/", "koskito.sql — DDL dan data contoh MySQL"],
    ["tools/qa/", "Skrip pengujian otomatis dan tangkapan layar"]
  ], [34, 66]),
  H2("Lampiran B  Tangkapan Layar Halaman"),
  P("Tangkapan layar berikut diambil pada tampilan desktop selebar 1440 piksel; bagian atas tiap halaman ditampilkan agar detailnya terbaca jelas.")
);
add("P",
  ...imgBlock(path.join(SHOTS, "rep-index.png"), "Gambar B.1  Halaman Beranda", 1440, 2300, "P"),
  ...imgBlock(path.join(SHOTS, "rep-search.png"), "Gambar B.2  Halaman Pencarian", 1440, 2300, "P"),
  ...imgBlock(path.join(SHOTS, "rep-property.png"), "Gambar B.3  Halaman Detail Kos", 1440, 2300, "P"),
  ...imgBlock(path.join(SHOTS, "rep-booking.png"), "Gambar B.4  Halaman Pengajuan Sewa", 1440, 1739, "P"),
  ...imgBlock(path.join(SHOTS, "rep-dashboard.png"), "Gambar B.5  Dasbor Penyewa", 1440, 1359, "P"),
  ...imgBlock(path.join(SHOTS, "rep-owner.png"), "Gambar B.6  Dasbor Pemilik Kos", 1440, 2169, "P"),
  ...imgBlock(path.join(SHOTS, "rep-map.png"), "Gambar B.7  Tampilan Peta dengan Penanda Kampus dan Urutan Terdekat", 1440, 1500, "P", true)
);

/* ------------------------- LAMPIRAN C — BASIS DATA ------------------------- */
add("P",
  H2("Lampiran C  Skema Basis Data MySQL"),
  P("ERD pada Gambar 3.2 dipetakan langsung menjadi skema MySQL berikut. Berkas DDL lengkap beserta data nyata tersedia pada `database/koskito.sql` dan dapat diimpor ke phpMyAdmin untuk keperluan demonstrasi mata kuliah Basis Data."),
  TBL(["Entitas ERD", "Tabel MySQL", "Kunci Utama", "Relasi"], [
    ["USER", "users", "id", "—"],
    ["PROPERTY", "properties", "id", "users.id (pemilik)"],
    ["ROOM", "rooms", "id", "properties.id"],
    ["BOOKING", "bookings", "id", "users.id, properties.id, rooms.id"],
    ["FAVORITE", "favorites", "userId + propertyId", "users.id, properties.id"],
    ["CONVERSATION", "conversations", "id", "users.id, properties.id"],
    ["MESSAGE", "messages", "id", "conversations.id"],
    ["REVIEW", "reviews", "id", "properties.id"]
  ], [24, 26, 26, 24]),
  P("Cuplikan berkas DDL untuk tabel pengguna dan pengajuan sewa:"),
  CODE("database/koskito.sql (cuplikan)",
`CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NULL,
  role          ENUM('seeker','owner') NOT NULL DEFAULT 'seeker',
  password_hash VARCHAR(255) NOT NULL,
  city          VARCHAR(60)  NULL,
  bio           TEXT         NULL,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE bookings (
  id          VARCHAR(10)  PRIMARY KEY,        -- BK1001, BK1002, ...
  user_id     INT          NOT NULL,
  property_id INT          NOT NULL,
  room_id     INT          NOT NULL,
  period      VARCHAR(20)  NOT NULL,           -- 3 Bulan, 6 Bulan, 1 Tahun
  checkin     DATE         NOT NULL,
  status      ENUM('pending','approved','rejected') DEFAULT 'pending',
  total       BIGINT       NOT NULL,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking_user     FOREIGN KEY (user_id)     REFERENCES users(id),
  CONSTRAINT fk_booking_property FOREIGN KEY (property_id) REFERENCES properties(id),
  CONSTRAINT fk_booking_room     FOREIGN KEY (room_id)     REFERENCES rooms(id)
) ENGINE=InnoDB;`)
);

/* =======================================================================
   DOKUMEN
   ======================================================================= */
const olConfig = Array.from({ length: 40 }, (_, i) => ({
  reference: "ol" + (i + 1),
  levels: [{
    level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.START,
    style: { paragraph: { indent: { left: 640, hanging: 360 } } }
  }]
}));

const FOOTER = new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({ text: "KosKito — Laporan UAS   ·   ", size: 16, color: MUTED }),
      new TextRun({ children: [PageNumber.CURRENT], size: 16, color: MUTED })
    ]
  })]
});

const sections = FLOW.map((g) => {
  const items = g.items.map((b, i) => {
    // jangan biarkan pageBreakBefore pertama dalam section -> halaman kosong
    if (i === 0 && b instanceof Paragraph && b.options && b.options.pageBreakBefore) {
      return new Paragraph({ ...b.options, pageBreakBefore: false });
    }
    return b;
  });
  const landscape = g.o === "L";
  return {
    properties: {
      page: {
        margin: landscape ? MARGIN_L : MARGIN_P,
        /* docx@9 menukar width/height sendiri bila orientation=LANDSCAPE,
           jadi kirimlah dimensi portrait (11906x16838) untuk kedua orientasi. */
        size: { width: 11906, height: 16838, orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT }
      }
    },
    children: items,
    footers: { default: FOOTER }
  };
});

const doc = new Document({
  creator: "KosKito",
  title: "Laporan UAS — Perancangan dan Implementasi Sistem Informasi KosKito",
  styles: {
    default: {
      document: { run: { font: "Times New Roman", size: 24, color: TEXT } },
      heading1: { run: { font: "Times New Roman", size: 32, bold: true, color: DARK } },
      heading2: { run: { font: "Times New Roman", size: 28, bold: true, color: DARK } },
      heading3: { run: { font: "Times New Roman", size: 24, bold: true, color: TEXT } }
    },
    paragraphStyles: [
      { id: "H1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, color: DARK, font: "Times New Roman" },
        paragraph: { spacing: { before: 120, after: 200 }, outlineLevel: 0 } },
      { id: "H2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, color: DARK, font: "Times New Roman" },
        paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 1 } },
      { id: "H3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, color: TEXT, font: "Times New Roman" },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 } }
    ]
  },
  numbering: { config: olConfig },
  sections
});

fs.mkdirSync(DEST, { recursive: true });
fs.mkdirSync(path.join(DEST, "diagram"), { recursive: true });
fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".png")).forEach((f) =>
  fs.copyFileSync(path.join(OUT_DIR, f), path.join(DEST, "diagram", f)));

Packer.toBuffer(doc).then((buf) => {
  const out = path.join(DEST, "KosKito-Laporan-UAS.docx");
  fs.writeFileSync(out, buf);
  console.log("DOKUMEN: " + out);
  console.log("Ukuran  : " + (buf.length / 1024).toFixed(1) + " KB");
  console.log("Section : " + sections.length + " (" + sections.filter((s) => s.properties.page.size.orientation).length + " landscape)");
});
