/* ==========================================================================
   KosKito — Real backend
   Node core only. REST API + JSON persistence.
   Jalankan: node server/index.js   (default port 8123)
   ========================================================================== */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(require("os").tmpdir(), "koskito-data")
  : path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PORT = Number(process.env.PORT || 8123);

/* ---------------- Seed data dari js/data.js ---------------- */
function loadSeed() {
  const file = path.join(ROOT, "..", "js", "data.js");
  const code = fs.readFileSync(file, "utf8");
  const w = {};
  (new Function("window", code))(w);
  return w.RK_DATA || {};
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 32).toString("hex");
}
function makeUser(email, password, name, role) {
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    id: "u_" + crypto.randomBytes(6).toString("hex"),
    email: String(email).toLowerCase(),
    name: name,
    role: role,
    salt: salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString()
  };
}

function seedDb() {
  const seed = loadSeed();
  const users = [
    makeUser("pencari@koskito.demo", "demo1234", "Nadia Pratiwi", "tenant"),
    makeUser("pemilih@koskito.demo", "demo1234", "Hendra Nugraha", "owner"),
    makeUser("pemilik@koskito.demo", "demo1234", "Hendra Nugraha", "owner"),
    makeUser("budi@contoh.id", "password123", "Budi Santoso", "tenant")
  ];
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    properties: seed.properties || [],
    users: users,
    tokens: {},
    state: {},
    reviews: [],
    stats: seed.ownerStats || {},
    conversations: seed.conversations || [],
    bookings: seed.seedBookings || [],
    incomingRequests: seed.incomingRequests || []
  };
}

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    console.error("Gagal membaca database, membuat ulang:", e.message);
  }
  const db = seedDb();
  try { saveDb(db); } catch (e) { /* filesystem read-only di serverless */ }
  return db;
}

let writeTimer = null;
function saveDb(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
function scheduleSave(db) {
  if (writeTimer) clearTimeout(writeTimer);
  writeTimer = setTimeout(function () {
    writeTimer = null;
    try { saveDb(db); } catch (e) { console.error("Gagal menyimpan database:", e.message); }
  }, 120);
}

const db = loadDb();

/* ---------------- HTTP helpers ---------------- */
function send(res, status, body) {
  const json = JSON.stringify(body === undefined ? {} : body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(json),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Cache-Control": "no-store"
  });
  res.end(json);
}
function readBody(req) {
  /* Vercel/serverless sudah menguraikan body sebelum handler dipanggil. */
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object") return Promise.resolve(req.body);
    if (typeof req.body === "string") {
      if (!req.body.trim()) return Promise.resolve({});
      try { return Promise.resolve(JSON.parse(req.body)); }
      catch (e) { return Promise.reject(new Error("JSON tidak valid")); }
    }
  }
  return new Promise(function (resolve, reject) {
    let chunks = [];
    let size = 0;
    req.on("data", function (c) {
      size += c.length;
      if (size > 2e6) { reject(new Error("Body terlalu besar")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", function () {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch (e) { reject(new Error("JSON tidak valid")); }
    });
    req.on("error", reject);
  });
}
function publicUser(u) {
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt };
}
function tokenFrom(req) {
  const h = req.headers.authorization || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1] : "";
}
function userFromToken(req) {
  const t = tokenFrom(req);
  const email = db.tokens[t];
  return email ? db.users.filter(function (u) { return u.email === email; })[0] || null : null;
}
function emailOf(req, body) {
  const u = userFromToken(req);
  if (u) return u.email;
  return String((body && body.email) || "").toLowerCase() || null;
}

