// Suara Gembok · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/gembok/sound.ts --bundle --platform=node --format=esm --outfile=out/gembok/sound.mjs && node out/gembok/sound.mjs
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
/** a small thing of brass that lands in its place */
const click = (t: number, db = -12, rate = 1, pan = 0): Cue => ({ t, s: "lock/latch", db, rate, pan });
const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = START;
const BEDS: Bed[] = [
  // the street in front of the shop: horses far off, a little wind, people
  ...([[0, S2], [S3 - 0.5, S4], [S10 - 0.7, S11], [S11, END]] as const).flatMap(([a, b]): Bed[] => [{ a, b, s: "horse/trot", db: -37, rate: 0.85, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 }, { a, b, s: "wind/open", db: -33, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 }]),
  { a: S1, b: S2 - 0.5, s: "crowd/cheer", db: -36, up: 0.5, down: 0.4 },
  { a: S2 - 0.6, b: S3 - 0.4, s: "wind/trees", db: -27 }, { a: S2 - 0.4, b: S3 - 0.5, s: "wind/mountain", db: -33 },
  // the room: quiet, a clock; the nights
  { a: S4 - 0.6, b: S5 - 0.4, s: "room_tone/quiet", db: -27 }, { a: S4 - 0.4, b: 33.0, s: "clock/ticktock", db: -27 }, { a: 33.0, b: 35.5, s: "clock/ticktock", db: -20, rate: 2.2, up: 0.1, down: 0.2 }, { a: 33.4, b: S5 - 0.6, s: "night/crickets", db: -34, up: 0.8, down: 0.4 },
  // inside the lock: a big hollow of brass
  { a: S5 - 0.5, b: S6 - 0.3, s: "wind/window", db: -34, rate: 0.6 }, { a: S5 - 0.5, b: S6 - 0.3, s: "room_tone/quiet", db: -28, rate: 0.7 }, { a: S7 - 0.5, b: S8 - 0.3, s: "wind/window", db: -34, rate: 0.6 }, { a: S7 - 0.5, b: S8 - 0.3, s: "room_tone/quiet", db: -28, rate: 0.7 },
  { a: S6 - 0.5, b: S7 - 0.3, s: "room_tone/quiet", db: -26 },
  { a: S8 - 0.5, b: S10 - 0.5, s: "room_tone/quiet", db: -27 }, { a: S8 - 0.5, b: T.hours - 0.2, s: "clock/ticktock", db: -25, down: 0.1 }, { a: S8, b: T.click, s: "night/crickets", db: -34, down: 0.1 }, { a: S8 + 0.3, b: 66.2, s: "heart/beat", db: -21, up: 0.3, down: 0.2 },
  { a: T.hours - 0.2, b: 70.45, s: "clock/ticktock", db: -21, rate: 2.6, up: 0.05, down: 0.05 }, { a: T.open + 0.1, b: S10 - 0.4, s: "applause/audience", db: -25, up: 0.3, down: 0.5 },
];
const CUES: Cue[] = [
  // the blind goes up: a lock, two hundred coins
  { t: 0.02, s: "win/fanfare", db: -19, max: 1.0 }, { t: T.up - 0.02, s: "curtain/draw", db: -11, max: 0.6 }, { t: 0.72, s: "knock/wood", db: -12 }, { t: 0.4, s: "whoosh/fast", db: -15 }, long(1.3, -14), { t: 2.2, s: "shine/glint", db: -16 }, fly(2.6, -15), { t: T.coins, s: "coins/handful", db: -9 }, { t: T.coins + 0.2, s: "shine/sweep", db: -18 }, into(4.0, -10), click(4.75, -13, 0.8),
  // a hand is wide enough; nobody opens it
  { t: 5.45, s: "leather/grab", db: -17, pan: 0.1 }, { t: 5.75, s: "cloth/rustle", db: -18, max: 0.3, pan: 0.3 }, fly(5.7, -16), { t: T.palm, s: "tap/tone", db: -13 }, { t: 8.0, s: "knock/desk", db: -12 }, long(8.0, -12), ...every(8.55, 9.4, 0.17, (t, i): Cue => ({ t, s: i % 2 ? "tick/metal" : "tick/key", db: -13, pan: -0.15, rate: 0.9 + 0.08 * (i % 3) })), { t: 8.2, s: "sweep/noise", db: -24, max: 1.2 },
  { t: T.clang - 0.16, s: "swing/heavy", db: -14, pan: 0.2 }, { t: T.clang, s: "anvil/strike", db: -8, max: 1.2 }, { t: T.clang, s: "impact/metal", db: -16, max: 0.8 }, { t: 9.75, s: "gasp/breath", db: -19, max: 0.4, pan: 0.2 }, into(9.9, -10), click(10.65, -13, 0.75),
  // he is dead, it is still shut
  { t: 10.9, s: "note/church_bell", db: -17, rate: 0.6 }, long(11.0, -14), { t: 11.9, s: "crow/caw", db: -20, pan: 0.5 }, { t: 12.4, s: "crow/caw", db: -23, pan: 0.6, rate: 0.95 }, ...[T.pull1, T.pull1 + 0.14, T.pull2, T.pull2 + 0.12, T.pull2 + 0.26].map((t, i): Cue => ({ t, s: "chain/rattle", db: -13, rate: 1.3 + 0.1 * (i % 2), max: 0.13, pan: -0.2 })), { t: 13.65, s: "error/fall", db: -19 }, into(13.4, -10), { t: 14.1, s: "whoosh/pipe", db: -15, rate: 0.7 },
  // come and try; one man comes
  { t: T.call - 0.05, s: "bell/shop", db: -15, pan: 0.2 }, { t: 14.45, s: "cloth/rustle", db: -16, max: 0.3 }, { t: T.laugh - 0.45, s: "laugh/person", db: -15, max: 2.2, pan: 0.1 }, long(16.5, -11), ...steps(17.7, 20.2, 0.29, "step/stone", -14, -0.6, -0.1), fly(18.9, -14), { t: 18.9, s: "laugh/person", db: -24, max: 1.2, pan: 0.5, rate: 1.05 }, { t: T.stern - 0.02, s: "boom/deep", db: -12 }, { t: T.stern + 0.1, s: "note/pizzicato", db: -13, rate: 0.6 }, long(20.75, -11), into(21.2, -11), { t: 21.4, s: "window/open", db: -20, max: 0.7 },
  // thirty days, his key under wax, the lock in its boards
  { t: 22.1, s: "bag/drop", db: -16, pan: 0.4 }, ...steps(22.5, 23.2, 0.24, "step/wood", -17, 0.1, -0.1), fly(22.7, -15), { t: T.chalk - 0.08, s: "pencil/write", db: -10, max: 0.4 }, fly(24.2, -14), { t: T.seal - 0.02, s: "stamp/press", db: -7 }, { t: T.seal, s: "impact/deep", db: -17, max: 0.6 }, { t: 25.45, s: "laugh/person", db: -20, max: 0.8, pan: -0.2 }, long(25.7, -13), { t: T.lid - 0.05, s: "swing/creak", db: -17, rate: 1.4, max: 0.4 }, { t: 26.76, s: "door/close", db: -9 }, { t: 26.95, s: "chain/rattle", db: -14, max: 0.4 }, ...[27.12, 27.22, 27.32, 27.42].map((t, i): Cue => ({ t, s: "hammer/nail", db: -14, max: 0.12, rate: 1 + 0.06 * i })), fly(27.3, -15),
  // the needle: push, pull, write
  long(28.9, -15), { t: 28.95, s: "leather/grab", db: -19 }, { t: T.needle, s: "shine/blade", db: -13 }, click(T.needle + 0.04, -16, 1.3), { t: T.push + 0.05, s: "ratchet/wrench", db: -16, max: 0.3 }, click(T.push + 0.3, -13, 1.1), { t: T.draw + 0.05, s: "ratchet/wrench", db: -17, rate: 0.85, max: 0.3 }, click(T.draw + 0.3, -13, 0.9), { t: T.note, s: "pencil/write", db: -10, max: 0.5, rate: 1.2 }, fly(32.1, -16),
  // the days go by
  ...every(33.4, 35.3, 0.21, (t, i): Cue => ({ t, s: "pencil/write", db: -15, max: 0.14, rate: 1.05 + 0.05 * (i % 3), pan: -0.2 })), { t: 34.3, s: "yawn/person", db: -17, max: 1.0, pan: -0.2 }, { t: T.crack - 0.02, s: "break/rock", db: -12, rate: 1.4, max: 0.35 }, { t: T.crack, s: "switch/industrial", db: -11, max: 0.7 }, { t: T.crack, s: "impact/deep", db: -14, max: 0.8 }, { t: 36.45, s: "gasp/breath", db: -14, max: 0.4, pan: -0.2 }, { t: T.spin, s: "ratchet/wrench", db: -11, rate: 0.7, max: 0.9 }, into(37.4, -9), { t: 38.1, s: "whoosh/pipe", db: -13, rate: 0.55 },
  // inside: it bends, it slips, it falls back
  { t: 38.5, s: "swing/creak", db: -11, rate: 0.6, max: 0.9 }, { t: 39.4, s: "swing/creak", db: -9, rate: 0.75, max: 0.8 }, { t: 39.7, s: "sweep/noise", db: -17, max: 0.6 }, { t: T.slip, s: "jump/spring", db: -8 }, { t: T.slip, s: "whip/crack", db: -13, max: 0.5 }, { t: T.slip + 0.1, s: "gasp/breath", db: -14, max: 0.4 }, ...every(T.back + 0.14, 42.0, 0.07, (t, i): Cue => ({ t, s: i % 3 ? "lock/latch" : "impact/metal", db: i % 3 ? -13 : -20, rate: 0.62 + 0.03 * (i % 5), max: 0.3, pan: 0.6 * Math.sin(i * 2.1) })), { t: 41.95, s: "metal/drop", db: -13, rate: 0.7 }, { t: 41.2, s: "whoosh/pipe", db: -16, rate: 0.7 }, fly(42.2, -15), { t: T.why, s: "pop/pluck", db: -14 },
  // eighteen, one after another; one notch each; one line
  long(43.9, -11), ...Array.from({ length: 18 }, (_, i): Cue => ({ t: T.ring + 0.05 + 0.108 * i, s: "note/marimba", db: -13, rate: 0.75 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][i % 9] / 12) * (i > 8 ? 1.33 : 1), max: 0.5, pan: 0.7 * Math.sin((i / 18) * 2 * Math.PI) })), long(47.3, -12), { t: T.notch, s: "shine/glint", db: -12 }, { t: T.notch, s: "note/glockenspiel", db: -15, max: 0.8 }, fly(49.1, -14), { t: T.line - 0.2, s: "whoosh/heavy", db: -13 }, { t: T.line + 0.1, s: "impact/metal", db: -10, rate: 0.7, max: 0.9 }, { t: T.line + 0.12, s: "door/slam", db: -12 }, into(50.5, -10),
  // eighteen doors, one second
  { t: 51.25, s: "note/pizzicato", db: -15, rate: 0.7 }, { t: 51.8, s: "note/pizzicato", db: -15, rate: 0.7 }, { t: T.doors - 0.04, s: "door/opening", db: -12, rate: 1.4, max: 0.5 }, ...Array.from({ length: 6 }, (_, i): Cue => ({ t: T.doors + 0.15 + 0.025 * i, s: "door/slam", db: -10 - i, rate: 0.85 + 0.06 * i, pan: i % 2 ? 0.6 : -0.6 })), { t: T.doors + 0.18, s: "boom/heavy", db: -12, max: 1 }, { t: T.doors + 0.3, s: "success/triad", db: -18 }, into(52.75, -9),
  // the true key: all at once
  { t: T.key - 0.35, s: "whoosh/heavy", db: -11, rate: 0.7 }, { t: T.key + 0.2, s: "ratchet/wrench", db: -10, rate: 0.6, max: 0.75 }, { t: T.all, s: "impact/metal", db: -8, rate: 0.75, max: 1.0 }, { t: T.all, s: "lock/key", db: -10, rate: 0.7 }, { t: 55.55, s: "switch/industrial", db: -13, rate: 0.8, max: 0.6 }, { t: 56.1, s: "whoosh/heavy", db: -14, rate: 0.6 }, long(56.2, -13),
  // without it: one, and one, and one
  { t: 57.05, s: "land/dirt", db: -15 }, ...T.one.flatMap((t, i): Cue[] => [{ t, s: "swing/creak", db: -19, rate: 1.6, max: 0.15 }, { t: t + 0.12, s: "impact/metal", db: -17, rate: 1.1 + 0.08 * i, max: 0.35, pan: [0.3, -0.3, 0.5, -0.5][i] }, click(t + 0.12, -10, 0.7 + 0.08 * i, [0.3, -0.3, 0.5, -0.5][i])]), fly(59.4, -15), ...[60.42, 61.0].map((t): Cue => ({ t, s: "swing/creak", db: -15, rate: 1.3, max: 0.3 })), click(T.feel, -10, 0.8), { t: T.feel + 0.02, s: "success/fifth", db: -16 },
  // the trap
  { t: T.trap, s: "slapstick/crack", db: -10 }, { t: T.trap, s: "jump/spring", db: -10, rate: 0.8 }, { t: T.trap + 0.05, s: "error/fall", db: -14, rate: 0.8 }, ...Array.from({ length: 6 }, (_, i): Cue => ({ t: T.trap + 0.06 + 0.06 * i, s: "lock/latch", db: -11, rate: 0.6 + 0.04 * i, pan: i % 2 ? 0.4 : -0.4 })), { t: T.trap + 0.1, s: "gasp/breath", db: -13, max: 0.4 }, into(62.7, -10),
  // press, feel, write; sixteen days, fifty-one hours
  ...[T.press, 64.75, T.again, 65.75, 66.0].map((t, i): Cue => ({ t, s: i % 2 ? "tick/metal" : "lock/latch", db: -15, rate: 1.1 + 0.05 * i })), fly(65.4, -17), { t: T.scratch, s: "pencil/write", db: -9, max: 0.6, rate: 1.2 }, { t: T.brass - 0.3, s: "whoosh/soft", db: -16 }, { t: T.brass, s: "tick/glass", db: -14, rate: 0.7 }, fly(68.0, -14), ...[0, 0.15, 0.3].map((d): Cue => ({ t: T.day16 - 0.02 + d, s: "pencil/write", db: -10, max: 0.16 })), fly(69.0, -15), { t: T.hours - 0.1, s: "clock/mechanical", db: -17 }, { t: 70.4, s: "bell/desk", db: -20, max: 0.4 }, long(69.9, -14), { t: 70.45, s: "sweep/noise", db: -21, max: 0.45 },
  // click
  { t: T.click - 0.01, s: "lock/latch", db: -3 }, { t: T.click, s: "switch/industrial", db: -10, max: 0.5 }, { t: T.click + 0.03, s: "note/tubular_bell", db: -14, max: 1.6 }, { t: T.click + 0.05, s: "shine/sweep", db: -14 }, into(71.0, -12),
  { t: T.open - 0.1, s: "ratchet/wrench", db: -15, max: 0.2 }, { t: T.open, s: "lock/latch", db: -6, rate: 0.85 }, { t: T.open + 0.1, s: "gasp/breath", db: -15, max: 0.4, pan: 0.2 }, { t: 72.85, s: "level_up/fanfare", db: -18, rate: 0.9 }, { t: 73.0, s: "land/wood", db: -16, pan: 0.3 }, into(73.2, -11), { t: 73.9, s: "whoosh/pipe", db: -16, rate: 0.8 },
  // they complain, they pay
  { t: T.protest, s: "error/double", db: -15 }, { t: T.protest + 0.25, s: "land/concrete", db: -12, pan: 0.3 }, { t: 75.05, s: "land/concrete", db: -13, pan: 0.3 }, { t: T.protest + 0.28, s: "coins/floor", db: -16, pan: 0.2 }, { t: T.pay - 0.12, s: "cloth/rustle", db: -14, max: 0.3 }, { t: T.pay + 0.08, s: "coins/handful", db: -8 }, { t: T.pay + 0.12, s: "bag/drop", db: -13 }, into(76.3, -11), { t: 76.9, s: "coins/floor", db: -15 },
  // a new lock, the same prize
  { t: 77.45, s: "whoosh/soft", db: -15 }, { t: T.fresh + 0.1, s: "bag/drop", db: -11 }, { t: T.fresh + 0.12, s: "shine/glint", db: -14 }, fly(78.5, -14), { t: T.prize + 0.2, s: "knock/wood", db: -10 }, { t: T.prize + 0.25, s: "swing/creak", db: -18, rate: 1.8, max: 0.4 }, { t: 79.3, s: "success/rise", db: -18 }, long(80.0, -13), ...steps(80.2, 81.0, 0.15, "step/stone", -13, 0.6, 0.1), { t: T.sign, s: "bell/shop", db: -14, max: 0.9 }, { t: T.sign, s: "jump/soft", db: -16 }, { t: 81.42, s: "land/concrete", db: -16 },
  { t: T.panic - 0.05, s: "gasp/breath", db: -11, max: 0.5, pan: -0.3 }, { t: T.panic + 0.1, s: "note/pizzicato", db: -13, rate: 0.6 }, fly(82.0, -14), { t: T.gone, s: "whoosh/fast", db: -10 }, { t: T.gone + 0.05, s: "paper/tear", db: -17, max: 0.3 }, { t: 83.4, s: "knock/hollow", db: -13 }, { t: T.blind - 0.02, s: "whoosh/stick", db: -11 }, { t: T.blind + 0.18, s: "impact/slam", db: -7 }, { t: T.blind + 0.2, s: "cloth/flag", db: -14, max: 0.4 }, into(83.75, -13), { t: 84.6, s: "cloth/rustle", db: -17, max: 0.3 }, { t: END - 0.36, s: "whoosh/heavy", db: -15, max: 0.34 },
];
const out = process.cwd() + "/out/gembok", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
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
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/gembok/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
