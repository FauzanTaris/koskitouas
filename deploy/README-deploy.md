# Deploy KosKito ke VPS (bukan statis)

KosKito butuh server Node.js berjalan (backend `server/index.js` + API + penyimpanan `server/data/db.json`), jadi gunakan VPS (Ubuntu/Debian), bukan static hosting.

## Yang disiapkan
- `server/index.js` — server Node (static + REST API), listen di `PORT` (default 8123)
- `deploy/nginx-koskito.conf` — reverse proxy Nginx
- `deploy/setup-vps.sh` — script setup otomatis (Node + pm2 + Nginx)

## Cara pakai (paling singkat)
1. Sewa VPS Ubuntu (mis. 1 vCPU/1GB sudah cukup) dan dapatkan IP + akses SSH.
2. Upload folder proyek `koskito/` ke VPS (SCP/SFTP/FileZilla) ke `/root/koskito` (atau folder lain).
3. SSH ke VPS lalu jalankan:
   ```bash
   cd /root/koskito
   sudo bash deploy/setup-vps.sh your-domain.com
   ```
   (ganti `your-domain.com` dengan domainmu, atau pakai IP jika belum punya domain)
4. (Opsional, HTTPS) setelah domain mengarah ke IP VPS:
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Catatan
- Aplikasi jalan via pm2 (auto-restart): `pm2 status`, `pm2 logs koskito`.
- Data tersimpan di `server/data/db.json` (persiten di disk VPS).
- Jika ingin database MySQL penuh, skema siap di `database/koskito.sql`.
- Pastikan port 80/443 terbuka di firewall VPS.
