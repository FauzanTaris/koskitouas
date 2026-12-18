# PRD — KosKito

**Marketplace kos di Palembang**
Versi 1.0 · 18 Desember 2026 · Status: Fase 1, Fase 2, Koreksi, Fase 3, Fase 4, Fase 4.5, dan Fase 5 selesai; menunggu konfirmasi berikutnya

---

## 1. Ringkasan Eksekutif

KosKito adalah marketplace (perantara) kos di Palembang yang menghubungkan pencari kos (penyewa) dengan pemilik kos. Pengguna dapat mencari dan membandingkan kos, mengajukan sewa, memberi ulasan, dan mengelola kos miliknya melalui dasbor khusus.

Proyek ini dibangun sebagai proyek kuliah dengan dua bagian: **frontend HTML statis** (folder root, bundel Parcel) dan **backend Laravel 12** (folder `backend`). Versi ini memperbaiki temuan keamanan serius — pemeriksaan role sebelumnya hanya ada di tampilan — sehingga seluruh hak akses kini diperiksa di server, plus perbaikan kepercayaan konten (tidak ada angka/klaim yang tidak dapat dibuktikan dari data).

**Ukuran keberhasilan utama:**

| Ukuran | Target |
|---|---|
| Tes otomatis lolos | 55 tes / 1419 asersi (`php artisan test --compact`) |
| Pemeriksaan hak akses hanya di tampilan | 0 |
| Angka/klaim karangan di antarmuka | 0 |
| Penyewa membuka resource pemilik | 403 (server) |
| Format kode | Pint bersih |

---

## 2. Latar Belakang & Masalah

Bug otorisasi ditemukan saat pengujian: **akun penyewa dapat melihat fitur edit dan data booking milik pemilik**. Akar masalahnya: pembatasan role hanya dilakukan di JavaScript, sedangkan server menerima permintaan tanpa memeriksa pemanggilnya.

Masalah lain yang diperbaiki bersamaan:

1. Katalog properti dan statistik tidak di-scope per pemilik (data antar-pemilik bocor).
2. Ulasan bisa ditulis tanpa pernah menyewa di kos tersebut.
3. Rate limit login dihitung per IP, sehingga satu IP memblokir semua pengguna di belakangnya.
4. Endpoint state bisa menulis field identitas (`role`, `email`, `rk_user`, `rk_bookings`).
5. Angka homepage (3.800+ kos, 8 kampus, rating 4,8, dst.) diketik manual dan tidak dapat dibuktikan.
6. Klaim pemasaran berlebihan ("Marketplace Kos #1 di Palembang", "Ribuan pilihan kos").
7. Kolom pencarian hero terpotong di layar lebar.

---

## 3. Tujuan Produk

1. **Keamanan sebagai default** — semua keputusan hak akses di server; menyembunyikan tombol bukan dihitung sebagai perbaikan.
2. **Kepercayaan konten** — setiap angka di antarmuka berasal dari database; data contoh ditandai jelas.
3. **Pengalaman dua peran yang jelas** — penyewa mencari/memesan; pemilik mengelola kos dan menerima pengajuan.
4. **Demo siap presentasi** — data contoh lengkap, tanpa perintah yang merusak data (`migrate:fresh` dilarang tanpa konfirmasi).

---

## 4. Persona & Peran

| Peran | Kebutuhan | Contoh akun |
|---|---|---|
| **Penyewa (tenant)** | Cari kos sesuai kampus/budget, ajukan sewa, simpan favorit, ulas kos yang pernah ditinggali | `pencari@koskito.demo` / `demo1234` |
| **Pemilik kos (owner)** | Kelola daftar kos, terima/tolak pengajuan, lihat statistik miliknya sendiri | `pemilik@koskito.demo` / `demo1234` |
| **Tamu (belum login)** | Jelajahi katalog, detail kos, promo, halaman informasi | — |

Role disimpan di kolom `users.role` (`tenant` | `owner`), **dibaca dari database pada setiap permintaan** (bukan dari state klien), sehingga peran yang berubah setelah login langsung berlaku.

---

## 5. Cakupan

### 5.1 Termasuk (In scope)

