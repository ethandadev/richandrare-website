#!/usr/bin/env bash
# Only Cloudflare may open connections to the website ports.
#
# Docker publishes ports with its own iptables rules, which skip ufw entirely, so
# ufw alone would leave 80 and 443 open to the world. The rules for the site go in
# Docker's DOCKER-USER chain instead, which Docker checks before its own.
#
# Layers, outermost first:
#   1. Tencent Cloud security group: 80/443 from Cloudflare ranges only (set in the console)
#   2. This script: same rule on the server itself
#   3. nginx: Authenticated Origin Pulls, only Cloudflare's client certificate is accepted
#
# Run as root. Re-run by richandrare-firewall.service on boot and whenever Docker restarts.
set -Eeuo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[[ $EUID -eq 0 ]] || fail "Run as root"
# Ports Docker publishes that Cloudflare may reach. Add more (for example a second stack
# on 8443) in /etc/default/richandrare-firewall: WEB_PORTS="80 443 8443"
WEB_PORTS="${WEB_PORTS:-80 443}"
EXT_IF="${EXT_IF:-$(ip route show default | awk '{print $5; exit}')}"
[[ -n "$EXT_IF" ]] || fail "Could not find the public network interface. Set EXT_IF."

v4_file="$STATE_DIR/cloudflare-ips-v4.txt"
v6_file="$STATE_DIR/cloudflare-ips-v6.txt"
seed="$DEPLOY_DIR/nginx/snippets/cloudflare-realip.conf"
if [[ ! -s "$v4_file" ]]; then
  # First boot before the weekly refresh has run: use the committed list.
  mkdir -p "$STATE_DIR"
  grep -oE '[0-9.]+/[0-9]+' "$seed" > "$v4_file"
  grep -oE '[0-9a-f]*:[0-9a-f:]*/[0-9]+' "$seed" > "$v6_file"
fi

load_set() {
  local name="$1" family="$2" file="$3" tmp="${1}-new"
  ipset create -exist "$name" hash:net family "$family"
  ipset create -exist "$tmp" hash:net family "$family"
  ipset flush "$tmp"
  while read -r net; do
    if [[ -n "$net" ]]; then ipset add -exist "$tmp" "$net"; fi
  done < "$file"
  ipset swap "$tmp" "$name"
  ipset destroy "$tmp"
}
load_set cloudflare4 inet "$v4_file"
load_set cloudflare6 inet6 "$v6_file"

apply_rules() {
  local ipt="$1" set="$2" new="RR-WEB-NEW"
  $ipt -n -L DOCKER-USER >/dev/null 2>&1 || $ipt -N DOCKER-USER
  # Build the rules in a fresh chain, hook it in, then drop the old chain,
  # so there is never a moment without them.
  $ipt -N "$new" 2>/dev/null || $ipt -F "$new"
  $ipt -A "$new" -m conntrack --ctstate RELATED,ESTABLISHED -j RETURN
  $ipt -A "$new" ! -i "$EXT_IF" -j RETURN
  for port in $WEB_PORTS; do
    $ipt -A "$new" -i "$EXT_IF" -p tcp -m conntrack --ctorigdstport "$port" -m set --match-set "$set" src -j RETURN
  done
  $ipt -A "$new" -i "$EXT_IF" -j DROP
  $ipt -I DOCKER-USER 1 -j "$new"
  while $ipt -D DOCKER-USER -j RR-WEB 2>/dev/null; do :; done
  # A chain that still holds rules cannot be deleted, so empty it first. Without this
  # the rename below fails on every run after the first and the script exits 1.
  $ipt -F RR-WEB 2>/dev/null || true
  $ipt -X RR-WEB 2>/dev/null || true
  $ipt -E "$new" RR-WEB
}
apply_rules iptables cloudflare4
if ip6tables -n -L FORWARD >/dev/null 2>&1; then
  apply_rules ip6tables cloudflare6
fi

# Host firewall for everything that is not a Docker port: SSH only.
if command -v ufw >/dev/null; then
  ufw --force default deny incoming >/dev/null
  ufw --force default allow outgoing >/dev/null
  ufw limit OpenSSH >/dev/null
  ufw --force enable >/dev/null
fi

log "Firewall applied on $EXT_IF: web ports open to Cloudflare only ($(wc -l < "$v4_file") IPv4 ranges)"
