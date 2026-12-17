# KosKito online gratis (Render, non-statis)

Pilihan ini tidak butuh VPS/domain berbayar. Render menjalankan `node server/index.js` sebagai Web Service (bukan statis), dapat HTTPS gratis di `*.onrender.com`.

## Konsekuensi (jujur)
- Free tier Render bisa **sleep** saat tidak diakses ±15 menit; kunjungan pertama setelah itu bisa lambat ±30–60 detik.
- File `server/data/db.json` berada di disk sementara; bisa **reset saat service restart/deploy**. Untuk demo ini biasanya cukup karena data seed selalu tersedia (180 kos + akun uji).

## Langkah (paling gampang, lewat browser)

1. **Buat akun GitHub** (https://github.com) dan **Render** (https://render.com, daftar pakai GitHub).

2. **Upload proyek ke GitHub:**
   - Buat repository baru, misalnya `koskitouas` (biarkan private/public).
   - Klik **Add file → Upload files**.
   - Pilih **semua isi folder** `C:\Users\ffzan\koskitouas` (termasuk folder `server`, `js`, `css`, `images`, `database`, `deploy`, `tools`, dan semua `.html`; jangan hanya file `.html`).
   - Commit.

3. **Deploy di Render:**
   - Dashboard Render → **New + → Web Service**.
   - Pilih repository `koskitouas` → Connect.
   - Setting:
     - **Name**: `koskito`
     - **Region**: Singapore (paling dekat)
     - **Branch**: `main`/`master` (sesuai repo)
     - **Runtime**: Node
     - **Build Command**: *(kosongkan saja)*
     - **Start Command**: `node server/index.js`
   - Klik **Create Web Service**.

4. Selesai. Render memberi alamat seperti:
   `https://koskito.onrender.com`

5. Cek health: buka `https://koskito.onrender.com/api/health` → harus muncul JSON `{"ok":true,...,"properties":180,...}`.

## Catatan penting
- Jangan pakai Vercel untuk mode ini (Vercel hanya menyajikan statis, backend Node tidak jalan).
- Kalau nanti ada budget, baru pindah ke VPS + domain sendiri; script VPS sudah disiapkan di `deploy/`.
