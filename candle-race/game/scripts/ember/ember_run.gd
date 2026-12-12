## Ember Noir: top-down run through a dark manor floor. Owns the world, input, HUD and results.
extends Node2D

const Gen = preload("res://scripts/core/level_gen.gd")
const RunState = preload("res://scripts/core/run_state.gd")
const Cup = preload("res://scripts/core/cup_gesture.gd")
const PlayerScript = preload("res://scripts/ember/player.gd")
const PropScript = preload("res://scripts/ember/prop_node.gd")
const SconceScript = preload("res://scripts/ember/sconce.gd")
const DraftScript = preload("res://scripts/ember/draft.gd")
const WaxScript = preload("res://scripts/ember/wax_drop.gd")
const HudScript = preload("res://scripts/ui/hud.gd")
const ResultsScript = preload("res://scripts/ui/results.gd")
const PauseScript = preload("res://scripts/ui/pause_menu.gd")
const SaveData = preload("res://scripts/core/save_data.gd")

const WORLD := "ember"
const START_Y := -110.0
const PLAYER_R := 15.0
const STEER_GAIN := 1.2
const PLAYER_SCREEN_Y := 0.74     # runner sits low on screen so you see what's coming
const AHEAD_CHUNKS := 2
const SIM_CAP_SECONDS := 900.0   # balance sim only: stop a run that never dies

var run := RunState.new()
var cup := Cup.new()
var seed := 0
var state := "ready"           # ready | running | dying | results
var time := 0.0
var last_hurt := "draft"

var world: Node2D
var fx_root: Node2D            # emissive layer (not darkened by CanvasModulate)
var floor_poly: Polygon2D
var walls: Array[Polygon2D] = []
var player: Node2D
var cam: Camera2D
var hud: Control
var ui_layer: CanvasLayer
var results: Control

var chunks := {}               # index -> Array[Node]
var solids: Array = []         # [{rect, node}]
var sconces: Array = []
var drafts: Array = []
var waxes: Array = []

var _pressed := false
var _touch_pos := Vector2.ZERO
var _touch_index := -1
var _committed := false
var _wax_doubled := false
var _hint_timer := 0.0
var _auto_cup := false

func _ready() -> void:
	seed = Game.seed if Game.seed != 0 else randi()
	var cm := CanvasModulate.new()
	cm.color = Color(0.135, 0.125, 0.18)
	add_child(cm)

	floor_poly = Polygon2D.new()
	var fm := ShaderMaterial.new(); fm.shader = preload("res://scripts/ember/floor.gdshader")
	floor_poly.material = fm
	floor_poly.z_index = -10
	add_child(floor_poly)
	for side in [-1, 1]:
		var w := Polygon2D.new()
		var wm := ShaderMaterial.new(); wm.shader = preload("res://scripts/ember/wall.gdshader")
		wm.set_shader_parameter("side", float(side))
		wm.set_shader_parameter("width", Gen.FIELD_L)
		w.material = wm
		w.z_index = 2
		add_child(w)
		walls.append(w)

	world = Node2D.new()
	add_child(world)
	var fxl := CanvasLayer.new()
	fxl.name = "FxLayer"
	fxl.layer = 6          # above the vignette (5), below the HUD (10): flames never get dimmed
	fxl.follow_viewport_enabled = true
	add_child(fxl)
	fx_root = Node2D.new()
	fx_root.name = "Fx"
	fxl.add_child(fx_root)
	player = PlayerScript.new()
	player.z_index = 4
	player.scale = Vector2(1.25, 1.25)
	player.calm = Save.data.reduce_flicker
	player.position = Vector2(195, START_Y)
	add_child(player)
	cam = Camera2D.new()
	add_child(cam)
	cam.make_current()

	var vl := CanvasLayer.new(); vl.layer = 5
	add_child(vl)
	var vg := TextureRect.new()
	vg.texture = UI.radial_texture(256, Color(0, 0, 0, 0), Color(0.02, 0.015, 0.03, 0.6), [0.5, 1.0])
	vg.stretch_mode = TextureRect.STRETCH_SCALE
	vg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	vg.offset_left = -60; vg.offset_right = 60; vg.offset_top = -80; vg.offset_bottom = 80
	vg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vl.add_child(vg)
	ui_layer = CanvasLayer.new()
	ui_layer.layer = 10
	add_child(ui_layer)
	hud = HudScript.new()
	ui_layer.add_child(hud)
	hud.pause_pressed.connect(_pause)
	hud.set_values(0, Save.data.best_m(WORLD), 1.0, 0)
	_stream()
	_update_camera(1.0)
	if Save.data.hint_runs(WORLD) < 3 or Game.shot_mode:
		hud.show_hint([["Drag", "Steer"], ["Press & hold", "Cup the flame"]])
	if Game.demo:
		_start()

