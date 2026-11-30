#!/bin/sh
# Installs, sets up the database on first run, then starts the backend and admin.
set -e
cd /app
if [ ! -d static/products ]; then
  echo "Product photos are missing: put the products folder in backend/static/products (see preview/README.md)." >&2
  exit 1
fi
# Install only on first run or when the dependencies changed.
cmp -s package-lock.json node_modules/.preview-lock || { npm ci --no-audit --no-fund && cp package-lock.json node_modules/.preview-lock; }
npx medusa db:migrate
if [ ! -f /shared/publishable-key ]; then
  npm run seed | tee /tmp/seed.log
  grep -o 'pk_[0-9a-f]*' /tmp/seed.log | tail -1 > /shared/publishable-key
  pw="$(node -e "console.log('RR-'+require('crypto').randomBytes(9).toString('base64url'))")"
  npx medusa user -e "$PREVIEW_ADMIN_EMAIL" -p "$pw"
  npx medusa exec ./src/scripts/assign-role.ts "$PREVIEW_ADMIN_EMAIL" owner
  printf 'Email: %s\nPassword: %s\n' "$PREVIEW_ADMIN_EMAIL" "$pw" > /shared/admin-login
fi
echo
echo "==== Staff admin sign-in (http://localhost:9000/app) ===="
cat /shared/admin-login
echo "========================================================="
echo
exec npx medusa develop -H 0.0.0.0
