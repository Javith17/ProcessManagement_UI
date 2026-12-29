#!/usr/bin/env bash
# /opt/deploy/deploy-ui.sh - builds ProcessManagement_UI and publishes it to nginx.
#
#   deploy-ui.sh <commit>             deploy that commit of main
#   deploy-ui.sh rollback             go back to the previous release
#   SKIP_CHECK=1 deploy-ui.sh <commit>   first release only: nginx does not serve the new folder yet
#
# Runs as the user "deploy". Jenkins starts it through sudo.
set -Eeuo pipefail
umask 022                          # nginx must be able to read the files
export HOME=/home/deploy PATH=/usr/local/bin:/usr/bin:/bin

SITE=https://confiengg.co.in
API=https://api.confiengg.co.in    # no slash at the end: the pages add it

BASE=/opt/confiengg
REPO=$BASE/repo-ui
WORK=$BASE/build-ui                # temporary build folder
WEB=/var/www/confiengg-ui
RELEASES=$WEB/releases
CURRENT=$WEB/current               # nginx serves this link
PREVIOUS=$WEB/previous
KEEP=5
SKIP_CHECK=${SKIP_CHECK:-0}

log()  { echo "[$(date +%H:%M:%S)] $*"; }
fail() { log "FAILED: $*"; exit 1; }
[ "$(id -un)" = deploy ] || fail "run this as the user deploy"

exec 9>"$BASE/deploy-ui.lock"
flock -n 9 || fail "another UI deploy is running"

# Healthy = nginx on this server serves the new build, for the home page and for a deep link
check_site() {
  local host=${SITE#https://} want path got
  want=$(grep -oE 'static/js/main\.[0-9a-f]+\.js' "$CURRENT/index.html" | head -1)
  for path in / /vendorAccept "/$want"; do
    got=$(curl -fsS -m 10 --resolve "$host:443:127.0.0.1" "$SITE$path") || { log "$SITE$path does not load"; return 1; }
    [ "$path" = "/$want" ] || grep -qF "$want" <<<"$got" || { log "$SITE$path does not serve this build"; return 1; }
  done
  log "Site serves $want"
}

activate() {
  ln -sfn "$1" "$CURRENT.new" && mv -Tf "$CURRENT.new" "$CURRENT" || return 1
  [ "$SKIP_CHECK" = 1 ] || check_site
}

# ---------------------------------------------------------------- rollback
if [ "${1:-}" = rollback ]; then
  old=$(readlink -e "$PREVIOUS" || true); now=$(readlink -e "$CURRENT" || true)
  [ -n "$old" ] && [ "$old" != "$now" ] || fail "there is no previous release"
  activate "$old" || fail "the previous release is in place, but the site check failed"
  ln -sfn "$now" "$PREVIOUS"
  log "Rolled back to $(basename "$old")"
  exit 0
fi

# ---------------------------------------------------------------- deploy
SHA=${1:-}
[[ $SHA =~ ^[0-9a-f]{40}$ ]] || fail "usage: deploy-ui.sh <40-character commit> | rollback"

git -C "$REPO" fetch --quiet origin main
git -C "$REPO" merge-base --is-ancestor "$SHA" origin/main || fail "$SHA is not on main"

REL=$RELEASES/$SHA
LIVE=$(readlink -e "$CURRENT" || true)
[ "$REL" != "$LIVE" ] || { log "$SHA is already live"; exit 0; }

log "1/4 Preparing $SHA"
trap 'log "Stopped before publishing. The live site was not touched."' ERR
trap 'rm -rf "$WORK"' EXIT
rm -rf "$WORK"; mkdir -p "$WORK"
git -C "$REPO" archive "$SHA" process-management-app | tar -x -C "$WORK"
cd "$WORK/process-management-app"

log "2/4 Installing packages and building"
npm ci --no-audit --no-fund --loglevel=error
# These values win over the localhost addresses in the committed .env
# 2048 MB is enough for this app; 1536 is not. Lint warnings are skipped to save memory; type errors still stop the build.
NODE_OPTIONS=--max-old-space-size=2048 DISABLE_ESLINT_PLUGIN=true CI=false GENERATE_SOURCEMAP=false REACT_APP_API_URL=$API REACT_APP_UI_URL=$SITE npm run build
[ -s build/index.html ]
grep -rqF "$API" build/static/js || { log "The build does not contain $API"; false; }
if grep -rqE 'localhost:300[0-9]' build/static/js; then
  log "WARNING: the build still contains a localhost address. Search src for 'localhost:300'."
fi

log "3/4 Publishing"
rm -rf "$REL"; mkdir -p "$REL"; cp -r build/. "$REL/"
trap - ERR
if ! activate "$REL"; then
  if [ -n "$LIVE" ] && activate "$LIVE"; then fail "$SHA was rolled back. The previous version is live."; fi
  fail "the site check failed, and no working earlier release could be restored"
fi
[ -z "$LIVE" ] || ln -sfn "$LIVE" "$PREVIOUS"

log "4/4 Removing old releases"
prev=$(readlink -e "$PREVIOUS" || true)
ls -1dt "$RELEASES"/*/ | sed 's#/$##' | tail -n +$((KEEP + 1)) | while read -r d; do
  [ "$d" = "$REL" ] || [ "$d" = "$prev" ] || rm -rf "$d"
done
log "Deployed $SHA"
