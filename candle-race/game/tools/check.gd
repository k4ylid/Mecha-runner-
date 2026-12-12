## Parse-checks every script:  godot --headless --path . -s res://tools/check.gd
extends SceneTree

func _initialize() -> void:
	var bad := 0
	for f in _walk("res://scripts"):
		var s = load(f)
		if s == null or (s is GDScript and not s.can_instantiate()):
			print("BAD ", f); bad += 1
	print("checked, bad=", bad)
	quit(1 if bad else 0)

func _walk(d: String) -> Array:
	var out := []
	var da := DirAccess.open(d)
	for f in da.get_files():
		if f.ends_with(".gd"): out.append(d + "/" + f)
	for sd in da.get_directories(): out.append_array(_walk(d + "/" + sd))
	return out
