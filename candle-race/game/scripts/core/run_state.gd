## Pure rules of one endless run: flame, speed, cup stamina, chain. No nodes, fully testable.
## The run never times out: it ends only when the flame goes out, and speed keeps rising.
## Shared by every world; each world only feeds it inputs (cupping, draft exposure) and events.
extends RefCounted

const DP_PER_METER := 40.0
const BASE_SPEED := 150.0          # dp/s
const EARLY_CAP := 290.0          # fast early ramp up to here (~311 m)...
const MAX_SPEED := 360.0           # ...then a slow endless climb to here (~1700 m)
const SPEED_PER_METER := 0.45      # dp/s gained per metre during the early ramp
const LATE_SPEED_PER_METER := 0.05
const CUP_SPEED_MUL := 0.55
const STUMBLE_SPEED_MUL := 0.4
const STUMBLE_SECONDS := 0.45

const WAX_HEAL := 0.06             # wax drops are currency and give the flame a little boost

const DRAFT_DRAIN := 1.15          # flame per second at full draft
const FLAME_REGEN := 0.06
const SCONCE_HEAL := 0.3
const BUMP_DAMAGE := 0.28
const BUMP_IFRAMES := 0.8
const RELIGHT_FLAME := 0.7
const RELIGHT_GRACE := 2.5

const CUP_SECONDS := 2.5           # full stamina lasts this long
const CUP_RECHARGE := 0.3          # stamina per second while not cupping
const CUP_READY_AT := 0.35         # after exhausting, must recharge to this

var flame := 1.0
var distance := 0.0
var speed := BASE_SPEED
var elapsed := 0.0
var chain := 0
var best_chain := 0
var sconces := 0
var wax_collected := 0
var cup_stamina := 1.0
var cup_locked := false
var shielded := false              # true this frame if the cup blocked the draft
var over := false
var end_reason := ""
var relights_used := 0
var _iframes := 0.0
var _stumble := 0.0

func meters() -> int:
	return int(floor(distance / DP_PER_METER))

func cup_ready() -> bool:
	return not cup_locked and cup_stamina > 0.0

func is_invulnerable() -> bool:
	return _iframes > 0.0

func step(dt: float, cupping: bool, draft: float) -> void:
	shielded = false
	if over:
		return
	elapsed += dt
	_iframes = maxf(0.0, _iframes - dt)
	_stumble = maxf(0.0, _stumble - dt)

	var cup_active := cupping and cup_ready()
	if cup_active:
		cup_stamina = maxf(0.0, cup_stamina - dt / CUP_SECONDS)
		if cup_stamina <= 0.0:
			cup_locked = true
	else:
		cup_stamina = minf(1.0, cup_stamina + dt * CUP_RECHARGE)
		if cup_locked and cup_stamina >= CUP_READY_AT:
			cup_locked = false

	var m := distance / DP_PER_METER
	var early := minf(EARLY_CAP, BASE_SPEED + SPEED_PER_METER * m)
	var early_end := (EARLY_CAP - BASE_SPEED) / SPEED_PER_METER
	speed = minf(MAX_SPEED, early + maxf(0.0, m - early_end) * LATE_SPEED_PER_METER)
	var mul := 1.0
	if cupping: mul *= CUP_SPEED_MUL      # holding still slows you even when the cup is tired
	if _stumble > 0.0: mul *= STUMBLE_SPEED_MUL
	distance += speed * mul * dt

	if draft > 0.0:
		if cup_active:
			shielded = true
		elif _iframes <= 0.0:
			flame -= DRAFT_DRAIN * draft * dt
	else:
		flame = minf(1.0, flame + FLAME_REGEN * dt)

	if flame <= 0.0:
		_end("flame")

func _end(reason: String) -> void:
	flame = 0.0
	over = true
	end_reason = reason

func collect_wax() -> void:
	if over: return
	wax_collected += 1
	flame = minf(1.0, flame + WAX_HEAL)

func light_sconce() -> void:
	if over: return
	sconces += 1
	chain += 1
	best_chain = maxi(best_chain, chain)
	flame = minf(1.0, flame + SCONCE_HEAL)

func miss_sconce() -> void:
	chain = 0

func bump() -> void:
	if over or _iframes > 0.0: return
	flame -= BUMP_DAMAGE
	_iframes = BUMP_IFRAMES
	_stumble = STUMBLE_SECONDS
	if flame <= 0.0:
		_end("flame")

func can_relight() -> bool:
	return over and relights_used == 0

func relight() -> void:
	if not can_relight(): return
	relights_used += 1
	over = false
	end_reason = ""
	flame = maxf(flame, RELIGHT_FLAME)
	_iframes = RELIGHT_GRACE
	cup_stamina = 1.0
	cup_locked = false
