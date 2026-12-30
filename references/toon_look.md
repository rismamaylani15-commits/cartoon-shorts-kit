# The toon look: painted world, drawn characters, realistic movement

Purpose: make a short that looks like the three reference videos (pirate cannonballs, prison tunnel, mirror and horse race). Read this
file for the set, the characters and the movement; `look_and_light.md` and `character_sheet.md` describe the older PBR look.

Complete examples to copy: `examples/cannonballs/` (four places, 18 s: deck by day, hold, beach battery with furnace, deck at dusk),
`examples/cell_and_field/` (two places, 10 s: prison cell from day to night, hilltop from day to sunset) and `examples/acting/` (one place, 16 s: money into the
shirt, noodles, talking, a doughnut, coffee). Each is one flying take.

## 1. How the look works
- **Paint is light.** Every colour is painted in a canvas texture. The light only multiplies it by three tints: `lit`, `shade` (side turned
  away from the sun) and `cast` (cast shadow). No tone mapping, no PBR; an HDRI only adds soft light and reflections (below). What you paint is the pixel you get.
- **One `Look` per time of day** (`kit/toon/look.ts`): `DAY`, `DUSK`, `CABIN`, `EMBER`, `NIGHT`, `ROOM`, `SUNSET`. `mixLook(a, b, k)` moves from
  one to the other. `setLook(look, { t, glows })` once per frame changes every material, the sky, the sea and the characters.
- **HDRI is a default of every new short** (`kit/toon/hdri.ts`): each look of `look.ts` names a photographed place of Poly Haven (CC0) and `toonFilm` loads them, nothing to call. `DAY` a clear sky, `DUSK` and `SUNSET` an evening sky, `CABIN` a cellar,
  `EMBER` a hearth, `NIGHT` a moonlit night (`hdriK: 0.7`), `ROOM` a plain room (0.7). It gives soft light from every side on all toon materials and reflections on metal, glazed china and glass, and turns by itself until its brightest light stands over the look's `sun`. The visible sky stays painted.
  A look made from another one takes over its place, so a set of its own names its own: `{ ...ROOM, hdri: "ballroom" }` for a palace, a cellar for a cave or a prison. `npm run hdri <name>` bakes any other 1k HDRI into `public/hdri`; `npm run test:hdri`. Shorts finished before
  this default keep their pictures with `toonFilm(sets, SHOTS, { hdri: false })`: do not copy that option into a new short.
- **Everything that glows is a lamp, and the shadows follow it** (`kit/toon/lamps.ts`, on with the HDRI, nothing to call). `fire()`, `candles()`, `sparks()`, `flash()`, `blast()` and every small toon part with `glow` 0.9 or more (lamp glass, embers)
  light what stands round them, show as a glint in metal and china, tint the faces near them and spread a soft glow. A thing of your own: `shine(o, { color, strength, reach })`, and `o.userData.lampK` = how much of it now (0 = out).
  A light the set returns from `at()` wins over the lamp in the same place. The two that count most at the `focus` of the shot throw shadows, which move with the thing and sway with a flame; the crescent on a head turns away from the strongest light. A person who stands before a light keeps his black ink: the glare is laid round him, not over him.
- **Roofs show their cover.** A roof seen from the ground or nearer wears real rows of tiles or straw: `cover([rect(3.3, 12.2), rect(5.06, 6.4), rect(11.2, 2, 0.12)])` (`kit/toon/roof.ts`) lays them over the plain roof of a
  Sculta thing, ring by ring from the eaves, with rolls along the hips; `scale` when the thing is drawn smaller. Never leave a plain red slope.
- **Seats.** The body sits less than 0.29 m behind the front edge of its seat (a thigh is 0.31 m long), so the knees are past the edge and the shins hang free. A seat higher than 0.3 m under someone important gets a footstool, and
  the feet rest on it (`seated(p, { on, floor })` with the floor on the stool). `shorts/keris/checks.ts` measures it.
