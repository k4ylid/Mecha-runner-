extends "res://tests/test_case.gd"

const Cup = preload("res://scripts/core/cup_gesture.gd")

func test_not_cupping_without_touch() -> void:
	var c := Cup.new()
	c.update(false, Vector2.ZERO, 1.0)
	assert_false(c.cupping)

func test_holding_still_cups_after_delay() -> void:
	var c := Cup.new()
	c.update(true, Vector2(100, 100), 0.0)
	assert_false(c.cupping, "not instantly: the touch may be a steer")
	c.update(true, Vector2(102, 101), Cup.HOLD_DELAY + 0.01)
	assert_true(c.cupping)

func test_dragging_does_not_cup() -> void:
	var c := Cup.new()
	var t := 0.0
	for i in 40:
		c.update(true, Vector2(100 + i * 4, 100), t)
		t += 1.0 / 60.0
	assert_false(c.cupping)

func test_moving_while_cupped_uncups_and_release_uncups() -> void:
	var c := Cup.new()
	c.update(true, Vector2(100, 100), 0.0)
	c.update(true, Vector2(100, 100), 0.5)
	assert_true(c.cupping)
	c.update(true, Vector2(140, 100), 0.52)
	assert_false(c.cupping, "dragging opens the hands")
	c.update(false, Vector2(140, 100), 0.6)
	assert_false(c.cupping)

func test_resting_thumb_after_a_drag_never_cups() -> void:
	# The common case: steer, then leave the thumb resting. That must not slow the runner.
	var c := Cup.new()
	c.update(true, Vector2(100, 100), 0.0)
	c.update(true, Vector2(150, 100), 0.05)
	for i in 60:
		c.update(true, Vector2(150, 100), 0.1 + i / 60.0)
	assert_false(c.cupping, "a steering touch stays a steering touch until lifted")

func test_new_press_after_a_drag_can_cup() -> void:
	var c := Cup.new()
	c.update(true, Vector2(100, 100), 0.0)
	c.update(true, Vector2(150, 100), 0.05)
	c.update(false, Vector2(150, 100), 0.1)
	c.update(true, Vector2(150, 100), 0.2)
	c.update(true, Vector2(151, 100), 0.2 + Cup.HOLD_DELAY + 0.01)
	assert_true(c.cupping)

func test_steer_delta_reports_horizontal_motion_only_while_pressed() -> void:
	var c := Cup.new()
	c.update(true, Vector2(100, 100), 0.0)
	assert_near(c.steer_dx, 0.0, 0.0001, "first touch never jumps")
	c.update(true, Vector2(130, 160), 0.02)
	assert_near(c.steer_dx, 30.0)
	c.update(false, Vector2(200, 160), 0.04)
	assert_near(c.steer_dx, 0.0)
	c.update(true, Vector2(10, 10), 0.06)
	assert_near(c.steer_dx, 0.0, 0.0001, "new touch never jumps")
