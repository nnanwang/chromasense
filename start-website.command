#!/bin/bash
set -e
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
  npm ci
fi
open 'http://127.0.0.1:5176/'
npm run dev -- --host 127.0.0.1 --port 5176
