#!/usr/bin/env bash
# Build StackEdit for Codon and put the files Codon serves in $1 (default:
# ./codon/dist). StackEdit's toolchain (webpack 2, node-sass 4) needs Node 14,
# so the build runs in node:14-buster; Docker is the only host requirement.
#
# Install scripts are skipped: phantomjs (tests only) no longer downloads, and
# node-sass is rebuilt on its own. Codon serves only the app: the landing page,
# OAuth callback and sitemap of stackedit.io are left out.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
out="$(mkdir -p "${1:-$here/codon/dist}" && cd "${1:-$here/codon/dist}" && pwd)"

docker run --rm -v "$here":/src -w /src node:14-buster bash -euc '
  rm -rf dist
  npm ci --ignore-scripts
  npm rebuild node-sass
  npx gulp build-prism
  NODE_ENV=production npm run build 2>&1 | tee /tmp/build.log
  # Lint errors fail the bundle without failing the build.
  ! grep -q "ERROR in" /tmp/build.log
'

find "$out" -mindepth 1 -delete
tar -C "$here/dist" --exclude=static/landing --exclude=static/oauth2 --exclude=static/sitemap.xml \
  --exclude='*.map' -cf - . | tar -C "$out" -xf -
cp "$here/LICENSE" "$out/LICENSE.txt"
git -C "$here" rev-parse HEAD > "$out/COMMIT"
du -sh "$out"
