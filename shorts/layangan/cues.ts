// Layangan · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: a whoosh ONLY where the camera whips into another scene (`into`), never under a fast flight, always whoosh/soft; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
type Waktu = typeof import("./film").T;
const NAMA = { BIRD: "forest/morning", RIVER: "stream/river", SPLASH: "splash/plunge", CLOTH: "cloth/rustle", ROPE: "cloth/rustle", SNAP: "note/kalimba", ICE: "glass/set", WOOD: "knock/wood", COIN: "sparkle/burst", CREAK: "knock/hollow", SQUEAK: "slide/sweep" };
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const bed = (a: number, b: number, s: string, db: number): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.2, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4 });
  const BEDS = [bed(0, START[5], "BIRD", -36), bed(START[1] + 0.5, START[2], "RIVER", -25), bed(START[5], START[6], "night/crickets", -40), bed(START[12], END, "BIRD", -32)];
  const CUES: Cue[] = [
    { t: 0.1, s: "CLOTH", db: -14, max: 0.5 }, { t: 6.1, s: "SPLASH", db: -10, max: 0.9 }, { t: 6.6, s: "SPLASH", db: -13, max: 0.8, rate: 0.9 },
    { t: 8.6, s: "WOOD", db: -15, max: 0.3 }, { t: T.lempar, s: "ROPE", db: -11, max: 0.5 }, { t: 12.75, s: "SPLASH", db: -17, max: 0.5 },
    ...every(14.5, 15.0, 0.17, (t, i): Cue => ({ t, s: "CLOTH", db: -15, rate: 1 + 0.1 * i, max: 0.3 })), { t: T.uang, s: "COIN", db: -13, max: 0.9 },
    into(START[5]), ...every(23.95, 24.85, 0.2, (t, i): Cue => ({ t, s: "ICE", db: -18, rate: 1.5 + 0.05 * i, max: 0.15 })), { t: T.tes, s: "SNAP", db: -5, rate: 2 }, { t: T.tes + 0.03, s: "ICE", db: -8, rate: 1.4, max: 0.4 }, { t: 25.75, s: "CLOTH", db: -12, max: 0.4 },
    into(START[6]), ...every(T.delapan, T.delapan + 1.47, 0.21, (t, i): Cue => ({ t: t + 0.02, s: "WOOD", db: -13 - (i % 2), rate: 1.5, max: 0.15 })),
    { t: T.tambal, s: "CLOTH", db: -11, max: 0.4 }, { t: 36.1, s: "CLOTH", db: -11, max: 0.5 }, { t: T.sampai, s: "CLOTH", db: -6, max: 0.5 }, { t: T.sampai, s: "knock/table", db: -9, max: 0.25, rate: 0.7 },
    ...every(40.0, 41.0, 0.33, (t, i): Cue => ({ t, s: "SNAP", db: -13, rate: 1.5 + 0.1 * i })),
    { t: T.s1, s: "WOOD", db: -11, max: 0.3 }, { t: T.s2, s: "CREAK", db: -9, max: 0.4, rate: 0.8 }, { t: T.s3, s: "impact/metal", db: -10, rate: 0.8, max: 0.6 },
    into(START[9]), { t: T.peniti, s: "SNAP", db: -9, rate: 1.9 },
    ...every(54.7, 57.0, 0.42, (t): Cue => ({ t, s: "CREAK", db: -16, rate: 1.4, max: 0.2 })), { t: T.tiba, s: "impact/metal", db: -9, rate: 0.9, max: 0.6 }, { t: T.tiba + 0.05, s: "COIN", db: -11, max: 1.1 },
    into(START[12]), { t: 66.05, s: "CLOTH", db: -11, max: 0.5 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
/** the camera shakes only when something in the picture is struck: the kite on his face, the basket that lands */
export const JOLTS = [37.78, 59.58];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
