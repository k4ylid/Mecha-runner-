## Home / world select (design board 01): wax + settings, logo, Daily Seed, 2×2 world grid.
extends Control

const WORLDS := [
	{"id": "ember", "name": "Ember Noir", "thumb": "res://art/thumbs/ember.png"},
	{"id": "paper", "name": "Paper Theatre", "thumb": "res://art/thumbs/paper.png", "soon": true},
	{"id": "pixel", "name": "Wax & Pixel", "thumb": "res://art/thumbs/pixel.png", "soon": true, "pixel": true},
	{"id": "manor", "name": "Manor Ghost Run", "thumb": "res://art/thumbs/manor.png"},
]

var _toast: Control

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	var bg := ColorRect.new(); bg.color = UI.SOOT; bg.set_anchors_and_offsets_preset(PRESET_FULL_RECT); add_child(bg)
	var warm := TextureRect.new()
	warm.texture = UI.radial_texture(256, Color(1, 0.45, 0.15, 0.16), Color(1, 0.4, 0.1, 0.0))
	warm.stretch_mode = TextureRect.STRETCH_SCALE
	warm.position = Vector2(-80, -40); warm.size = Vector2(550, 420)
	warm.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(warm)

	var top := _safe_top()
	var col := Control.new()
	col.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	col.offset_top = top - 44.0        # design positions assume a 44 dp status area
	col.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(col)

	# top bar
	var pill := PanelContainer.new()
	var ps := UI.box(Color(0.08, 0.06, 0.05, 0.42), 18, Color(1, 0.94, 0.88, 0.16), 1)
	ps.content_margin_left = 10; ps.content_margin_right = 14; ps.content_margin_top = 8; ps.content_margin_bottom = 8
	pill.add_theme_stylebox_override("panel", ps)
	var ph := HBoxContainer.new(); ph.add_theme_constant_override("separation", 8)
	var drop := _Drop.new(); drop.custom_minimum_size = Vector2(14, 18); ph.add_child(drop)
	ph.add_child(UI.label(_fmt(Save.data.wax_bank), 15, UI.WAX, "Inter-700"))
	pill.add_child(ph)
	pill.position = Vector2(UI.M, 44 + 6)
	col.add_child(pill)
	var gear := Button.new()
	gear.focus_mode = FOCUS_NONE
	gear.size = Vector2(48, 48); gear.position = Vector2(390 - UI.M - 48, 44)
	var gs := UI.box(Color(0.08, 0.06, 0.05, 0.42), 24, Color(1, 0.94, 0.88, 0.16), 1)
	for s in ["normal", "hover", "pressed", "focus"]: gear.add_theme_stylebox_override(s, gs)
	var gi := _Gear.new(); gi.set_anchors_and_offsets_preset(PRESET_FULL_RECT); gi.mouse_filter = MOUSE_FILTER_IGNORE; gear.add_child(gi)
	gear.pressed.connect(_settings)
	col.add_child(gear)

	# logo + title
	var logo := _Logo.new(); logo.position = Vector2(195 - 60, 92); logo.size = Vector2(120, 90)
	col.add_child(logo)
	var h1 := UI.label("Candle Race", 42, UI.WAX, "Fraunces-600", HORIZONTAL_ALIGNMENT_CENTER)
	h1.position = Vector2(0, 178); h1.size = Vector2(390, 48)
	col.add_child(h1)
	var tag := UI.label("Four worlds. One flame.", 15, UI.WAX_64, "Inter-400", HORIZONTAL_ALIGNMENT_CENTER)
	tag.position = Vector2(0, 232); tag.size = Vector2(390, 20)
	col.add_child(tag)

	# daily seed
	var daily := _card_button(Rect2(UI.M, 276, 390 - 2 * UI.M, 64))
	var ds := UI.box(Color(1, 0.77, 0.42, 0.08), 24, Color(1, 0.77, 0.42, 0.28), 1)
	for s in ["normal", "hover", "focus"]: daily.add_theme_stylebox_override(s, ds)
	daily.add_theme_stylebox_override("pressed", UI.box(Color(1, 0.77, 0.42, 0.14), 24, Color(1, 0.77, 0.42, 0.35), 1))
	var dh := HBoxContainer.new(); dh.set_anchors_and_offsets_preset(PRESET_FULL_RECT); dh.offset_left = 16; dh.offset_right = -16
	dh.add_theme_constant_override("separation", 14); dh.mouse_filter = MOUSE_FILTER_IGNORE
	var di := _Trophy.new(); di.custom_minimum_size = Vector2(40, 40); di.size_flags_vertical = SIZE_SHRINK_CENTER
	dh.add_child(di)
	var dv := VBoxContainer.new(); dv.alignment = BoxContainer.ALIGNMENT_CENTER; dv.size_flags_horizontal = SIZE_EXPAND_FILL
	dv.add_theme_constant_override("separation", 2)
	dv.add_child(UI.label("Daily Seed · Ember Noir", 16, UI.WAX, "Inter-700"))
	dv.add_child(UI.label("Same run for everyone · " + _until_midnight(), 13, UI.WAX_64, "Inter-400"))
	dh.add_child(dv)
	var ch := _Chev.new(); ch.custom_minimum_size = Vector2(20, 20); ch.size_flags_vertical = SIZE_SHRINK_CENTER
	dh.add_child(ch)
	daily.add_child(dh)
	daily.pressed.connect(func(): Game.seed = Game.daily_seed(); Game.world = "ember"; Game.goto("ember"))
	col.add_child(daily)

	# world grid
	var cw := (390.0 - 2 * UI.M - 16.0) / 2.0
	for i in WORLDS.size():
		var w: Dictionary = WORLDS[i]
		var r := Rect2(UI.M + (i % 2) * (cw + 16.0), 356.0 + (i / 2) * (176.0 + 16.0), cw, 176.0)
		col.add_child(_world_card(w, r))

