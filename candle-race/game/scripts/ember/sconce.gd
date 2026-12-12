## Wall sconce. Unlit: cold stub + a gold target ring inviting the runner to the wall. Lit: flame + warm light.
extends Node2D

const Gen = preload("res://scripts/core/level_gen.gd")

var side := -1
var lit := false
var missed := false
var t := 0.0
var lit_t := 0.0
var light: PointLight2D
var fx: Node2D
var calm := false
var _glow: Texture2D
var _glow_node: Node2D

func setup(e: Dictionary) -> void:
	side = e.side
	position = Vector2(Gen.FIELD_L if side < 0 else Gen.FIELD_R, e.y)
	t = randf() * 3.0

func _ready() -> void:
	_glow = UI.radial_texture(128)
	light = PointLight2D.new()
	light.texture = UI.light_texture()
	light.texture_scale = 1.5
	light.color = Color(1.0, 0.66, 0.36)
	light.energy = 0.0
	light.position = Vector2(-side * 14, 0)
	add_child(light)
	fx = preload("res://scripts/ember/player.gd")._Layer.new(self, "_draw_fx")
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	fx.material = m
	EmberArt.to_fx(self, fx)
	var g := preload("res://scripts/ember/player.gd")._Layer.new(self, "_draw_glow")
	var m2 := CanvasItemMaterial.new()
	m2.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	m2.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	g.material = m2
	EmberArt.to_fx(self, g)
	_glow_node = g

func light_up() -> void:
	lit = true
	lit_t = 0.0

func _process(dt: float) -> void:
	t += dt
	if lit:
		lit_t += dt
		var flick := 0.0 if calm else sin(t * 7.3) * 0.04
		light.energy = minf(1.0, lit_t * 3.0) * (1.15 + flick)
	queue_redraw(); fx.queue_redraw(); _glow_node.queue_redraw()

func _draw() -> void:
	var s := -side   # +1 points into the room
	# iron bracket plate on the wall lip and arm into the room
	EmberArt.rrect(self, Rect2(Vector2(-4 * s - 5, -10), Vector2(10, 20)), 3, EmberArt.IRON)
	draw_line(Vector2(0, 0), Vector2(12 * s, 0), EmberArt.IRON.lightened(0.15), 3.0, true)
	EmberArt.ellipse(self, Vector2(14 * s, 0), 6.5, 6.5, EmberArt.BRASS.darkened(0.3))
	EmberArt.ellipse(self, Vector2(14 * s, 0), 4.6, 4.6, EmberArt.BRASS)
	EmberArt.ellipse(self, Vector2(14 * s, 0), 2.8, 2.8, Color("e8dcc4") if lit else Color("a89c88"))

func _draw_fx(ci: CanvasItem) -> void:
	var s := -side
	var c := Vector2(14 * s, 0)
	if lit:
		EmberArt.flame(ci, c + Vector2(0, -1), 0.8 + 0.25 * minf(1.0, lit_t * 4.0), 0.0, t + 3.0, calm)
		# one-shot ring burst when lit
		if lit_t < 0.5:
			var k := lit_t / 0.5
			ci.draw_arc(c, 12 + 40 * k, 0, TAU, 48, Color(1, 0.8, 0.45, 1.0 - k), 2.5 * (1.0 - k) + 0.5, true)
	elif not missed:
		# target: two concentric dashed rings that breathe, slightly into the room
		var p := 0.5 + 0.5 * sin(t * 3.2)
		var col := Color(1.0, 0.77, 0.42, 0.55 + 0.35 * p)
		var r := 15.0 + 2.0 * p
		for k in 12:
			var a := TAU * k / 12.0 + t * 0.6
			ci.draw_arc(c, r, a, a + TAU / 24.0, 4, col, 2.0, true)
		ci.draw_arc(c, r - 6.0, 0, TAU, 32, Color(col, col.a * 0.35), 1.2, true)

func _draw_glow(ci: CanvasItem) -> void:
	var c := Vector2(14 * -side, -4)
	if lit:
		EmberArt.glow(ci, _glow, c, 40, Color(1, 0.55, 0.2, 0.5))
		EmberArt.glow(ci, _glow, c, 14, Color(1, 0.85, 0.5, 0.8))
	elif not missed:
		EmberArt.glow(ci, _glow, c, 26, Color(1, 0.7, 0.3, 0.12 + 0.06 * sin(t * 3.2)))
