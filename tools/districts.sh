#!/usr/bin/env bash
set -eu
prefix=${1:-street}
quality=${2:-1}
while read -r name position; do
  node tools/look.mjs "$prefix-$name" "$quality" "pos=$position"
done <<'ROUTES'
yard 2437,-477,1.88,.056,1026
med -5338,84,1.40,.061,985
station -616,1370,2.4,.061,958
suburb 6089,-2257,1.13,.061,890
estate -269,-88,2.28,.05,1102
road 720,-5001,0,.06,956
night -327,49,-2.36,.1,1312
ROUTES
