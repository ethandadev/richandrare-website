#!/usr/bin/env bash
# Release a version of the site with no downtime.
#
#   deploy.sh [git-ref]   build and release a branch, tag or commit (default: origin/main)
#   deploy.sh --rollback  go back to the previous release (no rebuild, no migrations)
#   deploy.sh --status    show what is running
#
# Steps for a release:
#   1. check out the commit
#   2. build new images while the current version keeps serving
#   3. back up the database
#   4. run database migrations
#   5. start the new backend and storefront next to the old ones, wait until healthy
#   6. stop the old ones (nginx sends traffic to whichever copy answers)
#   7. restart the background worker on the new version
#
# Runs as the deploy user on the server. See docs/deployment.md.
set -Eeuo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-240}"
KEEP_RELEASES="${KEEP_RELEASES:-3}"

storefront_enabled() {
  [[ -f "$REPO_DIR/storefront/package.json" && ",${COMPOSE_PROFILES:-}," == *",storefront,"* ]]
}

preflight() {
  local f
  for f in .env env/backend.env certs/origin.pem certs/origin.key certs/cloudflare-origin-pull-ca.pem; do
    [[ -f "$DEPLOY_DIR/$f" ]] || fail "Missing deploy/$f (see docs/deployment.md)"
  done
  if storefront_enabled; then
    [[ -f "$DEPLOY_DIR/env/storefront.env" ]] || fail "Missing deploy/env/storefront.env"
  fi
  for f in .env env/backend.env env/storefront.env certs/origin.key; do
    [[ -f "$DEPLOY_DIR/$f" ]] || continue
    [[ "$(stat -c %a "$DEPLOY_DIR/$f")" =~ ^[46]00$ ]] || fail "deploy/$f must be chmod 600"
  done
  docker info >/dev/null 2>&1 || fail "Docker is not running or this user is not in the docker group"
}

wait_healthy() {
  local id="$1" waited=0 status
  while (( waited < HEALTH_TIMEOUT )); do
    status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$id" 2>/dev/null || echo gone)"
    case "$status" in
      healthy) return 0 ;;
      unhealthy|exited|dead|gone) break ;;
    esac
    sleep 3; waited=$((waited + 3))
  done
  log "Container $(docker inspect -f '{{.Name}}' "$id" 2>/dev/null) did not become healthy ($status). Last log lines:"
  docker logs --tail 60 "$id" 2>&1 | sed 's/^/    /' >&2 || true
  return 1
}

