#!/usr/bin/env bash
set -euo pipefail

# KosKito VPS setup (Ubuntu/Debian)
# Usage: sudo bash deploy/setup-vps.sh your-domain.com
# If no domain, pass "_" and it will use the server IP.

DOMAIN="${1:-_}"
APP_DIR="/var/www/koskito"
PORT="${PORT:-8123}"

echo "==> Installing Node.js + nginx + pm2"
apt-get update -y
apt-get install -y curl nginx ca-certificates gnupg
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
npm install -g pm2

echo "==> Deploying app to $APP_DIR"
mkdir -p "$APP_DIR"
# assumes this script is run from the uploaded project root
rsync -a --delete --exclude '.git' --exclude 'node_modules' ./ "$APP_DIR"/ 2>/dev/null || cp -r . "$APP_DIR"/

echo "==> Starting app with pm2"
cd "$APP_DIR"
PORT="$PORT" pm2 start server/index.js --name koskito --update-env || PORT="$PORT" pm2 restart koskito --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo "==> Configuring nginx"
CONF="/etc/nginx/sites-available/koskito"
sed "s/DOMAIN_OR_IP/$DOMAIN/g" "$APP_DIR/deploy/nginx-koskito.conf" > "$CONF"
ln -sf "$CONF" /etc/nginx/sites-enabled/koskito
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "==> Done. KosKito should be live on http://$DOMAIN (or server IP)."
echo "    Next (recommended): sudo apt-get install -y certbot python3-certbot-nginx && sudo certbot --nginx -d $DOMAIN"
