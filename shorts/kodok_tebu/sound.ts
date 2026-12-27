// Kodok tebu · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kodok_tebu/sound.ts --bundle --platform=node --format=esm --outfile=out/kodok_tebu/sound.mjs && node out/kodok_tebu/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/lawn", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }),
  /** croaks of a crowd: no two alike */ croaks = (a: number, b: number, d: number, db: number) => every(a, b, d, (t, i) => ({ t: t + 0.09 * Math.sin(i * 5.1), s: "frog/croak", db: db - 2.5 * (i % 3), rate: 0.62 + 0.09 * ((i * 3) % 7), pan: 0.6 * Math.sin(i * 2.7), max: 0.55 })),
  /** many feet on the earth */ hop = (a: number, b: number, d: number, db: number) => every(a, b, d, (t, i) => ({ t: t + 0.03 * Math.sin(i * 3.3), s: i % 3 ? "land/soft" : "land/dirt", db: db - 2 * (i % 2), rate: 1.05 + 0.08 * (i % 5), pan: 0.6 * Math.sin(i * 1.9), max: 0.3 })),
  /** a tongue: out, stuck, back, gone */ lick = (t: number, db = -11, pan = 0): Cue[] => [{ t: t - 0.09, s: "whip/swish", db: db - 2, rate: 1.4, max: 0.2, pan }, { t, s: "pop/mouth", db, rate: 0.85, pan }, { t: t + 0.15, s: "drink/pour", db: db - 9, rate: 1.5, max: 0.12, pan }];
