#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
staff_root="${1:-}"
staff_port="${2:-3001}"
if [ -z "$staff_root" ]; then
  staff_root="$(cd "$(dirname "$0")/../../.." && pwd)/hwf-staffapp"
fi
cd "$staff_root"
export RAILS_RELOADING=false
exec bundle exec rails server -b 127.0.0.1 -p "$staff_port"
