#!/usr/bin/env bash
# Produce a private walkthrough, never an additional startup download.
set -euo pipefail
cd "$(dirname "$0")/.."
base="${CAPTURES:-../red-city-qa/capture22}"
out="${OUT:-docs/red-city-preview.mp4}"
mkdir -p "$base" "$(dirname "$out")"
inputs=()
for spec in shore:12 square:7 pickup:9 drive:12 night:5; do
  shot="${spec%:*}"
  len="${spec#*:}"
  if [[ "${CAPTURE:-1}" == 1 ]]; then
    LP_NUM_THREADS=5 QA_DIR="$base/$shot" SHOT="$shot" SECONDS_RC="$len" node tools/walkthrough.mjs
  fi
  count="$(find "$base/$shot" -maxdepth 1 -name '????.jpg' | wc -l)"
  test "$count" = "$((len*25))"
  inputs+=(-framerate 25 -start_number 0 -i "$base/$shot/%04d.jpg")
done
ffmpeg -hide_banner -loglevel error -nostdin -y "${inputs[@]}" -i public/music/river.mp3 \
  -filter_complex '[0:v][1:v][2:v][3:v][4:v]concat=n=5:v=1:a=0,scale=iw:ih:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=out:st=44.45:d=0.55[game];[5:a]atrim=duration=45,afade=t=in:d=0.36,afade=t=out:st=42:d=3[music]' \
  -map '[game]' -map '[music]' -c:v libx264 -preset slow -crf 20 -maxrate 3600k -bufsize 7200k -threads 6 -r 25 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 144k -ar 48000 \
  -metadata title='Red City - короли улиц' -metadata comment='Игровые сцены в Йошкар-Оле. Покадровая съёмка, музыка из игры.' \
  -movflags +faststart -t 45 "$out"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of compact=p=0 "$out"
