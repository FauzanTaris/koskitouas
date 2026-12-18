/* ==========================================================================
   KosKito — Auth pages behaviour
   Melayani: login.html, register.html, role.html, forgot.html
   Login & register dikirim ke API KosKito sehingga server menyetel cookie
   sesi (HttpOnly) yang dipakai halaman owner tanpa header Bearer. Mode
   lokal hanya dipakai bila jaringan gagal atau server tidak tersedia.
   ========================================================================== */
(function () {
  "use strict";

  var icon = RK.icon;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var DEMO = {
    pencari: { email: "pencari@koskito.demo", password: "demo1234", name: "Nadia Pratiwi", role: "tenant" },
    pemilik: { email: "pemilik@koskito.demo", password: "demo1234", name: "Hendra Nugraha", role: "owner" }
  };

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- Field validation helpers ---------------- */
  function setError(form, name, msg) {
    var input = qs('[data-field="' + name + '"]', form);
    var box = qs('[data-error="' + name + '"]', form);
    if (input) input.classList.toggle("is-error", !!msg);
    if (box) {
      box.classList.toggle("hidden", !msg);
      if (msg) box.innerHTML = icon("alert", "icon-sm") + "<span>" + RK.esc(msg) + "</span>";
    }
    return !msg;
  }

  function clearErrors(form) {
    qsa("[data-error]", form).forEach(function (box) { box.classList.add("hidden"); box.innerHTML = ""; });
    qsa("[data-field]", form).forEach(function (input) { input.classList.remove("is-error"); });
  }

  function firstInvalid(form) {
    var el = qs("[data-field].is-error", form);
    if (el && el.focus) el.focus();
    return el;
  }

  function nameFromEmail(email) {
    var local = String(email).split("@")[0];
    var words = local.split(/[._\-+0-9]+/).filter(Boolean);
    if (!words.length) return "Pengguna KosKito";
    return words.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" ");
  }

  function demoNameFor(email) {
    var e = String(email).toLowerCase();
    if (e === DEMO.pemilik.email) return DEMO.pemilik.name;
    if (e === DEMO.pencari.email) return DEMO.pencari.name;
    return null;
  }

  /* ---------------- Server auth helpers ----------------
     postJson selalu resolve: { status, data }. status 0 = jaringan gagal
     atau respons bukan JSON (mis. halaman statis tanpa backend). */
  function postJson(path, body) {
    if (typeof fetch !== "function") {
      return Promise.resolve({ status: 0, data: null });
    }
    return fetch((window.RK_API_BASE || "") + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    })
      .then(function (r) {
        return r.json()
          .catch(function () { return null; })
          .then(function (data) { return { status: r.status, data: data }; });
      })
      .catch(function () { return { status: 0, data: null }; });
  }

  /* Spinner tombol selama request berjalan (tanpa jeda buatan). */
  function loadingOn(btn) {
    if (!btn) return function () {};
    var html = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    return function () { btn.disabled = false; btn.innerHTML = html; };
  }

  /* Live re-validation once a field is marked invalid */
  function bindLiveClear(form, name, validator) {
    var input = qs('[data-field="' + name + '"]', form);
    if (!input) return;
    input.addEventListener("input", function () {
      if (input.classList.contains("is-error")) setError(form, name, validator ? validator(input) : "");
    });
    input.addEventListener("blur", function () {
      if (input.classList.contains("is-error")) setError(form, name, validator ? validator(input) : "");
    });
  }

  function togglePassword(btn) {
    var wrap = btn.closest(".input-wrap");
    var input = wrap ? qs("input", wrap) : null;
    if (!input) return;
    var show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.setAttribute("aria-pressed", String(show));
    btn.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
    btn.innerHTML = show
      ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.9 5.9A9.7 9.7 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17.4 17.4 0 0 1-3.4 4.2M6.6 7.6A16.9 16.9 0 0 0 2.5 12S6 18.2 12 18.2c1.4 0 2.7-.3 3.8-.8"/><path d="M9.9 9.9a3.1 3.1 0 0 0 4.3 4.3"/><path d="m3.5 3.5 17 17"/></svg>'
      : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>';
    input.focus();
  }

  function bindPwToggles(root) {
    qsa("[data-pw-toggle]", root || document).forEach(function (btn) {
      btn.addEventListener("click", function () { togglePassword(btn); });
    });
  }

  /* =========================================================================
     LOGIN
     ========================================================================= */
  function initLogin() {
    var form = qs("#loginForm");
    if (!form) return;
    var emailInput = qs('[data-field="email"]', form);
    var passInput = qs('[data-field="password"]', form);

    bindPwToggles(form);

    function validateEmail() {
      var v = emailInput.value.trim();
      if (!v) return "Email wajib diisi.";
      if (!EMAIL_RE.test(v)) return "Format email belum benar, contoh: nama@email.com";
      return "";
    }
    function validatePass() {
      var v = passInput.value;
      if (!v) return "Kata sandi wajib diisi.";
      if (v.length < 6) return "Kata sandi minimal 6 karakter.";
      return "";
    }
    bindLiveClear(form, "email", validateEmail);
    bindLiveClear(form, "password", validatePass);

    /* Choosing an email manually clears a demo-role override */
    emailInput.addEventListener("input", function () { form.dataset.role = ""; });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);

      var email = emailInput.value.trim();
      var pass = passInput.value;
      var ok = true;
      ok = setError(form, "email", validateEmail()) && ok;
      ok = setError(form, "password", validatePass()) && ok;
      if (!ok) {
        firstInvalid(form);
        RK.toast({ type: "error", title: "Periksa lagi isianmu", message: "Beberapa kolom masih perlu diperbaiki.", icon: "alert" });
        return;
      }

      var btn = qs("#loginBtn", form);
      var stop = loadingOn(btn);

      /* Login ke server: sukses menyetel cookie sesi (HttpOnly) yang dipakai
         halaman owner tanpa header Bearer. Gagal jaringan/5xx → mode lokal. */
      postJson("/api/auth/login", { email: email, password: pass }).then(function (res) {
        stop();

        if (res.status >= 200 && res.status < 300 && res.data && res.data.token) {
          finishServerLogin(res.data.user || {}, email);
          return;
        }

        if (res.status === 401 || res.status === 400) {
          var msg = (res.data && res.data.error) || "Email atau kata sandi tidak cocok. Coba akun contoh di bawah.";
          setError(form, "password", msg);
          RK.toast({ type: "error", title: "Gagal masuk", message: msg, icon: "x-circle" });
          return;
        }

        if (res.status === 429) {
          RK.toast({
            type: "error",
            title: "Terlalu banyak percobaan",
            message: (res.data && res.data.error) || "Tunggu sebentar, lalu coba lagi.",
            icon: "clock"
          });
          return;
        }

        /* Jaringan gagal atau server tidak tersedia: mode lokal (demo). */
        localLogin(email, pass, form);
      });
    });

    /* Login sukses dari server: peran diambil dari server, bukan tebakan lokal. */
    function finishServerLogin(serverUser, email) {
      RK.store.del("rk_pending_role");

      var name = serverUser.name || demoNameFor(email) || nameFromEmail(email);
      var role = serverUser.role || "tenant";
      RK.user.set({ name: name, email: serverUser.email || email, role: role });

      RK.toast({
        title: "Berhasil masuk!",
        message: "Halo, " + String(name).split(" ")[0] + ". Mengalihkan ke dasbormu…",
        icon: "check-circle"
      });

      var next = RK.store.get("rk_next", null);
      if (next) {
        RK.store.del("rk_next");
        setTimeout(function () { location.href = next; }, 750);
        return;
      }
      setTimeout(function () {
        location.href = role === "owner" ? "owner-dashboard.html" : "dashboard.html";
      }, 750);
    }

    /* Mode lokal: dipakai hanya bila server tidak bisa dihubungi. */
    function localLogin(email, pass, form) {
      /* Simulated credential failure */
      if (pass === "salah123") {
        setError(form, "password", "Email atau kata sandi tidak cocok. Coba akun contoh di bawah.");
        RK.toast({ type: "error", title: "Gagal masuk", message: "Kredensial tidak dikenali.", icon: "x-circle" });
        return;
      }

      /* Role: explicit demo choice > email hint > default tenant */
      var role = form.dataset.role || (email.toLowerCase().indexOf("pemilik") > -1 ? "owner" : "tenant");
      var pendingRole = RK.store.get("rk_pending_role", null);
      if (pendingRole) {
        role = pendingRole;
        RK.store.del("rk_pending_role");
      }

      var name = demoNameFor(email) || nameFromEmail(email);
      RK.user.set({ name: name, email: email, role: role });

      RK.toast({
        title: "Berhasil masuk!",
        message: "Halo, " + name.split(" ")[0] + ". Mengalihkan ke dasbormu…",
        icon: "check-circle"
      });

      var next = RK.store.get("rk_next", null);
      if (next) {
        RK.store.del("rk_next");
        setTimeout(function () { location.href = next; }, 750);
        return;
      }
      setTimeout(function () {
        location.href = role === "owner" ? "owner-dashboard.html" : "dashboard.html";
      }, 750);
    }

    /* Demo quick-login buttons: fill the form and submit */
    qsa("[data-demo-login]", form.closest(".auth-card") || document).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.dataset.demoLogin;
        var demo = DEMO[key];
        if (!demo) return;
        clearErrors(form);
        emailInput.value = demo.email;
        passInput.value = demo.password;
        form.dataset.role = demo.role;
        RK.toast({
          type: "info",
          title: "Akun contoh dipilih",
          message: (key === "owner" ? "Pemilik Kos" : "Pencari Kos") + " — mengirim formulir…",
          icon: "zap",
          duration: 2400
        });
        form.requestSubmit();
      });
    });
  }

  /* =========================================================================
     REGISTER
     ========================================================================= */
  function scorePassword(pw) {
    if (!pw) return 0;
    var s = 0;
    if (pw.length >= 8) s++;
    if (pw.length >= 12) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return Math.max(1, Math.min(s, 4));
  }

  var PW_LABELS = ["", "Lemah", "Sedang", "Kuat", "Sangat kuat"];

  function initRegister() {
    var form = qs("#registerForm");
    if (!form) return;
    var nameInput = qs('[data-field="name"]', form);
    var emailInput = qs('[data-field="email"]', form);
    var passInput = qs('[data-field="password"]', form);
    var confirmInput = qs('[data-field="confirm"]', form);
    var termsInput = qs('[data-field="terms"]', form);
    var meter = qs("#pwMeter", form);
    var meterLabel = qs("#pwLabel", form);

    bindPwToggles(form);

    function updateStrength() {
      var pw = passInput.value;
      if (!meter) return;
      if (!pw) { meter.classList.add("hidden"); return; }
      var score = scorePassword(pw);
      meter.classList.remove("hidden");
      meter.dataset.score = String(score);
      if (meterLabel) {
        meterLabel.textContent = PW_LABELS[score];
        meterLabel.className = "pw-label xs lv-" + score;
      }
    }
    passInput.addEventListener("input", updateStrength);

    function validateName() {
      var v = nameInput.value.trim();
      if (!v) return "Nama lengkap wajib diisi.";
      if (v.length < 3) return "Nama minimal 3 karakter.";
      return "";
    }
    function validateEmail() {
      var v = emailInput.value.trim();
      if (!v) return "Email wajib diisi.";
      if (!EMAIL_RE.test(v)) return "Format email belum benar, contoh: nama@email.com";
      return "";
    }
    function validatePass() {
      var v = passInput.value;
      if (!v) return "Kata sandi wajib diisi.";
      if (v.length < 8) return "Kata sandi minimal 8 karakter.";
      if (scorePassword(v) < 2) return "Terlalu lemah — campurkan huruf, angka, dan simbol.";
      return "";
    }
    function validateConfirm() {
      var v = confirmInput.value;
      if (!v) return "Konfirmasi kata sandi wajib diisi.";
      if (v !== passInput.value) return "Konfirmasi kata sandi belum cocok.";
      return "";
    }
    function validateTerms() {
      return termsInput.checked ? "" : "Kamu perlu menyetujui Syarat & Ketentuan untuk mendaftar.";
    }

    bindLiveClear(form, "name", validateName);
    bindLiveClear(form, "email", validateEmail);
    bindLiveClear(form, "password", validatePass);
    bindLiveClear(form, "confirm", validateConfirm);
    termsInput.addEventListener("change", function () {
      if (termsInput.classList.contains("is-error")) setError(form, "terms", validateTerms());
    });
    passInput.addEventListener("input", function () {
      if (confirmInput.value) setError(form, "confirm", validateConfirm());
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);

      var ok = true;
      ok = setError(form, "name", validateName()) && ok;
      ok = setError(form, "email", validateEmail()) && ok;
      ok = setError(form, "password", validatePass()) && ok;
      ok = setError(form, "confirm", validateConfirm()) && ok;
      ok = setError(form, "terms", validateTerms()) && ok;
      if (!ok) {
        firstInvalid(form);
        RK.toast({ type: "error", title: "Pendaftaran belum bisa diproses", message: "Lengkapi kolom yang ditandai merah, ya.", icon: "alert" });
        return;
      }

      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var pass = passInput.value;
      var btn = qs("#registerBtn", form);
      var stop = loadingOn(btn);

      /* Register ke server: akun dibuat dengan role tenant dan cookie sesi
         disetel, sehingga alur register → role → dasbor tetap terhubung. */
      postJson("/api/auth/register", { name: name, email: email, password: pass }).then(function (res) {
        stop();

        if (res.status >= 200 && res.status < 300 && res.data && res.data.user) {
          var u = res.data.user;
          RK.user.set({ name: u.name || name, email: u.email || email, role: u.role || "tenant" });
          RK.store.del("rk_pending_role");
          RK.toast({
            title: "Akun berhasil dibuat!",
            message: "Satu langkah lagi — pilih peran kamu di KosKito.",
            icon: "check-circle"
          });
          setTimeout(function () { location.href = "role.html"; }, 800);
          return;
        }

        if (res.status === 409) {
          setError(form, "email", "Email sudah terdaftar. Gunakan email lain atau masuk.");
          firstInvalid(form);
          RK.toast({ type: "error", title: "Email sudah terdaftar", message: "Coba masuk dengan akun yang sudah ada.", icon: "x-circle" });
          return;
        }

        if (res.status >= 400 && res.status < 500 && res.data && res.data.error) {
          var field = /kata sandi/i.test(res.data.error) ? "password" : "email";
          setError(form, field, res.data.error);
          firstInvalid(form);
          RK.toast({ type: "error", title: "Pendaftaran belum bisa diproses", message: res.data.error, icon: "alert" });
          return;
        }

        /* Jaringan gagal atau server tidak tersedia: mode lokal (demo). */
        RK.user.set({ name: name, email: email, role: "tenant" });
        RK.store.del("rk_pending_role");
        RK.toast({
          title: "Akun berhasil dibuat!",
          message: "Satu langkah lagi — pilih peran kamu di KosKito.",
          icon: "check-circle"
        });
        setTimeout(function () { location.href = "role.html"; }, 800);
      });
    });
  }

  /* =========================================================================
     ROLE SELECTION
     ========================================================================= */
  function initRole() {
    var wrap = qs("#rolePage");
    if (!wrap) return;

    var cards = qsa("[data-role-card]", wrap);
    var continueBtn = qs("#roleContinue", wrap);
    var userChip = qs("#roleUserChip", wrap);
    var selected = null;

    var user = RK.user.get();
    if (user && userChip) {
      userChip.classList.remove("hidden");
      userChip.innerHTML =
        '<span class="avatar avatar-soft">' + RK.esc(RK.initials(user.name)) + "</span>" +
        "<span>Masuk sebagai <strong>" + RK.esc(user.name) + "</strong></span>";
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        selected = card.dataset.roleCard;
        cards.forEach(function (c) {
          var on = c === card;
          c.classList.toggle("is-selected", on);
          c.setAttribute("aria-pressed", String(on));
        });
        if (continueBtn) continueBtn.disabled = false;
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.click(); }
      });
    });

    if (!continueBtn) return;
    continueBtn.addEventListener("click", function () {
      if (!selected) {
        RK.toast({ type: "info", title: "Pilih dulu peranmu", message: "Klik salah satu kartu di atas untuk melanjutkan.", icon: "info" });
        return;
      }

      var label = selected === "owner" ? "Pemilik Kos" : "Pencari Kos";

      if (!RK.user.isLoggedIn()) {
        /* Standalone visit: save the choice, then ask to sign in / register */
        RK.store.set("rk_pending_role", selected);
        RK.modal.open({
          title: "Pilih peran dulu setelah masuk",
          subtitle: "Peran " + label + " kamu sudah disimpan. Masuk atau buat akun untuk melanjutkan.",
          body:
            '<div class="auth-note">' + icon("info") +
            "<span>Tidak ada data yang dikirim ke server. Setiap proses di halaman ini hanya disimpan di perangkat.</span></div>",
          footer:
            '<button class="btn btn-outline" data-daftar>Daftar Baru</button>' +
            '<button class="btn btn-primary" data-masuk>Masuk Sekarang</button>',
          onMount: function (root) {
            qs("[data-daftar]", root).addEventListener("click", function () { location.href = "register.html"; });
            qs("[data-masuk]", root).addEventListener("click", function () { location.href = "login.html"; });
          }
        });
        return;
      }

      var current = RK.user.get() || {};
      var patched = {};
      Object.keys(current).forEach(function (k) { patched[k] = current[k]; });
      patched.role = selected;

      RK.withLoading(continueBtn, 800, function () {
        RK.user.set(patched);
        RK.toast({
          title: "Peran disimpan: " + label,
          message: "Kamu bisa mengganti peran kapan saja lewat Pengaturan.",
          icon: "check-circle"
        });
        setTimeout(function () {
          location.href = selected === "owner" ? "owner-dashboard.html" : "dashboard.html";
        }, 750);
      });
    });
  }

  /* =========================================================================
     FORGOT PASSWORD
     ========================================================================= */
  function initForgot() {
    var form = qs("#forgotForm");
    if (!form) return;

    var success = qs("#forgotSuccess");
    var successMail = qs("#forgotSentTo", success);
    var emailInput = qs('[data-field="email"]', form);
    var resendBtn = qs("#resendBtn");
    var timer = null;

    bindPwToggles(form);

    function validateEmail() {
      var v = emailInput.value.trim();
      if (!v) return "Email wajib diisi.";
      if (!EMAIL_RE.test(v)) return "Format email belum benar, contoh: nama@email.com";
      return "";
    }
    bindLiveClear(form, "email", validateEmail);

    function startCountdown(seconds) {
      if (!resendBtn) return;
      if (timer) clearInterval(timer);
      var left = seconds;
      resendBtn.disabled = true;
      resendBtn.innerHTML = '<span class="spinner spinner-green"></span><span data-count>' + left + " detik lagi</span>";
      var countEl = qs("[data-count]", resendBtn);
      timer = setInterval(function () {
        left--;
        if (left <= 0) {
          clearInterval(timer);
          timer = null;
          resendBtn.disabled = false;
          resendBtn.innerHTML = icon("refresh", "icon-sm") + "Kirim ulang tautan";
        } else if (countEl) {
          countEl.textContent = left + " detik lagi";
        }
      }, 1000);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);
      if (!setError(form, "email", validateEmail())) {
        firstInvalid(form);
        RK.toast({ type: "error", title: "Email belum valid", message: "Periksa kembali alamat emailmu.", icon: "alert" });
        return;
      }

      var email = emailInput.value.trim();
      RK.withLoading(qs("#forgotBtn", form), 1100, function () {
        if (successMail) successMail.innerHTML = icon("mail", "icon-sm") + "<span>" + RK.esc(email) + "</span>";
        form.classList.add("hidden");
        if (success) {
          success.classList.remove("hidden");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        startCountdown(60);
        RK.toast({
          title: "Tautan reset dikirim",
          message: "Cek kotak masuk " + email + " — tidak ada email sungguhan.",
          icon: "mail",
          duration: 4200
        });
      });
    });

    if (resendBtn) {
      resendBtn.addEventListener("click", function () {
        if (resendBtn.disabled) return;
        RK.withLoading(resendBtn, 700, function () {
          startCountdown(60);
          RK.toast({ type: "info", title: "Tautan dikirim ulang", message: "Tautan baru berlaku 30 menit.", icon: "refresh" });
        });
      });
    }

    var backBtn = qs("#backToLogin");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (timer) clearInterval(timer);
        location.href = "login.html";
      });
    }

    var otherBtn = qs("#useOtherEmail");
    if (otherBtn) {
      otherBtn.addEventListener("click", function () {
        if (timer) clearInterval(timer);
        if (success) success.classList.add("hidden");
        form.classList.remove("hidden");
        emailInput.value = "";
        emailInput.focus();
      });
    }

    var copyBtn = qs("#copyResetLink");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var link = "https://koskito.vercel.app";
        var done = function () { RK.toast({ title: "Tautan disalin", message: link, icon: "copy" }); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(done).catch(done);
        } else { done(); }
      });
    }
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    bindPwToggles(document);
    initLogin();
    initRegister();
    initRole();
    initForgot();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
