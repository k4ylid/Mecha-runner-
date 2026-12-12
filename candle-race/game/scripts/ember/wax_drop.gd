## Collectable wax drop: +3 s of candle. Gold = reward, consistent across worlds.
extends Node2D

var t := 0.0
var taken := false
var _glow: Texture2D

func _ready() -> void:
	_glow = UI.radial_texture(64)
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	material = m
	t = randf() * 3.0

func _process(dt: float) -> void:
	t += dt
	queue_redraw()

func _draw() -> void:
	if taken: return
	var bob := sin(t * 3.0) * 1.5
	var p := Vector2(0, bob)
	draw_texture_rect(_glow, Rect2(p - Vector2(20, 20), Vector2(40, 40)), false, Color(1, 0.7, 0.3, 0.35))
	draw_arc(p, 11.5 + sin(t * 3.0), 0, TAU, 32, Color(1, 0.77, 0.42, 0.55), 1.5, true)
	var pts := PackedVector2Array()
	for i in 24:
		var a := TAU * i / 24.0
		var r := 5.0
		var q := Vector2(cos(a) * r, sin(a) * r)
		if q.y < 0: q = Vector2(q.x * (1.0 + q.y / r * 0.9), q.y * 1.7)
		pts.append(p + q + Vector2(0, 1.5))
	draw_colored_polygon(pts, Color("ffc46b"))
	draw_circle(p + Vector2(-1.6, 1.5), 1.4, Color("fff4d8"), true, -1.0, true)
