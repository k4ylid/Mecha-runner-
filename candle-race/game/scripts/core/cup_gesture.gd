## Reads one finger. Drag steers; a fresh press held still cups the flame.
## Once a touch has dragged it is a steering touch until lifted, so a resting thumb never cups by accident.
extends RefCounted

const HOLD_DELAY := 0.16     # seconds still before the hands close
const STILL_RADIUS := 10.0   # dp of jitter tolerated while "still"

var cupping := false
var steer_dx := 0.0
var _pressed := false
var _dragged := false
var _last := Vector2.ZERO
var _anchor := Vector2.ZERO
var _down_t := 0.0

func update(pressed: bool, pos: Vector2, t: float) -> void:
	steer_dx = 0.0
	if not pressed:
		_pressed = false
		cupping = false
		return
	if not _pressed:
		_pressed = true
		_dragged = false
		_last = pos
		_anchor = pos
		_down_t = t
		cupping = false
		return
	steer_dx = pos.x - _last.x
	_last = pos
	if not _dragged and pos.distance_to(_anchor) > STILL_RADIUS:
		_dragged = true
	cupping = not _dragged and (t - _down_t) >= HOLD_DELAY
