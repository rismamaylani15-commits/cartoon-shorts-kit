// Anjing Steak · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: no wind when the camera flies fast; a whoosh only where the scene whips, and this film never whips; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
type Waktu = typeof import("./film").T;
const NAMA = { BIRD: "forest/morning", RIVER: "water/stream", BYUR: "splash/plunge", STEP: "knock/wood", PAW: "cloth/rustle", SNAP: "note/kalimba", FALL: "knock/table", COIN: "sparkle/burst", CREAK: "knock/hollow", BELL: "note/kalimba", PAPER: "cloth/rustle" };
export const cuesOf = (T: Waktu, _START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const BEDS: Bed[] = [{ a: 0, b: END, s: "BIRD", db: -38, up: 0.05, down: 0.05 }];
  const langkah = (a: number, b: number, d: number, db: number): Cue[] => every(a, b, d, (t, i): Cue => ({ t, s: "PAW", db, rate: 1.5 + 0.1 * (i % 3), max: 0.14 }));
  const CUES: Cue[] = [
    { t: 0, s: "BYUR", db: -9, rate: 0.95, max: 1.2 }, { t: 2.7, s: "FALL", db: -13, rate: 1.7, max: 0.2 }, { t: 5.3, s: "PAPER", db: -14, max: 0.35 },
    { t: T.cebur1, s: "BYUR", db: -5, max: 1.3 }, ...langkah(8.8, 10.5, 0.19, -18), ...langkah(10.75, 11.85, 0.14, -12), { t: 12.4, s: "BYUR", db: -8, rate: 1.15, max: 1 }, { t: T.gigit + 0.05, s: "SNAP", db: -14, rate: 1.4 }, { t: T.steak1 + 0.22, s: "FALL", db: -11, rate: 1.7, max: 0.2 },
    { t: 19.38, s: "STEP", db: -9, rate: 1.3, max: 0.18 }, { t: T.cebur2, s: "BYUR", db: -5, rate: 1.05, max: 1.2 }, ...langkah(20.9, 21.8, 0.14, -14), { t: T.lompat2, s: "BYUR", db: -9, rate: 1.2, max: 0.9 }, { t: 23.45, s: "FALL", db: -11, rate: 1.7, max: 0.2 },
    { t: T.cebur3, s: "BYUR", db: -6, rate: 1.1, max: 1 }, { t: T.cebur4, s: "BYUR", db: -6, rate: 0.95, max: 1 }, ...[25.85, 26.2, 26.55].map((t, i): Cue => ({ t, s: "STEP", db: -9, rate: 1.3 + 0.1 * i, max: 0.18 })), { t: 29.3, s: "CREAK", db: -10, rate: 0.7, max: 0.4 },
    ...langkah(32.0, 33.1, 0.27, -15), ...every(38.1, 40.1, 0.3, (t, i): Cue => ({ t, s: "PAW", db: -13, rate: 1.1 + 0.1 * (i % 2), max: 0.2 })), { t: T.kiri, s: "SNAP", db: -15, rate: 1.0 }, { t: T.kanan, s: "SNAP", db: -15, rate: 1.2 }, { t: T.cebur5 - 0.45, s: "FALL", db: -9, rate: 0.8, max: 0.25 }, { t: T.cebur5, s: "BYUR", db: -3, rate: 0.95, max: 1.5 },
    { t: 47.8, s: "COIN", db: -11, max: 0.6 }, ...[T.basahA, T.basahB, 53.98, 57.9].map((t): Cue => ({ t: t + 0.05, s: "BYUR", db: -11, rate: 1.7, max: 0.4 })), ...[T.steakA, T.steakB, T.keluar, 58.35].map((t): Cue => ({ t: t + 0.25, s: "FALL", db: -10, rate: 1.3, max: 0.25 })), { t: T.bel, s: "BELL", db: -5, rate: 2 }, { t: T.menekan, s: "BELL", db: -5, rate: 2 },
    { t: 61.05, s: "FALL", db: -12, rate: 1.7, max: 0.2 }, { t: T.penjahatB - 0.05, s: "CREAK", db: -5, rate: 0.9, max: 0.4 }, { t: T.cebur6 - 0.5, s: "FALL", db: -10, rate: 0.8, max: 0.25 }, { t: T.cebur6, s: "BYUR", db: -6, rate: 0.95, max: 0.4 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck: the first child and the one of the crime hit the water */
export const JOLTS = [8.25, 42.42];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