const BEDS: Bed[] = [
  { a: 0, b: 6.5, s: "wind/trees", db: -25, up: 0.05 }, { a: 2.7, b: 6.6, s: "bee/buzz", db: -24, rate: 0.62, up: 1.0, down: 0.5 }, { a: 6.4, b: 8.5, s: "drone/dark", db: -26 }, { a: 8.2, b: 11.5, s: "wind/trees", db: -23 },
  { a: 11.2, b: 15.5, s: "waves/sand", db: -21, up: 0.6, down: 0.4 }, { a: 15.2, b: 29.3, s: "wind/trees", db: -27 }, { a: 18.7, b: 23.6, s: "stream/brook", db: -26, rate: 0.8 }, { a: T.months, b: T.months + 1.15, s: "night/crickets", db: -21, up: 0.3, down: 0.3 },
  { a: 29.0, b: 38.9, s: "wind/trees", db: -25 }, { a: 32.0, b: 36.6, s: "rumble/quake", db: -25, up: 0.8, down: 0.8 }, { a: 38.7, b: 40.8, s: "drone/dark", db: -26 }, { a: 40.6, b: 58.4, s: "wind/trees", db: -25 },
  { a: 58.2, b: 66.6, s: "wind/open", db: -22, down: 0.6 }, { a: 58.4, b: 62.9, s: "rumble/quake", db: -25, up: 0.8, down: 1.0 }, { a: 58.6, b: 66.4, s: "night/crickets", db: -28 }, { a: 66.3, b: 68.4, s: "wind/trees", db: -25, down: 0.05 },
];
const CUES: Cue[] = [
  // the desk: a hat on, a stamp down, a hundred of them cheer
  { t: 0.02, s: "frog/croak", db: -8, rate: 0.75 }, fly(0.1, -14), { t: T.hat, s: "hat/closed", db: -14, max: 0.12 }, { t: T.hat, s: "cloth/rustle", db: -15, max: 0.25 }, { t: 0.62, s: "leather/grab", db: -14, max: 0.25 }, { t: T.stamp, s: "stamp/press", db: -5 }, { t: T.stamp, s: "knock/wood", db: -10, rate: 0.8 }, { t: T.stamp + 0.22, s: "note/pizzicato", db: -14 },
  ...croaks(T.cheer, 2.3, 0.13, -12), ...hop(T.cheer + 0.2, 2.5, 0.11, -15), fly(1.55, -14), { t: T.swarm - 0.15, s: "rise/tension", db: -17, max: 0.9 }, fly(3.05, -11, "whoosh/long"),
  // the beetles come down on the leaf
  ...[3.95, 4.2, T.land, 4.55].map((t, i): Cue => ({ t, s: "wings/flap", db: -14, rate: 1.5 + 0.1 * i, max: 0.3, pan: 0.4 * Math.sin(i * 2) })), { t: T.land, s: "land/grass", db: -10 }, { t: T.land + 0.05, s: "swish/soft", db: -13, rate: 0.7 }, { t: 4.75, s: "land/grass", db: -13, rate: 1.2 }, { t: 4.62, s: "gasp/breath", db: -17, max: 0.5, pan: -0.2 },
  ...every(T.bites, T.bites + 1.0, 0.145, (t, i) => ({ t, s: "apple/bite", db: -14 - 2 * (i % 2), rate: 1.25 + 0.07 * (i % 4), max: 0.13, pan: 0.3 * Math.sin(i * 2.2) })), ...every(T.bites + 0.07, T.bites + 1.0, 0.21, (t, i) => ({ t, s: "crisp_packet/rustle", db: -19, rate: 1.3, max: 0.1 + 0.01 * (i % 2) })), fly(5.85, -10, "whoosh/deep"),
  // under the ground
  ...every(6.95, 8.0, 0.27, (t, i) => ({ t, s: "twigs/snap", db: -14 - (i % 2) * 2, rate: 0.75 + 0.06 * (i % 3), max: 0.2, pan: 0.4 * Math.sin(i * 2.6) })), fly(7.75, -10, "whoosh/long"),
  // the cane dies { t: T.wilt, s: "swing/creak", db: -15, rate: 0.6, max: 0.9 }, { t: T.wilt + 0.1, s: "crisp_packet/rustle", db: -15, rate: 0.7, max: 0.8 }, { t: T.wilt + 0.15, s: "note/upright_bass", db: -13, rate: 0.85 }, ...[0, 0.16, 0.34, 0.55].map((d, i): Cue => ({ t: T.die + d, s: "twigs/snap", db: -11 - i, rate: 0.8 + 0.07 * i, pan: 0.4 * Math.sin(i * 2) })), ...[0.42, 0.6, 0.8].map((d, i): Cue => ({ t: T.die + d, s: "land/grass", db: -10 - i, rate: 0.75, pan: 0.4 * Math.sin(i * 2) })),
  { t: T.idea, s: "bell/desk", db: -12, max: 0.8 }, { t: T.idea - 0.05, s: "swing/creak", db: -16, rate: 1.2, max: 0.4 }, fly(10.95, -11, "whoosh/deep"),
  // Hawaii
  { t: 11.75, s: "note/steel_drum", db: -14 }, { t: 11.95, s: "note/steel_drum", db: -15, rate: 1.26 }, { t: 12.15, s: "note/steel_drum", db: -14, rate: 1.5 }, { t: T.grab, s: "frog/croak", db: -10, rate: 0.9 }, { t: 12.38, s: "land/wood", db: -12 }, { t: 12.4, s: "crisp_packet/rustle", db: -15, max: 0.35 }, ...steps(12.35, 12.6, 0.16, "step/powder", -13), { t: 12.78, s: "frog/croak", db: -12, rate: 0.78 }, { t: 13.33, s: "land/wood", db: -10 }, { t: 13.36, s: "crisp_packet/rustle", db: -14, max: 0.4 }, { t: T.crates + 0.05, s: "ui_pop/soft", db: -16 },
  { t: 14.05, s: "bottle/clink", db: -17, max: 0.3 }, { t: T.water, s: "drink/pour", db: -9, max: 0.62 }, { t: T.water + 0.1, s: "water/drop", db: -14 }, { t: T.lid - 0.15, s: "swish/soft", db: -14 }, { t: T.lid, s: "land/wood", db: -5, rate: 0.85 }, { t: T.lid + 0.02, s: "cupboard/shut", db: -9 }, { t: 15.42, s: "whoosh/plank", db: -14 },
  // the pen: out of the crates
  { t: T.open, s: "swing/creak", db: -10, rate: 0.9, max: 0.35 }, { t: T.open + 0.2, s: "knock/wood", db: -10 }, { t: T.open + 0.25, s: "swing/creak", db: -13, rate: 0.8, max: 0.35 }, ...every(T.out, 17.4, 0.12, (t, i) => ({ t, s: i % 2 ? "jump/soft" : "jump/spring", db: i % 2 ? -13 : -20, rate: 0.9 + 0.07 * (i % 5), max: 0.3, pan: 0.5 * Math.sin(i * 1.7) })), ...hop(16.5, 18.0, 0.13, -13), ...croaks(16.2, 18.0, 0.31, -12), fly(16.95, -13), fly(17.95, -14),
  { t: 18.12, s: "jump/soft", db: -13 }, { t: 18.44, s: "splash/small", db: -10 }, { t: 18.5, s: "frog/croak", db: -10, rate: 0.7 }, { t: 18.62, s: "note/harp", db: -15 }, ...every(T.eggs, T.eggs + 0.85, 0.12, (t, i) => ({ t, s: i % 2 ? "pop/bubble" : "ui_pop/boop", db: -17, rate: 0.9 + 0.06 * i })), { t: T.months, s: "tock/wood", db: -13 }, { t: T.months + 0.28, s: "tick/wood", db: -13 }, { t: T.months + 0.56, s: "tock/wood", db: -13 }, { t: T.months + 0.84, s: "tick/wood", db: -13 },
  ...every(20.0, 21.2, 0.17, (t, i) => ({ t, s: "drip/bloop", db: -17, rate: 1.0 + 0.09 * (i % 4), pan: 0.4 * Math.sin(i * 2) })), { t: T.many - 0.1, s: "rise/air", db: -14, max: 1.6 }, ...croaks(T.many, 23.0, 0.12, -16), ...hop(T.many + 0.1, 22.9, 0.075, -17), fly(21.15, -13, "whoosh/long"), fly(22.85, -13),
  // the farmers are glad, one is not
  { t: T.cheers, s: "crowd/cheer", db: -20, max: 1.35 }, ...[23.05, 23.2, 23.5, 23.7, 23.95].map((t, i): Cue => ({ t: t + 0.34, s: "land/dirt", db: -13, rate: 0.95 + 0.05 * i, pan: 0.2 })), ...croaks(23.4, 25.6, 0.42, -17), fly(24.5, -14), { t: 24.75, s: "swish/stick", db: -11 }, { t: 24.95, s: "note/upright_bass", db: -13 }, ...steps(24.4, 25.2, 0.2, "step/grass", -15, 0.6, 0.35), ...[26.02, 26.34, 26.84, 27.02].map((t): Cue => ({ t: t + 0.05, s: "swish/stick", db: -12, rate: 0.9 })),
  { t: T.onHat - 0.34, s: "jump/spring", db: -15, pan: 0.2 }, { t: T.onHat, s: "land/soft", db: -8 }, { t: T.onHat + 0.25, s: "frog/croak", db: -7, rate: 0.8 }, ...steps(27.95, 28.8, 0.18, "step/grass", -13, 0.2, 0.7), { t: 28.35, s: "note/pizzicato", db: -14, rate: 0.7 }, { t: 28.55, s: "note/pizzicato", db: -14, rate: 0.6 }, fly(29.1, -10, "whoosh/long"),
  // forbidden, pushed over, the flood
  ...[29.65, T.ban, T.ban + 0.28].map((t): Cue => ({ t, s: "hammer/nail", db: -7, max: 0.3 })), { t: T.forbid + 0.1, s: "buzzer/deny", db: -19, max: 0.35 }, ...steps(30.8, 31.4, 0.13, "step/gravel", -12, 0.7, 0.2), { t: T.push, s: "punch/body", db: -10 }, { t: T.push + 0.03, s: "swing/creak", db: -11, rate: 0.75, max: 0.45 }, { t: T.push + 0.42, s: "land/wood", db: -4, rate: 0.75 }, { t: T.push + 0.42, s: "land/dirt", db: -8, rate: 0.7 }, { t: 32.0, s: "crowd/cheer", db: -23, max: 1.2, pan: 0.3 },
  ...hop(32.3, 36.3, 0.065, -17), ...croaks(32.2, 36.2, 0.17, -16), fly(32.35, -13, "whoosh/long"), fly(34.45, -12),
  ...lick(T.zap, -9, 0.1), { t: T.zap + 0.3, s: "apple/bite", db: -15, rate: 0.8, max: 0.2 }, ...lick(T.zap2, -10, 0.1), { t: T.zap2 + 0.32, s: "frog/croak", db: -11, rate: 0.7 }, fly(36.1, -10, "whoosh/long"),
  // three harvests, all alike
  { t: T.harvest - 0.12, s: "swish/stick", db: -13 }, { t: T.harvest, s: "land/wood", db: -6, rate: 0.8 }, { t: T.harvest + 0.04, s: "land/wood", db: -10, rate: 1.05 }, { t: T.flat, s: "tape/peel", db: -12, max: 0.42 }, { t: T.flat + 0.45, s: "error/fall", db: -17 }, { t: T.shrug - 0.04, s: "cloth/rustle", db: -13, max: 0.3 }, { t: T.shrug + 0.02, s: "note/pizzicato", db: -13, rate: 0.8 }, { t: T.shrug + 0.2, s: "note/pizzicato", db: -13, rate: 0.67 }, fly(38.2, -11, "whoosh/deep"),
  // the grubs are safe
  ...every(39.15, 40.2, 0.29, (t, i) => ({ t, s: "twigs/snap", db: -15, rate: 0.72 + 0.06 * (i % 3), max: 0.2, pan: 0.4 * Math.sin(i * 2.6) })), fly(39.3, -13), { t: T.eye + 0.1, s: "land/soft", db: -12, rate: 0.6 }, { t: 39.7, s: "frog/croak", db: -9, rate: 0.5, max: 1.0 }, { t: 39.78, s: "ui_pop/blip", db: -19 }, fly(40.1, -11, "whoosh/long"),
  // ants for the toads
  ...every(41.1, 42.3, 0.06, (t, i) => ({ t, s: "tick/soft", db: -21, rate: 1.2 + 0.1 * (i % 5), pan: 0.7 * Math.sin(i * 0.9) })), ...[42.3, T.ants, 42.8, 43.0, 43.2, 43.42].flatMap((t, i) => lick(t, -9 - (i % 2), [-0.45, 0.05, 0.5][i % 3])), fly(43.2, -14),
  // the goanna
  ...every(43.55, 45.0, 0.21, (t, i) => ({ t, s: "step/gravel", db: -14 + 0.5 * i, rate: 0.75, max: 0.25, pan: i % 2 ? 0.2 : -0.2 })), { t: 44.1, s: "cat/hiss", db: -20, rate: 0.7, max: 0.8 }, { t: T.snap, s: "trap/snap", db: -9 }, { t: T.snap + 0.02, s: "crisp_packet/rustle", db: -13, rate: 1.2, max: 0.2 }, ...[45.15, 45.33].map((t): Cue => ({ t, s: "apple/bite", db: -13, rate: 0.75, max: 0.2 })), fly(45.3, -13), { t: 45.72, s: "rise/breath", db: -13, max: 0.4 }, { t: T.bite, s: "trap/snap", db: -5, rate: 0.85 }, { t: T.bite, s: "impact/punch", db: -9 }, { t: T.bite + 0.12, s: "frog/croak", db: -7, rate: 1.25 }, ...[46.5, 46.75, 47.0].map((t, i): Cue => ({ t, s: "toy/squeak", db: -19, rate: 0.7 + 0.05 * i, max: 0.2 })),
  { t: T.poison - 0.05, s: "hose/spray", db: -14, rate: 1.2, max: 0.75 }, ...[47.45, 47.6, 47.8, 47.95].map((t, i): Cue => ({ t, s: "drip/plink", db: -13, rate: 0.85 + 0.08 * i })), { t: T.poison + 0.1, s: "note/upright_bass", db: -12, rate: 0.75 }, { t: 47.75, s: "straw/bubbles", db: -14, rate: 0.7, max: 0.9 }, { t: 48.12, s: "pop/mouth", db: -10 }, { t: 48.54, s: "land/soft", db: -11 }, { t: T.dead, s: "whoosh/spin", db: -12 }, { t: T.dead + 0.4, s: "person/fall", db: -6, rate: 0.85 }, { t: T.dead + 0.4, s: "land/dirt", db: -8, rate: 0.7 }, { t: T.dead + 0.62, s: "error/fall", db: -18 },
  // the rats
  ...every(T.rats, 50.25, 0.09, (t, i) => ({ t, s: "tap/fingertip", db: -13, rate: 1.3, pan: 0.3 - 0.05 * i })), { t: T.rats + 0.05, s: "mouse/squeak", db: -13, rate: 0.85 }, ...[50.3, 50.48, 50.64].map((t): Cue => ({ t, s: "kiss/lips", db: -16, rate: 0.8, max: 0.12 })), { t: 50.8, s: "cloth/flag", db: -16, rate: 1.6, max: 0.3 }, { t: 51.1, s: "ui_pop/soft", db: -17 }, { t: 51.4, s: "mouse/squeak", db: -15, rate: 0.95, pan: 0.3 }, fly(51.35, -14), ...every(T.gnaw, T.falls - 0.03, 0.095, (t, i) => ({ t, s: "saw/wood", db: -14, rate: 1.4 + 0.1 * (i % 3), max: 0.085, pan: 0.2 })), { t: T.falls, s: "twigs/snap", db: -6, rate: 0.7 }, { t: T.falls + 0.05, s: "tree/fall", db: -13, rate: 1.4, max: 0.5 }, { t: T.falls + 0.45, s: "land/grass", db: -6, rate: 0.7 }, { t: T.falls + 0.45, s: "land/wood", db: -11, rate: 0.9 }, fly(53.6, -14, "whoosh/long"),
  ...every(T.thieves - 0.4, 55.9, 0.055, (t, i) => ({ t, s: "tap/fingertip", db: -18, rate: 1.2 + 0.08 * (i % 5), pan: 0.7 * Math.sin(i * 1.3) })), ...[54.6, 54.95, 55.2, 55.6, 55.9].map((t, i): Cue => ({ t, s: "mouse/squeak", db: -17, rate: 0.8 + 0.09 * i, pan: 0.6 * Math.sin(i * 2.1) })), ...[55.35, 55.57, 55.79].flatMap((t, i): Cue[] => [{ t, s: "twigs/snap", db: -13, pan: i % 2 ? 0.3 : -0.3 }, { t: t + 0.45, s: "land/grass", db: -12, rate: 0.75, pan: i % 2 ? -0.2 : 0.2 }]),
  // still here
  { t: T.beetle, s: "bee/buzz", db: -15, rate: 0.7, max: 0.7, pan: 0.2 }, fly(56.3, -14), { t: T.beetle + 0.63, s: "land/grass", db: -12, rate: 1.1 }, ...every(T.chew, T.chew + 0.65, 0.09, (t, i) => ({ t, s: "apple/bite", db: -17, rate: 1.0 + 0.06 * (i % 4), max: 0.14 })), fly(57.65, -9, "whoosh/deep"),
  // the march
  ...hop(58.6, 60.9, 0.07, -16), ...hop(60.95, 62.8, 0.09, -17), ...hop(62.9, 66.0, 0.16, -20), ...croaks(58.7, 62.6, 0.2, -16), fly(61.0, -11, "whoosh/long"), { t: 61.5, s: "boom/deep", db: -11 }, { t: 61.6, s: "swell/gong", db: -19, max: 1.6 }, fly(62.75, -12, "whoosh/long"),
  // the old man was right
  { t: 63.32, s: "note/felt_piano", db: -13 }, { t: 63.72, s: "note/felt_piano", db: -13, rate: 0.84 }, { t: 63.6, s: "frog/croak", db: -13, rate: 0.7 }, { t: T.photo - 0.35, s: "cloth/rustle", db: -13, max: 0.35 }, { t: T.photo, s: "flick/paper", db: -11 }, { t: 65.18, s: "page/turn", db: -12, max: 0.45 }, { t: 65.55, s: "camera/shutter", db: -11 }, fly(65.6, -9, "whoosh/deep"),
  // the idea, and round again
  { t: 66.7, s: "tap/finger", db: -17 }, { t: 66.95, s: "tap/finger", db: -17 }, { t: 67.24, s: "bell/desk", db: -11, max: 0.9 }, { t: 67.26, s: "shine/glint", db: -15 }, fly(67.6, -12, "whoosh/long"), ...croaks(67.7, 68.2, 0.24, -14), { t: 67.95, s: "cloth/rustle", db: -15, max: 0.3 },
];
const out = process.cwd() + "/out/kodok_tebu", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 9) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/kodok_tebu/voice/a.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
