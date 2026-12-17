/* ==========================================================================
   KosKito — Kos Favorit (tersimpan) + fitur bandingkan (maks. 3)
   ========================================================================== */
(function () {
  "use strict";
  var D = window.RK_DATA;
  var icon = RK.icon;
  var esc = RK.esc;
  var qs = RK.qs;

  var MAX_CMP = 3;
  var selected = [];   // id favorit yang dipilih untuk dibandingkan

  var grid = qs("#favGrid");
  var emptyBox = qs("#favEmpty");
  var toolbar = qs("#favToolbar");
  var countEl = qs("#favCount");
  var clearBtn = qs("#clearAll");
  var selectAll = qs("#selectAll");
  var hintEl = qs("#favHint");

  /* ---------------- Data ---------------- */
  function favProps() {
    return RK.favorites.list().map(function (id) { return D.byId(id); }).filter(Boolean);
  }

  /* ---------------- Render ---------------- */
  function itemHtml(p) {
    var checked = selected.indexOf(p.id) > -1;
    return '<div class="fav-item" data-item="' + p.id + '">' +
      RK.propertyCard(p) +
      '<label class="check cmp-toggle">' +
        '<input type="checkbox" data-cmp="' + p.id + '"' + (checked ? " checked" : "") + ">" +
        '<span class="box"></span><span>Bandingkan</span>' +
      "</label>" +
    "</div>";
  }

  function render() {
    var list = favProps();

    if (countEl) {
      countEl.textContent = list.length
        ? RK.nf.format(list.length) + " kos tersimpan di perangkat ini"
        : "Belum ada kos tersimpan";
    }
    if (clearBtn) clearBtn.disabled = list.length === 0;

    // Buang pilihan yang tidak lagi difavoritkan
    selected = selected.filter(function (id) {
      return list.some(function (p) { return p.id === id; });
    });

    if (!list.length) {
      if (grid) { grid.innerHTML = ""; grid.classList.add("hidden"); }
      if (emptyBox) emptyBox.classList.remove("hidden");
      if (toolbar) toolbar.classList.add("hidden");
    } else {
      if (grid) { grid.classList.remove("hidden"); grid.innerHTML = list.map(itemHtml).join(""); }
      if (emptyBox) emptyBox.classList.add("hidden");
      if (toolbar) toolbar.classList.remove("hidden");
    }

    syncSelectAll();
    renderBar();
  }

  function syncSelectAll() {
    if (!selectAll) return;
    var list = favProps();
    selectAll.disabled = list.length === 0;
    selectAll.checked = list.length > 0 && selected.length === Math.min(MAX_CMP, list.length);
    if (hintEl) {
      hintEl.textContent = selected.length
        ? selected.length + " dari " + MAX_CMP + " slot perbandingan terpakai."
        : "Centang 2–3 kos untuk membandingkan fasilitas dan harga.";
    }
  }

  /* ---------------- Bar pembandingan ---------------- */
  function renderBar() {
    var bar = qs("#cmpBar");
    if (!bar) return;
    var show = selected.length > 0;
    bar.classList.toggle("show", show);
    document.body.classList.toggle("cmp-open", show);

    qs("#cmpCount").textContent = selected.length + " kos dipilih";
    qs("#cmpNote").textContent = selected.length < 2
      ? "Pilih minimal 2 untuk membandingkan"
      : "Siap dibandingkan — maksimal " + MAX_CMP + " kos";

    var thumbs = qs("#cmpThumbs");
    var html = selected.map(function (id) {
      var p = D.byId(id);
      return p ? '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '">' : "";
    }).join("");
    for (var i = selected.length; i < MAX_CMP; i++) html += '<span class="thumb-plus">+</span>';
    thumbs.innerHTML = html;

    qs("#cmpBtn").disabled = selected.length < 2;
  }

  function toggleCompare(id, on) {
    var idx = selected.indexOf(id);
    if (on && idx === -1) {
      if (selected.length >= MAX_CMP) {
        RK.toast({
          type: "error",
          title: "Maksimal " + MAX_CMP + " kos",
          message: "Kosongkan dulu salah satu pilihan untuk membandingkan kos lain.",
          icon: "alert"
        });
        resyncCheckboxes();
        return;
      }
      selected.push(id);
    } else if (!on && idx > -1) {
      selected.splice(idx, 1);
    }
    syncSelectAll();
    renderBar();
  }

  function resyncCheckboxes() {
    RK.qsa("[data-cmp]").forEach(function (cb) {
      cb.checked = selected.indexOf(cb.dataset.cmp) > -1;
    });
  }

  /* ---------------- Pembanding ---------------- */
  function compareHtml(list) {
    var rows = [
      ["Harga", function (p) { return RK.priceDisplay(p.price); }],
      ["Kategori", function (p) { return '<span class="prop-cat">' + esc(p.category) + "</span>"; }],
      ["Rating", function (p) { return RK.ratingBadge(p.rating, p.reviews); }],
      ["Kamar tersedia", function (p) { return RK.availabilityBadge(p); }],
      ["Fasilitas", function (p) { return '<div class="cmp-facs">' + RK.facilityChips(p.facilities, 4) + "</div>"; }],
      ["Lokasi", function (p) { return esc(p.district) + ", " + esc(p.city); }],
      ["Aksi", function (p) {
        return '<div class="cmp-actions">' +
          '<a class="btn btn-sm btn-outline" href="property.html?id=' + p.id + '">Lihat Detail</a>' +
          '<a class="btn btn-sm btn-primary" href="booking.html?id=' + p.id + '">Ajukan Sewa</a></div>';
      }]
    ];

    var head = "<tr><th>Kos</th>" + list.map(function (p) {
      return '<th><span class="cmp-head-cell"><img src="' + esc(p.images[0]) + '" alt="">' +
        "<span>" + esc(p.name) + "</span></span></th>";
    }).join("") + "</tr>";

    var body = rows.map(function (r) {
      return "<tr><td>" + r[0] + "</td>" + list.map(function (p) {
        return "<td>" + r[1](p) + "</td>";
      }).join("") + "</tr>";
    }).join("");

    return '<div class="table-wrap"><table class="table cmp-table"><thead>' + head +
      "</thead><tbody>" + body + "</tbody></table></div>";
  }

  function openCompare() {
    var list = selected.map(function (id) { return D.byId(id); }).filter(Boolean);
    if (list.length < 2) return;
    RK.modal.open({
      title: "Bandingkan Kos",
      subtitle: "Membandingkan " + list.length + " kos pilihanmu",
      size: "lg",
      body: compareHtml(list),
      footer: '<button type="button" class="btn btn-outline" id="cmpCloseBtn">Tutup</button>' +
        '<a class="btn btn-primary" href="search.html">Cari Kos Lain</a>',
      onMount: function (root) {
        var close = root.querySelector("#cmpCloseBtn");
        if (close) close.addEventListener("click", RK.modal.close);
      }
    });
  }

  /* ---------------- Events ---------------- */
  if (grid) {
    grid.addEventListener("change", function (e) {
      var cb = e.target.closest ? e.target.closest("[data-cmp]") : null;
      if (!cb) return;
      toggleCompare(cb.dataset.cmp, cb.checked);
    });
  }

  if (selectAll) {
    selectAll.addEventListener("change", function () {
      var list = favProps();
      if (selectAll.checked) {
        selected = list.slice(0, MAX_CMP).map(function (p) { return p.id; });
        if (list.length > MAX_CMP) {
          RK.toast({
            type: "info",
            title: "Memilih " + MAX_CMP + " kos teratas",
            message: "Perbandingan dibatasi maksimal " + MAX_CMP + " kos agar mudah dibaca.",
            icon: "info"
          });
        }
      } else {
        selected = [];
      }
      resyncCheckboxes();
      syncSelectAll();
      renderBar();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      RK.confirm({
        title: "Hapus semua favorit?",
        message: "Seluruh kos yang tersimpan akan dihapus dari daftar favoritmu. Tindakan ini tidak bisa dibatalkan.",
        confirmText: "Hapus semua",
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        RK.favorites.clear();
        selected = [];
        render();
        RK.toast({ title: "Favorit dikosongkan", message: "Semua kos tersimpan telah dihapus.", icon: "trash" });
      });
    });
  }

  var cmpBtn = qs("#cmpBtn");
  if (cmpBtn) cmpBtn.addEventListener("click", openCompare);

  var cmpClear = qs("#cmpClear");
  if (cmpClear) cmpClear.addEventListener("click", function () {
    selected = [];
    resyncCheckboxes();
    syncSelectAll();
    renderBar();
    RK.toast({ type: "info", title: "Pilihan dikosongkan", message: "Tidak ada kos yang dibandingkan.", icon: "x" });
  });

  // Perubahan favorit (dari kartu mana pun) & perubahan storage lintas tab
  document.addEventListener("rk:fav", render);
  window.addEventListener("storage", function (e) {
    if (e.key === "rk_fav") render();
  });

  render();
})();