/* ---------------- Routes ---------------- */
async function handle(req, res) {
  const parsed = new URL(req.url, "http://localhost");
  const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  const method = req.method || "GET";
  const q = parsed.searchParams;

  if (method === "OPTIONS") return send(res, 204, {});

  let body = {};
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    try { body = await readBody(req); }
    catch (e) { return send(res, 400, { error: e.message }); }
  }

  /* --- static files (site utama) --- */
  if (pathname.indexOf("/api/") !== 0 && method === "GET") {
    const SITE = path.join(ROOT, "..");
    let rel = decodeURIComponent(pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    else if (!path.extname(rel)) rel += ".html";
    const file = path.join(SITE, rel.replace(/^\/+/, ""));
    if (!file.startsWith(SITE)) return send(res, 403, { error: "Akses ditolak" });
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      const ext = path.extname(file).toLowerCase();
      const mime = {
        ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon",
        ".woff": "font/woff", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"
      }[ext] || "application/octet-stream";
      const buf = fs.readFileSync(file);
      res.writeHead(200, {
        "Content-Type": mime,
        "Content-Length": buf.length,
        "Cache-Control": "no-cache",
        "Access-Control-Allow-Origin": "*"
      });
      return res.end(buf);
    }
    return send(res, 404, { error: "Halaman tidak ditemukan" });
  }

  /* --- health --- */
  if (pathname === "/api/health" && method === "GET") {
    return send(res, 200, {
      ok: true,
      service: "koskito",
      version: 1,
      properties: db.properties.length,
      users: db.users.length,
      reviews: db.reviews.length,
      time: new Date().toISOString()
    });
  }

  /* --- properties --- */
  if (pathname === "/api/properties" && method === "GET") {
    let list = db.properties.slice();
    const city = q.get("city");
    const district = q.get("district");
    const campus = q.get("campus");
    const query = (q.get("q") || "").toLowerCase();
    const min = Number(q.get("min") || 0);
    const max = Number(q.get("max") || 0);
    const sort = q.get("sort") || "";
    if (city) list = list.filter(function (p) { return p.city === city; });
    if (district) list = list.filter(function (p) { return p.district === district; });
    if (campus) list = list.filter(function (p) { return (p.campuses || []).indexOf(campus) > -1 || (p.nearCampus || []).indexOf(campus) > -1; });
    if (query) list = list.filter(function (p) {
      return (p.name + " " + p.address + " " + p.district + " " + p.city + " " + (p.description || "")).toLowerCase().indexOf(query) > -1;
    });
    if (min) list = list.filter(function (p) { return Number(p.price) >= min; });
    if (max) list = list.filter(function (p) { return Number(p.price) <= max; });
    if (sort === "rating") list.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    if (sort === "price-asc") list.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
    if (sort === "price-desc") list.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    return send(res, 200, { total: list.length, properties: list });
  }
  let mProp = /^\/api\/properties\/([^/]+)$/.exec(pathname);
  if (mProp && method === "GET") {
    const p = db.properties.filter(function (x) { return x.id === decodeURIComponent(mProp[1]); })[0];
    return p ? send(res, 200, p) : send(res, 404, { error: "Properti tidak ditemukan" });
  }

  /* --- auth --- */
  if (pathname === "/api/auth/register" && method === "POST") {
    const email = String(body.email || "").toLowerCase();
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return send(res, 400, { error: "Email tidak valid" });
    if (password.length < 6) return send(res, 400, { error: "Kata sandi minimal 6 karakter" });
    if (db.users.some(function (u) { return u.email === email; })) return send(res, 409, { error: "Email sudah terdaftar" });
    const u = makeUser(email, password, body.name || email.split("@")[0], body.role === "owner" ? "owner" : "tenant");
    db.users.push(u);
    const token = crypto.randomBytes(24).toString("hex");
    db.tokens[token] = u.email;
    scheduleSave(db);
    return send(res, 201, { token: token, user: publicUser(u) });
  }
  if (pathname === "/api/auth/login" && method === "POST") {
    const email = String(body.email || "").toLowerCase();
    const u = db.users.filter(function (x) { return x.email === email; })[0];
    if (!u || hashPassword(String(body.password || ""), u.salt) !== u.passwordHash) {
      return send(res, 401, { error: "Email atau kata sandi salah" });
    }
    const token = crypto.randomBytes(24).toString("hex");
    db.tokens[token] = u.email;
    scheduleSave(db);
    return send(res, 200, { token: token, user: publicUser(u) });
  }
  if (pathname === "/api/auth/me" && method === "GET") {
    const u = userFromToken(req);
    return send(res, 200, { user: publicUser(u) });
  }
  if (pathname === "/api/auth/logout" && method === "POST") {
    delete db.tokens[tokenFrom(req)];
    scheduleSave(db);
    return send(res, 200, { ok: true });
  }

  /* --- state (favorites, bookings, chat, owner data, drafts, seen) --- */
  if (pathname === "/api/state" && method === "GET") {
    const email = String(q.get("email") || "").toLowerCase() || (userFromToken(req) || {}).email;
    if (!email) return send(res, 200, { email: null, state: {} });
    return send(res, 200, { email: email, state: db.state[email] || {} });
  }
  if (pathname === "/api/state" && method === "PUT") {
    const email = emailOf(req, body);
    if (!email) return send(res, 401, { error: "Email diperlukan" });
    if (!db.state[email]) db.state[email] = {};
    if (body.key) db.state[email][String(body.key)] = body.value;
    else if (body.state && typeof body.state === "object") db.state[email] = Object.assign(db.state[email], body.state);
    scheduleSave(db);
    return send(res, 200, { ok: true, email: email });
  }

  /* --- reviews --- */
  if (pathname === "/api/reviews" && method === "GET") {
    const pid = q.get("propertyId");
    const list = pid ? db.reviews.filter(function (r) { return r.propertyId === pid; }) : db.reviews;
    return send(res, 200, { total: list.length, reviews: list });
  }
  if (pathname === "/api/reviews" && method === "POST") {
    const email = emailOf(req, body);
    const r = {
      id: "R" + crypto.randomBytes(5).toString("hex"),
      propertyId: String(body.propertyId || ""),
      author: String(body.author || (email ? email.split("@")[0] : "Penghuni")),
      email: email,
      rating: Math.max(1, Math.min(5, Number(body.rating) || 5)),
      text: String(body.text || "").slice(0, 2000),
      createdAt: new Date().toISOString()
    };
    if (!r.propertyId || !r.text) return send(res, 400, { error: "propertyId dan text wajib" });
    db.reviews.unshift(r);
    scheduleSave(db);
    return send(res, 201, r);
  }

  /* --- owner stats --- */
  if (pathname === "/api/stats" && method === "GET") return send(res, 200, db.stats);

  /* --- bookings (owner incoming requests) --- */
  if (pathname === "/api/bookings" && method === "GET") {
    const email = emailOf(req, body);
    const all = db.bookings.concat(db.incomingRequests);
    const list = email ? all.filter(function (b) { return !b.email || b.email === email; }) : all;
    return send(res, 200, { total: list.length, bookings: list });
  }
  if (pathname === "/api/bookings" && method === "POST") {
    const b = Object.assign({}, body, {
      id: "BK" + String(2000 + db.bookings.length + db.incomingRequests.length + 1),
      createdAt: new Date().toISOString(),
      email: emailOf(req, body),
      status: body.status || "Menunggu Konfirmasi"
    });
    db.bookings.unshift(b);
    scheduleSave(db);
    return send(res, 201, b);
  }

  return send(res, 404, { error: "Endpoint tidak ditemukan" });
}

function safeHandle(req, res) {
  return handle(req, res).catch(function (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: "Kesalahan server" });
    else res.end();
  });
}

if (require.main === module) {
  const server = http.createServer(safeHandle);
  server.listen(PORT, "0.0.0.0", function () {
    console.log("KosKito API siap di http://127.0.0.1:" + PORT);
    console.log("Properties: " + db.properties.length + " | Users: " + db.users.length);
  });
}

module.exports = { handle: safeHandle, db: db, ROOT: ROOT };
