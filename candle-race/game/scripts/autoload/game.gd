## Autoload "Game": scene flow + command-line screenshot/demo harness.
##   -- --shot=<home|run|results> --out=<png> [--frames=N] [--seed=N]
extends Node

const SCENES := {
	"home": "res://scenes/home.tscn",
	"ember": "res://scenes/ember_run.tscn",
}

var shot_mode := false
var sim := false            # headless balance simulation: autopilot plays, stats printed, quit
var demo := false
var shot := ""
var out_path := ""
var shot_frames := 90
var seed := 0
var world := "ember"
var _fade: ColorRect

func _enter_tree() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.trim_prefix("--").split("=", true, 1)
		match kv[0]:
			"shot": shot = kv[1]; shot_mode = true
			"out": out_path = kv[1]
			"frames": shot_frames = int(kv[1])
			"seed": seed = int(kv[1])
			"demo": demo = true
			"sim": sim = true; demo = true

func _ready() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 90
	add_child(layer)
	_fade = ColorRect.new()
	_fade.color = Color(0.05, 0.04, 0.03, 0)
	_fade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(_fade)
	if shot_mode:
		demo = demo or shot != "home"
		_capture.call_deferred()
	elif sim:
		(func(): get_tree().change_scene_to_file(SCENES["ember"])).call_deferred()

func goto(name: String) -> void:
	if not is_inside_tree(): return
	var t := create_tween()
	_fade.mouse_filter = Control.MOUSE_FILTER_STOP
	t.tween_property(_fade, "color:a", 1.0, 0.16)
	await t.finished
	get_tree().change_scene_to_file(SCENES[name])
	var t2 := create_tween()
	t2.tween_property(_fade, "color:a", 0.0, 0.22)
	await t2.finished
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE

func daily_seed() -> int:
	var d := Time.get_date_dict_from_system(true)
	return d.year * 10000 + d.month * 100 + d.day

func _capture() -> void:
	if shot != "home":
		get_tree().change_scene_to_file(SCENES["ember"])
	for i in shot_frames:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	img.save_png(out_path)
	print("saved ", out_path, " ", img.get_size())
	get_tree().quit()
