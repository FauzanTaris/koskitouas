/* ==========================================================================
   KosKito — Chat dengan pemilik kos (balasan otomatis)
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;
  var esc = RK.esc;
  var qs = RK.qs;
  var STORE_KEY = "rk_chat";

  /* ---------------- State ---------------- */
  var convs = D.conversations.map(function (c) {
    return {
      id: c.id, propertyId: c.propertyId, ownerName: c.ownerName, ownerInitials: c.ownerInitials,
      unread: c.unread, online: c.online, updated: c.updated,
      messages: c.messages.map(function (m) { return { from: m.from, text: m.text, time: m.time }; })
    };
  });

  var extra = RK.store.get(STORE_KEY, null);
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) extra = {};
  convs.forEach(function (c) {
    var arr = extra[c.id];
    if (Array.isArray(arr) && arr.length) c.messages = c.messages.concat(arr);
  });
  /* Pulihkan percakapan yang dibuat saat runtime (mis. dari halaman detail kos) */
  (Array.isArray(extra.__new) ? extra.__new : []).forEach(function (nc) {
    if (!nc || !nc.id) return;
    for (var i = 0; i < convs.length; i++) if (convs[i].id === nc.id) return;
    convs.push({
      id: nc.id, propertyId: nc.propertyId, ownerName: nc.ownerName, ownerInitials: nc.ownerInitials,
      unread: nc.unread || 0, online: nc.online !== false, updated: nc.updated,
      messages: (nc.messages || []).map(function (m) { return { from: m.from, text: m.text, time: m.time }; })
    });
  });

  var state = { activeId: null, query: "", typingId: null };

  var REPLIES = [
    "Baik kak, saya cek dulu ya ketersediaannya 🙏",
    "Siap, terima kasih infonya!",
    "Boleh banget kak, nanti saya kabari lagi ya.",
    "Kamar dan harga masih sesuai dengan yang tertera di listing ya.",
    "Silakan survei kapan saja, saya standby di kos.",
    "Untuk pendaftaran cukup bawa KTP ya kak.",
    "Nanti saya kirim rinciannya lewat chat ini ya kak."
  ];

  /* ---------------- Helpers ---------------- */
  function active() {
    for (var i = 0; i < convs.length; i++) if (convs[i].id === state.activeId) return convs[i];
    return null;
  }
  function propOf(conv) { return D.byId(conv.propertyId) || D.properties[0]; }
  function baseLen(id) {
    for (var i = 0; i < D.conversations.length; i++) if (D.conversations[i].id === id) return D.conversations[i].messages.length;
    return 0;
  }
  function persist(conv) {
    var seeded = false;
    for (var i = 0; i < D.conversations.length; i++) if (D.conversations[i].id === conv.id) { seeded = true; break; }
    if (seeded) {
      extra[conv.id] = conv.messages.slice(baseLen(conv.id));
    } else {
      if (!Array.isArray(extra.__new)) extra.__new = [];
      var snap = {
        id: conv.id, propertyId: conv.propertyId, ownerName: conv.ownerName, ownerInitials: conv.ownerInitials,
        unread: conv.unread, online: conv.online, updated: conv.updated,
        messages: conv.messages.map(function (m) { return { from: m.from, text: m.text, time: m.time }; })
      };
      var idx = -1;
      for (var j = 0; j < extra.__new.length; j++) if (extra.__new[j].id === conv.id) { idx = j; break; }
      if (idx > -1) extra.__new[idx] = snap; else extra.__new.push(snap);
    }
    RK.store.set(STORE_KEY, extra);
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    if (!q) return convs;
    return convs.filter(function (c) {
      var p = propOf(c);
      return c.ownerName.toLowerCase().indexOf(q) > -1 ||
        p.name.toLowerCase().indexOf(q) > -1 ||
        p.city.toLowerCase().indexOf(q) > -1;
    });
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function hhmm(t) { var d = new Date(t); return pad(d.getHours()) + "." + pad(d.getMinutes()); }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
  function dayLabel(t) {
    var d = new Date(t);
    var now = new Date();
    var yest = new Date(now.getTime() - 86400000);
    if (dayKey(d) === dayKey(now)) return "Hari ini";
    if (dayKey(d) === dayKey(yest)) return "Kemarin";
    return RK.fmtDate(d, { weekday: true });
  }
  function pickReply() { return REPLIES[Math.floor(Math.random() * REPLIES.length)]; }
  function isMobile() { return window.matchMedia("(max-width: 900px)").matches; }

  /* ---------------- Daftar percakapan ---------------- */
  function convItemHtml(c) {
    var p = propOf(c);
    var last = c.messages[c.messages.length - 1];
    var activeCls = c.id === state.activeId ? " active" : "";
    return '<button type="button" class="conv-item' + activeCls + '" data-conv="' + c.id + '">' +
      '<span class="conv-av"><span class="avatar avatar-soft">' + esc(c.ownerInitials) + "</span>" +
        '<span class="online-dot' + (c.online ? "" : " off") + '" title="' + (c.online ? "Online" : "Offline") + '"></span></span>' +
      '<span class="conv-body">' +
        '<span class="conv-name">' + esc(c.ownerName) +
          (c.online ? '<span class="badge badge-green badge-dot" style="height:18px;padding-inline:7px;font-size:9.5px">Online</span>' : "") +
        "</span>" +
        '<span class="conv-prop">' + esc(p.name) + "</span>" +
        '<span class="conv-last">' + (last.from === "me" ? "Kamu: " : "") + esc(last.text) + "</span>" +
      "</span>" +
      '<span class="conv-side"><span class="conv-time">' + RK.relativeTime(last.time) + "</span>" +
        (c.unread > 0 ? '<span class="conv-unread">' + c.unread + "</span>" : "") +
      "</span></button>";
  }

  function renderList() {
    var list = filtered();
    var scroll = qs("#convScroll");
    var count = qs("#convCount");
    if (count) count.textContent = convs.length + " chat";
    if (!scroll) return;

    if (!list.length) {
      scroll.innerHTML =
        '<div class="empty conv-empty">' +
          '<div class="empty-icon">' + icon("search") + "</div>" +
          "<h3>Tidak ada percakapan</h3>" +
          "<p>Tidak ada hasil untuk “" + esc(state.query) + "”. Coba kata kunci lain atau lihat semua chat.</p>" +
          '<button type="button" class="btn btn-outline btn-sm" id="clearSearch">Bersihkan pencarian</button>' +
        "</div>";
      var clr = qs("#clearSearch");
      if (clr) clr.addEventListener("click", function () {
        var inp = qs("#chatSearch");
        if (inp) inp.value = "";
        state.query = "";
        renderList();
      });
      return;
    }

    scroll.innerHTML = list.map(convItemHtml).join("");
    RK.qsa("[data-conv]", scroll).forEach(function (btn) {
      btn.addEventListener("click", function () { selectConv(btn.dataset.conv); });
    });
  }

  /* ---------------- Thread ---------------- */
  function threadEmptyHtml() {
    return '<div class="thread-empty"><div class="empty">' +
      '<div class="empty-icon">' + icon("message") + "</div>" +
      "<h3>Belum ada percakapan dipilih</h3>" +
      "<p>Pilih salah satu percakapan di daftar untuk mulai mengobrol dengan pemilik kos.</p>" +
      '<a class="btn btn-soft" href="search.html">' + icon("search") + "Cari Kos Lain</a>" +
      "</div></div>";
  }

  function threadHtml(c) {
    var p = propOf(c);
    var status = c.online
      ? '<span class="dotlive"></span>Online · biasanya membalas cepat'
      : '<span class="dotlive off"></span>Offline · terakhir dilihat ' + RK.relativeTime(c.updated);

    return '<div class="thread-top">' +
        '<button type="button" class="chat-back" id="chatBack">' + icon("arrow-left", "icon-sm") + "Kembali ke daftar chat</button>" +
        '<div class="thread-owner">' +
          '<span class="avatar avatar-soft">' + esc(c.ownerInitials) + "</span>" +
          "<span><span class=\"to-name\">" + esc(c.ownerName) + "</span>" +
            '<span class="to-status">' + status + "</span></span>" +
          '<span class="spacer"></span>' +
          '<button type="button" class="btn btn-sm btn-ghost" id="callOwner">' + icon("phone") + "Telepon</button>" +
        "</div>" +
        '<div class="thread-prop">' +
          '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">' +
          '<span class="tp-body">' +
            '<a class="tp-name" href="property.html?id=' + p.id + '">' + esc(p.name) + "</a>" +
            '<span class="tp-meta">' + RK.priceDisplay(p.price) +
              '<span class="availability ' + (p.availableRooms <= 2 ? "avail-low" : "avail-ok") + '">' +
                (p.availableRooms > 0 ? p.availableRooms + " kamar tersedia" : "Penuh") + "</span>" +
            "</span>" +
          "</span>" +
          '<a class="btn btn-sm btn-outline" href="property.html?id=' + p.id + '">Lihat Detail</a>' +
        "</div>" +
      "</div>" +

      '<div class="msg-scroll" id="msgScroll"></div>' +

      '<div class="quick-chips">' +
        '<button type="button" class="chip chip-sm" data-quick="survei">' + icon("calendar", "icon-sm") + "Permintaan survei</button>" +
        '<button type="button" class="chip chip-sm" data-quick="kamar">' + icon("bed", "icon-sm") + "Tanya ketersediaan</button>" +
      "</div>" +

      '<div class="chat-compose">' +
        '<div class="compose-tools">' +
          '<button type="button" class="btn btn-outline btn-icon send-tool" id="attachBtn" aria-label="Lampirkan gambar">' + icon("image") + "</button>" +
          '<button type="button" class="btn btn-outline btn-icon btn-emoji" id="emojiBtn" aria-label="Emoji">' + icon("sparkles") + "</button>" +
        "</div>" +
        '<textarea id="msgInput" rows="1" placeholder="Tulis pesan… (Enter kirim, Shift+Enter baris baru)" aria-label="Tulis pesan"></textarea>' +
        '<button type="button" class="btn btn-primary send-btn" id="sendBtn" aria-label="Kirim pesan" disabled>' + icon("send") + "</button>" +
      "</div>";
  }

  function renderThread() {
    var box = qs("#chatThread");
    if (!box) return;
    var c = active();
    box.innerHTML = c ? threadHtml(c) : threadEmptyHtml();
    if (!c) return;

    renderMessages();

    var back = qs("#chatBack");
    if (back) back.addEventListener("click", function () {
      qs("#chatShell").classList.remove("show-thread");
    });

    var call = qs("#callOwner");
    if (call) call.addEventListener("click", function () {
      RK.toast({ type: "info", title: "Telepon", message: "Menelpon tidak tersedia di halaman ini. Gunakan chat untuk menghubungi pemilik.", icon: "phone" });
    });

    var attach = qs("#attachBtn");
    if (attach) attach.addEventListener("click", function () {
      RK.toast({ type: "info", title: "Lampiran", message: "Mengunggah gambar belum tersedia di halaman ini.", icon: "image" });
    });

    var emoji = qs("#emojiBtn");
    if (emoji) emoji.addEventListener("click", function () {
      RK.toast({ type: "info", title: "Emoji", message: "Pilihan emoji belum tersedia di halaman ini.", icon: "sparkles" });
    });

    RK.qsa("[data-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = propOf(active());
        var text = btn.dataset.quick === "survei"
          ? "Halo, saya ingin menjadwalkan survei ke " + p.name + ". Kapan waktu yang baik untuk berkunjung?"
          : "Halo, apakah kamar di " + p.name + " masih tersedia untuk bulan ini?";
        send(text);
      });
    });

    var input = qs("#msgInput");
    var sendBtn = qs("#sendBtn");
    if (input && sendBtn) {
      input.addEventListener("input", function () {
        sendBtn.disabled = !input.value.trim();
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 132) + "px";
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          doSend();
        }
      });
      sendBtn.addEventListener("click", doSend);
    }

    function doSend() {
      var el = qs("#msgInput");
      if (!el) return;
      var text = el.value;
      if (!text.trim()) {
        RK.toast({ type: "error", title: "Pesan masih kosong", message: "Tulis pesan dulu sebelum mengirim.", icon: "alert" });
        return;
      }
      el.value = "";
      el.style.height = "auto";
      var sb = qs("#sendBtn");
      if (sb) sb.disabled = true;
      send(text);
    }
  }

  function renderMessages() {
    var c = active();
    var box = qs("#msgScroll");
    if (!c || !box) return;

    var html = "";
    var lastDay = null;
    c.messages.forEach(function (m) {
      var k = dayKey(m.time);
      if (k !== lastDay) { html += '<div class="day-sep">' + dayLabel(m.time) + "</div>"; lastDay = k; }
      html += '<div class="msg-row msg-' + (m.from === "me" ? "me" : "owner") + '"><div class="msg-col">' +
        '<div class="msg-bubble">' + esc(m.text) + "</div>" +
        '<div class="msg-time">' + hhmm(m.time) + "</div>" +
        "</div></div>";
    });

    if (state.typingId === c.id) {
      html += '<div class="msg-row msg-owner"><div class="msg-col">' +
        '<div class="msg-bubble typing" aria-label="Sedang mengetik"><span></span><span></span><span></span></div>' +
        "</div></div>";
    }

    html += '<div class="msg-sys">' + icon("info", "icon-sm") +
      " Balasan pemilik kos dibuat otomatis di halaman ini.</div>";

    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  }

  /* ---------------- Aksi ---------------- */
  function selectConv(id) {
    state.activeId = id;
    var c = active();
    if (c) c.unread = 0;
    renderList();
    renderThread();
    if (isMobile()) qs("#chatShell").classList.add("show-thread");
  }

  function send(text) {
    var c = active();
    if (!c) return;
    text = String(text || "").trim();
    if (!text) return;

    var now = new Date().toISOString();
    c.messages.push({ from: "me", text: text, time: now });
    c.updated = now;
    persist(c);
    renderMessages();
    renderList();

    state.typingId = c.id;
    renderMessages();

    setTimeout(function () {
      if (state.typingId !== c.id) { state.typingId = null; }
      var replyTime = new Date().toISOString();
      c.messages.push({ from: "owner", text: pickReply(), time: replyTime });
      c.updated = replyTime;
      state.typingId = null;
      persist(c);
      if (state.activeId === c.id) renderMessages();
      renderList();
    }, 1200);
  }

  /* ---------------- Init ---------------- */
  var search = qs("#chatSearch");
  if (search) {
    search.addEventListener("input", function () {
      state.query = search.value;
      renderList();
    });
    search.addEventListener("search", function () {
      state.query = search.value;
      renderList();
    });
  }

  // Sinkronkan bila data chat berubah di tab lain
  window.addEventListener("storage", function (e) {
    if (e.key !== STORE_KEY) return;
    renderList();
    renderMessages();
  });

  /* Buka langsung percakapan dari halaman detail kos (?prop=id) */
  (function () {
    var pid = new URLSearchParams(location.search).get("prop");
    if (!pid) return;
    var target = null;
    for (var i = 0; i < convs.length; i++) if (convs[i].propertyId === pid) { target = convs[i]; break; }
    if (!target) {
      var pr = D.byId(pid);
      if (!pr) return;
      target = {
        id: "c" + (convs.length + 1), propertyId: pr.id,
        ownerName: pr.owner.name, ownerInitials: RK.initials(pr.owner.name),
        unread: 0, online: true, updated: new Date().toISOString(),
        messages: [{
          from: "owner",
          text: "Halo kak, terima kasih sudah tertarik dengan " + pr.name + ". Ada yang ingin ditanyakan soal kamar atau harga?",
          time: new Date().toISOString()
        }]
      };
      convs.push(target);
      persist(target);
    }
    selectConv(target.id);
  })();

  renderList();
  renderThread();

  /* Desktop: buka percakapan pertama secara otomatis (tampilan dua panel) */
  if (!state.activeId && convs.length && !window.matchMedia("(max-width: 900px)").matches) {
    selectConv(convs[0].id);
  }
})();
