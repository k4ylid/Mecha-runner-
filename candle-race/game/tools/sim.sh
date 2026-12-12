#!/usr/bin/env bash
# Balance check: the autopilot plays N seeded runs headless and prints distance / cause / pickups.
cd "$(dirname "$0")/.."
GODOT=${GODOT:-/home/user/tools/godot}
N=${1:-8}
for sd in $(seq 1 "$N"); do (timeout 300 "$GODOT" --headless --path . --fixed-fps 60 --audio-driver Dummy -- --sim --seed=$sd 2>&1 | grep -E "^SIM|SCRIPT ERROR") & done; wait
