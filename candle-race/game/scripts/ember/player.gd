## The runner, seen from above: hooded teal cloak, candle held forward in the right hand.
## Cupping closes the left hand around the flame and dims the light.
extends Node2D

const CANDLE := Vector2(11, -24)       # candle position relative to the body centre

var t := 0.0
var cup := 0.0            # 0 open .. 1 fully cupped (animated)
var cupping := false
var flame := 1.0          # run flame health 0..1
var stamina := 1.0
var hurt := 0.0           # flashes after a bump
var lean := 0.0           # flame lean from movement/draft
var steer_v := 0.0
var calm := false         # reduce-flicker setting
var dead := false
var ring_a := 0.0

var light: PointLight2D
var fx: Node2D
var glow: Node2D
var _glow_tex: Texture2D

func _ready() -> void:
	_glow_tex = UI.radial_texture(128, Color(1, 1, 1, 1), Color(1, 1, 1, 0), [0.0, 1.0])
	light = PointLight2D.new()
	light.texture = UI.light_texture()
	light.color = Color(1.0, 0.68, 0.40)
	light.energy = 1.6
	light.texture_scale = 2.0
	light.shadow_enabled = true
	light.shadow_filter = PointLight2D.SHADOW_FILTER_PCF13
	light.shadow_filter_smooth = 4.0
	light.shadow_color = Color(0, 0, 0, 0.72)
	light.position = CANDLE
	add_child(light)
	glow = _Layer.new(self, "_draw_glow")
	glow.material = _mat(CanvasItemMaterial.BLEND_MODE_ADD)
	EmberArt.to_fx(self, glow)
	fx = _Layer.new(self, "_draw_fx")
	fx.material = _mat(CanvasItemMaterial.BLEND_MODE_MIX)
	EmberArt.to_fx(self, fx)

static func _mat(blend: int) -> CanvasItemMaterial:
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	m.blend_mode = blend
	return m

func _process(dt: float) -> void:
	t += dt
	cup = move_toward(cup, 1.0 if cupping else 0.0, dt * 7.0)
	hurt = maxf(0.0, hurt - dt)
	lean = lerpf(lean, clampf(-steer_v * 0.012, -1.4, 1.4), 1.0 - exp(-dt * 8.0))
	var fast := 0.0 if calm else (sin(t * 9.1) * 0.5 + sin(t * 13.7 + 2.0) * 0.5) * 0.035
	var slow := sin(t * 2.1) * 0.05
	var alive := 0.0 if dead else (0.35 + 0.65 * flame)
	light.energy = (1.6 + fast + slow) * alive * (1.0 - 0.35 * cup)
	light.texture_scale = (1.55 + 0.55 * flame) * (1.0 - 0.18 * cup) / scale.x
	ring_a = move_toward(ring_a, 1.0 if (cupping or stamina < 0.98) else 0.0, dt * 4.0)
	queue_redraw(); fx.queue_redraw(); glow.queue_redraw()

