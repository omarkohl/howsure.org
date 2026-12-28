#!/usr/bin/env bash
# Starts the image as docs/SELF-HOSTING.md does and tries what depends on it: the app, the database in the
# volume, the commands, and a clean stop. Usage: scripts/test-image.sh <image>
set -euo pipefail

image=$1
name=howsure-run-$$
folder=$(mktemp -d)
trap 'docker rm --force --volumes "$name" > /dev/null 2>&1; docker volume rm "$name" > /dev/null 2>&1; rm -r "$folder"' EXIT

fail() {
  echo "FAILED: $*" >&2
  docker logs "$name" >&2 || true
  exit 1
}

wait_until_healthy() {
  for _ in {1..60}; do
    [[ $(docker inspect --format '{{.State.Health.Status}}' "$name") == healthy ]] && return
    sleep 0.5
  done
  fail "not healthy"
}

# The port is another one after each start
request() {
  local path=$1
  shift
  curl --silent --show-error --fail --max-time 10 --cookie-jar "$folder/cookies" --cookie "$folder/cookies" \
    "$@" "http://$(docker port "$name" 8080/tcp | head -n 1)$path" || fail "$path"
}

docker volume create "$name" > /dev/null
docker run --detach --name "$name" --read-only --cap-drop ALL --security-opt no-new-privileges \
  --volume "$name:/data" --publish 127.0.0.1::8080 \
  --env HOWSURE_BASE_URL=http://howsure.example --env HOWSURE_MAIL_FROM=hello@howsure.example \
  --env HOWSURE_MAIL_DIR=/data/mails \
  --env 'HOWSURE_CONTACT=Ada Lovelace <ada@howsure.example>' "$image" > /dev/null
wait_until_healthy

page=$(request /claims/some-id)
[[ $page == *'<div id="root">'* ]] || fail "no app"
[[ $page == *'content="http://howsure.example/og-image.png"'* ]] || fail "the page does not know its address"
script=$(grep --only-matching --max-count 1 '/assets/[^"]*\.js' <<< "$page")
request "$script" > "$folder/script"
grep --quiet '/me/export' "$folder/script" || fail "the app is built without accounts"
[[ $(request /api/contact) == *'"name":"Ada Lovelace"'* ]] || fail "no contact"

version=$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.version"}}' "$name")
[[ -n $version && $(docker exec "$name" /howsure version) == "$version" ]] || fail "the label says version $version"

# Without them, no mail server could be trusted
docker cp --quiet "$name:/etc/ssl/certs/ca-certificates.crt" "$folder"
grep --quiet "BEGIN CERTIFICATE" "$folder/ca-certificates.crt" || fail "no certificates"
docker exec "$name" /howsure test-mail test@example.org
request /api/login --json '{"email":"login@example.org"}' > "$folder/login"
id=$(grep --only-matching --perl-regexp '"confirmation":"\K[^"]+' "$folder/login")
docker cp --quiet "$name:/data/mails" "$folder"
cat "$folder"/mails/*-test@example.org.eml > /dev/null
code=$(grep --only-matching --perl-regexp --no-filename '^Subject: \K\d{6}' "$folder"/mails/*-login@example.org.eml)
request /api/login/confirm --json "{\"confirmation\":\"$id\",\"code\":\"$code\"}" > /dev/null

docker restart "$name" > /dev/null
wait_until_healthy
[[ $(request /api/me) == *login@example.org* ]] || fail "the session is lost after a restart"

docker stop "$name" > /dev/null
[[ $(docker inspect --format '{{.State.ExitCode}}' "$name") == 0 ]] || fail "no clean stop"
docker cp --quiet "$name:/data" "$folder/data"
[[ $(ls "$folder/data") == $'db\nmails' ]] || fail "more than the database is left: $(ls "$folder/data")"
echo "The image works: $image"
