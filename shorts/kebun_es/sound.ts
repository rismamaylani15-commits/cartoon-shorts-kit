// Kebun es · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kebun_es/sound.ts --bundle --platform=node --format=esm --outfile=out/kebun_es/sound.mjs && node out/kebun_es/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
/** the hose: quiet under everything, nearer when the camera is */
const spray = (a: number, b: number, db: number, pan = 0) => every(a, b - 0.5, 1.9, (t) => ({ t, s: "hose/spray", db, pan, max: Math.min(2.2, b - t) }));
const CUES: Cue[] = [
  // night: water on the lens, the cold, the petal, the neighbour
  { t: 0, s: "splash/small", db: -10 }, ...spray(0, 3.4, -17), { t: 0.75, s: "teeth/chatter", db: -15, max: 1 }, { t: 2.0, s: "whoosh/soft", db: -16 }, { t: 2.8, s: "wind/window", db: -17, max: 1.6 }, { t: 3.9, s: "whoosh/soft", db: -15 }, { t: 4.8, s: "shine/glint", db: -15 }, { t: 5.75, s: "ice/crack", db: -13, rate: 1.5 }, { t: 6.95, s: "tick/glass", db: -11 }, { t: 7.6, s: "whoosh/soft", db: -15, pan: 0.3 },
  { t: 8.95, s: "hit/slap", db: -14, pan: 0.2 }, { t: 9.25, s: "hit/slap", db: -15, pan: 0.2 }, { t: 9.55, s: "hit/slap", db: -16, pan: 0.2 }, { t: 10.2, s: "swish/soft", db: -15 }, ...steps(10.95, 11.5, 0.12, "step/grass", -13, 0.1, 0.3), { t: 11.55, s: "door/creak", db: -13, pan: 0.2, max: 0.7 }, { t: 12.4, s: "land/wood", db: -14, pan: 0.2 }, { t: 12.65, s: "cloth/rustle", db: -11 }, { t: 13.0, s: "switch/industrial", db: -17 }, { t: 13.4, s: "whoosh/long", db: -15, pan: -0.2 },
  ...spray(14.6, 26.0, -18, -0.1), { t: 14.9, s: "teeth/chatter", db: -16, max: 0.9 }, { t: 16.0, s: "swell/air", db: -15, max: 1 }, ...[17.1, 17.6, 18.15, 18.7, 19.2, 19.7].map((t, i): Cue => ({ t, s: "ice/crack", db: -14 + (i % 2), rate: 1.1 + 0.12 * i, pan: -0.3 + 0.12 * i })), { t: 20.2, s: "shine/sweep", db: -12 }, { t: 21.0, s: "floor/creak", db: -9 }, { t: 21.4, s: "floor/creak", db: -7, rate: 1.2 },
  { t: T.crack, s: "twigs/snap", db: -3 }, { t: T.crack, s: "ice/crack", db: -5, rate: 0.8 }, { t: T.crack + 0.46, s: "land/heavy", db: -7 }, { t: T.crack + 0.5, s: "glass/break", db: -13, max: 1.1 }, { t: 22.6, s: "whoosh/soft", db: -16 }, { t: 23.5, s: "tick/glass", db: -14 }, { t: 24.7, s: "note/pizzicato", db: -13, rate: 0.8 }, { t: 25.4, s: "note/pizzicato", db: -13, rate: 0.72 }, { t: 26.15, s: "ratchet/wrench", db: -12, max: 0.35 }, { t: 26.65, s: "ratchet/wrench", db: -13, max: 0.3, rate: 1.2 }, ...spray(26.8, 28.6, -14),
  ...steps(27.4, 28.2, 0.17, "step/grass", -13, 0.1, -0.2), { t: 28.7, s: "ui_pop/boop", db: -14 }, { t: 29.75, s: "whoosh/long", db: -11 }, { t: 30.5, s: "swell/air", db: -13, max: 0.9 },
  // inside the ice: every drop, its frost, its warmth
  ...T.lands.flatMap((t, i): Cue[] => [{ t, s: "drip/bloop", db: i ? -9 : -6, rate: 1 + 0.05 * (i % 4), pan: 0.1 * Math.sin(i * 2.4) }, { t: t + 0.32, s: "ice/crack", db: -16, rate: 1.7 }, { t: t + 0.4, s: "heal/glow", db: i ? -16 : -12, rate: 1 + 0.04 * i, max: 1.3 }]), { t: 33.2, s: "whoosh/soft", db: -16 }, { t: 33.9, s: "power_up/rise", db: -17, max: 0.9 }, { t: T.hold + 0.3, s: "whoosh/soft", db: -16 }, { t: 44.2, s: "bell/desk", db: -13 }, { t: T.cold, s: "wind/window", db: -11, max: 2 }, { t: 46.6, s: "whoosh/long", db: -11 },
  // morning
  { t: 48.1, s: "shine/air", db: -13 }, { t: 49.2, s: "rooster/crow", db: -13, pan: 0.4 }, { t: 49.95, s: "ice/crack", db: -8 }, { t: 50.3, s: "ice/crack", db: -8, rate: 1.2 }, ...every(50.7, 51.4, 0.17, (t, i) => ({ t, s: "drip/plink", db: -13, rate: 1 + 0.07 * i })), { t: T.rain, s: "glass/break", db: -10 }, { t: T.rain + 0.35, s: "glass/clink", db: -11 }, { t: T.rain + 0.6, s: "glass/break", db: -13, rate: 1.25 }, ...steps(52.25, 52.8, 0.16), { t: 53.2, s: "success/fifth", db: -15 }, { t: 54.0, s: "chirp/robin", db: -15, pan: -0.3 },
  { t: 54.3, s: "whoosh/long", db: -14, pan: 0.2 }, { t: T.open - 0.08, s: "curtain/draw", db: -12, max: 0.5 }, { t: T.open + 0.1, s: "land/wood", db: -11 }, { t: 56.35, s: "sting/soft", db: -10, max: 1 }, { t: T.night + 0.05, s: "whoosh/low", db: -12 }, { t: 57.1, s: "door/creak", db: -13, max: 0.4 }, ...steps(57.3, 58.3, 0.12, "step/grass", -12, 0.3, 0), { t: T.grab, s: "impact/metal", db: -17 }, { t: T.spray, s: "splash/small", db: -11 }, ...spray(T.spray, 60.1, -11), { t: 59.1, s: "swish/soft", db: -13, pan: -0.3 },
  { t: T.block, s: "ice/crack", db: -7, rate: 0.8 }, { t: T.block + 0.3, s: "ice/crack", db: -6, rate: 0.65 }, { t: T.block + 0.62, s: "impact/metal", db: -15, rate: 1.4 }, { t: 60.3, s: "shine/glint", db: -11 }, { t: 60.95, s: "tick/glass", db: -13 }, { t: 61.7, s: "tick/glass", db: -13, rate: 0.85 }, { t: 61.4, s: "whoosh/soft", db: -16 }, { t: 62.4, s: "teeth/chatter", db: -13, max: 0.9 }, { t: 63.25, s: "drip/plink", db: -13 },
];
const out = process.cwd() + "/out/kebun_es", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--voice", "shorts/kebun_es/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
