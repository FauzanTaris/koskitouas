/* ==========================================================================
   KosKito — Pengajuan Sewa (multi-step booking)
   Langkah: 1 Pilih Kamar → 2 Durasi → 3 Check-in & Data → 4 Periksa → 5 Kirim
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;
  var esc = RK.esc;
  var qs = RK.qs;

  var STEPS = ["Pilih Kamar", "Pilih Durasi Sewa", "Tanggal Check-in", "Periksa Detail", "Kirim Pengajuan"];

  /* ---------------- Property dari URL ---------------- */
  var params = new URLSearchParams(location.search);
  var prop = D.byId(params.get("id")) || D.properties[0];
  var back = qs("#bkBack");
  if (back) back.href = "property.html?id=" + prop.id;

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var todayStr = RK.fmtDateInput(today);

  /* ---------------- State ---------------- */
  var state = {
    step: 1,
    roomId: null,
    periodId: "monthly",
    checkin: RK.fmtDateInput(RK.addDays(new Date(), 7)),
    nama: "",
    hp: "",
    email: "",
    catatan: "",
    agreed: false,
    done: false
  };
  var me = RK.user.get();
  if (me) { state.nama = me.name || ""; state.email = me.email || ""; }

  /* Pra-pilih dari halaman detail kos (?room, ?dur, ?checkin) */
  (function () {
    var qRoom = params.get("room");
    if (qRoom) {
      for (var i = 0; i < prop.rooms.length; i++) {
        if (prop.rooms[i].id === qRoom && prop.rooms[i].available > 0) { state.roomId = qRoom; break; }
      }
    }
    var qDur = params.get("dur");
    if (qDur) {
      for (var j = 0; j < D.periods.length; j++) if (D.periods[j].id === qDur) { state.periodId = qDur; break; }
    }
    var qIn = params.get("checkin");
    if (qIn && /^\d{4}-\d{2}-\d{2}$/.test(qIn)) {
      var d = new Date(qIn + "T00:00:00");
      if (!isNaN(d) && d.getTime() >= today.getTime()) state.checkin = qIn;
    }
  })();

  var attempted = false;   // sudah mencoba klik Lanjut di langkah ini?
  var submitted = null;    // booking tersimpan

  /* ---------------- Perhitungan ---------------- */
  function room() {
    if (!state.roomId) return null;
    for (var i = 0; i < prop.rooms.length; i++) if (prop.rooms[i].id === state.roomId) return prop.rooms[i];
    return null;
  }
  function period() { return D.periodOf(state.periodId); }
  function months() { return Math.max(1, Math.round(period().days / 30)); }
  function durationLabel() {
    var p = period();
    if (p.id === "daily") return "1 hari";
    if (p.id === "weekly") return "1 minggu";
    return months() + " bulan";
  }
  function rent() { var r = room(); return r ? D.rentPrice(r.price, state.periodId) : 0; }
  function serviceFee() { return Math.ceil(rent() * 0.025 / 5000) * 5000; }
  function deposit() { var r = room(); return r ? Math.round(r.price * 0.25 / 5000) * 5000 : 0; }
  function total() { return rent() + serviceFee() + deposit(); }
  function checkoutDate() {
    var d = checkinDate();
    if (!d) return null;
    return RK.addDays(d, period().days - 1);
  }
  function checkinDate() {
    if (!state.checkin) return null;
    var d = new Date(state.checkin + "T00:00:00");
    return isNaN(d) ? null : d;
  }

  /* ---------------- Validasi ---------------- */
  function dateValid() {
    var d = checkinDate();
    return !!state.checkin && !!d && d.getTime() >= today.getTime();
  }
  function namaValid() { return state.nama.trim().length >= 3; }
  function hpValid() { return /^[0-9+\-\s().]{9,18}$/.test(state.hp.trim()); }
  function emailValid() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.email.trim()); }

  function currentErrors() {
    var e = {};
    if (!dateValid()) {
      e.checkin = state.checkin
        ? "Tanggal check-in sudah lewat. Pilih tanggal hari ini atau setelahnya."
        : "Tanggal check-in wajib diisi.";
    }
    if (!namaValid()) e.nama = "Nama lengkap minimal 3 karakter.";
    if (!hpValid()) e.hp = "Masukkan nomor HP yang valid, contoh 081234567890.";
    if (!emailValid()) e.email = "Masukkan alamat email yang valid.";
    return e;
  }
  function stepValid(step) {
    switch (step) {
      case 1: return !!room();
      case 2: return !!state.periodId;
      case 3: return dateValid() && namaValid() && hpValid() && emailValid();
      case 4: return !!state.agreed;
      default: return true;
    }
  }

  /* ---------------- Stepper ---------------- */
  function renderStepper() {
    var html = STEPS.map(function (label, i) {
      var n = i + 1;
      var cls = state.done || n < state.step ? "done" : n === state.step ? "active" : "";
      var num = cls === "done" ? icon("check", "icon-sm") : String(n);
      return '<div class="step ' + cls + '"><span class="step-num">' + num + "</span>" +
        '<span class="step-label">' + label + "</span></div>";
    }).join("");
    qs("#bkStepper").innerHTML = '<div class="stepper">' + html + "</div>";
  }

  /* ---------------- Langkah 1: kamar ---------------- */
  function stepRoomHtml() {
    var cards = prop.rooms.map(function (r) {
      var full = r.available <= 0;
      var active = state.roomId === r.id;
      var avail = full
        ? '<span class="full-tag">' + icon("x", "icon-sm") + "Penuh</span>"
        : '<span class="availability ' + (r.available <= 2 ? "avail-low" : "avail-ok") + '">Sisa ' + r.available + " kamar</span>";
      var tags = "";
      tags += r.ac ? '<span class="badge badge-green">' + icon("snowflake") + "AC</span>"
                   : '<span class="badge">Tanpa AC</span>';
      tags += '<span class="badge">' + icon(r.bath === "Dalam" ? "droplet" : "shower") + "KM " + r.bath.toLowerCase() + "</span>";
      return '<label class="radio room-card' + (active ? " is-active" : "") + (full ? " is-full" : "") + '">' +
        '<input type="radio" name="bk-room" value="' + r.id + '"' +
          (active ? " checked" : "") + (full ? " disabled" : "") + '>' +
        '<span class="dot"></span>' +
        '<span class="room-main">' +
          '<span class="room-name">' + esc(r.name) + "</span>" +
          '<span class="room-meta">' +
            "<span>" + icon("maximize") + esc(r.size) + "</span>" +
            "<span>" + icon("bed") + esc(r.bed) + "</span>" +
            "<span>" + icon("door") + "Kamar mandi " + r.bath.toLowerCase() + "</span>" +
          "</span>" +
          '<span class="room-tags">' + tags + avail + "</span>" +
        "</span>" +
        '<span class="room-side">' +
          '<span class="price room-price">' + RK.rupiah(r.price) + ' <span class="per">/ bulan</span></span>' +
        "</span>" +
      "</label>";
    }).join("");

    return '<div class="step-head"><h2>Pilih tipe kamar</h2>' +
      "<p>Pilih kamar yang ingin kamu ajukan di " + esc(prop.name) + ". Kamar bertanda <strong>Penuh</strong> tidak dapat dipilih.</p></div>" +
      '<div class="room-list">' + cards + "</div>" +
      '<div class="notice notice-blue mt-5">' + icon("info") +
        "<span>Ketersediaan diperbarui secara berkala. Pengajuan tidak mengikat sampai pemilik kos mengonfirmasi.</span></div>";
  }

  /* ---------------- Langkah 2: durasi ---------------- */
  function durPriceHtml() {
    var r = room();
    if (!r) {
      return '<p class="sm muted">Pilih kamar pada langkah sebelumnya untuk melihat harga sewa.</p>';
    }
    var p = period();
    var monthly = D.rentPrice(r.price, "monthly");
    var perMonth = rent() / (p.days / 30);
    var diff = Math.round((1 - perMonth / monthly) * 100);
    var save = diff > 0
      ? '<span class="dur-save">' + icon("percent", "icon-sm") + "Hemat " + diff + "% dibanding harga bulanan</span>"
      : '<span class="dur-save">' + icon("info", "icon-sm") + "Tarif durasi pendek sedikit lebih tinggi dari tarif bulanan</span>";
    return '<div class="between">' +
        '<span class="sm">Harga sewa <strong>' + esc(p.label) + "</strong> · " + durationLabel() + "</span>" +
        '<span class="price price-lg">' + RK.rupiah(rent()) + "</span>" +
      "</div>" +
      '<p class="xs muted mt-2">Setara ' + RK.rupiah(Math.round(perMonth)) + " / bulan untuk " + esc(r.name) + ".</p>" +
      save;
  }

  function stepDurationHtml() {
    var chips = D.periods.map(function (p) {
      return '<button type="button" class="chip' + (state.periodId === p.id ? " active" : "") +
        '" data-period="' + p.id + '">' + esc(p.label) + "</button>";
    }).join("");
    return '<div class="step-head"><h2>Pilih durasi sewa</h2>' +
      "<p>Semakin panjang durasinya, semakin hemat harganya. Harga dihitung ulang secara langsung saat kamu memilih.</p></div>" +
      '<div class="dur-chips">' + chips + "</div>" +
      '<div class="dur-price" id="durPrice">' + durPriceHtml() + "</div>" +
      '<ul class="dur-note">' +
        "<li>" + icon("check-circle") + "<span>Harga sudah termasuk listrik, air, dan WiFi sesuai kebijakan kos.</span></li>" +
        "<li>" + icon("check-circle") + "<span>Biaya layanan dan deposit dihitung terpisah dan ditampilkan di ringkasan.</span></li>" +
        "<li>" + icon("check-circle") + "<span>Pembayaran hanya dilakukan setelah pemilik kos mengonfirmasi pengajuanmu.</span></li>" +
      "</ul>";
  }

  /* ---------------- Langkah 3: tanggal + data diri ---------------- */
  function errNode(key) {
    var msg = attempted ? currentErrors()[key] : null;
    return '<div class="field-error" data-err="' + key + '"' + (msg ? "" : " hidden") + ">" +
      (msg ? icon("alert", "icon-sm") + esc(msg) : "") + "</div>";
  }
  function inputCls(key) {
    var bad = attempted && currentErrors()[key];
    return "input" + (bad ? " is-error" : "");
  }

  function stepDateHtml() {
    return '<div class="step-head"><h2>Tanggal check-in & data penyewa</h2>' +
      "<p>Tentukan kapan kamu akan masuk, lalu lengkapi data diri pemohon.</p></div>" +
      '<div class="field-grid">' +
        '<div class="field span-2">' +
          '<label class="label" for="bkCheckin">Tanggal check-in <span class="req">*</span></label>' +
          '<input class="' + inputCls("checkin") + '" type="date" id="bkCheckin" data-field="checkin" value="' +
            esc(state.checkin) + '" min="' + todayStr + '">' +
          '<span class="date-hint">' + icon("calendar") + "Minimal hari ini (" + RK.fmtDate(today, { weekday: true }) + ")" + "</span>" +
          errNode("checkin") +
        "</div>" +
        '<div class="field">' +
          '<label class="label" for="bkNama">Nama lengkap <span class="req">*</span></label>' +
          '<input class="' + inputCls("nama") + '" type="text" id="bkNama" data-field="nama" placeholder="Contoh: Sinta Ramadhani" value="' + esc(state.nama) + '" autocomplete="name">' +
          errNode("nama") +
        "</div>" +
        '<div class="field">' +
          '<label class="label" for="bkHp">Nomor HP <span class="req">*</span></label>' +
          '<input class="' + inputCls("hp") + '" type="tel" id="bkHp" data-field="hp" placeholder="081234567890" value="' + esc(state.hp) + '" inputmode="tel" autocomplete="tel">' +
          errNode("hp") +
        "</div>" +
        '<div class="field span-2">' +
          '<label class="label" for="bkEmail">Email <span class="req">*</span></label>' +
          '<input class="' + inputCls("email") + '" type="email" id="bkEmail" data-field="email" placeholder="nama@email.com" value="' + esc(state.email) + '" autocomplete="email">' +
          errNode("email") +
        "</div>" +
        '<div class="field span-2">' +
          '<label class="label" for="bkCatatan">Catatan untuk pemilik kos</label>' +
          '<textarea class="textarea" id="bkCatatan" data-field="catatan" placeholder="Contoh: Mahasiswi UNSRI, butuh kamar mulai 1 Desember. Bisa survei akhir pekan.">' + esc(state.catatan) + "</textarea>" +
          '<span class="field-hint">Opsional · maksimal 300 karakter</span>' +
          '<div class="field-error" data-err="catatan" hidden></div>' +
        "</div>" +
      "</div>" +
      '<div class="sub-head"><span class="hi">' + icon("shield") + "</span>" +
        "<div><h3>Data kamu aman</h3><p>Data hanya digunakan untuk menghubungi pemilik kos terkait pengajuan ini.</p></div></div>";
  }

  /* ---------------- Langkah 4: periksa detail ---------------- */
  function row(k, v, editStep) {
    return '<div class="rv-row"><span>' + k + "</span>" +
      "<strong>" + v + (editStep
        ? ' <button type="button" class="link rv-edit" data-goto="' + editStep + '" style="margin-left:8px">Ubah</button>'
        : "") + "</strong></div>";
  }

  function stepReviewHtml() {
    var r = room(), p = period();
    var e = currentErrors();
    var catatan = state.catatan.trim() || "<span class='muted'>Tidak ada</span>";
    return '<div class="step-head"><h2>Periksa detail pengajuan</h2>' +
      "<p>Pastikan seluruh informasi di bawah sudah benar sebelum dikirim ke pemilik kos.</p></div>" +

      '<div class="rv-group">' +
        '<div class="rv-group-head">Kos &amp; kamar <button type="button" class="link rv-edit" data-goto="1">Ubah</button></div>' +
        row("Kos", esc(prop.name)) +
        row("Lokasi", esc(prop.district) + ", " + esc(prop.city)) +
        row("Tipe kamar", r ? esc(r.name) + " · " + esc(r.size) : "—") +
        row("Harga kamar", r ? RK.rupiah(r.price) + " / bulan" : "—") +
      "</div>" +

      '<div class="rv-group">' +
        '<div class="rv-group-head">Durasi &amp; check-in <button type="button" class="link rv-edit" data-goto="2">Ubah</button></div>' +
        row("Durasi sewa", esc(p.label) + " (" + durationLabel() + ")") +
        row("Check-in", state.checkin ? RK.fmtDate(state.checkin, { weekday: true }) : "—") +
        row("Perkiraan selesai", checkoutDate() ? RK.fmtDate(checkoutDate(), { weekday: true }) : "—") +
        row("Metode bayar", "Setelah konfirmasi pemilik") +
      "</div>" +

      '<div class="rv-group">' +
        '<div class="rv-group-head">Data penyewa <button type="button" class="link rv-edit" data-goto="3">Ubah</button></div>' +
        row("Nama", esc(state.nama) || "—") +
        row("Nomor HP", esc(state.hp) || "—") +
        row("Email", esc(state.email) || "—") +
        row("Catatan", catatan) +
      "</div>" +

      '<div class="rv-group">' +
        '<div class="rv-group-head">Rincian biaya</div>' +
        row("Sewa " + esc(p.label) + " · " + durationLabel(), r ? RK.rupiah(rent()) : "—") +
        row("Biaya layanan (2,5%)", r ? RK.rupiah(serviceFee()) : "—") +
        row("Deposit keamanan (dikembalikan)", r ? RK.rupiah(deposit()) : "—") +
        '<div class="rv-row total"><span>Total tagihan awal</span><strong>' + (r ? RK.rupiah(total()) : "—") + "</strong></div>" +
      "</div>" +

      '<label class="rv-agree"><input type="checkbox" id="bkAgree"' + (state.agreed ? " checked" : "") + ">" +
        '<span class="box"></span>' +
        "<span>Saya menyatakan data di atas benar dan memahami bahwa pengajuan ini bagian dari KosKito — tidak ada transaksi nyata yang diproses.</span></label>" +
      (attempted && !state.agreed
        ? '<div class="field-error mt-3">' + icon("alert", "icon-sm") + "Centang persetujuan untuk melanjutkan.</div>"
        : "");
  }

  /* ---------------- Langkah 5: kirim ---------------- */
  function stepSubmitHtml() {
    var r = room(), p = period();
    return '<div class="submit-box">' +
      '<span class="sic">' + icon("send") + "</span>" +
      "<h2>Kirim pengajuan sewa</h2>" +
      "<p>Pengajuan akan diteruskan ke " + esc(prop.owner.name) + ". Kamu akan menerima notifikasi saat pemilik kos merespons.</p>" +
      '<div class="submit-recap">' +
        "<div><span>Kamar</span><strong>" + (r ? esc(r.name) : "—") + "</strong></div>" +
        "<div><span>Durasi</span><strong>" + esc(p.label) + " · " + durationLabel() + "</strong></div>" +
        "<div><span>Check-in</span><strong>" + (state.checkin ? RK.fmtDate(state.checkin, { weekday: true }) : "—") + "</strong></div>" +
        "<div><span>Pemohon</span><strong>" + esc(state.nama) + "</strong></div>" +
        "<div><span>Biaya layanan</span><strong>" + RK.rupiah(serviceFee()) + "</strong></div>" +
        "<div><span>Total tagihan awal</span><strong class='green'>" + RK.rupiah(total()) + "</strong></div>" +
      "</div>" +
      '<div class="notice notice-amber mt-5" style="text-align:left">' + icon("info") +
        "<span><strong>Tidak ada transaksi nyata.</strong> Tekan kirim hanya akan menyimpan pengajuan secara lokal di perangkatmu.</span></div>" +
      '<button type="button" class="btn btn-primary btn-lg mt-5" id="bkSubmit" data-loading-label="Mengirim...">' +
        icon("send") + "Kirim Pengajuan</button>" +
    "</div>";
  }

  /* ---------------- Ringkasan ---------------- */
  function sumLine(ic, k, v, empty) {
    return '<div class="sum-line"><span class="k">' + icon(ic) + k + "</span>" +
      '<span class="v' + (empty ? " empty" : "") + '">' + v + "</span></div>";
  }
  function priceLine(k, v, has) {
    return '<div class="sum-line' + (has ? "" : " muted-row") + '"><span class="k">' + k + "</span>" +
      '<span class="v">' + (has ? RK.rupiah(v) : "—") + "</span></div>";
  }
  function summaryHtml() {
    var r = room(), p = period();
    return '<div class="card sum-card">' +
      '<div class="sum-head">' + icon("clipboard") + "<h3>Ringkasan Pengajuan</h3></div>" +
      '<div class="sum-prop">' +
        '<img src="' + esc(prop.images[0]) + '" alt="' + esc(prop.name) + '" loading="lazy">' +
        "<div><a class=\"nm\" href=\"property.html?id=" + prop.id + "\">" + esc(prop.name) + "</a>" +
        '<div class="lc">' + icon("map-pin") + esc(prop.district) + ", " + esc(prop.city) + "</div>" +
        '<div class="lc" style="margin-top:5px">' + RK.ratingBadge(prop.rating, prop.reviews) + "</div></div>" +
      "</div>" +
      '<div class="sum-rows">' +
        sumLine("bed", "Kamar", r ? esc(r.name) : "Belum dipilih", !r) +
        sumLine("clock", "Durasi", esc(p.label) + " · " + durationLabel(), false) +
        sumLine("calendar", "Check-in", state.checkin ? RK.fmtDate(state.checkin, { weekday: true }) : "Belum dipilih", !state.checkin) +
        sumLine("home", "Ketersediaan", RK.availabilityBadge(prop), false) +
      "</div>" +
      '<div class="sum-price">' +
        priceLine("Sewa " + esc(p.label), rent(), !!r) +
        priceLine("Biaya layanan (2,5%)", serviceFee(), !!r) +
        priceLine("Deposit (dikembalikan)", deposit(), !!r) +
        '<div class="sum-total"><span class="lbl">Total tagihan awal</span>' +
          '<span class="amt">' + (r ? RK.rupiah(total()) : "—") + "</span></div>" +
      "</div>" +
      '<div class="sum-foot">' + icon("shield") +
        "<span>Deposit dikembalikan saat kamu keluar. Semua angka bersifat contoh — tidak ada transaksi nyata di sini.</span></div>" +
    "</div>";
  }

  /* ---------------- Navigasi panel ---------------- */
  function footHtml() {
    if (state.step === 5) {
      return '<div class="panel-foot"><button type="button" class="btn btn-outline" data-back>' +
        icon("arrow-left") + "Kembali</button>" +
        '<span class="hint">Langkah 5 dari 5 · terakhir</span></div>';
    }
    var backBtn = state.step === 1
      ? '<a class="btn btn-outline" href="property.html?id=' + prop.id + '">' + icon("arrow-left") + "Kembali</a>"
      : '<button type="button" class="btn btn-outline" data-back>' + icon("arrow-left") + "Kembali</button>";
    var next = '<button type="button" class="btn btn-primary" data-next' +
      (stepValid(state.step) ? "" : " disabled") + ">Lanjut" + icon("arrow-right") + "</button>";
    var hint = '<span class="hint">Langkah ' + state.step + " dari 5</span>";
    return '<div class="panel-foot">' + backBtn + hint + next + "</div>";
  }

  function stepHtml() {
    switch (state.step) {
      case 1: return stepRoomHtml();
      case 2: return stepDurationHtml();
      case 3: return stepDateHtml();
      case 4: return stepReviewHtml();
      default: return stepSubmitHtml();
    }
  }

  /* ---------------- Render ---------------- */
  function render() {
    renderStepper();
    qs("#bkPanel").innerHTML = stepHtml() + footHtml();
    bind();
    sync();
  }

  function sync() {
    var sum = qs("#bkSummary");
    if (sum) sum.innerHTML = summaryHtml();
    var next = qs("[data-next]");
    if (next) next.disabled = !stepValid(state.step);
  }

  function paintErrors() {
    if (state.step !== 3) return;
    var e = attempted ? currentErrors() : {};
    ["checkin", "nama", "hp", "email"].forEach(function (k) {
      var node = qs('[data-err="' + k + '"]');
      var input = qs('[data-field="' + k + '"]');
      if (!node) return;
      if (e[k]) {
        node.hidden = false;
        node.innerHTML = icon("alert", "icon-sm") + esc(e[k]);
        if (input) input.classList.add("is-error");
      } else {
        node.hidden = true;
        node.innerHTML = "";
        if (input) input.classList.remove("is-error");
      }
    });
    // tombol ubah persetujuan
    var foot = qs(".panel-foot");
    if (foot) foot.outerHTML = footHtml();
    bindFoot();
    sync();
  }

  function goto(step) {
    if (step < 1 || step > 5) return;
    state.step = step;
    attempted = false;
    render();
    var wrap = qs(".bk-stepper-wrap");
    if (wrap) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- Binding ---------------- */
  function bindFoot() {
    var backBtn = qs("[data-back]");
    if (backBtn) backBtn.addEventListener("click", function () { goto(state.step - 1); });
    var next = qs("[data-next]");
    if (next) next.addEventListener("click", onNext);
  }

  function onNext() {
    if (!stepValid(state.step)) {
      attempted = true;
      if (state.step === 3) paintErrors();
      else render();
      RK.toast({
        type: "error",
        title: "Lengkapi dulu ya",
        message: state.step === 1 ? "Pilih salah satu kamar yang masih tersedia."
          : state.step === 4 ? "Centang persetujuan sebelum melanjutkan."
          : "Periksa kembali isianmu.",
        icon: "alert"
      });
      return;
    }
    goto(state.step + 1);
  }

  function bind() {
    // Kamar
    RK.qsa('input[name="bk-room"]').forEach(function (input) {
      input.addEventListener("change", function () {
        state.roomId = input.value;
        attempted = false;
        render();
      });
    });

    // Durasi
    RK.qsa("[data-period]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.periodId = btn.dataset.period;
        render();
      });
    });

    // Form (tanpa render ulang agar fokus tidak hilang)
    RK.qsa("[data-field]").forEach(function (el) {
      el.addEventListener("input", function () {
        state[el.dataset.field] = el.value;
        if (el.dataset.field === "catatan" && el.value.length > 300) {
          state.catatan = el.value.slice(0, 300);
          el.value = state.catatan;
          RK.toast({ type: "error", title: "Catatan terlalu panjang", message: "Maksimal 300 karakter.", icon: "alert" });
        }
        paintErrors();
      });
      el.addEventListener("change", paintErrors);
    });

    // Persetujuan
    var agree = qs("#bkAgree");
    if (agree) {
      agree.addEventListener("change", function () {
        state.agreed = agree.checked;
        if (attempted) render();
        else sync();
      });
    }

    // Ubah langkah dari ringkasan
    RK.qsa("[data-goto]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        goto(Number(b.dataset.goto));
      });
    });

    // Kirim
    var submit = qs("#bkSubmit");
    if (submit) submit.addEventListener("click", onSubmit);

    bindFoot();
  }

  function onSubmit() {
    if (!stepValid(4)) { goto(4); return; }
    if (!RK.user.isLoggedIn()) { RK.needLogin("booking.html?id=" + prop.id); return; }
    var btn = qs("#bkSubmit");
    RK.withLoading(btn, 1400, function () {
      var booking = RK.bookings.add({
        propertyId: prop.id,
        roomName: room().name,
        period: state.periodId,
        months: months(),
        checkin: state.checkin,
        total: total(),
        status: "Menunggu Konfirmasi",
        
      });
      submitted = booking;
      state.done = true;
      renderSuccess();
      RK.toast({
        title: "Pengajuan terkirim!",
        message: "Booking " + booking.id + " menunggu konfirmasi pemilik kos.",
        icon: "check-circle"
      });
    });
  }

  /* ---------------- Layar sukses ---------------- */
  function renderSuccess() {
    var b = submitted, r = room(), p = period();
    renderStepper();
    qs("#bkLayout").innerHTML =
      '<div class="card bk-success" style="grid-column:1 / -1">' +
        '<span class="sc-icon">' + icon("check-circle") + "</span>" +
        "<h2>Pengajuan Berhasil Dikirim!</h2>" +
        '<p class="sc-sub">Pengajuanmu untuk <strong>' + esc(prop.name) + "</strong> telah diterima. " +
          esc(prop.owner.name) + " akan mengonfirmasi ketersediaan kamar dalam 1×24 jam.</p>" +
        '<span class="sc-id">' + icon("clipboard") + "ID Booking <strong>" + esc(b.id) + "</strong>" +
          '<span class="badge badge-amber" style="margin-left:6px">' + icon("clock") + "Menunggu Konfirmasi</span></span>" +
        '<div class="sc-grid">' +
          "<div><span>Kamar</span><strong>" + esc(r.name) + "</strong></div>" +
          "<div><span>Durasi</span><strong>" + esc(p.label) + " · " + durationLabel() + "</strong></div>" +
          "<div><span>Check-in</span><strong>" + RK.fmtDate(state.checkin, { weekday: true }) + "</strong></div>" +
          "<div><span>Total tagihan awal</span><strong class='green'>" + RK.rupiah(b.total) + "</strong></div>" +
        "</div>" +
        '<div class="notice notice-amber sc-notice">' + icon("info") +
          "<span><strong>Tidak ada transaksi nyata.</strong> Tidak ada pembayaran yang diproses dan tidak ada data yang dikirim ke server.</span></div>" +
        '<div class="sc-actions">' +
          '<a class="btn btn-primary" href="bookings.html">' + icon("clipboard") + "Lihat Booking Saya</a>" +
          '<a class="btn btn-outline" href="search.html">' + icon("search") + "Cari Kos Lain</a>" +
          '<a class="btn btn-ghost" href="property.html?id=' + prop.id + '">Lihat Detail Kos</a>' +
        "</div>" +
      "</div>";
    var layout = qs("#bkLayout");
    if (layout && layout.scrollIntoView) layout.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- Init ---------------- */
  render();
})();
