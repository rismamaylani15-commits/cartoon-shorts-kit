# Changelog

## Unreleased
- `bakeCrowd(gl, styles, { poses, k })`: the painted crowd can have its own poses (two wild ones and one who waits) and a finer picture (`shorts/wabah_menari`).
- **Far clouds lost their knitted lines for good**: in the toy look a cloud took the grain of the `paint` coat, which turned into a knitted pattern from afar. `toyCloud` is `bare` now.
- **Desert pieces**: a camel (`realAnimal("camel")`, baked from procedural-animals), a flat-topped `acacia` (ProcThreeTree, `plants(["acacia"])`), and two box trucks from worldgen (`cargo_truck`, `yellow_truck`). Example: `shorts/pohon_tenere/`, which also shows a truck that folds up, and a cut through the ground with a root 30 m deep.
- **Sea: only the sun throws a shadow on it** (`toySea` in `kit/toon/toy.ts`). It also took the shadows of the two lamps, long dark shapes that ended in a straight line. **Clouds without knitted lines**: the hull is drawn in to 0.00001 of its width, a coarser stop left steps.
- **`along` on a gliding shot**: when somebody rides along with the camera (a basket on a cable, a kite), the people and everything on `CAST_LAYER` stay sharp and only the world streaks past (`kit/toon/glide.ts`). Example: `shorts/layangan/`.
- **Attack effects from rollshade over a finished video**: `npm run vfx -- shorts/<name>/jurus.ts video.mp4 out.mp4 [from] [to]` (`tools/vfx/`, MIT, own three 0.186 apart from the kit's). The film gives its clock and its camera (`film.lensOf`), the list says which move lands on which second of the story; the effects lie in front of the people. Example: `shorts/duel_candi/jurus.ts`.
- **The camera of a new short: `glide: true` on every shot** (`kit/toon/glide.ts`), as in the user's reference "Why his wall failed so hard", measured with the new `tools/camera_ref/glide.py` (mean 13.9 px a frame, median 8.8, 97 % under 53, about 35 moves a minute): a lens of 82 degrees close to the people (85 on whoever speaks), a pace that never lets go with soft swells instead of flights, streaks on what runs past while the person followed stays sharp. A change of place or hour stays the whip of the other shorts, and only the whip has a whoosh: no wind under a fast flight. It is the default in every guide and in `shorts/batu_petir/`, which a new short is copied from; a finished short without the flag keeps its camera.
- **Temples and royal rooms have stones of their own**: two new coats, `andesite` (fitted blocks with pores, rain streaks and lichen: every Sculta material named `andesite`) and `marble` (veined and polished: every material named `marble`, and the models `column*` and `pillar*`). Before, both wore the coat of a field stone and looked cracked. The guardian statues stay one block of `stone`.
- **Stone and cliff repainted** (`hewn`, `strata` in `tools/materials/tsl.page.js`): `stone` is broken rock with flat faces and chips, `cliff` lies in beds broken into blocks. Before, both looked like dried mud. Finished videos keep the old ones; a short rendered again gets the new.
- **Into a room, out of it and into the night the camera whips** as in the older shorts, smear included, instead of flying: `whip: 1 | -1` on a station (`kit/camera/moves.ts`). The whip between two sets is the older one again too. `shorts/batu_petir/` has six.
- **The camera of the reference is the default everywhere**: every guide now starts a new short from `shorts/batu_petir/`, and `tools/camera_ref/flow.py` says PASS or FAIL for a finished video. `deep` on a station = how far away the scenery of that flight is.
- **One world** is the default for a new short: `shorts/batu_petir/` is now one shot through one village (pavilion, field, gate, hill, lane, an open school), with real flights instead of whips and no blur left in the player. Kit: `city(name, { raze })` removes houses and fences in the way; a flight of more than 6 m is measured on what lies 7 m away (`seenPx`), so it is as fast as in the reference. New Sculta model `petir_sekolah`.
- **The camera moves as in the user's reference** ("He Sawed the Bottom Off His Own Boat"), measured frame by frame with the new `tools/camera_ref/flow.py`: `FLY` in `kit/camera/moves.ts` is the speed of a flight, about 15 frames however far, up to 417 px a frame (before: 144); its fastest frame comes 4 before the word. The whip between two places runs along the same curve, every picture is sharp (no motion blur; `crisp` is gone), and between flights the camera pushes slowly straight in or out instead of swaying. A finished film gets it only when it is rendered again; some then need a station moved: `checks.ts` of `babi_kastil`, `cermin_matahari`, `duel_candi`, `gembok`, `jam_laut`, `kapal_es`, `kebun_es`, `kentang`, `keris`, `koin`, `krakatau`, `siram_lava`, `tikus_ranjau` and `tong_niagara` say which.
- **Gold, silver and china shine by themselves**: a Sculta material named `gold`, `silver`, `coin_silver`, `china`, `ceramic_white` or `glaze` (`shineOf`, `kit/toon/models.ts`) is polished. It mirrors the place sharply, with a clean bright patch, an upright streak on its walls and, in metal, a dark side where it mirrors the ground (`polish`, `kit/toon/look.ts`). Silver was no metal before, china was rough and gold was lemon yellow by day. A film that is rendered again gets it too.
- **The tiles of bathrooms are glazed ceramic**: a Sculta material `tile_<colour>` shines, and every tile is a little domed and a little askew (`setTiles`, `kit/toon/models.ts`), so the light breaks on the wall. Roof tiles stay dull. The shower cabin of `kaca_mandi` is tiled on its side and over its door too.
- The room of a king is always Sculta, never threejs-worldgen (`references/toon_look.md`).
- **A modern big city is drawn by instancing** (`metropolis` in `kit/toon/metropolis.ts`, now the default for one): 14 buildings of threejs-worldgen (`npm run city metropolis`), each kept once and drawn thousands of times, with streets, parks, trees and moving traffic. Example: `examples/big_city/`. Villages and towns stay `city(name)`; finished shorts do not change.
- `loadPaints` (`kit/toon/tex.ts`) reads the paints once, and towns wait for them (`loadCity`): a lane is no longer plain sand in one part of a render and painted earth in the next.
- New short: `shorts/surat_hilang/` (the letter of 11 March 1966 that nobody can find). New Sculta models `surat_*`: a wall of archive drawers, a drawer, a palace with a portico, a tall room, a carved chair, an officer's cap, a radio, a board, a counter, a small house with a gift ribbon, a key, a pen.
- Drawn characters: the hair of a head that turns no longer jumps when the character stands far from the origin; a head seen from behind is hair down to the neck, no empty face; `awake: true` in a script keeps half shut lids and smirks out of the small faces (for people with a moustache). Finished shorts change only when they are rendered again.
- New short: `shorts/batu_petir/` (the sleeping boy whose stone was dipped into people's water). New Sculta models `petir_*`: an open pavilion, a table and a bench, a bamboo fence with a gate, a school bag, a water bottle of 19 litres, the hill of an illness.
- New `kit/toon/wet.ts`: `wet(plane, y)` lays a film of water on a level road that mirrors the street (planar mirror), smeared on the asphalt, clear in the puddles, with rings where rain falls. First used in `shorts/dua_kata`.
- `crisp: metres` of a shot, with `carry`: what the camera flies along with stays sharp, only the world rushes by (`kit/toon/toy.ts`). Without it nothing changes.
- **Clouds of the painted model look are soft, rounded cumulus** (`puff` in `kit/toon/toy.ts`): balls that melt into one body with a nearly flat foot, white instead of the cream lumps of clay that looked like stones. Every short with this look gets them when it is rendered again.
- New short: `shorts/pesawat_motor/` (the mechanic who built an aeroplane from scrap). New vehicle `motor_plane` (`tools/vehicles/motor_plane.mjs`, worldgen's mesh kit; parts cloth, engine, seat, prop, wheels can be moved one by one) and Sculta models `pesawat_*`: an open workshop, a sand cart, a motorcycle, a sea wall, a clothesline, a kite, a helmet.
- New short: `shorts/babi_ngepet/` (the man who bought a pig online and said he had caught a spirit). New Sculta models `ngepet_*`: a parcel crate, a watch hut, a bedroom, a small stage, a round room with mirrors, a police station.
- `realAnimal(...).bone(name)` gives the place of a bone after `at()`, to hang a necklace or a band on an animal.

## 2.0 (2026-12-27)
Everything here is the default of a new short; the finished ones keep theirs with `look: "ink"` and `--plain`.
- **Places change by a whip of the camera, never through a hole.** `gate` stays only for the shorts finished with it; the examples lost theirs. A shot without a gate used to dissolve and now whips.
- **The camera pushes in on the one who speaks** (every actor with `words`; `talks` sets it by hand), is calm between its moves, and shakes only on jolts (`shakes: jolts(…)`, `kit/toon/quake.ts`, with their thump and rattle in the mix).
- **The painted model look** (`kit/toon/toy.ts`): the world lit like painted models, without ink; hair, beards, clothes and small movements of the people in more detail.
- **tsl-textures replaces Material Maker** and covers every surface (`npm run materials`; no Godot needed). Finished shorts wear the new paints when they are rendered again.
- **Shadows fall away from lamps, candles and fire**: the lamps are point lights with shadows to every side, and the light side of things follows them.
- Louder, busier sound that ducks under the voice (`audio/sound.py`, `--even 6`). `render:parts` removes its bundle from the temporary folder.
- `shorts/kapal_raja/` uses all of it: the short to copy.

## 1.12 (2026-12-25)
- New short: `shorts/babi_kastil/` (the king who brought down a castle with 40 pigs). New Sculta models `babi_*`: a castle, its engines, a mine, the ground cut open.
- New painted material `castle` (hewn stones in deep mortar), since 2.0 made with tsl-textures like the others.
- New realistic animals: `sow` (more clips than `pig`) and `pig_far` (light, for a drove).

## 1.11 (2026-12-25)
- New short: `shorts/merpati_bom/` (Project Pigeon: three birds that steer a bomb). New Sculta models `merpati_*`.
- New realistic animals: `pigeon` (our own species, bred from the crow of procedural-animals: `kit/toon/pigeon.mjs`) and `clownfish`. A clip of `bake_real.mjs` can keep its eyes on a point (`look`), run once (`once`), and an animal can swim (`swims`).
- New vehicles `warship` (built with the mesh builder of threejs-worldgen, which has none of this size) and `fishing_boat` (its own). Ships now come from threejs-worldgen like the other vehicles.

## 1.10 (2026-12-25)
- New short: `shorts/cermin_matahari/` (the giant mirrors of a town without sun). New Sculta models `cermin_*`.
- New vehicle `helicopter`, built with the mesh builder of threejs-worldgen (the library has none); `drive()` turns its rotors by the second. New town `alpine`.

## 1.9 (2026-12-22)
- **Two more defaults** (`references/toon_look.md`): every 3D thing is modelled in Sculta, and vehicles, towns, villages and grass come from threejs-worldgen.
- New town `old_town` (300 years ago: stone streets, no lamps, signs or markings). New Sculta models `koin_*`.
- New short: `shorts/koin/` (why the rim of a coin is ridged).
- **No more holes in the world.** Every ground (`land`, `lawn`, and with them `city`) runs out to the horizon instead of stopping after 260 m, the sky under the horizon is the haze the ground
  melts into, and a crack in a wall is a dark line. The sky can turn with a rocking sea.
- **`npm run holes -- <entry> <composition>`** finds what a set leaves open before the full render, also sky where there should be ground, which the old check could not see.
- `tetes_kaca`, `pulpen` and `api_dinamit` fly with the swoop camera when they are rendered again.

## 1.8 (2026-12-22)
- **Swoop is the default camera of the toon look.** `swoop: false` on a shot brings back dash and drift; only `batu_rel` still keeps it. `takeStats` also counts `leaps` per minute. `via` works in `swoop` too.
- **Realistic animals are the default.** New in `public/animals/real`: dog, cat, horse, goat, chicken, rooster. `examples/town` uses them; the painted ones stay for shorts that ask for them.

## 1.7 (2026-12-22)
- **Realistic animals** (`kit/toon/real_animals.ts`, `npm run animals:real`, `npm run test:animals:real`): procedural-animals drawn by its own renderer (fur, wet nose, real eyes) inside the
  toon world: `realAnimal("lion")`, clips that blend (`from`), a tail to draw aside, a dyed coat (`paint`), `twin()` for a herd. Cow and lion are baked. `mountSun` now also lights them; the toon materials do not change.
- A gate can stay shut until the melt (`gate.from: 2`): the camera goes to an eye without making a hole in it.
- **Swoop** (`swoop: true` on a shot): the camera leaps off in 8 frames and runs out long, never standing still, measured frame by frame on the pirate reference.
- **The head bounces a little on every blink**, and `dash` makes one clear move per phrase with a rest after it (`via`, `takeStats().moves`).
- New short: `shorts/sapi_bermata/` (eyes painted on a cow's rump keep the lion away).

## 1.6 (2026-12-22)
- **New defaults of the toon look** (`references/toon_look.md`, "DEFAULTS"): Sculta things show their Material Maker coat plainly (`coatK`, new coat "worn"); ground and rock wear Material Maker
  (`kit/toon/terrain.ts`, new paint `desert`, new coat "stone"); every animal comes from procedural-animals (`kit/toon/animals.ts`, `npm run animals`); natural shape and movement come from
  FastNoiseLite (`roughen` in `kit/noise.ts`). `npm run test:coat`, `npm run test:animals`. Shorts made earlier come out with stronger coats on their Sculta things when rendered again.
- **Vehicles and heavy machines come from threejs-worldgen** (github.com/AskAlice/threejs-worldgen, Apache-2.0): 11 models in `public/vehicles`, `tools/vehicles/build.mjs`, `npm run test:vehicles`. They keep their own clean paint, without a Material Maker coat.
- New coat "burlap" and a sandbag; things made in code show their coat at 1.5.
- New shorts: `shorts/pulpen/` (why a pen cap has a hole) and `shorts/api_dinamit/` (an oil fire put out with dynamite).

## 1.5 (2026-12-22)
- **New short to copy: `shorts/batu_rel/`** (toon look, Indonesian, 63 s, one flying take): why the stones under a railway are loose. `checks.ts` fails when a person comes or goes in view.
- Nine Material Maker paints: granite, ballast, train paint and steel, soil, turf, roof tiles, old wood, concrete. Four Sculta models: locomotive, coach, track machine, platform bench.
- `@react-three/rapier` and `sculta-3d` are dependencies.

## 1.4 (2026-12-22)
- **Every object and every surface wears a Material Maker material.** What had only a plain colour (metals, mugs, blankets, bread, frames, window bars, moss, rubble, rails, doors) now gets one of 8
  near-white **coats** by itself and keeps its colour. A Sculta part gets it from the name of its material (`coatOf` in `kit/toon/models.ts`), the rest of the world from `toon({ coat })` in
  `kit/toon/look.ts`; no UVs needed. Only light, glass panes that glow and blades of grass stay without. `npm run test:coat`.
- **Heads and bodies have the shape of the references.** The head follows a template traced on ten reference heads instead of a circle; the body is a barrel with a flat hem and round shoulders that draw in
  under the head instead of a cone. `kit/drawn/head.ts`, `SHAPES` in `kit/drawn/body.ts`, `npm run test:shape`.
- **One soft crescent of shade on every head**, low on the right, measured in day, street, night and dusk light; the wide gradient over the whole face is gone. In a low sun the face goes from violet at the
  top to warm at the bottom. The dusk light on characters is warmer, measured on six faces.
- Fixed: the shoulder of a far arm no longer pokes through the shirt.

## 1.3 (2026-12-22)
Closer to the references: real things, real plants, real acting, and no cuts.

- **ONE FLYING TAKE is the default camera.** `toonFilm` plays a list of shots as one take: the camera flies into an opening of a story object (`gate`) and the next place is
  already alive inside it. `flyInto` / `flyOut` in `kit/camera/moves.ts`; `npm run test:take` checks 0 cuts and at most 60 px per frame. `cut: true` still gives a hard cut.
- **Small acts** (`kit/drawn/actions.ts`): `stuff` (things go into the shirt: it swells, corners poke out, the cheeks blow up, one lands on the head), `eat` (bite, crumbs, chewing with a full
  cheek, swallow; noodles with sticks), `drink` (the cup tips further with every gulp). Timed on the references frame by frame, tested in `npm run test:perform`.
- **New faces**: `shine` eyes (greed), a `gnash` mouth (straining) and a burglar's `mask` in `kit/drawn/face.ts`.
- **Talking letter by letter** (`kit/drawn/speech.ts`): ten drawings of the mouth, a new one every 2-3 frames, in-between drawings, a nod and a brow on the word that carries the clause, blinks in the pauses.
- **Things from Sculta** (`tools/props/`, 24 of them), **materials from Material Maker** (`tools/materials/`, 25) and **plants from ProcThreeTree** (`tools/plants/`), all in `public/`. The code-built stand-ins are gone.
- **Sound** (`audio/film_sound.mjs`): a film lists its sounds on the seconds of the picture (`SOUND`), earshot and sfx-tool make them, the script mixes, checks and muxes.
- **React Three Fiber**: `ToonFilm` runs in Remotion's `<ThreeCanvas>`.
- **New example** `examples/acting/` (16 s). The other two are now one take each and a little longer.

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
