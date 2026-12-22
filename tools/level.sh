#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
ulimit -c 0
engine="${UE_ROOT:-$HOME/Unreal/UE_5.9}/Engine"
exec nice -n 10 "$engine/Binaries/Linux/UnrealEditor-Cmd" "$PWD/unreal/RedCity.uproject" -run=pythonscript -script="$PWD/tools/${1:-level}.py" -nullrhi -NoTraceServer -NoP4 -NoSound -NoAnalytics -NoLiveCoding -NoMessaging -NoCrashReports -NoCEF -unattended -stdout -FullStdOutLogOutput -NoSplash
