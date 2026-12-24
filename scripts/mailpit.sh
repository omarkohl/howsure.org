#!/usr/bin/env bash
# Runs Mailpit, a mail server that delivers nothing and shows what it got. Usage:
#   scripts/mailpit.sh start                       for development, in the background
#   scripts/mailpit.sh stop
#   scripts/mailpit.sh test <web port> <SMTP port>  for the E2E tests, until it is stopped
set -euo pipefail

image=axllent/mailpit:v1.35.1
name=howsure-mailpit
# MP_MAX_MESSAGES: it would delete the oldest mails while tests wait for them
options=(--rm --init --env MP_DISABLE_VERSION_CHECK=true --env MP_MAX_MESSAGES=0)

publish() {
  options+=(--publish "127.0.0.1:$1:8025" --publish "127.0.0.1:$2:1025")
}

case "${1:-}" in
  start)
    if [[ -z $(docker ps --quiet --filter "name=^$name\$") ]]; then
      publish 8025 1025
      docker run --detach --name "$name" "${options[@]}" "$image" > /dev/null
    fi
    echo "Mails: http://localhost:8025 (to end it: make mailpit-stop)"
    ;;
  stop)
    docker rm --force "$name" > /dev/null
    ;;
  test)
    publish "$2" "$3"
    # What a run that was killed has left
    docker rm --force "$name-test" > /dev/null 2>&1 || true
    exec docker run --name "$name-test" "${options[@]}" "$image"
    ;;
  *)
    sed -n '2,5s/^# \?//p' "$0" >&2
    exit 1
    ;;
esac