func _start() -> void:
	if state != "ready": return
	state = "running"
	_hint_timer = 0.0
	Save.data.hints_seen[WORLD] = Save.data.hint_runs(WORLD) + 1

# ---------------- input ----------------
func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		if ev.pressed and _touch_index == -1:
			_touch_index = ev.index; _pressed = true; _touch_pos = ev.position
			if state == "ready": _start()
		elif not ev.pressed and ev.index == _touch_index:
			_touch_index = -1; _pressed = false
	elif ev is InputEventScreenDrag and ev.index == _touch_index:
		_touch_pos = ev.position
	elif ev is InputEventKey and ev.pressed and state == "ready":
		_start()

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		if state == "running": _pause()
		if state == "results": _commit()
	elif what == NOTIFICATION_WM_CLOSE_REQUEST:
		if state == "results": _commit()

# ---------------- loop ----------------
func _process(dt: float) -> void:
	time += dt
	match state:
		"ready":
			player.steer_v = 0.0
		"running":
			_tick(dt)
	player.flame = run.flame
	player.stamina = run.cup_stamina
	_update_camera(dt)
	_update_backdrop()

func _tick(dt: float) -> void:
	var steer := 0.0
	var cupping := false
	if Game.demo:
		var ap := _autopilot(dt)
		steer = ap.x; cupping = _auto_cup
	else:
		cup.update(_pressed, _touch_pos, time)
		steer = cup.steer_dx * STEER_GAIN      # touch positions arrive in dp (canvas_items stretch)
		steer += (Input.get_action_strength("ui_right") - Input.get_action_strength("ui_left")) * 280.0 * dt
		cupping = cup.cupping or Input.is_key_pressed(KEY_SPACE)
	var px := clampf(player.position.x + steer, Gen.FIELD_L + PLAYER_R, Gen.FIELD_R - PLAYER_R)
	player.steer_v = (px - player.position.x) / maxf(dt, 0.001)
	player.position.x = px
	player.cupping = cupping and run.cup_ready()

	# drafts
	var exposure := 0.0
	for d in drafts:
		var e: Dictionary = d.d
		if absf(player.position.y - float(e.y)) < float(e.h) * 0.5 + PLAYER_R * 0.6:
			if player.position.x + PLAYER_R * 0.6 > d.span.x and player.position.x - PLAYER_R * 0.6 < d.span.y:
				exposure = maxf(exposure, d.strength)
	var before := run.flame
	run.step(dt, cupping, exposure)
	if run.flame < before - 0.0001 and exposure > 0.0:
		last_hurt = "draft"
		player.hurt = maxf(player.hurt, 0.25)
	player.lean += (exposure * (1.0 if _draft_dir_at(player.position.y) > 0 else -1.0)) * dt * 8.0 * (0.0 if run.shielded else 1.0)
	player.position.y = START_Y - run.distance

	# furniture: bump + auto-slide out
	for s in solids:
		var r: Rect2 = s.rect
		var c: Vector2 = player.position + Vector2(0, -6)
		var q := Vector2(clampf(c.x, r.position.x, r.end.x), clampf(c.y, r.position.y, r.end.y))
		if c.distance_to(q) < PLAYER_R:
			if not run.is_invulnerable():
				run.bump(); last_hurt = "bump"; player.hurt = 0.5; UI.haptic(35)
			var go_left := (c.x - r.position.x) < (r.end.x - c.x)
			var target := (r.position.x - PLAYER_R - 1.0) if go_left else (r.end.x + PLAYER_R + 1.0)
			if target < Gen.FIELD_L + PLAYER_R or target > Gen.FIELD_R - PLAYER_R:
				target = (r.end.x + PLAYER_R + 1.0) if go_left else (r.position.x - PLAYER_R - 1.0)
			player.position.x = move_toward(player.position.x, target, 520.0 * dt)

	# sconces
	for s in sconces:
		if s.lit or s.missed: continue
		var dy: float = player.position.y - s.position.y
		var wall_dist := absf(player.position.x - s.position.x)
		if absf(dy) < 40.0 and wall_dist <= Gen.SCONCE_REACH + 8.0:
			s.light_up(); run.light_sconce(); UI.haptic(15)
			var txt := "+1" if run.chain < 2 else "+1   Chain ×%d" % run.chain
			hud.popup(txt, _to_screen(s.position + Vector2(-s.side * 60, -26)))
		elif dy < -50.0:
			s.missed = true; run.miss_sconce()

	# wax
	for w in waxes:
		if w.taken: continue
		if player.position.distance_to(w.position + Vector2(0, 0)) < 26.0:
			w.taken = true; run.collect_wax()
			hud.popup("+1 wax", _to_screen(w.position + Vector2(0, -20)), UI.GOLD)

	_stream()
	hud.set_values(run.meters(), Save.data.best_m(WORLD), run.flame, run.wax_collected)
	_hint_timer += dt
	if _hint_timer > 4.0: hud.hide_hint()
	if Game.shot == "pause" and time > 1.5 and not get_tree().paused:
		_pause()
	if Game.shot == "results" and time > 2.5 and run.relights_used == 0:
		run.flame = 0.0; run.step(0.0, false, 1.0)
	if Game.sim and run.elapsed > SIM_CAP_SECONDS:
		run.flame = 0.0; run.step(0.0, false, 1.0); last_hurt = "cap"
	if run.over: _die()

