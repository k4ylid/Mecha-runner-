## Results overlay: one layout for every world (design board 02). Slots never move;
## the rewarded button is always the gold one with the "AD" chip, the banner sits at the very bottom.
extends Control

signal reward_pressed
signal again_pressed
signal home_pressed

const BANNER_CLEARANCE := 60.0
const HERO_MIN := 72.0

var data := {}
var reward_btn: Button

func open(d: Dictionary) -> void:
	data = d
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.03, 0.025, 0.02, 0.88)
	dim.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	add_child(dim)
	var vign := TextureRect.new()
	vign.texture = UI.radial_texture(256, Color(0, 0, 0, 0), Color(0, 0, 0, 0.55), [0.3, 1.0])
	vign.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	vign.stretch_mode = TextureRect.STRETCH_SCALE
	vign.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(vign)

	var col := VBoxContainer.new()
	col.set_anchors_preset(PRESET_TOP_WIDE)
	col.offset_left = UI.M; col.offset_right = -UI.M
	col.offset_top = 52 + _safe_top_extra()
	col.add_theme_constant_override("separation", 0)
	add_child(col)

	col.add_child(_center(_chip(d.chip)))
	col.add_child(_gap(20))
	var title := UI.label(d.title, 34, UI.WAX, "Fraunces-600", HORIZONTAL_ALIGNMENT_CENTER)
	title.add_theme_constant_override("line_spacing", -4)
	col.add_child(title)
	col.add_child(_gap(4))
	col.add_child(UI.label(d.sub, 15, UI.GOLD if d.get("new_best", false) else UI.WAX_64, "Inter-400", HORIZONTAL_ALIGNMENT_CENTER))
	var hero := _Hero.new()
	hero.custom_minimum_size = Vector2(0, 184)
	hero.reason = d.get("reason", "flame")
	col.add_child(hero)
	col.add_child(_stats(d.stats))
	col.add_child(_gap(16))
	col.add_child(_progress(d.prog))
	col.add_child(_gap(24))
	reward_btn = _reward(d.reward)
	col.add_child(reward_btn)
	col.add_child(_gap(16))
	var again := UI.button(d.second)
	again.pressed.connect(func(): UI.haptic(); again_pressed.emit())
	col.add_child(again)
	col.add_child(_gap(12))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	var home := UI.button("Home", "ghost", 48); home.size_flags_horizontal = SIZE_EXPAND_FILL
	home.pressed.connect(func(): home_pressed.emit())
	var worlds := UI.button("Worlds", "ghost", 48); worlds.size_flags_horizontal = SIZE_EXPAND_FILL
	worlds.pressed.connect(func(): home_pressed.emit())
	row.add_child(home); row.add_child(worlds)
	col.add_child(row)

	var banner: Control = null
	if d.get("banner", false):
		banner = _BannerSlot.new()
		banner.set_anchors_preset(PRESET_CENTER_BOTTOM)
		banner.offset_left = -160; banner.offset_right = 160; banner.offset_top = -74; banner.offset_bottom = -24
		add_child(banner)

	modulate.a = 0.0
	# fit: the hero shrinks first; if the screen is still too short, drop the banner
	# rather than put it closer than BANNER_CLEARANCE to a control (accidental-tap rule).
	if not is_inside_tree(): return
	await get_tree().process_frame
	if not is_instance_valid(self) or not is_inside_tree(): return
	var limit := size.y - (74.0 + BANNER_CLEARANCE if banner else 24.0)
	var over := col.get_global_rect().end.y - limit
	if over > 0.0:
		hero.custom_minimum_size.y = maxf(HERO_MIN, 184.0 - over)
		await get_tree().process_frame
		if not is_instance_valid(self) or not is_inside_tree(): return
		if banner and col.get_global_rect().end.y > limit:
			banner.queue_free()
	var t := create_tween()
	t.tween_property(self, "modulate:a", 1.0, 0.25)