func _draw() -> void:
	var bob := sin(t * 10.0) * 1.0
	var sway := sin(t * 5.0) * 3.5
	# contact shadow
	EmberArt.ellipse(self, Vector2(1, 8), 20, 16, Color(0, 0, 0, 0.38))
	# cloak: flares out behind (down-screen) and sways with each stride
	var cloak := PackedVector2Array([Vector2(-14, -4), Vector2(-8, -9), Vector2(8, -9), Vector2(14, -4), Vector2(16, 8),
		Vector2(11 + sway * 0.5, 22), Vector2(3 + sway, 29), Vector2(-5 + sway, 28), Vector2(-12 + sway * 0.5, 20), Vector2(-16, 8)])
	var cc := PackedColorArray()
	for q in cloak: cc.append(EmberArt.CLOAK.lerp(EmberArt.CLOAK_D, clampf((q.y + 9.0) / 36.0, 0.0, 1.0) * 0.9))
	draw_polygon(cloak, cc)
	for fx_ in [-7.0, 0.0, 7.0]:
		draw_line(Vector2(fx_ * 0.8, 4), Vector2(fx_ + sway * 0.8, 24), Color(0.07, 0.12, 0.15, 0.55), 1.3, true)
	# warm rim on the candle side of the cloak
	draw_polyline(PackedVector2Array([Vector2(8, -9), Vector2(14, -4), Vector2(16, 8)]), Color(1.0, 0.72, 0.45, 0.55), 1.4, true)
	# right arm (sleeve) reaching forward to the candle
	var hand := CANDLE + Vector2(0, 7)
	draw_line(Vector2(10, -4), hand, EmberArt.CLOAK_D, 7.5, true)
	draw_line(Vector2(10, -4), hand, EmberArt.CLOAK, 5.0, true)
	draw_circle(hand, 3.4, Color("b98d6b"), true, -1.0, true)
	# left arm: at the side, or forward to cup the flame
	var lh := Vector2(-12, 6).lerp(CANDLE + Vector2(-7, 1), cup)
	draw_line(Vector2(-10, -4), lh, EmberArt.CLOAK_D, 7.5, true)
	draw_line(Vector2(-10, -4), lh, EmberArt.CLOAK, 5.0, true)
	# hood seen from above: an oval with a point at the back and a dark opening at the front
	var hc := Vector2(0, -2 + bob * 0.2)
	var hood := PackedVector2Array()
	for i in 24:
		var a := TAU * i / 24.0
		var q := Vector2(sin(a) * 9.5, -cos(a) * 10.5)
		if q.y > 0.0: q.y *= 1.0 + 0.45 * (q.y / 10.5) * (1.0 - absf(q.x) / 9.5)   # point toward the back
		hood.append(hc + q)
	var hcol := PackedColorArray()
	for q in hood: hcol.append(EmberArt.CLOAK.lerp(EmberArt.CLOAK_D, clampf((q.y - hc.y + 10.0) / 26.0 + (0.0 if q.x > 0 else 0.15), 0.0, 1.0)))
	draw_polygon(hood, hcol)
	EmberArt.ellipse(self, hc + Vector2(0.5, -6.5), 5.5, 3.0, Color(0.03, 0.04, 0.05, 0.85))          # opening (face is turned away)
	draw_arc(hc, 9.8, -PI * 0.55, PI * 0.05, 14, Color(1.0, 0.75, 0.5, 0.6), 1.3, true)              # candle rim light
	# candle dish + candle (lit by the scene; flame itself is on the fx layer)
	EmberArt.ellipse(self, CANDLE + Vector2(0, 4), 7, 5.2, EmberArt.BRASS.darkened(0.35))
	EmberArt.ellipse(self, CANDLE + Vector2(0, 3.5), 5.6, 4, EmberArt.BRASS)
	EmberArt.ellipse(self, CANDLE + Vector2(0, 1), 3.4, 3.4, EmberArt.CLOTH)

func _draw_glow(ci: CanvasItem) -> void:
	if dead: return
	var a := (0.3 + 0.7 * flame) * (1.0 - 0.5 * cup)
	EmberArt.glow(ci, _glow_tex, CANDLE + Vector2(0, -6), 46.0, Color(1.0, 0.55, 0.2, 0.55 * a))
	EmberArt.glow(ci, _glow_tex, CANDLE + Vector2(0, -7), 13.0, Color(1.0, 0.8, 0.45, 0.45 * a))
	if hurt > 0.0:
		EmberArt.glow(ci, _glow_tex, Vector2.ZERO, 40.0, Color(0.6, 0.8, 1.0, hurt * 0.6))

func _draw_fx(ci: CanvasItem) -> void:
	if not dead:
		var s := 0.55 + 0.45 * flame
		EmberArt.flame(ci, CANDLE + Vector2(0, -1), s * (1.0 - 0.25 * cup), lean, t, calm)
	# cupped hand in front of the flame
	if cup > 0.01:
		var c := CANDLE + Vector2(-2, -6)
		var a := cup
		ci.draw_arc(c, 8.5, PI * 0.55, PI * 1.55, 16, Color(0.30, 0.20, 0.15, a), 5.0, true)
		ci.draw_arc(c, 8.5, PI * 0.75, PI * 1.45, 12, Color(1.0, 0.65, 0.4, 0.55 * a), 1.3, true)
	# cup stamina ring (only while it matters)
	if ring_a > 0.01:
		var col := Color(1, 0.8, 0.45, 0.6 * ring_a) if stamina > 0.35 else Color(1, 0.45, 0.3, 0.9 * ring_a)
		ci.draw_arc(Vector2(0, -6), 25, -PI / 2, -PI / 2 + TAU * stamina, 48, col, 1.6, true)
		ci.draw_arc(Vector2(0, -6), 25, -PI / 2 + TAU * stamina, -PI / 2 + TAU, 48, Color(1, 1, 1, 0.10 * ring_a), 1.4, true)

## A child canvas layer that forwards _draw to a method on the owner.
class _Layer extends Node2D:
	var _o: Object
	var _m: String
	func _init(o: Object, m: String) -> void:
		_o = o; _m = m
	func _draw() -> void:
		_o.call(_m, self)
