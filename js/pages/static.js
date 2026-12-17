/* ==========================================================================
   KosKito — Static pages behaviour
   Melayani: help.html, terms.html, privacy.html
   ========================================================================== */
(function () {
  "use strict";

  var icon = RK.icon;

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* =========================================================================
     FAQ — accordion, search, category chips
     ========================================================================= */
  function initFaq() {
    var list = qs("#faqList");
    if (!list) return;

    var items = qsa(".faq-item", list);
    var searchInput = qs("#faqSearch");
    var searchWrap = qs("#helpSearch");
    var clearBtn = qs("#faqClear");
    var searchBtn = qs("#faqSearchBtn");
    var chips = qsa("#faqChips .chip");
    var countEl = qs("#faqCount");
    var emptyEl = qs("#faqEmpty");
    var resetBtn = qs("#faqReset");
    var activeCat = "all";

    /* Index searchable text once */
    items.forEach(function (item) {
      item.dataset.search = (item.textContent || "").toLowerCase().replace(/\s+/g, " ");
    });

    /* --- Accordion: only one open at a time --- */
    function closeItem(item) {
      var btn = qs(".faq-q", item);
      var panel = qs(".faq-a", item);
      item.classList.remove("open");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (panel) panel.style.maxHeight = "0px";
    }
    function openItem(item) {
      var btn = qs(".faq-q", item);
      var panel = qs(".faq-a", item);
      item.classList.add("open");
      if (btn) btn.setAttribute("aria-expanded", "true");
      if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
    }
    function toggleItem(item) {
      if (item.classList.contains("open")) closeItem(item);
      else {
        items.forEach(function (other) { if (other !== item) closeItem(other); });
        openItem(item);
      }
    }

    items.forEach(function (item) {
      var btn = qs(".faq-q", item);
      if (btn) btn.addEventListener("click", function () { toggleItem(item); });
    });

    /* Keep the open panel correctly sized on resize */
    window.addEventListener("resize", function () {
      items.forEach(function (item) {
        if (!item.classList.contains("open")) return;
        var panel = qs(".faq-a", item);
        if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
      });
    });

    /* --- Filtering (search + category) --- */
    function applyFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visible = 0;

      items.forEach(function (item) {
        var matchCat = activeCat === "all" || item.dataset.cat === activeCat;
        var matchQ = !q || (item.dataset.search || "").indexOf(q) > -1;
        var show = matchCat && matchQ;
        if (!show && item.classList.contains("open")) closeItem(item);
        item.classList.toggle("hidden", !show);
        if (show) visible++;
      });

      if (emptyEl) emptyEl.classList.toggle("hidden", visible > 0);
      if (countEl) {
        countEl.textContent = visible === 0
          ? "Tidak ada pertanyaan yang cocok"
          : "Menampilkan " + visible + " dari " + items.length + " pertanyaan";
      }
      if (searchWrap) searchWrap.classList.toggle("has-value", !!q);
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); applyFilter(); }
        if (e.key === "Escape") { searchInput.value = ""; applyFilter(); }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        searchInput.focus();
        applyFilter();
      });
    }
    if (searchBtn) {
      searchBtn.addEventListener("click", function () {
        applyFilter();
        var target = qs("#faq");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (searchInput && !searchInput.value.trim()) {
          RK.toast({ type: "info", title: "Pilih kategori atau ketik kata kunci", message: "Contoh: “survei”, “deposit”, “lupa sandi”.", icon: "search" });
        }
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCat = chip.dataset.cat || "all";
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        applyFilter();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        activeCat = "all";
        chips.forEach(function (c) {
          var on = c.dataset.cat === "all";
          c.classList.toggle("active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        applyFilter();
        if (searchInput) searchInput.focus();
      });
    }

    applyFilter();
  }

  /* =========================================================================
     Kontak tim KosKito (chat / email / whatsapp)
     ========================================================================= */
  function openChannel(kind) {
    if (kind === "email") {
      RK.modal.open({
        title: "Kirim email",
        subtitle: "Alamat resmi tim KosKito.",
        body:
          '<div class="auth-note" style="background:var(--surface-2)">' + icon("mail") +
          "<span><strong>halo@koskito.id</strong><br>Balasan rata-rata dalam 1×24 jam.</span></div>",
        footer:
          '<button class="btn btn-outline" data-close2>Tutup</button>' +
          '<button class="btn btn-primary" data-copy-mail>Salin Alamat</button>',
        onMount: function (root) {
          qs("[data-close2]", root).addEventListener("click", function () { RK.modal.close(); });
          qs("[data-copy-mail]", root).addEventListener("click", function () {
            var addr = "halo@koskito.id";
            var done = function () {
              RK.modal.close();
              RK.toast({ title: "Alamat disalin", message: addr + " siap ditempel di aplikasi email kamu.", icon: "copy" });
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(addr).then(done).catch(done);
            } else { done(); }
          });
        }
      });
      return;
    }

    if (kind === "wa") {
      RK.modal.open({
        title: "WhatsApp",
        subtitle: "Kanal chat singkat untuk kendala mendesak.",
        body:
          '<div class="auth-note" style="background:var(--surface-2)">' + icon("phone") +
          "<span>Nomor contoh: <strong>+62 811-9999-0800</strong> (07.00–22.00 WIB). Tombol ini tidak membuka percakapan WhatsApp.</span></div>",
        footer:
          '<button class="btn btn-outline" data-close2>Batal</button>' +
          '<button class="btn btn-primary" data-wa-go>Buka WhatsApp</button>',
        onMount: function (root) {
          qs("[data-close2]", root).addEventListener("click", function () { RK.modal.close(); });
          qs("[data-wa-go]", root).addEventListener("click", function () {
            RK.modal.close();
            RK.toast({ type: "info", title: "Tidak tersedia", message: "Tautan WhatsApp tidak dibuka di prototipe ini.", icon: "info" });
          });
        }
      });
      return;
    }

    /* chat (default) */
    RK.modal.open({
      title: "Live chat 24/7",
      subtitle: "Tuliskan kendalamu — petugas akan membalas dalam hitungan menit.",
      body:
        '<div class="stack gap-4">' +
        '<div class="row gap-3" style="align-items:flex-start">' +
        '<span class="avatar avatar-soft">RK</span>' +
        '<div class="card card-pad" style="padding:12px 14px;background:var(--surface-2);border:0;border-radius:4px 14px 14px 14px;flex:1">' +
        '<p class="sm" style="line-height:1.6">Halo! 👋 Saya asisten KosKito. Ada yang bisa saya bantu seputar sewa kos, pembayaran, atau akun kamu?</p></div></div>' +
        '<div class="field"><label class="label" for="simChatMsg">Pesan kamu</label>' +
        '<textarea class="textarea" id="simChatMsg" placeholder="Tulis pertanyaanmu di sini…" rows="3"></textarea></div>' +
        '<p class="xxs muted">Tidak ada pesan yang dikirim ke server mana pun.</p>' +
        "</div>",
      footer:
        '<button class="btn btn-outline" data-close2>Batal</button>' +
        '<button class="btn btn-primary" data-send-chat>' + icon("send", "icon-sm") + "Kirim Pesan</button>",
      onMount: function (root) {
        qs("[data-close2]", root).addEventListener("click", function () { RK.modal.close(); });
        qs("[data-send-chat]", root).addEventListener("click", function () {
          var msg = qs("#simChatMsg", root);
          if (!msg || !msg.value.trim()) {
            if (msg) { msg.classList.add("is-error"); msg.focus(); }
            RK.toast({ type: "error", title: "Pesan masih kosong", message: "Tulis dulu pertanyaanmu, ya.", icon: "alert" });
            return;
          }
          RK.modal.close();
          RK.toast({ title: "Pesan terkirim", message: "Petugas akan membalas dalam beberapa menit.", icon: "check-circle" });
        });
      }
    });
  }

  function initSimChannels() {
    qsa("[data-sim]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        openChannel(el.dataset.sim);
      });
    });
  }

  /* =========================================================================
     Document table of contents — sticky + scrollspy
     ========================================================================= */
  function initToc() {
    var toc = qs("[data-toc]");
    if (!toc) return;
    var links = qsa("nav a", toc);
    if (!links.length) return;

    var pairs = links.map(function (a) {
      var id = (a.getAttribute("href") || "").replace(/^#/, "");
      return { link: a, section: id ? document.getElementById(id) : null };
    }).filter(function (p) { return p.section; });
    if (!pairs.length) return;

    var ticking = false;
    function update() {
      ticking = false;
      var offset = 140;
      var activeIdx = 0;
      for (var i = 0; i < pairs.length; i++) {
        var top = pairs[i].section.getBoundingClientRect().top;
        if (top - offset <= 0) activeIdx = i;
      }
      pairs.forEach(function (p, i) { p.link.classList.toggle("active", i === activeIdx); });
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    links.forEach(function (a) {
      a.addEventListener("click", function () {
        pairs.forEach(function (p) { p.link.classList.remove("active"); });
        a.classList.add("active");
      });
    });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    initFaq();
    initSimChannels();
    initToc();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
