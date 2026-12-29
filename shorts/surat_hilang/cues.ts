// Surat Hilang · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: a whoosh ONLY where the scene changes (`into`), always whoosh/soft; effects quiet; no sound that is like a voice. Where the dead are spoken of nothing sounds but the night and the lamps that go out.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
const lari = (a: number, b: number, d: number, db: number, s = "step/grass"): Cue[] => every(a, b, d, (t, i) => ({ t, s, db: db - (i % 2), rate: 0.95 + 0.08 * (i % 3), max: 0.3 }));
/** T, START, END come from film.ts */
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.2, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more });
  const BEDS: Bed[] = [bed(S1, S2, "night/crickets", -34), bed(S2, S3, "RAIN", -26), bed(S3, S4, "RAIN", -36), bed(S4, S5, "BIRD", -34), bed(S8, S9, "BIRD", -33), bed(S11, S12, "night/crickets", -36)];
  const CUES: Cue[] = [
    { t: 0.08, s: "SLIDE", db: -15, max: 0.5 }, { t: T.surat + 0.25, s: "note/kalimba", db: -14, rate: 0.75 }, { t: T.hilang + 0.1, s: "SPARKLE", db: -16, max: 1.2 }, { t: 3.96, s: "impact/deep", db: -14, max: 1.2 }, into(S1),
    // the lamps
    ...T.padam.map((t, i): Cue => ({ t, s: "CLICK", db: -13, rate: 0.9 - 0.04 * i, max: 0.3 })), ...T.padam.map((t, i): Cue => ({ t: t + 0.03, s: "note/felt_piano", db: -17, rate: [1, 0.89, 0.8, 0.75, 0.67, 0.6][i] })), into(S2),
    // the palace
    ...lari(14.1, 15.7, 0.32, -15, "STONE"), { t: T.jendela, s: "note/felt_piano", db: -15, rate: 0.6 }, ...lari(17.2, 18.6, 0.3, -14, "STONE"), into(S3),
    { t: T.isi, s: "PAPER", db: -12, max: 0.5 }, { t: T.bayang, s: "impact/deep", db: -13, max: 1.4 }, into(S4),
    // the radio, the newspaper
    { t: T.radio, s: "RADIO", db: -19, max: 1.6 }, { t: T.koran - 0.15, s: "PAPER", db: -9, max: 0.6 }, into(S5),
    { t: T.tahun1, s: "PAPER", db: -10, max: 0.4, rate: 1.1 }, { t: T.tahun2, s: "PAPER", db: -10, max: 0.4, rate: 1.2 }, { t: T.presiden, s: "impact/deep", db: -14, max: 1.2 }, into(S6),
    { t: 29.1, s: "SLIDE", db: -11, max: 0.5 }, { t: 29.55, s: "SLIDE", db: -11, max: 0.5, rate: 1.1 }, { t: T.lensa, s: "note/kalimba", db: -14, rate: 0.67 }, into(S7),
    // four sheets, four stamps
    ...T.versi.map((t, i): Cue => ({ t, s: "PAPER", db: -11, max: 0.35, rate: 1 + 0.08 * i, pan: i % 2 ? 0.3 : -0.3 })), { t: T.uji, s: "GLASS", db: -17, max: 0.3 }, ...T.cap.map((t, i): Cue => ({ t, s: "gavel/strike", db: -8, max: 0.35, rate: 0.92 + 0.05 * i, pan: i % 2 ? -0.25 : 0.25 })), { t: T.bingung, s: "note/kalimba", db: -14, rate: 0.75 }, into(S8),
    // the key, the ribbon, the house
    { t: T.kunci + 0.3, s: "KEY", db: -11, max: 0.5 }, ...lari(41.5, 42.4, 0.2, -16), { t: T.pita + 0.42, s: "land/soft", db: -10, max: 0.5 }, ...every(T.geser, T.geser + 0.6, 0.26, (t, i): Cue => ({ t, s: "knock/wood", db: -10 - i, rate: 0.7, max: 0.3 })), { t: 45.02, s: "knock/table", db: -9, max: 0.4 }, { t: T.tarik + 0.15, s: "KEY", db: -13, max: 0.4, rate: 1.1 }, { t: T.ada, s: "note/kalimba", db: -14, rate: 1.0 }, { t: T.bubar + 0.05, s: "SPARKLE", db: -16, max: 1.2 }, into(S9),
    // the pen, the second drawer
    { t: T.tulis, s: "PEN", db: -13, max: 1.2 }, { t: 51.5, s: "PAPER", db: -12, max: 0.5 }, { t: T.tutup - 0.05, s: "SLIDE", db: -11, max: 0.35 }, { t: T.tutup, s: "knock/wood", db: -9, max: 0.4 }, { t: T.buka - 0.05, s: "SLIDE", db: -11, max: 0.5 }, { t: 52.98, s: "note/kalimba", db: -14, rate: 0.6 }, into(S10),
    ...[0, 0.55, 1.1].map((d, i): Cue => ({ t: T.topi + d, s: "note/felt_piano", db: -15, rate: [0.8, 0.75, 0.6][i] })), into(S11, -13),
    // the counter
    ...every(57.9, 61.5, 0.3, (t, i): Cue => ({ t, s: "CLICK", db: -21 - (i % 2), rate: 1.3, max: 0.15 })), into(S12),
    { t: T.kosong, s: "note/felt_piano", db: -15, rate: 0.6 }, ...every(T.tahun, T.tahun + 1.8, 0.36, (t, i): Cue => ({ t, s: "PAPER", db: -12, rate: 1 + 0.05 * i, max: 0.32 })), ...lari(64.8, 66.2, 0.24, -17, "STONE"), { t: 69.1, s: "note/kalimba", db: -15, rate: 0.75 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
const NAMA = { BIRD: "forest/morning", RAIN: "rain/leaves", SLIDE: "drawer/wood", SPARKLE: "sparkle/burst", CLICK: "switch/lamp", STONE: "step/tile", PAPER: "page/turn", RADIO: "dial/click", KEY: "keys/bunch", PEN: "pencil/write", GLASS: "glass/set" };
type Waktu = typeof import("./film").T;
/** the camera shakes only when something in the picture is struck: the first of the four stamps */
export const JOLTS = [34.93];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
