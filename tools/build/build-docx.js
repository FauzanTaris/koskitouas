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
const SHOTS = "C:\\Users\\ffzan\\ruangkos\\tools\\qa\\shots";
const DEST = "C:\\Users\\ffzan\\ruangkos\\laporan";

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
  ["BAB 1  PENDAHULUAN", 0], ["1.1 Latar Belakang", 1], ["1.2 Rumusan Masalah", 1], ["1.3 Tujuan Penyusunan", 1],
  ["1.4 Manfaat", 1], ["1.5 Ruang Lingkup Sistem", 1], ["1.6 Metodologi Pengembangan", 1], ["1.7 Gambaran Umum dan Teknologi", 1],
  ["BAB 2  ANALISIS KEBUTUHAN SISTEM", 0], ["2.1 Gambaran Umum Sistem", 1], ["2.2 Analisis Sistem Saat Ini dan Sistem yang Dirancang", 1],
  ["2.3 Kebutuhan Fungsional", 1], ["2.4 Kebutuhan Nonfungsional", 1], ["2.5 Identifikasi Aktor", 1],
  ["2.6 Diagram Use Case", 1], ["2.7 Deskripsi Use Case", 1],
  ["BAB 3  PERANCANGAN SISTEM", 0], ["3.1 Arsitektur Sistem", 1], ["3.2 Perancangan Data", 1], ["3.3 Diagram Kelas", 1],
  ["3.4 Diagram Urutan", 1], ["3.5 Alur Proses Pengajuan Sewa", 1], ["3.6 Perancangan Antarmuka", 1],
  ["BAB 4  PEMROGRAMAN BERORIENTASI OBJEK", 0], ["4.1 Konsep Pemrograman Berorientasi Objek", 1],
  ["4.2 Penerapan Prinsip OOP pada KosKito", 1], ["4.3 Pola Desain yang Digunakan", 1],
  ["4.4 Struktur dan Kualitas Kode", 1],
  ["BAB 5  PENGUJIAN SISTEM", 0], ["5.1 Strategi Pengujian", 1], ["5.2 Skenario dan Hasil Pengujian", 1],
  ["5.3 Keterbatasan Purwarupa", 1],
  ["BAB 6  PENUTUP", 0], ["6.1 Kesimpulan", 1], ["6.2 Saran", 1],
  ["DAFTAR PUSTAKA", 0], ["LAMPIRAN", 0]
];
fs.writeFileSync(path.join(__dirname, "toc-entries.json"), JSON.stringify(TOC_ENTRIES));

