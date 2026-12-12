## Procedural top-down art for Ember Noir. Everything is drawn with antialiased polygons so it stays
## crisp at any screen density; 2D lights then multiply over it (props/floor) or it is unshaded (flames, drafts).
class_name EmberArt
extends RefCounted

const WALNUT_D := Color("2b170c")
const WALNUT := Color("5a3620")
const WALNUT_L := Color("8a5a36")
const CLOTH := Color("e9dcc4")
const CLOTH_RED := Color("7a1f1c")
const BRASS := Color("c8964a")
const IRON := Color("2a2622")
const CLOAK := Color("2e5f7e")
const CLOAK_D := Color("162f42")
const CLOAK_L := Color("5a92b0")

static func rrect(ci: CanvasItem, r: Rect2, rad: float, col: Color) -> void:
	ci.draw_colored_polygon(rrect_pts(r, rad), col)

static func rrect_pts(r: Rect2, rad: float, seg := 4) -> PackedVector2Array:
	var p := PackedVector2Array()
	rad = minf(rad, minf(r.size.x, r.size.y) * 0.5)
	var cs := [r.position + Vector2(r.size.x - rad, rad), r.position + Vector2(r.size.x - rad, r.size.y - rad),
		r.position + Vector2(rad, r.size.y - rad), r.position + Vector2(rad, rad)]
	for k in 4:
		for s in seg + 1:
			var a := -PI / 2 + k * PI / 2 + s * (PI / 2) / seg
			p.append(cs[k] + Vector2(cos(a), sin(a)) * rad)
	return p

static func vgrad_rect(ci: CanvasItem, r: Rect2, top: Color, bottom: Color) -> void:
	ci.draw_polygon(PackedVector2Array([r.position, r.position + Vector2(r.size.x, 0), r.end, r.position + Vector2(0, r.size.y)]),
		PackedColorArray([top, top, bottom, bottom]))

static func ellipse_pts(c: Vector2, rx: float, ry: float, n := 28) -> PackedVector2Array:
	var p := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		p.append(c + Vector2(cos(a) * rx, sin(a) * ry))
	return p

static func ellipse(ci: CanvasItem, c: Vector2, rx: float, ry: float, col: Color) -> void:
	ci.draw_colored_polygon(ellipse_pts(c, rx, ry), col)

## Radial-ish gradient ellipse: centre colour fading to edge colour.
static func ellipse_grad(ci: CanvasItem, c: Vector2, rx: float, ry: float, inner: Color, outer: Color, n := 28) -> void:
	var pts := PackedVector2Array([c]); var cols := PackedColorArray([inner])
	for i in n + 1:
		var a := TAU * i / n
		pts.append(c + Vector2(cos(a) * rx, sin(a) * ry)); cols.append(outer)
	# triangle fan
	for i in n:
		ci.draw_polygon(PackedVector2Array([pts[0], pts[i + 1], pts[i + 2]]), PackedColorArray([cols[0], cols[i + 1], cols[i + 2]]))

static func wood_top(ci: CanvasItem, r: Rect2, v: int, base := WALNUT, horizontal := true) -> void:
	rrect(ci, r, 5, base.darkened(0.25))
	var inner := r.grow(-2)
	rrect(ci, inner, 4, base)
	var n := int((inner.size.y if horizontal else inner.size.x) / 11.0)
	for i in range(1, n):
		var t := float(i) / n
		if horizontal:
			var y := inner.position.y + inner.size.y * t
			ci.draw_line(Vector2(inner.position.x + 2, y), Vector2(inner.end.x - 2, y), base.darkened(0.35), 1.0, true)
		else:
			var x := inner.position.x + inner.size.x * t
			ci.draw_line(Vector2(x, inner.position.y + 2), Vector2(x, inner.end.y - 2), base.darkened(0.35), 1.0, true)
	# grain streaks
	var rng := RandomNumberGenerator.new(); rng.seed = v * 977 + int(r.size.x)
	for i in 10:
		var y := rng.randf_range(inner.position.y + 3, inner.end.y - 3)
		var x0 := rng.randf_range(inner.position.x + 3, inner.end.x - 30)
		ci.draw_line(Vector2(x0, y), Vector2(x0 + rng.randf_range(14, 40), y + rng.randf_range(-0.6, 0.6)), base.lightened(0.12), 1.0, true)
	# top highlight
	ci.draw_line(inner.position + Vector2(4, 1), Vector2(inner.end.x - 4, inner.position.y + 1), base.lightened(0.3), 1.2, true)

