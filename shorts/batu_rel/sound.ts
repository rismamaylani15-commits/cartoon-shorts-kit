// Batu rel · SOUND: every effect on the second of its movement (layout.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/batu_rel/sound.ts --bundle --platform=node --format=esm --outfile=out/batu_rel/sound.mjs && node out/batu_rel/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T, voiceAt } from "./layout";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const CUES: Cue[] = [
  { t: 0, s: "step/gravel", db: -13 }, { t: 1.2, s: "cloth/rustle", db: -20 },
  { t: 2.7, s: "train/horn", db: -20, max: 1.8, pan: -0.3 }, { t: 3.4, s: "train/pass", db: -10 }, { t: 5.0, s: "whoosh/heavy", db: -11 },
  { t: T.snap, s: "snap/finger", db: -3 }, { t: T.snap + 0.08, s: "ui_pop/wide", db: -11 }, { t: T.snap + 0.1, s: "magic/cast", db: -15 }, { t: 8.4, s: "whoosh/long", db: -14 },
  { t: 8.9, s: "train/pass", db: -13, max: 3.4 }, { t: T.press + 0.6, s: "floor/creak", db: -12 }, { t: 11.4, s: "thunder/distant", db: -14 }, { t: 11.5, s: "rain/leaves", db: -17, max: 4.6 },
  { t: 12.9, s: "splash/small", db: -13 }, { t: 13.3, s: "step/mud", db: -13 }, { t: 14.1, s: "step/mud", db: -10, rate: 0.8 }, { t: T.sink + 0.1, s: "drop/sack", db: -9, rate: 0.8 },
  { t: 15.1, s: "whoosh/long", db: -14 }, ...every(16.25, 17.35, 0.16, (t, i) => ({ t, s: i % 2 ? "dice/roll" : "step/pebbles", db: -14, pan: (i % 3) * 0.3 - 0.3, rate: 0.85 + 0.05 * (i % 4) })),
  { t: 17.6, s: "train/pass", db: -14, max: 3.8 }, { t: T.roll, s: "step/pebbles", db: -11 }, { t: T.roll + 0.8, s: "dice/roll", db: -13 }, { t: 20.7, s: "jump/spring", db: -14 }, { t: 21.05, s: "land/dirt", db: -8 }, { t: T.shift, s: "hit/metal", db: -10, rate: 0.7 },
  { t: 22.2, s: "whoosh/heavy", db: -11 }, { t: T.open + 0.2, s: "rumble/quake", db: -14, max: 1.6 }, { t: T.push, s: "land/heavy", db: -7 }, { t: T.push + 0.12, s: "step/gravel", db: -9 }, { t: T.lock, s: "break/rock", db: -11 }, { t: T.lock + 0.12, s: "lock/latch", db: -8 },
  { t: T.load, s: "shine/sweep", db: -17 }, ...every(T.water, 31.6, 0.36, (t, i) => ({ t, s: "drip/bloop", db: -14, pan: i % 2 ? 0.4 : -0.4, rate: 0.9 + 0.08 * (i % 5) })), { t: T.weed - 0.25, s: "ui_pop/boop", db: -13 }, { t: 32.4, s: "power_down/fall", db: -20, max: 0.7 },
  { t: T.close, s: "rumble/quake", db: -15, max: 1.0 }, { t: 33.3, s: "train/pass", db: -14, max: 3 }, { t: T.sun, s: "swell/cymbal", db: -18, max: 1.7 }, { t: 36.35, s: "pan/sizzle", db: -21, max: 4 }, { t: 37.7, s: "whoosh/long", db: -15 },
  { t: T.warm, s: "power_up/rise", db: -19, max: 1.5 }, { t: 41.5, s: "whoosh/soft", db: -13 }, { t: T.grow, s: "door/creak", db: -14, max: 1.8 }, { t: T.grow + 1.7, s: "ui_pop/step", db: -10 }, { t: 45.2, s: "whoosh/soft", db: -14 },
  { t: T.bend, s: "hit/metal", db: -7, rate: 0.6 }, { t: T.bend + 0.1, s: "jump/spring", db: -11, rate: 0.7 }, { t: T.bend + 0.5, s: "jump/spring", db: -16, rate: 0.6 },
  { t: 48.2, s: "whoosh/heavy", db: -13 }, { t: T.hold + 0.5, s: "swing/creak", db: -14, max: 1.6, rate: 0.7 }, { t: 49.4, s: "step/pebbles", db: -13 },
  { t: 50.5, s: "whoosh/long", db: -15 }, ...every(T.tamp + 0.31, 54.2, 0.62, (t, i) => ({ t, s: i % 2 ? "impact/metal" : "land/heavy", db: -13, rate: 1.1 })), ...every(T.tamp + 0.4, 54.2, 0.62, (t) => ({ t, s: "step/gravel", db: -11 })),
  { t: 54.4, s: "whoosh/long", db: -14 }, { t: 55.2, s: "train/pass", db: -11, max: 4 }, { t: T.salute, s: "cloth/flag", db: -14, max: 0.4 }, { t: T.salute + 0.12, s: "ui_pop/soft", db: -13 },
  { t: 59.0, s: "cloth/rustle", db: -18 }, { t: T.doubt + 0.2, s: "step/stone", db: -14 }, { t: T.doubt + 0.6, s: "step/stone", db: -14 }, ...every(60.6, 62.4, 0.6, (t) => ({ t, s: "lock/latch", db: -14, rate: 1.2 })), { t: 62.35, s: "bell/bike", db: -17, max: 0.6 },
];
const out = process.cwd() + "/out/batu_rel", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
for (const s of [...new Set([...CUES.map((c) => c.s), "forest/morning"])]) if (!existsSync(file(s))) execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" });
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, t: voiceAt(c.t), file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/batu_rel/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file("forest/morning"), "--out", out + "/mix.wav"], { encoding: "utf8" }));
