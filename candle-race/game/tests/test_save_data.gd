extends "res://tests/test_case.gd"

const SaveData = preload("res://scripts/core/save_data.gd")
const PATH := "user://test_save.cfg"

func test_defaults() -> void:
	var s := SaveData.new()
	assert_eq(s.best_m("ember"), 0)
	assert_eq(s.wax_bank, 0)
	assert_eq(s.total_sconces, 0)

func test_record_run_updates_best_only_when_higher() -> void:
	var s := SaveData.new()
	assert_true(s.record_run("ember", 120, 5, 7))
	assert_false(s.record_run("ember", 80, 2, 3))
	assert_eq(s.best_m("ember"), 120)
	assert_eq(s.total_sconces, 10)
	assert_eq(s.wax_bank, 7)

func test_round_trip() -> void:
	var s := SaveData.new()
	s.record_run("ember", 300, 9, 11)
	s.reduce_flicker = true
	s.sessions = 4
	s.save_to(PATH)
	var t := SaveData.new()
	t.load_from(PATH)
	assert_eq(t.best_m("ember"), 300)
	assert_eq(t.total_sconces, 11)
	assert_eq(t.wax_bank, 9)
	assert_true(t.reduce_flicker)
	assert_eq(t.sessions, 4)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(PATH))

func test_corrupt_file_falls_back_to_defaults() -> void:
	var f := FileAccess.open(PATH, FileAccess.WRITE)
	f.store_string("{{{ not a config")
	f.close()
	var t := SaveData.new()
	t.load_from(PATH)
	assert_eq(t.best_m("ember"), 0)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(PATH))

func test_manor_unlock_threshold() -> void:
	assert_eq(SaveData.MANOR_UNLOCK, 200, "tuned so a skilled player needs ~5 runs, casual ~12")
	var s := SaveData.new()
	assert_false(s.world_unlocked("manor"))
	s.total_sconces = SaveData.MANOR_UNLOCK
	assert_true(s.world_unlocked("manor"))
	assert_true(s.world_unlocked("ember"))
