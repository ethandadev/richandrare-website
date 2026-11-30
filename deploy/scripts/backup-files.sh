#!/usr/bin/env bash
# Back up product photos and the server's settings.
#
# - Photos kept on the server (the "media" volume): encrypted tarball, nightly.
# - Photos in Cloudflare R2 (MEDIA_REMOTE): mirrored to BACKUP_REMOTE/media.
#   Files deleted from R2 are moved to media-deleted/<date> instead of lost.
# - Settings (deploy/.env, env/*.env, certs): encrypted tarball, so the server can
#   be rebuilt from scratch. Needs the age private key to open.
set -Eeuo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

export RELEASE="${RELEASE:-backup}"
load_env
: "${BACKUP_AGE_RECIPIENT:?Set BACKUP_AGE_RECIPIENT in deploy/.env (age public key)}"

root="${BACKUP_DIR:-/var/backups/richandrare}"
stamp="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$root/media" "$root/config"

# Photos on the server
volume="richandrare_media"
if docker volume inspect "$volume" >/dev/null 2>&1; then
  out="$root/media/richandrare-media-$stamp.tar.age"
  log "Archiving $volume"
  docker run --rm -v "$volume:/data:ro" alpine:3.22 tar -C /data -cf - . \
    | age -r "$BACKUP_AGE_RECIPIENT" > "$out.partial"
  mv "$out.partial" "$out"; chmod 600 "$out"
  log "Saved $out ($(du -h "$out" | cut -f1))"
  find "$root/media" -name 'richandrare-media-*.tar.age' -mtime +7 -delete
  if [[ -n "${BACKUP_REMOTE:-}" ]]; then
    rclone copy --immutable "$out" "$BACKUP_REMOTE/media-archives/"
    rclone delete --min-age "${BACKUP_REMOTE_KEEP_DAYS:-90}d" "$BACKUP_REMOTE/media-archives/" || true
  fi
fi

# Photos in R2
if [[ -n "${MEDIA_REMOTE:-}" && -n "${BACKUP_REMOTE:-}" ]]; then
  log "Mirroring $MEDIA_REMOTE to $BACKUP_REMOTE/media"
  rclone sync "$MEDIA_REMOTE" "$BACKUP_REMOTE/media" \
    --backup-dir "$BACKUP_REMOTE/media-deleted/$(date +%Y-%m-%d)" --fast-list
fi

# Server settings and secrets
out="$root/config/richandrare-config-$stamp.tar.age"
tar -C "$DEPLOY_DIR" -cf - .env env certs 2>/dev/null \
  | age -r "$BACKUP_AGE_RECIPIENT" > "$out.partial"
mv "$out.partial" "$out"; chmod 600 "$out"
find "$root/config" -name 'richandrare-config-*.tar.age' -mtime +30 -delete
if [[ -n "${BACKUP_REMOTE:-}" ]]; then
  rclone copy --immutable "$out" "$BACKUP_REMOTE/config/"
  rclone delete --min-age "${BACKUP_REMOTE_KEEP_DAYS:-90}d" "$BACKUP_REMOTE/config/" || true
fi
log "Settings saved to $out"
