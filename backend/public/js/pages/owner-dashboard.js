/* ==========================================================================
   KosKito — Owner dashboard (views, charts, CRUD)
   Data sumber: API terproteksi role:owner — /api/stats, /api/owner/properties,
   dan /api/owner/bookings (cookie sesi, tanpa header Bearer). Tidak ada
   angka statistik karangan di berkas ini.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.RK_DATA;
  var icon = RK.icon;
  var MONTHS_SHORT = RK.MONTHS_SHORT;

  /* Data pemilik dari API; kosong sampai loadOwnerData() selesai. */
  var ownerStats = null;
  var ownerProfile = { name: "", email: "", phone: "", since: "" };

  /* ---------------- helpers ---------------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return RK.esc(s); }
  function nf(n) { return RK.nf.format(n); }

  /* GET JSON dengan cookie sesi otomatis; null bila gagal/tidak tersedia. */
  function fetchJson(path) {
    if (typeof fetch !== "function") return Promise.resolve(null);
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
    var opts = { headers: { Accept: "application/json" } };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch((window.RK_API_BASE || "") + path, opts)
      .then(function (r) { if (timer) clearTimeout(timer); return r.ok ? r.json() : null; })
      .catch(function () { if (timer) clearTimeout(timer); return null; });
  }

  /* PUT JSON dengan cookie sesi; null bila gagal/tidak tersedia. */
  function putJson(path, body) {
    if (typeof fetch !== "function") return Promise.resolve(null);
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
    var opts = {
      method: "PUT",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body)
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch((window.RK_API_BASE || "") + path, opts)
      .then(function (r) { if (timer) clearTimeout(timer); return r.ok ? r.json() : null; })
      .catch(function () { if (timer) clearTimeout(timer); return null; });
  }

  /* Ambil data pemilik dari ketiga endpoint terproteksi role:owner. */
  function loadOwnerData() {
    return Promise.all([
      fetchJson("/api/stats"),
      fetchJson("/api/owner/properties"),
      fetchJson("/api/owner/bookings")
    ]).then(function (res) {
      var stats = res[0], props = res[1], bookings = res[2];

      if (stats) {
        ownerStats = stats;
        ownerProfile.name = (stats.owner && stats.owner.name) || "";
        ownerProfile.email = (stats.owner && stats.owner.email) || "";
      }
      if (props && props.properties) {
        baseProps = props.properties;
        state.props = baseProps.concat(addedProps);
      }
      if (bookings && bookings.bookings) {
        state.requests = bookings.bookings;
      }
    });
  }

  function statusBadge(status) {
    var cls = status === "Disetujui" ? "badge-green" : status === "Ditolak" ? "badge-red" : "badge-amber";
    return '<span class="badge ' + cls + '">' + esc(status) + "</span>";
  }
  function emptyState(iconName, title, text, actionHtml) {
    return (
      '<div class="empty"><span class="empty-icon">' + icon(iconName) + "</span>" +
      "<h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>" + (actionHtml || "") + "</div>"
    );
  }
  function loadingRow(label) {
    return '<div class="loading-row"><span class="spinner spinner-green"></span>' + esc(label || "Memuat data…") + "</div>";
  }

  /* Nama penyewa: payload lama bisa tidak memuat tenant/email. */
  function tenantName(r) {
    return r.tenant || r.email || "Penyewa";
  }

  /* ---------------- state ---------------- */
  var baseProps = [];
  var addedProps = [];

  var state = {
    props: [],
    requests: [],
    propOff: {},          // id -> true bila nonaktif
    avail: {},            // "propId/roomId" -> jumlah unit tersedia
    propSearch: "",
    roomScope: null,      // property id
    priceScope: "all",
    bkStatus: "Semua",
    bkQuery: "",
    chatActive: D.conversations.length ? D.conversations[0].id : null,
    statRange: "12bulan",
    calOffset: 0,
    wiped: false
  };

  var CHAT_NAMES = { c1: "Nadia A.", c2: "Reza F.", c3: "Dinda P." };

  function availKey(p, r) { return p.id + "/" + r.id; }
  function availOf(p, r) {
    var k = availKey(p, r);
    return k in state.avail ? state.avail[k] : (r.available || 0);
  }
  function setAvail(p, r, next) {
    var cur = availOf(p, r);
    if (next === cur) return;
    state.avail[availKey(p, r)] = next;
    p.availableRooms = Math.max(0, Math.min(p.totalRooms, p.availableRooms + (next - cur)));
  }
  function roomStatus(p, r) {
    var a = availOf(p, r);
    return a > 0
      ? '<span class="badge badge-green">Tersedia' + (a > 1 ? " (" + a + ")" : "") + "</span>"
      : '<span class="badge">Terisi</span>';
  }

  /* ---------------- aggregate stats ---------------- */
  function statsData() {
    var totalRooms = 0, avail = 0, off = 0;
    state.props.forEach(function (p) {
      totalRooms += p.totalRooms || 0;
      avail += p.availableRooms || 0;
      if (state.propOff[p.id]) off++;
    });
    var pending = state.requests.filter(function (r) { return r.status === "Menunggu Konfirmasi"; }).length;
    var series = (ownerStats && ownerStats.revenueSeries) || [];
    var revenue = series.length ? series[series.length - 1].v : 0;
    return {
      props: state.props.length,
      active: state.props.length - off,
      totalRooms: totalRooms,
      avail: avail,
      filled: Math.max(0, totalRooms - avail),
      pending: pending,
      revenue: revenue,
      occ: totalRooms ? Math.round(((totalRooms - avail) / totalRooms) * 100) : 0
    };
  }

  /* ==========================================================================
     CHARTS — hand-built inline SVG
     ========================================================================== */
  var chartSeq = 0;

  function niceCeil(v) {
    if (v <= 0) return 1;
    var mag = Math.pow(10, Math.floor(Math.log10(v)));
    var norm = v / mag;
    var steps = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) {
      if (norm <= steps[i] + 1e-9) return steps[i] * mag;
    }
    return 10 * mag;
  }

  function barPath(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h));
    return (
      "M" + x + "," + (y + h) +
      " L" + x + "," + (y + r) +
      " Q" + x + "," + y + " " + (x + r) + "," + y +
      " L" + (x + w - r) + "," + y +
      " Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) +
      " L" + (x + w) + "," + (y + h) + " Z"
    );
  }

  function barChart(data, opts) {
    opts = opts || {};
    var W = opts.width || 720, H = opts.height || 250;
    var padL = opts.padL || 64, padR = 12, padT = 16, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var vals = data.map(function (d) { return d.v; });
    var max = opts.max || niceCeil(Math.max.apply(null, vals) * 1.06);
    if (max <= 0) max = 1;
    var n = data.length;
    var slot = plotW / n;
    var barW = Math.max(5, Math.min(opts.maxBar || 40, slot * 0.62));
    var fmt = opts.fmt || String;
    var color = opts.color || "#8ee0bb";
    var colorLast = opts.colorLast || "#16a765";
    var step = Math.max(1, Math.ceil(n / (opts.maxLabels || 14)));

    var out = ['<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.label || "Grafik batang") + '" style="min-width:' + (opts.minWidth || 300) + 'px">'];

    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (plotH * g) / 4;
      out.push('<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="' + (g === 0 ? "#d7e2db" : "#eef3f0") + '" stroke-width="1"/>');
      out.push('<text x="' + (padL - 9) + '" y="' + (gy + 3.5) + '" text-anchor="end" font-size="10" fill="#7b8981" font-weight="600">' + esc(fmt((max * g) / 4)) + "</text>");
    }

    data.forEach(function (d, i) {
      var x = padL + slot * i + (slot - barW) / 2;
      var hgt = Math.max(3, (plotH * d.v) / max);
      var y = padT + plotH - hgt;
      out.push('<path d="' + barPath(x, y, barW, hgt, 4) + '" fill="' + (i === n - 1 ? colorLast : color) + '"/>');
      if (i % step === 0 || i === n - 1) {
        out.push('<text x="' + (padL + slot * i + slot / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10" fill="#7b8981" font-weight="600">' + esc(d.m) + "</text>");
      }
    });

    out.push("</svg>");
    return out.join("");
  }

  function lineChart(data, opts) {
    opts = opts || {};
    var W = opts.width || 720, H = opts.height || 250;
    var padL = opts.padL || 54, padR = 16, padT = 24, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var vals = data.map(function (d) { return d.v; });
    var lo = opts.min != null ? opts.min : 0;
    var hi = opts.max != null ? opts.max : niceCeil(Math.max.apply(null, vals) * 1.05);
    if (hi <= lo) hi = lo + 1;
    var n = data.length;
    var fmt = opts.fmt || String;
    var stroke = opts.stroke || "#16a765";
    var gid = "odg" + (++chartSeq);

    function xAt(i) { return n === 1 ? padL + plotW / 2 : padL + (plotW * i) / (n - 1); }
    function yAt(v) { return padT + plotH - ((v - lo) / (hi - lo)) * plotH; }

    var out = ['<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.label || "Grafik garis") + '" style="min-width:' + (opts.minWidth || 300) + 'px">'];
    out.push(
      "<defs><linearGradient id=\"" + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + stroke + '" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="' + stroke + '" stop-opacity="0.02"/>' +
      "</linearGradient></defs>"
    );

    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (plotH * g) / 4;
      var gv = lo + ((hi - lo) * g) / 4;
      out.push('<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="' + (g === 0 ? "#d7e2db" : "#eef3f0") + '" stroke-width="1"/>');
      out.push('<text x="' + (padL - 9) + '" y="' + (gy + 3.5) + '" text-anchor="end" font-size="10" fill="#7b8981" font-weight="600">' + esc(fmt(Math.round(gv))) + "</text>");
    }

    var line = data.map(function (d, i) { return (i ? "L" : "M") + xAt(i).toFixed(1) + "," + yAt(d.v).toFixed(1); }).join(" ");
    var area = line + " L" + xAt(n - 1).toFixed(1) + "," + (padT + plotH) + " L" + xAt(0).toFixed(1) + "," + (padT + plotH) + " Z";
    out.push('<path d="' + area + '" fill="url(#' + gid + ')"/>');
    out.push('<path d="' + line + '" fill="none" stroke="' + stroke + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>');

    var labelStep = Math.max(1, Math.ceil(n / (opts.maxLabels || 8)));
    data.forEach(function (d, i) {
      var cx = xAt(i), cy = yAt(d.v);
      out.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4" fill="#fff" stroke="' + stroke + '" stroke-width="2.5"/>');
      if (n <= 8) {
        out.push('<text x="' + cx.toFixed(1) + '" y="' + (cy - 11).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#4a5a51" font-weight="700">' + esc(fmt(d.v)) + "</text>");
      }
      if (i % labelStep === 0 || i === n - 1) {
        out.push('<text x="' + cx.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10" fill="#7b8981" font-weight="600">' + esc(d.m) + "</text>");
      }
    });

    out.push("</svg>");
    return out.join("");
  }

  function chartTable(data, fmt, head) {
    var rows = data.map(function (d) {
      return "<tr><td>" + esc(d.m) + "</td><td>" + esc(fmt(d.v)) + "</td></tr>";
    }).join("");
    return (
      '<table><thead><tr><th>' + esc(head || "Periode") + "</th><th>Nilai</th></tr></thead><tbody>" +
      rows + "</tbody></table>"
    );
  }

  /* ---------------- format helpers ---------------- */
  function fmtRp(v) { return RK.rupiahShort(v); }
  function fmtRpFull(v) { return RK.rupiah(v); }
  function fmtPct(v) { return Math.round(v) + "%"; }
  function fmtNum(v) { return nf(Math.round(v)); }

  /* ==========================================================================
     ROUTER — hash-driven views
     ========================================================================== */
  var VIEWS = {
    overview: { title: "Ringkasan", sub: "Gambaran umum properti, kamar, dan pengajuan terbaru." },
    properti: { title: "Properti Saya", sub: "Kelola listing kos, status tayang, dan informasi publik." },
    kamar: { title: "Kamar", sub: "Kelola daftar kamar dan ketersediaannya per properti." },
    bookings: { title: "Booking Masuk", sub: "Tinjau pengajuan sewa dari calon penghuni." },
    chat: { title: "Chat", sub: "Pratinjau pesan dari pencari kos (hanya-baca)." },
    harga: { title: "Harga & Ketersediaan", sub: "Sesuaikan tarif kamar dan pantau kalender ketersediaan." },
    statistik: { title: "Statistik", sub: "Pendapatan, okupansi, aktivitas booking, dan kunjungan listing." },
    pengaturan: { title: "Pengaturan", sub: "Profil pemilik, notifikasi, verifikasi bisnis, dan akun." }
  };

  var current = "overview";

  function hashKey() {
    var h = (location.hash || "").replace("#", "");
    return VIEWS[h] ? h : "overview";
  }

  function setView(key, opts) {
    opts = opts || {};
    if (!VIEWS[key]) key = "overview";
    current = key;

    qsa(".od-view").forEach(function (sec) {
      sec.classList.toggle("hidden", sec.dataset.view !== key);
    });
    qsa(".od-nav-item").forEach(function (a) {
      a.classList.toggle("is-active", a.dataset.view === key);
    });

    qs("#odTitle").textContent = VIEWS[key].title;
    qs("#odSubtitle").textContent = VIEWS[key].sub;
    document.title = VIEWS[key].title + " — Dasbor Pemilik KosKito";

    if (location.hash.replace("#", "") !== key && !opts.silent) {
      history.replaceState(null, "", "#" + key);
    }

    renderView(key);

    if (opts.scroll !== false) {
      var top = qs(".od-layout").getBoundingClientRect().top + window.scrollY - 140;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
    }
  }

  function renderView(key) {
    if (key === "overview") renderOverview();
    else if (key === "properti") renderProps();
    else if (key === "kamar") renderRooms();
    else if (key === "bookings") renderBookings();
    else if (key === "chat") renderChat();
    else if (key === "harga") { renderPrices(); renderCalendar(); }
    else if (key === "statistik") renderStats();
    else if (key === "pengaturan") renderSettings();
    updatePendingBadge();
  }

  function updatePendingBadge() {
    var el = qs("#navPending");
    if (!el) return;
    var n = statsData().pending;
    el.textContent = n;
    el.hidden = n === 0;
  }

  window.addEventListener("hashchange", function () {
    setView(hashKey(), { silent: true });
  });

  /* ==========================================================================
     VIEW 1 — OVERVIEW
     ========================================================================== */
  function statCard(o) {
    return (
      '<div class="od-stat' + (o.loading ? " is-loading" : "") + '">' +
        '<div class="od-stat-top">' +
          '<span class="od-stat-label">' + esc(o.label) + "</span>" +
          '<span class="od-stat-icon ' + (o.tone || "") + '">' + icon(o.icon) + "</span>" +
        "</div>" +
        '<strong class="od-stat-value">' + (o.loading ? "—" : o.value) + "</strong>" +
        '<span class="od-stat-sub">' + (o.loading ? "memuat…" : o.sub) + "</span>" +
      "</div>"
    );
  }

  function overviewStatsHtml() {
    var s = statsData();
    return [
      statCard({ label: "Total Properti", icon: "building-2", value: nf(s.props), sub: "<b>" + s.active + " aktif</b> · " + (s.props - s.active) + " nonaktif" }),
      statCard({ label: "Total Kamar", icon: "bed", value: nf(s.totalRooms), sub: "tersebar di " + s.props + " properti" }),
      statCard({ label: "Kamar Tersedia", icon: "door", tone: "blue", value: nf(s.avail), sub: "siap disewa bulan ini" }),
      statCard({ label: "Kamar Terisi", icon: "users", value: nf(s.filled), sub: "okupansi <b>" + s.occ + "%</b>" }),
      statCard({ label: "Pengajuan Menunggu", icon: "clipboard", tone: "amber", value: nf(s.pending), sub: s.pending ? "perlu tindakanmu" : "semua sudah diproses" }),
      statCard({ label: "Pendapatan Bulan Ini", icon: "wallet", tone: "violet", value: RK.rupiahShort(s.revenue), sub: "bulan berjalan" })
    ].join("");
  }

  function overviewRequestsHtml() {
    var list = state.requests.slice(0, 5);
    if (!list.length) {
      return emptyState("inbox", "Belum ada pengajuan", "Pengajuan sewa baru akan muncul di sini.", "");
    }
    var rows = list.map(function (r) {
      var p = D.byId(r.propertyId);
      var canAct = r.status === "Menunggu Konfirmasi";
      return (
        "<tr>" +
          "<td><strong>" + esc(tenantName(r)) + "</strong><br><span class=\"xs muted\">" + esc(p ? p.name : r.propertyId) + "</span></td>" +
          "<td>" + esc(r.roomName) + "<br><span class=\"xs muted\">Masuk " + esc(RK.fmtDate(r.checkin, { year: false })) + "</span></td>" +
          '<td class="tnum"><strong>' + esc(RK.rupiah(r.total)) + "</strong></td>" +
          '<td><div class="actions">' +
            (canAct
              ? '<button class="btn btn-primary btn-sm" type="button" data-bk-accept="' + r.id + '">Terima</button>' +
                '<button class="btn btn-outline btn-sm" type="button" data-bk-reject="' + r.id + '">Tolak</button>'
              : statusBadge(r.status)) +
            '<button class="btn btn-ghost btn-icon btn-sm" type="button" data-bk-detail="' + r.id + '" aria-label="Detail ' + esc(r.id) + '">' + icon("eye") + "</button>" +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    return (
      '<table class="table"><thead><tr>' +
      "<th>Pencari kos</th><th>Kamar</th><th>Total</th><th></th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>"
    );
  }

  function activityFeedHtml() {
    var items = [];
    state.requests.slice(0, 3).forEach(function (r) {
      var isPending = r.status === "Menunggu Konfirmasi";
      items.push({
        icon: isPending ? "clipboard" : r.status === "Disetujui" ? "check-circle" : "x-circle",
        tone: isPending ? "amber" : r.status === "Disetujui" ? "" : "blue",
        title: r.id + " · " + tenantName(r),
        time: (r.status === "Menunggu Konfirmasi" ? "Menunggu konfirmasi" : r.status) + " · " + RK.relativeTime(r.createdAt)
      });
    });
    items.push({ icon: "trending-up", tone: "", title: "Okupansi terkini " + statsData().occ + "%", time: "Diperbarui bulan ini" });
    if (ownerStats && ownerStats.viewsSeries && ownerStats.viewsSeries.length) {
      var lastViews = ownerStats.viewsSeries[ownerStats.viewsSeries.length - 1];
      items.push({ icon: "eye", tone: "blue", title: nf(lastViews.v) + " kunjungan listing", time: "Bulan berjalan" });
    }

    return items.map(function (it) {
      return (
        "<li><span class=\"fi " + it.tone + "\">" + icon(it.icon) + "</span>" +
        "<div><strong>" + esc(it.title) + "</strong><span>" + esc(it.time) + "</span></div></li>"
      );
    }).join("");
  }

  function renderOverview() {
    var s = statsData();
    qs("#ovStats").innerHTML = overviewStatsHtml();

    var rev = (ownerStats && ownerStats.revenueSeries) || [];
    if (rev.length) {
      qs("#ovRevBadge").textContent = RK.rupiahShort(rev[rev.length - 1].v) + " · " + rev[rev.length - 1].m;
      qs("#ovRevenue").innerHTML = barChart(rev, {
        label: "Pendapatan bulanan 12 bulan terakhir",
        fmt: fmtRp, width: 480, minWidth: 400, height: 250, maxBar: 26, padL: 58
      });
    } else {
      qs("#ovRevBadge").textContent = "—";
      qs("#ovRevenue").innerHTML = emptyState("wallet", "Belum ada data pendapatan", "Pendapatan muncul setelah ada booking yang disetujui.", "");
    }

    var occ = (ownerStats && ownerStats.occupancySeries) || [];
    if (occ.length) {
      qs("#ovOccBadge").textContent = occ[occ.length - 1].v + "% · " + occ[occ.length - 1].m;
      qs("#ovOccupancy").innerHTML = lineChart(occ, {
        label: "Okupansi 6 bulan terakhir",
        fmt: fmtPct, min: 0, max: 100, width: 360, minWidth: 300, height: 250, maxLabels: 6, padL: 46
      });
    } else {
      qs("#ovOccBadge").textContent = "—";
      qs("#ovOccupancy").innerHTML = emptyState("users", "Belum ada data okupansi", "Okupansi dihitung dari kamar terisi milikmu.", "");
    }

    qs("#ovRequests").innerHTML = overviewRequestsHtml();
    qs("#ovActivity").innerHTML = activityFeedHtml();
    void s;
  }

  /* ==========================================================================
     VIEW 2 — PROPERTI SAYA
     ========================================================================== */
  function propCardHtml(p) {
    var off = !!state.propOff[p.id];
    var occ = p.totalRooms ? Math.round(((p.totalRooms - p.availableRooms) / p.totalRooms) * 100) : 0;
    var rating = p.rating > 0
      ? '<span class="rating">' + icon("star") + p.rating.toFixed(1) + ' <span class="rating-count">(' + nf(p.reviews) + ")</span></span>"
      : '<span class="badge badge-blue">Baru</span>';

    return (
      '<article class="card od-prop' + (off ? " is-off" : "") + '" data-prop-card="' + p.id + '">' +
        '<div class="od-prop-media">' +
          '<img src="' + esc(p.images && p.images[0] ? p.images[0] : "") + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' +
          '<span class="badge ' + (off ? "" : "badge-green") + '">' + (off ? "Nonaktif" : "Tayang") + "</span>" +
        "</div>" +
        '<div class="od-prop-body">' +
          '<div class="row between gap-2"><span class="prop-cat">' + esc(p.category) + "</span>" + rating + "</div>" +
          "<h3>" + esc(p.name) + "</h3>" +
          '<p class="prop-loc">' + icon("map-pin") + esc(p.district ? p.district + ", " : "") + esc(p.city) + "</p>" +
          '<div class="od-prop-metrics">' +
            '<div class="od-prop-metric"><span>Kamar</span><strong>' + nf(p.totalRooms) + "</strong></div>" +
            '<div class="od-prop-metric"><span>Tersedia</span><strong>' + nf(p.availableRooms) + "</strong></div>" +
            '<div class="od-prop-metric"><span>Okupansi</span><strong>' + occ + "%</strong></div>" +
          "</div>" +
          '<p class="xs muted">' + esc(RK.rupiah(p.price)) + " / bulan · " + nf(p.rooms ? p.rooms.length : 0) + " tipe kamar</p>" +
          '<div class="od-prop-actions">' +
            '<button class="btn btn-outline btn-sm" type="button" data-prop-edit="' + p.id + '">' + icon("edit") + "Edit</button>" +
            '<a class="btn btn-ghost btn-sm" href="property.html?id=' + esc(p.id) + '">' + icon("eye") + "Lihat</a>" +
            '<button class="btn btn-ghost btn-sm" type="button" data-prop-off="' + p.id + '">' + icon(off ? "refresh" : "eye-off") + (off ? "Aktifkan" : "Nonaktifkan") + "</button>" +
            '<button class="btn btn-ghost btn-sm od-prop-del" type="button" data-prop-del="' + p.id + '">' + icon("trash") + "Hapus</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProps() {
    var q = state.propSearch.trim().toLowerCase();
    var list = state.props.filter(function (p) {
      if (!q) return true;
      return (p.name + " " + p.city + " " + p.category).toLowerCase().indexOf(q) > -1;
    });

    var grid = qs("#propGrid");
    if (!state.props.length) {
      grid.style.gridTemplateColumns = "1fr";
      grid.innerHTML = emptyState(
        "building", "Belum ada properti",
        "Tambahkan kos pertamamu untuk mulai menerima pengajuan sewa.",
        '<button class="btn btn-primary mt-4" type="button" data-empty-add>' + icon("plus") + "Tambah Properti</button>"
      );
      return;
    }
    if (!list.length) {
      grid.style.gridTemplateColumns = "1fr";
      grid.innerHTML = emptyState(
        "search", "Tidak ada properti yang cocok",
        "Coba kata kunci lain, misalnya nama kos atau kota.",
        '<button class="btn btn-outline mt-4" type="button" data-search-reset>Reset pencarian</button>'
      );
      return;
    }
    grid.style.gridTemplateColumns = "";
    grid.innerHTML = list.map(propCardHtml).join("");
  }

  /* ==========================================================================
     VIEW 3 — KAMAR
     ========================================================================== */
  function fillPropSelect(sel, withAll) {
    if (!sel) return;
    var html = withAll ? '<option value="all">Semua properti</option>' : "";
    html += state.props.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>";
    }).join("");
    sel.innerHTML = html;
  }

  function currentRoomProp() {
    var sel = qs("#roomPropSelect");
    var id = sel ? sel.value : null;
    var p = state.props.filter(function (x) { return x.id === id; })[0];
    return p || state.props[0] || null;
  }

  function renderRooms() {
    var sel = qs("#roomPropSelect");
    var prev = sel.value;
    fillPropSelect(sel, false);
    if (prev && state.props.some(function (p) { return p.id === prev; })) sel.value = prev;

    var p = currentRoomProp();
    var addBtn = qs("#roomAdd");
    addBtn.disabled = !p;

    if (!p) {
      qs("#roomSummary").innerHTML = "";
      qs("#roomTableWrap").innerHTML = emptyState(
        "building", "Tidak ada properti",
        "Tambahkan properti terlebih dahulu untuk mengelola kamarnya.",
        '<button class="btn btn-primary mt-4" type="button" data-empty-add>' + icon("plus") + "Tambah Properti</button>"
      );
      return;
    }

    var occ = p.totalRooms ? Math.round(((p.totalRooms - p.availableRooms) / p.totalRooms) * 100) : 0;
    qs("#roomSummary").innerHTML =
      '<span class="od-mini-pill"><i></i>Tersedia <b>' + nf(p.availableRooms) + "</b></span>" +
      '<span class="od-mini-pill is-full"><i></i>Terisi <b>' + nf(Math.max(0, p.totalRooms - p.availableRooms)) + "</b></span>" +
      '<span class="od-mini-pill is-wait"><i></i>Okupansi <b>' + occ + "%</b></span>";

    var rooms = p.rooms || [];
    if (!rooms.length) {
      qs("#roomTableWrap").innerHTML = emptyState(
        "bed", "Belum ada kamar di properti ini",
        "Tambahkan tipe kamar pertama agar pencari kos bisa mengajukan sewa.",
        '<button class="btn btn-primary mt-4" type="button" data-room-add>' + icon("plus") + "Tambah Kamar</button>"
      );
      return;
    }

    var rows = rooms.map(function (r) {
      var on = availOf(p, r) > 0;
      return (
        "<tr>" +
          '<td class="od-room-name"><strong>' + esc(r.name) + '</strong><span>' + esc(r.facilities && r.facilities.length ? r.facilities.length + " fasilitas" : "—") + "</span></td>" +
          "<td>" + esc(r.size || "—") + "</td>" +
          "<td>" + esc(r.bed || "—") + "</td>" +
          "<td>" + esc(r.bath || "—") + "</td>" +
          '<td class="' + (r.ac ? "od-yes" : "od-no") + '">' + (r.ac ? "AC" : "—") + "</td>" +
          '<td class="tnum"><strong>' + esc(RK.rupiah(r.price)) + "</strong></td>" +
          '<td><div class="od-avail-cell">' +
            '<label class="switch"><input type="checkbox" data-room-toggle="' + esc(p.id + "|" + r.id) + '"' + (on ? " checked" : "") + ' aria-label="Ketersediaan ' + esc(r.name) + '"><span class="track"></span></label>' +
            '<span class="xs muted">' + (on ? "Bisa disewa" : "Penuh") + "</span>" +
          "</div></td>" +
          "<td>" + roomStatus(p, r) + "</td>" +
          '<td><div class="actions">' +
            '<button class="btn btn-outline btn-sm" type="button" data-room-edit="' + esc(p.id + "|" + r.id) + '">Edit</button>' +
            '<button class="btn btn-ghost btn-icon btn-sm" type="button" data-room-del="' + esc(p.id + "|" + r.id) + '" aria-label="Hapus kamar">' + icon("trash") + "</button>" +
          "</div></td>" +
        "</tr>"
      );
    }).join("");

    qs("#roomTableWrap").innerHTML =
      '<table class="table od-table-compact"><thead><tr>' +
      "<th>Kamar</th><th>Ukuran</th><th>Tipe kasur</th><th>Kamar mandi</th><th>AC</th><th>Harga</th><th>Ketersediaan</th><th>Status</th><th></th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function findRoom(key) {
    var parts = String(key).split("|");
    var p = state.props.filter(function (x) { return x.id === parts[0]; })[0];
    if (!p) return null;
    var r = (p.rooms || []).filter(function (x) { return x.id === parts[1]; })[0];
    return r ? { prop: p, room: r } : null;
  }

  /* ==========================================================================
     VIEW 4 — BOOKING MASUK
     ========================================================================== */
  function bookingRowsHtml(list) {
    return list.map(function (r) {
      var p = D.byId(r.propertyId);
      var period = D.periodOf(r.period);
      var canAct = r.status === "Menunggu Konfirmasi";
      return (
        "<tr>" +
          '<td class="od-room-name"><strong>' + esc(tenantName(r)) + "</strong><span>" + esc(r.email || "") + "</span></td>" +
          '<td class="od-room-name"><strong>' + esc(p ? p.name : r.propertyId) + "</strong><span>" + esc(r.roomName) + "</span></td>" +
          "<td>" + esc(RK.fmtDate(r.checkin)) + '<br><span class="xs muted">' + esc(period.label) + "</span></td>" +
          '<td class="tnum"><strong>' + esc(RK.rupiah(r.total)) + "</strong></td>" +
          "<td>" + statusBadge(r.status) + "</td>" +
          '<td><div class="actions">' +
            (canAct
              ? '<button class="btn btn-primary btn-sm" type="button" data-bk-accept="' + r.id + '">Terima</button>' +
                '<button class="btn btn-outline btn-sm" type="button" data-bk-reject="' + r.id + '">Tolak</button>'
              : "") +
            '<button class="btn btn-ghost btn-sm" type="button" data-bk-detail="' + r.id + '">Detail</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");
  }

  function filteredRequests() {
    var q = state.bkQuery.trim().toLowerCase();
    return state.requests.filter(function (r) {
      if (state.bkStatus !== "Semua" && r.status !== state.bkStatus) return false;
      if (!q) return true;
      var p = D.byId(r.propertyId);
      var hay = [tenantName(r), r.email, r.roomName, p ? p.name : r.propertyId, r.id].join(" ").toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function renderBookings() {
    var list = filteredRequests();
    qs("#bkCount").textContent = list.length + " pengajuan ditampilkan · " + state.requests.length + " total";

    if (!list.length) {
      qs("#bkTableWrap").innerHTML = emptyState(
        "clipboard", "Tidak ada pengajuan",
        state.bkQuery || state.bkStatus !== "Semua"
          ? "Tidak ada pengajuan yang cocok dengan filter atau pencarianmu."
          : "Pengajuan sewa baru akan muncul di sini.",
        state.bkQuery || state.bkStatus !== "Semua"
          ? '<button class="btn btn-outline mt-4" type="button" data-bk-reset>Reset filter</button>'
          : ""
      );
      return;
    }

    qs("#bkTableWrap").innerHTML =
      '<table class="table od-table-compact"><thead><tr>' +
      "<th>Penyewa</th><th>Properti / kamar</th><th>Check-in</th><th>Total</th><th>Status</th><th></th>" +
      "</tr></thead><tbody>" + bookingRowsHtml(list) + "</tbody></table>";
  }

  function decideRequest(id, accept) {
    var r = state.requests.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var p = D.byId(r.propertyId);
    RK.confirm({
      title: accept ? "Terima pengajuan sewa?" : "Tolak pengajuan sewa?",
      message: accept
        ? tenantName(r) + " akan mendapat persetujuan untuk " + r.roomName + " di " + (p ? p.name : "") + " (masuk " + RK.fmtDate(r.checkin) + "). Tidak ada transaksi nyata."
        : "Pengajuan " + tenantName(r) + " untuk " + r.roomName + " akan ditolak. Calon penghuni mendapat pemberitahuan.",
      confirmText: accept ? "Ya, terima" : "Ya, tolak",
      danger: !accept
    }).then(function (ok) {
      if (!ok) return;
      var status = accept ? "Disetujui" : "Ditolak";

      /* BL-01: status diubah lewat server (PUT /api/bookings/{id}/status),
         role:owner + pemilik kos. Tidak ada perubahan lokal sebelum server
         mengonfirmasi, sehingga status bertahan setelah reload. */
      putJson("/api/bookings/" + encodeURIComponent(r.id) + "/status", { status: status })
        .then(function (res) {
          if (!res || !res.ok) {
            RK.toast({
              title: "Gagal memperbarui status",
              message: r.id + " — server menolak perubahan. Coba lagi.",
              icon: "x-circle",
              type: "info"
            });
            return;
          }
          r.status = status;
          RK.toast({
            title: accept ? "Pengajuan diterima" : "Pengajuan ditolak",
            message: r.id + " · " + tenantName(r) + " — status diperbarui.",
            icon: accept ? "check-circle" : "x-circle",
            type: accept ? "success" : "info"
          });
          renderView(current);
        });
    });
  }

  function requestDetail(id) {
    var r = state.requests.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var p = D.byId(r.propertyId);
    var period = D.periodOf(r.period);

    function row(label, value) {
      return '<div class="od-detail-row"><span>' + esc(label) + "</span><strong>" + esc(value) + "</strong></div>";
    }

    var body =
      '<div class="od-detail">' +
        '<div class="od-detail-head">' +
          '<span class="avatar avatar-soft">' + esc(RK.initials(tenantName(r))) + "</span>" +
          "<div><strong>" + esc(tenantName(r)) + "</strong><span>" + esc(r.email || "") + " · " + esc(r.phone || "") + "</span></div>" +
          statusBadge(r.status) +
        "</div>" +
        '<div class="od-detail-grid">' +
          row("Kode pengajuan", r.id) +
          row("Properti", p ? p.name : r.propertyId) +
          row("Kamar", r.roomName) +
          row("Check-in", RK.fmtDate(r.checkin, { weekday: true })) +
          row("Durasi", period.label) +
          row("Total", RK.rupiah(r.total)) +
          row("Dikirim", RK.relativeTime(r.createdAt)) +
          row("Metode bayar", "Transfer virtual account") +
        "</div>" +
        '<div class="od-note"><strong>Catatan penyewa</strong><p>' + esc(r.note || "Tidak ada catatan.") + "</p></div>" +
        '<div class="od-pay-notice">' + icon("shield-check") +
          "<div><strong>Tidak ada transaksi nyata</strong><p>Pembayaran pada halaman ini tidak diproses. Pada versi produksi, dana ditahan escrow sampai penghuni check-in.</p></div>" +
        "</div>" +
      "</div>";

    var footer = '<button class="btn btn-outline" type="button" data-modal-close>Tutup</button>';
    if (r.status === "Menunggu Konfirmasi") {
      footer =
        '<button class="btn btn-outline" type="button" data-modal-close>Batal</button>' +
        '<button class="btn btn-outline" type="button" data-detail-reject="' + r.id + '">Tolak</button>' +
        '<button class="btn btn-primary" type="button" data-detail-accept="' + r.id + '">Terima pengajuan</button>';
    }

    var overlay = RK.modal.open({
      title: "Detail pengajuan",
      subtitle: r.id + " · " + RK.fmtDate(r.createdAt),
      size: "lg",
      body: body,
      footer: footer,
      onMount: function (root) {
        qsa("[data-modal-close]", root).forEach(function (b) { b.addEventListener("click", RK.modal.close); });
        var acc = qs("[data-detail-accept]", root);
        if (acc) acc.addEventListener("click", function () { RK.modal.close(); decideRequest(r.id, true); });
        var rej = qs("[data-detail-reject]", root);
        if (rej) rej.addEventListener("click", function () { RK.modal.close(); decideRequest(r.id, false); });
      }
    });
    return overlay;
  }

  /* ==========================================================================
     VIEW 5 — CHAT (pratinjau hanya-baca)
     ========================================================================== */
  function renderChat() {
    var listEl = qs("#chatList");
    var pane = qs("#chatPreview");

    if (!D.conversations.length) {
      listEl.innerHTML = "";
      pane.innerHTML = emptyState("message", "Belum ada percakapan", "Pesan dari pencari kos akan muncul di sini.", "");
      return;
    }

    listEl.innerHTML = D.conversations.map(function (c) {
      var p = D.byId(c.propertyId);
      var last = c.messages[c.messages.length - 1];
      return (
        '<li><button class="od-chat-item' + (c.id === state.chatActive ? " is-active" : "") + '" type="button" data-chat-open="' + c.id + '">' +
          '<span class="avatar avatar-soft">' + esc(RK.initials(CHAT_NAMES[c.id] || "PK")) + "</span>" +
          '<span class="oc-body">' +
            '<span class="oc-top"><strong>' + esc(CHAT_NAMES[c.id] || "Pencari kos") + "</strong><time>" + esc(RK.relativeTime(c.updated)) + "</time></span>" +
            "<p>" + esc(last ? last.text : "") + "</p>" +
            '<span class="oc-prop">' + esc(p ? p.name : c.propertyId) + "</span>" +
          "</span>" +
        "</button></li>"
      );
    }).join("");

    var active = D.conversations.filter(function (c) { return c.id === state.chatActive; })[0] || D.conversations[0];
    var prop = D.byId(active.propertyId);
    var name = CHAT_NAMES[active.id] || "Pencari kos";

    var msgs = active.messages.map(function (m) {
      var mine = m.from === "owner";
      return (
        '<div class="od-msg ' + (mine ? "from-owner" : "from-tenant") + '">' +
          esc(m.text) + '<span class="t">' + (mine ? "Kamu" : esc(name)) + " · " + esc(RK.fmtDate(m.time, { time: true })) + "</span>" +
        "</div>"
      );
    }).join("");

    pane.innerHTML =
      '<div class="od-chat-pane-head">' +
        "<div><strong>" + esc(name) + "</strong><span>" + esc(prop ? prop.name : active.propertyId) + " · " + esc(RK.relativeTime(active.updated)) + "</span></div>" +
        '<span class="badge badge-amber">Pratinjau hanya-baca</span>' +
      "</div>" +
      '<div class="od-chat-msgs">' + msgs + "</div>" +
      '<div class="od-chat-foot">' +
        "<p>Balasan tidak dikirim dari halaman ini.</p>" +
        '<a class="btn btn-primary btn-sm" href="chat.html">' + icon("message") + "Buka Chat Lengkap</a>" +
      "</div>";
  }

  /* ==========================================================================
     VIEW 6 — HARGA & KETERSEDIAAN
     ========================================================================== */
  function priceScopeProps() {
    if (state.priceScope === "all") return state.props.slice();
    return state.props.filter(function (p) { return p.id === state.priceScope; });
  }

  function syncPriceRange(p) {
    if (!p.rooms || !p.rooms.length) return;
    var prices = p.rooms.map(function (r) { return r.price; });
    p.price = Math.min.apply(null, prices);
    p.priceMax = Math.max.apply(null, prices);
  }

  function renderPrices() {
    var sel = qs("#pricePropSelect");
    var prev = sel.value;
    fillPropSelect(sel, true);
    if (prev && (prev === "all" || state.props.some(function (p) { return p.id === prev; }))) sel.value = prev;
    else if (state.priceScope && (state.priceScope === "all" || state.props.some(function (p) { return p.id === state.priceScope; }))) sel.value = state.priceScope;

    var props = priceScopeProps();
    var rows = [];
    props.forEach(function (p) {
      (p.rooms || []).forEach(function (r) {
        rows.push(
          "<tr>" +
            '<td class="od-room-name"><strong>' + esc(p.name) + '</strong><span>' + esc(p.city) + "</span></td>" +
            '<td class="od-room-name"><strong>' + esc(r.name) + '</strong><span>' + esc(r.size || "") + " · " + esc(r.bath || "") + (r.ac ? " · AC" : "") + "</span></td>" +
            '<td><input class="input od-price-input" type="number" min="100000" step="5000" value="' + r.price + '" data-price="' + esc(p.id + "|" + r.id) + '" aria-label="Harga ' + esc(r.name) + '"></td>' +
            "<td>" + roomStatus(p, r) + "</td>" +
          "</tr>"
        );
      });
    });

    if (!rows.length) {
      qs("#priceTableWrap").innerHTML = emptyState(
        "tag", "Tidak ada kamar untuk diatur",
        "Tambahkan kamar pada propertimu terlebih dahulu.",
        '<button class="btn btn-outline mt-4" type="button" data-goto="kamar">Buka menu Kamar</button>'
      );
      return;
    }

    qs("#priceTableWrap").innerHTML =
      '<table class="table od-price-table"><thead><tr>' +
      "<th>Properti</th><th>Kamar</th><th>Harga / bulan</th><th>Status</th>" +
      "</tr></thead><tbody>" + rows.join("") + "</tbody></table>";
  }

  function applyBulk(pct) {
    var props = priceScopeProps();
    var count = 0;
    props.forEach(function (p) {
      (p.rooms || []).forEach(function (r) {
        var next = Math.round((r.price * (1 + pct / 100)) / 5000) * 5000;
        r.price = Math.max(100000, next);
        count++;
      });
      syncPriceRange(p);
    });
    renderPrices();
    RK.toast({
      title: "Harga diperbarui",
      message: count + " kamar disesuaikan " + (pct > 0 ? "+" : "") + pct + "% (tidak ada transaksi nyata).",
      icon: "percent"
    });
  }

  function renderCalendar() {
    var base = new Date();
    var view = new Date(base.getFullYear(), base.getMonth() + state.calOffset, 1);
    var year = view.getFullYear(), month = view.getMonth();
    qs("#calLabel").textContent = RK.MONTHS[month] + " " + year;

    var props = priceScopeProps();
    var totalRooms = 0, avail = 0;
    props.forEach(function (p) { totalRooms += p.totalRooms || 0; avail += p.availableRooms || 0; });
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var firstDay = (new Date(year, month, 1).getDay() + 6) % 7; // Senin = 0

    var cells = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(function (d) {
      return '<div class="cal-day-label">' + d + "</div>";
    });
    for (var i = 0; i < firstDay; i++) cells.push('<div class="cal-cell empty"></div>');

    var today = new Date();
    for (var d = 1; d <= daysInMonth; d++) {
      var seed = (d * 7 + (month + 1) * 13 + year) % 11;
      var free = Math.max(0, avail - seed);
      var level = free === 0 ? "full" : free <= Math.max(1, Math.round(avail * 0.25)) ? "low" : "open";
      var isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      cells.push(
        '<div class="cal-cell ' + level + (isToday ? " today" : "") + '" title="' + d + " " + RK.MONTHS[month] + " · " + free + ' kamar tersedia">' +
          '<span class="n">' + d + '</span><span class="c">' + free + " kosong</span>" +
        "</div>"
      );
    }
    qs("#calGrid").innerHTML = cells.join("");
  }

  /* ==========================================================================
     VIEW 7 — STATISTIK
     ========================================================================== */
  var RANGE_LABEL = { "7hari": "7 hari", "30hari": "30 hari", "12bulan": "12 bulan" };

  function deriveSeries(base, range, kind) {
    if (!base || !base.length) return [];
    function adj(v, f) {
      if (kind === "pct") return Math.max(0, Math.min(100, Math.round(v * f)));
      if (kind === "rupiah") return Math.round((v * f) / 10000) * 10000;
      return Math.round(v * f);
    }
    var last = base[base.length - 1].v;

    if (range === "7hari") {
      var f7 = [0.94, 1.0, 0.97, 1.03, 1.01, 1.06, 1.09];
      var l7 = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
      return f7.map(function (f, i) { return { m: l7[i], v: adj(last, f) }; });
    }

    if (range === "30hari") {
      var f30 = [0.9, 0.95, 1.02, 0.97, 1.05, 1.0, 1.08, 1.04, 1.11, 1.15];
      return f30.map(function (f, i) {
        return { m: String(1 + i * 3), v: adj(last, f) };
      });
    }

    if (base.length >= 12) return base.slice(0, 12);
    var months = ((ownerStats && ownerStats.revenueSeries) || []).map(function (d) { return d.m; });
    if (months.length < 12) months = MONTHS_SHORT.slice();
    var out = [];
    for (var i = 0; i < 12; i++) {
      var t = (i * (base.length - 1)) / 11;
      var i0 = Math.floor(t), i1 = Math.min(base.length - 1, i0 + 1), frac = t - i0;
      var mix = base[i0].v + (base[i1].v - base[i0].v) * frac;
      var wobble = 1 + (((i * 37) % 9) - 4) / 100;
      out.push({ m: months[i], v: kind === "pct" ? Math.max(0, Math.min(100, Math.round(mix * wobble))) : Math.round(mix * wobble) });
    }
    return out;
  }

  function renderStats() {
    var range = state.statRange;
    var kindR = { revenue: "rupiah", occ: "pct", book: "num", views: "num" };

    var rev = deriveSeries(ownerStats && ownerStats.revenueSeries, range, kindR.revenue);
    var occ = deriveSeries(ownerStats && ownerStats.occupancySeries, range, kindR.occ);
    var book = deriveSeries(ownerStats && ownerStats.bookingSeries, range, kindR.book);

    qs("#statRangeLabel").textContent = "Rentang: " + RANGE_LABEL[range];

    function sum(a) { return a.reduce(function (s, d) { return s + d.v; }, 0); }
    function avg(a) { return a.length ? Math.round(sum(a) / a.length) : 0; }

    qs("#stRevBadge").textContent = rev.length ? RK.rupiahShort(sum(rev)) + " total" : "—";
    qs("#stOccBadge").textContent = occ.length ? avg(occ) + "% rata-rata" : "—";
    qs("#stBookBadge").textContent = book.length ? nf(sum(book)) + " pengajuan" : "—";
    qs("#stViewBadge").textContent = "—";

    var mw = 340;
    var unitLabel = range === "7hari" ? "Hari" : range === "30hari" ? "Tanggal" : "Bulan";

    if (rev.length) {
      qs("#stRevenue").innerHTML = barChart(rev, { label: "Pendapatan", fmt: fmtRp, width: 400, minWidth: mw, height: 240, maxBar: 24, padL: 56 });
      qs("#stRevenueTable").innerHTML = chartTable(rev, fmtRpFull, unitLabel);
    } else {
      qs("#stRevenue").innerHTML = emptyState("wallet", "Belum ada data", "Pendapatan muncul setelah booking disetujui.", "");
      qs("#stRevenueTable").innerHTML = "";
    }

    if (occ.length) {
      qs("#stOccupancy").innerHTML = lineChart(occ, { label: "Okupansi", fmt: fmtPct, min: 0, max: 100, width: 400, minWidth: mw, height: 240, maxLabels: 6, padL: 46 });
      qs("#stOccupancyTable").innerHTML = chartTable(occ, fmtPct, unitLabel);
    } else {
      qs("#stOccupancy").innerHTML = emptyState("users", "Belum ada data", "Okupansi dihitung dari kamar terisi milikmu.", "");
      qs("#stOccupancyTable").innerHTML = "";
    }

    if (book.length) {
      qs("#stBooking").innerHTML = barChart(book, { label: "Aktivitas booking", fmt: fmtNum, width: 400, minWidth: mw, height: 240, maxBar: 24, padL: 40, color: "#fde3a3", colorLast: "#f5b942" });
      qs("#stBookingTable").innerHTML = chartTable(book, fmtNum, unitLabel);
    } else {
      qs("#stBooking").innerHTML = emptyState("clipboard", "Belum ada data", "Jumlah pengajuan muncul di sini.", "");
      qs("#stBookingTable").innerHTML = "";
    }

    /* Kunjungan listing: tidak ada sumber data di server — tampilkan
       empty state, bukan angka karangan. */
    qs("#stViews").innerHTML = emptyState("eye", "Belum ada data kunjungan", "Sumber data kunjungan listing belum tersedia.", "");
    qs("#stViewsTable").innerHTML = "";
  }

  /* ==========================================================================
     VIEW 8 — PENGATURAN
     ========================================================================== */
  var profileKey = "rk_owner_profile";
  var notifyKey = "rk_owner_notify";

  function fillProfile() {
    var p = RK.store.get(profileKey, {
      name: ownerProfile.name, email: ownerProfile.email, phone: ownerProfile.phone, bank: ""
    });
    qs("#pfName").value = p.name || "";
    qs("#pfEmail").value = p.email || "";
    qs("#pfPhone").value = p.phone || "";
    qs("#pfBank").value = p.bank || "";
  }

  function fieldError(input, msg) {
    var field = input.closest(".field");
    var err = field ? qs(".field-error", field) : null;
    if (msg) {
      input.classList.add("is-error");
      if (err) { err.hidden = false; err.innerHTML = icon("alert") + esc(msg); }
    } else {
      input.classList.remove("is-error");
      if (err) { err.hidden = true; err.textContent = ""; }
    }
  }

  function renderSettings() {
    fillProfile();

    var notify = RK.store.get(notifyKey, { request: true, chat: true, promo: false, weekly: true });
    qsa("#notifyList input[type=checkbox]").forEach(function (cb) {
      cb.checked = notify[cb.dataset.notify] !== false;
    });
  }

  /* ---------------- Tambah / Edit properti (wizard) ---------------- */
  function facilityChecks(selected) {
    return D.facilities.map(function (f) {
      var on = selected && selected.indexOf(f.id) > -1;
      return (
        '<label class="check"><input type="checkbox" value="' + f.id + '"' + (on ? " checked" : "") + '><span class="box"></span>' +
        "<span>" + esc(f.label) + "</span></label>"
      );
    }).join("");
  }

  function placeholderImage() {
    return "data:image/svg+xml," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
      '<rect width="640" height="360" fill="#eaf1ee"/>' +
      '<g fill="none" stroke="#16a765" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M250 190 320 128l70 62"/><path d="M268 182v86a8 8 0 0 0 8 8h24v-38h32v38h24a8 8 0 0 0 8-8v-86"/></g>' +
      '<circle cx="410" cy="146" r="16" fill="#f5b942"/>' +
      '<text x="320" y="316" font-family="sans-serif" font-size="22" fill="#7b8981" text-anchor="middle">Foto kos (contoh)</text></svg>'
    );
  }

  function openPropertyModal(existing) {
    var isEdit = !!existing;
    var imgSrc = placeholderImage();
    if (isEdit && existing.images && existing.images[0]) imgSrc = existing.images[0];
    var chosenUrl = null;

    var cityOpts = ['<option value="">Pilih kota</option>'].concat(
      D.cities.map(function (c) {
        var sel = existing && existing.city === c.name ? " selected" : "";
        return '<option value="' + esc(c.id) + '"' + sel + ">" + esc(c.name) + "</option>";
      })
    ).join("");

    var cats = ["Putra", "Putri", "Campur"];
    var catRadios = cats.map(function (c, i) {
      var on = existing ? existing.category === c : c === "Campur";
      return (
        '<label class="radio"><input type="radio" name="owCategory" value="' + c + '"' + (on ? " checked" : "") + '>' +
        '<span class="dot"></span><span>' + c + "</span></label>"
      );
    }).join("");

    var body =
      '<div class="od-wizard">' +
        '<div class="stepper od-stepper">' +
          '<div class="step active" data-step-ind="1"><span class="step-num">1</span><span class="step-label">Data kos</span></div>' +
          '<div class="step" data-step-ind="2"><span class="step-num">2</span><span class="step-label">Harga &amp; fasilitas</span></div>' +
        "</div>" +

        '<div class="od-step-panel" data-step-panel="1">' +
          '<div class="od-form-grid">' +
            '<div class="field"><label class="label" for="owName">Nama properti <span class="req">*</span></label>' +
              '<input class="input" id="owName" type="text" placeholder="Contoh: Kost Melati Asri" value="' + esc(isEdit ? existing.name : "") + '">' +
              '<span class="field-error" hidden></span></div>' +
            '<div class="field"><label class="label" for="owCity">Kota <span class="req">*</span></label>' +
              '<select class="select" id="owCity">' + cityOpts + "</select>" +
              '<span class="field-error" hidden></span></div>' +
            '<div class="field" style="grid-column:1/-1"><label class="label" for="owAddress">Alamat <span class="req">*</span></label>' +
              '<input class="input" id="owAddress" type="text" placeholder="Jalan, kelurahan, kecamatan" value="' + esc(isEdit ? existing.address : "") + '">' +
              '<span class="field-error" hidden></span></div>' +
            '<div class="field"><span class="label">Kategori</span><div class="od-radios">' + catRadios + "</div></div>" +
            '<div class="field"><span class="label">Foto utama</span>' +
              '<div class="od-upload-mini">' +
                '<input type="file" id="owFile" accept="image/*" hidden>' +
                '<img id="owPreview" src="' + esc(imgSrc) + '" alt="Pratinjau foto">' +
                '<button class="btn btn-outline btn-sm" type="button" id="owPick">Pilih foto</button>' +
              "</div>" +
              '<span class="field-hint">Berkas hanya ditampilkan lokal, tidak diunggah.</span></div>' +
          "</div>" +
        "</div>" +

        '<div class="od-step-panel" data-step-panel="2" hidden>' +
          '<div class="od-form-grid">' +
            '<div class="field"><label class="label" for="owPrice">Harga sewa / bulan <span class="req">*</span></label>' +
              '<div class="input-wrap"><input class="input" id="owPrice" type="number" min="100000" step="5000" placeholder="1200000" value="' + (isEdit ? existing.price : "") + '">' +
              '<span class="input-suffix">Rp/bulan</span></div>' +
              '<span class="field-error" hidden></span></div>' +
            '<div class="field"><label class="label" for="owRooms">Jumlah kamar (awal)</label>' +
              '<input class="input" id="owRooms" type="number" min="0" max="500" step="1" placeholder="0" value="' + (isEdit ? existing.totalRooms : "0") + '">' +
              '<span class="field-hint">Bisa ditambahkan lagi lewat menu Kamar.</span></div>' +
            '<div class="field" style="grid-column:1/-1"><label class="label" for="owDesc">Deskripsi <span class="req">*</span></label>' +
              '<textarea class="textarea" id="owDesc" placeholder="Ceritakan kondisi, suasana, dan keunggulan kosmu…">' + esc(isEdit ? existing.desc : "") + "</textarea>" +
              '<span class="field-error" hidden></span></div>' +
            '<div class="field" style="grid-column:1/-1"><span class="label">Fasilitas</span>' +
              '<div class="od-fac-grid">' + facilityChecks(isEdit ? existing.facilities : ["wifi", "kasur", "lemari"]) + "</div></div>" +
          "</div>" +
        "</div>" +
      "</div>";

    var step = 1;

    var overlay = RK.modal.open({
      title: isEdit ? "Edit properti" : "Tambah properti",
      subtitle: isEdit ? "Perbarui informasi listing kosmu." : "Langkah 1 dari 2 · data dasar kos",
      size: "lg",
      body: body,
      footer:
        '<button class="btn btn-ghost" type="button" data-ow-back hidden>Kembali</button>' +
        '<button class="btn btn-outline" type="button" data-ow-cancel>Batal</button>' +
        '<button class="btn btn-primary" type="button" data-ow-next>Lanjut</button>',
      onMount: function (root) {
        var backBtn = qs("[data-ow-back]", root);
        var nextBtn = qs("[data-ow-next]", root);
        qs("[data-ow-cancel]", root).addEventListener("click", RK.modal.close);

        function showStep(n) {
          step = n;
          qsa("[data-step-panel]", root).forEach(function (p) { p.hidden = Number(p.dataset.stepPanel) !== n; });
          qsa("[data-step-ind]", root).forEach(function (s) {
            var i = Number(s.dataset.stepInd);
            s.classList.toggle("active", i === n);
            s.classList.toggle("done", i < n);
          });
          backBtn.hidden = n === 1;
          nextBtn.textContent = n === 1 ? "Lanjut" : isEdit ? "Simpan perubahan" : "Simpan properti";
          qs(".modal-head h3", root.parentElement) && (root.parentElement.querySelector(".modal-head h3").textContent = isEdit ? "Edit properti" : "Tambah properti");
        }

        function fail(input, msg) {
          fieldError(input, msg);
          input.focus();
          return false;
        }
        function clear(input) { fieldError(input, null); }

        function validateStep1() {
          var name = qs("#owName", root), city = qs("#owCity", root), addr = qs("#owAddress", root);
          if (name.value.trim().length < 3) return fail(name, "Nama minimal 3 karakter.");
          clear(name);
          if (!city.value) return fail(city, "Pilih kota terlebih dahulu.");
          clear(city);
          if (addr.value.trim().length < 5) return fail(addr, "Alamat minimal 5 karakter.");
          clear(addr);
          return true;
        }
        function validateStep2() {
          var price = qs("#owPrice", root), desc = qs("#owDesc", root);
          if (!price.value || Number(price.value) < 100000) return fail(price, "Harga minimal Rp100.000.");
          clear(price);
          if (desc.value.trim().length < 20) return fail(desc, "Deskripsi minimal 20 karakter.");
          clear(desc);
          return true;
        }

        qs("#owPick", root).addEventListener("click", function () { qs("#owFile", root).click(); });
        qs("#owFile", root).addEventListener("change", function (e) {
          var f = e.target.files && e.target.files[0];
          if (!f) return;
          chosenUrl = URL.createObjectURL(f);
          qs("#owPreview", root).src = chosenUrl;
          RK.toast({ title: "Foto dipilih", message: f.name + " — pratinjau lokal.", icon: "image", duration: 2600 });
        });

        backBtn.addEventListener("click", function () { showStep(1); });

        nextBtn.addEventListener("click", function () {
          if (step === 1) {
            if (!validateStep1()) return;
            showStep(2);
            return;
          }
          if (!validateStep2()) return;

          RK.withLoading(nextBtn, 900, function () {
            var name = qs("#owName", root).value.trim();
            var cityId = qs("#owCity", root).value;
            var city = D.cities.filter(function (c) { return c.id === cityId; })[0];
            var addr = qs("#owAddress", root).value.trim();
            var cat = (qs("input[name=owCategory]:checked", root) || {}).value || "Campur";
            var price = Math.max(100000, Number(qs("#owPrice", root).value) || 0);
            var rooms = Math.max(0, Number(qs("#owRooms", root).value) || 0);
            var desc = qs("#owDesc", root).value.trim();
            var facs = qsa(".od-fac-grid input:checked", root).map(function (i) { return i.value; });

            if (isEdit) {
              existing.name = name;
              existing.city = city ? city.name : existing.city;
              existing.address = addr;
              existing.category = cat;
              existing.price = price;
              existing.desc = desc;
              existing.facilities = facs;
              if (chosenUrl) existing.images = [chosenUrl].concat(existing.images.slice(1));
              syncPriceRange(existing);
              RK.toast({ title: "Perubahan tersimpan", message: name + " berhasil diperbarui.", icon: "check-circle" });
            } else {
              var np = {
                id: "own-" + Date.now(),
                name: name,
                city: city ? city.name : "Jakarta",
                province: city ? city.province : "DKI Jakarta",
                district: "",
                address: addr,
                category: cat,
                price: price,
                priceMax: price,
                rating: 0,
                reviews: 0,
                totalRooms: rooms,
                availableRooms: rooms,
                images: [chosenUrl || placeholderImage()],
                facilities: facs,
                rules: [],
                nearby: [],
                desc: desc,
                owner: { name: ownerProfile.name, phone: ownerProfile.phone, since: ownerProfile.since, responseMins: 5, verified: true },
                rooms: [],
                tag: "Baru",
                promo: null,
                reviewList: [],
                isNew: true
              };
              addedProps.push(np);
              state.props.push(np);
              RK.toast({
                title: "Properti ditambahkan",
                message: name + " masuk daftar (tidak ada transaksi nyata).",
                icon: "check-circle"
              });
            }

            RK.modal.close();
            renderView(current);
          });
        });
      }
    });
    return overlay;
  }

  /* ---------------- Tambah / Edit kamar ---------------- */
  function openRoomModal(propId, roomId) {
    var p = state.props.filter(function (x) { return x.id === propId; })[0];
    if (!p) return;
    var existing = null;
    if (roomId) existing = (p.rooms || []).filter(function (r) { return r.id === roomId; })[0];
    var isEdit = !!existing;

    var beds = ["Single 100 cm", "Single 120 cm", "Queen 160 cm", "King 180 cm"];
    var bedOpts = beds.map(function (b) {
      var on = existing ? existing.bed === b : b === "Single 120 cm";
      return '<option value="' + esc(b) + '"' + (on ? " selected" : "") + ">" + esc(b) + "</option>";
    }).join("");

    var body =
      '<div class="od-form-grid">' +
        '<div class="field"><label class="label" for="rmName">Nama kamar <span class="req">*</span></label>' +
          '<input class="input" id="rmName" type="text" placeholder="Contoh: Kamar Deluxe AC" value="' + esc(isEdit ? existing.name : "") + '">' +
          '<span class="field-error" hidden></span></div>' +
        '<div class="field"><label class="label" for="rmSize">Ukuran</label>' +
          '<input class="input" id="rmSize" type="text" placeholder="3 × 4 m" value="' + esc(isEdit ? existing.size : "3 × 4 m") + '"></div>' +
        '<div class="field"><label class="label" for="rmBed">Tipe kasur</label>' +
          '<select class="select" id="rmBed">' + bedOpts + "</select></div>" +
        '<div class="field"><label class="label" for="rmBath">Kamar mandi</label>' +
          '<select class="select" id="rmBath">' +
            '<option value="Dalam"' + (existing && existing.bath === "Dalam" ? " selected" : "") + ">Dalam</option>" +
            '<option value="Luar"' + (existing && existing.bath === "Luar" ? " selected" : "") + ">Luar</option>" +
          "</select></div>" +
        '<div class="field"><label class="label" for="rmPrice">Harga / bulan <span class="req">*</span></label>' +
          '<input class="input" id="rmPrice" type="number" min="100000" step="5000" value="' + (isEdit ? existing.price : "") + '" placeholder="1200000">' +
          '<span class="field-error" hidden></span></div>' +
        '<div class="field"><span class="label">Fasilitas</span>' +
          '<label class="check"><input type="checkbox" id="rmAc"' + (existing && existing.ac ? " checked" : "") + '><span class="box"></span><span>AC</span></label></div>' +
      "</div>";

    RK.modal.open({
      title: isEdit ? "Edit kamar" : "Tambah kamar",
      subtitle: p.name + " · " + (isEdit ? existing.name : "tipe kamar baru"),
      body: body,
      footer:
        '<button class="btn btn-outline" type="button" data-ow-cancel>Batal</button>' +
        '<button class="btn btn-primary" type="button" data-ow-save>' + (isEdit ? "Simpan perubahan" : "Tambah kamar") + "</button>",
      onMount: function (root) {
        qs("[data-ow-cancel]", root).addEventListener("click", RK.modal.close);
        qs("[data-ow-save]", root).addEventListener("click", function (e) {
          var btn = e.currentTarget;
          var name = qs("#rmName", root);
          var price = qs("#rmPrice", root);
          var ok = true;
          if (name.value.trim().length < 3) { fieldError(name, "Nama minimal 3 karakter."); ok = false; }
          else fieldError(name, null);
          if (!price.value || Number(price.value) < 100000) { fieldError(price, "Harga minimal Rp100.000."); ok = false; }
          else fieldError(price, null);
          if (!ok) return;

          RK.withLoading(btn, 700, function () {
            if (isEdit) {
              existing.name = name.value.trim();
              existing.size = qs("#rmSize", root).value.trim() || existing.size;
              existing.bed = qs("#rmBed", root).value;
              existing.bath = qs("#rmBath", root).value;
              existing.price = Math.max(100000, Number(price.value));
              existing.ac = qs("#rmAc", root).checked;
              syncPriceRange(p);
              RK.toast({ title: "Kamar diperbarui", message: existing.name + " · " + p.name, icon: "check-circle" });
            } else {
              var rooms = p.rooms || (p.rooms = []);
              rooms.push({
                id: "r" + Date.now(),
                name: name.value.trim(),
                size: qs("#rmSize", root).value.trim() || "3 × 4 m",
                bed: qs("#rmBed", root).value,
                bath: qs("#rmBath", root).value,
                ac: qs("#rmAc", root).checked,
                price: Math.max(100000, Number(price.value)),
                available: 1,
                facilities: ["kasur", "lemari"]
              });
              p.totalRooms += 1;
              p.availableRooms = Math.min(p.totalRooms, p.availableRooms + 1);
              syncPriceRange(p);
              RK.toast({ title: "Kamar ditambahkan", message: name.value.trim() + " · " + p.name + ".", icon: "check-circle" });
            }
            RK.modal.close();
            renderView(current);
          });
        });
      }
    });
  }

  /* ==========================================================================
     EVENTS
     ========================================================================== */

  /* --- sidebar / hash --- */
  qsa(".od-nav-item").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var key = a.dataset.view;
      history.replaceState(null, "", "#" + key);
      setView(key, { silent: true });
    });
  });

  /* --- overview refresh (muat ulang dari API) --- */
  var refreshBtn = qs("#ovRefresh");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", function () {
      RK.withLoading(refreshBtn, 800, function () {
        var stats = qs("#ovStats");
        stats.innerHTML = [
          "Total Properti", "Total Kamar", "Kamar Tersedia", "Kamar Terisi", "Pengajuan Menunggu", "Pendapatan Bulan Ini"
        ].map(function (l) { return statCard({ label: l, icon: "refresh", value: "", sub: "", loading: true }); }).join("");
        qs("#ovRequests").innerHTML = loadingRow("Memuat pengajuan…");
        qs("#ovRevenue").innerHTML = loadingRow("Memuat grafik…");
        loadOwnerData().catch(function () { /* biarkan data lama */ }).then(function () {
          renderOverview();
          RK.toast({ title: "Data diperbarui", message: "Ringkasan dasbor disegarkan.", icon: "refresh", duration: 2600 });
        });
      });
    });
  }

  /* --- properti --- */
  var propSearch = qs("#propSearch");
  if (propSearch) {
    propSearch.addEventListener("input", function () {
      state.propSearch = propSearch.value;
      renderProps();
    });
  }
  var propAdd = qs("#propAdd");
  if (propAdd) propAdd.addEventListener("click", function () { openPropertyModal(null); });

  /* --- kamar --- */
  var roomSel = qs("#roomPropSelect");
  if (roomSel) roomSel.addEventListener("change", renderRooms);
  var roomAdd = qs("#roomAdd");
  if (roomAdd) roomAdd.addEventListener("click", function () {
    var p = currentRoomProp();
    if (p) openRoomModal(p.id, null);
  });

  /* --- bookings --- */
  var bkTabs = qs("#bkTabs");
  if (bkTabs) {
    bkTabs.addEventListener("click", function (e) {
      var tab = e.target.closest ? e.target.closest(".tab") : null;
      if (!tab) return;
      qsa(".tab", bkTabs).forEach(function (t) { t.classList.toggle("active", t === tab); });
      state.bkStatus = tab.dataset.status;
      renderBookings();
    });
  }
  var bkSearch = qs("#bkSearch");
  if (bkSearch) {
    bkSearch.addEventListener("input", function () {
      state.bkQuery = bkSearch.value;
      renderBookings();
    });
  }

  /* --- harga --- */
  var priceSel = qs("#pricePropSelect");
  if (priceSel) {
    priceSel.addEventListener("change", function () {
      state.priceScope = priceSel.value;
      renderPrices();
      renderCalendar();
    });
  }
  qsa("[data-bulk]").forEach(function (b) {
    b.addEventListener("click", function () { applyBulk(Number(b.dataset.bulk)); });
  });
  var calPrev = qs("#calPrev"), calNext = qs("#calNext");
  if (calPrev) calPrev.addEventListener("click", function () { state.calOffset--; renderCalendar(); });
  if (calNext) calNext.addEventListener("click", function () { state.calOffset++; renderCalendar(); });

  /* --- statistik --- */
  var statRange = qs("#statRange");
  if (statRange) {
    statRange.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".chip") : null;
      if (!chip) return;
      qsa(".chip", statRange).forEach(function (c) { c.classList.toggle("active", c === chip); });
      state.statRange = chip.dataset.range;
      renderStats();
      RK.toast({ title: "Rentang diperbarui", message: "Menampilkan data " + RANGE_LABEL[state.statRange] + " terakhir.", icon: "calendar", duration: 2200 });
    });
  }

  /* --- pengaturan --- */
  var profileForm = qs("#profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = qs("#pfName"), email = qs("#pfEmail"), phone = qs("#pfPhone"), bank = qs("#pfBank");
      var ok = true;
      if (name.value.trim().length < 3) { fieldError(name, "Nama minimal 3 karakter."); ok = false; } else fieldError(name, null);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { fieldError(email, "Format email tidak valid."); ok = false; } else fieldError(email, null);
      if (phone.value.replace(/\D/g, "").length < 9) { fieldError(phone, "Nomor HP minimal 9 digit."); ok = false; } else fieldError(phone, null);
      if (bank.value.trim().length < 10) { fieldError(bank, "Nomor rekening minimal 10 karakter."); ok = false; } else fieldError(bank, null);
      if (!ok) {
        RK.toast({ type: "error", title: "Periksa kembali isian", message: "Beberapa kolom belum valid.", icon: "alert" });
        return;
      }
      RK.withLoading(qs("#pfSave"), 800, function () {
        RK.store.set(profileKey, {
          name: name.value.trim(), email: email.value.trim(), phone: phone.value.trim(), bank: bank.value.trim()
        });
        RK.toast({ title: "Profil disimpan", message: "Perubahan tersimpan di perangkat ini.", icon: "check-circle" });
      });
    });
    qs("#pfReset").addEventListener("click", function () {
      setTimeout(function () {
        fillProfile();
        qsa("#profileForm .field-error").forEach(function (e) { e.hidden = true; });
        qsa("#profileForm .is-error").forEach(function (e) { e.classList.remove("is-error"); });
        RK.toast({ type: "info", title: "Isian dikembalikan", message: "Perubahan belum disimpan.", icon: "refresh", duration: 2400 });
      }, 0);
    });
  }

  var notifyList = qs("#notifyList");
  if (notifyList) {
    notifyList.addEventListener("change", function (e) {
      var cb = e.target;
      if (!cb.dataset.notify) return;
      var current = RK.store.get(notifyKey, { request: true, chat: true, promo: false, weekly: true });
      current[cb.dataset.notify] = cb.checked;
      RK.store.set(notifyKey, current);
      RK.toast({
        type: cb.checked ? "success" : "info",
        title: cb.checked ? "Notifikasi diaktifkan" : "Notifikasi dimatikan",
        message: "Preferensi tersimpan di perangkat ini.",
        icon: "bell",
        duration: 2200
      });
    });
  }

  ["vfKtp", "vfNib"].forEach(function (id) {
    var input = qs("#" + id);
    if (!input) return;
    input.addEventListener("change", function () {
      var label = input.closest(".od-upload");
      var txt = qs("[data-upload-label]", label);
      var f = input.files && input.files[0];
      label.classList.toggle("has-file", !!f);
      txt.textContent = f ? f.name : "Belum ada berkas dipilih";
      if (f) RK.toast({ title: "Berkas dipilih", message: f.name + " — tidak diunggah.", icon: "file-text", duration: 2400 });
    });
  });

  var verifySend = qs("#verifySend");
  if (verifySend) {
    verifySend.addEventListener("click", function () {
      var ktp = qs("#vfKtp"), nib = qs("#vfNib");
      if (!(ktp.files && ktp.files[0]) || !(nib.files && nib.files[0])) {
        RK.toast({ type: "error", title: "Berkas belum lengkap", message: "Pilih KTP dan NIB terlebih dahulu.", icon: "alert" });
        return;
      }
      RK.withLoading(verifySend, 900, function () {
        var badge = qs("#verifyBadge");
        badge.className = "badge badge-amber";
        badge.textContent = "Menunggu verifikasi";
        RK.toast({ title: "Verifikasi dikirim", message: "Tim kami meninjau berkas dalam 1×24 jam.", icon: "shield-check" });
      });
    });
  }

  var dangerLogout = qs("#dangerLogout");
  if (dangerLogout) {
    dangerLogout.addEventListener("click", function () {
      RK.confirm({
        title: "Keluar dari dasbor?",
        message: "Kamu perlu masuk kembali untuk mengelola booking dan properti.",
        confirmText: "Keluar"
      }).then(function (ok) {
        if (!ok) return;
        RK.toast({ title: "Berhasil keluar", message: "Sampai jumpa lagi!", icon: "log-out" });
        setTimeout(function () { location.href = "index.html"; }, 800);
      });
    });
  }

  var dangerWipe = qs("#dangerWipe");
  if (dangerWipe) {
    dangerWipe.addEventListener("click", function () {
      RK.confirm({
        title: "Hapus semua properti?",
        message: "Seluruh daftar properti akan dihapus dari dasbor (tidak ada data nyata yang hilang). Kamu bisa memulihkannya lewat tombol pulihkan.",
        confirmText: "Hapus semua",
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        state.wiped = true;
        state.props = [];
        RK.toast({
          type: "amber",
          title: "Semua properti dihapus",
          message: "Tindakan — gunakan tombol pulihkan untuk mengembalikan data.",
          icon: "trash",
          duration: 5200
        });
        renderView(current);
      });
    });
  }

  /* --- delegation global (tombol data-*) --- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t.closest) return;

    var el;

    if ((el = t.closest("[data-bk-accept]"))) { decideRequest(el.dataset.bkAccept, true); return; }
    if ((el = t.closest("[data-bk-reject]"))) { decideRequest(el.dataset.bkReject, false); return; }
    if ((el = t.closest("[data-bk-detail]"))) { requestDetail(el.dataset.bkDetail); return; }

    if ((el = t.closest("[data-bk-reset]"))) {
      state.bkQuery = ""; state.bkStatus = "Semua";
      if (bkSearch) bkSearch.value = "";
      qsa("#bkTabs .tab").forEach(function (tab, i) { tab.classList.toggle("active", i === 0); });
      renderBookings();
      return;
    }

    if ((el = t.closest("[data-prop-edit]"))) {
      var pe = state.props.filter(function (p) { return p.id === el.dataset.propEdit; })[0];
      if (pe) openPropertyModal(pe);
      return;
    }
    if ((el = t.closest("[data-prop-off]"))) {
      var id = el.dataset.propOff;
      var p = state.props.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var off = !!state.propOff[id];
      RK.confirm({
        title: off ? "Aktifkan kembali properti?" : "Nonaktifkan properti?",
        message: off
          ? p.name + " akan tayang kembali di pencarian pencari kos."
          : p.name + " akan disembunyikan dari pencarian sampai kamu mengaktifkannya kembali.",
        confirmText: off ? "Ya, aktifkan" : "Nonaktifkan",
        danger: !off
      }).then(function (ok) {
        if (!ok) return;
        state.propOff[id] = !off;
        RK.toast({
          type: off ? "success" : "amber",
          title: off ? "Properti diaktifkan" : "Properti dinonaktifkan",
          message: p.name + " — perubahan status.",
          icon: off ? "check-circle" : "eye-off"
        });
        renderView(current);
      });
      return;
    }
    /* Hapus properti — hanya dari daftar milik owner (state.props),
       seed milik owner maupun properti tambahan lewat wizard. */
    if ((el = t.closest("[data-prop-del]"))) {
      var pf = state.props.filter(function (x) { return x.id === el.dataset.propDel; })[0];
      if (!pf) return;
      RK.confirm({
        title: "Hapus properti?",
        message: pf.name + " beserta daftar kamarnya akan dihapus dari properti milikmu.",
        confirmText: "Hapus properti",
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        var idx = state.props.indexOf(pf);
        if (idx > -1) state.props.splice(idx, 1);
        var ai = addedProps.indexOf(pf);
        if (ai > -1) addedProps.splice(ai, 1);
        delete state.propOff[pf.id];
        Object.keys(state.avail).forEach(function (k) {
          if (k.indexOf(pf.id + "/") === 0) delete state.avail[k];
        });
        RK.toast({
          type: "success",
          title: "Properti dihapus",
          message: pf.name + " dihapus dari daftar properti.",
          icon: "trash"
        });
        renderView(current);
      });
      return;
    }
    if ((el = t.closest("[data-empty-add]"))) { openPropertyModal(null); return; }
    if ((el = t.closest("[data-search-reset]"))) {
      state.propSearch = "";
      if (propSearch) propSearch.value = "";
      renderProps();
      return;
    }

    if ((el = t.closest("[data-room-add]"))) {
      var rp = currentRoomProp();
      if (rp) openRoomModal(rp.id, null);
      return;
    }
    if ((el = t.closest("[data-room-edit]"))) {
      var found = findRoom(el.dataset.roomEdit);
      if (found) openRoomModal(found.prop.id, found.room.id);
      return;
    }
    if ((el = t.closest("[data-room-del]"))) {
      var fr = findRoom(el.dataset.roomDel);
      if (!fr) return;
      RK.confirm({
        title: "Hapus tipe kamar?",
        message: fr.room.name + " di " + fr.prop.name + " akan dihapus dari daftar.",
        confirmText: "Hapus kamar",
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        var idx = fr.prop.rooms.indexOf(fr.room);
        var cur = availOf(fr.prop, fr.room);
        if (idx > -1) fr.prop.rooms.splice(idx, 1);
        fr.prop.totalRooms = Math.max(0, fr.prop.totalRooms - 1);
        fr.prop.availableRooms = Math.max(0, Math.min(fr.prop.totalRooms, fr.prop.availableRooms - cur));
        delete state.avail[availKey(fr.prop, fr.room)];
        syncPriceRange(fr.prop);
        RK.toast({ title: "Kamar dihapus", message: fr.room.name + " — " + fr.prop.name + ".", icon: "trash", type: "info" });
        renderView(current);
      });
      return;
    }

    if ((el = t.closest("[data-chat-open]"))) {
      state.chatActive = el.dataset.chatOpen;
      renderChat();
      return;
    }

    if ((el = t.closest("[data-goto]"))) {
      var key = el.dataset.goto;
      history.replaceState(null, "", "#" + key);
      setView(key, { silent: true });
      return;
    }

    if ((el = t.closest("[data-restore]"))) {
      state.wiped = false;
      state.props = baseProps.concat(addedProps);
      RK.toast({ title: "Data dipulihkan", message: state.props.length + " properti kembali tersedia.", icon: "refresh" });
      renderView(current);
      return;
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t.dataset) return;

    if (t.dataset.roomToggle) {
      var found = findRoom(t.dataset.roomToggle);
      if (!found) return;
      var cur = availOf(found.prop, found.room);
      var next = cur > 0 ? 0 : Math.max(1, found.room.available || 1);
      setAvail(found.prop, found.room, next);
      RK.toast({
        type: next > 0 ? "success" : "info",
        title: next > 0 ? "Kamar ditandai tersedia" : "Kamar ditandai terisi",
        message: found.room.name + " · " + found.prop.name + ".",
        icon: next > 0 ? "check-circle" : "bed",
        duration: 2400
      });
      renderView(current);
      return;
    }

    if (t.dataset.price) {
      var fp = findRoom(t.dataset.price);
      if (!fp) return;
      var val = Math.max(100000, Math.round((Number(t.value) || 0) / 5000) * 5000);
      if (!val) { t.value = fp.room.price; return; }
      fp.room.price = val;
      syncPriceRange(fp.prop);
      RK.toast({
        title: "Harga diperbarui",
        message: fp.room.name + " → " + RK.rupiah(val) + ".",
        icon: "tag",
        duration: 2400
      });
      renderView(current);
      return;
    }
  });

  /* ==========================================================================
     BOOT — muat data pemilik dari API (role:owner) lebih dulu, baru render.
     Bila API gagal, dashboard tetap tampil dengan data kosong (empty state),
     bukan angka karangan.
     ========================================================================== */
  function boot() {
    loadOwnerData().catch(function () { /* data kosong = empty state */ }).then(function () {
      if (!state.roomScope && state.props.length) state.roomScope = state.props[0].id;
      setView(hashKey(), { silent: true, scroll: false });
    });
  }
  boot();
})();
