// Cangkir · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/cangkir/sound.ts --bundle --platform=node --format=esm --outfile=out/cangkir/sound.mjs && node out/cangkir/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/stone", db = -16, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }), long = (t: number, db = -12) => fly(t, db, "whoosh/long"),
  /** into an opening */ into = (t: number, db = -9): Cue => ({ t, s: "whoosh/deep", db }),
  /** a cup on a cup, a board of cups */ china = (t: number, db = -14, rate = 1, pan = 0): Cue => ({ t, s: "glass/clink", db, rate, pan, max: 0.5 }),
  coin = (t: number, db = -13, rate = 1, pan = 0): Cue => ({ t, s: "coin/bright", db, rate, pan }), laugh = (t: number, db = -17, max = 1.0, pan = 0, rate = 1): Cue => ({ t, s: "laugh/person", db, max, pan, rate }), gasp = (t: number, db = -13, max = 0.5, pan = 0): Cue => ({ t, s: "gasp/breath", db, max, pan });
const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14] = START, SLAM = T.no + 0.04;
/** the vault with a fire in it */
const VAULT = (a: number, b: number, fire = -27, s = "fire/large"): Bed[] => [{ a, b, s: "room_tone/quiet", db: -27, rate: 0.75, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 }, { a, b, s, db: fire, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 }];
const BEDS: Bed[] = [
  // the prison (the first and the last picture have the same air), the market square
  ...VAULT(0, S1 - 0.2, -33, "fire/small"), { a: S1 - 0.4, b: S2 - 0.2, s: "forest/morning", db: -33 }, { a: S1 - 0.4, b: S2 - 0.2, s: "wind/open", db: -35 }, { a: T.one, b: 10.6, s: "crowd/cheer", db: -24, up: 0.15, down: 0.8 }, ...VAULT(S2 - 0.4, S3 - 0.3, -32, "fire/small"),
  // night; the king's room, his army; the room again
  { a: S3 - 0.4, b: S4 - 0.3, s: "night/crickets", db: -26 }, { a: S3 - 0.4, b: S4 - 0.3, s: "wind/trees", db: -33 }, { a: S4 - 0.4, b: 29.6, s: "room_tone/quiet", db: -26 }, { a: 29.2, b: S5 - 0.2, s: "wind/open", db: -31, up: 0.3 }, { a: S5 - 0.4, b: S6 - 0.3, s: "room_tone/quiet", db: -26 }, { a: S5 - 0.4, b: S6 - 0.3, s: "fire/small", db: -36 },
  // under the ground
  ...VAULT(S6 - 0.5, S8 - 0.2, -28), { a: T.blaze - 0.1, b: 42.0, s: "fire/large", db: -20, up: 0.1, down: 1.2 }, ...VAULT(S8 - 0.4, S9 - 0.2, -28), { a: T.fire, b: S9 - 0.1, s: "fire/large", db: -17, up: 0.2, down: 0.3 }, ...VAULT(S9 - 0.4, S10 - 0.3, -34, "fire/small"),
  // inside the wall of the cup; the heat; the glass that runs
  { a: S10 - 0.5, b: S11 - 0.2, s: "underwater/deep", db: -29 }, { a: S10 - 0.5, b: T.heat, s: "note/singing_bowl", db: -30, up: 0.8, down: 0.8 }, { a: 62.7, b: 68.2, s: "fire/large", db: -20, up: 0.7, down: 1.4 }, { a: T.runs, b: S11 - 0.3, s: "pot/boil", db: -24, rate: 0.6, up: 0.4 },
  ...VAULT(S11 - 0.3, S13 - 0.2, -29), { a: T.sugar - 0.1, b: 70.5, s: "pan/sizzle", db: -21, up: 0.1, down: 0.3 },
  // the factory by day; the prison
  { a: S13 - 0.4, b: S14 - 0.2, s: "forest/morning", db: -32 }, { a: S13 - 0.4, b: S14 - 0.2, s: "factory/workshop", db: -30 }, { a: T.factory, b: 79.4, s: "crowd/cheer", db: -25, up: 0.15, down: 1.0 }, ...VAULT(S14 - 0.4, END, -33, "fire/small"),
];
const CUES: Cue[] = [
  // the king rattles at the bars; gold! no, a cup
  { t: T.rattle, s: "gate/metal", db: -9, max: 0.9, pan: 0.2 }, { t: T.rattle + 0.02, s: "chain/rattle", db: -13, max: 0.5, pan: 0.2 }, { t: T.rattle + 0.05, s: "impact/metal", db: -14, max: 0.6 }, gasp(T.rattle + 0.1, -18, 0.4, -0.3), fly(0.9, -16), { t: T.gold, s: "shine/glint", db: -15, pan: 0.2 }, coin(T.gold + 0.06, -18), { t: 2.42, s: "suck/in", db: -14, max: 0.4 }, { t: T.spit, s: "pop/mouth", db: -8 }, { t: T.spit + 0.05, s: "blow/puff", db: -14 }, china(T.cup, -9, 1.1, -0.2), { t: T.cup + 0.02, s: "error/fall", db: -19, max: 0.8 }, into(3.75, -10),
  // fifteen silver coins, one of gold
  long(4.45, -14), { t: T.boast, s: "note/pizzicato", db: -16 }, ...every(T.boast + 0.42, 7.0, 0.075, (t, i) => coin(t, -17 - (i % 3), 0.85 + 0.03 * i, 0.4 * Math.sin(i))), { t: 7.12, s: "magic/cast", db: -15, max: 0.9 }, { t: 7.2, s: "whoosh/spin", db: -13 }, { t: T.turn + 0.3, s: "blow/puff", db: -8 }, { t: T.turn + 0.32, s: "boom/deep", db: -17, max: 0.6 }, coin(T.one - 0.04, -7, 0.85), { t: T.one, s: "shine/sweep", db: -14 }, { t: T.one + 0.05, s: "success/triad", db: -19 }, { t: T.one + 0.1, s: "applause/audience", db: -22, max: 1.2 },
  // it was a trick: they fall out of his sleeve
  ...steps(8.95, 10.0, 0.13, "step/stone", -17, 0.3, 0), fly(9.0, -15), ...Array.from({ length: 15 }, (_, i): Cue => ({ t: T.trick + 0.22 + 0.035 * i, s: i % 3 ? "coin/drop" : "coins/floor", db: -15 - (i % 4), rate: 0.95 + 0.02 * i, max: 0.35, pan: 0.15 })), { t: T.trick, s: "error/double", db: -17 },
  // two kings run in and pull at him; the coin flies
  ...steps(10.7, 11.35, 0.13, "step/stone", -14, -0.7, -0.3), ...steps(10.76, 11.4, 0.13, "step/stone", -14, 0.7, 0.3), { t: T.believe, s: "note/harpsichord", db: -17, max: 0.7 }, gasp(T.believe + 0.06, -15, 0.4), ...every(12.44, 12.96, 0.13, (t, i): Cue => ({ t, s: "cloth/rustle", db: -12, max: 0.2, pan: i % 2 ? 0.4 : -0.4, rate: 1.1 })), { t: 12.55, s: "swing/creak", db: -15, rate: 1.3, max: 0.5 }, coin(T.tug - 0.08, -8, 0.9), { t: T.tug - 0.04, s: "whoosh/spin", db: -10 }, into(13.2, -11),
  // "make me gold!"; the gate, the lock
  { t: T.order + 0.02, s: "timpani/hit", db: -13, max: 0.8 }, gasp(14.3, -19, 0.4, -0.2), { t: 14.42, s: "stamp/press", db: -17 }, { t: 16.42, s: "swing/creak", db: -13, rate: 0.8, max: 0.4 }, { t: T.shut + 0.02, s: "gate/metal", db: -4, max: 1.2 }, { t: T.shut + 0.02, s: "impact/metal", db: -8 }, { t: T.shut + 0.02, s: "impact/deep", db: -13, max: 0.8 }, { t: T.lock, s: "lock/key", db: -7, pan: 0.2 }, { t: T.lock + 0.22, s: "lock/latch", db: -9, pan: 0.2 },
  // he mixes, he burns, again and again
  into(17.45, -13), { t: T.blend, s: "bottle/clink", db: -12 }, { t: T.blend + 0.08, s: "water/pour", db: -13, max: 0.5 }, { t: T.blend + 0.3, s: "drip/bubble", db: -14 }, ...steps(18.6, 19.0, 0.12, "step/stone", -14, -0.2, 0.3), { t: T.burn, s: "fire/whoosh", db: -9, pan: 0.2 }, { t: T.burn + 0.22, s: "explosion/near", db: -14, max: 0.9, pan: 0.2 }, gasp(19.42, -13, 0.4), ...steps(19.78, 20.1, 0.12, "step/stone", -15, 0.3, -0.2), { t: T.again, s: "bottle/clink", db: -13, rate: 1.1 }, { t: T.again + 0.1, s: "water/pour", db: -14, max: 0.4 }, { t: T.again + 0.3, s: "drip/bubble", db: -15, rate: 1.1 }, into(20.55, -14),
  // "where is the gold?"
  { t: 20.5, s: "bottle/clink", db: -18, rate: 0.9 }, { t: T.where - 0.04, s: "knock/wood", db: -14, pan: -0.3 }, laugh(T.mock, -11, 0.95, -0.3, 0.9), { t: T.mock + 0.1, s: "error/double", db: -18 }, long(22.55, -10),
  // he runs, he is caught
  { t: T.flee, s: "whoosh/rope", db: -12 }, { t: T.flee + 0.24, s: "land/concrete", db: -9 }, ...steps(23.8, 24.3, 0.125, "step/stone", -13, 0.1, 0.4), ...steps(23.76, 24.34, 0.14, "step/stone", -12, -0.6, -0.2), { t: T.caught, s: "impact/slam", db: -10, max: 0.8 }, { t: T.caught + 0.02, s: "chain/rattle", db: -12, max: 0.6 }, gasp(T.caught + 0.04, -11, 0.4), { t: T.caught + 0.04, s: "sting/soft", db: -15 }, into(24.9, -11),
  // the king is mad about china
  { t: S4 + 0.15, s: "note/harpsichord", db: -16, max: 1.0 }, long(25.7, -15), { t: T.king, s: "note/pizzicato", db: -16, rate: 0.9 }, { t: T.mad, s: "kiss/lips", db: -14 }, ...Array.from({ length: 5 }, (_, i): Cue => ({ t: T.mad + 0.08 + 0.08 * i, s: "pop/bubble", db: -16, rate: 0.9 + 0.1 * i, pan: -0.3 + 0.15 * i })), { t: 27.5, s: "heart/beat", db: -13, max: 0.8 }, { t: T.china + 0.14, s: "tap/glass", db: -8 }, china(T.china + 0.15, -15, 0.8), { t: T.china + 0.2, s: "shine/glint", db: -14 },
  // over him, out of the window: six hundred soldiers for a vase
  long(28.7, -9), { t: 29.1, s: "curtain/draw", db: -17, max: 0.6 }, ...every(29.56, 30.66, 0.17, (t, i): Cue => ({ t, s: "step/gravel", db: -14, max: 0.2, pan: -0.3, rate: 0.95 + 0.05 * (i % 2) })), { t: T.soldiers - 0.1, s: "drum/roll", db: -17, max: 0.5 }, ...every(T.soldiers + 0.3, S5 - 0.3, 0.25, (t, i): Cue => ({ t, s: i % 2 ? "step/gravel" : "snare/tight", db: i % 2 ? -11 : -17, max: 0.3 })), ...every(T.soldiers + 0.3, S5 - 0.3, 0.5, (t): Cue => ({ t, s: "step/gravel", db: -9, max: 0.3, rate: 0.85 })), { t: 31.1, s: "cloth/rustle", db: -15, max: 0.25 }, china(T.vase, -11, 0.75), { t: T.vase + 0.04, s: "shine/glint", db: -14 }, into(31.45, -10),
  // nobody in Europe knows how
  fly(32.3, -15), { t: T.none, s: "error/double", db: -15 }, china(T.none + 0.06, -17, 0.6, -0.4), { t: T.how, s: "note/pizzicato", db: -15, rate: 0.7 }, { t: T.how + 0.04, s: "sigh/person", db: -18, max: 0.8 }, ...steps(34.18, 34.95, 0.15, "step/tile", -17, 0.6, 0.2), ...steps(34.55, 35.0, 0.15, "step/tile", -18, -0.6, -0.2), { t: 35.95, s: "tap/glass", db: -12 }, { t: T.white, s: "timpani/hit", db: -12, max: 0.8 }, { t: T.white + 0.02, s: "shine/sweep", db: -16 }, into(36.4, -12),
  // down the stairs to the kiln that glows
  ...steps(37.0, 38.3, 0.17, "step/stone", -12, -0.4, -0.2), ...steps(37.4, 38.7, 0.17, "step/stone", -14, -0.5, -0.3), { t: T.moved, s: "chain/rattle", db: -20, max: 0.4, pan: -0.3 }, long(38.4, -12), ...steps(38.4, 39.4, 0.13, "step/stone", -15, -0.2, 0.1), { t: T.kiln - 0.08, s: "door/creak", db: -11, max: 0.6, pan: 0.1 }, { t: T.kiln + 0.3, s: "impact/metal", db: -17, max: 0.4 }, { t: T.blaze, s: "fire/whoosh", db: -5 }, { t: T.blaze + 0.02, s: "boom/deep", db: -13 }, gasp(T.blaze + 0.05, -13, 0.4),
  // every earth
  ...every(41.06, 41.66, 0.22, (t, i): Cue => ({ t, s: "land/dirt", db: -13, rate: 1.1 + 0.08 * i, pan: i % 2 ? 0.2 : -0.2 })), { t: T.tried, s: "drop/sack", db: -13, rate: 1.2 }, into(41.75, -13),
  // cracked, melted, crumbled
  { t: T.crack, s: "break/rock", db: -6, max: 0.5, rate: 1.2, pan: -0.2 }, { t: T.crack + 0.02, s: "twigs/snap", db: -11, max: 0.3 }, { t: 42.95, s: "water/plop", db: -12, rate: 0.7 }, { t: T.melt, s: "drain/gurgle", db: -10, max: 0.8 }, { t: T.melt + 0.05, s: "water/sizzle", db: -15, max: 0.8 }, { t: T.crumble, s: "break/crate", db: -9, max: 0.6, pan: 0.2 }, { t: T.crumble + 0.06, s: "land/dirt", db: -9, rate: 0.9 }, { t: T.crumble + 0.1, s: "stream/trickle", db: -20, max: 0.6 }, { t: 44.3, s: "sigh/person", db: -15, max: 0.8 },
  // swept away; a tea pot, hard as stone, but red
  { t: 45.08, s: "swing/heavy", db: -11 }, { t: 45.4, s: "break/rock", db: -15, max: 0.5, pan: -0.5 }, { t: T.pot, s: "success/triad", db: -14 }, { t: T.pot + 0.02, s: "shine/glint", db: -13 }, { t: 46.3, s: "tap/glass", db: -13, rate: 0.8 }, { t: T.stone - 0.16, s: "swing/heavy", db: -12 }, { t: T.stone, s: "hit/metal", db: -8 }, { t: T.stone, s: "knock/hollow", db: -8 }, { t: T.stone + 0.02, s: "note/metal_ping", db: -14, max: 0.8 }, ...steps(46.4, 47.2, 0.14, "step/stone", -15, 0.7, 0.4), { t: T.red, s: "error/fall", db: -11 }, { t: T.red + 0.02, s: "note/pizzicato", db: -14, rate: 0.6 }, into(48.35, -12),
  // a clay as white as flour
  ...steps(49.0, 49.85, 0.14, "step/stone", -14, 0.7, 0.3), { t: 50.18, s: "drop/sack", db: -7 }, { t: 50.2, s: "blow/puff", db: -14 }, gasp(50.2, -16, 0.4, -0.1), { t: 50.8, s: "land/dirt", db: -15, rate: 1.3 }, { t: T.flour, s: "blow/puff", db: -8, rate: 1.1 }, { t: T.flour + 0.02, s: "note/harp", db: -14, max: 1.2 }, laugh(T.flour + 0.15, -17, 0.7, 0.3),
  // the ground stone; the fire; twelve hours
  { t: 52.45, s: "knock/wood", db: -15 }, { t: T.powder - 0.08, s: "step/pebbles", db: -11, max: 0.5, rate: 1.2 }, ...every(53.12, 53.42, 0.1, (t): Cue => ({ t, s: "step/mud", db: -14, max: 0.2 })), { t: 53.5, s: "step/gravel", db: -12 }, { t: T.fire + 0.02, s: "swing/heavy", db: -13 }, { t: T.fire + 0.12, s: "fire/whoosh", db: -5 }, { t: T.fire + 0.14, s: "boom/deep", db: -14 }, ...every(T.twelve, S9 - 0.25, 0.1, (t, i): Cue => ({ t, s: i % 2 ? "tock/wood" : "tick/wood", db: -12 })), into(54.6, -9),
  // up before the candle: his fingers come through
  { t: 55.4, s: "wind/window", db: -30, max: 1.0 }, { t: T.lift, s: "tap/glass", db: -14 }, { t: T.lift + 0.04, s: "cloth/rustle", db: -19, max: 0.3 }, { t: 56.4, s: "rise/tension", db: -23, max: 1.2 }, fly(T.candle - 0.2, -16), { t: T.candle + 0.02, s: "match/strike", db: -19, max: 0.4 }, { t: T.fingers, s: "note/felt_piano", db: -14 }, { t: T.through, s: "shine/air", db: -13 }, { t: T.through, s: "note/tubular_bell", db: -15, max: 1.4 }, gasp(T.through + 0.02, -10, 0.5, 0.2), into(59.15, -10),
  // light in clay?
  { t: 59.65, s: "sub/drop_long", db: -17 }, { t: T.light, s: "swell/air", db: -13 }, { t: T.light + 0.04, s: "note/glass_pluck", db: -14 }, long(61.6, -14), { t: T.clay, s: "knock/hollow", db: -10, rate: 0.8 }, { t: T.clay + 0.16, s: "knock/hollow", db: -12, rate: 0.9 },
  // the white clay stands the heat
  { t: T.heat - 0.05, s: "fire/whoosh", db: -8 }, { t: T.heat, s: "rumble/quake", db: -19, max: 1.4 }, { t: 64.3, s: "note/pizzicato", db: -16 }, { t: T.stands - 0.02, s: "land/heavy", db: -8 }, { t: T.stands + 0.1, s: "land/concrete", db: -13 }, { t: T.stands, s: "success/fifth", db: -17 },
  // the stone melts to glass and fills every gap
  fly(65.7, -15), { t: T.grains, s: "step/pebbles", db: -13, max: 0.4 }, ...Array.from({ length: 9 }, (_, i): Cue => ({ t: T.runs + 0.11 * i, s: i % 3 ? "drip/bloop" : "water/plop", db: -13, rate: 0.75 + 0.05 * i, pan: 0.5 * Math.sin(i * 2) })), { t: T.glass, s: "shine/sweep", db: -11 }, { t: T.glass + 0.03, s: "note/glass_pluck", db: -11 }, { t: T.fills, s: "drain/gurgle", db: -13, rate: 0.7, max: 0.9 }, into(68.25, -11),
  // like melted sugar on nuts
  { t: T.sugar, s: "drink/pour", db: -11, max: 0.7, rate: 0.75 }, { t: T.sugar + 0.1, s: "water/sizzle", db: -15, max: 1.0 }, { t: T.glues, s: "tape/peel", db: -15, max: 0.4 }, { t: T.nuts, s: "twigs/snap", db: -11, max: 0.3 }, { t: T.nuts + 0.04, s: "shine/glint", db: -14 }, into(70.8, -14),
  // cool, white, hard
  { t: 71.45, s: "water/sizzle", db: -17, max: 0.7 }, { t: T.cool - 0.08, s: "blow/puff", db: -10 }, fly(T.pure - 0.2, -15), { t: T.pure, s: "note/harp", db: -12, max: 1.0 }, { t: T.pure + 0.02, s: "shine/sweep", db: -13 }, { t: T.hard - 0.02, s: "swing/creak", db: -12, rate: 1.6, max: 0.4 }, { t: T.hard, s: "leather/grab", db: -12 }, { t: T.hard + 0.1, s: "knock/hollow", db: -13, rate: 1.4 }, ...steps(74.24, 74.7, 0.16, "step/stone", -16, 0.7, 0.4),
  // ting
  { t: T.ting - 0.16, s: "swish/soft", db: -17 }, { t: T.ting, s: "glass/clink", db: -2, rate: 1.0 }, { t: T.ting, s: "tap/glass", db: -5 }, { t: T.ting, s: "note/glass_pluck", db: -7, rate: 1.5 }, { t: T.ting + 0.01, s: "note/singing_bowl", db: -13, rate: 2, max: 1.4 }, gasp(T.ting + 0.12, -15, 0.35, 0.4), into(75.45, -14),
  // a factory in the castle
  { t: T.opens, s: "door/opening", db: -13, max: 0.7 }, { t: T.opens + 0.3, s: "land/concrete", db: -13 }, { t: T.factory, s: "level_up/fanfare", db: -13 }, { t: T.factory + 0.02, s: "sparkle/burst", db: -14 }, ...every(76.0, 78.4, 0.32, (t, i) => china(t, -21 - (i % 2) * 2, 0.9 + 0.08 * (i % 4), i % 2 ? 0.5 : -0.5)), ...every(76.0, 78.2, 0.16, (t, i): Cue => ({ t, s: "step/stone", db: -21, pan: -0.4 + 0.06 * i, max: 0.25 })), long(78.25, -9),
  // a cup for a coin: he makes gold after all
  ...steps(78.8, 78.95, 0.15, "step/stone", -20), { t: 79.46, s: "swish/flick", db: -15 }, coin(79.56, -9), china(79.6, -15, 1.1, -0.2), { t: T.makes - 0.02, s: "shine/glint", db: -9 }, { t: T.makes, s: "cash_register/open", db: -14, max: 0.8 }, ...Array.from({ length: 20 }, (_, i): Cue => ({ t: T.makes + 0.018 * i + (i > 9 ? 0.25 : 0), s: i % 4 ? "coin/bright" : "coins/floor", db: -15 - (i % 3), max: 0.4, rate: 0.85 + 0.02 * i, pan: 0.5 * Math.sin(i * 1.7) })), into(80.45, -9),
  // set free? no
  ...steps(81.1, 81.55, 0.17, "step/stone", -14, -0.3, -0.1), { t: T.free, s: "note/pizzicato", db: -15, rate: 1.2 }, { t: SLAM - 0.24, s: "swing/creak", db: -12, rate: 0.9, max: 0.3 }, { t: SLAM, s: "gate/metal", db: -3, max: 1.3 }, { t: SLAM, s: "impact/metal", db: -7 }, { t: SLAM, s: "impact/slam", db: -12, max: 0.9 }, gasp(SLAM + 0.08, -13, 0.4, -0.2), { t: SLAM + 0.35, s: "chain/rattle", db: -19, max: 0.5 },
  // he knows the secret; so the door is locked again
  { t: T.knows - 0.45, s: "note/felt_piano", db: -17, rate: 0.8 }, { t: T.secret, s: "swish/soft", db: -18 }, { t: T.secret + 0.04, s: "sting/soft", db: -19 }, { t: T.door, s: "key/table", db: -13, pan: 0.2 }, { t: T.locked, s: "lock/key", db: -6, pan: 0.2 }, { t: T.locked + 0.2, s: "lock/latch", db: -8, pan: 0.2 },
];
const out = process.cwd() + "/out/cangkir", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 15) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice as it is, with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/cangkir/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
