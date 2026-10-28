#!/bin/sh
# Regenerates package-lock.json on Linux / Node 24, the environment Vercel and
# CI build in, then verifies it with a strict install. A lockfile written on
# macOS misses Linux-only packages and `npm ci` fails on the server.
# Run after every change to package.json.
set -e
cd "$(dirname "$0")/.."
docker run --rm --platform linux/amd64 -v "$PWD":/src -w /work node:24 sh -c '
  cp /src/package.json . &&
  npm install --package-lock-only &&
  npm ci &&
  cp package-lock.json /src/package-lock.json
'
echo "package-lock.json regenerated and verified on linux"
