// Pulpen · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/pulpen/sound.ts --bundle --platform=node --format=esm --outfile=out/pulpen/sound.mjs && node out/pulpen/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i)),
  // the quiet music of the empty classroom: a slow piano, A minor, in steps from the note of the sample
  piano = (t: number, n: number, db = -15): Cue => ({ t, s: "note/felt_piano", db, rate: 2 ** (n / 12), pan: n * 0.03 });
const CUES: Cue[] = [
  { t: 0, s: "pen/click", db: -7 }, { t: 0.45, s: "whoosh/soft", db: -13 }, { t: T.drop, s: "ui_pop/boop", db: -10 }, { t: T.drop + 0.35, s: "drip/bloop", db: -13 }, { t: 3.5, s: "cloth/rustle", db: -20 },
  { t: T.cross - 0.1, s: "whoosh/fast", db: -13 }, { t: T.cross + 0.04, s: "buzzer/deny", db: -15, max: 0.6 }, { t: T.cross + 0.05, s: "land/heavy", db: -8 }, { t: 6.4, s: "ui_pop/soft", db: -13 }, { t: T.scared, s: "sting/soft", db: -16 }, { t: 8.5, s: "whoosh/long", db: -12 },
  ...every(9.8, 12.2, 0.55, (t, i) => ({ t, s: "pencil/write", db: -19, pan: i % 2 ? 0.4 : -0.4, max: 0.5 })), ...every(10.0, 14.5, 0.5, (t, i) => ({ t, s: "tick/wood", db: -19, rate: i % 2 ? 0.9 : 1.05, pan: 0.5 })),
  { t: 11.5, s: "drip/plink", db: -16 }, { t: T.bite + 0.2, s: "cloth/rustle", db: -18 }, { t: 13.75, s: "pop/mouth", db: -15 }, ...every(13.95, 15.1, 0.3, (t, i) => ({ t, s: "tick/key", db: -12, rate: 0.9 + 0.1 * (i % 3) })),
  { t: 14.9, s: "floor/creak", db: -15, pan: -0.4 }, { t: 15.5, s: "step/wood", db: -17, pan: -0.4 }, { t: 16.0, s: "step/wood", db: -16, pan: -0.3 }, { t: T.boo, s: "sting/reveal", db: -13, max: 0.9 }, { t: T.boo + 0.35, s: "land/wood", db: -10, pan: -0.3 },
  { t: T.gasp, s: "jump/spring", db: -14 }, { t: 17.78, s: "stop/tape", db: -11, max: 0.6 }, { t: T.inhale, s: "suck/in", db: -14 }, { t: T.in, s: "whoosh/fast", db: -11 }, { t: T.in + 0.18, s: "pop/bubble", db: -9 }, { t: 20.3, s: "whoosh/long", db: -13 },
  { t: 21.5, s: "thump/soft", db: -7 }, { t: T.cork, s: "cork/bottle", db: -8 }, ...every(21.95, 23.7, 0.42, (t, i) => ({ t, s: "pop/soft", db: -13, rate: 1.1 - 0.06 * i })), { t: T.stop, s: "hit/drop", db: -10 }, { t: T.stop + 0.1, s: "power_down/fall", db: -18, max: 0.9 }, { t: 25.3, s: "whoosh/deep", db: -15 },
  piano(26.1, 0), piano(27.15, 3), piano(28.2, 7), piano(29.3, 5), piano(30.35, 3), piano(31.4, -4), ...every(31.6, 34.1, 0.3, (t, i) => piano(t, [12, 15, 19][i % 3], -21)), piano(32.45, 0), piano(33.5, -2),
  { t: 26.0, s: "wind/window", db: -24, max: 8 }, { t: 34.0, s: "whoosh/long", db: -14 },
  { t: T.gavel, s: "gavel/strike", db: -4 }, { t: T.gavel + 0.41, s: "gavel/strike", db: -5 }, { t: 37.2, s: "paper/page", db: -16 }, { t: 38.2, s: "whoosh/long", db: -14 }, { t: 39.0, s: "factory/workshop", db: -20, max: 5.2 },
  { t: T.drill - 0.25, s: "drill/electric", db: -13, max: 0.5 }, { t: T.drill, s: "impact/metal", db: -12 }, { t: T.drill + 0.37, s: "drill/electric", db: -14, max: 0.5, rate: 1.05 }, { t: T.drill + 0.62, s: "impact/metal", db: -13 }, { t: 43.0, s: "success/fifth", db: -17 }, { t: 44.0, s: "whoosh/long", db: -13 },
  ...every(45.0, 47.8, 0.69, (t, i) => ({ t, s: "blow/puff", db: -17, rate: 1 + 0.05 * (i % 3) })), { t: T.thin, s: "shine/air", db: -17 }, { t: T.drive - 0.1, s: "siren/pass", db: -15, max: 2.6 }, { t: T.drive + 0.6, s: "pass/car", db: -14, max: 1.6 }, { t: 50.4, s: "whoosh/long", db: -13 },
  { t: T.glare, s: "sting/reveal", db: -14, max: 0.8 }, { t: T.glare + 0.15, s: "knock/desk", db: -11 }, ...every(53.0, 53.7, 0.35, (t) => ({ t, s: "swipe/hand", db: -17 })), { t: 54.4, s: "pen/cap", db: -8 }, { t: T.light, s: "shine/glint", db: -14 }, { t: T.light + 0.2, s: "heal/glow", db: -19, max: 2 },
  piano(55.0, 0, -19), piano(55.6, 7, -20), piano(56.2, 12, -20), piano(57.0, 4, -19), piano(57.65, 7, -18), { t: 58.4, s: "pen/cap", db: -9 }, { t: T.offer, s: "whoosh/soft", db: -13 }, { t: 60.4, s: "ui_pop/boop", db: -12 }, { t: 60.8, s: "whoosh/long", db: -14, max: 0.5 },
];
const out = process.cwd() + "/out/pulpen", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "room_tone/quiet";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/pulpen/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