/* ------------------------- SAMPUL ------------------------- */
add("P",
  GAP(600),
  P("[NAMA UNIVERSITAS / INSTITUT]", { align: AlignmentType.CENTER, after: 60, run: { bold: true, size: 28, color: TEXT } }),
  P("[PROGRAM STUDI — mis. Sistem Informasi / Teknik Informatika]", { align: AlignmentType.CENTER, after: 900, run: { size: 22, color: MUTED } }),
  P("LAPORAN TUGAS UAS", { align: AlignmentType.CENTER, after: 160, run: { bold: true, size: 26, color: GREEN } }),
  P("Perancangan dan Implementasi Sistem Informasi Marketplace Kos Kosan Berbasis Web (Studi Kasus: KosKito)",
    { align: AlignmentType.CENTER, after: 140, line: 360, run: { bold: true, size: 36, color: TEXT } }),
  P("Mata Kuliah Pemrograman Berorientasi Objek dan Analisis Perancangan Sistem",
    { align: AlignmentType.CENTER, after: 700, run: { italics: true, size: 22, color: MUTED } }),
  TBL(["Data Mahasiswa", "Keterangan"], [
    ["Nama Mahasiswa", "[NAMA MAHASISWA]"],
    ["NIM", "[NIM]"],
    ["Kelas", "[KELAS]"],
    ["Dosen Pengampu", "[NAMA DOSEN — PBO] / [NAMA DOSEN — Analisis Perancangan Sistem]"],
    ["Tanggal Penyusunan", "[TANGGAL]"]
  ], [35, 65]),
  GAP(500),
  P("Purwarupa demo — seluruh data, harga, dan transaksi yang disebut dalam dokumen ini bersifat simulasi.",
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

/* ------------------------- BAB 1 ------------------------- */
add("P",
  H1("BAB 1  PENDAHULUAN"),
  H2("1.1  Latar Belakang"),
  P("Kebutuhan tempat tinggal bagi mahasiswa dan pekerja di kota-kota besar Indonesia terus meningkat setiap tahun. Kos kosan menjadi pilihan utama karena harganya terjangkau dan lokasinya dekat dengan kampus atau tempat kerja. Namun demikian, proses pencarian kos secara konvensional masih banyak dilakukan melalui papan pengumuman, media sosial, atau jasa makelar. Informasi yang diperoleh sering kali tidak lengkap, tidak terstandar, dan tidak transparan sehingga calon penghuni kesulitan membandingkan pilihan serta rentan terhadap penipuan."),
  P("Platform digital marketplace kos telah membuktikan bahwa teknologi dapat menyelesaikan masalah tersebut: calon penghuni dapat mencari, membandingkan, dan mengajukan sewa kos dari satu tempat. KosKito dibangun sebagai purwarupa sistem serupa dengan implementasi mandiri. Sistem ini menghubungkan dua pihak, yaitu pencari kos dan pemilik kos, melalui fitur pencarian terfilter, detail properti yang transparan, pengajuan sewa secara online, komunikasi chat, hingga dasbor pengelolaan bagi pemilik."),
  P("Secara akademis, proyek ini menjadi media penerapan dua mata kuliah sekaligus: **Analisis Perancangan Sistem** melalui analisis kebutuhan dan penyusunan diagram UML (use case, kelas, urutan, serta ERD), dan **Pemrograman Berorientasi Objek** melalui implementasi kode JavaScript yang mengandung prinsip abstraksi, encapsulation, inheritance, dan polymorphism. Sistem dibangun sebagai aplikasi web statis agar dapat dijalankan tanpa infrastruktur server, namun seluruh alur bisnis tetap didokumentasikan secara lengkap."),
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
    "Mengimplementasikan purwarupa web KosKito yang berfungsi penuh dan menguji fungsinya secara sistematis.",
    "Mendokumentasikan penerapan prinsip dan pola pemrograman berorientasi objek pada kode sumber."
  ]),
  H2("1.4  Manfaat"),
  P("**Manfaat akademis.** Dokumen ini menjadi bukti kemampuan mahasiswa dalam menganalisis, merancang, dan mengimplementasikan sistem informasi berbasis obyek secara utuh dari analisis hingga pengujian."),
  P("**Manfaat bagi pencari kos.** Mendapatkan informasi kos yang lengkap, terstandar, dan dapat dibandingkan serta mengajukan sewa tanpa proses tatap muka di tahap awal."),
  P("**Manfaat bagi pemilik kos.** Memperoleh kanal pemasaran digital untuk mempromosikan kamar, menerima pengajuan sewa, dan memantau okupansi properti."),
  P("**Manfaat pengembang.** Menyediakan purwarupa web yang bersih dan terstruktur sebagai dasar pengembangan lebih lanjut menuju aplikasi dengan basis data dan server sungguhan."),
  H2("1.5  Ruang Lingkup Sistem"),
  P("Ruang lingkup KosKito mencakup seluruh alur pengalaman pengguna di 19 halaman: beranda, pencarian (tampilan daftar dan peta), detail properti, pengajuan sewa lima langkah, chat, favorit dan perbandingan, autentikasi (masuk, daftar, peran, lupa sandi), dasbor penyewa, daftar booking, pengaturan, dasbor pemilik, halaman pemilik, serta halaman bantuan, syarat, dan privasi."),
  P("Yang **tidak** dicakup dalam purwarupa ini antara lain: transaksi pembayaran sungguhan, pengiriman email, unggah foto oleh pengguna, serta penyimpanan pada server. Seluruh data disimpan pada `localStorage` peramban dan seluruh transaksi diberi label simulasi."),
  H2("1.6  Metodologi Pengembangan"),
  P("Pengembangan menggunakan model pengembangan **prototipe** yang disesuaikan dengan kebutuhan tugas, yaitu:"),
  ...OL([
    "**Analisis** — mengumpulkan kebutuhan, mengidentifikasi aktor dan use case, menganalisis proses saat ini.",
    "**Perancangan** — menyusun arsitektur, ERD, diagram kelas, diagram urutan, alur proses, dan rancangan antarmuka.",
    "**Implementasi** — membangun 19 halaman HTML, 13 berkas CSS, dan 15 modul JavaScript (± 7.400 baris).",
    "**Pengujian** — black-box testing per fungsi, uji integrasi alur, uji tautan, dan uji responsivitas mobile."
  ]),
  H2("1.7  Gambaran Umum dan Teknologi"),
  P("KosKito adalah aplikasi web statis tanpa proses build. Teknologi yang digunakan beserta alasannya adalah sebagai berikut."),
  TBL(["Teknologi", "Peran", "Alasan Pemilihan"], [
    ["HTML5", "Struktur 19 halaman", "Standar web, cepat dijalankan di peramban mana pun"],
    ["CSS3 + Custom Properties", "Sistem desain (token warna, tipografi, komponen)", "Konsistensi visual dan pemeliharaan mudah"],
    ["JavaScript (ES5 strict)", "Logika setiap halaman dan inti aplikasi", "Berjalan langsung tanpa pustaka atau build step"],
    ["localStorage", "Penyimpanan state simulasi", "Mendemonstrasikan basis data sisi klien tanpa server"],
    ["Playwright + Chrome", "Pengujian otomatis", "Menguji alur nyata secara terulang (55 skenario)"]
  ], [22, 33, 45]),
  P("Gambar 3.1 pada Bab 3 memperlihatkan arsitektur lapisan yang memisahkan antarmuka, logika halaman, inti aplikasi, dan penyimpanan.")
);

