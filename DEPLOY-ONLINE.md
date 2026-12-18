# KosKito — Status online

**Live (utama):** https://koskito.biz.id — Cloudflare → shared hosting ArenHost
(IP mentah: http://195.88.211.25/~koskitob)
**Live (cadangan):** https://koskito.vercel.app

## ArenHost (Laravel + MySQL) — utama

Backend ditulis ulang dalam **Laravel 12 (PHP 8.2)** di folder `backend/`,
karena hosting shared ArenHost cuma menyediakan PHP 8.2 (gak ada pemilih versi
PHP). Kontrak API-nya sama persis dengan `server/index.js`, jadi file
frontend di root gak diubah sama sekali.

Layout di server:

```
/home/koskitob              <- root aplikasi Laravel (app, vendor, .env, storage)
/home/koskitob/public_html  <- public/ Laravel (18 HTML, css, js, images, index.php)
```

Database MySQL: `koskitob_koskito`, user `koskitob_app` (host `localhost` saja).

### Deploy ulang

1. Bangun dua zip dari folder `backend/`:
   - `app.zip` — isi `backend/` **kecuali** `public/`, `tests/`, `vendor/`,
     `storage/` (vendor ikut supaya gak perlu composer di server).
   - `public.zip` — isi `backend/public/`.
2. Upload keduanya ke home directory lewat FTP (`195.88.211.25`, user
   `koskitob`).
3. Jalankan script PHP sekali-pakai (dipanggil lewat
   `http://195.88.211.25/~koskitob/deploy.php?k=...`) yang:
   - ekstrak `app.zip` ke `/home/koskitob`, `public.zip` ke `public_html`,
   - buat folder `storage/` + `bootstrap/cache/`, tulis `.env`,
   - `php artisan migrate --force` + seeder,
   - `config:cache`, lalu hapus dirinya sendiri.
4. Kalau cuma berubah `index.php` / file di `public/`, cukup upload file
   individual lewat cPanel Fileman (API `Fileman/save_file_content`).

### Catatan penting

- `public/index.php` memanggil `$app->usePublicPath(__DIR__)` supaya
  `public_path()` menunjuk ke `public_html`, bukan `/home/koskitob/public`.
  Jangan hapus baris itu.
- Gak ada modul Terminal/SSH di cPanel ini, jadi semua perintah artisan
  dijalankan lewat script PHP lewat HTTP (lihat langkah 3 di atas).
- `.env` produksi ada lokal di `backend/.env.production` (di-gitignore).
- cPanel API diakses lewat helper `cpanel.ps1` (login `login_only=1`,
  cookie `cpsession` didaftarkan manual karena atribut `port=`).

## Vercel (cadangan)

Situs ini **non-statis**: backend Node.js (`server/index.js`) dijalankan sebagai
Vercel Serverless Function lewat file-file di folder `api/`. Frontend tetap
memanggil REST API (`/api/health`, `/api/state`, `/api/auth/*`, dll).

## Cara deploy ulang

Dari folder proyek:

```bash
vercel --prod --yes
```

Pastikan sudah login (`vercel login`) dan project `koskito` sudah terhubung
(`.vercel/project.json`). File penting:

- `vercel.json` — daftar rewrite clean URL (`/login` → `login.html`, dll)
  dan `includeFiles` supaya `js/data.js` ikut ter-bundel ke function.
- `api/*.js`, `api/auth/*.js`, `api/properties/[id].js` — wrapper endpoint.
  Semua memanggil `handle()` dari `server/index.js`.
- `server/index.js` — satu-satunya source of truth untuk logika API.
  Saat dijalankan lokal tetap membuka `http://127.0.0.1:8123`.

## Catatan

- Free tier Vercel: function bisa sleep saat tidak diakses; akses pertama
  setelah itu bisa sedikit lambat.
- `server/data/db.json` tidak dipakai di Vercel (filesystem read-only).
  Dataseed selalu tersedia dari `js/data.js`; state pengguna tetap tersimpan
  di localStorage browser sebagai fallback.
- Render tidak dipakai karena mewajibkan kartu kredit. VPS tetap menjadi opsi
  kalau nanti ingin penyimpanan persisten penuh (lihat `deploy/`).
