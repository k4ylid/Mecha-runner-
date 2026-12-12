## In-run HUD. Same grid in every world: score left, flame meter centre, pause right (design/03).
extends Control

signal pause_pressed

var value_l: Label
var unit_l: Label
var best_l: Label
var wax_l: Label
var meter_fill: Control
var meter_t := 1.0
var meter_target := 1.0
var hint: Control
var popups: Control
var top := 0.0
var _meter_w := 112.0

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	top = _safe_top()
	# soft top scrim so numbers read over any floor
	var scrim := TextureRect.new()
	scrim.texture = UI.vgradient(Color(0.05, 0.04, 0.03, 0.75), Color(0.05, 0.04, 0.03, 0.0))
	scrim.stretch_mode = TextureRect.STRETCH_SCALE
	scrim.set_anchors_preset(PRESET_TOP_WIDE)
	scrim.offset_bottom = top + 112
	scrim.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(scrim)

	var y := top + 16.0
	# left: value + unit, label below
	var row := HBoxContainer.new()
	row.position = Vector2(UI.M, y - 6)
	row.add_theme_constant_override("separation", 3)
	row.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(row)
	value_l = UI.label("0", 28, UI.WAX, "Inter-800")
	value_l.add_theme_constant_override("outline_size", 0)
	row.add_child(value_l)
	unit_l = UI.label("m", 15, UI.WAX_64, "Inter-600")
	unit_l.size_flags_vertical = SIZE_SHRINK_END
	unit_l.custom_minimum_size.y = 30
	row.add_child(unit_l)
	best_l = UI.caps("Best 0")
	best_l.position = Vector2(UI.M, y + 30)
	add_child(best_l)

	# centre: flame icon + meter, label below
	var mw := _meter_w
	var cx := 195.0
	var icon := _FlameIcon.new()
	icon.position = Vector2(cx - mw * 0.5 - 16, y + 6)
	add_child(icon)
	var track := Panel.new()
	track.add_theme_stylebox_override("panel", UI.box(Color(1, 1, 1, 0.14), 4))
	track.position = Vector2(cx - mw * 0.5 + 4, y + 10)
	track.size = Vector2(mw, 8)
	track.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(track)
	meter_fill = Panel.new()
	var fs := StyleBoxTexture.new()
	var g := Gradient.new(); g.set_color(0, Color("ff5a2a")); g.set_color(1, Color("ffc46b"))
	var gt := GradientTexture2D.new(); gt.gradient = g; gt.width = 64; gt.height = 4
	fs.texture = gt
	meter_fill.add_theme_stylebox_override("panel", UI.box(UI.GOLD, 4))
	meter_fill.position = track.position
	meter_fill.size = Vector2(mw, 8)
	meter_fill.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(meter_fill)
	wax_l = UI.caps("Wax 0")
	wax_l.position = Vector2(cx - mw * 0.5 + 4, y + 24)
	wax_l.size = Vector2(mw, 16)
	wax_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(wax_l)

	# right: pause button (48 dp target)
	var pb := Button.new()
	pb.focus_mode = FOCUS_NONE
	pb.position = Vector2(390 - UI.M - 48, y - 6)
	pb.size = Vector2(48, 48)
	pb.set_anchors_preset(PRESET_TOP_RIGHT)
	pb.offset_left = -UI.M - 48; pb.offset_right = -UI.M; pb.offset_top = y - 6; pb.offset_bottom = y + 42
	var st := UI.box(Color(0.05, 0.04, 0.03, 0.55), 24, UI.WAX_12, 1)
	for s in ["normal", "hover", "pressed", "focus"]: pb.add_theme_stylebox_override(s, st)
	pb.pressed.connect(func(): pause_pressed.emit())
	add_child(pb)
	var bars := _PauseIcon.new()
	bars.mouse_filter = MOUSE_FILTER_IGNORE
	bars.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	pb.add_child(bars)

	popups = Control.new()
	popups.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	popups.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(popups)

static func _safe_top() -> float:
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0: return 36.0
	var scale := float(win.y) / 844.0
	return maxf(36.0, safe.position.y / maxf(scale, 0.01) + 8.0)

