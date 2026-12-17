# KosKito Backend

Backend nyata untuk KosKito — REST API dengan penyimpanan JSON. Tidak memerlukan `npm install` (Node.js核心 saja).

## Menjalankan

```bash
node server/index.js
```

Server berjalan di `http://127.0.0.1:8123`. Port bisa diubah lewat environment variable `PORT`.

## Endpoint

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/api/health` | Status server & jumlah data |
| GET | `/api/properties` | 180 properti (filter: city, district, campus, q, min, max, sort) |
| GET | `/api/properties/:id` | Detail properti |
| POST | `/api/auth/register` | Daftar akun baru |
| POST | `/api/auth/login` | Masuk (returns token) |
| GET | `/api/auth/me` | Akun dari token |
| GET | `/api/state?email=` | Ambil state tersimpan (favorit, booking, chat, dll) |
| PUT | `/api/state` | Simpan state `{ email, key, value }` |
| GET | `/api/reviews?propertyId=` | Ulasan |
| POST | `/api/reviews` | Tambah ulasan |
| GET | `/api/stats` | Statistik pemilik |
| GET/POST | `/api/bookings` | Pengajuan sewa |

## Data

- Benih 180 kos diambil langsung dari `js/data.js`.
- Akun: `pencari@koskito.demo`, `pemilih@koskito.demo`, `pemilik@koskito.demo` (sandhi `demo1234`) dan `budi@contoh.id` (`password123`).
- Basis data tersimpan di `server/data/db.json` dan dibuat otomatis saat pertama kali dijalankan.

## Frontend

Situs tetap bisa berjalan sebagai static site (Vercel). Saat diakses dari server yang sama, `js/app.js` otomatis mendeteksi API dan menyinkronkan state ke server; jika API tidak tersedia, frontend memakai penyimpanan lokal sebagai fallback.
