// Pohon Ténéré · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: no wind when the camera flies fast; a whoosh only where the scene whips; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
type Waktu = typeof import("./film").T;
const NAMA = { WIND: "wind/open", STORM: "wind/gale", CAVE: "underwater/deep", MOTOR: "tractor/idle", HIT: "impact/car", TREE: "tree/fall", TWIG: "twigs/snap", WOOD: "hit/wood", BIG: "impact/slam", METAL: "impact/metal", SKID: "tyres/screech", PASS: "pass/car", DIG: "land/dirt", BYUR: "splash/plunge", GULP: "pop/bubble", DROP: "drip/drop", STEP: "step/powder", PLANT: "knock/hollow", LEAF: "step/leaves", SHINE: "shine/glint", BEAM: "sparkle/magic", CAP: "can/drop", CREAK: "swing/creak", BOOM: "boom/heavy", WHOOSH: "whoosh/soft" };
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const BEDS: Bed[] = [{ a: 0, b: START[4], s: "WIND", db: -38, up: 0.05, down: 0.2 }, { a: START[4], b: START[6], s: "CAVE", db: -40, up: 0.2, down: 0.2 }, { a: START[6], b: START[9], s: "WIND", db: -38, up: 0.2, down: 0.2 }, { a: 46.8, b: 48.8, s: "STORM", db: -27, up: 0.4, down: 0.6 }, { a: START[10], b: END, s: "WIND", db: -38, up: 0.2, down: 0.05 },
    { a: 50.3, b: 54.2, s: "MOTOR", db: -30, rate: 1.5, up: 1.6, down: 1.2 }, { a: 56.6, b: T.brak, s: "MOTOR", db: -30, rate: 1.35, up: 0.6, down: 0.05 }, { a: 72.2, b: T.penyok, s: "MOTOR", db: -30, rate: 1.45, up: 1.2, down: 0.05 }];
  const langkah = (a: number, b: number, d: number, db: number): Cue[] => every(a, b, d, (t, i): Cue => ({ t, s: "STEP", db, rate: 0.9 + 0.08 * (i % 3), max: 0.25 }));
  const CUES: Cue[] = [
    { t: T.tabrak, s: "HIT", db: -7, max: 1.4 }, { t: T.tabrak, s: "BOOM", db: -13, max: 0.9 }, { t: T.krak, s: "BOOM", db: -17, rate: 1.2, max: 0.6 }, { t: T.brak, s: "BOOM", db: -10, max: 1.1 }, { t: T.tabrak + 0.1, s: "TREE", db: -10, rate: 1.2, max: 1.2 }, { t: T.tabrak + 0.5, s: "LEAF", db: -14, max: 0.5 },
    { t: T.bengkok, s: "CREAK", db: -12, rate: 1.1, max: 0.4 }, { t: T.bengkok + 0.44, s: "WOOD", db: -13, rate: 0.8, max: 0.3 },
    { t: 12.38, s: "BEAM", db: -13, max: 0.9 }, ...langkah(11.8, 14.8, 0.38, -20), ...langkah(17.0, 18.6, 0.3, -19), { t: 19.33, s: "PLANT", db: -9, max: 0.3 }, { t: 22.94, s: "DROP", db: -10, max: 0.4 },
    ...[24.35, 25.15, 25.95].map((t, i): Cue => ({ t, s: "DIG", db: -14, rate: 0.95 + 0.08 * i, max: 0.35 })), ...every(26.5, 31.0, 0.44, (t, i): Cue => ({ t, s: "DIG", db: -12, rate: 0.9 + 0.07 * (i % 3), max: 0.35 })), { t: 31.68, s: "BYUR", db: -5, max: 1.4 },
    ...every(38.3, 41.6, 0.55, (t, i): Cue => ({ t, s: "GULP", db: -13, rate: 0.75 + 0.07 * i, max: 0.3 })), ...[44.3, 44.72, 45.14].map((t, i): Cue => ({ t, s: "GULP", db: -9, rate: 0.7 + 0.08 * i, max: 0.35 })),
    { t: 46.25, s: "SHINE", db: -13, max: 0.7 }, { t: 47.62, s: "LEAF", db: -10, rate: 1.2, max: 0.4 }, ...langkah(49.6, 50.3, 0.34, -18),
    { t: 52.2, s: "PASS", db: -14, max: 1.6 }, { t: T.krak, s: "TWIG", db: -3, rate: 0.75, max: 0.6 }, { t: T.krak + 0.04, s: "WOOD", db: -8, rate: 0.7, max: 0.4 }, { t: T.krak + 0.62, s: "LEAF", db: -9, rate: 0.8, max: 0.6 }, { t: 54.65, s: "CREAK", db: -13, rate: 0.9, max: 0.4 },
    { t: 57.5, s: "SKID", db: -21, rate: 0.9, max: 0.5 }, { t: 58.7, s: "SKID", db: -21, rate: 1.05, max: 0.5 },
    { t: T.brak, s: "HIT", db: -2, max: 1.6 }, { t: T.brak + 0.08, s: "TREE", db: -7, max: 1.3 }, { t: T.brak + 0.52, s: "BIG", db: -11, max: 0.9 },
    { t: 71.35, s: "SHINE", db: -11, max: 0.8 }, { t: T.penyok, s: "METAL", db: -3, max: 1.3 }, { t: T.penyok + 0.02, s: "HIT", db: -6, rate: 1.1, max: 1.3 }, { t: T.penyok + 0.82, s: "CAP", db: -13, max: 0.5 },
    ...[4, 6, 9, 10].map((i): Cue => ({ t: START[i] - 0.23, s: "WHOOSH", db: -11 })),
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck */
export const JOLTS = [0.42, 52.74, 66.22, 75.2];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
