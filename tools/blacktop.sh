#!/bin/bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 tools/blacktop.cpp -o "$tmp/tarmac"
"$tmp/tarmac" | ffmpeg -v error -y -i pipe:0 -quality 83 public/tarmac.webp
