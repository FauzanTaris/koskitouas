/* ==========================================================================
   KosKito — Klasifikasi sentimen ulasan kos (Naive Bayes)
   Label otomatis dari rating ulasan: ≥4 → "positif", ≤3 → "negatif".
   - Tokenisasi: lowercase, split non-alfabet Indonesia, stopword daftar kecil
   - Laplace smoothing (+1) pada probabilitas kata dan prior kelas
   - Leave-one-out cross-validation (LOO) → akurasi dihitung nyata saat runtime
   API: window.RK_SENTIMENT.predict(text) → {label, prob}
        window.RK_SENTIMENT.stats()       → {total, positif, negatif, akurasi}
   ========================================================================== */
(function () {
  "use strict";

  var D = window.RK_DATA || {};
  var properties = D.properties || [];

  /* Stopword umum bahasa Indonesia (25 kata) — dibuang dari token */
  var STOPWORDS = [
    "dan", "yang", "di", "ke", "dari", "untuk", "sangat", "ini", "itu",
    "ada", "dengan", "karena", "juga", "saja", "atau", "pada", "saya",
    "kami", "kamu", "mereka", "akan", "sudah", "lebih", "belum", "bisa"
  ];
  var STOP = {};
  STOPWORDS.forEach(function (w) { STOP[w] = 1; });

  /* ---------------- Tokenisasi ---------------- */
  function tokenize(text) {
    var t = String(text == null ? "" : text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")   // buang tanda baca Indonesia & simbol
      .replace(/\s+/g, " ")
      .trim();
    if (!t) return [];
    var out = [];
    t.split(" ").forEach(function (w) {
      if (w.length < 2) return;        // buang sisa karakter tunggal
      if (STOP[w]) return;             // buang stopword
      out.push(w);
    });
    return out;
  }

  /* ---------------- Pengumpulan data latih ----------------
     Label diturunkan dari rating: ≥4 positif, ≤3 negatif. */
  function collect() {
    var docs = [];
    properties.forEach(function (p) {
      (p.reviewList || []).forEach(function (rev) {
        if (!rev || !rev.text) return;
        var rating = Number(rev.rating) || 0;
        docs.push({
          text: rev.text,
          tokens: tokenize(rev.text),
          label: rating >= 4 ? "positif" : "negatif",
          rating: rating
        });
      });
    });
    return docs;
  }

  /* ---------------- Training (Multinomial Naive Bayes + Laplace) ----------------
     Menghitung frekuensi kata per kelas, jumlah dokumen per kelas, dan
     ukuran kosakata (V) untuk penghalusan +1. */
  function train(docs) {
    var model = {
      positif: { c: {}, words: 0, docs: 0 },
      negatif: { c: {}, words: 0, docs: 0 },
      vocab: {},
      docs: docs.length
    };
    docs.forEach(function (d) {
      var cls = model[d.label];
      if (!cls) return;
      cls.docs += 1;
      d.tokens.forEach(function (w) {
        cls.c[w] = (cls.c[w] || 0) + 1;
        cls.words += 1;
        model.vocab[w] = 1;
      });
    });
    model.V = Object.keys(model.vocab).length;
    return model;
  }

  function logPrior(model, label) {
    /* prior Laplace: (n_c + 1) / (N + jumlah kelas) */
    return Math.log((model[label].docs + 1) / (model.docs + 2));
  }

  function logLikelihood(model, label, w) {
    var cls = model[label];
    /* Laplace smoothing +1 pada pembilang, +V pada penyebut */
    return Math.log(((cls.c[w] || 0) + 1) / (cls.words + model.V));
  }

  /* Skor log-posterior per kelas, lalu dinormalisasi menjadi probabilitas */
  function score(model, tokens) {
    var labels = ["positif", "negatif"];
    var lp = labels.map(function (lb) {
      var s = logPrior(model, lb);
      for (var i = 0; i < tokens.length; i++) s += logLikelihood(model, lb, tokens[i]);
      return s;
    });
    var max = Math.max(lp[0], lp[1]);
    var e0 = Math.exp(lp[0] - max), e1 = Math.exp(lp[1] - max);
    var sum = e0 + e1;
    return { positif: e0 / sum, negatif: e1 / sum };
  }

  function predictWith(model, text) {
    if (!model || !model.docs) return { label: "positif", prob: 0 };
    var s = score(model, tokenize(text));
    var label = s.positif >= s.negatif ? "positif" : "negatif";
    return { label: label, prob: Math.max(s.positif, s.negatif) };
  }

  /* ---------------- Latih + validasi LOO saat halaman dimuat ---------------- */
  var DOCS = collect();
  var MODEL = train(DOCS);
  var LOO = { benar: 0, total: 0, akurasi: 0 };

  (function leaveOneOut() {
    if (DOCS.length < 2) {
      LOO.total = DOCS.length;
      LOO.benar = DOCS.length;
      LOO.akurasi = DOCS.length ? 100 : 0;
      return;
    }
    for (var i = 0; i < DOCS.length; i++) {
      var fold = DOCS.slice(0, i).concat(DOCS.slice(i + 1));
      var m = train(fold);
      var pred = predictWith(m, DOCS[i].text);
      LOO.total += 1;
      if (pred.label === DOCS[i].label) LOO.benar += 1;
    }
    LOO.akurasi = LOO.total ? (LOO.benar / LOO.total) * 100 : 0;
  })();

  /* ---------------- API publik ---------------- */
  window.RK_SENTIMENT = {
    predict: function (text) { return predictWith(MODEL, text); },
    stats: function () {
      var positif = 0, negatif = 0;
      DOCS.forEach(function (d) { if (d.label === "positif") positif++; else negatif++; });
      return {
        total: DOCS.length,
        positif: positif,
        negatif: negatif,
        akurasi: LOO.akurasi
      };
    },
    tokenize: tokenize,
    docs: DOCS,
    loo: LOO
  };
})();
