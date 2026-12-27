// Suara Krakatau · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/krakatau/sound.ts --bundle --platform=node --format=esm --outfile=out/krakatau/sound.mjs && node out/krakatau/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { END, START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/stone", db = -16, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }),
  /** the mountain, heard from the other side of the sea: a dull double thud, always the same one */ far = (t: number, db = -9, pan = -0.45): Cue[] => [{ t, s: "explosion/distant", db, rate: 0.9, pan }, { t: t + 0.05, s: "boom/deep", db: db - 6, rate: 0.85, pan }, { t: t + 0.34, s: "explosion/distant", db: db - 4, rate: 0.78, pan }],
  /** into an opening */ into = (t: number, db = -9): Cue => ({ t, s: "whoosh/deep", db });
const BEDS: Bed[] = [
  { a: 0, b: 7.6, s: "waves/pebbles", db: -25, up: 0.05, down: 0.4 }, { a: 0, b: 4.6, s: "wind/open", db: -30, up: 0.05 }, { a: T.sail - 0.2, b: 6.9, s: "steam_engine/chuff", db: -24, rate: 0.8, up: 0.5, down: 1.2 }, { a: 4.3, b: 7.6, s: "wind/open", db: -25 },
  { a: 7.3, b: 10.6, s: "forest/morning", db: -25, up: 0.3, down: 0.4 }, { a: 10.3, b: 16.6, s: "waves/sand", db: -23, up: 0.4, down: 0.8 }, { a: 11.0, b: 16.4, s: "wind/trees", db: -29 },
  { a: 16.4, b: 20.8, s: "space_hum/ship", db: -26 }, { a: 20.5, b: 29.5, s: "wind/mountain", db: -26 }, { a: 20.5, b: 24.4, s: "rumble/quake", db: -30, down: 1.5 }, { a: T.quake, b: 29.75, s: "rumble/quake", db: -17, up: 0.1, down: 0.3 },
  // a quiet morning, the blast, the wave
  { a: 29.4, b: T.boom - 0.06, s: "waves/sand", db: -23, up: 0.3, down: 0.12 }, { a: T.boom + 0.2, b: 37.5, s: "rumble/quake", db: -16, up: 0.3, down: 0.8 }, { a: T.boom + 0.6, b: 35.0, s: "fire/large", db: -21, up: 0.4, down: 1 }, { a: T.sink, b: 34.9, s: "water/sizzle", db: -22, up: 0.5, down: 0.8 }, { a: T.wave, b: 37.7, s: "waves/rocks", db: -13, rate: 0.62, up: 1.5, down: 0.6 }, { a: 35.0, b: 37.6, s: "stream/river", db: -15, rate: 0.7, up: 1.2, down: 0.5 },
  // the days after: next to nothing
  { a: 37.4, b: 40.6, s: "wind/open", db: -29, up: 0.8, down: 0.6 }, { a: 37.5, b: 40.5, s: "waves/pebbles", db: -33, rate: 0.8, up: 0.8, down: 0.6 },
  { a: 40.3, b: 46.1, s: "forest/morning", db: -26 }, { a: 40.3, b: 46.0, s: "stream/trickle", db: -31 }, { a: 45.9, b: 48.3, s: "space_hum/ship", db: -26 }, { a: 48.0, b: 50.9, s: "wind/open", db: -30 }, { a: 48.0, b: 50.9, s: "horse/trot", db: -27, rate: 0.9 }, { a: 50.0, b: 51.0, s: "clock/mechanical", db: -17, rate: 1.7, up: 0.1, down: 0.2 },
  // he hears it; then nobody hears it any more
  { a: 50.8, b: 53.4, s: "waves/sand", db: -24, up: 0.3, down: 0.7 }, { a: 53.0, b: 55.4, s: "wind/trees", db: -33 }, { a: 55.2, b: 58.5, s: "space_hum/ship", db: -25 },
  { a: 58.2, b: 62.8, s: "clock/mechanical", db: -24, up: 0.4, down: 0.3 }, { a: 58.2, b: 62.8, s: "room_tone/quiet", db: -28 }, { a: 62.6, b: 66.3, s: "waves/sand", db: -23, up: 0.4 }, { a: T.grow - 0.1, b: 66.2, s: "rumble/quake", db: -18, up: 0.4, down: 0.5 }, { a: 66.0, b: END, s: "waves/pebbles", db: -25, up: 0.5, down: 0.05 }, { a: 66.0, b: END, s: "wind/open", db: -30, down: 0.05 },
];
const CUES: Cue[] = [
  // the guns that are not there; he sends his ship
  ...far(0.06, -7), { t: 0.42, s: "jump/soft", db: -15 }, { t: 0.62, s: "land/concrete", db: -16 }, { t: 1.32, s: "cloth/rustle", db: -14, max: 0.3 }, { t: 1.4, s: "whoosh/fast", db: -17, pan: 0.2 }, fly(1.65, -13), { t: T.sail + 0.12, s: "ship_horn/blast", db: -13, rate: 1.12, max: 1.1, pan: 0.3 }, ...steps(2.0, 2.9, 0.15, "step/stone", -14, 0.1, 0.8), { t: 2.35, s: "splash/big", db: -17, rate: 0.8, pan: 0.2 }, fly(2.5, -12, "whoosh/long"),
  { t: 3.0, s: "slide/panel", db: -12, rate: 1.2, max: 0.18 }, { t: 3.22, s: "lock/latch", db: -13 }, { t: 3.32, s: "shine/glint", db: -17 }, fly(4.3, -8, "whoosh/long"), { t: 4.9, s: "swing/creak", db: -17, rate: 0.7, max: 0.8, pan: -0.3 }, { t: T.toss - 0.04, s: "whoosh/heavy", db: -12, max: 0.5 }, { t: T.splash, s: "splash/big", db: -13, rate: 0.9, pan: 0.3 }, { t: T.splash + 0.3, s: "drip/bloop", db: -16, pan: 0.3 }, fly(5.8, -11, "whoosh/long"), into(6.7, -12), { t: 7.42, s: "whoosh/pipe", db: -15, rate: 0.7 },
  // the fort: who is shooting at us?
  ...far(T.boom1 - 0.08, -10), { t: T.boom1 + 0.1, s: "jump/soft", db: -14 }, { t: 8.05, s: "gasp/breath", db: -19, max: 0.4 }, fly(7.85, -13), ...steps(8.08, 8.95, 0.14, "step/gravel", -14, 0.5, 0.1), { t: 8.62, s: "swing/creak", db: -15, rate: 1.2, max: 0.3, pan: -0.4 }, { t: T.bucket - 0.06, s: "knock/wood", db: -7, rate: 0.75, pan: -0.4 }, { t: T.bucket + 0.06, s: "knock/hollow", db: -12, rate: 0.8, pan: -0.4 }, { t: 9.32, s: "slide/panel", db: -12, rate: 1.3, max: 0.16 }, { t: 9.5, s: "lock/latch", db: -14 }, into(9.75), { t: 10.35, s: "shine/glint", db: -15 },
  // the policeman hears it too; they look for the gunner
  fly(10.85, -12, "whoosh/long"), ...far(T.boom2 - 0.08, -9), { t: T.boom2 + 0.06, s: "jump/soft", db: -14 }, { t: 12.4, s: "leather/grab", db: -18 }, ...steps(13.22, 14.0, 0.15, "step/gravel", -14, 0, 0.3), fly(13.2, -12, "whoosh/long"), { t: 13.95, s: "swing/creak", db: -14, rate: 1.2, max: 0.3, pan: -0.4 }, { t: 14.3, s: "knock/wood", db: -12, rate: 0.7, pan: 0.35 }, { t: 14.75, s: "rain/leaves", db: -18, max: 0.5, pan: 0.5 }, { t: 14.95, s: "knock/wood", db: -14, rate: 0.8, pan: 0.35 }, fly(15.0, -14), { t: 15.5, s: "cloth/rustle", db: -14, max: 0.3 }, { t: 15.6, s: "error/fall", db: -17 }, into(15.95),
  // that was Krakatau: the ring runs out, the way is laid dash by dash
  fly(16.95, -9, "whoosh/long"), { t: 17.35, s: "boom/deep", db: -8 }, { t: 17.4, s: "swell/air", db: -13, max: 1.6 }, fly(18.1, -13), ...every(T.way + 0.03, T.way + 1.14, 1.15 / 17, (t, i): Cue => ({ t, s: "ui_pop/step", db: -16, rate: 0.8 + 0.045 * i, pan: 0.3 - 0.045 * i })), { t: 19.85, s: "note/glockenspiel", db: -15, pan: -0.4 }, into(19.8), { t: 20.35, s: "fire/whoosh", db: -13, max: 0.8 },
  // the picnic
  fly(21.05, -12, "whoosh/long"), { t: 21.9, s: "laugh/crowd", db: -21, max: 1.6 }, { t: 22.55, s: "glass/cheers", db: -14, pan: 0.2 }, { t: 22.9, s: "apple/bite", db: -18, pan: 0.2 }, fly(23.5, -10, "whoosh/long"), ...every(24.3, 25.7, 0.115, (t, i): Cue => ({ t, s: "step/gravel", db: -19 - (i % 3), rate: 0.9 + 0.06 * (i % 4), max: 0.3, pan: 0.5 * Math.sin(i * 1.9) })), { t: 24.75, s: "ship_horn/blast", db: -18, rate: 1.35, max: 0.9, pan: 0.5 }, fly(25.6, -11, "whoosh/long"), { t: 26.25, s: "crowd/cheer", db: -24, max: 1.2, pan: -0.3 }, { t: 27.2, s: "camera/shutter", db: -11, pan: 0.4 }, fly(27.35, -12, "whoosh/long"),
  { t: T.quake - 0.2, s: "jump/soft", db: -15 }, { t: T.quake, s: "impact/deep", db: -11 }, ...every(T.quake + 0.06, 29.6, 0.075, (t, i): Cue => ({ t, s: "glass/clink", db: -19 + 0.7 * i, rate: 1.15 + 0.04 * (i % 3), max: 0.12 })), { t: 28.98, s: "gasp/breath", db: -20, max: 0.4 }, into(28.75), { t: 29.42, s: "drip/bloop", db: -12, rate: 0.7 },
  // the blast
  { t: 30.1, s: "chirp/robin", db: -25, max: 0.9, pan: 0.5 }, fly(30.65, -15), { t: T.boom - 0.42, s: "reverse_swell/dark", db: -13, max: 0.42 }, { t: T.boom, s: "explosion/huge", db: -2 }, { t: T.boom, s: "sub_drop/long", db: -7 }, { t: T.boom + 0.02, s: "boom/heavy", db: -6 }, { t: T.boom + 0.68, s: "whoosh_big/gust", db: -8 }, { t: T.boom + 0.72, s: "explosion/near", db: -9 }, { t: 32.2, s: "thunder/crack", db: -11, pan: -0.2 }, { t: 32.55, s: "explosion/far", db: -12, pan: 0.3 }, fly(32.3, -9, "whoosh/long"), { t: 33.0, s: "impact/deep", db: -11 }, { t: 33.05, s: "explosion/big", db: -13, rate: 0.75 }, { t: 33.1, s: "thunder/crack", db: -13, pan: 0.3 },
  ...every(33.05, 34.2, 0.23, (t, i): Cue => ({ t, s: i % 2 ? "splash/plunge" : "break/rock", db: -14 - 0.5 * i, rate: 0.6 + 0.05 * (i % 3), pan: 0.4 * Math.sin(i * 2) })), { t: 34.0, s: "suck/in", db: -9, rate: 0.5 }, fly(34.6, -9, "whoosh/long"),
  // the wave: only water
  { t: 35.0, s: "whoosh_big/swell", db: -10 }, { t: 36.1, s: "whoosh_big/deep", db: -8 }, ...every(36.35, 37.1, 0.15, (t, i): Cue => ({ t, s: "splash/big", db: -12 - 0.4 * i, rate: 0.55 + 0.06 * (i % 3), pan: 0.6 * Math.sin(i * 2.2) })), ...every(36.72, 37.0, 0.09, (t, i): Cue => ({ t, s: "break/crate", db: -12, rate: 0.6 + 0.08 * i, max: 0.5, pan: -0.4 + 0.25 * i })), { t: 36.75, s: "boom/heavy", db: -11 }, into(36.85, -11),
  { t: 38.75, s: "swing/creak", db: -23, rate: 0.6, max: 0.9, pan: -0.3 }, { t: 39.75, s: "drip/plink", db: -23, rate: 0.7 }, into(39.55, -16),
  // a stone
  { t: 40.55, s: "tock/wood", db: -17 }, fly(40.75, -15), { t: 41.55, s: "tock/wood", db: -18, rate: 0.85 }, { t: 42.35, s: "note/pizzicato", db: -14, rate: 1.2 }, { t: 42.5, s: "note/pizzicato", db: -14, rate: 1.5 }, fly(42.75, -13, "whoosh/long"), { t: 43.8, s: "cloth/rustle", db: -15, max: 0.3 }, { t: T.stone - 0.05, s: "whoosh/fast", db: -10 }, { t: T.plop, s: "water/plop", db: -7 }, { t: T.plop + 0.03, s: "splash/small", db: -10 }, ...[0.35, 0.62, 0.86].map((d, i): Cue => ({ t: T.plop + d, s: "drip/bloop", db: -14 - 2 * i, rate: 0.95 - 0.12 * i })), into(45.45),
  { t: T.ring, s: "boom/deep", db: -7 }, { t: T.ring + 0.05, s: "swell/air", db: -11, max: 1.6 }, fly(46.55, -12, "whoosh/long"), into(47.3, -13),
  // the shop, and its clock
  { t: 48.55, s: "bell/shop", db: -17 }, fly(48.4, -14), { t: T.glass - 0.12, s: "explosion/far", db: -10, pan: -0.3 }, { t: T.glass, s: "glass/break", db: -4 }, { t: T.glass + 0.03, s: "break/glass", db: -7, rate: 0.85 }, { t: T.glass + 0.05, s: "jump/soft", db: -14 }, { t: T.glass + 0.14, s: "gasp/breath", db: -19, max: 0.4, pan: 0.3 }, ...every(T.glass + 0.3, T.glass + 0.95, 0.09, (t, i): Cue => ({ t, s: "glass/clink", db: -17 - 0.8 * i, rate: 1.3 + 0.12 * (i % 4), max: 0.25, pan: 0.6 * Math.sin(i * 2.1) })), fly(49.6, -12, "whoosh/long"), ...every(T.clock, 50.95, 0.075, (t, i): Cue => ({ t, s: i % 2 ? "tock/wood" : "tick/wood", db: -14 })), into(50.4, -10), { t: 50.95, s: "bell/desk", db: -15, max: 0.6 },
  // four hours later; and then nothing for the ear
  { t: 51.15, s: "drink/pour", db: -22, rate: 1.4, max: 0.3 }, ...far(T.boom3 - 0.08, -9, 0.45), { t: T.boom3 + 0.08, s: "jump/soft", db: -13 }, { t: T.boom3 + 0.1, s: "water/plop", db: -15, rate: 1.4 }, { t: 52.15, s: "leather/grab", db: -18 }, fly(53.1, -14), { t: 53.6, s: "cloth/flag", db: -20, max: 0.9 }, { t: 54.38, s: "cloth/rustle", db: -14, max: 0.3 }, { t: 54.45, s: "error/fall", db: -18 }, into(54.7),
  // round, and round, and round
  fly(55.7, -10, "whoosh/long"), ...Array.from({ length: 7 }, (_, i): Cue => ({ t: T.round + (i + 0.1) / 2.45, s: "whoosh_big/swell", db: -11 - 0.9 * i, rate: 1.5, max: 0.45, pan: i % 2 ? 0.6 : -0.6 })), into(57.6),
  // the needle
  fly(58.8, -13), fly(59.7, -14), { t: T.needle - 0.05, s: "whoosh/airy", db: -14, max: 0.4 }, { t: T.needle, s: "pencil/write", db: -5, rate: 1.5, max: 0.35 }, { t: T.needle + 0.02, s: "pluck/kalimba", db: -10 }, { t: T.needle + 0.38, s: "pencil/write", db: -9, rate: 1.1, max: 0.6 }, { t: T.needle + 0.18, s: "gasp/breath", db: -19, max: 0.4, pan: -0.3 }, fly(61.0, -14), { t: 61.4, s: "tap/glass", db: -15, pan: -0.2 }, { t: 61.56, s: "tap/glass", db: -15, pan: -0.2 }, { t: 61.85, s: "error/fall", db: -18 }, into(62.05),
  // the young mountain
  fly(63.4, -13, "whoosh/long"), { t: T.grow, s: "splash/big", db: -14, rate: 0.7 }, { t: T.grow + 0.05, s: "impact/deep", db: -13 }, ...every(T.grow + 0.2, 65.6, 0.19, (t, i): Cue => ({ t, s: i % 2 ? "break/rock" : "splash/plunge", db: -14, rate: 0.6 + 0.05 * (i % 3), max: 0.6, pan: 0.4 * Math.sin(i * 2) })), { t: 65.35, s: "whoosh_big/jet", db: -12, max: 1.0 }, fly(64.75, -13), into(65.5, -8),
  // the harbour: there it is again
  fly(66.85, -10, "whoosh/long"), { t: 67.6, s: "swing/creak", db: -19, rate: 0.7, max: 0.8, pan: 0.3 }, fly(68.35, -13), ...far(END - 1.0, -9),
];
const out = process.cwd() + "/out/krakatau", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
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
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/krakatau/voice/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
