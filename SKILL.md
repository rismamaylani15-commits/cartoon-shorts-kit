---
name: cartoon-shorts-kit
description: Make vertical 55-70 s story shorts (1080x1920, 30 fps) of flat 2D "card" characters inside a detailed painted 3D world (toon look with ink lines and round-headed drawn characters by default), with narration, word-by-word subtitles, very quiet music and sound effects on the frame, rendered with three.js inside Remotion. Use it when the user asks for a cartoon short or vertical video with 2D characters in a 3D world, a history or science fable told as a short, an idea or a script for one, or says "use the cartoon shorts kit".
---

# Cartoon shorts: 2D card characters in a painted 3D world

The short is a small fable about something real: a hook that tells what someone did, one big exaggeration, an ending that
loops into the first frame. The characters are flat cards (the face always looks at the camera) with a 3D skeleton under them;
the world is built in code with three.js and turned into video by Remotion, frame by frame.

**Be honest with the user.** This is not a magic button. The first short made with this kit will look like the example scene,
not like a channel's thirtieth video. The checkers only WARN: they measure and say PASS or FAIL, they never fix anything.
If something fails, show the failing line and the number; never invent a fix you have not tested.

## Two looks: pick one before anything else
- **Toon look (the default for a new short)**: a painted 3D world with brown ink, clean flat colour and soft contact shade; round-headed drawn
  characters; movement from key poses with real weight. Matches the reference videos (pirate cannonballs, prison tunnel, mirror and horse race).
  **Read `references/toon_look.md`** and copy `shorts/batu_petir/` (a whole short with every default: one world, the camera of the reference, cues, spoken lines, checks); smaller ones, for a set or an act and not for their camera: `examples/cannonballs/` (ship, hold, beach), `examples/cell_and_field/` (prison cell, open land), `examples/town/` (village and town, vehicles, animals) or `examples/acting/` (close acting: stuffing
  money into a shirt, eating, drinking, talking). It replaces steps 3, 4 and 5 below; script, voice, camera, sound and
  delivery stay the same.
- **PBR look (the older one)**: scanned materials and HDRI skies, `examples/pirate_ship/` and `shorts/toraja/`. Use it when the user asks for it or
  continues a short made with it. Steps 3, 4 and 5 below describe this one. Do not mix the two in one short.

**Defaults of the toon look, in every new short:** every surface wears a paint made with **tsl-textures** (ground, walls, roads, stone, wood, bark, leaves, tiles, metal, cloth, glass, water, smoke and fire); every animal is a realistic one from
procedural-animals (real fur and eyes: `realAnimal`), every village, town and city, grass, vehicles, ships and heavy machines from threejs-worldgen (with the paint and metal coat), natural shape and movement come from FastNoiseLite; the world is lit like a painted model without ink on it (`look: "toy"`, on by itself), the people keep their ink; the light is an HDRI of a real place, named by every look and loaded by `toonFilm`, everything that glows is a lamp and the shadows fall away from it (`references/toon_look.md`, "DEFAULTS").

**The camera is ONE FLYING TAKE by default, in both looks**: no hard cut. In the toon look the whole short is built as **one world** and the camera
glides from place to place, exactly as in the user's reference (step 6: `glide: true` on every shot, the default); **into a room, out of a room and into (or out of) the night the camera does not fly: it whips to the side, as in the older shorts** (the user): the middle of the whip is one smear, and there the next place begins. **A scene change never opens a hole, a ring or a window on another place** (the user). Between its moves the camera is calm; it shakes only when something in the picture
is shaken, and it pushes in on the face of the one who speaks (step 6).

**In both: no world may be cut off.** The set closes on every side the camera can see (`references/toon_look.md`, section 3), and in the toon look
`npm run holes -- <entry> <composition>` must say PASS before the full render.

## Working rules (they save usage and rounds)
1. Read only the reference for the step you are in. Never read the whole kit or the same file twice.
2. Files over ~300 lines: `grep -n` and line ranges, never the whole file.
3. Do not rewrite `kit/`. Copy the example of your look (`examples/cannonballs/` or `examples/pirate_ship/`) to `shorts/<name>/` inside the working copy (same depth, so the
   `../../kit/` imports keep working) and change only your video's files. If the character system itself needs a change,
   explain it and ask first.