func _world_card(w: Dictionary, r: Rect2) -> Control:
	var locked: bool = w.get("soon", false) or not Save.data.world_unlocked(w.id)
	var b := _card_button(r)
	var frame := UI.box(Color(0.1, 0.08, 0.07), 24, Color(0.965, 0.925, 0.875, 0.14), 1)
	frame.shadow_color = Color(0, 0, 0, 0.45); frame.shadow_size = 14; frame.shadow_offset = Vector2(0, 8)
	for s in ["normal", "hover", "pressed", "focus"]: b.add_theme_stylebox_override(s, frame)
	var clip := Panel.new()
	clip.add_theme_stylebox_override("panel", UI.box(Color.WHITE, 23))
	clip.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
	clip.set_anchors_and_offsets_preset(PRESET_FULL_RECT); clip.offset_left = 1; clip.offset_top = 1; clip.offset_right = -1; clip.offset_bottom = -1
	clip.mouse_filter = MOUSE_FILTER_IGNORE
	b.add_child(clip)
	var img := TextureRect.new()
	img.texture = load(w.thumb)
	img.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	img.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	img.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	img.mouse_filter = MOUSE_FILTER_IGNORE
	if w.get("pixel", false): img.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if locked:
		var m := ShaderMaterial.new(); m.shader = _desat_shader()
		img.material = m
	clip.add_child(img)
	var scrim := TextureRect.new()
	scrim.texture = UI.vgradient(Color(0, 0, 0, 0), Color(0, 0, 0, 0.82))
	scrim.stretch_mode = TextureRect.STRETCH_SCALE
	scrim.set_anchors_and_offsets_preset(PRESET_FULL_RECT); scrim.offset_top = r.size.y * 0.4
	scrim.mouse_filter = MOUSE_FILTER_IGNORE
	clip.add_child(scrim)
	var tv := VBoxContainer.new()
	tv.set_anchors_preset(PRESET_BOTTOM_WIDE)
	tv.offset_left = 14; tv.offset_right = -14; tv.offset_bottom = -12; tv.offset_top = -12 - 41
	tv.add_theme_constant_override("separation", 3)
	tv.mouse_filter = MOUSE_FILTER_IGNORE
	tv.add_child(UI.label(w.name, 17, UI.WAX, "Fraunces-600"))
	var sub := ""
	var sub_col := Color(0.965, 0.925, 0.875, 0.82)
	if w.get("soon", false): sub = "Coming soon"
	elif w.id == "manor" and locked:
		var hb := HBoxContainer.new(); hb.add_theme_constant_override("separation", 6)
		var need: int = Save.data.MANOR_UNLOCK
		var mini := _Mini.new(); mini.frac = minf(1.0, float(Save.data.total_sconces) / need); mini.custom_minimum_size = Vector2(36, 5)
		mini.size_flags_vertical = SIZE_SHRINK_CENTER
		hb.add_child(mini)
		hb.add_child(UI.label("%d/%d sconces" % [mini(Save.data.total_sconces, need), need], 12, sub_col, "Inter-600"))
		tv.add_child(hb)
	else:
		var best := Save.data.best_m(w.id)
		sub = ("Best %d m" % best) if best > 0 else "Tap to play"
	if sub != "": tv.add_child(UI.label(sub, 12, sub_col, "Inter-600"))
	b.add_child(tv)
	if locked:
		var lk := _Lock.new(); lk.set_anchors_preset(PRESET_TOP_RIGHT)
		lk.offset_left = -12 - 32; lk.offset_right = -12; lk.offset_top = 12; lk.offset_bottom = 44
		lk.mouse_filter = MOUSE_FILTER_IGNORE
		b.add_child(lk)
	b.pressed.connect(func():
		if w.get("soon", false): toast("%s arrives in a future update" % w.name)
		elif locked: toast("Light %d more sconces to unlock" % (Save.data.MANOR_UNLOCK - Save.data.total_sconces))
		else:
			Game.seed = 0; Game.world = w.id; Game.goto(w.id))
	return b

