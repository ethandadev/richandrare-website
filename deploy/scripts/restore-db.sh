#!/usr/bin/env bash
# Restore a database backup.
#
#   restore-db.sh --check  FILE.dump.age --identity KEY.txt
#       Restores into a throwaway Postgres container and prints row counts.
#       Touches nothing live. Do this once a month to prove backups work.
#
#   restore-db.sh --replace-live FILE.dump.age --identity KEY.txt
#       Replaces the live database. The site shows errors for a few minutes.
#       Takes a fresh backup of the current database first.
#
# KEY.txt is the age private key. Bring it to the server only for the restore and
# delete it afterwards (shred -u KEY.txt).
set -Eeuo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

mode="" file="" identity=""
while (( $# )); do
  case "$1" in
    --check) mode=check; file="$2"; shift 2 ;;
    --replace-live) mode=replace; file="$2"; shift 2 ;;
    --identity) identity="$2"; shift 2 ;;
    *) fail "Unknown option $1" ;;
  esac
done
[[ -n "$mode" && -f "$file" && -f "$identity" ]] || { sed -n '2,15p' "$0"; exit 2; }

export RELEASE="${RELEASE:-restore}"
load_env
user="${POSTGRES_USER:-richandrare}"
db="${POSTGRES_DB:-richandrare}"

if [[ "$mode" == check ]]; then
  name="richandrare-restore-check-$$"
  trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
  docker run -d --name "$name" --network none -e POSTGRES_PASSWORD=check -e POSTGRES_USER="$user" -e POSTGRES_DB="$db" postgres:17-alpine >/dev/null
  for _ in $(seq 1 30); do docker exec "$name" pg_isready -U "$user" -d "$db" >/dev/null 2>&1 && break; sleep 1; done
  log "Restoring $file into a throwaway database"
  age -d -i "$identity" "$file" | docker exec -i "$name" pg_restore -U "$user" -d "$db" --no-owner --exit-on-error
  log "Rows in key tables:"
  docker exec "$name" psql -U "$user" -d "$db" -At -F ' ' -c "
    select 'products', count(*) from product union all
    select 'orders', count(*) from \"order\" union all
    select 'customers', count(*) from customer union all
    select 'staff', count(*) from \"user\";" | sed 's/^/    /'
  log "Backup is readable. The throwaway database is being removed."
  exit 0
fi

echo "This replaces the LIVE database with $file."
read -r -p "Type the database name ($db) to continue: " answer
[[ "$answer" == "$db" ]] || fail "Cancelled"

log "Taking a safety backup of the current database"
"$DEPLOY_DIR/scripts/backup-db.sh" --label pre-restore --local-only

log "Stopping the apps"
dc stop backend worker storefront 2>/dev/null || dc stop backend worker

log "Restoring"
dc exec -T postgres psql -U "$user" -d postgres -v ON_ERROR_STOP=1 \
  -c "drop database if exists \"$db\" with (force);" -c "create database \"$db\" owner \"$user\";"
age -d -i "$identity" "$file" | dc exec -T postgres pg_restore -U "$user" -d "$db" --no-owner --exit-on-error

log "Starting the apps"
dc start backend worker
dc start storefront 2>/dev/null || true
log "Restore finished. Check the admin and a product page."
