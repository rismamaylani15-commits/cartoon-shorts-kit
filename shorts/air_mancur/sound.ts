// Air mancur · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/air_mancur/sound.ts --bundle --platform=node --format=esm --outfile=out/air_mancur/sound.mjs && node out/air_mancur/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/gravel", db = -16, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }),
  /** the brass whistle: low and round, not a referee's */ whistle = (t: number, db = -8, rate = 0.72, pan = 0): Cue => ({ t, s: "whistle/referee", db, rate, pan }),
  /** a key on an old valve, d s of turning */ key = (t: number, d = 0.4, db = -11, pan = 0): Cue[] => [{ t, s: "swing/creak", db, rate: 1.05, max: d, pan }, { t: t + 0.04, s: "ratchet/wrench", db: db - 4, rate: 0.62, max: d, pan }],
  /** a jet comes up */ gush = (t: number, db = -11, pan = 0): Cue[] => [{ t, s: "hose/spray", db, rate: 0.8, max: 1.1, pan }, { t: t + 0.03, s: "whoosh/long", db: db - 2, pan }],
  /** the water stays away */ die = (t: number, db = -15): Cue[] => [{ t, s: "power_down/fall", db, max: 1.0 }, { t: t + 0.5, s: "drain/gurgle", db: db - 1, rate: 0.9, max: 0.9 }];
