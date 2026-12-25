// Cermin matahari · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/cermin_matahari/sound.ts --bundle --platform=node --format=esm --outfile=out/cermin_matahari/sound.mjs && node out/cermin_matahari/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the ledge: the sun leaves the lens, the wheel
  { t: 0, s: "shine/sweep", db: -9 }, ...every(0.35, 2.4, 0.42, (t, i) => ({ t, s: "ratchet/wrench", db: -15, max: 0.3, rate: i % 2 ? 0.92 : 1, pan: -0.2 })), { t: 1.75, s: "whoosh/soft", db: -15 }, { t: 3.35, s: "whoosh/long", db: -11 },
  // the shadow town
  { t: 4.6, s: "wind/window", db: -20, max: 3 }, { t: 5.1, s: "sting/soft", db: -14, max: 1.2 }, { t: 6.75, s: "whoosh/soft", db: -13 }, ...every(7.5, 9.2, 0.13, (t, i) => ({ t, s: "tick/wood", db: -24, rate: 1.1 + 0.1 * (i % 3) })), { t: 8.15, s: "swipe/hand", db: -16 },
  { t: 8.3, s: "swing/creak", db: -16, pan: -0.3 }, { t: 9.9, s: "whoosh/long", db: -13, pan: -0.2 }, { t: 10.6, s: "chain/rattle", db: -19, max: 1.2, pan: -0.2 }, { t: T.gold, s: "shine/sweep", db: -11 }, { t: T.gold + 0.35, s: "sparkle/magic", db: -18, max: 1.4 },
  // the bet
  { t: 12.45, s: "whoosh/soft", db: -13 }, { t: 14.45, s: "swipe/cloth", db: -14, pan: -0.2 }, { t: 15.7, s: "pop/pluck", db: -15 }, { t: 16.5, s: "whoosh/soft", db: -16 }, { t: 17.45, s: "sting/soft", db: -15, max: 0.9 },
  // the helicopter
  { t: 18.5, s: "whoosh/long", db: -13 }, ...every(18.4, 21.3, 1.5, (t, i) => ({ t, s: "helicopter/rotor", db: [-17, -9, -8][i] ?? -10, max: 1.65, pan: [-0.4, -0.1, 0.1][i] ?? 0 })), { t: 22.05, s: "helicopter/rotor", db: -18, max: 1.3, pan: 0.4 }, { t: 20.0, s: "chain/rattle", db: -14, max: 1 }, ...[0, 0.07, 0.15].map((d, i) => ({ t: T.down + d, s: "impact/metal", db: -9 - 2 * i, pan: 0.2 * (i - 1) })), { t: T.down + 0.05, s: "land/heavy", db: -11 },
  ...every(T.turn, 22.5, 0.2, (t, i) => ({ t, s: "ratchet/wrench", db: -12, max: 0.2, rate: i % 2 ? 0.92 : 1 })), { t: 22.0, s: "bed/creak", db: -17, max: 0.6 }, { t: T.flash, s: "shine/glint", db: -8 }, { t: 22.7, s: "whoosh/long", db: -11 }, { t: T.land, s: "boom/short", db: -13 }, { t: T.land + 0.05, s: "heal/glow", db: -11, max: 1.6 },
  // everybody into the light, and it leaves
  ...steps(T.rush, 26.5, 0.1, "step/stone", -14, -0.3, 0.3), { t: 26.2, s: "whoosh/soft", db: -15 }, { t: T.hot, s: "sparkle/burst", db: -14 }, { t: T.slip, s: "power_down/fall", db: -15, max: 1.3 }, ...steps(30.0, 31.3, 0.12, "step/snow", -13, 0.2, -0.3), { t: 30.1, s: "whoosh/soft", db: -15, pan: -0.2 }, { t: T.wall, s: "slide/sweep", db: -15, pan: -0.2 }, { t: T.roof, s: "swipe/glide", db: -14, pan: -0.3 }, { t: T.dark - 0.1, s: "power_down/synth", db: -13, max: 1 },
  { t: 33.7, s: "whoosh/soft", db: -14 }, { t: T.hat, s: "swipe/cloth", db: -13, pan: 0.1 }, { t: T.hat + 0.25, s: "pop/soft", db: -15 }, { t: 35.75, s: "tick/wood", db: -15 }, { t: 36.05, s: "tick/wood", db: -17 }, { t: 36.35, s: "whoosh/long", db: -10 }, { t: 37.3, s: "glass/clink", db: -15 },
  // the model on the table
  ...every(T.push, 40.0, 0.24, (t, i) => ({ t, s: "ratchet/wrench", db: -18, max: 0.2, rate: 1.15 - 0.06 * (i % 2) })), { t: T.stay, s: "stop/roll", db: -17, max: 0.5 }, { t: 40.7, s: "whoosh/soft", db: -15 }, { t: 41.0, s: "slide/sweep", db: -16 }, { t: T.face, s: "shine/glint", db: -8 }, { t: T.face + 0.15, s: "toy/squeak", db: -17 }, { t: T.back, s: "swipe/glide", db: -14 },
  ...every(T.chase, 46.2, 0.3, (t, i) => ({ t, s: "tick/metal", db: -17, rate: 0.95 + 0.05 * (i % 2), pan: -0.2 })), { t: 44.3, s: "bed/creak", db: -20, max: 0.7, pan: -0.2 }, { t: 46.9, s: "whoosh/soft", db: -15 }, { t: T.poke, s: "tap/glass", db: -8, pan: -0.2 }, { t: T.poke + 0.12, s: "note/wine_glass", db: -17, max: 0.8 }, { t: T.leap, s: "swipe/flick", db: -9, pan: 0.2 }, { t: T.leap + 0.12, s: "pro_pop/tink", db: -11, pan: 0.3 }, { t: 48.95, s: "whoosh/long", db: -11 },
  // the class
  { t: 50.0, s: "clock/ticktock", db: -18, max: 1 }, ...T.wiggle.map((t, i) => ({ t, s: "swish/soft", db: -11, rate: 1 + 0.08 * i, pan: i % 2 ? 0.25 : -0.25 })), ...T.wiggle.map((t, i) => ({ t: t + 0.08, s: "pro_pop/tink", db: -16, rate: 1 + 0.06 * i })), { t: 52.2, s: "whoosh/long", db: -11 },
  // a hundred years
  { t: 53.5, s: "floor/creak", db: -16, max: 0.9 }, { t: 53.9, s: "clock/ticktock", db: -13, max: 2.2 }, { t: T.boot - 0.05, s: "whoosh/soft", db: -13, pan: -0.3 }, { t: T.boot, s: "startup/rise", db: -12, max: 1 }, { t: 56.4, s: "hard_drive/spin", db: -20, max: 1.4 }, { t: T.enter, s: "typing_key/thock", db: -4 }, { t: T.enter + 0.1, s: "countdown/go", db: -15, max: 0.5 }, { t: 57.5, s: "whoosh/long", db: -10 },
  // it stays
  ...[0, 0.12, 0.24].map((d, i) => ({ t: 58.6 + d, s: "screwdriver/screw", db: -16, max: 0.9, pan: 0.3 * (i - 1) })), { t: 59.2, s: "shine/glint", db: -10 }, { t: 58.85, s: "whoosh/long", db: -11 }, { t: 60.0, s: "heal/glow", db: -13, max: 1.4 }, ...steps(T.chairs, T.sit, 0.13, "step/stone", -17, -0.4, 0.4), ...[62.45, 62.6, 62.85].map((t, i) => ({ t, s: "sofa/sit", db: -14, pan: 0.35 * (i - 1) })), { t: 63.5, s: "whoosh/soft", db: -15 }, { t: 64.1, s: "shine/glint", db: -15 }, { t: 65.7, s: "whoosh/soft", db: -14 },
  { t: T.salt, s: "whoosh/soft", db: -17, pan: 0.3 }, { t: T.salt + 0.4, s: "glass/tap", db: -13 }, ...[0, 1, 2].map((i) => ({ t: T.shake + 0.1 + 0.2 * i, s: "shaker/tick", db: -9 })), { t: 68.6, s: "cup/set", db: -13 }, { t: T.bite, s: "apple/bite", db: -5 }, { t: T.glint, s: "shine/sweep", db: -8 },
];
const out = process.cwd() + "/out/cermin_matahari", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/mountain";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
// the last glint comes after the last word: the voice gets silence up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/cermin_matahari/voice/voice_id.mp3", "-af", `apad=whole_dur=${END}`, "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
