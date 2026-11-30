#!/usr/bin/env bash
# Refresh Cloudflare's address ranges, then re-apply the firewall and nginx's
# visitor-IP settings. Run weekly by richandrare-cloudflare-ips.timer (as root).
set -Eeuo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[[ $EUID -eq 0 ]] || fail "Run as root"

v4="$(curl -fsS -m 20 --retry 3 https://www.cloudflare.com/ips-v4)"
v6="$(curl -fsS -m 20 --retry 3 https://www.cloudflare.com/ips-v6)"

# Refuse anything that does not look like a list of ranges, so a bad download
# can never lock the site out or open it up.
grep -qvE '^[0-9.]+/[0-9]+$' <<<"$v4" && fail "Unexpected content in ips-v4"
grep -qvE '^[0-9a-f:]+/[0-9]+$' <<<"$v6" && fail "Unexpected content in ips-v6"
(( $(wc -l <<<"$v4") >= 10 )) || fail "ips-v4 list is too short"

mkdir -p "$STATE_DIR"
printf '%s\n' "$v4" > "$STATE_DIR/cloudflare-ips-v4.txt"
printf '%s\n' "$v6" > "$STATE_DIR/cloudflare-ips-v6.txt"

conf="$DEPLOY_DIR/nginx/snippets/cloudflare-realip.conf"
new="$(mktemp)"
{
  echo "# Cloudflare address ranges. Rewritten by scripts/cloudflare-ips.sh from"
  echo "# https://www.cloudflare.com/ips-v4 and https://www.cloudflare.com/ips-v6."
  echo "# This committed copy is a starting point; the server refreshes it weekly."
  sed 's/.*/set_real_ip_from &;/' <<<"$v4"
  sed 's/.*/set_real_ip_from &;/' <<<"$v6"
} > "$new"

if ! cmp -s "$new" "$conf"; then
  install -m 644 "$new" "$conf"
  log "Cloudflare ranges changed. Reloading nginx."
  if [[ -n "$(docker ps -q --filter label=com.docker.compose.project=richandrare --filter label=com.docker.compose.service=proxy)" ]]; then
    docker exec "$(docker ps -q --filter label=com.docker.compose.project=richandrare --filter label=com.docker.compose.service=proxy | head -n1)" sh -c 'nginx -t -q && nginx -s reload'
  fi
fi
rm -f "$new"

"$DEPLOY_DIR/scripts/firewall.sh"
