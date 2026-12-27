// Suara Bola Kosong · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/bola_kosong/sound.ts --bundle --platform=node --format=esm --outfile=out/bola_kosong/sound.mjs && node out/bola_kosong/sound.mjs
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
  /** the copper of the ball */ copper = (t: number, db = -10, rate = 0.8): Cue[] => [{ t, s: "saucepan/hit", db, rate }, { t, s: "impact/deep", db: db - 3 }],
  creak = (t: number, db = -16, rate = 1.4, pan = 0): Cue => ({ t, s: "swing/creak", db, rate, max: 0.5, pan });
const FIELD = [[18.0, 38.3], [41.4, 70.4], [75.0, END], [0, 4.9]] as const;
const BEDS: Bed[] = [
  // the field: open air and birds, everywhere outside
  ...FIELD.map(([a, b]): Bed => ({ a, b, s: "forest/morning", db: -27, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 })), ...FIELD.map(([a, b]): Bed => ({ a, b, s: "wind/open", db: -31, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 })),
  // thirty horses at work (they never stop in the first and the last picture)
  { a: T.tug, b: 5.2, s: "horse/trot", db: -19, rate: 0.9, up: 0.1, down: 0.5 }, { a: 2.6, b: 5.2, s: "horse/trot", db: -23, rate: 1.13, up: 0.4, down: 0.5 },
  { a: 5.3, b: 14.3, s: "room_tone/quiet", db: -27, up: 0.4, down: 0.3 }, { a: 14.0, b: 18.2, s: "room_tone/quiet", db: -30, up: 0.2, down: 0.4 }, { a: T.leak, b: 17.9, s: "water/sizzle", db: -24, up: 0.05, down: 0.5 },
  { a: T.two - 0.1, b: 30.0, s: "horse/trot", db: -22, rate: 1.0, up: 0.2, down: 0.4 }, { a: T.ten + 0.2, b: 31.1, s: "horse/trot", db: -20, rate: 0.92, up: 0.4, down: 0.4 }, { a: T.thirty - 0.2, b: 37.4, s: "horse/trot", db: -17, rate: 0.9, up: 0.4, down: 0.9 }, { a: T.thirty, b: 37.2, s: "horse/trot", db: -20, rate: 1.13, up: 0.5, down: 0.9 }, { a: T.thirty, b: 37.0, s: "rumble/quake", db: -25, up: 0.6, down: 0.9 },
  // inside the ball: nothing, only a low hum
  { a: 37.7, b: 41.8, s: "space_hum/ship", db: -25, up: 0.5, down: 0.4 },
  // the air that presses
  { a: 42.9, b: 48.0, s: "wind/gale", db: -26, rate: 0.8, up: 0.6, down: 0.6 }, { a: 51.2, b: 53.8, s: "wind/gale", db: -23, rate: 0.75, up: 0.5, down: 0.3 }, { a: 44.0, b: 53.6, s: "horse/trot", db: -30, rate: 0.95, up: 0.6, down: 0.6 }, { a: 56.8, b: 60.6, s: "horse/trot", db: -28, rate: 0.95, up: 0.5, down: 0.3 },
  // the tap: Sss
  { a: T.hiss, b: 63.1, s: "water/sizzle", db: -15, up: 0.04, down: 0.5 },
  // the ride
  { a: T.bolt, b: 69.3, s: "horse/trot", db: -13, rate: 1.3, up: 0.05, down: 1.6 }, { a: T.bolt, b: 69.0, s: "horse/trot", db: -16, rate: 1.52, up: 0.1, down: 1.4 }, { a: T.yank, b: 68.3, s: "wind/gale", db: -19, rate: 1.1, up: 0.2, down: 0.3 }, { a: 65.2, b: 68.6, s: "crowd/cheer", db: -26, up: 0.6, down: 0.6 },
  { a: 75.2, b: END, s: "horse/trot", db: -24, rate: 0.9, up: 0.2, down: 0.04 },
];
const CUES: Cue[] = [
  // two bowls without glue, and thirty horses
  { t: 0.02, s: "whoosh/heavy", db: -13, max: 0.4 }, ...copper(T.clap, -5, 0.85), { t: T.clap + 0.04, s: "suck/in", db: -13, max: 0.4 }, fly(0.55), { t: 1.45, s: "gasp/breath", db: -21, max: 0.4 }, long(1.7, -13), { t: 2.05, s: "horse/neigh", db: -17, pan: 0.4 }, { t: T.tug, s: "leather/grab", db: -11, rate: 0.7 }, { t: T.tug, s: "impact/deep", db: -13 }, { t: T.tug + 0.1, s: "chain/rattle", db: -17, max: 0.7 }, creak(T.tug + 0.5, -14, 1.5, 0.3), long(2.75, -12), creak(3.6, -17, 1.3, -0.3), { t: 3.9, s: "crowd/cheer", db: -25, max: 1.0 }, long(4.0, -10), { t: T.blow, s: "level_up/fanfare", db: -9, rate: 0.75, max: 0.9 }, { t: T.blow, s: "brass/low", db: -14, rate: 1.9, max: 0.8 }, into(5.05, -9),
  // the hall: a cushion with nothing on it
  long(5.75, -13), ...steps(5.5, 7.1, 0.24, "step/stone", -15, 0, -0.1), { t: T.bow + 0.35, s: "cloth/rustle", db: -14, max: 0.4 }, { t: 7.95, s: "whoosh/airy", db: -14, max: 0.4 }, { t: 8.15, s: "shine/glint", db: -16 }, { t: 8.5, s: "gasp/breath", db: -21, max: 0.4 }, fly(9.15, -13), ...steps(8.05, 9.2, 0.24, "step/stone", -17, 0.6, 0.3), { t: T.mock - 0.05, s: "error/fall", db: -18 }, { t: 10.25, s: "cloth/rustle", db: -16, max: 0.3 }, { t: T.laugh, s: "laugh/person", db: -15, max: 1.6, pan: 0.15 }, long(11.35, -13), { t: 11.85, s: "laugh/crowd", db: -15 }, { t: 12.9, s: "laugh/crowd", db: -18, rate: 1.08, max: 1.5, pan: -0.3 }, { t: 13.0, s: "laugh/person", db: -17, rate: 1.15, max: 1.2, pan: 0.2 }, into(13.2),
  // the barrel lets it in again
  { t: 14.12, s: "straw/bubbles", db: -22, max: 0.8, pan: 0.3 }, ...every(14.1, 16.0, 0.37, (t, i): Cue => ({ t, s: i % 2 ? "whoosh/pipe" : "swing/creak", db: i % 2 ? -17 : -15, rate: i % 2 ? 0.8 : 1.5, max: 0.34, pan: 0.2 })), { t: 15.55, s: "knock/hollow", db: -11, rate: 0.7, pan: -0.1 }, { t: 15.75, s: "knock/hollow", db: -12, rate: 0.72, pan: -0.1 }, long(16.05, -12), { t: T.leak, s: "cork/pop", db: -9, pan: -0.2 }, { t: T.leak + 0.02, s: "swell/air", db: -14, rate: 1.7, max: 1.4 }, ...every(T.leak + 0.15, 17.5, 0.17, (t, i): Cue => ({ t, s: "pop/soft", db: -15 - 0.6 * (i % 3), rate: 0.85 + 0.13 * (i % 4), pan: 0.4 * Math.sin(i * 2) })), { t: T.leak + 0.42, s: "jump/soft", db: -14 }, { t: 17.05, s: "error/fall", db: -17 }, into(17.4),
  // copper: shut, hose, pump
  { t: 18.35, s: "crowd/cheer", db: -23, max: 1.6 }, ...steps(18.35, 20.7, 0.26, "step/gravel", -16, 0.1, 0), fly(19.2, -14), { t: 19.7, s: "shine/glint", db: -18, pan: -0.2 }, { t: 20.1, s: "shine/glint", db: -18, rate: 1.1, pan: 0.2 }, fly(20.95, -12), { t: T.shut - 0.25, s: "whoosh/heavy", db: -13, max: 0.4 }, ...copper(T.shut, -9), { t: T.shut + 0.05, s: "note/church_bell", db: -21, max: 1.2 }, ...steps(21.75, 22.15, 0.13, "step/gravel", -15, 0, -0.3), { t: T.hose, s: "metal/drop", db: -15, rate: 1.4, max: 0.25, pan: -0.2 }, { t: T.hose + 0.08, s: "lock/latch", db: -11, pan: -0.2 }, long(22.0, -13),
  ...every(T.pump, 24.35, 1 / 4.7, (t, i): Cue => ({ t, s: i % 2 ? "swing/creak" : "whoosh/pipe", db: i % 2 ? -15 : -13, rate: i % 2 ? 1.6 : 0.75, max: 0.2, pan: -0.3 })), ...every(T.pump + 0.2, 24.3, 0.24, (t, i): Cue => ({ t, s: "pop/soft", db: -17, rate: 0.8 + 0.1 * (i % 5), pan: -0.3 })), fly(23.75, -14),
  // one man; two; ten; thirty
  { t: T.pull - 0.5, s: "leather/grab", db: -13 }, creak(T.pull + 0.1, -13, 1.2, 0.3), { t: 25.6, s: "gasp/breath", db: -19, max: 0.4, pan: 0.3 }, creak(25.85, -12, 1.5, 0.3), fly(26.0, -14), { t: T.slip, s: "whoosh/fast", db: -14, pan: 0.3 }, { t: T.slip, s: "whip/swish", db: -13, max: 0.3 }, { t: T.sit, s: "land/dirt", db: -9, pan: 0.3 }, { t: T.sit + 0.02, s: "impact/deep", db: -12 }, { t: T.sit + 0.35, s: "laugh/crowd", db: -21, max: 1.3 }, long(27.35, -10), { t: T.call, s: "cloth/rustle", db: -13, max: 0.3 }, long(28.45, -9), { t: T.two + 0.05, s: "horse/neigh", db: -13, pan: -0.4 }, { t: T.two + 0.35, s: "leather/grab", db: -11, rate: 0.75, pan: -0.3 }, { t: T.ten, s: "note/pizzicato", db: -15, rate: 1.0 }, long(T.ten + 0.45, -11), { t: 30.4, s: "horse/neigh", db: -15, rate: 0.88, pan: 0.5 }, { t: T.thirty - 0.05, s: "note/pizzicato", db: -14, rate: 1.35 }, { t: T.thirty + 0.05, s: "roll/drum", db: -19, max: 2.0 }, { t: 31.5, s: "crowd/cheer", db: -21, max: 2.4 }, { t: 32.3, s: "horse/neigh", db: -17, rate: 1.1, pan: -0.4 },
  long(32.75, -11), ...every(T.earth, 34.4, 0.13, (t, i): Cue => ({ t, s: i % 3 ? "step/gravel" : "land/dirt", db: -12 - (i % 3), rate: 0.7 + 0.07 * (i % 4), max: 0.4, pan: 0.5 * Math.sin(i * 1.7) })), { t: T.earth + 0.1, s: "break/rock", db: -14, rate: 0.7, max: 0.6 }, fly(34.2, -13), ...[0, 0.45, 0.95].map((d, i): Cue => ({ t: T.rope + d, s: "swing/creak", db: -9 - i, rate: 2.0 - 0.25 * i, max: 0.5, pan: 0.2 })), { t: T.rope + 0.1, s: "gasp/breath", db: -19, max: 0.4, pan: -0.3 }, long(35.3, -11), { t: 36.15, s: "tick/metal", db: -13 }, { t: 36.5, s: "saucepan/hit", db: -14, rate: 0.85 }, into(37.05, -7), { t: 37.4, s: "suck/in", db: -10, rate: 0.7 },
  // nothing: one straw falls like a stone
  { t: 38.3, s: "note/singing_bowl", db: -19, rate: 0.7, max: 2.0 }, { t: T.eye + 0.02, s: "tick/wood", db: -14 }, fly(39.2, -15), { t: 40.55, s: "note/singing_bowl", db: -21, rate: 0.6, max: 1.4 }, into(41.0, -9),
  // the air presses on him, and he presses back
  long(41.75, -13), ...every(42.4, T.press - 0.1, 0.13, (t, i): Cue => ({ t, s: "pop/soft", db: -18, rate: 0.9 + 0.12 * (i % 4), pan: 0.6 * Math.sin(i * 2.3) })), { t: T.press, s: "toy/squeak", db: -19, rate: 0.6, max: 0.4 }, { t: T.press, s: "impact/deep", db: -13 }, ...every(T.press + 0.3, 45.0, 0.28, (t, i): Cue => ({ t, s: "pop/soft", db: -15, rate: 0.75 + 0.1 * (i % 4), pan: i % 2 ? 0.6 : -0.6 })), fly(44.4, -14), { t: 45.8, s: "cloth/rustle", db: -16, max: 0.3 }, { t: T.back, s: "swell/air", db: -15, max: 1.1 }, { t: T.back + 0.1, s: "toy/squeak", db: -20, rate: 0.75, max: 0.4 }, { t: T.back + 1.0, s: "pop/mouth", db: -14 }, long(47.75, -12), { t: T.none, s: "suck/in", db: -11, rate: 0.6 }, creak(50.3, -16, 0.8), long(50.35, -14),
  // like an elephant on each side
  creak(51.7, -15, 0.9), fly(51.45, -13), creak(52.45, -15, 1.0), long(53.1, -10), { t: 53.5, s: "whoosh/heavy", db: -10, rate: 0.75, max: 0.5 }, { t: T.land1, s: "land/heavy", db: -6, pan: -0.2 }, { t: T.land1, s: "boom/heavy", db: -12 }, { t: T.land1 + 0.04, s: "saucepan/hit", db: -14, rate: 0.7 }, { t: T.land2, s: "land/heavy", db: -7, rate: 0.93, pan: 0.2 }, { t: T.land2, s: "boom/heavy", db: -13, rate: 0.9 }, { t: 54.05, s: "jump/soft", db: -15, pan: 0.4 }, { t: T.land2 + 0.42, s: "elephant/trumpet", db: -13, pan: 0.2 }, long(55.35, -12), { t: T.magic, s: "gasp/breath", db: -17, max: 0.4 }, { t: T.magic + 0.06, s: "magic/cast", db: -17, max: 1.0 }, fly(57.05, -13),
  // one small tap
  ...steps(55.95, 57.6, 0.18, "step/gravel", -20, 0, 0), long(57.9, -14), { t: T.key, s: "clock/ticktock", db: -13, rate: 1.4, max: 0.7 }, ...[0, 0.22, 0.44, 0.66].map((d, i): Cue => ({ t: T.key + d, s: "tick/metal", db: -13, rate: 0.9 + 0.08 * i, pan: 0.15 })), creak(T.key + 0.5, -14, 2.2, 0.1), { t: T.hiss, s: "bottle/open", db: -9, pan: 0.1 }, { t: T.hiss, s: "swell/air", db: -8, rate: 1.25, max: 2.2 }, fly(61.2, -14), { t: 62.35, s: "saucepan/hit", db: -16, rate: 0.75, max: 0.5 }, creak(62.6, -14, 1.1), { t: T.apart, s: "pop/mouth", db: -10 }, { t: T.apart, s: "pot/clang", db: -13, rate: 0.75, pan: -0.3 }, { t: T.apart + 0.1, s: "saucepan/hit", db: -13, rate: 0.7, pan: 0.3 }, { t: T.apart + 0.36, s: "land/dirt", db: -9, pan: -0.3 }, { t: T.apart + 0.4, s: "land/dirt", db: -9, pan: 0.3 }, { t: T.apart + 0.55, s: "crowd/cheer", db: -17, max: 1.5 }, long(63.35, -13),
  // the horses are still pulling
  { t: T.bolt - 0.08, s: "horse/neigh", db: -10, pan: 0.4 }, { t: T.bolt, s: "impact/deep", db: -8 }, { t: T.yank - 0.06, s: "whip/crack", db: -10, pan: 0.3 }, { t: T.yank, s: "whoosh_big/gust", db: -9, pan: 0.2 }, { t: T.yank + 0.12, s: "gasp/breath", db: -14, rate: 1.1, max: 0.45 }, long(65.0, -10), ...every(65.1, 68.0, 0.42, (t, i): Cue => ({ t, s: i % 2 ? "cloth/flag" : "break/rock", db: i % 2 ? -14 : -18, rate: i % 2 ? 1.3 : 0.7, max: 0.4, pan: 0.3 * Math.sin(i) })), { t: 66.3, s: "horse/neigh", db: -15, rate: 1.08, pan: -0.3 }, { t: T.let, s: "leather/grab", db: -12 }, { t: T.let, s: "whoosh/heavy", db: -13 }, { t: T.let + 0.06, s: "whoosh/airy", db: -13 }, { t: T.hay, s: "impact/deep", db: -12 }, { t: T.hay, s: "step/twigs", db: -12, rate: 0.7 }, { t: T.hay + 0.02, s: "rain/leaves", db: -17, max: 0.8 }, { t: T.hay + 0.05, s: "break/crate", db: -21, rate: 0.7, max: 0.5 }, creak(T.hay + 0.4, -15, 0.8), into(69.55, -10),
  // the emperor wants it once more
  long(70.5, -13), ...steps(70.45, 71.0, 0.27, "step/wood", -15, 0.5, 0.3), { t: 70.35, s: "rain/leaves", db: -20, max: 0.5, pan: 0.5 }, fly(71.7, -14), { t: 72.35, s: "applause/audience", db: -19, max: 1.6 }, fly(73.35, -14), { t: T.more - 0.08, s: "win/fanfare", db: -18, max: 0.9 }, { t: T.more + 0.05, s: "cloth/rustle", db: -14, max: 0.3 }, into(74.8, -9), { t: 75.35, s: "crowd/cheer", db: -21, max: 0.9 }, { t: END - 0.36, s: "whoosh/heavy", db: -14, max: 0.34 },
];
const out = process.cwd() + "/out/bola_kosong", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 8) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice as it is, with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/bola_kosong/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