4. Never open a frame at full resolution: make a contact sheet ~800 px wide and look at it once; crop only the detail you judge.
5. Measure before looking: run the checkers first; look at the image when a number fails or for the final review.
6. Logs go to a file; show only `tail -5` plus `grep -iE "error|warn"`. Nothing that prints more than ~40 lines.
7. Tests at 540x960 (`--scale=0.5`). One final render per language.
8. One review pass at the end, no QA loops. Fix what is serious, re-render only if needed, deliver.
9. The only plan document is the production sheet (`references/production_sheet.md`).

## One builds, one judges · notes become tests
- **Never judge your own work.** After each piece (the set still, each block of shots, the final cut), a separate reviewer
  looks at it: a subagent with a fresh context in Claude Code, or a second model if the user has one. It compares the
  picture with the spec, the production sheet and the measured targets in `references/`, and sends back ONE list of fixes.
  The builder fixes that list; at most two rounds per piece.
- **Every note from the user becomes a test.** Write it as a numbered rule in `shorts/<name>/RULES.md` and, wherever it can
  be measured, as a check in that short's `checks.ts` that prints PASS or FAIL. Run every check before you call anything
  finished, and never say "done" on a FAIL.

## The four stops with the user (and no more)
1. **Idea** (end of step 1). 2. **Script + voice** (end of step 1): the user approves the script and records the voice.
3. **The set still** (end of step 3): one still of the set, approved before anything is animated.
4. **The final video** (step 8).
Between stops, decide with the references and keep going.

