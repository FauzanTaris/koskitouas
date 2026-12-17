/* ==========================================================================
   KosKito — "Untuk Pemilik Kos" landing behaviour
   ========================================================================== */
(function () {
  "use strict";
  var icon = RK.icon;

  /* ---------- FAQ accordion ---------- */
  var faq = document.getElementById("faqList");
  if (faq) {
    faq.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".faq-q") : null;
      if (!btn) return;
      var item = btn.closest(".faq-item");
      var panel = item ? item.querySelector(".faq-a") : null;
      if (!panel) return;
      var open = btn.getAttribute("aria-expanded") === "true";

      // Tutup item lain (akordeon tunggal)
      faq.querySelectorAll(".faq-q[aria-expanded='true']").forEach(function (other) {
        if (other === btn) return;
        other.setAttribute("aria-expanded", "false");
        var p = other.closest(".faq-item").querySelector(".faq-a");
        if (p) p.hidden = true;
      });

      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  }

  /* ---------- Kalkulator biaya layanan ---------- */
  var priceInput = document.getElementById("calcPrice");
  var countInput = document.getElementById("calcCount");
  var result = document.getElementById("calcResult");

  function calc() {
    if (!priceInput || !countInput || !result) return;
    var price = Math.max(0, Number(priceInput.value) || 0);
    var count = Math.min(99, Math.max(1, Math.round(Number(countInput.value) || 1)));
    var fee = price * count * 0.03;
    result.textContent = RK.rupiah(fee);
  }
  if (priceInput && countInput) {
    priceInput.addEventListener("input", calc);
    countInput.addEventListener("input", calc);
    calc();
  }

  /* ---------- Tombol ---------- */

  /* ---------- CTA ke dasbor: pastikan hash bersih ---------- */
  document.querySelectorAll('a[href^="owner-dashboard.html"]').forEach(function (a) {
    a.addEventListener("click", function () {
      // Tidak ada perilaku tambahan — navigasi biasa ke dasbor pemilik.
    });
  });

  /* ---------- Penanda (aksesibilitas) ---------- */
  if (!document.querySelector('meta[name="generator"]')) {
    var m = document.createElement("meta");
    m.name = "generator";
    m.content = "KosKito — info";
    document.head.appendChild(m);
  }

  void icon;
})();
