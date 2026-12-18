/* ==========================================================================
   KosKito — Sample data
   Seluruh listing, harga, pemilik, ulasan, dan transaksi di file ini adalah
   data contoh. Bukan nyata.
   ========================================================================== */
(function () {
  "use strict";

  var facilities = [
    { id: "ac", label: "AC", icon: "snowflake" },
    { id: "wifi", label: "WiFi", icon: "wifi" },
    { id: "km-dalam", label: "Kamar Mandi Dalam", icon: "droplet" },
    { id: "km-luar", label: "Kamar Mandi Luar", icon: "shower" },
    { id: "parkir", label: "Parkir Motor", icon: "parking" },
    { id: "kasur", label: "Kasur", icon: "bed" },
    { id: "lemari", label: "Lemari", icon: "wardrobe" },
    { id: "meja", label: "Meja Belajar", icon: "lamp" },
    { id: "dapur", label: "Dapur Bersama", icon: "utensils" },
    { id: "laundry", label: "Laundry", icon: "laundry" },
    { id: "cctv", label: "CCTV 24 Jam", icon: "shield" },
    { id: "jemur", label: "Area Menjemur", icon: "sun" },
    { id: "tv", label: "TV Bersama", icon: "tv" },
    { id: "kulkas", label: "Kulkas Bersama", icon: "fridge" },
    { id: "air", label: "Air Minum", icon: "droplet" },
    { id: "gym", label: "Gym", icon: "dumbbell" }
  ];

  var rules = [
    { id: "24jam", label: "Akses 24 jam", icon: "clock" },
    { id: "karyawan", label: "Cocok untuk karyawan", icon: "briefcase" },
    { id: "pasutri", label: "Pasutri diizinkan", icon: "users" },
    { id: "tamu", label: "Tamu lawan jenis dilarang masuk kamar", icon: "user" },
    { id: "merokok", label: "Dilarang merokok di dalam kamar", icon: "shield" },
    { id: "hewan", label: "Tidak hewan peliharaan", icon: "heart" },
    { id: "tenggat", label: "Tenggat pembayaran tanggal 5", icon: "calendar" },
    { id: "penghuni", label: "Maksimal 1 penghuni per kamar", icon: "user" },
    { id: "dokumen", label: "Wajib KTP & surat keterangan", icon: "file-text" },
    { id: "keluarga", label: "Kunjungan keluarga sampai pukul 21.00", icon: "clock" }
  ];

  var periods = [
    { id: "daily", label: "Harian", short: "Hari", days: 1 },
    { id: "weekly", label: "Mingguan", short: "Minggu", days: 7 },
    { id: "monthly", label: "Bulanan", short: "Bulan", days: 30 },
    { id: "3months", label: "3 Bulan", short: "3 Bulan", days: 90 },
    { id: "6months", label: "6 Bulan", short: "6 Bulan", days: 180 },
    { id: "yearly", label: "Tahunan", short: "Tahun", days: 365 }
  ];

  /* Harga sewa berdasarkan durasi (diskon makin panjang) */
  function rentPrice(monthly, periodId) {
    var daily = monthly / 30;
    var round = function (n, step) { return Math.round(n / step) * step; };
    switch (periodId) {
      case "daily": return round(daily * 1.25, 5000);
      case "weekly": return round(daily * 7 * 1.1, 1000);
      case "3months": return round(monthly * 3 * 0.97, 5000);
      case "6months": return round(monthly * 6 * 0.94, 5000);
      case "yearly": return round(monthly * 12 * 0.9, 10000);
      default: return monthly;
    }
  }
  function periodOf(id) {
    for (var i = 0; i < periods.length; i++) if (periods[i].id === id) return periods[i];
    return periods[2];
  }

  var cities = [
    { id: "palembang", name: "Palembang", province: "Sumatera Selatan", image: "images/city-palembang.jpg", from: 500000 }
  ];

  /* Daerah utama Kota Palembang — seluruh 18 kecamatan resmi.
     Jumlah kos per daerah TIDAK disimpan sebagai konstanta: dihitung saat
     runtime dari array properties (lihat countByDistrict & subOf). */
  var areas = [
    { id: "alang-alang-lebar", name: "Alang-alang Lebar" },
    { id: "bukit-kecil", name: "Bukit Kecil" },
    { id: "gandus", name: "Gandus" },
    { id: "ilir-barat-i", name: "Ilir Barat I" },
    { id: "ilir-barat-ii", name: "Ilir Barat II" },
    { id: "ilir-timur-i", name: "Ilir Timur I" },
    { id: "ilir-timur-ii", name: "Ilir Timur II" },
    { id: "ilir-timur-iii", name: "Ilir Timur III" },
    { id: "jakabaring", name: "Jakabaring" },
    { id: "kalidoni", name: "Kalidoni" },
    { id: "kemuning", name: "Kemuning" },
    { id: "kertapati", name: "Kertapati" },
    { id: "plaju", name: "Plaju" },
    { id: "sako", name: "Sako" },
    { id: "seberang-ulu-i", name: "Seberang Ulu I" },
    { id: "seberang-ulu-ii", name: "Seberang Ulu II" },
    { id: "sematang-borang", name: "Sematang Borang" },
    { id: "sukarami", name: "Sukarami" }
  ];

  /* Titik pusat 18 kecamatan Kota Palembang — koordinat bulat hasil penelusuran
     batas administrasi (OSM/Nominatim) dan data pos Indonesia, dipakai fitur
     "lokasi terdekat" untuk menghitung jarak haversine antar-lokasi. */
  var districtCenters = {
    "Alang-alang Lebar": [-2.9394, 104.7000],
    "Bukit Kecil": [-2.9880, 104.7505],
    "Gandus": [-3.0081, 104.6732],
    "Ilir Barat I": [-2.9770, 104.7190],
    "Ilir Barat II": [-2.9985, 104.7441],
    "Ilir Timur I": [-2.9781, 104.7553],
    "Ilir Timur II": [-2.9659, 104.7777],
    "Ilir Timur III": [-2.9710, 104.7690],
    "Jakabaring": [-3.0210, 104.7840],
    "Kalidoni": [-2.9612, 104.8228],
    "Kemuning": [-2.9506, 104.7499],
    "Kertapati": [-3.0350, 104.7420],
    "Plaju": [-3.0050, 104.7960],
    "Sako": [-2.9242, 104.7898],
    "Seberang Ulu I": [-3.0139, 104.7719],
    "Seberang Ulu II": [-3.0041, 104.7984],
    "Sematang Borang": [-2.9418, 104.8211],
    "Sukarami": [-2.9380, 104.7400]
  };

  /* lat/lng = koordinat kampus nyata di Palembang (dibulatkan 4 desimal);
     x/y = proyeksi posisi itu ke kanvas peta, disbar sedikit agar label
     kampus yang berdekatan tidak tumpang tindih.
     Jumlah kos per kampus juga tidak disimpan: dihitung runtime dari
     properties (lihat countByCampus). */
  var campuses = [
    { id: "unsri", name: "UNSRI", full: "Universitas Sriwijaya", city: "Palembang", lat: -2.9864, lng: 104.7343, x: 45.2, y: 52.6 },
    { id: "polsri", name: "Polsri", full: "Politeknik Negeri Sriwijaya", city: "Palembang", lat: -2.9831, lng: 104.7330, x: 49.4, y: 49.4 },
    { id: "umpg", name: "UMPG", full: "Universitas PGRI Palembang", city: "Palembang", lat: -2.9949, lng: 104.7760, x: 55.6, y: 52.6 },
    { id: "ump", name: "UMP", full: "Universitas Muhammadiyah Palembang", city: "Palembang", lat: -2.9972, lng: 104.7783, x: 59.4, y: 55.4 },
    { id: "binadarma", name: "Bina Darma", full: "Universitas Bina Darma", city: "Palembang", lat: -2.9996, lng: 104.7702, x: 55.4, y: 57.4 },
    { id: "tridinanti", name: "Tridinanti", full: "STIE Tridinanti Palembang", city: "Palembang", lat: -2.9709, lng: 104.7461, x: 47.8, y: 47.0 },
    { id: "poltekkes", name: "Poltekkes", full: "Poltekkes Kemenkes Palembang", city: "Palembang", lat: -2.9683, lng: 104.7516, x: 52.2, y: 44.6 },
    { id: "ukmc", name: "UKMC", full: "Universitas Katolik Musi Charitas", city: "Palembang", lat: -2.9667, lng: 104.7659, x: 57.4, y: 49.0 }
  ];

  /* Saran pencarian lokasi (location autocomplete).
     Subjudul bertanda jumlah kos TIDAK ditulis di sini: dihitung saat dipakai
     lewat subOf() agar mengikuti data properties (lihat bawah file). */
  var suggestions = [
    { label: "Palembang, Sumatera Selatan", type: "city", icon: "map-pin", ref: "palembang" },
    { label: "Ilir Barat, Palembang", type: "area", icon: "map-pin" },
    { label: "UNSRI, Palembang", type: "campus", icon: "graduation", ref: "unsri" },
    { label: "Sukarami, Palembang", type: "area", icon: "map-pin" },
    { label: "Polsri, Palembang", type: "campus", icon: "graduation", ref: "polsri" },
    { label: "Ilir Timur, Palembang", type: "area", icon: "map-pin" },
    { label: "UMPG, Palembang", type: "campus", icon: "graduation", ref: "umpg" },
    { label: "Jakabaring, Palembang", type: "area", icon: "graduation" },
    { label: "Sako, Palembang", type: "area", icon: "map-pin" },
    { label: "UMP, Palembang", type: "campus", icon: "graduation", ref: "ump" },
    { label: "Kemuning, Palembang", type: "area", icon: "map-pin" },
    { label: "Bina Darma, Palembang", type: "campus", icon: "graduation", ref: "binadarma" },
    { label: "Plaju, Palembang", type: "area", icon: "map-pin" },
    { label: "Seberang Ulu, Palembang", type: "area", icon: "map-pin", ref: "palembang" },
    { label: "Tridinanti, Palembang", type: "campus", icon: "graduation", ref: "tridinanti" },
    { label: "Poltekkes, Palembang", type: "campus", icon: "graduation", ref: "poltekkes" },
    { label: "Jembatan Ampera", sub: "Landmark", type: "landmark", icon: "map-pin" },
    { label: "Jakabaring Sport City", sub: "Landmark", type: "landmark", icon: "map-pin" },
    { label: "Palembang Icon Mall", sub: "Belanja", type: "landmark", icon: "map-pin" },
    { label: "Stasiun Kertapati", sub: "Transportasi", type: "landmark", icon: "train" },
    { label: "Pasar Cinde", sub: "Pasar", type: "landmark", icon: "map-pin" },
    { label: "Bandara Sultan Mahmud Badaruddin II", sub: "Transportasi", type: "landmark", icon: "train" }
  ];

  function nearby(type, name, distance) { return { type: type, name: name, distance: distance }; }

  var properties = [
    {
      id: "green-residence",
      name: "Kost Green Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Merdeka No. 12, Sukajadi, Ilir Barat I, Palembang",
      category: "Campur", price: 1200000, priceMax: 1950000,
      rating: 4.7, reviews: 128, totalRooms: 24, availableRooms: 3,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "parkir", "kasur", "lemari", "meja", "laundry", "cctv"],
      rules: ["24jam", "tamu", "merokok", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,2 km"),
        nearby("kampus", "Poltekkes Palembang", "2,4 km"),
        nearby("transport", "Stasiun Kertapati", "3,1 km"),
        nearby("kuliner", "Pasar Cinde", "850 m"),
        nearby("belanja", "Palembang Icon Mall", "2,6 km")
      ],
      desc: "Kost berkonsep hijau dengan taman di halaman dan sirkulasi udara yang baik. Setiap kamar sudah dilengkapi AC, kasur nyaman, lemari, dan meja belajar. Cocok untuk mahasiswa maupun pekerja yang mencari tempat tinggal tenang di pusat kota Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0812-7788-1200", since: "2021", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1200000, available: 2, facilities: ["kasur", "lemari", "meja", "wifi"] },
        { id: "r2", name: "Kamar Deluxe AC", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1550000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1950000, available: 0, facilities: ["ac", "wifi", "kulkas", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 46, y: 58, campus: "unsri", daysAgo: 12,
      reviewList: [
        { name: "Rizky A.", rating: 5, date: "2026-10-28", text: "Kamar bersih, AC dingin, dan pemiliknya ramah banget. WiFi kencang untuk kuliah online." },
        { name: "Dinda P.", rating: 4.5, date: "2026-10-12", text: "Lokasi strategis ke kampus, cuma 5 menit jalan kaki. Parkir aman karena ada CCTV." },
        { name: "Bayu S.", rating: 4.5, date: "2026-09-30", text: "Dapur bersama rapi dan selalu ada air minum. Cocok buat yang suka masak sendiri." },
        { name: "Tio W.", rating: 3, date: "2026-09-18", text: "Water heater kamar saya sering tidak panas. Perbaikan lumayan lama padahal sudah dikabari." }
      ]
    },
    {
      id: "urban-living",
      name: "Kost Urban Living",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Radial No. 55, Ilir Barat II, Palembang",
      category: "Campur", price: 950000, priceMax: 1500000,
      rating: 4.5, reviews: 96, totalRooms: 18, availableRooms: 5,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["wifi", "parkir", "dapur", "kasur", "lemari", "meja", "jemur", "air"],
      rules: ["24jam", "karyawan", "merokok", "hewan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,8 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,3 km"),
        nearby("transport", "Terminal Karya Jaya", "1,5 km"),
        nearby("kuliner", "Pempek Cindo", "700 m"),
        nearby("belanja", "Palembang Square", "1,9 km")
      ],
      desc: "Kost modern bergaya urban dengan dapur bersama yang luas dan area coworking kecil di lantai satu. Beberapa kamar sudah menghadap taman belakang sehingga teduh dan sejuk sepanjang hari.",
      owner: { name: "Pak Hendra Nugraha", phone: "0857-2211-9080", since: "2020", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 950000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1250000, available: 2, facilities: ["wifi", "meja", "lemari", "kasur"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1500000, available: 0, facilities: ["ac", "wifi", "meja", "lemari"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 1100000 }, x: 58, y: 40, campus: "umpg", daysAgo: 5,
      reviewList: [
        { name: "Tari M.", rating: 5, date: "2026-11-02", text: "Dapurnya luas dan bersih, bisa masak tiap hari. Tetangga juga tenang." },
        { name: "Fajar N.", rating: 4, date: "2026-10-19", text: "Harga sesuai, WiFi stabil. Kekurangannya cuma kamar mandi luar kalau ramai." },
        { name: "Salsa R.", rating: 4.5, date: "2026-09-27", text: "Dekat banget ke warung pempek dan Terminal Karya Jaya. Pemilik cepat merespons chat." },
        { name: "Hendrik J.", rating: 2, date: "2026-09-15", text: "Dapur bersama sering berantakan dan kulkas selalu penuh. Kamar mandi luar antre tiap pagi." },
        { name: "Sari N.", rating: 2, date: "2026-10-07", text: "Kamar pengap tanpa jendela, jemuran di lantai basah terus. Bau lembap menyengat." }
      ]
    },
    {
      id: "premium-residence",
      name: "Kost Premium Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Demang Lebar Daun No. 8, Ilir Timur I, Palembang",
      category: "Putri", price: 2500000, priceMax: 3800000,
      rating: 4.9, reviews: 214, totalRooms: 32, availableRooms: 2,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "cctv", "laundry", "kulkas", "parkir", "kasur", "lemari", "meja", "gym"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "dokumen", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,4 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("transport", "Terminal Palembang", "3,2 km"),
        nearby("kuliner", "Nasi Ulam", "1,3 km"),
        nearby("belanja", "OPI Mall", "2,8 km")
      ],
      desc: "Kost eksklusif berlantai empat dengan keamanan akses kartu, gym kecil, dan ruang bersama ber-AC. Setiap kamar memiliki kamar mandi dalam, water heater, dan jendela besar dengan pemandangan kota.",
      owner: { name: "Ibu Ratna Kusuma", phone: "0811-9000-456", since: "2019", responseMins: 3, verified: true },
      rooms: [
        { id: "r1", name: "Deluxe Window", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2500000, available: 1, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r2", name: "Superior Balcony", size: "4 × 4,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3100000, available: 1, facilities: ["ac", "wifi", "km-dalam", "kulkas", "meja"] },
        { id: "r3", name: "Premium Suite", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3800000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "gym", "lemari"] }
      ],
      tag: "Premium", promo: null, x: 34, y: 66, campus: "unsri", daysAgo: 21,
      reviewList: [
        { name: "Nadia H.", rating: 5, date: "2026-11-05", text: "Sangat aman, akses pakai kartu. Kamar luas dan water heater panas terus." },
        { name: "Veronica S.", rating: 5, date: "2026-10-22", text: "Gym kecilnya bikin hemat langganan. Ke stasiun cuma 7 menit jalan kaki." },
        { name: "Ayu L.", rating: 4.5, date: "2026-10-08", text: "Bersih dan terawat. Laundry kiloan di bawah sangat membantu." },
        { name: "Aldini P.", rating: 3, date: "2026-09-14", text: "Kasur empuk tapi berbau tidak sedap. Selimut dan sprei jarang diganti." }
      ]
    },
    {
      id: "campus-corner",
      name: "Kost Campus Corner",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Sudirman No. 45, Ilir Barat I, Palembang",
      category: "Putra", price: 850000, priceMax: 1400000,
      rating: 4.4, reviews: 76, totalRooms: 15, availableRooms: 6,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["wifi", "parkir", "kasur", "lemari", "meja", "dapur", "air"],
      rules: ["24jam", "karyawan", "merokok", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "600 m"),
        nearby("kampus", "Universitas PGRI Palembang", "1,2 km"),
        nearby("transport", "Stasiun Palembang", "2,8 km"),
        nearby("kuliner", "Soto Bang Doel", "900 m"),
        nearby("belanja", "Transmart Palembang", "1,6 km")
      ],
      lang: "id",
      desc: "Kost putra dekat kampus dengan harga terjangkau. Setiap kamar sudah termasuk kasur, lemari, dan meja belajar. Area parkir motor luas dan terpasang lampu penerangan sepanjang halaman.",
      owner: { name: "Pak Yudi Pratama", phone: "0812-2030-7788", since: "2022", responseMins: 18, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 850000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Plus Meja", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1050000, available: 2, facilities: ["kasur", "lemari", "meja", "wifi"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1400000, available: 0, facilities: ["ac", "wifi", "meja", "lemari"] }
      ],
      tag: "Dekat Kampus", promo: { label: "Diskon 100rb", oldPrice: 950000 }, x: 62, y: 32, campus: "polsri", daysAgo: 3,
      reviewList: [
        { name: "Gilang P.", rating: 4.5, date: "2026-11-01", text: "Dekat ke Polsri, naik motor 3 menit. Parkir luas dan aman." },
        { name: "Reza F.", rating: 4, date: "2026-10-15", text: "Kamar simpel tapi lengkap. Meja belajarnya pas untuk skripsi." },
        { name: "Dimas A.", rating: 4.5, date: "2026-09-21", text: "Pemiliknya gampang diajak nego kalau bayar tepat waktu." },
        { name: "Ferry M.", rating: 3, date: "2026-09-19", text: "Kamar sempit dan pengap, jendela kecil. WiFi sering putus saat jam kuliah ramai." },
        { name: "Bagas D.", rating: 3, date: "2026-09-29", text: "Kamar mandi umum kotor dan tidak dibersihkan tiap hari. Lantai licin." }
      ]
    },
    {
      id: "harmoni-residence",
      name: "Kost Harmoni Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Jend. A. Yani No. 102, Kemuning, Palembang",
      category: "Campur", price: 1350000, priceMax: 2100000,
      rating: 4.6, reviews: 142, totalRooms: 26, availableRooms: 4,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "parkir", "laundry", "cctv", "kasur", "lemari", "meja"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "2,7 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,4 km"),
        nearby("transport", "Stasiun Kertapati", "1,1 km"),
        nearby("kuliner", "Pindang Tulang Bakar", "1,4 km"),
        nearby("belanja", "Palembang Icon Mall", "2,4 km")
      ],
      desc: "Kost premium di jantung Palembang dengan akses mudah ke jalan utama dan stasiun. Fasilitas lengkap termasuk laundry harian, ruang tamu ber-AC, dan penjagaan malam hari.",
      owner: { name: "Ibu Maya Anggraini", phone: "0813-5566-2211", since: "2018", responseMins: 6, verified: true },
      rooms: [
        { id: "r1", name: "Standard AC", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["ac", "wifi", "lemari", "meja"] },
        { id: "r2", name: "Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 2, facilities: ["ac", "wifi", "km-dalam", "kulkas", "lemari"] },
        { id: "r3", name: "Suite Corner", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 0, facilities: ["ac", "wifi", "kulkas", "gym", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 40, y: 48, campus: "binadarma", daysAgo: 9,
      reviewList: [
        { name: "Intan K.", rating: 4.5, date: "2026-10-30", text: "Bersih, ada penjaga malam, dan laundry harian sangat membantu." },
        { name: "Hendra W.", rating: 4.5, date: "2026-10-11", text: "Dekat Stasiun Kertapati, enak kalau pulang kampung." },
        { name: "Lukman S.", rating: 2, date: "2026-09-25", text: "Kamar menghadap jalan raya jadi berisik siang malam, sulit tidur siang. Parkir motor sempit." }
      ]
    },
    {
      id: "kusuma-asri",
      name: "Kost Kusuma Asri",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Sukarami No. 3, Sukarami, Palembang",
      category: "Putri", price: 750000, priceMax: 1250000,
      rating: 4.6, reviews: 88, totalRooms: 20, availableRooms: 7,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["wifi", "parkir", "dapur", "kasur", "lemari", "meja", "jemur", "cctv"],
      rules: ["24jam", "tamu", "merokok", "hewan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,3 km"),
        nearby("kampus", "Universitas Bina Darma", "2,2 km"),
        nearby("transport", "Terminal Karya Jaya", "2,9 km"),
        nearby("kuliner", "Martabak 88", "2,1 km"),
        nearby("belanja", "Palembang Square", "1,7 km")
      ],
      desc: "Kost putri yang asri dengan halaman penuh tanaman dan area menjemur di lantai dua. Suasana tenang, cocok untuk mahasiswi yang ingin belajar dengan nyaman.",
      owner: { name: "Ibu Endang Rahayu", phone: "0857-9911-3344", since: "2021", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 750000, available: 5, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Plus AC", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1050000, available: 2, facilities: ["ac", "wifi", "meja", "lemari"] },
        { id: "r3", name: "Kamar Sudut", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1250000, available: 0, facilities: ["ac", "wifi", "kulkas", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 52, y: 36, campus: "ump", daysAgo: 2,
      reviewList: [
        { name: "Melati S.", rating: 5, date: "2026-11-06", text: "Tenang dan bersih, ibu pemiliknya perhatian. Halamannya adem." },
        { name: "Nabila T.", rating: 4.5, date: "2026-10-18", text: "Dekat UMP, naik sepeda 5 menit. WiFi stabil untuk kelas daring." },
        { name: "Dewi C.", rating: 3, date: "2026-09-22", text: "Dinding kamar lembap dan ada jamur di sudut. Kipas angin lama sehingga kurang sejuk." }
      ]
    },
    {
      id: "taman-sari-loft",
      name: "Kost Taman Loft",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Bukit Besar No. 27, Bukit Kecil, Palembang",
      category: "Campur", price: 1750000, priceMax: 2600000,
      rating: 4.8, reviews: 119, totalRooms: 12, availableRooms: 1,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "dapur", "cctv", "kulkas", "kasur", "lemari", "meja"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "3,2 km"),
        nearby("transport", "Jembatan Ampera", "600 m"),
        nearby("transport", "Stasiun Kertapati", "1,4 km"),
        nearby("kuliner", "Pasar Cinde", "900 m"),
        nearby("belanja", "Palembang Icon Mall", "650 m")
      ],
      desc: "Loft dua lantai dengan langit-langit tinggi dan jendela besar menghadap jalan Bukit Besar. Desain interior hangat dengan material kayu, cocok untuk kamu yang mengapresiasi ruang bergaya.",
      owner: { name: "Pak Sangga Buana", phone: "0819-2244-6688", since: "2020", responseMins: 5, verified: true },
      rooms: [
        { id: "r1", name: "Loft Standard", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 1, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r2", name: "Loft Mezzanine", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 0, facilities: ["ac", "wifi", "kulkas", "km-dalam", "meja"] },
        { id: "r3", name: "Loft Terrace", size: "5 × 5 m", bed: "King 180 cm", bath: "Dalam", ac: true, price: 2600000, available: 0, facilities: ["ac", "wifi", "kulkas", "gym", "km-dalam", "lemari"] }
      ],
      tag: "Premium", promo: null, x: 44, y: 52, campus: "umpg", daysAgo: 16,
      reviewList: [
        { name: "Arta D.", rating: 5, date: "2026-10-27", text: "Desainnya keren, kamar luas dan tinggi. Jalan kaki ke Pasar Cinde 8 menit." },
        { name: "Kirana W.", rating: 4.5, date: "2026-10-04", text: "Sangat bersih, air panas lancar. Pemilik paham soal privasi penghuni." },
        { name: "Guntur B.", rating: 3, date: "2026-09-23", text: "Jarak ke kampus jauh, ongkos ojek besar tiap hari. Sinyal internet jelek." }
      ]
    },
    {
      id: "sudirman-suites",
      name: "Kost Sudirman Suites",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Veteran No. 55, Ilir Timur II, Palembang",
      category: "Campur", price: 3200000, priceMax: 4500000,
      rating: 4.9, reviews: 187, totalRooms: 28, availableRooms: 2,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "cctv", "laundry", "gym", "parkir", "kulkas", "kasur", "lemari", "meja"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "dokumen", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "8,2 km"),
        nearby("transport", "Stasiun Kertapati", "500 m"),
        nearby("transport", "Terminal Palembang", "750 m"),
        nearby("kuliner", "Pempek Cindo", "1,2 km"),
        nearby("belanja", "Palembang Icon Mall", "950 m")
      ],
      desc: "Kost kelas atas di kawasan Ilir Timur dengan pelayanan ala hotel: pembersihan kamar mingguan, resepsionis 24 jam, dan akses mudah ke Stasiun Kertapati. Semua kamar bebas rokok dan dilengkapi smart TV.",
      owner: { name: "PT Ruang Huni Nusantara", phone: "021-555-8080", since: "2017", responseMins: 2, verified: true },
      rooms: [
        { id: "r1", name: "Executive", size: "4 × 4,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 1, facilities: ["ac", "wifi", "km-dalam", "tv", "lemari", "meja"] },
        { id: "r2", name: "Executive Plus", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3900000, available: 1, facilities: ["ac", "wifi", "km-dalam", "tv", "kulkas", "meja"] },
        { id: "r3", name: "Sky Suite", size: "5 × 5,5 m", bed: "King 180 cm", bath: "Dalam", ac: true, price: 4500000, available: 0, facilities: ["ac", "wifi", "km-dalam", "tv", "kulkas", "gym", "lemari"] }
      ],
      tag: "Premium", promo: null, x: 50, y: 28, campus: "ukmc", daysAgo: 30,
      reviewList: [
        { name: "Michael T.", rating: 5, date: "2026-11-03", text: "Layanan hotel beneran. Bersih, cepat, dan sangat dekat ke stasiun." },
        { name: "Sekar Ayu", rating: 5, date: "2026-10-20", text: "Aman untuk perempuan, ada resepsionis 24 jam. Worth it untuk kerja di Sudirman." },
        { name: "Kevin O.", rating: 2, date: "2026-09-26", text: "Air panas mati terus, mandi pagi harus air dingin. WiFi putus putus." }
      ]
    },
    {
      id: "medan-park-view",
      name: "Kost Park View",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Merdeka No. 19, Sako, Palembang",
      category: "Campur", price: 1100000, priceMax: 1750000,
      rating: 4.5, reviews: 64, totalRooms: 16, availableRooms: 5,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["wifi", "parkir", "km-dalam", "dapur", "kasur", "lemari", "meja", "air"],
      rules: ["24jam", "karyawan", "merokok", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,3 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "4,1 km"),
        nearby("transport", "Terminal Palembang", "5,6 km"),
        nearby("kuliner", "Pindang Tulang Bakar", "3,2 km"),
        nearby("belanja", "OPI Mall", "2,8 km")
      ],
      desc: "Kost nyaman di kawasan Sako dengan taman kecil di halaman dan dapur bersama lengkap. Cocok untuk pekerja kantoran karena akses ke jalan utama sangat mudah.",
      owner: { name: "Pak Ronald Sihombing", phone: "0812-6677-8899", since: "2022", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1100000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar AC", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1450000, available: 2, facilities: ["ac", "wifi", "meja", "lemari"] },
        { id: "r3", name: "Kamar Keluarga", size: "4 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 0, facilities: ["ac", "wifi", "kulkas", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 100rb", oldPrice: 1200000 }, x: 66, y: 62, campus: "unsri", daysAgo: 7,
      reviewList: [
        { name: "Brata N.", rating: 4.5, date: "2026-10-25", text: "Halaman luas, parkir aman. Dapur bersamanya lengkap buat masak." },
        { name: "Mega S.", rating: 4.5, date: "2026-10-02", text: "Pemilik ramah dan cepat memperbaiki AC saat rusak." },
        { name: "Rangga P.", rating: 2, date: "2026-09-17", text: "AC kamar mati hampir seminggu sebelum diperbaiki. Sinyal di dalam kamar juga lemah." }
      ]
    },
    {
      id: "semarang-sentra",
      name: "Kost Sentra",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. HM. Attamimi No. 4, Kalidoni, Palembang",
      category: "Putra", price: 980000, priceMax: 1550000,
      rating: 4.6, reviews: 71, totalRooms: 19, availableRooms: 6,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["ac", "wifi", "parkir", "kasur", "lemari", "meja", "dapur", "cctv"],
      rules: ["24jam", "karyawan", "merokok", "penghuni", "dokumen"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,1 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,4 km"),
        nearby("transport", "Stasiun Kertapati", "4,2 km"),
        nearby("kuliner", "Nasi Ulam", "3,1 km"),
        nearby("belanja", "Ramayana Palembang", "2,5 km")
      ],
      desc: "Kost putra ber-AC dengan halaman parkir luas dan kantin kecil di lantai dasar. Beberapa kamar menghadap kolam ikan sehingga terasa sejuk saat sore.",
      owner: { name: "Pak Bambang Setiawan", phone: "0822-1199-4455", since: "2019", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 980000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar AC", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1300000, available: 2, facilities: ["ac", "wifi", "meja", "lemari"] },
        { id: "r3", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 0, facilities: ["ac", "wifi", "kulkas", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 38, y: 44, campus: "tridinanti", daysAgo: 6,
      reviewList: [
        { name: "Yoga P.", rating: 4.5, date: "2026-10-29", text: "Parkir luas, AC dingin. Ke Tridinanti cuma 10 menit naik motor." },
        { name: "Fikri H.", rating: 4.5, date: "2026-10-09", text: "Kamar bersih dan ada kantin di bawah, praktis sarapan." },
        { name: "Bayu K.", rating: 3, date: "2026-09-20", text: "Kantin di lantai dasar tutup cepat, susah cari makan malam. Kamar masih bau asap rokok." }
      ]
    },
    {
      id: "dipati-ukur-house",
      name: "Kost Ukur House",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Soekarno-Hatta No. 112, Gandus, Palembang",
      category: "Putri", price: 1450000, priceMax: 2050000,
      rating: 4.7, reviews: 103, totalRooms: 14, availableRooms: 3,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "parkir", "laundry", "kasur", "lemari", "meja", "kulkas"],
      rules: ["24jam", "karyawan", "merokok", "hewan", "tenggat"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "300 m"),
        nearby("kampus", "Universitas Sriwijaya", "2,1 km"),
        nearby("transport", "Stasiun Kertapati", "4,1 km"),
        nearby("kuliner", "Pempek Cindo", "1,2 km"),
        nearby("belanja", "OPI Mall", "1,8 km")
      ],
      desc: "Rumah kos dua lantai dengan taman dan area duduk di teras. Kamar-kamar ditata rapi dengan jendela besar, pencahayaan alami, dan kamar mandi dalam pada tipe tertentu.",
      owner: { name: "Ibu Lilis Herawati", phone: "0812-4455-1122", since: "2020", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Taman", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1450000, available: 2, facilities: ["wifi", "kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar AC Dalam", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1750000, available: 1, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r3", name: "Kamar Sudut Premium", size: "4 × 4,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2050000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 56, y: 40, campus: "poltekkes", daysAgo: 11,
      reviewList: [
        { name: "Winda K.", rating: 5, date: "2026-11-04", text: "Ke kampus jalan kaki 5 menit. Taman depannya enak buat ngerjain tugas." },
        { name: "Putri A.", rating: 4.5, date: "2026-10-16", text: "Kamar dapat cahaya matahari pagi. Laundry di sekitar juga gampang." },
        { name: "Mira H.", rating: 2, date: "2026-09-16", text: "Listrik kamar sering mati mendadak. Kamar mandi bocor kalau hujan deras." }
      ]
    },
    {
      id: "riau-indah",
      name: "Kost Riau Indah",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Riau No. 88, Ilir Timur I, Palembang",
      category: "Putra", price: 800000, priceMax: 1300000,
      rating: 4.3, reviews: 52, totalRooms: 22, availableRooms: 8,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["wifi", "parkir", "kasur", "lemari", "dapur", "jemur", "air"],
      rules: ["24jam", "karyawan", "merokok", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,1 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,4 km"),
        nearby("transport", "Terminal Palembang", "4,7 km"),
        nearby("kuliner", "Pasar Plaju", "1,5 km"),
        nearby("belanja", "OPI Mall", "2,3 km")
      ],
      desc: "Kost putra harga hemat dengan fasilitas dasar yang terawat. Halaman luas untuk parkir, area menjemur di atap, dan dapur bersama yang selalu tersedia gas LPG-nya.",
      owner: { name: "Pak Ahmad Fauzi", phone: "0813-7788-2200", since: "2023", responseMins: 22, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Hemat", size: "3 × 3 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 800000, available: 6, facilities: ["kasur", "lemari"] },
        { id: "r2", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1300000, available: 0, facilities: ["ac", "wifi", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 60, y: 54, campus: "unsri", daysAgo: 1,
      reviewList: [
        { name: "Ilham R.", rating: 4, date: "2026-11-05", text: "Harga paling bersaing di kawasan ini. Sederhana tapi bersih." },
        { name: "Doni K.", rating: 4.5, date: "2026-10-13", text: "Parkir lega dan pemiliknya gampang dihubungi." },
        { name: "Andri S.", rating: 2, date: "2026-10-30", text: "Harga memang murah, tapi kamar mandi luar sering kotor dan air panas mati. Komplain lambat direspon." },
        { name: "Rahmat H.", rating: 2, date: "2026-10-21", text: "Tidak ada CCTV dan pagar rendah, motor pernah hilang di parkiran." }
      ]
    },
    {
      id: "dago-terrace",
      name: "Kost Terrace",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Jakabaring No. 21, Seberang Ulu I, Palembang",
      category: "Campur", price: 2100000, priceMax: 3000000,
      rating: 4.8, reviews: 134, totalRooms: 11, availableRooms: 2,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "cctv", "laundry", "kulkas", "parkir", "kasur", "lemari", "meja", "gym"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "dokumen"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,6 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "5,2 km"),
        nearby("transport", "Stasiun Palembang", "5,3 km"),
        nearby("kuliner", "Martabak 88", "700 m"),
        nearby("belanja", "Palembang Square", "3,1 km")
      ],
      desc: "Kost eksklusif di kawasan Seberang Ulu dengan pemandangan kota dan area bersama ber-AC. Setiap kamar memiliki balkon kecil, dan ada gym komunal serta ruang kerja bersama.",
      owner: { name: "Ibu Sinta Mahendra", phone: "0812-2020-6677", since: "2019", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Terrace Standard", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 1, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r2", name: "Terrace Deluxe", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2600000, available: 1, facilities: ["ac", "wifi", "km-dalam", "kulkas", "meja"] },
        { id: "r3", name: "Sky Terrace", size: "5 × 5 m", bed: "King 180 cm", bath: "Dalam", ac: true, price: 3000000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "gym", "lemari"] }
      ],
      tag: "Premium", promo: null, x: 70, y: 34, campus: "polsri", daysAgo: 14,
      reviewList: [
        { name: "Reno A.", rating: 5, date: "2026-10-31", text: "Pemandangan malamnya luar biasa. Gym kecilnya bikin betah." },
        { name: "Clara D.", rating: 4.5, date: "2026-10-07", text: "Privasi terjaga, ada ruang kerja bersama yang nyaman." }
      ]
    },
    {
      id: "seturan-putri",
      name: "Kost Putri Ampera",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pasar Cinde No. 15, Seberang Ulu II, Palembang",
      category: "Putri", price: 1050000, priceMax: 1600000,
      rating: 4.7, reviews: 158, totalRooms: 25, availableRooms: 4,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["wifi", "parkir", "km-dalam", "dapur", "laundry", "cctv", "kasur", "lemari", "meja"],
      rules: ["24jam", "tamu", "merokok", "hewan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,8 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,4 km"),
        nearby("transport", "Terminal Karya Jaya", "1,6 km"),
        nearby("kuliner", "Martabak 88", "250 m"),
        nearby("belanja", "OPI Mall", "3,7 km")
      ],
      desc: "Kost putri favorit mahasiswi di kawasan Seberang Ulu. Keamanan 24 jam dengan CCTV, kamar mandi dalam pada semua tipe, dan dapur bersama yang selalu terjaga kebersihannya.",
      owner: { name: "Ibu Retno Palupi", phone: "0857-3311-9021", since: "2021", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1050000, available: 3, facilities: ["wifi", "kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar AC", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1350000, available: 1, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r3", name: "Kamar Sudut", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1600000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 78rb", oldPrice: 1128000 }, x: 54, y: 60, campus: "umpg", daysAgo: 4,
      reviewList: [
        { name: "Vania M.", rating: 5, date: "2026-11-06", text: "Aman banget, ibu pemilik tinggal di depan. Kamar mandi dalam semua." },
        { name: "Laras S.", rating: 4.5, date: "2026-10-21", text: "Dekat food court, malam tidak perlu jauh cari makan." },
        { name: "Alya F.", rating: 4.5, date: "2026-10-05", text: "CCTV di semua lorong. WiFi kuat untuk kelas daring." },
        { name: "Wulan S.", rating: 3, date: "2026-09-28", text: "Pemilik suka menagih denda telat bayar tanpa pemberitahuan. Kurang transparan." }
      ]
    },
    {
      id: "kemang-syariah",
      name: "Kost Syariah Kalidoni",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. Cindai Mato No. 64, Plaju, Palembang",
      category: "Putri", price: 1900000, priceMax: 2700000,
      rating: 4.6, reviews: 92, totalRooms: 17, availableRooms: 3,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["ac", "wifi", "km-dalam", "cctv", "parkir", "kulkas", "kasur", "lemari", "meja", "jemur"],
      rules: ["24jam", "tamu", "merokok", "hewan", "dokumen", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "7,4 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("transport", "Terminal Palembang", "2,8 km"),
        nearby("kuliner", "Pindang Tulang Bakar", "450 m"),
        nearby("belanja", "Pasar Cinde", "1,3 km")
      ],
      desc: "Kost putri bernuansa syariah dengan pengelolaan ketat soal kunjungan dan privasi. Kamar luas dengan jendela taman, area wudhu khusus, dan mushola kecil di lantai dasar.",
      owner: { name: "Ibu Nurul Fadhilah", phone: "0811-2233-7788", since: "2020", responseMins: 6, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Taman", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1900000, available: 2, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 1, facilities: ["ac", "wifi", "km-dalam", "kulkas", "lemari", "meja"] },
        { id: "r3", name: "Kamar Suite", size: "4,5 × 5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2700000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "gym", "lemari"] }
      ],
      tag: "Syariah", promo: null, x: 42, y: 72, campus: "unsri", daysAgo: 19,
      reviewList: [
        { name: "Hana Z.", rating: 5, date: "2026-10-28", text: "Nyaman dan tenang, aturan kunjungan jelas sehingga keluarga tenang." },
        { name: "Ratu P.", rating: 4.5, date: "2026-10-14", text: "Kamar luas, ada area wudhu. Bersih terawat tiap hari." },
        { name: "Fitri N.", rating: 3, date: "2026-09-24", text: "Lampu lorong mati beberapa hari baru diganti. Area wudhu kurang bersih saat sore." }
      ]
    },
    {
      id: "karang-aji",
      name: "Kost Griya Aji",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Dr. Rivai No. 7, Kertapati, Palembang",
      category: "Campur", price: 1250000, priceMax: 1800000,
      rating: 4.5, reviews: 69, totalRooms: 18, availableRooms: 5,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["ac", "wifi", "parkir", "dapur", "laundry", "kasur", "lemari", "meja", "cctv"],
      rules: ["24jam", "karyawan", "pasutri", "merokok", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,8 km"),
        nearby("kampus", "Universitas Bina Darma", "3,2 km"),
        nearby("transport", "Stasiun Kertapati", "2,4 km"),
        nearby("kuliner", "Soto Bang Doel", "1,1 km"),
        nearby("belanja", "Palembang Square", "2,0 km")
      ],
      desc: "Kost modern dua lantai di pusat Kota Palembang dengan ruang bersama ber-AC dan dapur pantry lengkap. Cocok untuk mahasiswa maupun pekerja yang menginginkan mobilitas tinggi.",
      owner: { name: "Pak Wisnu Wardana", phone: "0821-4455-9911", since: "2022", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1250000, available: 3, facilities: ["wifi", "kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar AC", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1550000, available: 2, facilities: ["ac", "wifi", "km-dalam", "lemari", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 0, facilities: ["ac", "wifi", "km-dalam", "kulkas", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 48, y: 46, campus: "ump", daysAgo: 8,
      reviewList: [
        { name: "Panji W.", rating: 4.5, date: "2026-10-24", text: "Ruang bersamanya enak buat ngerjain tugas bareng. AC dingin." },
        { name: "Sekar N.", rating: 4.5, date: "2026-10-01", text: "Dekat Soto Bang Doel, banyak makanan. Laundry kiloan tinggal 200 m." },
        { name: "Yusuf A.", rating: 2, date: "2026-10-28", text: "Pemilik lambat merespons keluhan. Kamar tidak sesuai foto, lebih sempit dan pengap." }
      ]
    },
    {
      id: "haikal",
      name: "Kost Haikal",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 79, Alang-alang Lebar, Palembang",
      category: "Campur", price: 3000000, priceMax: 3400000,
      rating: 4.7, reviews: 36, totalRooms: 14, availableRooms: 6,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "dapur", "ac", "gym"],
      rules: ["karyawan", "merokok", "pasutri", "hewan", "tenggat"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,3 km"),
        nearby("kampus", "Universitas Bina Darma", "1,7 km"),
        nearby("transport", "Terminal Karya Jaya", "2,6 km"),
        nearby("kuliner", "Pempek Cindo", "1000 m"),
        nearby("belanja", "Ramayana Palembang", "2,7 km")
      ],
      desc: "Kost tenang di Alang-alang Lebar dengan AC dan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0880-5884-5954", since: "2016", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 3200000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3400000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: { label: "Diskon 100rb", oldPrice: 3100000 }, x: 30, y: 53, campus: "binadarma", daysAgo: 28,
      reviewList: [
        { name: "Fitri S.", rating: 3, date: "2026-09-10", text: "Water heater sering tidak panas. Parkir kurang aman tanpa CCTV." },
        { name: "Tio W.", rating: 1.5, date: "2026-11-02", text: "Dapur bersama sering berantakan. Parkir kurang aman tanpa CCTV." },
        { name: "Yuni K.", rating: 3, date: "2026-11-15", text: "Kamar mandi luar antre tiap pagi. Kulkas bersama selalu penuh." }
      ]
    },
    {
      id: "an-pram",
      name: "Kost an Pram",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 14, Alang-alang Lebar, Palembang",
      category: "Campur", price: 2000000, priceMax: 2400000,
      rating: 4.9, reviews: 76, totalRooms: 8, availableRooms: 3,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "gym", "air", "parkir", "tv"],
      rules: ["hewan", "24jam", "karyawan", "merokok", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,9 km"),
        nearby("kampus", "Universitas Sriwijaya", "2,9 km"),
        nearby("transport", "Stasiun Kertapati", "3,9 km"),
        nearby("kuliner", "Pempek Lenjer", "1,2 km"),
        nearby("belanja", "Palembang Square", "1,4 km")
      ],
      desc: "Kost bersih di Alang-alang Lebar dengan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0848-4552-7760", since: "2017", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2200000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2400000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 100rb", oldPrice: 2100000 }, x: 59, y: 28, campus: "ump", daysAgo: 9,
      reviewList: [
        { name: "Andi K.", rating: 5, date: "2026-08-25", text: "Laundry kiloan tinggal beberapa langkah. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Akan perpanjang sewa tahun depan." },
        { name: "Sekar N.", rating: 4, date: "2026-11-24", text: "Laundry kiloan tinggal beberapa langkah. Halaman luas untuk parkir motor. Akan perpanjang sewa tahun depan." },
        { name: "Maya L.", rating: 2, date: "2026-08-09", text: "Kamar sempit dan pengap. Parkir kurang aman tanpa CCTV." }
      ]
    },
    {
      id: "ibu-yarmawati",
      name: "Kost Ibu Yarmawati",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 14, Alang-alang Lebar, Palembang",
      category: "Campur", price: 2500000, priceMax: 2900000,
      rating: 4.8, reviews: 20, totalRooms: 25, availableRooms: 8,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "gym", "tv", "dapur", "ac", "wifi"],
      rules: ["keluarga", "pasutri", "dokumen", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,1 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "4,9 km"),
        nearby("kuliner", "Pempek Cindo", "1,7 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,2 km")
      ],
      desc: "Kost asri di Alang-alang Lebar dengan AC dan WiFi serta lantai keramik baru. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0848-5953-4095", since: "2017", responseMins: 28, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2700000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2900000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 34, y: 46, campus: "umpg", daysAgo: 4,
      reviewList: [
        { name: "Tari M.", rating: 4, date: "2026-08-03", text: "Laundry kiloan tinggal beberapa langkah. Sinyal ponsel kuat di semua sudut kamar. Akan perpanjang sewa tahun depan." },
        { name: "Panji W.", rating: 4, date: "2026-09-19", text: "Pemilik ramah dan cepat merespons chat. Bersama teman satu kos juga nyaman." },
        { name: "Lina W.", rating: 3, date: "2026-10-22", text: "Kamar mandi luar antre tiap pagi. Tagihan listrik kadang tidak jelas." }
      ]
    },
    {
      id: "maska-co-living",
      name: "Kost Maska Co Living",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Mandi Api II No. 13, Alang-alang Lebar, Palembang",
      category: "Campur", price: 2000000, priceMax: 2350000,
      rating: 4.1, reviews: 137, totalRooms: 10, availableRooms: 5,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "tv", "parkir", "jemur"],
      rules: ["pasutri", "dokumen", "keluarga", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,1 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("kuliner", "Pasar Cinde", "2 km"),
        nearby("belanja", "Palembang Icon Mall", "3,4 km")
      ],
      desc: "Kost strategis di Alang-alang Lebar dengan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0818-5056-9098", since: "2020", responseMins: 24, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 2150000 }, x: 61, y: 28, campus: "ukmc", daysAgo: 1,
      reviewList: [
        { name: "Hendrik J.", rating: 5, date: "2026-10-24", text: "Lokasi dekat kampus, jalan kaki sebentar. Bersama teman satu kos juga nyaman. Cocok untuk mahasiswa dan pekerja." },
        { name: "Nadia H.", rating: 5, date: "2026-11-24", text: "Dapur bersama rapi dan bisa masak sendiri. Dekat warung makan dan minimarket." }
      ]
    },
    {
      id: "ikebana-tipe-a",
      name: "Kost Ikebana Tipe A",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 128, Alang-alang Lebar, Palembang",
      category: "Campur", price: 1500000, priceMax: 1850000,
      rating: 4.9, reviews: 139, totalRooms: 8, availableRooms: 3,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "ac", "laundry", "meja", "air", "parkir", "jemur"],
      rules: ["tamu", "24jam", "merokok", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,4 km"),
        nearby("kampus", "Universitas Bina Darma", "2,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,6 km"),
        nearby("kuliner", "Warung Tekwan", "600 m"),
        nearby("belanja", "Palembang Icon Mall", "1,9 km")
      ],
      desc: "Kost strategis di Alang-alang Lebar dengan AC dan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0822-2188-4674", since: "2022", responseMins: 28, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1700000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1850000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 100rb", oldPrice: 1600000 }, x: 65, y: 61, campus: "unsri", daysAgo: 5,
      reviewList: [
        { name: "Dinda P.", rating: 4.5, date: "2026-11-04", text: "Harga sesuai fasilitas yang didapat. Bersama teman satu kos juga nyaman." },
        { name: "Salsa R.", rating: 5, date: "2026-09-16", text: "Harga sesuai fasilitas yang didapat. Sinyal ponsel kuat di semua sudut kamar. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "ikebana-tipe-b",
      name: "Kost Ikebana Tipe B",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Mandi Api II No. 17, Alang-alang Lebar, Palembang",
      category: "Campur", price: 1000000, priceMax: 1750000,
      rating: 4.3, reviews: 85, totalRooms: 17, availableRooms: 7,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "jemur", "parkir"],
      rules: ["keluarga", "pasutri", "dokumen", "merokok"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,4 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "850 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,1 km"),
        nearby("kuliner", "Pempek Lenjer", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "3,8 km")
      ],
      desc: "Kost tenang di Alang-alang Lebar dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0852-5626-9652", since: "2021", responseMins: 23, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1400000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 35, y: 50, campus: "umpg", daysAgo: 2,
      reviewList: [
        { name: "Bayu S.", rating: 4, date: "2026-10-03", text: "Air panas lancar tiap pagi. Kamar sesuai foto, tidak ada kejutan. Cocok untuk mahasiswa dan pekerja." },
        { name: "Ayu N.", rating: 4, date: "2026-10-27", text: "Kamar bersih dan AC-nya dingin. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "palm",
      name: "Kost Palm",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Mandi Api II No. 130, Alang-alang Lebar, Palembang",
      category: "Campur", price: 1000000, priceMax: 1700000,
      rating: 4.6, reviews: 17, totalRooms: 26, availableRooms: 6,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "air", "ac", "kulkas", "laundry"],
      rules: ["karyawan", "tamu", "tenggat", "dokumen", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,8 km"),
        nearby("kampus", "Universitas Sriwijaya", "1 km"),
        nearby("transport", "Terminal Karya Jaya", "2,5 km"),
        nearby("kuliner", "Pempek Cindo", "1,3 km"),
        nearby("belanja", "Ramayana Palembang", "950 m")
      ],
      desc: "Kost tenang di Alang-alang Lebar dengan AC dan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0811-7897-6645", since: "2019", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1700000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 54, y: 37, campus: "ump", daysAgo: 17,
      reviewList: [
        { name: "Andi K.", rating: 4, date: "2026-09-01", text: "Harga sesuai fasilitas yang didapat. Kamar sesuai foto, tidak ada kejutan. Akan perpanjang sewa tahun depan." },
        { name: "Sekar N.", rating: 4, date: "2026-08-18", text: "Kamar bersih dan AC-nya dingin. Lokasi di Alang-alang Lebar memudahkan mobilitas sehari-hari. Recommended buat yang cari kos nyaman." },
        { name: "Ayu N.", rating: 4, date: "2026-10-28", text: "Parkir aman karena ada CCTV. Dekat warung makan dan minimarket. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "syariah-km-5",
      name: "Kost Syariah KM 5",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 130, Alang-alang Lebar, Palembang",
      category: "Campur", price: 1000000, priceMax: 1200000,
      rating: 4.2, reviews: 89, totalRooms: 20, availableRooms: 3,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "wifi", "cctv", "parkir", "ac"],
      rules: ["hewan", "penghuni", "merokok"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,7 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,3 km"),
        nearby("kuliner", "Warung Tekwan", "2 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,5 km")
      ],
      desc: "Kost modern di Alang-alang Lebar dengan AC dan WiFi serta lantai keramik baru. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0874-3589-6684", since: "2020", responseMins: 27, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1100000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Syariah", promo: null, x: 66, y: 46, campus: "umpg", daysAgo: 32,
      reviewList: [
        { name: "Lina W.", rating: 5, date: "2026-11-28", text: "Dapur bersama rapi dan bisa masak sendiri. Batas kunjungan jelas dan dijaga." },
        { name: "Sri M.", rating: 5, date: "2026-11-12", text: "Laundry kiloan tinggal beberapa langkah. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja." },
        { name: "Dinda P.", rating: 4.5, date: "2026-08-09", text: "Lokasi dekat kampus, jalan kaki sebentar. Keamanan 24 jam membuat tenang. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "hijau-daun",
      name: "Kost Hijau Daun",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Mandi Api II No. 97, Alang-alang Lebar, Palembang",
      category: "Campur", price: 500000, priceMax: 750000,
      rating: 4.1, reviews: 95, totalRooms: 20, availableRooms: 7,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "meja", "ac"],
      rules: ["hewan", "karyawan", "24jam"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "700 m"),
        nearby("kampus", "Universitas Sriwijaya", "600 m"),
        nearby("transport", "Stasiun Kertapati", "1,5 km"),
        nearby("kuliner", "Pasar Plaju", "1,7 km"),
        nearby("belanja", "Palembang Icon Mall", "3,5 km")
      ],
      desc: "Kost tenang di Alang-alang Lebar dengan AC dan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0890-9795-3445", since: "2017", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 750000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 38, y: 43, campus: "tridinanti", daysAgo: 31,
      reviewList: [
        { name: "Lina W.", rating: 4.5, date: "2026-11-16", text: "Harga sesuai fasilitas yang didapat. Listrik token tidak pernah bermasalah." },
        { name: "Bayu S.", rating: 3, date: "2026-08-06", text: "Kamar mandi luar antre tiap pagi. Perbaikan lumayan lama padahal sudah dikabari." }
      ]
    },
    {
      id: "rumah-him",
      name: "Kost Rumah Him",
      city: "Palembang", province: "Sumatera Selatan", district: "Alang-alang Lebar",
      address: "Jl. Kep. Gading No. 41, Alang-alang Lebar, Palembang",
      category: "Campur", price: 1500000, priceMax: 1850000,
      rating: 4.5, reviews: 116, totalRooms: 8, availableRooms: 4,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "air", "wifi", "dapur", "laundry", "tv", "parkir"],
      rules: ["pasutri", "dokumen", "hewan", "merokok"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,9 km"),
        nearby("kampus", "Universitas Bina Darma", "3,6 km"),
        nearby("transport", "Terminal Karya Jaya", "4,2 km"),
        nearby("kuliner", "Warung Tekwan", "1,7 km"),
        nearby("belanja", "Palembang Trade Center", "2,7 km")
      ],
      desc: "Kost asri di Alang-alang Lebar dengan WiFi serta kamar terang. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0843-4399-4966", since: "2018", responseMins: 16, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1700000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1850000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 46, y: 56, campus: "unsri", daysAgo: 40,
      reviewList: [
        { name: "Vina C.", rating: 4.5, date: "2026-08-19", text: "Kamar mandi dalam bersih dan tidak bau. Sinyal ponsel kuat di semua sudut kamar. Akan perpanjang sewa tahun depan." },
        { name: "Ayu N.", rating: 3, date: "2026-08-19", text: "Water heater sering tidak panas. Air panas mati berhari-hari." }
      ]
    },
    {
      id: "graha-bukit-syariah",
      name: "Kost Graha Bukit Syariah",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Radial No. 73, Bukit Kecil, Palembang",
      category: "Campur", price: 2500000, priceMax: 3300000,
      rating: 4.5, reviews: 21, totalRooms: 15, availableRooms: 3,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "kulkas", "gym", "parkir", "meja", "air"],
      rules: ["merokok", "karyawan", "penghuni", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "3,1 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2 km"),
        nearby("transport", "Terminal Karya Jaya", "4,3 km"),
        nearby("kuliner", "Pempek Lenjer", "1,4 km"),
        nearby("belanja", "Palembang Square", "800 m")
      ],
      desc: "Kost modern di Bukit Kecil dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0821-7409-2022", since: "2022", responseMins: 26, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2900000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Syariah", promo: null, x: 51, y: 48, campus: "tridinanti", daysAgo: 34,
      reviewList: [
        { name: "Salsa R.", rating: 4, date: "2026-10-15", text: "WiFi kencang, nyaman buat kuliah online. Halaman luas untuk parkir motor. Sudah dua bulan di sini, betah." },
        { name: "Fitri S.", rating: 4.5, date: "2026-09-01", text: "Kamar mandi dalam bersih dan tidak bau. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "vitria",
      name: "Kost Vitria",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Radial No. 49, Bukit Kecil, Palembang",
      category: "Campur", price: 1000000, priceMax: 1700000,
      rating: 4.2, reviews: 81, totalRooms: 21, availableRooms: 8,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "gym", "cctv", "parkir", "dapur"],
      rules: ["tenggat", "pasutri", "hewan", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,9 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "950 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,2 km"),
        nearby("kuliner", "Pempek Lenjer", "2 km"),
        nearby("belanja", "Palembang Trade Center", "3,4 km")
      ],
      desc: "Kost modern di Bukit Kecil dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0849-7126-9801", since: "2017", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1350000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1700000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 66, y: 31, campus: "ukmc", daysAgo: 1,
      reviewList: [
        { name: "Tari M.", rating: 4, date: "2026-09-26", text: "WiFi kencang, nyaman buat kuliah online. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." },
        { name: "Agus T.", rating: 4, date: "2026-10-03", text: "Lingkungan tenang, tetangga ramah. Batas kunjungan jelas dan dijaga. Sudah dua bulan di sini, betah." },
        { name: "Rizky A.", rating: 5, date: "2026-08-26", text: "Dapur bersama rapi dan bisa masak sendiri. Batas kunjungan jelas dan dijaga. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "tini",
      name: "Kost Tini",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Merdeka No. 147, Bukit Kecil, Palembang",
      category: "Campur", price: 2000000, priceMax: 2650000,
      rating: 4.3, reviews: 50, totalRooms: 8, availableRooms: 4,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "air", "parkir", "dapur", "meja", "ac", "tv"],
      rules: ["merokok", "24jam", "pasutri", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,8 km"),
        nearby("kampus", "Universitas Bina Darma", "650 m"),
        nearby("transport", "Stasiun Kertapati", "4,2 km"),
        nearby("kuliner", "Pempek Lenjer", "550 m"),
        nearby("belanja", "Palembang Icon Mall", "3 km")
      ],
      desc: "Kost nyaman di Bukit Kecil dengan AC dan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0884-3154-8256", since: "2023", responseMins: 27, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2650000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 150rb", oldPrice: 2150000 }, x: 40, y: 57, campus: "tridinanti", daysAgo: 11,
      reviewList: [
        { name: "Ayu N.", rating: 4, date: "2026-08-03", text: "Kamar mandi dalam bersih dan tidak bau. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja." },
        { name: "Bayu S.", rating: 4, date: "2026-10-05", text: "Kamar bersih dan AC-nya dingin. Batas kunjungan jelas dan dijaga. Recommended buat yang cari kos nyaman." },
        { name: "Lina W.", rating: 5, date: "2026-11-18", text: "Laundry kiloan tinggal beberapa langkah. Batas kunjungan jelas dan dijaga. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "ully-nasir",
      name: "Kost Ully Nasir",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Merdeka No. 51, Bukit Kecil, Palembang",
      category: "Campur", price: 3000000, priceMax: 3650000,
      rating: 4.6, reviews: 149, totalRooms: 28, availableRooms: 7,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "meja", "tv", "jemur"],
      rules: ["dokumen", "24jam", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "3,1 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3,5 km"),
        nearby("transport", "Stasiun Kertapati", "4 km"),
        nearby("kuliner", "Pasar Plaju", "650 m"),
        nearby("belanja", "Palembang Trade Center", "2 km")
      ],
      desc: "Kost strategis di Bukit Kecil dengan WiFi serta lantai keramik baru. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0817-9879-6538", since: "2017", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3350000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3650000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: { label: "Diskon 100rb", oldPrice: 3100000 }, x: 44, y: 50, campus: "polsri", daysAgo: 42,
      reviewList: [
        { name: "Tio W.", rating: 3, date: "2026-09-13", text: "Kamar tidak sesuai foto. Perbaikan lumayan lama padahal sudah dikabari." },
        { name: "Salsa R.", rating: 4, date: "2026-11-12", text: "Parkir aman karena ada CCTV. Bersama teman satu kos juga nyaman. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "arya",
      name: "Kost Arya",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Merdeka No. 1, Bukit Kecil, Palembang",
      category: "Campur", price: 1500000, priceMax: 2150000,
      rating: 4.4, reviews: 157, totalRooms: 25, availableRooms: 4,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "ac", "meja", "laundry"],
      rules: ["hewan", "pasutri", "karyawan", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "2,7 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "700 m"),
        nearby("transport", "Stasiun Kertapati", "3,7 km"),
        nearby("kuliner", "Warung Tekwan", "1 km"),
        nearby("belanja", "Palembang Icon Mall", "3,2 km")
      ],
      desc: "Kost strategis di Bukit Kecil dengan AC dan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0845-4012-7392", since: "2016", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1850000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2150000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 50, y: 46, campus: "polsri", daysAgo: 1,
      reviewList: [
        { name: "Rizky A.", rating: 5, date: "2026-09-19", text: "Dapur bersama rapi dan bisa masak sendiri. Sirkulasi udara baik sehingga kamar tidak pengap." },
        { name: "Hendra G.", rating: 4.5, date: "2026-09-06", text: "Harga sesuai fasilitas yang didapat. Keamanan 24 jam membuat tenang. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "bu-yanti",
      name: "Kost Bu Yanti",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Radial No. 10, Bukit Kecil, Palembang",
      category: "Campur", price: 3000000, priceMax: 3650000,
      rating: 4.1, reviews: 78, totalRooms: 7, availableRooms: 0,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "gym", "air", "cctv", "meja"],
      rules: ["hewan", "24jam", "tenggat", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,9 km"),
        nearby("kampus", "Universitas Bina Darma", "2,9 km"),
        nearby("transport", "Stasiun Kertapati", "4,9 km"),
        nearby("kuliner", "Pempek Cindo", "750 m"),
        nearby("belanja", "Palembang Trade Center", "2,7 km")
      ],
      desc: "Kost bersih di Bukit Kecil dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0849-7226-1684", since: "2021", responseMins: 6, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 3350000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3650000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 48, y: 27, campus: "umpg", daysAgo: 28,
      reviewList: [
        { name: "Ayu N.", rating: 4, date: "2026-08-21", text: "Kamar bersih dan AC-nya dingin. Sinyal ponsel kuat di semua sudut kamar." },
        { name: "Bayu S.", rating: 4, date: "2026-09-10", text: "Lingkungan tenang, tetangga ramah. Kamar sesuai foto, tidak ada kejutan. Recommended buat yang cari kos nyaman." },
        { name: "Yuni K.", rating: 5, date: "2026-10-10", text: "Harga sesuai fasilitas yang didapat. Keamanan 24 jam membuat tenang. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "icon-residence",
      name: "Kost Icon Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Radial No. 55, Bukit Kecil, Palembang",
      category: "Campur", price: 2500000, priceMax: 3200000,
      rating: 4.2, reviews: 113, totalRooms: 21, availableRooms: 4,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "tv", "ac", "dapur", "wifi"],
      rules: ["24jam", "dokumen", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,7 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3 km"),
        nearby("transport", "Stasiun Kertapati", "2,7 km"),
        nearby("kuliner", "Warung Tekwan", "750 m"),
        nearby("belanja", "Palembang Trade Center", "2,2 km")
      ],
      desc: "Kost tenang di Bukit Kecil dengan AC dan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0860-3516-2207", since: "2023", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2850000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 30, y: 28, campus: "binadarma", daysAgo: 7,
      reviewList: [
        { name: "Nadia H.", rating: 4, date: "2026-10-17", text: "Laundry kiloan tinggal beberapa langkah. Lokasi di Bukit Kecil memudahkan mobilitas sehari-hari." },
        { name: "Dimas P.", rating: 5, date: "2026-11-18", text: "Laundry kiloan tinggal beberapa langkah. Keamanan 24 jam membuat tenang." }
      ]
    },
    {
      id: "wisma-19",
      name: "Kost Wisma 19",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Merdeka No. 36, Bukit Kecil, Palembang",
      category: "Campur", price: 1500000, priceMax: 2100000,
      rating: 4.1, reviews: 135, totalRooms: 23, availableRooms: 5,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "gym", "meja"],
      rules: ["tenggat", "tamu", "pasutri", "24jam", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,7 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "900 m"),
        nearby("transport", "Terminal Karya Jaya", "2,4 km"),
        nearby("kuliner", "Pempek Cindo", "1,2 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,8 km")
      ],
      desc: "Kost nyaman di Bukit Kecil dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0821-7054-5597", since: "2023", responseMins: 17, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1800000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 60, y: 48, campus: "tridinanti", daysAgo: 8,
      reviewList: [
        { name: "Citra M.", rating: 4, date: "2026-11-21", text: "Parkir aman karena ada CCTV. Sirkulasi udara baik sehingga kamar tidak pengap." },
        { name: "Yusuf A.", rating: 4, date: "2026-08-26", text: "Dapur bersama rapi dan bisa masak sendiri. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "wiona",
      name: "Kost Wiona",
      city: "Palembang", province: "Sumatera Selatan", district: "Bukit Kecil",
      address: "Jl. Radial No. 91, Bukit Kecil, Palembang",
      category: "Campur", price: 1000000, priceMax: 1550000,
      rating: 4.6, reviews: 128, totalRooms: 23, availableRooms: 3,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "tv", "parkir", "gym", "air", "jemur", "kulkas", "ac"],
      rules: ["keluarga", "tenggat", "pasutri", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,8 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "800 m"),
        nearby("transport", "Stasiun Kertapati", "3,9 km"),
        nearby("kuliner", "Pempek Cindo", "850 m"),
        nearby("belanja", "Bukit Indah Plaza", "1,1 km")
      ],
      desc: "Kost asri di Bukit Kecil dengan AC dan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0891-5649-2868", since: "2016", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1300000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: null, x: 55, y: 56, campus: "polsri", daysAgo: 1,
      reviewList: [
        { name: "Ilham B.", rating: 2.5, date: "2026-09-25", text: "Dapur bersama sering berantakan. Parkir kurang aman tanpa CCTV. Tidak akan saya perpanjang." },
        { name: "Andi K.", rating: 1.5, date: "2026-08-17", text: "Kamar mandi luar antre tiap pagi. Tetangga sering berisik malam hari. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "annisah",
      name: "Kost Annisah",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Lettu Karim Kadir No. 43, Gandus, Palembang",
      category: "Campur", price: 2000000, priceMax: 2600000,
      rating: 4.6, reviews: 76, totalRooms: 11, availableRooms: 2,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "meja", "dapur", "tv"],
      rules: ["24jam", "merokok", "hewan", "penghuni"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,2 km"),
        nearby("kampus", "Universitas Bina Darma", "850 m"),
        nearby("transport", "Terminal Karya Jaya", "3,6 km"),
        nearby("kuliner", "Pasar Plaju", "950 m"),
        nearby("belanja", "Bukit Indah Plaza", "950 m")
      ],
      desc: "Kost strategis di Gandus dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Sofyan Hakim", phone: "0818-4794-5767", since: "2022", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2600000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 43, y: 57, campus: "binadarma", daysAgo: 34,
      reviewList: [
        { name: "Rizky A.", rating: 5, date: "2026-10-07", text: "Dapur bersama rapi dan bisa masak sendiri. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." },
        { name: "Sekar N.", rating: 4, date: "2026-09-18", text: "Lingkungan tenang, tetangga ramah. Sinyal ponsel kuat di semua sudut kamar." },
        { name: "Yusuf A.", rating: 4, date: "2026-10-07", text: "Parkir aman karena ada CCTV. Listrik token tidak pernah bermasalah." }
      ]
    },
    {
      id: "kimi-home",
      name: "Kost Kimi Home",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Tj. Bubuk No. 6, Gandus, Palembang",
      category: "Campur", price: 1000000, priceMax: 1400000,
      rating: 4.3, reviews: 37, totalRooms: 18, availableRooms: 1,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "wifi", "tv", "meja", "ac", "kulkas"],
      rules: ["keluarga", "karyawan", "dokumen", "hewan", "24jam"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,1 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "750 m"),
        nearby("transport", "Stasiun Kertapati", "1,6 km"),
        nearby("kuliner", "Pempek Cindo", "1,5 km"),
        nearby("belanja", "Palembang Trade Center", "850 m")
      ],
      desc: "Kost tenang di Gandus dengan AC dan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0884-2225-4152", since: "2022", responseMins: 9, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1200000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1400000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 1150000 }, x: 37, y: 55, campus: "unsri", daysAgo: 40,
      reviewList: [
        { name: "Ayu N.", rating: 4, date: "2026-08-19", text: "Harga sesuai fasilitas yang didapat. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Recommended buat yang cari kos nyaman." },
        { name: "Yuni K.", rating: 4, date: "2026-08-23", text: "WiFi kencang, nyaman buat kuliah online. Dekat warung makan dan minimarket. Nilai lima untuk keramahan pemilik." },
        { name: "Ilham B.", rating: 4.5, date: "2026-11-20", text: "Harga sesuai fasilitas yang didapat. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "gusmar",
      name: "Kost Gusmar",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Lettu Karim Kadir No. 132, Gandus, Palembang",
      category: "Campur", price: 500000, priceMax: 900000,
      rating: 4.7, reviews: 179, totalRooms: 21, availableRooms: 7,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "wifi", "gym", "laundry", "ac", "parkir"],
      rules: ["penghuni", "24jam", "pasutri", "keluarga", "hewan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,7 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,1 km"),
        nearby("transport", "Terminal Karya Jaya", "1,3 km"),
        nearby("kuliner", "Pasar Cinde", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "1,8 km")
      ],
      desc: "Kost strategis di Gandus dengan AC dan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0835-3946-7566", since: "2016", responseMins: 5, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 700000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 900000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 34, y: 58, campus: "unsri", daysAgo: 4,
      reviewList: [
        { name: "Hendrik J.", rating: 5, date: "2026-09-07", text: "Kamar bersih dan AC-nya dingin. Listrik token tidak pernah bermasalah. Nilai lima untuk keramahan pemilik." },
        { name: "Budi R.", rating: 4.5, date: "2026-09-18", text: "Lingkungan tenang, tetangga ramah. Listrik token tidak pernah bermasalah. Cocok untuk mahasiswa dan pekerja." },
        { name: "Maya L.", rating: 1.5, date: "2026-10-11", text: "Kamar mandi luar antre tiap pagi. Air panas mati berhari-hari." }
      ]
    },
    {
      id: "warnindra-kost",
      name: "Warnindra Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Lettu Karim Kadir No. 142, Gandus, Palembang",
      category: "Campur", price: 500000, priceMax: 1150000,
      rating: 4.5, reviews: 46, totalRooms: 22, availableRooms: 1,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "cctv", "parkir", "gym", "tv"],
      rules: ["dokumen", "hewan", "merokok", "keluarga", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "600 m"),
        nearby("kampus", "Universitas Bina Darma", "3,6 km"),
        nearby("transport", "Stasiun Kertapati", "1,5 km"),
        nearby("kuliner", "Pasar Cinde", "1,1 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,3 km")
      ],
      desc: "Kost nyaman di Gandus dengan AC dan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0841-3949-2377", since: "2020", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 850000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1150000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 28, y: 32, campus: "unsri", daysAgo: 37,
      reviewList: [
        { name: "Agus T.", rating: 5, date: "2026-11-03", text: "Kamar mandi dalam bersih dan tidak bau. Listrik token tidak pernah bermasalah." },
        { name: "Rizky A.", rating: 2.5, date: "2026-10-07", text: "Kamar sempit dan pengap. Air panas mati berhari-hari." },
        { name: "Dimas P.", rating: 2, date: "2026-09-21", text: "Water heater sering tidak panas. Suara bising dari jalan masuk ke kamar. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "yellow-hose",
      name: "Yellow Hose",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. PDAM No. 112, Gandus, Palembang",
      category: "Campur", price: 1500000, priceMax: 2300000,
      rating: 4.5, reviews: 127, totalRooms: 26, availableRooms: 4,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "tv", "parkir", "air", "laundry", "gym"],
      rules: ["dokumen", "tamu", "hewan", "keluarga", "merokok"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,4 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,6 km"),
        nearby("transport", "Terminal Karya Jaya", "2,7 km"),
        nearby("kuliner", "Warung Tekwan", "1,5 km"),
        nearby("belanja", "Palembang Icon Mall", "1,7 km")
      ],
      desc: "Kost nyaman di Gandus dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0858-5232-2361", since: "2021", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1900000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 100rb", oldPrice: 1600000 }, x: 61, y: 57, campus: "binadarma", daysAgo: 41,
      reviewList: [
        { name: "Riko A.", rating: 1.5, date: "2026-10-20", text: "Pemilik lambat merespons keluhan. Tagihan listrik kadang tidak jelas." },
        { name: "Maya L.", rating: 4, date: "2026-09-10", text: "Air panas lancar tiap pagi. Keamanan 24 jam membuat tenang." }
      ]
    },
    {
      id: "demang-kost",
      name: "Demang Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. PDAM No. 100, Gandus, Palembang",
      category: "Campur", price: 3000000, priceMax: 3550000,
      rating: 4.5, reviews: 145, totalRooms: 13, availableRooms: 5,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "meja", "wifi", "air"],
      rules: ["karyawan", "penghuni", "tenggat", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1000 m"),
        nearby("kampus", "Universitas PGRI Palembang", "1,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,2 km"),
        nearby("kuliner", "Warung Tekwan", "1,5 km"),
        nearby("belanja", "Palembang Square", "1,4 km")
      ],
      desc: "Kost tenang di Gandus dengan WiFi serta kamar terang. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0892-4127-8851", since: "2018", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 40, y: 29, campus: "tridinanti", daysAgo: 15,
      reviewList: [
        { name: "Rizky A.", rating: 5, date: "2026-10-03", text: "Lingkungan tenang, tetangga ramah. Dekat warung makan dan minimarket." },
        { name: "Riko A.", rating: 5, date: "2026-09-27", text: "Kamar bersih dan AC-nya dingin. Dekat warung makan dan minimarket." },
        { name: "Fajar N.", rating: 5, date: "2026-08-12", text: "Parkir aman karena ada CCTV. Sinyal ponsel kuat di semua sudut kamar." }
      ]
    },
    {
      id: "cuwan-house",
      name: "Cuwan House",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Tj. Bubuk No. 115, Gandus, Palembang",
      category: "Campur", price: 2000000, priceMax: 2450000,
      rating: 4.4, reviews: 110, totalRooms: 20, availableRooms: 4,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "wifi", "cctv", "jemur"],
      rules: ["penghuni", "keluarga", "hewan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,1 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,6 km"),
        nearby("kuliner", "Warung Tekwan", "1,3 km"),
        nearby("belanja", "Palembang Square", "900 m")
      ],
      desc: "Kost tenang di Gandus dengan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0823-9490-9928", since: "2020", responseMins: 19, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2450000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 2150000 }, x: 48, y: 31, campus: "polsri", daysAgo: 43,
      reviewList: [
        { name: "Bayu S.", rating: 4.5, date: "2026-09-26", text: "Kamar bersih dan AC-nya dingin. Bersama teman satu kos juga nyaman." },
        { name: "Budi R.", rating: 4, date: "2026-09-14", text: "Kamar bersih dan AC-nya dingin. Sirkulasi udara baik sehingga kamar tidak pengap." }
      ]
    },
    {
      id: "haji-berlian",
      name: "Kost Haji Berlian",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Lettu Karim Kadir No. 140, Gandus, Palembang",
      category: "Campur", price: 1500000, priceMax: 2200000,
      rating: 4.2, reviews: 109, totalRooms: 26, availableRooms: 6,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "laundry", "tv", "air", "gym", "dapur", "jemur"],
      rules: ["merokok", "tenggat", "dokumen", "pasutri", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,1 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,4 km"),
        nearby("transport", "Terminal Karya Jaya", "2,2 km"),
        nearby("kuliner", "Pasar Cinde", "700 m"),
        nearby("belanja", "Palembang Trade Center", "2,1 km")
      ],
      desc: "Kost asri di Gandus dengan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0877-4871-1264", since: "2022", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 32, y: 37, campus: "poltekkes", daysAgo: 23,
      reviewList: [
        { name: "Ayu N.", rating: 3, date: "2026-10-11", text: "Kamar sempit dan pengap. Tetangga sering berisik malam hari." },
        { name: "Agus T.", rating: 2.5, date: "2026-09-24", text: "Sering ada kecoa di kamar mandi. Parkir kurang aman tanpa CCTV. Semoga segera diperbaiki." },
        { name: "Ayu N.", rating: 4, date: "2026-09-03", text: "Kamar mandi dalam bersih dan tidak bau. Bersama teman satu kos juga nyaman. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "ana-kost",
      name: "Ana Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Gandus",
      address: "Jl. Lettu Karim Kadir No. 24, Gandus, Palembang",
      category: "Campur", price: 1500000, priceMax: 2000000,
      rating: 4.6, reviews: 35, totalRooms: 19, availableRooms: 4,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "meja", "parkir", "jemur", "ac", "kulkas"],
      rules: ["tamu", "pasutri", "penghuni"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,4 km"),
        nearby("kampus", "Universitas PGRI Palembang", "3,6 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,4 km"),
        nearby("kuliner", "Pasar Cinde", "1,4 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,1 km")
      ],
      desc: "Kost bersih di Gandus dengan AC dan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0835-4839-5174", since: "2022", responseMins: 24, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1750000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2000000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 1650000 }, x: 59, y: 34, campus: "poltekkes", daysAgo: 31,
      reviewList: [
        { name: "Sekar N.", rating: 4, date: "2026-10-07", text: "Dapur bersama rapi dan bisa masak sendiri. Lokasi di Gandus memudahkan mobilitas sehari-hari. Akan perpanjang sewa tahun depan." },
        { name: "Lina W.", rating: 4.5, date: "2026-09-15", text: "Laundry kiloan tinggal beberapa langkah. Kamar sesuai foto, tidak ada kejutan. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "aj-kost-homestay",
      name: "AJ Kost & Homestay",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Trikora No. 127, Ilir Barat I, Palembang",
      category: "Campur", price: 500000, priceMax: 850000,
      rating: 4.6, reviews: 173, totalRooms: 25, availableRooms: 6,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "wifi", "kulkas"],
      rules: ["tenggat", "karyawan", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "850 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,8 km"),
        nearby("kuliner", "Pasar Cinde", "550 m"),
        nearby("belanja", "Palembang Icon Mall", "3 km")
      ],
      desc: "Kost modern di Ilir Barat I dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0816-9033-1640", since: "2016", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 700000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 850000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 150rb", oldPrice: 650000 }, x: 48, y: 61, campus: "poltekkes", daysAgo: 38,
      reviewList: [
        { name: "Hendrik J.", rating: 5, date: "2026-08-11", text: "Parkir aman karena ada CCTV. Bersama teman satu kos juga nyaman. Recommended buat yang cari kos nyaman." },
        { name: "Lina W.", rating: 5, date: "2026-10-02", text: "Laundry kiloan tinggal beberapa langkah. Listrik token tidak pernah bermasalah. Sudah dua bulan di sini, betah." },
        { name: "Dinda P.", rating: 2, date: "2026-08-21", text: "Kamar mandi luar antre tiap pagi. Suara bising dari jalan masuk ke kamar." }
      ]
    },
    {
      id: "griya-safitri-syariah",
      name: "Kost Griya Safitri Syariah",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Trikora No. 48, Ilir Barat I, Palembang",
      category: "Campur", price: 1000000, priceMax: 1450000,
      rating: 4.5, reviews: 128, totalRooms: 6, availableRooms: 0,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "laundry", "parkir", "cctv", "air", "meja"],
      rules: ["pasutri", "dokumen", "tenggat"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,6 km"),
        nearby("kampus", "Universitas PGRI Palembang", "1,5 km"),
        nearby("transport", "Terminal Karya Jaya", "3,8 km"),
        nearby("kuliner", "Pasar Cinde", "1,3 km"),
        nearby("belanja", "Ramayana Palembang", "900 m")
      ],
      desc: "Kost modern di Ilir Barat I dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0840-3752-8102", since: "2023", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1250000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1450000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Syariah", promo: { label: "Diskon 200rb", oldPrice: 1200000 }, x: 69, y: 38, campus: "ump", daysAgo: 39,
      reviewList: [
        { name: "Nadia H.", rating: 3, date: "2026-08-24", text: "Sering ada kecoa di kamar mandi. Suara bising dari jalan masuk ke kamar." },
        { name: "Budi R.", rating: 5, date: "2026-11-22", text: "Laundry kiloan tinggal beberapa langkah. Keamanan 24 jam membuat tenang. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "exclusive-begoyour",
      name: "Kost Exclusive Begoyour",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Trikora No. 8, Ilir Barat I, Palembang",
      category: "Campur", price: 1500000, priceMax: 2050000,
      rating: 4.4, reviews: 124, totalRooms: 18, availableRooms: 6,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "air", "wifi", "dapur", "laundry", "kulkas", "gym"],
      rules: ["24jam", "karyawan", "dokumen", "merokok"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,2 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3,5 km"),
        nearby("transport", "Terminal Karya Jaya", "3 km"),
        nearby("kuliner", "Pasar Cinde", "950 m"),
        nearby("belanja", "Palembang Icon Mall", "1,2 km")
      ],
      desc: "Kost nyaman di Ilir Barat I dengan WiFi serta jendela lebar. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0816-5521-4806", since: "2023", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1800000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2050000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 66, y: 49, campus: "tridinanti", daysAgo: 41,
      reviewList: [
        { name: "Tari M.", rating: 2, date: "2026-09-24", text: "Kamar sempit dan pengap. Parkir kurang aman tanpa CCTV. Tidak akan saya perpanjang." },
        { name: "Reza F.", rating: 4, date: "2026-09-05", text: "Kamar luas dan selalu terawat. Keluhan cepat ditangani karena pengelola tinggal di lokasi." }
      ]
    },
    {
      id: "namari",
      name: "Kost Namari",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Demang Lebar Daun No. 3, Ilir Barat I, Palembang",
      category: "Campur", price: 2500000, priceMax: 3300000,
      rating: 4.3, reviews: 141, totalRooms: 18, availableRooms: 3,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "kulkas", "dapur"],
      rules: ["penghuni", "tamu", "24jam", "hewan", "dokumen"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,8 km"),
        nearby("kampus", "Universitas PGRI Palembang", "950 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Warung Tekwan", "1,8 km"),
        nearby("belanja", "Palembang Trade Center", "1,2 km")
      ],
      desc: "Kost bersih di Ilir Barat I dengan WiFi serta kamar terang. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0851-7271-8440", since: "2017", responseMins: 10, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2900000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 64, y: 43, campus: "unsri", daysAgo: 17,
      reviewList: [
        { name: "Vina C.", rating: 4, date: "2026-08-05", text: "Harga sesuai fasilitas yang didapat. Sirkulasi udara baik sehingga kamar tidak pengap. Nilai lima untuk keramahan pemilik." },
        { name: "Maya L.", rating: 5, date: "2026-10-25", text: "Lingkungan tenang, tetangga ramah. Bersama teman satu kos juga nyaman. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "rattanhaus-premium",
      name: "Kost Rattanhaus Premium",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Merdeka No. 130, Ilir Barat I, Palembang",
      category: "Campur", price: 3000000, priceMax: 3600000,
      rating: 4.8, reviews: 117, totalRooms: 13, availableRooms: 2,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "dapur", "wifi", "jemur", "kulkas", "gym", "air"],
      rules: ["tenggat", "merokok", "pasutri", "tamu", "penghuni"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,1 km"),
        nearby("kampus", "Universitas Bina Darma", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,9 km"),
        nearby("kuliner", "Pempek Lenjer", "550 m"),
        nearby("belanja", "Ramayana Palembang", "2,6 km")
      ],
      desc: "Kost tenang di Ilir Barat I dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0821-8282-3449", since: "2022", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3600000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 44, y: 43, campus: "poltekkes", daysAgo: 14,
      reviewList: [
        { name: "Dimas P.", rating: 4.5, date: "2026-11-21", text: "WiFi kencang, nyaman buat kuliah online. Dekat warung makan dan minimarket." },
        { name: "Vina C.", rating: 5, date: "2026-11-01", text: "WiFi kencang, nyaman buat kuliah online. Keamanan 24 jam membuat tenang." },
        { name: "Ayu N.", rating: 4.5, date: "2026-09-26", text: "Air panas lancar tiap pagi. Dekat warung makan dan minimarket. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "pondok-f21",
      name: "Kost Pondok F21",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Trikora No. 82, Ilir Barat I, Palembang",
      category: "Campur", price: 3000000, priceMax: 3800000,
      rating: 4.6, reviews: 58, totalRooms: 25, availableRooms: 5,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "ac", "wifi", "parkir"],
      rules: ["keluarga", "hewan", "tamu", "tenggat", "pasutri"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,8 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3,3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Pasar Cinde", "850 m"),
        nearby("belanja", "Bukit Indah Plaza", "2,7 km")
      ],
      desc: "Kost bersih di Ilir Barat I dengan AC dan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0850-8331-8736", since: "2020", responseMins: 22, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3400000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: null, x: 29, y: 54, campus: "ump", daysAgo: 5,
      reviewList: [
        { name: "Ayu N.", rating: 5, date: "2026-08-12", text: "WiFi kencang, nyaman buat kuliah online. Listrik token tidak pernah bermasalah." },
        { name: "Yuni K.", rating: 4, date: "2026-10-13", text: "WiFi kencang, nyaman buat kuliah online. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." },
        { name: "Nadia H.", rating: 3, date: "2026-08-03", text: "Water heater sering tidak panas. Kulkas bersama selalu penuh. Perlu pertimbangan lagi sebelum sewa." }
      ]
    },
    {
      id: "tiga-putri",
      name: "Kost Tiga Putri",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Trikora No. 18, Ilir Barat I, Palembang",
      category: "Putri", price: 2500000, priceMax: 2900000,
      rating: 4.3, reviews: 165, totalRooms: 13, availableRooms: 7,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "cctv", "ac", "air", "parkir"],
      rules: ["tenggat", "karyawan", "hewan", "merokok", "penghuni"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,9 km"),
        nearby("kampus", "Universitas PGRI Palembang", "800 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,4 km"),
        nearby("kuliner", "Pasar Plaju", "1,8 km"),
        nearby("belanja", "Bukit Indah Plaza", "850 m")
      ],
      desc: "Kost nyaman di Ilir Barat I dengan AC dan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0852-5977-4964", since: "2020", responseMins: 13, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2700000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2900000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 64, y: 59, campus: "ukmc", daysAgo: 39,
      reviewList: [
        { name: "Yusuf A.", rating: 5, date: "2026-11-09", text: "Dapur bersama rapi dan bisa masak sendiri. Listrik token tidak pernah bermasalah." },
        { name: "Rangga P.", rating: 4.5, date: "2026-11-11", text: "Parkir aman karena ada CCTV. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "ummi-kost",
      name: "Ummi Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat I",
      address: "Jl. Merdeka No. 101, Ilir Barat I, Palembang",
      category: "Campur", price: 2500000, priceMax: 3000000,
      rating: 4.2, reviews: 93, totalRooms: 12, availableRooms: 4,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "cctv", "kulkas", "parkir", "meja", "air", "jemur"],
      rules: ["keluarga", "tamu", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,9 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,6 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,1 km"),
        nearby("kuliner", "Pempek Cindo", "1,8 km"),
        nearby("belanja", "Palembang Icon Mall", "2,7 km")
      ],
      desc: "Kost nyaman di Ilir Barat I dengan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0827-8149-6383", since: "2022", responseMins: 23, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2750000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3000000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 42, y: 35, campus: "tridinanti", daysAgo: 12,
      reviewList: [
        { name: "Rangga P.", rating: 4.5, date: "2026-11-08", text: "Kamar bersih dan AC-nya dingin. Batas kunjungan jelas dan dijaga." },
        { name: "Ilham B.", rating: 3, date: "2026-10-07", text: "Dapur bersama sering berantakan. Suara bising dari jalan masuk ke kamar. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "unique",
      name: "Kost Unique",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 25, Ilir Barat II, Palembang",
      category: "Campur", price: 2500000, priceMax: 3150000,
      rating: 4.8, reviews: 54, totalRooms: 21, availableRooms: 1,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "gym", "meja", "dapur", "laundry"],
      rules: ["tenggat", "merokok", "karyawan"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,7 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "850 m"),
        nearby("transport", "Stasiun Kertapati", "3,7 km"),
        nearby("kuliner", "Warung Tekwan", "1,7 km"),
        nearby("belanja", "Palembang Icon Mall", "1,7 km")
      ],
      desc: "Kost modern di Ilir Barat II dengan WiFi serta jendela lebar. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Sofyan Hakim", phone: "0840-9570-9038", since: "2021", responseMins: 3, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3150000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 100rb", oldPrice: 2600000 }, x: 42, y: 47, campus: "polsri", daysAgo: 6,
      reviewList: [
        { name: "Reza F.", rating: 3, date: "2026-11-25", text: "Dapur bersama sering berantakan. Perbaikan lumayan lama padahal sudah dikabari." },
        { name: "Yusuf A.", rating: 5, date: "2026-11-12", text: "Laundry kiloan tinggal beberapa langkah. Lokasi di Ilir Barat II memudahkan mobilitas sehari-hari. Sudah dua bulan di sini, betah." },
        { name: "Citra M.", rating: 4.5, date: "2026-10-09", text: "Harga sesuai fasilitas yang didapat. Halaman luas untuk parkir motor. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "shabira-standart",
      name: "Kost Shabira Standart",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 7, Ilir Barat II, Palembang",
      category: "Campur", price: 500000, priceMax: 900000,
      rating: 4.3, reviews: 61, totalRooms: 24, availableRooms: 3,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "air", "cctv", "wifi", "laundry", "gym", "parkir"],
      rules: ["merokok", "dokumen", "keluarga", "tamu"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,6 km"),
        nearby("kampus", "Universitas PGRI Palembang", "2,2 km"),
        nearby("transport", "Terminal Karya Jaya", "3,4 km"),
        nearby("kuliner", "Pempek Cindo", "1,5 km"),
        nearby("belanja", "Bukit Indah Plaza", "2 km")
      ],
      desc: "Kost asri di Ilir Barat II dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0818-2051-1306", since: "2018", responseMins: 25, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 700000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 900000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 64, y: 35, campus: "ukmc", daysAgo: 17,
      reviewList: [
        { name: "Hendra G.", rating: 5, date: "2026-08-17", text: "Kamar mandi dalam bersih dan tidak bau. Keluhan cepat ditangani karena pengelola tinggal di lokasi." },
        { name: "Agus T.", rating: 3, date: "2026-08-10", text: "Dapur bersama sering berantakan. Kulkas bersama selalu penuh. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "putri-aliyah",
      name: "Kost Putri Aliyah",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 119, Ilir Barat II, Palembang",
      category: "Putri", price: 1500000, priceMax: 2250000,
      rating: 4.5, reviews: 30, totalRooms: 10, availableRooms: 5,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "kulkas", "air"],
      rules: ["merokok", "tenggat", "pasutri", "penghuni"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,5 km"),
        nearby("kampus", "Universitas PGRI Palembang", "1,1 km"),
        nearby("transport", "Stasiun Kertapati", "4,4 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Palembang Icon Mall", "800 m")
      ],
      desc: "Kost modern di Ilir Barat II dengan AC dan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0842-7448-8717", since: "2016", responseMins: 24, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1900000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 44, y: 52, campus: "polsri", daysAgo: 17,
      reviewList: [
        { name: "Andi K.", rating: 4, date: "2026-09-23", text: "Harga sesuai fasilitas yang didapat. Dekat warung makan dan minimarket. Recommended buat yang cari kos nyaman." },
        { name: "Ayu N.", rating: 5, date: "2026-11-10", text: "Kamar bersih dan AC-nya dingin. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "nirwana",
      name: "Kost Nirwana",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 76, Ilir Barat II, Palembang",
      category: "Campur", price: 500000, priceMax: 1100000,
      rating: 4.4, reviews: 21, totalRooms: 12, availableRooms: 5,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "gym", "laundry", "tv"],
      rules: ["dokumen", "hewan", "24jam"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "650 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,6 km"),
        nearby("transport", "Terminal Karya Jaya", "4,4 km"),
        nearby("kuliner", "Pempek Cindo", "2 km"),
        nearby("belanja", "Palembang Square", "2,4 km")
      ],
      desc: "Kost tenang di Ilir Barat II dengan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Marlina", phone: "0830-6293-5468", since: "2019", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 800000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1100000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 100rb", oldPrice: 600000 }, x: 31, y: 30, campus: "unsri", daysAgo: 28,
      reviewList: [
        { name: "Rizky A.", rating: 2.5, date: "2026-09-24", text: "Water heater sering tidak panas. Tagihan listrik kadang tidak jelas. Semoga segera diperbaiki." },
        { name: "Dinda P.", rating: 4.5, date: "2026-11-07", text: "Air panas lancar tiap pagi. Lokasi di Ilir Barat II memudahkan mobilitas sehari-hari." },
        { name: "Fitri S.", rating: 3, date: "2026-09-11", text: "Water heater sering tidak panas. Suara bising dari jalan masuk ke kamar. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "kasmarani-residence",
      name: "Kost Kasmarani Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Kemang Manis No. 70, Ilir Barat II, Palembang",
      category: "Campur", price: 2500000, priceMax: 3200000,
      rating: 4.9, reviews: 51, totalRooms: 11, availableRooms: 4,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "parkir", "tv", "meja", "air"],
      rules: ["keluarga", "24jam", "tamu", "penghuni", "karyawan"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,3 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "1,3 km"),
        nearby("kuliner", "Warung Tekwan", "950 m"),
        nearby("belanja", "Bukit Indah Plaza", "3,7 km")
      ],
      desc: "Kost tenang di Ilir Barat II dengan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0885-7302-6405", since: "2023", responseMins: 12, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 62, y: 33, campus: "ump", daysAgo: 44,
      reviewList: [
        { name: "Ilham B.", rating: 5, date: "2026-08-10", text: "Dapur bersama rapi dan bisa masak sendiri. Sinyal ponsel kuat di semua sudut kamar. Cocok untuk mahasiswa dan pekerja." },
        { name: "Maya L.", rating: 5, date: "2026-09-02", text: "Lokasi dekat kampus, jalan kaki sebentar. Dekat warung makan dan minimarket." }
      ]
    },
    {
      id: "ucang",
      name: "Kost Ucang",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Kemang Manis No. 135, Ilir Barat II, Palembang",
      category: "Campur", price: 1500000, priceMax: 2100000,
      rating: 4.1, reviews: 72, totalRooms: 29, availableRooms: 7,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "wifi", "air", "dapur", "kulkas"],
      rules: ["tenggat", "24jam", "keluarga"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,2 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "850 m"),
        nearby("transport", "Terminal Karya Jaya", "2,1 km"),
        nearby("kuliner", "Pempek Lenjer", "1,7 km"),
        nearby("belanja", "Ramayana Palembang", "3,8 km")
      ],
      desc: "Kost asri di Ilir Barat II dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0837-5691-3963", since: "2018", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1800000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 100rb", oldPrice: 1600000 }, x: 48, y: 46, campus: "ump", daysAgo: 43,
      reviewList: [
        { name: "Agus T.", rating: 4.5, date: "2026-08-05", text: "Pemilik ramah dan cepat merespons chat. Lokasi di Ilir Barat II memudahkan mobilitas sehari-hari. Recommended buat yang cari kos nyaman." },
        { name: "Yuni K.", rating: 3, date: "2026-10-23", text: "Kamar mandi luar antre tiap pagi. Perbaikan lumayan lama padahal sudah dikabari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "atap-putih",
      name: "Kost Atap Putih",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 59, Ilir Barat II, Palembang",
      category: "Campur", price: 2000000, priceMax: 2750000,
      rating: 4.8, reviews: 102, totalRooms: 15, availableRooms: 4,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "air", "parkir", "dapur"],
      rules: ["24jam", "dokumen", "hewan", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,8 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,7 km"),
        nearby("kuliner", "Pasar Plaju", "1,6 km"),
        nearby("belanja", "Palembang Icon Mall", "2,6 km")
      ],
      desc: "Kost strategis di Ilir Barat II dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0892-4020-2431", since: "2016", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2400000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2750000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 47, y: 58, campus: "ukmc", daysAgo: 40,
      reviewList: [
        { name: "Lina W.", rating: 2.5, date: "2026-11-15", text: "Kamar mandi luar antre tiap pagi. Parkir kurang aman tanpa CCTV." },
        { name: "Yuni K.", rating: 4.5, date: "2026-11-10", text: "WiFi kencang, nyaman buat kuliah online. Kamar sesuai foto, tidak ada kejutan. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "unsri-bukit",
      name: "Kost UNSRI Bukit",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 68, Ilir Barat II, Palembang",
      category: "Campur", price: 500000, priceMax: 1200000,
      rating: 4.8, reviews: 45, totalRooms: 27, availableRooms: 5,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "dapur", "ac", "tv", "cctv", "kulkas", "laundry", "meja"],
      rules: ["merokok", "hewan", "tenggat", "dokumen", "keluarga"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,4 km"),
        nearby("kuliner", "Pasar Plaju", "800 m"),
        nearby("belanja", "Ramayana Palembang", "1,3 km")
      ],
      desc: "Kost nyaman di Ilir Barat II dengan AC dan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0849-8905-7101", since: "2019", responseMins: 26, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 850000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1200000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 700000 }, x: 45, y: 64, campus: "binadarma", daysAgo: 3,
      reviewList: [
        { name: "Andi K.", rating: 3, date: "2026-10-24", text: "Pemilik lambat merespons keluhan. Parkir kurang aman tanpa CCTV." },
        { name: "Hendra G.", rating: 4.5, date: "2026-09-20", text: "Pemilik ramah dan cepat merespons chat. Keamanan 24 jam membuat tenang. Recommended buat yang cari kos nyaman." },
        { name: "Citra M.", rating: 1.5, date: "2026-08-04", text: "Kamar sempit dan pengap. Tagihan listrik kadang tidak jelas." }
      ]
    },
    {
      id: "dian-soediro",
      name: "Kos Dian Soediro",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Barat II",
      address: "Jl. Makrayu No. 135, Ilir Barat II, Palembang",
      category: "Campur", price: 1000000, priceMax: 1250000,
      rating: 4.5, reviews: 180, totalRooms: 14, availableRooms: 5,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "kulkas", "laundry", "cctv", "dapur", "parkir"],
      rules: ["pasutri", "keluarga", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,8 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,6 km"),
        nearby("transport", "Stasiun Kertapati", "1,9 km"),
        nearby("kuliner", "Pempek Lenjer", "400 m"),
        nearby("belanja", "Palembang Icon Mall", "3,5 km")
      ],
      desc: "Kost asri di Ilir Barat II dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0850-6628-8226", since: "2023", responseMins: 20, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1150000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1250000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: { label: "Diskon 200rb", oldPrice: 1200000 }, x: 36, y: 33, campus: "umpg", daysAgo: 28,
      reviewList: [
        { name: "Rangga P.", rating: 4, date: "2026-10-24", text: "Parkir aman karena ada CCTV. Keamanan 24 jam membuat tenang. Recommended buat yang cari kos nyaman." },
        { name: "Panji W.", rating: 3, date: "2026-11-12", text: "Pemilik lambat merespons keluhan. Perbaikan lumayan lama padahal sudah dikabari. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "hj-sumiati",
      name: "Kost Hj Sumiati",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Kamboja No. 23, Ilir Timur I, Palembang",
      category: "Campur", price: 2000000, priceMax: 2600000,
      rating: 4.3, reviews: 161, totalRooms: 22, availableRooms: 1,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "jemur", "laundry", "meja", "gym", "wifi"],
      rules: ["tenggat", "merokok", "hewan", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,6 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "550 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,9 km"),
        nearby("kuliner", "Pempek Cindo", "1,2 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,6 km")
      ],
      desc: "Kost nyaman di Ilir Timur I dengan WiFi serta kasur nyaman. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Lestari Ningsih", phone: "0852-1830-4756", since: "2020", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2600000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 200rb", oldPrice: 2200000 }, x: 31, y: 51, campus: "poltekkes", daysAgo: 13,
      reviewList: [
        { name: "Salsa R.", rating: 4, date: "2026-10-18", text: "Lingkungan tenang, tetangga ramah. Batas kunjungan jelas dan dijaga. Cocok untuk mahasiswa dan pekerja." },
        { name: "Agus T.", rating: 4.5, date: "2026-11-27", text: "WiFi kencang, nyaman buat kuliah online. Bersama teman satu kos juga nyaman." },
        { name: "Bayu S.", rating: 5, date: "2026-11-25", text: "Air panas lancar tiap pagi. Dekat warung makan dan minimarket." }
      ]
    },
    {
      id: "ocean",
      name: "Kost Ocean",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Kamboja No. 38, Ilir Timur I, Palembang",
      category: "Campur", price: 1500000, priceMax: 2150000,
      rating: 4.5, reviews: 136, totalRooms: 24, availableRooms: 2,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "parkir", "dapur", "meja", "jemur"],
      rules: ["penghuni", "karyawan", "hewan"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "3,5 km"),
        nearby("kampus", "Universitas Bina Darma", "1000 m"),
        nearby("transport", "Terminal Karya Jaya", "1,2 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Ramayana Palembang", "2 km")
      ],
      desc: "Kost asri di Ilir Timur I dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0853-4762-1591", since: "2019", responseMins: 19, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2150000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 72, y: 24, campus: "binadarma", daysAgo: 18,
      reviewList: [
        { name: "Yusuf A.", rating: 5, date: "2026-08-22", text: "Harga sesuai fasilitas yang didapat. Dekat warung makan dan minimarket." },
        { name: "Riko A.", rating: 4, date: "2026-10-17", text: "Harga sesuai fasilitas yang didapat. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." },
        { name: "Hendrik J.", rating: 3, date: "2026-08-17", text: "WiFi lemah, sering putus. Air panas mati berhari-hari. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "suwati",
      name: "Kost Suwati",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 47, Ilir Timur I, Palembang",
      category: "Campur", price: 2500000, priceMax: 3000000,
      rating: 4.2, reviews: 87, totalRooms: 23, availableRooms: 4,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "laundry", "kulkas", "meja"],
      rules: ["karyawan", "tamu", "merokok", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,8 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "650 m"),
        nearby("transport", "Stasiun Kertapati", "1,6 km"),
        nearby("kuliner", "Warung Tekwan", "1,3 km"),
        nearby("belanja", "Palembang Icon Mall", "3,3 km")
      ],
      desc: "Kost strategis di Ilir Timur I dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0893-4937-2872", since: "2022", responseMins: 11, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2750000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3000000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 200rb", oldPrice: 2700000 }, x: 44, y: 66, campus: "binadarma", daysAgo: 8,
      reviewList: [
        { name: "Dinda P.", rating: 5, date: "2026-08-09", text: "Lokasi dekat kampus, jalan kaki sebentar. Kamar sesuai foto, tidak ada kejutan. Sudah dua bulan di sini, betah." },
        { name: "Bayu S.", rating: 3, date: "2026-10-08", text: "Kamar mandi luar antre tiap pagi. Tetangga sering berisik malam hari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "setia",
      name: "Kost Setia",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 133, Ilir Timur I, Palembang",
      category: "Campur", price: 1500000, priceMax: 1750000,
      rating: 4.7, reviews: 143, totalRooms: 22, availableRooms: 7,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "cctv", "parkir", "kulkas", "jemur"],
      rules: ["merokok", "keluarga", "hewan", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,4 km"),
        nearby("kampus", "Universitas Bina Darma", "850 m"),
        nearby("transport", "Stasiun Kertapati", "4,1 km"),
        nearby("kuliner", "Warung Tekwan", "1,4 km"),
        nearby("belanja", "Palembang Trade Center", "1,5 km")
      ],
      desc: "Kost bersih di Ilir Timur I dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0876-3079-8508", since: "2021", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1650000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 34, y: 41, campus: "ukmc", daysAgo: 36,
      reviewList: [
        { name: "Sekar N.", rating: 1.5, date: "2026-08-19", text: "Dapur bersama sering berantakan. Tetangga sering berisik malam hari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Fitri S.", rating: 4, date: "2026-11-22", text: "Lingkungan tenang, tetangga ramah. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Cocok untuk mahasiswa dan pekerja." },
        { name: "Budi R.", rating: 4.5, date: "2026-09-24", text: "WiFi kencang, nyaman buat kuliah online. Keamanan 24 jam membuat tenang. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "dewi",
      name: "Kost Dewi",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 61, Ilir Timur I, Palembang",
      category: "Campur", price: 500000, priceMax: 1150000,
      rating: 4.8, reviews: 17, totalRooms: 14, availableRooms: 5,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "jemur", "wifi", "cctv", "air"],
      rules: ["tamu", "penghuni", "karyawan", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,6 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "2,2 km"),
        nearby("transport", "Stasiun Kertapati", "4,6 km"),
        nearby("kuliner", "Warung Tekwan", "600 m"),
        nearby("belanja", "Bukit Indah Plaza", "3 km")
      ],
      desc: "Kost nyaman di Ilir Timur I dengan WiFi serta jendela lebar. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0841-2705-5054", since: "2022", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 850000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1150000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 31, y: 63, campus: "unsri", daysAgo: 13,
      reviewList: [
        { name: "Tari M.", rating: 4, date: "2026-09-03", text: "Lingkungan tenang, tetangga ramah. Halaman luas untuk parkir motor." },
        { name: "Yuni K.", rating: 4, date: "2026-11-14", text: "Kamar mandi dalam bersih dan tidak bau. Bersama teman satu kos juga nyaman." },
        { name: "Citra M.", rating: 5, date: "2026-09-28", text: "WiFi kencang, nyaman buat kuliah online. Sinyal ponsel kuat di semua sudut kamar. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "my-ariodillah",
      name: "Kost My Ariodillah",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 150, Ilir Timur I, Palembang",
      category: "Campur", price: 3000000, priceMax: 3500000,
      rating: 4.5, reviews: 32, totalRooms: 22, availableRooms: 2,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "wifi", "tv", "jemur", "gym"],
      rules: ["hewan", "merokok", "penghuni", "keluarga", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,9 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,5 km"),
        nearby("transport", "Stasiun Kertapati", "2,5 km"),
        nearby("kuliner", "Warung Tekwan", "600 m"),
        nearby("belanja", "Palembang Square", "1,6 km")
      ],
      desc: "Kost tenang di Ilir Timur I dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0899-1637-4201", since: "2020", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 3250000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3500000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: { label: "Diskon 100rb", oldPrice: 3100000 }, x: 38, y: 41, campus: "umpg", daysAgo: 21,
      reviewList: [
        { name: "Rangga P.", rating: 3, date: "2026-09-01", text: "Dapur bersama sering berantakan. Tetangga sering berisik malam hari. Tidak akan saya perpanjang." },
        { name: "Rangga P.", rating: 4, date: "2026-08-17", text: "Laundry kiloan tinggal beberapa langkah. Keluhan cepat ditangani karena pengelola tinggal di lokasi." },
        { name: "Hendra G.", rating: 5, date: "2026-10-10", text: "Lingkungan tenang, tetangga ramah. Lokasi di Ilir Timur I memudahkan mobilitas sehari-hari. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "adel",
      name: "Kost Adel",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 115, Ilir Timur I, Palembang",
      category: "Campur", price: 3000000, priceMax: 3550000,
      rating: 4.3, reviews: 20, totalRooms: 16, availableRooms: 6,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "tv", "jemur", "laundry"],
      rules: ["pasutri", "tamu", "keluarga", "24jam"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,2 km"),
        nearby("kampus", "Universitas PGRI Palembang", "2,9 km"),
        nearby("transport", "Stasiun Kertapati", "2,7 km"),
        nearby("kuliner", "Pempek Lenjer", "1,6 km"),
        nearby("belanja", "Ramayana Palembang", "2,5 km")
      ],
      desc: "Kost bersih di Ilir Timur I dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Rudi Hartono", phone: "0854-6609-5801", since: "2019", responseMins: 30, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 3300000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3550000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 69, y: 25, campus: "polsri", daysAgo: 18,
      reviewList: [
        { name: "Andi K.", rating: 4, date: "2026-08-07", text: "Lingkungan tenang, tetangga ramah. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." },
        { name: "Fitri S.", rating: 1.5, date: "2026-11-02", text: "WiFi lemah, sering putus. Suara bising dari jalan masuk ke kamar. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "papama-ilir-exclusif",
      name: "Kost Papama Ilir Exclusif",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur I",
      address: "Jl. Jend. Sudirman No. 30, Ilir Timur I, Palembang",
      category: "Campur", price: 2000000, priceMax: 2500000,
      rating: 4.4, reviews: 12, totalRooms: 14, availableRooms: 3,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "kulkas", "jemur", "ac"],
      rules: ["hewan", "tamu", "24jam", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,7 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "750 m"),
        nearby("transport", "Stasiun Kertapati", "5 km"),
        nearby("kuliner", "Pasar Plaju", "1,8 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,8 km")
      ],
      desc: "Kost strategis di Ilir Timur I dengan AC dan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0890-6938-1658", since: "2020", responseMins: 16, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2250000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2500000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 67, y: 59, campus: "poltekkes", daysAgo: 15,
      reviewList: [
        { name: "Tio W.", rating: 5, date: "2026-11-04", text: "Laundry kiloan tinggal beberapa langkah. Keamanan 24 jam membuat tenang. Cocok untuk mahasiswa dan pekerja." },
        { name: "Fajar N.", rating: 5, date: "2026-08-02", text: "Harga sesuai fasilitas yang didapat. Bersama teman satu kos juga nyaman. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "168-bangau",
      name: "Kost 168 Bangau",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Sersan KKO Badarudin No. 67, Ilir Timur II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3300000,
      rating: 4.6, reviews: 172, totalRooms: 20, availableRooms: 5,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "ac", "air", "gym"],
      rules: ["keluarga", "pasutri", "merokok", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,6 km"),
        nearby("kampus", "Universitas Sriwijaya", "2,2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3 km"),
        nearby("kuliner", "Pasar Plaju", "1,6 km"),
        nearby("belanja", "Palembang Trade Center", "2,5 km")
      ],
      desc: "Kost nyaman di Ilir Timur II dengan AC dan WiFi serta lantai keramik baru. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0817-5907-9062", since: "2023", responseMins: 25, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 3150000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 100rb", oldPrice: 3100000 }, x: 64, y: 29, campus: "binadarma", daysAgo: 17,
      reviewList: [
        { name: "Dinda P.", rating: 5, date: "2026-11-25", text: "Kamar bersih dan AC-nya dingin. Listrik token tidak pernah bermasalah. Sudah dua bulan di sini, betah." },
        { name: "Bayu S.", rating: 3, date: "2026-08-10", text: "Pemilik lambat merespons keluhan. Air panas mati berhari-hari. Tidak akan saya perpanjang." },
        { name: "Hendra G.", rating: 5, date: "2026-10-09", text: "Air panas lancar tiap pagi. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "la-viola",
      name: "Kost La Viola",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Bambang Utoyo No. 33, Ilir Timur II, Palembang",
      category: "Campur", price: 2500000, priceMax: 2950000,
      rating: 4.7, reviews: 168, totalRooms: 10, availableRooms: 6,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "meja", "ac", "kulkas", "air", "parkir", "tv"],
      rules: ["24jam", "pasutri", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,2 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,4 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("kuliner", "Warung Tekwan", "1,7 km"),
        nearby("belanja", "Bukit Indah Plaza", "900 m")
      ],
      desc: "Kost strategis di Ilir Timur II dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0811-8358-9943", since: "2019", responseMins: 23, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2750000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2950000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 100rb", oldPrice: 2600000 }, x: 65, y: 36, campus: "unsri", daysAgo: 1,
      reviewList: [
        { name: "Bayu S.", rating: 2.5, date: "2026-09-10", text: "Kamar mandi luar antre tiap pagi. Perbaikan lumayan lama padahal sudah dikabari. Cukup kecewa dengan layanannya." },
        { name: "Dimas P.", rating: 4, date: "2026-09-09", text: "Harga sesuai fasilitas yang didapat. Kamar sesuai foto, tidak ada kejutan." }
      ]
    },
    {
      id: "tommy",
      name: "Kost Tommy",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Bambang Utoyo No. 17, Ilir Timur II, Palembang",
      category: "Campur", price: 500000, priceMax: 950000,
      rating: 4.8, reviews: 152, totalRooms: 17, availableRooms: 6,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "gym", "kulkas", "meja", "wifi"],
      rules: ["24jam", "pasutri", "hewan", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,3 km"),
        nearby("kampus", "Universitas PGRI Palembang", "2,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Pasar Plaju", "1,5 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,1 km")
      ],
      desc: "Kost tenang di Ilir Timur II dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0859-4451-9726", since: "2023", responseMins: 18, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 750000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 950000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 59, y: 31, campus: "ukmc", daysAgo: 36,
      reviewList: [
        { name: "Ilham B.", rating: 4, date: "2026-09-14", text: "Lingkungan tenang, tetangga ramah. Dekat warung makan dan minimarket. Recommended buat yang cari kos nyaman." },
        { name: "Hendrik J.", rating: 5, date: "2026-09-10", text: "WiFi kencang, nyaman buat kuliah online. Sinyal ponsel kuat di semua sudut kamar." },
        { name: "Budi R.", rating: 5, date: "2026-10-12", text: "Harga sesuai fasilitas yang didapat. Dekat warung makan dan minimarket. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "halim-living-ptc",
      name: "Kost Halim Living PTC",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Sersan KKO Badarudin No. 128, Ilir Timur II, Palembang",
      category: "Campur", price: 2000000, priceMax: 2300000,
      rating: 4.5, reviews: 88, totalRooms: 13, availableRooms: 4,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "meja", "wifi", "tv", "gym", "air", "cctv", "dapur"],
      rules: ["penghuni", "karyawan", "merokok"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,5 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,8 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2 km"),
        nearby("kuliner", "Pempek Lenjer", "1,1 km"),
        nearby("belanja", "Ramayana Palembang", "2,7 km")
      ],
      desc: "Kost bersih di Ilir Timur II dengan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0888-2430-8086", since: "2023", responseMins: 27, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2150000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 60, y: 36, campus: "unsri", daysAgo: 39,
      reviewList: [
        { name: "Dimas P.", rating: 4, date: "2026-08-12", text: "Dapur bersama rapi dan bisa masak sendiri. Halaman luas untuk parkir motor. Akan perpanjang sewa tahun depan." },
        { name: "Panji W.", rating: 4.5, date: "2026-10-22", text: "Kamar bersih dan AC-nya dingin. Lokasi di Ilir Timur II memudahkan mobilitas sehari-hari. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "lotte-residence",
      name: "Kost Lotte Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Bambang Utoyo No. 92, Ilir Timur II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3550000,
      rating: 4.6, reviews: 57, totalRooms: 22, availableRooms: 7,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "parkir", "cctv", "kulkas"],
      rules: ["merokok", "keluarga", "pasutri", "24jam", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,2 km"),
        nearby("kampus", "Universitas PGRI Palembang", "2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,4 km"),
        nearby("kuliner", "Pasar Plaju", "450 m"),
        nearby("belanja", "Ramayana Palembang", "1,6 km")
      ],
      desc: "Kost bersih di Ilir Timur II dengan AC dan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0847-8121-6941", since: "2022", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 3300000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 51, y: 57, campus: "unsri", daysAgo: 20,
      reviewList: [
        { name: "Dimas P.", rating: 5, date: "2026-09-14", text: "WiFi kencang, nyaman buat kuliah online. Bersama teman satu kos juga nyaman. Recommended buat yang cari kos nyaman." },
        { name: "Yuni K.", rating: 4.5, date: "2026-09-12", text: "Kamar mandi dalam bersih dan tidak bau. Batas kunjungan jelas dan dijaga. Recommended buat yang cari kos nyaman." },
        { name: "Andi K.", rating: 4.5, date: "2026-08-20", text: "Dapur bersama rapi dan bisa masak sendiri. Keamanan 24 jam membuat tenang. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "puspa-gemilang",
      name: "Kost Puspa Gemilang",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Sersan KKO Badarudin No. 1, Ilir Timur II, Palembang",
      category: "Campur", price: 2500000, priceMax: 3000000,
      rating: 4.4, reviews: 28, totalRooms: 12, availableRooms: 4,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "cctv", "wifi", "parkir"],
      rules: ["merokok", "hewan", "dokumen"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "3,2 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "5 km"),
        nearby("kuliner", "Warung Tekwan", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "850 m")
      ],
      desc: "Kost tenang di Ilir Timur II dengan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0871-4599-7705", since: "2017", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2750000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3000000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 71, y: 48, campus: "umpg", daysAgo: 45,
      reviewList: [
        { name: "Hendra G.", rating: 4, date: "2026-09-18", text: "Air panas lancar tiap pagi. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." },
        { name: "Vina C.", rating: 1.5, date: "2026-08-07", text: "WiFi lemah, sering putus. Suara bising dari jalan masuk ke kamar. Tidak akan saya perpanjang." },
        { name: "Vina C.", rating: 4, date: "2026-11-11", text: "Dapur bersama rapi dan bisa masak sendiri. Lokasi di Ilir Timur II memudahkan mobilitas sehari-hari." }
      ]
    },
    {
      id: "bli",
      name: "Kost Bli",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Bambang Utoyo No. 143, Ilir Timur II, Palembang",
      category: "Campur", price: 1000000, priceMax: 1800000,
      rating: 4.7, reviews: 168, totalRooms: 23, availableRooms: 6,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "jemur", "cctv", "parkir"],
      rules: ["tamu", "keluarga", "tenggat", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,6 km"),
        nearby("kampus", "Universitas Bina Darma", "2,3 km"),
        nearby("transport", "Terminal Karya Jaya", "1,8 km"),
        nearby("kuliner", "Pasar Plaju", "1,5 km"),
        nearby("belanja", "Ramayana Palembang", "2,1 km")
      ],
      desc: "Kost asri di Ilir Timur II dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0891-6044-8702", since: "2018", responseMins: 17, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1400000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 55, y: 39, campus: "ukmc", daysAgo: 24,
      reviewList: [
        { name: "Fajar N.", rating: 4.5, date: "2026-09-05", text: "Kamar mandi dalam bersih dan tidak bau. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." },
        { name: "Citra M.", rating: 3, date: "2026-08-03", text: "Dapur bersama sering berantakan. Kulkas bersama selalu penuh." },
        { name: "Ilham B.", rating: 4.5, date: "2026-08-09", text: "Pemilik ramah dan cepat merespons chat. Lokasi di Ilir Timur II memudahkan mobilitas sehari-hari. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "amira",
      name: "Kost Amira",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Sersan KKO Badarudin No. 112, Ilir Timur II, Palembang",
      category: "Campur", price: 2500000, priceMax: 3200000,
      rating: 4.2, reviews: 179, totalRooms: 17, availableRooms: 6,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "gym", "wifi", "air", "dapur", "cctv", "ac"],
      rules: ["karyawan", "merokok", "hewan", "keluarga", "pasutri"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "3,1 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,6 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,5 km"),
        nearby("kuliner", "Pasar Plaju", "650 m"),
        nearby("belanja", "Bukit Indah Plaza", "2,6 km")
      ],
      desc: "Kost nyaman di Ilir Timur II dengan AC dan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0872-3829-8199", since: "2019", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2850000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 31, y: 55, campus: "binadarma", daysAgo: 36,
      reviewList: [
        { name: "Tio W.", rating: 4, date: "2026-10-12", text: "WiFi kencang, nyaman buat kuliah online. Kamar sesuai foto, tidak ada kejutan." },
        { name: "Tari M.", rating: 4, date: "2026-09-02", text: "Kamar luas dan selalu terawat. Lokasi di Ilir Timur II memudahkan mobilitas sehari-hari. Cocok untuk mahasiswa dan pekerja." },
        { name: "Hendra G.", rating: 4, date: "2026-09-02", text: "Harga sesuai fasilitas yang didapat. Keamanan 24 jam membuat tenang." }
      ]
    },
    {
      id: "kosan-mamih",
      name: "Kosan Mamih",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur II",
      address: "Jl. Sersan KKO Badarudin No. 35, Ilir Timur II, Palembang",
      category: "Campur", price: 2500000, priceMax: 2850000,
      rating: 4.4, reviews: 153, totalRooms: 20, availableRooms: 7,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "jemur", "meja"],
      rules: ["karyawan", "24jam", "hewan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,2 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2 km"),
        nearby("transport", "Terminal Karya Jaya", "3,7 km"),
        nearby("kuliner", "Warung Tekwan", "1,8 km"),
        nearby("belanja", "Palembang Icon Mall", "900 m")
      ],
      desc: "Kost tenang di Ilir Timur II dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Marlina", phone: "0881-9206-2625", since: "2023", responseMins: 28, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2700000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2850000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 30, y: 38, campus: "tridinanti", daysAgo: 18,
      reviewList: [
        { name: "Rizky A.", rating: 2.5, date: "2026-11-02", text: "WiFi lemah, sering putus. Perbaikan lumayan lama padahal sudah dikabari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Hendra G.", rating: 4, date: "2026-10-12", text: "Kamar bersih dan AC-nya dingin. Lokasi di Ilir Timur II memudahkan mobilitas sehari-hari. Akan perpanjang sewa tahun depan." },
        { name: "Fajar N.", rating: 4, date: "2026-09-06", text: "Air panas lancar tiap pagi. Batas kunjungan jelas dan dijaga. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "home-168",
      name: "Kost Home 168",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 10, Ilir Timur III, Palembang",
      category: "Campur", price: 3000000, priceMax: 3600000,
      rating: 4.8, reviews: 88, totalRooms: 13, availableRooms: 3,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "cctv", "laundry", "gym", "meja", "dapur"],
      rules: ["pasutri", "karyawan", "merokok"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,2 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,2 km"),
        nearby("transport", "Terminal Karya Jaya", "2,6 km"),
        nearby("kuliner", "Warung Tekwan", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "2,8 km")
      ],
      desc: "Kost nyaman di Ilir Timur III dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Hj. Sumiarni", phone: "0890-7871-9023", since: "2017", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3600000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 28, y: 65, campus: "tridinanti", daysAgo: 44,
      reviewList: [
        { name: "Hendra G.", rating: 5, date: "2026-10-22", text: "Lingkungan tenang, tetangga ramah. Dekat warung makan dan minimarket. Nilai lima untuk keramahan pemilik." },
        { name: "Reza F.", rating: 5, date: "2026-10-04", text: "Parkir aman karena ada CCTV. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "sriwijaya",
      name: "Kost Sriwijaya",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 93, Ilir Timur III, Palembang",
      category: "Campur", price: 1000000, priceMax: 1550000,
      rating: 4.5, reviews: 76, totalRooms: 8, availableRooms: 2,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "gym", "tv", "ac", "laundry", "air"],
      rules: ["tenggat", "merokok", "tamu", "pasutri", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,7 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2 km"),
        nearby("kuliner", "Pempek Cindo", "950 m"),
        nearby("belanja", "Ramayana Palembang", "1,8 km")
      ],
      desc: "Kost nyaman di Ilir Timur III dengan AC dan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0853-5761-7713", since: "2019", responseMins: 23, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1300000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 69, y: 47, campus: "binadarma", daysAgo: 17,
      reviewList: [
        { name: "Lina W.", rating: 4, date: "2026-11-11", text: "WiFi kencang, nyaman buat kuliah online. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Sudah dua bulan di sini, betah." },
        { name: "Hendrik J.", rating: 4.5, date: "2026-09-27", text: "Kamar bersih dan AC-nya dingin. Dekat warung makan dan minimarket. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "cs-tipe-a",
      name: "Kost CS Tipe A",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Lebak Sebatok No. 146, Ilir Timur III, Palembang",
      category: "Campur", price: 1500000, priceMax: 1900000,
      rating: 4.3, reviews: 93, totalRooms: 14, availableRooms: 3,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "ac", "parkir", "tv", "jemur", "meja"],
      rules: ["pasutri", "keluarga", "penghuni", "24jam", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,7 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "650 m"),
        nearby("transport", "Terminal Karya Jaya", "3,6 km"),
        nearby("kuliner", "Warung Tekwan", "1,1 km"),
        nearby("belanja", "Bukit Indah Plaza", "3 km")
      ],
      desc: "Kost modern di Ilir Timur III dengan AC dan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0835-8279-2957", since: "2020", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1700000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1900000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 48, y: 34, campus: "umpg", daysAgo: 23,
      reviewList: [
        { name: "Agus T.", rating: 5, date: "2026-08-20", text: "Parkir aman karena ada CCTV. Halaman luas untuk parkir motor. Sudah dua bulan di sini, betah." },
        { name: "Rangga P.", rating: 2, date: "2026-11-08", text: "WiFi lemah, sering putus. Tagihan listrik kadang tidak jelas. Cukup kecewa dengan layanannya." },
        { name: "Tari M.", rating: 5, date: "2026-10-19", text: "Laundry kiloan tinggal beberapa langkah. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "harnanto-tipe-b",
      name: "Kost Harnanto Tipe B",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Lebak Sebatok No. 148, Ilir Timur III, Palembang",
      category: "Campur", price: 1000000, priceMax: 1550000,
      rating: 4.8, reviews: 174, totalRooms: 16, availableRooms: 5,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "wifi", "meja", "cctv", "parkir", "ac", "jemur"],
      rules: ["penghuni", "tamu", "24jam", "hewan", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "3,4 km"),
        nearby("kampus", "Universitas Bina Darma", "1,5 km"),
        nearby("transport", "Stasiun Kertapati", "4,8 km"),
        nearby("kuliner", "Pasar Plaju", "750 m"),
        nearby("belanja", "Palembang Square", "3,4 km")
      ],
      desc: "Kost tenang di Ilir Timur III dengan AC dan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Rudi Hartono", phone: "0836-6106-5088", since: "2020", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 72, y: 43, campus: "unsri", daysAgo: 23,
      reviewList: [
        { name: "Dinda P.", rating: 5, date: "2026-10-11", text: "Kamar luas dan selalu terawat. Batas kunjungan jelas dan dijaga." },
        { name: "Riko A.", rating: 1.5, date: "2026-10-06", text: "Kamar mandi luar antre tiap pagi. Kulkas bersama selalu penuh. Tidak akan saya perpanjang." },
        { name: "Fajar N.", rating: 3, date: "2026-08-06", text: "Kamar mandi luar antre tiap pagi. Tetangga sering berisik malam hari." }
      ]
    },
    {
      id: "wisma-jasmine",
      name: "Kost Wisma Jasmine",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 35, Ilir Timur III, Palembang",
      category: "Campur", price: 2000000, priceMax: 2650000,
      rating: 4.3, reviews: 176, totalRooms: 20, availableRooms: 5,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "parkir", "laundry", "tv"],
      rules: ["karyawan", "tenggat", "24jam"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,3 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "2,7 km"),
        nearby("kuliner", "Pasar Cinde", "1 km"),
        nearby("belanja", "Palembang Icon Mall", "950 m")
      ],
      desc: "Kost strategis di Ilir Timur III dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0822-3012-6059", since: "2023", responseMins: 29, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2350000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2650000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 57, y: 64, campus: "tridinanti", daysAgo: 13,
      reviewList: [
        { name: "Rizky A.", rating: 4, date: "2026-09-23", text: "Lingkungan tenang, tetangga ramah. Sinyal ponsel kuat di semua sudut kamar. Sudah dua bulan di sini, betah." },
        { name: "Reza F.", rating: 4.5, date: "2026-08-21", text: "Dapur bersama rapi dan bisa masak sendiri. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja." },
        { name: "Dinda P.", rating: 4.5, date: "2026-10-27", text: "Kamar bersih dan AC-nya dingin. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "khusus-putri-mawar",
      name: "Kost Khusus Putri Mawar",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 131, Ilir Timur III, Palembang",
      category: "Putri", price: 1000000, priceMax: 1700000,
      rating: 4.3, reviews: 159, totalRooms: 13, availableRooms: 4,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "ac", "cctv", "tv", "kulkas"],
      rules: ["penghuni", "karyawan", "dokumen"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,9 km"),
        nearby("kampus", "Universitas Sriwijaya", "1,3 km"),
        nearby("transport", "Stasiun Kertapati", "4 km"),
        nearby("kuliner", "Pasar Plaju", "1,8 km"),
        nearby("belanja", "Palembang Icon Mall", "2,9 km")
      ],
      desc: "Kost strategis di Ilir Timur III dengan AC dan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0879-3901-3402", since: "2020", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1700000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 1200000 }, x: 58, y: 64, campus: "ump", daysAgo: 28,
      reviewList: [
        { name: "Ilham B.", rating: 1.5, date: "2026-08-04", text: "Pemilik lambat merespons keluhan. Perbaikan lumayan lama padahal sudah dikabari." },
        { name: "Budi R.", rating: 5, date: "2026-09-14", text: "Laundry kiloan tinggal beberapa langkah. Bersama teman satu kos juga nyaman." },
        { name: "Rizky A.", rating: 4, date: "2026-08-13", text: "Kamar mandi dalam bersih dan tidak bau. Bersama teman satu kos juga nyaman. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "koolkost-iba",
      name: "KoolKost IBA",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Lebak Sebatok No. 100, Ilir Timur III, Palembang",
      category: "Campur", price: 500000, priceMax: 900000,
      rating: 4.8, reviews: 146, totalRooms: 9, availableRooms: 4,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "cctv", "jemur", "parkir", "laundry", "tv", "wifi"],
      rules: ["hewan", "dokumen", "merokok", "24jam", "keluarga"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "700 m"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,9 km"),
        nearby("kuliner", "Pempek Cindo", "650 m"),
        nearby("belanja", "Palembang Icon Mall", "2,5 km")
      ],
      desc: "Kost nyaman di Ilir Timur III dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Marlina", phone: "0851-3676-1644", since: "2022", responseMins: 29, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 700000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 900000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 46, y: 55, campus: "polsri", daysAgo: 27,
      reviewList: [
        { name: "Riko A.", rating: 4.5, date: "2026-11-09", text: "Laundry kiloan tinggal beberapa langkah. Listrik token tidak pernah bermasalah." },
        { name: "Lina W.", rating: 1.5, date: "2026-08-07", text: "WiFi lemah, sering putus. Tetangga sering berisik malam hari. Perlu pertimbangan lagi sebelum sewa." }
      ]
    },
    {
      id: "jkostel",
      name: "JKOSTEL",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Lebak Sebatok No. 88, Ilir Timur III, Palembang",
      category: "Campur", price: 1500000, priceMax: 2300000,
      rating: 4.4, reviews: 172, totalRooms: 23, availableRooms: 1,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "laundry", "cctv", "kulkas", "meja", "tv", "jemur"],
      rules: ["pasutri", "karyawan", "tamu", "merokok", "hewan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "3,4 km"),
        nearby("kampus", "Universitas Sriwijaya", "750 m"),
        nearby("transport", "Terminal Karya Jaya", "2,2 km"),
        nearby("kuliner", "Pempek Cindo", "1000 m"),
        nearby("belanja", "Palembang Icon Mall", "3,3 km")
      ],
      desc: "Kost tenang di Ilir Timur III dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0837-2658-2281", since: "2020", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1900000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 200rb", oldPrice: 1700000 }, x: 46, y: 59, campus: "umpg", daysAgo: 21,
      reviewList: [
        { name: "Sri M.", rating: 4, date: "2026-08-26", text: "Kamar mandi dalam bersih dan tidak bau. Batas kunjungan jelas dan dijaga." },
        { name: "Rizky A.", rating: 5, date: "2026-09-25", text: "Lingkungan tenang, tetangga ramah. Keamanan 24 jam membuat tenang." }
      ]
    },
    {
      id: "metro-kost",
      name: "Metro Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 85, Ilir Timur III, Palembang",
      category: "Campur", price: 500000, priceMax: 1200000,
      rating: 4.4, reviews: 58, totalRooms: 26, availableRooms: 5,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "tv", "gym", "ac"],
      rules: ["pasutri", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,7 km"),
        nearby("transport", "Stasiun Kertapati", "3,9 km"),
        nearby("kuliner", "Pasar Cinde", "1,1 km"),
        nearby("belanja", "Palembang Icon Mall", "3,6 km")
      ],
      desc: "Kost nyaman di Ilir Timur III dengan AC dan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0832-6853-4648", since: "2017", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 39, y: 61, campus: "binadarma", daysAgo: 45,
      reviewList: [
        { name: "Hendrik J.", rating: 4, date: "2026-08-04", text: "Kamar mandi dalam bersih dan tidak bau. Halaman luas untuk parkir motor. Akan perpanjang sewa tahun depan." },
        { name: "Yuni K.", rating: 2, date: "2026-10-16", text: "Kamar tidak sesuai foto. Kulkas bersama selalu penuh." },
        { name: "Sri M.", rating: 1.5, date: "2026-08-20", text: "Water heater sering tidak panas. Air panas mati berhari-hari. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "ravia",
      name: "Kost Ravia",
      city: "Palembang", province: "Sumatera Selatan", district: "Ilir Timur III",
      address: "Jl. Gresik No. 65, Ilir Timur III, Palembang",
      category: "Campur", price: 2500000, priceMax: 2750000,
      rating: 4.7, reviews: 23, totalRooms: 13, availableRooms: 3,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "meja", "ac", "jemur"],
      rules: ["keluarga", "hewan", "penghuni", "merokok"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,3 km"),
        nearby("kampus", "Universitas Sriwijaya", "3 km"),
        nearby("transport", "Terminal Karya Jaya", "4,9 km"),
        nearby("kuliner", "Pasar Plaju", "700 m"),
        nearby("belanja", "Palembang Square", "1,4 km")
      ],
      desc: "Kost bersih di Ilir Timur III dengan AC dan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0880-9918-5376", since: "2019", responseMins: 2, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2750000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 41, y: 49, campus: "tridinanti", daysAgo: 36,
      reviewList: [
        { name: "Yuni K.", rating: 4.5, date: "2026-11-14", text: "Harga sesuai fasilitas yang didapat. Bersama teman satu kos juga nyaman. Cocok untuk mahasiswa dan pekerja." },
        { name: "Yusuf A.", rating: 1.5, date: "2026-11-20", text: "Pemilik lambat merespons keluhan. Kulkas bersama selalu penuh. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Panji W.", rating: 4.5, date: "2026-09-26", text: "Pemilik ramah dan cepat merespons chat. Kamar sesuai foto, tidak ada kejutan. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "raka",
      name: "Kost Raka",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 35, Jakabaring, Palembang",
      category: "Campur", price: 2000000, priceMax: 2350000,
      rating: 4.2, reviews: 15, totalRooms: 25, availableRooms: 5,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "gym", "cctv", "jemur"],
      rules: ["keluarga", "penghuni", "karyawan", "dokumen", "pasutri"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "950 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,2 km"),
        nearby("transport", "Stasiun Kertapati", "5 km"),
        nearby("kuliner", "Pempek Cindo", "950 m"),
        nearby("belanja", "Palembang Square", "1,7 km")
      ],
      desc: "Kost nyaman di Jakabaring dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0874-2735-9933", since: "2016", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 55, y: 65, campus: "umpg", daysAgo: 13,
      reviewList: [
        { name: "Yuni K.", rating: 4.5, date: "2026-08-25", text: "Kamar bersih dan AC-nya dingin. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." },
        { name: "Yusuf A.", rating: 5, date: "2026-09-20", text: "Kamar bersih dan AC-nya dingin. Lokasi di Jakabaring memudahkan mobilitas sehari-hari." },
        { name: "Rizky A.", rating: 4, date: "2026-11-17", text: "Kamar bersih dan AC-nya dingin. Listrik token tidak pernah bermasalah. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "wyris",
      name: "Kost Wyris",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 36, Jakabaring, Palembang",
      category: "Campur", price: 3000000, priceMax: 3300000,
      rating: 4.8, reviews: 88, totalRooms: 18, availableRooms: 6,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "ac", "cctv", "air", "dapur", "jemur", "laundry"],
      rules: ["hewan", "pasutri", "karyawan", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "550 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,4 km"),
        nearby("transport", "Stasiun Kertapati", "1,2 km"),
        nearby("kuliner", "Warung Tekwan", "650 m"),
        nearby("belanja", "Bukit Indah Plaza", "2,9 km")
      ],
      desc: "Kost modern di Jakabaring dengan AC dan WiFi serta kamar terang. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0889-5388-9448", since: "2021", responseMins: 15, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3150000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 29, y: 45, campus: "ump", daysAgo: 9,
      reviewList: [
        { name: "Riko A.", rating: 5, date: "2026-08-27", text: "WiFi kencang, nyaman buat kuliah online. Sirkulasi udara baik sehingga kamar tidak pengap. Nilai lima untuk keramahan pemilik." },
        { name: "Rizky A.", rating: 5, date: "2026-10-12", text: "Lingkungan tenang, tetangga ramah. Lokasi di Jakabaring memudahkan mobilitas sehari-hari." },
        { name: "Sekar N.", rating: 2, date: "2026-09-15", text: "Pemilik lambat merespons keluhan. Tetangga sering berisik malam hari." }
      ]
    },
    {
      id: "umano-livin",
      name: "Kost Umano Livin",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Gub. H. A. Bastari No. 89, Jakabaring, Palembang",
      category: "Campur", price: 2000000, priceMax: 2550000,
      rating: 4.8, reviews: 47, totalRooms: 28, availableRooms: 8,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "cctv", "laundry", "tv", "meja"],
      rules: ["pasutri", "hewan", "tenggat", "merokok"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "2,5 km"),
        nearby("kampus", "Universitas PGRI Palembang", "2,7 km"),
        nearby("transport", "Terminal Karya Jaya", "5 km"),
        nearby("kuliner", "Warung Tekwan", "850 m"),
        nearby("belanja", "Palembang Icon Mall", "900 m")
      ],
      desc: "Kost bersih di Jakabaring dengan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0868-6453-1584", since: "2020", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2300000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 45, y: 45, campus: "ukmc", daysAgo: 22,
      reviewList: [
        { name: "Andi K.", rating: 4.5, date: "2026-09-20", text: "Pemilik ramah dan cepat merespons chat. Batas kunjungan jelas dan dijaga. Sudah dua bulan di sini, betah." },
        { name: "Putri D.", rating: 4, date: "2026-08-25", text: "Parkir aman karena ada CCTV. Halaman luas untuk parkir motor. Nilai lima untuk keramahan pemilik." },
        { name: "Fitri S.", rating: 5, date: "2026-08-19", text: "Lokasi dekat kampus, jalan kaki sebentar. Listrik token tidak pernah bermasalah. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "anet-home",
      name: "Kost Anet Home",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 80, Jakabaring, Palembang",
      category: "Campur", price: 2000000, priceMax: 2200000,
      rating: 4.6, reviews: 87, totalRooms: 11, availableRooms: 4,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "gym", "kulkas", "meja", "wifi", "jemur"],
      rules: ["merokok", "pasutri", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,4 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1000 m"),
        nearby("transport", "Stasiun Kertapati", "1,1 km"),
        nearby("kuliner", "Pempek Lenjer", "1 km"),
        nearby("belanja", "Palembang Trade Center", "2,3 km")
      ],
      desc: "Kost tenang di Jakabaring dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0850-7380-6491", since: "2021", responseMins: 10, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2100000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 56, y: 29, campus: "poltekkes", daysAgo: 27,
      reviewList: [
        { name: "Lina W.", rating: 4, date: "2026-09-18", text: "Kamar luas dan selalu terawat. Listrik token tidak pernah bermasalah." },
        { name: "Yusuf A.", rating: 5, date: "2026-11-14", text: "Lokasi dekat kampus, jalan kaki sebentar. Sinyal ponsel kuat di semua sudut kamar. Cocok untuk mahasiswa dan pekerja." },
        { name: "Sri M.", rating: 1.5, date: "2026-11-11", text: "Sering ada kecoa di kamar mandi. Parkir kurang aman tanpa CCTV. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "agung",
      name: "Kost Agung",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 44, Jakabaring, Palembang",
      category: "Campur", price: 3000000, priceMax: 3250000,
      rating: 4.2, reviews: 120, totalRooms: 18, availableRooms: 8,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "laundry", "tv", "wifi"],
      rules: ["keluarga", "24jam", "karyawan", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "2,9 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "900 m"),
        nearby("transport", "Stasiun Kertapati", "2,7 km"),
        nearby("kuliner", "Pasar Cinde", "900 m"),
        nearby("belanja", "Palembang Icon Mall", "2,5 km")
      ],
      desc: "Kost bersih di Jakabaring dengan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Hj. Sumiarni", phone: "0854-9804-6552", since: "2020", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3150000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3250000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 45, y: 49, campus: "ump", daysAgo: 1,
      reviewList: [
        { name: "Bayu S.", rating: 1.5, date: "2026-10-22", text: "Kamar tidak sesuai foto. Kulkas bersama selalu penuh. Tidak akan saya perpanjang." },
        { name: "Dinda P.", rating: 4.5, date: "2026-11-03", text: "Kamar mandi dalam bersih dan tidak bau. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja." },
        { name: "Vina C.", rating: 3, date: "2026-10-24", text: "Water heater sering tidak panas. Suara bising dari jalan masuk ke kamar." }
      ]
    },
    {
      id: "adinda",
      name: "Kost Adinda",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 137, Jakabaring, Palembang",
      category: "Campur", price: 3000000, priceMax: 3200000,
      rating: 4.1, reviews: 142, totalRooms: 23, availableRooms: 4,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "gym", "meja", "ac"],
      rules: ["hewan", "24jam", "penghuni", "merokok", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "950 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,1 km"),
        nearby("kuliner", "Pempek Lenjer", "1,8 km"),
        nearby("belanja", "Palembang Trade Center", "2,6 km")
      ],
      desc: "Kost bersih di Jakabaring dengan AC dan WiFi serta kasur nyaman. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0882-8963-1514", since: "2021", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3100000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 46, y: 48, campus: "umpg", daysAgo: 40,
      reviewList: [
        { name: "Lina W.", rating: 4.5, date: "2026-11-27", text: "Harga sesuai fasilitas yang didapat. Batas kunjungan jelas dan dijaga." },
        { name: "Sri M.", rating: 4.5, date: "2026-09-28", text: "Lokasi dekat kampus, jalan kaki sebentar. Sinyal ponsel kuat di semua sudut kamar." }
      ]
    },
    {
      id: "zelta",
      name: "Kost Zelta",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Gub. H. A. Bastari No. 42, Jakabaring, Palembang",
      category: "Campur", price: 2500000, priceMax: 3300000,
      rating: 4.4, reviews: 164, totalRooms: 24, availableRooms: 6,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "laundry", "parkir", "jemur", "gym"],
      rules: ["keluarga", "tenggat", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "3,1 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,4 km"),
        nearby("transport", "Terminal Karya Jaya", "4,8 km"),
        nearby("kuliner", "Pempek Cindo", "750 m"),
        nearby("belanja", "Palembang Square", "1000 m")
      ],
      desc: "Kost nyaman di Jakabaring dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Rudi Hartono", phone: "0829-9391-3579", since: "2017", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2900000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 52, y: 38, campus: "tridinanti", daysAgo: 15,
      reviewList: [
        { name: "Bayu S.", rating: 4.5, date: "2026-10-12", text: "Kamar luas dan selalu terawat. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." },
        { name: "Riko A.", rating: 4, date: "2026-10-04", text: "Kamar luas dan selalu terawat. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." },
        { name: "Lina W.", rating: 2.5, date: "2026-09-20", text: "Kamar tidak sesuai foto. Air panas mati berhari-hari." }
      ]
    },
    {
      id: "bude-alus",
      name: "Kost Bude Alus",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 44, Jakabaring, Palembang",
      category: "Campur", price: 2000000, priceMax: 2300000,
      rating: 4.6, reviews: 173, totalRooms: 15, availableRooms: 2,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "ac", "cctv", "dapur", "gym", "meja"],
      rules: ["keluarga", "merokok", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,5 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "750 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,3 km"),
        nearby("kuliner", "Pempek Cindo", "1,7 km"),
        nearby("belanja", "Palembang Square", "1,8 km")
      ],
      desc: "Kost bersih di Jakabaring dengan AC dan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0834-4582-9844", since: "2016", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2150000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 52, y: 37, campus: "binadarma", daysAgo: 26,
      reviewList: [
        { name: "Hendra G.", rating: 5, date: "2026-08-21", text: "Lingkungan tenang, tetangga ramah. Batas kunjungan jelas dan dijaga." },
        { name: "Dinda P.", rating: 2.5, date: "2026-10-05", text: "Kamar tidak sesuai foto. Suara bising dari jalan masuk ke kamar. Tidak akan saya perpanjang." },
        { name: "Dimas P.", rating: 4, date: "2026-09-04", text: "WiFi kencang, nyaman buat kuliah online. Kamar sesuai foto, tidak ada kejutan. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "nabila-j-8",
      name: "Kost Nabila J.8",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 68, Jakabaring, Palembang",
      category: "Campur", price: 2500000, priceMax: 3150000,
      rating: 4.1, reviews: 59, totalRooms: 29, availableRooms: 7,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "air", "parkir", "wifi", "gym"],
      rules: ["dokumen", "tamu", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,1 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,5 km"),
        nearby("transport", "Stasiun Kertapati", "2,2 km"),
        nearby("kuliner", "Pempek Cindo", "1,3 km"),
        nearby("belanja", "Palembang Trade Center", "2,6 km")
      ],
      desc: "Kost tenang di Jakabaring dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0868-4268-3803", since: "2018", responseMins: 6, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2850000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3150000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 2650000 }, x: 32, y: 55, campus: "poltekkes", daysAgo: 14,
      reviewList: [
        { name: "Sri M.", rating: 3, date: "2026-10-20", text: "WiFi lemah, sering putus. Tagihan listrik kadang tidak jelas." },
        { name: "Dinda P.", rating: 4, date: "2026-10-21", text: "Kamar bersih dan AC-nya dingin. Keamanan 24 jam membuat tenang." },
        { name: "Dinda P.", rating: 5, date: "2026-09-28", text: "Lingkungan tenang, tetangga ramah. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "griya-kain",
      name: "Griya Kain",
      city: "Palembang", province: "Sumatera Selatan", district: "Jakabaring",
      address: "Jl. Aiptu A. Wahab No. 50, Jakabaring, Palembang",
      category: "Campur", price: 2500000, priceMax: 2750000,
      rating: 4.5, reviews: 166, totalRooms: 17, availableRooms: 7,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "parkir", "air", "ac", "kulkas", "meja", "cctv"],
      rules: ["24jam", "penghuni", "hewan", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,6 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "650 m"),
        nearby("transport", "Terminal Karya Jaya", "4,8 km"),
        nearby("kuliner", "Pasar Plaju", "1,2 km"),
        nearby("belanja", "Bukit Indah Plaza", "900 m")
      ],
      desc: "Kost bersih di Jakabaring dengan AC dan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0814-9922-3404", since: "2016", responseMins: 27, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2750000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 44, y: 39, campus: "binadarma", daysAgo: 25,
      reviewList: [
        { name: "Andi K.", rating: 4, date: "2026-08-16", text: "Lingkungan tenang, tetangga ramah. Halaman luas untuk parkir motor. Nilai lima untuk keramahan pemilik." },
        { name: "Riko A.", rating: 1.5, date: "2026-08-21", text: "Water heater sering tidak panas. Air panas mati berhari-hari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "cindo-residence",
      name: "Kost Cindo Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. Bintang No. 13, Kalidoni, Palembang",
      category: "Campur", price: 500000, priceMax: 950000,
      rating: 4.4, reviews: 146, totalRooms: 19, availableRooms: 2,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "gym", "laundry", "ac", "wifi", "tv"],
      rules: ["dokumen", "karyawan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,1 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,4 km"),
        nearby("transport", "Stasiun Kertapati", "1,2 km"),
        nearby("kuliner", "Pempek Cindo", "2 km"),
        nearby("belanja", "Palembang Square", "2,3 km")
      ],
      desc: "Kost tenang di Kalidoni dengan AC dan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0860-8684-9543", since: "2019", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 750000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 950000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 32, y: 38, campus: "poltekkes", daysAgo: 4,
      reviewList: [
        { name: "Reza F.", rating: 4.5, date: "2026-08-24", text: "Pemilik ramah dan cepat merespons chat. Batas kunjungan jelas dan dijaga. Akan perpanjang sewa tahun depan." },
        { name: "Yuni K.", rating: 4.5, date: "2026-10-24", text: "Air panas lancar tiap pagi. Lokasi di Kalidoni memudahkan mobilitas sehari-hari." }
      ]
    },
    {
      id: "cindo-tipe-a",
      name: "Kost Cindo Tipe A",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. M. P. Mangkunegara No. 142, Kalidoni, Palembang",
      category: "Campur", price: 2500000, priceMax: 2900000,
      rating: 4.5, reviews: 25, totalRooms: 25, availableRooms: 7,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "air", "jemur"],
      rules: ["24jam", "dokumen", "merokok", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,1 km"),
        nearby("kampus", "Universitas Bina Darma", "3,5 km"),
        nearby("transport", "Stasiun Kertapati", "3,2 km"),
        nearby("kuliner", "Pasar Cinde", "2 km"),
        nearby("belanja", "Palembang Trade Center", "1,8 km")
      ],
      desc: "Kost bersih di Kalidoni dengan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0821-4530-5802", since: "2021", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2700000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2900000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 2650000 }, x: 66, y: 63, campus: "ump", daysAgo: 27,
      reviewList: [
        { name: "Sri M.", rating: 5, date: "2026-09-12", text: "Laundry kiloan tinggal beberapa langkah. Listrik token tidak pernah bermasalah. Cocok untuk mahasiswa dan pekerja." },
        { name: "Nadia H.", rating: 5, date: "2026-08-06", text: "Air panas lancar tiap pagi. Halaman luas untuk parkir motor. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "langit-biru",
      name: "Kost Langit Biru",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. Bintang No. 100, Kalidoni, Palembang",
      category: "Campur", price: 1500000, priceMax: 1750000,
      rating: 4.6, reviews: 160, totalRooms: 24, availableRooms: 5,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "kulkas", "tv", "air", "wifi", "dapur", "parkir"],
      rules: ["karyawan", "penghuni", "pasutri", "tamu"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "650 m"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,8 km"),
        nearby("transport", "Terminal Karya Jaya", "2,3 km"),
        nearby("kuliner", "Pempek Cindo", "1,3 km"),
        nearby("belanja", "Palembang Square", "2,3 km")
      ],
      desc: "Kost tenang di Kalidoni dengan AC dan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0864-4766-6740", since: "2020", responseMins: 22, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 43, y: 47, campus: "poltekkes", daysAgo: 24,
      reviewList: [
        { name: "Riko A.", rating: 5, date: "2026-11-23", text: "Lingkungan tenang, tetangga ramah. Batas kunjungan jelas dan dijaga. Recommended buat yang cari kos nyaman." },
        { name: "Hendrik J.", rating: 4, date: "2026-11-12", text: "Kamar mandi dalam bersih dan tidak bau. Dekat warung makan dan minimarket." }
      ]
    },
    {
      id: "citra-gardena",
      name: "Kost Citra Gardena",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. M. P. Mangkunegara No. 83, Kalidoni, Palembang",
      category: "Campur", price: 1000000, priceMax: 1550000,
      rating: 4.3, reviews: 31, totalRooms: 12, availableRooms: 4,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "air", "ac", "parkir", "kulkas", "laundry"],
      rules: ["tenggat", "karyawan", "tamu", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "700 m"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,6 km"),
        nearby("transport", "Stasiun Kertapati", "3,1 km"),
        nearby("kuliner", "Pasar Plaju", "1,3 km"),
        nearby("belanja", "Palembang Square", "2,3 km")
      ],
      desc: "Kost tenang di Kalidoni dengan AC dan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0849-8122-3254", since: "2018", responseMins: 29, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1300000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 62, y: 41, campus: "polsri", daysAgo: 19,
      reviewList: [
        { name: "Dimas P.", rating: 4.5, date: "2026-08-09", text: "Lingkungan tenang, tetangga ramah. Halaman luas untuk parkir motor. Sudah dua bulan di sini, betah." },
        { name: "Sekar N.", rating: 3, date: "2026-08-03", text: "Dapur bersama sering berantakan. Tetangga sering berisik malam hari." },
        { name: "Budi R.", rating: 4, date: "2026-10-16", text: "Kamar luas dan selalu terawat. Halaman luas untuk parkir motor." }
      ]
    },
    {
      id: "ibu-yogie",
      name: "Kost Ibu Yogie",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. Bintang No. 92, Kalidoni, Palembang",
      category: "Campur", price: 2000000, priceMax: 2550000,
      rating: 4.6, reviews: 156, totalRooms: 26, availableRooms: 4,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "tv", "parkir", "wifi", "air"],
      rules: ["merokok", "24jam", "tamu"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,7 km"),
        nearby("kampus", "Universitas Sriwijaya", "2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,5 km"),
        nearby("kuliner", "Warung Tekwan", "1,5 km"),
        nearby("belanja", "Palembang Square", "3,3 km")
      ],
      desc: "Kost asri di Kalidoni dengan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0885-5134-2556", since: "2017", responseMins: 12, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2550000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 60, y: 49, campus: "tridinanti", daysAgo: 31,
      reviewList: [
        { name: "Ilham B.", rating: 4, date: "2026-11-15", text: "Kamar bersih dan AC-nya dingin. Lokasi di Kalidoni memudahkan mobilitas sehari-hari. Cocok untuk mahasiswa dan pekerja." },
        { name: "Budi R.", rating: 3, date: "2026-10-26", text: "Sering ada kecoa di kamar mandi. Suara bising dari jalan masuk ke kamar. Cukup kecewa dengan layanannya." },
        { name: "Ilham B.", rating: 2, date: "2026-08-12", text: "Kamar sempit dan pengap. Kulkas bersama selalu penuh. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "yuli-saptamarga",
      name: "Kost Yuli Saptamarga",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. Bintang No. 23, Kalidoni, Palembang",
      category: "Campur", price: 1500000, priceMax: 1800000,
      rating: 4.6, reviews: 157, totalRooms: 6, availableRooms: 0,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "dapur", "tv", "laundry"],
      rules: ["merokok", "penghuni", "pasutri", "tenggat", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "650 m"),
        nearby("kampus", "Universitas Sriwijaya", "2,1 km"),
        nearby("transport", "Stasiun Kertapati", "1,8 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Palembang Square", "1,2 km")
      ],
      desc: "Kost bersih di Kalidoni dengan WiFi serta jendela lebar. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0831-9727-7479", since: "2022", responseMins: 22, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1650000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 1700000 }, x: 63, y: 67, campus: "polsri", daysAgo: 40,
      reviewList: [
        { name: "Budi R.", rating: 1.5, date: "2026-11-20", text: "Pemilik lambat merespons keluhan. Kulkas bersama selalu penuh." },
        { name: "Yusuf A.", rating: 2.5, date: "2026-10-26", text: "Kamar tidak sesuai foto. Tetangga sering berisik malam hari." }
      ]
    },
    {
      id: "casa-kamil",
      name: "Casa Kamil",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. M. P. Mangkunegara No. 123, Kalidoni, Palembang",
      category: "Campur", price: 3000000, priceMax: 3500000,
      rating: 4.3, reviews: 180, totalRooms: 18, availableRooms: 6,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "laundry", "jemur", "tv", "dapur"],
      rules: ["penghuni", "keluarga", "pasutri", "24jam"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,3 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,6 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,1 km"),
        nearby("kuliner", "Pempek Lenjer", "1,4 km"),
        nearby("belanja", "Ramayana Palembang", "3,4 km")
      ],
      desc: "Kost tenang di Kalidoni dengan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0884-3050-4481", since: "2021", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 3250000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3500000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 51, y: 27, campus: "tridinanti", daysAgo: 18,
      reviewList: [
        { name: "Hendra G.", rating: 1.5, date: "2026-08-26", text: "Pemilik lambat merespons keluhan. Suara bising dari jalan masuk ke kamar." },
        { name: "Nadia H.", rating: 4, date: "2026-11-22", text: "Lingkungan tenang, tetangga ramah. Sirkulasi udara baik sehingga kamar tidak pengap." }
      ]
    },
    {
      id: "cek-avi",
      name: "Kost Cek Avi",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. M. P. Mangkunegara No. 110, Kalidoni, Palembang",
      category: "Campur", price: 500000, priceMax: 1300000,
      rating: 4.1, reviews: 53, totalRooms: 24, availableRooms: 4,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "dapur", "tv"],
      rules: ["hewan", "penghuni", "pasutri"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "850 m"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,1 km"),
        nearby("transport", "Stasiun Kertapati", "1,4 km"),
        nearby("kuliner", "Pempek Lenjer", "1,7 km"),
        nearby("belanja", "Bukit Indah Plaza", "800 m")
      ],
      desc: "Kost strategis di Kalidoni dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0838-1096-7304", since: "2016", responseMins: 20, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 900000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 32, y: 37, campus: "ukmc", daysAgo: 8,
      reviewList: [
        { name: "Rizky A.", rating: 4, date: "2026-09-27", text: "Laundry kiloan tinggal beberapa langkah. Halaman luas untuk parkir motor." },
        { name: "Hendra G.", rating: 4, date: "2026-08-25", text: "Laundry kiloan tinggal beberapa langkah. Batas kunjungan jelas dan dijaga." },
        { name: "Tio W.", rating: 5, date: "2026-10-24", text: "Pemilik ramah dan cepat merespons chat. Halaman luas untuk parkir motor." }
      ]
    },
    {
      id: "bu-netty",
      name: "Kost Bu Netty",
      city: "Palembang", province: "Sumatera Selatan", district: "Kalidoni",
      address: "Jl. M. P. Mangkunegara No. 6, Kalidoni, Palembang",
      category: "Campur", price: 2000000, priceMax: 2350000,
      rating: 4.8, reviews: 34, totalRooms: 8, availableRooms: 2,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "wifi", "air", "kulkas", "dapur", "ac"],
      rules: ["karyawan", "24jam", "merokok"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,1 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "600 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Pempek Lenjer", "1,8 km"),
        nearby("belanja", "Palembang Square", "2 km")
      ],
      desc: "Kost bersih di Kalidoni dengan AC dan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0835-6702-9808", since: "2020", responseMins: 15, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 60, y: 26, campus: "binadarma", daysAgo: 32,
      reviewList: [
        { name: "Riko A.", rating: 4.5, date: "2026-08-13", text: "Kamar mandi dalam bersih dan tidak bau. Keamanan 24 jam membuat tenang." },
        { name: "Citra M.", rating: 2.5, date: "2026-10-28", text: "Dapur bersama sering berantakan. Parkir kurang aman tanpa CCTV. Perlu pertimbangan lagi sebelum sewa." }
      ]
    },
    {
      id: "dima-4527",
      name: "Kost DiMa 4527",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Jenderal Sudirman No. 7, Kemuning, Palembang",
      category: "Campur", price: 1000000, priceMax: 1300000,
      rating: 4.4, reviews: 167, totalRooms: 24, availableRooms: 3,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "wifi", "ac", "jemur", "gym", "tv", "kulkas"],
      rules: ["keluarga", "karyawan", "pasutri", "tenggat"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "700 m"),
        nearby("kampus", "Universitas Sriwijaya", "3,3 km"),
        nearby("transport", "Stasiun Kertapati", "2,5 km"),
        nearby("kuliner", "Warung Tekwan", "850 m"),
        nearby("belanja", "Ramayana Palembang", "2,9 km")
      ],
      desc: "Kost tenang di Kemuning dengan AC dan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0858-8749-8185", since: "2018", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1150000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 29, y: 68, campus: "binadarma", daysAgo: 41,
      reviewList: [
        { name: "Panji W.", rating: 5, date: "2026-11-25", text: "Dapur bersama rapi dan bisa masak sendiri. Batas kunjungan jelas dan dijaga. Cocok untuk mahasiswa dan pekerja." },
        { name: "Salsa R.", rating: 5, date: "2026-11-06", text: "Dapur bersama rapi dan bisa masak sendiri. Keamanan 24 jam membuat tenang. Cocok untuk mahasiswa dan pekerja." },
        { name: "Yusuf A.", rating: 5, date: "2026-09-14", text: "Air panas lancar tiap pagi. Listrik token tidak pernah bermasalah." }
      ]
    },
    {
      id: "zuleyka",
      name: "Kost Zuleyka",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Jenderal Sudirman No. 11, Kemuning, Palembang",
      category: "Campur", price: 1000000, priceMax: 1750000,
      rating: 4.7, reviews: 142, totalRooms: 17, availableRooms: 3,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "air", "kulkas", "laundry"],
      rules: ["karyawan", "tamu", "tenggat", "penghuni", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,7 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "600 m"),
        nearby("transport", "Terminal Karya Jaya", "1 km"),
        nearby("kuliner", "Pasar Plaju", "1,6 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,2 km")
      ],
      desc: "Kost nyaman di Kemuning dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0818-3049-6283", since: "2017", responseMins: 22, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1400000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 57, y: 33, campus: "polsri", daysAgo: 42,
      reviewList: [
        { name: "Rangga P.", rating: 2, date: "2026-09-06", text: "Water heater sering tidak panas. Tetangga sering berisik malam hari. Semoga segera diperbaiki." },
        { name: "Citra M.", rating: 2.5, date: "2026-08-26", text: "Water heater sering tidak panas. Parkir kurang aman tanpa CCTV. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "graha-prona-indah",
      name: "Kost Graha Prona Indah",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 73, Kemuning, Palembang",
      category: "Campur", price: 2500000, priceMax: 2800000,
      rating: 4.6, reviews: 45, totalRooms: 11, availableRooms: 6,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "air", "meja", "kulkas", "parkir", "laundry", "dapur"],
      rules: ["pasutri", "karyawan", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "550 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,7 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("kuliner", "Pasar Cinde", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "3,7 km")
      ],
      desc: "Kost nyaman di Kemuning dengan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0844-4339-1204", since: "2023", responseMins: 29, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2650000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 31, y: 28, campus: "polsri", daysAgo: 32,
      reviewList: [
        { name: "Budi R.", rating: 4, date: "2026-09-06", text: "Parkir aman karena ada CCTV. Batas kunjungan jelas dan dijaga." },
        { name: "Riko A.", rating: 3, date: "2026-10-10", text: "Kamar sempit dan pengap. Suara bising dari jalan masuk ke kamar. Tidak akan saya perpanjang." },
        { name: "Citra M.", rating: 5, date: "2026-10-17", text: "Air panas lancar tiap pagi. Halaman luas untuk parkir motor." }
      ]
    },
    {
      id: "rumah-bari",
      name: "Kost Rumah Bari",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 27, Kemuning, Palembang",
      category: "Campur", price: 3000000, priceMax: 3600000,
      rating: 4.8, reviews: 96, totalRooms: 25, availableRooms: 3,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "ac", "jemur", "gym"],
      rules: ["24jam", "merokok", "hewan", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,4 km"),
        nearby("kampus", "Universitas Bina Darma", "1,3 km"),
        nearby("transport", "Terminal Karya Jaya", "4 km"),
        nearby("kuliner", "Pasar Cinde", "1,6 km"),
        nearby("belanja", "Palembang Icon Mall", "2,2 km")
      ],
      desc: "Kost strategis di Kemuning dengan AC dan WiFi serta kasur nyaman. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0834-9914-7930", since: "2021", responseMins: 24, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 3300000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3600000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 44, y: 60, campus: "ukmc", daysAgo: 44,
      reviewList: [
        { name: "Bayu S.", rating: 4.5, date: "2026-09-04", text: "Harga sesuai fasilitas yang didapat. Kamar sesuai foto, tidak ada kejutan. Cocok untuk mahasiswa dan pekerja." },
        { name: "Ayu N.", rating: 1.5, date: "2026-10-13", text: "Water heater sering tidak panas. Tagihan listrik kadang tidak jelas." }
      ]
    },
    {
      id: "hannah",
      name: "Kost Hannah",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 4, Kemuning, Palembang",
      category: "Campur", price: 2500000, priceMax: 2800000,
      rating: 4.8, reviews: 171, totalRooms: 14, availableRooms: 0,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "jemur", "laundry", "tv", "kulkas", "meja", "cctv", "ac"],
      rules: ["penghuni", "tenggat", "karyawan", "keluarga"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "3,3 km"),
        nearby("kampus", "Universitas PGRI Palembang", "1,4 km"),
        nearby("transport", "Terminal Karya Jaya", "4 km"),
        nearby("kuliner", "Pempek Lenjer", "900 m"),
        nearby("belanja", "Palembang Square", "1,9 km")
      ],
      desc: "Kost asri di Kemuning dengan AC dan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0825-3768-4232", since: "2016", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2650000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2800000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 48, y: 58, campus: "ukmc", daysAgo: 34,
      reviewList: [
        { name: "Ayu N.", rating: 4.5, date: "2026-11-25", text: "Pemilik ramah dan cepat merespons chat. Keluhan cepat ditangani karena pengelola tinggal di lokasi." },
        { name: "Fitri S.", rating: 1.5, date: "2026-08-01", text: "Kamar tidak sesuai foto. Tetangga sering berisik malam hari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Salsa R.", rating: 4, date: "2026-11-02", text: "Air panas lancar tiap pagi. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "studio-17-suites",
      name: "Kost Studio 17 Suites",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 135, Kemuning, Palembang",
      category: "Campur", price: 3000000, priceMax: 3300000,
      rating: 4.6, reviews: 62, totalRooms: 21, availableRooms: 2,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "ac", "dapur", "parkir"],
      rules: ["pasutri", "dokumen", "hewan", "karyawan", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,4 km"),
        nearby("kampus", "Universitas Sriwijaya", "1,5 km"),
        nearby("transport", "Terminal Karya Jaya", "2,8 km"),
        nearby("kuliner", "Pasar Cinde", "1,4 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,2 km")
      ],
      desc: "Kost nyaman di Kemuning dengan AC dan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Sofyan Hakim", phone: "0878-6562-8594", since: "2021", responseMins: 28, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 3150000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 39, y: 30, campus: "binadarma", daysAgo: 4,
      reviewList: [
        { name: "Dimas P.", rating: 5, date: "2026-09-12", text: "Air panas lancar tiap pagi. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja." },
        { name: "Yusuf A.", rating: 2, date: "2026-10-12", text: "Sering ada kecoa di kamar mandi. Tetangga sering berisik malam hari." },
        { name: "Putri D.", rating: 4.5, date: "2026-11-19", text: "Lingkungan tenang, tetangga ramah. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "bu-nur",
      name: "Kost Bu Nur",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 75, Kemuning, Palembang",
      category: "Campur", price: 1000000, priceMax: 1750000,
      rating: 4.4, reviews: 43, totalRooms: 11, availableRooms: 6,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "gym", "ac", "kulkas", "meja", "dapur"],
      rules: ["penghuni", "pasutri", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,9 km"),
        nearby("kampus", "Universitas Bina Darma", "650 m"),
        nearby("transport", "Stasiun Kertapati", "2,6 km"),
        nearby("kuliner", "Pempek Lenjer", "2 km"),
        nearby("belanja", "Palembang Trade Center", "2,8 km")
      ],
      desc: "Kost modern di Kemuning dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Sofyan Hakim", phone: "0816-6621-3533", since: "2023", responseMins: 16, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1400000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 36, y: 46, campus: "ukmc", daysAgo: 13,
      reviewList: [
        { name: "Rizky A.", rating: 3, date: "2026-08-19", text: "WiFi lemah, sering putus. Kulkas bersama selalu penuh." },
        { name: "Rizky A.", rating: 4.5, date: "2026-09-01", text: "Harga sesuai fasilitas yang didapat. Lokasi di Kemuning memudahkan mobilitas sehari-hari. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "naya-kost",
      name: "Naya Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Rimba Kemuning No. 148, Kemuning, Palembang",
      category: "Campur", price: 500000, priceMax: 850000,
      rating: 4.3, reviews: 117, totalRooms: 12, availableRooms: 5,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "kulkas", "gym", "dapur"],
      rules: ["24jam", "hewan", "tenggat", "penghuni", "merokok"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "3 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,1 km"),
        nearby("transport", "Terminal Karya Jaya", "4,3 km"),
        nearby("kuliner", "Pempek Lenjer", "1 km"),
        nearby("belanja", "Palembang Trade Center", "1,3 km")
      ],
      desc: "Kost nyaman di Kemuning dengan AC dan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0840-9399-1934", since: "2019", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 700000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 850000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 65, y: 46, campus: "poltekkes", daysAgo: 41,
      reviewList: [
        { name: "Maya L.", rating: 2, date: "2026-09-15", text: "Kamar mandi luar antre tiap pagi. Tagihan listrik kadang tidak jelas. Semoga segera diperbaiki." },
        { name: "Sekar N.", rating: 2, date: "2026-08-16", text: "Pemilik lambat merespons keluhan. Parkir kurang aman tanpa CCTV. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "wisma-cendana",
      name: "Wisma Cendana",
      city: "Palembang", province: "Sumatera Selatan", district: "Kemuning",
      address: "Jl. Jenderal Sudirman No. 141, Kemuning, Palembang",
      category: "Campur", price: 2000000, priceMax: 2450000,
      rating: 4.8, reviews: 96, totalRooms: 17, availableRooms: 5,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "wifi", "parkir", "cctv", "air", "dapur", "ac"],
      rules: ["keluarga", "pasutri", "merokok", "tenggat", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "750 m"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,2 km"),
        nearby("transport", "Stasiun Kertapati", "2,5 km"),
        nearby("kuliner", "Warung Tekwan", "550 m"),
        nearby("belanja", "Palembang Trade Center", "1,8 km")
      ],
      desc: "Kost bersih di Kemuning dengan AC dan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Lestari Ningsih", phone: "0837-6670-7407", since: "2019", responseMins: 2, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2250000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2450000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 70, y: 51, campus: "tridinanti", daysAgo: 6,
      reviewList: [
        { name: "Dinda P.", rating: 5, date: "2026-08-03", text: "Pemilik ramah dan cepat merespons chat. Keamanan 24 jam membuat tenang. Akan perpanjang sewa tahun depan." },
        { name: "Dimas P.", rating: 4, date: "2026-09-02", text: "Kamar luas dan selalu terawat. Dekat warung makan dan minimarket." }
      ]
    },
    {
      id: "kemang-agung",
      name: "Kemang Agung",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 102, Kertapati, Palembang",
      category: "Campur", price: 1000000, priceMax: 1550000,
      rating: 4.4, reviews: 21, totalRooms: 26, availableRooms: 7,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "laundry", "kulkas"],
      rules: ["tamu", "merokok", "tenggat", "hewan", "dokumen"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,2 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "900 m"),
        nearby("transport", "Terminal Karya Jaya", "3,7 km"),
        nearby("kuliner", "Pasar Plaju", "600 m"),
        nearby("belanja", "Ramayana Palembang", "3 km")
      ],
      desc: "Kost modern di Kertapati dengan AC dan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Marlina", phone: "0875-9784-8031", since: "2016", responseMins: 2, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1300000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 30, y: 38, campus: "poltekkes", daysAgo: 36,
      reviewList: [
        { name: "Dimas P.", rating: 2.5, date: "2026-11-01", text: "Pemilik lambat merespons keluhan. Suara bising dari jalan masuk ke kamar. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Agus T.", rating: 4, date: "2026-11-14", text: "Air panas lancar tiap pagi. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "ranaya-kontrakan",
      name: "Ranaya Kontrakan",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 128, Kertapati, Palembang",
      category: "Campur", price: 1000000, priceMax: 1500000,
      rating: 4.1, reviews: 78, totalRooms: 9, availableRooms: 1,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "laundry", "ac", "meja", "cctv", "jemur", "kulkas"],
      rules: ["tenggat", "dokumen", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,2 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,4 km"),
        nearby("transport", "Stasiun Kertapati", "3,2 km"),
        nearby("kuliner", "Warung Tekwan", "1,5 km"),
        nearby("belanja", "Palembang Square", "2,1 km")
      ],
      desc: "Kost bersih di Kertapati dengan AC dan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0885-4283-2961", since: "2022", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1250000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1500000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 36, y: 63, campus: "binadarma", daysAgo: 33,
      reviewList: [
        { name: "Hendrik J.", rating: 5, date: "2026-11-17", text: "Dapur bersama rapi dan bisa masak sendiri. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." },
        { name: "Sekar N.", rating: 4, date: "2026-09-26", text: "Pemilik ramah dan cepat merespons chat. Keamanan 24 jam membuat tenang. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "kosan-cek-elok",
      name: "Kosan Cek Elok",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 87, Kertapati, Palembang",
      category: "Campur", price: 500000, priceMax: 1150000,
      rating: 4.5, reviews: 128, totalRooms: 22, availableRooms: 6,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "air", "jemur", "tv", "dapur", "wifi", "kulkas"],
      rules: ["keluarga", "merokok", "karyawan", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,3 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "900 m"),
        nearby("transport", "Terminal Karya Jaya", "2,1 km"),
        nearby("kuliner", "Pempek Lenjer", "450 m"),
        nearby("belanja", "Palembang Square", "1 km")
      ],
      desc: "Kost nyaman di Kertapati dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0838-1313-6723", since: "2019", responseMins: 23, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 850000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1150000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: { label: "Diskon 150rb", oldPrice: 650000 }, x: 67, y: 28, campus: "polsri", daysAgo: 30,
      reviewList: [
        { name: "Hendra G.", rating: 4, date: "2026-08-08", text: "Kamar luas dan selalu terawat. Lokasi di Kertapati memudahkan mobilitas sehari-hari." },
        { name: "Reza F.", rating: 4, date: "2026-09-10", text: "Kamar bersih dan AC-nya dingin. Lokasi di Kertapati memudahkan mobilitas sehari-hari. Nilai lima untuk keramahan pemilik." },
        { name: "Riko A.", rating: 3, date: "2026-10-23", text: "Pemilik lambat merespons keluhan. Perbaikan lumayan lama padahal sudah dikabari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "ibu-dewi",
      name: "Kost Ibu Dewi",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Lorong Patria No. 126, Kertapati, Palembang",
      category: "Campur", price: 1500000, priceMax: 1800000,
      rating: 4.7, reviews: 31, totalRooms: 13, availableRooms: 5,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "meja", "kulkas", "tv"],
      rules: ["tamu", "merokok", "pasutri", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,2 km"),
        nearby("kampus", "Universitas PGRI Palembang", "550 m"),
        nearby("transport", "Terminal Karya Jaya", "1,9 km"),
        nearby("kuliner", "Warung Tekwan", "550 m"),
        nearby("belanja", "Palembang Trade Center", "2,7 km")
      ],
      desc: "Kost nyaman di Kertapati dengan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0860-6900-7663", since: "2018", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1650000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: null, x: 46, y: 37, campus: "umpg", daysAgo: 13,
      reviewList: [
        { name: "Rangga P.", rating: 4.5, date: "2026-11-12", text: "Harga sesuai fasilitas yang didapat. Halaman luas untuk parkir motor. Nilai lima untuk keramahan pemilik." },
        { name: "Maya L.", rating: 3, date: "2026-09-12", text: "Water heater sering tidak panas. Tetangga sering berisik malam hari." },
        { name: "Sekar N.", rating: 5, date: "2026-11-01", text: "Dapur bersama rapi dan bisa masak sendiri. Keluhan cepat ditangani karena pengelola tinggal di lokasi." }
      ]
    },
    {
      id: "perdana-5",
      name: "Kost Perdana 5",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 8, Kertapati, Palembang",
      category: "Campur", price: 2000000, priceMax: 2500000,
      rating: 4.3, reviews: 117, totalRooms: 18, availableRooms: 0,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "gym", "parkir", "ac", "meja", "jemur", "kulkas"],
      rules: ["24jam", "merokok", "keluarga"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,7 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,2 km"),
        nearby("transport", "Stasiun Kertapati", "1,6 km"),
        nearby("kuliner", "Pasar Cinde", "950 m"),
        nearby("belanja", "Palembang Icon Mall", "3,2 km")
      ],
      desc: "Kost strategis di Kertapati dengan AC dan WiFi serta lantai keramik baru. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0856-3971-7960", since: "2021", responseMins: 5, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2250000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2500000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: { label: "Diskon 150rb", oldPrice: 2150000 }, x: 50, y: 52, campus: "polsri", daysAgo: 6,
      reviewList: [
        { name: "Nadia H.", rating: 3, date: "2026-08-02", text: "Water heater sering tidak panas. Tagihan listrik kadang tidak jelas. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Hendra G.", rating: 2, date: "2026-09-01", text: "WiFi lemah, sering putus. Air panas mati berhari-hari." },
        { name: "Rizky A.", rating: 4.5, date: "2026-10-17", text: "Kamar luas dan selalu terawat. Batas kunjungan jelas dan dijaga. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "windi-kost",
      name: "Windi Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Lorong Patria No. 143, Kertapati, Palembang",
      category: "Campur", price: 1500000, priceMax: 2000000,
      rating: 4.7, reviews: 32, totalRooms: 24, availableRooms: 3,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "wifi", "tv", "kulkas", "jemur", "air", "gym", "ac"],
      rules: ["penghuni", "keluarga", "tenggat"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,6 km"),
        nearby("kampus", "Universitas Bina Darma", "3,4 km"),
        nearby("transport", "Terminal Karya Jaya", "4,7 km"),
        nearby("kuliner", "Pempek Lenjer", "2 km"),
        nearby("belanja", "Ramayana Palembang", "1,3 km")
      ],
      desc: "Kost bersih di Kertapati dengan AC dan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0894-8401-7632", since: "2021", responseMins: 7, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2000000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 32, y: 54, campus: "unsri", daysAgo: 4,
      reviewList: [
        { name: "Rizky A.", rating: 3, date: "2026-09-13", text: "Water heater sering tidak panas. Parkir kurang aman tanpa CCTV. Cukup kecewa dengan layanannya." },
        { name: "Vina C.", rating: 5, date: "2026-11-02", text: "Lokasi dekat kampus, jalan kaki sebentar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "kertapati-karya-jaya",
      name: "Kertapati Karya Jaya",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 86, Kertapati, Palembang",
      category: "Campur", price: 3000000, priceMax: 3500000,
      rating: 4.3, reviews: 33, totalRooms: 11, availableRooms: 7,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "cctv", "wifi", "dapur"],
      rules: ["dokumen", "24jam", "merokok", "hewan", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "650 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,3 km"),
        nearby("transport", "Stasiun Kertapati", "4,3 km"),
        nearby("kuliner", "Pasar Plaju", "950 m"),
        nearby("belanja", "Palembang Trade Center", "3 km")
      ],
      desc: "Kost asri di Kertapati dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0858-3047-5408", since: "2016", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 3250000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3500000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 70, y: 49, campus: "ukmc", daysAgo: 33,
      reviewList: [
        { name: "Agus T.", rating: 1.5, date: "2026-10-20", text: "Kamar sempit dan pengap. Perbaikan lumayan lama padahal sudah dikabari. Cukup kecewa dengan layanannya." },
        { name: "Bayu S.", rating: 4.5, date: "2026-09-07", text: "Dapur bersama rapi dan bisa masak sendiri. Kamar sesuai foto, tidak ada kejutan. Cocok untuk mahasiswa dan pekerja." },
        { name: "Ilham B.", rating: 4, date: "2026-09-22", text: "Air panas lancar tiap pagi. Sinyal ponsel kuat di semua sudut kamar." }
      ]
    },
    {
      id: "imelda-kost",
      name: "Imelda Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Putri Dayang Rindu No. 55, Kertapati, Palembang",
      category: "Campur", price: 1000000, priceMax: 1250000,
      rating: 4.5, reviews: 72, totalRooms: 7, availableRooms: 2,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "ac", "jemur", "tv", "kulkas", "meja", "laundry"],
      rules: ["merokok", "karyawan", "tamu", "keluarga", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,3 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3 km"),
        nearby("transport", "Stasiun Kertapati", "2 km"),
        nearby("kuliner", "Pasar Plaju", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "3,2 km")
      ],
      desc: "Kost asri di Kertapati dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0870-9147-3856", since: "2019", responseMins: 18, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1150000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1250000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 51, y: 64, campus: "tridinanti", daysAgo: 19,
      reviewList: [
        { name: "Ilham B.", rating: 4, date: "2026-10-16", text: "Dapur bersama rapi dan bisa masak sendiri. Bersama teman satu kos juga nyaman." },
        { name: "Sri M.", rating: 4, date: "2026-08-28", text: "Laundry kiloan tinggal beberapa langkah. Listrik token tidak pernah bermasalah. Recommended buat yang cari kos nyaman." },
        { name: "Salsa R.", rating: 2, date: "2026-11-18", text: "Kamar sempit dan pengap. Air panas mati berhari-hari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "roy-kost",
      name: "Roy Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Kertapati",
      address: "Jl. Lorong Patria No. 55, Kertapati, Palembang",
      category: "Campur", price: 1500000, priceMax: 1850000,
      rating: 4.7, reviews: 122, totalRooms: 14, availableRooms: 5,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "cctv", "ac", "kulkas", "air", "laundry", "dapur", "gym"],
      rules: ["karyawan", "tenggat", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,5 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,9 km"),
        nearby("transport", "Stasiun Kertapati", "3,8 km"),
        nearby("kuliner", "Warung Tekwan", "750 m"),
        nearby("belanja", "Palembang Trade Center", "3,3 km")
      ],
      desc: "Kost modern di Kertapati dengan AC dan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0886-4347-4246", since: "2019", responseMins: 18, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1700000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1850000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 40, y: 36, campus: "unsri", daysAgo: 30,
      reviewList: [
        { name: "Ayu N.", rating: 3, date: "2026-09-17", text: "Water heater sering tidak panas. Kulkas bersama selalu penuh. Tidak akan saya perpanjang." },
        { name: "Salsa R.", rating: 4, date: "2026-09-15", text: "Kamar luas dan selalu terawat. Listrik token tidak pernah bermasalah. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "white-kost",
      name: "White Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. Jenderal Ahmad Yani No. 112, Plaju, Palembang",
      category: "Campur", price: 1500000, priceMax: 2100000,
      rating: 4.6, reviews: 113, totalRooms: 18, availableRooms: 3,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "kulkas", "cctv", "jemur"],
      rules: ["dokumen", "karyawan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,6 km"),
        nearby("kampus", "Universitas Bina Darma", "550 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,4 km"),
        nearby("kuliner", "Pasar Cinde", "1,6 km"),
        nearby("belanja", "Ramayana Palembang", "1,4 km")
      ],
      desc: "Kost nyaman di Plaju dengan WiFi serta lantai keramik baru. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0857-8558-7571", since: "2019", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 50, y: 51, campus: "binadarma", daysAgo: 5,
      reviewList: [
        { name: "Rizky A.", rating: 3, date: "2026-10-22", text: "Kamar tidak sesuai foto. Perbaikan lumayan lama padahal sudah dikabari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Ilham B.", rating: 5, date: "2026-10-02", text: "Parkir aman karena ada CCTV. Lokasi di Plaju memudahkan mobilitas sehari-hari." },
        { name: "Fajar N.", rating: 3, date: "2026-09-19", text: "Pemilik lambat merespons keluhan. Air panas mati berhari-hari." }
      ]
    },
    {
      id: "kosan-86",
      name: "Kosan 86",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. Jenderal Ahmad Yani No. 85, Plaju, Palembang",
      category: "Campur", price: 1000000, priceMax: 1200000,
      rating: 4.8, reviews: 90, totalRooms: 8, availableRooms: 4,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "meja", "parkir"],
      rules: ["tenggat", "hewan", "keluarga", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "3 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4 km"),
        nearby("kuliner", "Pempek Lenjer", "1,5 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,2 km")
      ],
      desc: "Kost tenang di Plaju dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0898-7600-5253", since: "2020", responseMins: 23, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1100000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1200000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 200rb", oldPrice: 1200000 }, x: 33, y: 41, campus: "tridinanti", daysAgo: 10,
      reviewList: [
        { name: "Lina W.", rating: 5, date: "2026-08-06", text: "Harga sesuai fasilitas yang didapat. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja." },
        { name: "Vina C.", rating: 4.5, date: "2026-08-01", text: "Lingkungan tenang, tetangga ramah. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja." },
        { name: "Dimas P.", rating: 4.5, date: "2026-08-08", text: "Kamar luas dan selalu terawat. Bersama teman satu kos juga nyaman. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "yuni",
      name: "Kost Yuni",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. Jenderal Ahmad Yani No. 127, Plaju, Palembang",
      category: "Campur", price: 1000000, priceMax: 1450000,
      rating: 4.5, reviews: 24, totalRooms: 13, availableRooms: 9,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "cctv", "dapur", "tv", "laundry", "meja"],
      rules: ["tenggat", "karyawan", "24jam"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,8 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,1 km"),
        nearby("kuliner", "Pasar Plaju", "1,1 km"),
        nearby("belanja", "Palembang Trade Center", "950 m")
      ],
      desc: "Kost modern di Plaju dengan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0861-1708-5918", since: "2023", responseMins: 29, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 1250000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1450000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 38, y: 56, campus: "ukmc", daysAgo: 15,
      reviewList: [
        { name: "Ayu N.", rating: 5, date: "2026-08-13", text: "Kamar bersih dan AC-nya dingin. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." },
        { name: "Nadia H.", rating: 4, date: "2026-09-24", text: "Laundry kiloan tinggal beberapa langkah. Kamar sesuai foto, tidak ada kejutan. Cocok untuk mahasiswa dan pekerja." },
        { name: "Fajar N.", rating: 4, date: "2026-11-04", text: "Lokasi dekat kampus, jalan kaki sebentar. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "rumah-papa",
      name: "Kos Rumah Papa",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 79, Plaju, Palembang",
      category: "Campur", price: 2000000, priceMax: 2550000,
      rating: 4.8, reviews: 131, totalRooms: 26, availableRooms: 7,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "laundry", "tv", "gym", "dapur", "cctv", "air"],
      rules: ["hewan", "dokumen", "keluarga", "pasutri", "tamu"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,2 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,4 km"),
        nearby("transport", "Terminal Karya Jaya", "1,7 km"),
        nearby("kuliner", "Pasar Cinde", "1,5 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,7 km")
      ],
      desc: "Kost bersih di Plaju dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0815-4531-3664", since: "2018", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2300000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2550000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 200rb", oldPrice: 2200000 }, x: 42, y: 26, campus: "unsri", daysAgo: 38,
      reviewList: [
        { name: "Citra M.", rating: 4, date: "2026-10-27", text: "Kamar luas dan selalu terawat. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Akan perpanjang sewa tahun depan." },
        { name: "Yuni K.", rating: 3, date: "2026-11-09", text: "WiFi lemah, sering putus. Perbaikan lumayan lama padahal sudah dikabari. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "malyadi",
      name: "Kost Malyadi",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 9, Plaju, Palembang",
      category: "Campur", price: 2500000, priceMax: 2850000,
      rating: 4.5, reviews: 82, totalRooms: 18, availableRooms: 2,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "parkir", "air", "cctv"],
      rules: ["dokumen", "hewan", "keluarga", "penghuni", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,7 km"),
        nearby("kampus", "Universitas PGRI Palembang", "1,6 km"),
        nearby("transport", "Stasiun Kertapati", "2,3 km"),
        nearby("kuliner", "Pasar Cinde", "1,6 km"),
        nearby("belanja", "Palembang Square", "1,6 km")
      ],
      desc: "Kost asri di Plaju dengan AC dan WiFi serta kamar terang. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0862-5660-1334", since: "2019", responseMins: 19, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2700000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2850000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 71, y: 53, campus: "poltekkes", daysAgo: 33,
      reviewList: [
        { name: "Tio W.", rating: 4, date: "2026-10-06", text: "WiFi kencang, nyaman buat kuliah online. Batas kunjungan jelas dan dijaga." },
        { name: "Lina W.", rating: 4.5, date: "2026-10-18", text: "Air panas lancar tiap pagi. Kamar sesuai foto, tidak ada kejutan." },
        { name: "Vina C.", rating: 3, date: "2026-11-18", text: "Pemilik lambat merespons keluhan. Suara bising dari jalan masuk ke kamar. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "wisma-pelaju-ii",
      name: "Wisma Pelaju II",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 64, Plaju, Palembang",
      category: "Campur", price: 2500000, priceMax: 3200000,
      rating: 4.7, reviews: 34, totalRooms: 10, availableRooms: 6,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "cctv", "air", "jemur", "tv", "gym", "meja"],
      rules: ["karyawan", "dokumen", "hewan", "pasutri", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,5 km"),
        nearby("kampus", "Universitas Sriwijaya", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "4,1 km"),
        nearby("kuliner", "Warung Tekwan", "1,6 km"),
        nearby("belanja", "Bukit Indah Plaza", "3 km")
      ],
      desc: "Kost nyaman di Plaju dengan WiFi serta lantai keramik baru. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0876-4760-5163", since: "2021", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2850000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 2700000 }, x: 40, y: 51, campus: "binadarma", daysAgo: 23,
      reviewList: [
        { name: "Agus T.", rating: 2, date: "2026-08-28", text: "Kamar sempit dan pengap. Parkir kurang aman tanpa CCTV. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Yuni K.", rating: 4.5, date: "2026-08-02", text: "Lokasi dekat kampus, jalan kaki sebentar. Keamanan 24 jam membuat tenang. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "68",
      name: "Kos 68",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 89, Plaju, Palembang",
      category: "Campur", price: 2500000, priceMax: 3250000,
      rating: 4.7, reviews: 172, totalRooms: 10, availableRooms: 3,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "meja", "gym", "kulkas", "laundry"],
      rules: ["hewan", "pasutri", "keluarga", "karyawan", "penghuni"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "700 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,2 km"),
        nearby("kuliner", "Pempek Cindo", "800 m"),
        nearby("belanja", "Bukit Indah Plaza", "2 km")
      ],
      desc: "Kost asri di Plaju dengan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0825-1745-9539", since: "2023", responseMins: 3, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2900000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3250000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 64, y: 48, campus: "polsri", daysAgo: 36,
      reviewList: [
        { name: "Putri D.", rating: 4.5, date: "2026-09-24", text: "WiFi kencang, nyaman buat kuliah online. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." },
        { name: "Maya L.", rating: 4, date: "2026-08-24", text: "Kamar luas dan selalu terawat. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." },
        { name: "Hendra G.", rating: 4, date: "2026-11-01", text: "Lokasi dekat kampus, jalan kaki sebentar. Listrik token tidak pernah bermasalah." }
      ]
    },
    {
      id: "kosan-patimah",
      name: "Kosan Patimah",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 145, Plaju, Palembang",
      category: "Campur", price: 2500000, priceMax: 3150000,
      rating: 4.2, reviews: 65, totalRooms: 18, availableRooms: 5,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "cctv", "kulkas", "dapur", "tv", "air"],
      rules: ["dokumen", "keluarga", "penghuni", "tamu", "24jam"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "3,6 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "600 m"),
        nearby("transport", "Terminal Karya Jaya", "3,2 km"),
        nearby("kuliner", "Pempek Cindo", "1,9 km"),
        nearby("belanja", "Ramayana Palembang", "1,5 km")
      ],
      desc: "Kost strategis di Plaju dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0826-5236-2693", since: "2016", responseMins: 22, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3150000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: { label: "Diskon 150rb", oldPrice: 2650000 }, x: 57, y: 24, campus: "polsri", daysAgo: 22,
      reviewList: [
        { name: "Yusuf A.", rating: 3, date: "2026-10-19", text: "Kamar tidak sesuai foto. Tagihan listrik kadang tidak jelas. Cukup kecewa dengan layanannya." },
        { name: "Rangga P.", rating: 1.5, date: "2026-09-12", text: "Water heater sering tidak panas. Tagihan listrik kadang tidak jelas. Cukup kecewa dengan layanannya." },
        { name: "Riko A.", rating: 4, date: "2026-08-14", text: "Parkir aman karena ada CCTV. Sinyal ponsel kuat di semua sudut kamar. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "ir-hartini",
      name: "Kost Ir. Hartini",
      city: "Palembang", province: "Sumatera Selatan", district: "Plaju",
      address: "Jl. D.I. Panjaitan No. 83, Plaju, Palembang",
      category: "Campur", price: 1000000, priceMax: 1750000,
      rating: 4.2, reviews: 29, totalRooms: 10, availableRooms: 3,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "cctv", "jemur", "ac", "kulkas", "tv", "laundry"],
      rules: ["hewan", "pasutri", "dokumen"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,6 km"),
        nearby("kampus", "Universitas PGRI Palembang", "900 m"),
        nearby("transport", "Stasiun Kertapati", "4,4 km"),
        nearby("kuliner", "Pasar Cinde", "1,9 km"),
        nearby("belanja", "Ramayana Palembang", "1,3 km")
      ],
      desc: "Kost tenang di Plaju dengan AC dan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0868-3680-1760", since: "2022", responseMins: 10, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1400000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 51, y: 62, campus: "binadarma", daysAgo: 6,
      reviewList: [
        { name: "Riko A.", rating: 4, date: "2026-10-24", text: "Lingkungan tenang, tetangga ramah. Keluhan cepat ditangani karena pengelola tinggal di lokasi." },
        { name: "Sekar N.", rating: 1.5, date: "2026-08-12", text: "Dapur bersama sering berantakan. Kulkas bersama selalu penuh. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "4-putra",
      name: "Kost 4 Putra",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 20, Sako, Palembang",
      category: "Putra", price: 1000000, priceMax: 1700000,
      rating: 4.9, reviews: 73, totalRooms: 18, availableRooms: 7,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "ac", "kulkas", "parkir", "jemur"],
      rules: ["24jam", "penghuni", "dokumen", "karyawan", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,8 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,5 km"),
        nearby("transport", "Terminal Karya Jaya", "1,6 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Palembang Trade Center", "2,3 km")
      ],
      desc: "Kost modern di Sako dengan AC dan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0878-7795-4021", since: "2017", responseMins: 9, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1700000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 30, y: 43, campus: "umpg", daysAgo: 2,
      reviewList: [
        { name: "Fajar N.", rating: 4.5, date: "2026-11-08", text: "Kamar bersih dan AC-nya dingin. Keamanan 24 jam membuat tenang. Nilai lima untuk keramahan pemilik." },
        { name: "Tari M.", rating: 3, date: "2026-10-14", text: "Water heater sering tidak panas. Perbaikan lumayan lama padahal sudah dikabari. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "anak-rantau-kenten",
      name: "Kost Anak Rantau Kenten",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tunas Harapan No. 3, Sako, Palembang",
      category: "Campur", price: 2500000, priceMax: 3300000,
      rating: 4.4, reviews: 65, totalRooms: 11, availableRooms: 4,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "meja", "tv", "air"],
      rules: ["tenggat", "hewan", "penghuni", "keluarga", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "2,3 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,7 km"),
        nearby("transport", "Terminal Karya Jaya", "1,4 km"),
        nearby("kuliner", "Pempek Lenjer", "600 m"),
        nearby("belanja", "Palembang Trade Center", "1,2 km")
      ],
      desc: "Kost tenang di Sako dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Lestari Ningsih", phone: "0894-3661-1888", since: "2022", responseMins: 27, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2900000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 34, y: 62, campus: "ukmc", daysAgo: 28,
      reviewList: [
        { name: "Riko A.", rating: 1.5, date: "2026-09-17", text: "WiFi lemah, sering putus. Tetangga sering berisik malam hari." },
        { name: "Salsa R.", rating: 2, date: "2026-10-02", text: "Water heater sering tidak panas. Air panas mati berhari-hari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Vina C.", rating: 2, date: "2026-08-13", text: "Dapur bersama sering berantakan. Air panas mati berhari-hari. Perlu pertimbangan lagi sebelum sewa." }
      ]
    },
    {
      id: "rina",
      name: "Kost Rina",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tunas Harapan No. 97, Sako, Palembang",
      category: "Campur", price: 1000000, priceMax: 1200000,
      rating: 4.6, reviews: 14, totalRooms: 23, availableRooms: 5,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "laundry", "air", "meja", "parkir", "ac", "cctv", "tv"],
      rules: ["karyawan", "penghuni", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,2 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,2 km"),
        nearby("kuliner", "Pasar Plaju", "950 m"),
        nearby("belanja", "Palembang Square", "2 km")
      ],
      desc: "Kost bersih di Sako dengan AC dan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0845-7663-9421", since: "2018", responseMins: 19, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1100000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1200000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 1150000 }, x: 31, y: 48, campus: "umpg", daysAgo: 7,
      reviewList: [
        { name: "Lina W.", rating: 2.5, date: "2026-11-26", text: "Kamar mandi luar antre tiap pagi. Tagihan listrik kadang tidak jelas. Tidak akan saya perpanjang." },
        { name: "Budi R.", rating: 3, date: "2026-10-05", text: "Sering ada kecoa di kamar mandi. Perbaikan lumayan lama padahal sudah dikabari. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "lina-kost",
      name: "Lina Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 132, Sako, Palembang",
      category: "Campur", price: 2000000, priceMax: 2700000,
      rating: 4.5, reviews: 151, totalRooms: 10, availableRooms: 2,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "tv", "ac", "gym"],
      rules: ["tenggat", "karyawan", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,8 km"),
        nearby("kampus", "Universitas Bina Darma", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,3 km"),
        nearby("kuliner", "Pempek Lenjer", "700 m"),
        nearby("belanja", "Palembang Icon Mall", "3,3 km")
      ],
      desc: "Kost asri di Sako dengan AC dan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0814-9048-3543", since: "2017", responseMins: 27, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 2350000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2700000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 2200000 }, x: 57, y: 34, campus: "polsri", daysAgo: 30,
      reviewList: [
        { name: "Yusuf A.", rating: 2, date: "2026-11-16", text: "WiFi lemah, sering putus. Kulkas bersama selalu penuh. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Dinda P.", rating: 4, date: "2026-08-10", text: "Lingkungan tenang, tetangga ramah. Kamar sesuai foto, tidak ada kejutan. Sudah dua bulan di sini, betah." },
        { name: "Andi K.", rating: 4, date: "2026-09-17", text: "Kamar mandi dalam bersih dan tidak bau. Keamanan 24 jam membuat tenang. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "swadaya",
      name: "Kost Swadaya",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 106, Sako, Palembang",
      category: "Campur", price: 1500000, priceMax: 1800000,
      rating: 4.6, reviews: 146, totalRooms: 23, availableRooms: 2,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "ac", "parkir", "gym", "meja", "jemur", "cctv"],
      rules: ["tenggat", "pasutri", "24jam", "karyawan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,4 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,9 km"),
        nearby("transport", "Terminal Karya Jaya", "2,4 km"),
        nearby("kuliner", "Warung Tekwan", "1,7 km"),
        nearby("belanja", "Palembang Square", "1,1 km")
      ],
      desc: "Kost asri di Sako dengan AC dan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0836-3021-4909", since: "2023", responseMins: 25, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1650000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 49, y: 44, campus: "umpg", daysAgo: 41,
      reviewList: [
        { name: "Fitri S.", rating: 4.5, date: "2026-11-24", text: "Air panas lancar tiap pagi. Listrik token tidak pernah bermasalah. Cocok untuk mahasiswa dan pekerja." },
        { name: "Salsa R.", rating: 2.5, date: "2026-10-21", text: "Kamar tidak sesuai foto. Tagihan listrik kadang tidak jelas. Semoga segera diperbaiki." },
        { name: "Andi K.", rating: 2.5, date: "2026-11-14", text: "Dapur bersama sering berantakan. Tagihan listrik kadang tidak jelas." }
      ]
    },
    {
      id: "ummu-aufa",
      name: "Kost Ummu Aufa",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 84, Sako, Palembang",
      category: "Campur", price: 500000, priceMax: 850000,
      rating: 4.9, reviews: 33, totalRooms: 13, availableRooms: 4,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "gym", "wifi", "meja", "kulkas", "parkir", "laundry", "ac"],
      rules: ["24jam", "dokumen", "keluarga", "hewan"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,2 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,4 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Pempek Lenjer", "1,4 km"),
        nearby("belanja", "Palembang Icon Mall", "3,6 km")
      ],
      desc: "Kost bersih di Sako dengan AC dan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0815-5735-3402", since: "2023", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 700000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 850000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 37, y: 30, campus: "umpg", daysAgo: 8,
      reviewList: [
        { name: "Ilham B.", rating: 2, date: "2026-09-19", text: "Water heater sering tidak panas. Perbaikan lumayan lama padahal sudah dikabari." },
        { name: "Rangga P.", rating: 5, date: "2026-09-02", text: "Kamar mandi dalam bersih dan tidak bau. Batas kunjungan jelas dan dijaga. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "jessica",
      name: "Kost Jessica",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 17, Sako, Palembang",
      category: "Campur", price: 1000000, priceMax: 1650000,
      rating: 4.7, reviews: 179, totalRooms: 22, availableRooms: 4,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "tv", "meja", "laundry", "cctv", "kulkas"],
      rules: ["tenggat", "24jam", "merokok", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,5 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,3 km"),
        nearby("transport", "Stasiun Kertapati", "4,8 km"),
        nearby("kuliner", "Pempek Lenjer", "1,9 km"),
        nearby("belanja", "Palembang Trade Center", "2,8 km")
      ],
      desc: "Kost modern di Sako dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Rina Kurniasih", phone: "0876-2467-8993", since: "2022", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1650000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: { label: "Diskon 100rb", oldPrice: 1100000 }, x: 67, y: 46, campus: "ukmc", daysAgo: 20,
      reviewList: [
        { name: "Fitri S.", rating: 2.5, date: "2026-09-14", text: "Water heater sering tidak panas. Kulkas bersama selalu penuh. Semoga segera diperbaiki." },
        { name: "Vina C.", rating: 1.5, date: "2026-11-24", text: "Kamar tidak sesuai foto. Tagihan listrik kadang tidak jelas. Tidak akan saya perpanjang." }
      ]
    },
    {
      id: "ibu-fatimah",
      name: "Kost Ibu Fatimah",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tanjung Pandan No. 47, Sako, Palembang",
      category: "Campur", price: 1000000, priceMax: 1650000,
      rating: 4.7, reviews: 61, totalRooms: 29, availableRooms: 7,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "jemur", "meja", "air"],
      rules: ["tamu", "karyawan", "penghuni", "keluarga"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,7 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,2 km"),
        nearby("transport", "Terminal Karya Jaya", "1,7 km"),
        nearby("kuliner", "Pempek Cindo", "1,3 km"),
        nearby("belanja", "Palembang Icon Mall", "3 km")
      ],
      desc: "Kost bersih di Sako dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0863-1490-5875", since: "2017", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1650000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 200rb", oldPrice: 1200000 }, x: 58, y: 48, campus: "binadarma", daysAgo: 31,
      reviewList: [
        { name: "Sri M.", rating: 5, date: "2026-09-19", text: "Kamar bersih dan AC-nya dingin. Sirkulasi udara baik sehingga kamar tidak pengap. Nilai lima untuk keramahan pemilik." },
        { name: "Yuni K.", rating: 3, date: "2026-10-17", text: "Sering ada kecoa di kamar mandi. Perbaikan lumayan lama padahal sudah dikabari. Tidak akan saya perpanjang." },
        { name: "Citra M.", rating: 5, date: "2026-11-06", text: "Kamar bersih dan AC-nya dingin. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "my-kost",
      name: "My Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sako",
      address: "Jl. Tunas Harapan No. 91, Sako, Palembang",
      category: "Campur", price: 1500000, priceMax: 2250000,
      rating: 4.6, reviews: 65, totalRooms: 25, availableRooms: 5,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "kulkas", "air", "dapur", "gym"],
      rules: ["dokumen", "tenggat", "keluarga"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,3 km"),
        nearby("kampus", "Universitas Bina Darma", "1,4 km"),
        nearby("transport", "Terminal Karya Jaya", "4,4 km"),
        nearby("kuliner", "Pasar Cinde", "1,6 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,3 km")
      ],
      desc: "Kost tenang di Sako dengan WiFi serta kasur nyaman. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0826-8258-3246", since: "2021", responseMins: 12, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1900000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Premium", promo: null, x: 34, y: 33, campus: "unsri", daysAgo: 41,
      reviewList: [
        { name: "Lina W.", rating: 5, date: "2026-11-15", text: "Kamar mandi dalam bersih dan tidak bau. Sinyal ponsel kuat di semua sudut kamar." },
        { name: "Tari M.", rating: 4.5, date: "2026-10-15", text: "Dapur bersama rapi dan bisa masak sendiri. Sirkulasi udara baik sehingga kamar tidak pengap. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "kostanisa",
      name: "Kostanisa",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 2, Seberang Ulu I, Palembang",
      category: "Campur", price: 3000000, priceMax: 3200000,
      rating: 4.4, reviews: 43, totalRooms: 21, availableRooms: 3,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "gym", "jemur", "meja", "dapur", "tv", "parkir"],
      rules: ["karyawan", "tamu", "pasutri", "penghuni", "hewan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "500 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,4 km"),
        nearby("transport", "Stasiun Kertapati", "4 km"),
        nearby("kuliner", "Pasar Plaju", "1,6 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,2 km")
      ],
      desc: "Kost tenang di Seberang Ulu I dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0826-6250-5272", since: "2020", responseMins: 24, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3100000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 34, y: 54, campus: "tridinanti", daysAgo: 44,
      reviewList: [
        { name: "Dimas P.", rating: 3, date: "2026-09-15", text: "Sering ada kecoa di kamar mandi. Parkir kurang aman tanpa CCTV. Tidak akan saya perpanjang." },
        { name: "Putri D.", rating: 4.5, date: "2026-10-25", text: "Lokasi dekat kampus, jalan kaki sebentar. Halaman luas untuk parkir motor. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "abidin-tni",
      name: "Kost Abidin TNI",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 134, Seberang Ulu I, Palembang",
      category: "Campur", price: 1500000, priceMax: 1950000,
      rating: 4.1, reviews: 176, totalRooms: 31, availableRooms: 9,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "wifi", "gym", "air", "jemur"],
      rules: ["tenggat", "karyawan", "24jam"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "750 m"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,9 km"),
        nearby("kuliner", "Pasar Plaju", "1,3 km"),
        nearby("belanja", "Ramayana Palembang", "2,7 km")
      ],
      desc: "Kost tenang di Seberang Ulu I dengan WiFi serta jendela lebar. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Darmawan", phone: "0878-2424-2332", since: "2017", responseMins: 13, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1750000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1950000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 39, y: 54, campus: "polsri", daysAgo: 41,
      reviewList: [
        { name: "Budi R.", rating: 2, date: "2026-10-07", text: "Sering ada kecoa di kamar mandi. Perbaikan lumayan lama padahal sudah dikabari." },
        { name: "Yusuf A.", rating: 5, date: "2026-08-18", text: "Parkir aman karena ada CCTV. Listrik token tidak pernah bermasalah. Akan perpanjang sewa tahun depan." },
        { name: "Lina W.", rating: 4, date: "2026-08-23", text: "Lingkungan tenang, tetangga ramah. Lokasi di Seberang Ulu I memudahkan mobilitas sehari-hari. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "melati",
      name: "Kost Melati",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 120, Seberang Ulu I, Palembang",
      category: "Campur", price: 2000000, priceMax: 2350000,
      rating: 4.7, reviews: 161, totalRooms: 11, availableRooms: 7,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "gym", "tv", "ac", "cctv", "meja", "dapur"],
      rules: ["pasutri", "karyawan", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,3 km"),
        nearby("kampus", "Universitas Sriwijaya", "1,6 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,4 km"),
        nearby("kuliner", "Pempek Lenjer", "1 km"),
        nearby("belanja", "Palembang Square", "3,7 km")
      ],
      desc: "Kost tenang di Seberang Ulu I dengan AC dan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0839-1477-8958", since: "2021", responseMins: 18, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2200000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 66, y: 24, campus: "unsri", daysAgo: 33,
      reviewList: [
        { name: "Rangga P.", rating: 4.5, date: "2026-11-20", text: "Kamar luas dan selalu terawat. Batas kunjungan jelas dan dijaga. Nilai lima untuk keramahan pemilik." },
        { name: "Agus T.", rating: 5, date: "2026-08-28", text: "Air panas lancar tiap pagi. Lokasi di Seberang Ulu I memudahkan mobilitas sehari-hari." },
        { name: "Ayu N.", rating: 4.5, date: "2026-08-15", text: "Air panas lancar tiap pagi. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "d-jhon",
      name: "Kost D'Jhon",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 94, Seberang Ulu I, Palembang",
      category: "Campur", price: 1500000, priceMax: 1950000,
      rating: 4.6, reviews: 127, totalRooms: 24, availableRooms: 4,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "gym", "dapur", "tv", "laundry"],
      rules: ["keluarga", "merokok", "tamu", "dokumen", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "2,1 km"),
        nearby("kampus", "Universitas PGRI Palembang", "3,5 km"),
        nearby("transport", "Stasiun Kertapati", "3 km"),
        nearby("kuliner", "Pasar Cinde", "650 m"),
        nearby("belanja", "Bukit Indah Plaza", "1000 m")
      ],
      desc: "Kost bersih di Seberang Ulu I dengan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0862-4098-9612", since: "2020", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1750000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1950000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: { label: "Diskon 100rb", oldPrice: 1600000 }, x: 43, y: 66, campus: "poltekkes", daysAgo: 38,
      reviewList: [
        { name: "Citra M.", rating: 4, date: "2026-08-26", text: "Lingkungan tenang, tetangga ramah. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." },
        { name: "Bayu S.", rating: 3, date: "2026-10-22", text: "WiFi lemah, sering putus. Parkir kurang aman tanpa CCTV." }
      ]
    },
    {
      id: "zhafira-kost",
      name: "Zhafira Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Mayjen H.M. Ryacudu No. 85, Seberang Ulu I, Palembang",
      category: "Campur", price: 1000000, priceMax: 1600000,
      rating: 4.8, reviews: 162, totalRooms: 7, availableRooms: 0,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "gym", "dapur", "parkir"],
      rules: ["tenggat", "hewan", "24jam", "merokok"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "750 m"),
        nearby("kampus", "STIE Tridinanti Palembang", "3 km"),
        nearby("transport", "Stasiun Kertapati", "1,1 km"),
        nearby("kuliner", "Pempek Lenjer", "850 m"),
        nearby("belanja", "Palembang Icon Mall", "3,1 km")
      ],
      desc: "Kost bersih di Seberang Ulu I dengan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0824-9174-9328", since: "2017", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1300000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1600000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 60, y: 46, campus: "poltekkes", daysAgo: 32,
      reviewList: [
        { name: "Ayu N.", rating: 4, date: "2026-08-02", text: "WiFi kencang, nyaman buat kuliah online. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." },
        { name: "Tio W.", rating: 4.5, date: "2026-11-01", text: "Laundry kiloan tinggal beberapa langkah. Dekat warung makan dan minimarket. Nilai lima untuk keramahan pemilik." },
        { name: "Bayu S.", rating: 3, date: "2026-08-12", text: "WiFi lemah, sering putus. Tetangga sering berisik malam hari. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "adinda-kost",
      name: "Adinda Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Mayjen H.M. Ryacudu No. 138, Seberang Ulu I, Palembang",
      category: "Campur", price: 2000000, priceMax: 2400000,
      rating: 4.2, reviews: 29, totalRooms: 28, availableRooms: 6,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "cctv", "tv", "meja", "laundry", "kulkas", "dapur"],
      rules: ["24jam", "tenggat", "keluarga"],
      nearby: [
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,3 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,3 km"),
        nearby("kuliner", "Pasar Plaju", "1 km"),
        nearby("belanja", "Ramayana Palembang", "2,3 km")
      ],
      desc: "Kost nyaman di Seberang Ulu I dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0899-7823-9284", since: "2016", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2200000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2400000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 61, y: 44, campus: "poltekkes", daysAgo: 11,
      reviewList: [
        { name: "Tari M.", rating: 5, date: "2026-10-24", text: "Kamar mandi dalam bersih dan tidak bau. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." },
        { name: "Rangga P.", rating: 5, date: "2026-10-08", text: "Parkir aman karena ada CCTV. Halaman luas untuk parkir motor. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "bunda-rina-kost",
      name: "Bunda Rina Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Mayjen H.M. Ryacudu No. 65, Seberang Ulu I, Palembang",
      category: "Campur", price: 2000000, priceMax: 2200000,
      rating: 4.2, reviews: 61, totalRooms: 6, availableRooms: 2,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "tv", "cctv"],
      rules: ["tamu", "dokumen", "24jam", "merokok", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,2 km"),
        nearby("kampus", "Universitas Sriwijaya", "3,1 km"),
        nearby("transport", "Stasiun Kertapati", "2,8 km"),
        nearby("kuliner", "Warung Tekwan", "1,2 km"),
        nearby("belanja", "Ramayana Palembang", "3,3 km")
      ],
      desc: "Kost asri di Seberang Ulu I dengan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Wulandari", phone: "0895-2789-8350", since: "2016", responseMins: 5, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2100000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2200000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 69, y: 42, campus: "umpg", daysAgo: 24,
      reviewList: [
        { name: "Dimas P.", rating: 5, date: "2026-09-20", text: "Pemilik ramah dan cepat merespons chat. Batas kunjungan jelas dan dijaga. Cocok untuk mahasiswa dan pekerja." },
        { name: "Hendra G.", rating: 5, date: "2026-08-20", text: "Parkir aman karena ada CCTV. Kamar sesuai foto, tidak ada kejutan. Sudah dua bulan di sini, betah." },
        { name: "Ilham B.", rating: 1.5, date: "2026-10-26", text: "WiFi lemah, sering putus. Perbaikan lumayan lama padahal sudah dikabari." }
      ]
    },
    {
      id: "sister-kost",
      name: "Sister Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 59, Seberang Ulu I, Palembang",
      category: "Campur", price: 1500000, priceMax: 2050000,
      rating: 4.2, reviews: 139, totalRooms: 17, availableRooms: 2,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "dapur", "cctv", "jemur"],
      rules: ["karyawan", "hewan", "keluarga", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1 km"),
        nearby("kampus", "Universitas Bina Darma", "1,8 km"),
        nearby("transport", "Stasiun Kertapati", "2,7 km"),
        nearby("kuliner", "Pempek Cindo", "800 m"),
        nearby("belanja", "Ramayana Palembang", "1,8 km")
      ],
      desc: "Kost tenang di Seberang Ulu I dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0872-7857-7077", since: "2020", responseMins: 23, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1800000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2050000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 48, y: 49, campus: "polsri", daysAgo: 36,
      reviewList: [
        { name: "Dimas P.", rating: 2, date: "2026-10-01", text: "Kamar tidak sesuai foto. Kulkas bersama selalu penuh. Cukup kecewa dengan layanannya." },
        { name: "Budi R.", rating: 5, date: "2026-10-10", text: "Parkir aman karena ada CCTV. Bersama teman satu kos juga nyaman." },
        { name: "Salsa R.", rating: 4.5, date: "2026-08-13", text: "Air panas lancar tiap pagi. Sinyal ponsel kuat di semua sudut kamar. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "h-mustofa-kost",
      name: "H. Mustofa Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu I",
      address: "Jl. Panca Usaha No. 45, Seberang Ulu I, Palembang",
      category: "Campur", price: 500000, priceMax: 1250000,
      rating: 4.8, reviews: 63, totalRooms: 4, availableRooms: 0,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "air", "gym", "tv", "jemur"],
      rules: ["hewan", "pasutri", "dokumen", "merokok", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,2 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "2,8 km"),
        nearby("transport", "Stasiun Kertapati", "1,2 km"),
        nearby("kuliner", "Pasar Cinde", "1 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,3 km")
      ],
      desc: "Kost nyaman di Seberang Ulu I dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0877-7962-1875", since: "2017", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 900000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1250000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 47, y: 35, campus: "binadarma", daysAgo: 13,
      reviewList: [
        { name: "Ayu N.", rating: 4, date: "2026-11-24", text: "Kamar bersih dan AC-nya dingin. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja." },
        { name: "Fajar N.", rating: 4, date: "2026-11-22", text: "Pemilik ramah dan cepat merespons chat. Halaman luas untuk parkir motor. Recommended buat yang cari kos nyaman." },
        { name: "Rizky A.", rating: 5, date: "2026-10-19", text: "WiFi kencang, nyaman buat kuliah online. Halaman luas untuk parkir motor. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "yasma",
      name: "Kost Yasma",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pertahanan No. 2, Seberang Ulu II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3400000,
      rating: 4.7, reviews: 24, totalRooms: 10, availableRooms: 2,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "gym", "laundry", "dapur", "cctv", "jemur"],
      rules: ["penghuni", "tenggat", "merokok", "hewan"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "2,7 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,3 km"),
        nearby("transport", "Terminal Karya Jaya", "3,1 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Bukit Indah Plaza", "2,6 km")
      ],
      desc: "Kost asri di Seberang Ulu II dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Nurhayati", phone: "0893-6843-5294", since: "2021", responseMins: 5, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 3200000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3400000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 3150000 }, x: 30, y: 68, campus: "ump", daysAgo: 36,
      reviewList: [
        { name: "Putri D.", rating: 4, date: "2026-10-06", text: "Laundry kiloan tinggal beberapa langkah. Lokasi di Seberang Ulu II memudahkan mobilitas sehari-hari." },
        { name: "Salsa R.", rating: 4, date: "2026-09-16", text: "Lingkungan tenang, tetangga ramah. Lokasi di Seberang Ulu II memudahkan mobilitas sehari-hari." }
      ]
    },
    {
      id: "pondok-putri-nabila",
      name: "Kost Pondok Putri Nabila",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pertahanan No. 26, Seberang Ulu II, Palembang",
      category: "Putri", price: 2000000, priceMax: 2400000,
      rating: 4.4, reviews: 67, totalRooms: 17, availableRooms: 5,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "ac", "cctv", "parkir", "tv"],
      rules: ["pasutri", "karyawan", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "550 m"),
        nearby("kampus", "Universitas Sriwijaya", "3,2 km"),
        nearby("transport", "Terminal Karya Jaya", "2,1 km"),
        nearby("kuliner", "Pasar Cinde", "1,1 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,4 km")
      ],
      desc: "Kost tenang di Seberang Ulu II dengan AC dan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0820-2068-8541", since: "2018", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2200000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2400000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 34, y: 40, campus: "poltekkes", daysAgo: 4,
      reviewList: [
        { name: "Sekar N.", rating: 4.5, date: "2026-11-11", text: "WiFi kencang, nyaman buat kuliah online. Sinyal ponsel kuat di semua sudut kamar. Nilai lima untuk keramahan pemilik." },
        { name: "Rangga P.", rating: 3, date: "2026-08-20", text: "Pemilik lambat merespons keluhan. Kulkas bersama selalu penuh. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "sehati-kost",
      name: "Sehati Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Jenderal Ahmad Yani No. 106, Seberang Ulu II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3300000,
      rating: 4.7, reviews: 36, totalRooms: 24, availableRooms: 6,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "cctv", "tv", "jemur"],
      rules: ["hewan", "penghuni", "keluarga", "tamu", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "700 m"),
        nearby("kampus", "Universitas Bina Darma", "1 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("kuliner", "Pasar Plaju", "1,4 km"),
        nearby("belanja", "Palembang Square", "2,6 km")
      ],
      desc: "Kost strategis di Seberang Ulu II dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0866-9888-7155", since: "2019", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 3150000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3300000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: null, x: 51, y: 67, campus: "unsri", daysAgo: 7,
      reviewList: [
        { name: "Hendra G.", rating: 4.5, date: "2026-11-27", text: "Lingkungan tenang, tetangga ramah. Sirkulasi udara baik sehingga kamar tidak pengap. Sudah dua bulan di sini, betah." },
        { name: "Rizky A.", rating: 4, date: "2026-08-21", text: "WiFi kencang, nyaman buat kuliah online. Kamar sesuai foto, tidak ada kejutan. Sudah dua bulan di sini, betah." },
        { name: "Fitri S.", rating: 2.5, date: "2026-09-25", text: "Kamar sempit dan pengap. Kulkas bersama selalu penuh." }
      ]
    },
    {
      id: "abet-kost",
      name: "Abet Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Jenderal Ahmad Yani No. 146, Seberang Ulu II, Palembang",
      category: "Campur", price: 2000000, priceMax: 2500000,
      rating: 4.4, reviews: 13, totalRooms: 13, availableRooms: 3,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "laundry", "jemur", "wifi", "gym"],
      rules: ["tamu", "karyawan", "penghuni", "merokok"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,5 km"),
        nearby("kampus", "Universitas PGRI Palembang", "1,8 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,1 km"),
        nearby("kuliner", "Pasar Cinde", "1,8 km"),
        nearby("belanja", "Bukit Indah Plaza", "1,3 km")
      ],
      desc: "Kost tenang di Seberang Ulu II dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0843-8532-7790", since: "2017", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2250000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2500000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 150rb", oldPrice: 2150000 }, x: 65, y: 32, campus: "unsri", daysAgo: 17,
      reviewList: [
        { name: "Tari M.", rating: 3, date: "2026-09-24", text: "Dapur bersama sering berantakan. Air panas mati berhari-hari. Tidak akan saya perpanjang." },
        { name: "Nadia H.", rating: 4.5, date: "2026-08-24", text: "Air panas lancar tiap pagi. Batas kunjungan jelas dan dijaga." }
      ]
    },
    {
      id: "kosan-kusuma-jaya",
      name: "Kosan Kusuma Jaya",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Jenderal Ahmad Yani No. 46, Seberang Ulu II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3550000,
      rating: 4.5, reviews: 138, totalRooms: 19, availableRooms: 7,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "jemur", "air"],
      rules: ["keluarga", "24jam", "karyawan", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,6 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,6 km"),
        nearby("transport", "Stasiun Kertapati", "4,1 km"),
        nearby("kuliner", "Pasar Cinde", "750 m"),
        nearby("belanja", "Palembang Icon Mall", "1,9 km")
      ],
      desc: "Kost bersih di Seberang Ulu II dengan WiFi serta kasur nyaman. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0841-5035-9441", since: "2016", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 3000000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 3300000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3550000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Pilihan", promo: null, x: 30, y: 52, campus: "ukmc", daysAgo: 18,
      reviewList: [
        { name: "Putri D.", rating: 2, date: "2026-11-22", text: "Pemilik lambat merespons keluhan. Kulkas bersama selalu penuh. Tidak akan saya perpanjang." },
        { name: "Riko A.", rating: 2.5, date: "2026-11-02", text: "Kamar tidak sesuai foto. Parkir kurang aman tanpa CCTV." }
      ]
    },
    {
      id: "mak-tin",
      name: "Kost Mak Tin",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Jenderal Ahmad Yani No. 119, Seberang Ulu II, Palembang",
      category: "Campur", price: 3000000, priceMax: 3200000,
      rating: 4.5, reviews: 63, totalRooms: 30, availableRooms: 8,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "tv", "ac", "gym", "air", "dapur", "kulkas"],
      rules: ["tenggat", "merokok", "karyawan", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,2 km"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,2 km"),
        nearby("kuliner", "Pasar Plaju", "1,4 km"),
        nearby("belanja", "Palembang Icon Mall", "3,1 km")
      ],
      desc: "Kost bersih di Seberang Ulu II dengan AC dan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0879-4699-2352", since: "2022", responseMins: 7, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 3100000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3200000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 58, y: 68, campus: "unsri", daysAgo: 19,
      reviewList: [
        { name: "Panji W.", rating: 4, date: "2026-10-07", text: "Parkir aman karena ada CCTV. Dekat warung makan dan minimarket." },
        { name: "Maya L.", rating: 2, date: "2026-11-21", text: "Water heater sering tidak panas. Kulkas bersama selalu penuh. Cukup kecewa dengan layanannya." }
      ]
    },
    {
      id: "shelo-kost",
      name: "Shelo Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pertahanan No. 94, Seberang Ulu II, Palembang",
      category: "Campur", price: 1500000, priceMax: 2250000,
      rating: 4.8, reviews: 13, totalRooms: 18, availableRooms: 5,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "kulkas", "meja", "wifi", "gym", "parkir", "laundry"],
      rules: ["24jam", "hewan", "tenggat", "tamu", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "1,8 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,6 km"),
        nearby("kuliner", "Pasar Cinde", "1,7 km"),
        nearby("belanja", "Bukit Indah Plaza", "850 m")
      ],
      desc: "Kost bersih di Seberang Ulu II dengan WiFi serta kamar terang. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0828-6891-8226", since: "2017", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 1500000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1900000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 50, y: 63, campus: "umpg", daysAgo: 43,
      reviewList: [
        { name: "Tari M.", rating: 4.5, date: "2026-11-12", text: "Kamar mandi dalam bersih dan tidak bau. Lokasi di Seberang Ulu II memudahkan mobilitas sehari-hari." },
        { name: "Fajar N.", rating: 4, date: "2026-11-25", text: "Kamar luas dan selalu terawat. Kamar sesuai foto, tidak ada kejutan." }
      ]
    },
    {
      id: "jaya-4",
      name: "Kost Jaya 4",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pertahanan No. 62, Seberang Ulu II, Palembang",
      category: "Campur", price: 1500000, priceMax: 1800000,
      rating: 4.6, reviews: 96, totalRooms: 10, availableRooms: 2,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "laundry", "dapur"],
      rules: ["tenggat", "pasutri", "24jam"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,9 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,3 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,9 km"),
        nearby("kuliner", "Pasar Cinde", "1,5 km"),
        nearby("belanja", "Palembang Icon Mall", "2,2 km")
      ],
      desc: "Kost nyaman di Seberang Ulu II dengan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Sofyan Hakim", phone: "0876-3278-3793", since: "2017", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 0, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1650000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 45, y: 59, campus: "ukmc", daysAgo: 1,
      reviewList: [
        { name: "Tari M.", rating: 4, date: "2026-09-23", text: "Laundry kiloan tinggal beberapa langkah. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." },
        { name: "Hendra G.", rating: 4, date: "2026-08-03", text: "Dapur bersama rapi dan bisa masak sendiri. Lokasi di Seberang Ulu II memudahkan mobilitas sehari-hari." }
      ]
    },
    {
      id: "vivi-residence",
      name: "Vivi Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Seberang Ulu II",
      address: "Jl. Pertahanan No. 35, Seberang Ulu II, Palembang",
      category: "Campur", price: 2000000, priceMax: 2250000,
      rating: 4.4, reviews: 59, totalRooms: 18, availableRooms: 6,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "air", "kulkas", "gym", "meja"],
      rules: ["tenggat", "tamu", "karyawan", "penghuni", "keluarga"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "650 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "3,2 km"),
        nearby("transport", "Terminal Karya Jaya", "4,7 km"),
        nearby("kuliner", "Pasar Plaju", "700 m"),
        nearby("belanja", "Bukit Indah Plaza", "1,8 km")
      ],
      desc: "Kost asri di Seberang Ulu II dengan WiFi serta jendela lebar. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Gusnawati", phone: "0844-1448-9669", since: "2017", responseMins: 19, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2150000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 40, y: 38, campus: "ukmc", daysAgo: 32,
      reviewList: [
        { name: "Fajar N.", rating: 4.5, date: "2026-11-16", text: "Laundry kiloan tinggal beberapa langkah. Dekat warung makan dan minimarket. Recommended buat yang cari kos nyaman." },
        { name: "Nadia H.", rating: 3, date: "2026-11-08", text: "Kamar sempit dan pengap. Suara bising dari jalan masuk ke kamar. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Ilham B.", rating: 5, date: "2026-09-24", text: "Laundry kiloan tinggal beberapa langkah. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "soraya",
      name: "Kost Soraya",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Dharma Bhakti No. 121, Sematang Borang, Palembang",
      category: "Campur", price: 2000000, priceMax: 2700000,
      rating: 4.6, reviews: 98, totalRooms: 11, availableRooms: 3,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "dapur", "wifi", "cctv", "laundry", "gym", "parkir"],
      rules: ["hewan", "merokok", "tenggat", "pasutri", "24jam"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "2,1 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "2,3 km"),
        nearby("transport", "Terminal Karya Jaya", "1,5 km"),
        nearby("kuliner", "Warung Tekwan", "1000 m"),
        nearby("belanja", "Bukit Indah Plaza", "1,9 km")
      ],
      desc: "Kost strategis di Sematang Borang dengan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0841-6688-1234", since: "2017", responseMins: 3, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 2350000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2700000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Pilihan", promo: null, x: 34, y: 32, campus: "ukmc", daysAgo: 11,
      reviewList: [
        { name: "Tari M.", rating: 5, date: "2026-09-12", text: "Harga sesuai fasilitas yang didapat. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Akan perpanjang sewa tahun depan." },
        { name: "Sekar N.", rating: 4.5, date: "2026-11-04", text: "Pemilik ramah dan cepat merespons chat. Kamar sesuai foto, tidak ada kejutan. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "ida-mustopa-kost",
      name: "Ida Mustopa Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Puri Indah No. 50, Sematang Borang, Palembang",
      category: "Campur", price: 1500000, priceMax: 1950000,
      rating: 4.3, reviews: 142, totalRooms: 19, availableRooms: 4,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "tv", "air", "cctv"],
      rules: ["dokumen", "tamu", "keluarga", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,4 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,1 km"),
        nearby("kuliner", "Pempek Lenjer", "400 m"),
        nearby("belanja", "Palembang Icon Mall", "1,5 km")
      ],
      desc: "Kost tenang di Sematang Borang dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0822-6716-6804", since: "2019", responseMins: 26, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 1750000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1950000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 33, y: 27, campus: "ump", daysAgo: 15,
      reviewList: [
        { name: "Sri M.", rating: 1.5, date: "2026-09-07", text: "Water heater sering tidak panas. Perbaikan lumayan lama padahal sudah dikabari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Citra M.", rating: 4.5, date: "2026-09-11", text: "Lingkungan tenang, tetangga ramah. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "pelangi",
      name: "Kost Pelangi",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Puri Indah No. 122, Sematang Borang, Palembang",
      category: "Campur", price: 1500000, priceMax: 2150000,
      rating: 4.6, reviews: 175, totalRooms: 27, availableRooms: 6,
      images: ["images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "laundry", "air", "cctv"],
      rules: ["keluarga", "tamu", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "3,5 km"),
        nearby("kampus", "Universitas Sriwijaya", "2,6 km"),
        nearby("transport", "Terminal Karya Jaya", "4,1 km"),
        nearby("kuliner", "Pasar Plaju", "500 m"),
        nearby("belanja", "Palembang Trade Center", "2,4 km")
      ],
      desc: "Kost strategis di Sematang Borang dengan WiFi serta kasur nyaman. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0877-9028-2129", since: "2021", responseMins: 21, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1850000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2150000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 28, y: 33, campus: "tridinanti", daysAgo: 26,
      reviewList: [
        { name: "Fitri S.", rating: 4, date: "2026-08-20", text: "Pemilik ramah dan cepat merespons chat. Dekat warung makan dan minimarket." },
        { name: "Vina C.", rating: 4, date: "2026-10-07", text: "WiFi kencang, nyaman buat kuliah online. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "bu-devi",
      name: "Kost Bu Devi",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Dharma Bhakti No. 107, Sematang Borang, Palembang",
      category: "Campur", price: 2000000, priceMax: 2650000,
      rating: 4.8, reviews: 59, totalRooms: 18, availableRooms: 7,
      images: ["images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "dapur", "parkir", "tv", "cctv"],
      rules: ["penghuni", "tamu", "merokok"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "950 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,7 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "4,9 km"),
        nearby("kuliner", "Pasar Plaju", "550 m"),
        nearby("belanja", "Bukit Indah Plaza", "1,9 km")
      ],
      desc: "Kost modern di Sematang Borang dengan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0866-2026-3428", since: "2023", responseMins: 22, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2350000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2650000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 42, y: 44, campus: "ukmc", daysAgo: 12,
      reviewList: [
        { name: "Ayu N.", rating: 3, date: "2026-10-27", text: "Kamar tidak sesuai foto. Kulkas bersama selalu penuh. Semoga segera diperbaiki." },
        { name: "Yusuf A.", rating: 4.5, date: "2026-08-28", text: "Kamar luas dan selalu terawat. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja." },
        { name: "Bayu S.", rating: 4.5, date: "2026-11-01", text: "Pemilik ramah dan cepat merespons chat. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "pink-melati",
      name: "Kos Pink Melati",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Puri Indah No. 10, Sematang Borang, Palembang",
      category: "Campur", price: 1000000, priceMax: 1450000,
      rating: 4.3, reviews: 97, totalRooms: 14, availableRooms: 5,
      images: ["images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "parkir", "laundry", "wifi", "meja", "dapur"],
      rules: ["tenggat", "karyawan", "tamu", "pasutri", "keluarga"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "700 m"),
        nearby("kampus", "Universitas PGRI Palembang", "2,7 km"),
        nearby("transport", "Terminal Karya Jaya", "1,1 km"),
        nearby("kuliner", "Pempek Cindo", "1,5 km"),
        nearby("belanja", "Palembang Square", "1,9 km")
      ],
      desc: "Kost bersih di Sematang Borang dengan WiFi serta kasur nyaman. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0819-8540-8990", since: "2023", responseMins: 4, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 4, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 1250000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1450000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 62, y: 68, campus: "ump", daysAgo: 36,
      reviewList: [
        { name: "Fajar N.", rating: 2.5, date: "2026-10-13", text: "Pemilik lambat merespons keluhan. Air panas mati berhari-hari. Cukup kecewa dengan layanannya." },
        { name: "Yuni K.", rating: 4.5, date: "2026-09-18", text: "Pemilik ramah dan cepat merespons chat. Sinyal ponsel kuat di semua sudut kamar. Akan perpanjang sewa tahun depan." },
        { name: "Yuni K.", rating: 2, date: "2026-10-26", text: "Pemilik lambat merespons keluhan. Suara bising dari jalan masuk ke kamar. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "c-19-kost",
      name: "C'19 Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Dharma Bhakti No. 72, Sematang Borang, Palembang",
      category: "Campur", price: 2500000, priceMax: 3050000,
      rating: 4.7, reviews: 86, totalRooms: 13, availableRooms: 5,
      images: ["images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "meja", "gym", "tv"],
      rules: ["tamu", "penghuni", "24jam", "pasutri", "karyawan"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "700 m"),
        nearby("kampus", "Politeknik Negeri Sriwijaya", "2,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,4 km"),
        nearby("kuliner", "Warung Tekwan", "1,2 km"),
        nearby("belanja", "Palembang Trade Center", "2,1 km")
      ],
      desc: "Kost modern di Sematang Borang dengan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0896-7454-6856", since: "2017", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2500000, available: 2, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2800000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3050000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 63, y: 24, campus: "ukmc", daysAgo: 16,
      reviewList: [
        { name: "Yusuf A.", rating: 2.5, date: "2026-11-09", text: "Kamar sempit dan pengap. Tetangga sering berisik malam hari. Cukup kecewa dengan layanannya." },
        { name: "Dimas P.", rating: 5, date: "2026-11-20", text: "Pemilik ramah dan cepat merespons chat. Keluhan cepat ditangani karena pengelola tinggal di lokasi. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "aulia",
      name: "Kost Aulia",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Dharma Bhakti No. 109, Sematang Borang, Palembang",
      category: "Campur", price: 1500000, priceMax: 1900000,
      rating: 4.6, reviews: 122, totalRooms: 25, availableRooms: 4,
      images: ["images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "dapur", "kulkas", "wifi", "gym", "cctv", "parkir"],
      rules: ["keluarga", "hewan", "merokok"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "2,2 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,4 km"),
        nearby("transport", "Stasiun Kertapati", "2,1 km"),
        nearby("kuliner", "Warung Tekwan", "1000 m"),
        nearby("belanja", "Bukit Indah Plaza", "2,1 km")
      ],
      desc: "Kost strategis di Sematang Borang dengan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0888-5408-6785", since: "2019", responseMins: 18, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 1700000, available: 1, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1900000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 52, y: 38, campus: "ump", daysAgo: 2,
      reviewList: [
        { name: "Salsa R.", rating: 4, date: "2026-09-09", text: "Kamar mandi dalam bersih dan tidak bau. Kamar sesuai foto, tidak ada kejutan. Akan perpanjang sewa tahun depan." },
        { name: "Sekar N.", rating: 4, date: "2026-11-14", text: "Pemilik ramah dan cepat merespons chat. Keamanan 24 jam membuat tenang. Nilai lima untuk keramahan pemilik." },
        { name: "Yuni K.", rating: 4, date: "2026-08-19", text: "Lokasi dekat kampus, jalan kaki sebentar. Listrik token tidak pernah bermasalah. Nilai lima untuk keramahan pemilik." }
      ]
    },
    {
      id: "bintang-kost",
      name: "Bintang Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Dharma Bhakti No. 9, Sematang Borang, Palembang",
      category: "Campur", price: 2000000, priceMax: 2500000,
      rating: 4.8, reviews: 110, totalRooms: 14, availableRooms: 6,
      images: ["images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "jemur", "dapur", "parkir", "tv", "air"],
      rules: ["tamu", "24jam", "hewan", "pasutri", "merokok"],
      nearby: [
        nearby("kampus", "Universitas Sriwijaya", "1,4 km"),
        nearby("kampus", "STIE Tridinanti Palembang", "1,9 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "1,7 km"),
        nearby("kuliner", "Pasar Plaju", "1,2 km"),
        nearby("belanja", "Palembang Square", "1000 m")
      ],
      desc: "Kost bersih di Sematang Borang dengan WiFi serta jendela lebar. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Mulyono", phone: "0834-2118-8570", since: "2022", responseMins: 8, verified: false },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 2, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2250000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2500000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 34, y: 43, campus: "poltekkes", daysAgo: 36,
      reviewList: [
        { name: "Lina W.", rating: 4, date: "2026-10-18", text: "Air panas lancar tiap pagi. Batas kunjungan jelas dan dijaga. Cocok untuk mahasiswa dan pekerja." },
        { name: "Lina W.", rating: 4, date: "2026-08-06", text: "WiFi kencang, nyaman buat kuliah online. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja." }
      ]
    },
    {
      id: "ika-myr-somad",
      name: "Kost Ika Myr Somad",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Puri Indah No. 66, Sematang Borang, Palembang",
      category: "Campur", price: 3000000, priceMax: 3750000,
      rating: 4.2, reviews: 138, totalRooms: 10, availableRooms: 3,
      images: ["images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "parkir", "meja", "tv", "dapur", "air", "laundry", "wifi"],
      rules: ["tamu", "dokumen", "tenggat", "hewan", "24jam"],
      nearby: [
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,5 km"),
        nearby("kampus", "Universitas Bina Darma", "1,5 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3 km"),
        nearby("kuliner", "Pempek Lenjer", "800 m"),
        nearby("belanja", "Palembang Square", "2 km")
      ],
      desc: "Kost strategis di Sematang Borang dengan WiFi serta kasur nyaman. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Teuku Firmansyah", phone: "0857-9956-1976", since: "2022", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 1, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3400000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3750000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: null, promo: null, x: 30, y: 64, campus: "poltekkes", daysAgo: 26,
      reviewList: [
        { name: "Vina C.", rating: 1.5, date: "2026-09-12", text: "Dapur bersama sering berantakan. Perbaikan lumayan lama padahal sudah dikabari. Semoga segera diperbaiki." },
        { name: "Yusuf A.", rating: 5, date: "2026-08-23", text: "Kamar mandi dalam bersih dan tidak bau. Sirkulasi udara baik sehingga kamar tidak pengap. Recommended buat yang cari kos nyaman." }
      ]
    },
    {
      id: "lebong-gajah-residence",
      name: "Lebong Gajah Residence",
      city: "Palembang", province: "Sumatera Selatan", district: "Sematang Borang",
      address: "Jl. Puri Indah No. 72, Sematang Borang, Palembang",
      category: "Campur", price: 500000, priceMax: 800000,
      rating: 4.8, reviews: 96, totalRooms: 25, availableRooms: 5,
      images: ["images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "jemur", "cctv", "ac", "parkir", "gym", "kulkas", "wifi"],
      rules: ["karyawan", "tamu", "tenggat"],
      nearby: [
        nearby("kampus", "Politeknik Negeri Sriwijaya", "1,4 km"),
        nearby("kampus", "Universitas Bina Darma", "1,1 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "3,1 km"),
        nearby("kuliner", "Pempek Cindo", "850 m"),
        nearby("belanja", "Palembang Icon Mall", "3,6 km")
      ],
      desc: "Kost bersih di Sematang Borang dengan AC dan WiFi serta kamar terang. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Sari Wulandari", phone: "0814-8808-9843", since: "2018", responseMins: 4, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 800000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 36, y: 32, campus: "poltekkes", daysAgo: 30,
      reviewList: [
        { name: "Dimas P.", rating: 3, date: "2026-11-17", text: "Water heater sering tidak panas. Parkir kurang aman tanpa CCTV. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Andi K.", rating: 2, date: "2026-08-17", text: "Kamar sempit dan pengap. Suara bising dari jalan masuk ke kamar." }
      ]
    },
    {
      id: "saras-kost",
      name: "Saras Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 91, Sukarami, Palembang",
      category: "Campur", price: 2000000, priceMax: 2500000,
      rating: 4.8, reviews: 24, totalRooms: 9, availableRooms: 3,
      images: ["images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "jemur", "gym", "parkir", "dapur", "tv"],
      rules: ["dokumen", "penghuni", "merokok"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "3,4 km"),
        nearby("kampus", "Universitas Bina Darma", "2,4 km"),
        nearby("transport", "Stasiun Kertapati", "1,8 km"),
        nearby("kuliner", "Pasar Plaju", "1,2 km"),
        nearby("belanja", "Ramayana Palembang", "1,2 km")
      ],
      desc: "Kost modern di Sukarami dengan WiFi serta lantai keramik baru. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Yusuf Hidayat", phone: "0883-8123-3761", since: "2019", responseMins: 15, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "4 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 2250000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3,5 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2500000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Premium", promo: null, x: 53, y: 33, campus: "polsri", daysAgo: 19,
      reviewList: [
        { name: "Agus T.", rating: 4.5, date: "2026-09-27", text: "Lokasi dekat kampus, jalan kaki sebentar. Sinyal ponsel kuat di semua sudut kamar. Recommended buat yang cari kos nyaman." },
        { name: "Rizky A.", rating: 5, date: "2026-08-26", text: "WiFi kencang, nyaman buat kuliah online. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja." },
        { name: "Fitri S.", rating: 4.5, date: "2026-11-08", text: "Pemilik ramah dan cepat merespons chat. Dekat warung makan dan minimarket. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "oma",
      name: "Kost Oma",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kol. H. Burlian No. 46, Sukarami, Palembang",
      category: "Campur", price: 500000, priceMax: 1050000,
      rating: 4.4, reviews: 121, totalRooms: 14, availableRooms: 5,
      images: ["images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "kulkas", "dapur", "jemur", "meja", "gym"],
      rules: ["tenggat", "penghuni", "merokok", "keluarga", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,1 km"),
        nearby("kampus", "Universitas Katolik Musi Charitas", "3,1 km"),
        nearby("transport", "Terminal Karya Jaya", "3,3 km"),
        nearby("kuliner", "Pempek Lenjer", "400 m"),
        nearby("belanja", "Ramayana Palembang", "2,3 km")
      ],
      desc: "Kost strategis di Sukarami dengan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Lestari Ningsih", phone: "0843-8592-5857", since: "2018", responseMins: 30, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 4, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Double", size: "3,5 × 4 m", bed: "Single 100 cm", bath: "Dalam", ac: true, price: 800000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1050000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Dekat Kampus", promo: null, x: 36, y: 48, campus: "ukmc", daysAgo: 8,
      reviewList: [
        { name: "Maya L.", rating: 2.5, date: "2026-08-23", text: "Sering ada kecoa di kamar mandi. Parkir kurang aman tanpa CCTV." },
        { name: "Reza F.", rating: 1.5, date: "2026-09-21", text: "Sering ada kecoa di kamar mandi. Tetangga sering berisik malam hari. Perlu pertimbangan lagi sebelum sewa." }
      ]
    },
    {
      id: "almeera-jasmine-homestay",
      name: "Almeera Jasmine Homestay",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 99, Sukarami, Palembang",
      category: "Campur", price: 500000, priceMax: 800000,
      rating: 4.4, reviews: 27, totalRooms: 17, availableRooms: 7,
      images: ["images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg", "images/kos/room-02.jpg", "images/kos/room-03.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "meja", "tv"],
      rules: ["penghuni", "karyawan", "tenggat", "tamu", "pasutri"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "3,3 km"),
        nearby("kampus", "Universitas PGRI Palembang", "3,1 km"),
        nearby("transport", "Terminal Karya Jaya", "4,2 km"),
        nearby("kuliner", "Warung Tekwan", "1,4 km"),
        nearby("belanja", "Palembang Square", "1,9 km")
      ],
      desc: "Kost nyaman di Sukarami dengan AC dan WiFi serta jendela lebar. Halaman luas untuk parkir motor. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0884-2855-3331", since: "2023", responseMins: 14, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Single", size: "3 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Double", size: "4 × 4 m", bed: "Single 120 cm", bath: "Dalam", ac: true, price: 650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Family", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 800000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Dekat Kampus", promo: { label: "Diskon 150rb", oldPrice: 650000 }, x: 29, y: 34, campus: "binadarma", daysAgo: 7,
      reviewList: [
        { name: "Rizky A.", rating: 5, date: "2026-11-24", text: "Laundry kiloan tinggal beberapa langkah. Keamanan 24 jam membuat tenang. Nilai lima untuk keramahan pemilik." },
        { name: "Fajar N.", rating: 4, date: "2026-09-02", text: "Air panas lancar tiap pagi. Bersama teman satu kos juga nyaman." },
        { name: "Fitri S.", rating: 5, date: "2026-10-25", text: "Kamar luas dan selalu terawat. Bersama teman satu kos juga nyaman. Sudah dua bulan di sini, betah." }
      ]
    },
    {
      id: "pak-rt",
      name: "Kost Pak RT",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 126, Sukarami, Palembang",
      category: "Campur", price: 2000000, priceMax: 2250000,
      rating: 4.1, reviews: 77, totalRooms: 11, availableRooms: 7,
      images: ["images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg", "images/kos/room-07.jpg", "images/kos/room-08.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "km-dalam", "air", "gym", "cctv", "wifi"],
      rules: ["tenggat", "pasutri", "24jam", "merokok", "penghuni"],
      nearby: [
        nearby("kampus", "Universitas Bina Darma", "1,9 km"),
        nearby("kampus", "Universitas Sriwijaya", "3,2 km"),
        nearby("transport", "Terminal Karya Jaya", "2,9 km"),
        nearby("kuliner", "Warung Tekwan", "950 m"),
        nearby("belanja", "Ramayana Palembang", "3,5 km")
      ],
      desc: "Kost modern di Sukarami dengan WiFi serta kamar terang. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Bambang Prasetyo", phone: "0897-3418-1571", since: "2020", responseMins: 2, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 2000000, available: 3, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2150000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2250000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "kulkas"] }
      ],
      tag: "Terjangkau", promo: null, x: 64, y: 35, campus: "poltekkes", daysAgo: 12,
      reviewList: [
        { name: "Riko A.", rating: 2.5, date: "2026-10-14", text: "Kamar sempit dan pengap. Tetangga sering berisik malam hari. Perlu pertimbangan lagi sebelum sewa." },
        { name: "Putri D.", rating: 4.5, date: "2026-09-25", text: "Kamar luas dan selalu terawat. Lokasi di Sukarami memudahkan mobilitas sehari-hari." }
      ]
    },
    {
      id: "nasywa-kost-putri",
      name: "Nasywa Kost Putri",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 13, Sukarami, Palembang",
      category: "Putri", price: 2000000, priceMax: 2650000,
      rating: 4.2, reviews: 41, totalRooms: 10, availableRooms: 3,
      images: ["images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg", "images/kos/room-12.jpg", "images/kos/room-13.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "ac", "parkir", "kulkas", "wifi"],
      rules: ["karyawan", "hewan", "tenggat"],
      nearby: [
        nearby("kampus", "Universitas PGRI Palembang", "2,7 km"),
        nearby("kampus", "Poltekkes Kemenkes Palembang", "1,9 km"),
        nearby("transport", "Terminal Karya Jaya", "4,4 km"),
        nearby("kuliner", "Pempek Cindo", "1,9 km"),
        nearby("belanja", "Bukit Indah Plaza", "3,7 km")
      ],
      desc: "Kost tenang di Sukarami dengan AC dan WiFi serta lantai keramik baru. Pengelola tinggal di lokasi sehingga keluhan cepat ditangani. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Endang Sulastri", phone: "0836-2257-5435", since: "2022", responseMins: 10, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 2000000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Standar", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 2350000, available: 3, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 2650000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 61, y: 51, campus: "unsri", daysAgo: 45,
      reviewList: [
        { name: "Sekar N.", rating: 5, date: "2026-11-04", text: "WiFi kencang, nyaman buat kuliah online. Dekat warung makan dan minimarket. Cocok untuk mahasiswa dan pekerja." },
        { name: "Ayu N.", rating: 5, date: "2026-09-03", text: "Pemilik ramah dan cepat merespons chat. Halaman luas untuk parkir motor. Sudah dua bulan di sini, betah." },
        { name: "Budi R.", rating: 3, date: "2026-08-18", text: "Water heater sering tidak panas. Kulkas bersama selalu penuh." }
      ]
    },
    {
      id: "green-kost",
      name: "Green Kost",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 20, Sukarami, Palembang",
      category: "Campur", price: 1000000, priceMax: 1700000,
      rating: 4.7, reviews: 150, totalRooms: 17, availableRooms: 6,
      images: ["images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg", "images/kos/room-17.jpg", "images/kos/room-01.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "meja", "ac", "wifi", "tv", "cctv"],
      rules: ["merokok", "karyawan", "dokumen", "tamu"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "1,3 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "1,4 km"),
        nearby("transport", "Stasiun Kertapati", "1,8 km"),
        nearby("kuliner", "Pempek Lenjer", "1,3 km"),
        nearby("belanja", "Palembang Trade Center", "1,7 km")
      ],
      desc: "Kost nyaman di Sukarami dengan AC dan WiFi serta kamar terang. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Ibu Ratna Dewi", phone: "0873-2741-4984", since: "2016", responseMins: 20, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 1000000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1350000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1700000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 66, y: 31, campus: "polsri", daysAgo: 3,
      reviewList: [
        { name: "Fitri S.", rating: 4, date: "2026-10-11", text: "Kamar bersih dan AC-nya dingin. Kamar sesuai foto, tidak ada kejutan." },
        { name: "Budi R.", rating: 5, date: "2026-08-18", text: "Kamar bersih dan AC-nya dingin. Dekat warung makan dan minimarket. Akan perpanjang sewa tahun depan." }
      ]
    },
    {
      id: "putri-stikes-charitas",
      name: "Kost Putri Stikes Charitas",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 135, Sukarami, Palembang",
      category: "Putri", price: 500000, priceMax: 1150000,
      rating: 4.7, reviews: 55, totalRooms: 14, availableRooms: 2,
      images: ["images/kos/room-02.jpg", "images/kos/room-03.jpg", "images/kos/room-04.jpg", "images/kos/room-05.jpg", "images/kos/room-06.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "ac", "dapur", "gym", "cctv", "tv", "meja"],
      rules: ["merokok", "keluarga", "tamu"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,2 km"),
        nearby("kampus", "Universitas Muhammadiyah Palembang", "3,2 km"),
        nearby("transport", "Terminal Karya Jaya", "4 km"),
        nearby("kuliner", "Pasar Cinde", "1 km"),
        nearby("belanja", "Bukit Indah Plaza", "3 km")
      ],
      desc: "Kost bersih di Sukarami dengan AC dan WiFi serta kasur nyaman. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Agus Setiawan", phone: "0826-5689-4434", since: "2022", responseMins: 16, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "3,5 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 500000, available: 0, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: false, price: 850000, available: 0, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 1150000, available: 2, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: "Terjangkau", promo: null, x: 67, y: 36, campus: "binadarma", daysAgo: 17,
      reviewList: [
        { name: "Fitri S.", rating: 4, date: "2026-10-17", text: "Kamar bersih dan AC-nya dingin. Lokasi di Sukarami memudahkan mobilitas sehari-hari. Nilai lima untuk keramahan pemilik." },
        { name: "Putri D.", rating: 5, date: "2026-09-08", text: "Pemilik ramah dan cepat merespons chat. Keamanan 24 jam membuat tenang." }
      ]
    },
    {
      id: "kirana",
      name: "Kost Kirana",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 144, Sukarami, Palembang",
      category: "Campur", price: 3000000, priceMax: 3250000,
      rating: 4.7, reviews: 155, totalRooms: 26, availableRooms: 4,
      images: ["images/kos/room-07.jpg", "images/kos/room-08.jpg", "images/kos/room-09.jpg", "images/kos/room-10.jpg", "images/kos/room-11.jpg"],
      facilities: ["kasur", "lemari", "km-luar", "wifi", "meja", "gym", "laundry", "kulkas"],
      rules: ["merokok", "pasutri", "hewan", "penghuni", "karyawan"],
      nearby: [
        nearby("kampus", "STIE Tridinanti Palembang", "650 m"),
        nearby("kampus", "Universitas Sriwijaya", "1,8 km"),
        nearby("transport", "Bandara Sultan Mahmud Badaruddin II", "2,2 km"),
        nearby("kuliner", "Pempek Cindo", "1,8 km"),
        nearby("belanja", "Palembang Icon Mall", "1,4 km")
      ],
      desc: "Kost modern di Sukarami dengan WiFi serta lantai keramik baru. Sirkulasi udara baik sehingga kamar tidak pengap. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Hendra Nugraha", phone: "0871-3204-7620", since: "2016", responseMins: 8, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Standard", size: "4 × 4 m", bed: "Single 120 cm", bath: "Luar", ac: false, price: 3000000, available: 1, facilities: ["kasur", "lemari", "meja"] },
        { id: "r2", name: "Kamar Deluxe", size: "3 × 3,5 m", bed: "Single 100 cm", bath: "Dalam", ac: false, price: 3150000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar Premium", size: "4 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 3250000, available: 1, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: null, x: 52, y: 56, campus: "ump", daysAgo: 39,
      reviewList: [
        { name: "Sri M.", rating: 4.5, date: "2026-11-26", text: "Lokasi dekat kampus, jalan kaki sebentar. Bersama teman satu kos juga nyaman. Recommended buat yang cari kos nyaman." },
        { name: "Tari M.", rating: 3, date: "2026-09-01", text: "Kamar mandi luar antre tiap pagi. Air panas mati berhari-hari. Semoga segera diperbaiki." }
      ]
    },
    {
      id: "bu-irma-novianty",
      name: "Kost Bu Irma Novianty",
      city: "Palembang", province: "Sumatera Selatan", district: "Sukarami",
      address: "Jl. Kebun Bunga No. 143, Sukarami, Palembang",
      category: "Campur", price: 500000, priceMax: 800000,
      rating: 4.7, reviews: 13, totalRooms: 21, availableRooms: 5,
      images: ["images/kos/room-12.jpg", "images/kos/room-13.jpg", "images/kos/room-14.jpg", "images/kos/room-15.jpg", "images/kos/room-16.jpg"],
      facilities: ["kasur", "lemari", "km-dalam", "air", "gym", "cctv", "meja"],
      rules: ["keluarga", "penghuni", "tamu", "dokumen"],
      nearby: [
        nearby("kampus", "Universitas Katolik Musi Charitas", "1,3 km"),
        nearby("kampus", "Universitas Bina Darma", "1,9 km"),
        nearby("transport", "Terminal Karya Jaya", "2,1 km"),
        nearby("kuliner", "Pasar Cinde", "1,4 km"),
        nearby("belanja", "Ramayana Palembang", "850 m")
      ],
      desc: "Kost tenang di Sukarami dengan WiFi serta jendela lebar. Lingkungan sekitar tenang dan aman. Cocok untuk mahasiswa dan pekerja yang mencari tempat tinggal nyaman di Palembang.",
      owner: { name: "Pak Irwan Saputra", phone: "0849-9107-1105", since: "2017", responseMins: 11, verified: true },
      rooms: [
        { id: "r1", name: "Kamar Ekonomi", size: "3 × 3,5 m", bed: "Single 120 cm", bath: "Dalam", ac: false, price: 500000, available: 3, facilities: ["kasur", "lemari", "wifi"] },
        { id: "r2", name: "Kamar Standar", size: "3 × 4 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 650000, available: 2, facilities: ["kasur", "lemari", "wifi", "meja"] },
        { id: "r3", name: "Kamar AC", size: "3 × 3,5 m", bed: "Queen 160 cm", bath: "Dalam", ac: true, price: 800000, available: 0, facilities: ["ac", "wifi", "kasur", "lemari", "meja"] }
      ],
      tag: null, promo: { label: "Diskon 200rb", oldPrice: 700000 }, x: 68, y: 64, campus: "tridinanti", daysAgo: 16,
      reviewList: [
        { name: "Rizky A.", rating: 4.5, date: "2026-11-15", text: "Dapur bersama rapi dan bisa masak sendiri. Keamanan 24 jam membuat tenang." },
        { name: "Citra M.", rating: 1.5, date: "2026-09-11", text: "Kamar sempit dan pengap. Perbaikan lumayan lama padahal sudah dikabari. Semoga segera diperbaiki." }
      ]
    }
  ];

  /* ---------- Chat ---------- */
  var conversations = [
    {
      id: "c1", propertyId: "green-residence", ownerName: "Ibu Sari Wulandari", ownerInitials: "SW",
      unread: 2, online: true, updated: "2026-11-17T09:20:00",
      messages: [
        { from: "owner", text: "Halo kak, terima kasih sudah tertarik dengan Kost Green Residence 🙏", time: "2026-11-17T08:42:00" },
        { from: "me", text: "Halo bu, kamar deluxe AC masih tersedia untuk masuk 1 Desember?", time: "2026-11-17T08:45:00" },
        { from: "owner", text: "Masih kak, sisa 1 kamar. Harga Rp1.550.000 per bulan sudah termasuk WiFi dan air.", time: "2026-11-17T08:51:00" },
        { from: "me", text: "Boleh saya survei Sabtu jam 10 pagi?", time: "2026-11-17T09:02:00" },
        { from: "owner", text: "Boleh banget. Sabtu jam 10 saya tunggu di rumah ya, alamatnya Jl. Merdeka No. 12.", time: "2026-11-17T09:20:00" }
      ]
    },
    {
      id: "c2", propertyId: "campus-corner", ownerName: "Pak Yudi Pratama", ownerInitials: "YP",
      unread: 0, online: false, updated: "2026-11-16T19:05:00",
      messages: [
        { from: "me", text: "Pak, kalau bayar 3 bulan sekaligus dapat diskon tidak?", time: "2026-11-16T18:40:00" },
        { from: "owner", text: "Dapat kak, untuk 3 bulan potongan 3% dan gratis biaya layanan awal.", time: "2026-11-16T18:58:00" },
        { from: "owner", text: "Nanti saya kirim rinciannya ya.", time: "2026-11-16T19:05:00" }
      ]
    },
    {
      id: "c3", propertyId: "seturan-putri", ownerName: "Ibu Retno Palupi", ownerInitials: "RP",
      unread: 1, online: true, updated: "2026-11-15T14:30:00",
      messages: [
        { from: "owner", text: "Kak, jadwal survei besok tetap jam 14.00 ya?", time: "2026-11-15T14:10:00" },
        { from: "me", text: "Iya bu, InsyaAllah tepat waktu.", time: "2026-11-15T14:22:00" },
        { from: "owner", text: "Siap. Bawa KTP ya kak untuk pendaftaran.", time: "2026-11-15T14:30:00" }
      ]
    }
  ];

  /* ---------- Booking awal ---------- */
  var seedBookings = [
    { id: "BK1001", propertyId: "seturan-putri", roomName: "Kamar Standard", period: "monthly", months: 1, checkin: "2026-11-25", total: 1050000, status: "Menunggu Konfirmasi", createdAt: "2026-11-14T10:12:00" },
    { id: "BK1002", propertyId: "urban-living", roomName: "Kamar Standar", period: "3months", months: 3, checkin: "2026-11-20", total: 3637500, status: "Disetujui", createdAt: "2026-11-08T15:40:00" },
    { id: "BK1003", propertyId: "premium-residence", roomName: "Deluxe Window", period: "monthly", months: 1, checkin: "2026-12-01", total: 2500000, status: "Ditolak", createdAt: "2026-11-02T09:05:00" },
    { id: "BK1004", propertyId: "campus-corner", roomName: "Kamar Plus Meja", period: "6months", months: 6, checkin: "2026-08-16", total: 5955000, status: "Selesai", createdAt: "2026-08-10T11:22:00" }
  ];

  /* ---------- Booking masuk untuk pemilik ---------- */
  var incomingRequests = [
    { id: "BK2001", propertyId: "premium-residence", roomName: "Deluxe Window", tenant: "Nadia Haryanto", email: "nadia.h@example.com", phone: "0812-3344-5566", period: "monthly", checkin: "2026-12-01", total: 2500000, status: "Menunggu Konfirmasi", createdAt: "2026-11-16T13:20:00", note: "Mahasiswi UNSRI, sudah survey langsung." },
    { id: "BK2002", propertyId: "sudirman-suites", roomName: "Executive", tenant: "Michael Tanuwijaya", email: "michael.t@example.com", phone: "0813-9911-2233", period: "3months", checkin: "2026-12-05", total: 9312000, status: "Menunggu Konfirmasi", createdAt: "2026-11-16T08:45:00", note: "Karyawan swasta, butuh invoice perusahaan." },
    { id: "BK2003", propertyId: "dago-terrace", roomName: "Terrace Standard", tenant: "Clara Dewantari", email: "clara.d@example.com", phone: "0857-2200-1144", period: "monthly", checkin: "2026-11-28", total: 2100000, status: "Menunggu Konfirmasi", createdAt: "2026-11-15T16:02:00", note: "Pindah dari kos lama, butuh mulai segera." },
    { id: "BK2004", propertyId: "premium-residence", roomName: "Executive Plus", tenant: "Sekar Ayu Larasati", email: "sekar.a@example.com", phone: "0811-7788-3322", period: "6months", checkin: "2026-11-22", total: 22038000, status: "Disetujui", createdAt: "2026-11-10T10:30:00", note: "Sudah bayar deposit pertama." },
    { id: "BK2005", propertyId: "sudirman-suites", roomName: "Sky Suite", tenant: "Reno Adiputra", email: "reno.a@example.com", phone: "0812-5544-9900", period: "monthly", checkin: "2026-11-19", total: 4500000, status: "Ditolak", createdAt: "2026-11-09T19:15:00", note: "Kamar sudah terisi penghuni lama." }
  ];

  /* Statistik pemilik TIDAK disimpan di sini. Angka dasbor pemilik dihitung
     server dari properti & booking milik pemilik (GET /api/stats). */

  /* Koordinat tiap kos: titik pusat kecamatan + sebaran halus mengikuti
     posisi peta (x/y), sehingga jarak antar-kos dan ke kampus terlihat wajar. */
  properties.forEach(function (p) {
    var c = districtCenters[p.district] || [-2.9888, 104.7569];
    p.lat = Math.round((c[0] + (50 - p.y) * 0.0011) * 10000) / 10000;
    p.lng = Math.round((c[1] + (p.x - 50) * 0.0009) * 10000) / 10000;
  });

  var facilitiesById = {};
  facilities.forEach(function (f) { facilitiesById[f.id] = f; });
  var rulesById = {};
  rules.forEach(function (r) { rulesById[r.id] = r; });

  function byId(id) {
    for (var i = 0; i < properties.length; i++) if (properties[i].id === id) return properties[i];
    return null;
  }
  function byCity(cityId) {
    var c = cities.filter(function (x) { return x.id === cityId; })[0];
    if (!c) return [];
    return properties.filter(function (p) { return p.city === c.name; });
  }
  function byCampus(campusId) {
    var c = campuses.filter(function (x) { return x.id === campusId; })[0];
    if (!c) return [];
    return properties.filter(function (p) { return p.campus === campusId || p.city === c.city; });
  }

  /* ---- Jumlah kos per kampus/daerah/kota: dihitung runtime ----
     Sumber satu-satunya adalah array properties. Tidak ada konstanta jumlah
     di file ini, sehingga angka tidak bisa basi atau beda dengan data. */
  function countByCampus(campusId) {
    return properties.filter(function (p) { return p.campus === campusId; }).length;
  }
  function countByDistrict(districtName) {
    return properties.filter(function (p) { return p.district === districtName; }).length;
  }
  function countByCity(cityName) {
    return properties.filter(function (p) { return p.city === cityName; }).length;
  }
  /* Grup kecamatan pada saran pencarian: "Ilir Barat" = I + II, dst. */
  function countByDistrictGroup(baseName) {
    return properties.filter(function (p) {
      return p.district === baseName || p.district.indexOf(baseName + " ") === 0;
    }).length;
  }
  /* Subjudul saran pencarian, dihitung saat dipakai (bukan string mati). */
  function subOf(s) {
    if (s.type === "city") {
      var city = cities.filter(function (x) { return x.id === s.ref; })[0];
      return city ? "Kota · " + countByCity(city.name) + " kos" : (s.sub || "");
    }
    if (s.type === "campus") return "Kampus · " + countByCampus(s.ref) + " kos";
    if (s.type === "area") return "Area · " + countByDistrictGroup(String(s.label).split(",")[0]) + " kos";
    return s.sub || "";
  }

  window.RK_DATA = {
    facilities: facilities, rules: rules, periods: periods, cities: cities,
    areas: areas,
    campuses: campuses, suggestions: suggestions, properties: properties,
    conversations: conversations, seedBookings: seedBookings,
    incomingRequests: incomingRequests,
    facilitiesById: facilitiesById, rulesById: rulesById,
    rentPrice: rentPrice, periodOf: periodOf,
    byId: byId, byCity: byCity, byCampus: byCampus,
    countByCampus: countByCampus, countByDistrict: countByDistrict,
    countByCity: countByCity, countByDistrictGroup: countByDistrictGroup,
    subOf: subOf,
    note: "Seluruh data pada file ini bersifat contoh."
  };
})();
