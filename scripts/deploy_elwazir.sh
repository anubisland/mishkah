#!/usr/bin/env bash
# Deploy the static app (public/) to https://mishkah.elwazir.org.
# No build step: public/ is served as-is (same folder GitHub Pages publishes).
set -euo pipefail
cd "$(dirname "$0")/.."

SLUG=mishkah
REMOTE=ssh.elwazir.org
DEST=/mnt/ZFS/elwazir-apps/www/$SLUG

OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT

rsync -a --exclude='.*' --exclude='*.map' --exclude='*.env' --exclude='*.pem' --exclude='*.key' public/ "$OUT/"

if [ ! -f "$OUT/index.html" ]; then
  echo "index.html missing from output; refusing to deploy" >&2
  exit 1
fi

# mktemp is 0700 and macOS rsync has no --chmod: make everything world-readable for Caddy.
chmod -R u=rwX,go=rX "$OUT"
# Refuse symlinks: they could point outside the staged tree once on the server.
links=$(find "$OUT" -type l)
[ -z "$links" ] || { echo "symlinks in staged output; refusing to deploy:" >&2; echo "$links" >&2; exit 1; }

ssh "$REMOTE" "mkdir -p '$DEST'"
rsync -az --safe-links --delete-excluded --delete -e ssh "$OUT/" "$REMOTE:$DEST/"
echo "Deployed to https://$SLUG.elwazir.org/"
