#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 24.04 server for RichandRare.
# Run as root (sudo) after copying this repo's deploy/ folder to the server,
# or straight from a clone in /opt/richandrare/app. Safe to run again.
#
# What it does:
#   - security updates on autopilot, fail2ban, Hong Kong time zone, 2 GB swap
#   - Docker with capped log files
#   - a "deploy" user that owns the site and runs Docker
#   - SSH: keys only, no root login (only after checking a key is in place)
#   - firewall: SSH open, web ports open to Cloudflare only
#   - nightly backup timer and weekly Cloudflare range refresh
set -Eeuo pipefail

[[ $EUID -eq 0 ]] || { echo "Run with sudo"; exit 1; }
. /etc/os-release
[[ "$ID" == "ubuntu" ]] || echo "Warning: written for Ubuntu 24.04, this is $PRETTY_NAME"

APP_ROOT=/opt/richandrare
APP_DIR=$APP_ROOT/app
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ADMIN_USER="${SUDO_USER:-root}"

step() { printf '\n== %s\n' "$*"; }

step "Packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -yq
apt-get install -yq ca-certificates curl git ipset ufw fail2ban unattended-upgrades age rclone jq
dpkg-reconfigure -f noninteractive unattended-upgrades
timedatectl set-timezone Asia/Hong_Kong

step "Swap"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl -q vm.swappiness=10 && echo 'vm.swappiness=10' > /etc/sysctl.d/90-richandrare.conf
fi

step "Docker"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get install -yq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
install -m 644 "$SRC_DIR/deploy/host/docker-daemon.json" /etc/docker/daemon.json
systemctl enable --now docker
systemctl restart docker

step "Deploy user"
id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
usermod -aG docker deploy
install -d -o deploy -g deploy -m 755 "$APP_ROOT" /var/lib/richandrare /var/log/richandrare
install -d -o deploy -g deploy -m 700 /var/backups/richandrare
if [[ ! -d "$APP_DIR/.git" ]]; then
  if [[ -d "$SRC_DIR/.git" && "$SRC_DIR" != "$APP_DIR" ]]; then
    cp -a "$SRC_DIR" "$APP_DIR"
  fi
fi
if [[ -d "$APP_DIR" ]]; then chown -R deploy:deploy "$APP_DIR"; fi

step "Cloudflare origin pull CA"
if [[ -d "$APP_DIR/deploy" ]]; then
  install -d -o deploy -g deploy -m 700 "$APP_DIR/deploy/certs"
  ca="$APP_DIR/deploy/certs/cloudflare-origin-pull-ca.pem"
  if [[ ! -s "$ca" ]]; then
    curl -fsS -o "$ca" https://developers.cloudflare.com/ssl/static/authenticated_origin_pull_ca.pem
    chown deploy:deploy "$ca"; chmod 644 "$ca"
  fi
fi

step "SSH"
# Give the deploy user the same keys as the account running this script.
if [[ -f "/home/$ADMIN_USER/.ssh/authorized_keys" || -f /root/.ssh/authorized_keys ]]; then
  keys="/home/$ADMIN_USER/.ssh/authorized_keys"; [[ -f "$keys" ]] || keys=/root/.ssh/authorized_keys
  install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
  touch /home/deploy/.ssh/authorized_keys
  while read -r k; do
    if [[ -n "$k" ]] && ! grep -qxF "$k" /home/deploy/.ssh/authorized_keys; then
      echo "$k" >> /home/deploy/.ssh/authorized_keys
    fi
  done < "$keys"
  chown deploy:deploy /home/deploy/.ssh/authorized_keys; chmod 600 /home/deploy/.ssh/authorized_keys
fi
if grep -qE '^(ssh-|ecdsa-|sk-)' "/home/$ADMIN_USER/.ssh/authorized_keys" 2>/dev/null \
   || grep -qE '^(ssh-|ecdsa-|sk-)' /root/.ssh/authorized_keys 2>/dev/null; then
  cat > /etc/ssh/sshd_config.d/90-richandrare.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
MaxAuthTries 3
X11Forwarding no
EOF
  sshd -t && systemctl reload ssh
  echo "SSH now accepts keys only. Root login is off. Keep this session open and test a new login before closing it."
else
  echo "No SSH key found for $ADMIN_USER. Password login left ON. Add a key and run this script again."
fi

step "Logs"
install -d /etc/systemd/journald.conf.d
install -m 644 "$SRC_DIR/deploy/host/journald.conf" /etc/systemd/journald.conf.d/richandrare.conf
systemctl restart systemd-journald
install -m 644 "$SRC_DIR/deploy/host/logrotate" /etc/logrotate.d/richandrare

step "Firewall and timers"
install -m 644 "$SRC_DIR"/deploy/host/systemd/richandrare-*.service "$SRC_DIR"/deploy/host/systemd/richandrare-*.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now richandrare-firewall.service
systemctl enable --now richandrare-cloudflare-ips.timer richandrare-backup.timer richandrare-log-report.timer
systemctl start richandrare-cloudflare-ips.service || echo "Could not refresh Cloudflare ranges now; using the committed list."

step "Done"
cat <<EOF
Next steps are in docs/deployment.md, from "3. Settings and secrets".
Status:
  $(systemctl is-active richandrare-firewall.service) firewall
  $(systemctl is-enabled richandrare-backup.timer) nightly backup timer
EOF
