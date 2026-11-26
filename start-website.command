#!/bin/bash
set -e
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
  npm ci
fi
npm run dev -- --host 127.0.0.1 --port 5176 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
for attempt in {1..30}; do
  if curl -fsS 'http://127.0.0.1:5176/' >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
open 'http://127.0.0.1:5176/'
wait "$server_pid"
