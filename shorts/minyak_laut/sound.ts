// Minyak laut · SOUND: every effect on the second of its movement (film.ts). Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/minyak_laut/sound.ts --bundle --platform=node --format=esm --outfile=out/minyak/sound.mjs && node out/minyak/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/wood", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db });
const CUES: Cue[] = [
  // the storm: rain and gale lie under the whole place, a breaker now and then
  { t: 0, s: "rain/wood", db: -21, max: 19.6 }, { t: 19.4, s: "rain/wood", db: -21, max: 4.6 }, { t: 0, s: "wind/gale", db: -19, max: 19.8 }, { t: 19.6, s: "wind/gale", db: -20, max: 5.0 }, ...[1.2, 5.6, 7.9, 16.4, 21.7].map((t, i): Cue => ({ t, s: "splash/big", db: -17, rate: 0.7 + 0.06 * (i % 3), pan: i % 2 ? -0.5 : 0.5 })),
  { t: 0, s: "pop/bubble", db: -11 }, ...[0.05, 1.95].map((t): Cue => ({ t, s: "water/pour", db: -11, rate: 0.8 })), { t: T.bolt, s: "thunder/crack", db: -11, max: 3.4 },
  fly(3.6, -12, "whoosh/long"), { t: 4.9, s: "swing/creak", db: -13, max: 2.2, pan: -0.3 }, fly(5.7), { t: 6.7, s: "crowd/cheer", db: -21, max: 1.5, pan: 0.2 }, fly(7.6, -12, "whoosh/long"), { t: 8.9, s: "swing/creak", db: -14, max: 1.3 }, { t: 9.26, s: "pop/pluck", db: -12 }, fly(9.9),
  { t: T.crush - 0.55, s: "rise/air", db: -13, max: 0.6 }, { t: T.crush, s: "break/crate", db: -4 }, { t: T.crush, s: "splash/big", db: -5 }, { t: T.crush + 0.02, s: "boom/deep", db: -7 }, { t: 11.66, s: "note/pizzicato", db: -13, rate: 0.8 },
  fly(12.1, -12, "whoosh/long"), ...steps(12.0, 12.5, 0.16, "step/wood", -17), { t: T.flip, s: "swish/flick", db: -11 }, { t: T.flip + 0.66, s: "saucepan/hit", db: -15, max: 0.5 }, { t: T.laugh, s: "laugh/crowd", db: -13, max: 1.0 }, fly(15.2), { t: 15.75, s: "water/pour", db: -9, rate: 0.8, max: 1.2 }, ...steps(16.05, 16.8, 0.12, "step/wood", -15),
  fly(16.6), ...every(17.2, 18.5, 0.42, (t) => ({ t, s: "clock/mechanical", db: -13 })), { t: T.m5, s: "slide/panel", db: -12 }, { t: T.m5 + 0.3, s: "bell/desk", db: -14, max: 1.2 }, { t: 17.6, s: "swing/creak", db: -13, max: 1.3 }, { t: T.slam - 0.6, s: "rise/air", db: -12, max: 0.65 }, { t: T.slam, s: "splash/big", db: -3 }, { t: T.slam, s: "boom/deep", db: -7 }, { t: T.slam + 0.15, s: "splash/plunge", db: -11, pan: 0.3 },
  { t: T.m10, s: "slide/panel", db: -12 }, { t: T.m10 + 0.3, s: "bell/desk", db: -14, max: 1.0, rate: 1.06 }, ...[0, 0.05, 0.12].map((d, i): Cue => ({ t: T.pray + 0.12 + d, s: "land/wood", db: -15, pan: [0.1, -0.3, 0.4][i] })), { t: 21.1, s: "teeth/chatter", db: -17, max: 0.9 }, { t: T.m20, s: "slide/panel", db: -12 }, { t: T.m20 + 0.35, s: "bell/desk", db: -12, max: 1.6, rate: 1.12 }, ...steps(23.35, 24.1, 0.13, "step/wood", -15),
  fly(23.0, -12, "whoosh/long"), { t: 24.6, s: "shine/sweep", db: -13 }, { t: 25.0, s: "sting/soft", db: -15 }, fly(25.0, -11, "whoosh/deep"),
  // the skin of the sea
  { t: 26.0, s: "water/plop", db: -11 }, fly(27.0), ...every(27.5, 28.9, 0.35, (t, i) => ({ t, s: "water/drop", db: -13, rate: 1 + 0.08 * i, pan: i % 2 ? 0.3 : -0.3 })), { t: 29.1, s: "rise/air", db: -17, max: 1.3 }, ...[29.4, 30.1].map((t): Cue => ({ t, s: "splash/small", db: -13 })), { t: 29.95, s: "splash/big", db: -15, rate: 0.85 },
  { t: T.wind - 0.1, s: "wind/gale", db: -11, max: 3.0 }, { t: T.wind, s: "whoosh/fast", db: -12, pan: -0.5 }, ...steps(30.6, 31.4, 0.15, "step/puddle", -18, -0.5, -0.2), { t: T.grab, s: "hit/slap", db: -13 }, { t: T.push, s: "rise/breath", db: -12, max: 0.8 }, { t: T.fling, s: "whoosh/deep", db: -9 }, { t: T.fling + 0.1, s: "splash/big", db: -10, pan: 0.4 },
  { t: T.drop - 0.25, s: "fall/air", db: -15, max: 0.6 }, { t: T.splat, s: "water/plop", db: -5 }, { t: T.splat + 0.05, s: "shine/glint", db: -13 }, { t: 34.0, s: "shine/sweep", db: -14 }, fly(35.0), { t: 35.75, s: "note/glass_pluck", db: -15 }, { t: 36.4, s: "suck/in", db: -14 }, { t: 37.1, s: "note/felt_piano", db: -17, max: 2.0 }, fly(37.2),
  { t: T.feel, s: "swipe/velvet", db: -13 }, { t: T.feel + 0.4, s: "swipe/velvet", db: -13, rate: 1.1 }, ...steps(T.run, T.slip - 0.08, 0.12, "step/puddle", -15, -0.4, 0), { t: T.slip, s: "toy/squeak", db: -11 }, { t: T.slip + 0.02, s: "whoosh/fast", db: -11 }, { t: T.slip + 0.3, s: "land/heavy", db: -8 }, { t: T.tiles, s: "ui_pop/soft", db: -11 }, { t: T.tiles + 0.1, s: "pop/soft", db: -12 },
  ...every(T.jog, T.fall2 - 0.1, 0.12, (t, i) => ({ t, s: "step/tile", db: -16, rate: 1 + 0.04 * (i % 3), max: 0.14 })), ...every(40.95, 42.4, 0.45, (t) => ({ t, s: "slide/sweep", db: -12, pan: 0.4 })), { t: T.fall2, s: "toy/squeak", db: -11, rate: 1.1 }, { t: T.fall2 + 0.24, s: "land/heavy", db: -7 }, fly(42.1, -11, "whoosh/deep"),
  // the rescue
  { t: 43.1, s: "water/plop", db: -14 }, { t: 45.1, s: "wind/open", db: -17, max: 2.0 }, { t: 45.9, s: "water/pour", db: -17, rate: 0.6, max: 1.4 }, { t: 46.5, s: "swing/creak", db: -15, max: 1.0 }, { t: T.lower, s: "tape/roll", db: -20, rate: 0.6, max: 1.2 }, { t: T.lower, s: "swing/creak", db: -11, max: 1.3 }, { t: T.wet, s: "splash/big", db: -9 }, fly(48.6, -13, "whoosh/long"),
  ...[T.g1, T.g2, T.g3].flatMap((g, i): Cue[] => [{ t: g, s: "whoosh/fast", db: -11, rate: 1 + 0.06 * i }, ...[0, 0.08, 0.16, ...(i === 2 ? [0.24] : [])].map((d, k): Cue => ({ t: g + 0.62 + d, s: k % 2 ? "step/puddle" : "land/wood", db: k % 2 ? -13 : -9, pan: 0.2 - 0.2 * k })), { t: g + 0.68, s: "note/xylophone", db: -12, rate: [1, 1.122, 1.26][i] }]),
  { t: 52.4, s: "crowd/cheer", db: -13, max: 1.7 }, { t: T.flash, s: "camera/shutter", db: -5 }, { t: T.flash + 0.02, s: "shine/air", db: -11 },
  // the laboratory
  { t: 54.5, s: "page/turn", db: -15, max: 0.6 }, fly(54.6), { t: T.write + 0.15, s: "pencil/write", db: -10, max: 1.5 }, fly(55.9), ...every(T.years, T.years + 0.9, 0.06, (t, i) => ({ t, s: "tick/wood", db: -15, rate: 1 + 0.015 * i })), { t: T.years + 0.98, s: "bell/desk", db: -11, max: 1.6 }, { t: T.eureka + 0.05, s: "slide/paper", db: -8 }, { t: T.eureka + 0.15, s: "swipe/paper", db: -10 }, { t: T.eureka + 0.5, s: "land/wood", db: -15 }, { t: 56.9, s: "water/pour", db: -21, max: 1.8 }, fly(57.95, -11, "whoosh/deep"),
  // the night
  { t: 59.0, s: "snore/person", db: -15, max: 2.1 }, { t: 61.1, s: "snore/person", db: -14, max: 2.4 }, { t: 59.0, s: "swing/creak", db: -20, max: 4.5 }, ...steps(59.0, 60.2, 0.36, "step/floorboard", -17, -0.6, -0.3), fly(59.6, -16), fly(61.2, -16), fly(62.6, -16), ...every(59.75, 63.6, 1.1, (t) => ({ t, s: "water/drop", db: -17, pan: 0.3 })), { t: 62.4, s: "note/music_box", db: -15 }, { t: 62.65, s: "note/music_box", db: -15, rate: 1.26 }, { t: 63.55, s: "pop/bubble", db: -12 },
];
const out = process.cwd() + "/out/minyak", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot", bed = "wind/open";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES.map((c) => c.s), bed])) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
writeFileSync(out + "/cues.json", JSON.stringify(CUES.map(({ s, ...c }) => ({ ...c, file: file(s) })), null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/minyak_laut/voice/voice_id.wav", "--cues", out + "/cues.json", "--ambience", file(bed), "--out", out + "/mix.wav"], { encoding: "utf8" }));