## What is in the folder
| Path | What for |
|---|---|
| `references/script.md` | idea recipe, script formula, the G checklist |
| `references/production_sheet.md` | one row per sentence: action, face, camera, transition |
| `references/toon_look.md` | **the toon look**: measured colours, closed worlds, drawn characters, realistic movement, order of work |
| `references/look_and_light.md` | PBR look: measured look targets, light per place, ink, set detail |
| `references/character_sheet.md` | the measured character: proportions in head widths, line, colour, shading, movement |
| `references/character_techniques.md` | face shade that follows the light, clothes on a cylinder, skeleton with planted feet |
| `references/acting_and_poses.md` | poses, faces, emotions, chain reactions, the big exaggeration |
| `references/camera_and_cuts.md` | lens, movement, hook, transitions, loop |
| `references/sound_and_subtitles.md` | voice, word timings, sound, subtitles, languages, delivery |
| `references/known_errors.md` | symptom → cause → fix |
| `kit/toon/` | the toon world: `look.ts` (times of day, painted materials, lamps), `hdri.ts` (soft light and reflections of a real place from a Poly Haven HDRI, a default; `npm run hdri`, `npm run test:hdri`), `lamps.ts` (all that glows gives light, glints, a soft glow and shadows that follow it), `tex.ts` (painted textures), `ink.ts`, `ao.ts` (contact shade), `world.ts` (sky, sea, rocks, plants), `models.ts` (loads the Sculta things of `public/props`), `plants.ts` (loads the ProcThreeTree plants of `public/plants`), `props.ts` (ship, fort, things for a hand), `places.ts` (prison and farmland), `fx.ts` (blast, smoke, splinters, steam), `player.ts` (plays a list of shots as one flying take: whips, push-ins on the speaker, shakes; `npm run test:take`), `toy.ts` (the default look: the world lit like painted models, no ink on it, modelled clouds, a smear on fast moves), `quake.ts` (shakes and their rattle from the sound cues), `litter.ts` (scraps, tufts and puddles on a pavement), `ToonFilm.tsx` (Remotion component: React Three Fiber through `<ThreeCanvas>`, and captions) |
| `kit/drawn/` | the toon characters: `cast.ts` (people as data), `perform.ts` (key poses to realistic movement, `npm run test:perform`), `speech.ts` (a talking mouth letter by letter), `actions.ts` (stuff things into the shirt, eat, drink, with everything that belongs to it), `stage.ts`, `build.ts`, `head.ts` and `body.ts` (the measured shapes, `npm run test:shape`), `face.ts`, `hats.ts`, `hair.ts` and `detail.ts` (hair, hems, stitches and folds of the toy look) |
| `kit/character/` | the PBR look's character system (`build.ts`, `skeleton.ts`, `motion.ts`, `paint.ts`, `hats.ts`, `props3.ts`, `debug.ts`, `expressions.ts`) |
| `kit/headball/` | the bouncy head: the head springs like a ball on steps, syllables, blinks and turns (`headball.ts`, tests in `headball.test.ts`) |
| `docs/HYBRID_ENGINE.md` | audit, architecture and status of the hybrid engine work (what is done, what is only planned) |
| `kit/` | set toolkit: `light.ts`, `sea.ts`, `ink.ts`, `painted_wood.ts`, `materials.ts`, `builder.ts`, `rope.ts`, `cloth.ts` |
| `kit/camera/moves.ts` | camera stations: rest with a creep, FLY (S-curve) and land on the beat, orbit, impact kick; `pathAt()` one take: a smooth path through every station, no cut; `swoop()` the quick rhythm of the toon look (default), `dash()` the older one; `cameraStats()` measures flying %, flights, first flight, cuts/min (`npm run test:camera`). `tools/camera_ref/measure.py` measures the same on a reference video |
| `kit/face/` | rigged face (optional): continuous controls for each eye, lid, brow, cheek, jaw and lip; 12 blended expressions; blinks, saccades and gaze; viseme lip sync; reactions to head turns and body events; MediaPipe retarget (`npm run test:face`, test scene `examples/face_test`) |
| `kit/toon/terrain.ts`, `kit/toon/animals.ts` | **defaults of the toon look**: ground and rock (FastNoiseLite shape, painted skin); painted animals (`npm run animals`), only when asked for |
| `kit/toon/real_animals.ts` | **default animals of the toon look**: procedural-animals with real fur, wet nose and real eyes (`loadReal`, `realAnimal`; `npm run animals:real`, `npm run test:animals:real`) |
| `kit/toon/city.ts`, `tools/city/` | villages, towns and cities from threejs-worldgen (Apache-2.0; `npm run city` writes `public/city/*.glb`, `npm run test:city`): `loadCity`, `city(name)`, `t.street()` |
| `kit/toon/metropolis.ts` | **the default for a modern big city**: thousands of worldgen buildings by instancing, with traffic, trees and parks: `metropolis({ path, size })`, `m.live(t)` |
| `kit/toon/grass.ts` | lawns, meadows and tufts of real blades in the wind: the grass of threejs-worldgen in the toon shader, with small flowers in groups as in the reference (`npm run test:grass`): `lawn`, `meadow`, `grass`, `blooms`, `flowers` |
| `tools/vehicles/` | vehicles, ships and heavy machines from threejs-worldgen (Apache-2.0; `npm run vehicles` writes `public/vehicles/*.glb`, `npm run test:vehicles`); `loadVehicles`, `drive` in `kit/toon/models.ts` |
| `kit/noise.ts` | FastNoiseLite helpers (`noise`, `tileable`, `wobble`, `roughen`, `paintPixels`): textures, terrain, living motion; deterministic (`npm run test:noise`) |
| `tools/trees/` | trees and shrubs from ProcThreeTree (recipes by species) exported as GLB into `public/trees/` (`npm run trees`), loaded with `GLTFLoader` |
| `tools/materials/` | the painted materials and the coats of the toon look, made with **tsl-textures** (MIT): `tsl.page.js` holds the node graphs, `tsl.json` the colours and sizes, `npm run materials [name]` bakes paint and normal map into `public/mat/`, without a graphics card |
| `tools/props/` | the things of the toon look, modelled in **Sculta** (`*.sculta`, `npm run props` writes `public/props/*.glb`; the name of a material picks its paint, its coat (wood, earth, stone, cement, wall) or a plain colour) |
| `tools/plants/` | the plants of the toon look, grown with **ProcThreeTree** (`npm run plants` writes `public/plants/*.glb`) |
| `tools/animals/` | animals from procedural-animals (fork: `rismamaylani15-commits/threejs-procedural-animals`, MIT): `bake.mjs` bakes individuals with `variant` and `overrides` into `.animal` files (e.g. the Toraja water buffalo = an Angus cow, greyed, wide horns); the film rebuilds them per frame (see `Buffalo` in `shorts/toraja/Toraja.tsx`) |
| `shorts/toraja/` | a second complete short to copy: scanned PBR ground, a Sculta house, FastNoiseLite mountains, scenes with persistent casts, the one-take camera, buffalo |
| `shorts/api_dinamit/` | **toon look**, a whole short of 69 s: a burning oil well in the desert, with terrain, an animal, fire, water and oil |
| `examples/cannonballs/` | **toon look**: four places in one take of 18 s (deck by day, hold, beach battery and furnace, deck at dusk) to copy |
| `examples/cell_and_field/` | **toon look**: a prison cell from day to night and a hilltop from day to sunset, one take of 10 s, to copy |
| `examples/town/` | **toon look**: one take of 12 s through the default living world: a village with a cow, a horse and a tractor, in through a front door, a town street with traffic and a dog |
| `examples/big_city/` | **toon look**: a flight of 8 s out of an avenue and up over a city of 3,700 buildings |
| `examples/acting/` | **toon look**: one take of 16 s with the small acts of the references: money stuffed into a shirt, noodles, talking, a doughnut, coffee |
| `examples/pirate_ship/` | PBR look: a complete 10 s shot to copy: set, lights, cast, acting, camera, checks |
| `checkers/` | `camera_check.ts`, `contacts.ts` (no render needed); `flaw_scan.py`, `hit_scan.py`, `cam_dump.cjs`, `world_holes.py` (on renders); `holes.mjs` = `npm run holes`: draws a film small with every hole in magenta and counts them |
| `audio/film_sound.mjs` | toon look: makes and mixes the sound of a film from its `SOUND` list (earshot and sfx-tool), on the seconds of the picture |
| `audio/` | `voice_prep.py`, `sound.py`, `sfxlib.py`, `loudness.py` |