func _draft_dir_at(y: float) -> float:
	for d in drafts:
		if absf(y - float(d.d.y)) < 40.0: return 1.0 if d.d.side < 0 else -1.0
	return 0.0

func _to_screen(p: Vector2) -> Vector2:
	return get_viewport().get_canvas_transform() * p

func _update_camera(dt: float) -> void:
	var vs := get_viewport().get_visible_rect().size
	var target := Vector2(195, player.position.y - (PLAYER_SCREEN_Y - 0.5) * vs.y)
	cam.position = target if dt >= 1.0 else cam.position.lerp(target, 1.0 - exp(-dt * 14.0))
	cam.position.x = 195

func _update_backdrop() -> void:
	var vs := get_viewport().get_visible_rect().size
	var top := cam.position.y - vs.y * 0.5 - 40.0
	var bot := cam.position.y + vs.y * 0.5 + 40.0
	floor_poly.polygon = PackedVector2Array([Vector2(Gen.FIELD_L, top), Vector2(Gen.FIELD_R, top), Vector2(Gen.FIELD_R, bot), Vector2(Gen.FIELD_L, bot)])
	for i in 2:
		var x0 := 0.0 if i == 0 else Gen.FIELD_R
		walls[i].position = Vector2(x0, top)
		walls[i].polygon = PackedVector2Array([Vector2(0, 0), Vector2(Gen.FIELD_L, 0), Vector2(Gen.FIELD_L, bot - top), Vector2(0, bot - top)])

# ---------------- chunks ----------------
func _stream() -> void:
	var cur := int(floor((START_Y - player.position.y + 200.0) / Gen.CHUNK_H))
	cur = maxi(cur, 0)
	for i in range(cur, cur + AHEAD_CHUNKS + 1):
		if not chunks.has(i): _spawn_chunk(i)
	for i in chunks.keys():
		if i < cur - 1: _free_chunk(i)

