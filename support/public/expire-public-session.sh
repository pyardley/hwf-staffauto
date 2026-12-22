#!/usr/bin/env bash
set -eu
export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
eval "$(rbenv init - bash)"
cd /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-publicapp
exec bundle exec rails runner /mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffauto/support/public/expire-public-session.rb "$1"
