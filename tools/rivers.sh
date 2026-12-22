#!/bin/bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 tools/rivers.cpp -o "$tmp/rivers"
"$tmp/rivers" | ffmpeg -v error -y -f image2pipe -i - -quality 83 public/rivers.webp
