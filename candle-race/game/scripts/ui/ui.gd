## Design tokens + small builders, mirroring design/src/tokens.css so every screen uses the same values.
class_name UI
extends RefCounted

# colour
const SOOT := Color("0d0a08")
const WAX := Color("f6ecdf")
const WAX_64 := Color(0.965, 0.925, 0.875, 0.64)
const WAX_48 := Color(0.965, 0.925, 0.875, 0.48)
const WAX_12 := Color(0.965, 0.925, 0.875, 0.12)
const WAX_08 := Color(0.965, 0.925, 0.875, 0.08)
const EMBER := Color("ff8a3d")
const GOLD := Color("ffc46b")
const REWARD_INK := Color("2a1203")
const DRAFT := Color("cfe6ff")
const GHOST := Color("7fd6ff")
const CARD := Color(0.09, 0.07, 0.06, 0.78)

# layout (dp)
const M := 20.0          # screen margin
const TOUCH := 48.0

static var _fonts := {}

static func font(name: String) -> FontFile:
	if not _fonts.has(name):
		_fonts[name] = load("res://fonts/%s.woff2" % name)
	return _fonts[name]

static func label(text: String, size: int, color := WAX, f := "Inter-600", align := HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var l := Label.new()
	l.text = text
	l.horizontal_alignment = align
	l.add_theme_font_override("font", font(f))
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

## Small caps label: 12 dp, +6% tracking (approximated with spacing).
static func caps(text: String, color := WAX_64, size := 12) -> Label:
	var l := label(text.to_upper(), size, color, "Inter-600")
	var fv := FontVariation.new()
	fv.base_font = font("Inter-600")
	fv.spacing_glyph = 1
	l.add_theme_font_override("font", fv)
	return l

static func box(bg: Color, radius := 16.0, border := Color(0, 0, 0, 0), bw := 0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.set_corner_radius_all(int(radius))
	s.corner_detail = 12
	s.anti_aliasing = true
	if bw > 0:
		s.border_color = border
		s.set_border_width_all(bw)
	return s

static func panel(bg := CARD, radius := 20.0) -> PanelContainer:
	var p := PanelContainer.new()
	var s := box(bg, radius, WAX_08, 1)
	p.add_theme_stylebox_override("panel", s)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p

## Big button: tonal (dark) or primary.
static func button(text: String, kind := "tonal", height := 56.0) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(0, height)
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_override("font", font("Inter-700"))
	b.add_theme_font_size_override("font_size", 17)
	var n: StyleBoxFlat; var h: StyleBoxFlat; var p: StyleBoxFlat
	match kind:
		"ghost":
			n = box(Color(0, 0, 0, 0), 14); h = box(WAX_08, 14); p = box(WAX_12, 14)
			b.add_theme_color_override("font_color", WAX_64)
			b.add_theme_font_override("font", font("Inter-600"))
			b.add_theme_font_size_override("font_size", 15)
		_:
			n = box(Color(0.965, 0.925, 0.875, 0.07), 16, WAX_12, 1)
			h = box(Color(0.965, 0.925, 0.875, 0.11), 16, WAX_12, 1)
			p = box(Color(0.965, 0.925, 0.875, 0.15), 16, WAX_12, 1)
			b.add_theme_color_override("font_color", WAX)
	for st in ["normal", "focus"]: b.add_theme_stylebox_override(st, n)
	b.add_theme_stylebox_override("hover", h)
	b.add_theme_stylebox_override("pressed", p)
	b.add_theme_stylebox_override("disabled", box(Color(1, 1, 1, 0.03), 16))
	b.add_theme_color_override("font_hover_color", WAX)
	b.add_theme_color_override("font_pressed_color", WAX)
	b.add_theme_color_override("font_disabled_color", WAX_48)
	return b

## Vertical-gradient texture (used for reward button and scrims).
static func vgradient(top: Color, bottom: Color, w := 4, h := 64) -> GradientTexture2D:
	var g := Gradient.new()
	g.set_color(0, top); g.set_color(1, bottom)
	var t := GradientTexture2D.new()
	t.gradient = g; t.width = w; t.height = h
	t.fill_from = Vector2(0, 0); t.fill_to = Vector2(0, 1)
	return t

## Light cookie with a soft physically-ish falloff (bright core, long gentle tail).
static func light_texture(size := 256) -> GradientTexture2D:
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.12, 0.35, 0.65, 1.0])
	g.colors = PackedColorArray([Color(1, 1, 1), Color(0.92, 0.92, 0.92), Color(0.55, 0.55, 0.55), Color(0.18, 0.18, 0.18), Color(0, 0, 0)])
	var t := GradientTexture2D.new()
	t.gradient = g; t.width = size; t.height = size
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5); t.fill_to = Vector2(1.0, 0.5)
	return t

static func radial_texture(size := 256, inner := Color(1, 1, 1, 1), outer := Color(1, 1, 1, 0), falloff := [0.0, 1.0]) -> GradientTexture2D:
	var g := Gradient.new()
	g.offsets = PackedFloat32Array(falloff)
	g.colors = PackedColorArray([inner, outer])
	var t := GradientTexture2D.new()
	t.gradient = g; t.width = size; t.height = size
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5); t.fill_to = Vector2(1.0, 0.5)
	return t

static func haptic(ms := 20) -> void:
	if Save.data.haptics: Input.vibrate_handheld(ms)
