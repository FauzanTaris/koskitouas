/* ==========================================================================
   KosKito — Core runtime
   Shared icons, formatting, state, header/footer, toasts, modals, cards.
   Loaded synchronously in <head> before page scripts run.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- Storage ---------------- */
  var mem = {};
  var store = {
    get: function (k, fallback) {
      try {
        var v = localStorage.getItem(k);
        return v === null ? (k in mem ? mem[k] : fallback) : JSON.parse(v);
      } catch (e) { return k in mem ? mem[k] : fallback; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    },
    del: function (k) {
      delete mem[k];
      try { localStorage.removeItem(k); } catch (e) {}
    }
  };

  /* ---------------- Tiny DOM helpers ---------------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function h(html) {
    var t = document.createElement("template");
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- Formatting ---------------- */
  var nf = new Intl.NumberFormat("id-ID");
  function rupiah(n) { return "Rp" + nf.format(Math.round(Number(n) || 0)); }
  function rupiahShort(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return "Rp" + (n / 1e9).toFixed(1).replace(".", ",") + " M";
    if (n >= 1e6) return "Rp" + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1).replace(".", ",") + " jt";
    if (n >= 1e3) return "Rp" + Math.round(n / 1e3) + " rb";
    return "Rp" + nf.format(n);
  }
  var MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  function toDate(v) { return v instanceof Date ? v : new Date(v); }
  function fmtDate(v, opts) {
    if (!v) return "-";
    opts = opts || {};
    var d = toDate(v);
    if (isNaN(d)) return "-";
    var day = d.getDate();
    var mon = opts.long ? MONTHS[d.getMonth()] : MONTHS_SHORT[d.getMonth()];
    var s = (opts.day !== false ? day + " " : "") + mon + (opts.year !== false ? " " + d.getFullYear() : "");
    if (opts.weekday) s = DAYS[d.getDay()] + ", " + s;
    if (opts.time) s += ", " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
    return s;
  }
  function fmtDateInput(d) {
    d = toDate(d);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function addDays(v, n) { var d = toDate(v); d.setDate(d.getDate() + n); return d; }
  function relativeTime(v) {
    var diff = (Date.now() - toDate(v).getTime()) / 1000;
    if (diff < 60) return "Baru saja";
    if (diff < 3600) return Math.floor(diff / 60) + " menit lalu";
    if (diff < 86400) return Math.floor(diff / 3600) + " jam lalu";
    if (diff < 604800) return Math.floor(diff / 86400) + " hari lalu";
    return fmtDate(v, { year: false });
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ---------------- Icons (24x24 stroke set) ---------------- */
  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.2-4.2"/>',
    "map-pin": '<path d="M20 10.5c0 5.8-8 11.5-8 11.5s-8-5.7-8-11.5a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10.3" r="2.9"/>',
    star: '<path d="m12 3 2.7 5.55 6.1.88-4.4 4.3 1.04 6.07L12 16.9l-5.44 2.9 1.04-6.07-4.4-4.3 6.1-.88Z"/>',
    heart: '<path d="M20.8 5.7a5.3 5.3 0 0 0-7.5 0L12 7l-1.3-1.3a5.3 5.3 0 1 0-7.5 7.5L12 22l8.8-8.8a5.3 5.3 0 0 0 0-7.5Z"/>',
    "share-2": '<circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.3 13.3 7.4 4M15.7 6.7 8.3 10.7"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    "calendar-check": '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="m9 15 2 2 4-4"/>',
    "chevron-down": '<path d="m6 9.5 6 6 6-6"/>',
    "chevron-up": '<path d="m6 14.5 6-6 6 6"/>',
    "chevron-left": '<path d="m14.5 6-6 6 6 6"/>',
    "chevron-right": '<path d="m9.5 6 6 6-6 6"/>',
    "chevrons-left": '<path d="m17.5 6-6 6 6 6M11 6l-6 6 6 6"/>',
    "chevrons-right": '<path d="m6.5 6 6 6-6 6M13 6l6 6-6 6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m5 12.5 5 5 9-11"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5.1-5.6"/>',
    "x-circle": '<circle cx="12" cy="12" r="9"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "more-vertical": '<circle cx="12" cy="5.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.3" fill="currentColor" stroke="none"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.6 7.6 0 0 1 15 0"/>',
    users: '<circle cx="9.5" cy="8" r="3.6"/><path d="M2.8 20.4a6.9 6.9 0 0 1 13.4 0"/><path d="M16.4 4.7a3.6 3.6 0 0 1 0 6.6M18.4 14.4a6.9 6.9 0 0 1 2.8 5.4"/>',
    home: '<path d="M3.5 10.4 12 3.6l8.5 6.8V20a1.4 1.4 0 0 1-1.4 1.4h-4.4v-6.2H9.3v6.2H4.9A1.4 1.4 0 0 1 3.5 20Z"/>',
    building: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M10.5 20.5v-4h3v4"/>',
    "building-2": '<path d="M3.5 20.5V6.2a1.4 1.4 0 0 1 1.4-1.4h6.2a1.4 1.4 0 0 1 1.4 1.4v14.3"/><path d="M12.5 9.5h5.6a1.4 1.4 0 0 1 1.4 1.4v9.6"/><path d="M6.5 8.5h3M6.5 12.5h3M6.5 16.5h3M15.5 13h1.5M15.5 16.5h1.5M2 20.5h20"/>',
    bed: '<path d="M3 18.5v-7.2a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7.2"/><path d="M3 15.4h18"/><path d="M6.5 9.3V7.4a1.5 1.5 0 0 1 1.5-1.5h3.2a1.5 1.5 0 0 1 1.5 1.5v1.9"/>',
    sofa: '<path d="M4 11V8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5V11"/><path d="M3 12.6a1.8 1.8 0 0 1 3.6 0V15h10.8v-2.4a1.8 1.8 0 0 1 3.6 0V18H3Z"/><path d="M6.5 18v1.6M17.5 18v1.6"/>',
    wifi: '<path d="M2.8 8.6a15 15 0 0 1 18.4 0"/><path d="M6.2 12.3a9.6 9.6 0 0 1 11.6 0"/><path d="M9.4 15.8a4.6 4.6 0 0 1 5.2 0"/><circle cx="12" cy="19" r="1.1" fill="currentColor" stroke="none"/>',
    droplet: '<path d="M12 3.2 6.9 8.9a7 7 0 1 0 10.2 0Z"/>',
    shower: '<path d="M6 20.5V5.6A2.6 2.6 0 0 1 8.6 3h.8A2.6 2.6 0 0 1 12 5.6"/><path d="M4.5 11.5h9"/><path d="M6.5 15v1.6M9.5 15.6v1.6M12.5 15v1.6"/><path d="M17.5 20.5a4.5 4.5 0 0 0-4.5-4.5"/>',
    car: '<path d="M4.6 16.5v2.2a1.2 1.2 0 0 1-1.2 1.2H2.6"/><path d="M19.4 16.5v2.2a1.2 1.2 0 0 0 1.2 1.2h.8"/><path d="M2.8 16.5v-3.7c0-.6.2-1.1.6-1.5l1.9-2a2 2 0 0 1 1.5-.6h10.2a2 2 0 0 1 1.5.6l1.9 2c.4.4.6.9.6 1.5v3.7a1.2 1.2 0 0 1-1.2 1.2H4a1.2 1.2 0 0 1-1.2-1.2Z"/><path d="M3.6 12.6h16.8"/><circle cx="7.2" cy="16" r="1.1"/><circle cx="16.8" cy="16" r="1.1"/>',
    parking: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M9.6 17V7.5h3.1a2.9 2.9 0 0 1 0 5.8H9.6"/>',
    snowflake: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5"/><path d="m9.6 5.1 2.4 2.4 2.4-2.4M9.6 18.9l2.4-2.4 2.4 2.4"/><path d="m4.5 11.4 1.4-3.3 3.3-1M19.5 12.6l-1.4 3.3-3.3 1"/>',
    utensils: '<path d="M7 3v7.5a2.2 2.2 0 0 0 4.4 0V3"/><path d="M9.2 10.7V21"/><path d="M17.5 3c-1.4 1.2-2.2 3-2.2 5.2 0 1.6.7 2.6 2.2 3V21"/>',
    laundry: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><circle cx="12" cy="14" r="4.4"/><path d="M8 6.4h.01M11 6.4h.01"/><path d="M10.3 13.4a1.7 1.7 0 0 1 3.4 0"/>',
    wardrobe: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M12 3.5v17"/><path d="M10.2 11.2h.01M13.8 11.2h.01"/>',
    lamp: '<path d="M8.5 3.5h7l2.5 7H6Z"/><path d="M12 10.5V17"/><path d="M8.5 20.5h7"/><path d="M12 17a3.5 3.5 0 0 0-3.5 3.5h7A3.5 3.5 0 0 0 12 17Z"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
    shield: '<path d="M12 21.2s7.4-3.7 7.4-9.2V5.6L12 3 4.6 5.6v6.4c0 5.5 7.4 9.2 7.4 9.2Z"/><path d="m9.2 11.8 2 2 3.6-3.8"/>',
    "shield-check": '<path d="M12 21.2s7.4-3.7 7.4-9.2V5.6L12 3 4.6 5.6v6.4c0 5.5 7.4 9.2 7.4 9.2Z"/><path d="m9.2 11.8 2 2 3.6-3.8"/>',
    phone: '<path d="M21 16.4v2.6a2 2 0 0 1-2.2 2 19.4 19.4 0 0 1-8.5-3 19.1 19.1 0 0 1-5.9-5.9 19.4 19.4 0 0 1-3-8.6A2 2 0 0 1 3.4 3.3H6a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L7.1 11a15.5 15.5 0 0 0 5.9 5.9l1-1.1a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    message: '<path d="M20.5 11.6a7.7 7.7 0 0 1-8.3 7.7 8.6 8.6 0 0 1-3.4-.7L4 20.5l1.9-4.6a7.6 7.6 0 0 1-.8-3.5 7.7 7.7 0 0 1 7.7-7.7 7.7 7.7 0 0 1 7.7 6.8Z"/>',
    "message-square": '<path d="M20.5 14.4a2.6 2.6 0 0 1-2.6 2.6H8.4L4 20.5V5.6A2.6 2.6 0 0 1 6.6 3h11.3A2.6 2.6 0 0 1 20.5 5.6Z"/>',
    bell: '<path d="M18.2 15.5V10a6.2 6.2 0 1 0-12.4 0v5.5L4 18h16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    settings: '<path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2.4"/><circle cx="9" cy="16.5" r="2.4"/>',
    sliders: '<path d="M5 4.5v6M5 14.5v5M12 4.5v3M12 11.5v8M19 4.5v9M19 17.5v2"/><circle cx="5" cy="12.5" r="2"/><circle cx="12" cy="9.5" r="2"/><circle cx="19" cy="15.5" r="2"/>',
    chart: '<path d="M4 20.5V4"/><path d="M4 20.5h16.5"/><rect x="7.5" y="12" width="3" height="5.5" rx="1"/><rect x="12.5" y="8" width="3" height="9.5" rx="1"/><rect x="17.5" y="14" width="3" height="3.5" rx="1"/>',
    "trending-up": '<path d="m3.5 16.5 5.5-5.5 3.5 3.5 7.5-7.5"/><path d="M15 7h5v5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    edit: '<path d="M12 20.5h8.5"/><path d="M16.6 3.9a2.1 2.1 0 0 1 3 3L7.5 19l-4.2 1.2L4.5 16Z"/>',
    trash: '<path d="M4 6.5h16"/><path d="M9 6.5V4.8A1.3 1.3 0 0 1 10.3 3.5h3.4A1.3 1.3 0 0 1 15 4.8v1.7"/><path d="M6.5 6.5 7.3 20a1.4 1.4 0 0 0 1.4 1.3h6.6a1.4 1.4 0 0 0 1.4-1.3l.8-13.5"/><path d="M10.5 10.5v6.5M13.5 10.5v6.5"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.1"/>',
    "eye-off": '<path d="M9.9 5.9A9.7 9.7 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17.4 17.4 0 0 1-3.4 4.2M6.6 7.6A16.9 16.9 0 0 0 2.5 12S6 18.2 12 18.2c1.4 0 2.7-.3 3.8-.8"/><path d="M9.9 9.9a3.1 3.1 0 0 0 4.3 4.3"/><path d="m3.5 3.5 17 17"/>',
    "arrow-right": '<path d="M4.5 12h15"/><path d="m13.5 6 6 6-6 6"/>',
    "arrow-left": '<path d="M19.5 12h-15"/><path d="m10.5 6-6 6 6 6"/>',
    "arrow-up-right": '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    "external-link": '<path d="M13.5 4.5H19.5v6"/><path d="M11 13 19.5 4.5"/><path d="M18 14.5v4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    filter: '<path d="M21 4.5H3l7.3 8.5v5.8l3.4 1.7V13Z"/>',
    list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><circle cx="4.4" cy="6.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.4" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.4" cy="17.5" r="1.2" fill="currentColor" stroke="none"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    map: '<path d="m9 4.5-6 2.4v12.6l6-2.4 6 2.4 6-2.4V4.5l-6 2.4Z"/><path d="M9 4.5v12.6M15 6.9v12.6"/>',
    navigation: '<path d="M20.5 3.5 3.5 10.7l7.3 2.5 2.5 7.3Z"/>',
    camera: '<path d="M20.5 18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.6-2.5h3.8L15.5 7h3a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13.2" r="3.6"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2.4"/><path d="m15.5 10.5 6-3.2v9.4l-6-3.2Z"/>',
    send: '<path d="M21 3.5 10.5 14"/><path d="M21 3.5 14.5 21l-4-7-7-4Z"/>',
    wallet: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h11.5a2 2 0 0 1 2 2v1.5"/><rect x="3.5" y="7.5" width="17" height="13" rx="2.4"/><path d="M16.5 14h.01"/>',
    key: '<circle cx="8" cy="15.5" r="4.5"/><path d="m11.3 12.3 8.2-8.2"/><path d="m16.5 7.1 2.4 2.4M14.2 9.4l2.4 2.4"/>',
    "log-out": '<path d="M9.5 20.5H5.6A1.6 1.6 0 0 1 4 18.9V5.1a1.6 1.6 0 0 1 1.6-1.6h3.9"/><path d="m15.5 16.5 4.5-4.5-4.5-4.5"/><path d="M20 12H9.5"/>',
    "help-circle": '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2.2-2.5 3.6"/><path d="M12 17h.01"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.4"/><path d="m3.5 7 7.4 5.3a2 2 0 0 0 2.2 0L20.5 7"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.4"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6h.01"/>',
    alert: '<path d="M10.3 4.2 2.8 17.4a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5V14"/><path d="M12 17.3h.01"/>',
    zap: '<path d="M13.5 2.5 4 13.7h6.6L9.8 21.5l9.7-11.4h-6.7Z"/>',
    percent: '<path d="m19 5-14 14"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    tag: '<path d="M20.5 12.7 12.8 20.4a2 2 0 0 1-2.8 0l-6.4-6.4a2 2 0 0 1-.6-1.6l.5-6a2 2 0 0 1 1.9-1.9l6-.5a2 2 0 0 1 1.6.6l6.4 6.4a2 2 0 0 1 0 2.8Z"/><circle cx="8.4" cy="8.4" r="1.3"/>',
    door: '<path d="M4.5 20.5V4.6A1.6 1.6 0 0 1 6.1 3h9.4a1.6 1.6 0 0 1 1.6 1.6v17"/><path d="M3 20.5h18"/><path d="M13 12.2h.01"/>',
    graduation: '<path d="M12 4 2.5 9 12 14l9.5-5Z"/><path d="M6.5 11.3v4.4c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.4"/><path d="M21.5 9v5.5"/>',
    train: '<rect x="5" y="3.5" width="14" height="12.5" rx="3"/><path d="M5 10.5h14"/><path d="M8.5 19.5 6.5 22M15.5 19.5 17.5 22"/><path d="M9 13.4h.01M15 13.4h.01"/><path d="M4.5 16h15"/>',
    store: '<path d="M4 9.5V19a1.6 1.6 0 0 0 1.6 1.6h12.8A1.6 1.6 0 0 0 20 19V9.5"/><path d="M3 9.5 5 4h14l2 5.5a3 3 0 0 1-5.5 1.7 3 3 0 0 1-5 0A3 3 0 0 1 3 9.5Z"/>',
    coffee: '<path d="M4 8.5h13v5.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 9.8h1.6a2.6 2.6 0 0 1 0 5.2H17"/><path d="M7.5 2.5v3M11 2.5v3M14.5 2.5v3"/>',
    maximize: '<path d="M8.5 3.5H5.4A1.9 1.9 0 0 0 3.5 5.4v3.1M15.5 3.5h3.1A1.9 1.9 0 0 1 20.5 5.4v3.1M8.5 20.5H5.4A1.9 1.9 0 0 1 3.5 18.6v-3.1M15.5 20.5h3.1a1.9 1.9 0 0 0 1.9-1.9v-3.1"/>',
    refresh: '<path d="M20.5 4.5v5h-5"/><path d="M3.5 19.5v-5h5"/><path d="M19.4 9.5A7.6 7.6 0 0 0 6.2 7.2L3.5 9.5M4.6 14.5a7.6 7.6 0 0 0 13.2 2.3l2.7-2.3"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.2"/><path d="M5.5 15.5A2 2 0 0 1 3.5 13.5v-8A2 2 0 0 1 5.5 3.5h8a2 2 0 0 1 2 2"/>',
    link: '<path d="M10 13.5a4.5 4.5 0 0 0 6.8.5l2.5-2.5a4.5 4.5 0 0 0-6.4-6.4L11.5 6.5"/><path d="M14 10.5a4.5 4.5 0 0 0-6.8-.5l-2.5 2.5a4.5 4.5 0 0 0 6.4 6.4l1.4-1.4"/>',
    download: '<path d="M12 3.5v12"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M4 20.5h16"/>',
    upload: '<path d="M12 16.5v-12"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 20.5h16"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 17.5 4.8-4.4a2 2 0 0 1 2.7 0l4.3 3.9"/>',
    "file-text": '<path d="M14 3.5H6.6A2.1 2.1 0 0 0 4.5 5.6v12.8a2.1 2.1 0 0 0 2.1 2.1h10.8a2.1 2.1 0 0 0 2.1-2.1V8.5Z"/><path d="M14 3.5v5h5.5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
    "clipboard": '<rect x="5.5" y="4.5" width="13" height="17" rx="2.2"/><path d="M9.2 4.5V3.8A1.3 1.3 0 0 1 10.5 2.5h3a1.3 1.3 0 0 1 1.3 1.3v.7"/><path d="M9 11h6M9 15h4"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10.2 8.8 15.5 12l-5.3 3.2Z"/>',
    "rotate-3d": '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"/><path d="M12 3.5c2.6 1.4 4.3 4 4.6 7"/><path d="M20.5 12c-1.6 2.6-4.2 4.3-7 4.6"/><ellipse cx="12" cy="12" rx="8.5" ry="3.6"/>',
    inbox: '<path d="M20.5 12.5h-5l-1.6 2.6h-3.8L8.5 12.5h-5"/><path d="M6.3 5.2 3.5 12.5v4.6a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4.6l-2.8-7.3A2 2 0 0 0 15.8 4H8.2a2 2 0 0 0-1.9 1.2Z"/>',
    "trending-down": '<path d="m3.5 7.5 5.5 5.5 3.5-3.5 7.5 7.5"/><path d="M15 17h5v-5"/>',
    crown: '<path d="M3.5 17.5h17l1.2-10-5.4 3.7L12 4.5 7.7 11.2 2.3 7.5Z"/><path d="M5.5 20.5h13"/>',
    sparkles: '<path d="m12 3.5 1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7Z"/><path d="M18.5 15.5 19.4 18l2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9Z"/>',
    megaphone: '<path d="M3.5 10.5v3a2 2 0 0 0 2 2h1.6L18 21V3L7.1 8.5H5.5a2 2 0 0 0-2 2Z"/><path d="M7.1 15.5 8.5 20.5"/><path d="M20.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M4.3 4.3l1.6 1.6M18.1 18.1l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.3 19.7l1.6-1.6M18.1 5.9l1.6-1.6"/>',
    tv: '<rect x="2.5" y="7" width="19" height="13" rx="2.4"/><path d="m8 2.8 4 4.2 4-4.2"/>',
    fridge: '<rect x="5.5" y="2.5" width="13" height="19" rx="2.4"/><path d="M5.5 10h13"/><path d="M9 6v2M9 13v3"/>',
    dumbbell: '<path d="M4 9.5v5M7.2 6.8v10.4M16.8 6.8v10.4M20 9.5v5M7.2 12h9.6"/>',
    briefcase: '<rect x="2.8" y="7.2" width="18.4" height="13.3" rx="2.4"/><path d="M8.2 7.2V5.6A1.6 1.6 0 0 1 9.8 4h4.4a1.6 1.6 0 0 1 1.6 1.6v1.6"/><path d="M2.8 12.6h18.4"/>',
    buildingcheck: '<path d="M4.5 20.5V4.6A1.6 1.6 0 0 1 6.1 3h7.4a1.6 1.6 0 0 1 1.6 1.6V20.5"/><path d="M15.5 10.5h3.4a1.6 1.6 0 0 1 1.6 1.6v8.4"/><path d="M3 20.5h18"/><path d="M8 7.5h3M8 11.5h3M8 15.5h3"/><path d="m15.5 17.5 1.6 1.6 3.2-3.4"/>'
  };

  function icon(name, cls) {
    var body = P[name] || P.info;
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + body + "</svg>";
  }

  /* ---------------- Toasts ---------------- */
  var toastStack;
  function toast(opts) {
    if (typeof opts === "string") opts = { title: opts };
    if (!toastStack) {
      toastStack = h('<div class="toast-stack" role="status" aria-live="polite"></div>');
      document.body.appendChild(toastStack);
    }
    var type = opts.type || "success";
    var iconName = opts.icon || (type === "error" ? "alert" : type === "info" ? "info" : type === "amber" ? "megaphone" : "check-circle");
    var node = h(
      '<div class="toast toast-' + type + '">' +
        icon(iconName, "t-icon") +
        "<div><strong>" + esc(opts.title || "Berhasil") + "</strong>" +
        (opts.message ? "<p>" + esc(opts.message) + "</p>" : "") + "</div></div>"
    );
    toastStack.appendChild(node);
    var timer = setTimeout(close, opts.duration || 3600);
    node.addEventListener("click", function () { clearTimeout(timer); close(); });
    function close() {
      node.classList.add("leaving");
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 220);
    }
    return { close: close };
  }

  /* ---------------- Modal ---------------- */
  var activeModal = null;
  function openModal(opts) {
    closeModal();
    var size = opts.size === "lg" ? " modal-lg" : "";
    var overlay = h(
      '<div class="modal-overlay"><div class="modal' + size + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || "Dialog") + '">' +
        '<div class="modal-head"><div><h3>' + esc(opts.title || "") + "</h3>" +
        (opts.subtitle ? '<p class="sm muted mt-2">' + esc(opts.subtitle) + "</p>" : "") + "</div>" +
        '<button class="modal-close" data-close aria-label="Tutup">' + icon("x") + "</button></div>" +
        '<div class="modal-body"></div><div class="modal-foot"></div>' +
      "</div></div>"
    );
    var bodyEl = qs(".modal-body", overlay);
    if (typeof opts.body === "string") bodyEl.innerHTML = opts.body;
    else if (opts.body) bodyEl.appendChild(opts.body);
    var footEl = qs(".modal-foot", overlay);
    if (opts.footer) footEl.innerHTML = opts.footer;
    else footEl.remove();

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    activeModal = overlay;

    overlay.addEventListener("mousedown", function (e) {
      if (e.target === overlay && opts.dismissible !== false) closeModal();
    });
    overlay._dismissible = opts.dismissible !== false;
    qs("[data-close]", overlay).addEventListener("click", closeModal);
    if (opts.onMount) opts.onMount(overlay);
    var first = qs("input, button:not([data-close]), select, textarea", overlay);
    if (first) setTimeout(function () { first.focus(); }, 60);
    return overlay;
  }
  function closeModal() {
    if (!activeModal) return;
    if (activeModal.parentNode) activeModal.parentNode.removeChild(activeModal);
    activeModal = null;
    document.body.style.overflow = "";
  }
  /* Tutup modal dengan tombol Escape */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !activeModal) return;
    if (activeModal._dismissible === false) return;
    e.preventDefault();
    closeModal();
  });
  function confirmDialog(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var overlay = openModal({
        title: opts.title || "Konfirmasi",
        body:
          '<div class="row gap-4" style="align-items:flex-start">' +
          '<div class="empty-icon" style="width:48px;height:48px;margin:0;flex:none;background:' +
          (opts.danger ? "var(--red-100)" : "var(--green-100)") + ";color:" + (opts.danger ? "var(--red-600)" : "var(--green-600)") + '">' +
          icon(opts.danger ? "alert" : "help-circle") + "</div>" +
          '<p class="sm text-2" style="line-height:1.7">' + esc(opts.message || "Apakah kamu yakin?") + "</p></div>",
        footer:
          '<button class="btn btn-outline" data-no>Batal</button>' +
          '<button class="btn ' + (opts.danger ? "btn-danger" : "btn-primary") + '" data-yes>' + esc(opts.confirmText || "Ya, lanjutkan") + "</button>",
        onMount: function (root) {
          qs("[data-no]", root).addEventListener("click", function () { closeModal(); resolve(false); });
          qs("[data-yes]", root).addEventListener("click", function () { closeModal(); resolve(true); });
        }
      });
      return overlay;
    });
  }

  /* ---------------- Loading state on buttons ---------------- */
  function withLoading(btn, ms, done) {
    if (!btn) return Promise.resolve();
    var html = btn.innerHTML;
    var w = btn.offsetWidth;
    btn.style.minWidth = w + "px";
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>' + (btn.dataset.loadingLabel ? " " + btn.dataset.loadingLabel : "");
    return new Promise(function (resolve) {
      setTimeout(function () {
        btn.disabled = false;
        btn.innerHTML = html;
        btn.style.minWidth = "";
        if (done) done();
        resolve();
      }, ms || 900);
    });
  }

  /* ---------------- State: user, favorites, bookings ---------------- */
  var KEYS = { user: "rk_user", fav: "rk_fav", bookings: "rk_bookings", chat: "rk_chat", owner: "rk_owner_data", drafts: "rk_drafts", seen: "rk_seen" };

  /* ---------------- Real backend sync (localStorage fallback) ----------------
     Jika API tersedia (situs dijalankan dari server KosKito), state pengguna
     disimpan juga ke server. Jika tidak, perilaku lokal tetap persis sama. */
  var API = {
    base: window.RK_API_BASE || "",
    available: false,
    email: "",
    timer: null,
    queue: {},
    emailOf: function () {
      var u = store.get(KEYS.user, null);
      return (u && u.email) || API.email || "";
    },
    request: function (path, opts, cb) {
      if (!API.available && path.indexOf("/api/health") !== 0) return cb && cb(null);
      opts = opts || {};
      opts.headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      if (ctrl) opts.signal = ctrl.signal;
      var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 3000) : null;
      fetch(API.base + path, opts)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { if (to) clearTimeout(to); cb && cb(d); })
        .catch(function () { if (to) clearTimeout(to); cb && cb(null); });
    },
    mirror: function (key, value) {
      var email = API.emailOf();
      if (!email) return;
      API.queue[key] = value;
      if (API.timer) clearTimeout(API.timer);
      API.timer = setTimeout(function () {
        var state = API.queue;
        API.queue = {};
        API.timer = null;
        API.request("/api/state", {
          method: "PUT",
          body: JSON.stringify({ email: email, state: state })
        });
      }, 250);
    },
    hydrate: function () {
      var email = API.emailOf();
      if (!email) return;
      API.request("/api/state?email=" + encodeURIComponent(email), {}, function (d) {
        if (!d || !d.state) return;
        Object.keys(d.state).forEach(function (k) {
          if (/^rk_/.test(k) && store.get(k, null) === null) storeSetLocal(k, d.state[k]);
        });
        document.dispatchEvent(new CustomEvent("rk:sync", { detail: { email: email } }));
      });
    },
    init: function () {
      API.request("/api/health", {}, function (d) {
        if (!d || !d.ok) return;
        API.available = true;
        API.hydrate();
      });
    }
  };
  var storeSetLocal = store.set;
  store.setLocal = storeSetLocal;
  store.set = function (k, v) {
    storeSetLocal(k, v);
    API.mirror(k, v);
  };
  API.init();

  var user = {
    get: function () { return store.get(KEYS.user, null); },
    set: function (u) { store.set(KEYS.user, u); renderHeader(); },
    clear: function () { store.del(KEYS.user); renderHeader(); },
    isLoggedIn: function () { return !!store.get(KEYS.user, null); },
    isOwner: function () { var u = store.get(KEYS.user, null); return !!u && u.role === "owner"; }
  };

  var favorites = {
    list: function () { return store.get(KEYS.fav, []); },
    has: function (id) { return favorites.list().indexOf(id) > -1; },
    count: function () { return favorites.list().length; },
    toggle: function (id) {
      var l = favorites.list();
      var i = l.indexOf(id);
      var added = i === -1;
      if (added) l.push(id); else l.splice(i, 1);
      store.set(KEYS.fav, l);
      qsa('[data-fav="' + id + '"]').forEach(function (b) { b.classList.toggle("is-active", added); b.setAttribute("aria-pressed", added); });
      document.dispatchEvent(new CustomEvent("rk:fav", { detail: { id: id, added: added } }));
      return added;
    },
    clear: function () { store.set(KEYS.fav, []); }
  };

  var bookings = {
    list: function () { return store.get(KEYS.bookings, []); },
    add: function (b) {
      var l = bookings.list();
      b.id = "BK" + String(1000 + l.length + 1);
      b.createdAt = new Date().toISOString();
      l.unshift(b);
      store.set(KEYS.bookings, l);
      return b;
    },
    update: function (id, patch) {
      var l = bookings.list();
      var b = l.filter(function (x) { return x.id === id; })[0];
      if (b) { Object.keys(patch).forEach(function (k) { b[k] = patch[k]; }); store.set(KEYS.bookings, l); }
      return b;
    },
    get: function (id) { return bookings.list().filter(function (x) { return x.id === id; })[0] || null; },
    ofProperty: function (pid) { return bookings.list().filter(function (x) { return x.propertyId === pid; }); }
  };

  function needLogin(next) {
    if (user.isLoggedIn()) return true;
    store.set("rk_next", next || location.pathname + location.search);
    toast({ type: "info", title: "Masuk dulu ya", message: "Kamu perlu masuk untuk melanjutkan.", icon: "user" });
    setTimeout(function () { location.href = "login.html"; }, 900);
    return false;
  }

  /* ---------------- Property UI components ---------------- */
  var FACILITY_META = null;
  function facilityMeta() {
    if (!FACILITY_META) FACILITY_META = (window.RK_DATA && RK_DATA.facilities) || [];
    return FACILITY_META;
  }
  function facilityById(id) {
    var list = facilityMeta();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, label: id, icon: "check" };
  }
  function priceDisplay(price, opts) {
    opts = opts || {};
    return (
      '<span class="price ' + (opts.large ? "price-lg" : "") + '">' + rupiah(price) +
      ' <span class="per">/ ' + (opts.period || "bulan") + "</span></span>"
    );
  }
  function ratingBadge(rating, reviews) {
    return (
      '<span class="rating">' + icon("star") + rating.toFixed(1) +
      (reviews != null ? ' <span class="rating-count">(' + nf.format(reviews) + ")</span>" : "") + "</span>"
    );
  }
  function availabilityBadge(p) {
    var left = p.availableRooms, total = p.totalRooms;
    if (left <= 0) return '<span class="availability avail-none">Penuh</span>';
    if (left <= 2) return '<span class="availability avail-low">Sisa ' + left + " kamar</span>";
    return '<span class="availability avail-ok">' + left + " dari " + total + " kamar tersedia</span>";
  }
  function facilityChips(ids, max) {
    max = max || 3;
    var out = [];
    for (var i = 0; i < ids.length && i < max; i++) {
      var f = facilityById(ids[i]);
      out.push('<span class="facility">' + icon(f.icon) + esc(f.label) + "</span>");
    }
    if (ids.length > max) out.push('<span class="facility muted">+' + (ids.length - max) + "</span>");
    return out.join("");
  }
  function propertyCard(p, opts) {
    opts = opts || {};
    var fav = favorites.has(p.id);
    var tag = p.tag || (p.promo ? p.promo.label : null);
    return (
      '<article class="prop-card" data-prop="' + p.id + '">' +
        '<div class="prop-media">' +
          '<a href="property.html?id=' + p.id + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' +
          "</a>" +
          (tag ? '<span class="badge badge-' + (p.promo ? "amber" : "green") + '">' + (p.promo ? icon("zap") : "") + esc(tag) + "</span>" : "") +
          '<button class="prop-fav' + (fav ? " is-active" : "") + '" data-fav="' + p.id + '" aria-pressed="' + fav + '" aria-label="Simpan ' + esc(p.name) + '">' + icon("heart") + "</button>" +
          '<span class="prop-count">' + icon("image") + " " + p.images.length + "</span>" +
        "</div>" +
        '<div class="prop-body">' +
          '<div class="prop-top"><span class="prop-cat">' + esc(p.category) + "</span>" + ratingBadge(p.rating, p.reviews) + "</div>" +
          '<a href="property.html?id=' + p.id + '"><h3 class="prop-name clamp-2">' + esc(p.name) + "</h3></a>" +
          '<p class="prop-loc">' + icon("map-pin") + esc(p.district) + ", " + esc(p.city) + "</p>" +
          (opts.dist && opts.dist[p.id]
            ? '<p class="prop-dist">' + icon("navigation") + esc(opts.dist[p.id]) + " dari " + esc(opts.distFrom || "pusat kota") + "</p>"
            : "") +
          '<div class="prop-facs">' + facilityChips(p.facilities, 3) + "</div>" +
          '<div class="prop-foot"><div>' +
            '<span class="label">Mulai dari</span><br>' +
            priceDisplay(p.price, { large: true }) +
          "</div><div style=\"text-align:right\">" +
            availabilityBadge(p) +
          "</div></div>" +
        "</div>" +
      "</article>"
    );
  }
  function propertyGrid(list, opts) {
    if (!list.length) return "";
    return list.map(function (p) { return propertyCard(p, opts); }).join("");
  }

  /* ---------------- Header / footer / bottom nav ---------------- */
  var NAV = [
    { key: "search", label: "Cari Kos", href: "search.html" },
    { key: "cities", label: "Jelajahi Daerah", href: "index.html#daerah" },
    { key: "promo", label: "Promo", href: "index.html#promo" },
    { key: "owner", label: "Untuk Pemilik Kos", href: "owner.html" },
    { key: "help", label: "Bantuan", href: "help.html" }
  ];

  function logoSvg() {
    return (
      '<svg class="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
      '<rect width="40" height="40" rx="12" fill="#16A765"/>' +
      '<path d="M11 19.4 20 11l9 8.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M13.6 18.6V27a1.4 1.4 0 0 0 1.4 1.4h3.1v-4.6h3.8v4.6h3.1A1.4 1.4 0 0 0 26.4 27v-8.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="28.6" cy="12.4" r="3.4" fill="#F5B942"/>' +
      "</svg>"
    );
  }

  function headerHtml(active) {
    var u = user.get();
    var nav = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.key === active ? ' class="is-active"' : "") + ">" + n.label + "</a>";
    }).join("");

    var actions = u
      ? '<div class="user-menu"><button class="user-btn" data-user-toggle aria-expanded="false">' +
          '<span class="avatar avatar-soft">' + esc(initials(u.name)) + "</span>" +
          '<span class="sm semibold hide-mobile">' + esc(u.name.split(" ")[0]) + "</span>" + icon("chevron-down", "icon-sm") +
        "</button>" +
        '<div class="dropdown hidden" data-user-menu>' +
          '<div class="dropdown-head"><p class="sm bold truncate">' + esc(u.name) + "</p>" +
          '<p class="xs muted truncate">' + esc(u.email || "") + "</p>" +
          '<span class="badge badge-green mt-2">' + (u.role === "owner" ? "Pemilik Kos" : "Pencari Kos") + "</span></div>" +
          '<a class="dropdown-item" href="' + (u.role === "owner" ? "owner.html" : "dashboard.html") + '">' + icon("grid") + (u.role === "owner" ? "Dasbor Pemilik" : "Dasbor Saya") + "</a>" +
          '<a class="dropdown-item" href="' + (u.role === "owner" ? "owner-dashboard.html#bookings" : "bookings.html") + '">' + icon("clipboard") + "Booking Saya</a>" +
          '<a class="dropdown-item" href="favorites.html">' + icon("heart") + "Favorit <span class=\"xs muted\" style=\"margin-left:auto\">" + favorites.count() + "</span></a>" +
          '<a class="dropdown-item" href="chat.html">' + icon("message") + "Chat</a>" +
          '<a class="dropdown-item" href="settings.html">' + icon("settings") + "Pengaturan</a>" +
          '<div class="dropdown-sep"></div>' +
          '<button class="dropdown-item danger" data-logout>' + icon("log-out") + "Keluar</button>" +
        "</div></div>"
      : '<a class="btn btn-ghost btn-sm" href="login.html">Masuk</a>' +
        '<a class="btn btn-primary btn-sm" href="register.html">Daftar</a>';

    return (
      '<div class="topbar"><div class="container">' +
        '<span class="hide-mobile" style="gap:18px">' +
          '<a href="help.html">' + icon("download") + "Download App</a>" +
          '<a href="search.html">' + icon("key") + "Sewa Kos</a>" +
          '<a href="owner.html">' + icon("zap") + "Promosikan Kos Anda</a>" +
        "</span>" +
      "</div></div>" +
      '<div class="container"><header class="navbar">' +
        '<a class="brand" href="index.html" aria-label="KosKito beranda">' + logoSvg() +
          '<span class="brand-name">Kos<em>Kito</em></span></a>' +
        '<nav class="main-nav">' + nav + "</nav>" +
        '<div class="nav-actions">' + actions +
          '<button class="nav-burger" data-burger aria-label="Menu" aria-expanded="false">' + icon("menu") + "</button>" +
        "</div>" +
      "</header></div>" +
      '<div class="mobile-menu" data-mobile-menu>' +
        NAV.map(function (n) { return '<a href="' + n.href + '">' + n.label + icon("chevron-right", "icon-sm") + "</a>"; }).join("") +
        '<a href="favorites.html">Favorit<span class="badge badge-green">' + favorites.count() + "</span></a>" +
        (u ? '<button class="btn btn-outline btn-block" data-logout>Keluar</button>'
           : '<a class="btn btn-primary btn-block" href="login.html">Masuk</a><a class="btn btn-outline btn-block mt-3" href="register.html">Daftar Akun</a>') +
      "</div>"
    );
  }

  function initials(name) {
    return String(name || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
  }

  function footerHtml() {
    var cols = [
      { t: "KosKito", links: [["Tentang KosKito", "help.html"], ["Cara Kerja", "help.html"], ["Karier", "help.html"], ["Blog", "help.html"], ["Untuk Pemilik Kos", "owner.html"]] },
      { t: "Bantuan", links: [["Pusat Bantuan", "help.html"], ["Cara Sewa Kos", "help.html"], ["Tips Aman Sewa", "help.html"], ["Laporkan Masalah", "help.html"], ["Hubungi Kami", "help.html"]] },
      { t: "Legal", links: [["Syarat & Ketentuan", "terms.html"], ["Kebijakan Privasi", "privacy.html"], ["Kebijakan Cookie", "privacy.html"]] }
    ];
    return (
      '<div class="container"><div class="footer-top">' +
        '<div class="footer-brand">' +
          '<a class="brand" href="index.html">' + logoSvg() + '<span class="brand-name">Kos<em>Kito</em></span></a>' +
          '<p class="footer-about">Platform marketplace kos khusus Kota Palembang. Temukan, bandingkan, dan sewa kamar kos dengan informasi yang jelas — atau kelola bisnis kos kamu dengan mudah.</p>' +
          '<div class="socials">' +
            '<a href="#" aria-label="Instagram">' + icon("camera") + "</a>" +
            '<a href="#" aria-label="Facebook">' + icon("users") + "</a>" +
            '<a href="#" aria-label="TikTok">' + icon("video") + "</a>" +
            '<a href="#" aria-label="YouTube">' + icon("play") + "</a>" +
            '<a href="#" aria-label="Email">' + icon("mail") + "</a>" +
          "</div>" +
        "</div>" +
        cols.map(function (c) {
          return '<div class="footer-col"><h4>' + c.t + "</h4><ul>" +
            c.links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + "</a></li>"; }).join("") +
            "</ul></div>";
        }).join("") +
      "</div>" +
      '<div class="footer-bottom">' +
        "<span>© 2026 KosKito · Dibuat untuk keperluan desain.</span>" +
        '<span class="sim">' + icon("info") + "Seluruh listing, harga, dan transaksi bersifat contoh.</span>" +
        '<div class="footer-badges"><span>🔒 Aman</span><span>✓ Terverifikasi</span><span>💬 Dukungan 24/7</span></div>' +
      "</div></div>"
    );
  }

  var BOTTOM_NAV = [
    { key: "home", label: "Beranda", href: "index.html", icon: "home" },
    { key: "search", label: "Cari Kos", href: "search.html", icon: "search" },
    { key: "fav", label: "Favorit", href: "favorites.html", icon: "heart" },
    { key: "chat", label: "Chat", href: "chat.html", icon: "message" },
    { key: "account", label: "Akun", href: "dashboard.html", icon: "user" }
  ];
  function bottomNavHtml(active) {
    return "<ul>" + BOTTOM_NAV.map(function (n) {
      return '<li><a href="' + n.href + '" class="' + (n.key === active ? "active" : "") + '">' + icon(n.icon) + "<span>" + n.label + "</span></a></li>";
    }).join("") + "</ul>";
  }

  function renderHeader() {
    var mount = qs("[data-site-header]");
    if (!mount) return;
    mount.innerHTML = headerHtml(document.body.dataset.nav || "");
    bindHeader();
  }
  function renderFooter() {
    var mount = qs("[data-site-footer]");
    if (!mount) return;
    mount.classList.add("site-footer");
    mount.innerHTML = footerHtml();
  }
  function renderBottomNav() {
    var mount = qs("[data-bottom-nav]");
    if (!mount) return;
    mount.classList.add("bottom-nav");
    mount.innerHTML = bottomNavHtml(mount.dataset.bottomNav || "");
    document.body.classList.add("has-bottom-nav");
  }

  function bindHeader() {
    var burger = qs("[data-burger]");
    var menu = qs("[data-mobile-menu]");
    if (burger && menu) {
      burger.addEventListener("click", function () {
        var open = menu.classList.toggle("open");
        burger.setAttribute("aria-expanded", open);
        burger.innerHTML = icon(open ? "x" : "menu");
      });
    }
    var toggle = qs("[data-user-toggle]");
    var dropdown = qs("[data-user-menu]");
    if (toggle && dropdown) {
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = dropdown.classList.toggle("hidden");
        toggle.setAttribute("aria-expanded", !open);
      });
      document.addEventListener("click", function (e) {
        if (!dropdown.contains(e.target)) dropdown.classList.add("hidden");
      });
    }
    qsa("[data-logout]").forEach(function (b) {
      b.addEventListener("click", function () {
        confirmDialog({ title: "Keluar dari akun?", message: "Kamu harus masuk kembali untuk mengelola booking dan favorit.", confirmText: "Keluar" })
          .then(function (ok) {
            if (!ok) return;
            /* Cabut sesi di server (token + cookie) lebih dulu; lokal tetap dibersihkan. */
            try {
              if (typeof fetch === "function") {
                fetch((window.RK_API_BASE || "") + "/api/auth/logout", {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Accept: "application/json" }
                }).catch(function () {});
              }
            } catch (err) { /* abaikan: tetap logout lokal */ }
            user.clear();
            toast({ title: "Berhasil keluar", message: "Sampai jumpa lagi!", icon: "log-out" });
            setTimeout(function () { location.href = "index.html"; }, 700);
          });
      });
    });
  }

  /* ---------------- Global click delegation (favorites) ---------------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-fav]") : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var id = btn.dataset.fav;
    var added = favorites.toggle(id);
    var name = btn.dataset.favName || "";
    toast({
      type: added ? "success" : "info",
      title: added ? "Ditambahkan ke favorit" : "Dihapus dari favorit",
      message: added ? (name ? name + " tersimpan." : "Kamu bisa melihatnya di halaman Favorit.") : "",
      icon: "heart",
      duration: 2400
    });
  });

  /* ---------------- Boot ---------------- */
  function boot() {
    renderHeader();
    renderFooter();
    renderBottomNav();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* ---------------- Geolocation (fitur "kos terdekat") ----------------
     Titik awal default = pusat Kota Palembang; pengguna dapat mengaktifkan
     GPS lewat tombol. Hasilnya dipakai Beranda, Cari, dan Detail Kos. */
  var geo = {
    fallback: { lat: -2.9888, lng: 104.7569 },
    pos: { lat: -2.9888, lng: 104.7569 },
    live: false,
    label: function () { return geo.live ? "lokasi kamu" : "pusat kota"; },
    km: function (a, b) {
      var R = 6371;
      var dLat = (b.lat - a.lat) * Math.PI / 180;
      var dLng = (b.lng - a.lng) * Math.PI / 180;
      var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
      return 2 * R * Math.asin(Math.sqrt(s));
    },
    fmt: function (km) {
      if (km < 1) return Math.round(km * 1000) + " m";
      return String(Math.round(km * 10) / 10).replace(".", ",") + " km";
    },
    request: function (cb) {
      if (!navigator.geolocation) { cb(geo.pos, geo.live); return; }
      var done = false;
      function finish() { if (done) return; done = true; cb(geo.pos, geo.live); }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          geo.pos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          geo.live = true;
          finish();
        },
        function () { finish(); },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    }
  };

  window.RK = {
    store: store, qs: qs, qsa: qsa, h: h, esc: esc,
    rupiah: rupiah, rupiahShort: rupiahShort, nf: nf,
    fmtDate: fmtDate, fmtDateInput: fmtDateInput, addDays: addDays, relativeTime: relativeTime, plural: plural,
    MONTHS: MONTHS, MONTHS_SHORT: MONTHS_SHORT, DAYS: DAYS,
    icon: icon, initials: initials,
    toast: toast, modal: { open: openModal, close: closeModal }, confirm: confirmDialog, withLoading: withLoading,
    user: user, favorites: favorites, bookings: bookings, needLogin: needLogin,
    priceDisplay: priceDisplay, ratingBadge: ratingBadge, availabilityBadge: availabilityBadge,
    facilityById: facilityById, facilityChips: facilityChips,
    propertyCard: propertyCard, propertyGrid: propertyGrid,
    geo: geo, api: API,
    renderHeader: renderHeader, logoSvg: logoSvg,
    boot: boot
  };

  /* ---------------- Widget chatbot KosKito AI ----------------
     js/chatbot.js dimuat tepat setelah file ini, sehingga inisialisasi
     dilakukan saat DOM siap supaya semua halaman otomatis punya widget. */
  function initChatbot() {
    if (window.RK_BOT && typeof window.RK_BOT.init === "function") window.RK_BOT.init();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initChatbot);
  else initChatbot();
})();
