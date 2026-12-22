// Koin · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/koin/sound.ts --bundle --platform=node --format=esm --outfile=out/koin/sound.mjs && node out/koin/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/gravel", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the warung: a finger over the ridges, the smooth coin, the trap
  { t: 0, s: "coin/cup", db: -13 }, ...every(0.2, 1.4, 0.09, (t, i) => ({ t, s: "tick/metal", db: -20, rate: 1.2 + 0.05 * (i % 3), pan: -0.2 })), { t: 1.7, s: "whoosh/soft", db: -16 }, { t: T.smooth, s: "shine/glint", db: -13, pan: 0.2 }, { t: 2.95, s: "whoosh/soft", db: -16 }, ...every(T.ridge, 4.1, 0.08, (t, i) => ({ t, s: "tick/metal", db: -17, rate: 1.2 + 0.05 * (i % 3) })), { t: T.fall + 0.28, s: "coin/cup", db: -9 }, { t: T.jaws, s: "ui_pop/boop", db: -12 }, { t: T.jaws + 0.15, s: "door/creak", db: -17, max: 0.6 }, { t: T.snap, s: "anvil/strike", db: -7 }, { t: T.snap + 0.06, s: "gasp/breath", db: -14, pan: -0.4 }, { t: 5.85, s: "whoosh/deep", db: -13 },
  // the market
  { t: T.got, s: "coin/cup", db: -12 }, { t: T.silver, s: "shine/glint", db: -13 }, { t: 10.2, s: "whoosh/long", db: -15 }, { t: 11.6, s: "note/pizzicato", db: -16 }, { t: 12.5, s: "note/pizzicato", db: -16, rate: 1.12 }, ...T.clip.flatMap((t, i): Cue[] => [{ t: t - 0.05, s: "scissors/cut", db: -7, rate: 1 + 0.04 * i }, { t: t + 0.4, s: "tick/metal", db: -15 }]), { t: T.spend + 0.15, s: "whoosh/soft", db: -16 }, { t: T.spent, s: "purchase/chime", db: -14 }, ...steps(16.35, 17.3, 0.16, "step/wood", -19, 0, 0.3), { t: 18.15, s: "shine/glint", db: -13 },
  { t: T.many + 0.1, s: "coins/floor", db: -9, max: 1.5 }, { t: T.melt, s: "whoosh/soft", db: -15 }, { t: T.melt + 0.25, s: "pan/sizzle", db: -13, max: 1.3 }, { t: T.bar, s: "pop/bubble", db: -11 }, { t: T.bar + 0.45, s: "shine/glint", db: -11 }, { t: 23.1, s: "whoosh/long", db: -15 }, { t: T.shrug, s: "ui_pop/boop", db: -13, rate: 0.8 }, ...every(26.7, 27.0, 0.12, (t) => ({ t, s: "tick/metal", db: -17 })), { t: 27.0, s: "whoosh/long", db: -15 },
  ...[T.small, 28.5, 29.0].map((t, i): Cue => ({ t, s: "pop/bubble", db: -11, rate: 1 + 0.2 * i })), { t: T.doubt, s: "note/pizzicato", db: -14, rate: 0.8 }, { t: 31.7, s: "whoosh/long", db: -14 }, { t: T.door, s: "door/creak", db: -9, max: 1.2 }, { t: 36.6, s: "swell/air", db: -15, max: 0.6 }, { t: T.newton - 0.05, s: "shine/glint", db: -11 }, { t: T.apple - 0.05, s: "whoosh/soft", db: -17 }, { t: T.bonk, s: "apple/drop", db: -5 }, { t: T.bonk + 0.02, s: "ui_pop/boop", db: -12, rate: 0.7 }, { t: 39.2, s: "whoosh/deep", db: -13 },
  // the press
  ...[40.4, 41.05, 41.7, 42.35, ...T.stamps].flatMap((t, i): Cue[] => [{ t, s: "anvil/strike", db: i > 3 ? -8 : -17, rate: 0.7 }, { t: t + 0.45, s: "tick/metal", db: i > 3 ? -13 : -20 }]), { t: 42.4, s: "whoosh/long", db: -15 }, { t: T.roll, s: "coin/cup", db: -9 }, { t: T.roll + 0.35, s: "shine/glint", db: -13 }, ...every(T.edge, T.edge + 0.5, 0.08, (t): Cue => ({ t, s: "tick/metal", db: -17, rate: 1.25 })), { t: 47.0, s: "whoosh/deep", db: -13 },
  // the cut that tells
  { t: 48.15, s: "shine/glint", db: -14 }, { t: T.cut - 0.05, s: "scissors/cut", db: -5 }, { t: T.cut + 0.45, s: "tick/metal", db: -13 }, { t: T.gone, s: "bell/desk", db: -10 }, { t: T.gone + 0.3, s: "bell/desk", db: -11 }, { t: 51.5, s: "whoosh/soft", db: -15 }, { t: T.all, s: "gasp/breath", db: -11 }, { t: T.drop + 0.2, s: "coin/cup", db: -8 }, { t: T.drop + 0.45, s: "metal/drop", db: -13, pan: -0.3 }, { t: 52.85, s: "whoosh/deep", db: -14 },
  // the warung again
  { t: T.tap + 0.1, s: "tick/metal", db: -10 }, { t: 55.0, s: "whoosh/soft", db: -16 }, { t: T.try, s: "scissors/cut", db: -9, pan: -0.3 }, { t: T.toss + 0.1, s: "whoosh/long", db: -14, pan: -0.4 }, { t: T.toss + 1.0, s: "metal/drop", db: -13, pan: -0.6 }, ...every(T.rim, 58.6, 0.08, (t, i): Cue => ({ t, s: "tick/metal", db: -16, rate: 1.2 + 0.05 * (i % 3) })), { t: 58.55, s: "whoosh/long", db: -15 }, ...every(59.4, 60.5, 0.11, (t): Cue => ({ t, s: "tick/metal", db: -18, rate: 1.35 })), { t: T.smile, s: "purchase/chime", db: -14 }, { t: 61.4, s: "whoosh/long", db: -15 }, { t: 62.8, s: "shine/glint", db: -14, pan: 0.2 }, { t: 63.72, s: "shine/glint", db: -12, rate: 0.85 },
];
const out = process.cwd() + "/out/koin", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--voice", "shorts/koin/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