- **Hats and cloth of Java**: `blangkon`, `kuluk` (the king's tall cap), `caping`, `bun` (hats); `batik` (parang or kawung) and `lurik` (layers). See `shorts/keris/people.ts`.
- **Where a fire, a candle or a lantern is the light of a place, give its look `sunShadow: 0`** (0.25 when a window helps): the shadows then fall away from that light, not from the look's `sun`. Leave it out in the open. A lamp one can see must look lit (a flame or a
  bright glass), and its own body casts nothing (`castShadow = false`), or it stands in its own light. Look at one still per lamp: does every shadow point away from it?
- Light and shadow agree: the crescent on the heads lies low on the right, so the key (`sun` of the look) comes from the upper left, and from a source one can see (a lantern, a window, the moon). Sunbeams and patches of light on the floor go along `-sun`. Example: `sunIn` and `LENTERA` in `shorts/cangkir/sets.ts`.
- **Lamps, fire and blasts are glows** (at most 4 per frame): `{ pos, color, strength, reach }`. They add warm light to the paint around them.
- **Depth comes from three things:** cast shadows, soft contact shade in every corner (`renderToon`, `kit/toon/ao.ts`) and painted seams that catch
  the light (`relief` in `toon()`). They make the world read as real 3D while the colours stay flat and clean.
- **tsl-textures on everything.** The paints and coats are node graphs of tsl-textures (`tools/materials/tsl.page.js`, colours and sizes in `tsl.json`), baked to a paint and a normal map in `public/mat/` by `npm run materials [name]`:
  `paint(name)` in `tex.ts` (`asphalt` and `dirt_road` for roads). No surface stays one plain colour: things from Sculta, ground, roads, stone, bark, leaves, roof tiles, vehicles, metal, cloth, glass, water, smoke, fire and blades of
  grass all wear one. A new one is a graph in `tsl.page.js` and a line in `tsl.json`. The few woven things (`sail`, `wicker`, `gingham`) are drawn by hand in `tex.ts`.
- **The world is a painted model** (`kit/toon/toy.ts`, on by itself in every new short): the world as a film of painted models, measured on the boat reference: one hard warm sun with dark shadows, blue light from the sky, no ink on the world (the
  people keep theirs), modelled clouds and smoke, a teal sea that reflects, hair as one soft mass, clothes with hems and stitches. Copy `shorts/kapal_raja/`. `look: "ink"` in `toonFilm` = the older drawn world with ink on everything, without push-ins on the speaker: only for the shorts finished before, never for a new one.
- **A lamp is the light of its neighbourhood**: the light side, the shine and the cast shadow of a thing are worked out from the lamps near it (two point lights with shadow maps to every side), so a shadow always falls away from the flame.
  Only the two strongest lamps near the action throw shadows. A closed room lit by lamps has `sunShadow: 0` in its look.
- **Coats.** `toon({ color, coat: "wood" })` lays a near-white coat over the colour: `wood`, `earth` (ground, sand), `stone`, `cement` (concrete), `wall`, `burlap`, `paint`, `metal`, `cloth`, `glass`, `leaf` (`COATS` in `look.ts`), in metres from three sides, so any
  shape works without UVs. A Sculta part gets its coat from the name of its material (`coatOf` in `models.ts`: "easel" is wood, "gravel" is earth), so name materials after what they are. Boards: `board(w, h, d, wood("#8a4a26"), paint("wood"), at)`, the grain runs along each board. Things made in
  code wear theirs at `coatK` 1.5, Sculta things at 1.9. `npm run test:coat`.
