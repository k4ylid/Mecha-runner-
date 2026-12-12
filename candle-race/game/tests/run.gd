## Headless test runner:  godot --headless --path . -s res://tests/run.gd
extends SceneTree

func _initialize() -> void:
	var total := 0
	var failed: Array[String] = []
	var dir := DirAccess.open("res://tests")
	var files := Array(dir.get_files()).filter(func(f): return f.begins_with("test_") and f.ends_with(".gd") and f != "test_case.gd")
	files.sort()
	for f in files:
		var scr = load("res://tests/" + f)
		if scr == null or not scr.can_instantiate():
			total += 1
			failed.append(f + ": script failed to load (parse error)")
			print("  FAIL ", f, " (load)")
			continue
		var t = scr.new()
		t.set("tree", self)
		for m in t.get_method_list():
			var n: String = m.name
			if not n.begins_with("test_"): continue
			total += 1
			t._current = f.get_basename() + "." + n
			var before: int = t.failures.size()
			await t.call(n)
			if t.failures.size() == before: print("  ok   ", t._current)
			else: print("  FAIL ", t._current)
		failed.append_array(t.failures)
	print("")
	for f in failed: print("FAIL: ", f)
	print("%d tests, %d failures" % [total, failed.size()])
	quit(1 if failed.size() > 0 else 0)
