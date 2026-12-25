// Babi kastil · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/babi_kastil/sound.ts --bundle --platform=node --format=esm --outfile=out/babi_kastil/sound.mjs && node out/babi_kastil/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the snout at the lens, the order of the king
  { t: 0.02, s: "pig/oink", db: -5 }, { t: 0.45, s: "whoosh/long", db: -13 }, { t: 1.2, s: "pig/oink", db: -14, rate: 1.12, pan: 0.4 }, { t: 1.9, s: "cloth/flag", db: -15, max: 0.6, pan: -0.3 }, { t: 2.5, s: "pig/oink", db: -17, rate: 0.9, pan: 0.5 }, { t: 3.2, s: "whoosh/low", db: -12 },
  // locked in, stones, a duster
  { t: 4.3, s: "door/creak", db: -15, max: 0.6 }, { t: T.key, s: "lock/key", db: -5 }, { t: T.key + 0.45, s: "keys/jingle", db: -11, max: 0.7 }, { t: 5.75, s: "whoosh/soft", db: -13 },
  ...T.shoot.flatMap((t, i): Cue[] => [{ t: t - 0.1, s: "swing/creak", db: -9, max: 0.6, pan: -0.4 }, { t: t + 0.2, s: "whoosh/heavy", db: -7, pan: -0.3 }, { t: T.hit[i], s: "impact/deep", db: -5, pan: i ? 0.2 : -0.1 }, { t: T.hit[i] + 0.04, s: "break/rock", db: -10, max: 0.8 }]), { t: 9.0, s: "whoosh/soft", db: -14 }, ...every(T.wipe, 10.6, 0.165, (t, i) => ({ t, s: "swipe/cloth", db: -14, rate: 1 + 0.1 * (i % 2), pan: -0.1 + 0.2 * (i % 2) })), { t: 10.6, s: "whoosh/low", db: -12 },
  // the drove, the laugh, the silence
  ...steps(T.march, 13, 0.09, "step/lawn", -17, -0.6, 0.6), ...[11.35, 11.9, 12.35].map((t, i) => ({ t, s: "pig/oink", db: -11, rate: [1.08, 0.92, 1.16][i], pan: -0.4 + 0.4 * i })), { t: 12.5, s: "whoosh/long", db: -13 }, ...every(14.0, 16.2, 0.26, (t, i) => ({ t, s: "cabasa/hit", db: -22, rate: 1 + 0.06 * (i % 3), pan: 0.2 * ((i % 3) - 1) })), { t: 16.2, s: "whoosh/low", db: -12 }, { t: 17.1, s: "wind/window", db: -15, max: 1.2 }, { t: 17.95, s: "sting/soft", db: -15, max: 0.8 },
  // the fat goes in, the smell goes up
  ...T.roll.flatMap((t, i): Cue[] => [{ t, s: "skateboard/roll", db: -12, max: 1.5, rate: 0.75, pan: -0.2 }, { t: t + 1.5, s: "thump/soft", db: -8, pan: 0.3 }, { t: t + 1.6, s: "knock/hollow", db: -11 - i, pan: 0.3 }]), { t: T.fume, s: "fire/whoosh", db: -11, pan: 0.2 }, { t: T.fume + 0.4, s: "fire/camp", db: -15, max: 3, pan: 0.2 }, { t: 22.35, s: "whoosh/airy", db: -11 }, { t: T.smell + 0.5, s: "sparkle/burst", db: -18 }, ...[0, 1, 2].map((i) => ({ t: T.plates + 0.1 * i, s: "cutlery/plate", db: -10, max: 0.5, rate: 1 + 0.06 * i, pan: 0.3 * (i - 1) })),
  // krek
  { t: T.crack, s: "ice/crack", db: -3 }, { t: T.crack + 0.02, s: "break/rock", db: -8 }, { t: 27.55, s: "plate/break", db: -11, max: 0.8 }, { t: 27.7, s: "whoosh/long", db: -11 }, { t: T.lean, s: "bed/creak", db: -7, max: 0.8 }, { t: T.lean + 0.1, s: "rumble/quake", db: -8, max: 2.6 }, { t: T.fall, s: "break/rock", db: -3 }, ...every(T.fall + 0.2, 30.2, 0.13, (t, i) => ({ t, s: i % 2 ? "impact/deep" : "break/rock", db: -8 - 0.5 * i, rate: 0.8 + 0.07 * (i % 4), pan: 0.2 * ((i % 3) - 1), max: 0.7 })), { t: T.fall + 0.72, s: "boom/heavy", db: -2 }, { t: 30.0, s: "whoosh/low", db: -13 }, ...[0, 0.42].map((d) => ({ t: T.brush + d, s: "swipe/hand", db: -12 })), { t: 31.0, s: "whoosh/deep", db: -9 },
  // under the ground
  { t: 32.0, s: "drip/drop", db: -14, pan: 0.3 }, { t: 33.0, s: "whoosh/long", db: -12 }, ...[0, 1, 2, 3].map((i) => ({ t: 33.7 + 0.62 * i, s: "hit/drop", db: -13, rate: 1.1 + 0.05 * (i % 2), pan: 0.4 })), { t: 34.1, s: "skateboard/roll", db: -20, max: 1.6, rate: 0.7, pan: -0.4 }, { t: 35.7, s: "whoosh/soft", db: -13 }, { t: T.prop, s: "swing/creak", db: -12, max: 0.5 }, ...T.knock.flatMap((t, i): Cue[] => [{ t, s: "knock/wood", db: -3, rate: 0.85 + 0.06 * i }, { t, s: "thump/soft", db: -8 }]), { t: 37.9, s: "whoosh/long", db: -11 }, { t: T.creak, s: "floor/creak", db: -7, max: 0.8 }, { t: 40.3, s: "whoosh/soft", db: -14 },
  ...T.barrels.flatMap((t): Cue[] => [{ t, s: "skateboard/roll", db: -11, max: 1.1, rate: 0.75, pan: -0.3 }, { t: t + 1.0, s: "knock/hollow", db: -10, pan: 0.2 }]), { t: T.torch, s: "whoosh/spin", db: -11 }, { t: T.torch + 0.4, s: "fire/whoosh", db: -3 }, { t: T.torch + 0.6, s: "fire/large", db: -10, max: 4.4 }, ...T.snap.map((t, i) => ({ t, s: i % 2 ? "sticks/count" : "slapstick/crack", db: -6, rate: 0.75 + 0.05 * i, pan: 0.2 * (i - 2) })), { t: T.drop, s: "rumble/quake", db: -7, max: 1.2 }, { t: T.drop + 0.5, s: "boom/heavy", db: -3 }, { t: 46.8, s: "whoosh/deep", db: -9 },
  // the toy tower, the white flag
  { t: T.pull - 0.05, s: "swipe/flick", db: -7 }, { t: T.pull + 0.16, s: "tock/wood", db: -8 }, ...[0.3, 0.46, 0.55, 0.63, 0.71, 0.98].map((d, i) => ({ t: T.pull + d, s: "knock/wood", db: -9 - i, rate: 1.1 + 0.08 * (i % 3), pan: 0.3 })), { t: 49.95, s: "whoosh/long", db: -12 }, ...[0, 1, 2].map((i) => ({ t: T.flag + 0.27 * i, s: "cloth/flag", db: -9, max: 0.35, rate: 1 + 0.05 * i })), { t: T.nose, s: "elephant/trumpet", db: -9, max: 0.6 }, { t: 52.5, s: "whoosh/soft", db: -13 }, ...steps(T.move, 54.2, 0.13, "step/floorboard", -15, 0.3, -0.4), { t: 54.5, s: "whoosh/soft", db: -14 }, ...[0, 1, 2, 3].map((i) => ({ t: 55.3 + 0.36 * i, s: "knock/soft", db: -13, rate: 0.9 + 0.06 * (i % 2), pan: -0.2 })), { t: 55.0, s: "wind/window", db: -15, max: 1.4 },
  // round this time
  { t: 56.4, s: "whoosh/long", db: -12 }, ...every(T.rings, T.rings + 1.9, 0.19, (t, i) => ({ t, s: "impact/deep", db: -9, rate: 0.85 + 0.045 * i, max: 0.35, pan: 0.15 })), { t: T.crown + 0.02, s: "boom/short", db: -6 }, { t: T.crown + 0.12, s: "success/fifth", db: -13 }, { t: T.strike, s: "impact/metal", db: -3 }, { t: T.strike + 0.05, s: "swing/creak", db: -14, max: 0.5 }, { t: 61.0, s: "whoosh/deep", db: -10 },
  // today
  { t: 62.72 - 0.6, s: "camera/shutter", db: -7, pan: -0.3 }, { t: 63.1, s: "whoosh/long", db: -11 }, ...T.pop.map((t, i) => ({ t, s: "ui_pop/soft", db: -7, rate: 1 + 0.07 * i, pan: 0.25 * (i - 1) })), { t: T.pop2, s: "success/triad", db: -10 }, { t: T.pop2, s: "pop/bubble", db: -8 }, { t: 65.85, s: "whoosh/long", db: -10 }, { t: 66.95, s: "pig/oink", db: -8, rate: 0.96 }, { t: 67.45, s: "pig/oink", db: -6, rate: 1.04 },
];
const out = process.cwd() + "/out/babi_kastil", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
// silence behind the last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/babi_kastil/voice/voice_id.mp3", "-af", `apad=whole_dur=${END}`, "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