- **DEFAULTS for every new short (the user asked for them; leave one out only when asked):**
  1. **Every surface wears a tsl-textures paint** (the rule above). On Sculta things it shows plainly: `model()` lays it at `coatK: 1.9` with deeper relief.
  2. **Ground and rock too**: `land({ paint, height })`, `rock()`, `mesa()` in `kit/toon/terrain.ts` (paints `desert`, `sand`, `soil`, `turf`, `cliff`; coat "stone"). Never a plain colour.
  3. **Every animal is a realistic one from procedural-animals**, with fur, a wet nose and real eyes: `await loadReal(url, ["dog"])` in the film's `init`, `realAnimal("dog", { size: 0.7 })` from `kit/toon/real_animals.ts`, then `a.at("walk", frame)`. Never modelled by hand.
     Baked: dog, cat, horse, cow, lion (`idle`, `walk`, `run`; the lion also `stalk`), goat, chicken, rooster (`idle`, `walk`), and `cow_far` (light, for a herd on a hill). They repeat on the spot; move a walk by `a.speed("walk")` a frame and its feet do not slide. They look along +X; size 0.6-0.7 next to people.
     Another one = a line in `tools/animals/bake_real.mjs` (24 species; not in the list = take the nearest one and say so) and `npm run animals:real <name>`. Quality `medium` for an animal beside people, `high` for one that fills the picture. Copy `beast` in `examples/town/film.ts`.
     The painted and inked ones (`loadAnimals`, `animal` in `kit/toon/animals.ts`) only when the user asks for them.
     **Hundreds of one animal** (a queue, a march): `swarm(["toad_hop", "toad_idle"], 900, { keep: 0.1 })` from the same file, then `s.at((i) => ({ clip, f, p, ry, s }))`. Near ones `keep: 1`, far ones 0.08. Copy `toads` in `shorts/kodok_tebu/film.ts` (it also puts a hat on each).
  4. **Every village, town and city comes from threejs-worldgen** (`threejs-city`): `loadCity(url, "town")` after `film.init`, then `city("town", { clear: [[x, z, r]] })` from `kit/toon/city.ts`: `village` (houses on grass), `town` (shops with awnings), `city` (towers), `alpine` (wooden houses round a snowy square), `old_town` (300 years ago: flat stone streets, plaster and stone houses, no lamps, signs or markings; `shorts/koin`), `countryside` (Europe about 1780: a dense hamlet of 108 stone and timber-framed houses with shutters under straw and tiles, dirt lanes, garden walls, hedges, hay, a church, fields; the origin is its empty village green, the lane runs along -Z to the church, `bare: (x, z) => …` keeps the grass off a yard of your own, `.yards` = kitchen gardens to plant), `royaltown` (the old town of a king about 1700: cobbled streets, half-timbered houses wall to wall, churches; the origin is its paved market square), with roads, markings, lamps, benches and trees, closed to the horizon.
     The main street runs through the origin along X; `t.street(metres, right)` gives a place on it for a vehicle, `t.doors` every front door. Act within `t.near` metres of the origin: farther out the houses are plain. `clear` keeps trees out of the camera's way. Another town = a line in `tools/city/build.mjs` (size, seed), `npm run city`. Copy `examples/town/`.
     **A modern big city is `metropolis()` (`kit/toon/metropolis.ts`), the default whenever a short plays in one**: 14 worldgen buildings, each kept once and drawn thousands of times (instancing), towers in the middle, houses at the rim, parks, trees, crossings, moving traffic, hills round it. `loadVehicles(url, ["sedan", "pickup", "bus"])`, `loadCity(url, "metropolis")`, then `metropolis({ path, size })`; `path` = where the camera goes (full buildings near it, plain ones farther out), `live(t)` in `build` moves the traffic. `size` 0.3 for a flight over the skyline, 0.7 with `radius: 900` when people act in its streets (`clear: [[x, z, r]]` keeps the trees out of their way). Streets run along x = k × 130 × size and z = k × 110 × size; road y = 0, sidewalk y = 0.18 × size. `city("city")` stays for the shorts made with it. Copy `examples/big_city/`.
  5. **Grass comes from threejs-worldgen** (`threejs-grass`), as real blades that move in the wind, never painted on: `lawn()` (a grass ground to the horizon), `meadow()` (blades on a ground you have; `bare` keeps paths free), `grass(n, seed, place)` (single tufts), all in `kit/toon/grass.ts`.
     It looks like the hill of the reference: smooth plain green ground (lit `#439538`), separate tufts of thin upright blades (dark root `#245f28`, tip `#b5d793`), never an even carpet, and **small flowers in groups of 3-7**: white, pink, yellow and orange daisies that face the lens, purple and red spikes. `lawn()` and `city()` bring the flowers (`flowers: 0` = none); elsewhere add `blooms()` or `flowers()`.
     Presets: `lawn`, `toonMeadow`, `kentuckyBluegrass`, `goldenSavanna`, `autumnHaze`. Give `at` = where the people stand: the grass is thick there and thins out with distance. `city()` lays its lawn by itself (`grass: "goldenSavanna"` for another one).
  6. **Natural shape and natural movement come from FastNoiseLite** (`kit/noise.ts`): `hills()` and `roughen()` for terrain and rock, `noise()` and `wobble()` for fire, smoke, liquid, drifting sparks and sway. No sums of sines, no `Math.random`.
  7. **Vehicles, ships and heavy machines come from threejs-worldgen** (`threejs-vehicles`), never from Sculta: a line in `tools/vehicles/build.mjs`, `npm run vehicles`, then `loadVehicles(url, ["tractor"])` in the film's `init`, `model("tractor")`, and `drive(v, metres, steer, seconds)` rolls the wheels and turns the rotors. A kind the library does not have is built with its own mesh builder and finishes (`tools/vehicles/helicopter.mjs`). They wear the `paint` and `metal` coats.
     Steam trains baked so far: `steam_green`, `steam_red` (the American front of the 1890s, +Z the front) and the wagons `boxcar`, `boxcar_blue`, `boxcar_brick`; `train()` in `shorts/tabrak_kereta/sets.ts` couples them. The cab is open (floor, sill, fire door, gauges), so a driver can stand in it and jump out.
     Ships baked so far: `fishing_boat`, `tugboat`, `speedboat`, `barge`, `steamer` (y = 0 is the water line, +Z the bow). worldgen has no barge or rowing boat: such a hull is built in `tools/vehicles/build.mjs` with worldgen's own `MeshBuilder` (see `barge()`).
     It has cars, pickups, trucks with trailers, tractors, trains, boats, aircraft and rockets, but no crane, bulldozer or excavator of its own: put a Sculta arm on a tractor or truck (`lift_boom` in `shorts/api_dinamit`) and say so. They are full size: people here are about 1.4 m, so scale to 0.5-0.6.
  8. **Every 3D thing is modelled in Sculta** (the user asked for it): props, tools, machines, coins, furniture, shelves, signs with raised letters, doors, single buildings of the story, and the walls, beams and windows of a room. No `BoxGeometry` or `CylinderGeometry` stand-ins in a film.
     **The room of a king (throne room, palace hall) is always Sculta, never threejs-worldgen** (the user's rule): `jam_istana`, `throne`, `column`, `chandelier`, as in `shorts/jam_laut`, `shorts/kaca_tegang` and `shorts/tetes_kaca`; those three stay as they are.
     **Gold, silver and china shine by themselves**: name the Sculta material `gold`, `silver`, `coin_silver`, `china`, `ceramic_white`, `glaze`, `tile_teal` (the tiles of a bathroom, one box each on a `grout` wall; not `tile_roof`)... (`shineOf` in `models.ts`) and it mirrors the place. By hand: `metal("gold", { polish: 1 })`, `toon({ color, spec: 1, polish: 0.85 })`. Cloth of gold, silver paint and bare `pottery` stay dull. Name the stone of a temple `andesite_*` (fitted blocks) and the floors, columns and tables of a palace `marble_*` (veined, polished); `stone_*` is a rough broken rock and belongs outdoors.
     Not from Sculta: vehicles, towns and grass (worldgen, 4, 5, 7), animals (3), plants (ProcThreeTree), ground, sky and sea, the drawn people, and effects (fire, smoke, light, glints, marks, trails).
     One part of a machine that moves = one `.sculta` file with its pivot at the origin. A colour that changes = `mats: { name: toon({ color }) }` in `model()`. Letters: `text3d` is made of pixels, so take the outlines of a font as `extrude2d` polygons. Copy `tools/props/koin_*.sculta` and `shorts/koin/things.ts`.
- **Real shapes.** Things are modelled in Sculta (`tools/props/*.sculta`): `model(name, { px })` in `models.ts` loads one, the name of each material picks its paint. A new thing: write the
  `.sculta` file, `npm run props <name>`, `PREVIEW=dir` to see it. Do not build a stand-in from boxes in code.
- **Real plants.** Palms, figs, bananas, oaks, bushes and ferns are grown with ProcThreeTree (`tools/plants/`): `plant(name, { at, h })` and `plants([names], n, seed, place)` in `plants.ts`.
- **A crowd.** `crowd(places)` in `kit/toon/crowd.ts`: thousands of drawn people as flat cards that turn to the camera (`bakeCrowd(gl, styles)` in the film's `init`, after `film.init`); `at(cheer, show)` says which share of them jumps and which share has come. For people farther than about 8 m; nearer ones are actors. Copy `shorts/tabrak_kereta/`. A person with a `from` walks in from there as `show` goes from 0 to 1, each at an own moment; `at(cheer, show, flee)` with `flee` from 0 to 1 makes them run back. See `shorts/tabrak_kereta/sets.ts`.
- **Ink:** `inkAll(group, { px })` draws the brown outline. World 2.6 px at 1080 wide, the hero prop 4.2 px, far things none.

## 2. Measured colours (reference frames, sRGB)
| Place | Lit | Shade | Notes |
|---|---|---|---|
| Sky, day | top `#4a9be0`, middle `#6db6f3`, low `#b6d4ed` | | horizon band `#ffe6c3` |
| Sea, day | far `#7fbacc`, `#60b4ce` | near `#066e91` | short pale strokes, no foam noise |
| Rock | `#edc498` to `#ebd1b5` | `#726990` to `#c1a7ab` | peach light, lavender shade |
| Deck | `#d19d63`, `#bc895c` | cast `#a77852` | rail `#c39155`, red hull `#ce4e23` |
| Ship gun | `#cdd0e0` to `#fbe8cf` | middle `#697086` to `#81859b`, low `#40485a` | a bright band high on the barrel |
| Oak barrel | `#c17e4e` | `#874c22` | |
| Hold | wall `#ce814a`, floor `#d19458` | beam `#7c451f` to `#995c28` | warm lamp |
| Brick furnace | `#cb5523`, cream mortar | ceiling inside `#3a170a` | inside `#feae5f`, `#f68e4f`; hot ball `#cf6f34` |
| Flagstone | `#d1baa0` | | |
| Deck, dusk | `#a06046` | `#674949` | bulwark `#9d2512` to `#832811` |
| Rock, sea and sky, dusk | rock `#f29463`, `#de8b6b` | sea `#7c5161` to `#4f3452` | sky `#7b4d70` at the top to `#ff9c78` |
| Cell, day | block wall `#cdcaca` to `#d8d5d4`, blue band `#688cae`, line `#33506a` | | floor `#5e3544`, light shaft `#e1ebf1` |
| Cell, night | wall `#42455d` to `#4f5267` | `#0b1755` | floor `#301326` |
| Field, day | grass `#419937` to `#70b158`, path `#9b893c`, fields `#73a56c` to `#d4e09b` | grass `#1b6f24` | sky `#81c3f7`, far hill `#b8d4e1`, mirror frame `#c09839` |
| Field, sunset | grass `#596e26` to `#6f7235`, path `#8c5b34` | | sky from the top `#302383`, `#973aa7`, `#fc6e70`, `#fc9861` at the horizon |

Captions (`ToonCaptions`): Libre Franklin 900, white, 76 px at 1080 wide, black outline 6 px and a hard shadow, baseline at 71.6 % of the height, one
or two words at a time.

Compare by measuring: put your frame beside a reference frame at 540x960 and read the same patch in both. More than ~12 levels off in a channel is visible.

## 3. The world is closed
**No world may be cut off.** A character, a prop or a set that ends in nothing breaks the picture at once.
- Build every set so the camera can turn 360°: a ship has a bow, a stern, both rails and a hull below; a room has four walls and a ceiling; an island
  slopes into the sea all round; the sky dome and the sea go everywhere.
- The kit closes a world by itself: `land()` and `lawn()` draw their rim out to the end of the picture, the sky under the horizon is the haze the ground melts into, and a crack in a wall is a dark
  line, never a bright hole. That hides a fault, it does not mend it: **before every full render run `npm run holes -- <entry> <composition>`**: it draws the film small with every hole in magenta (a
  crack in a set, sky where there should be ground) and must say PASS. A finished video shows no magenta any more, so `world_holes.py` on it proves nothing.
- A sea that rocks around a ship takes the sky with it: `sky.rotation.copy(out.rotation)` (see `kapal` in `shorts/minyak_laut/sets.ts`), or a strip opens at the horizon.
- Before animating, look at the set once in every direction (8 stills, 45° apart, from the camera's place).
- Whatever leaves the frame leaves on purpose. Heads, hats and hands stay clear of the frame edge; if they do not, move the camera back or open the lens
  (`fov` 60 to 70, vertical), do not shrink the character.
- Things far away melt into `fog` before they end.
- When hills hide the low part of the sky, start its bands above them: `sky.map(([h, c]) => [h === 1 ? 1 : h ? 0.2 + 0.66 * h : 0, c])` (see `dusk` in
  `examples/cell_and_field/film.ts`). The warm band at the horizon is lost behind the hills otherwise.

Pieces: `world.ts` (sky, clouds, sea, sea stacks, arch, waterfall, island, palms, jungle, far range), `props.ts` (guns, barrels, chest, crates, rope,
bulwark, shrouds, sails, flags, far ship, furnace), `places.ts` (block walls, bunk, bars, slit window, floor hole, shovel, farmland, grass, flowers,
telegraph line, big mirror, tripod, basket), `tex.ts` (planks, bricks, flagstones, fort stones, grass, sand, sailcloth, signs), `fx.ts` (blast, smoke,
splinters, sparks, flash, sun shaft; each has `.at(age in seconds)`). New places are made of the same functions: `examples/cannonballs/sets.ts` shows a ship, a room
and an island, `examples/cell_and_field/sets.ts` a closed cell and open land.

## 4. The characters
Cards drawn by code (`kit/drawn/`), one drawing per frame, at the size the shot needs. A white head with a wide hat, a small barrel body, thin black limbs with round
ends, one warm-black line (`#2b1a20`, never pure black).
- **The head is no circle.** Every head uses one template traced on the references (`kit/drawn/head.ts`): flat at the upper right, straight low sides, the chin a little to the left; the ink is thin on
  the left (0.02 D) and thick on the right and under the chin (0.05 to 0.075 D). It does not mirror when the face turns.
- **The body is a barrel, no cone** (`SHAPES`, `widthAt` in `body.ts`): 0.67 D wide at the middle, a flat hem with round corners, round shoulders that draw in to 0.5 D under the head, so there is a small
  dent where the head sits on the body. `npm run test:shape` holds both to the measured numbers.
- **One soft crescent of shade on every head** (`CRESCENT` in `build.ts`): the face is flat, then a lavender band (× 0.91, 0.885, 0.945) follows the outline from the right to under the chin, full for
  0.05 D and gone after 0.14 D. It stays on the right of the picture when the head tilts and follows full cheeks. The light of the scene only tints the head. A low sun (`rim`) also makes the face
  violet at the top and warm at the bottom.
- `CAST` in `cast.ts` has the people of the three references as data. **Copy one and change it** for your own short: a hat, a base colour and two or three
  layers make a new person. A published short needs its own people, not the reference channel's.
- Eyes: `lid` (calm), `dot`, `O` (shock), `arc` (happy), `chevron` (squeezed shut), `shine` (greed: big black eyes full of light). Mouths: `gnash` (straining), `line`, `smirk`, `smile`, `grin`, `lens`, `o`, `teeth`, `wavy`, `frown`. `sweat` adds drops. `wear.glasses`: `round`, `shades`, `aviator`, `monocle`, `mask` (a burglar's black band).
- `fat` and `loot` of a pose fill a shirt and let things poke out of it, `cheeks` of a face stuffs the cheeks, `bits` leaves crumbs, foam or noodles on the lips, `sweat` a drop. The acts below use them.
- `stageActors(scene).show(camera, height, [{ pose, style }])` every frame. Positions in D (0.5 m); `toD()` converts metres.

## 5. Realistic movement
`perform(script, t)` (`kit/drawn/perform.ts`) turns a few key poses into a body that moves like one. Never key every frame by hand.
```ts
const script: Script = { seed: 4, keys: [
  { t: 0, at: [-0.6, -3], turn: -2.5, weight: 0.5 },                       // stands, weight on the right leg
  { t: 0.97, turn: -0.45, k: 1.7, hip: 1.05, handR: [0.62, 1.25, 0.05] },  // snaps round, hand up
  { t: 1.9, at: [0.04, -2.1], lean: [0.05, 0.12] },                         // walks there: real steps
], hits: [{ t: 0.97, dir: [0.35, 0.7] }], jumps: [{ t: 1.12, h: 0.26 }], words };
```
- What it does for you: anticipation before a big move, hips first and hands last, a small overshoot and a settle, planted feet, heel-to-toe steps with the hips
  over the standing leg, ballistic jumps, a push from every hit, breathing, weight shifts, blinks and talking mouths.
- What you do: one key per beat (0.5 to 1.2 s apart), eyes and head on the thing that matters, `k` for the energy (0.6 heavy, 1 natural, 1.7 startled).
- **A hand that holds something** uses `handRAt` / `handLAt` (a world point). For a thing that moves, set the hands from the thing after `perform` (see `fix` in `film.ts`: the ladle, the shovel).
- Things obey the same physics: a gun recoils and rolls back (`swing`), a mug thrown up falls at g, splinters bounce on the floor.
- `npm run test:perform` must say PASS on every line after any change to it.

### Talking (`kit/drawn/speech.ts`, on by itself when a script has `words`)
Measured frame by frame: a new drawing of the mouth every 2-3 frames (10 drawings: shut, m/b/p, wide a, small a, e with both rows of teeth, i, o, u, n, f with the upper lip), one in-between drawing
before every wide mouth, one wide mouth per word. The head hardly moves: it dips on the word that carries the clause, one brow and a raised hand go with it, and the eyes blink in the pause. On EVERY blink the head bounces a little: up 0.06 D and 2 to 3 % wider
3 frames after the lids close, calm 8 frames later (`perform` does it by itself).
`spread("text", at, rate)` gives words without a voice. With a voice, pass its real word times.

### Sitting (`seated` and `sit` in `kit/drawn/actions.ts`)
Never seat somebody by lowering `hip`: the legs then go straight down through the seat and he reads as standing in front of it. `seated(pose, { on: [x, top of the seat, z] })` (all in D) puts the body
on the seat, the thighs on top of it, the knees past its front edge (keep that edge less than 0.45 D from the middle of the body) and the shins down from there: hanging, on the floor, or on a rung
(`tuck`). `k` goes from standing to sitting. `sit()` is the same as an act. And nobody stands right in front of a trestle or a crate that could be taken for his seat.

### Small acts (`kit/drawn/actions.ts`)
Do not key these by hand. An act brings its key poses and the fine work on top, and tells the film where the thing is.
```ts
const LOOT = stuff({ t: 0.55, side: -1, n: 3, reach: [-0.72, 0.5, 0] });          // three loads from a pile into the shirt, then full cheeks and one on the head
const BITE = eat({ t: 5, side: 1, bites: 2, from: [0.4, 0.9, 0.42], grip: [[0.11, 0.25], [0.03, 0.27]], crumbs: "#e6b06a" });
const SIP = drink({ t: BITE.end, side: -1, gulps: 3, cup: { r: 0.11, h: 0.21 } });
actors: [acted(CAST.guard, { seed: 3, keys: [...] }, BITE, SIP)]                   // instead of { style, script }
```
| Act | What happens, in frames at 30 fps |
|---|---|
| `stuff` | 6 lean and reach, weight on that leg; bundle in the hand; 4 to the chest, the other hand comes to meet it; pressed there; gone down the collar in 2-3; the shirt swells past its new size and settles in 5; 19 for a load. A corner sticks out of the collar, then between the buttons, then at the pocket. `full`: cheeks pop, eyes O, one more lands on the head, the knees give. `out: true` = taken out again, the shirt gets thinner |
| `eat` | the hand comes up in 6-8, the mouth opens on the way and shuts on the food, the head jerks back, the piece is gone in that frame, crumbs; the jaw goes round every 6, one cheek full and less with every turn; a swallow. `dip` and `noodles`: sticks down into the cup, up with a load, slurped in 11 |
| `drink` | the cup dips, comes up in 6 and touches the lip, the head goes back, the eyes shut; the cup tips further with every gulp (8 each), cheeks fill and empty; down, "aah"; `foam` and `wipe`: the other hand wipes the mouth |

- Things for the hand: `cash`, `noodleCup`, `chopsticks`, `donut(0 | 1 | 2)`, `mug` in `props.ts`. `hold(thing, hand, cam, offset, roll)` puts one in a hand, `onHead()` on the head, `steam()` (`fx.ts`) over a cup.
- Fire has the shape of fire, never cones or balls: `fire(w, h, { n })` (`fx.ts`) draws licking tongues in layers with a pale heart, `candles(model)` puts a living flame on every wick of a Sculta candelabrum or chandelier; call `.at(t, k)` / `.burn(t)` every frame.
- The thing changes on the frame the act says: `LOOT.thing(pose, t)`, `BITE.eaten(t)`, `SIP.roll(t)`. The sound does too: `LOOT.beats`, `BITE.beats`, `SIP.beats`.
- No reference shows a whole bite or a whole sip; those two are staged in the reference's tempo.

## 6. Order of work for a new toon short
1. Copy `shorts/batu_petir/` to `shorts/<name>/`: one world, the camera of the user's reference (`glide: true` on every shot, `references/camera_and_cuts.md` §2). Write the shot list in `film.ts`: set, look, camera stations, actors (`words` for those who speak), effects. The camera flies to the next place; a whip (`whip` on the station) into a room, out of it and into the night, and between two sets that cannot be one world.
   `toonFilm(sets, shots)` (`kit/toon/player.ts`) plays it: a shot is only data, and `look`, `fix` and `build` may change with the time.
2. Build the sets in `sets.ts`, closed on every side. One still per set, beside a reference frame.
3. Write the actors' keys on the word times of the voice. Then effects and camera kicks on the same seconds.
4. Run `npm run holes`, render without captions at `--scale=0.5`, run `flaw_scan.py` (cuts and hits go in the meta file) and `tools/camera_ref/glide.py` (the camera against the reference, must say PASS), look at one contact sheet.
5. Write `SOUND` in `film.ts` from the same seconds and run `audio/film_sound.mjs` (`references/sound_and_subtitles.md` §3).
6. Final render with captions.

## 7. Traps found while building it
| Symptom | Cause | Fix |
|---|---|---|
| Bricks or boards run the wrong way | the grain follows the longest side of a part | `level: true` on the texture (courses stay horizontal) |
| A room is dark everywhere | its ceiling casts a shadow on all of it | parts of a room do not cast; only props and people do |
| Pieces of one wall show seams | each part starts its own texture | give them one shared UV, no ink between them |
| A texture is stretched or banded | the toon shader ignores the texture's own `repeat` | set the UVs on the geometry (`rep()`) |
| A character is cut by the frame edge | narrow lens in a small room | `fov` 60 to 70 and the camera at an angle to the wall |
| A hole in the hull looks like a flower | regular shards | uneven angles and lengths (`breach`) |

## Fights: attack effects
Slashes, fire, water, thunder and shock waves of a fight come from **rollshade** (`npm run vfx`, see `tools/vfx/bake.mjs`), laid over the rendered film by its own camera and clock. Keep `look: { core: 0, hot: 0.05, limit: 0.9 }`, or the blows burn white over the faces, and let the clock of the effects run on at a third of its speed in slow motion. In the film itself keep the kit's own flashes small: two bright effects on one blow hide the people. 46 moves, 11 elements: `tools/vfx/node_modules/rollshade/README.md`.
