// Wabah Menari · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: no wind when the camera flies fast; a whoosh only where the scene whips (here never); effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
type Waktu = typeof import("./film").T;
const NAMA = { WIND: "wind/open", TAP: "knock/hollow", WOOD: "hit/wood", BIG: "impact/slam", BOOM: "boom/heavy", STEP: "step/powder", LEAF: "step/leaves", SHINE: "shine/glint", BEAM: "sparkle/magic", CAP: "can/drop", CREAK: "swing/creak", METAL: "impact/metal", GULP: "pop/bubble", BYUR: "splash/plunge", DIG: "land/dirt", CRATE: "break/crate" };
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const BEDS: Bed[] = [{ a: 0, b: END, s: "WIND", db: -40, up: 0.05, down: 0.05 }];
  /** feet on stone: two in 1 / bps seconds */
  const kaki = (a: number, b: number, bps: number, db: number): Cue[] => every(a, b, 1 / bps, (t, i): Cue => ({ t, s: "TAP", db, rate: 1.15 + 0.12 * (i % 2) + 0.04 * (i % 3), max: 0.14 }));
  const CUES: Cue[] = [
    ...kaki(0.1, 5.0, 2.1, -19), ...kaki(5.2, 13.6, 2.1, -24), ...[14.35, 14.7, 15.02, 15.34, 15.66, 15.94].map((t): Cue => ({ t, s: "TAP", db: -10, rate: 1.0, max: 0.16 })), ...kaki(16.3, 22.6, 4.2, -22),
    { t: 26.42, s: "SHINE", db: -12, max: 0.7 }, { t: 27.95, s: "BEAM", db: -16, max: 0.8 },
    ...[29.45, 29.55, 29.65].map((t): Cue => ({ t, s: "WOOD", db: -14, rate: 0.8, max: 0.3 })), ...[0, 1, 2, 3, 4].map((i): Cue => ({ t: 29.72 + 0.14 * i, s: "WOOD", db: -10, rate: 0.95 + 0.07 * i, max: 0.3 })), { t: 30.52, s: "BIG", db: -15, max: 0.6 }, { t: 30.7, s: "WOOD", db: -12, rate: 0.75, max: 0.3 },
    { t: 35.25, s: "BYUR", db: -9, max: 1.3 }, { t: 35.9, s: "BYUR", db: -12, rate: 1.15, max: 1.0 },
    ...kaki(36.8, 39.2, 8.4, -23), { t: T.ambruk + 0.12, s: "DIG", db: -8, rate: 0.9, max: 0.5 }, ...kaki(42.9, 46.5, 2.5, -18),
    { t: 47.6, s: "CREAK", db: -16, max: 0.4 },
    ...[50.62, 50.98, 51.34].map((t, i): Cue => ({ t, s: "WOOD", db: -7, rate: 0.72 - 0.05 * i, max: 0.35 })), ...every(51.8, 53.8, 0.21, (t, i): Cue => ({ t, s: "CAP", db: -19 + 0.5 * i, rate: 1.1 + 0.03 * i, max: 0.16 })), ...every(51.7, 53.7, 0.4, (t, i): Cue => ({ t, s: "GULP", db: -16, rate: 0.8 + 0.05 * i, max: 0.25 })),
    { t: T.meledak, s: "BOOM", db: -9, max: 1.0 }, { t: T.meledak + 0.02, s: "METAL", db: -11, rate: 1.1, max: 0.9 }, ...kaki(54.4, 59.0, 4.2, -21),
    { t: T.roboh, s: "BIG", db: -6, max: 1.1 }, { t: T.roboh + 0.02, s: "CRATE", db: -7, max: 1.0 }, { t: T.roboh + 0.05, s: "WOOD", db: -5, rate: 0.7, max: 0.4 }, { t: T.roboh + 0.18, s: "WOOD", db: -8, rate: 0.9, max: 0.4 }, { t: T.roboh + 0.3, s: "WOOD", db: -10, rate: 1.1, max: 0.4 }, { t: 61.72, s: "METAL", db: -14, rate: 1.3, max: 0.6 },
    ...every(62.0, 64.0, 0.3, (t, i): Cue => ({ t, s: "TAP", db: -17, rate: 0.72 + 0.08 * (i % 2), max: 0.18 })), { t: 63.0, s: "CREAK", db: -17, rate: 0.9, max: 0.5 }, ...[64.75, 64.95, 65.15].map((t, i): Cue => ({ t, s: "BEAM", db: -17, rate: 1 + 0.08 * i, max: 0.5 })), ...kaki(65.4, 66.9, 1.9, -20),
    ...[T.tuk1, T.tuk2, T.tuk3, 71.74, 72.1, 72.46, 72.82].map((t, i): Cue => ({ t, s: "TAP", db: i < 3 ? -4 : -8, rate: 1.0, max: 0.2 })), ...kaki(73.3, 75.3, 2.1, -16), { t: 73.76, s: "METAL", db: -15, rate: 1.1, max: 0.5 },
  ];
  void START;
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck */
export const JOLTS = [53.94, 60.48];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
