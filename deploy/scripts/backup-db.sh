#!/usr/bin/env bash
# Back up the database, encrypted, to the server and (optionally) off-site.
#
#   backup-db.sh                         nightly backup (systemd timer)
#   backup-db.sh --label pre-abc123      named backup, e.g. before a release
#   backup-db.sh --local-only            skip the off-site copy
#   backup-db.sh --allow-empty           do not fail on an empty database (first release)
#
# Each dump is checked with pg_restore --list before it is kept, then encrypted
# with age to BACKUP_AGE_RECIPIENT. The private key is kept off the server, so
# someone who breaks into the server cannot read old backups.
set -Eeuo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

label="nightly"
offsite=1
allow_empty=0
while (( $# )); do
  case "$1" in
    --label) label="$2"; shift 2 ;;
    --local-only) offsite=0; shift ;;
    --allow-empty) allow_empty=1; shift ;;
    *) fail "Unknown option $1" ;;
  esac
done
[[ "$label" =~ ^[A-Za-z0-9._-]+$ ]] || fail "Label may only use letters, digits, dot, dash, underscore"

export RELEASE="${RELEASE:-backup}"
load_env
: "${BACKUP_AGE_RECIPIENT:?Set BACKUP_AGE_RECIPIENT in deploy/.env (age public key)}"
command -v age >/dev/null || fail "age is not installed (apt install age)"

dir="${BACKUP_DIR:-/var/backups/richandrare}/db"
mkdir -p "$dir"
stamp="$(date +%Y%m%d-%H%M%S)"
out="$dir/richandrare-db-$stamp-$label.dump.age"
tmp_in_container="/tmp/backup-$stamp.dump"

user="${POSTGRES_USER:-richandrare}"
db="${POSTGRES_DB:-richandrare}"

cleanup() {
  dc exec -T postgres rm -f "$tmp_in_container" >/dev/null 2>&1 || true
  [[ -f "$out.partial" ]] && rm -f "$out.partial"
}
trap cleanup EXIT

log "Dumping database $db"
dc exec -T postgres pg_dump -U "$user" -d "$db" -Fc -Z 6 -f "$tmp_in_container"
tables="$(dc exec -T postgres pg_restore --list "$tmp_in_container" | grep -c ' TABLE DATA ' || true)"
if (( tables == 0 )); then
  (( allow_empty )) && { log "Database is empty, nothing to back up yet."; exit 0; }
  fail "Dump looks empty (no table data). Not keeping it."
fi

dc exec -T postgres cat "$tmp_in_container" | age -r "$BACKUP_AGE_RECIPIENT" > "$out.partial"
mv "$out.partial" "$out"
chmod 600 "$out"
log "Saved $out ($(du -h "$out" | cut -f1), $tables tables)"

# Keep nightly dumps for BACKUP_KEEP_DAYS days, release dumps for 30 days.
find "$dir" -name 'richandrare-db-*-nightly.dump.age' -mtime +"${BACKUP_KEEP_DAYS:-14}" -delete
find "$dir" -name 'richandrare-db-*-pre-*.dump.age' -mtime +30 -delete

if (( offsite )) && [[ -n "${BACKUP_REMOTE:-}" ]]; then
  log "Copying off-site to $BACKUP_REMOTE/db/"
  rclone copy --immutable "$out" "$BACKUP_REMOTE/db/"
  # Off-site copies are kept 90 days. Set a lifecycle rule on the bucket too.
  rclone delete --min-age "${BACKUP_REMOTE_KEEP_DAYS:-90}d" "$BACKUP_REMOTE/db/" || true
fi
