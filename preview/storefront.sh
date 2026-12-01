#!/bin/sh
# Waits for the backend's first set-up, then builds the shop with its key and starts it.
set -e
cd /app
# Install only on first run or when the dependencies changed.
cmp -s package-lock.json node_modules/.preview-lock || { npm ci --no-audit --no-fund && cp package-lock.json node_modules/.preview-lock; }
until [ -s /shared/publishable-key ] && node -e "fetch('http://localhost:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; do
  echo "Waiting for the backend to finish setting up..."
  sleep 5
done
# The key is written into the build, so the build waits for it.
export NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY="$(cat /shared/publishable-key)"

# A production build: pages open at once, where "next dev" compiles each page on its first visit.
# It is rebuilt only when the code, the dependencies or a setting written into the build changed.
stamp="$({
  find src public -type f -print0 | sort -z | xargs -0 sha256sum
  sha256sum package-lock.json next.config.ts tsconfig.json
  find . -maxdepth 1 -name '.env*' -type f -print0 | sort -z | xargs -0 -r sha256sum
  env | grep -E '^(NEXT_PUBLIC_[A-Z_]*|MEDUSA_BACKEND_URL|PREVIEW_ON_LOCALHOST)=' | sort
} | sha256sum | cut -d' ' -f1)"
if [ "$(cat .next/.preview-build 2>/dev/null)" != "$stamp" ]; then
  echo "Building the shop (a minute or two)..."
  npx next build
  echo "$stamp" > .next/.preview-build
fi
echo "Shop ready at http://localhost:8000"
exec npx next start -H 0.0.0.0 -p 8000
