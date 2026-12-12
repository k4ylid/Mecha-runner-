## Minimal assertion base for the headless test runner (tests/run.gd).
extends RefCounted

var failures: Array[String] = []
var tree: SceneTree      # set by the runner, for tests that need nodes
var _current := ""

func _fail(msg: String) -> void:
	failures.append("%s: %s" % [_current, msg])

func assert_true(v: bool, msg := "expected true") -> void:
	if not v: _fail(msg)

func assert_false(v: bool, msg := "expected false") -> void:
	if v: _fail(msg)

func assert_eq(a, b, msg := "") -> void:
	if typeof(a) != typeof(b) or a != b: _fail("expected %s == %s %s" % [str(a), str(b), msg])

func assert_near(a: float, b: float, eps := 0.001, msg := "") -> void:
	if absf(a - b) > eps: _fail("expected %f ~= %f (±%f) %s" % [a, b, eps, msg])

func assert_between(v: float, lo: float, hi: float, msg := "") -> void:
	if v < lo or v > hi: _fail("expected %f in [%f, %f] %s" % [v, lo, hi, msg])
