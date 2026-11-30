#!/bin/sh
# Waits for the backend's first set-up, then starts the shop with its key.
set -e
cd /app
# Install only on first run or when the dependencies changed.
cmp -s package-lock.json node_modules/.preview-lock || { npm ci --no-audit --no-fund && cp package-lock.json node_modules/.preview-lock; }
until [ -s /shared/publishable-key ] && node -e "fetch('http://localhost:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; do
  echo "Waiting for the backend to finish setting up..."
  sleep 5
done
export NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY="$(cat /shared/publishable-key)"
echo "Shop ready at http://localhost:8000"
exec npx next dev -H 0.0.0.0 -p 8000
