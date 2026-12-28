// Dua Kata · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: transitions with whoosh/soft, never whoosh/deep or whoosh/long, effects quiet. No shot, no scream, no siren: what happened to people is never made into a sound.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
/** strokes of the brush on the slats */
const sapu = (a: number, b: number, d: number, db = -11) => every(a, b, d, (t, i) => ({ t, s: "cloth/rustle", db: db - (i % 2), rate: 1.25 + 0.1 * (i % 3), max: 0.22, pan: -0.2 }));
/** T, START, END come from film.ts */
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.3, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more });
  const BEDS: Bed[] = [
    bed(0, S1, "fire/large", -27), bed(S1, S2, "wind/trees", -34), bed(S2, S3, "wind/open", -29), bed(S3, S4, "fire/large", -28), bed(S4, S5, "fire/small", -36), bed(S5, S6, "fire/large", -27), bed(S6, S7, "wind/gale", -26), bed(S7, S8, "rain/window", -23), bed(S8, S9, "fire/large", -34), bed(S9, S10, "wind/open", -29), bed(S10, S11, "fire/camp", -33), bed(S11, S12, "night/crickets", -32), bed(S12, T.mundur, "wind/trees", -34),
    { a: T.mundur, b: END, s: "fire/large", db: -27, up: 0.5, down: 0.05 },
  ];
  const CUES: Cue[] = [
    ...sapu(T.gores, 3.0, 0.42), { t: 0.05, s: "whoosh/soft", db: -12 }, { t: 0.02, s: "heartbeat/pulse", db: -12 }, into(S1),
    // rice gets dearer, money shrinks
    ...T_harga(T).flatMap((t, i): Cue[] => [{ t: t - 0.2, s: "paper/page", db: -13, max: 0.3 }, { t, s: "knock/wood", db: -10, rate: 0.9 + 0.06 * i, max: 0.3 }]), { t: 5.3, s: "whoosh/soft", db: -13 }, { t: 7.0, s: "whoosh/soft", db: -14, pan: -0.3 }, { t: T.susut, s: "paper/crumple", db: -11, max: 0.9 }, { t: 9.74, s: "coin/drop", db: -13, max: 0.5 }, { t: T.marah, s: "impact/deep", db: -13 }, into(S2),
    // four chairs
    { t: 12.3, s: "note/felt_piano", db: -13, rate: 0.75 }, { t: T.api, s: "boom/deep", db: -13, rate: 0.7 }, { t: T.api + 0.1, s: "swell/air", db: -14 }, into(S3),
    // the door comes down, the brush
    { t: T.tarik, s: "door/slide", db: -8, max: 0.8 }, { t: T.tutup, s: "impact/metal", db: -8, rate: 0.7, max: 0.8 }, { t: 17.4, s: "swell/air", db: -16 }, { t: 18.32, s: "metal/drop", db: -20, rate: 1.4, max: 0.15 }, ...sapu(T.tulis, T.selesai, 0.24, -10), { t: T.selesai, s: "heartbeat/pulse", db: -11 }, into(S4),
    { t: T.foto, s: "note/felt_piano", db: -13 }, into(S5),
    { t: T.bayang - 0.2, s: "whoosh/soft", db: -15, pan: 0.5, rate: 0.8 }, ...every(26.3, 28.5, 0.24, (t, i): Cue => ({ t, s: "step/concrete", db: -16, max: 0.3, rate: 0.85 + 0.05 * (i % 3), pan: 0.4 - 0.08 * i })), into(S6),
    // the storm, the fingers
    { t: 28.95, s: "thunder/distant", db: -13, max: 2 }, ...every(29.3, 31.4, 0.3, (t, i): Cue => ({ t, s: "paper/page", db: -15 - (i % 3), rate: 0.9 + 0.12 * (i % 3), pan: i % 2 ? 0.4 : -0.4, max: 0.4 })), { t: 32.2, s: "whoosh/soft", db: -12, pan: -0.3 }, { t: 33.0, s: "whoosh/soft", db: -12, pan: 0.3 }, { t: T.satu - 0.35, s: "whoosh_big/reverse", db: -14, max: 0.6 }, { t: T.satu, s: "impact/deep", db: -7 }, { t: T.satu, s: "boom/deep", db: -10 }, ...[35.3, 35.45, 35.7].map((t, i): Cue => ({ t, s: "whoosh/fast", db: -16, pan: [-0.4, 0.4, 0][i] })), { t: T.tanda - 0.3, s: "whoosh/fast", db: -14 }, { t: T.tanda, s: "knock/table", db: -8, rate: 0.75 }, into(S7),
    // the class
    { t: T.tatap, s: "sting/soft", db: -17, rate: 0.8 }, { t: T.kilat, s: "thunder/clap", db: -12, max: 1 }, into(S8),
    // feet
    ...every(41.75, 42.95, 0.4, (t, i): Cue => ({ t, s: "step/concrete", db: -9 + i, rate: 0.8, pan: -0.4 + 0.13 * i, max: 0.4 })), { t: T.berhenti, s: "step/concrete", db: -6, rate: 0.74, max: 0.5 }, ...every(43.7, 46.5, 0.92, (t): Cue => ({ t, s: "heartbeat/pulse", db: -8 })), ...every(T.pergi + 0.1, 47.7, 0.36, (t, i): Cue => ({ t, s: "step/concrete", db: -9 - 2 * i, rate: 0.8, pan: 0.1 + 0.15 * i, max: 0.4 })), into(S9),
    { t: 50.0, s: "whoosh/soft", db: -13 }, { t: T.abu, s: "note/felt_piano", db: -14, rate: 0.6 }, into(S10, -13),
    // one light after another
    ...every(T.lilin, 53.3, 0.33, (t, i): Cue => ({ t, s: "match/light", db: -21 + (i % 2), max: 0.4, pan: i % 2 ? 0.4 : -0.4, rate: 1.1 })), { t: 53.6, s: "note/singing_bowl", db: -17, max: 3 }, into(S11),
    // lanterns, the scraper
    ...every(T.lampion + 0.1, T.terang, 0.36, (t, i): Cue => ({ t, s: "note/kalimba", db: -18, rate: [1, 1.12, 1.26, 1.5][i % 4], pan: -0.4 + 0.1 * i })), { t: 58.9, s: "whoosh/soft", db: -13 }, ...every(T.kerok + 0.1, 61.6, 0.3, (t, i): Cue => ({ t, s: "step/gravel", db: -13 - (i % 2), rate: 1.5 + 0.1 * (i % 3), max: 0.2, pan: 0.2 })), { t: T.bekas, s: "note/felt_piano", db: -14, rate: 0.85 }, into(S12),
    { t: 64.4, s: "note/music_box", db: -17 }, { t: 67.3, s: "whoosh/soft", db: -14 }, { t: T.mundur, s: "whoosh_big/reverse", db: -12, max: 1 }, { t: 69.5, s: "heartbeat/pulse", db: -10 },
  ];
  return { CUES, BEDS };
};
const T_harga = (T: Waktu) => T.harga;
type Waktu = typeof import("./film").T;
/** the camera shakes only when something in the picture is struck: the door hits the ground, the fingers find him, the board falls on his neck */
export const JOLTS = [16.62, 34.3, 37.1];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