static func _safe_top_extra() -> float:
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0: return 0.0
	return maxf(0.0, safe.position.y / (float(win.y) / 844.0) - 16.0)

func _gap(h: float) -> Control:
	var c := Control.new(); c.custom_minimum_size = Vector2(0, h); c.mouse_filter = MOUSE_FILTER_IGNORE
	return c

func _center(c: Control) -> Control:
	var cc := CenterContainer.new(); cc.add_child(c); cc.mouse_filter = MOUSE_FILTER_IGNORE
	return cc

func _chip(text: String) -> Control:
	var p := PanelContainer.new()
	var s := UI.box(Color(0.08, 0.06, 0.05, 0.42), 16, Color(1, 0.94, 0.88, 0.16), 1)
	s.content_margin_left = 10; s.content_margin_right = 14; s.content_margin_top = 7; s.content_margin_bottom = 7
	p.add_theme_stylebox_override("panel", s)
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 8)
	var ic := _Icon.new(); ic.custom_minimum_size = Vector2(12, 16)
	h.add_child(ic)
	var l := UI.caps(text, Color(0.965, 0.925, 0.875, 0.82), 12)
	l.add_theme_font_override("font", _spaced("Inter-700", 1))
	h.add_child(l)
	p.add_child(h)
	return p

static func _spaced(f: String, sp: int) -> FontVariation:
	var fv := FontVariation.new(); fv.base_font = UI.font(f); fv.spacing_glyph = sp
	return fv

func _stats(items: Array) -> Control:
	var p := PanelContainer.new()
	var s := UI.box(Color(1, 0.94, 0.88, 0.06), 24, Color(0.965, 0.925, 0.875, 0.14), 1)
	s.content_margin_top = 16; s.content_margin_bottom = 16
	p.add_theme_stylebox_override("panel", s)
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 0)
	for i in items.size():
		if i > 0:
			var dv := ColorRect.new(); dv.color = Color(0.965, 0.925, 0.875, 0.14); dv.custom_minimum_size = Vector2(1, 36)
			dv.size_flags_vertical = SIZE_SHRINK_CENTER
			h.add_child(dv)
		var v := VBoxContainer.new(); v.size_flags_horizontal = SIZE_EXPAND_FILL
		v.add_theme_constant_override("separation", 4)
		var b := UI.label(items[i][0], 24, UI.WAX, "Inter-700", HORIZONTAL_ALIGNMENT_CENTER)
		b.add_theme_font_override("font", _tabular("Inter-700"))
		v.add_child(b)
		var l := UI.caps(items[i][1]); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(l)
		h.add_child(v)
	p.add_child(h)
	return p

static func _tabular(f: String) -> FontVariation:
	var fv := FontVariation.new(); fv.base_font = UI.font(f)
	fv.opentype_features = {"tnum": 1}
	return fv

func _progress(pr: Array) -> Control:
	var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 8)
	var row := HBoxContainer.new()
	var a := UI.label(pr[0], 13, UI.WAX_64, "Inter-600"); a.size_flags_horizontal = SIZE_EXPAND_FILL
	row.add_child(a)
	row.add_child(UI.label(pr[1], 13, UI.WAX, "Inter-700"))
	v.add_child(row)
	var track := _Bar.new(); track.frac = pr[2]; track.custom_minimum_size = Vector2(0, 6)
	v.add_child(track)
	return v

