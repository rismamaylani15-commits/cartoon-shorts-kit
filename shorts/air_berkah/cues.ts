// Air Berkah · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: a whoosh ONLY where the scene changes (`into`), always whoosh/soft; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
const lari = (a: number, b: number, d: number, db: number): Cue[] => every(a, b, d, (t, i) => ({ t, s: "step/grass", db: db - (i % 2), rate: 0.95 + 0.08 * (i % 3), max: 0.3 }));
/** T, START, END come from film.ts */
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.2, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more });
  const BEDS: Bed[] = [
    bed(0, S1, "BIRD", -33), bed(S1, S2, "night/crickets", -29), bed(T.keluar + 0.4, S2, "WATER", -29), bed(S2, S7, "BIRD", -33), bed(S2, S3, "WATER", -31), bed(S4, S6, "WATER", -32), bed(S7, S8, "PIPE", -26), bed(S8, S9, "BIRD", -34), bed(T.celah, S9, "SPRAY", -27), bed(S9, S10, "PIPE", -27), bed(S10, S11, "BIRD", -34), bed(S10, T.putar2 + 0.3, "WATER", -30), bed(S12, S13, "wind/trees", -36), bed(S13, S14, "TAP", -28), bed(S14, END, "BIRD", -33), bed(T.keran, T.penuh, "TAP", -25, { a: T.keran, up: 0.1, down: 0.1 }),
  ];
  const CUES: Cue[] = [
    { t: 0.06, s: "DRIP", db: -13 }, { t: T.teguk0 + 0.1, s: "GULP", db: -13, max: 0.6 }, { t: T.ciduk + 0.05, s: "SPLASH", db: -13, max: 0.7 }, into(S1),
    // the mud lifts
    { t: T.retak, s: "step/gravel", db: -11, rate: 0.7, max: 0.4 }, { t: T.retak + 0.4, s: "step/gravel", db: -10, rate: 0.6, max: 0.4 }, { t: T.keluar, s: "SPLASH", db: -9, max: 0.8 }, { t: T.dingin, s: "DRIP", db: -8 }, ...every(8.5, 9.1, 0.13, (t, i): Cue => ({ t, s: "step/grass", db: -15 - i, rate: 1.5, max: 0.15, pan: 0.1 * i })), into(S2),
    // he tastes it
    { t: 10.7, s: "SPLASH", db: -14, max: 0.5 }, { t: T.cicip + 0.08, s: "GULP", db: -11, max: 0.6 }, { t: 11.66, s: "sting/soft", db: -17, rate: 1.2 }, { t: T.tegak, s: "note/kalimba", db: -12, rate: 1.5 }, { t: T.lempar + 0.72, s: "knock/wood", db: -16, max: 0.4, pan: 0.5 }, into(S3),
    // the news
    ...lari(14.4, 15.0, 0.17, -11), ...T.oper.map((t, i): Cue => ({ t, s: "note/kalimba", db: -13, rate: [1, 1.26, 1.5][i], pan: -0.3 + 0.3 * i })), { t: T.teriak, s: "note/kalimba", db: -11, rate: 2 }, into(S4),
    // pail, jerrycan, tub
    { t: T.ember, s: "PLASTIC", db: -9, max: 0.5, pan: -0.4 }, { t: T.jeriken, s: "PLASTIC", db: -8, rate: 0.75, max: 0.5, pan: 0.4 }, ...lari(19.3, 20.5, 0.2, -13), { t: T.bak, s: "impact/metal", db: -7, rate: 0.8, max: 0.9 }, { t: T.minum, s: "GULP", db: -11, max: 0.6 }, { t: T.minum + 0.32, s: "GULP", db: -12, max: 0.5, rate: 0.95 }, { t: T.usap, s: "SPLASH", db: -9, max: 0.7 }, ...lari(T.pulang, 24.7, 0.24, -13), into(S5),
    // the head of the village
    { t: T.curiga, s: "note/felt_piano", db: -13, rate: 0.7 }, { t: T.tatap, s: "DRIP", db: -13 }, { t: T.telepon - 0.1, s: "CLICK", db: -12 }, { t: T.telepon + 0.3, s: "CLICK", db: -14, rate: 1.2 }, { t: T.telepon + 0.5, s: "CLICK", db: -14, rate: 1.1 }, { t: 29.55, s: "sting/soft", db: -18, rate: 0.9 }, into(S6),
    { t: 30.95, s: "note/kalimba", db: -14, rate: 0.75 }, { t: 31.4, s: "note/kalimba", db: -14, rate: 0.67 }, into(S7),
    // the pipe
    { t: T.pipa - 0.15, s: "impact/metal", db: -13, rate: 0.55, max: 1.2 }, ...every(T.dorong, 36.6, 0.3, (t, i): Cue => ({ t, s: "DRIP", db: -11 - (i % 2), rate: 0.8 + 0.12 * (i % 4) })), { t: T.rumah, s: "ratchet/wrench", db: -17, max: 0.3 }, { t: T.rumah + 0.05, s: "SPLASH", db: -13, max: 0.5 }, into(S8),
    // the hose
    { t: T.selang, s: "SPLASH", db: -16, max: 0.5 }, { t: T.tutup, s: "toy/squeak", db: -12, max: 0.4 }, { t: T.celah, s: "SPLASH", db: -7, max: 0.9 }, into(S9),
    // the pipe tears
    { t: T.pecah, s: "impact/metal", db: -5, rate: 0.9, max: 0.9 }, { t: T.pecah + 0.05, s: "SPLASH", db: -9, max: 0.8 }, ...every(43.0, 44.3, 0.26, (t, i): Cue => ({ t, s: "DRIP", db: -10, rate: 0.9 + 0.13 * i })), { t: T.muncul, s: "SPLASH", db: -8, max: 0.8 }, into(S10),
    // the big key
    ...lari(45.4, 46.6, 0.27, -12), { t: T.kunci, s: "impact/metal", db: -12, rate: 1.4, max: 0.6 }, { t: T.pasang, s: "impact/metal", db: -6, rate: 1.0, max: 0.8 }, { t: T.putar1, s: "ratchet/wrench", db: -9, max: 0.5 }, { t: T.putar2, s: "ratchet/wrench", db: -7, rate: 0.85, max: 0.6 }, ...every(T.napas, 51.2, 0.5, (t): Cue => ({ t, s: "CLICK", db: -13, rate: 0.7 })), into(S11),
    { t: T.henti, s: "DRIP", db: -10, rate: 0.7 }, { t: T.jatuh, s: "DRIP", db: -5 }, into(S12),
    { t: T.lihat, s: "note/felt_piano", db: -14, rate: 0.75 }, { t: T.saling, s: "PLASTIC", db: -15, max: 0.3 }, into(S13),
    { t: 57.05, s: "DRIP", db: -10 }, { t: 57.4, s: "DRIP", db: -10, rate: 1.2 }, { t: 58.55, s: "note/felt_piano", db: -13, rate: 0.6 }, into(S14),
    { t: T.antre, s: "note/kalimba", db: -14 }, { t: T.keran - 0.05, s: "ratchet/wrench", db: -11, max: 0.35 }, { t: T.penuh, s: "ratchet/wrench", db: -13, rate: 1.1, max: 0.3 }, { t: 65.85, s: "DRIP", db: -13 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
const NAMA = { BIRD: "forest/morning", WATER: "stream/trickle", PIPE: "stream/brook", SPRAY: "hose/spray", TAP: "faucet/run", DRIP: "water/drop", SPLASH: "splash/plunge", GULP: "bubble/rise", PLASTIC: "bin/lid", CLICK: "tap/tone" };
type Waktu = typeof import("./film").T;
/** the camera shakes only when something in the picture is struck: the tub lands, the pipe tears, the key drops onto its spindle */
export const JOLTS = [20.72, 42.6, 47.72];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
