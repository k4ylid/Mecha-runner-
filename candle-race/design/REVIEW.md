# Candle Race: design review, round 2

One app with four worlds (Option A). Every screen is 390×844 dp, rendered at 3x (1170×2532).

## Deliverables
- `boards/01-app-overview.png`: the home screen plus one gameplay screen per world
- `boards/02-results-and-ads.png`: the four results screens and where ads go
- `boards/03-design-system.png`: type scale, colour, HUD anatomy and the rules every screen follows
- `screens/*.png`: 9 full-resolution screens
- `src/`: procedural renderers, so every image can be regenerated (`node render.js <screen>` and `node boards.js`)

## What the reviewer panel flagged, and the fix (round 1 → round 2)
| Area | Problem | Fix |
|---|---|---|
| Quality | The images were flat vector shapes at 1x | Per-pixel lighting (light map, cast shadows, bloom, grain), rendered at 3x |
| Readability | You couldn't see the drafts against the dark | Drafts are always pale cold blue, drawn on top of the darkness ("warm = you, cold = danger") |
| Consistency | Each world placed its HUD differently | One HUD grid in every world: score on the left, flame meter in the centre, 48 dp pause button on the right |
| Consistency | The results screens all looked different | One results layout with four skins; every slot sits at the same y in all four worlds |
| Ads | Ads could be mistaken for game buttons | The rewarded ad always has the same gold button, the same slot and an "AD" chip. The banner appears on the results screen only, at least 60 dp below the last control |
| Pixel world | The pixel sizes were mixed and the glyphs were broken | Everything sits on a 3 dp grid with a custom 3×5 font and integer-scaled thumbnails |
| Paper world | The runner looked like a stick figure, the floor area was dead and the ribbons showed seams | New silhouette with rim light, the floor moved up, and the ribbon seams are stroked |
| Manor world | The draft looked like a tornado, the ghost like a stick figure, and the hand was oversized | Faint draft streams, a ghost seen from behind in a cloak, a single gloved fist, and the candle scaled to 0.86 |
| Ember world | The hero blended into the floor | A teal hooded figure with a rim light, and the hero no longer casts a shadow on itself |
| Type | The fonts were mixed and the sizes random | Fraunces (display), Inter (UI, tabular numbers), a bitmap font for pixel; minimum 12 sp; 8 dp grid with 20 dp margins |

## Fixed in the final pass
- The results boards showed stale renders: two reward labels ran into the AD chip and Ember's slots sat about 9 dp lower than the other worlds. All four were re-rendered and now line up.
- The pixel HUD sample on the design-system board was clipped (the bottom label was cut off and a crate was poking in). It now has a clean crop.

## Remaining risks / open questions
1. **Engine.** The mockups are procedural canvas. The real game needs Godot 4, Unity or Flutter+Flame. I recommend Godot 4: it's free, its 2D lighting fits Ember and Paper, and Manor can be done as a fake-3D corridor.
2. **Manor (first-person) costs the most to build.** It may ship after the other three; the home screen already shows it locked.
3. **Unlock rule.** Manor unlocks at 84/120 sconces. Lower it if day-1 retention suffers.
4. **Audience.** If kids are a target audience, the Families policy restricts which ad SDKs and formats you can use. Decide before you integrate AdMob.
5. **Photosensitivity.** The candle flicker stays below 3 Hz and there is a "Reduce flicker" setting. Test both on a real device.
6. **Performance.** Bloom and per-pixel light are fine in a mockup but need baked or cheaper shaders to run on low-end Android.
