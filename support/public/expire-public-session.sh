#!/usr/bin/env bash
set -eu
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
public_root="${1:-}"
runner="${2:-}"
app_id="${3:-}"
if [ -z "$public_root" ] || [ -z "$runner" ] || [ -z "$app_id" ]; then
  echo "Usage: expire-public-session.sh PUBLIC_APP_ROOT RUNNER APP_ID" >&2
  exit 1
fi
cd "$public_root"
exec bundle exec rails runner "$runner" "$app_id"
