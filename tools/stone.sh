#!/bin/bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 tools/stone.cpp -o "$tmp/stone"
"$tmp/stone" > "$tmp/m.ppm"
ffmpeg -v error -y -i "$tmp/m.ppm" -vf crop=1536:1536:0:0 -quality 92 public/flagstone.webp
ffmpeg -v error -y -i "$tmp/m.ppm" -vf crop=1536:1536:1536:0 -quality 90 public/spec-gloss.webp
"$tmp/stone" plaza > "$tmp/m.ppm"
ffmpeg -v error -y -i "$tmp/m.ppm" -vf crop=1536:1536:0:0 -quality 90 public/plaza.webp