func _card_button(r: Rect2) -> Button:
	var b := Button.new()
	b.focus_mode = FOCUS_NONE
	b.position = r.position; b.size = r.size
	b.pivot_offset = r.size * 0.5
	b.button_down.connect(func(): create_tween().tween_property(b, "scale", Vector2(0.97, 0.97), 0.08))
	b.button_up.connect(func(): create_tween().tween_property(b, "scale", Vector2.ONE, 0.12))
	return b

static func _desat_shader() -> Shader:
	var s := Shader.new()
	s.code = "shader_type canvas_item;\nvoid fragment(){ vec4 c = texture(TEXTURE, UV); float g = dot(c.rgb, vec3(0.3,0.59,0.11)); COLOR = vec4(mix(c.rgb, vec3(g), 0.85) * 0.55, c.a); }"
	return s

static func _safe_top() -> float:
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0: return 44.0
	return maxf(44.0, safe.position.y / (float(win.y) / 844.0))

static func _fmt(n: int) -> String:
	var s := str(n); var out := ""
	while s.length() > 3:
		out = "," + s.substr(s.length() - 3) + out; s = s.substr(0, s.length() - 3)
	return s + out

static func _until_midnight() -> String:
	var now := Time.get_unix_time_from_system()
	var left := 86400 - int(now) % 86400
	return "%dh %dm" % [left / 3600, (left % 3600) / 60]

func toast(text: String) -> void:
	if _toast: _toast.queue_free()
	var p := PanelContainer.new()
	var s := UI.box(Color(0.12, 0.09, 0.07, 0.95), 14, UI.WAX_12, 1)
	s.content_margin_left = 16; s.content_margin_right = 16; s.content_margin_top = 12; s.content_margin_bottom = 12
	p.add_theme_stylebox_override("panel", s)
	p.add_child(UI.label(text, 15, UI.WAX, "Inter-600"))
	p.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(p)
	_toast = p
	await get_tree().process_frame
	p.position = Vector2((size.x - p.size.x) * 0.5, size.y - 120)
	var t := create_tween()
	t.tween_interval(1.8)
	t.tween_property(p, "modulate:a", 0.0, 0.3)
	t.tween_callback(p.queue_free)

func _settings() -> void:
	var sheet := preload("res://scripts/ui/pause_menu.gd").new()
	add_child(sheet)
	sheet.get_child(1).get_child(0).text = "Settings"
	# settings reuse the pause sheet; hide run-only buttons
	var col: VBoxContainer = sheet.get_child(1)
	col.get_child(2).text = "Done"
	col.get_child(3).visible = false
	col.get_child(4).visible = false

class _Drop extends Control:
	func _draw() -> void:
		var c := Vector2(7, 11)
		var pts := PackedVector2Array()
		for i in 24:
			var a := TAU * i / 24.0
			var q := Vector2(cos(a), sin(a)) * 5.0
			if q.y < 0: q = Vector2(q.x * (1.0 + q.y / 5.0 * 0.9), q.y * 1.9)
			pts.append(c + q)
		draw_colored_polygon(pts, UI.GOLD)
		draw_circle(c + Vector2(-1.7, 0), 1.3, Color("fff4d8"), true, -1.0, true)

