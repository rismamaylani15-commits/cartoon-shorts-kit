// Batu Petir · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: a whoosh ONLY where the scene changes (`into`), always whoosh/soft; effects quiet; no sound that is like a voice. From T.hening to the shut gate there is no effect at all.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
const lari = (a: number, b: number, d: number, db: number, s = "step/grass"): Cue[] => every(a, b, d, (t, i) => ({ t, s, db: db - (i % 2), rate: 0.95 + 0.08 * (i % 3), max: 0.3 }));
/** T, START, END come from film.ts */
export const cuesOf = (T: Waktu, START: number[], END: number, KETUK: number[]): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.2, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more });
  const BEDS: Bed[] = [
    bed(0, S1, "BIRD", -33), bed(S1, S2, "wind/gale", -27), bed(S1, S2, "RAIN", -31), bed(S2, S5, "BIRD", -33), bed(S5, T.hening - 0.3, "wind/trees", -33), bed(S6 + 1.8, S7, "BIRD", -36), bed(S7, S9, "BIRD", -34), bed(S9, T.terang + 0.2, "RAIN", -22), bed(T.terang + 0.4, S10, "BIRD", -32), bed(S10, S12, "night/crickets", -33), bed(S12, END, "BIRD", -36),
  ];
  const CUES: Cue[] = [
    // the fist in the glass
    { t: 0.06, s: "DRIP", db: -13 }, { t: 0.78, s: "DRIP", db: -15, rate: 1.2 }, ...every(T.geser, T.geser + 0.36, 0.18, (t, i): Cue => ({ t, s: "GLASS", db: -20, rate: 1 + 0.1 * i, max: 0.3 })), { t: T.masuk - 0.05, s: "SPLASH", db: -13, max: 0.5 }, { t: 4.66, s: "SPLASH", db: -15, max: 0.5, rate: 1.1 }, into(S1),
    // the bolt
    { t: T.guruh, s: "ROLL", db: -15, max: 1.4 }, { t: T.petir, s: "THUNDER", db: -3, max: 3.2 }, { t: T.petir + 0.02, s: "impact/deep", db: -7, max: 1.2 }, ...lari(7.45, 8.25, 0.22, -14), { t: T.batu, s: "note/kalimba", db: -13, rate: 0.75 }, { t: T.kepal, s: "note/kalimba", db: -13 }, into(S2),
    // he dips it, a neighbour drinks
    { t: T.celup, s: "SPLASH", db: -11, max: 0.6 }, { t: T.minum, s: "GULP", db: -11, max: 0.6 }, { t: T.minum + 0.28, s: "GULP", db: -13, max: 0.5, rate: 0.95 }, { t: 13.4, s: "note/kalimba", db: -14, rate: 1.5 }, { t: 13.55, s: "note/kalimba", db: -14, rate: 1.26 }, into(S3),
    // ten, a hundred, thousands
    ...lari(15.0, 16.0, 0.16, -13), ...lari(16.4, 18.4, 0.09, -11), { t: T.botol, s: "PLASTIC", db: -13, rate: 1.4, max: 0.4 }, { t: T.ember, s: "PLASTIC", db: -9, max: 0.5 }, { t: T.galon, s: "PLASTIC", db: -8, rate: 0.7, max: 0.6 }, { t: 20.45, s: "ENGINE", db: -15, max: 0.5 }, { t: T.truk + 0.1, s: "impact/metal", db: -7, rate: 0.6, max: 0.8 }, into(S4),
    // he sleeps, they hold his hand
    { t: T.kelas, s: "note/kalimba", db: -14, rate: 1.26 }, { t: T.tidur, s: "note/felt_piano", db: -13, rate: 0.8 }, { t: T.pegang, s: "CLOTH", db: -14, max: 0.4 }, { t: T.celup2, s: "SPLASH", db: -12, max: 0.5 }, { t: T.celup3, s: "SPLASH", db: -13, max: 0.4, rate: 1.1 }, into(S5),
    // the crowd at the gate; from T.hening on nothing sounds
    ...every(27.8, 29.3, 0.22, (t, i): Cue => ({ t, s: "BAMBOO", db: -14 - (i % 3), rate: 0.85 + 0.1 * (i % 4), max: 0.3, pan: 0.3 * ((i % 3) - 1) })), into(S6, -14),
    { t: T.tutup, s: "GATE", db: -6, max: 0.6 }, { t: T.tutup + 0.02, s: "knock/table", db: -9, max: 0.4 }, { t: T.papan, s: "knock/wood", db: -11, max: 0.4 }, ...lari(33.5, 34.7, 0.13, -14), into(S7),
    { t: T.tanya - 0.2, s: "note/kalimba", db: -14, rate: 0.75 }, { t: T.tanya + 0.2, s: "note/kalimba", db: -14, rate: 0.67 }, into(S8),
    // the hill
    ...lari(37.0, 39.1, 0.26, -15), { t: T.parah, s: "note/felt_piano", db: -13, rate: 0.7 }, { t: 40.0, s: "GULP", db: -13, max: 0.5 }, { t: T.reda + 0.1, s: "SLIDE", db: -13, max: 1.0 }, { t: T.reda + 0.45, s: "note/kalimba", db: -14, rate: 1.5 }, into(S9),
    // the pan in the rain
    ...KETUK.map((t, i): Cue => ({ t, s: "PAN", db: -8 - (i % 2), rate: 1.5 + 0.06 * (i % 3), max: 0.5 })), { t: T.terang + 0.25, s: "note/kalimba", db: -13, rate: 1.5 }, { t: T.panci, s: "CLOTH", db: -13, max: 0.4 }, { t: T.puji, s: "SPARKLE", db: -15, max: 1.2 }, into(S10),
    { t: T.cerita, s: "note/kalimba", db: -14, rate: 1.26 }, ...lari(50.0, 51.3, 0.42, -15), into(S11),
    { t: 53.95, s: "note/felt_piano", db: -15, rate: 0.9 }, { t: 55.45, s: "note/felt_piano", db: -15, rate: 1.2 }, into(S12),
    // the class
    { t: 57.0, s: "BELL", db: -17, max: 1.2 }, { t: T.tidur2 + 0.1, s: "note/felt_piano", db: -13, rate: 0.8 }, { t: T.gelas, s: "SPLASH", db: -8, max: 0.6 }, into(S13),
    { t: T.tatap, s: "DRIP", db: -13 }, { t: T.kiri, s: "note/kalimba", db: -13, rate: 0.9 }, { t: T.kanan, s: "note/kalimba", db: -13, rate: 1.2 }, { t: T.minum2, s: "GULP", db: -10, max: 0.5 }, { t: T.minum2 + 0.22, s: "GULP", db: -12, max: 0.5, rate: 0.95 }, { t: T.taruh, s: "GLASS", db: -12, max: 0.3 }, { t: T.taruh + 0.38, s: "SPLASH", db: -13, max: 0.4 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
const NAMA = { BIRD: "forest/morning", DRIP: "water/drop", SPLASH: "splash/plunge", GULP: "bubble/rise", PLASTIC: "bin/lid", GLASS: "glass/set", THUNDER: "thunder/crack", ROLL: "thunder/roll", RAIN: "rain/leaves", ENGINE: "car_horn/honk", CLOTH: "cloth/rustle", BAMBOO: "knock/hollow", GATE: "impact/slam", SLIDE: "slide/sweep", PAN: "saucepan/hit", SPARKLE: "sparkle/burst", BELL: "bell/desk" };
type Waktu = typeof import("./film").T;
/** the camera shakes only when something in the picture is struck: the bolt, the truck that stops, the gate that shuts */
export const JOLTS = [6.36, 20.8, 32.18];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
