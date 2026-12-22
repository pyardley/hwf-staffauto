#!/usr/bin/env bash
set -euo pipefail
pids=$(ss -ltnp | awk '/:3001 / { print }' | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | sort -u)
if [ -n "${pids}" ]; then
  kill ${pids} || true
fi
