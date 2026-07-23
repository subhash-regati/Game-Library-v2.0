#!/bin/bash
cd "$(dirname "$0")"

echo ""
echo "============================================"
echo "  Backloggd Local - Starting up..."
echo "============================================"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js not installed. Install from https://nodejs.org"
  read -p "Press Enter..."
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$SCRIPT_DIR/db"
export DATABASE_URL="file:$SCRIPT_DIR/db/custom.db"

if [ ! -d "node_modules" ]; then
  echo "[First run] Installing dependencies... 2-5 minutes."
  npm install || { echo "[ERROR] npm install failed."; read -p "Press Enter..."; exit 1; }
  echo "[First run] Generating Prisma client..."
  npx prisma generate || { echo "[ERROR] prisma generate failed."; read -p "Press Enter..."; exit 1; }
  if [ ! -f "db/custom.db" ]; then
    echo "[First run] Creating database..."
    npx prisma db push || true
    if [ -f "scripts/seed.ts" ]; then
      echo "[First run] Seeding initial games..."
      npx tsx scripts/seed.ts 2>/dev/null || true
    fi
  fi
fi

if [ ! -d "node_modules/.prisma/client" ]; then
  npx prisma generate || true
fi

# Detect local IP for mobile access (try common interfaces)
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || ipconfig getifaddr wlan0 2>/dev/null || echo "")

# Allow Next.js dev server to be accessed via the LAN IP without
# "Blocked cross-origin request to Next.js dev resource" errors.
# (Next.js blocks /_next/webpack-hmr and /_next/font/* when the origin
# host is not "localhost" unless it is listed in allowedDevOrigins.)
if [ -n "$LOCAL_IP" ]; then
  export ALLOWED_DEV_ORIGINS="$LOCAL_IP"
fi

echo ""
echo "Starting server on http://localhost:3000"
echo "(Also accessible from mobile on same WiFi!)"
echo "(This window must stay open while you use the app.)"
if [ -n "$LOCAL_IP" ]; then
  echo ""
  echo "============================================"
  echo "  MOBILE ACCESS on same WiFi:"
  echo "  http://$LOCAL_IP:3000"
  echo "============================================"
fi
echo ""

# Open browser after short delay, then start server bound to 0.0.0.0
(sleep 2 && open "http://localhost:3000") &
npx next dev -p 3000 -H 0.0.0.0

read -p "Press Enter to close..."
