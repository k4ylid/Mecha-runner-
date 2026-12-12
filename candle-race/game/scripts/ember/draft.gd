## A gust of cold air blowing from a broken window in one wall. Telegraphs (curtain flutter, faint
## streaks) before it blows, so it is always readable; pale blue on dark = danger, in every world.
extends Node2D

const Gen = preload("res://scripts/core/level_gen.gd")

var d: Dictionary
var strength := 0.0
var tele := 0.0
var t := 0.0
var span := Vector2.ZERO
var _seeds := []
var window_node: Node2D
var light: PointLight2D

func setup(e: Dictionary) -> void:
	d = e
	position = Vector2(0, e.y)
	span = Gen.draft_span(e)
	var rng := RandomNumberGenerator.new(); rng.seed = int(e.y * 13.0)
	for i in 9:
		_seeds.append([rng.randf_range(-0.42, 0.42), rng.randf(), rng.randf_range(0.6, 1.3), rng.randf_range(1.0, 2.6)])
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	material = m
	z_index = 5

func _ready() -> void:
	# the window in the wall: a cold glowing niche, lit by moonlight
	light = PointLight2D.new()
	light.texture = UI.light_texture()
	light.texture_scale = 1.0
	light.color = Color(0.55, 0.7, 1.0)
	light.energy = 0.55
	var wx := Gen.FIELD_L - 6.0 if d.side < 0 else Gen.FIELD_R + 6.0
	var w: Node = get_tree().current_scene.get("world") if get_tree().current_scene else null
	if w:   # lights must sit on the lit world canvas; this node lives on the emissive layer
		w.add_child(light)
		light.global_position = Vector2(wx, position.y)
		tree_exiting.connect(light.queue_free)
	else:
		light.position = Vector2(wx, 0)
		add_child(light)
	window_node = preload("res://scripts/ember/player.gd")._Layer.new(self, "_draw_window")
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	window_node.material = m
	window_node.z_index = -1
	add_child(window_node)

func _process(dt: float) -> void:
	t += dt
	strength = Gen.draft_strength(d, t)
	tele = Gen.draft_telegraph(d, t)
	light.energy = 0.45 + 0.35 * strength
	queue_redraw(); window_node.queue_redraw()

func _draw() -> void:
	var dir := 1.0 if d.side < 0 else -1.0       # air flows away from its window
	var x0 := span.x; var x1 := span.y
	var w := x1 - x0
	var h: float = d.h
	var a := maxf(strength, tele * 0.35)
	if a <= 0.01: return
	for s in _seeds:
		var yoff: float = s[0] * h
		var speed: float = s[2]
		var ph := fposmod(t * speed * 0.9 + s[1], 1.0)
		# a streak: sinuous polyline moving along the gust direction
		var len: float = w * (0.35 + 0.25 * s[3] / 2.6)
		var head := lerpf(-len, w + len * 0.2, ph)
		var pts := PackedVector2Array()
		var n := 18
		for k in n + 1:
			var u := float(k) / n
			var xx: float = head - len * u
			if xx < 0.0 or xx > w: continue
			var X: float = x0 + xx if dir > 0.0 else x1 - xx
			var Y: float = yoff + sin(xx * 0.045 + t * 3.0 + s[3]) * 5.0
			pts.append(Vector2(X, Y))
		if pts.size() >= 2:
			var alpha: float = a * (0.30 + 0.35 * s[2] / 1.3)
			var col := Color(0.78, 0.88, 1.0, alpha * (0.6 if strength < 0.05 else 1.0))
			draw_polyline(pts, col, (1.2 + 1.3 * s[2]) * (0.6 + 0.4 * strength), true)
	# curls when blowing
	if strength > 0.05:
		# fine dust carried by the gust
		for k in 14:
			var u := fposmod(t * (0.55 + 0.04 * k) + k * 0.137, 1.0)
			var px := x0 + w * u if dir > 0.0 else x1 - w * u
			var py := (fposmod(k * 0.618, 1.0) - 0.5) * h * 0.9 + sin(t * 4.0 + k) * 3.0
			draw_circle(Vector2(px, py), 1.1, Color(0.85, 0.93, 1.0, strength * 0.7 * sin(u * PI)), true, -1.0, true)
		# soft band so the danger area reads at a glance
		var band := Rect2(x0, -h * 0.5, w, h)
		var c0 := Color(0.5, 0.7, 1.0, 0.0); var c1 := Color(0.5, 0.7, 1.0, 0.07 * strength)
		draw_polygon(PackedVector2Array([band.position, band.position + Vector2(w, 0), band.position + Vector2(w, h * 0.5), band.position + Vector2(0, h * 0.5)]), PackedColorArray([c0, c0, c1, c1]))
		draw_polygon(PackedVector2Array([band.position + Vector2(0, h * 0.5), band.position + Vector2(w, h * 0.5), band.end, band.position + Vector2(0, h)]), PackedColorArray([c1, c1, c0, c0]))

func _draw_window(ci: CanvasItem) -> void:
	var wx := Gen.FIELD_L - 34.0 if d.side < 0 else Gen.FIELD_R
	var r := Rect2(wx + 6.0, -30.0, 22.0, 60.0)
	EmberArt.rrect(ci, r.grow(3), 3, Color("17151a"))
	EmberArt.vgrad_rect(ci, r, Color(0.32, 0.42, 0.62), Color(0.16, 0.22, 0.36))
	# mullions + broken pane
	ci.draw_line(Vector2(r.get_center().x, r.position.y), Vector2(r.get_center().x, r.end.y), Color("17151a"), 2.0, true)
	ci.draw_line(Vector2(r.position.x, r.get_center().y), Vector2(r.end.x, r.get_center().y), Color("17151a"), 2.0, true)
	var bp := r.position + Vector2(2, 2)
	ci.draw_colored_polygon(PackedVector2Array([bp, bp + Vector2(8, 0), bp + Vector2(3, 6), bp + Vector2(6, 12), bp + Vector2(0, 18)]), Color(0.05, 0.06, 0.1))
	# curtain fluttering into the room
	var inward := 1.0 if d.side < 0 else -1.0
	var edge := r.end.x if d.side < 0 else r.position.x
	var flap := (tele * 0.5 + strength) * (5.0 + 3.0 * sin(t * 12.0))
	var cur := PackedVector2Array([Vector2(edge, -30), Vector2(edge + inward * (6 + flap), -14), Vector2(edge + inward * (4 + flap * 1.4), 6), Vector2(edge + inward * (7 + flap), 26), Vector2(edge, 30)])
	ci.draw_colored_polygon(cur, Color(0.42, 0.12, 0.13))
