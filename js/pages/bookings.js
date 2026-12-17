/* ==========================================================================
   KosKito — Halaman booking penyewa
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
  var STATUSES = ["Menunggu Konfirmasi", "Disetujui", "Ditolak", "Dibatalkan", "Selesai"];
  var CANCELABLE = ["Menunggu Konfirmasi", "Disetujui"];

  var state = { filter: "Semua", sort: "new", q: "" };

  /* ---------- helpers ---------- */
  function badge(status) {
    return '<span class="badge ' + (STATUS_BADGE[status] || "") + '">' + esc(status) + "</span>";
  }
  function propOf(id) { return D.byId(id) || null; }
  function propName(id) { var p = propOf(id); return p ? p.name : "Kos tanpa nama"; }
  function propImg(id) { var p = propOf(id); return p ? p.images[0] : ""; }

  function durasi(b) {
    if (b.months) return b.months + " bulan";
    var p = D.periodOf ? D.periodOf(b.period) : null;
    return p ? p.label : "—";
  }
  function periodLabel(b) {
    var p = D.periodOf ? D.periodOf(b.period) : null;
    return p ? p.label : "Bulanan";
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
    if (n === null) return "—";
    if (n < 0) return "Sudah lewat";
    if (n === 0) return "Hari ini";
    if (n === 1) return "Besok";
    return n + " hari lagi";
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
    return out;
  }

  function saveList(list) { RK.store.set("rk_bookings", list); }

  function patchBooking(id, patch) {
    var list = allBookings();
    list.forEach(function (b) {
      if (b.id === id) Object.keys(patch).forEach(function (k) { b[k] = patch[k]; });
    });
    saveList(list);
    return list;
  }

  function counts() {
    var list = allBookings();
    var c = { "Semua": list.length };
    STATUSES.forEach(function (s) {
      c[s] = list.filter(function (b) { return b.status === s; }).length;
    });
    return c;
  }

  function visible() {
    var list = allBookings();
    if (state.filter !== "Semua") {
      list = list.filter(function (b) { return b.status === state.filter; });
    }
    var q = state.q.trim().toLowerCase();
    if (q) {
      list = list.filter(function (b) {
        return propName(b.propertyId).toLowerCase().indexOf(q) > -1 ||
          String(b.roomName || "").toLowerCase().indexOf(q) > -1 ||
          String(b.id).toLowerCase().indexOf(q) > -1;
      });
    }
    list.sort(function (a, b) {
      var da = new Date(a.createdAt || 0).getTime();
      var db = new Date(b.createdAt || 0).getTime();
      return state.sort === "old" ? da - db : db - da;
    });
    return list;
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
          '<span class="eyebrow">Booking saya</span>' +
          '<h1 class="h2">Pengajuan sewa, ' + esc(name.split(" ")[0]) + "</h1>" +
          '<div class="acc-sub">' +
            "<span>" + icon("calendar", "icon-sm") + esc(RK.fmtDate(new Date(), { weekday: true })) + "</span>" +
            '<span class="badge ' + (u ? "badge-green" : "") + '">' + esc(u ? role : "Belum masuk") + "</span>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="acc-cta">' +
        '<a class="btn btn-primary" href="search.html">' + icon("search") + "Cari Kos</a>" +
        '<a class="btn btn-outline" href="dashboard.html">' + icon("grid") + "Ringkasan</a>" +
      "</div>";
  }

  /* ---------- Panel "perlu masuk" ---------- */
  function lockedHtml() {
    return (
      '<div class="panel locked"><div class="empty">' +
        '<span class="empty-icon">' + icon("lock") + "</span>" +
        "<h3>Masuk untuk melihat datamu</h3>" +
        "<p>Daftar pengajuan sewa, status konfirmasi, dan riwayat booking kamu ada di dalam akun. Masuk dulu untuk membukanya.</p>" +
        '<div class="row gap-3 center wrap" style="margin-top:18px">' +
          '<a class="btn btn-primary" href="login.html">' + icon("user") + "Masuk</a>" +
          '<a class="btn btn-outline" href="register.html">Daftar Akun</a>' +
        "</div>" +
      "</div></div>"
    );
  }

  /* ---------- Tabs ---------- */
  function renderTabs() {
    var host = qs("#bkTabs");
    if (!host) return;
    var c = counts();
    var tabs = ["Semua"].concat(STATUSES);
    host.innerHTML = tabs.map(function (t) {
      return (
        '<button class="underline-tab' + (state.filter === t ? " active" : "") + '" type="button" role="tab" ' +
        'aria-selected="' + (state.filter === t) + '" data-filter="' + esc(t) + '">' +
        esc(t) + ' <span class="cnt">' + (c[t] || 0) + "</span></button>"
      );
    }).join("");
  }

  /* ---------- Kartu booking ---------- */
  function cardHtml(b) {
    var p = propOf(b.propertyId);
    var upcomingTag = daysUntil(b.checkin) !== null && daysUntil(b.checkin) >= 0 &&
      (b.status === "Disetujui" || b.status === "Menunggu Konfirmasi");
    return (
      '<article class="bk-card" data-card="' + esc(b.id) + '">' +
        '<img class="bk-thumb" src="' + esc(propImg(b.propertyId)) + '" alt="' + esc(propName(b.propertyId)) + '" loading="lazy" decoding="async">' +
        '<div class="bk-info">' +
          '<div class="bk-title">' +
            "<h3>" + esc(propName(b.propertyId)) + "</h3>" +
            badge(b.status) +
            '<span class="bk-id">' + esc(b.id) + "</span>" +
          "</div>" +
          '<div class="bk-facts">' +
            "<span>" + icon("bed", "icon-sm") + "Kamar <b>" + esc(b.roomName || "—") + "</b></span>" +
            "<span>" + icon("calendar", "icon-sm") + "Durasi <b>" + esc(durasi(b)) + "</b></span>" +
            "<span>" + icon("calendar-check", "icon-sm") + "Check-in <b>" + esc(RK.fmtDate(b.checkin)) + "</b>" +
              (upcomingTag ? " · " + esc(countdown(b.checkin)) : "") + "</span>" +
            "<span>" + icon("clock", "icon-sm") + "Diajukan " + esc(RK.relativeTime(b.createdAt)) + "</span>" +
          "</div>" +
          '<div class="bk-total">' + esc(RK.rupiah(b.total)) + ' <span>/ total</span></div>' +
        "</div>" +
        '<div class="bk-side">' +
          '<div class="bk-actions">' +
            '<button class="btn btn-outline btn-sm" type="button" data-act="detail" data-id="' + esc(b.id) + '">' + icon("eye", "icon-sm") + "Lihat Detail</button>" +
            (CANCELABLE.indexOf(b.status) > -1
              ? '<button class="btn btn-ghost btn-sm" type="button" data-act="cancel" data-id="' + esc(b.id) + '">' + icon("x-circle", "icon-sm") + "Batalkan</button>"
              : "") +
            '<a class="btn btn-soft btn-sm" href="chat.html">' + icon("message", "icon-sm") + "Hubungi Pemilik</a>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function emptyHtml() {
    var title, desc, action;
    if (state.q) {
      title = "Tidak ada yang cocok";
      desc = "Tidak ada booking dengan kata kunci “" + state.q + "”. Coba kata kunci lain.";
      action = '<button class="btn btn-outline" type="button" data-act="reset">Reset pencarian</button>';
    } else if (state.filter === "Menunggu Konfirmasi") {
      title = "Tidak ada yang menunggu konfirmasi";
      desc = "Pengajuan baru akan muncul di sini sampai pemilik kos merespons.";
      action = '<button class="btn btn-outline" type="button" data-act="all">Lihat semua booking</button>';
    } else if (state.filter === "Dibatalkan") {
      title = "Tidak ada booking yang dibatalkan";
      desc = "Booking yang kamu batalkan akan tercatat di sini.";
      action = '<button class="btn btn-outline" type="button" data-act="all">Lihat semua booking</button>';
    } else {
      title = "Belum ada booking " + (state.filter === "Semua" ? "" : state.filter.toLowerCase());
      desc = "Setelah kamu mengajukan sewa, statusnya bisa dipantau dari halaman ini.";
      action = '<a class="btn btn-outline" href="search.html">Cari kos</a>';
    }
    return (
      '<div class="panel"><div class="empty">' +
        '<span class="empty-icon">' + icon("clipboard") + "</span>" +
        "<h3>" + esc(title) + "</h3><p>" + esc(desc) + "</p>" + action +
      "</div></div>"
    );
  }

  function renderList() {
    var host = qs("#bkList");
    if (!host) return;
    var list = visible();
    var total = allBookings().length;
    var countEl = qs("#bkCount");
    if (countEl) {
      countEl.textContent = list.length === total
        ? RK.plural(total, "booking", "booking") + " tercatat"
        : RK.plural(list.length, "booking", "booking") + " dari " + total + " ditampilkan";
    }
    host.innerHTML = list.length
      ? list.map(cardHtml).join("")
      : emptyHtml();
  }

  function renderAll() { renderTabs(); renderList(); }

  function showSkeleton() {
    var host = qs("#bkList");
    if (!host) return;
    var one =
      '<div class="bk-card" style="pointer-events:none">' +
        '<div class="skeleton bk-thumb"></div>' +
        '<div class="bk-info">' +
          '<div class="skeleton skeleton-line" style="width:46%;height:20px"></div>' +
          '<div class="skeleton skeleton-line" style="width:78%"></div>' +
          '<div class="skeleton skeleton-line" style="width:62%"></div>' +
        "</div>" +
        '<div class="bk-side"><div class="skeleton skeleton-line" style="width:96px;height:22px"></div>' +
        '<div class="skeleton sk-block" style="width:100%;height:36px"></div></div>' +
      "</div>";
    host.innerHTML = one + one;
  }

  /* ---------- Modal detail ---------- */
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
      ["Tipe sewa", esc(periodLabel(b)) + " · " + esc(durasi(b))],
      ["Tanggal check-in", esc(RK.fmtDate(b.checkin, { weekday: true }))],
      ["Hitung mundur", esc(countdown(b.checkin))],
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
        (CANCELABLE.indexOf(b.status) > -1
          ? '<button class="btn btn-danger" type="button" data-foot-cancel="' + esc(b.id) + '">' + icon("x-circle", "icon-sm") + "Batalkan booking</button>"
          : '<a class="btn btn-primary" href="chat.html">' + icon("message") + "Hubungi Pemilik</a>"),
      onMount: function (root) {
        var closeBtn = RK.qs("[data-foot-close]", root);
        if (closeBtn) closeBtn.addEventListener("click", RK.modal.close);
        var cancelBtn = RK.qs("[data-foot-cancel]", root);
        if (cancelBtn) {
          cancelBtn.addEventListener("click", function () {
            RK.modal.close();
            askCancel(cancelBtn.getAttribute("data-foot-cancel"));
          });
        }
      }
    });
  }

  /* ---------- Aksi ---------- */
  function askCancel(id) {
    var b = allBookings().filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    RK.confirm({
      title: "Batalkan pengajuan ini?",
      message: "Pengajuan " + b.id + " untuk " + propName(b.propertyId) + " akan berstatus “Dibatalkan”. Tindakan ini tidak menghubungi pemilik kos.",
      confirmText: "Ya, batalkan",
      danger: true
    }).then(function (ok) {
      if (!ok) {
        RK.toast({ type: "info", title: "Pengajuan tetap berjalan", message: "Tidak ada perubahan pada " + b.id + ".", icon: "info", duration: 2600 });
        return;
      }
      patchBooking(id, { status: "Dibatalkan", cancelledAt: new Date().toISOString() });
      renderAll();
      RK.toast({ title: "Booking dibatalkan", message: b.id + " berstatus Dibatalkan.", icon: "x-circle" });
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

    var tabs = qs("#bkTabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target.closest("[data-filter]") : null;
        if (!t) return;
        state.filter = t.getAttribute("data-filter");
        renderAll();
      });
    }

    var search = qs("#bkSearch");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value;
        renderList();
      });
    }

    var sort = qs("#bkSort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderList();
        RK.toast({ type: "info", title: "Urutan diubah", message: sort.value === "old" ? "Menampilkan booking terlama dulu." : "Menampilkan booking terbaru dulu.", icon: "list", duration: 2200 });
      });
    }

    var listHost = qs("#bkList");
    if (listHost) {
      listHost.addEventListener("click", function (e) {
        var el = e.target;
        if (!el || !el.closest) return;
        var act = el.closest("[data-act]");
        if (!act) return;
        var kind = act.getAttribute("data-act");
        if (kind === "detail") openDetail(act.getAttribute("data-id"));
        else if (kind === "cancel") askCancel(act.getAttribute("data-id"));
        else if (kind === "all") { state.filter = "Semua"; state.q = ""; var s = qs("#bkSearch"); if (s) s.value = ""; renderAll(); }
        else if (kind === "reset") { state.q = ""; var s2 = qs("#bkSearch"); if (s2) s2.value = ""; renderList(); }
      });
    }

    showSkeleton();
    setTimeout(renderAll, 320);
  }

  init();
})();
