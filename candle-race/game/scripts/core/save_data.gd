## Player progress + settings, stored with ConfigFile. Corrupt or missing files fall back to defaults.
extends RefCounted

const MANOR_UNLOCK := 200
const WORLDS := ["ember", "paper", "pixel", "manor"]

var best := {}                 # world -> metres
var wax_bank := 0
var total_sconces := 0
var runs := 0
var sessions := 0
var reduce_flicker := false
var sound := true
var haptics := true
var hints_seen := {}           # world -> runs with hints shown

func best_m(world: String) -> int:
	return int(best.get(world, 0))

## Returns true if this run is a new best.
func record_run(world: String, metres: int, wax: int, sconces: int) -> bool:
	runs += 1
	wax_bank += wax
	total_sconces += sconces
	if metres > best_m(world):
		best[world] = metres
		return true
	return false

func world_unlocked(world: String) -> bool:
	return world != "manor" or total_sconces >= MANOR_UNLOCK

func hint_runs(world: String) -> int:
	return int(hints_seen.get(world, 0))

func save_to(path: String) -> void:
	var c := ConfigFile.new()
	c.set_value("progress", "best", best)
	c.set_value("progress", "wax_bank", wax_bank)
	c.set_value("progress", "total_sconces", total_sconces)
	c.set_value("progress", "runs", runs)
	c.set_value("progress", "sessions", sessions)
	c.set_value("progress", "hints_seen", hints_seen)
	c.set_value("settings", "reduce_flicker", reduce_flicker)
	c.set_value("settings", "sound", sound)
	c.set_value("settings", "haptics", haptics)
	c.save(path)

func load_from(path: String) -> void:
	var c := ConfigFile.new()
	if c.load(path) != OK:
		return
	var b = c.get_value("progress", "best", {})
	best = b if b is Dictionary else {}
	wax_bank = int(c.get_value("progress", "wax_bank", 0))
	total_sconces = int(c.get_value("progress", "total_sconces", 0))
	runs = int(c.get_value("progress", "runs", 0))
	sessions = int(c.get_value("progress", "sessions", 0))
	var h = c.get_value("progress", "hints_seen", {})
	hints_seen = h if h is Dictionary else {}
	reduce_flicker = bool(c.get_value("settings", "reduce_flicker", false))
	sound = bool(c.get_value("settings", "sound", true))
	haptics = bool(c.get_value("settings", "haptics", true))
