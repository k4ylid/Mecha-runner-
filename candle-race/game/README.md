# Candle Race (Godot 4.5)

One app, four worlds. **Ember Noir** is playable; Paper Theatre, Wax & Pixel and Manor Ghost Run are on the home screen as "coming soon" / locked.

## Run
Open the folder in Godot 4.5 (Compatibility renderer, portrait 390×844 dp base, `canvas_items` stretch). Main scene: `scenes/main.tscn`.
Desktop controls: mouse drag = steer, press-and-hold = cup, or ←/→ + Space.

## Play rules (Ember Noir)
- Drag anywhere to steer. A fresh press held still (0.16 s) cups the flame: drafts can't hurt it, but you slow down and cup stamina drains (2.5 s).
- Pale-blue drafts blow from broken windows; they telegraph with curtain flutter first.
- Pass close to a sconce (gold ring) to light it: heals the flame, builds a chain.
- **Endless:** there is no timer. Speed ramps fast to 290 dp/s (~311 m), then keeps climbing slowly to 360; drafts get
  denser, longer and more often full-width until chunk 90. A run ends only when the flame goes out.
- Wax drops are currency (+1 each, small flame boost); sconces heal and build the chain.
- Flame out → results with an optional rewarded "Relight" (once per run). After that: "Double your wax".
- Manor Ghost Run unlocks at 200 lifetime sconces.

## Code map
| Path | What |
|---|---|
| `scripts/core/` | Pure logic, no nodes: `run_state` (rules), `level_gen` (seeded chunks), `cup_gesture`, `ad_policy`, `save_data` |
| `scripts/ember/` | Ember Noir scene: run loop, procedural art, floor/wall shaders, autopilot |
| `scripts/ui/` | Design tokens (`ui.gd`), HUD, results, pause, home |
| `scripts/autoload/` | `Game` (scene flow, screenshot/sim harness), `Save`, `Ads` |
| `art/thumbs/` | World-card art exported from `../design` |

## Checks
```bash
tools/test.sh        # 52 headless tests; fails on assertion failures or any GDScript runtime error
tools/sim.sh 8       # autopilot plays 8 seeded runs headless: distance, cause, pickups (balance check)
tools/shot.sh run shots/run.png 300 31   # renders a 1170×2532 screenshot (needs xvfb)
```
Balance today: the autopilot (frame-perfect cupping, so far better than a human) dies at 1,150–2,660 m (3–7 min), only from mistakes. Expect human runs of roughly 1–3 min.

## Ads (not wired yet)
`Ads` autoload uses a test provider that simulates a 2 s rewarded video. Rules live in `core/ad_policy.gd`
(no interstitials in session 1, ≥3 runs and ≥180 s apart, none right after a rewarded view, never mid-run;
banner on results only, ≥60 dp below the last button, dropped on screens too short to keep that gap).
Next: install the AdMob Android plugin and route `show_rewarded` / `maybe_interstitial` / `show_banner` to it.

## Android export
Sideload APK (what you can install on a phone today):
```bash
GODOT_ANDROID_KEYSTORE_RELEASE_PATH=... GODOT_ANDROID_KEYSTORE_RELEASE_USER=... GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=... \
  godot --headless --path . --export-release "Android APK" build/candle-race.apk
```
Needs: Godot 4.5.1 export templates, Android SDK build-tools 35, a JDK, and `rendering/textures/vram_compression/import_etc2_astc`
(already on). The test APK is signed with a throw-away sideload key, never with a Play upload key.

Play Store build:
`export_presets.cfg` targets AAB, min SDK 24, target SDK 36, package `com.candlerace.game` (placeholder: change before first upload,
it can never be changed after). Needs Godot export templates, Android SDK + JDK 17, and a release keystore.