# Start new copies of a service next to the old ones, then retire the old ones.
rollout() {
  local svc="$1" old new count id
  mapfile -t old < <(dc ps -q "$svc")
  count=${#old[@]}

  if (( count == 0 )); then
    log "$svc: first start"
    dc up -d --no-deps "$svc"
    mapfile -t new < <(dc ps -q "$svc")
    for id in "${new[@]}"; do wait_healthy "$id" || fail "$svc did not start"; done
    return
  fi

  log "$svc: starting new version next to the running one"
  dc up -d --no-deps --no-recreate --scale "$svc=$((count * 2))" "$svc"
  mapfile -t new < <(dc ps -q "$svc" | grep -vxF -f <(printf '%s\n' "${old[@]}"))

  for id in "${new[@]}"; do
    if ! wait_healthy "$id"; then
      log "$svc: new version is unhealthy, removing it. The old version keeps serving."
      docker rm -f "${new[@]}" >/dev/null
      fail "$svc rollout aborted"
    fi
  done

  # nginx re-reads Docker DNS every 5 seconds. Give it time to see the new copy.
  sleep 8
  log "$svc: stopping old version"
  docker stop -t 30 "${old[@]}" >/dev/null
  docker rm "${old[@]}" >/dev/null
}

reload_proxy() {
  if [[ -z "$(dc ps -q proxy)" ]]; then
    dc up -d --no-deps proxy
    return
  fi
  # Re-render the templates in case they changed, test, then reload in place.
  dc exec -T proxy /docker-entrypoint.d/20-envsubst-on-templates.sh >/dev/null
  dc exec -T proxy nginx -t -q || fail "nginx config test failed. The running proxy still uses the old config; fix before it restarts."
  dc exec -T proxy nginx -s reload
}

smoke_test() {
  log "Smoke test"
  dc exec -T proxy wget -q -O /dev/null http://backend:9000/health || fail "backend /health failed through the proxy network"
  if storefront_enabled; then
    dc exec -T proxy wget -q -O /dev/null http://storefront:8000/ || fail "storefront did not answer through the proxy network"
  fi
}

record_release() {
  local release="$1" sha="$2"
  mkdir -p "$STATE_DIR"
  printf '%s %s %s\n' "$(date -Is)" "$release" "$sha" >> "$STATE_DIR/releases.log"
  set_env_value RELEASE "$release"
}

prune_images() {
  local keep
  keep="$(awk '{print $2}' "$STATE_DIR/releases.log" | tac | awk '!seen[$0]++' | head -n "$KEEP_RELEASES")"
  for repo in richandrare-backend richandrare-storefront; do
    docker image ls "$repo" --format '{{.Tag}}' | while read -r tag; do
      grep -qxF "$tag" <<<"$keep" || docker image rm "$repo:$tag" >/dev/null 2>&1 || true
    done
  done
  docker image prune -f >/dev/null
}

release_services() {
  dc up -d --wait --no-deps postgres redis
  rollout backend
  if storefront_enabled; then rollout storefront; fi
  log "worker: restarting on the new version"
  dc up -d --no-deps worker
  reload_proxy
  smoke_test
}

do_deploy() {
  local ref="${1:-origin/main}" sha release
  cd "$REPO_DIR"
  log "Fetching $ref"
  git fetch --quiet --tags origin
  sha="$(git rev-parse --verify "${ref}^{commit}")" || fail "Unknown git ref: $ref"
  release="${sha:0:12}"
  git checkout --quiet --detach "$sha"
  log "Releasing $release ($(git log -1 --format=%s "$sha"))"

  export RELEASE="$release"
  load_env
  preflight

  if [[ "${SKIP_BUILD:-0}" == 1 ]]; then
    # Images were built elsewhere and loaded with this release's tag.
    docker image inspect "richandrare-backend:$release" >/dev/null || fail "SKIP_BUILD=1 but richandrare-backend:$release is missing"
  else
    log "Building images (the live site is not affected)"
    if storefront_enabled; then dc build backend storefront; else dc build backend; fi
  fi

  dc up -d --wait --no-deps postgres redis
  log "Backing up the database before migrations"
  "$DEPLOY_DIR/scripts/backup-db.sh" --label "pre-$release" --local-only --allow-empty

  log "Running database migrations"
  dc run --rm --no-deps -T backend npx --no-install medusa db:migrate

  release_services
  record_release "$release" "$sha"
  prune_images
  log "Done. $release is live."
}

do_rollback() {
  [[ -f "$STATE_DIR/releases.log" ]] || fail "No release history in $STATE_DIR/releases.log"
  local current previous sha
  current="$(tail -n1 "$STATE_DIR/releases.log" | awk '{print $2}')"
  previous="$(awk '{print $2" "$3}' "$STATE_DIR/releases.log" | tac | awk -v c="$current" '$1!=c' | head -n1)"
  [[ -n "$previous" ]] || fail "No earlier release to go back to"
  sha="${previous#* }"; previous="${previous%% *}"
  docker image inspect "richandrare-backend:$previous" >/dev/null 2>&1 || fail "Image for $previous was pruned. Deploy that commit instead: deploy.sh $sha"

  log "Rolling back from $current to $previous"
  log "Database migrations are NOT undone. This is safe as long as migrations only add things (see docs/deployment.md)."
  cd "$REPO_DIR"
  git checkout --quiet --detach "$sha"
  export RELEASE="$previous"
  load_env
  preflight
  release_services
  record_release "$previous" "$sha"
  log "Done. $previous is live again."
}

do_status() {
  export RELEASE="${RELEASE:-status}"
  load_env
  echo "Release history (newest last):"
  tail -n 5 "$STATE_DIR/releases.log" 2>/dev/null | sed 's/^/  /' || echo "  none yet"
  echo
  dc ps --format 'table {{.Service}}\t{{.Image}}\t{{.Status}}'
}

main() {
  mkdir -p "$STATE_DIR"
  exec 9>"$STATE_DIR/deploy.lock"
  flock -n 9 || fail "Another deploy is running"

  case "${1:-}" in
    --rollback) do_rollback ;;
    --status)   do_status ;;
    -h|--help)  sed -n '2,20p' "$0" ;;
    *)          do_deploy "${1:-origin/main}" ;;
  esac
}

# Everything is inside functions and this line is read in full before it runs,
# so checking out a new commit mid-deploy cannot change the running script.
main "$@"; exit $?
