// Tong Niagara · SOUND: every effect on the second of its movement (film.ts), and a bed of water for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/tong_niagara/sound.ts --bundle --platform=node --format=esm --outfile=out/tong_niagara/sound.mjs && node out/tong_niagara/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { START, T } from "./film";

type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/lawn", db = -15, p0 = 0, p1 = 0) => every(a, b, d, (t, i) => ({ t, s, db, pan: p0 + ((p1 - p0) * (t - a)) / Math.max(0.1, b - a), rate: 0.94 + 0.05 * (i % 3) }));
const fly = (t: number, db = -14, s = "whoosh/soft"): Cue => ({ t, s, db }), drips = (a: number, b: number, d: number, db: number) => every(a, b, d, (t, i) => ({ t, s: i % 2 ? "drip/plink" : "drip/bloop", db, rate: 0.9 + 0.09 * (i % 4), pan: 0.3 * Math.sin(i * 2.3) }));
const BEDS: Bed[] = [
  { a: 0, b: 2.7, s: "stream/river", db: -11, rate: 0.62, up: 0.02, down: 0.5 }, { a: 0, b: 2.7, s: "rain/water", db: -15, rate: 0.6, up: 0.02, down: 0.5 },
  { a: 2.3, b: 18.7, s: "wind/trees", db: -25 }, { a: 11.4, b: 18.7, s: "forest/morning", db: -26 },
  { a: 18.4, b: 20.2, s: "stream/river", db: -11, rate: 0.7, up: 0.3, down: 0.2 }, { a: 20.0, b: 23.2, s: "wind/trees", db: -25 },
  { a: 22.9, b: 28.0, s: "stream/brook", db: -21, rate: 0.8 }, { a: 27.6, b: 31.8, s: "stream/river", db: -14, rate: 0.85, up: 0.8, down: 0.4 }, { a: 30.0, b: T.splash + 0.15, s: "rain/water", db: -13, rate: 0.6, up: 1.4, down: 0.12 }, { a: T.brink - 0.4, b: T.splash + 0.15, s: "stream/river", db: -10, rate: 0.55, up: 0.6, down: 0.12 },
  { a: T.splash + 0.05, b: 46.5, s: "underwater/deep", db: -20, up: 0.4, down: 0.4 },
  { a: 46.6, b: 54.1, s: "stream/river", db: -12, rate: 0.7, up: 0.7, down: 0.4 }, { a: 46.6, b: 54.1, s: "rain/water", db: -16, rate: 0.65, up: 0.7, down: 0.4 },
  { a: 53.8, b: 65.6, s: "stream/river", db: -23, rate: 0.62 }, { a: 65.4, b: 68.0, s: "wind/trees", db: -23 },
  { a: 67.6, b: 69.28, s: "stream/river", db: -13, rate: 0.62, up: 0.7, down: 0.02 }, { a: 67.9, b: 69.28, s: "rain/water", db: -16, rate: 0.6, up: 0.9, down: 0.02 },
];
const CUES: Cue[] = [
  // over the brink, in the first second
  { t: 0, s: "whoosh_big/deep", db: -9 }, { t: 0.1, s: "gasp/breath", db: -12, max: 0.5 }, { t: 0.5, s: "swing/creak", db: -14, rate: 0.7, max: 0.8 }, { t: 1.0, s: "fall/air", db: -12 }, { t: 1.75, s: "swing/creak", db: -15, rate: 0.6, max: 0.6 }, fly(2.2, -13),
  // the board: sums, age, plan
  { t: 2.45, s: "pencil/write", db: -14, max: 0.6, rate: 0.8 }, { t: T.sums - 0.05, s: "whoosh/plank", db: -11 }, { t: T.sums + 0.3, s: "swing/creak", db: -15, rate: 1.1, max: 0.5 }, { t: T.sums + 0.52, s: "knock/wood", db: -14 }, { t: 4.05, s: "cloth/rustle", db: -14, max: 0.4 }, { t: T.coin, s: "coin/drop", db: -8 }, { t: T.coin + 0.15, s: "note/pizzicato", db: -14, rate: 0.8 },
  { t: T.age - 0.05, s: "whoosh/plank", db: -11 }, { t: T.age + 0.5, s: "knock/wood", db: -15 }, { t: 5.75, s: "tap/finger", db: -11 }, { t: 6.3, s: "ui_pop/soft", db: -17 }, { t: T.note, s: "paper/rip", db: -11, max: 0.35 }, { t: T.note + 0.42, s: "flick/paper", db: -12 }, { t: T.note + 1.15, s: "slide/paper", db: -11 }, { t: T.note + 0.3, s: "note/xylophone", db: -14, rate: 0.8 },
  { t: T.plan - 0.05, s: "whoosh/plank", db: -11 }, { t: T.plan + 0.5, s: "knock/wood", db: -15 }, ...steps(8.45, 9.6, 0.16, "step/wood", -11, -0.3, 0.3), { t: 9.8, s: "tick/wood", db: -11 }, { t: 9.95, s: "note/glockenspiel", db: -15 }, ...[0, 0.2, 0.42].map((d, i): Cue => ({ t: T.dollars + d, s: "pencil/write", db: -10, max: 0.17, rate: 0.85 + 0.08 * i })), { t: T.dollars + 0.62, s: "cash_register/open", db: -13 },
  // the paper barrel, the anvil
  fly(11.1, -11, "whoosh/long"), ...steps(11.35, 12.4, 0.15, "step/lawn", -12), { t: T.ring, s: "paper/crumple", db: -8 }, { t: T.ring + 0.12, s: "swipe/paper", db: -8 }, { t: T.ring + 0.45, s: "note/pizzicato", db: -13 }, { t: 14.3, s: "paper/ball", db: -14, max: 0.5 }, fly(14.35, -12),
  { t: T.lift, s: "dumbbell/grab", db: -9 }, { t: T.lift + 0.1, s: "swing/creak", db: -15, rate: 0.6, max: 0.8 }, { t: T.drop, s: "swish/fast", db: -10 }, { t: T.clang, s: "anvil/strike", db: -5 }, { t: T.clang, s: "impact/deep", db: -8 }, { t: T.clang + 0.03, s: "land/wood", db: -8, rate: 0.7 }, { t: T.clang + 0.4, s: "floor/creak", db: -15 },
  // the cat
  { t: 17.0, s: "cat/meow", db: -14, max: 1.0 }, { t: T.catIn - 0.1, s: "jump/soft", db: -12 }, { t: T.catIn + 0.25, s: "land/soft", db: -11 }, fly(18.4, -11), { t: T.cat - 0.1, s: "fall/air", db: -8 }, { t: T.cat + 0.1, s: "cat/meow", db: -11, rate: 1.35, max: 0.8 }, { t: 19.9, s: "splash/big", db: -11, max: 0.6 },
  { t: 20.45, s: "cloth/flag", db: -10, max: 0.6, rate: 1.5 }, { t: 20.5, s: "splash/small", db: -12 }, { t: 20.95, s: "laugh/person", db: -19, max: 0.8, pan: -0.3 }, fly(21.1, -13), ...drips(21.2, 23.0, 0.37, -14), { t: T.face, s: "note/upright_bass", db: -12 }, { t: 21.95, s: "cat/hiss", db: -19, max: 0.6 },
  // the jetty: lid, wrench, pump, cork
  { t: T.turn - 0.35, s: "shine/air", db: -19 }, { t: 23.4, s: "swing/creak", db: -18, rate: 0.8, max: 1.0, pan: 0.2 }, { t: 23.75, s: "waves/sand", db: -21, max: 3.5 }, { t: T.lid, s: "land/wood", db: -6, rate: 0.85 }, { t: T.lid + 0.02, s: "cupboard/shut", db: -9 }, { t: T.bolt, s: "ratchet/wrench", db: -8, max: 0.6 }, { t: T.bolt + 0.35, s: "tick/metal", db: -10 },
  ...every(T.pump, T.pump + 1.0, 0.33, (t, i) => ({ t, s: "blow/puff", db: -8, rate: 0.85 + 0.06 * i, pan: 0.2 })), ...every(T.pump + 0.16, T.pump + 1.2, 0.33, (t, i) => ({ t, s: "toy/squeak", db: -19, rate: 0.7 + 0.05 * i, max: 0.15, pan: 0.2 })), { t: T.cork - 0.45, s: "hose/spray", db: -16, max: 0.45 }, { t: T.cork, s: "cork/bottle", db: -5 }, { t: T.cork + 0.08, s: "knock/hollow", db: -9 },
  // cut loose
  ...every(27.95, 28.35, 0.1, (t, i) => ({ t, s: "saw/wood", db: -16, rate: 1.3, max: 0.09, pan: 0.2 + 0.05 * i })), { t: T.rope, s: "whip/crack", db: -11 }, { t: T.rope + 0.05, s: "whoosh/rope", db: -11, max: 0.5 }, { t: T.rope + 0.45, s: "splash/small", db: -12, pan: 0.2 }, fly(29.2, -12, "whoosh/long"),
  ...[29.55, 30.0, 30.35, 30.65, 30.95, 31.2].map((t, i): Cue => ({ t, s: i % 2 ? "splash/small" : "splash/plunge", db: -11 + i * 0.6, rate: 0.7 + 0.05 * i, pan: 0.3 * Math.sin(i * 2) })), { t: 30.35, s: "land/wood", db: -8, rate: 0.7 }, { t: 30.95, s: "land/wood", db: -7, rate: 0.62 }, { t: 30.4, s: "rise/tension", db: -12, max: 1.35 },
  // the fall
  { t: T.brink, s: "whoosh_big/gust", db: -7 }, { t: T.brink + 0.15, s: "gasp/breath", db: -11, max: 0.6 }, { t: T.brink + 0.4, s: "fall/air", db: -8 }, { t: 32.7, s: "whoosh/deep", db: -9 }, { t: 33.1, s: "fall/air", db: -8, rate: 0.8 }, { t: T.splash, s: "splash/big", db: -3 }, { t: T.splash, s: "boom/deep", db: -5 }, { t: T.splash + 0.04, s: "splash/plunge", db: -6, rate: 0.6 },
  // under water: almost nothing to hear
  { t: T.splash + 0.3, s: "bubble/rise", db: -12, rate: 0.7 }, { t: 34.3, s: "straw/bubbles", db: -18, rate: 0.6 }, { t: 35.9, s: "bubble/rise", db: -22, rate: 0.8 }, { t: 36.5, s: "ui_pop/boop", db: -17 }, { t: T.upright, s: "whoosh/low", db: -12 }, ...[0.42, 0.95, 1.5].map((d, i): Cue => ({ t: T.upright + d, s: "swing/creak", db: -13 - 2 * i, rate: 0.55 + 0.08 * i, max: 0.45, pan: i % 2 ? 0.25 : -0.25 })), { t: 38.6, s: "note/music_box", db: -15 },
  { t: T.poke, s: "tap/finger", db: -9 }, ...[0.05, 0.4, 0.75].map((d, i): Cue => ({ t: T.poke + d, s: "note/music_box", db: -12 - i, rate: 1 + 0.12 * i })), fly(41.4, -14), { t: T.soft, s: "swell/air", db: -17, rate: 0.7, max: 2.4 }, { t: 42.1, s: "bubble/rise", db: -15, rate: 0.75 }, { t: 43.0, s: "note/soft_pluck", db: -16 },
  { t: T.rise, s: "bubble/rise", db: -9, rate: 0.9 }, { t: T.rise + 0.3, s: "straw/bubbles", db: -13, rate: 0.8 }, { t: T.rise + 0.2, s: "rise/air", db: -12, max: 1.9 }, { t: 46.35, s: "splash/plunge", db: -7 },
  // behind the curtain
  { t: T.cave, s: "splash/big", db: -6 }, { t: T.cave + 0.75, s: "splash/plunge", db: -9, rate: 0.7 }, fly(48.3, -13), ...[0, 0.42, 0.85, 1.2].map((d, i): Cue => ({ t: T.churn + d, s: i % 2 ? "whoosh/heavy" : "whoosh/spin", db: -9, rate: 0.85, pan: 0.5 * Math.sin(i * 2) })), ...[0.2, 0.7, 1.15].map((d, i): Cue => ({ t: T.churn + d, s: "land/wood", db: -10, rate: 0.7 + 0.05 * i })),
  { t: T.leak, s: "hose/spray", db: -9, max: 1.6 }, { t: T.leak + 0.4, s: "drink/pour", db: -12, max: 3.0 }, { t: 51.1, s: "gasp/breath", db: -13, max: 0.5 }, { t: 52.2, s: "drain/gurgle", db: -17, max: 1.2 }, { t: 53.35, s: "rise/tension", db: -12, max: 0.8 }, fly(53.6, -8, "whoosh/deep"),
  // out, on the rocks
  { t: 54.25, s: "splash/big", db: -7, pan: -0.3 }, { t: 54.35, s: "whoosh/spin", db: -10 }, { t: 55.17, s: "land/wood", db: -5, rate: 0.8 }, { t: 55.17, s: "splash/small", db: -9 }, { t: 55.38, s: "land/wood", db: -10, rate: 0.95 }, ...steps(54.8, 55.6, 0.17, "step/stone", -12, -0.7, -0.25), { t: T.wrench - 0.05, s: "ratchet/wrench", db: -7, max: 0.4, pan: -0.1 }, { t: T.open, s: "pop/pluck", db: -8 }, { t: T.open + 0.02, s: "splash/small", db: -13 }, { t: T.open + 0.5, s: "land/wood", db: -10, rate: 1.1, pan: 0.4 },
  { t: T.alive + 0.05, s: "applause/audience", db: -21, max: 2.0 }, ...[59.0, 59.3, 59.6, 59.9, 60.2].map((t): Cue => ({ t, s: "swish/flick", db: -17 })), { t: T.hop, s: "jump/soft", db: -13 }, { t: T.hop + 0.35, s: "step/puddle", db: -10 },
  // one coin, and the barrel is gone
  { t: 61.1, s: "cloth/rustle", db: -13, max: 0.35 }, { t: T.purse + 0.4, s: "coin/drop", db: -6 }, { t: T.purse + 0.55, s: "note/pizzicato", db: -13, rate: 0.75 }, { t: T.grab, s: "dumbbell/grab", db: -9, pan: 0.3 }, { t: T.grab + 0.15, s: "swing/creak", db: -12, rate: 0.8, max: 0.5, pan: 0.3 }, ...steps(T.runs, 64.0, 0.13, "step/stone", -10, 0.35, 0.95), { t: T.runs, s: "whoosh/cloth", db: -13, pan: 0.5 }, { t: 63.3, s: "note/xylophone", db: -16, rate: 0.8 }, fly(64.0, -15),
  { t: T.true, s: "ui_pop/soft", db: -16 }, fly(64.85, -12, "whoosh/low"), { t: T.coinC, s: "shine/glint", db: -14 },
  // the stone, and round again
  { t: 65.9, s: "note/felt_piano", db: -12, rate: 0.8 }, fly(66.0, -15), { t: 66.6, s: "note/felt_piano", db: -13, rate: 0.67 }, { t: 66.95, s: "cat/purr", db: -20, max: 1.2, pan: -0.3 }, fly(67.15, -12), { t: T.carved, s: "note/music_box", db: -13 }, { t: 67.7, s: "shine/air", db: -17 }, { t: 68.15, s: "swing/creak", db: -15, rate: 0.8, max: 0.5 }, { t: 68.3, s: "rise/tension", db: -14, max: 0.95 }, { t: 68.9, s: "splash/plunge", db: -11, rate: 0.7, max: 0.38 },
];
const out = process.cwd() + "/out/tong_niagara", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, file: f };
});
if (START.length !== 11) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
console.log(execFileSync("python3", ["audio/sound.py", "--plain", "--voice", "shorts/tong_niagara/voice/a.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav"], { encoding: "utf8" }));
