/* ==========================================================================
   KosKito — Search results page
   Filter, sort, list/grid/map views, active filter chips, URL state.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;
  function qs(id) { return document.getElementById(id); }

  /* ---------------- Options ---------------- */
  var TYPES = ["Putra", "Putri", "Campur"];
  var SORT_LABELS = {
    relevance: "Paling sesuai", rating: "Rating tertinggi", low: "Harga terendah",
    high: "Harga tertinggi", new: "Terbaru masuk", reviews: "Paling banyak ulasan",
    near: "Terdekat"
  };
  var PRESETS = {
    daily: [
      { l: "≤ Rp25 rb", min: "", max: 25000 }, { l: "Rp25–50 rb", min: 25000, max: 50000 },
      { l: "Rp50–100 rb", min: 50000, max: 100000 }, { l: "≥ Rp100 rb", min: 100000, max: "" }
    ],
    weekly: [
      { l: "≤ Rp300 rb", min: "", max: 300000 }, { l: "Rp300–500 rb", min: 300000, max: 500000 },
      { l: "Rp500–700 rb", min: 500000, max: 700000 }, { l: "≥ Rp700 rb", min: 700000, max: "" }
    ],
    monthly: [
      { l: "≤ Rp1 jt", min: "", max: 1000000 }, { l: "Rp1–1,5 jt", min: 1000000, max: 1500000 },
      { l: "Rp1,5–2 jt", min: 1500000, max: 2000000 }, { l: "≥ Rp2 jt", min: 2000000, max: "" }
    ],
    "3months": [
      { l: "≤ Rp3 jt", min: "", max: 3000000 }, { l: "Rp3–4,5 jt", min: 3000000, max: 4500000 },
      { l: "Rp4,5–6 jt", min: 4500000, max: 6000000 }, { l: "≥ Rp6 jt", min: 6000000, max: "" }
    ],
    "6months": [
      { l: "≤ Rp4,5 jt", min: "", max: 4500000 }, { l: "Rp4,5–7 jt", min: 4500000, max: 7000000 },
      { l: "Rp7–9 jt", min: 7000000, max: 9000000 }, { l: "≥ Rp9 jt", min: 9000000, max: "" }
    ],
    yearly: [
      { l: "≤ Rp9 jt", min: "", max: 9000000 }, { l: "Rp9–15 jt", min: 9000000, max: 15000000 },
      { l: "Rp15–20 jt", min: 15000000, max: 20000000 }, { l: "≥ Rp20 jt", min: 20000000, max: "" }
    ]
  };

  /* ---------------- State ---------------- */
  var S = {
    q: "", city: "", campus: "", min: "", max: "", sort: "relevance",
    tag: "", checkin: "", near: "", dur: "monthly",
    types: [], facs: [], rules: [], rating: 0, avail: false, view: "grid"
  };
  var picked = null;          // last autocomplete pick
  var locDisplay = "";        // what the location input should show
  var activeId = null;        // selected property in map view
  var lastList = [];

  function period() { return D.periodOf(S.dur); }
  function unitSuffix() { return period().short.toLowerCase(); }
  function effPrice(p) { return D.rentPrice(p.price, S.dur); }

  /* ---------------- URL <-> state ---------------- */
  function readURL() {
    var u = new URLSearchParams(location.search);
    S.q = u.get("q") || "";
    S.city = u.get("city") || "";
    S.campus = u.get("campus") || "";
    S.min = u.get("min") || "";
    S.max = u.get("max") || "";
    S.sort = SORT_LABELS[u.get("sort")] ? u.get("sort") : "relevance";
    S.tag = u.get("tag") || "";
    S.checkin = u.get("checkin") || "";
    S.near = u.get("near") || "";
    if (S.near === "campus" && !S.tag) S.tag = "Dekat Kampus";
    if (u.get("dur") && D.periodOf(u.get("dur")).id === u.get("dur")) S.dur = u.get("dur");
    S.types = (u.get("type") || "").split(",").filter(Boolean);
    S.facs = (u.get("fac") || "").split(",").filter(Boolean);
    S.rules = (u.get("rule") || "").split(",").filter(Boolean);
    S.rating = Number(u.get("rating")) || 0;
    S.avail = u.get("avail") === "1";
    var v = u.get("view");
    S.view = v === "list" || v === "map" ? v : "grid";
  }

  function writeURL() {
    var u = new URLSearchParams();
    if (S.q) u.set("q", S.q);
    if (S.city) u.set("city", S.city);
    if (S.campus) u.set("campus", S.campus);
    if (S.min) u.set("min", S.min);
    if (S.max) u.set("max", S.max);
    if (S.sort !== "relevance") u.set("sort", S.sort);
    if (S.tag) u.set("tag", S.tag);
    if (S.checkin) u.set("checkin", S.checkin);
    if (S.dur !== "monthly") u.set("dur", S.dur);
    if (S.types.length) u.set("type", S.types.join(","));
    if (S.facs.length) u.set("fac", S.facs.join(","));
    if (S.rules.length) u.set("rule", S.rules.join(","));
    if (S.rating) u.set("rating", S.rating);
    if (S.avail) u.set("avail", "1");
    if (S.view !== "grid") u.set("view", S.view);
    var qsStr = u.toString();
    history.replaceState(null, "", location.pathname + (qsStr ? "?" + qsStr : ""));
  }

  /* ---------------- Filtering ---------------- */
  function cityById(id) {
    for (var i = 0; i < D.cities.length; i++) if (D.cities[i].id === id) return D.cities[i];
    return null;
  }
  function campusById(id) {
    for (var i = 0; i < D.campuses.length; i++) if (D.campuses[i].id === id) return D.campuses[i];
    return null;
  }
  function haystack(p) {
    var fac = p.facilities.map(function (f) { return RK.facilityById(f).label; }).join(" ");
    var near = p.nearby.map(function (n) { return n.name; }).join(" ");
    var cam = campusById(p.campus);
    return [p.name, p.city, p.province, p.district, p.address, p.category, p.tag || "",
      cam ? cam.name + " " + cam.full : "", fac, near].join(" ").toLowerCase();
  }
  function filtered() {
    var list = D.properties.slice();

    if (S.city) {
      var c = cityById(S.city);
      if (c) list = list.filter(function (p) {
        return p.city.indexOf(c.name) > -1 || p.province === c.name || p.city === c.name;
      });
    }
    if (S.campus) {
      var ids = D.byCampus(S.campus).map(function (p) { return p.id; });
      list = list.filter(function (p) { return ids.indexOf(p.id) > -1; });
    }
    if (S.q) {
      /* Kecocokan distrik persis: "Ilir Barat I" tidak ikut menarik
         "Ilir Barat II" — hanya10 kos distrik itu yang tampil. */
      var qNorm = S.q.trim().toLowerCase();
      var exactDistrict = D.areas.some(function (a) { return a.name.toLowerCase() === qNorm; });
      if (exactDistrict) {
        list = list.filter(function (p) { return p.district.toLowerCase() === qNorm; });
      } else {
        var tokens = S.q.toLowerCase().split(/[\s,]+/).filter(Boolean);
        list = list.filter(function (p) {
          var hay = haystack(p);
          return tokens.every(function (t) { return hay.indexOf(t) > -1; });
        });
      }
    }
    if (S.tag) list = list.filter(function (p) { return p.tag === S.tag; });
    if (S.types.length) list = list.filter(function (p) { return S.types.indexOf(p.category) > -1; });
    if (S.facs.length) list = list.filter(function (p) {
      return S.facs.every(function (f) { return p.facilities.indexOf(f) > -1; });
    });
    if (S.rules.length) list = list.filter(function (p) {
      return S.rules.every(function (r) { return p.rules.indexOf(r) > -1; });
    });
    if (S.rating) list = list.filter(function (p) { return p.rating >= S.rating; });
    if (S.avail) list = list.filter(function (p) { return p.availableRooms > 0; });
    if (S.min !== "") list = list.filter(function (p) { return effPrice(p) >= Number(S.min); });
    if (S.max !== "") list = list.filter(function (p) { return effPrice(p) <= Number(S.max); });

    var sorters = {
      relevance: function (a, b) {
        var sa = a.rating * 10 + a.reviews / 60 + (a.promo ? 4 : 0) + (a.tag ? 3 : 0);
        var sb = b.rating * 10 + b.reviews / 60 + (b.promo ? 4 : 0) + (b.tag ? 3 : 0);
        return sb - sa;
      },
      rating: function (a, b) { return b.rating - a.rating; },
      low: function (a, b) { return effPrice(a) - effPrice(b); },
      high: function (a, b) { return effPrice(b) - effPrice(a); },
      new: function (a, b) { return a.daysAgo - b.daysAgo; },
      reviews: function (a, b) { return b.reviews - a.reviews; },
      near: function (a, b) { return RK.geo.km(RK.geo.pos, a) - RK.geo.km(RK.geo.pos, b); }
    };
    list.sort(sorters[S.sort] || sorters.relevance);
    return list;
  }

  /* ---------------- Head: title + chips ---------------- */
  function activeChips() {
    var arr = [];
    if (S.city) { var c = cityById(S.city); arr.push({ k: "city", t: "Kota: " + (c ? c.name : S.city) }); }
    if (S.campus) { var cam = campusById(S.campus); arr.push({ k: "campus", t: "Dekat " + (cam ? cam.name : S.campus) }); }
    if (S.q) arr.push({ k: "q", t: 'Hasil: "' + S.q + '"' });
    if (S.min !== "" || S.max !== "") {
      var t = "Harga: ";
      t += S.min !== "" ? RK.rupiahShort(Number(S.min)) : "Rp0";
      t += " – ";
      t += S.max !== "" ? RK.rupiahShort(Number(S.max)) : "maks";
      arr.push({ k: "price", t: t + " / " + unitSuffix() });
    }
    if (S.dur !== "monthly") arr.push({ k: "dur", t: "Sewa " + period().label });
    S.types.forEach(function (v) { arr.push({ k: "type", v: v, t: "Tipe: " + v }); });
    S.facs.forEach(function (v) { arr.push({ k: "fac", v: v, t: RK.facilityById(v).label }); });
    S.rules.forEach(function (v) {
      var r = D.rulesById[v];
      arr.push({ k: "rule", v: v, t: r ? r.label : v });
    });
    if (S.rating) arr.push({ k: "rating", t: "Rating " + String(S.rating).replace(".", ",") + "+" });
    if (S.avail) arr.push({ k: "avail", t: "Kamar tersedia" });
    if (S.tag) arr.push({ k: "tag", t: "Koleksi: " + S.tag });
    if (S.checkin) arr.push({ k: "checkin", t: "Check-in " + RK.fmtDate(S.checkin) });
    return arr;
  }

  function renderHead(list) {
    var title = "Semua Kos", crumb = "Pencarian kos di Palembang";
    if (S.campus) {
      var cam = campusById(S.campus);
      title = "Kos Dekat " + (cam ? cam.name : S.campus);
      crumb = cam ? cam.full + " · " + cam.city : "Sekitar kampus";
    } else if (S.city) {
      var c = cityById(S.city);
      title = "Kos di " + (c ? c.name : S.city);
      crumb = c ? c.province : "Kota";
    } else if (S.q) {
      title = 'Hasil untuk “' + S.q + '”';
      crumb = "Pencarian bebas";
    }
    if (S.tag) { crumb = "Koleksi " + S.tag; }

    qs("crumbText").textContent = crumb;
    qs("resTitle").textContent = title;
    var sub = RK.nf.format(list.length) + " kos · Diurutkan " + SORT_LABELS[S.sort];
    if (S.sort === "near") sub += " · jarak dari " + RK.geo.label();
    if (S.checkin) sub += " · Check-in " + RK.fmtDate(S.checkin, { weekday: true });
    qs("resSub").textContent = sub;

    /* chips */
    var chips = activeChips();
    var box = qs("activeFilters");
    if (!chips.length) {
      box.classList.add("hidden");
      box.innerHTML = "";
    } else {
      box.classList.remove("hidden");
      box.innerHTML = '<span class="af-label">Filter aktif:</span>' +
        chips.map(function (c, i) {
          return '<span class="chip-remove">' + RK.esc(c.t) +
            '<button type="button" data-chip="' + i + '" aria-label="Hapus filter">' + icon("x", "icon-sm") + "</button></span>";
        }).join("") +
        (chips.length > 1 ? '<button type="button" class="af-clear" id="clearAll">Hapus semua</button>' : "");
      box.querySelectorAll("[data-chip]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          removeChip(chips[Number(btn.dataset.chip)]);
        });
      });
      var ca = qs("clearAll");
      if (ca) ca.addEventListener("click", resetAll);
    }

    /* mobile filter counter */
    var fc = qs("filterCount");
    if (chips.length) { fc.classList.remove("hidden"); fc.textContent = chips.length; }
    else fc.classList.add("hidden");
  }

  function removeChip(c) {
    switch (c.k) {
      case "city": S.city = ""; break;
      case "campus": S.campus = ""; break;
      case "q": S.q = ""; locDisplay = ""; picked = null; break;
      case "price": S.min = ""; S.max = ""; break;
      case "dur": S.dur = "monthly"; S.min = ""; S.max = ""; break;
      case "type": S.types = S.types.filter(function (v) { return v !== c.v; }); break;
      case "fac": S.facs = S.facs.filter(function (v) { return v !== c.v; }); break;
      case "rule": S.rules = S.rules.filter(function (v) { return v !== c.v; }); break;
      case "rating": S.rating = 0; break;
      case "avail": S.avail = false; break;
      case "tag": S.tag = ""; break;
      case "checkin": S.checkin = ""; qs("sfDate").value = ""; break;
    }
    syncControls();
    render();
  }

  function resetAll(keepQuery) {
    var q = keepQuery ? S.q : "";
    S.q = q; S.city = ""; S.campus = ""; S.min = ""; S.max = ""; S.sort = "relevance";
    S.tag = ""; S.checkin = ""; S.near = ""; S.dur = "monthly";
    S.types = []; S.facs = []; S.rules = []; S.rating = 0; S.avail = false;
    picked = null;
    if (!keepQuery) { qs("sfQ").value = ""; locDisplay = ""; }
    syncControls();
    render();
  }

  /* ---------------- Views ---------------- */
  function nearDistMap(list) {
    var m = {};
    list.forEach(function (p) { m[p.id] = RK.geo.fmt(RK.geo.km(RK.geo.pos, p)); });
    return m;
  }
  function renderGrid(list) {
    var opts = S.sort === "near" ? { dist: nearDistMap(list), distFrom: RK.geo.label() } : {};
    qs("gridView").innerHTML = RK.propertyGrid(list, opts);
  }

  function rowHtml(p) {
    var fav = RK.favorites.has(p.id);
    var tag = p.tag || (p.promo ? p.promo.label : null);
    var price = effPrice(p);
    return (
      '<article class="res-row" data-prop="' + p.id + '">' +
        '<div class="rr-media">' +
          '<a href="property.html?id=' + p.id + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + RK.esc(p.images[0]) + '" alt="' + RK.esc(p.name) + '" loading="lazy" decoding="async">' +
          "</a>" +
          (tag ? '<span class="badge badge-' + (p.promo ? "amber" : "green") + '">' + (p.promo ? icon("zap") : "") + RK.esc(tag) + "</span>" : "") +
          '<button class="prop-fav' + (fav ? " is-active" : "") + '" data-fav="' + p.id + '" data-fav-name="' + RK.esc(p.name) + '" aria-pressed="' + fav + '" aria-label="Simpan ' + RK.esc(p.name) + '">' + icon("heart") + "</button>" +
          '<span class="prop-count">' + icon("image") + " " + p.images.length + "</span>" +
        "</div>" +
        '<div class="rr-body">' +
          '<div class="rr-top"><span class="prop-cat">' + RK.esc(p.category) + "</span>" +
            '<span class="row gap-3">' + RK.ratingBadge(p.rating, p.reviews) + RK.availabilityBadge(p) + "</span></div>" +
          '<a href="property.html?id=' + p.id + '"><h3 class="rr-name">' + RK.esc(p.name) + "</h3></a>" +
          '<div class="rr-meta">' +
            "<span>" + icon("map-pin") + RK.esc(p.district) + ", " + RK.esc(p.city) + "</span>" +
            (S.sort === "near"
              ? "<span>" + icon("navigation") + RK.geo.fmt(RK.geo.km(RK.geo.pos, p)) + " dari " + RK.geo.label() + "</span>"
              : "") +
            "<span>" + icon("clock") + "Respons ~" + p.owner.responseMins + " mnt</span>" +
            "<span>" + icon("calendar") + "Masuk " + p.daysAgo + " hari lalu</span>" +
          "</div>" +
          '<p class="rr-desc clamp-2">' + RK.esc(p.desc) + "</p>" +
          '<div class="rr-facs">' + RK.facilityChips(p.facilities, 4) + "</div>" +
          '<div class="rr-foot">' +
            '<div class="rr-price"><span class="label">' +
              (S.dur === "monthly" ? "Mulai dari" : "Sewa " + period().label) + "</span><br>" +
              RK.priceDisplay(price, { large: true, period: unitSuffix() }) +
              (p.promo && S.dur === "monthly"
                ? '<span class="rr-promo">' + icon("zap", "icon-sm") + RK.esc(p.promo.label) + "</span>"
                : "") +
            "</div>" +
            '<div class="rr-actions"><a class="btn btn-outline btn-sm" href="property.html?id=' + p.id + '">Lihat Detail</a></div>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }
  function renderList(list) {
    qs("listView").innerHTML = list.map(rowHtml).join("");
  }

  function mapRowHtml(p) {
    return (
      '<button type="button" class="map-row" data-mprop="' + p.id + '">' +
        '<img src="' + RK.esc(p.images[0]) + '" alt="" loading="lazy" decoding="async">' +
        "<span>" +
          '<span class="mr-name">' + RK.esc(p.name) + "</span>" +
          '<span class="mr-meta">' + RK.ratingBadge(p.rating, null) + " · " + RK.esc(p.district) +
            (S.sort === "near" ? " · " + RK.geo.fmt(RK.geo.km(RK.geo.pos, p)) : "") + "</span>" +
          '<span class="mr-price">' + RK.rupiahShort(effPrice(p)) + " / " + unitSuffix() + "</span>" +
        "</span>" +
      "</button>"
    );
  }

  function renderMap(list) {
    /* Sample coordinates cluster around the middle of the canvas — spread them
       out over the full map so price markers stay readable. */
    function mapX(x) { return Math.round((12 + (x - 34) * 2) * 10) / 10; }
    function mapY(y) { return Math.round((10 + (y - 28) * 1.77) * 10) / 10; }
    qs("mapCount").textContent = RK.nf.format(list.length) + " kos di peta";
    qs("mapRows").innerHTML = '<div class="map-rows">' + list.map(mapRowHtml).join("") + "</div>";

    /* Penanda kampus (integrasi lokasi kampus) — ditambahkan lebih dulu agar
       pin harga tetap berada di lapisan atas saat posisinya berdekatan. */
    var campHtml = D.campuses.map(function (c) {
      if (c.x == null || c.y == null) return "";
      return '<button type="button" class="map-campus" data-campus="' + c.id + '" ' +
        'style="left:' + mapX(c.x) + "%;top:" + mapY(c.y) + '%" ' +
        'title="' + RK.esc(c.full) + '">' + icon("graduation", "icon-sm") +
        "<span>" + RK.esc(c.name) + "</span></button>";
    }).join("");
    qs("mapMarkers").innerHTML = campHtml + list.map(function (p) {
      return '<button type="button" class="map-marker" data-mprop="' + p.id + '" ' +
        'style="left:' + mapX(p.x) + "%;top:" + mapY(p.y) + '%">' + RK.rupiahShort(effPrice(p)) + "</button>";
    }).join("");

    if (!list.some(function (p) { return p.id === activeId; })) activeId = list.length ? list[0].id : null;
    setActive(activeId, false);

    qs("mapMarkers").querySelectorAll("[data-campus]").forEach(function (el) {
      el.addEventListener("click", function () { location.href = "search.html?campus=" + el.dataset.campus; });
    });
    document.querySelectorAll("[data-mprop]").forEach(function (el) {
      el.addEventListener("click", function () { setActive(el.dataset.mprop, true); });
      el.addEventListener("mouseenter", function () {
        if (el.classList.contains("map-row")) setActive(el.dataset.mprop, false);
      });
    });
  }

  function setActive(id, scrollRow) {
    activeId = id;
    var p = id ? D.byId(id) : null;
    document.querySelectorAll(".map-marker, .map-row").forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.mprop === id);
    });
    var prev = qs("mapPreview");
    if (!p) { prev.classList.add("hidden"); return; }
    prev.classList.remove("hidden");
    prev.innerHTML =
      '<img src="' + RK.esc(p.images[0]) + '" alt="' + RK.esc(p.name) + '">' +
      "<div>" +
        '<button type="button" class="mp-close" id="mpClose" aria-label="Tutup">' + icon("x") + "</button>" +
        '<div class="mp-name">' + RK.esc(p.name) + "</div>" +
        '<div class="mp-loc">' + icon("map-pin") + RK.esc(p.district) + ", " + RK.esc(p.city) + "</div>" +
        '<div class="mp-foot">' +
          '<span class="mp-price">' + RK.rupiahShort(effPrice(p)) + " <span>/ " + unitSuffix() + "</span></span>" +
          '<a class="btn btn-primary btn-sm" href="property.html?id=' + p.id + '">Lihat</a>' +
        "</div>" +
      "</div>";
    var close = qs("mpClose");
    if (close) close.addEventListener("click", function (e) {
      e.stopPropagation();
      prev.classList.add("hidden");
    });
    if (scrollRow) {
      var row = document.querySelector('#mapRows [data-mprop="' + id + '"]');
      if (row) row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  /* ---------------- Master render ---------------- */
  function render() {
    var list = filtered();
    lastList = list;
    writeURL();
    renderHead(list);

    var empty = !list.length;
    qs("emptyState").classList.toggle("hidden", !empty);
    ["gridView", "listView", "mapView"].forEach(function (id) {
      qs(id).classList.add("hidden");
    });
    qs("simNote").classList.toggle("hidden", empty);
    if (empty) return;

    if (S.view === "grid") { qs("gridView").classList.remove("hidden"); renderGrid(list); }
    else if (S.view === "list") { qs("listView").classList.remove("hidden"); renderList(list); }
    else { qs("mapView").classList.remove("hidden"); renderMap(list); }
  }

  /* ---------------- Control syncing ---------------- */
  function syncControls() {
    /* duration chips */
    qs("durRow").querySelectorAll("[data-dur]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.dur === S.dur);
    });
    /* type chips */
    qs("typeRow").querySelectorAll("[data-type]").forEach(function (b) {
      b.classList.toggle("active", S.types.indexOf(b.dataset.type) > -1);
    });
    /* facility + rule checkboxes */
    qs("facRow").querySelectorAll("input").forEach(function (i) { i.checked = S.facs.indexOf(i.value) > -1; });
    qs("ruleRow").querySelectorAll("input").forEach(function (i) { i.checked = S.rules.indexOf(i.value) > -1; });
    /* rating */
    qs("ratingRow").querySelectorAll("[data-rating]").forEach(function (b) {
      b.classList.toggle("active", Number(b.dataset.rating) === Number(S.rating));
    });
    /* availability */
    qs("availOnly").checked = S.avail;
    /* price inputs */
    ["priceMin", "sfMin"].forEach(function (id) { qs(id).value = S.min; });
    ["priceMax", "sfMax"].forEach(function (id) { qs(id).value = S.max; });
    /* unit labels */
    var suffix = "per " + unitSuffix();
    qs("priceUnit").textContent = suffix;
    qs("unitLabel").textContent = suffix;
    /* presets */
    renderPresets();
    /* sort + views */
    qs("sortSel").value = S.sort;
    qs("viewToggle").querySelectorAll(".vt").forEach(function (b) {
      var on = b.dataset.view === S.view;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on);
    });
    /* location inputs */
    if (document.activeElement !== qs("sfQ")) qs("sfQ").value = locDisplay;
    if (S.checkin) qs("sfDate").value = S.checkin;
    else if (!qs("sfDate").value) qs("sfDate").value = RK.fmtDateInput(RK.addDays(new Date(), 7));
  }

  function renderPresets() {
    var row = qs("presetRow");
    var defs = PRESETS[S.dur] || PRESETS.monthly;
    row.innerHTML = defs.map(function (d, i) {
      var on = String(S.min) === String(d.min) && String(S.max) === String(d.max) &&
        !(S.min === "" && S.max === "");
      if (S.min === "" && S.max === "" && d.min === "" && d.max === "") on = false;
      return '<button type="button" class="chip chip-sm' + (on ? " active" : "") +
        '" data-preset="' + i + '">' + d.l + "</button>";
    }).join("");
    row.querySelectorAll("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var d = defs[Number(b.dataset.preset)];
        S.min = String(d.min);
        S.max = String(d.max);
        syncControls();
        render();
      });
    });
  }

  /* ---------------- Static control build ---------------- */
  function buildControls() {
    /* duration */
    qs("durRow").innerHTML = D.periods.map(function (p) {
      return '<button type="button" class="chip chip-sm' + (p.id === S.dur ? " active" : "") +
        '" data-dur="' + p.id + '">' + p.label + "</button>";
    }).join("");
    qs("durRow").querySelectorAll("[data-dur]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (S.dur === b.dataset.dur) return;
        S.dur = b.dataset.dur;
        S.min = ""; S.max = "";           /* price values belong to the old unit */
        syncControls();
        render();
      });
    });

    /* types */
    qs("typeRow").innerHTML = TYPES.map(function (t) {
      return '<button type="button" class="chip chip-sm" data-type="' + t + '">' + t + "</button>";
    }).join("");
    qs("typeRow").querySelectorAll("[data-type]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.dataset.type;
        var i = S.types.indexOf(t);
        if (i > -1) S.types.splice(i, 1); else S.types.push(t);
        syncControls();
        render();
      });
    });

    /* facilities */
    qs("facRow").innerHTML = D.facilities.map(function (f) {
      return '<label class="check"><input type="checkbox" value="' + f.id + '">' +
        '<span class="box"></span><span class="opt-label">' + icon(f.icon, "icon-sm") +
        "<span>" + RK.esc(f.label) + "</span></span></label>";
    }).join("");
    qs("facRow").querySelectorAll("input").forEach(function (i) {
      i.addEventListener("change", function () {
        var v = i.value;
        var idx = S.facs.indexOf(v);
        if (i.checked && idx === -1) S.facs.push(v);
        if (!i.checked && idx > -1) S.facs.splice(idx, 1);
        render();
      });
    });

    /* rules */
    qs("ruleRow").innerHTML = D.rules.map(function (r) {
      return '<label class="check"><input type="checkbox" value="' + r.id + '">' +
        '<span class="box"></span><span class="opt-label">' + icon(r.icon, "icon-sm") +
        "<span>" + RK.esc(r.label) + "</span></span></label>";
    }).join("");
    qs("ruleRow").querySelectorAll("input").forEach(function (i) {
      i.addEventListener("change", function () {
        var v = i.value;
        var idx = S.rules.indexOf(v);
        if (i.checked && idx === -1) S.rules.push(v);
        if (!i.checked && idx > -1) S.rules.splice(idx, 1);
        render();
      });
    });

    /* per-section resets */
    document.querySelectorAll("[data-clear]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.clear === "facs") S.facs = [];
        if (b.dataset.clear === "rules") S.rules = [];
        syncControls();
        render();
      });
    });

    /* rating */
    qs("ratingRow").querySelectorAll("[data-rating]").forEach(function (b) {
      b.addEventListener("click", function () {
        S.rating = Number(b.dataset.rating);
        syncControls();
        render();
      });
    });

    /* availability */
    qs("availOnly").addEventListener("change", function () {
      S.avail = qs("availOnly").checked;
      render();
    });

    /* price inputs (sidebar + search bar) */
    ["priceMin", "sfMin"].forEach(function (id) {
      qs(id).addEventListener("input", function () {
        S.min = qs(id).value.replace(/^0+(?=\d)/, "");
        qs(id === "priceMin" ? "sfMin" : "priceMin").value = S.min;
        renderPresets();
        render();
      });
    });
    ["priceMax", "sfMax"].forEach(function (id) {
      qs(id).addEventListener("input", function () {
        S.max = qs(id).value.replace(/^0+(?=\d)/, "");
        qs(id === "priceMax" ? "sfMax" : "priceMax").value = S.max;
        renderPresets();
        render();
      });
    });

    /* sort */
    qs("sortSel").addEventListener("change", function () {
      S.sort = qs("sortSel").value;
      render();
      if (S.sort === "near" && !RK.geo.live) {
        RK.geo.request(function (pos, live) { if (live) render(); });
      }
    });

    /* view toggle */
    qs("viewToggle").querySelectorAll(".vt").forEach(function (b) {
      b.addEventListener("click", function () {
        S.view = b.dataset.view;
        syncControls();
        render();
      });
    });

    /* reset buttons */
    qs("resetFilters").addEventListener("click", function () { resetAll(true); });
    qs("emptyReset").addEventListener("click", function () { resetAll(false); });
  }

  /* ---------------- Mobile filter sheet ---------------- */
  function bindSheet() {
    var side = qs("filterSide"), back = qs("filterBackdrop");
    function open() {
      side.classList.add("open");
      back.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      side.classList.remove("open");
      back.classList.remove("open");
      document.body.style.overflow = "";
    }
    qs("openFilter").addEventListener("click", open);
    qs("closeFilter").addEventListener("click", close);
    back.addEventListener("click", close);
    qs("applyFilters").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && side.classList.contains("open")) close();
    });
  }

  /* ---------------- Search bar + autocomplete ---------------- */
  function bindSearchBar() {
    var input = qs("sfQ"), cell = qs("sfLoc");
    var box = null, activeIdx = -1, current = [];

    function close() {
      if (box) { box.remove(); box = null; }
      activeIdx = -1;
      input.setAttribute("aria-expanded", "false");
    }
    function open(items, term) {
      current = items;
      if (!box) { box = document.createElement("div"); box.className = "ac"; cell.appendChild(box); }
      if (!items.length) {
        box.innerHTML = '<p class="ac-empty">Tidak ada saran untuk “' + RK.esc(term) + "”</p>";
        return;
      }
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
      locDisplay = s.label;
      picked = s;
      if (s.type === "city" && s.ref) { S.city = s.ref; S.campus = ""; }
      else if (s.type === "campus" && s.ref) { S.campus = s.ref; S.city = ""; }
      else { S.city = ""; S.campus = ""; }
      S.q = "";
      close();
      input.focus();
      render();
    }
    input.addEventListener("input", function () {
      picked = null;
      locDisplay = input.value;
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

    /* check-in */
    var dateEl = qs("sfDate");
    dateEl.min = RK.fmtDateInput(new Date());
    dateEl.addEventListener("change", function () {
      S.checkin = dateEl.value;
      render();
    });

    /* submit */
    qs("srchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = qs("sfBtn");
      var typed = input.value.trim();
      if (picked && picked.label === typed) {
        /* location already applied from the suggestion */
        S.q = "";
      } else {
        S.q = typed;
        locDisplay = typed;
        picked = null;
        if (!typed) { S.city = ""; S.campus = ""; }
      }
      if (dateEl.value) S.checkin = dateEl.value;
      RK.withLoading(btn, 500, function () { render(); });
    });
  }

  /* ---------------- Boot ---------------- */
  readURL();
  locDisplay = S.q ||
    (S.campus && campusById(S.campus) ? campusById(S.campus).name : "") ||
    (S.city && cityById(S.city) ? cityById(S.city).name : "");
  buildControls();
  syncControls();
  bindSheet();
  bindSearchBar();
  render();
  if (S.sort === "near") RK.geo.request(function (pos, live) { if (live) render(); });
})();