## The flow

### Step 0. Environment (always first)
- **Work in the user's working copy, never inside the skills folder.** The working copy is a folder with this kit's
  `package.json`, `kit/` and `examples/` (the README calls it `my-shorts`). If the current folder is not one, ask the user
  where to make it, copy this skill folder there (without `node_modules/`, `public/` and `out/`) and run the setup in it.
- Setup, once per working copy: `npm install`, `npm run fetch-assets` (free CC0 skies and one texture), `npm run typecheck`
  (must say nothing) and `npm run check` (must end in `RESULT: PASS`). On Windows PowerShell type `npm.cmd` / `npx.cmd`
  if `npm` is blocked ("running scripts is disabled").
- Each short lives in `shorts/<name>/` (a copy of `examples/pirate_ship/`). Its commands:
  `npx remotion studio shorts/<name>/index.ts`, and for its checks
  `npx esbuild shorts/<name>/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error && node out/checks.cjs`.
- The first render downloads Remotion's browser (Chrome Headless Shell, ~125 MB) once. If it cannot: `npx remotion browser ensure`.
- Sound and video checks need Python 3 with `numpy scipy pillow` and `ffmpeg` on the PATH.
- If this environment cannot render (no Node, no browser), say so plainly: idea, script, production sheet and code can still be done here; the render runs on the user's computer.

### Step 1. Script → `references/script.md`
- Idea: a real mechanism with a spectacular or ridiculous side. Check every fact of "the truth" with a search; if a fact does not hold, drop it or change idea.
- Script: hook "He + past-tense verb", ~205-235 words, one big exaggeration, an ending that loops into the first frame. Count the G list with numbers before showing it.
- Mostly narrator: 0-4 short lines from characters, never a conversation.
- **Stops 1 and 2.** The user records or generates the voice; the kit does not make voices.
- `python audio/voice_prep.py take.mp3 --out voice_en.wav --lang en --text script.txt` gives the clean voice and `words.json`. The word times are the clock of everything: beats, mouths, sound effects, subtitles.

### Step 2. Production sheet → `references/production_sheet.md`
- One row per sentence: what the character does (one complete action), a face to camera in every beat, something happening every second, the camera move, and the word on which the place changes.

