/* ==========================================================================
   KosKito — Dasbor penyewa (Ringkasan akun)
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon, esc = RK.esc, qs = RK.qs;

  var STATUS_BADGE = {
    "Menunggu Konfirmasi": "badge-amber",
    "Disetujui": "badge-green",
    "Ditolak": "badge-red",
    "Dibatalkan": "",
    "Selesai": "badge-blue"
  };

  /* ---------- helpers ---------- */
  function badge(status) {
    return '<span class="badge ' + (STATUS_BADGE[status] || "") + '">' + esc(status) + "</span>";
  }

  /* Penggabungan: booking tersimpan (localStorage) + data contoh */
  function allBookings() {
    var stored = RK.bookings.list();
    var seen = {}, out = [];
    stored.forEach(function (b) {
      if (b && b.id && !seen[b.id]) { seen[b.id] = 1; out.push(b); }
    });
    (D.seedBookings || []).forEach(function (b) {
      if (b && b.id && !seen[b.id]) { seen[b.id] = 1; out.push(Object.assign({}, b)); }
    });
    out.sort(function (a, b) { return new Date(b.createdAt || 0) - new Date(a.createdAt || 0); });
    return out;
  }

  function propOf(id) { return D.byId(id) || null; }
  function propName(id) { var p = propOf(id); return p ? p.name : "Kos tanpa nama"; }
  function propImg(id) { var p = propOf(id); return p ? p.images[0] : ""; }

  function durasi(b) {
    if (b.months) return b.months + " bulan";
    var p = D.periodOf ? D.periodOf(b.period) : null;
    return p ? p.label : "—";
  }

  function daysUntil(v) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var d = new Date(v);
    if (isNaN(d)) return null;
    d.setHours(0, 0, 0, 0);
    return Math.round((d - t) / 86400000);
  }
  function countdown(v) {
    var n = daysUntil(v);
    if (n === null) return "Tanggal belum ditentukan";
    if (n < 0) return "Sudah lewat";
    if (n === 0) return "Hari ini";
    if (n === 1) return "Besok";
    return n + " hari lagi";
  }

  function unreadCount() {
    return (D.conversations || []).reduce(function (sum, c) { return sum + (c.unread || 0); }, 0);
  }

  function upcoming(list) {
    return list
      .filter(function (b) {
        var n = daysUntil(b.checkin);
        return n !== null && n >= 0 && (b.status === "Disetujui" || b.status === "Menunggu Konfirmasi");
      })
      .sort(function (a, b) { return new Date(a.checkin) - new Date(b.checkin); })[0] || null;
  }

  /* ---------- Sapaan ---------- */
  function renderHead() {
    var u = RK.user.get();
    var name = u && u.name ? u.name : "Pengunjung";
    var role = u && u.role === "owner" ? "Pemilik Kos" : "Pencari Kos";
    var head = qs("#accHead");
    if (!head) return;
    head.innerHTML =
      '<div class="acc-head-l">' +
        '<span class="avatar avatar-xl avatar-soft">' + esc(RK.initials(name)) + "</span>" +
        "<div>" +
          '<span class="eyebrow">Ringkasan akun</span>' +
          '<h1 class="h2">Halo, ' + esc(name.split(" ")[0]) + "!</h1>" +
          '<div class="acc-sub">' +
            "<span>" + icon("calendar", "icon-sm") + esc(RK.fmtDate(new Date(), { weekday: true })) + "</span>" +
            '<span class="badge ' + (u ? "badge-green" : "") + '">' + esc(u ? role : "Belum masuk") + "</span>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="acc-cta">' +
        '<a class="btn btn-primary" href="search.html">' + icon("search") + "Cari Kos</a>" +
        (u ? '<a class="btn btn-outline" href="settings.html">' + icon("settings") + "Pengaturan</a>" : "") +
      "</div>";
  }

  /* ---------- Panel "perlu masuk" ---------- */
  function lockedHtml() {
    return (
      '<div class="panel locked"><div class="empty">' +
        '<span class="empty-icon">' + icon("lock") + "</span>" +
        "<h3>Masuk untuk melihat datamu</h3>" +
        "<p>Ringkasan pengajuan, check-in mendatang, kos tersimpan, dan percakapan kamu ada di dalam akun. Masuk dulu untuk membukanya.</p>" +
        '<div class="row gap-3 center wrap" style="margin-top:18px">' +
          '<a class="btn btn-primary" href="login.html">' + icon("user") + "Masuk</a>" +
          '<a class="btn btn-outline" href="register.html">Daftar Akun</a>' +
        "</div>" +
      "</div></div>"
    );
  }

  /* ---------- Skeleton ---------- */
  function skStat() {
    return (
      '<div class="stat">' +
        '<div class="skeleton sk-block" style="width:38px;height:38px"></div>' +
        '<div class="skeleton skeleton-line" style="width:52%;height:22px"></div>' +
        '<div class="skeleton skeleton-line" style="width:78%"></div>' +
      "</div>"
    );
  }
  function showSkeleton() {
    var body = qs("#accBody");
    if (!body) return;
    body.innerHTML =
      '<div class="stat-grid">' + skStat() + skStat() + skStat() + skStat() + skStat() + "</div>" +
      '<div class="skeleton sk-block" style="height:132px"></div>' +
      '<div class="acc-row">' +
        '<div class="skeleton sk-block" style="height:330px"></div>' +
        '<div class="skeleton sk-block" style="height:330px"></div>' +
      "</div>" +
      '<div class="skeleton sk-block" style="height:150px"></div>';
  }

  /* ---------- Statistik ---------- */
  function statCard(o) {
    var tag = o.goto ? "button" : "div";
    var attrs = o.goto ? ' type="button" class="stat stat-link" data-goto="' + o.goto + '"' : ' class="stat"';
    return (
      "<" + tag + attrs + ">" +
        '<span class="stat-ico ' + (o.tone || "") + '">' + icon(o.icon) + "</span>" +
        '<span class="stat-num">' + esc(o.value) + "</span>" +
        '<span class="stat-label">' + esc(o.label) + "</span>" +
        '<span class="stat-hint">' + esc(o.hint) + "</span>" +
      "</" + tag + ">"
    );
  }

  function renderStats(list) {
    var menunggu = list.filter(function (b) { return b.status === "Menunggu Konfirmasi"; });
    var aktif = list.filter(function (b) { return b.status === "Menunggu Konfirmasi" || b.status === "Disetujui"; });
    var mendatang = list.filter(function (b) {
      var n = daysUntil(b.checkin);
      return n !== null && n >= 0 && (b.status === "Disetujui" || b.status === "Menunggu Konfirmasi");
    });
    var unread = unreadCount();
    var chats = (D.conversations || []).length;

    return (
      '<div class="stat-grid">' +
        statCard({ icon: "clipboard", tone: "", value: String(aktif.length), label: "Pengajuan aktif", hint: "Menunggu konfirmasi & disetujui", goto: "bookings.html" }) +
        statCard({ icon: "clock", tone: "amber", value: String(menunggu.length), label: "Menunggu konfirmasi", hint: "Dalam review pemilik kos", goto: "bookings.html" }) +
        statCard({ icon: "calendar-check", tone: "blue", value: String(mendatang.length), label: "Check-in mendatang", hint: mendatang.length ? "Paling dekat " + RK.fmtDate(mendatang[0].checkin, { year: false }) : "Belum ada jadwal", goto: "bookings.html" }) +
        statCard({ icon: "heart", tone: "red", value: String(RK.favorites.count()), label: "Kos tersimpan", hint: "Masuk daftar favoritmu", goto: "favorites.html" }) +
        statCard({ icon: "message", tone: "violet", value: String(unread), label: "Chat belum dibaca", hint: chats ? chats + " percakapan dengan pemilik" : "Belum ada percakapan", goto: "chat.html" }) +
      "</div>"
    );
  }

  /* ---------- Check-in mendatang ---------- */
  function renderCheckin(list) {
    var b = upcoming(list);
    if (!b) {
      return (
        '<div class="panel"><div class="panel-head"><h2>Check-in mendatang</h2>' +
        '<a class="sec-more" href="bookings.html">Semua booking</a></div>' +
        '<div class="panel-body"><div class="empty compact">' +
          '<span class="empty-icon">' + icon("calendar-check") + "</span>" +
          "<h3>Belum ada check-in mendatang</h3>" +
          "<p>Pengajuan yang disetujui pemilik akan muncul di sini lengkap dengan hitung mundurnya.</p>" +
          '<a class="btn btn-outline" href="search.html">Cari kos dulu</a>' +
        "</div></div></div>"
      );
    }
    var d = new Date(b.checkin);
    var p = propOf(b.propertyId);
    return (
      '<div class="panel"><div class="panel-head"><div><h2>Check-in mendatang</h2>' +
        "<p>Jadwal masuk terdekat dari pengajuanmu.</p></div>" +
        '<a class="sec-more" href="bookings.html">Semua booking ' + icon("chevron-right", "icon-sm") + "</a></div>" +
      '<div class="panel-body">' +
        '<div class="checkin">' +
          '<div class="checkin-date"><span class="d">' + d.getDate() + '</span><span class="m">' +
            RK.MONTHS_SHORT[d.getMonth()] + " " + d.getFullYear() + "</span></div>" +
          '<div class="checkin-body">' +
            '<span class="eyebrow">Hitung mundur</span>' +
            "<h3 class=\"h4\">" + esc(propName(b.propertyId)) + "</h3>" +
            '<p class="meta">' + esc(b.roomName || "Kamar") + " · " + esc(durasi(b)) + " · " +
              esc(p ? p.district + ", " + p.city : "Lokasi belum tersedia") + "</p>" +
            '<div class="checkin-tags">' +
              '<span class="badge badge-amber badge-dot">' + esc(countdown(b.checkin)) + "</span>" +
              badge(b.status) +
              '<span class="badge">' + esc(RK.fmtDate(b.checkin, { weekday: true })) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="checkin-actions">' +
            '<button class="btn btn-primary" type="button" data-detail="' + esc(b.id) + '">' + icon("eye") + "Lihat Detail</button>" +
            '<a class="btn btn-outline" href="chat.html">' + icon("message") + "Hubungi Pemilik</a>" +
          "</div>" +
        "</div>" +
      "</div></div>"
    );
  }

  /* ---------- Tabel pengajuan ---------- */
  function tableRows(list) {
    var rows = list.slice(0, 6);
    if (!rows.length) {
      return (
        '<div class="empty compact">' +
          '<span class="empty-icon">' + icon("clipboard") + "</span>" +
          "<h3>Belum ada pengajuan</h3>" +
          "<p>Saat kamu mengajukan sewa, statusnya akan tampil di sini.</p>" +
          '<a class="btn btn-outline" href="search.html">Mulai cari kos</a>' +
        "</div>"
      );
    }
    return (
      '<div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>Kos</th><th>Kamar</th><th>Durasi</th><th>Check-in</th><th>Total</th><th>Status</th><th></th>" +
      "</tr></thead><tbody>" +
      rows.map(function (b) {
        return (
          "<tr>" +
            '<td><strong>' + esc(propName(b.propertyId)) + "</strong><br>" +
              '<span class="xxs muted">' + esc(b.id) + "</span></td>" +
            "<td>" + esc(b.roomName || "—") + "</td>" +
            "<td>" + esc(durasi(b)) + "</td>" +
            "<td>" + esc(RK.fmtDate(b.checkin)) + "</td>" +
            '<td class="tnum"><strong>' + esc(RK.rupiah(b.total)) + "</strong></td>" +
            "<td>" + badge(b.status) + "</td>" +
            '<td><div class="actions">' +
              '<button class="btn btn-outline btn-sm" type="button" data-detail="' + esc(b.id) + '">Detail</button>' +
            "</div></td>" +
          "</tr>"
        );
      }).join("") +
      "</tbody></table></div>"
    );
  }

  function renderTablePanel(list) {
    return (
      '<section class="panel">' +
        '<div class="panel-head"><div><h2>Pengajuan terbaru</h2>' +
          "<p>" + RK.plural(list.length, "pengajuan", "pengajuan") + " tercatat di akun ini.</p></div>" +
          '<div class="row gap-2">' +
            '<button class="btn btn-ghost btn-sm" type="button" id="bkReload">' + icon("refresh", "icon-sm") + "Muat ulang</button>" +
            '<a class="sec-more" href="bookings.html">Lihat semua ' + icon("chevron-right", "icon-sm") + "</a>" +
          "</div>" +
        "</div>" +
        '<div id="bkTable">' + tableRows(list) + "</div>" +
      "</section>"
    );
  }

  /* ---------- Percakapan ---------- */
  function renderChatPanel() {
    var list = D.conversations || [];
    var body;
    if (!list.length) {
      body =
        '<div class="empty compact">' +
          '<span class="empty-icon">' + icon("message") + "</span>" +
          "<h3>Belum ada percakapan</h3>" +
          "<p>Chat dengan pemilik kos akan tampil di sini.</p>" +
          '<a class="btn btn-outline" href="search.html">Cari kos</a>' +
        "</div>";
    } else {
      body = '<div class="chat-list">' + list.map(function (c) {
        var last = c.messages && c.messages.length ? c.messages[c.messages.length - 1] : null;
        var p = propOf(c.propertyId);
        return (
          '<a class="chat-row" href="chat.html">' +
            '<span class="avatar avatar-soft">' + esc(c.ownerInitials || RK.initials(c.ownerName)) + "</span>" +
            '<span class="chat-main">' +
              '<span class="chat-name">' + esc(c.ownerName) +
                (c.online ? '<span class="dot" title="Online"></span>' : "") + "</span>" +
              '<span class="chat-last">' + esc((p ? p.name + " · " : "") + (last ? last.text : "Belum ada pesan")) + "</span>" +
            "</span>" +
            '<span class="chat-side">' +
              '<span class="chat-time">' + esc(RK.relativeTime(c.updated)) + "</span>" +
              (c.unread ? '<span class="badge badge-green">' + c.unread + " baru</span>" : "") +
            "</span>" +
          "</a>"
        );
      }).join("") + "</div>";
    }
    return (
      '<section class="panel">' +
        '<div class="panel-head"><div><h2>Percakapan terakhir</h2>' +
          "<p>" + (unreadCount() ? unreadCount() + " pesan belum dibaca" : "Semua pesan sudah dibaca") + "</p></div>" +
          '<a class="sec-more" href="chat.html">Buka chat ' + icon("chevron-right", "icon-sm") + "</a>" +
        "</div>" + body +
      "</section>"
    );
  }

  /* ---------- Rekomendasi Untukmu (content-based, js/ml-recommend.js) ---------- */
  function recoCardHtml(item) {
    var p = item.prop;
    var chips = (item.alasan || []).map(function (a) {
      return '<span class="reco-chip">' + icon("check", "icon-sm") + esc(a) + "</span>";
    }).join("");
    return (
      '<article class="prop-card reco-card" data-reco="' + esc(p.id) + '" data-skor="' + item.skor + '">' +
        '<div class="prop-media">' +
          '<a href="property.html?id=' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' +
          "</a>" +
          '<span class="reco-score">Cocok ' + item.skor + "%</span>" +
        "</div>" +
        '<div class="prop-body">' +
          '<div class="prop-top"><span class="prop-cat">' + esc(p.category) + "</span>" +
            RK.ratingBadge(p.rating, p.reviews) + "</div>" +
          '<a href="property.html?id=' + esc(p.id) + '"><h3 class="prop-name clamp-2">' + esc(p.name) + "</h3></a>" +
          '<p class="prop-loc">' + icon("map-pin") + esc(p.district) + ", " + esc(p.city) + "</p>" +
          '<div class="reco-chips">' + chips + "</div>" +
          '<div class="prop-foot"><div>' +
            '<span class="label">Mulai dari</span><br>' + RK.priceDisplay(p.price, { large: true }) +
          "</div>" +
          '<a class="btn btn-primary btn-sm" href="property.html?id=' + esc(p.id) + '">Lihat</a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderReco() {
    var items = [];
    if (window.RK_RECOMMEND && typeof RK_RECOMMEND.recommend === "function") {
      /* Preferensi dibaca dari penyimpanan settings (rk_pref); kalau belum ada,
         memakai default budget Rp500rb–2jt tanpa pilihan kampus. */
      items = RK_RECOMMEND.recommend(null, 4);
    }

    var grid, sub;
    if (items.length) {
      grid = '<div class="grid grid-4">' + items.map(recoCardHtml).join("") + "</div>";
      sub = "Dipilih dari preferensi budget, kampus, rating, kategori, dan fasilitasmu.";
    } else {
      grid = '<div class="empty compact"><span class="empty-icon">' + icon("search") +
        "</span><h3>Belum ada rekomendasi</h3><p>Simpan kos favoritmu agar muncul di sini.</p>" +
        '<a class="btn btn-outline" href="search.html">Cari kos</a></div>';
      sub = "Kos tersimpanmu dilengkapi pilihan lain yang mirip.";
    }

    return (
      '<section class="panel" id="recoSection">' +
        '<div class="panel-head"><div><h2>Rekomendasi Untukmu</h2>' +
          "<p>" + sub + "</p></div>" +
          '<a class="sec-more" href="search.html">Semua kos ' + icon("chevron-right", "icon-sm") + "</a>" +
        "</div>" +
        '<div class="panel-body">' + grid + "</div>" +
      "</section>"
    );
  }

  /* ---------- Modal detail booking ---------- */
  function openDetail(id) {
    var b = allBookings().filter(function (x) { return x.id === id; })[0];
    if (!b) {
      RK.toast({ type: "error", title: "Booking tidak ditemukan", message: "Data mungkin sudah diperbarui.", icon: "alert" });
      return;
    }
    var p = propOf(b.propertyId);
    var rows = [
      ["Kode booking", '<span class="bk-id">' + esc(b.id) + "</span>"],
      ["Status", badge(b.status)],
      ["Kos", esc(propName(b.propertyId))],
      ["Kamar", esc(b.roomName || "—")],
      ["Durasi sewa", esc(durasi(b))],
      ["Tanggal check-in", esc(RK.fmtDate(b.checkin, { weekday: true }))],
      ["Total", '<span class="tnum">' + esc(RK.rupiah(b.total)) + "</span>"],
      ["Diajukan pada", esc(RK.fmtDate(b.createdAt, { weekday: true, time: true }))]
    ];
    RK.modal.open({
      title: "Detail booking",
      subtitle: "Pengajuan sewa · " + b.id,
      size: "lg",
      body:
        '<div class="modal-prop">' +
          '<img src="' + esc(propImg(b.propertyId)) + '" alt="">' +
          "<div><h4>" + esc(propName(b.propertyId)) + "</h4>" +
          "<p>" + esc(p ? p.address : "Alamat tidak tersedia") + "</p></div>" +
        "</div>" +
        '<div class="dl">' + rows.map(function (r) {
          return '<div class="dl-row"><span>' + r[0] + "</span><strong>" + r[1] + "</strong></div>";
        }).join("") + "</div>" +
        '<div class="sim-note">' + icon("info") +
          "<span><strong>Pembayaran.</strong> Nominal, konfirmasi pemilik, dan proses pembayaran di halaman ini hanyalah tiruan. Tidak ada tagihan nyata yang dibuat.</span>" +
        "</div>",
      footer:
        '<button class="btn btn-outline" type="button" data-foot-close>Tutup</button>' +
        '<a class="btn btn-primary" href="chat.html">' + icon("message") + "Hubungi Pemilik</a>",
      onMount: function (root) {
        var closeBtn = RK.qs("[data-foot-close]", root);
        if (closeBtn) closeBtn.addEventListener("click", RK.modal.close);
      }
    });
  }

  /* ---------- Render ---------- */
  function render() {
    var body = qs("#accBody");
    if (!body) return;
    var list = allBookings();
    body.innerHTML =
      renderStats(list) +
      '<div class="acc-row">' + renderCheckin(list) + renderChatPanel() + "</div>" +
      renderTablePanel(list) +
      renderReco();
  }

  function bind() {
    var body = qs("#accBody");
    if (!body) return;
    body.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var det = target.closest("[data-detail]");
      if (det) { openDetail(det.getAttribute("data-detail")); return; }
      var go = target.closest("[data-goto]");
      if (go) { location.href = go.getAttribute("data-goto"); return; }
      var reload = target.closest("#bkReload");
      if (reload) {
        RK.withLoading(reload, 700, function () {
          render();
          RK.toast({ type: "info", title: "Data diperbarui", message: "Ringkasan booking dimuat ulang dari penyimpanan lokal.", icon: "refresh" });
        });
      }
    });
  }

  /* ---------- Boot ---------- */
  function init() {
    renderHead();
    if (!RK.user.isLoggedIn()) {
      var slot = qs("#lockedSlot");
      if (slot) { slot.innerHTML = lockedHtml(); slot.classList.remove("hidden"); }
      var acc = qs("#accBody");
      if (acc) acc.classList.add("hidden");
      return;
    }
    bind();
    showSkeleton();
    setTimeout(render, 320);
  }

  init();
})();