- Autentikasi: register, login, logout, sesi cookie + Bearer, reset kata sandi (halaman `forgot` — alur demo).
- Katalog publik: daftar + filter (kota, kampus, harga, pencarian, urutan) dan detail kos.
- Booking: pengajuan sewa oleh penyewa, daftar terscope, ditinjau pemilik.
- Ulasan: hanya dari pengguna dengan booking sah, satu ulasan per pengguna per kos.
- Favorit & state aplikasi: sinkron localStorage ↔ `GET/PUT /api/state`.
- Dasbor pemilik: properti, booking masuk, statistik, harga, kalender, chat, pengaturan — semua data dari endpoint terjaga.
- Beranda: angka dari `/api/home-stats`, promo dari `/api/promos`, pencarian hero.
- Halaman informasi: verifikasi, bantuan, syarat & ketentuan, privasi, untuk pemilik.
- Promo: validasi masa berlaku di server.

### 5.2 Tidak termasuk (Out of scope)

- Pembayaran/transfer uang sungguhan (booking hanya pengajuan, tanpa transaksi nyata).
- Aplikasi mobile asli (section App Strip/tautan toko dihapus di Fase 4).
- Multi-kota di luar Palembang, verifikasi identitas, notifikasi email/SMS push.
- Chat real-time (saat ini contoh/demonstrasi, ditandai sebagai data contoh).

---

## 6. Arsitektur Solusi

```
Browser (HTML statis + JS vanilla per halaman)
   │  fetch() same-origin → cookie sesi HttpOnly (atau Bearer untuk API publik)
   ▼
Laravel 12 (backend/)
   ├─ routes/web.php   → menyajikan file HTML (halaman publik; /owner & /owner-dashboard → middleware role:owner)
   ├─ routes/api.php   → API JSON (auth, properties, bookings, reviews, state, stats, owner/*)
   ├─ middleware: auth (EnsureUserIsAuthenticated), role (EnsureUserHasRole)
   ├─ PropertyPolicy (view publik; update/delete hanya pemilik)
   └─ database (SQLite dev / MySQL hosting) + seeder KosKitoSeeder
```

**Prinsip penting:**

- **Sesi cookie `koskito_token`** — login/register menyetel cookie HttpOnly, SameSite=Lax, 7 hari. `AuthToken::tokenFrom` membaca header `Authorization: Bearer` lebih dulu, lalu cookie. Cookie dikecualikan dari enkripsi (`encryptCookies(['koskito_token'])`) agar identik antara endpoint API (tanpa middleware cookie) dan halaman web. Logout mencabut token di database **dan** mengirim cookie kedaluwarsa.
- **Fallback lokal frontend** — bila backend tidak terjangkau (jaringan gagal/5xx), `auth.js` beralih ke mode demo lokal; respons 401/400/409/429 tetap ditangani dari server (tidak jatuh ke mode lokal).
- **Sinkronisasi frontend** — setiap file frontend diedit di root lalu disalin ke `backend/public/` dengan hash identik; tes membaca file dari `public_path()`, jadi sinkronisasi wajib sebelum menjalankan tes.
- **Library** — tanpa library baru selain yang sudah ada (batasan proyek).

---

## 7. Kebutuhan Fungsional

Legenda status: ✅ selesai · 🚧 sebagian · ⏳ belum (backlog)
Legenda prioritas: **M** wajib (MVP), **S** penting, **C** boleh menyusul

### 7.1 Autentikasi & Akun (FR-01 … FR-08)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-01 | Register menerima nama, email, kata sandi (min. 6 karakter); **role selalu `tenant`** — input `role` diabaikan (tidak lewat mass assignment). Email ganda → 409. | M | ✅ |
| FR-02 | Login dengan email+sandi; sukses menyetel cookie sesi HttpOnly + mengembalikan token Bearer; gagal → 401. | M | ✅ |
| FR-03 | Rate limit login **per kunci `email + IP`**, 5 percobaan/menit; kunci lain di IP sama tidak ikut terkena. | M | ✅ |
| FR-04 | Logout mencabut token di server dan mengirim cookie kedaluwarsa; sesi lama tidak berlaku lagi. | M | ✅ |
| FR-05 | `GET /api/auth/me` mengembalikan profil dari sesi (header **atau** cookie). | M | ✅ |
| FR-06 | Halaman login/register memanggil API; galat jaringan → mode demo lokal dengan pesan yang benar (401 → salah sandi, 429 → terlalu banyak percobaan, 409 → email terdaftar). | M | ✅ |
| FR-07 | Halaman `forgot.html` tersedia (alur pemulihan demo — tanpa pengiriman email). | C | 🚧 demo |
| FR-08 | Peran dibaca dari database tiap permintaan; pengguna yang berganti peran setelah login langsung mengikuti peran barunya. | M | ✅ |

