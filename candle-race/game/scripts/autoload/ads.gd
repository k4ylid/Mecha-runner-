## Autoload "Ads": one place for every ad decision.
## Provider: the AdMob plugin on Android when present; otherwise a test provider that simulates
## a short rewarded video, so the whole flow is playable on desktop and in CI.
extends Node

signal rewarded_finished(earned: bool)

const AdPolicy = preload("res://scripts/core/ad_policy.gd")

var policy := AdPolicy.new()
var rewarded_ready := true
var _overlay: CanvasLayer

func _ready() -> void:
	policy.session_index = Save.data.sessions

## Shows an opt-in rewarded video. Emits rewarded_finished(earned) when it closes.
func show_rewarded(_placement: String) -> void:
	# TODO(admob): route to the AdMob plugin's rewarded ad when the Android plugin is installed.
	_show_test_video()

func run_finished() -> void:
	policy.on_run_finished(Time.get_ticks_msec() / 1000.0)

func maybe_interstitial() -> void:
	var now := Time.get_ticks_msec() / 1000.0
	if policy.should_show_interstitial(now):
		policy.on_interstitial_shown(now)
		# TODO(admob): show interstitial between runs (never mid-run, never in session 1).

func show_banner(_visible: bool) -> void:
	pass # TODO(admob): results-screen banner only.

func _show_test_video() -> void:
	_overlay = CanvasLayer.new()
	_overlay.layer = 100
	add_child(_overlay)
	var bg := ColorRect.new()
	bg.color = Color(0, 0, 0, 0.94)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_STOP
	_overlay.add_child(bg)
	var l := Label.new()
	l.text = "Test ad · 2 s"
	l.set_anchors_and_offsets_preset(Control.PRESET_CENTER); l.grow_horizontal = Control.GROW_DIRECTION_BOTH
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.add_theme_font_size_override("font_size", 15)
	l.add_theme_color_override("font_color", Color(1, 1, 1, 0.7))
	bg.add_child(l)
	await get_tree().create_timer(2.0, true, false, true).timeout
	_overlay.queue_free()
	policy.on_rewarded_shown(Time.get_ticks_msec() / 1000.0)
	rewarded_finished.emit(true)
