#!/bin/bash
# Runs the browser tests on the production image with the files of the server, behind Caddy and
# with an empty database, then restores a backup. HTTPS is needed: the browser refuses the session
# cookies without it.
# Usage: IMAGE=latableedecarole cypress/run.sh [open]
set -euo pipefail
cd "$(dirname "$0")/.."

NAME=latablee-e2e
PORT=${PORT:-5443}
URL=https://localhost:$PORT
dir=$(mktemp -d)
export IMAGE=${IMAGE:-latableedecarole}

compose() { docker compose -p "$NAME" --project-directory "$dir" -f "$dir/compose.yaml" --profile '*' "$@"; }

in_dir() { docker run --rm -v "$dir:/site" caddy:2 "$@"; }

cleanup() {
  local status=$?
  [ "$status" = 0 ] || compose logs --tail 50 || true
  docker rm -fv "$NAME-caddy" >/dev/null 2>&1 || true
  compose down -v >/dev/null 2>&1 || true
  [ -z "${created:-}" ] || docker network rm web >/dev/null || true
  # The files belong to the user of the containers
  in_dir sh -c 'rm -rf /site/*' || true
  rm -rf "$dir"
}
trap cleanup EXIT

docker network inspect web >/dev/null 2>&1 || created=$(docker network create web)

# As `site add` does
cp ../server/compose.yaml "$dir/"
printf '%s\n' "APP_URL=$URL" "JWT_SECRET='only-for-the-tests-0123456789abcdef'" > "$dir/.env"
mkdir "$dir/data" "$dir/backups"
in_dir chown 1000:1000 /site/data /site/backups
compose up -d --wait --wait-timeout 90 app

# Caddy makes its own certificate for localhost
docker run -d --name "$NAME-caddy" --network web -p "127.0.0.1:$PORT:$PORT" \
  -e "CADDYFILE=$(sed "s#^HOST#$URL#" ../server/site.caddy)" caddy:2 \
  sh -c 'echo "$CADDYFILE" > /etc/caddy/Caddyfile && exec caddy run --config /etc/caddy/Caddyfile' \
  >/dev/null

CYPRESS_BASE_URL=$URL pnpm exec cypress "${1:-run}" --e2e

recipes() { curl -fsSk "$URL/api/recipes"; }
compose exec -T backup bash /backup.sh e2e
compose exec -T mongo mongosh --quiet latableedecarole --eval 'db.dropDatabase()' >/dev/null
compose exec -T app sh -c 'rm -r /data/uploads'
if recipes | grep -q 'Tarte aux pommes'; then echo 'The database was not emptied' >&2; exit 1; fi

# As on a new server: a copy of its empty database would hide the real ones
compose exec -T backup bash /backup.sh empty
if in_dir test -e /site/backups/empty.gz; then echo 'The empty database was copied' >&2; exit 1; fi
# The copy to put back can be older than the week they are kept
in_dir find /site/backups -type f -exec touch -d '2026-01-01 00:00' {} +

compose stop app
compose run --rm -T restore e2e.gz
compose up -d --wait --wait-timeout 90 app
photo=$(recipes | grep -o "$URL/api/uploads/[^\"]*" | head -1)
curl -fsSk -o /dev/null "$photo"
echo 'The recipe and its photo are back from the backup'