### 7.2 Katalog & Pencarian (FR-10 … FR-14)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-10 | `GET /api/properties` **publik dan tidak di-scope** — semua pihak melihat katalog lengkap (180 data seed). | M | ✅ |
| FR-11 | Filter: kota, kecamatan, kampus, kata kunci `q`, rentang harga, urutan (`price-asc`, `price-desc`, rating, dst.). | M | ✅ |
| FR-12 | `GET /api/properties/{id}` publik (policy `view` = properti ada); 404 bila tidak ada. | M | ✅ |
| FR-13 | Pencarian hero (lokasi/kampus, check-in, budget minimum–maksimum) mengarah ke hasil pencarian; placeholder kolom lengkap, tidak terpotong (lihat FR-60). | M | ✅ |
| FR-14 | Pencarian "terdekat" (sort `near`) memakai geolocation **atau** pemilihan kampus/area di halaman search (section "Terdekat" di beranda dihapus di Fase 5 — lihat §13); jarak tidak dihitung dari pusat kota tanpa keterangan. | M | ✅ |

### 7.3 Detail Kos & Ulasan (FR-20 … FR-24)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-20 | Halaman detail menampilkan info kos, kamar, fasilitas, ulasan, dan tombol ajukan sewa. | M | ✅ |
| FR-21 | `GET /api/reviews` publik, bisa disaring per properti. | M | ✅ |
| FR-22 | `POST /api/reviews` wajib login; properti harus ada (404). | M | ✅ |
| FR-23 | Ulasan hanya boleh ditulis pengguna yang **punya booking berstatus sah** (`disetujui`/`selesai`/`confirmed`/`completed`/`approved`) di kos itu; booking `Menunggu Konfirmasi` → **403**. | M | ✅ |
| FR-24 | Maksimal **satu ulasan per pengguna per kos** (ulasan kedua → 409). | M | ✅ |

### 7.4 Booking (FR-30 … FR-35)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-30 | Penyewa mengajukan sewa via `POST /api/bookings`; **email dipaksa dari sesi** (bukan dari body). | M | ✅ |
| FR-31 | **Status ditentukan server**: pengajuan baru selalu `Menunggu Konfirmasi` (klien tidak bisa menyetujui dirinya sendiri). | M | ✅ |
| FR-32 | `GET /api/bookings` terscope: penyewa → booking atas namanya; pemilik → booking di kos miliknya (via relasi `property.owner_email`). | M | ✅ |
| FR-33 | Pemilik menyetujui/menolak pengajuan dari dasbor lewat **server** (`PUT /api/bookings/{id}/status`, status → `Disetujui`/`Ditolak`); bertahan setelah reload. | M | ✅ Fase 4.5 |
| FR-34 | Booking pada kos yang sudah dihapus tidak muncul di daftar (relasi `whereHas`). | S | ✅ |
| FR-35 | Status booking yang disetujui menjadi dasar perhitungan pendapatan dan syarat menulis ulasan. | M | ✅ |

### 7.5 Favorit & State Aplikasi (FR-40 … FR-43)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-40 | Favorit disimpan lokal (localStorage) dan disinkronkan ke `PUT /api/state`. | S | ✅ |
| FR-41 | `GET/PUT /api/state` hanya untuk pemilik sesi; email diabaikan (dari sesi). | M | ✅ |
| FR-42 | Kunci terlarang **`role`, `email`, `password`, `rk_user`, `rk_bookings`** tidak pernah bisa ditulis (bentuk bulk maupun `key/value`). | M | ✅ |
| FR-43 | Menulis state tidak dapat mengubah role/identitas di database maupun akses ke resource pemilik. | M | ✅ |

