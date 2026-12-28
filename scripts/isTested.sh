#!/usr/bin/env bash
# Says whether CI and E2E are green for a commit that was pushed to main: "true" or "false".
#   scripts/isTested.sh <owner/repository> <commit>
# Also "false" if GitHub does not answer: then the release tests the commit itself.
set -euo pipefail

for workflow in ci.yml e2e.yml; do
  # Only of pushes to main: a pull request is tested together with what main had then
  runs=$(gh api "repos/$1/actions/workflows/$workflow/runs?head_sha=$2&event=push&branch=main&status=success" \
    --jq .total_count) || runs=0
  if [[ ! $runs =~ ^[1-9][0-9]*$ ]]; then
    echo "$workflow is not green for $2" >&2
    echo false
    exit
  fi
done
echo true
