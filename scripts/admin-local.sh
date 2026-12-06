#!/bin/bash
# Run the admin panel on this Mac, open to phones on the same Wi-Fi, no password.
# Uses the same Supabase database as the live website (from .env).
#   bash scripts/admin-local.sh          (build if needed, then start)
#   bash scripts/admin-local.sh --build  (always rebuild first, e.g. after code changes)
set -e
cd "$(dirname "$0")/.."
PORT="${PORT:-4000}"

if [ "$1" = "--build" ] || [ ! -f .next/BUILD_ID ]; then
  npm run build
fi

IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "?")
echo ""
echo "Admin chal raha hai. Phone (same Wi-Fi) ke browser me kholo:"
echo "  http://$IP:$PORT/admin/send"
echo "(IP badal jaaye to ye script dobara chalao, naya link dikhega.)"
echo "Mac par:  http://localhost:$PORT/admin"
echo ""

# caffeinate: Mac so na jaaye jab tak server chal raha hai (screen band ho sakti hai).
ADMIN_LOCAL_NO_PASSWORD=1 exec caffeinate -i npx next start -H 0.0.0.0 -p "$PORT"