func _spawn_chunk(i: int) -> void:
	var nodes: Array = []
	for e in Gen.chunk(seed, i):
		match e.type:
			"prop":
				var n := PropScript.new(); n.setup(e); world.add_child(n); nodes.append(n)
				if e.solid: solids.append({"rect": e.rect, "node": n})
			"sconce":
				var s := SconceScript.new(); s.setup(e); s.calm = Save.data.reduce_flicker; s.z_index = 3
				world.add_child(s); nodes.append(s); sconces.append(s)
			"draft":
				var d := DraftScript.new(); d.setup(e); fx_root.add_child(d); nodes.append(d); drafts.append(d)
			"wax":
				var w := WaxScript.new(); w.position = Vector2(e.x, e.y); w.z_index = 1
				fx_root.add_child(w); nodes.append(w); waxes.append(w)
	chunks[i] = nodes

func _free_chunk(i: int) -> void:
	for n in chunks[i]:
		solids = solids.filter(func(s): return s.node != n)
		sconces.erase(n); drafts.erase(n); waxes.erase(n)
		n.queue_free()
	chunks.erase(i)

# ---------------- autopilot (demo / screenshots / attract mode) ----------------
func _autopilot(dt: float) -> Vector2:
	var p: Vector2 = player.position
	var target := p.x
	# 1) furniture: aim for the widest reachable gap on the nearest row ahead
	var ahead := solids.filter(func(s): return s.rect.end.y < p.y - 10.0 and s.rect.position.y > p.y - 300.0)
	if not ahead.is_empty():
		ahead.sort_custom(func(a, b): return a.rect.end.y > b.rect.end.y)
		var row_y: float = ahead[0].rect.get_center().y
		var spans := []
		for s in ahead:
			if absf(s.rect.get_center().y - row_y) < 30.0: spans.append([s.rect.position.x, s.rect.end.x])
		spans.sort_custom(func(a, b): return a[0] < b[0])
		var best_c := p.x; var best_d := INF; var x := Gen.FIELD_L
		for sp in spans + [[Gen.FIELD_R, Gen.FIELD_R]]:
			if sp[0] - x >= Gen.MIN_GAP:
				var c: float = (x + sp[0]) * 0.5
				if absf(c - p.x) < best_d: best_d = absf(c - p.x); best_c = c
			x = maxf(x, sp[1])
		target = best_c
	# 1b) wax drop ahead with a clear lane
	for w in waxes:
		if w.taken: continue
		var wdy: float = p.y - w.position.y
		if wdy > 0.0 and wdy < 140.0:
			var wl := Rect2(minf(p.x, w.position.x) - PLAYER_R, w.position.y, absf(w.position.x - p.x) + PLAYER_R * 2.0, wdy)
			if solids.all(func(so): return not wl.intersects(so.rect)):
				target = w.position.x
			break
	# 2) sconce coming up within reach: hug its wall
	for s in sconces:
		if s.lit or s.missed: continue
		var dy: float = p.y - s.position.y
		if dy > 0.0 and dy < 170.0:
			var tx: float = s.position.x + (-s.side) * (Gen.SCONCE_REACH * 0.45)
			var lane := Rect2(minf(p.x, tx) - PLAYER_R, s.position.y, absf(tx - p.x) + PLAYER_R * 2.0, p.y - s.position.y)
			var blocked := false
			for so in solids:
				if lane.intersects(so.rect): blocked = true
			if not blocked:
				target = tx
			break
	# 3) drafts: step out of the band or cup
	_auto_cup = false
	for d in drafts:
		var dy2: float = p.y - float(d.d.y)
		if dy2 > -40.0 and dy2 < 90.0 and p.x + PLAYER_R > d.span.x and p.x - PLAYER_R < d.span.y:
			if d.strength > 0.0 or d.tele > 0.4:
				_auto_cup = true
	var dx := clampf(target - p.x, -330.0 * dt, 330.0 * dt)
	return Vector2(dx, 0)

