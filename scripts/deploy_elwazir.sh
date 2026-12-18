#!/usr/bin/env bash
# Deploy the static app (public/) to https://mishkah.elwazir.org.
# No build step: public/ is served as-is (same folder GitHub Pages publishes).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=mishkah
REMOTE=admin@ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG
SSH_CMD='ssh -o ProxyCommand="cloudflared access ssh --hostname %h"'

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT

rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' public/ "$OUT/"

if [ ! -f "$OUT/index.html" ]; then
  echo "index.html missing from output; refusing to deploy" >&2
  exit 1
fi

eval "$SSH_CMD" "$REMOTE" "mkdir -p '$DEST'"
rsync -az --delete -e "$SSH_CMD" "$OUT/" "$REMOTE:$DEST/"
echo "Deployed to https://$SLUG.elwazir.org/"