### Step 3. The set, with an approved still (PBR look) → `references/look_and_light.md`
- Real materials: scanned CC0 PBR sets from Poly Haven through `pbrSet` (add them to `scripts/fetch_assets.mjs`); desaturate a scan in the shader when its colour is wrong (see `scanned` in `shorts/toraja/world.ts`).
- Buildings and props with a clear shape: model them in Sculta (`npx sculta-3d@0.4.7 eval --scene --pivot base -o public/<short>/x.glb x.sculta`, UV `unwrap()`, named materials the scene replaces), as `shorts/toraja/assets/tongkonan.sculta`.
- Far hills: one FastNoiseLite ring (ridged, domain-warped) rising out of the valley floor, not separate balls; sink the valley mesh under it so it never pokes through (`mountainGeo` in `shorts/toraja/world.ts`). Grass: ProcThreeTree grass cards (e.g. Cogon Grass) as instances, knee-high, never on the acting grounds.
- Write the set's level spec first: every part with its detail, materials, lights and living elements. Then build it complete, once. Never build a basic version to improve later.
- Build it from functions you can reuse (see `examples/pirate_ship/ship.ts`, `world.ts`, `props.ts`): `Builder`, `paintedWood`, `Ropes`, `cloth`, `inkOutline`, `Sea`.
- Light: one preset per time of day (`examples/pirate_ship/lights.ts`): a strong warm key with a crisp shadow, a blue fill, a painted sky over a free HDRI. Neutral tone mapping. Night is blue and bright, never black. Light comes from sources you can see.
- Put everything in `layout.ts` as numbers (marks, sizes, timing, camera): the scene and the checkers read the same numbers.
- Render ONE still at 540x960, look at it, then one at 1080. **Stop 3:** the user approves the still before anything moves.

### Step 4. The characters (PBR look) → `references/character_sheet.md`, `references/character_techniques.md`
- `cast.ts` is data only: a `Style3` (clothes in layers, hat or hair, at most one mark on the face) and a resting `Face`. 2-4 big saturated shapes per character; invented designs, never another series' characters.
- Unit: D = one head width. The characters hang from the set in a group scaled to `D_SCALE` (0.5 m per D in the example).
- Built in: face shade that follows the site light (`applySiteLight`), clothes painted on an invisible cylinder, a skeleton with two-bone IK and planted feet, staged face changes (`faceChange`).
- **Default look** (`STYLE_DEFAULTS` in `kit/character/build.ts`, applied to every character unless its style says otherwise): `headSize: 1.2` (bigger head around its centre), `headWobble: 1` (hand-drawn dents, flatter chin), `headInk: 1.1` (outline thickness), `skinFlat: true` (no light on the face skin; a flat shadow crescent on the right and along the chin, with a soft edge, coloured by `skinShade` (skin × shade, e.g. `[0.82, 0.71, 0.73]`); it stays bottom-right on screen when the head turns), `knot: false` and `dotScale: 1.7` (bandana). Set a value in the cast style only to change it (e.g. `headSize: 1`). Checkers measure the standard head size: with `headSize` > 1, look at the head near masts and props yourself.
- Default face for a new cast member: `{ eyes: "lid", eyeScale: 1.35, mouth: "lens", mouthScale: 1.5, brows: null, eyesY: -0.03, mouthY: 0.14 }` (brows show only when the headwear leaves room for them). Face options: eyes `lid` (heavy lid over an oval pupil with a catch-light, thick straight brows), mouths `lens` and `frown`, `eyeScale`, `mouthY`, and `brows.lift` (one brow up).
- Clothes layers: `vneck`, `strap` (diagonal shoulder strap), `buckle` (with an optional star); hats: `pirate` (wide brim, optional skull `badge`); hair: `sides` with `back: false` (sideburns only, under a bandana or hat).
- To see the skeleton: the `PirateShipSkeleton` composition, the `skeleton` prop, or `setSkeletonDebug(true)` from `kit/character/debug.ts`.

