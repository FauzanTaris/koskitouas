/* KosKito API — sinkronisasi state (serverless). */
"use strict";
const { handle } = require("../server");
module.exports = function (req, res) { return handle(req, res); };
