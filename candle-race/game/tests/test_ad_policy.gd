extends "res://tests/test_case.gd"

const P = preload("res://scripts/core/ad_policy.gd")

func test_no_interstitial_in_first_session() -> void:
	var p := P.new()
	p.session_index = 1
	for i in 10: p.on_run_finished(1000.0 + i * 600.0)
	assert_false(p.should_show_interstitial(9999.0))

func test_interstitial_frequency_cap() -> void:
	var p := P.new()
	p.session_index = 3
	p.on_run_finished(100.0)
	assert_false(p.should_show_interstitial(100.0), "not after 1 run")
	p.on_run_finished(200.0); p.on_run_finished(300.0)
	assert_true(p.should_show_interstitial(300.0))
	p.on_interstitial_shown(300.0)
	p.on_run_finished(400.0); p.on_run_finished(450.0); p.on_run_finished(470.0)
	assert_false(p.should_show_interstitial(470.0), "min seconds between")
	assert_true(p.should_show_interstitial(300.0 + P.MIN_SECONDS_BETWEEN + 1.0))

func test_rewarded_view_suppresses_next_interstitial() -> void:
	var p := P.new()
	p.session_index = 2
	for i in 3: p.on_run_finished(100.0 * i)
	p.on_rewarded_shown(300.0)
	assert_false(p.should_show_interstitial(301.0))

func test_ads_off_when_removed_or_kids() -> void:
	var p := P.new()
	p.session_index = 5
	for i in 5: p.on_run_finished(1000.0 * i)
	p.personalized_allowed = false
	assert_true(p.should_show_interstitial(9000.0), "non-personalised ads still allowed")
	p.interstitials_enabled = false
	assert_false(p.should_show_interstitial(9000.0))
