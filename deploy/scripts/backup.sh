#!/usr/bin/env bash
# Nightly backup, run by richandrare-backup.timer. Pings BACKUP_PING_URL (for example a
# free healthchecks.io check) on success and on failure, so a missed backup gets noticed.
set -Eeuo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
export RELEASE="${RELEASE:-backup}"
load_env

ping_monitor "${BACKUP_PING_URL:-}" /start
if "$DEPLOY_DIR/scripts/backup-db.sh" && "$DEPLOY_DIR/scripts/backup-files.sh"; then
  ping_monitor "${BACKUP_PING_URL:-}"
  log "Backup finished"
else
  ping_monitor "${BACKUP_PING_URL:-}" /fail
  fail "Backup failed"
fi