/* ------------------------- BAB 2 ------------------------- */
add("P",
  H1("BAB 2  ANALISIS KEBUTUHAN SISTEM"),
  H2("2.1  Gambaran Umum Sistem"),
  P("KosKito adalah marketplace kos kosan yang melayani dua sisi pengguna. Sisi **pencari kos** mencari dan membandingkan kamar, menghubungi pemilik melalui chat, serta mengajukan sewa. Sisi **pemilik kos** mempromosikan properti, memantau performa, dan mengelola pengajuan yang masuk."),
  P("Fitur utama sistem meliputi: pencarian dengan filter kota, kampus, harga, durasi, dan fasilitas; perbandingan favorit; detail properti lengkap dengan galeri, tur virtual 360°, kamar, harga per durasi, aturan, dan ulasan; pengajuan sewa lima langkah dengan validasi; chat dengan balasan simulasi; notifikasi; dasbor penyewa; serta dasbor pemilik dengan grafik pendapatan dan okupansi."),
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
    ["1", "Pencarian", "Mencari kos berdasarkan kata kunci, kota, kampus, rentang harga, durasi, dan fasilitas; mengurutkan hasil; beralih tampilan grid/list/peta", "search.html"],
    ["2", "Detail properti", "Menampilkan galeri + lightbox, tur 360°, fasilitas, tipe kamar, harga per durasi, aturan, peta, ulasan, dan kos serupa", "property.html"],
    ["3", "Pengajuan sewa", "Memandu pengguna lima langkah (kamar, durasi, check-in & data diri, periksa, kirim) dengan validasi tiap langkah", "booking.html"],
    ["4", "Autentikasi", "Masuk, mendaftar, memilih peran, lupa kata sandi; menjaga sesi dan mengarahkan kembali ke halaman tujuan", "login/register/role/forgot"],
    ["5", "Favorit", "Menyimpan/menghapus kos, menampilkan daftar tersimpan, membandingkan 2–3 kos, mengosongkan daftar", "favorites.html"],
    ["6", "Chat", "Menampilkan daftar percakapan, mengirim pesan, menampilkan balasan simulasi pemilik", "chat.html"],
    ["7", "Dasbor penyewa", "Merangkum pengajuan, favorit, notifikasi, dan rekomendasi", "dashboard.html, bookings.html"],
    ["8", "Dasbor pemilik", "Statistik properti/kamar/pendapatan, grafik, daftar pengajuan dengan aksi terima/tolak, aktivitas", "owner-dashboard.html"],
    ["9", "Pengaturan", "Mengubah profil, kata sandi, notifikasi, dan preferensi pencarian", "settings.html"],
    ["10", "Konten statis", "Bantuan (FAQ), syarat & ketentuan, kebijakan privasi, halaman promosi pemilik", "help/terms/privacy/owner"]
  ], [6, 16, 55, 23]),
  H2("2.4  Kebutuhan Nonfungsional"),
  TBL(["No.", "Kebutuhan", "Kriteria"], [
    ["1", "Kinerja", "Halaman terbuka dalam hitungan detik; animasi halus tanpa memblokir interaksi"],
    ["2", "Kemudahan penggunaan", "Alur jelas berlabel bahasa Indonesia, maksimal tiga klik menuju pencarian"],
    ["3", "Responsivitas", "Tampilan optimal pada desktop, tablet, dan ponsel; navigasi bawah khusus mobile"],
    ["4", "Keamanan (simulasi)", "Validasi sisi klien, label transaksi simulasi, sesi hanya di peramban"],
    ["5", "Konsistensi data", "State favorit, booking, dan profil konsisten antar halaman melalui penyimpanan terpusat"],
    ["6", "Keterbacaan", "Kontras warna memadai, tipografi Inter/Plus Jakarta Sans, jarak baris longgar"],
    ["7", "Ketersediaan", "Dapat dijalankan tanpa server dan tanpa proses build; cukup membuka halaman"]
  ], [6, 24, 70]),
  H2("2.5  Identifikasi Aktor"),
  TBL(["Aktor", "Tipe", "Deskripsi"], [
    ["Tamu (belum masuk)", "Primer", "Menjelajahi situs, mencari dan melihat detail, tetapi harus masuk untuk mengajukan sewa, chat, dan favorit"],
    ["Pencari Kos", "Primer", "Pengguna terdaftar berperan pencari: mencari, menyimpan favorit, chat, dan mengajukan sewa"],
    ["Pemilik Kos", "Primer", "Pengguna terdaftar berperan pemilik: mengelola properti, memantau statistik, menerima/menolak pengajuan, membalas chat"],
    ["Sistem", "Pendukung", "Validasi otomatis, pembuatan ID booking, balasan chat simulasi, dan notifikasi"]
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
  ...imgBlock("usecase.png", "Gambar 2.1  Diagram Use Case Sistem KosKito", 1180, 780, "L", true)
);
add("P",
  H2("2.7  Deskripsi Use Case"),
  H3("UC-06  Ajukan Sewa Kamar"),
  P("**Aktor utama:** Pencari Kos.  **Pra-syarat:** Pengguna telah masuk akun; kamar tersedia."),
  P("**Alur normal:", { after: 40 }),
  ...OL([
    "Pengguna membuka halaman detail kos lalu menekan tombol Ajukan Sewa.",
    "Sistem menampilkan pengajuan sewa pada langkah 1 — pilih tipe kamar.",
    "Pengguna memilih kamar, lalu melanjutkan ke langkah 2 — durasi sewa.",
    "Pengguna memilih durasi, lalu mengisi langkah 3 — tanggal check-in dan data diri.",
    "Sistem memvalidasi data; bila valid, pengguna melanjutkan ke langkah 4 — periksa detail.",
    "Pengguna mencentang persetujuan dan mengirim pengajuan pada langkah 5.",
    "Sistem menyimpan pengajuan, membuat ID booking (mis. BK1001), dan menampilkan layar sukses."
  ]),
  P("**Alur alternatif:", { after: 40 }),
  ...UL([
    "Pengguna belum masuk akun — sistem menyimpan halaman tujuan (`rk_next`), mengarahkan ke halaman masuk, lalu kembali ke pengajuan setelah berhasil.",
    "Kamar penuh — sistem menampilkan kamar bertanda Penuh yang tidak dapat dipilih.",
    "Data belum valid — sistem menampilkan pesan error per-field dan langkah tidak berlanjut."
  ]),
  P("**Pasca-syarat:** Pengajuan tersimpan dengan status “Menunggu Konfirmasi” dan tampil pada halaman Booking Saya serta dasbor pemilik."),
  H3("UC-02  Cari & Filter Kos"),
  P("**Aktor utama:** Tamu, Pencari Kos.  **Pra-syarat:** Tidak ada."),
  P("**Alur normal:", { after: 40 }),
  ...OL([
    "Pengguna memasukkan kata kunci (kota, kampus, atau nama kos) pada pencarian beranda.",
    "Sistem menampilkan hasil pencarian dengan daftar kos yang sesuai.",
    "Pengguna menerapkan filter (harga, durasi, fasilitas, tipe) dan pengurutan (rating, harga).",
    "Sistem memperbarui daftar hasil secara langsung serta menampilkan jumlah temuan.",
    "Pengguna beralih ke tampilan peta untuk melihat sebaran lokasi kos.",
    "Pengguna membuka salah satu hasil untuk melihat detail."
  ]),
  P("**Pasca-syarat:** Kriteria pencarian tercatat pada URL sehingga dapat dibagikan atau dibuka kembali."),
  H3("UC-10  Terima / Tolak Pengajuan"),
  P("**Aktor utama:** Pemilik Kos.  **Pra-syarat:** Terdapat pengajuan berstatus Menunggu Konfirmasi."),
  P("**Alur normal:", { after: 40 }),
  ...OL([
    "Pemilik membuka dasbor pemilik lalu memeriksa daftar pengajuan terbaru.",
    "Sistem menampilkan data pemohon, kamar, durasi, dan total biaya.",
    "Pemilik menekan Terima atau Tolak pada pengajuan.",
    "Sistem memperbarui status pengajuan dan menampilkan aktivitas terbaru.",
    "Penyewa melihat perubahan status pada halaman Booking Saya."
  ]),
  P("**Pasca-syarat:** Status pengajuan berubah menjadi Disetujui atau Ditolak dan tersimpan pada penyimpanan lokal.")
);

/* ------------------------- BAB 3 ------------------------- */
add("P",
  H1("BAB 3  PERANCANGAN SISTEM"),
  H2("3.1  Arsitektur Sistem"),
  P("KosKito dirancang dengan arsitektur empat lapis yang memisahkan tanggung jawab sehingga mudah dikembangkan dan diuji."),
  ...imgBlock("arch.png", "Gambar 3.1  Arsitektur Sistem KosKito", 552, 908, "P"),
  P("**Lapisan antarmuka** terdiri dari 19 berkas HTML dan 13 berkas CSS yang menyajikan tampilan serta navigasi. **Lapisan logika halaman** berisi 13 modul JavaScript berbasis IIFE yang menangani render dan pengikatan peristiwa tiap halaman. **Lapisan inti** (`app.js`) menyediakan layanan bersama berupa penyimpanan, sesi pengguna, favorit, booking, toast, modal, dan pemformatan; sedangkan `data.js` menyediakan basis data simulasi. **Lapisan penyimpanan** mempertahankan state pengguna pada `localStorage` dan memuat 94 berkas gambar properti."),
  H2("3.2  Perancangan Data"),
  P("Model data logis sistem ditampilkan pada ERD berikut. Karena purwarupa tidak menggunakan basis data server, entitas dipetakan ke struktur data pada `data.js` (hanya baca) dan `localStorage` (baca/tulis)."),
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
    ["1", "index.html", "Beranda: pencarian, kos pilihan, kampus, promo, testimoni"],
    ["2", "search.html", "Hasil pencarian: filter, urutan, grid/list/peta"],
    ["3", "property.html", "Detail kos: galeri, tur 360°, kamar, ulasan, panel booking"],
    ["4", "booking.html", "Pengajuan sewa lima langkah"],
    ["5", "chat.html", "Daftar percakapan dan thread pesan"],
    ["6", "favorites.html", "Favorit dan perbandingan kos"],
    ["7", "login.html / register.html", "Masuk dan pendaftaran"],
    ["8", "role.html / forgot.html", "Pemilihan peran dan lupa kata sandi"],
    ["9", "dashboard.html / bookings.html", "Dasbor penyewa dan daftar status pengajuan"],
    ["10", "settings.html", "Profil, kata sandi, notifikasi, preferensi"],
    ["11", "owner.html / owner-dashboard.html", "Promosi pemilik serta statistik, pengajuan, dan aktivitas"],
    ["12", "help.html / terms.html / privacy.html", "Bantuan, syarat, dan privasi"]
  ], [6, 30, 64])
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
  note: "Seluruh data pada purwarupa ini bersifat simulasi."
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
    ["js/app.js", "629", "Inti: penyimpanan, sesi, UI bersama, header/footer"],
    ["js/data.js", "705", "Basis data simulasi 16 properti + aksesornya"],
    ["js/pages/*.js (13 modul)", "6.047", "Logika tiap halaman"],
    ["css/*.css (13 berkas)", "—", "Sistem desain dan gaya per halaman"],
    ["*.html (19 halaman)", "—", "Struktur antarmuka"],
    ["images/ (94 berkas)", "—", "Foto properti (Unsplash & Wikimedia Commons)"]
  ], [30, 18, 52]),
  P("**Kualitas kode.** Seluruh modul memakai mode ketat (`\"use strict\"`), penamaan konsisten (`camelCase`), penanganan galat pada penyimpanan (`try/catch`), validasi input pada setiap formulir, serta komentar pemisah bagian yang runtut. Kode diuji otomatis sehingga perubahan dapat diverifikasi ulang.")
);