/** splash of fountains from a to b */
const jets = (a: number, b: number, db: number, up = 0.9, down = 2.0): Bed[] => [{ a, b, s: "rain/water", db, up, down }, { a, b, s: "stream/river", db: db - 3, rate: 1.2, up, down }];
const BEDS: Bed[] = [
  { a: 0, b: 15.0, s: "forest/morning", db: -27, up: 0.05 }, ...jets(T.open + 0.1, 7.9, -21, 1.2, 2.4), ...jets(T.all + 0.1, 12.2, -20, 0.8, 2.2),
  { a: 11.9, b: 29.4, s: "wind/trees", db: -28 }, ...jets(T.front + 0.1, 22.9, -24, 0.9, 1.4), { a: 26.9, b: 29.6, s: "waves/sand", db: -23, up: 0.4, down: 0.3 },
  { a: 29.35, b: 31.6, s: "underwater/deep", db: -17, up: 0.35, down: 0.35 }, { a: 29.5, b: 31.5, s: "stream/river", db: -19, up: 0.3, down: 0.3 },
  { a: 31.2, b: 34.3, s: "stream/trickle", db: -21, up: 0.2, down: 0.3 }, { a: 31.2, b: 34.2, s: "drone/dark", db: -29 }, { a: 34.0, b: 42.6, s: "forest/morning", db: -28 }, ...jets(T.burst + 0.1, 39.6, -20, 0.4, 0.9),
  { a: 42.3, b: 48.6, s: "stream/river", db: -19, up: 0.3, down: 0.4 }, { a: 43.3, b: 48.4, s: "factory/workshop", db: -23, rate: 0.8, up: 0.8, down: 0.3 }, { a: T.bang, b: 48.3, s: "factory/workshop", db: -19, rate: 0.95, up: 0.15, down: 0.5 },
  { a: 48.2, b: 55.5, s: "forest/morning", db: -28 }, ...jets(T.again + 0.2, 53.0, -20, 0.8, 2.6),
  { a: 55.1, b: 62.7, s: "wind/open", db: -23 }, { a: T.boom, b: 61.0, s: "rumble/quake", db: -24, up: 0.1, down: 1.8 }, { a: 62.3, b: 69.3, s: "forest/morning", db: -26, down: 0.05 }, ...jets(T.small + 0.1, 67.6, -25, 0.6, 1.0),
];
const CUES: Cue[] = [
  // he blows, the fountain climbs; the king comes, passes, it dies behind him
  { t: 0.02, s: "rise/breath", db: -15, max: 0.3 }, whistle(T.blow[0], -6), { t: 1.02, s: "note/pizzicato", db: -15 }, ...gush(T.open, -8, 0.2), { t: T.open + 0.15, s: "splash/big", db: -14, pan: 0.2 }, { t: 2.85, s: "splash/big", db: -14, rate: 0.85, pan: 0.2 }, fly(1.65, -14),
  { t: 3.45, s: "note/harp", db: -16 }, ...steps(3.6, 6.2, 0.3, "step/gravel", -16, -0.1, -0.5), ...every(3.75, 6.2, 0.6, (t) => ({ t, s: "knock/wood", db: -20, rate: 1.3, pan: -0.3 })), { t: 4.6, s: "cloth/rustle", db: -18, max: 0.4, pan: -0.2 },
  ...key(T.off - 0.3, 0.35, -17, 0.3), ...die(T.off + 0.25, -13), { t: 7.45, s: "splash/small", db: -15 }, { t: 7.72, s: "drip/plink", db: -14 }, fly(7.15, -13, "whoosh/long"),
  // all of them; then not enough
  ...gush(T.all, -9), { t: T.all + 0.05, s: "swell/air", db: -14, max: 1.4 }, ...every(T.all + 0.15, 9.35, 0.13, (t, i) => ({ t, s: i % 2 ? "splash/small" : "ui_pop/soft", db: -17, rate: 0.85 + 0.06 * (i % 5), pan: 0.7 * Math.sin(i * 1.7) })), ...die(T.sag, -11), { t: 10.62, s: "note/upright_bass", db: -13 }, { t: 11.0, s: "note/upright_bass", db: -13, rate: 0.84 },
  // behind the hedge
  fly(11.35, -11, "whoosh/long"), { t: 12.45, s: "rain/leaves", db: -16, max: 0.7 }, fly(12.6, -14), { t: 13.5, s: "tap/fingertip", db: -17 }, { t: 13.72, s: "tap/fingertip", db: -17 }, { t: 14.25, s: "gasp/breath", db: -21, max: 0.5 },
  whistle(T.blow1[0], -13, 0.78, -0.4), { t: T.blow1[0] + 0.05, s: "leather/grab", db: -15 }, ...key(T.turn1, 0.62, -8, 0.1), ...gush(T.front, -11, -0.3), fly(15.95, -13), { t: 16.55, s: "splash/big", db: -15, pan: -0.3 }, fly(16.9, -13),
  whistle(T.blow2[0], -13, 0.86, -0.5), ...key(T.turn2 - 0.05, 0.55, -8, 0.2), { t: T.back, s: "hose/spray", db: -17, rate: 0.7, max: 0.3, pan: 0.4 }, ...die(T.back + 0.05, -14), fly(18.75, -12, "whoosh/long"), { t: 19.55, s: "rain/leaves", db: -19, max: 0.6 },
  // the guests
  { t: 19.95, s: "applause/audience", db: -18, max: 1.5 }, { t: 20.1, s: "note/harp", db: -15, rate: 1.12 }, { t: 20.45, s: "jump/soft", db: -14 }, { t: 20.86, s: "land/dirt", db: -12 }, fly(22.55, -11, "whoosh/long"), fly(23.35, -14),
  { t: T.plink[0], s: "drip/plink", db: -8, rate: 0.9 }, { t: T.plink[1], s: "drip/plink", db: -9, rate: 0.75 }, { t: 24.75, s: "note/pizzicato", db: -15, rate: 0.75 }, fly(24.95, -14),
  { t: 25.55, s: "straw/bubbles", db: -13, rate: 0.7, max: 0.55 }, { t: T.squirt - 0.3, s: "pop/bubble", db: -11 }, { t: T.squirt - 0.14, s: "pop/bubble", db: -10, rate: 1.2 }, { t: T.squirt, s: "hose/spray", db: -5, rate: 1.15, max: 0.55 }, { t: T.squirt + 0.05, s: "splash/small", db: -6 }, { t: T.squirt + 0.12, s: "hit/slap", db: -13, rate: 0.8 }, { t: 26.62, s: "drip/bloop", db: -13 },
  // up to the reservoir, into the whirl, down the pipe
  fly(26.6, -8, "whoosh/deep"), fly(27.35, -13), { t: T.whirl - 0.2, s: "drain/gurgle", db: -9, rate: 0.85, max: 1.6 }, { t: 28.9, s: "suck/in", db: -11, rate: 0.75 }, fly(28.95, -9, "whoosh/deep"), { t: 29.72, s: "splash/plunge", db: -7, rate: 0.7 }, { t: 29.95, s: "whoosh/pipe", db: -10, rate: 0.7 }, ...every(30.0, 31.1, 0.18, (t, i) => ({ t, s: "pop/bubble", db: -17, rate: 0.7 + 0.08 * (i % 4), pan: 0.5 * Math.sin(i * 2) })), { t: 30.55, s: "whoosh/pipe", db: -12, rate: 0.85 }, { t: 31.15, s: "splash/big", db: -12 },
  // the bucket: higher, harder
  ...T.lift.flatMap((t, i): Cue[] => [{ t, s: "swing/creak", db: -13, rate: 1.1 + 0.1 * i, max: 0.26, pan: -0.3 }, { t: t + 0.03, s: "hose/spray", db: -15 + 2.5 * i, rate: 0.85 + 0.15 * i, max: 0.42, pan: 0.3 }, { t: t + 0.05, s: "ui_pop/step", db: -17, rate: 1 + 0.12 * i }]), { t: T.wet, s: "hose/spray", db: -6, rate: 1.25, max: 0.75, pan: 0.3 }, { t: T.wet, s: "splash/small", db: -6, pan: 0.3 }, { t: T.wet + 0.1, s: "hit/slap", db: -13, pan: 0.3 }, { t: 33.1, s: "drip/bloop", db: -14, pan: 0.3 }, fly(33.35, -9, "whoosh/deep"),
  // the narrow mouth
  { t: 34.2, s: "metal/drop", db: -20, rate: 1.4, max: 0.25 }, { t: 35.05, s: "drip/bubble", db: -13 }, { t: 35.3, s: "ui_pop/blip", db: -16 }, { t: 34.95, s: "pot/boil", db: -15, rate: 0.8, max: 1.0 }, { t: 35.1, s: "rise/tension", db: -16, rate: 3.2 }, { t: T.burst, s: "cork/pop", db: -7, rate: 0.7 }, { t: T.burst, s: "hose/spray", db: -5, rate: 0.75, max: 1.3 }, { t: T.burst + 0.02, s: "whoosh_big/jet", db: -8, max: 1.5 }, { t: T.burst + 0.02, s: "boom/deep", db: -12 }, fly(36.2, -11, "whoosh/long"),
  ...every(T.floors, T.floors + 8 * 0.185 + 0.01, 0.185, (t, i): Cue => ({ t: t + 0.02, s: "land/wood", db: -13, rate: 0.72 + 0.045 * i, pan: -0.3 })), ...every(T.floors, T.floors + 8 * 0.185 + 0.01, 0.185, (t, i): Cue => ({ t: t + 0.02, s: "note/xylophone", db: -17, rate: 0.75 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14][i] / 12), max: 0.4, pan: -0.3 })), { t: 38.42, s: "sparkle/burst", db: -17 },
  // empty in no time; the king has an idea
  fly(38.75, -8, "whoosh/deep"), fly(39.55, -13), { t: T.empty, s: "drain/gurgle", db: -10, rate: 1.1, max: 1.5 }, { t: T.empty + 1.2, s: "land/wood", db: -11, rate: 0.8 }, { t: T.empty + 1.2, s: "land/dirt", db: -14, rate: 0.75 }, { t: T.empty + 1.42, s: "swing/creak", db: -15, max: 0.4 }, { t: 41.15, s: "error/fall", db: -18 }, ...[0, 0.11, 0.22].map((d, i): Cue => ({ t: T.glass - 0.32 + d, s: "slide/panel", db: -12, rate: 1.3 + 0.15 * i, max: 0.1 })), { t: T.glass + 0.03, s: "lock/latch", db: -12 }, { t: T.glass + 0.12, s: "shine/glint", db: -14 }, fly(41.55, -9, "whoosh/deep"),
  // fourteen wheels fall into the river
  ...every(T.drop, T.drop + 13 * 0.112 + 0.01, 0.112, (t, i): Cue => ({ t, s: i % 2 ? "land/heavy" : "splash/big", db: -12 - 0.35 * i, rate: 0.72 + 0.03 * (i % 4), max: 0.9, pan: -0.5 + 0.075 * i })), ...every(T.drop + 0.05, T.drop + 1.5, 0.224, (t, i): Cue => ({ t, s: "break/crate", db: -16, rate: 0.7 + 0.05 * i, max: 0.4 })), { t: T.drop, s: "boom/heavy", db: -12 }, fly(43.25, -12, "whoosh/long"),
  ...every(43.9, 46.6, 0.42, (t, i): Cue => ({ t, s: i % 2 ? "knock/wood" : "swing/creak", db: -15, rate: i % 2 ? 0.65 : 0.7, max: 0.4, pan: 0.3 * Math.sin(i * 2) })), ...[0, 1, 2, 3, 4].flatMap((j): Cue[] => [{ t: T.beat + 0.34 * j, s: "kick/deep", db: -12, rate: 0.9 }, { t: T.beat + 0.34 * j + 0.05, s: "suck/in", db: -16, rate: 0.8, max: 0.3 }]), fly(45.05, -11, "whoosh/long"), fly(46.05, -13),
  ...Array.from({ length: 6 }, (_, i) => T.bang + 0.27 * i).flatMap((t, i): Cue[] => [{ t, s: "hit/metal", db: -12 - 0.8 * i, rate: 0.6 + 0.05 * (i % 2), max: 0.35 }, { t, s: "land/heavy", db: -13 - i, rate: 0.75, max: 0.5 }]), { t: T.bang + 0.05, s: "swing/creak", db: -13, rate: 0.55, max: 1.2 }, { t: T.drip, s: "drip/bloop", db: -10, rate: 0.8 }, fly(47.7, -9, "whoosh/deep"), { t: 48.5, s: "water/plop", db: -9 },
  // all of them again, and the hourglass
  ...gush(T.again, -8), { t: T.again + 0.1, s: "swell/air", db: -13, max: 1.5 }, ...every(T.again + 0.2, 49.7, 0.12, (t, i) => ({ t, s: i % 2 ? "splash/small" : "ui_pop/soft", db: -17, rate: 0.85 + 0.06 * (i % 5), pan: 0.7 * Math.sin(i * 1.7) })), fly(49.95, -9, "whoosh/deep"),
  { t: T.sand - 0.12, s: "swish/soft", db: -13 }, { t: T.sand, s: "knock/wood", db: -10, rate: 1.1 }, { t: T.sand + 0.05, s: "rain/leaves", db: -15, rate: 1.4, max: 1.7 }, ...every(T.sand + 0.25, T.sand + 1.7, 0.29, (t, i) => ({ t, s: i % 2 ? "tock/wood" : "tick/wood", db: -14 })), ...die(51.45, -12), { t: 52.32, s: "bell/desk", db: -14, max: 0.6 }, fly(52.3, -14),
  // the map
  { t: T.map - 0.08, s: "page/turn", db: -11, max: 0.6 }, { t: T.map + 0.3, s: "cloth/rustle", db: -16, max: 0.3 }, { t: T.line, s: "pencil/write", db: -8, rate: 0.85, max: 1.0 }, { t: T.line + 0.98, s: "tap/finger", db: -12 }, fly(54.45, -9, "whoosh/deep"),
  // the canal, and the war
  ...every(55.6, 58.0, 0.17, (t, i): Cue => ({ t: t + 0.03 * Math.sin(i * 3), s: i % 3 ? "land/dirt" : "step/gravel", db: -16 - (i % 2) * 2, rate: 0.8 + 0.07 * (i % 4), max: 0.3, pan: 0.6 * Math.sin(i * 1.9) })), ...[55.8, 56.4, 57.1].map((t, i): Cue => ({ t, s: "hammer/nail", db: -17, max: 0.25, pan: i % 2 ? 0.4 : -0.5 })), fly(56.05, -12, "whoosh/long"), { t: 57.32, s: "note/upright_bass", db: -12, rate: 0.8 },
  { t: T.boom - 0.62, s: "fall/air", db: -10, rate: 1.7, max: 0.6 }, { t: 57.85, s: "explosion/far", db: -14, pan: -0.5 }, { t: T.boom, s: "explosion/big", db: -5 }, { t: T.boom + 0.02, s: "boom/heavy", db: -11 }, { t: 58.75, s: "explosion/near", db: -10, pan: 0.5 }, ...every(T.flee, T.flee + 1.3, 0.075, (t, i): Cue => ({ t, s: "land/dirt", db: -14 - 0.35 * i, rate: 1.0 + 0.07 * (i % 5), max: 0.22, pan: 0.7 * Math.sin(i * 2.3) })), ...[58.55, 58.8, 59.05].map((t, i): Cue => ({ t, s: "land/wood", db: -14, rate: 0.8 + 0.1 * i, pan: 0.5 * (i - 1) })), { t: 59.3, s: "explosion/distant", db: -17, pan: -0.4 },
  { t: T.alone + 0.1, s: "note/felt_piano", db: -13 }, { t: T.alone + 0.5, s: "note/felt_piano", db: -13, rate: 0.84 }, { t: T.alone + 0.95, s: "note/felt_piano", db: -13, rate: 0.75 }, { t: T.pull - 0.1, s: "cloth/rustle", db: -12, max: 0.35 }, { t: T.pull + 0.2, s: "shine/glint", db: -13 }, fly(61.7, -9, "whoosh/deep"),
  // today, by hand; and round again
  { t: 63.02, s: "camera/shutter", db: -11, pan: -0.4 }, ...key(T.now, 1.25, -9, 0.2), { t: 64.02, s: "camera/shutter", db: -13, pan: -0.4 }, ...gush(T.small, -11, -0.2), fly(64.85, -12, "whoosh/long"), { t: 65.35, s: "rain/leaves", db: -18, max: 0.6 }, { t: 65.75, s: "note/harp", db: -16 }, fly(66.55, -12, "whoosh/long"),
  ...steps(67.3, 69.0, 0.34, "step/gravel", -18, 0.1, 0.1), { t: 68.5, s: "cloth/rustle", db: -15, max: 0.3, pan: -0.3 }, { t: 68.85, s: "leather/grab", db: -17, pan: -0.3 },
];
const out = process.cwd() + "/out/air_mancur", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 8) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/air_mancur/voice/a.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
