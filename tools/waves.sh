#!/bin/bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -std=c++17 -O3 tools/waves.cpp -o "$tmp/waves"
"$tmp/waves" | ffmpeg -loglevel error -y -i pipe:0 -quality 91 public/ripple.webp