func set_values(metres: int, best: int, flame: float, wax: int) -> void:
	value_l.text = str(metres)
	if best > 0 and metres > best:
		best_l.text = "NEW BEST"
		best_l.add_theme_color_override("font_color", UI.GOLD)
	else:
		best_l.text = ("Best %d" % best).to_upper() if best > 0 else "FIRST RUN"
	meter_target = clampf(flame, 0.0, 1.0)
	wax_l.text = "WAX %d" % wax

func _process(dt: float) -> void:
	meter_t = lerpf(meter_t, meter_target, 1.0 - exp(-dt * 10.0))
	meter_fill.size.x = maxf(8.0, _meter_w * meter_t)
	meter_fill.visible = meter_t > 0.01
	var low := meter_t < 0.3
	meter_fill.modulate = Color(1, 0.55, 0.45) if low else Color.WHITE

## Hint pill at the bottom: [KEY] text · [KEY] text
func show_hint(items: Array) -> void:
	if hint: hint.queue_free()
	var pill := PanelContainer.new()
	pill.add_theme_stylebox_override("panel", _pill_box())
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	pill.add_child(h)
	for i in items.size():
		if i > 0:
			var sep := ColorRect.new(); sep.color = UI.WAX_12; sep.custom_minimum_size = Vector2(1, 18)
			sep.size_flags_vertical = SIZE_SHRINK_CENTER
			h.add_child(sep)
		var k := PanelContainer.new()
		var ks := UI.box(UI.WAX_12, 6)
		ks.content_margin_left = 7; ks.content_margin_right = 7; ks.content_margin_top = 3; ks.content_margin_bottom = 3
		k.add_theme_stylebox_override("panel", ks)
		k.size_flags_vertical = SIZE_SHRINK_CENTER
		k.add_child(UI.caps(items[i][0], UI.WAX, 11))
		h.add_child(k)
		h.add_child(UI.label(items[i][1], 15, UI.WAX, "Inter-600"))
	pill.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(pill)
	hint = pill
	await get_tree().process_frame
	pill.position = Vector2((size.x - pill.size.x) * 0.5, size.y - 32 - pill.size.y - _safe_bottom())

func hide_hint() -> void:
	if not hint: return
	var hn := hint
	hint = null
	var t := create_tween()
	t.tween_property(hn, "modulate:a", 0.0, 0.3)
	t.tween_callback(hn.queue_free)

static func _safe_bottom() -> float:
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0: return 0.0
	var scale := float(win.y) / 844.0
	return maxf(0.0, (win.y - safe.end.y) / maxf(scale, 0.01))

func _pill_box() -> StyleBoxFlat:
	var s := UI.box(Color(0.05, 0.04, 0.03, 0.72), 24, UI.WAX_12, 1)
	s.content_margin_left = 10; s.content_margin_right = 16; s.content_margin_top = 9; s.content_margin_bottom = 9
	return s

## Floating "+1 Chain ×3" style text that rises and fades.
func popup(text: String, at: Vector2, color := UI.GOLD) -> void:
	var l := UI.label(text, 17, color, "Inter-800")
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6))
	l.add_theme_constant_override("shadow_offset_y", 1)
	popups.add_child(l)
	await get_tree().process_frame
	l.position = at - Vector2(l.size.x * 0.5, 0)
	var t := create_tween().set_parallel()
	t.tween_property(l, "position:y", at.y - 40, 0.9).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	t.tween_property(l, "modulate:a", 0.0, 0.35).set_delay(0.55)
	t.chain().tween_callback(l.queue_free)

class _FlameIcon extends Control:
	func _draw() -> void:
		EmberArt.flame(self, Vector2(6, 10), 0.75, 0.0, 0.0, true)

class _PauseIcon extends Control:
	func _draw() -> void:
		var c := size * 0.5
		draw_rect(Rect2(c + Vector2(-6, -8), Vector2(4, 16)), UI.WAX)
		draw_rect(Rect2(c + Vector2(2, -8), Vector2(4, 16)), UI.WAX)
