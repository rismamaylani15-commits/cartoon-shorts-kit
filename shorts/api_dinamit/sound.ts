// Api dilawan dinamit · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/api_dinamit/sound.ts --bundle --platform=node --format=esm --outfile=out/api/sound.mjs && node out/api/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const CUES: Cue[] = [
  // the fire roars till the blast, lower while the voice has to carry a joke
  ...every(0, 32, 4, (t) => ({ t, s: "fire/large", db: -17, max: Math.min(4.3, T.boom - t) })), { t: 0, s: "boom/deep", db: -9 }, { t: 0.05, s: "fire/whoosh", db: -8 },
  ...every(0.4, 2.0, 0.45, (t, i) => ({ t, s: "step/gravel", db: -16, pan: -0.4 + 0.15 * i })), { t: T.water - 0.1, s: "hose/spray", db: -14, max: 3 }, ...every(T.water + 0.5, 6.6, 0.8, (t, i) => ({ t, s: "water/sizzle", db: -16, pan: i % 2 ? 0.3 : -0.3, max: 0.9 })), ...every(T.run + 0.2, 6.2, 0.24, (t, i) => ({ t, s: "step/gravel", db: -15, pan: 0.6 - 0.2 * i, rate: 1.15 })),
  ...every(7.1, 9.3, 0.55, (t, i) => ({ t, s: "chain/rattle", db: -22, max: 0.45, rate: 0.9 + 0.06 * (i % 3) })), { t: T.up + 0.1, s: "whoosh/soft", db: -14 }, { t: T.up + 0.45, s: "impact/metal", db: -10 }, { t: 10.6, s: "sting/soft", db: -16 }, { t: 14.4, s: "tick/wood", db: -15 }, { t: 14.9, s: "tick/wood", db: -15, rate: 0.9 },
  { t: T.wrap, s: "cloth/rustle", db: -10 }, { t: T.wrap + 0.6, s: "paper/page", db: -12 }, ...[0, 1, 2].map((i) => ({ t: 17.3 + i * 0.1, s: "ui_pop/soft", db: -12, rate: 1 + 0.12 * i })), { t: T.swing, s: "tractor/idle", db: -16, max: 4 }, { t: T.swing + 0.2, s: "swing/creak", db: -13 }, { t: T.hook - 0.05, s: "hit/metal", db: -11 }, { t: T.hook + 0.1, s: "chain/rattle", db: -13 },
  { t: T.curtain, s: "hose/spray", db: -13, max: 4 }, { t: T.curtain + 3.8, s: "hose/spray", db: -14, max: 3.6 }, { t: T.drive, s: "tractor/idle", db: -14, max: 3.6 }, { t: T.drive + 3.3, s: "tractor/idle", db: -16, max: 2.6 }, ...every(21.2, 27.4, 1.3, (t, i) => ({ t, s: "water/sizzle", db: -20, pan: i % 2 ? 0.5 : -0.5, max: 1 })),
  { t: 25.8, s: "whoosh/long", db: -15 }, { t: T.down + 0.25, s: "thump/soft", db: -9 }, { t: T.press, s: "ratchet/wrench", db: -9, max: 0.4 }, { t: T.press + 0.08, s: "land/wood", db: -8 }, { t: T.press + 0.6, s: "cloth/rustle", db: -13, max: 1.6 }, ...every(30.2, 30.95, 0.05, (t, i) => ({ t, s: "tick/key", db: -17, rate: 1.5 + 0.1 * (i % 2), pan: -0.4, max: 0.05 })), { t: 31.72, s: "land/wood", db: -12 }, { t: 32.42, s: "land/wood", db: -11 },
  { t: T.boom, s: "explosion/huge", db: -1 }, { t: T.boom + 0.02, s: "explosion/near", db: -5 }, { t: T.boom + 0.1, s: "boom/deep", db: -3 }, { t: T.boom + 0.3, s: "whoosh/long", db: -11 }, { t: T.out + 1.0, s: "stop/tape", db: -11, max: 0.7 }, { t: 35.7, s: "suck/in", db: -12 }, { t: 36.2, s: "whoosh/long", db: -13 },
  { t: 37.3, s: "fire/small", db: -18, max: 6.5 }, { t: T.fuel - 0.15, s: "drip/bloop", db: -9 }, { t: T.air - 0.15, s: "blow/puff", db: -10 }, { t: T.heat - 0.15, s: "ui_pop/boop", db: -9 }, { t: T.push, s: "explosion/big", db: -9, max: 1.6 }, { t: T.push + 0.1, s: "whoosh/fast", db: -10 }, { t: 42.3, s: "whoosh/soft", db: -12, pan: 0.5 }, { t: 42.8, s: "whoosh/soft", db: -12, pan: -0.5 }, { t: T.gone - 0.05, s: "power_down/fall", db: -14 }, { t: T.gone, s: "water/sizzle", db: -13, max: 0.7 },
  { t: 45.2, s: "whoosh/soft", db: -13 }, { t: T.blow, s: "blow/puff", db: -8 }, { t: T.candle, s: "pop/soft", db: -13 }, { t: 47.2, s: "whoosh/long", db: -14 },
  { t: 47.9, s: "splash/big", db: -14 }, ...every(48, 58, 2.5, (t) => ({ t, s: "stream/river", db: -17, max: 2.9 })), ...every(48.4, 56.4, 1.1, (t, i) => ({ t, s: "drip/plink", db: -21, pan: i % 2 ? 0.5 : -0.5 })), { t: T.spark, s: "shine/glint", db: -13 }, { t: 51.6, s: "sting/soft", db: -15 },
  { t: 53.95, s: "hose/spray", db: -11, max: 1.9 }, { t: T.hit, s: "water/sizzle", db: -7 }, { t: T.lower, s: "chain/rattle", db: -12 }, { t: T.lower + 0.1, s: "tractor/idle", db: -18, max: 1.4 }, { t: T.seat, s: "impact/metal", db: -4 }, { t: T.seat + 0.02, s: "land/heavy", db: -7 },
  ...[T.turn, 59.05, 60.15].flatMap((t, k) => [{ t: t + 0.1, s: "ratchet/wrench", db: -11, max: 0.8, rate: 1 - 0.05 * k }, { t: t + 0.2, s: "swing/creak", db: -13, max: 0.8 }]), { t: 58.2, s: "stream/river", db: -20, max: 1.6 }, { t: 59.8, s: "stream/river", db: -25, max: 1.3 }, { t: T.shut, s: "stop/tape", db: -15, max: 0.4 }, { t: T.shut + 0.03, s: "hit/metal", db: -10 }, { t: 62.42, s: "drip/plink", db: -8 },
  { t: 63.28, s: "lighter/flick", db: -8 }, { t: T.light + 0.3, s: "fire/whoosh", db: -17, max: 0.5 }, { t: 64.2, s: "fire/small", db: -22, max: 3 }, { t: T.lean + 0.2, s: "suck/in", db: -13 }, { t: T.puff, s: "blow/puff", db: -5 }, { t: T.last, s: "water/sizzle", db: -14, max: 0.6 }, { t: 68.25, s: "ui_pop/boop", db: -11 },
];
const out = process.cwd() + "/out/api", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/api_dinamit/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
