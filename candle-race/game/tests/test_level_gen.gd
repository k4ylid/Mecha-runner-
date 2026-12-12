extends "res://tests/test_case.gd"

const Gen = preload("res://scripts/core/level_gen.gd")

func _of(ents: Array, type: String) -> Array:
	return ents.filter(func(e): return e.type == type)

func test_deterministic_for_seed_and_chunk() -> void:
	var a := Gen.chunk(1234, 5)
	var b := Gen.chunk(1234, 5)
	assert_eq(var_to_str(a), var_to_str(b))
	var c := Gen.chunk(1235, 5)
	assert_true(var_to_str(a) != var_to_str(c), "different seed should differ")

func test_entities_stay_inside_their_chunk_and_field() -> void:
	for seed in [1, 7, 99]:
		for i in 30:
			var top := -float(i + 1) * Gen.CHUNK_H
			var bottom := -float(i) * Gen.CHUNK_H
			for e in Gen.chunk(seed, i):
				var y: float = e.rect.position.y if e.has("rect") else e.y
				assert_between(y, top, bottom, "%s chunk %d" % [e.type, i])
				if e.has("rect"):
					assert_true(e.rect.position.x >= Gen.FIELD_L - 0.01 and e.rect.end.x <= Gen.FIELD_R + 0.01, "prop inside field")

func test_props_never_overlap() -> void:
	for seed in [3, 42, 2024]:
		for i in 40:
			var props := _of(Gen.chunk(seed, i), "prop").filter(func(p): return p.solid)
			for a in props.size():
				for b in range(a + 1, props.size()):
					assert_false(props[a].rect.grow(2).intersects(props[b].rect), "overlap seed %d chunk %d" % [seed, i])

func test_always_a_wide_enough_gap_on_every_row() -> void:
	# For every horizontal scanline, the free space between solid props and walls must include a gap the runner fits through.
	for seed in [5, 11, 77, 31337]:
		for i in 40:
			var props := _of(Gen.chunk(seed, i), "prop").filter(func(p): return p.solid)
			var y := -float(i + 1) * Gen.CHUNK_H
			while y < -float(i) * Gen.CHUNK_H:
				var spans := []
				for p in props:
					if y >= p.rect.position.y and y <= p.rect.end.y: spans.append([p.rect.position.x, p.rect.end.x])
				spans.sort_custom(func(a, b): return a[0] < b[0])
				var best := 0.0; var x := Gen.FIELD_L
				for s in spans:
					best = maxf(best, s[0] - x); x = maxf(x, s[1])
				best = maxf(best, Gen.FIELD_R - x)
				assert_true(best >= Gen.MIN_GAP, "seed %d chunk %d y %d gap %d" % [seed, i, y, best])
				y += 8.0

func test_rows_are_spaced_so_runner_can_weave() -> void:
	for seed in [8, 19]:
		for i in 30:
			var props := _of(Gen.chunk(seed, i), "prop").filter(func(p): return p.solid)
			for a in props.size():
				for b in range(a + 1, props.size()):
					var pa: Rect2 = props[a].rect; var pb: Rect2 = props[b].rect
					var vgap := maxf(pb.position.y - pa.end.y, pa.position.y - pb.end.y)
					if vgap >= 0 and vgap < Gen.MIN_ROW_GAP:
						# rows this close must not form a wall: they must leave a shared gap
						assert_true(pa.end.x <= pb.position.x - Gen.MIN_GAP or pb.end.x <= pa.position.x - Gen.MIN_GAP or vgap < 0, "seed %d chunk %d tight rows" % [seed, i])

func test_first_chunk_is_a_safe_intro() -> void:
	var c := Gen.chunk(1, 0)
	assert_eq(_of(c, "draft").size(), 0)
	assert_true(_of(c, "sconce").size() >= 1, "teach sconces first")

func test_difficulty_grows() -> void:
	var early := 0; var late := 0
	for seed in 20:
		for i in range(1, 6): early += _of(Gen.chunk(seed, i), "draft").size()
		for i in range(30, 35): late += _of(Gen.chunk(seed, i), "draft").size()
	assert_true(late > early, "late %d early %d" % [late, early])

func test_every_chunk_has_sconces_on_walls() -> void:
	for i in range(1, 20):
		var s := _of(Gen.chunk(9, i), "sconce")
		assert_true(s.size() >= 2)
		for e in s: assert_true(e.side == -1 or e.side == 1)

func test_sconce_approach_is_clear() -> void:
	# The wall strip next to each sconce must be free of solid props, or it can't be lit.
	for seed in [2, 13, 64]:
		for i in 30:
			var ents := Gen.chunk(seed, i)
			for s in _of(ents, "sconce"):
				var x0 := Gen.FIELD_L if s.side < 0 else Gen.FIELD_R - Gen.SCONCE_REACH
				var zone := Rect2(x0, s.y - 50.0, Gen.SCONCE_REACH, 100.0)
				for p in _of(ents, "prop").filter(func(p): return p.solid):
					assert_false(zone.intersects(p.rect), "seed %d chunk %d sconce blocked" % [seed, i])

func test_wax_drops_not_inside_props() -> void:
	for seed in [4, 40]:
		for i in 30:
			var ents := Gen.chunk(seed, i)
			for w in _of(ents, "wax"):
				for p in _of(ents, "prop").filter(func(p): return p.solid):
					assert_false(p.rect.grow(12).has_point(Vector2(w.x, w.y)), "wax in prop")

func test_draft_cycle_has_telegraph_before_active() -> void:
	var d := {"period": 3.0, "on": 1.4, "phase": 0.0}
	# active window is [period - on, period); telegraph immediately before
	assert_near(Gen.draft_strength(d, 0.1), 0.0)
	assert_true(Gen.draft_telegraph(d, 3.0 - 1.4 - 0.3) > 0.0, "telegraph before gust")
	assert_true(Gen.draft_strength(d, 3.0 - 0.7) > 0.9, "full strength mid gust")
	assert_near(Gen.draft_telegraph(d, 3.0 - 0.7), 0.0, 0.0001, "no telegraph while active")

func test_draft_bands_dont_sit_on_sconces() -> void:
	for seed in [6, 60]:
		for i in range(1, 30):
			var ents := Gen.chunk(seed, i)
			for d in _of(ents, "draft"):
				for s in _of(ents, "sconce"):
					assert_true(absf(d.y - s.y) > d.h * 0.5 + 40.0, "draft on sconce")

func test_difficulty_keeps_growing_past_chunk_30() -> void:
	# Endless: the curve must not flatten at chunk 30, or a good player never fails.
	var mid := 0; var late := 0; var mid_full := 0; var late_full := 0
	for seed in 30:
		for i in range(30, 36):
			var d := _of(Gen.chunk(seed, i), "draft"); mid += d.size()
			mid_full += d.filter(func(x): return x.len >= 1.0).size()
		for i in range(90, 96):
			var d := _of(Gen.chunk(seed, i), "draft"); late += d.size()
			late_full += d.filter(func(x): return x.len >= 1.0).size()
	assert_true(late > mid, "late %d mid %d" % [late, mid])
	assert_true(late_full > mid_full, "full-width late %d mid %d" % [late_full, mid_full])

func test_late_chunks_still_have_a_sconce() -> void:
	for seed in 10:
		for i in range(100, 110):
			assert_true(_of(Gen.chunk(seed, i), "sconce").size() >= 1)