### 7.6 Dasbor Pemilik (FR-50 … FR-58)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-50 | `/owner` dan `/owner-dashboard` **dijaga di server** oleh `role:owner` (bukan JS); tanpa sesi → redirect `/login`, penyewa → 403. | M | ✅ |
| FR-51 | Data dasbor hanya dari endpoint terjaga: `GET /api/stats`, `GET /api/owner/properties`, `GET /api/owner/bookings` (cookie otomatis, timeout 5 detik). | M | ✅ |
| FR-52 | `GET /api/stats` **terscope per pemilik**: jumlah properti, kamar, okupansi, booking, menunggu, pendapatan, dan seri bulanan (pendapatan 12 bln, booking 12 bln, okupansi 6 bln) dihitung dari kos & booking miliknya saja. | M | ✅ |
| FR-53 | Pemilik A vs pemilik B mendapat angka berbeda; tidak ada angka global yang dibagikan. | M | ✅ |
| FR-54 | Endpoint pemilik (`/api/owner/*`) menolak non-pemilik (401 tanpa sesi, 403 penyewa); pemilik lain → 403 saat menyentuh kos orang lain. | M | ✅ |
| FR-55 | Ubah/hapus kos hanya lewat `PUT/DELETE /api/owner/properties/{id}` dengan policy kepemilikan; payload disinkronkan dengan kolom. | M | ✅ |
| FR-56 | Bila API gagal, dasbor menampilkan **empty state/badge "—"**, bukan angka karangan; tombol segarkan memanggil ulang API. | M | ✅ |
| FR-57 | Grafik tanpa sumber data (kunjungan listing) menampilkan empty state. | S | ✅ |
| FR-58 | Tambah kos (wizard), ubah harga/ketersediaan kamar, kalender, dan chat pemilik saat ini berjalan lokal/demo. | C | 🚧 lihat BL-02…BL-04 |

### 7.7 Beranda, Konten & Klaim (FR-60 … FR-66)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-60 | Slot angka beranda berdefault **"—"** dan hanya terisi oleh `/api/home-stats`; API gagal → tetap "—" (tidak ada fallback angka lokal). | M | ✅ |
| FR-61 | Tidak ada angka ketik manual di `index.html`, `login.html`, `role.html`, `home.js`, `data.js` (larangan: 3.800+, 8 kampus, 4,8/5,0, 3.241, "ribuan"). | M | ✅ |
| FR-62 | Klaim diganti: **"Marketplace kos untuk Palembang"** (bukan "#1"); tanpa "Ribuan pilihan kos" — jumlah nyata hanya dari API. | M | ✅ |
| FR-63 | Jumlah kampus/kos/rating/okupansi beranda dihitung dari database (`campusCount`, jumlah properti, rerata rating berbobot). | M | ✅ |
| FR-64 | Hero pencarian: kolom lokasi & budget tidak terpotong — grid `minmax(0,…)`, `min-width:0`, font 13px/12px, tombol `nowrap`. | M | ✅ |
| FR-65 | Promo tampil hanya yang aktif & belum kedaluwarsa; kode kedaluwarsa (KOSKITO150, berakhir 30 Nov 2026) → 410. | M | ✅ |
| FR-66 | Halaman kriteria verifikasi kos (`/verifikasi`) publik dan menjelaskan proses penilaian. | S | ✅ |

### 7.8 Halaman Lain (FR-70 … FR-73)

| ID | Kebutuhan | P | Status |
|---|---|---|---|
| FR-70 | Halaman penyewa: `dashboard`, `bookings`, `favorites`, `booking`, `chat`, `settings`, `search`, `property` — semua publik sebagai halaman; **data pribadi tetap dari API terjaga**. | M | ✅ |
| FR-71 | Halaman informasi: `help`, `terms`, `privacy`, `verifikasi` (publik); halaman pemilik `owner` & `owner-dashboard` dijaga `role:owner` di server. | S | ✅ |
| FR-72 | Chat: riwayat percakapan contoh **ditandai sebagai data contoh**; tanpa klaim transaksi nyata. | S | ✅ |
| FR-73 | Tautan App Store/Google Play tidak menunjuk `#` (section App Strip dihapus di Fase 4). | S | ✅ |

