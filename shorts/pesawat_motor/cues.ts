// Pesawat Motor · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste since "Babi Ngepet": transitions with whoosh/soft, never whoosh/deep or whoosh/long, effects quiet.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
const steps = (a: number, b: number, d: number, s = "step/grass", db = -16, pan = 0) => every(a, b, d, (t, i) => ({ t, s, db, max: 0.35, pan, rate: 0.94 + 0.05 * (i % 3) }));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
/** T, START, END come from film.ts */
export const cuesOf = (T: Record<string, number>, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.3, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more }), mesin = (a: number, b: number, db: number, rate: number, more: Partial<Bed> = {}): Bed => ({ a, b, s: MESIN, db, rate, up: 0.15, down: 0.15, ...more });
  const BEDS: Bed[] = [
    ...([[0, S1], [S3, S4], [S5, S6], [S6, S7], [S7, S8], [S11, END]] as const).map(([a, b]) => bed(a, b, "waves/sand", -30)), bed(S1, S2, "forest/morning", -31), bed(S2, S3, "forest/morning", -29), bed(S10, S11, "forest/morning", -29), bed(S4, S5, "night/crickets", -31), bed(S7, S8, "wind/open", -28), bed(S8, S9, "wind/open", -27), bed(S9, S10, "wind/open", -27),
    mesin(0, S1 - 0.2, -27, 1), mesin(S3 - 0.3, 19.7, -28, 0.85), mesin(T.tancap, T.brak, -23, 1.25, { up: 0.3, down: 0.03 }), mesin(S5 - 0.3, T.meledak, -26, 1.05, { down: 0.02 }), mesin(S6 - 0.3, T.gas, -27, 0.9), mesin(T.gas - 0.1, S7 - 0.2, -23, 1.3, { up: 0.3 }), mesin(S8 - 0.3, S9 - 0.2, -29, 1.15), mesin(S9 - 0.2, S10 - 0.2, -29, 1.25), mesin(S11 - 0.3, END, -28, 1.2, { down: 0.3 }),
    { a: 34.3, b: S7 - 0.2, s: "crowd/cheer", db: -25, up: 0.4, down: 0.4 }, { a: S11, b: END, s: "crowd/cheer", db: -34, up: 0.4, down: 0.3 },
  ];
  const CUES: Cue[] = [
    { t: 0.1, s: "cloth/rustle", db: -9, max: 0.5 }, { t: 0.16, s: "whoosh/fast", db: -14, max: 0.4 }, { t: 2.05, s: "sting/reveal", db: -19, max: 1 }, into(S1),
    // the workshop
    { t: T.tarik, s: "cloth/rustle", db: -8, max: 0.6 }, { t: 4.3, s: "whoosh/soft", db: -13 }, { t: T.sayap, s: "land/wood", db: -13, rate: 1.2 }, { t: T.sayap + 0.05, s: "cloth/rustle", db: -13, max: 0.3 }, ...[T.roda, T.roda2].flatMap((t, i): Cue[] => [{ t: t - 0.42, s: "pop/bubble", db: -11, rate: 0.85 + 0.12 * i }, { t, s: "metal/drop", db: -13, rate: 1.2 + 0.1 * i, max: 0.25 }]), { t: T.roda2 - 0.3, s: "land/dirt", db: -11 }, { t: 7.35, s: "metal/drop", db: -15, rate: 0.8, max: 0.3 }, { t: T.pasang, s: "impact/metal", db: -11, rate: 1.1 }, { t: T.pasang + 0.02, s: "land/wood", db: -12 }, { t: T.pasang + 0.42, s: "knock/wood", db: -12, rate: 1.1 },
    { t: 8.75, s: "cloth/rustle", db: -15, max: 0.3 }, { t: T.guru - 0.1, s: "pop/bubble", db: -11 }, { t: T.youtube - 0.1, s: "click/mouse", db: -9 }, { t: T.youtube, s: "note/pizzicato", db: -15 }, into(S2),
    // the neighbour
    { t: 11.9, s: "note/pizzicato", db: -14, rate: 0.8 }, { t: 12.1, s: "cloth/rustle", db: -17, max: 0.4, pan: 0.3 }, { t: 14.98, s: "note/pizzicato", db: -13, rate: 0.7 }, { t: 15.16, s: "note/pizzicato", db: -14, rate: 0.55 }, { t: 15.95, s: "step/grass", db: -14, max: 0.3 }, ...steps(T.dorong + 0.1, 17.9, 0.24, "step/grass", -13, -0.1), { t: T.dorong, s: "swing/creak", db: -15, max: 0.6 }, ...every(16.4, 17.1, 0.11, (t, i): Cue => ({ t, s: "wings/flap", db: -18, rate: 1.1 + 0.1 * (i % 2), max: 0.15, pan: i % 2 ? 0.3 : -0.4 })), into(S3),
    // it does not rise, it does not turn
    { t: 19.6, s: "blow/puff", db: -9 }, { t: 19.75, s: "swing/creak", db: -15, rate: 0.8, max: 0.5 }, { t: 21.0, s: "swing/creak", db: -14, rate: 1.4, max: 0.3 }, { t: 21.5, s: "swing/creak", db: -13, rate: 1.55, max: 0.3 }, { t: T.brak, s: "break/crate", db: -5, max: 1.2 }, { t: T.brak + 0.01, s: "impact/deep", db: -6 }, { t: T.brak + 0.12, s: "metal/drop", db: -13, max: 0.5 }, { t: 22.95, s: "land/dirt", db: -14, pan: 0.4 }, { t: 23.4, s: "note/pizzicato", db: -13, rate: 0.6 }, into(S4),
    // repaired, and failed again
    ...[24.62, 25.02, 25.42, 25.82].flatMap((t, i): Cue[] => [{ t, s: "impact/metal", db: -11, rate: 1.35 + 0.06 * i, max: 0.35 }]), into(S5), { t: T.meledak, s: "boom/heavy", db: -8, rate: 1.3, max: 0.9 }, { t: T.meledak + 0.05, s: "blow/puff", db: -9, rate: 0.7 }, { t: T.lepas, s: "metal/drop", db: -11, max: 0.4, pan: 0.3 }, { t: T.lepas + 0.16, s: "land/dirt", db: -9 }, { t: 28.4, s: "note/pizzicato", db: -13, rate: 0.55 }, into(S6),
    // the fifth try
    { t: T.gas - 0.05, s: "click/mouse", db: -12, rate: 0.7 }, ...every(30.3, 32.5, 0.299, (t, i): Cue => ({ t, s: "land/dirt", db: -12 - (i % 2), rate: 1.05 + 0.05 * (i % 3), max: 0.3 })), ...every(30.45, 32.6, 0.3, (t, i): Cue => ({ t, s: "swing/creak", db: -19, rate: 1.4 + 0.1 * (i % 2), max: 0.15 })), { t: T.angkat, s: "swell/air", db: -14 }, { t: T.terbang, s: "level_up/fanfare", db: -17, max: 1 }, into(S7),
    // the wind
    { t: 36.75, s: "cloth/rustle", db: -13, max: 0.4 }, { t: T.angin - 0.3, s: "whoosh/soft", db: -12, pan: -0.4 }, { t: T.belok, s: "whoosh/soft", db: -12, pan: 0.2, rate: 0.85 }, { t: T.bawah, s: "pop/bubble", db: -12, rate: 0.75 }, { t: T.atas, s: "pop/bubble", db: -11, rate: 1.2 }, { t: T.atas + 0.05, s: "cloth/rustle", db: -13, max: 0.3 }, into(S8),
    { t: 45.6, s: "whoosh/soft", db: -13, pan: -0.4 }, { t: T.tarikan, s: "swell/air", db: -14 }, { t: 49.05, s: "pop/bubble", db: -13, rate: 0.7 }, { t: T.dorongan, s: "pop/bubble", db: -11, rate: 1.15 }, { t: T.menang, s: "whoosh_big/gust", db: -13 }, { t: T.menang + 0.05, s: "shine/glint", db: -16 }, into(S9),
    { t: 53.5, s: "note/music_box", db: -16 }, { t: 53.9, s: "shine/glint", db: -17, rate: 1.2 }, into(S10),
    // not safe yet
    { t: 55.95, s: "paper/page", db: -13 }, ...steps(57.4, 58.4, 0.17, "step/grass", -14, -0.4), { t: 58.35, s: "paper/page", db: -12, pan: -0.3 }, { t: T.helm, s: "knock/wood", db: -10, rate: 1.3 }, { t: T.helm + 0.05, s: "pop/bubble", db: -14 }, into(S11),
    // the washing
    ...steps(60.3, 65.7, 0.21, "step/grass", -14), ...every(62.8, 65.4, 0.37, (t, i): Cue => ({ t, s: "cloth/rustle", db: -15, max: 0.3, rate: 0.9 + 0.1 * (i % 3), pan: i % 2 ? 0.3 : -0.3 })), { t: 61.9, s: "note/pizzicato", db: -14, rate: 0.6 }, { t: T.terbang2, s: "pop/bubble", db: -12, rate: 1.1 }, { t: 65.3, s: "whoosh/soft", db: -11 }, { t: 65.58, s: "cloth/rustle", db: -8, max: 0.4 },
  ];
  return { CUES, BEDS };
};
const MESIN = "lawn_mower/run";
/** the camera shakes only when something in the picture is struck: the engine sits down, the wall, the bang, the plane drops on its side */
export const JOLTS = [8.32, 22.4, 27.6, 28.11];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