func _reward(rw: Dictionary) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(0, 72)
	b.focus_mode = FOCUS_NONE
	var empty := StyleBoxEmpty.new()
	for st in ["normal", "hover", "pressed", "focus", "disabled"]: b.add_theme_stylebox_override(st, empty)
	var bg := _RewardBg.new(); bg.set_anchors_and_offsets_preset(PRESET_FULL_RECT); bg.mouse_filter = MOUSE_FILTER_IGNORE
	bg.enabled = rw.get("enabled", true)
	b.add_child(bg)
	var h := HBoxContainer.new()
	h.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	h.offset_left = 16; h.offset_right = -64
	h.add_theme_constant_override("separation", 14)
	h.mouse_filter = MOUSE_FILTER_IGNORE
	b.add_child(h)
	var play := _PlayDisc.new(); play.custom_minimum_size = Vector2(40, 40); play.size_flags_vertical = SIZE_SHRINK_CENTER
	h.add_child(play)
	var tv := VBoxContainer.new(); tv.alignment = BoxContainer.ALIGNMENT_CENTER; tv.add_theme_constant_override("separation", 1)
	tv.size_flags_horizontal = SIZE_EXPAND_FILL
	var t1 := UI.label(rw.t1, 17, UI.REWARD_INK, "Inter-800")
	t1.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	t1.clip_text = true
	tv.add_child(t1)
	var t2 := UI.label(rw.t2, 13, Color(UI.REWARD_INK, 0.78), "Inter-600")
	t2.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	t2.clip_text = true
	tv.add_child(t2)
	h.add_child(tv)
	var chip := _AdChip.new(); chip.set_anchors_preset(PRESET_CENTER_RIGHT)
	chip.offset_left = -16 - 34; chip.offset_right = -16; chip.offset_top = -11; chip.offset_bottom = 11
	chip.mouse_filter = MOUSE_FILTER_IGNORE
	b.add_child(chip)
	b.disabled = not rw.get("enabled", true)
	if b.disabled: b.modulate = Color(1, 1, 1, 0.55)
	b.pressed.connect(func(): UI.haptic(); reward_pressed.emit())
	b.button_down.connect(func(): b.scale = Vector2(0.98, 0.98); b.pivot_offset = b.size * 0.5)
	b.button_up.connect(func(): b.scale = Vector2.ONE)
	return b

class _RewardBg extends Control:
	var enabled := true
	func _draw() -> void:
		var r := Rect2(Vector2.ZERO, size)
		# soft glow below (approximate the CSS box-shadow)
		for i in 6:
			var g := r.grow(2.0 + i * 3.0); g.position.y += 8.0
			EmberArt.rrect(self, g, 16 + i * 3, Color(1.0, 0.47, 0.16, 0.035))
		var pts := EmberArt.rrect_pts(r, 16, 6)
		var cols := PackedColorArray()
		var stops := [Color("ffd88a"), Color("ffae4f"), Color("ff7a2e")]
		for p in pts:
			var u := clampf((p.x / size.x) * 0.75 + (p.y / size.y) * 0.25, 0.0, 1.0)
			cols.append(stops[0].lerp(stops[1], u / 0.45) if u < 0.45 else stops[1].lerp(stops[2], (u - 0.45) / 0.55))
		draw_polygon(pts, cols)
		draw_line(Vector2(16, 1), Vector2(size.x - 16, 1), Color(1, 1, 1, 0.55), 1.0, true)

class _PlayDisc extends Control:
	func _draw() -> void:
		draw_circle(size * 0.5, 20, Color(0.165, 0.07, 0.01, 0.14), true, -1.0, true)
		var c := size * 0.5 + Vector2(2, 0)
		draw_colored_polygon(PackedVector2Array([c + Vector2(-6, -8), c + Vector2(8, 0), c + Vector2(-6, 8)]), UI.REWARD_INK)

class _AdChip extends Control:
	func _draw() -> void:
		var r := Rect2(Vector2(0.75, 0.75), size - Vector2(1.5, 1.5))
		draw_polyline(EmberArt.rrect_pts(r, 6) + PackedVector2Array([EmberArt.rrect_pts(r, 6)[0]]), Color(0.165, 0.07, 0.01, 0.55), 1.5, true)
		var f := UI.font("Inter-800")
		var w := f.get_string_size("AD", HORIZONTAL_ALIGNMENT_LEFT, -1, 11).x + 1.5
		draw_string(f, Vector2((size.x - w) * 0.5, 15), "AD", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, UI.REWARD_INK)