---

## 8. Kebutuhan Non-Fungsional (NFR)

| ID | Kebutuhan | Status |
|---|---|---|
| NFR-01 | **Keamanan server-side**: setiap endpoint memeriksa sesi & role sendiri; tidak ada keputusan akses yang hanya di JS. | ✅ |
| NFR-02 | **Otentikasi**: kata sandi bcrypt; token acak 48 hex char di `auth_tokens`; cookie HttpOnly + SameSite=Lax (+Secure bila HTTPS). | ✅ |
| NFR-03 | **Rate limiting**: login 5/menit per `email+IP`. Chat & validasi promo belum dibatasi → BL-05. | 🚧 |
| NFR-04 | **Anti mass-assignment**: `role` tidak ada di `$fillable` User; register menyetel role eksplisit. | ✅ |
| NFR-05 | **Minimisasi data**: respons API hanya memuat field yang diperlukan; tidak ada data pembayaran/pribadi pengguna lain. | ✅ |
| NFR-06 | **Anti-pengebom permintaan**: timeout fetch 5 detik di dasbor; error ditangani tanpa crash. | ✅ |
| NFR-07 | **Integritas angka**: semua angka tampilan berasal dari DB/API; data contoh ditandai. | ✅ |
| NFR-08 | **Responsif**: HP (360px), tablet (768px), desktop (≥1280px) tanpa konten terpotong/tumpuk. | ✅ Fase 4 |
| NFR-09 | **Aksesibilitas**: kontras teks di atas gambar memenuhi WCAG AA (target 4.5:1); dihitung skrip `tools/checks/contrast-city-card.js` (kasus terburuk foto putih). | ✅ Fase 4.5 |
| NFR-10 | **SEO**: redirect 301 `/index.html` → `/` (4 lapis: Laravel, `.htaccess`, router `php -S`, Vercel), canonical URL, halaman `/kos/dekat-unsri` ter-render server, structured data (WebSite + BreadcrumbList + ItemList). | ✅ Fase 5 |
| NFR-11 | **Kesiapan demo hosting**: `php artisan migrate --seed` cukup untuk database kosong; dilarang `migrate:fresh` tanpa konfirmasi. | ✅ |
| NFR-12 | **Produksi bersih**: route dev (`_boost/browser-logs`) dihapus otomatis di environment production. | ✅ |
| NFR-13 | **Format & gaya kode**: Pint (`vendor/bin/pint --dirty`) bersih; `node --check` untuk JS yang berubah. | ✅ |

---

## 9. Model Data

| Entitas | Tabel | Kolom inti | Catatan |
|---|---|---|---|
| Pengguna | `users` | `id`, `uid`, `name`, `email` (unik), `password`, `role` (`tenant`/`owner`), timestamps | `role` bukan mass-assignable |
| Token sesi | `auth_tokens` | `token` (PK), `email`, `created_at` | dihapus saat logout |
| Kos | `properties` | `id` (PK string), `name`, `city`, `district`, `address`, `description`, `price`, `rating`, `reviews`, `total_rooms`, `available_rooms`, `campuses`, `owner_email` (nullable), `payload` (JSON) | `owner_email` = pemilik; null = kos contoh tanpa pemilik |
| Booking | `bookings` | `id` (PK), `property_id`, `room_id`, `email`, `status`, `source`, `payload` (JSON), `created_at` | status sah ulasan: disetujui/selesai/confirmed/completed/approved |
| Ulasan | `reviews` | `id` (PK), `property_id`, `author`, `email`, `rating` (1–5), `text`, `created_at` | satu per email per properti |
| Promo | `promos` | `id`, `code`, `discount`, `min_spend`, `expires_at`, `active` | divalidasi server |
| State aplikasi | `user_states` | `email` (PK), `state` (JSON), `updated_at` | kunci terlarang diblokir |
| Pengaturan | `app_settings` | `key` (PK), `value` (JSON) | cadangan, bukan sumber angka tampilan |

---

## 10. Aturan Bisnis (BR)

