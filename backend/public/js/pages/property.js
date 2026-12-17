/* ==========================================================================
   KosKito — Property detail page
   Gallery + lightbox, overview, rooms, facilities, duration-aware pricing,
   rules, location map, reviews, owner, sticky booking panel, mobile CTA.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;
  var esc = RK.esc;
  var qs = RK.qs;
  var qsa = RK.qsa;

  /* ---------------- State ---------------- */
  var params = new URLSearchParams(location.search);
  var p = params.get("id") ? D.byId(params.get("id")) : null;
  if (!params.get("id")) p = D.properties[0];

  var S = {
    dur: "monthly",
    roomId: null,
    checkin: RK.fmtDateInput(RK.addDays(new Date(), 7))
  };

  function period() { return D.periodOf(S.dur); }
  function unit() { return period().short.toLowerCase(); }
  function room() {
    if (!p) return null;
    for (var i = 0; i < p.rooms.length; i++) if (p.rooms[i].id === S.roomId) return p.rooms[i];
    return p.rooms[0];
  }
  function pickDefaultRoom() {
    if (!p) return;
    for (var i = 0; i < p.rooms.length; i++) if (p.rooms[i].available > 0) { S.roomId = p.rooms[i].id; return; }
    S.roomId = p.rooms[0].id;
  }
  function rent() { var r = room(); return r ? D.rentPrice(r.price, S.dur) : 0; }
  function serviceFee() { return Math.ceil(rent() * 0.025 / 5000) * 5000; }
  function deposit() { var r = room(); return r ? Math.round(r.price * 0.25 / 5000) * 5000 : 0; }
  function total() { return rent() + serviceFee() + deposit(); }
  function discount() {
    var r = room();
    if (!r) return 0;
    var base = r.price * (period().days / 30);
    return Math.max(0, Math.round((base - rent()) / 5000) * 5000);
  }
  function checkinDate() { return new Date(S.checkin + "T00:00:00"); }
  function checkoutDate() { return RK.addDays(checkinDate(), period().days - 1); }

  var NEAR_ICON = { kampus: "graduation", transport: "train", kuliner: "utensils", belanja: "store", ibadah: "home" };

  /* Cari objek kampus dari nama pada data nearby (nama lengkap atau singkat). */
  function campusByName(name) {
    for (var i = 0; i < D.campuses.length; i++) {
      var c = D.campuses[i];
      if (c.full === name || c.name === name || name.indexOf(c.name) > -1) return c;
    }
    return null;
  }

  /* Bar jarak pada section Lokasi: jarak dari titik lokasi pengguna
     (default pusat kota) dan jarak ke kampus terdekat (haversine), sehingga
     selalu konsisten dengan tag "Dekat Kampus" pada kos. */
  function nearestCampus() {
    var best = null, bestD = Infinity;
    if (p.lat == null) return null;
    for (var i = 0; i < D.campuses.length; i++) {
      var d = RK.geo.km(p, D.campuses[i]);
      if (d < bestD) { bestD = d; best = D.campuses[i]; }
    }
    return best ? { camp: best, km: bestD } : null;
  }

  function renderDistBar() {
    var txt = qs("#pdDistTxt");
    if (!txt || !p) return;
    var s = "Jarak dari " + RK.geo.label() + ": <strong>" + RK.geo.fmt(RK.geo.km(RK.geo.pos, p)) + "</strong>";
    var nc = nearestCampus();
    if (nc) s += " · kampus terdekat: <strong>" + RK.geo.fmt(nc.km) + "</strong> (" + esc(nc.camp.name) + ")";
    txt.innerHTML = s;
  }

  /* ---------------- Breadcrumb ---------------- */
  function renderCrumb() {
    var city = null;
    for (var i = 0; i < D.cities.length; i++) if (D.cities[i].name === p.city) city = D.cities[i];
    qs("#pdCrumb").innerHTML =
      '<a href="index.html">Beranda</a><span class="sep">' + icon("chevron-right", "icon-sm") + "</span>" +
      '<a href="search.html">Cari Kos</a><span class="sep">' + icon("chevron-right", "icon-sm") + "</span>" +
      '<a href="search.html' + (city ? "?city=" + city.id : "") + '">' + esc(p.city) + "</a>" +
      '<span class="sep">' + icon("chevron-right", "icon-sm") + "</span>" +
      '<span class="current">' + esc(p.name) + "</span>";
  }

  /* ---------------- Gallery ---------------- */
  function renderGal() {
    var imgs = p.images;
    var html = '<button class="g-item g-main" data-img="0" aria-label="Buka foto 1">' +
      '<img src="' + esc(imgs[0]) + '" alt="' + esc(p.name) + ' — foto utama">' +
      "</button>";
    for (var i = 1; i < imgs.length; i++) {
      html += '<button class="g-item" data-img="' + i + '" aria-label="Buka foto ' + (i + 1) + '">' +
        '<img src="' + esc(imgs[i]) + '" alt="' + esc(p.name) + " — foto " + (i + 1) + '" loading="lazy">' +
        "</button>";
    }
    html +=
      '<span class="g-tour" id="gTour" role="button" tabindex="0">' + icon("rotate-3d") + "Virtual tour 360°</span>" +
      '<span class="g-count">' + icon("image") + imgs.length + " foto</span>" +
      '<button class="g-all" id="gAll">' + icon("image") + "Lihat semua foto</button>";
    qs("#pdGal").innerHTML = html;
  }

  var lbIndex = 0;
  function openLightbox(start) {
    lbIndex = start || 0;
    var overlay = RK.modal.open({
      title: p.name,
      subtitle: "Foto kamar & area kos",
      size: "lg",
      body:
        '<div class="lb-stage"><img id="lbImg" src="" alt="' + esc(p.name) + '">' +
        '<button class="lb-nav prev" id="lbPrev" aria-label="Foto sebelumnya">' + icon("chevron-left") + "</button>" +
        '<button class="lb-nav next" id="lbNext" aria-label="Foto berikutnya">' + icon("chevron-right") + "</button></div>" +
        '<div class="lb-cap"><span class="xs muted" id="lbCap"></span>' +
        '<span class="xs muted">Gunakan tombol ‹ › pada keyboard untuk berpindah</span></div>' +
        '<div class="lb-thumbs" id="lbThumbs"></div>',
      footer: '<button class="btn btn-outline" data-close>Tutup</button>'
    });

    var thumbs = p.images.map(function (src, i) {
      return '<button data-i="' + i + '" aria-label="Foto ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
    }).join("");
    qs("#lbThumbs", overlay).innerHTML = thumbs;

    function paint() {
      qs("#lbImg", overlay).src = p.images[lbIndex];
      qs("#lbCap", overlay).textContent = "Foto " + (lbIndex + 1) + " dari " + p.images.length;
      qsa("#lbThumbs button", overlay).forEach(function (b, i) { b.classList.toggle("active", i === lbIndex); });
    }
    function go(d) { lbIndex = (lbIndex + d + p.images.length) % p.images.length; paint(); }
    qs("#lbPrev", overlay).addEventListener("click", function () { go(-1); });
    qs("#lbNext", overlay).addEventListener("click", function () { go(1); });
    qsa("#lbThumbs button", overlay).forEach(function (b) {
      b.addEventListener("click", function () { lbIndex = Number(b.dataset.i); paint(); });
    });
    overlay.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    });
    paint();
  }

  function openTour() {
    var overlay = RK.modal.open({
      title: "Virtual tour 360°",
      subtitle: p.name,
      size: "lg",
      body:
        '<div class="lb-stage" id="tourStage" style="cursor: ew-resize; overflow:hidden">' +
        '<img id="tourImg" src="' + esc(p.images[0]) + '" alt="Virtual tour" style="width:130%; max-width:none; transition:transform .12s linear">' +
        "</div>" +
        '<p class="sm muted mt-4" style="line-height:1.65">Geser kursor (atau sentuh) ke kiri/kanan untuk menjelajahi ruangan. ' +
        "Virtual tour pada halaman ini bersifat ilustratif — tidak merepresentasikan properti nyata.</p>",
      footer: '<button class="btn btn-outline" data-close>Tutup</button>'
    });
    var stage = qs("#tourStage", overlay);
    var img = qs("#tourImg", overlay);
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      var ratio = (e.clientX - r.left) / r.width;
      img.style.transform = "translateX(" + (-(ratio - 0.5) * 22) + "%)";
    });
    stage.addEventListener("pointerleave", function () { img.style.transform = "translateX(0)"; });
  }

  /* ---------------- Title ---------------- */
  function renderTitle() {
    var fav = RK.favorites.has(p.id);
    var tag = p.tag ? '<span class="badge badge-green">' + esc(p.tag) + "</span>" : "";
    var promo = p.promo ? '<span class="badge badge-amber">' + icon("zap") + esc(p.promo.label) + "</span>" : "";
    qs("#pdTitle").innerHTML =
      '<div class="pd-title-main">' +
        '<div class="pd-badges">' + tag + promo +
          '<span class="badge badge-outline">' + esc(p.category) + "</span></div>" +
        "<h1>" + esc(p.name) + "</h1>" +
        '<div class="pd-meta">' +
          '<a class="m" href="#ulasan">' + icon("star") + "<strong>" + p.rating.toFixed(1) + "</strong>&nbsp;" +
            '<span class="muted">(' + RK.nf.format(p.reviews) + " ulasan)</span></a>" +
          '<span class="m">' + icon("door") + esc(p.district) + ", " + esc(p.city) + "</span>" +
          '<span class="m">' + RK.availabilityBadge(p) + "</span>" +
          '<span class="m">' + icon("clock") + "Diperbarui " + RK.plural(p.daysAgo, "hari lalu", "hari lalu") + "</span>" +
        "</div>" +
        '<p class="pd-addr">' + icon("map-pin") + "<span>" + esc(p.address) + "</span></p>" +
      "</div>" +
      '<div class="pd-actions">' +
        '<button class="pd-act' + (fav ? " is-active" : "") + '" data-fav="' + p.id + '" data-fav-name="' + esc(p.name) + '" aria-pressed="' + fav + '">' +
          icon("heart") + "<span>Favorit</span></button>" +
        '<button class="pd-act" id="pdShare">' + icon("share-2") + "<span>Bagikan</span></button>" +
      "</div>";
  }

  /* ---------------- Anchor nav ---------------- */
  var ANCHORS = [
    ["tentang", "Tentang"], ["kamar", "Tipe Kamar"], ["fasilitas", "Fasilitas"],
    ["harga", "Harga Sewa"], ["aturan", "Aturan"], ["lokasi", "Lokasi"],
    ["ulasan", "Ulasan"], ["pemilik", "Pemilik"], ["serupa", "Kos Serupa"]
  ];
  function renderAnchors() {
    qs("#pdAnchorInner").innerHTML = ANCHORS.map(function (a) {
      return '<a href="#' + a[0] + '">' + a[1] + "</a>";
    }).join("");
    qsa(".pd-anchor-inner a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = qs(a.getAttribute("href"));
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          qsa(".pd-anchor-inner a").forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      ANCHORS.forEach(function (a) { var el = qs("#" + a[0]); if (el) obs.observe(el); });
    }
  }

  /* ---------------- Content sections ---------------- */
  function stars(n) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += icon("star", i <= Math.round(n) ? "" : "off");
    return out;
  }

  function renderRooms() {
    var u = unit();
    return p.rooms.map(function (r) {
      var full = r.available <= 0;
      var sel = r.id === S.roomId;
      var facs = RK.facilityChips(r.facilities, 6);
      return '<article class="pd-room' + (sel ? " is-selected" : "") + (full ? " full" : "") + '" data-room-card="' + r.id + '">' +
        "<div>" +
          '<div class="pd-room-name">' + esc(r.name) +
            (full ? '<span class="availability avail-none">Penuh</span>'
                  : '<span class="availability avail-ok">' + r.available + " kamar tersisa</span>") +
          "</div>" +
          '<div class="pd-room-specs">' +
            '<span class="s">' + icon("maximize") + esc(r.size) + "</span>" +
            '<span class="s">' + icon("bed") + esc(r.bed) + "</span>" +
            '<span class="s">' + icon(r.bath === "Dalam" ? "droplet" : "shower") + "KM " + esc(r.bath) + "</span>" +
            (r.ac ? '<span class="s">' + icon("snowflake") + "AC</span>" : "") +
          "</div>" +
          '<div class="pd-room-facs">' + facs + "</div>" +
        "</div>" +
        '<div class="pd-room-right">' +
          '<div class="pd-room-price">' + RK.priceDisplay(D.rentPrice(r.price, S.dur), { period: u, large: true }) + "</div>" +
          '<button class="btn ' + (sel ? "btn-soft" : "btn-outline") + '" data-pick-room="' + r.id + '"' + (full ? " disabled" : "") + ">" +
            (full ? "Penuh" : sel ? icon("check") + "Terpilih" : "Pilih") + "</button>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  function renderPricing() {
    var r = room();
    if (!r) return "";
    return D.periods.map(function (per) {
      var amt = D.rentPrice(r.price, per.id);
      var base = r.price * (per.days / 30);
      var disc = Math.round((base - amt) / base * 100);
      var note, cls = "";
      if (per.id === "monthly") { note = "Harga standar"; cls = " flat"; }
      else if (disc > 0) note = "Hemat " + disc + "% dari harga bulanan";
      else { note = "Tarif fleksibel sewa singkat"; cls = " flat"; }
      return '<button class="pd-price-cell' + (per.id === S.dur ? " active" : "") + '" data-setdur="' + per.id + '">' +
        '<span class="dur">' + esc(per.label) + (per.id === S.dur ? icon("check-circle") : "") + "</span>" +
        '<div class="amt">' + RK.rupiah(amt) + ' <small>/ ' + esc(per.short.toLowerCase()) + "</small></div>" +
        '<div class="note' + cls + '">' + note + "</div>" +
      "</button>";
    }).join("");
  }

  /* Badge sentimen hasil klasifikasi Naive Bayes (js/ml-sentiment.js) */
  function sentimentBadge(rev) {
    if (!window.RK_SENTIMENT || typeof RK_SENTIMENT.predict !== "function") return "";
    var s = RK_SENTIMENT.predict(rev.text);
    var pos = s.label === "positif";
    var prob = Math.round((Number(s.prob) || 0) * 100);
    return (
      '<span class="sent-badge ' + (pos ? "sent-pos" : "sent-neg") + '" data-sentiment="' + s.label + '">' +
        (pos ? "Positif" : "Negatif") + " " + prob + "%</span>"
    );
  }

  /* Kartu ringkasan "Sentimen Ulasan" — akurasi LOO dihitung runtime */
  function sentimentSummary() {
    if (!window.RK_SENTIMENT || typeof RK_SENTIMENT.stats !== "function") return "";
    var st = RK_SENTIMENT.stats();
    if (!st.total) return "";
    var pct = Math.round((st.positif / st.total) * 100);
    var akurasi = Math.round(st.akurasi);
    return (
      '<div class="sent-summary">' +
        '<span class="sent-summary-ico">' + icon("chart") + "</span>" +
        "<div><strong>Sentimen Ulasan</strong>" +
        "<p>" + pct + "% ulasan positif (" + st.positif + " dari " + st.total + ") · Model Naive Bayes · akurasi LOO " + akurasi + "%</p></div>" +
      "</div>"
    );
  }

  function renderReviews() {
    var n = p.reviews, r = p.rating;
    var p5 = Math.min(0.95, Math.max(0.05, (r - 3.6) / 1.4));
    var rem = 1 - p5;
    var shares = [[5, p5], [4, rem * 0.65], [3, rem * 0.22], [2, rem * 0.08], [1, rem * 0.05]];
    var bars = shares.map(function (s) {
      var c = Math.round(n * s[1]);
      var pct = Math.round(s[1] * 100);
      return '<div class="pd-rev-bar"><span class="lbl">' + s[0] + " ★</span>" +
        '<span class="track"><span class="fill" style="width:' + pct + '%"></span></span>' +
        '<span class="val">' + RK.nf.format(c) + "</span></div>";
    }).join("");
    var list = p.reviewList.map(function (rev) {
      return '<article class="pd-rev">' +
        '<span class="avatar avatar-soft">' + esc(RK.initials(rev.name)) + "</span>" +
        '<div class="pd-rev-body">' +
          '<div class="pd-rev-head"><span class="pd-rev-name">' + esc(rev.name) + "</span>" +
          sentimentBadge(rev) +
          '<span class="pd-rev-date">' + esc(RK.fmtDate(rev.date)) + "</span></div>" +
          '<div class="pd-rev-stars">' + stars(rev.rating) + "</div>" +
          '<p class="pd-rev-text">' + esc(rev.text) + "</p>" +
        "</div></article>";
    }).join("");
    return sentimentSummary() +
      '<div class="pd-rev-top">' +
        '<div class="pd-rev-score"><div class="num">' + r.toFixed(1) + "</div>" +
        '<div class="stars">' + stars(r) + "</div>" +
        '<div class="cnt">' + RK.nf.format(n) + " ulasan terverifikasi</div></div>" +
        '<div class="pd-rev-bars">' + bars + "</div>" +
      "</div>" +
      '<div class="pd-rev-list">' + list + "</div>" +
      '<p class="xs muted mt-4">Menampilkan ' + p.reviewList.length + " dari " + RK.nf.format(n) +
        " ulasan. Seluruh ulasan pada halaman ini adalah data contoh.</p>";
  }

  function renderOwner() {
    var o = p.owner;
    return '<div class="pd-owner">' +
      '<span class="avatar avatar-xl avatar-soft">' + esc(RK.initials(o.name)) + "</span>" +
      '<div class="pd-owner-info">' +
        '<div class="pd-owner-name">' + esc(o.name) +
          (o.verified ? '<span class="badge badge-green">' + icon("shield-check") + "Terverifikasi</span>" : "") +
        "</div>" +
        '<div class="pd-owner-meta">' +
          '<span class="m">' + icon("calendar") + "Bergabung sejak " + esc(o.since) + "</span>" +
          '<span class="m">' + icon("clock") + "Biasanya membalas ±" + RK.plural(o.responseMins, "menit", "menit") + "</span>" +
          '<span class="m">' + icon("phone") + esc(o.phone) + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="pd-owner-actions">' +
        '<button class="btn btn-primary" id="ownChat">' + icon("message") + "Chat Pemilik</button>" +
        '<button class="btn btn-outline" id="ownSurvey">' + icon("calendar-check") + "Ajukan Survei</button>" +
      "</div>" +
    "</div>";
  }

  function renderSimilar() {
    var list = D.properties.filter(function (x) {
      return x.id !== p.id && (x.city === p.city || x.campus === p.campus);
    });
    if (list.length < 4) {
      D.properties.forEach(function (x) {
        if (list.length < 4 && x.id !== p.id && list.indexOf(x) === -1) list.push(x);
      });
    }
    return '<div class="pd-similar">' + RK.propertyGrid(list.slice(0, 4)) + "</div>";
  }

  function renderContent() {
    var facs = p.facilities.map(function (id) {
      var f = RK.facilityById(id);
      return '<div class="pd-fac">' + icon(f.icon) + esc(f.label) + "</div>";
    }).join("");
    var rules = p.rules.map(function (id) {
      var rl = D.rulesById[id];
      return '<div class="pd-rule">' + icon(rl ? rl.icon : "check") + esc(rl ? rl.label : id) + "</div>";
    }).join("");
    var nears = p.nearby.map(function (nb) {
      var ic = NEAR_ICON[nb.type] || "map-pin";
      var d = nb.distance;
      /* Jarak kampus dihitung ulang dari koordinat nyata kos ↔ kampus. */
      if (nb.type === "kampus" && p.lat != null) {
        var camp = campusByName(nb.name);
        if (camp) d = RK.geo.fmt(RK.geo.km(p, camp));
      }
      return '<div class="pd-near"><span class="n-ico">' + icon(ic) + "</span>" +
        '<span class="n-body"><span class="n-name">' + esc(nb.name) + "</span>" +
        '<span class="n-type">' + esc(nb.type) + "</span></span>" +
        '<span class="n-dist">' + esc(d) + "</span></div>";
    }).join("");

    qs("#pdContent").innerHTML =
      /* Tentang */
      '<section class="pd-sec card card-pad" id="tentang">' +
        '<div class="pd-sec-head"><h2>Tentang Kos</h2></div>' +
        '<p class="pd-desc">' + esc(p.desc) + "</p>" +
        '<div class="pd-facts">' +
          '<div class="pd-fact"><span class="k">' + icon("door") + "Kategori</span><span class=\"v\">" + esc(p.category) + "</span></div>" +
          '<div class="pd-fact"><span class="k">' + icon("building") + "Jumlah kamar</span><span class=\"v\">" + p.totalRooms + " kamar</span></div>" +
          '<div class="pd-fact"><span class="k">' + icon("check-circle") + "Tersedia</span><span class=\"v\">" + p.availableRooms + " kamar</span></div>" +
          '<div class="pd-fact"><span class="k">' + icon("refresh") + "Diperbarui</span><span class=\"v\">" + RK.plural(p.daysAgo, "hari lalu", "hari lalu") + "</span></div>" +
        "</div>" +
      "</section>" +

      /* Tipe kamar */
      '<section class="pd-sec card card-pad" id="kamar">' +
        '<div class="pd-sec-head"><h2>Tipe Kamar & Harga</h2>' +
        '<span class="hint">Harga per ' + esc(unit()) + " · durasi dapat diubah di panel pengajuan</span></div>" +
        '<div class="pd-rooms" id="pdRooms">' + renderRooms() + "</div>" +
      "</section>" +

      /* Fasilitas */
      '<section class="pd-sec card card-pad" id="fasilitas">' +
        '<div class="pd-sec-head"><h2>Fasilitas Kos</h2>' +
        '<span class="hint">' + p.facilities.length + " fasilitas tersedia</span></div>" +
        '<div class="pd-facs">' + facs + "</div>" +
      "</section>" +

      /* Harga */
      '<section class="pd-sec card card-pad" id="harga">' +
        '<div class="pd-sec-head"><h2>Harga Sewa per Durasi</h2>' +
        '<span class="hint" id="priceRoomHint"></span></div>' +
        '<div class="pd-prices" id="pdPrices">' + renderPricing() + "</div>" +
        '<p class="xs muted mt-4">Harga sudah termasuk diskon otomatis untuk durasi panjang. Biaya layanan dan deposit dihitung saat pengajuan sewa.</p>' +
      "</section>" +

      /* Aturan */
      '<section class="pd-sec card card-pad" id="aturan">' +
        '<div class="pd-sec-head"><h2>Aturan Kos</h2></div>' +
        '<div class="pd-rules">' + rules + "</div>" +
      "</section>" +

      /* Lokasi */
      '<section class="pd-sec card card-pad" id="lokasi">' +
        '<div class="pd-sec-head"><h2>Lokasi & Sekitar</h2></div>' +
        '<div class="pd-dist">' +
          '<span class="pd-dist-txt" id="pdDistTxt"></span>' +
          '<button type="button" class="btn btn-outline btn-sm" id="pdDistBtn">' +
            icon("navigation") + "Gunakan lokasi saya</button>" +
        "</div>" +
        '<div class="pd-loc-grid">' +
          '<div class="pd-map">' +
            '<span class="roads"></span>' +
            '<span class="block" style="left:8%;top:12%;width:26%;height:24%"></span>' +
            '<span class="block" style="left:64%;top:14%;width:24%;height:20%"></span>' +
            '<span class="block" style="left:12%;top:64%;width:22%;height:22%"></span>' +
            '<span class="block" style="left:70%;top:72%;width:20%;height:18%"></span>' +
            '<span class="pd-pin" style="left:' + p.x + "%;top:" + p.y + '%">' +
              '<span class="bubble">' + esc(p.name) + "</span><span class=\"dot\"></span></span>" +
            '<span class="pd-map-note">' + icon("info") + "Peta ilustratif</span>" +
          "</div>" +
          '<div class="pd-nearby">' +
            '<p class="xs muted" style="margin-bottom:6px">Lokasi: ' + esc(p.address) + "</p>" + nears +
          "</div>" +
        "</div>" +
      "</section>" +

      /* Ulasan */
      '<section class="pd-sec card card-pad" id="ulasan">' +
        '<div class="pd-sec-head"><h2>Ulasan Penghuni</h2>' +
        '<button class="btn btn-outline btn-sm" id="writeReview">Tulis Ulasan</button></div>' +
        renderReviews() +
      "</section>" +

      /* Pemilik */
      '<section class="pd-sec card card-pad" id="pemilik">' +
        '<div class="pd-sec-head"><h2>Pemilik Kos</h2></div>' +
        renderOwner() +
      "</section>" +

      /* Serupa */
      '<section class="pd-sec" id="serupa">' +
        '<div class="pd-sec-head"><h2>Kos Serupa di Sekitar ' + esc(p.city) + "</h2>" +
        '<a class="sec-more" href="search.html?city=' + esc((function () {
          for (var i = 0; i < D.cities.length; i++) if (D.cities[i].name === p.city) return D.cities[i].id;
          return "";
        })()) + '">Lihat semua' + icon("arrow-right") + "</a></div>" +
        renderSimilar() +
      "</section>" +

      '<p class="pd-sim">' + icon("info") + "Harga, ketersediaan, ulasan, dan transaksi pada halaman ini adalah data contoh.</p>";

    /* Aktifkan bar jarak + tombol "Gunakan lokasi saya". */
    renderDistBar();
    var distBtn = qs("#pdDistBtn");
    if (distBtn) distBtn.addEventListener("click", function () {
      distBtn.disabled = true;
      RK.geo.request(function (pos, live) {
        distBtn.disabled = false;
        renderDistBar();
        RK.toast(live
          ? { title: "Lokasi ditemukan", message: "Jarak kos ini dari lokasi kamu sudah diperbarui.", icon: "check" }
          : { type: "info", title: "Lokasi tidak aktif", message: "Peramban menolak izin lokasi — memakai pusat kota.", icon: "info" });
      });
    });
  }

  /* ---------------- Booking panel ---------------- */
  function renderPanel() {
    var promo = p.promo ? '<span class="pb-promo">' + icon("zap") + esc(p.promo.label) + "</span>" : "";
    qs("#pdBook").innerHTML =
      '<div class="pb-price-row"><div>' +
        '<div class="from">Harga sewa terpilih</div>' +
        '<div class="price" id="pbPrice"></div>' +
      "</div>" + promo + "</div>" +

      '<div class="pb-field"><div class="pb-label">Durasi sewa</div>' +
        '<div class="pb-durs" id="pbDurs">' +
          D.periods.map(function (per) {
            return '<button class="pb-dur' + (per.id === S.dur ? " active" : "") + '" data-setdur="' + per.id + '">' + esc(per.label) + "</button>";
          }).join("") +
        "</div></div>" +

      '<div class="pb-field"><div class="pb-label">Tanggal check-in <span class="opt">bebas pilih</span></div>' +
        '<input type="date" class="input" id="pbDate" min="' + RK.fmtDateInput(new Date()) + '" value="' + S.checkin + '">' +
      "</div>" +

      '<div class="pb-summary" id="pbSummary"></div>' +

      '<div class="pb-cta">' +
        '<button class="btn btn-primary btn-lg btn-block" id="pbApply">Ajukan Sewa</button>' +
        '<button class="btn btn-outline btn-block" id="pbChat">' + icon("message") + "Hubungi Pemilik</button>" +
        '<button class="btn btn-ghost btn-block" id="pbSurvey">' + icon("calendar-check") + "Jadwalkan Survei Gratis</button>" +
      "</div>" +

      '<div class="pb-trust">' + icon("shield-check") + "Pembayaran & transaksi hanya disimpan di perangkat</div>" +

      '<div class="pb-owner">' +
        '<span class="avatar avatar-soft">' + esc(RK.initials(p.owner.name)) + "</span>" +
        '<span class="o-body"><span class="o-name">' + esc(p.owner.name) + "</span>" +
        '<span class="o-sub">' + icon("clock") + "Balas ±" + p.owner.responseMins + " menit · sejak " + esc(p.owner.since) + "</span></span>" +
        (p.owner.verified ? '<span class="badge badge-green">Terverifikasi</span>' : "") +
      "</div>";
  }

  function updatePanel() {
    var u = unit();
    var r = room();
    qs("#pbPrice").innerHTML = RK.priceDisplay(rent(), { period: u, large: true });
    qsa("#pbDurs .pb-dur").forEach(function (b) { b.classList.toggle("active", b.dataset.setdur === S.dur); });

    var disc = discount();
    qs("#pbSummary").innerHTML =
      '<div class="pb-sum-row"><span>Sewa ' + esc(period().label.toLowerCase()) + " (" + r.name + ')</span><span class="v">' + RK.rupiah(rent()) + "</span></div>" +
      (disc > 0 ? '<div class="pb-sum-row"><span class="pb-discount">Diskon durasi</span><span class="v pb-discount">-' + RK.rupiah(disc) + "</span></div>" : "") +
      '<div class="pb-sum-row"><span>Deposit (kembali saat selesai)</span><span class="v">' + RK.rupiah(deposit()) + "</span></div>" +
      '<div class="pb-sum-row"><span>Biaya layanan 2,5%</span><span class="v">' + RK.rupiah(serviceFee()) + "</span></div>" +
      '<div class="pb-sum-row total"><span>Estimasi total</span><span class="v">' + RK.rupiah(total()) + "</span></div>" +
      '<div class="pb-sum-row"><span>Check-in → check-out</span><span class="v">' +
        esc(RK.fmtDate(checkinDate())) + " → " + esc(RK.fmtDate(checkoutDate())) + "</span></div>";

    var hint = qs("#priceRoomHint");
    if (hint) hint.textContent = "Harga untuk " + r.name + " · per " + u;

    var bar = qs("#pdBar .price");
    if (bar) bar.innerHTML = RK.rupiah(total()) + ' <span class="per">/ ' + esc(unit()) + "</span>";
    var barFrom = qs("#pdBar .from");
    if (barFrom) barFrom.textContent = "Estimasi total · " + period().label + " (termasuk deposit & biaya)";
  }

  function renderBar() {
    qs("#pdBar").innerHTML =
      '<span class="bar-price"><span class="from">Estimasi total · ' + esc(period().label) + "</span>" +
      '<span class="price" id="barPrice"></span></span>' +
      '<button class="btn btn-primary btn-lg" id="barApply">Ajukan Sewa</button>';
    qs("#pdBar").hidden = false;
    syncBarOffset();
  }

  /* Selaraskan CTA bar di atas bottom-nav (mobile) */
  function syncBarOffset() {
    var bar = qs("#pdBar");
    var bn = qs(".bottom-nav");
    if (!bar) return;
    var bnVisible = bn && getComputedStyle(bn).display !== "none";
    bar.classList.toggle("above-nav", !!bnVisible);
    if (bnVisible) document.documentElement.style.setProperty("--pd-bn-h", bn.offsetHeight + "px");
  }
  window.addEventListener("resize", syncBarOffset);
  document.addEventListener("DOMContentLoaded", syncBarOffset);
  window.addEventListener("load", syncBarOffset);

  /* ---------------- Re-render helpers ---------------- */
  function refreshPrices() {
    qs("#pdRooms").innerHTML = renderRooms();
    qs("#pdPrices").innerHTML = renderPricing();
    updatePanel();
  }
  function setDuration(dur) {
    if (S.dur === dur) return;
    S.dur = dur;
    refreshPrices();
  }
  function setRoom(id) {
    if (S.roomId === id) return;
    S.roomId = id;
    refreshPrices();
  }

  /* ---------------- Modals ---------------- */
  function openSurvey() {
    if (!RK.needLogin()) return;
    RK.modal.open({
      title: "Ajukan Survei Kos",
      subtitle: p.name + " — kunjungan dijadwalkan bersama pemilik",
      body:
        '<div class="stack gap-4">' +
        '<div class="field"><label class="label">Nama lengkap <span class="req">*</span></label>' +
          '<input class="input" id="svName" placeholder="Nama kamu" value="' + esc((RK.user.get() || {}).name || "") + '"></div>' +
        '<div class="field"><label class="label">Nomor WhatsApp <span class="req">*</span></label>' +
          '<input class="input" id="svPhone" placeholder="08xx xxxx xxxx" inputmode="tel"></div>' +
        '<div class="field"><label class="label">Tanggal survei <span class="req">*</span></label>' +
          '<input type="date" class="input" id="svDate" min="' + RK.fmtDateInput(new Date()) + '" value="' + RK.fmtDateInput(RK.addDays(new Date(), 3)) + '"></div>' +
        '<div class="field"><label class="label">Catatan <span class="opt muted">(opsional)</span></label>' +
          '<textarea class="textarea" id="svNote" placeholder="Contoh: ingin lihat kamar tipe Deluxe, sore setelah jam 5"></textarea></div>' +
        '<p class="xs muted">Permintaan survei ini tidak ada pemberitahuan yang benar-benar dikirim.</p>' +
        "</div>",
      footer: '<button class="btn btn-outline" data-close>Batal</button><button class="btn btn-primary" id="svSend">Kirim Permintaan</button>',
      onMount: function (root) {
        qs("#svSend", root).addEventListener("click", function () {
          var name = qs("#svName", root), phone = qs("#svPhone", root);
          var ok = true;
          [name, phone].forEach(function (f) {
            var bad = f.value.trim().length < (f === name ? 3 : 9);
            f.classList.toggle("is-error", bad);
            if (bad) ok = false;
          });
          if (!ok) { RK.toast({ type: "error", title: "Lengkapi data dulu", message: "Nama dan nomor WhatsApp wajib diisi.", icon: "alert" }); return; }
          var btn = this;
          RK.withLoading(btn, 900).then(function () {
            RK.modal.close();
            RK.toast({ type: "success", title: "Permintaan survei terkirim", message: p.owner.name + " akan menghubungi kamu.", icon: "calendar-check" });
          });
        });
      }
    });
  }

  function bookingUrl() {
    return "booking.html?id=" + p.id + "&room=" + S.roomId + "&dur=" + S.dur + "&checkin=" + S.checkin;
  }
  function goBooking() { location.href = bookingUrl(); }
  function goChat() { location.href = "chat.html?prop=" + p.id; }

  /* ---------------- Not found ---------------- */
  function renderNotFound() {
    document.title = "Kos Tidak Ditemukan — KosKito";
    qs("#pdCrumb").innerHTML = '<a href="index.html">Beranda</a><span class="sep">' + icon("chevron-right", "icon-sm") + '</span><span class="current">Detail Kos</span>';
    qs("#pdGal").remove();
    qs("#pdTitle").remove();
    qs("#pdAnchors").remove();
    qs("#pdBook").remove();
    qs(".pd-book-col").remove();
    qs("#pdContent").innerHTML =
      '<div class="empty card">' +
      '<span class="empty-icon">' + icon("search") + "</span>" +
      "<h3>Kos tidak ditemukan</h3>" +
      "<p>Listing yang kamu cari mungkin sudah tidak tersedia. Coba telusuri kembali pilihan kos lainnya.</p>" +
      '<a class="btn btn-primary" href="search.html">Cari Kos Lain</a></div>';
    qs("#pdBar").remove();
  }

  /* ---------------- Bindings ---------------- */
  function bind() {
    qs("#pdGal").addEventListener("click", function (e) {
      var tour = e.target.closest("#gTour");
      if (tour) { e.stopPropagation(); openTour(); return; }
      if (e.target.closest("#gAll")) { openLightbox(0); return; }
      var item = e.target.closest("[data-img]");
      if (item) openLightbox(Number(item.dataset.img));
    });
    qs("#pdShare").addEventListener("click", function () {
      var url = location.href;
      var done = function () { RK.toast({ type: "success", title: "Tautan disalin", message: "Bagikan ke teman kamu.", icon: "link" }); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
      else done();
    });

    qs("#pdContent").addEventListener("click", function (e) {
      var pick = e.target.closest("[data-pick-room]");
      if (pick && !pick.disabled) { setRoom(pick.dataset.pickRoom); return; }
      var dur = e.target.closest("[data-setdur]");
      if (dur) { setDuration(dur.dataset.setdur); return; }
      if (e.target.closest("#writeReview")) {
        if (!RK.needLogin()) return;
        RK.toast({ type: "info", title: "Fitur ulasan", message: "Ulasan hanya dapat diberikan setelah kamu menginap.", icon: "star" });
        return;
      }
      if (e.target.closest("#ownChat")) { goChat(); return; }
      if (e.target.closest("#ownSurvey")) { openSurvey(); return; }
    });

    qs("#pdBook").addEventListener("click", function (e) {
      var dur = e.target.closest("[data-setdur]");
      if (dur) { setDuration(dur.dataset.setdur); return; }
      if (e.target.closest("#pbApply")) { goBooking(); return; }
      if (e.target.closest("#pbChat")) { goChat(); return; }
      if (e.target.closest("#pbSurvey")) { openSurvey(); return; }
    });
    qs("#pdBook").addEventListener("change", function (e) {
      if (e.target.id !== "pbDate") return;
      var v = e.target.value;
      var d = v ? new Date(v + "T00:00:00") : null;
      if (!d || isNaN(d)) return;
      S.checkin = v;
      updatePanel();
    });
    qs("#pdBar").addEventListener("click", function (e) {
      if (e.target.closest("#barApply")) goBooking();
    });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    if (!p) { renderNotFound(); return; }
    document.title = p.name + " — KosKito";
    pickDefaultRoom();
    renderCrumb();
    renderGal();
    renderTitle();
    renderAnchors();
    renderContent();
    renderPanel();
    renderBar();
    updatePanel();
    bind();
  }
  boot();
})();
