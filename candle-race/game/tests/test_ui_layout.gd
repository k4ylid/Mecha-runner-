## Layout regressions: overlays built in code must fill the screen, and nothing may overlap the AD chip.
extends "res://tests/test_case.gd"

const ResultsScript = preload("res://scripts/ui/results.gd")
const HudScript = preload("res://scripts/ui/hud.gd")

func _results(reward_t1: String) -> Control:
	var layer := CanvasLayer.new()
	tree.root.add_child(layer)
	var r: Control = ResultsScript.new()
	layer.add_child(r)
	r.open({"chip": "Ember Noir", "title": "The flame went out", "sub": "A draft caught you at 412 m",
		"stats": [["412 m", "Distance"], ["9", "Sconces"], ["530 m", "Best"]], "prog": ["Manor Ghost Run unlocks", "84 / 120", 0.7],
		"reward": {"kind": "relight", "t1": reward_t1, "t2": "Short video · once per run", "enabled": true}, "second": "Run again", "banner": true})
	return r

func _frames(n := 3) -> void:
	for i in n: await tree.process_frame

func test_results_overlay_fills_viewport() -> void:
	var r := _results("Relight & keep running")
	await _frames()
	var vp := tree.root.get_visible_rect().size
	assert_true(r.size.x >= vp.x - 0.5 and r.size.y >= vp.y - 0.5, "results root %s vs viewport %s" % [r.size, vp])
	var dim: Control = r.get_child(0)
	assert_true(dim.size.x >= vp.x - 0.5 and dim.size.y >= vp.y - 0.5, "dim %s" % dim.size)
	r.get_parent().queue_free()

func test_reward_text_never_overlaps_ad_chip() -> void:
	var r := _results("Relight & keep running and running")   # deliberately too long
	await _frames()
	var b: Button = r.reward_btn
	var chip: Control = b.get_child(b.get_child_count() - 1)
	var row: Control = b.get_child(1)
	assert_true(row.get_global_rect().end.x <= chip.get_global_rect().position.x - 4.0, "text row %s chip %s" % [row.get_global_rect(), chip.get_global_rect()])
	r.get_parent().queue_free()

func test_banner_sits_below_last_control() -> void:
	var r := _results("Relight & keep running")
	await _frames()
	var banner: Control = r.get_child(r.get_child_count() - 1)
	var col: Control = r.get_child(2)
	var last: Control = col.get_child(col.get_child_count() - 1)
	assert_true(banner.size.y > 40.0, "banner has height")
	assert_true(banner.get_global_rect().position.y - last.get_global_rect().end.y >= 60.0, "banner >= 60 dp below the last control (gap %.1f, last end %.1f, vp %s)" % [banner.get_global_rect().position.y - last.get_global_rect().end.y, last.get_global_rect().end.y, tree.root.get_visible_rect().size])
	r.get_parent().queue_free()

func test_hud_fills_viewport_and_hint_is_on_screen() -> void:
	var layer := CanvasLayer.new()
	tree.root.add_child(layer)
	var h: Control = HudScript.new()
	layer.add_child(h)
	h.show_hint([["Drag", "Steer"], ["Press & hold", "Cup the flame"]])
	await _frames(4)
	var vp := tree.root.get_visible_rect()
	assert_true(h.size.y >= vp.size.y - 0.5, "hud size %s" % h.size)
	assert_true(h.hint != null and vp.encloses(h.hint.get_global_rect()), "hint %s inside %s" % [h.hint.get_global_rect() if h.hint else Rect2(), vp])
	assert_true(h.hint.get_global_rect().end.y <= vp.size.y - 24.0, "hint clear of the bottom edge")
	layer.queue_free()