| ID | Aturan |
|---|---|
| BR-01 | Role baru selalu `tenant`; hanya proses internal/promo yang dapat menghasilkan akun owner (data seed). |
| BR-02 | Pengajuan sewa selalu dimulai `Menunggu Konfirmasi`; hanya pemilik kos yang dapat mengubah status (lihat BL-01). |
| BR-03 | Ulasan = booking sah + satu ulasan per pengguna per kos. |
| BR-04 | Pendapatan = jumlah `payload.total` booking berstatus `disetujui`/`selesai` pada kos milik pemilik yang bersangkutan. |
| BR-05 | Okupansi = `(total_rooms − available_rooms) / total_rooms`, dihitung per pemilik. |
| BR-06 | Promo hanya tampil/bisa dipakai bila `active` dan `expires_at` belum lewat; kedaluwarsa → HTTP 410. |
| BR-07 | Angka beranda = agregat database; bila API gagal tampilkan "—" (bukan angka default). |
| BR-08 | Data contoh (percakapan, permintaan masuk, properti seed) harus ditandai sebagai contoh di UI/dokumen. |
| BR-09 | Kasus tepi wajib ditangani: pemilik tanpa kos (angka 0 + empty state), booking kos terhapus (hilang dari daftar), ganti peran setelah login, akses langsung endpoint tanpa lewat tampilan. |

---

## 11. Matriks Otorisasi

**Halaman web (routes/web.php)**

| Halaman | Tamu | Penyewa | Pemilik |
|---|---|---|---|
| `/`, `/login`, `/register`, `/role`, `/forgot`, `/search`, `/property`, `/booking`, `/bookings`, `/dashboard`, `/favorites`, `/chat`, `/settings`, `/help`, `/terms`, `/privacy`, `/verifikasi` | ✅ | ✅ | ✅ |
| `/owner`, `/owner-dashboard` | redirect `/login` | **403** | ✅ |

Dua route pemilik di atas dijaga `role:owner` di server (`routes/web.php`), bukan di JavaScript.

**Endpoint API (routes/api.php)**

| Endpoint | Tamu | Penyewa | Pemilik |
|---|---|---|---|
| `GET /api/health`, `/api/properties[/{id}]`, `/api/home-stats`, `/api/promos[/{code}]`, `GET /api/reviews` | ✅ | ✅ | ✅ |
| `POST /api/auth/register`, `POST /api/auth/login` | ✅ | ✅ | ✅ (throttle) |
| `GET /api/auth/me`, `POST /api/auth/logout`, `GET/PUT /api/state`, `GET/POST /api/bookings`, `POST /api/reviews` | 401 | ✅ (terscope) | ✅ (terscope) |
| `GET /api/stats`, `GET /api/owner/properties`, `PUT/DELETE /api/owner/properties/{id}`, `GET /api/owner/bookings`, `PUT /api/bookings/{id}/status` | 401 | **403** | ✅ (terscope milik sendiri; properti/booking lain → 403) |

---

## 12. Inventaris API

| Metode & Path | Ringkasan | Penjaga |
|---|---|---|
| GET `/api/health` | Status layanan + jumlah data | publik |
| GET `/api/properties` | Katalog + filter/urutan | publik, tak di-scope |
| GET `/api/properties/{id}` | Detail kos | policy `view` |
| GET `/api/home-stats` | Angka beranda dari DB | publik |
| GET `/api/promos`, `/api/promos/{code}` | Promo aktif / detail (kedaluwarsa → 410) | publik |
| POST `/api/auth/register` | Daftar (role tenant) + cookie | publik |
| POST `/api/auth/login` | Masuk + cookie | `throttle:login` |
| GET `/api/auth/me` | Profil sesi | `auth` |
| POST `/api/auth/logout` | Cabut token + cookie kedaluwarsa | `auth` |
| GET/PUT `/api/state` | State user (kunci terlarang diblokir) | `auth` |
| GET/POST `/api/bookings` | Daftar terscope / buat pengajuan (status dipaksa server) | `auth` |
| GET `/api/reviews`, POST `/api/reviews` | Daftar ulasan / tulis ulasan (booking sah, sekali) | `auth` (POST) |
| GET `/api/stats` | Statistik pemilik terscope | `role:owner` |
| GET `/api/owner/properties` | Kos milik login | `role:owner` |
| PUT/DELETE `/api/owner/properties/{id}` | Ubah/hapus kos sendiri | `role:owner` + policy |
| GET `/api/owner/bookings` | Booking di kos milik login | `role:owner` |

