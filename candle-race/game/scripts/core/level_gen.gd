## Deterministic chunked level generator for Ember Noir (top-down).
## World y grows downward (Godot), the runner moves toward -y. Chunk i spans y in [-(i+1)*H, -i*H].
## Layout per chunk: 4 furniture rows with 4 open "zones" between them. Zones hold sconces,
## drafts, rugs and wax, so a sconce's approach and a draft's band never collide with furniture.
extends RefCounted

const CHUNK_H := 900.0
const FIELD_L := 34.0
const FIELD_R := 356.0
const MIN_GAP := 96.0          # free width the runner always gets on every row
const MIN_ROW_GAP := 110.0     # vertical space between furniture rows
const SCONCE_REACH := 74.0     # how close to the wall you must pass to light a sconce
const ROWS := [150.0, 375.0, 600.0, 825.0]   # local u of furniture rows (from chunk bottom)
const ZONES := [57.0, 262.0, 487.0, 712.0]   # local u of open zones
const DRAFT_H := 56.0
const TELEGRAPH := 0.6
const RAMP := 0.15

static func difficulty(i: int) -> float:
	return clampf(float(i) / 30.0, 0.0, 1.0)

## Endless tail: keeps rising after difficulty() tops out (chunk 30 -> 90), so runs always end eventually.
static func late(i: int) -> float:
	return clampf(float(i - 30) / 60.0, 0.0, 1.0)

static func _y(i: int, u: float) -> float:
	return -(float(i) * CHUNK_H + u)

static func chunk(seed: int, i: int) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([seed, i, "ember"])
	var d := difficulty(i)
	var lt := late(i)
	var out: Array = []

	# --- furniture rows ---
	for r in ROWS.size():
		if i == 0 and r == 0: continue          # start area stays open
		var y := _y(i, ROWS[r])
		_row(rng, d, y, out)

	# --- zones: sconces, drafts, rugs ---
	var zones := [0, 1, 2, 3]
	if i == 0: zones = [1, 2, 3]                 # zone 0 of chunk 0 is the start
	_shuffle(rng, zones)
	var n_drafts := 0
	if i > 0:
		var expected := 0.4 + 1.6 * d + 0.9 * lt  # ~0.4 early, ~2 at chunk 30, ~2.9 at chunk 90+
		n_drafts = int(expected) + (1 if rng.randf() < expected - floorf(expected) else 0)
		n_drafts = mini(n_drafts, 3)
	var n_sconces := 2 if n_drafts < 3 else 1
	var side := -1 if rng.randf() < 0.5 else 1
	var placed_sconces := 0
	for z in zones:
		var y := _y(i, ZONES[z])
		if placed_sconces < n_sconces:
			out.append({"type": "sconce", "side": side, "y": y})
			side = -side
			placed_sconces += 1
			if rng.randf() < 0.5: out.append(_wax(rng, y, FIELD_L + 120.0, FIELD_R - 120.0))
		elif n_drafts > 0:
			n_drafts -= 1
			out.append(_draft(rng, d, lt, y))
		else:
			out.append({"type": "prop", "kind": "rug", "solid": false, "v": rng.randi_range(0, 2),
				"rect": Rect2(FIELD_L + 40.0, y - 60.0, FIELD_R - FIELD_L - 80.0, 120.0)})
			out.append(_wax(rng, y, FIELD_L + 40.0, FIELD_R - 40.0))
	return out

static func _wax(rng: RandomNumberGenerator, y: float, x0: float, x1: float) -> Dictionary:
	return {"type": "wax", "x": rng.randf_range(x0, x1), "y": y + rng.randf_range(-20.0, 20.0)}

static func _draft(rng: RandomNumberGenerator, d: float, lt: float, y: float) -> Dictionary:
	var full := d > 0.5 and rng.randf() < 0.25 + 0.35 * lt
	var period := rng.randf_range(2.6, 3.4) - 0.4 * d - 0.3 * lt
	return {"type": "draft", "y": y, "h": DRAFT_H, "side": -1 if rng.randf() < 0.5 else 1,
		"len": 1.0 if full else rng.randf_range(0.55, 0.62 + 0.18 * d),
		"period": period, "on": clampf(rng.randf_range(1.0, 1.3) + 0.4 * d + 0.25 * lt, 0.8, period - TELEGRAPH - 0.3),
		"phase": rng.randf() * period}

