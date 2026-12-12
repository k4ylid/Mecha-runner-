#!/usr/bin/env bash
# Runs the headless test suite. Fails on assertion failures AND on any GDScript runtime error
# (GDScript has no exceptions, so a crashing test would otherwise look like a pass).
cd "$(dirname "$0")/.."
GODOT=${GODOT:-/home/user/tools/godot}
out=$(timeout 300 "$GODOT" --headless --path . --audio-driver Dummy -s res://tests/run.gd 2>&1); code=$?
echo "$out" | grep -E "^  (ok|FAIL)|^FAIL|tests,|SCRIPT ERROR|at: " | grep -v "^  ok" 
if echo "$out" | grep -q "SCRIPT ERROR"; then echo "RESULT: script errors (see above)"; exit 1; fi
[ $code -eq 0 ] && echo "RESULT: pass" || echo "RESULT: fail"
exit $code