### Step 5. Animation (PBR look) → `references/acting_and_poses.md`
- **Scenes keep their cast; nobody pops in or out.** Put the actors in scenes (`SCENES` in `shorts/toraja/shots.ts`), not in shots: a scene's cast stays the whole scene and moves by walking from mark to mark (`Mark` = [frame, place, turn]; `onMarks` walks with planted feet). A cast changes only where the camera sees neither cast or under a white flash; `checks.ts` tests it (`NO POPS`).
- **Every sentence shows its process, not just its result.** Going somewhere = walking there; opening = hands on the lid, the lid rising; burying = digging, then the mound rising while the body sinks; a body lifted out = laid flat to upright over frames (`Lying.k`); new clothes = someone carrying them in and dressing. Animals walk in; they do not appear.
- A pose is a pure function of the frame (`examples/pirate_ship/acting.ts`): same frame in, same pose out.
- Tools: `stance()` (weight on one leg), `stepWalk()` (planted feet, 10.6 f per step), `talk()` (one mouth shape per syllable from the word times), `blinkAt()`, `faceChange()`, `ramp()`/`mix3()` for gestures.
- **Always (the default for every short): expressions, bouncy head and breathing on every character**, as in `examples/pirate_ship/acting.ts`. Leave one out only when the user asks.
- **Expressions** (`kit/character/expressions.ts`): 11 named faces (`neutral`, `happy`, `laugh`, `smug`, `sad`, `angry`, `surprised`, `scared`, `confused`, `thinking`, `proud`). Give each character an expression track, one key per beat of the production sheet: `expressionAt(f, keys, cast.face, words)`. Brows glide between keys, eyes and mouth swap inside a blink, the brows lift a little on each word. Then `speaking()` puts the talking mouth on top.
- **Bouncy head** (`kit/headball`): wrap each pose function with `bouncyHead(poseAt, FRAMES, words)`. The head bounces, squashes and stretches on footfalls, syllables, blinks and head turns, from a damped spring integrated per frame (deterministic, no random). It changes only the head (`dy`, `tilt`, `head.squash`). Tune with `bounceAmplitude`, `springStiffness`, `damping`, `blinkImpulse`, `walkImpulse`, `speechImpulse`, `turnLag`, `landingImpulse`.
- **Rigged face** (`kit/face`, optional, finer than the named expressions): set `face.rig = faceRigAt(f, acting)` on the cast face. `acting` = `{ seed, expr: [{ f, expr }], words, listen, look: [{ f, x, y }], headYaw, events: [{ f, kind: "step" | "run" | "jump" | "land" | "impact" }] }`. 12 presets: `neutral`, `happy`, `sad`, `angry`, `surprised`, `confused`, `scared`, `disgusted`, `laughing`, `thinking`, `suspicious`, `exhausted`; they cross-fade (no swaps). Blinks, small saccades, gaze, lip sync and the reactions come with it, so do not add `blink`, `talk` or `expressionAt` to a rigged face. The cast face fields (`eyeScale`, `eyesY`, `mouthY`, `mouthScale`, `brows`) still set the identity. The face layer is a deformed grid (`kit/face/deform.ts`): soft muscles bend the artwork with the rig (cheeks, smile corners, jaw, lip press, brows, sneer); `setFaceMeshDebug(true)` shows it. `bouncyHead` reads the rig's lid blinks and jaw, so the head still bounces on blinks, syllables and steps. Faces with a mark other than the mustache keep the classic drawing. A human take can drive it: `tools/face_capture/extract.py` (MediaPipe) then `retargetTrack()` in `kit/face/mediapipe.ts`; pass the performer's neutral frame as `neutral` (a broad smile reads as a smile, not as lowered brows).
- **Breathing**: wrap with `breathing(poseAt, phase)` (motion.ts) so nobody stands frozen; give each character a different `phase`. Feet and hands stay put. Order: `bouncyHead(breathing(pose, phase), FRAMES, words)` (see `POSES` in `examples/pirate_ship/acting.ts`).
- **Living acting** (see `perf` in `shorts/norton/shots.ts`): arm keys ease out with a small overshoot and settle (follow-through, 10 f); the hips shift weight slowly over planted feet (noise `wobble`); every spoken word gives a beat (`beat(f, words)`: the torso dips forward, the right hand pumps, longer words hit harder). Copy it for a new short.
- **Face lines**: the face has no crease lines (no wrinkles on cheeks, brows, forehead, nose or mouth corners; character sheet). Emotion shows through eyes, lids, brows, mouth and the cheek blush.
- **Eyes and brows** (rigged face, `kit/face/draw.ts`): the lid is one straight line of even width with round ends; the pupil is a tall dark oval hanging from it (top half under the lid) with a small white catch-light just under the lid; no lower-lid line; eye centres 1.5 lid lengths apart. Brows are a nearly flat even line with round ends (no thick middle), the slight peak towards the outer end. Keep these shapes; expressions only move and tilt them. Every character draws with this face: `expressionAt` (kit/character/expressions.ts) adds the rig from its expression keys, so the classic names (neutral, happy, laugh, smug, sad, angry, surprised, scared, confused, thinking, proud) map to the rig presets. All 15 presets (`FACE_PRESETS` in `kit/face/presets.ts`: neutral, happy, sad, angry, surprised, confused, scared, disgusted, laughing, thinking, suspicious, smug, proud, exhausted) are drawn in `docs/expressions.png`.
- Every action: anticipation, strike, settle. Chain reactions: body, then head, then arm, then the object. Breathing and a blink every few seconds: nobody freezes.
- Hands on things: compute the contact point from the object's real shape (a function in `layout.ts`), never by eye.
- The big gag: silence, charge, hit, a wave, and the world reacting. The hero faces the camera; the people it hits are framed at their own height.

