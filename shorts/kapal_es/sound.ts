// Kapal es · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kapal_es/sound.ts --bundle --platform=node --format=esm --outfile=out/kapal/sound.mjs && node out/kapal/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/gravel", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const CUES: Cue[] = [
  // the ship of ice
  { t: 0, s: "pass/jet", db: -9, max: 1.8 }, { t: T.land, s: "land/wood", db: -11 }, { t: T.land + 0.1, s: "whoosh/low", db: -12, max: 1.4 }, ...every(T.laugh, 4.4, 0.36, (t) => ({ t, s: "hit/slap", db: -24 })), { t: 4.3, s: "whoosh/long", db: -13 },
  { t: T.scope, s: "straw/bubbles", db: -10, max: 1.2 }, { t: T.scope + 0.4, s: "notify/single", db: -14 }, ...T.sink.flatMap((t, i): Cue[] => [{ t, s: "boom/deep", db: -12 }, { t: t + 0.1, s: "splash/plunge", db: -10, pan: [-0.4, 0.1, 0.5][i] }]), { t: 9.8, s: "helicopter/rotor", db: -17, max: 1.4 },
  { t: T.cough, s: "pop/bubble", db: -11, rate: 0.6 }, { t: T.cough + 0.22, s: "pop/bubble", db: -12, rate: 0.55 }, { t: T.turn, s: "whoosh/soft", db: -13 }, { t: 12.1, s: "whoosh/long", db: -14 }, { t: 14.4, s: "shine/glint", db: -14 }, { t: 15.8, s: "whoosh/soft", db: -15 },
  { t: T.lift, s: "whoosh/soft", db: -17 }, { t: T.hit, s: "tick/glass", db: -7 }, { t: T.hit + 0.12, s: "ice/crack", db: -11 }, { t: T.burst, s: "glass/break", db: -5 }, { t: 19.1, s: "whoosh/deep", db: -13 },
  // pulp and shots
  { t: T.pour, s: "water/pour", db: -12, max: 0.9 }, { t: T.frost, s: "swell/air", db: -16, max: 0.9 }, { t: T.frost + 0.1, s: "ice/crack", db: -14 }, { t: T.rise, s: "pop/bubble", db: -10 }, { t: 22.65, s: "whoosh/soft", db: -14 }, { t: 23.37, s: "land/wood", db: -8 }, { t: 24.05, s: "tick/metal", db: -13 },
  { t: T.shot1, s: "cap_gun/shot", db: -5 }, { t: T.shot1 + 0.14, s: "glass/break", db: -5 }, { t: 26.0, s: "note/pizzicato", db: -15 }, { t: T.shot2, s: "cap_gun/shot", db: -5 }, { t: T.shot2 + 0.15, s: "whoosh/long", db: -13, max: 1.3 }, { t: T.bounce, s: "arrow/hit", db: -7 }, { t: T.lamp, s: "bell/desk", db: -11 }, { t: T.wall, s: "saucepan/hit", db: -9 }, { t: T.nick, s: "cloth/tear", db: -8 }, { t: 31.6, s: "whoosh/deep", db: -13 },
  // inside
  ...every(T.run1, T.end1 - 0.2, 0.27, (t, i) => ({ t, s: "ice/crack", db: -12 + (i % 2), rate: 1 + 0.03 * i })), { t: T.end1, s: "glass/break", db: -10 }, { t: T.run2, s: "ice/crack", db: -13 }, { t: T.run2 + 0.4, s: "ice/crack", db: -14 }, { t: 38.45, s: "floor/creak", db: -14 }, { t: T.held, s: "land/wood", db: -11 }, { t: T.pinch, s: "ui_pop/boop", db: -13 }, { t: 40.3, s: "whoosh/soft", db: -15 },
  ...every(T.melt, 42.0, 0.3, (t, i) => ({ t, s: "water/plop", db: -13, rate: 1 + 0.08 * (i % 3) })), { t: T.wrap, s: "cloth/flag", db: -11 }, { t: T.snug, s: "snore/person", db: -21, max: 1.0, rate: 1.2 }, { t: 42.7, s: "whoosh/deep", db: -14 },
  // the lake
  { t: 43.7, s: "chirp/robin", db: -20 }, { t: 44.3, s: "ice/crack", db: -17 }, { t: T.cold - 0.2, s: "vacuum/cleaner", db: -19, max: 2.4 }, { t: 48.8, s: "whoosh/soft", db: -15 }, { t: 49.3, s: "shine/glint", db: -14 }, { t: T.bob, s: "splash/plunge", db: -13 }, { t: 51.4, s: "duck/quack", db: -16 }, { t: 52.1, s: "whoosh/soft", db: -15 }, { t: T.bill - 0.05, s: "page/turn", db: -9, max: 1.4 }, { t: T.bill + 0.55, s: "purchase/chime", db: -14 },
  { t: T.jet + 0.1, s: "helicopter/rotor", db: -12, max: 1.7 }, { t: 56.4, s: "whoosh/soft", db: -15 }, { t: T.stamp, s: "gavel/strike", db: -5 }, ...steps(T.leave, 60.0, 0.33, "step/wood", -17, 0, 0.5), { t: 60.15, s: "swell/air", db: -16 }, ...[T.s1, T.s2, T.s3].flatMap((t, i): Cue[] => [{ t, s: "ui_pop/boop", db: -10, rate: 1 + 0.12 * i }, { t: t + 0.1, s: "straw/bubbles", db: -15, max: 0.6 }]), { t: 62.9, s: "whoosh/deep", db: -14 },
  // the glass
  { t: 64.2, s: "owl/hoot", db: -24, max: 2.6 }, { t: T.plop, s: "water/plop", db: -6 }, { t: T.plop + 0.05, s: "glass/clink", db: -12 }, { t: T.dawn, s: "whoosh/long", db: -16 }, { t: 67.3, s: "rooster/crow", db: -18, max: 1.4 }, { t: 68.45, s: "note/pizzicato", db: -13 }, { t: 69.1, s: "shine/glint", db: -12 },
];
const out = process.cwd() + "/out/kapal", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--voice", "shorts/kapal_es/voice/voice_id.mp3", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
