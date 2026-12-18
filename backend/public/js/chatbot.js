/* ==========================================================================
   KosKito — Widget chatbot "KosKito AI"
   Asisten virtual offline. Tidak ada API eksternal: jawaban disusun dari
   data LIVE window.RK_DATA (properti, kampus, fasilitas).
   Alur: normalisasi teks → deteksi intent (skor keyword) → ekstrak entity
   (budget, kampus, tipe kategori) → susun jawaban + quick reply.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.RK_DATA || {};
  var campuses = D.campuses || [];
  var properties = D.properties || [];
  var facilities = D.facilities || [];

  /* ---------------- Normalisasi & entity ---------------- */

  /* Lowercase, buang tanda baca & karakter aneh, rapikan spasi.
     Koma dipertahankan supaya angka "1,5" tetap terbaca. */
  function normalize(text) {
    return String(text == null ? "" : text)
      .toLowerCase()
      .replace(/[^a-z0-9.,\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* "1 juta" → 1000000, "1,5 jt" → 1500000, "900 ribu" → 900000,
     "500rb" → 500000, angka polos 6-9 digit → angka tersebut. */
  function extractBudget(n) {
    var m = n.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/);
    if (m) {
      var v = parseFloat(m[1].replace(",", "."));
      if (isNaN(v)) return null;
      return (m[2] === "juta" || m[2] === "jt")
        ? Math.round(v * 1000000)
        : Math.round(v * 1000);
    }
    var bare = n.match(/\b(\d{6,9})\b/);
    if (bare) return Number(bare[1]);
    return null;
  }

  /* Cari kampus dari RK_DATA.campuses (id, nama singkat, nama lengkap).
     Dipakai word-boundary supaya "ump" tidak ikut cocok saat teks "umpg". */
  function extractCampus(n) {
    for (var i = 0; i < campuses.length; i++) {
      var c = campuses[i];
      var pats = [c.id, c.name, c.full];
      for (var j = 0; j < pats.length; j++) {
        var w = String(pats[j] || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
        if (!w) continue;
        var re = new RegExp("\\b" + w.replace(/\s+/g, "\\s+") + "\\b");
        if (re.test(n)) return c;
      }
    }
    return null;
  }

  /* Tipe kategori kos: putri / putra / campur / syariah */
  function extractCategory(n) {
    if (/\bputri\b/.test(n)) return "Putri";
    if (/\bputra\b/.test(n)) return "Putra";
    if (/\bcampur\b/.test(n)) return "Campur";
    if (/\bsyariah\b/.test(n)) return "Syariah";
    return null;
  }

  /* ---------------- Deteksi intent (skor keyword) ----------------
     Skor = jumlah keyword yang cocok; frasa (ada spasi) bernilai 3,
     kata tunggal bernilai 1. Intent dengan skor tertinggi menang,
     bila semua 0 → intent terakhir (fallback). */
  var INTENTS = [
    { id: "sapaan", keywords: ["halo", "hai", "pagi", "siang", "sore", "malam", "assalamualaikum", "selamat", "apa kabar"] },
    { id: "cari-kos", keywords: ["cari kos", "carikan", "mencari kos", "nyari kos", "mau kos", "butuh kos", "ingin kos", "kos murah", "kos dekat", "kos di", "kos untuk", "rekomendasi kos", "cari", "nyari"] },
    { id: "harga", keywords: ["harga", "biaya", "tarif", "berapa", "murah", "mahal", "rupiah", "budget", "sewa berapa", "juta", "ribu", "rb"] },
    { id: "fasilitas", keywords: ["fasilitas", "kamar mandi", "dapur", "parkir", "laundry", "cctv", "kasur", "lemari", "jemur", "wifi", "ac dingin", "gym", "kulkas"] },
    { id: "lokasi", keywords: ["lokasi", "daerah", "alamat", "dekat", "jauh", "kota", "palembang", "sekitar", "mana"] },
    { id: "booking", keywords: ["cara booking", "cara sewa", "pemesanan", "pengajuan", "reservasi", "booking", "pembayaran", "cara bayar", "uang muka", "transfer", "kontrak", "sewa", "bayar", "langkah"] },
    { id: "akun", keywords: ["lupa sandi", "ganti sandi", "buat akun", "daftar akun", "registrasi", "login", "masuk akun", "sandi", "password", "akun", "daftar", "masuk"] },
    { id: "pemilik", keywords: ["pemilik kos", "jadi pemilik", "untuk pemilik", "bisnis kos", "kelola kos", "pasang kos", "promosikan", "owner", "pemilik"] },
    { id: "statistik", keywords: ["berapa banyak", "jumlah kos", "total kos", "banyak kos", "statistik", "terdaftar", "berapa kos", "berapa kampus"] },
    { id: "keunggulan", keywords: ["keunggulan", "kelebihan", "kenapa koskito", "kenapa pilih", "kompetitor", "lebih baik", "dibanding", "unggul", "terbaik", "paling bagus"] },
    { id: "terima-kasih", keywords: ["terima kasih", "makasih", "trimakasih", "thanks", "thx", "mantap", "keren"] },
    { id: "keluhan", keywords: ["kecewa", "komplain", "keluhan", "lambat", "error", "jelek", "buruk", "rusak", "penipuan", "scam", "tidak bisa", "gangguan", "masalah"] },
    { id: "fallback", keywords: [] }
  ];

  function detectIntent(n) {
    var best = null, bestScore = 0;
    for (var i = 0; i < INTENTS.length; i++) {
      var it = INTENTS[i], score = 0;
      for (var j = 0; j < it.keywords.length; j++) {
        var k = it.keywords[j];
        if (n.indexOf(k) > -1) score += k.indexOf(" ") > -1 ? 3 : 1;
      }
      if (score > bestScore) { bestScore = score; best = it; }
    }
    return best || INTENTS[INTENTS.length - 1];
  }

  /* ---------------- Penjaga konteks (scope guard) ----------------
     Chatbot hanya boleh menjawab dalam cakupan KosKito. Dua lapis:
     Lapis 1 — pola pertanyaan umum di luar domain (cuaca, jam, politik,
               resep, terjemahan, dll.) ditolak lebih dulu, meski teksnya
               mengandung kata kunci intent (mis. "berapa", "mana").
     Lapis 2 — jangkar konteks: pesan hanya dijawab bila mengandung
               minimal satu kata domain KosKito (kos, harga, kampus,
               booking, akun, …) atau berupa sapaan/ucapan terima kasih.
     Tanpa jangkar, jawaban selalu penolakan sopan yang menyebut cakupan
     topik + contoh pertanyaan yang didukung. */
  var OUT_OF_TOPIC_HARD = [
    "cuaca", "presiden", "pemilu", "politik", "sepak bola", "olahraga",
    "musik", "lagu", "resep", "terjemah", "translate", "saham",
    "bitcoin", "kripto", "bioskop"
  ];
  var OUT_OF_TOPIC_SOFT = [
    "jam berapa", "pukul berapa", "tanggal berapa", "hari apa", "umur berapa"
  ];

  var ANCHORS = [
    "kos", "kost", "kamar", "sewa", "booking", "pengajuan", "reservasi",
    "harga", "biaya", "tarif", "budget", "rupiah", "juta", "ribu", "rb",
    "fasilitas", "wifi", "kampus", "palembang", "lokasi", "alamat",
    "dekat", "jauh", "sekitar", "pemilik", "owner", "akun", "sandi",
    "password", "login", "daftar", "favorit", "ulasan", "rating",
    "pembayaran", "bayar", "transfer", "kontrak", "durasi", "kategori",
    "putri", "putra", "syariah", "campur", "koskito", "murah",
    "mahal", "penghuni", "penyewa", "parkir", "laundry", "cctv",
    "promo", "cek", "error", "gangguan", "komplain", "keluhan", "rusak"
  ];
  var ANCHOR_SET = {};
  ANCHORS.forEach(function (w) { ANCHOR_SET[w] = 1; });

  /* Lapis 1: topik di luar domain.
     HARD selalu ditolak; SOFT (jam/tanggal) ditolak hanya bila pesan
     tidak punya jangkar domain — "check in tanggal berapa" tetap
     dijawab sebagai pertanyaan booking. */
  function isOutOfTopic(n, domain) {
    var i;
    for (i = 0; i < OUT_OF_TOPIC_HARD.length; i++) {
      if (n.indexOf(OUT_OF_TOPIC_HARD[i]) > -1) return true;
    }
    if (!domain) {
      for (i = 0; i < OUT_OF_TOPIC_SOFT.length; i++) {
        if (n.indexOf(OUT_OF_TOPIC_SOFT[i]) > -1) return true;
      }
    }
    return false;
  }

  /* Lapis 2: minimal satu kata domain (exact match per kata) */
  function hasDomain(n) {
    var words = n.split(/[.,\s]+/);
    for (var i = 0; i < words.length; i++) {
      if (words[i] && ANCHOR_SET[words[i]]) return true;
    }
    return n.indexOf("check in") > -1;   // "check-in" ter-normalisasi jadi "check in"
  }

  /* ---------------- Pembantu data ---------------- */
  function propsByCampus(cid) {
    return properties.filter(function (p) { return p.campus === cid; });
  }
  function underBudget(max) {
    return properties.filter(function (p) { return (Number(p.price) || 0) <= max; });
  }
  function byRating(list) {
    return list.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
  }
  function nameList(list, max) {
    return list.slice(0, max || 2).map(function (p) { return p.name; }).join(", ");
  }
  function has(p, facId) {
    return (p.facilities || []).indexOf(facId) > -1;
  }
  function money(n) { return window.RK ? RK.rupiahShort(n) : "Rp" + n; }

  /* ---------------- Penyusun jawaban ---------------- */

  function ansSapaan() {
    return {
      text: "Halo! Aku KosKito AI Assistant, asisten virtual KosKito.\nAku bisa bantu cari kos, cek harga, lihat fasilitas, sampai cara booking. Mau mulai dari mana?",
      quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
    };
  }

  /* "kos di bawah 1 juta" → jumlah kos price ≤ budget + contoh 2 nama */
  function ansBudget(budget) {
    var list = underBudget(budget);
    if (!list.length) {
      return {
        text: "Belum ada kos dengan harga di bawah " + money(budget) + " di data KosKito saat ini.\nCoba naikkan budget sedikit — misalnya 1,5 juta, atau lihat semua pilihan kos dulu.",
        quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
      };
    }
    var top = byRating(list);
    return {
      text: "Ada " + list.length + " kos dengan harga mulai di bawah " + money(budget) + ".\nContoh: " + nameList(top, 2) + ".\nMau aku saring lagi berdasarkan kampus atau fasilitas?",
      quick: ["Dekat kampus", "Fasilitas apa saja", { label: "Lihat hasil", href: "search.html" }]
    };
  }

  /* "dekat UNSRI" → jumlah kos kampus + saran klik search.html?campus=... */
  function ansKampus(c, budget) {
    var all = propsByCampus(c.id);
    var list = budget ? all.filter(function (p) { return (Number(p.price) || 0) <= budget; }) : all;
    var head = "Di data KosKito ada " + all.length + " kos terdaftar untuk " + c.full + " (" + c.name + ")" +
      (budget ? ", dan " + list.length + " di antaranya di bawah " + money(budget) : "") + ".";
    var body = list.length
      ? "\nContoh: " + nameList(byRating(list), 2) + "."
      : "\nSayangnya belum ada yang cocok dengan budgetmu — coba budget lebih besar.";
    return {
      text: head + body + "\nBuka pencarian khususnya: search.html?campus=" + c.id,
      quick: [{ label: "Lihat hasil", href: "search.html?campus=" + c.id }, "Berapa harganya?", "Cara booking"]
    };
  }

  function ansFasilitas(fac) {
    if (fac) {
      var withFac = properties.filter(function (p) { return has(p, fac.id); });
      return {
        text: "Fasilitas " + fac.label + " tersedia di " + withFac.length + " kos.\nContoh: " + nameList(byRating(withFac), 2) + ".\nMau lihat daftar lengkapnya?",
        quick: [{ label: "Lihat hasil", href: "search.html" }, "Cari kos murah", "Cara booking"]
      };
    }
    var labels = facilities.slice(0, 8).map(function (f) { return f.label; }).join(", ");
    var richest = properties.slice().sort(function (a, b) {
      return (b.facilities || []).length - (a.facilities || []).length;
    })[0];
    return {
      text: "Fasilitas yang umum tersedia di KosKito: " + labels + ", dan lainnya.\nKos dengan fasilitas terlengkap: " + (richest ? richest.name + " (" + (richest.facilities || []).length + " fasilitas)." : "-"),
      quick: ["Ada wifi nggak?", "Cari kos murah", "Dekat kampus"]
    };
  }

  function ansBooking(bayar) {
    if (bayar) {
      return {
        text: "Cara pembayaran di KosKito:\n1. Kirim pengajuan sewa lewat wizard booking.\n2. Pemilik memperbarui status jadi Disetujui.\n3. Kamu bayar sesuai ringkasan tagihan (transfer bank).\n4. Unggah bukti bayar, lalu pemilik konfirmasi.\nTidak ada transaksi nyata.",
        quick: ["Cara booking", "Cari kos murah", "Buat akun"]
      };
    }
    return {
      text: "Cara booking di KosKito — 5 langkah:\n1. Pilih kamar dan durasi sewa.\n2. Isi data diri (nama, nomor HP, email).\n3. Tentukan tanggal check-in.\n4. Setujui syarat & ketentuan.\n5. Kirim pengajuan, lalu tunggu konfirmasi pemilik.\nSetelah disetujui baru tahap pembayaran.",
      quick: ["Cara bayar", "Cari kos murah", "Buat akun"]
    };
  }

  function ansAkun() {
    return {
      text: "Soal akun KosKito:\n• Daftar — gratis di register.html\n• Masuk — di login.html\n• Lupa sandi — di forgot.html, nanti ada tautan reset.\nSemua data tersimpan lokal di peramban ini.",
      quick: ["Cara booking", "Cari kos murah", "Jadi pemilik kos"]
    };
  }

  function ansPemilik() {
    return {
      text: "Mau jadi pemilik kos di KosKito? Caranya:\n1. Buka halaman owner.html lalu daftar akun pemilik.\n2. Klik 'Tambah Properti' di dasbor pemilik (wizard 2 langkah).\n3. Isi data kos, harga, dan fasilitas.\n4. Atur kamar & ketersediaannya.\n5. Pengajuan sewa masuk ke menu Booking Masuk untuk kamu setujui.",
      quick: [{ label: "Buka halaman pemilik", href: "owner.html" }, "Cara booking", "Cari kos murah"]
    };
  }

  function ansStatistik() {
    var totalKampusKos = campuses.reduce(function (s, c) {
      return s + (typeof D.countByCampus === "function" ? D.countByCampus(c.id) : 0);
    }, 0);
    return {
      text: "Statistik KosKito saat ini:\n• " + properties.length + " kos terdaftar di data\n• " + campuses.length + " kampus terjangkau\n• " + totalKampusKos + " kos tercatat di sekitar kampus-kampus tersebut\n• 1 kota layanan: Palembang",
      quick: ["Dekat kampus", "Cari kos murah", "Cara booking"]
    };
  }

  function ansKeunggulan() {
    return {
      text: "Keunggulan KosKito dibanding platform lain:\n1. Harga & jumlah kamar tersedia ditampilkan jelas per tipe kamar.\n2. Pemilik kos terverifikasi dengan rating penghuni.\n3. Bisa bandingkan dan simpan kos favorit.\n4. Fokus khusus Kota Palembang, jadi datanya lebih relevan.\n5. Seluruh transaksi di halaman ini aman.",
      quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
    };
  }

  function ansTerimaKasih() {
    return {
      text: "Sama-sama! Senang bisa membantu. Kalau masih ada yang mau ditanyakan, ketik saja di sini ya.",
      quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
    };
  }

  function ansKeluhan() {
    return {
      text: "Maaf ya atas kendalanya. Untuk masalah akun, booking, atau iklan kos, kamu bisa:\n• Buka help.html (pusat bantuan)\n• Chat langsung dengan pemilik lewat chat.html\n• Laporkan masalah lewat halaman bantuan.\nKeluhanmu akan kami tindaklanjuti.",
      quick: [{ label: "Buka pusat bantuan", href: "help.html" }, "Cara booking", "Cari kos murah"]
    };
  }

  function ansFallback() {
    return {
      text: "Maaf, aku belum paham maksudnya. Aku hanya bisa membantu pertanyaan seputar KosKito — cari kos, harga, fasilitas, lokasi, booking, dan akun. Coba salah satu pertanyaan ini:",
      quick: ["Berapa harga kos di Palembang?", "Kos dekat kampus apa saja?", "Cara booking langkah demi langkah"]
    };
  }

  /* Penolakan untuk pertanyaan umum di luar domain (lapis 1) */
  function ansOutOfTopic() {
    return {
      text: "Maaf, pertanyaan itu di luar topik KosKito, jadi tidak bisa aku jawab. Aku hanya membantu seputar cari kos, harga, fasilitas, lokasi, booking, dan akun di Kota Palembang.",
      quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
    };
  }

  /* Penolakan untuk pesan tanpa jangkar domain (lapis 2) */
  function ansOutOfScope() {
    return {
      text: "Maaf, aku hanya bisa menjawab pertanyaan seputar KosKito (cari kos, harga, fasilitas, lokasi, booking, dan akun). Contoh pertanyaan yang bisa aku jawab:",
      quick: ["Berapa harga kos di Palembang?", "Kos dekat kampus apa saja?", "Cara booking langkah demi langkah"]
    };
  }

  function ansGeneric(list) {
    var n = list.length;
    var top = byRating(list).slice(0, 2);
    var min = list.reduce(function (m, p) { return Math.min(m, Number(p.price) || Infinity); }, Infinity);
    var priceLine = isFinite(min) ? "\nHarga mulai dari " + money(min) + " per bulan." : "";
    return {
      text: "Saat ini ada " + n + " kos terdaftar di KosKito" + (top.length ? ", contoh favorit: " + nameList(top, 2) + "." : ".") +
        priceLine +
        "\nMau aku carikan yang sesuai budget atau dekat kampus tertentu?",
      quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
    };
  }

  /* ---------------- Mesin jawaban utama ---------------- */
  function answer(raw) {
    var n = normalize(raw);
    var intent = detectIntent(n);
    var budget = extractBudget(n);
    var campus = extractCampus(n);
    var category = extractCategory(n);

    /* Penjaga konteks dua lapis:
       (1) topik di luar domain → tolak sebelum kata kunci intent sempat
           menarik pesan ke jawaban yang tidak relevan;
       (2) pesan tanpa jangkar domain → tolak dengan menyebut cakupan
           topik (sapaan & ucapan terima kasih bebas dari gerbang ini). */
    var domain = hasDomain(n) || !!campus;
    if (isOutOfTopic(n, domain)) return ansOutOfTopic();
    var social = intent.id === "sapaan" || intent.id === "terima-kasih";
    if (!social && !domain) return ansOutOfScope();

    switch (intent.id) {
      case "sapaan": return ansSapaan();
      case "akun": return ansAkun();
      case "pemilik": return ansPemilik();
      case "statistik": return ansStatistik();
      case "keunggulan": return ansKeunggulan();
      case "terima-kasih": return ansTerimaKasih();
      case "keluhan": return ansKeluhan();
      case "fasilitas": {
        var fac = null;
        for (var i = 0; i < facilities.length; i++) {
          if (n.indexOf(facilities[i].label.toLowerCase()) > -1 ||
              (facilities[i].id === "wifi" && /\bwifi\b/.test(n)) ||
              (facilities[i].id === "ac" && /\bac\b/.test(n))) { fac = facilities[i]; break; }
        }
        return ansFasilitas(fac);
      }
      case "booking": return ansBooking(/\b(bayar|transfer|uang muka|dp)\b/.test(n) && !/cara booking|langkah/.test(n));
      case "harga":
      case "lokasi":
      case "cari-kos": {
        if (campus) return ansKampus(campus, budget);
        if (budget) return ansBudget(budget);
        if (intent.id === "harga" && !campus && !budget) {
          var min = properties.reduce(function (m, p) { return Math.min(m, Number(p.price) || Infinity); }, Infinity);
          return {
            text: "Harga kos di KosKito mulai dari " + money(min) + " per bulan.\nRata-rata kamar standar berkisar 1–2 juta per bulan, sesuai kelas dan lokasi.\nSebutkan budgetmu, misalnya 'di bawah 1 juta', biar aku carikan.",
            quick: ["Cari kos murah", "Dekat kampus", "Cara booking"]
          };
        }
        if (category) {
          var catList = properties.filter(function (p) {
            return String(p.category || "").toLowerCase() === category.toLowerCase();
          });
          if (catList.length) {
            return {
              text: "Ada " + catList.length + " kos kategori " + category + ".\nContoh: " + nameList(byRating(catList), 2) + ".",
              quick: [{ label: "Lihat hasil", href: "search.html" }, "Cari kos murah", "Cara booking"]
            };
          }
        }
        return ansGeneric(properties);
      }
      default: {
        if (campus) return ansKampus(campus, budget);
        if (budget) return ansBudget(budget);
        return ansFallback();
      }
    }
  }

  /* ==========================================================================
     WIDGET UI
     ========================================================================== */
  var el = { fab: null, panel: null, msgs: null, quick: null, form: null, input: null, typing: null };
  var opened = false;

  function esc(s) { return window.RK ? RK.esc(s) : String(s); }

  function addMsg(role, text) {
    var node = RK.h(
      '<div class="rkbot-msg ' + role + '">' +
        '<span class="rkbot-ava">' + (role === "bot" ? "AI" : "K") + "</span>" +
        '<div class="rkbot-bubble">' + esc(text) + "</div>" +
      "</div>"
    );
    el.msgs.appendChild(node);
    el.msgs.scrollTop = el.msgs.scrollHeight;
    return node;
  }

  function showTyping() {
    if (!el.typing) {
      el.typing = RK.h('<div class="rkbot-msg bot rkbot-typing"><span class="rkbot-ava">AI</span>' +
        '<div class="rkbot-bubble"><span class="rkbot-dots"><i></i><i></i><i></i></span> sedang mengetik…</div></div>');
    }
    el.msgs.appendChild(el.typing);
    el.msgs.scrollTop = el.msgs.scrollHeight;
  }

  function hideTyping() {
    if (el.typing && el.typing.parentNode) el.typing.parentNode.removeChild(el.typing);
  }

  /* Quick reply: string → kirim sebagai pesan; objek {label, href} → buka tautan */
  function renderQuick(list) {
    el.quick.innerHTML = "";
    (list || []).forEach(function (item) {
      var label = typeof item === "string" ? item : item.label;
      var href = typeof item === "string" ? null : item.href;
      var b = RK.h('<button type="button" class="rkbot-chip" data-quick>' + esc(label) + "</button>");
      b.addEventListener("click", function () {
        if (href) { location.href = href; return; }
        send(label);
      });
      el.quick.appendChild(b);
    });
  }

  function botReply(text) {
    showTyping();
    setTimeout(function () {
      hideTyping();
      var res = answer(text);
      addMsg("bot", res.text);
      renderQuick(res.quick || []);
    }, 500);
  }

  function send(text) {
    text = String(text == null ? "" : text).trim();
    if (!text) return;
    addMsg("user", text);
    botReply(text);
  }

  function open() {
    if (!el.panel) return;
    el.panel.hidden = false;
    el.fab.setAttribute("aria-expanded", "true");
    opened = true;
    setTimeout(function () { if (el.input) el.input.focus(); }, 60);
    el.msgs.scrollTop = el.msgs.scrollHeight;
  }

  function close() {
    if (!el.panel) return;
    el.panel.hidden = true;
    el.fab.setAttribute("aria-expanded", "false");
    opened = false;
  }

  function toggle() { if (opened) close(); else open(); }

  function build() {
    el.fab = RK.h(
      '<button class="rkbot-fab" type="button" data-chat-fab aria-expanded="false" aria-controls="rkbotPanel" aria-label="Buka KosKito AI Assistant">' +
        RK.icon("sparkles") +
      "</button>"
    );
    el.panel = RK.h(
      '<div class="rkbot-panel" id="rkbotPanel" data-chat-panel role="dialog" aria-label="KosKito AI Assistant" hidden>' +
        '<div class="rkbot-head">' +
          '<span class="rkbot-head-ava">' + RK.icon("sparkles") + "</span>" +
          '<div class="rkbot-head-info"><strong>KosKito AI Assistant</strong>' +
            '<span class="rkbot-status"><i></i>online</span></div>' +
          '<button class="rkbot-x" type="button" data-chat-close aria-label="Tutup percakapan">' + RK.icon("x") + "</button>" +
        "</div>" +
        '<div class="rkbot-msgs" data-chat-msgs></div>' +
        '<div class="rkbot-quick" data-chat-quick></div>' +
        '<form class="rkbot-input" data-chat-form autocomplete="off">' +
          '<input type="text" data-chat-input placeholder="Tulis pertanyaanmu…" aria-label="Tulis pesan">' +
          '<button type="submit" data-chat-send aria-label="Kirim pesan">' + RK.icon("send") + "</button>" +
        "</form>" +
      "</div>"
    );
    el.msgs = RK.qs("[data-chat-msgs]", el.panel);
    el.quick = RK.qs("[data-chat-quick]", el.panel);
    el.form = RK.qs("[data-chat-form]", el.panel);
    el.input = RK.qs("[data-chat-input]", el.panel);

    document.body.appendChild(el.fab);
    document.body.appendChild(el.panel);

    el.fab.addEventListener("click", toggle);
    RK.qs("[data-chat-close]", el.panel).addEventListener("click", close);
    el.form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = el.input.value;
      el.input.value = "";
      send(v);
    });

    /* Sapaan pembuka + 3 quick reply awal */
    addMsg("bot", "Halo! Aku KosKito AI Assistant. Aku bantu cari kos, cek harga, fasilitas, sampai cara booking. Pilih salah satu di bawah ya.");
    renderQuick(["Cari kos murah", "Dekat kampus", "Cara booking"]);
  }

  function init() {
    if (el.fab || !document.body) return;
    build();
  }

  /* ---------------- API publik ---------------- */
  window.RK_BOT = {
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    isOpen: function () { return opened; },
    send: send,
    answer: answer,
    normalize: normalize,
    extractBudget: extractBudget,
    extractCampus: extractCampus,
    INTENTS: INTENTS,
    INTENT_IDS: INTENTS.map(function (i) { return i.id; }),
    QUICK_AWAL: ["Cari kos murah", "Dekat kampus", "Cara booking"]
  };
})();
