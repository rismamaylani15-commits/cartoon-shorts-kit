// Sidang Tikus · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: no wind when the camera flies fast; a whoosh only where the scene whips (here never); effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
type Waktu = typeof import("./film").T;
const NAMA = { WIND: "wind/open", TAP: "knock/hollow", WOOD: "hit/wood", BIG: "impact/deep", GAVEL: "gavel/strike", BOOM: "boom/heavy", STEP: "step/powder", LEAF: "step/leaves", SHINE: "shine/glint", BEAM: "sparkle/magic", CAP: "can/drop", CREAK: "swing/creak", METAL: "impact/metal", GULP: "pop/bubble", BYUR: "splash/plunge", DIG: "land/dirt", CRATE: "break/crate", GLASS: "break/glass" };
export const cuesOf = (T: Waktu, END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const BEDS: Bed[] = [{ a: 0, b: END, s: "WIND", db: -40, up: 0.05, down: 0.05 }];
  /** teeth on something: quick dry ticks */
  const gigit = (a: number, b: number, d: number, db: number, rate = 1.9): Cue[] => every(a, b, d, (t, i): Cue => ({ t, s: "TAP", db, rate: rate + 0.16 * (i % 3), max: 0.06 })), kaki = (a: number, b: number, bps: number, db: number): Cue[] => every(a, b, 1 / bps, (t, i): Cue => ({ t, s: "TAP", db, rate: 1.0 + 0.12 * (i % 2), max: 0.14 }));
  const CUES: Cue[] = [
    { t: 0.1, s: "WOOD", db: -9, rate: 0.9, max: 0.3 }, { t: 3.1, s: "CREAK", db: -17, max: 0.5 }, ...gigit(5.0, 8.3, 0.09, -20), ...[5.4, 6.2, 7.0, 7.8].map((t): Cue => ({ t, s: "LEAF", db: -15, max: 0.3 })), { t: 8.5, s: "GULP", db: -14, max: 0.25 }, ...kaki(7.2, 8.4, 7, -18), ...kaki(8.9, 10.2, 11, -22),
    { t: 12.45, s: "GAVEL", db: -6, max: 0.5 }, { t: 15.5, s: "SHINE", db: -14, max: 0.6 }, ...[16.5, 17.3, 18.1].map((t): Cue => ({ t, s: "WOOD", db: -14, rate: 0.9, max: 0.3 })), { t: 18.9, s: "GULP", db: -13, max: 0.25 }, { t: T.lempar + 0.62, s: "DIG", db: -12, rate: 1.3, max: 0.3 }, { t: 20.3, s: "LEAF", db: -14, rate: 1.3, max: 0.3 },
    { t: 24.15, s: "CREAK", db: -17, max: 0.5 }, { t: 25.6, s: "WOOD", db: -9, rate: 0.8, max: 0.3 }, { t: 26.5, s: "WOOD", db: -9, rate: 0.85, max: 0.3 }, { t: 29.73, s: "BIG", db: -7, max: 0.9 }, { t: 29.76, s: "WOOD", db: -9, rate: 0.7, max: 0.4 }, ...gigit(32.45, 33.3, 0.13, -19, 1.3), { t: 33.5, s: "SHINE", db: -14, max: 0.6 },
    ...[35.5, 36.3, 37.1].map((t): Cue => ({ t, s: "LEAF", db: -15, rate: 1.3, max: 0.3 })), { t: 39.2, s: "CREAK", db: -17, rate: 0.9, max: 0.5 }, { t: 42.3, s: "SHINE", db: -12, max: 0.7 }, { t: 44.14, s: "GULP", db: -16, rate: 0.7, max: 0.3 }, { t: 45.64, s: "GULP", db: -16, rate: 0.8, max: 0.3 }, { t: 47.34, s: "GULP", db: -16, rate: 0.6, max: 0.3 }, ...kaki(44.6, 46.4, 4, -24),
    ...kaki(48.6, 50.8, 3.0, -20), ...gigit(51.0, 53.4, 0.08, -24, 1.5), { t: 53.62, s: "GULP", db: -11, rate: 1.3, max: 0.3 }, ...kaki(53.95, 54.5, 12, -17), ...kaki(57.3, 59.0, 4, -23), { t: T.jatuh + 0.41, s: "GLASS", db: -8, max: 0.8 }, { t: T.jatuh + 0.42, s: "GULP", db: -12, rate: 0.8, max: 0.3 },
    { t: T.ketok, s: "GAVEL", db: -4, max: 0.6 }, { t: T.ketok + 0.01, s: "BIG", db: -12, max: 0.6 }, { t: 60.62, s: "GAVEL", db: -7, max: 0.5 }, { t: 61.25, s: "BIG", db: -9, max: 0.8 }, { t: 61.27, s: "WOOD", db: -8, rate: 0.8, max: 0.4 }, { t: 62.9, s: "BEAM", db: -14, max: 0.9 }, ...kaki(62.9, 64.3, 3.86, -19), { t: 65.1, s: "SHINE", db: -11, max: 0.8 },
    ...[T.krik1, T.krik2, T.krik3].flatMap((t) => gigit(t, t + 0.26, 0.052, -8, 1.7)), { t: 66.5, s: "DIG", db: -14, max: 0.3 }, { t: 68.4, s: "CREAK", db: -18, rate: 0.85, max: 0.6 }, { t: 72.1, s: "GULP", db: -13, rate: 1.3, max: 0.3 }, { t: 73.1, s: "GULP", db: -13, rate: 0.9, max: 0.3 }, { t: 74.02, s: "TAP", db: -12, rate: 0.9, max: 0.16 }, ...kaki(74.1, 74.6, 12, -18), { t: 73.9, s: "WOOD", db: -14, rate: 1.1, max: 0.3 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck */
export const JOLTS = [29.73, 60.3, 61.25];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
