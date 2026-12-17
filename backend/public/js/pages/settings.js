/* ==========================================================================
   KosKito — Halaman pengaturan akun penyewa
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon, esc = RK.esc, qs = RK.qs;

  var DEFAULT_NOTIF = { booking: true, chat: true, promo: false, payment: true };
  var NOTIF_ROWS = [
    { key: "booking", title: "Email pengajuan sewa", desc: "Kabar status pengajuan dan konfirmasi pemilik dikirim ke emailmu." },
    { key: "chat", title: "Chat baru", desc: "Notifikasi saat pemilik kos membalas pesanmu." },
    { key: "promo", title: "Promo & penawaran", desc: "Diskon dan promo kos pilihan, paling sering dua kali sebulan." },
    { key: "payment", title: "Pengingat pembayaran", desc: "Pengingat jatuh tempo sewa sebelum tanggal 5 setiap bulan." }
  ];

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
          '<span class="eyebrow">Pengaturan akun</span>' +
          '<h1 class="h2">Profil & preferensi, ' + esc(name.split(" ")[0]) + "</h1>" +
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

  function renderRoleLine() {
    var host = qs("#roleLine");
    if (!host) return;
    var u = RK.user.get();
    if (!u) { host.innerHTML = ""; return; }
    var role = u.role === "owner" ? "Pemilik Kos" : "Pencari Kos";
    host.innerHTML =
      '<span class="badge badge-green">' + icon("user", "icon-sm") + esc(role) + "</span>" +
      "<span>Bergabung sejak ini dibuat · tersimpan lokal di peramban.</span>";
  }

  /* ---------- Panel "perlu masuk" ---------- */
  function lockedHtml() {
    return (
      '<div class="panel locked"><div class="empty">' +
        '<span class="empty-icon">' + icon("lock") + "</span>" +
        "<h3>Masuk untuk melihat datamu</h3>" +
        "<p>Profil, keamanan, notifikasi, dan preferensi pencarian hanya bisa diubah setelah kamu masuk ke akun KosKito.</p>" +
        '<div class="row gap-3 center wrap" style="margin-top:18px">' +
          '<a class="btn btn-primary" href="login.html">' + icon("user") + "Masuk</a>" +
          '<a class="btn btn-outline" href="register.html">Daftar Akun</a>' +
        "</div>" +
      "</div></div>"
    );
  }

  function lockNow() {
    renderHead();
    var slot = qs("#lockedSlot");
    if (slot) { slot.innerHTML = lockedHtml(); slot.classList.remove("hidden"); }
    var acc = qs("#accBody");
    if (acc) acc.classList.add("hidden");
    if (slot && slot.scrollIntoView) slot.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- Validasi ---------- */
  function setError(name, msg) {
    var err = qs('[data-err="' + name + '"]');
    var input = qs("#profileForm [name='" + name + "']") || qs("#" + ({
      name: "pfName", email: "pfEmail", phone: "pfPhone", city: "pfCity", bio: "pfBio",
      pw: "pwNew", pwConfirm: "pwConfirm", budget: "prefMin"
    }[name] || "pfName"));
    if (err) {
      err.textContent = msg || "";
      err.classList.toggle("hidden", !msg);
    }
    if (input && input.classList) input.classList.toggle("is-error", !!msg);
    return !msg;
  }
  function clearErrors() {
    RK.qsa(".field-error").forEach(function (e) { e.classList.add("hidden"); e.textContent = ""; });
    RK.qsa(".is-error").forEach(function (e) { e.classList.remove("is-error"); });
  }

  function validateProfile() {
    clearErrors();
    var ok = true;
    var name = qs("#pfName").value.trim();
    var email = qs("#pfEmail").value.trim();
    var phone = qs("#pfPhone").value.replace(/[\s-]/g, "");
    var city = qs("#pfCity").value;
    var bio = qs("#pfBio").value.trim();

    if (name.length < 2) { setError("name", "Nama minimal 2 karakter."); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Format email belum benar."); ok = false; }
    if (!/^(0\d{8,12}|\+62\d{8,12})$/.test(phone)) { setError("phone", "Nomor HP contoh: 081234567890."); ok = false; }
    if (!city) { setError("city", "Pilih kota domisili."); ok = false; }
    if (bio.length > 200) { setError("bio", "Bio maksimal 200 karakter."); ok = false; }
    if (!ok) {
      var first = qs(".is-error");
      if (first && first.focus) first.focus();
      RK.toast({ type: "error", title: "Periksa lagi data profil", message: "Ada isian yang belum sesuai format.", icon: "alert" });
    }
    return ok;
  }

  /* ---------- Profil ---------- */
  function fillProfile() {
    var u = RK.user.get() || {};
    qs("#pfName").value = u.name || "";
    qs("#pfEmail").value = u.email || "";
    qs("#pfPhone").value = u.phone || "";
    qs("#pfCity").value = u.city || "";
    qs("#pfBio").value = u.bio || "";
    updateCounter();
  }

  function updateCounter() {
    var bio = qs("#pfBio");
    var c = qs("#pfCounter");
    if (!bio || !c) return;
    c.textContent = bio.value.length + " / 200";
    c.classList.toggle("red", bio.value.length > 200);
  }

  function initProfile() {
    var sel = qs("#pfCity");
    if (sel) {
      D.cities.forEach(function (c) {
        var o = document.createElement("option");
        o.value = c.name;
        o.textContent = c.name;
        sel.appendChild(o);
      });
    }
    fillProfile();

    var form = qs("#profileForm");
    if (!form) return;
    form.addEventListener("input", function (e) {
      if (e.target.id === "pfBio") updateCounter();
      var n = e.target.name;
      if (n) setError(n, "");
    });
    form.addEventListener("reset", function () {
      setTimeout(function () { fillProfile(); clearErrors(); RK.toast({ type: "info", title: "Perubahan dibatalkan", message: "Formulir dikembalikan ke data tersimpan.", icon: "refresh", duration: 2400 }); }, 0);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateProfile()) return;
      var btn = qs("#pfSave");
      RK.withLoading(btn, 900, function () {
        var u = Object.assign({}, RK.user.get() || {}, {
          name: qs("#pfName").value.trim(),
          email: qs("#pfEmail").value.trim(),
          phone: qs("#pfPhone").value.replace(/[\s-]/g, ""),
          city: qs("#pfCity").value,
          bio: qs("#pfBio").value.trim()
        });
        RK.user.set(u);
        renderHead();
        renderRoleLine();
        RK.toast({ title: "Profil tersimpan", message: "Data profilmu berhasil diperbarui.", icon: "check-circle" });
      });
    });
  }

  /* ---------- Keamanan ---------- */
  function pwScore(pw) {
    if (!pw) return 0;
    var s = 0;
    if (pw.length >= 8) s++;
    if (pw.length >= 12) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    if (pw.length < 8) return Math.min(s, 1);
    if (s <= 2) return 2;
    if (s === 3) return 3;
    return 4;
  }
  function updateStrength() {
    var pw = qs("#pwNew").value;
    var n = pwScore(pw);
    var labels = ["Belum diisi", "Sangat lemah", "Lemah", "Cukup", "Kuat"];
    var colors = ["var(--surface-3)", "var(--red-600)", "var(--amber-500)", "var(--green-500)", "var(--green-600)"];
    var bar = qs("#pwBar"), txt = qs("#pwStrength");
    bar.style.width = (n * 25) + "%";
    bar.style.background = colors[n];
    txt.textContent = labels[n];
    txt.style.color = n === 0 ? "var(--muted)" : colors[n];
  }

  function initSecurity() {
    var pw = qs("#pwNew");
    if (!pw) return;
    pw.addEventListener("input", function () { updateStrength(); setError("pw", ""); });
    qs("#pwConfirm").addEventListener("input", function () { setError("pwConfirm", ""); });

    var toggle = qs("#pwToggle");
    toggle.addEventListener("click", function () {
      var show = pw.type === "password";
      pw.type = show ? "text" : "password";
      toggle.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
      toggle.innerHTML = show
        ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.9 5.9A9.7 9.7 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17.4 17.4 0 0 1-3.4 4.2M6.6 7.6A16.9 16.9 0 0 0 2.5 12S6 18.2 12 18.2c1.4 0 2.7-.3 3.8-.8"/><path d="M9.9 9.9a3.1 3.1 0 0 0 4.3 4.3"/><path d="m3.5 3.5 17 17"/></svg>'
        : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>';
    });

    qs("#passForm").addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors();
      var val = pw.value;
      var confirm = qs("#pwConfirm").value;
      var ok = true;
      if (val.length < 8) { setError("pw", "Kata sandi minimal 8 karakter."); ok = false; }
      else if (pwScore(val) < 3) { setError("pw", "Terlalu lemah — tambahkan angka dan huruf kapital."); ok = false; }
      if (!confirm) { setError("pwConfirm", "Ulangi kata sandimu."); ok = false; }
      else if (val !== confirm) { setError("pwConfirm", "Kata sandi tidak sama."); ok = false; }
      if (!ok) {
        RK.toast({ type: "error", title: "Kata sandi belum bisa disimpan", message: "Periksa isian keamanan di atas.", icon: "alert" });
        return;
      }
      RK.withLoading(qs("#pwSave"), 900, function () {
        RK.store.set("rk_pw_changed", new Date().toISOString());
        pw.value = "";
        qs("#pwConfirm").value = "";
        updateStrength();
        RK.toast({ title: "Kata sandi diperbarui", message: "Perubahan tersimpan secara lokal.", icon: "shield-check" });
      });
    });
    updateStrength();
  }

  /* ---------- Notifikasi ---------- */
  function loadNotif() {
    return Object.assign({}, DEFAULT_NOTIF, RK.store.get("rk_notif", {}));
  }

  function initNotif() {
    var host = qs("#notifRows");
    if (!host) return;
    var val = loadNotif();
    host.innerHTML = NOTIF_ROWS.map(function (r) {
      return (
        '<div class="switch-row">' +
          "<div><strong>" + esc(r.title) + "</strong><p>" + esc(r.desc) + "</p></div>" +
          '<label class="switch">' +
            '<input type="checkbox" data-notif="' + r.key + '"' + (val[r.key] ? " checked" : "") + ' aria-label="' + esc(r.title) + '">' +
            '<span class="track"></span>' +
          "</label>" +
        "</div>"
      );
    }).join("");

    host.addEventListener("change", function (e) {
      var input = e.target;
      if (!input || !input.dataset || !input.dataset.notif) return;
      var current = loadNotif();
      current[input.dataset.notif] = input.checked;
      RK.store.set("rk_notif", current);
      var row = input.closest(".switch-row");
      var label = row ? row.querySelector("strong") : null;
      RK.toast({
        type: "info",
        title: input.checked ? "Notifikasi diaktifkan" : "Notifikasi dimatikan",
        message: (label ? label.textContent : "Preferensi") + " tersimpan di perangkat ini.",
        icon: "bell",
        duration: 2400
      });
    });
  }

  /* ---------- Preferensi ---------- */
  function loadPref() {
    return Object.assign({ cities: [], min: "", max: "" }, RK.store.get("rk_pref", {}));
  }

  function initPref() {
    var host = qs("#prefCities");
    if (!host) return;
    var pref = loadPref();
    host.innerHTML = D.cities.map(function (c) {
      var active = pref.cities.indexOf(c.name) > -1;
      return '<button class="chip' + (active ? " active" : "") + '" type="button" data-city="' + esc(c.name) + '" aria-pressed="' + active + '">' +
        icon("map-pin", "icon-sm") + esc(c.name) + "</button>";
    }).join("");
    qs("#prefMin").value = pref.min || "";
    qs("#prefMax").value = pref.max || "";

    host.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest("[data-city]") : null;
      if (!chip) return;
      var on = chip.classList.toggle("active");
      chip.setAttribute("aria-pressed", on);
    });

    qs("#prefForm").addEventListener("submit", function (e) {
      e.preventDefault();
      setError("budget", "");
      var min = qs("#prefMin").value, max = qs("#prefMax").value;
      if (min && max && Number(min) > Number(max)) {
        setError("budget", "Budget minimum tidak boleh melebihi maksimum.");
        RK.toast({ type: "error", title: "Rentang budget tidak valid", message: "Periksa kembali angka minimum dan maksimum.", icon: "alert" });
        return;
      }
      var cities = RK.qsa("#prefCities .chip.active").map(function (c) { return c.getAttribute("data-city"); });
      RK.withLoading(qs("#prefSave"), 700, function () {
        RK.store.set("rk_pref", { cities: cities, min: min, max: max });
        RK.toast({
          title: "Preferensi tersimpan",
          message: (cities.length ? cities.length + " kota favorit" : "Belum ada kota favorit") +
            (min || max ? " · budget " + RK.rupiahShort(min || 0) + "–" + RK.rupiahShort(max || 0) : "") + ".",
          icon: "sliders"
        });
      });
    });
  }

  /* ---------- Zona berisiko ---------- */
  function initDanger() {
    var leave = qs("#leaveRole");
    if (leave) {
      leave.addEventListener("click", function () {
        RK.confirm({
          title: "Keluar dari peran ini?",
          message: "Sesi purwarapamu sebagai pencari kos akan dihentikan. Booking dan favorit tetap tersimpan di peramban ini, dan kamu bisa masuk kembali kapan saja.",
          confirmText: "Keluar dari peran",
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          RK.user.clear();
          RK.toast({ type: "info", title: "Berhasil keluar dari peran", message: "Masuk kembali untuk melanjutkan.", icon: "log-out" });
          lockNow();
        });
      });
    }

    var del = qs("#deleteAccount");
    if (del) {
      del.addEventListener("click", function () {
        RK.confirm({
          title: "Hapus akun?",
          message: "Profil, favorit, booking, dan preferensi lokal akan dihapus dari peramban ini. Ini hanya disimpan di perangkat. Tidak ada data nyata yang dikirim atau dihapus dari server mana pun.",
          confirmText: "Ya, hapus",
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          ["rk_user", "rk_fav", "rk_bookings", "rk_notif", "rk_pref", "rk_pw_changed"].forEach(function (k) { RK.store.del(k); });
          RK.renderHeader();
          RK.toast({ title: "Akun dihapus", message: "Semua data lokal dibersihkan dari peramban ini.", icon: "trash" });
          lockNow();
        });
      });
    }
  }

  /* ---------- Boot ---------- */
  function init() {
    renderHead();
    if (!RK.user.isLoggedIn()) { lockNow(); return; }
    renderRoleLine();
    initProfile();
    initSecurity();
    initNotif();
    initPref();
    initDanger();
  }

  init();
})();