static func _prop(kind: String) -> Vector2:
	match kind:
		"table": return Vector2(132, 76)
		"long_table": return Vector2(168, 64)
		"trunk": return Vector2(74, 46)
		"chair": return Vector2(40, 40)
		"crate": return Vector2(50, 50)
	return Vector2(60, 60)

static func _row(rng: RandomNumberGenerator, d: float, y: float, out: Array) -> void:
	var W := FIELD_R - FIELD_L
	var two := rng.randf() < 0.3 + 0.5 * d
	var gap := lerpf(MIN_GAP + 70.0, MIN_GAP + 8.0, d) + rng.randf_range(0.0, 16.0)
	if not two:
		var kind: String = ["table", "long_table", "trunk"][rng.randi_range(0, 2)]
		var s := _prop(kind)
		gap = minf(gap, W - s.x)
		# keep at least one side open by `gap`
		var x: float
		if rng.randf() < 0.5:
			x = rng.randf_range(FIELD_L + gap, FIELD_R - s.x)
		else:
			x = rng.randf_range(FIELD_L, FIELD_R - s.x - gap)
		out.append({"type": "prop", "kind": kind, "solid": true, "v": rng.randi_range(0, 3),
			"rect": Rect2(x, y - s.y * 0.5, s.x, s.y)})
		return
	# two props with one gap between them
	var kinds := ["trunk", "chair", "crate", "table"]
	var a: String = kinds[rng.randi_range(0, 3)]
	var b: String = kinds[rng.randi_range(0, 2)]
	var sa := _prop(a); var sb := _prop(b)
	if sa.x + sb.x + gap > W:
		b = "chair"; sb = _prop(b)
	if sa.x + sb.x + gap > W: gap = W - sa.x - sb.x
	var slack := W - sa.x - sb.x - gap
	var xa := FIELD_L + rng.randf() * slack * 0.5
	var xb := xa + sa.x + gap + rng.randf() * (FIELD_R - sb.x - (xa + sa.x + gap))
	out.append({"type": "prop", "kind": a, "solid": true, "v": rng.randi_range(0, 3), "rect": Rect2(xa, y - sa.y * 0.5, sa.x, sa.y)})
	out.append({"type": "prop", "kind": b, "solid": true, "v": rng.randi_range(0, 3), "rect": Rect2(xb, y - sb.y * 0.5, sb.x, sb.y)})

static func _shuffle(rng: RandomNumberGenerator, a: Array) -> void:
	for k in range(a.size() - 1, 0, -1):
		var j := rng.randi_range(0, k)
		var t = a[k]; a[k] = a[j]; a[j] = t

## 0..1 gust strength at time t (eases in/out over RAMP seconds).
static func draft_strength(dr: Dictionary, t: float) -> float:
	var p: float = dr.period
	var local := fposmod(t + float(dr.phase), p)
	var start: float = p - float(dr.on)
	if local < start: return 0.0
	return clampf((local - start) / RAMP, 0.0, 1.0) * clampf((p - local) / RAMP, 0.0, 1.0)

## 0..1 warning that a gust is coming (rises during the TELEGRAPH seconds before it).
static func draft_telegraph(dr: Dictionary, t: float) -> float:
	var p: float = dr.period
	var local := fposmod(t + float(dr.phase), p)
	var start: float = p - float(dr.on)
	if local >= start or local < start - TELEGRAPH: return 0.0
	return (local - (start - TELEGRAPH)) / TELEGRAPH

## Horizontal span [x0, x1] a draft covers.
static func draft_span(dr: Dictionary) -> Vector2:
	var w := (FIELD_R - FIELD_L) * float(dr.len)
	return Vector2(FIELD_L, FIELD_L + w) if dr.side < 0 else Vector2(FIELD_R - w, FIELD_R)