---

## 13. Roadmap & Status Fase

| Fase | Isi | Status |
|---|---|---|
| **1. Otorisasi** | Inventory route + role matrix, middleware `role`, Policy, query terscope, larang mass-assignment `role`, bersihkan field berlebih, rate limit login, jaga halaman owner di server, pastikan paket Boost hanya dev | ✅ Selesai |
| **2. Kepercayaan & klaim** | Hapus angka manual homepage (sumber: DB), validasi promo di server, tombol app "Segera hadir", geolocation + pilih kampus/area, halaman kriteria verifikasi | ✅ Selesai |
| **Koreksi 9 poin** | Katalog publik + endpoint owner terpisah; stats terscope; halaman owner via cookie sesi; ulasan hanya booking sah; throttle `email+IP`; blokir kunci state; hapus fallback angka; klaim jujur; perbaiki hero | ✅ Selesai |
| **3. Konten & konsistensi data** | Judul section = harga minimum dari DB, jarak haversine dari koordinat, jumlah kos per kampus/daerah dihitung runtime, badge promo dari data, ruang tombol premium | ✅ Selesai |
| **3. Foto listing** | 17 foto kamar nyata (Unsplash) dipasang ke 180 listing dengan rotasi unik; **relevansi foto per listing** 🚧 verifikasi manual | 🚧 Verifikasi manual |
| **4. Tampilan & navigasi** | Menu horizontal desktop (nav muat ≥900px), rapikan kartu daerah, kurangi section (carousel/jeda), kontras WCAG AA (dihitung skrip), cek responsif HP/tablet/desktop | ✅ Selesai |
| **4.5. Perbaikan Fase 3 & 4** | Nav dipadatkan + burger <900px + nama user <1200px, kontras kartu daerah ≥4.5:1 (tes Node), jumlah kos runtime (bukan konstanta), klaim "diperiksa tim"/"gratis" ditandai contoh, BL-01 endpoint status booking, foto kamar unik + banner gedung | ✅ Selesai |
| **5. Homepage & SEO** | Maks 4 section kurasi (Dekat Kampus, Jelajahi Daerah, Harga Terjangkau, Promo — section Pilihan/Terdekat/Premium dihapus), 301 `/index.html`→`/` + canonical, halaman `/kos/dekat-unsri` ter-render server, structured data (WebSite/Breadcrumb/ItemList) | ✅ Selesai |

**Aturan kerja per fase:** satu fase per sesi, berhenti di akhir fase dan tunggu konfirmasi; setiap perubahan wajib bertest; tidak ada perintah merusak data tanpa konfirmasi.

---

## 14. Backlog yang Diketahui (Known Gaps)

| ID | Kebutuhan | Catatan |
|---|---|---|
| BL-01 | Endpoint persetujuan booking pemilik (`PUT /api/bookings/{id}/status`) + tes | ✅ Selesai (Fase 4.5) — dasbor pemilik kini memanggil server, status bertahan setelah reload. |
| BL-02 | `POST /api/owner/properties` untuk wizard tambah kos | Saat ini properti baru hanya ditambahkan lokal di dasbor. |
| BL-03 | Sinkron ubah harga/ketersediaan kamar ke server | Toggle kamar & slider harga masih lokal. |
| BL-04 | Chat end-to-end (penyewa ↔ pemilik) | Riwayat contoh sudah ditandai; pengiriman pesan belum tersimpan di server. |
| BL-05 | Rate limit chat & endpoint promo | Diminta di Fase 1; login sudah, dua ini belum. |
| BL-06 | Halaman `forgot` berfungsi penuh (token reset via email) | Saat ini alur demo. |

---

## 15. Kriteria Penerimaan & Definition of Done

**DoD setiap perubahan:**

1. `php artisan test --compact` — semua tes lolos (baseline: 55 tes / 1419 asersi).
2. `vendor/bin/pint --dirty --format agent` — bersih.
3. `node --check` pada JS yang berubah — lolos.
4. File frontend root ↔ `backend/public` — hash identik.
5. Tidak ada pemeriksaan akses yang hanya di tampilan.
6. Tidak ada angka/klaim yang tidak dapat dibuktikan dari data.

