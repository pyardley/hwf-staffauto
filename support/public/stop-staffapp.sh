#!/usr/bin/env bash
set -euo pipefail
staff_port="${1:-3001}"
pids=$(ss -ltnp | awk -v port=":${staff_port} " 'index($0, port) { print }' | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | sort -u)
if [ -n "${pids}" ]; then
  kill ${pids} || true
fi
