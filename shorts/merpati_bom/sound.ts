// Merpati bom · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/merpati_bom/sound.ts --bundle --platform=node --format=esm --outfile=out/merpati_bom/sound.mjs && node out/merpati_bom/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const peck = (l: number[], db = -7, pan = 0): Cue[] => l.flatMap((t, i) => [{ t, s: "knock/wood", db, pan, rate: 1.05 + 0.05 * (i % 3) }, { t, s: "tap/glass", db: db - 4, pan }]);
const flaps = (a: number, b: number, db = -14, pan = 0): Cue[] => [{ t: a, s: "wings/flap", db, pan, max: b - a + 0.15 }];
const CUES: Cue[] = [
  // the bird taps the glass at the lens
  ...peck(T.tap0, -5), { t: 0.1, s: "whoosh/soft", db: -15 }, ...every(1.35, 1.75, 0.07, (t, i) => ({ t, s: "tick/wood", db: -20, rate: 1.2 + 0.1 * (i % 3), pan: 0.2 })), { t: 1.75, s: "whoosh/long", db: -11 },
  // the bomb falls into the sea
  { t: 2.6, s: "waves/rocks", db: -19, max: 3 }, { t: T.fall + 0.3, s: "power_down/fall", db: -11, max: 2.6, rate: 0.9 }, { t: 5.2, s: "whoosh/low", db: -10 }, { t: T.hit, s: "splash/plunge", db: -4 }, { t: T.hit + 0.1, s: "splash/big", db: -5 }, { t: T.hit + 0.35, s: "splash/small", db: -10 }, { t: T.fish, s: "hit/slap", db: -8 }, { t: T.fish + 0.15, s: "toy/squeak", db: -16 }, { t: 6.8, s: "whoosh/soft", db: -13 },
  // the meeting
  ...steps(7.9, 9.9, 0.26, "step/wood", -13, -0.4, 0.1), ...every(8.0, 9.8, 0.52, (t, i) => ({ t, s: "chain/rattle", db: -21, max: 0.4, pan: -0.2 + 0.1 * i })), { t: T.put + 0.3, s: "thump/soft", db: -9 }, { t: T.put + 0.32, s: "gate/metal", db: -20, max: 0.5 }, { t: 10.4, s: "whoosh/soft", db: -15 },
  ...every(T.laugh + 0.2, 11.8, 0.21, (t, i) => ({ t, s: "coins/floor", db: -24, max: 0.18, rate: 1.1 + 0.06 * (i % 2) })), { t: T.corn, s: "pop/pluck", db: -13 }, { t: 13.2, s: "whoosh/soft", db: -15 }, { t: 13.75, s: "sting/soft", db: -16, max: 0.9 },
  { t: T.lift, s: "swipe/hand", db: -12 }, { t: T.lift + 0.42, s: "whoosh/fast", db: -13 }, { t: T.lift + 0.76, s: "impact/metal", db: -10, max: 0.8 }, ...flaps(T.hop, 15.1, -15), ...[0, 1, 2].map((i) => ({ t: T.vest + 0.24 * i, s: "swipe/flick", db: -9, rate: 0.95 + 0.08 * i, pan: 0.2 * (i - 1) })),
  ...flaps(T.go, 18.25, -13, 0.1), { t: 17.3, s: "whoosh/long", db: -14 }, ...[0, 1, 2].map((i) => ({ t: T.shut + 0.2 + 0.1 * i, s: "lock/latch", db: -8, rate: 0.95 + 0.06 * i, pan: 0.2 * (i - 1) })), { t: T.on, s: "startup/rise", db: -10, max: 0.9 },
  { t: 20.2, s: "clock/ticktock", db: -17, max: 1.4 }, { t: 21.2, s: "whoosh/soft", db: -15 }, ...every(T.laugh2 + 0.2, 23.8, 0.21, (t, i) => ({ t, s: "coins/floor", db: -24, max: 0.18, rate: 1.1 + 0.06 * (i % 2), pan: 0.3 })),
  ...peck(T.tok, -3), { t: T.turn, s: "ratchet/wrench", db: -9, max: 0.9 }, { t: T.turn + 0.1, s: "gate/metal", db: -16, max: 0.8 }, { t: 26.2, s: "whoosh/long", db: -11 }, ...peck([26.45, 26.72, 26.98, 27.2, 27.42], -13), { t: 27.4, s: "success/fifth", db: -11 }, { t: T.face, s: "sting/reveal", db: -14, max: 0.9 }, { t: 28.8, s: "whoosh/long", db: -11 },
  // inside the bomb
  { t: 30.0, s: "wind/open", db: -17, max: 4 }, { t: 30.7, s: "shine/sweep", db: -13 }, { t: 32.4, s: "whoosh/soft", db: -14 }, ...peck(T.tap3, -7, 0.1), { t: T.grain, s: "lock/latch", db: -11 }, ...every(T.grain + 0.1, 36.9, 0.06, (t, i) => ({ t, s: "tick/wood", db: -17 - (i % 3), rate: 1.2 + 0.12 * (i % 4), pan: 0.1 })), ...every(36.8, 37.6, 0.2, (t, i) => ({ t, s: "tick/wood", db: -13, rate: 0.9 + 0.05 * (i % 2) })),
  { t: T.slide, s: "slide/sweep", db: -12, pan: 0.2 }, ...peck(T.chase, -9, 0.1), { t: T.tilt, s: "swing/creak", db: -11 }, { t: T.tilt + 0.1, s: "ratchet/wrench", db: -13, max: 0.7, pan: -0.3 }, { t: T.veer - 0.2, s: "whoosh/deep", db: -8 }, { t: 42.4, s: "whoosh/long", db: -13 }, ...T.phone.map((t, i) => ({ t, s: "ui_pop/soft", db: -10, rate: 1 + 0.06 * i })), ...flaps(44.9, 45.5, -14, 0.4), ...peck([T.beak, 46.12], -4), { t: T.beak + 0.05, s: "ui_pop/boop", db: -10 }, { t: 46.0, s: "whoosh/soft", db: -13 },
  // the vote, the stamp
  ...peck(T.wrong, -7, 0.3), { t: T.stare, s: "swish/soft", db: -13 }, ...[0, 1].map((i) => ({ t: T.vote + 0.02 + 0.08 * i, s: "success/done", db: -14, max: 0.4, pan: -0.2 + 0.2 * i })), { t: T.vote + 0.2, s: "buzzer/deny", db: -13, max: 0.6, pan: 0.2 }, { t: T.two, s: "ratchet/wrench", db: -10, max: 0.8 }, { t: 49.9, s: "whoosh/soft", db: -14 },
  { t: T.pass, s: "success/triad", db: -8 }, { t: T.pass + 0.1, s: "sparkle/burst", db: -14 }, { t: 51.6, s: "whoosh/long", db: -13 }, { t: T.stamp, s: "gavel/strike", db: -2 }, { t: T.stamp, s: "stamp/press", db: -3 }, { t: 53.7, s: "whoosh/soft", db: -16 }, { t: 55.4, s: "whoosh/long", db: -12 },
  // home, six years, the photograph
  ...steps(56.6, 57.7, 0.27, "step/grass", -12, -0.3, 0), { t: T.home + 0.15, s: "gate/metal", db: -17, max: 0.5, pan: -0.2 }, ...flaps(T.leap, T.leap + 0.4, -13), { t: T.leap + 0.44, s: "tick/wood", db: -10 }, { t: 58.95, s: "swell/air", db: -13, max: 1.5 }, { t: 59.0, s: "step/leaves", db: -14, max: 0.8 }, { t: 59.6, s: "wind/window", db: -14, max: 0.9 },
  { t: T.lever, s: "switch/industrial", db: -6, pan: -0.2 }, { t: T.lever + 0.08, s: "power_up/rise", db: -14, max: 0.8 }, { t: T.photo, s: "swipe/glide", db: -10 }, { t: T.photo + 0.15, s: "sting/soft", db: -13, max: 0.9 }, ...peck([T.tap5[0]], -1), { t: T.tap5[0] + 0.05, s: "pop/bubble", db: -11 }, ...peck(T.tap5.slice(1), -9), { t: T.back + 0.12, s: "swipe/glide", db: -14 },
];
const out = process.cwd() + "/out/merpati_bom", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
// the last taps come after the last word: the voice gets silence up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/merpati_bom/voice/voice_id.mp3", "-af", `apad=whole_dur=${END}`, "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
