# Shared helpers for the deploy scripts. Sourced, not run.
# shellcheck shell=bash disable=SC2034  # variables are used by the scripts that source this

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_DIR="$(cd "$DEPLOY_DIR/.." && pwd)"
STATE_DIR="${STATE_DIR:-/var/lib/richandrare}"

log()  { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }
fail() { log "ERROR: $*" >&2; exit 1; }

# Read deploy/.env into the environment without executing it.
load_env() {
  local file="$DEPLOY_DIR/.env" line key value
  [[ -f "$file" ]] || fail "Missing $file. Copy deploy/.env.template and fill it in."
  while IFS= read -r line || [[ -n "$line" ]]; do
    [[ "$line" =~ ^[[:space:]]*(#|$) ]] && continue
    key="${line%%=*}"
    value="${line#*=}"
    [[ "$key" =~ ^[A-Z_][A-Z0-9_]*$ ]] || continue
    # Values already in the environment win (lets deploy.sh pass RELEASE).
    [[ -n "${!key:-}" ]] && continue
    export "$key=$value"
  done < "$file"
}

# deploy/compose.override.yml, when present, adjusts the stack for one server
# (for example the test server in deploy/test/). It is never committed.
dc() {
  local files=(-f "$DEPLOY_DIR/compose.yml")
  [[ -e "$DEPLOY_DIR/compose.override.yml" ]] && files+=(-f "$DEPLOY_DIR/compose.override.yml")
  docker compose --project-directory "$DEPLOY_DIR" "${files[@]}" "$@"
}

# Set KEY=value in deploy/.env, adding it if missing.
set_env_value() {
  local key="$1" value="$2" file="$DEPLOY_DIR/.env"
  if grep -q "^${key}=" "$file"; then
    sed -i "s|^${key}=.*|${key}=${value}|" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >> "$file"
  fi
}

# Optional ping to an uptime/cron monitor such as healthchecks.io.
ping_monitor() {
  local url="$1" suffix="${2:-}"
  [[ -n "$url" ]] || return 0
  curl -fsS -m 10 --retry 3 -o /dev/null "${url}${suffix}" || true
}
