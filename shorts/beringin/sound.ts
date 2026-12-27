// Beringin · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/beringin/sound.ts --bundle --platform=node --format=esm --outfile=out/beringin/sound.mjs && node out/beringin/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -16, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }), long = (t: number, db = -12) => fly(t, db, "whoosh/long"),
  /** into an opening */ into = (t: number, db = -10): Cue => ({ t, s: "whoosh/deep", db }),
  laugh = (t: number, db = -17, max = 1.0, pan = 0, rate = 1): Cue => ({ t, s: "laugh/person", db, max, pan, rate }), gasp = (t: number, db = -13, max = 0.5, pan = 0): Cue => ({ t, s: "gasp/breath", db, max, pan }),
  /** a hoe goes into dry ground */ dig = (t: number, db = -8, pan = 0.2): Cue[] => [{ t: t - 0.2, s: "swish/stick", db: db - 9, pan }, { t, s: "land/dirt", db, pan }, { t: t + 0.02, s: "step/gravel", db: db - 5, max: 0.3, pan }],
  /** two hands press the earth */ press = (t: number, db = -10): Cue[] => [{ t, s: "land/dirt", db, rate: 1.15 }, { t: t + 0.03, s: "step/powder", db: db - 5, max: 0.25 }];
const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17] = START;
/** the village: birds, leaves (the first and the last picture have the same air) */
const DESA = (a: number, b: number, db = -29): Bed[] => [{ a, b, s: "forest/morning", db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 }, { a, b, s: "wind/trees", db: db - 7, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 }], GERSANG = (a: number, b: number, db = -28): Bed[] => [{ a, b, s: "wind/open", db }];
const BEDS: Bed[] = [
  // the village; the burnt hill; the dry spring; the climb
  ...DESA(0, S2 - 0.2), ...GERSANG(S2 - 0.4, S3 - 0.2), { a: S2 - 0.4, b: S3 - 0.1, s: "fire/large", db: -25 }, { a: T.fire - 0.15, b: T.fire + 1, s: "fire/large", db: -15, up: 0.15, down: 0.6 }, ...GERSANG(S3 - 0.4, S4 - 0.2, -32), ...GERSANG(S4 - 0.4, S6 - 0.1), { a: S4 - 0.1, b: 18.6, s: "swing/creak", db: -26, rate: 1.1, up: 0.2, down: 0.4 },
  // under the ground: a drone, then water; the village; the night
  { a: S6 - 0.3, b: S7 - 0.1, s: "drone/dark", db: -36 }, { a: T.keep - 0.1, b: S7 - 0.1, s: "stream/trickle", db: -19, up: 0.7, down: 0.3 }, ...DESA(S7 - 0.4, S8 - 0.2), { a: S8 - 0.4, b: S9 - 0.2, s: "night/crickets", db: -26 }, { a: S8 - 0.4, b: S9 - 0.2, s: "wind/trees", db: -31 },
  // he plants; the hill turns green: the wind goes, the birds come
  ...GERSANG(S9 - 0.4, 41.4, -30), { a: 40.6, b: S12 - 0.2, s: "forest/morning", db: -25, up: 1.6 }, { a: 41.0, b: S12 - 0.2, s: "wind/trees", db: -28, up: 0.8 },
  // the spring; the tap; the fields; the tap; the forest; the village
  ...DESA(S12 - 0.4, S13 - 0.2), { a: 45.05, b: T.out + 0.1, s: "stream/trickle", db: -18, up: 0.1, down: 0.2 }, { a: T.out - 0.02, b: S13 - 0.1, s: "stream/river", db: -21, up: 0.12, down: 0.4 }, { a: T.more, b: S13 - 0.1, s: "stream/brook", db: -23, up: 0.3 },
  ...DESA(S13 - 0.4, S14 - 0.2, -31), { a: 50.26, b: S14 - 0.1, s: "water/pour", db: -19, up: 0.1, down: 0.3 }, ...DESA(S14 - 0.4, S15 - 0.2, -30), { a: S14 - 0.4, b: S15 - 0.2, s: "stream/brook", db: -23 }, ...DESA(S15 - 0.4, S16 - 0.2, -31), { a: S15 - 0.3, b: S16 - 0.2, s: "stream/trickle", db: -23 },
  { a: S16 - 0.4, b: S17 - 0.2, s: "forest/morning", db: -25 }, { a: 60.3, b: 62.3, s: "wind/mountain", db: -27, up: 0.5, down: 0.6 }, ...DESA(S17 - 0.4, END),
];
const CUES: Cue[] = [
  // they call him mad
  { t: 0.05, s: "note/pizzicato", db: -15 }, { t: 0.5, s: "cloth/rustle", db: -19, max: 0.3 }, ...every(0.08, 1.9, 0.57, (t, i): Cue => ({ t, s: "swish/soft", db: -23, max: 0.3, pan: i % 2 ? -0.5 : 0.5 })), { t: 0.72, s: "note/pizzicato", db: -16, rate: 1.12 }, { t: T.mad, s: "note/wood_block", db: -11 }, { t: T.mad + 0.13, s: "note/wood_block", db: -12, rate: 1.26 }, laugh(1.42, -16, 0.8, 0.4, 0.92), into(1.6, -13),
  // his goats for a crate of seedlings
  { t: 2.44, s: "goat/bleat", db: -13, max: 0.8, pan: 0.2 }, { t: T.goats, s: "leather/grab", db: -14 }, { t: T.goats + 0.06, s: "note/pizzicato", db: -16 }, ...steps(3.66, 4.9, 0.27, "step/grass", -14, 0.3, 0.8), ...steps(3.8, 5.0, 0.13, "step/lawn", -21, 0.2, 0.6), ...steps(3.7, 4.0, 0.17, "step/grass", -14, -0.3, 0), { t: 3.9, s: "goat/bleat", db: -16, max: 0.7, pan: 0.4, rate: 1.12 }, { t: 4.24, s: "drop/sack", db: -16 }, { t: T.crate, s: "cloth/rustle", db: -14, max: 0.4 }, { t: T.crate + 0.02, s: "note/kalimba", db: -14 },
  long(4.9, -14), { t: T.sign, s: "knock/hollow", db: -13 }, long(6.62, -11), { t: 7.4, s: "note/felt_piano", db: -16, rate: 0.9 }, into(8.05, -14),
  // the hill is bare since the fire
  { t: 9.6, s: "sigh/person", db: -20, max: 0.7, pan: 0.3 }, { t: T.bare, s: "note/upright_bass", db: -13 }, { t: T.fire - 0.05, s: "fire/whoosh", db: -8, pan: -0.3 }, { t: T.fire + 0.1, s: "tree/fall", db: -19, max: 1.0, pan: -0.4 }, into(11.15, -14),
  // the spring is torn mud, the bucket is empty: one drop
  { t: 12.0, s: "note/felt_piano", db: -17, rate: 0.8 }, { t: 12.9, s: "ice/crack", db: -18, max: 0.4 }, { t: T.dry, s: "break/rock", db: -20, max: 0.5 }, { t: 13.9, s: "swish/flick", db: -14, pan: -0.2 }, { t: 14.0, s: "tick/metal", db: -17, pan: -0.2 }, { t: 14.24, s: "knock/hollow", db: -13, rate: 1.2 }, { t: 14.4, s: "tap/knuckle", db: -13 }, { t: 14.68, s: "tap/knuckle", db: -13, rate: 1.08 }, { t: 14.74, s: "drip/bloop", db: -12 }, { t: 15.12, s: "drip/plink", db: -7 }, { t: 15.13, s: "step/powder", db: -15, max: 0.25 }, { t: 15.24, s: "error/fall", db: -18 }, { t: 15.4, s: "tick/metal", db: -16 }, into(15.3, -13),
  // he climbs, with hoe and seedlings
  ...steps(16.1, 17.8, 0.29, "step/gravel", -13, -0.5, 0), { t: 16.55, s: "note/kalimba", db: -16 }, { t: 17.3, s: "breath/pant", db: -19, max: 0.7 }, { t: T.climbs, s: "note/kalimba", db: -15, rate: 1.19 }, { t: 18.96, s: "swish/stick", db: -14, pan: 0.2 }, { t: T.hoe, s: "tick/metal", db: -13, pan: 0.2 }, { t: T.hoe + 0.02, s: "note/metal_ping", db: -18, pan: 0.2 }, { t: T.seedlings, s: "cloth/rustle", db: -15, max: 0.4, pan: 0.3 }, into(19.95, -13),
  // why a banyan? its roots
  { t: 21.0, s: "note/pizzicato", db: -15 }, { t: T.why, s: "swish/soft", db: -14 }, { t: T.why + 0.06, s: "note/pizzicato", db: -14, rate: 1.33 }, into(21.32, -11), { t: 22.0, s: "land/dirt", db: -14 }, { t: T.roots, s: "swing/creak", db: -15, rate: 0.6, max: 0.9 }, long(22.4, -13), { t: T.keep, s: "note/harp", db: -16, max: 1.2 }, ...Array.from({ length: 10 }, (_, i): Cue => ({ t: T.keep + 0.02 + 0.13 * i, s: i % 3 ? "drip/drop" : "drip/plink", db: -13 - (i % 3), rate: 0.9 + 0.05 * (i % 5), pan: 0.6 * Math.sin(2.3 * i) })), into(23.7, -11), { t: 24.12, s: "splash/plunge", db: -14 },
  // nothing to sell: laughter
  { t: 25.16, s: "cloth/rustle", db: -14, max: 0.35, pan: -0.3 }, { t: 25.36, s: "cloth/rustle", db: -16, max: 0.3, pan: -0.3 }, { t: T.fruit, s: "error/double", db: -18 }, { t: 26.0, s: "leather/grab", db: -16, pan: 0.2 }, { t: T.sell, s: "coin/bright", db: -14, pan: 0.2 }, { t: 26.5, s: "swish/flick", db: -16, pan: 0.3 }, { t: 27.02, s: "tap/soft", db: -12, pan: 0.3 }, ...steps(26.36, 27.2, 0.17, "step/grass", -16, -0.6, -0.4), ...steps(26.46, 27.0, 0.17, "step/grass", -17, 0.7, 0.5), ...steps(26.64, 27.6, 0.2, "step/grass", -15, -0.4, -0.8),
  laugh(27.62, -10, 1.1, 0, 0.88), laugh(27.7, -13, 1.0, -0.5, 1.05), laugh(27.8, -14, 0.9, 0.5, 1.2), { t: T.laugh, s: "laugh/crowd", db: -18, max: 0.8 }, ...[27.98, 28.2].map((t): Cue => ({ t, s: "tap/table", db: -14, pan: -0.4 })), { t: 28.08, s: "land/grass", db: -13, pan: 0.4 }, { t: 28.3, s: "land/grass", db: -17, pan: 0.5 }, into(27.85, -13),
  // the night: some are afraid
  { t: 28.75, s: "owl/hoot", db: -13, max: 1.2, pan: -0.4 }, { t: 28.72, s: "drone/dark", db: -25, max: 2.6 }, gasp(T.afraid - 0.02, -13, 0.4, -0.2), { t: T.afraid + 0.05, s: "teeth/chatter", db: -15, max: 0.9, pan: 0.2 }, { t: 29.4, s: "swing/creak", db: -19, max: 0.8, pan: 0.2 }, { t: 30.3, s: "swing/creak", db: -15, rate: 0.55, max: 0.9 }, long(30.72, -13), { t: T.ghost, s: "sting/soft", db: -9 }, { t: T.ghost + 0.01, s: "shine/glint", db: -14 }, { t: T.ghost + 0.02, s: "timpani/hit", db: -13 }, into(31.3, -12),
  // he goes on planting: one, a hundred, thousands
  { t: 32.06, s: "note/felt_piano", db: -15 }, { t: 32.56, s: "land/dirt", db: -13 }, { t: 32.7, s: "step/gravel", db: -15, max: 0.4 }, ...press(T.plants, -9), ...press(33.18, -11), { t: T.one, s: "note/kalimba", db: -12 }, { t: 33.8, s: "leather/grab", db: -16 }, { t: 34.08, s: "step/gravel", db: -17, max: 0.3 }, ...steps(34.36, 34.95, 0.19, "step/gravel", -16, 0, 0.3), long(34.3, -11), ...Array.from({ length: 9 }, (_, i): Cue => ({ t: T.hundred + 0.055 * i, s: "pop/bubble", db: -13, rate: 0.8 + 0.06 * i, pan: 0.7 * Math.sin(2.2 * i) })), long(35.3, -13), { t: T.thousands - 0.06, s: "rise/air", db: -15, max: 0.8 }, ...Array.from({ length: 18 }, (_, i): Cue => ({ t: T.thousands + 0.03 * i, s: "pop/bubble", db: -14 - (i % 3), rate: 0.8 + 0.05 * i, pan: 0.8 * Math.sin(1.7 * i) })), { t: T.thousands + 0.1, s: "success/triad", db: -14 }, into(36.2, -13),
  // the dead one out, a new one in
  { t: T.dead - 0.03, s: "tape/peel", db: -15, max: 0.3 }, { t: T.dead, s: "land/dirt", db: -9, pan: 0.2 }, { t: T.dead + 0.02, s: "note/upright_bass", db: -14 }, { t: 37.62, s: "swish/flick", db: -15, pan: 0.4 }, { t: 37.84, s: "land/dirt", db: -14, pan: 0.5 }, { t: 37.74, s: "leather/grab", db: -17, pan: -0.3 }, { t: T.again + 0.04, s: "land/dirt", db: -11 }, { t: T.again + 0.06, s: "note/kalimba", db: -13 }, ...press(38.3), ...press(38.56, -11), ...[0, 1, 2].map((i): Cue => ({ t: 38.1 + 0.14 * i, s: "pop/bubble", db: -13, rate: 0.9 + 0.15 * i, pan: [-0.5, -0.2, 0.3][i] })), into(38.45, -13),
  // the years
  ...[39.36, 39.92, 40.48].flatMap((t) => dig(t, -6)), { t: 39.4, s: "clock/tick", db: -17, max: 1.6 }, { t: 40.7, s: "breath/pant", db: -18, max: 0.6 }, { t: 41.0, s: "knock/hollow", db: -17 }, { t: 40.9, s: "rise/air", db: -14, max: 1.4 }, ...Array.from({ length: 10 }, (_, i): Cue => ({ t: 41.1 + 0.13 * i, s: i % 2 ? "swing/creak" : "cloth/rustle", db: -18, rate: 0.6 + 0.05 * i, max: 0.5, pan: 0.8 * Math.sin(2.6 * i) })), { t: 41.36, s: "note/harp", db: -15, max: 1.4 }, { t: T.green, s: "success/triad", db: -12 }, { t: T.green + 0.05, s: "shine/sweep", db: -15 }, into(42.3, -13),
  // water comes out of the ground
  ...steps(43.0, 44.2, 0.22, "step/grass", -14, -0.7, -0.3), { t: 44.5, s: "drip/bubble", db: -12, pan: 0.1 }, { t: 44.8, s: "drain/gurgle", db: -13, max: 0.7 }, { t: 45.05, s: "rumble/quake", db: -20, max: 0.5 }, { t: T.out, s: "break/rock", db: -8, max: 0.7 }, { t: T.out + 0.02, s: "splash/big", db: -5 }, gasp(T.out + 0.12, -14, 0.4, -0.3), { t: 45.92, s: "tick/wood", db: -13, pan: -0.4 }, { t: 45.94, s: "land/grass", db: -13, pan: -0.4 }, ...steps(45.72, 46.9, 0.13, "step/grass", -14, 0.8, 0.4), { t: T.spring, s: "success/fifth", db: -11 }, { t: T.spring + 0.02, s: "crowd/cheer", db: -20, max: 1.0, pan: -0.2 }, ...[47.24, 47.52, 47.6, 47.98].map((t, i): Cue => ({ t, s: "land/grass", db: -14, pan: i % 2 ? 0.4 : -0.3 })), laugh(47.4, -17, 0.8, 0.4, 1.35),
  long(47.6, -14), { t: T.more, s: "splash/big", db: -9, pan: -0.4 }, { t: 48.54, s: "splash/big", db: -10, pan: 0.4, rate: 1.1 }, { t: T.more + 0.02, s: "note/harp", db: -16, max: 1.2 }, { t: 48.56, s: "note/harp", db: -16, rate: 1.12, max: 1.1 }, into(48.7, -12),
  // the tap, the pipe, the houses
  { t: 50.02, s: "swing/creak", db: -15, rate: 1.7, max: 0.3 }, { t: 50.26, s: "water/drop", db: -10 }, { t: 50.3, s: "splash/small", db: -13 }, laugh(50.5, -17, 0.8, 0.4, 1.35), { t: T.pipe, s: "note/marimba", db: -14 }, long(51.05, -14), { t: 51.22, s: "drain/gurgle", db: -17, rate: 1.4, max: 0.6, pan: -0.5 }, { t: T.homes, s: "note/marimba", db: -14, rate: 1.26 }, into(52.0, -12), { t: 52.75, s: "splash/plunge", db: -14 },
  // the fields
  { t: T.fields, s: "note/harp", db: -15, max: 1.0 }, { t: 53.3, s: "frog/croak", db: -18, max: 0.6, pan: 0.4 }, { t: 53.5, s: "crowd/cheer", db: -27, max: 0.9, pan: 0.3 }, into(53.75, -13), { t: 54.3, s: "splash/small", db: -13 },
  // the one who laughed drinks
  ...steps(54.55, 55.1, 0.22, "step/grass", -15, 0.7, 0.3), { t: T.drinks - 1.42, s: "note/upright_bass", db: -15 }, { t: 55.48, s: "drink/pour", db: -11, max: 0.45 }, ...[0, 1, 2].map((i): Cue => ({ t: T.drinks + 0.02 + 0.27 * i, s: "drink/pour", db: -20, rate: 1.5, max: 0.16, pan: 0.2 })), ...[0, 1, 2].map((i): Cue => ({ t: T.drinks + 0.08 + 0.27 * i, s: "drip/bloop", db: -11, rate: 0.62, max: 0.2, pan: 0.2 })), { t: 57.56, s: "sigh/person", db: -13, max: 0.9, pan: 0.2 }, { t: 57.2, s: "note/kalimba", db: -15 }, laugh(57.3, -21, 0.7, -0.4, 0.8), into(57.65, -12), { t: 58.05, s: "splash/small", db: -15 },
  // more than twenty years, eleven thousand trees
  { t: T.twenty, s: "note/felt_piano", db: -13 }, { t: 59.6, s: "clock/tick", db: -20, max: 0.7 }, { t: 60.2, s: "whoosh_big/swell", db: -13 }, { t: T.forest, s: "success/triad", db: -12 }, { t: T.forest + 0.04, s: "note/harp", db: -15, max: 1.4 }, { t: 60.8, s: "step/grass", db: -24, max: 0.3 }, long(61.75, -12),
  // one man
  { t: T.one_man, s: "note/kalimba", db: -11 }, { t: 62.76, s: "note/kalimba", db: -13, rate: 1.26 }, { t: 62.8, s: "cloth/rustle", db: -18, max: 0.3 }, into(63.2, -12), { t: 63.84, s: "note/pizzicato", db: -17 }, { t: 63.9, s: "swish/soft", db: -23, max: 0.3, pan: 0.5 },
];
const out = process.cwd() + "/out/beringin", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 18) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice as it is, with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/beringin/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
