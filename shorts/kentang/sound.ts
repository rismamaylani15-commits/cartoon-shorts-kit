// Pencuri Kentang · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kentang/sound.ts --bundle --platform=node --format=esm --outfile=out/kentang/sound.mjs && node out/kentang/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/stone", db = -16, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }), long = (t: number, db = -12) => fly(t, db, "whoosh/long"),
  /** into an opening */ into = (t: number, db = -9): Cue => ({ t, s: "whoosh/deep", db }),
  /** a shoot that comes up: a pop, and leaves */ sprout = (t: number, db = -12, rate = 1, pan = 0): Cue[] => [{ t, s: "pop/pluck", db, rate, pan }, { t: t + 0.02, s: "step/leaves", db: db - 3, rate: 1.2, max: 0.35, pan }],
  boo = (t: number, db = -18, max = 1.2, pan = 0): Cue => ({ t, s: "crowd/boo", db, max, pan }), laugh = (t: number, db = -17, max = 1.0, pan = 0, rate = 1): Cue => ({ t, s: "laugh/person", db, max, pan, rate });
const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14] = START;
const DAY = (a: number, b: number, db = -31): Bed[] => [{ a, b, s: "forest/morning", db, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 }, { a, b, s: "wind/open", db: -34, up: a ? 0.5 : 0.05, down: b === END ? 0.05 : 0.4 }];
const BEDS: Bed[] = [
  // the field by day (the first and the last picture have the same air), the village
  ...DAY(0, S1 - 0.2), ...DAY(S1 - 0.5, S2 - 0.3, -30), ...DAY(S4 - 0.5, S5 - 0.3), ...DAY(S10 - 0.6, S11 - 0.3, -29), ...DAY(S14 - 0.4, END),
  // the cell; the hall; the hall again
  { a: S2 - 0.4, b: S3 - 0.3, s: "wind/window", db: -34, rate: 0.7 }, { a: S2 - 0.4, b: S3 - 0.3, s: "room_tone/quiet", db: -27 },
  { a: S3 - 0.4, b: S4 - 0.3, s: "room_tone/quiet", db: -26 }, { a: T.lids + 0.2, b: S4 - 0.4, s: "crowd/cheer", db: -33, up: 0.2, down: 0.5 }, { a: S5 - 0.4, b: S6 - 0.3, s: "room_tone/quiet", db: -26 }, { a: S11 - 0.4, b: S12 - 0.3, s: "room_tone/quiet", db: -26 },
  // dry land; the planting; evening; night
  { a: S6 - 0.5, b: S7 - 0.4, s: "wind/mountain", db: -25 }, ...DAY(S7 - 0.4, 34.2), { a: 33.6, b: 39.4, s: "night/crickets", db: -32, up: 1.0 }, { a: 38.9, b: S9 - 0.3, s: "night/crickets", db: -26 }, { a: 39.0, b: S9 - 0.4, s: "wind/trees", db: -33 }, { a: S8 - 0.6, b: 39.2, s: "fire/small", db: -34 },
  // under the ground: a deep room
  { a: S9 - 0.4, b: S10 - 0.4, s: "room_tone/quiet", db: -25, rate: 0.6 }, { a: S9 - 0.4, b: S10 - 0.4, s: "wind/window", db: -36, rate: 0.5 },
  // the hard year; the tomb under its trees
  { a: S12 - 0.4, b: S13 - 0.3, s: "wind/open", db: -25 }, { a: S12 - 0.4, b: T.eat, s: "wind/window", db: -34, rate: 0.8 }, { a: S13 - 0.5, b: S14 - 0.2, s: "forest/morning", db: -27 }, { a: S13 - 0.5, b: S14 - 0.2, s: "wind/trees", db: -31 },
];
const CUES: Cue[] = [
  // soldiers guard potatoes; one is stolen behind their backs
  { t: T.guard + 0.18, s: "step/stone", db: -9 }, { t: T.guard + 0.26, s: "step/stone", db: -10, pan: 0.3 }, { t: T.guard + 0.2, s: "drum/roll", db: -21, max: 0.5 }, { t: T.guard + 0.22, s: "chain/rattle", db: -19, rate: 1.4, max: 0.25 }, { t: 0.35, s: "whoosh/fast", db: -16 }, long(1.1, -15), ...sprout(T.rise, -11, 0.9), { t: T.rise + 0.05, s: "note/pizzicato", db: -13, rate: 0.7 }, fly(2.3, -15), { t: 2.74, s: "step/leaves", db: -12, max: 0.35 }, { t: T.steal - 0.06, s: "cork/bottle", db: -9 }, { t: T.steal - 0.02, s: "shine/glint", db: -14 }, { t: T.steal, s: "land/dirt", db: -17 }, into(3.05, -11),
  // food for pigs
  { t: 4.0, s: "pig/oink", db: -12, pan: -0.2 }, { t: 4.45, s: "pig/oink", db: -14, pan: 0.2, rate: 0.9 }, { t: 5.3, s: "pig/oink", db: -17, pan: -0.2, rate: 1.1 }, laugh(5.95, -19, 0.8, 0.1), { t: 6.7, s: "cloth/rustle", db: -18, max: 0.3 }, { t: T.toss, s: "whoosh/fast", db: -12 }, { t: T.toss + 0.5, s: "land/wood", db: -10, pan: -0.2 }, { t: T.toss + 0.55, s: "pig/oink", db: -8, pan: -0.1 }, { t: T.toss + 0.85, s: "apple/bite", db: -13, pan: -0.1, rate: 0.85 }, { t: 7.9, s: "pig/oink", db: -14, pan: -0.3, rate: 0.9 }, long(7.6, -13),
  // and it gives you leprosy
  { t: 8.95, s: "note/pizzicato", db: -14, rate: 0.6 }, ...every(9.1, 9.5, 0.1, (t, i): Cue => ({ t, s: "tick/key", db: -18, rate: 1.1 + 0.1 * (i % 2) })), { t: T.no - 0.02, s: "gasp/breath", db: -8, max: 0.6 }, { t: T.no, s: "error/fall", db: -15 }, { t: T.no + 0.02, s: "whoosh/fast", db: -13 }, { t: T.no + 0.36, s: "pot/clang", db: -12, max: 0.5 }, into(9.5, -10),
  // the cell: potatoes, every day, and he is well
  { t: 10.45, s: "chain/rattle", db: -19, max: 0.5, pan: 0.3 }, long(10.6, -14), { t: 11.1, s: "sigh/person", db: -19, max: 1.2, pan: -0.2 }, { t: T.give - 1.06, s: "gate/metal", db: -20, max: 0.9, pan: 0.4 }, ...steps(12.65, 13.05, 0.2, "step/stone", -14, 0.4, 0.2), fly(13.3, -16), ...[0, 0.08].map((d): Cue => ({ t: T.give + 0.18 + d, s: "pot/clang", db: -14, rate: 1.2 + 2 * d, max: 0.3 })), ...every(14.75, 14.98, 0.09, (t): Cue => ({ t, s: "apple/bite", db: -19, max: 0.16, rate: 1.1 })), { t: 15.02, s: "whoosh/fast", db: -15 }, ...Array.from({ length: 6 }, (_, i): Cue => ({ t: i ? T.bowls + 0.3 + 0.13 * (i - 1) : 15.35, s: "pot/clang", db: -12, rate: 0.95 + 0.09 * i, max: 0.28 })), ...every(15.0, 16.0, 0.12, (t, i): Cue => ({ t, s: "pencil/write", db: -18, max: 0.08, rate: 1.1 + 0.05 * (i % 3), pan: -0.4 })),
  { t: T.well - 0.02, s: "level_up/fanfare", db: -15 }, { t: T.well + 0.05, s: "shine/sweep", db: -17 }, { t: T.well + 0.4, s: "land/concrete", db: -10 }, { t: T.well + 0.1, s: "gasp/breath", db: -17, max: 0.4, pan: 0.4 }, into(16.35, -11),
  // twenty dishes
  long(17.4, -13), { t: 17.6, s: "bell/desk", db: -17, max: 0.8 }, ...every(18.55, 19.05, 0.12, (t, i): Cue => ({ t, s: "cutlery/plate", db: -20, max: 0.15, pan: i % 2 ? 0.4 : -0.4 })), { t: T.lids - 0.04, s: "whoosh/heavy", db: -10 }, ...Array.from({ length: 10 }, (_, i): Cue => ({ t: T.lids + 0.03 + 0.045 * i, s: "pot/clang", db: -14, rate: 1.3 + 0.07 * i, max: 0.35, pan: i % 2 ? 0.5 : -0.5 })), { t: T.lids + 0.02, s: "win/fanfare", db: -18, max: 1.4 }, { t: T.lids + 0.08, s: "gasp/breath", db: -15, max: 0.5 }, fly(19.9, -15), { t: T.spud, s: "pop/pluck", db: -12 }, { t: T.spud + 0.02, s: "error/double", db: -19 }, ...[0.12, 0.3, 0.46, 0.62].map((d, i): Cue => ({ t: T.spud + d, s: "apple/bite", db: -15, max: 0.2, rate: 0.85 + 0.07 * i, pan: i % 2 ? 0.4 : -0.4 })), { t: T.full, s: "burp/person", db: -13, pan: 0.2 }, { t: T.full + 0.28, s: "sigh/person", db: -18, max: 0.5, pan: -0.3 }, into(21.85, -11),
  // the people say no
  boo(22.95, -19, 1.2), ...[23.02, 23.47, 23.97, 24.62].map((t): Cue => ({ t: t + 0.3, s: "land/dirt", db: -15, pan: 0.4 })), { t: T.refuse, s: "error/double", db: -13 }, { t: T.refuse + 0.02, s: "stamp/press", db: -12 }, long(23.7, -14), { t: 24.7, s: "land/dirt", db: -10 }, { t: 24.72, s: "impact/deep", db: -19, max: 0.6 }, boo(24.8, -20, 0.8, 0.2), { t: 24.95, s: "cloth/flag", db: -13, max: 0.7 }, into(24.65, -12),
  // the king; the deed
  long(25.5, -14), { t: 25.8, s: "note/harpsichord", db: -17, max: 0.9 }, { t: T.ask, s: "note/pizzicato", db: -15 }, laugh(26.62, -19, 0.6, 0.1, 0.9), { t: T.deed, s: "whoosh/soft", db: -13 }, { t: T.deed + 0.25, s: "paper/card", db: -12 }, { t: 27.38, s: "paper/page", db: -9 }, { t: 27.5, s: "success/triad", db: -16 }, { t: 27.4, s: "applause/audience", db: -23, max: 0.7 }, into(27.3, -12),
  // sand, thorns, stones; the hoe
  { t: 28.2, s: "wind/gale", db: -20, max: 1.4 }, { t: T.dry, s: "error/fall", db: -17 }, { t: 28.98, s: "cloth/rustle", db: -18, max: 0.25 }, { t: T.dig - 0.14, s: "swing/heavy", db: -12 }, { t: T.dig, s: "break/rock", db: -11, max: 0.5, rate: 0.9 }, { t: T.dig, s: "land/dirt", db: -8 }, into(29.05, -12),
  // he plants, it grows
  { t: T.plant - 0.02, s: "pop/mouth", db: -15 }, { t: T.plant + 0.22, s: "land/dirt", db: -12, rate: 1.2 }, ...sprout(T.sprout, -9), { t: T.sprout + 0.03, s: "shine/glint", db: -15 }, ...Array.from({ length: 7 }, (_, i): Cue => ({ t: 30.9 + 0.13 * i, s: i % 2 ? "step/leaves" : "pop/soft", db: -14 - 0.4 * i, max: 0.3, rate: 0.9 + 0.06 * i, pan: i % 2 ? 0.5 : -0.5 })), long(30.95, -13), ...steps(31.45, 32.0, 0.13, "step/grass", -18, 0.2, 0.7),
  // soldiers march in, stand all day; the sun goes down
  ...every(31.2, 32.7, 0.31, (t, i): Cue => ({ t, s: "step/gravel", db: -11, pan: i % 2 ? 0.2 : -0.2, max: 0.25 })), ...every(31.2, 32.6, 0.31, (t, i): Cue => ({ t, s: i % 4 === 3 ? "snare/fat" : "snare/tight", db: -17 })), { t: T.post, s: "snare/fat", db: -11 }, { t: T.post + 0.2, s: "step/stone", db: -7 }, { t: T.post + 0.28, s: "step/stone", db: -10, pan: 0.3 }, { t: T.post + 0.2, s: "chain/rattle", db: -18, rate: 1.4, max: 0.25 }, fly(33.0, -15), { t: 33.5, s: "yawn/person", db: -20, max: 0.9, pan: 0.3 }, { t: 33.4, s: "sweep/noise", db: -25, max: 0.8 },
  // they whisper: it must be worth a lot
  ...every(32.6, 33.0, 0.13, (t): Cue => ({ t, s: "step/grass", db: -18, pan: 0.4 })), fly(34.05, -16), { t: 34.82, s: "coin/bright", db: -13 }, { t: 34.86, s: "gasp/breath", db: -14, max: 0.4, pan: 0.2 }, { t: 35.55, s: "gem/sparkle", db: -17 }, laugh(35.62, -21, 0.5, 0.2, 1.05), into(35.55, -12),
  // night: the guards go home
  { t: 36.7, s: "owl/hoot", db: -15, pan: 0.5 }, long(36.9, -14), { t: 37.55, s: "bell/desk", db: -20, max: 0.6 }, ...every(T.home - 0.1, 39.2, 0.165, (t, i): Cue => ({ t, s: "step/gravel", db: -14 - 6 * (t - T.home), pan: -0.1 - 0.7 * (t - T.home), max: 0.22, rate: 0.95 + 0.05 * (i % 2) })), { t: 38.6, s: "yawn/person", db: -20, max: 0.7, pan: -0.5 }, long(39.0, -15), { t: 39.5, s: "owl/hoot", db: -18, pan: -0.4, rate: 0.95 },
  // a rustle; one thief; two; the whole village
  ...every(T.rustle - 0.04, 40.95, 0.15, (t, i): Cue => ({ t, s: "step/leaves", db: -9 - (i % 2) * 2, max: 0.17, rate: 1.05 + 0.1 * (i % 3), pan: -0.1 })), { t: T.rustle, s: "crisp_packet/rustle", db: -17, max: 0.7 }, ...sprout(T.one, -9, 0.9, -0.2), { t: T.one + 0.02, s: "note/pizzicato", db: -13, rate: 0.75 }, fly(41.6, -16), ...sprout(T.two, -9, 1.05, 0.2), { t: T.two + 0.02, s: "note/pizzicato", db: -13, rate: 0.9 }, { t: T.one + 0.97, s: "cork/bottle", db: -14, pan: -0.2 }, long(42.5, -12), ...Array.from({ length: 12 }, (_, i): Cue => ({ t: T.all + 0.1 * i, s: i % 3 ? "pop/pluck" : "step/leaves", db: -11 - 0.4 * i, rate: 0.7 * 2 ** ([0, 2, 4, 7, 9, 12][i % 6] / 12) * (i > 5 ? 1.33 : 1), max: 0.35, pan: 0.7 * Math.sin(i * 2.3) })), { t: T.all + 0.1, s: "timpani/hit", db: -14, max: 1.0 }, { t: T.two + 1.02, s: "cork/bottle", db: -13, pan: 0.2 }, ...[43.45, 43.7, 43.95, 44.25, 44.5].map((t, i): Cue => ({ t, s: "cork/bottle", db: -16, rate: 0.9 + 0.08 * i, pan: i % 2 ? 0.5 : -0.5 })),
  // he peeps, he smiles, he shows his own
  fly(44.7, -14), { t: T.peek - 0.4, s: "swing/creak", db: -17, rate: 1.4, max: 0.45, pan: 0.2 }, { t: T.smile, s: "note/glockenspiel", db: -16, max: 0.8 }, { t: T.why - 0.02, s: "note/pizzicato", db: -13, rate: 1.1 }, ...steps(46.0, 46.4, 0.13, "step/wood", -16), { t: 46.76, s: "whoosh/fast", db: -15 }, laugh(47.18, -17, 0.7), into(47.05, -11),
  // under the ground: the eyes, the shoots
  { t: 48.0, s: "boom/deep", db: -15 }, long(48.2, -14), ...Array.from({ length: 5 }, (_, i): Cue => ({ t: T.eyes + 0.1 * i, s: "pop/mouth", db: -11, rate: 0.9 + 0.09 * i, pan: 0.4 * Math.sin(i * 2) })), fly(49.6, -16), { t: T.grow, s: "swing/creak", db: -13, rate: 1.7, max: 0.7 }, { t: T.grow + 0.05, s: "success/rise", db: -15 }, { t: T.grow + 0.5, s: "step/leaves", db: -13, max: 0.35 }, ...steps(50.0, 50.9, 0.13, "step/grass", -20, 0.2, 0), long(51.7, -12),
  // cut, cut: four
  { t: T.cut - 0.14, s: "whoosh/blade", db: -11 }, { t: T.cut, s: "knife/chop", db: -6 }, { t: T.cut + 0.01, s: "impact/deep", db: -15, max: 0.8 }, { t: 52.84, s: "knife/swish", db: -20, max: 0.3 }, { t: T.cut2 - 0.14, s: "whoosh/blade", db: -11 }, { t: T.cut2, s: "knife/chop", db: -5, rate: 0.9 }, { t: T.cut2 + 0.01, s: "impact/deep", db: -14, max: 0.8 }, ...Array.from({ length: 4 }, (_, i): Cue => ({ t: T.four - 0.06 + 0.07 * i, s: "whoosh/soft", db: -13, rate: 0.9 + 0.08 * i, pan: -0.5 + 0.33 * i })), ...Array.from({ length: 4 }, (_, i): Cue => ({ t: T.four + 0.42 + 0.07 * i, s: "land/dirt", db: -12, rate: 0.9 + 0.05 * i, pan: -0.5 + 0.33 * i })),
  ...Array.from({ length: 4 }, (_, i): Cue[] => [{ t: T.up + 0.2 + 0.14 * i, s: "note/marimba", db: -10, rate: [0.75, 0.94, 1.12, 1.5][i], max: 0.6, pan: -0.5 + 0.33 * i }, { t: T.up + 0.2 + 0.14 * i, s: "step/leaves", db: -14, max: 0.3, rate: 1.1, pan: -0.5 + 0.33 * i }]).flat(), laugh(55.0, -22, 0.6), long(55.8, -12),
  // the treasure
  ...Array.from({ length: 24 }, (_, i): Cue => ({ t: T.hoard + 0.034 * i, s: "pop/soft", db: -15 + 0.1 * i, rate: 0.8 + 0.03 * i, pan: 0.5 * Math.sin(i * 1.9) })), fly(57.6, -16), { t: 58.68, s: "chest/open", db: -14, max: 1.0 }, { t: 59.0, s: "gem/sparkle", db: -11 }, { t: 59.02, s: "coins/handful", db: -16 }, into(58.85, -11),
  // the gardens
  long(59.9, -11), ...every(60.0, 62.4, 0.16, (t, i): Cue => ({ t, s: i % 2 ? "pop/pluck" : "step/leaves", db: -15, max: 0.3, rate: 0.8 + 0.035 * i, pan: 0.7 * Math.sin(i * 2.1) })), { t: T.gardens, s: "success/rise", db: -15 }, ...[60.66, 61.56, 62.46, 63.36, 64.26].map((t): Cue => ({ t, s: "land/dirt", db: -17, pan: -0.5, rate: 1.1 })), { t: 60.7, s: "pig/oink", db: -22, pan: -0.5 }, { t: 62.0, s: "rooster/crow", db: -23, pan: 0.5 }, long(62.4, -12), { t: 63.8, s: "land/dirt", db: -15 }, { t: T.free, s: "pop/pluck", db: -13 }, { t: T.free + 0.05, s: "shine/glint", db: -15 }, laugh(64.95, -18, 0.6), into(64.95, -11),
  // the king wears it
  { t: 65.95, s: "note/harpsichord", db: -17, max: 0.8 }, fly(66.0, -15), { t: T.pin + 0.05, s: "cloth/rustle", db: -13, max: 0.3 }, { t: T.pin + 0.28, s: "shine/glint", db: -11 }, { t: 66.72, s: "applause/audience", db: -19, max: 1.2 }, { t: 67.0, s: "shine/sweep", db: -17 }, into(67.2, -11),
  // the hard year
  { t: 68.3, s: "note/church_bell", db: -19, rate: 0.7, max: 1.8 }, { t: T.wheat + 0.3, s: "step/leaves", db: -13, rate: 0.8 }, long(68.9, -16), { t: 69.95, s: "step/leaves", db: -11, rate: 0.9 }, { t: 69.97, s: "land/dirt", db: -16 }, { t: T.bread, s: "error/fall", db: -16 }, { t: T.bread + 0.35, s: "sigh/person", db: -17, max: 0.6, pan: 0.3 }, fly(70.8, -15), { t: T.eat - 0.2, s: "pop/pluck", db: -13 }, { t: T.eat + 0.24, s: "apple/bite", db: -12 }, { t: T.eat + 0.74, s: "apple/bite", db: -12, rate: 0.9 }, { t: T.fed, s: "success/triad", db: -15 }, { t: T.fed + 0.05, s: "crowd/cheer", db: -24, max: 0.7 }, into(72.2, -11),
  // the learned ones quarrel; he was real
  long(73.0, -14), { t: 73.3, s: "error/double", db: -18 }, { t: T.argue, s: "knock/desk", db: -13, pan: -0.3 }, { t: 74.45, s: "error/double", db: -16, pan: 0.3 }, { t: 74.7, s: "knock/desk", db: -14, pan: -0.3 }, { t: 75.15, s: "knock/desk", db: -13, pan: -0.3 }, ...every(75.5, 76.4, 0.18, (t, i): Cue => ({ t, s: "step/grass", db: -18, pan: (i % 2 ? 1 : -1) * (0.4 + 0.5 * (t - 75.5)) })), long(75.6, -13), { t: T.real + 0.55, s: "note/tubular_bell", db: -14, max: 1.6 }, { t: T.real + 0.6, s: "shine/sweep", db: -17 },
  // a potato on his tomb; and nobody guards it
  ...steps(77.6, 78.2, 0.17, "step/grass", -14, 0.6, 0.3), fly(77.5, -15), { t: 78.5, s: "cloth/rustle", db: -18, max: 0.25 }, { t: 79.0, s: "knock/soft", db: -8 }, { t: 79.02, s: "note/glockenspiel", db: -16, max: 0.9 }, long(79.7, -15), { t: T.none, s: "wind/trees", db: -22, max: 1.3 }, { t: 80.72, s: "note/pizzicato", db: -13, rate: 0.7 }, { t: 81.1, s: "crow/caw", db: -21, pan: -0.5 }, into(81.35, -12), { t: 82.0, s: "pop/pluck", db: -15 }, { t: END - 0.36, s: "whoosh/heavy", db: -16, max: 0.34 },
];
const out = process.cwd() + "/out/kentang", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 15) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice as it is, with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/kentang/voice/voice.wav", "-af", "apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
