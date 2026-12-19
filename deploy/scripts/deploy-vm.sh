#!/usr/bin/env bash
# Update the website on the VM: pull main, install, reload PM2. Safe to run again.
set -euo pipefail

# Everything is inside main() so bash reads the whole file before git replaces it.
main() {
  APP_DIR="${APP_DIR:-/var/www/qresto-website}"
  BRANCH="${BRANCH:-main}"

  cd "$APP_DIR"
  git fetch --depth 1 origin "$BRANCH"
  git reset --hard "origin/$BRANCH"

  cd "$APP_DIR/backend"
  npm ci --omit=dev --no-audit --no-fund
  if pm2 describe qrestowebsite >/dev/null 2>&1; then
    pm2 reload ecosystem.config.js --update-env
  else
    pm2 start ecosystem.config.js
  fi
  pm2 save

  echo "Deployed $(git -C "$APP_DIR" rev-parse --short HEAD)"
}

main "$@"
