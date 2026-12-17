/* KosKito API — backend Node yang sama, dijalankan sebagai serverless function. */
"use strict";
const { handle } = require("../server");
module.exports = function (req, res) { return handle(req, res); };
