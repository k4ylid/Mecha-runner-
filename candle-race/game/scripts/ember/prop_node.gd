## A piece of furniture. Solid props cast real shadows from the candle via an occluder.
extends Node2D

var e: Dictionary

func setup(entity: Dictionary) -> void:
	e = entity
	var r: Rect2 = e.rect
	position = r.position
	z_index = -1 if not e.solid else 0
	if e.solid:
		var occ := LightOccluder2D.new()
		var poly := OccluderPolygon2D.new()
		var inset := Rect2(Vector2.ZERO, r.size).grow(-2.0)
		poly.polygon = PackedVector2Array([inset.position, Vector2(inset.end.x, inset.position.y), inset.end, Vector2(inset.position.x, inset.end.y)])
		poly.cull_mode = OccluderPolygon2D.CULL_CLOCKWISE   # only edges facing away cast: the prop itself stays lit
		occ.occluder = poly
		add_child(occ)

func _draw() -> void:
	var r := Rect2(Vector2.ZERO, e.rect.size)
	var v: int = e.v
	if e.solid:
		EmberArt.rrect(self, r.grow(3), 8, Color(0, 0, 0, 0.28))   # contact shadow
	match e.kind:
		"table": EmberArt.table(self, r, v)
		"long_table": EmberArt.table(self, r, v, true)
		"trunk": EmberArt.trunk(self, r, v)
		"chair": EmberArt.chair(self, r.get_center(), [0.0, 0.5, PI, -0.7][v % 4], v)
		"crate": EmberArt.crate(self, r, v)
		"rug": EmberArt.rug(self, r, v)