**Skenario wajib lolos (Penerimaan):**

- Penyewa membuka route pemilik → 403; tamu → redirect `/login` / 401.
- Pemilik A menyentuh booking/kos pemilik B (ganti ID) → 403.
- Penyewa tidak bisa mengubah `role` lewat request apa pun (register, state, body booking).
- Booking baru selalu `Menunggu Konfirmasi` dari server; ulasan tanpa booking sah → 403.
- Owner A dan owner B melihat angka statistik berbeda.
- Halaman owner terbuka di browser sungguhan **tanpa header Bearer** (cookie sesi), dan API-nya tetap menolak penyewa.
- Matikan backend → beranda tetap tampil dengan "—" (bukan angka karangan).
- Login 5× gagal (email A) → 429; email B di IP sama tetap bisa login.
- `GET /index.html` → **301** ke `/`; beranda memuat canonical + JSON-LD `WebSite`.
- `GET /kos/dekat-unsri` → 200 dengan daftar kos dari database murni di HTML (tanpa JS) + JSON-LD `ItemList` sebanyak data di DB.
- Beranda memuat tepat 4 section kurasi (section Pilihan/Terdekat/Premium tidak ada).

---

## 16. Risiko & Asumsi

| Risiko/Asumsi | Dampak | Mitigasi |
|---|---|---|
| Database hosting masih kosong saat demo | Halaman kosong | Jalankan `migrate` + `KosKitoSeeder` sebelum demo (tercantum di DEPLOY-ONLINE.md) |
| Mode demo lokal frontend menutupi kegagalan API | Angka/status tidak sinkron | Pesan galat dibedakan (401/409/429 tetap dari server); hanya jaringan/5xx yang jatuh lokal |
| Data seed = data contoh | Salah paham saat presentasi | Ditandai sebagai contoh; angka tampilan tetap dihitung dari DB |
| Perubahan paralel root ↔ `backend/public` | Tes membaca file basi | Prosedur sinkronisasi wajib sebelum tes (diotomasi bila perlu) |
| Fase 3–5 mengubah markup/CSS | Tes konten (poin 7–9) bisa gagal | Perbarui tes bersamaan dengan perubahan konten |

---

## 17. Lampiran A — Data Demo

| Data | Jumlah | Keterangan |
|---|---|---|
| Pengguna | 4 | `pencari@` (tenant), `pemilih@` & `pemilik@` (owner), `budi@contoh.id` (tenant); sandi `demo1234` / `password123` |
| Kos | 180 | 4 milik `pemilik@koskito.demo` (premium-residence, sudirman-suites, dago-terrace, harmoni-residence); sisanya tanpa pemilik (contoh) |
| Booking | 9 | BK1001–BK1004 (seed) + BK2001–BK2005 (permintaan masuk contoh); pemilik melihat 6 |
| Promo | 3 | `SURVEI100`, `PANJANG6` aktif; `KOSKITO150` kedaluwarsa (30 Nov 2026) → 410 |
| Sumber data seed | `database/seed/data.json` | di-generate dari `js/data.js` |

---

## 18. Lampiran B — Perintah Verifikasi

```powershell
cd C:\Users\ffzan\koskitouas\backend
php artisan test --compact        # 55 passed / 1419 assertions
vendor/bin/pint --dirty --format agent
php artisan route:list --method=GET   # periksa middleware per route
php artisan serve                 # demo manual: http://127.0.0.1:8000
```

Cek manual singkat:

1. Login `pemilik@koskito.demo` → buka `/owner-dashboard` (jalan tanpa header Bearer) → tab lain: `GET /api/stats` menampilkan 4 kos.
2. Login `pencari@koskito.demo` → `GET /api/stats` → 403; `PUT /api/owner/properties/premium-residence` → 403.
3. Beranda dengan backend mati → semua angka hero "—".
4. `POST /api/reviews` tanpa booking sah → 403; setelah booking disetujui → 201.

---

*Dokumen ini hidup: perbarui tabel status (§7, §13, §14) setiap akhir fase.*