class _Gear extends Control:
	func _draw() -> void:
		var c := size * 0.5
		draw_arc(c, 3.6, 0, TAU, 20, UI.WAX, 1.8, true)
		for k in 8:
			var a := TAU * k / 8.0
			draw_line(c + Vector2(cos(a), sin(a)) * 6.5, c + Vector2(cos(a), sin(a)) * 9.0, UI.WAX, 2.0, true)
		draw_arc(c, 6.4, 0, TAU, 24, UI.WAX, 1.6, true)

class _Trophy extends Control:
	func _draw() -> void:
		EmberArt.rrect(self, Rect2(Vector2.ZERO, size), 12, Color(1, 0.77, 0.42, 0.16))
		var c := size * 0.5
		var g := UI.GOLD
		var cup := PackedVector2Array([c + Vector2(-6, -8), c + Vector2(6, -8), c + Vector2(6, -3), c + Vector2(0, 3), c + Vector2(-6, -3)])
		draw_polyline(cup + PackedVector2Array([cup[0]]), g, 1.8, true)
		draw_arc(c + Vector2(-6, -5), 3, PI * 0.5, PI * 1.5, 8, g, 1.6, true)
		draw_arc(c + Vector2(6, -5), 3, -PI * 0.5, PI * 0.5, 8, g, 1.6, true)
		draw_line(c + Vector2(0, 3), c + Vector2(0, 7), g, 1.8, true)
		draw_line(c + Vector2(-4, 8.5), c + Vector2(4, 8.5), g, 1.8, true)

class _Chev extends Control:
	func _draw() -> void:
		draw_polyline(PackedVector2Array([Vector2(7, 4), Vector2(13, 10), Vector2(7, 16)]), UI.WAX_64, 2.0, true)

class _Lock extends Control:
	func _draw() -> void:
		draw_circle(size * 0.5, 16, Color(0, 0, 0, 0.55), true, -1.0, true)
		draw_arc(size * 0.5, 15.5, 0, TAU, 32, Color(1, 0.94, 0.88, 0.16), 1.0, true)
		var c := size * 0.5
		EmberArt.rrect(self, Rect2(c + Vector2(-6, -1), Vector2(12, 9)), 2, UI.WAX)
		draw_arc(c + Vector2(0, -2), 3.6, PI, TAU, 10, UI.WAX, 2.0, true)
		draw_line(c + Vector2(-3.6, -2), c + Vector2(-3.6, 0), UI.WAX, 2.0)
		draw_line(c + Vector2(3.6, -2), c + Vector2(3.6, 0), UI.WAX, 2.0)

class _Mini extends Control:
	var frac := 0.0
	func _draw() -> void:
		EmberArt.rrect(self, Rect2(Vector2.ZERO, size), 2.5, Color(1, 1, 1, 0.2))
		EmberArt.rrect(self, Rect2(Vector2.ZERO, Vector2(maxf(5.0, size.x * frac), size.y)), 2.5, UI.GHOST)

## Logo: a small candle with a live flame and warm glow.
class _Logo extends Control:
	var t := 0.0
	var _g: Texture2D
	func _ready() -> void:
		_g = UI.radial_texture(128)
	func _process(dt: float) -> void:
		t += dt; queue_redraw()
	func _draw() -> void:
		var x := size.x * 0.5; var base := size.y - 6
		draw_texture_rect(_g, Rect2(Vector2(x - 70, base - 110), Vector2(140, 140)), false, Color(1, 0.5, 0.18, 0.22))
		var body := Rect2(x - 9, base - 40, 18, 40)
		var pts := EmberArt.rrect_pts(body, 4)
		var cols := PackedColorArray()
		for p in pts:
			var u := (p.x - body.position.x) / body.size.x
			cols.append(Color("a08868").lerp(Color("f4e6c8"), clampf(1.0 - absf(u - 0.4) * 2.4, 0, 1)))
		draw_polygon(pts, cols)
		draw_colored_polygon(EmberArt.rrect_pts(Rect2(x - 6, base - 41, 4, 12), 2), Color("f7ecd4"))
		draw_line(Vector2(x, base - 40), Vector2(x + 0.4, base - 45), Color("1a0f06"), 1.4, true)
		draw_texture_rect(_g, Rect2(Vector2(x - 18, base - 70), Vector2(36, 36)), false, Color(1, 0.75, 0.4, 0.6))
		EmberArt.flame(self, Vector2(x, base - 47), 1.1, 0.0, t, Save.data.reduce_flicker)