class _Bar extends Control:
	var frac := 0.0
	func _draw() -> void:
		EmberArt.rrect(self, Rect2(Vector2.ZERO, size), 3, Color(1, 0.94, 0.88, 0.12))
		if frac > 0.0:
			EmberArt.rrect(self, Rect2(Vector2.ZERO, Vector2(maxf(6.0, size.x * clampf(frac, 0, 1)), size.y)), 3, UI.GOLD)

class _Icon extends Control:
	func _draw() -> void:
		EmberArt.flame(self, Vector2(6, 12), 0.62, 0.0, 0.0, true)

class _BannerSlot extends Control:
	func _draw() -> void:
		var r := Rect2(Vector2.ZERO, size)
		EmberArt.rrect(self, r, 8, Color(1, 1, 1, 0.05))
		var f := UI.font("Inter-400")
		var txt := "Banner · results screen only"
		var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x
		draw_string(f, Vector2((size.x - w) * 0.5, size.y * 0.5 + 4), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, UI.WAX_64)
		EmberArt.rrect(self, Rect2(6, 5, 18, 12), 3, Color(1, 1, 1, 0.18))
		draw_string(UI.font("Inter-800"), Vector2(8.5, 14), "Ad", HORIZONTAL_ALIGNMENT_LEFT, -1, 9, UI.WAX)

## Snuffed candle with a curl of smoke (or a burned-down stub when the wax ran out).
class _Hero extends Control:
	var reason := "flame"
	var t := 0.0
	var _glow: Texture2D
	func _ready() -> void:
		_glow = UI.radial_texture(128, Color(1, 0.55, 0.2, 0.22), Color(1, 0.5, 0.2, 0))
	func _process(dt: float) -> void:
		t += dt; queue_redraw()
	func _draw() -> void:
		var c := Vector2(size.x * 0.5, size.y - 14)
		draw_texture_rect(_glow, Rect2(c - Vector2(110, 110), Vector2(220, 160)), false)
		EmberArt.ellipse(self, c, 52, 12, Color("6b4a1e"))
		EmberArt.ellipse_grad(self, c + Vector2(0, -2), 48, 10, Color("e3b25e"), Color("8a6224"))
		var hgt := 92.0 if reason == "flame" else 30.0
		var body := Rect2(c.x - 15, c.y - 4 - hgt, 30, hgt)
		var pts := EmberArt.rrect_pts(body, 5, 4)
		var cols := PackedColorArray()
		for p in pts:
			var u := (p.x - body.position.x) / body.size.x
			cols.append(Color("9c8564").lerp(Color("f4e6c8"), clampf(1.0 - absf(u - 0.38) * 2.2, 0, 1)))
		draw_polygon(pts, cols)
		# drips
		draw_colored_polygon(EmberArt.rrect_pts(Rect2(body.position.x + 3, body.position.y - 1, 7, 22), 3.5), Color("f7ecd4"))
		draw_colored_polygon(EmberArt.rrect_pts(Rect2(body.end.x - 10, body.position.y - 1, 6, 14), 3), Color("efe0c2"))
		# wick
		var w := Vector2(c.x, body.position.y)
		draw_line(w, w + Vector2(1, -8), Color("1a0f06"), 2.0, true)
		draw_circle(w + Vector2(1, -8), 1.6, Color(1, 0.45, 0.2, 0.6 + 0.3 * sin(t * 4.0)), true, -1.0, true)
		# smoke
		var sp := PackedVector2Array()
		for i in 24:
			var u := i / 23.0
			sp.append(w + Vector2(1 + sin(u * 7.0 + t * 1.6) * (3 + 9 * u), -10 - u * 56))
		for k in sp.size() - 1:
			var a := (1.0 - float(k) / sp.size()) * 0.45
			draw_line(sp[k], sp[k + 1], Color(0.85, 0.82, 0.8, a), 2.2 + k * 0.12, true)
