## Autoload "Save": the player's progress, loaded at boot and saved after every run.
extends Node

const SaveData = preload("res://scripts/core/save_data.gd")
const PATH := "user://save.cfg"

var data := SaveData.new()

func _ready() -> void:
	data.load_from(PATH)
	data.sessions += 1
	if not (Game.shot_mode or Game.sim):
		write()

func write() -> void:
	if Game.shot_mode or Game.sim: return
	data.save_to(PATH)
