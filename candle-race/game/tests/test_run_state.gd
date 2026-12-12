extends "res://tests/test_case.gd"

const RunState = preload("res://scripts/core/run_state.gd")

func _run() -> RunState:
	return RunState.new()

func _steps(r: RunState, seconds: float, cupping := false, draft := 0.0) -> void:
	var t := 0.0
	while t < seconds - 0.0001:
		r.step(1.0 / 60.0, cupping, draft)
		t += 1.0 / 60.0

func test_starts_full_and_running() -> void:
	var r := _run()
	assert_near(r.flame, 1.0)
	assert_eq(r.wax_collected, 0)
	assert_false(r.over)
	assert_eq(r.meters(), 0)

func test_distance_accumulates_at_base_speed() -> void:
	var r := _run()
	_steps(r, 1.0)
	assert_near(r.distance, RunState.BASE_SPEED, 2.0)

func test_speed_ramps_with_distance_but_is_capped() -> void:
	var r := _run()
	r.distance = 1_000_000.0
	r.step(0.0, false, 0.0)
	assert_near(r.speed, RunState.MAX_SPEED)

func test_cupping_slows_runner() -> void:
	var a := _run(); var b := _run()
	_steps(a, 1.0, false); _steps(b, 1.0, true)
	assert_true(b.distance < a.distance * 0.7, "cupped run should be slower")

func test_draft_drains_flame_when_not_cupped() -> void:
	var r := _run()
	_steps(r, 0.5, false, 1.0)
	assert_true(r.flame < 0.6, "flame %f" % r.flame)

func test_cup_blocks_draft() -> void:
	var r := _run()
	_steps(r, 0.5, true, 1.0)
	assert_near(r.flame, 1.0)

func test_cup_stamina_runs_out_then_draft_hurts() -> void:
	var r := _run()
	_steps(r, RunState.CUP_SECONDS + 0.3, true, 0.0)
	assert_false(r.cup_ready(), "stamina should be exhausted")
	var f := r.flame
	_steps(r, 0.3, true, 1.0)
	assert_true(r.flame < f, "exhausted cup must not shield")

func test_exhausted_cup_needs_recharge_threshold() -> void:
	var r := _run()
	_steps(r, RunState.CUP_SECONDS + 0.3, true)
	_steps(r, 0.2, false)  # a little recharge is not enough
	assert_false(r.cup_ready())
	_steps(r, 3.0, false)
	assert_true(r.cup_ready())

func test_flame_out_ends_run() -> void:
	var r := _run()
	_steps(r, 5.0, false, 1.0)
	assert_true(r.over)
	assert_eq(r.end_reason, "flame")
	assert_near(r.flame, 0.0)

func test_no_progress_after_over() -> void:
	var r := _run()
	_steps(r, 5.0, false, 1.0)
	var d := r.distance
	_steps(r, 1.0)
	assert_near(r.distance, d)

func test_lighting_sconces_builds_chain_and_heals() -> void:
	var r := _run()
	r.flame = 0.4
	r.light_sconce(); r.light_sconce()
	assert_eq(r.chain, 2)
	assert_eq(r.sconces, 2)
	assert_true(r.flame > 0.8)
	r.miss_sconce()
	assert_eq(r.chain, 0)
	assert_eq(r.sconces, 2)

func test_bump_hurts_once_then_invulnerable() -> void:
	var r := _run()
	r.bump()
	var f := r.flame
	r.bump()
	assert_near(r.flame, f, 0.0001, "second bump inside i-frames")
	assert_true(f < 1.0)

func test_bump_can_end_run() -> void:
	var r := _run()
	r.flame = 0.1
	r.bump()
	assert_true(r.over)
	assert_eq(r.end_reason, "flame")

func test_relight_once_restores_and_protects() -> void:
	var r := _run()
	_steps(r, 5.0, false, 1.0)
	assert_true(r.can_relight())
	r.relight()
	assert_false(r.over)
	assert_true(r.flame >= 0.6)
	_steps(r, 1.0, false, 1.0)  # inside grace window
	assert_false(r.over)
	assert_false(r.can_relight(), "only once per run")

func test_meters_conversion() -> void:
	var r := _run()
	r.distance = RunState.DP_PER_METER * 12.6
	assert_eq(r.meters(), 12)


func test_run_is_endless_without_hazards() -> void:
	# Endless runner: nothing but the flame going out ends a run. No timer, no wax burn-out.
	var r := _run()
	_steps(r, 600.0)
	assert_false(r.over, "ended after 600 s with no hazards: %s" % r.end_reason)
	assert_true(r.meters() > 3000)

func test_collect_wax_counts_and_heals() -> void:
	var r := _run()
	r.flame = 0.5
	r.collect_wax(); r.collect_wax()
	assert_eq(r.wax_collected, 2)
	assert_near(r.flame, 0.5 + 2.0 * RunState.WAX_HEAL)

func test_speed_keeps_rising_after_the_early_ramp() -> void:
	var r := _run()
	r.distance = 400.0 * RunState.DP_PER_METER; r.step(0.0, false, 0.0)
	var s400 := r.speed
	r.distance = 1200.0 * RunState.DP_PER_METER; r.step(0.0, false, 0.0)
	var s1200 := r.speed
	assert_true(s1200 > s400 + 20.0, "late speed %f vs %f" % [s1200, s400])
	assert_true(s1200 <= RunState.MAX_SPEED)
