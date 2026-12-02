#!/bin/sh
# Runs on the VPS from the Deploy workflow, after the checkout has been updated.
# Usage: sh .github/scripts/deploy.sh prod|dev
#
# Each Medusa boot takes about a minute on the 2GB VPS, so migrations and seeds only
# run when the files they depend on changed. The workflow labels the backend image
# with a hash of those files for each step (detect-changes in deploy.yml), and this
# server keeps the hash each step last succeeded with. A step that fails, or never
# ran because a deploy was skipped, runs again on the next deploy.
# FORCE=true (a manual "Run workflow") runs every step.
set -e

TARGET=$1
case "$TARGET" in
  prod) FILE=docker-compose.prod.yml ENVFILE=.env.production API_PORT=9000 WEB_PORT=4000 ;;
  dev) FILE=docker-compose.dev.yml ENVFILE=.env.dev API_PORT=9001 WEB_PORT=4001 ;;
  *) echo "Usage: deploy.sh prod|dev" >&2; exit 2 ;;
esac

COMPOSE="docker compose -f $FILE --env-file $ENVFILE"
$COMPOSE pull backend storefront
$COMPOSE up -d --remove-orphans

STATE="$HOME/.glowreajo-deploy/$TARGET"
mkdir -p "$STATE"
BACKEND=$($COMPOSE ps -q backend)
FAILED=""

# step <name> <command...>: runs the command in the backend container, unless the
# running image's hash for <name> is the one that already succeeded here.
step() {
  name=$1
  shift
  want=$(docker inspect -f "{{ index .Config.Labels \"glowreajo.$name\" }}" "$BACKEND" 2>/dev/null || true)
  case "$want" in "<no value>") want="" ;; esac
  if [ "$FORCE" != "true" ] && [ -n "$want" ] && [ "$want" = "$(cat "$STATE/$name" 2>/dev/null)" ]; then
    echo "$name: no changes, skipping"
    return 0
  fi
  short=$(printf '%.12s' "$want")
  echo "$name: running (files hash ${short:-unknown})..."
  if $COMPOSE exec -T -e NODE_OPTIONS=--max-old-space-size=512 backend "$@"; then
    echo "$want" > "$STATE/$name"
  else
    FAILED="$FAILED $name"
    echo "::warning::$name failed on $TARGET. It will run again on the next deploy."
  fi
}

step migrate npx medusa db:migrate
step seed-blogs npx medusa exec ./src/scripts/seed-blogs.ts
step seed-testimonials npx medusa exec ./src/scripts/seed-testimonials.ts
step rebrand-glowrea npx medusa exec ./src/scripts/rebrand-glowrea.ts

# Warm the storefront: its product data cache is empty in a new container, so the first shopper after a deploy
# waited 5 seconds or more. Wait for the API (a backend restart takes about two minutes), then open the main pages.
i=0
until curl -fs -o /dev/null -m 10 "http://127.0.0.1:$API_PORT/health" || [ $i -ge 36 ]; do i=$((i+1)); sleep 5; done
for p in /ar /en /ar/shop /en/shop /ar/routine /en/routine /ar/blog /en/blog; do
  curl -s -o /dev/null -m 60 "http://127.0.0.1:$WEB_PORT$p" || true
done
echo "Storefront pages warmed"

docker image prune -f || true
if [ -n "$FAILED" ]; then
  echo "Deploy to $TARGET finished, but these steps failed:$FAILED"
else
  echo "Deploy to $TARGET complete"
fi
