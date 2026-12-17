# KosKito — Status online

**Live:** https://koskito.vercel.app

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
