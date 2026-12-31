#!/bin/sh
# Rebuilds src/assets/archivo-subset.woff2 (about 45 KB instead of 103 KB): Archivo variable limited to the
# widths and weights the app uses (wdth 100–118, wght 400–760) and to printable ASCII, Latin-1 and the
# typographic marks in the copy. Needs fonttools + brotli:
#   python3 -m venv .fontenv && .fontenv/bin/pip install fonttools brotli
# Usage: FT=.fontenv/bin sh scripts/subset-font.sh
set -e
FT="${FT:-$(dirname "$(command -v pyftsubset)")}"
TMP="$(mktemp -d)"
"$FT/pyftsubset" node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2 \
  --unicodes="U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201D,U+2022,U+2026,U+2032-2033,U+2190-2193,U+2212,U+00D7,U+2713" \
  --layout-features='kern,liga,tnum,lnum' --output-file="$TMP/subset.ttf"
"$FT/fonttools" varLib.instancer "$TMP/subset.ttf" wdth=100:118 wght=400:760 -o "$TMP/limited.ttf"
"$FT/pyftsubset" "$TMP/limited.ttf" --unicodes="*" --layout-features='kern,liga,tnum,lnum' --flavor=woff2 \
  --output-file=src/assets/archivo-subset.woff2
ls -l src/assets/archivo-subset.woff2