static func chair(ci: CanvasItem, c: Vector2, rot: float, v: int) -> void:
	ci.draw_set_transform(c, rot, Vector2.ONE)
	rrect(ci, Rect2(-14, -12, 28, 26), 4, WALNUT_D)
	rrect(ci, Rect2(-12, -10, 24, 22), 3, WALNUT.lightened(0.05 * (v % 2)))
	rrect(ci, Rect2(-15, 10, 30, 7), 3, WALNUT_D)       # back rest
	ci.draw_line(Vector2(-12, 12.5), Vector2(12, 12.5), WALNUT_L, 1.2, true)
	ci.draw_set_transform(Vector2.ZERO, 0, Vector2.ONE)

static func table(ci: CanvasItem, r: Rect2, v: int, long := false) -> void:
	var top := Rect2(r.position + Vector2(0, 10), Vector2(r.size.x, r.size.y - 20)) if not long else r.grow_individual(0, -6, 0, -6)
	if not long:
		var n := int(r.size.x / 44.0)
		for i in n:
			var x := r.position.x + (i + 0.5) * r.size.x / n
			chair(ci, Vector2(x, r.position.y + 12), PI, v + i)
			chair(ci, Vector2(x, r.end.y - 12), 0.0, v + i + 1)
	wood_top(ci, top, v)
	# runner cloth
	var cl := Rect2(top.position.x + 10, top.get_center().y - 9, top.size.x - 20, 18)
	rrect(ci, cl, 2, CLOTH_RED if v % 2 == 0 else CLOTH.darkened(0.1))
	ci.draw_line(Vector2(cl.position.x + 3, cl.position.y + 3), Vector2(cl.end.x - 3, cl.position.y + 3), BRASS.darkened(0.2), 1.0, true)
	ci.draw_line(Vector2(cl.position.x + 3, cl.end.y - 3), Vector2(cl.end.x - 3, cl.end.y - 3), BRASS.darkened(0.2), 1.0, true)
	# plates + goblets
	var n2 := int(top.size.x / 44.0)
	for i in n2:
		var x := top.position.x + (i + 0.5) * top.size.x / n2
		for s in [-1, 1]:
			var y: float = top.get_center().y + s * (top.size.y * 0.5 - 9)
			ellipse(ci, Vector2(x, y), 7.5, 6, Color("d8d0c0"))
			ellipse(ci, Vector2(x, y), 4.5, 3.6, Color("bfb5a3"))
	# candelabra (unlit) in the centre
	var cc := top.get_center()
	ellipse(ci, cc, 7, 7, BRASS.darkened(0.3))
	ellipse(ci, cc, 4, 4, BRASS)
	ellipse(ci, cc + Vector2(-1, -1), 1.6, 1.6, CLOTH)

static func trunk(ci: CanvasItem, r: Rect2, v: int) -> void:
	rrect(ci, r, 6, Color("1c120a"))
	var lid := r.grow(-2)
	ci.draw_polygon(rrect_pts(lid, 5), PackedColorArray([WALNUT.lightened(0.1)]))
	vgrad_rect(ci, Rect2(lid.position + Vector2(3, 2), Vector2(lid.size.x - 6, lid.size.y * 0.45)), Color(1, 0.85, 0.6, 0.12), Color(1, 1, 1, 0))
	for t in [0.22, 0.78]:
		var x: float = r.position.x + r.size.x * t
		ci.draw_rect(Rect2(x - 3, r.position.y, 6, r.size.y), IRON)
		ci.draw_line(Vector2(x - 3, r.position.y + 2), Vector2(x - 3, r.end.y - 2), Color(1, 1, 1, 0.12), 1.0, true)
	rrect(ci, Rect2(r.get_center() + Vector2(-5, r.size.y * 0.5 - 9), Vector2(10, 8)), 2, BRASS)

static func crate(ci: CanvasItem, r: Rect2, v: int) -> void:
	rrect(ci, r, 3, Color("3a2716"))
	var c := r.grow(-3)
	rrect(ci, c, 2, Color("6b4a2c").lightened(0.04 * (v % 3)))
	for i in range(1, 4):
		var y := c.position.y + c.size.y * i / 4.0
		ci.draw_line(Vector2(c.position.x, y), Vector2(c.end.x, y), Color("3a2716"), 1.0, true)
	ci.draw_line(c.position + Vector2(3, 3), c.end - Vector2(3, 3), Color("4a321c"), 4.0, true)
	ci.draw_rect(c, Color("2a1a0e"), false, 3.0)

