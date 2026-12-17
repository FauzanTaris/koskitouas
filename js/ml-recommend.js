/* ==========================================================================
   KosKito — Sistem rekomendasi kos (content-based scoring)
   Menilai setiap properti terhadap preferensi user, lalu mengurutkan skor.

   BOBOT FAKTOR (total 100):
     1. Kecocokan budget  — 40  (bobot terbesar): rentang harga properti
        [price..priceMax] dibanding rentang budget user [min..max]
     2. Kecocokan kampus  — 25  : p.campus === preferensi kampus user
     3. Rating penghuni   — 15  : rating 0–5 dinormalisasi
     4. Kategori/tipe     — 10  : Putri/Putra/Campur/Syariah (netral bila
                                  user belum memilih kategori)
     5. Jumlah fasilitas  — 10  : jumlah fasilitas / fasilitas terbanyak

   Preferensi dibaca dari penyimpanan settings: kunci "rk_pref"
   ({cities, min, max}) + fallback default budget Rp500rb–2jt & kampus kosong.

   API: window.RK_RECOMMEND.recommend(prefs, n)
        → [{ prop, skor (0-100), alasan: [string] }]
   ========================================================================== */
(function () {
  "use strict";

  var D = window.RK_DATA || {};
  var properties = D.properties || [];

  var BOBOT = { budget: 40, kampus: 25, rating: 15, kategori: 10, fasilitas: 10 };

  var DEFAULT_MIN = 500000;
  var DEFAULT_MAX = 2000000;

  /* ---------------- Preferensi ---------------- */
  function defaultPrefs() {
    var pref = {};
    if (window.RK && RK.store) pref = RK.store.get("rk_pref", {}) || {};
    var min = Number(pref.min) > 0 ? Number(pref.min) : DEFAULT_MIN;
    var max = Number(pref.max) > 0 ? Number(pref.max) : DEFAULT_MAX;
    if (min > max) { var t = min; min = max; max = t; }
    return {
      min: min,
      max: max,
      campus: pref.campus || "",        // id kampus, mis. "unsri"
      kategori: pref.kategori || "",    // "Putri" | "Putra" | "Campur" | "Syariah"
      cities: pref.cities || []
    };
  }

  /* ---------------- Skor per faktor (0..1) ---------------- */

  /* Budget: 1 bila harga awal masuk rentang, berkurang sejauh jaraknya */
  function skorBudget(p, prefs) {
    var price = Number(p.price) || 0;
    if (price >= prefs.min && price <= prefs.max) return 1;
    var span = Math.max(1, prefs.max - prefs.min);
    var gap = price > prefs.max ? price - prefs.max : prefs.min - price;
    return Math.max(0, 1 - gap / span);
  }

  /* Kampus: netral 0,5 kalau user belum memilih kampus supaya tidak dihukum */
  function skorKampus(p, prefs) {
    if (!prefs.campus) return 0.5;
    return p.campus === prefs.campus ? 1 : 0;
  }

  function skorRating(p) {
    return Math.max(0, Math.min(1, (Number(p.rating) || 0) / 5));
  }

  /* Kategori: netral 0,7 kalau user belum memilih tipe kategori */
  function skorKategori(p, prefs) {
    if (!prefs.kategori) return 0.7;
    var cat = String(p.category || "").toLowerCase();
    return cat === String(prefs.kategori).toLowerCase() ? 1 : 0.2;
  }

  var MAX_FACS = properties.reduce(function (m, p) {
    return Math.max(m, (p.facilities || []).length);
  }, 1);

  function skorFasilitas(p) {
    return Math.max(0, Math.min(1, (p.facilities || []).length / MAX_FACS));
  }

  /* ---------------- Alasan (chip berbahasa Indonesia) ---------------- */
  function alasanUntuk(p, prefs, s) {
    var out = [];
    var price = Number(p.price) || 0;

    if (s.budget >= 1 && price <= prefs.max) out.push("Di bawah budget kamu");
    else if (s.budget > 0) out.push("Masuk rentang budget kamu");

    if (prefs.campus && p.campus === prefs.campus) out.push("Dekat kampus pilihan");

    var rating = Number(p.rating) || 0;
    if (rating > 0) {
      var rTxt = window.RK ? RK.nf.format(rating) : String(rating);
      var ulasan = Number(p.reviews) || 0;
      out.push("Rating " + rTxt + (ulasan ? " (" + ulasan + " ulasan)" : ""));
    }

    if (prefs.kategori && String(p.category).toLowerCase() === String(prefs.kategori).toLowerCase()) {
      out.push("Kategori " + p.category + " sesuai pilihan");
    }

    var facs = (p.facilities || []).length;
    if (facs) out.push(facs + " fasilitas lengkap");

    if (out.length < 2 && p.availableRooms) {
      out.push(p.availableRooms + " kamar tersedia");
    }
    return out.slice(0, 4);
  }

  /* ---------------- Skor akhir 0..100 ---------------- */
  function hitungSkor(p, prefs) {
    var s = {
      budget: skorBudget(p, prefs),
      kampus: skorKampus(p, prefs),
      rating: skorRating(p),
      kategori: skorKategori(p, prefs),
      fasilitas: skorFasilitas(p)
    };
    var total =
      BOBOT.budget * s.budget +
      BOBOT.kampus * s.kampus +
      BOBOT.rating * s.rating +
      BOBOT.kategori * s.kategori +
      BOBOT.fasilitas * s.fasilitas;
    return { skor: Math.round(total), s: s };
  }

  /* ---------------- API utama ---------------- */
  function recommend(prefs, n) {
    prefs = Object.assign({}, defaultPrefs(), prefs || {});
    n = Number(n) || 4;
    return properties
      .map(function (p) {
        var r = hitungSkor(p, prefs);
        return { prop: p, skor: r.skor, alasan: alasanUntuk(p, prefs, r.s) };
      })
      .sort(function (a, b) { return b.skor - a.skor || (b.prop.rating || 0) - (a.prop.rating || 0); })
      .slice(0, n);
  }

  window.RK_RECOMMEND = {
    recommend: recommend,
    defaultPrefs: defaultPrefs,
    BOBOT: BOBOT,
    faktor: ["budget", "kampus", "rating", "kategori", "fasilitas"]
  };
})();
