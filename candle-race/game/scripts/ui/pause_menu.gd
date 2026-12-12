## Pause sheet: resume is the big obvious action; settings that matter mid-run live here too.
extends Control

signal resumed
signal restart
signal home

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_STOP
	var dim := ColorRect.new(); dim.color = Color(0.03, 0.025, 0.02, 0.9); dim.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	add_child(dim)
	var col := VBoxContainer.new()
	col.set_anchors_preset(PRESET_CENTER)
	col.custom_minimum_size = Vector2(390 - 2 * UI.M, 0)
	col.offset_left = -(195 - UI.M); col.offset_right = 195 - UI.M
	col.offset_top = -200; col.offset_bottom = 200
	col.add_theme_constant_override("separation", 12)
	add_child(col)
	col.add_child(UI.label("Paused", 34, UI.WAX, "Fraunces-600", HORIZONTAL_ALIGNMENT_CENTER))
	var sp := Control.new(); sp.custom_minimum_size.y = 12; col.add_child(sp)
	var resume := UI.button("Resume")
	resume.add_theme_stylebox_override("normal", UI.box(UI.WAX, 16))
	resume.add_theme_stylebox_override("hover", UI.box(UI.WAX, 16))
	resume.add_theme_stylebox_override("pressed", UI.box(UI.WAX.darkened(0.1), 16))
	resume.add_theme_color_override("font_color", UI.SOOT)
	resume.add_theme_color_override("font_hover_color", UI.SOOT)
	resume.add_theme_color_override("font_pressed_color", UI.SOOT)
	resume.pressed.connect(_resume)
	col.add_child(resume)
	var r := UI.button("Restart run"); r.pressed.connect(func(): restart.emit())
	col.add_child(r)
	var h := UI.button("Home", "ghost", 48); h.pressed.connect(func(): home.emit())
	col.add_child(h)
	var sp2 := Control.new(); sp2.custom_minimum_size.y = 8; col.add_child(sp2)
	col.add_child(_toggle("Reduce flicker", Save.data.reduce_flicker, func(v): Save.data.reduce_flicker = v))
	col.add_child(_toggle("Vibration", Save.data.haptics, func(v): Save.data.haptics = v))

func _toggle(text: String, on: bool, cb: Callable) -> Control:
	var row := HBoxContainer.new()
	row.custom_minimum_size.y = 48
	var l := UI.label(text, 15, UI.WAX, "Inter-600"); l.size_flags_horizontal = SIZE_EXPAND_FILL
	l.size_flags_vertical = SIZE_SHRINK_CENTER
	row.add_child(l)
	var c := Toggle.new()
	c.on = on
	c.custom_minimum_size = Vector2(52, 48)
	c.toggled.connect(func(v): cb.call(v); Save.write())
	row.add_child(c)
	return row

## Switch in the app's style: 44×26 track, gold when on, 48 dp touch target.
class Toggle extends Control:
	signal toggled(on: bool)
	var on := false
	var _k := 0.0
	func _ready() -> void:
		_k = 1.0 if on else 0.0
		mouse_filter = MOUSE_FILTER_STOP
	func _gui_input(e: InputEvent) -> void:
		if (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed):
			on = not on
			toggled.emit(on)
			accept_event()
	func _process(dt: float) -> void:
		var t := 1.0 if on else 0.0
		if absf(_k - t) > 0.001:
			_k = move_toward(_k, t, dt * 8.0); queue_redraw()
	func _draw() -> void:
		var tr := Rect2(Vector2(size.x - 44, (size.y - 26) * 0.5), Vector2(44, 26))
		EmberArt.rrect(self, tr, 13, Color(1, 1, 1, 0.14).lerp(UI.GOLD, _k))
		var kx := lerpf(tr.position.x + 13, tr.end.x - 13, _k)
		draw_circle(Vector2(kx, tr.get_center().y), 10, UI.WAX if _k < 0.5 else UI.REWARD_INK, true, -1.0, true)

func _resume() -> void:
	get_tree().paused = false
	resumed.emit()
	queue_free()