static func rug(ci: CanvasItem, r: Rect2, v: int) -> void:
	var reds := [Color("6e1a17"), Color("2c3b5c"), Color("5c3a14")]
	var base: Color = reds[v % 3]
	rrect(ci, r, 4, base.darkened(0.35))
	rrect(ci, r.grow(-4), 3, base)
	ci.draw_rect(r.grow(-9), BRASS.darkened(0.15), false, 2.0, true)
	ci.draw_rect(r.grow(-14), Color(0, 0, 0, 0.25), false, 1.0, true)
	var c := r.get_center()
	var hx := r.size.x * 0.3; var hy := r.size.y * 0.32
	var dia := PackedVector2Array([c + Vector2(0, -hy), c + Vector2(hx, 0), c + Vector2(0, hy), c + Vector2(-hx, 0)])
	ci.draw_colored_polygon(dia, base.darkened(0.25))
	ci.draw_polyline(dia + PackedVector2Array([dia[0]]), BRASS, 2.0, true)
	var dia2 := PackedVector2Array([c + Vector2(0, -hy * 0.5), c + Vector2(hx * 0.5, 0), c + Vector2(0, hy * 0.5), c + Vector2(-hx * 0.5, 0)])
	ci.draw_colored_polygon(dia2, BRASS.darkened(0.45))
	ci.draw_polyline(dia2 + PackedVector2Array([dia2[0]]), BRASS.lightened(0.1), 1.2, true)
	# fringe
	for i in int(r.size.x / 6):
		var x := r.position.x + 4 + i * 6
		ci.draw_line(Vector2(x, r.position.y), Vector2(x, r.position.y - 4), CLOTH.darkened(0.3), 1.0, true)
		ci.draw_line(Vector2(x, r.end.y), Vector2(x, r.end.y + 4), CLOTH.darkened(0.3), 1.0, true)

## Candle flame: a teardrop pointing up (-y), base at `p`. `lean` bends the tip sideways, `s` scales it.
static func flame(ci: CanvasItem, p: Vector2, s: float, lean: float, t: float, calm := false) -> void:
	var fl := 0.0 if calm else (sin(t * 11.0) * 0.5 + sin(t * 17.3 + 1.0) * 0.3) * 0.07
	var h := 16.0 * s * (1.0 + fl)
	var w := 6.4 * s
	var layers := [[1.0, Color(1.0, 0.45, 0.12, 0.92)], [0.8, Color(1.0, 0.72, 0.28, 1.0)], [0.56, Color(1.0, 0.93, 0.72, 1.0)], [0.34, Color(1.0, 1.0, 0.95, 1.0)]]
	for L in layers:
		var k: float = L[0]
		ci.draw_colored_polygon(teardrop(p + Vector2(0, -h * (1.0 - k) * 0.12), w * k, h * k, lean * s * 4.0), L[1])
	ellipse(ci, p + Vector2(0, -w * 0.35), w * 0.42, w * 0.32, Color(0.40, 0.58, 1.0, 0.6))

## Teardrop outline: round bottom at `base`, tip `h` above it, tip displaced sideways by `lean`.
static func teardrop(base: Vector2, w: float, h: float, lean: float, n := 28) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in n:
		var tt := TAU * i / n
		var x := sin(tt) * pow(absf(sin(tt * 0.5)), 1.15) * w
		var y := -cos(tt) * h * 0.5          # tip at tt=0 (top), bottom at tt=PI
		var up := clampf((h * 0.5 - y) / h, 0.0, 1.0)    # 0 at bottom .. 1 at tip
		x += lean * (1.0 - up) * (1.0 - up) * 0.0 + lean * up * up
		pts.append(base + Vector2(x, y - h * 0.5 + w * 0.15))
	return pts

## Emissive things (flames, glows, drafts) live on a separate canvas layer that follows the camera,
## because CanvasModulate darkens every item on its own canvas, even unshaded ones. The node is moved
## there and a RemoteTransform2D keeps it glued to its owner; it is freed together with the owner.
static func to_fx(owner: Node2D, node: Node2D) -> void:
	var scene := owner.get_tree().current_scene if owner.is_inside_tree() else null
	var host: Node = scene.get_node_or_null("FxLayer/Fx") if scene else null
	if host == null:
		owner.add_child(node)
		return
	host.add_child(node)
	var rt := RemoteTransform2D.new()
	owner.add_child(rt)
	rt.remote_path = rt.get_path_to(node)
	owner.tree_exiting.connect(node.queue_free)

## Soft additive glow; draw on a node whose material is ADD + UNSHADED.
static func glow(ci: CanvasItem, tex: Texture2D, p: Vector2, r: float, col: Color) -> void:
	ci.draw_texture_rect(tex, Rect2(p - Vector2(r, r), Vector2(r, r) * 2.0), false, col)