# ---------------- end of run ----------------
func _die() -> void:
	if state != "running": return
	state = "dying"
	player.dead = run.end_reason == "flame"
	UI.haptic(60)
	hud.hide_hint()
	Engine.time_scale = 0.35
	await get_tree().create_timer(0.7, true, false, true).timeout
	Engine.time_scale = 1.0
	_show_results()

func _show_results() -> void:
	state = "results"
	if Game.sim:
		print("SIM seed=%d metres=%d reason=%s hurt=%s sconces=%d best_chain=%d wax=%d time=%.1f" % [seed, run.meters(), run.end_reason, last_hurt, run.sconces, run.best_chain, run.wax_collected, run.elapsed])
		get_tree().quit()
		return
	var m := run.meters()
	var best_before := Save.data.best_m(WORLD)
	var new_best := best_before > 0 and m > best_before
	var title := "The flame went out"
	var sub := ""
	if new_best: sub = "New best · %d m" % m
	elif last_hurt == "bump": sub = "You stumbled at %d m" % m
	else: sub = "A draft caught you at %d m" % m
	var total := Save.data.total_sconces + run.sconces
	var need := SaveData.MANOR_UNLOCK
	var prog := ["Manor Ghost Run unlocks", "%d / %d" % [mini(total, need), need], minf(1.0, float(total) / need)]
	if total >= need: prog = ["Manor Ghost Run unlocked", "%d sconces" % total, 1.0]
	var reward := {}
	if run.can_relight():
		reward = {"kind": "relight", "t1": "Relight & keep running", "t2": "Short video · once per run", "enabled": Ads.rewarded_ready}
	else:
		var w := run.wax_collected
		reward = {"kind": "double", "t1": "Double your wax", "t2": ("%d → %d · short video" % [w, w * 2]) if w > 0 else "Collect wax to double it", "enabled": w > 0 and not _wax_doubled and Ads.rewarded_ready}
	hud.visible = false
	results = ResultsScript.new()
	ui_layer.add_child(results)
	results.open({
		"chip": "Ember Noir", "title": title, "sub": sub, "new_best": new_best, "reason": run.end_reason,
		"stats": [["%d m" % m, "Distance"], [str(run.sconces), "Sconces"], ["%d m" % maxi(best_before, m), "Best"]],
		"prog": prog, "reward": reward, "second": "Run again", "banner": true,
	})
	results.reward_pressed.connect(_on_reward.bind(reward.kind))
	results.again_pressed.connect(_again)
	results.home_pressed.connect(_home)
	Ads.show_banner(true)

func _on_reward(kind: String) -> void:
	Ads.show_rewarded("relight" if kind == "relight" else "double_wax")
	var earned: bool = await Ads.rewarded_finished
	if not earned: return
	if kind == "relight":
		Ads.show_banner(false)
		results.queue_free(); results = null
		hud.visible = true
		run.relight()
		player.dead = false
		state = "running"
		# clear the draft/obstacle that ended the run: nudge to the nearest open lane
		player.position.x = clampf(player.position.x, Gen.FIELD_L + 40, Gen.FIELD_R - 40)
	else:
		_wax_doubled = true
		results.reward_btn.disabled = true
		results.reward_btn.modulate = Color(1, 1, 1, 0.55)

func _commit() -> void:
	if _committed: return
	_committed = true
	var wax := run.wax_collected * (2 if _wax_doubled else 1)
	Save.data.record_run(WORLD, run.meters(), wax, run.sconces)
	Save.write()
	Ads.run_finished()

func _again() -> void:
	_commit()
	Ads.show_banner(false)
	Ads.maybe_interstitial()
	get_tree().reload_current_scene()

func _home() -> void:
	_commit()
	Ads.show_banner(false)
	Game.goto("home")

# ---------------- pause ----------------
func _pause() -> void:
	if state != "running" or get_tree().paused: return
	var p := PauseScript.new()
	ui_layer.add_child(p)
	p.resumed.connect(func(): player.calm = Save.data.reduce_flicker)
	p.restart.connect(func(): get_tree().paused = false; get_tree().reload_current_scene())
	p.home.connect(func(): get_tree().paused = false; Game.goto("home"))
	get_tree().paused = true
