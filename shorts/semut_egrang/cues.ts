// Semut Egrang · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: no wind when the camera flies fast; a whoosh only where the scene whips, and this film never whips; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
type Waktu = typeof import("./film").T;
const NAMA = { BIRD: "forest/morning", STEP: "knock/wood", TICK: "knock/wood", SAND: "cloth/rustle", GLUE: "splash/plunge", SNAP: "note/kalimba", FALL: "knock/table", COIN: "sparkle/burst", CREAK: "knock/hollow", MUD: "splash/plunge" };
export const cuesOf = (T: Waktu, _START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const BEDS: Bed[] = [{ a: 0, b: END, s: "BIRD", db: -38, up: 0.05, down: 0.05 }];
  const CUES: Cue[] = [
    ...every(2.06, 3.5, 0.24, (t, i): Cue => ({ t, s: "STEP", db: -17, rate: 1.8 + 0.06 * (i % 3), max: 0.12 })),
    ...every(5.0, 8.5, 0.25, (t, i): Cue => ({ t, s: "SAND", db: -24, rate: 1.7 + 0.1 * (i % 3), max: 0.12 })), { t: 9.0, s: "SNAP", db: -15, rate: 1.4 }, { t: 11.2, s: "SNAP", db: -13, rate: 2 }, { t: T.sarang, s: "FALL", db: -14, rate: 1.4, max: 0.25 },
    { t: T.bulu, s: "SNAP", db: -7, rate: 1.7 }, { t: T.lem - 0.12, s: "GLUE", db: -14, rate: 1.6, max: 0.35 }, ...T.tempel.map((t, i): Cue => ({ t, s: "STEP", db: -10, rate: 1.4 + 0.08 * i, max: 0.15 })),
    { t: T.berdiri, s: "CREAK", db: -11, rate: 1.3, max: 0.3 }, ...every(23.4, 24.1, 0.35, (t, i): Cue => ({ t, s: "CREAK", db: -13, rate: 1.5 - 0.1 * i, max: 0.25 })), ...every(24.6, 26.2, 0.26, (t, i): Cue => ({ t, s: "STEP", db: -13, rate: 1.7 + 0.08 * (i % 2), max: 0.12 })),
    ...every(28.6, 34.3, 0.15, (t, i): Cue => ({ t, s: "STEP", db: -19, rate: 1.8 + 0.08 * (i % 3), max: 0.1 })), { t: T.lewat, s: "SNAP", db: -8, rate: 0.8 }, { t: T.berhenti, s: "CREAK", db: -10, rate: 1, max: 0.3 }, { t: T.pintu, s: "CREAK", db: -13, rate: 1.4, max: 0.3 },
    ...every(40.4, 47.4, 0.667, (t): Cue => ({ t, s: "TICK", db: -14, rate: 2.1, max: 0.08 })), { t: T.satu + 0.18, s: "FALL", db: -11, rate: 1.4, max: 0.25 }, { t: T.dua + 0.18, s: "FALL", db: -11, rate: 1.3, max: 0.25 }, { t: T.tiga + 0.18, s: "FALL", db: -11, rate: 1.2, max: 0.25 }, { t: T.argo, s: "COIN", db: -13, max: 0.7 },
    ...every(48.1, 52.5, 0.23, (t, i): Cue => ({ t, s: "TICK", db: -16, rate: 1.9 + 0.15 * (i % 2), max: 0.08 })), { t: T.sampai, s: "COIN", db: -10, max: 0.8 },
    ...every(55.5, 60.4, 0.2, (t, i): Cue => ({ t, s: "STEP", db: -19, rate: 1.7 + 0.08 * (i % 3), max: 0.1 })), { t: T.depan, s: "COIN", db: -9, max: 1 },
    { t: 64.75, s: "CREAK", db: -9, rate: 0.9, max: 0.35 }, { t: T.mata, s: "SAND", db: -9, max: 0.35 }, ...every(66.5, 68.9, 0.27, (t, i): Cue => ({ t, s: "FALL", db: -14, rate: 1.1 + 0.08 * (i % 2), max: 0.2 })), { t: T.babi + 0.08, s: "MUD", db: -5, rate: 0.8, max: 0.9 }, { t: T.babi + 0.1, s: "FALL", db: -8, rate: 0.6, max: 0.35 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck: he falls into the mud */
export const JOLTS = [69.22];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
