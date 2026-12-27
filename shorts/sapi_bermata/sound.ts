// Sapi bermata · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/sapi_bermata/sound.ts --bundle --platform=node --format=esm --outfile=out/sapi/sound.mjs && node out/sapi/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const paint = (t: number, d: number, db = -9): Cue[] => every(t, t + d - 0.1, 0.22, (q, i) => ({ t: q, s: i % 2 ? "swipe/velvet" : "swipe/hand", db, rate: 0.95 + 0.08 * (i % 3), max: 0.3 }));
const steps = (a: number, b: number, d: number, s = "step/gravel", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the farm
  { t: 0, s: "pop/bubble", db: -10 }, ...paint(T.stroke, T.done - T.stroke, -8), { t: T.done + 0.05, s: "shine/glint", db: -13 }, { t: 2.45, s: "whoosh/soft", db: -14 }, { t: 3.55, s: "sting/soft", db: -15 },
  { t: 4.1, s: "whoosh/long", db: -15 }, { t: 5.2, s: "cow/moo", db: -15, pan: -0.3, max: 1.4 }, { t: T.open, s: "gate/metal", db: -15, max: 0.9 }, { t: T.open + 0.1, s: "swing/creak", db: -11 }, ...steps(T.open + 0.4, 8.3, 0.3, "step/mud", -17), { t: 8.3, s: "whoosh/soft", db: -14 }, { t: T.ears, s: "twigs/snap", db: -11 }, { t: T.ears + 0.1, s: "step/leaves", db: -11 }, { t: 9.2, s: "sting/soft", db: -14, rate: 0.75 },
  { t: 10.2, s: "whoosh/long", db: -15 }, ...paint(T.c2, 0.6), { t: T.c2 + 0.6, s: "ui_pop/soft", db: -13 }, ...steps(T.run3, T.c3 - 0.1, 0.13, "step/gravel", -14), ...paint(T.c3, 0.56), { t: T.c3 + 0.58, s: "ui_pop/soft", db: -13, rate: 1.12 }, { t: 12.9, s: "whoosh/soft", db: -15 },
  { t: T.laugh + 0.35, s: "hit/slap", db: -17 }, { t: 14.1, s: "hit/slap", db: -18 }, { t: 15.9, s: "note/pizzicato", db: -13 }, { t: 16.12, s: "note/pizzicato", db: -13, rate: 0.84 }, ...paint(T.c4, 0.5, -11), ...paint(T.c4 + 0.62, 0.48, -9), { t: 17.2, s: "whoosh/deep", db: -11 }, { t: 17.85, s: "suck/in", db: -13 },
  // the hunt
  { t: 18.2, s: "step/grass", db: -13 }, { t: 18.8, s: "step/grass", db: -14 }, { t: T.step1 + 0.35, s: "step/leaves", db: -8, pan: 0.2 }, { t: T.step1 + 0.4, s: "thump/soft", db: -11 }, { t: T.step2 + 0.4, s: "step/leaves", db: -7, pan: 0.2 }, { t: T.step2 + 0.45, s: "thump/soft", db: -10 }, { t: 22.7, s: "whoosh/soft", db: -15 }, ...every(23.2, 24.2, 0.5, (t) => ({ t, s: "cloth/rustle", db: -20, max: 0.3 })),
  { t: 24.2, s: "drum/roll", db: -19, max: 2.0 }, ...every(T.wiggle, 26.0, 0.18, (t) => ({ t, s: "step/grass", db: -18, max: 0.16 })), { t: 25.85, s: "whoosh/fast", db: -13 }, { t: T.tail, s: "curtain/draw", db: -7 }, { t: T.tail + 0.15, s: "swish/soft", db: -10 }, { t: T.stare + 0.15, s: "boom/deep", db: -5 }, { t: T.stare + 0.2, s: "sting/reveal", db: -10 }, { t: 30.2, s: "whoosh/long", db: -15 },
  { t: T.freeze, s: "record/scratch", db: -12 }, { t: T.freeze + 0.35, s: "teeth/chatter", db: -12, max: 1.2 }, ...steps(T.retreat + 0.1, 34.1, 0.34, "step/grass", -12), { t: 34.25, s: "whoosh/deep", db: -11 },
  // inside the head
  { t: 34.95, s: "pop/bubble", db: -11 }, { t: T.rub, s: "hands/rub", db: -11, max: 0.9 }, { t: T.hover, s: "hover/tone", db: -19, max: 1.4 }, ...every(37.4, 41.6, 0.57, (t) => ({ t, s: "warning/pulse", db: -21, max: 0.3 })), { t: T.surprise, s: "rise/tension", db: -16, max: 1.4 }, { t: 40.35, s: "whoosh/soft", db: -14 }, { t: 40.75, s: "ui_pop/boop", db: -12 },
  { t: T.seen, s: "pop/pluck", db: -8 }, { t: T.seen + 0.08, s: "sting/reveal", db: -11, max: 1.2 }, { t: T.flip, s: "whoosh/spin", db: -10 }, { t: T.flip + 0.18, s: "impact/metal", db: -10 }, { t: T.flip + 0.25, s: "buzzer/deny", db: -13, max: 0.7 }, ...steps(44.65, 45.3, 0.13, "step/wood", -13, 0, -0.4), { t: 45.5, s: "cloth/rustle", db: -13 }, { t: T.found - 0.25, s: "switch/industrial", db: -8, pan: -0.3 }, { t: T.found, s: "pop/mouth", db: -10 }, { t: T.over + 0.05, s: "ui_pop/fall", db: -12 }, { t: 47.55, s: "whoosh/deep", db: -12 },
  // the test
  { t: 48.55, s: "pencil/write", db: -12, max: 1.6 }, { t: 51.1, s: "whoosh/long", db: -14 }, { t: 51.7, s: "cow/moo", db: -16, pan: 0.3, max: 1.3 }, { t: 52.5, s: "cow/moo", db: -20, pan: -0.4, rate: 1.12, max: 1.2 }, { t: 53.3, s: "whoosh/soft", db: -15 }, ...every(52.9, T.zero - 0.15, 0.083, (t, i) => ({ t, s: "tick/wood", db: -19, rate: 1 + 0.02 * i })), { t: T.zero, s: "bell/desk", db: -8 }, { t: T.zero + 0.02, s: "land/wood", db: -10 },
  { t: 55.5, s: "whoosh/long", db: -15 }, { t: T.hungry + 0.35, s: "drain/gurgle", db: -10, max: 1.3 }, { t: T.turn, s: "swish/soft", db: -13 }, { t: 58.3, s: "whoosh/soft", db: -14 }, { t: 59.5, s: "note/pizzicato", db: -13 }, { t: 59.75, s: "note/pizzicato", db: -13, rate: 1.12 }, { t: T.bolt - 0.02, s: "cow/moo", db: -11, rate: 1.25, max: 0.7 }, { t: T.bolt + 0.15, s: "whoosh/fast", db: -11 }, { t: T.bolt + 0.3, s: "horse/trot", db: -10, max: 1.8, pan: 0.2 },
  ...steps(T.follow - 0.4, 62.9, 0.15, "step/gravel", -11, 0.1, 0.5), { t: 61.6, s: "lion/roar", db: -15, max: 1.5 }, { t: 62.55, s: "whoosh/deep", db: -12 }, { t: 63.3, s: "splash/plunge", db: -11 },
  // the night
  ...every(63.6, 68.5, 2.4, (t) => ({ t, s: "night/crickets", db: -21, max: 2.6 })), ...steps(63.75, 64.8, 0.32, "step/gravel", -14, 0.4, 0.1), { t: T.give, s: "pop/soft", db: -12 }, ...steps(66.15, 66.8, 0.15, "step/gravel", -15, 0.1, 0.5), { t: 66.6, s: "whoosh/soft", db: -14 }, ...paint(T.p1, 0.6, -8), ...paint(T.p2, T.last - T.p2, -8), { t: T.last + 0.1, s: "shine/glint", db: -11 }, { t: 69.2, s: "whoosh/soft", db: -16 },
];
const out = process.cwd() + "/out/sapi", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/sapi_bermata/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
