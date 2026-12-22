#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffapp
export RAILS_RELOADING=false
exec bundle exec rails server -b 127.0.0.1 -p 3001
