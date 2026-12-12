## When interstitials may appear. Rewarded ads are always opt-in and are not limited here.
## Rules: never in a player's first session; at most once per RUNS_BETWEEN runs and MIN_SECONDS_BETWEEN;
## never right after the player chose to watch a rewarded ad.
extends RefCounted

const RUNS_BETWEEN := 3
const MIN_SECONDS_BETWEEN := 180.0

var session_index := 1
var interstitials_enabled := true
var personalized_allowed := true
var _runs_since := 0
var _last_shown := -INF
var _rewarded_recently := false

func on_run_finished(_now: float) -> void:
	_runs_since += 1
	_rewarded_recently = false

func on_interstitial_shown(now: float) -> void:
	_runs_since = 0
	_last_shown = now

func on_rewarded_shown(_now: float) -> void:
	_rewarded_recently = true
	_runs_since = 0

func should_show_interstitial(now: float) -> bool:
	if not interstitials_enabled: return false
	if session_index <= 1: return false
	if _rewarded_recently: return false
	if _runs_since < RUNS_BETWEEN: return false
	return now - _last_shown >= MIN_SECONDS_BETWEEN