### Step 6. Camera → `references/camera_and_cuts.md`
- **ONE FLYING TAKE is the default.** The whole short is one take: the camera travels from face to face inside a place and goes on to the next place without a hard cut.
  - Toon look, a new short: **one world** (`references/camera_and_cuts.md`, copy `shorts/batu_petir/`), and `glide: true` on every shot: the camera glides from spot to spot.
  - Toon look, **into a room, out of a room and into (or out of) the night the camera does not fly: it whips to the side, as in the older shorts** (the user): `whip: 1 | -1` on the station it lands on (`kibas()` in `shorts/batu_petir/film.ts`), the light and the people change on that frame. Between two sets that cannot be one world there is nothing to write: `toonFilm` whips by itself. 0.5 s before the change, 0.5 s after it, 5 frames on each side one smear
    (`whip: 1` = to the left, `-1` = to the right, by turns when left out). Never give a new short a `gate` (the old flight through an opening): it stays only for the shorts finished with it. `cut: true` is a hard cut.
    Put the whoosh 0.4 s before the change of place, and nowhere else: a fast move inside one scene has no wind (the user). `npm run test:take` measures it: 0 cuts, 0 holes, the camera as quick as the references (11 to 32 px per frame on average, over 16 px in at least 20 % of the
    frames), never faster than 417 px per frame.
  - Toon look, **the one who speaks**: on by itself. An actor with `words` in its script has a line, and the camera pushes in until the head fills 27 % of the height, clear of the
    captions, and goes back after the last word. Nothing may cover that face while it speaks. So give `words` only to the people who say something, not to a listener. `talks: [{ who, a, b }]` on a shot sets it by hand (`TALKS` in `shorts/kapal_raja/film.ts`), `talks: []` = nobody.
  - Toon look, **shakes only on jolts**: `shakes: jolts(cues, [seconds])` of `toonFilm` (`kit/toon/quake.ts`) shakes at the moments when something in the picture is hit, falls or breaks (`JOLTS` in `shorts/kapal_raja/cues.ts`), and
    `rattle()` gives each its sound. No shake for a word, a bell or a cross face. No swaying in between.
  - Toon look, rhythm: **the camera moves exactly as in the user's reference** ("Why his wall failed so hard"), measured frame by frame: `glide: true` on every shot of a new short (the default). A lens of 82 degrees close to the
    people, 85 on whoever speaks; the camera never rests (half of the time over 9 px a frame) and swells about 35 times a minute to 30 to 100 px; what runs past is streaked, whom it follows stays sharp. Put a station on the word, every
    1.5 to 2.8 s, on a face or a thing that is large in the picture, wide shots from 3 to 5 m; the player does the rest. After the preview `python tools/camera_ref/glide.py <video.mp4> <seconds of the whips>` must say PASS: it measures the
    finished picture against the reference. `via: true` on a station bends a move without a stop. Without `glide` a shot has the older camera (sharp flights up to 417 px, `tools/camera_ref/flow.py`): only the shorts finished with it.
  - PBR look: put every station in one list and use `pathAt()`; `flyInto()` and `flyOut()` (`kit/camera/moves.ts`) make the flights.
- The camera is also a pure function of the frame (`shipCam` in `layout.ts`). On a moving object, define it in that object's local space.
- A cut only when the story needs a jolt, and never more than 2 in a short. Moving in almost every frame. PBR look: slow pushes towards a face; toon look: one quick move per phrase with a rest after it.
- Fisheye only on purpose (vertical field ≤ 112°); roll ≤ 18°.

