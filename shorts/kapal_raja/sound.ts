// Suara Kapal Raja · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kapal_raja/sound.ts --bundle --platform=node --format=esm --outfile=out/kapal_raja/sound.mjs && node out/kapal_raja/sound.mjs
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
  /** a great body of water struck by a great thing */ slam = (t: number, db = -9, rate = 0.8): Cue[] => [{ t, s: "splash/big", db, rate }, { t, s: "boom/heavy", db: db - 3 }, { t: t + 0.12, s: "splash/plunge", db: db - 4, rate: 0.75 }],
  creak = (t: number, db = -16, rate = 1.4, pan = 0): Cue => ({ t, s: "swing/creak", db, rate, max: 0.5, pan });
const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = START;
/** the bay: open air and small waves */
const BAY = [[0, S2], [S2 - 0.5, S3], [S4 - 0.5, S5], [S7 - 0.6, S8], [S10 - 0.7, S11], [S12 - 0.4, END]] as const;
const BEDS: Bed[] = [
  ...BAY.map(([a, b]): Bed => ({ a, b, s: "waves/pebbles", db: -28, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 })), ...BAY.map(([a, b]): Bed => ({ a, b, s: "wind/open", db: -31, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 })),
  // the gust of the first picture, the two gusts of the story
  { a: T.gust0 - 0.2, b: 4.7, s: "wind/gale", db: -20, up: 0.4, down: 0.6 }, { a: T.gust1 - 0.3, b: 36.6, s: "wind/gale", db: -20, up: 0.4, down: 0.8 }, { a: T.gust2 - 0.25, b: 41.0, s: "wind/gale", db: -18, up: 0.4, down: 1.2 },
  // people on the quay
  { a: S1 - 0.4, b: S2 - 0.8, s: "crowd/cheer", db: -34, up: 0.5, down: 0.5 }, { a: S4 - 0.4, b: 34.0, s: "crowd/cheer", db: -21, up: 0.4, down: 1.2 },
  // thirty men, three times
  ...([[T.run1, 18.6], [T.run2 - 0.05, 21.5], [T.run3 - 0.05, 23.3]] as const).flatMap(([a, b], i): Bed[] => [{ a, b, s: "horse/trot", db: -19 + i, rate: 1.5, up: 0.08, down: 0.25 }, { a, b, s: "rumble/quake", db: -25 + i, up: 0.1, down: 0.3 }]),
  { a: S3 - 0.5, b: S4 - 0.4, s: "forest/morning", db: -29 }, { a: S8 - 0.5, b: S9 - 0.4, s: "forest/morning", db: -29 }, { a: S5 - 0.5, b: S6 - 0.3, s: "room_tone/quiet", db: -28 }, { a: S5, b: S6 - 0.4, s: "waves/pebbles", db: -37 }, { a: S9 - 0.4, b: S10 - 0.7, s: "room_tone/quiet", db: -27 }, { a: S11 - 0.4, b: S12 - 0.3, s: "room_tone/quiet", db: -26 }, { a: S11, b: S12 - 0.4, s: "crowd/cheer", db: -34, rate: 0.9 },
  // the flood, and what goes on when she goes down
  { a: T.flood - 0.3, b: S7 + 0.2, s: "water/pour", db: -18, rate: 0.7, up: 0.15, down: 0.5 }, { a: T.flood - 0.2, b: S7 + 0.1, s: "waves/rocks", db: -20, up: 0.2, down: 0.5 }, { a: S7, b: 60.9, s: "waves/rocks", db: -23, up: 0.4, down: 0.8 }, { a: 56.4, b: 60.6, s: "underwater/deep", db: -24, up: 0.5, down: 0.6 },
  // the raising
  { a: S10 - 0.4, b: S11 - 0.2, s: "motorboat/run", db: -29, rate: 0.6, up: 0.5, down: 0.5 }, { a: 69.4, b: S11 - 0.2, s: "waves/rocks", db: -20, up: 0.6, down: 0.5 }, { a: 69.8, b: S11 - 0.3, s: "water/pour", db: -22, rate: 0.8, up: 0.5, down: 0.4 },
];
const CUES: Cue[] = [
  // the proud king; a small wind lays her down
  { t: 0.02, s: "win/fanfare", db: -18, max: 1.0 }, { t: 0.55, s: "cloth/rustle", db: -15, max: 0.3 }, fly(0.35), { t: 1.5, s: "brass/low", db: -17, rate: 1.9, max: 0.8 }, long(2.1, -14), { t: T.gust0, s: "whoosh/airy", db: -13 }, { t: 2.7, s: "cloth/flag", db: -15, rate: 0.8 }, creak(T.fall0 - 0.05, -10, 0.7, 0.2), creak(3.5, -11, 0.6, 0.2), { t: 3.4, s: "gasp/breath", db: -17, max: 0.4, pan: 0.2 }, ...slam(3.84, -8), { t: 4.0, s: "rain/street", db: -21, max: 0.9 }, into(4.4, -12), { t: 4.8, s: "whoosh/pipe", db: -13, rate: 0.6 },
  // sixty-four guns
  fly(5.4, -14), { t: 6.42, s: "roll/drum", db: -20, max: 1.5 }, long(6.4, -11), ...every(T.guns, 8.0, 0.19, (t, i): Cue => ({ t, s: "pot/clang", db: -20 + 0.4 * i, rate: 0.7 + 0.03 * i, max: 0.3, pan: 0.5 * Math.sin(i * 1.9) })), { t: 6.6, s: "laugh/person", db: -19, max: 1.0, pan: 0.3 }, { t: T.one, s: "note/church_bell", db: -18, rate: 0.8, max: 1.2 }, fly(7.8, -14), long(8.75, -11),
  ...steps(8.95, 9.3, 0.18, "step/stone", -17, -0.3, -0.3), { t: 9.35, s: "cloth/rustle", db: -20, max: 0.3, pan: -0.3 }, fly(11.3, -14), { t: T.never + 0.1, s: "cloth/rustle", db: -15, max: 0.3 }, { t: 12.8, s: "level_up/fanfare", db: -20, rate: 0.8, max: 0.6 }, { t: 13.4, s: "laugh/person", db: -19, max: 0.8, pan: 0.2 }, { t: 13.3, s: "whoosh/long", db: -10 }, into(14.2, -11),
  // thirty men run
  creak(15.3, -19, 0.8, 0.4), long(15.6, -13), { t: 16.0, s: "bell/desk", db: -15, rate: 0.6 }, fly(17.0, -13), { t: T.run1 - 0.1, s: "slapstick/crack", db: -14 }, ...every(18.6, 19.0, 0.13, (t, i): Cue => ({ t, s: "land/wood", db: -14, rate: 0.85 + 0.06 * i, pan: -0.4 })), creak(T.lean1 - 0.3, -13, 0.7, -0.3), { t: 19.0, s: "roll/drum", db: -24, rate: 0.8, max: 0.8 }, fly(19.6, -14),
  { t: T.run2 - 0.1, s: "slapstick/crack", db: -14 }, ...every(21.4, 21.8, 0.12, (t, i): Cue => ({ t, s: "land/wood", db: -13, rate: 0.8 + 0.06 * i, pan: 0.4 })), creak(21.45, -11, 0.62, 0.3), { t: 21.5, s: "impact/deep", db: -13 }, { t: 21.7, s: "gasp/breath", db: -18, max: 0.4, pan: 0.3 }, fly(21.1, -13), long(22.8, -12),
  { t: T.run3 - 0.1, s: "slapstick/crack", db: -14 }, ...every(23.1, 23.5, 0.11, (t, i): Cue => ({ t, s: "land/wood", db: -12, rate: 0.75 + 0.06 * i, pan: -0.4 })), creak(23.2, -9, 0.55, -0.2), creak(23.75, -11, 0.5, 0.1), { t: 23.35, s: "boom/heavy", db: -13 }, { t: 23.4, s: "gasp/breath", db: -16, max: 0.4 }, { t: 23.5, s: "impact/deep", db: -13, pan: 0.5 }, { t: 23.95, s: "splash/big", db: -17, rate: 0.9, pan: -0.5 },
  { t: T.stop - 0.03, s: "jump/soft", db: -15 }, { t: T.stop + 0.1, s: "land/wood", db: -13 }, creak(24.9, -16, 0.7), { t: T.scope, s: "whoosh/airy", db: -14, max: 0.4 }, { t: T.scope + 0.38, s: "metal/drop", db: -19, rate: 1.4, max: 0.2 }, into(26.35, -9), { t: 26.6, s: "shine/glint", db: -19 },
  // the king has no patience
  ...every(27.25, 27.95, 0.17, (t): Cue => ({ t, s: "tick/wood", db: -17 })), fly(27.9, -17), { t: T.slam + 0.02, s: "knock/table", db: -8, rate: 0.75, max: 0.4 }, { t: T.slam + 0.02, s: "impact/deep", db: -11 }, { t: T.slam + 0.12, s: "gasp/breath", db: -20, max: 0.35, pan: -0.4 }, { t: 29.05, s: "page/turn", db: -12 }, ...steps(29.85, 30.4, 0.15, "step/gravel", -16, -0.3, -0.8), into(30.15, -10), { t: 30.5, s: "paper/page", db: -17 },
  // the way out: the salute, one gust, one more
  long(31.0, -14), { t: 31.1, s: "note/church_bell", db: -21, rate: 1.1 }, fly(31.7, -14), { t: 32.0, s: "applause/audience", db: -24, max: 1.6 }, ...every(T.salute, T.salute + 0.7, 0.1, (t, i): Cue => ({ t, s: i % 2 ? "explosion/near" : "explosion/far", db: i ? -14 - 0.4 * i : -9, rate: 0.85 + 0.05 * (i % 4), max: 1.2, pan: 0.3 + 0.05 * i })), long(33.0, -14),
  { t: T.gust1, s: "whoosh_big/gust", db: -14 }, { t: 34.7, s: "cloth/flag", db: -20, rate: 0.7 }, { t: 35.0, s: "cloth/flag", db: -22, rate: 0.55 }, creak(35.4, -11, 0.6), creak(35.85, -12, 0.55), { t: 35.75, s: "splash/small", db: -14, rate: 0.7 }, fly(35.2, -15), { t: T.up1 - 0.25, s: "whoosh/heavy", db: -15, rate: 0.8 }, { t: T.up1 + 0.2, s: "splash/small", db: -15, rate: 0.75 }, creak(37.0, -15, 0.8),
  { t: T.gust2 + 0.1, s: "whoosh_big/gust", db: -12, rate: 0.9 }, { t: 38.5, s: "cloth/flag", db: -17, rate: 0.65 }, creak(38.6, -10, 0.55), creak(39.1, -10, 0.5), { t: 39.0, s: "gasp/breath", db: -18, max: 0.4 }, long(39.3, -13), { t: 39.55, s: "break/crate", db: -16, rate: 0.7, max: 0.7 }, ...slam(40.0, -9, 0.7), { t: 40.25, s: "rain/street", db: -20, max: 1.2 }, long(40.3, -13), { t: 41.4, s: "cloth/rustle", db: -15, max: 0.3, pan: -0.2 }, creak(41.1, -20, 1.2), into(42.55, -9), { t: 42.85, s: "splash/plunge", db: -12 }, { t: 43.1, s: "bubble/rise", db: -17 },
  // the toy, the ship
  fly(43.85, -14), { t: 44.45, s: "toy/squeak", db: -20, max: 0.3 }, ...[0.05, 0.32].map((d): Cue => ({ t: T.low + d, s: "tap/tone", db: -10, rate: 0.7, pan: -0.1 })), ...([[T.push1, 0.92, 4], [T.push2, 0.85, 4]] as const).flatMap(([t, r, n]): Cue[] => [{ t: t - 0.02, s: "knock/soft", db: -11 }, { t: t + 0.05, s: "swing/creak", db: -17, rate: 1.7, max: 0.3 }, ...Array.from({ length: n }, (_, i): Cue => ({ t: t + 0.55 + 0.49 * i, s: "note/music_box", db: -15 - 3 * i, rate: r + 0.12 * i, max: 0.5, pan: i % 2 ? 0.1 : -0.1 }))]), fly(48.2, -13), ...steps(48.25, 48.75, 0.2, "step/wood", -18),
  { t: T.top, s: "knock/wood", db: -12, rate: 0.8, pan: 0.2 }, creak(T.top + 0.1, -14, 1.2, 0.2), { t: T.belly, s: "water/plop", db: -12, rate: 0.9, pan: 0.1 }, { t: T.tip, s: "whoosh/fast", db: -16 }, creak(T.tip + 0.02, -12, 1.1, 0.2), { t: T.tip + 0.44, s: "splash/small", db: -10, pan: 0.2 }, { t: 51.7, s: "gasp/breath", db: -19, max: 0.4 }, into(51.75, -10),
  // water through the open ports
  creak(52.4, -11, 0.55, -0.2), creak(52.9, -11, 0.5, 0.2), { t: 52.75, s: "gasp/breath", db: -18, max: 0.4 }, { t: T.flood - 0.15, s: "splash/big", db: -10, rate: 0.8, pan: -0.4 }, { t: T.flood + 0.15, s: "splash/plunge", db: -11, rate: 0.7, pan: -0.5 }, { t: T.loose, s: "chain/rattle", db: -16, max: 0.5 }, { t: T.loose + 0.1, s: "whoosh/heavy", db: -14 }, { t: T.crash, s: "impact/metal", db: -12, rate: 0.7, pan: -0.2 }, { t: T.crash, s: "break/crate", db: -13, rate: 0.75, max: 0.7 }, { t: T.crash + 0.05, s: "splash/big", db: -13, pan: -0.3 }, ...steps(53.95, 54.8, 0.16, "step/puddle", -14, 0.1, 0.7), into(55.05, -10),
  // she goes down with her flags flying
  { t: 56.0, s: "splash/big", db: -14, rate: 0.7 }, creak(56.6, -13, 0.45), creak(57.5, -15, 0.5), long(56.4, -14), { t: T.flag, s: "cloth/flag", db: -11, rate: 0.8, pan: 0.3 }, { t: 58.2, s: "cloth/flag", db: -18, rate: 0.75, pan: 0.2 }, ...every(56.8, 60.2, 0.42, (t, i): Cue => ({ t, s: i % 2 ? "bubble/rise" : "drip/bubble", db: -17, rate: 0.6 + 0.07 * (i % 4), pan: 0.4 * Math.sin(i * 1.7) })), ...every(57.0, 60.0, 0.6, (t, i): Cue => ({ t, s: "splash/small", db: -20, rate: 1.1 + 0.1 * (i % 3), pan: -0.2 + 0.2 * (i % 3), max: 0.5 })), { t: 58.7, s: "note/church_bell", db: -21, rate: 0.6 }, long(59.7, -12), { t: 60.4, s: "cloth/flag", db: -19, rate: 0.9 }, into(60.55, -14),
  // whose fault?
  ...steps(61.0, 61.4, 0.18, "step/gravel", -15), { t: T.angry - 0.02, s: "paper/crumple", db: -13, max: 0.4 }, { t: T.angry, s: "impact/deep", db: -13 }, fly(61.7, -14), { t: T.who + 0.05, s: "land/dirt", db: -11 }, { t: T.who + 0.05, s: "boom/heavy", db: -16 }, into(62.55, -14), { t: 62.8, s: "paper/page", db: -22 },
  ...steps(63.3, 63.8, 0.24, "step/wood", -16, 0.3, 0.3), { t: 63.35, s: "gavel/strike", db: -12, max: 0.7 }, long(63.85, -14), { t: T.size - 0.02, s: "paper/page", db: -13 }, { t: 64.85, s: "tick/wood", db: -14 }, { t: T.king - 0.1, s: "whoosh/fast", db: -14 }, { t: T.king + 0.15, s: "gasp/breath", db: -15, max: 0.45 }, { t: T.king + 0.2, s: "note/pizzicato", db: -13, rate: 0.7 }, fly(65.75, -13), { t: T.king + 0.42, s: "toy/squeak", db: -21, rate: 0.8, max: 0.3 }, { t: T.none - 0.25, s: "cloth/rustle", db: -14, max: 0.3 }, { t: T.none, s: "error/fall", db: -18 }, { t: 66.9, s: "whoosh/long", db: -13 }, into(68.05, -11),
  // up again, after three hundred years
  { t: 68.8, s: "ship_horn/blast", db: -23, max: 1.2, pan: 0.4 }, long(69.2, -14), { t: 69.5, s: "chain/rattle", db: -14 }, { t: T.raise, s: "splash/big", db: -13, rate: 0.6 }, creak(70.1, -13, 0.45), creak(70.9, -13, 0.4), { t: 70.3, s: "chain/rattle", db: -16, rate: 0.8 }, { t: 70.4, s: "swell/air", db: -17, rate: 0.8 }, { t: 71.0, s: "splash/plunge", db: -15, rate: 0.6 }, { t: 71.1, s: "crowd/cheer", db: -21, max: 1.2 }, long(71.2, -12), { t: T.whole, s: "level_up/fanfare", db: -20, rate: 0.75, max: 0.9 }, into(71.95, -11),
  // the museum
  long(73.0, -14), { t: 73.6, s: "applause/audience", db: -27, max: 1.4 }, long(74.5, -12), { t: 74.85, s: "tick/glass", db: -16 }, ...every(75.1, 76.0, 0.3, (t): Cue => ({ t, s: "tick/soft", db: -13 })), { t: T.half + 0.02, s: "laugh/crowd", db: -21, max: 0.7 }, fly(76.1, -13), { t: T.click, s: "camera/shutter", db: -7 }, { t: T.click + 0.02, s: "shine/glint", db: -17 }, into(76.95, -11), { t: 77.6, s: "cloth/rustle", db: -16, max: 0.3 }, { t: END - 0.36, s: "whoosh/heavy", db: -15, max: 0.34 },
];
const out = process.cwd() + "/out/kapal_raja", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 13) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice as it is, with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/kapal_raja/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
