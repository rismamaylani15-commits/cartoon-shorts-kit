# Changelog

## 1.2 (2026-12-22)
A second look, measured on three reference videos, and now the default for new shorts.

- **Toon look** (`kit/toon/`): painted colours tinted by one light per time of day (7 presets that mix), brown ink lines, soft contact shade, painted
  seams with relief, sky, sea, rocks, plants, ship and fort props, blasts, smoke and splinters. No scans and no HDRI: nothing to download but fonts.
- **Drawn characters** (`kit/drawn/`): round heads, wide hats, small bodies, thin black limbs, drawn again for every frame at the size of the shot.
  The people of the references come as data to copy and change.
- **Realistic movement** (`kit/drawn/perform.ts`): a few key poses become springs with anticipation, overshoot and settle, real steps with planted feet,
  ballistic jumps, pushes, breathing and blinks. A pure function of the time, with its own test (`npm run test:perform`).
- **Closed worlds**: the picture is cleared with magenta, so a missing wall shows; `checkers/world_holes.py` finds it in a render.
- **New examples** `examples/cannonballs/` (four shots, 15 s) and `examples/cell_and_field/` (prison cell from day to night, hilltop from day to sunset,
  9 s). **New reference** `references/toon_look.md`.

## 1.1 (2026-12-13)
Fixes reported by a viewer of the demo video. Thank you.

- **Contact checker no longer passes when nothing is checked.** An empty spec, or a check whose frame span is empty, now FAILS.
- **A floating foot now FAILS.** A foot declared planted must be on the ground for the whole span (or at least `minOnGround` of it, for walks). Before, a foot that never touched the ground passed, because only the frames on the ground were measured. The report now also prints the highest lift.
- **The head is checked too.** The example measures each character as two capsules, torso and head; the head is wider than the torso (head radius + ink ring), so a head that pokes into something is caught. New helper `airTo(surface, center, r)` for a head near a seat back, a beam or a door frame.
- **The stricter checker found a real flaw in the example:** the captain's relaxed foot hovered up to 2.9 cm above the deck. The free foot now rests exactly on its toe, and the check measures the toe tip.
- **Docs now say what the shadows really are:** soft blob contact shadows, not silhouette shadows.
- **README "Honest limits"** now lists what is not in the kit: no production layer (shot list, transitions, beats, captions), no interiors, city or crowd sets.

## 1.0 (2026-12-12)
First release.
