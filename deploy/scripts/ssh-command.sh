#!/usr/bin/env bash
# The only thing the GitHub Actions deploy key may run on the server.
# Installed in /home/deploy/.ssh/authorized_keys as:
#   command="/opt/richandrare/app/deploy/scripts/ssh-command.sh",restrict ssh-ed25519 AAAA... github-deploy
# Accepts exactly: "deploy <40-character commit>", "rollback" or "status".
set -Eeuo pipefail
dir="$(dirname "${BASH_SOURCE[0]}")"
logfile=/var/log/richandrare/deploy.log

read -r -a args <<<"${SSH_ORIGINAL_COMMAND:-}"
case "${args[0]:-}" in
  deploy)
    [[ "${#args[@]}" -eq 2 && "${args[1]}" =~ ^[0-9a-f]{40}$ ]] || { echo "Usage: deploy <full commit sha>"; exit 2; }
    "$dir/deploy.sh" "${args[1]}" 2>&1 | tee -a "$logfile"
    ;;
  rollback) "$dir/deploy.sh" --rollback 2>&1 | tee -a "$logfile" ;;
  status)   "$dir/deploy.sh" --status ;;
  *) echo "Not allowed"; exit 2 ;;
esac
