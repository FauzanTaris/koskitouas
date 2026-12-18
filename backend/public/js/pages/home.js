/* ==========================================================================
   KosKito — Homepage behaviour
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;

  /* ---------- helpers ---------- */
  function render(node, html) { if (node) node.innerHTML = html; }
  function qs(id) { return document.getElementById(id); }
  function setText(id, text) { var el = qs(id); if (el) el.textContent = text; }
  function num(n) { return RK.nf.format(n); }
  function dec1(n) { return String(n).replace(".", ","); }
  function fetchJson(path, cb) {
    if (typeof fetch !== "function") { cb(null); return; }
    fetch((window.RK_API_BASE || "") + path, { headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { cb(d); })
      .catch(function () { cb(null); });
  }

  /* ---------- 0. Angka beranda: dihitung dari database, bukan ketik manual ----------
     Sumber satu-satunya = endpoint /api/home-stats (Laravel). Bila API gagal
     atau tidak tersedia, slot angka dibiarkan "—" — tidak pernah diisi angka
     karangan dari data lokal. */
  function applyStats(s) {
    setText("statKos", num(s.verifiedKos));
    setText("statRating", dec1(s.rating));
    setText("statRooms", num(s.availableRooms));
    setText("statTotalRooms", num(s.totalRooms));
    setText("statOcc", s.occupancy + "%");
    if (s.campusCount != null) setText("statCampus", String(s.campusCount));
  }
  fetchJson("/api/home-stats", function (d) {
    if (!d) return;
    applyStats(d);
  });

  /* ---------- 1. Pilihan ---------- */
  var pilihan = D.properties.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 4);
  render(qs("sectionPilihan"), RK.propertyGrid(pilihan));

  /* ---------- 2. Dekat kampus ---------- */
  var campusGrid = qs("campusGrid");
  if (campusGrid) {
    campusGrid.innerHTML = D.campuses.slice(0, 8).map(function (c) {
      return (
        '<a class="campus-card" href="search.html?campus=' + c.id + '">' +
          '<span class="ci">' + icon("graduation") + "</span>" +
          "<span><strong>" + c.name + "</strong><span>" + c.city + " · " + RK.nf.format(D.countByCampus(c.id)) + " kos</span></span>" +
          '<span class="arrow">' + icon("chevron-right", "icon-sm") + "</span>" +
        "</a>"
      );
    }).join("");
  }
  var nearCampus = D.properties.filter(function (p) { return p.tag === "Dekat Kampus"; })
    .concat(D.properties.filter(function (p) { return p.tag !== "Dekat Kampus"; }))
    .slice(0, 4);
  render(qs("sectionKampus"), RK.propertyGrid(nearCampus));

  /* ---------- 2B. Terdekat dari lokasimu (geolocation + pilih kampus/area) ----------
     Jarak hanya dihitung setelah titik awal ditentukan: lokasi pengguna
     (GPS) atau pilihan kampus/area. Tidak ada perhitungan dari pusat
     kota tanpa keterangan. */
  var nearBox = qs("sectionNear");
  if (nearBox) {
    var nearNote = qs("nearNote");
    var nearBtn = qs("nearLocBtn");
    var nearPoint = qs("nearPoint");
    var origin = null;

    /* Titik area = rata-rata koordinat kos pada kecamatan tersebut. */
    function areaCenter(name) {
      var list = D.properties.filter(function (p) { return p.district === name; });
      if (!list.length) return null;
      var lat = 0, lng = 0;
      list.forEach(function (p) { lat += p.lat; lng += p.lng; });
      return { lat: lat / list.length, lng: lng / list.length };
    }

    if (nearPoint) {
      var campusGroup = document.createElement("optgroup");
      campusGroup.label = "Kampus";
      D.campuses.forEach(function (c) {
        var o = document.createElement("option");
        o.value = "campus:" + c.id;
        o.textContent = c.name;
        campusGroup.appendChild(o);
      });
      var areaGroup = document.createElement("optgroup");
      areaGroup.label = "Area";
      D.areas.forEach(function (a) {
        if (!areaCenter(a.name)) return;
        var o = document.createElement("option");
        o.value = "area:" + a.name;
        o.textContent = a.name;
        areaGroup.appendChild(o);
      });
      nearPoint.appendChild(campusGroup);
      nearPoint.appendChild(areaGroup);
    }

    function originFromSelect(value) {
      if (!value) return null;
      var parts = value.split(":");
      if (parts[0] === "campus") {
        var c = D.campuses.filter(function (x) { return x.id === parts[1]; })[0];
        return c ? { label: c.name, pos: { lat: c.lat, lng: c.lng } } : null;
      }
      if (parts[0] === "area") {
        var center = areaCenter(parts[1]);
        return center ? { label: parts[1], pos: center } : null;
      }
      return null;
    }

    function renderNear() {
      if (!origin) {
        nearBox.innerHTML = RK.propertyGrid(D.properties.slice(0, 4));
        if (nearNote) nearNote.textContent = "Jarak belum dihitung — pilih kampus atau area, atau aktifkan lokasi kamu.";
        return;
      }
      var withDist = D.properties.map(function (p) {
        return { p: p, d: RK.geo.km(origin.pos, p) };
      }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4);
      var dist = {};
      withDist.forEach(function (o) { dist[o.p.id] = RK.geo.fmt(o.d); });
      nearBox.innerHTML = RK.propertyGrid(withDist.map(function (o) { return o.p; }),
        { dist: dist, distFrom: origin.label });
      if (nearNote) nearNote.textContent = "Jarak dihitung dari " + origin.label + ".";
    }
    renderNear();

    if (nearPoint) nearPoint.addEventListener("change", function () {
      origin = originFromSelect(nearPoint.value);
      renderNear();
    });
    if (nearBtn) nearBtn.addEventListener("click", function () {
      nearBtn.disabled = true;
      RK.geo.request(function (pos, live) {
        nearBtn.disabled = false;
        if (live) {
          origin = { label: "lokasi kamu", pos: { lat: RK.geo.pos.lat, lng: RK.geo.pos.lng } };
          if (nearPoint) nearPoint.value = "";
          renderNear();
          RK.toast({ title: "Lokasi ditemukan", message: "Urutan kos kini diurutkan dari titik lokasi kamu.", icon: "check" });
        } else {
          RK.toast({ type: "info", title: "Lokasi tidak aktif", message: "Pilih kampus atau area sebagai titik awal perhitungan jarak.", icon: "info" });
          if (nearPoint) nearPoint.focus();
        }
      });
    });
  }

  /* ---------- 3. Jelajahi daerah (18 kecamatan Palembang) ---------- */
  var cityGrid = qs("cityGrid");
  if (cityGrid) {
    var FALLBACK_IMG = "images/city-palembang.jpg";
    function areaProps(name) {
      return D.properties.filter(function (p) { return p.district === name; });
    }
    function areaImg(name) {
      var list = areaProps(name);
      return list.length && list[0].images && list[0].images[0] ? list[0].images[0] : FALLBACK_IMG;
    }
    function areaFrom(name) {
      var list = areaProps(name);
      if (!list.length) return 500000;
      return list.reduce(function (m, p) { return Math.min(m, Number(p.price) || Infinity); }, Infinity);
    }
    cityGrid.innerHTML = D.areas.map(function (a) {
      return (
        '<a class="city-card" href="search.html?q=' + encodeURIComponent(a.name) + '">' +
          '<img src="' + areaImg(a.name) + '" alt="Kos di ' + a.name + '" loading="lazy" decoding="async">' +
          '<span class="cc-count badge badge-outline">' + RK.nf.format(D.countByDistrict(a.name)) + " kos</span>" +
          '<span class="cc-body"><h3>Kos ' + a.name + "</h3>" +
          "<p>" + icon("map-pin", "icon-sm") + "Palembang · mulai " + RK.rupiahShort(areaFrom(a.name)) + "/bln</p></span>" +
        "</a>"
      );
    }).join("") +
    '<a class="city-card more" href="search.html"><span>' + icon("map") + "Lihat semua daerah</span></a>";
  }

  /* ---------- 4. Harga terjangkau ---------- */
  var cheapSelect = qs("cheapCity");
  if (cheapSelect) {
    D.cities.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.name;
      cheapSelect.appendChild(o);
    });
  }
  function renderCheap() {
    var cityId = cheapSelect ? cheapSelect.value : "";
    var list = cityId ? D.byCity(cityId) : D.properties.slice();
    list.sort(function (a, b) { return a.price - b.price; });
    render(qs("sectionMurah"), RK.propertyGrid(list.slice(0, 4)));
    var minEl = qs("cheapMin");
    if (minEl && list.length > 0) {
      minEl.textContent = "Mulai dari Rp" + num(list[0].price) + " per bulan, tetap nyaman dan aman.";
    }
  }
  if (cheapSelect) cheapSelect.addEventListener("change", renderCheap);
  renderCheap();

  /* ---------- 5. Premium ---------- */
  render(qs("sectionPremium"), RK.propertyGrid(
    D.properties.filter(function (p) { return p.price >= 1900000 || p.tag === "Premium"; }).slice(0, 4)
  ));

  /* ---------- 5B. Promo: hanya dari server ----------
     Daftar promo diambil dari /api/promos sehingga kode yang sudah lewat
     masa berlaku tidak pernah tampil. Jika API tidak tersedia, section
     disembunyikan (tanpa promo statis). */
  function promoCard(p) {
    var theme = p.theme === "amber" || p.theme === "violet" ? " " + p.theme : "";
    return (
      '<article class="promo-card' + theme + '">' +
        '<span class="pi">' + icon(p.icon || "zap") + "</span>" +
        "<h3>" + RK.esc(p.title) + "</h3>" +
        "<p>" + RK.esc(p.description) + "</p>" +
        '<button class="code" data-copy="' + RK.esc(p.code) + '">' + RK.esc(p.code) +
          ' <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="12" height="12" rx="2.2"/><path d="M5.5 15.5A2 2 0 0 1 3.5 13.5v-8A2 2 0 0 1 5.5 3.5h8a2 2 0 0 1 2 2"/></svg></button>' +
        (p.terms ? '<span class="terms">' + RK.esc(p.terms) + "</span>" : "") +
      "</article>"
    );
  }
  var promoSection = qs("promo");
  var promoGrid = qs("promoGrid");
  fetchJson("/api/promos", function (d) {
    var promos = (d && d.promos) || [];
    if (!promos.length) {
      if (promoSection) promoSection.hidden = true;
      return;
    }
    if (promoGrid) {
      promoGrid.innerHTML = promos.map(promoCard).join("");
      bindCopy(promoGrid);
    }
  });

  /* ---------- City chips ---------- */
  var chips = qs("cityChips");
  if (chips) {
    D.cities.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip chip-sm";
      b.dataset.city = c.id;
      b.textContent = c.name;
      b.addEventListener("click", function () { location.href = "search.html?city=" + c.id; });
      chips.appendChild(b);
    });
  }

  /* ---------- Location autocomplete ---------- */
  var input = qs("heroLocation");
  var cell = qs("locCell");
  if (input && cell) {
    var box = null, activeIdx = -1, current = [];

    function close() {
      if (box) { box.remove(); box = null; }
      activeIdx = -1;
      input.setAttribute("aria-expanded", "false");
    }
    function open(items, term) {
      current = items;
      if (!items.length) {
        if (!box) { box = document.createElement("div"); box.className = "ac"; cell.appendChild(box); }
        box.innerHTML = '<p class="ac-empty">Tidak ada saran untuk “' + RK.esc(term) + '”</p>';
        return;
      }
      if (!box) { box = document.createElement("div"); box.className = "ac"; cell.appendChild(box); }
      box.innerHTML = items.map(function (s, i) {
        return '<button type="button" class="ac-item" data-i="' + i + '" role="option">' +
          '<span class="ai">' + icon(s.icon || "map-pin", "icon-sm") + "</span>" +
          "<span><strong>" + RK.esc(s.label) + "</strong><span>" + RK.esc(D.subOf(s)) + "</span></span></button>";
      }).join("");
      input.setAttribute("aria-expanded", "true");
      box.querySelectorAll(".ac-item").forEach(function (el) {
        el.addEventListener("mousedown", function (e) { e.preventDefault(); pick(+el.dataset.i); });
      });
    }
    function pick(i) {
      var s = current[i];
      if (!s) return;
      input.value = s.label;
      close();
      input.focus();
    }
    input.addEventListener("input", function () {
      var t = input.value.trim().toLowerCase();
      if (t.length < 1) return close();
      var items = D.suggestions.filter(function (s) {
        return s.label.toLowerCase().indexOf(t) > -1 || D.subOf(s).toLowerCase().indexOf(t) > -1;
      }).slice(0, 7);
      open(items, input.value);
      activeIdx = -1;
    });
    input.addEventListener("focus", function () {
      if (input.value.trim().length >= 1) input.dispatchEvent(new Event("input"));
    });
    input.addEventListener("blur", function () { setTimeout(close, 120); });
    input.addEventListener("keydown", function (e) {
      if (!box) return;
      var opts = box.querySelectorAll(".ac-item");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!opts.length) return;
        activeIdx = e.key === "ArrowDown"
          ? (activeIdx + 1) % opts.length
          : (activeIdx - 1 + opts.length) % opts.length;
        opts.forEach(function (o) { o.classList.remove("active"); });
        opts[activeIdx].classList.add("active");
        opts[activeIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && activeIdx > -1) {
        e.preventDefault(); pick(activeIdx);
      } else if (e.key === "Escape") { close(); }
    });
  }

  /* ---------- Check-in default ---------- */
  var dateInput = qs("heroDate");
  if (dateInput) {
    var d = RK.addDays(new Date(), 7);
    dateInput.value = RK.fmtDateInput(d);
    dateInput.min = RK.fmtDateInput(new Date());
  }

  /* ---------- Search submit ---------- */
  var form = qs("heroSearch");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = qs("heroSearchBtn");
      var params = new URLSearchParams();
      var q = input && input.value.trim();
      if (q) params.set("q", q);
      var min = qs("heroMin").value, max = qs("heroMax").value;
      if (min) params.set("min", min);
      if (max) params.set("max", max);
      if (dateInput && dateInput.value) params.set("checkin", dateInput.value);

      RK.withLoading(btn, 650, function () {
        location.href = "search.html" + (params.toString() ? "?" + params.toString() : "");
      });
    });
  }

  /* ---------- Promo code copy ---------- */
  function bindCopy(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-copy]"), function (btn) {
      if (btn.dataset.copyBound) return;
      btn.dataset.copyBound = "1";
      btn.addEventListener("click", function () {
        var code = btn.dataset.copy;
        var done = function () { RK.toast({ title: "Kode disalin", message: code + " siap dipakai saat pengajuan sewa.", icon: "copy" }); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(done).catch(done);
        } else { done(); }
      });
    });
  }
  bindCopy(document);


  /* ---------- Re-render cards when favorites change ---------- */
  document.addEventListener("rk:fav", function () {
    var badge = document.querySelector('.mobile-menu a[href="favorites.html"] .badge');
    if (badge) badge.textContent = RK.favorites.count();
  });
})();
