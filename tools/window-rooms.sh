#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" != --pack ]];then
  nice -n 8 blender -b --factory-startup -t 4 --python-exit-code 1 -P tools/window-rooms.py
fi
# Pack the 8 project renders as one colour texture, 256 px per room.
ffmpeg -v error -y -i '../red-city-qa/panes22/view%02d.png' -vf 'scale=256:256:flags=lanczos,tile=4x2' -frames:v 1 -c:v libwebp -quality 91 public/pane-room.webp
