// Tikus ranjau · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/tikus_ranjau/sound.ts --bundle --platform=node --format=esm --outfile=out/tikus/sound.mjs && node out/tikus/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/gravel", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the rat walks in
  { t: 0, s: "pop/bubble", db: -11 }, ...steps(0.15, 2.0, 0.17, "step/grass", -20, -0.2, 0.2), { t: 0.75, s: "mouse/squeak", db: -15, max: 0.6 }, { t: 2.05, s: "whoosh/long", db: -14 }, { t: T.duck + 0.45, s: "cloth/rustle", db: -12, max: 0.4 }, { t: 3.45, s: "teeth/chatter", db: -15, max: 1.0 }, { t: 4.35, s: "whoosh/deep", db: -11 }, { t: 5.3, s: "suck/in", db: -14 },
  // under the grass
  { t: 6.1, s: "snore/person", db: -19, rate: 1.35, max: 1.6 }, { t: 7.2, s: "whoosh/soft", db: -16 }, { t: T.boot, s: "whoosh/deep", db: -12 }, { t: T.boot + 0.32, s: "ui_pop/boop", db: -12 }, { t: T.stop, s: "sting/reveal", db: -11, max: 1.2 }, { t: T.stop + 0.1, s: "teeth/chatter", db: -16, max: 0.7 }, { t: 10.2, s: "whoosh/soft", db: -13 },
  // the rope
  { t: 11.5, s: "hit/slap", db: -19 }, { t: 14.35, s: "whoosh/soft", db: -14 }, { t: 14.75, s: "note/pizzicato", db: -13 }, { t: 15.0, s: "note/pizzicato", db: -13, rate: 0.84 }, ...steps(T.run, T.turn - 0.05, 0.11, "step/grass", -14, -0.5, 0.4), { t: 15.7, s: "mouse/squeak", db: -15, max: 0.5 }, { t: 17.4, s: "whoosh/soft", db: -15 }, ...steps(T.turn + 0.3, T.halt - 0.1, 0.1, "step/grass", -14, 0.4, 0), { t: T.halt, s: "record/scratch", db: -14 }, { t: T.halt + 0.35, s: "ui_pop/boop", db: -13 },
  { t: 22.1, s: "whoosh/long", db: -15 }, { t: T.hush + 0.1, s: "drum/roll", db: -20, max: 1.9 }, ...every(T.dig + 0.1, T.dug - 0.1, 0.14, (t, i) => ({ t, s: i % 2 ? "step/gravel" : "step/leaves", db: -11, rate: 1.15, max: 0.14 })), { t: T.dive, s: "whoosh/fast", db: -13 }, { t: T.dive + 0.3, s: "thump/soft", db: -9 }, { t: T.dive + 0.65, s: "teeth/chatter", db: -15, max: 0.6 }, { t: T.peek, s: "pop/mouth", db: -12 }, { t: 27.95, s: "whoosh/deep", db: -12 }, { t: 28.55, s: "suck/in", db: -14 },
  // why
  { t: T.stamp, s: "whoosh/deep", db: -12 }, { t: T.stamp + 0.3, s: "boom/deep", db: -5 }, { t: T.stamp + 0.32, s: "land/dirt", db: -9 }, { t: T.stamp + 0.45, s: "ui_pop/boop", db: -13 }, ...steps(T.light, T.light + 0.6, 0.15, "step/grass", -17), { t: 32.7, s: "note/pizzicato", db: -13, rate: 1.2 }, { t: T.doze, s: "ui_pop/fall", db: -13 }, { t: T.doze + 0.25, s: "snore/person", db: -18, rate: 1.35, max: 1.2 },
  { t: T.smell + 0.2, s: "hover/tone", db: -19, max: 1.4 }, { t: T.smell + 0.5, s: "shine/glint", db: -15 }, { t: 35.55, s: "note/pizzicato", db: -14 }, { t: 35.75, s: "note/pizzicato", db: -14, rate: 0.9 }, ...steps(T.go, T.there - 0.1, 0.11, "step/grass", -14, -0.4, 0.4), { t: 36.95, s: "tick/metal", db: -14 }, { t: 37.8, s: "pot/clang", db: -20, max: 0.5 }, { t: 39.3, s: "whoosh/long", db: -14 },
  ...every(T.beep, 41.3, 0.24, (t) => ({ t, s: "countdown/beep", db: -9, rate: 1.15 })), { t: 41.1, s: "whoosh/deep", db: -12 }, { t: 42.05, s: "suck/in", db: -14 },
  // the clean field
  { t: T.tired + 0.3, s: "swing/creak", db: -17 }, ...every(43.6, 45.5, 0.95, (t) => ({ t, s: "countdown/beep", db: -17 })), { t: 45.9, s: "whoosh/soft", db: -14 }, { t: 46.95, s: "bell/desk", db: -10 }, { t: 47.3, s: "snore/person", db: -15, rate: 1.7, max: 1.6 }, { t: 48.8, s: "whoosh/soft", db: -14 }, { t: T.treat, s: "swish/soft", db: -14 }, { t: T.bite - 0.1, s: "pop/pluck", db: -10 }, { t: T.bite + 0.2, s: "apple/bite", db: -13 }, { t: 52.2, s: "mouse/squeak", db: -14, max: 0.6 }, { t: 52.65, s: "whoosh/long", db: -14 },
  ...every(T.count, T.total - 0.1, 0.075, (t, i) => ({ t, s: "tick/wood", db: -18, rate: 1 + 0.02 * i })), { t: T.total, s: "purchase/chime", db: -11 }, { t: T.total + 0.02, s: "land/wood", db: -11 }, { t: 55.5, s: "whoosh/soft", db: -14 }, { t: 57.2, s: "pop/mouth", db: -11 }, { t: 57.7, s: "whoosh/soft", db: -15 }, ...steps(T.step + 0.3, 63.9, 0.6, "note/pizzicato", -15, -0.2, 0.1), ...steps(T.step + 0.05, 64.2, 0.17, "step/grass", -21, 0.1, 0.3), { t: 61.2, s: "teeth/chatter", db: -18, max: 0.8 }, { t: 63.75, s: "mouse/squeak", db: -13, max: 0.6 },
];
const out = process.cwd() + "/out/tikus", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--voice", "shorts/tikus_ranjau/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
