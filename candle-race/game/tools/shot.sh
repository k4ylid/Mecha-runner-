#!/usr/bin/env bash
# Renders one screen to PNG with a software GL context:  tools/shot.sh <home|run|results> <out.png> [frames] [seed]
set -e
cd "$(dirname "$0")/.."
GODOT=${GODOT:-/home/user/tools/godot}
timeout 180 xvfb-run -a -s "-screen 0 1280x2600x24" "$GODOT" --path . --resolution 1170x2532 --position 0,0 --audio-driver Dummy --fixed-fps 60 -- \
  --shot="$1" --out="$(realpath -m "$2")" --frames="${3:-90}" --seed="${4:-7}" 2>&1 | grep -vE "^\s*$|Godot Engine|OpenGL API|^WARNING: .*(XInput|cursor|V-Sync)|set_use_vsync" | tail -20
