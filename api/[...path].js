/* ==========================================================================
   KosKito — Vercel serverless entry point.
   Menjalankan backend Node yang sama dengan server/index.js (bukan statis).
   Semua request /api/* masuk lewat catch-all route ini.
   ========================================================================== */
"use strict";

const { handle } = require("../server");

module.exports = function (req, res) {
  return handle(req, res);
};