/* ------------------------- BAB 5 ------------------------- */
add("P",
  H1("BAB 5  PENGUJIAN SISTEM"),
  H2("5.1  Strategi Pengujian"),
  P("Pengujian dilakukan dengan pendekatan black-box: sistem diperiksa dari perilaku keluaran tanpa melihat struktur internal. Tiga tingkat pengujian dijalankan:"),
  ...UL([
    "**Uji fungsional otomatis** — 55 skenario alur nyata dijalankan pada peramban Chrome (Playwright) mencakup pencarian, filter, favorit, wizard booking, autentikasi, chat, dasbor, dan antarmuka mobile.",
    "**Uji integrasi tautan** — seluruh tautan internal pada 19 halaman dikunjungi dan dipastikan merespons HTTP 200.",
    "**Uji responsivitas** — 19 halaman diuji pada lebar desktop dan ponsel untuk memastikan tidak ada galat konsol maupun overflow horizontal."
  ]),
  H2("5.2  Skenario dan Hasil Pengujian"),
  TBL(["No.", "Skenario", "Input", "Ekspektasi", "Hasil"], [
    ["1", "Pencarian dari beranda", "Kata kunci “Jakarta”", "Berpindah ke halaman hasil dengan kueri", "LULUS"],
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
    ["16", "Chat", "Kirim pertanyaan", "Balasan simulasi pemilik tiba", "LULUS"],
    ["17", "Aksi pemilik", "Terima pengajuan", "Status pengajuan berubah", "LULUS"],
    ["18", "Tampilan pencarian", "Tombol grid/list/peta", "16 penanda harga tampil di peta", "LULUS"],
    ["19", "Antarmuka mobile", "Burger, bottom nav, filter", "Menu dan sheet terbuka/tertutup", "LULUS"],
    ["20", "Integritas tautan", "Kunjungi 51 target internal", "Seluruhnya HTTP 200", "LULUS"],
    ["21", "Kebersihan render", "19 halaman × desktop & ponsel", "0 galat konsol/jaringan", "LULUS"],
    ["22", "Overflow horizontal", "16 halaman lebar 390 px", "Tidak ada gulir samping", "LULUS"]
  ], [5, 24, 26, 33, 12]),
  P("**Ringkasan hasil:** 55 skenario interaksi lulus (27 + 28), 51 tautan internal terverifikasi, 38 render halaman tanpa galat, dan nol overflow horizontal. Seluruh pengujian dapat dijalankan ulang melalui skrip pada folder `tools/qa`."),
  H2("5.3  Keterbatasan Purwarupa"),
  ...UL([
    "Penyimpanan berbasis peramban sehingga data tidak tersinkron antar perangkat.",
    "Tidak ada server, autentikasi sungguhan, maupun pengiriman email — semuanya disimulasikan.",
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
    "Implementasi KosKito berjalan pada 19 halaman dengan ± 7.400 baris JavaScript yang menerapkan abstraksi (`RK`, `RK_DATA`), encapsulation (IIFE dan objek repositori), polymorphism (fungsi format bersama), serta pewarisan prototype.",
    "Pengujian black-box membuktikan seluruh fungsi utama bekerja: 55 skenario lulus, 51 tautan valid, dan tidak ada galat render maupun overflow pada desktop maupun ponsel."
  ]),
  H2("6.2  Saran"),
  ...OL([
    "Mengganti penyimpanan lokal dengan basis data server (mis. PostgreSQL) dan API REST agar data tersinkron antarperangkat.",
    "Menambahkan autentikasi sungguhan dengan hash kata sandi dan token sesi.",
    "Menambahkan pembayaran daring terintegrasi serta unggah foto oleh pemilik kos.",
    "Mengembangkan pengujian regresi otomatis agar setiap perubahan kode dapat diverifikasi otomatis."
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
    ["/*.html (19)", "Halaman-halaman situs KosKito"],
    ["css/", "tokens.css, components.css + 11 CSS halaman"],
    ["js/app.js, js/data.js", "Inti aplikasi dan basis data simulasi"],
    ["js/pages/", "13 modul logika halaman"],
    ["images/", "94 berkas foto properti"],
    ["tools/qa/", "Skrip pengujian otomatis dan tangkapan layar"]
  ], [34, 66]),
  H2("Lampiran B  Tangkapan Layar Halaman"),
  P("Tangkapan layar berikut diambil pada tampilan desktop 1440 × 900 piksel.")
);
add("P",
  ...imgBlock(path.join(SHOTS, "index-html.png"), "Gambar B.1  Halaman Beranda", 1440, 900, "P"),
  ...imgBlock(path.join(SHOTS, "search-html.png"), "Gambar B.2  Halaman Pencarian", 1440, 900, "P"),
  ...imgBlock(path.join(SHOTS, "property-html.png"), "Gambar B.3  Halaman Detail Kos", 1440, 900, "P"),
  ...imgBlock(path.join(SHOTS, "booking-html.png"), "Gambar B.4  Halaman Pengajuan Sewa", 1440, 900, "P"),
  ...imgBlock(path.join(SHOTS, "dashboard-html.png"), "Gambar B.5  Dasbor Penyewa", 1440, 900, "P"),
  ...imgBlock(path.join(SHOTS, "owner-dashboard-html.png"), "Gambar B.6  Dasbor Pemilik Kos", 1440, 900, "P")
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