### Step 7. Checkers, before any long render → `references/known_errors.md`
- `npm run check` measures the camera (cuts, still frames, roll, field, pace) and every contact (hand ≤ 1 cm from its object and never 3 mm inside, planted feet that do not slide, ≥ 3 cm of air between bodies and props). Fix the numbers and run it again until every line says PASS.
- Camera pace: compare `cameraStats()` of your path with `python tools/camera_ref/measure.py <reference.mp4>`. A reference short measured 57 % of the time moving, flights median 0.7 s, two of 3 s or longer, moving from frame 0. Aim near it: every shot is a take of stations (cut in, rest, fly, land on the word), long flights for the set-up and the big acting stretch.
- One take (no cuts): put every shot's stations in one list and use `pathAt(stations, f)` instead of `cameraAt`. It passes each station on its frame, never overshoots (monotone Hermite) and turns the view as a direction, so it never flips. Leave a whip of 8-24 f between shots, longer for a farther move. A time jump changes the light while the take runs (`mixLook`), a change of place goes through an opening. If a cut is needed all the same, hide it under a white flash, start a new `pathAt` list there, and declare only those frames as cuts to `checkCamera`. See `shorts/norton/shots.ts` (`TAKES`, `FLASH_CUTS`, `camAt`). Note: `tools/camera_ref/measure.py` counts fast whips as cuts.
- `npm run test:face` tests the rigged face (ranges, smooth blends, blink rhythm, lip closures, turn blinks, MediaPipe mapping). Run it after changing `kit/face`.
- `npm run test:headball` tests the bouncy head (each event, limits, determinism, and that only the head changes). Run it after changing `kit/headball` or a pose function wrapped by `bouncyHead`.
- Every character is placed in every section where its place is on screen. Nothing vanishes: it leaves, falls or flies out of frame. Anything laid over a surface sits ≥ 4 cm above it (or it flickers). Marks on faces are checked on 1080 crops.
- After a test render WITHOUT captions (they change on every word and would count as pops; see the `PirateShipNoCaptions`
  composition): `python checkers/flaw_scan.py video.mp4 outdir --meta flaw_meta.json` (flicker and pops). Look at every
  sheet; intended events (a blink, a step) go in the meta file as `planned`, like `examples/pirate_ship/flaw_meta.json`. If your scene logs collisions, `checkers/hit_scan.py` with `cam_dump.cjs` lists the ones the lens sees.

### Step 8. Render, sound and delivery → `references/sound_and_subtitles.md`
- First measure the cost: render 10 frames at 540x960, multiply, and tell the user the total before the full render.
- `npx remotion render <entry> <Composition> out/<name>_en.mp4 --crf=16 --gl=angle --concurrency=2 --timeout=120000 > logs/render.log 2>&1`
  (`--gl=angle` renders on the graphics card; without it the browser draws in software and a 3D scene can time out. On a
  computer without a graphics card use `--gl=swangle` and `--concurrency=1`.) Rendering in batches: start each batch 5 frames early and drop them (the first frames of each browser tab may come out with a different light).
- **Toon look without a graphics card: `JOBS=4 npm run render:parts -- <entry> <Composition> <out.mp4>`.** One browser draws on one core only, however high `--concurrency` is; this gives every worker a browser of its own (a film of 68 s on 4 cores: 33 minutes, where one browser was heading for about 110) and joins the parts. `JOBS=4 npm run holes` works the same way.
- Keep one render without subtitles: another language is a new subtitle track over the same frames, never a new render.
- Sound: cue times come from the animation code (frame / 30), never typed by hand. `audio/sound.py` mixes the voice untouched, effects on their frames, music about 20 LU under the voice. Effects come from the user's own CC0 library (`audio/sfxlib.py`); no effect that sounds like a voice.
- One review pass: a contact sheet of the whole video, `flaw_scan.py`, the loop strip (last 12 frames + first 6), the loudness. Fix what is serious, once.
- **Stop 4:** hand over the files with a three-line summary: what passes and what does not, with numbers. Never publish or upload anything.

## Rules that are never broken
- Characters are 2D cards: the face always to camera, the body turns only around the vertical axis. Never a 3D volume puppet.
- Everything sharp (blur only towards the edges, and only sometimes). Varied colour, no sepia cast; no purple or dirty-pink cast on walls and skies.
- Word-by-word subtitles always on. No on-screen text except signs that belong to the world. No call to action.
- Music very low; no sound effect that sounds like a voice.
- What the user approved is not touched again. At most two rounds per piece, and only for serious faults.
- Study a style by measuring it; never copy another channel's scripts, characters, shots, frames, voices or sounds.
