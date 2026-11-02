#!/bin/sh
# Regenerates package-lock.json on Linux / Node 24, the environment Vercel and
# CI build in, then verifies it with a strict install. A lockfile written on
# macOS misses Linux-only packages and `npm ci` fails on the server.
# Run after every change to package.json.
# Usage: sh scripts/lockfile.sh [dir]   (dir defaults to the repo root, e.g. apps/app)
set -e
cd "$(dirname "$0")/.."
DIR="${1:-.}"
docker run --rm --platform linux/amd64 -v "$PWD/$DIR":/src -w /work node:24 sh -c '
  cp /src/package.json . &&
  npm install --package-lock-only &&
  npm ci &&
  cp package-lock.json /src/package-lock.json
'
echo "$DIR/package-lock.json regenerated and verified on linux"
