// Kaca Tegang · CUES: every effect on the second of its movement, and a bed for every place. The film takes its shakes from this list (kit/toon/quake.ts), sound.ts makes and mixes it.
// The user's taste: a whoosh ONLY where the scene changes (`into`), always whoosh/soft; effects quiet; no sound that is like a voice.
import { jolts } from "../../kit/toon/quake";
export type Cue = { t: number; s: string; db: number; pan?: number; rate?: number; max?: number };
/** a sound that lasts: from a to b, looped, with soft ends */
export type Bed = { a: number; b: number; s: string; db: number; rate?: number; up?: number; down?: number };
const every = (a: number, b: number, d: number, f: (t: number, i: number) => Cue) => Array.from({ length: Math.floor((b - a) / d + 1e-6) + 1 }, (_, i) => f(a + i * d, i));
/** the whip to the next place: its rush is there when the place changes */
const into = (t: number, db = -9): Cue => ({ t: t - 0.23, s: "whoosh/soft", db });
const lari = (a: number, b: number, d: number, db: number, s = "STONE"): Cue[] => every(a, b, d, (t, i) => ({ t, s, db: db - (i % 2), rate: 0.95 + 0.08 * (i % 3), max: 0.3 }));
/** a drop of glass turns to powder; a pane falls to crumbs */
const bubuk = (t: number, db = -5): Cue[] => [{ t, s: "BULB", db }, { t: t + 0.02, s: "PECAH", db: db - 3, rate: 1.25 }, { t: t + 0.25, s: "SPARKLE", db: db - 12, max: 1 }], prang = (t: number, db = -4): Cue[] => [{ t, s: "PECAH", db }, { t: t + 0.05, s: "BULB", db: db - 4, rate: 0.8 }, ...every(t + 0.35, t + 0.95, 0.2, (q, i): Cue => ({ t: q, s: "ES", db: db - 9 - 2 * i, rate: 1.4 + 0.1 * i, max: 0.4 }))];
/** the hammer on glass that does not break */
const ketuk = (t: number, db = -7): Cue => ({ t, s: "KETUK", db, max: 0.5, rate: 1.05 });
export const cuesOf = (T: Waktu, START: number[], END: number): { CUES: Cue[]; BEDS: Bed[] } => {
  const [, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18] = START, bed = (a: number, b: number, s: string, db: number, more: Partial<Bed> = {}): Bed => ({ a: a ? a - 0.4 : 0, b: b === END ? END : b - 0.2, s, db, up: a ? 0.4 : 0.05, down: b === END ? 0.05 : 0.4, ...more });
  const BEDS: Bed[] = [bed(0, S1, "BIRD", -36), bed(S2, S3, "BIRD", -36), bed(S4, S4 + 2.95, "API", -27, { down: 0.15 }), bed(S8, S9, "BIRD", -36), bed(S10, S11, "wind/open", -27), bed(S11, S12, "BIRD", -36), bed(S13, S14, "BIRD", -31), bed(S14, 97.4, "API", -28), bed(S14, S15, "factory/workshop", -38), bed(S17, S18, "factory/workshop", -38), bed(S16, S17, "night/crickets", -35), bed(S17, S18, "API", -29), bed(S18, END, "BIRD", -36)];
  const CUES: Cue[] = [
    // hit, whole; the tail, powder
    ...T.palu.map((t, i) => ketuk(t, -6 - i)), ...bubuk(T.patah + 0.05), { t: 7.1, s: "note/kalimba", db: -15, rate: 0.75 }, into(S1),
    ...every(8.4, 9.9, 0.3, (t, i): Cue => ({ t, s: "SIKAT", db: -19, rate: 1.1 + 0.1 * (i % 2), max: 0.22 })), ...prang(T.sendiri), { t: 11.52, s: "TIK", db: -14, max: 0.3 }, into(S2),
    // steel, glass, cracker
    { t: T.baja, s: "BAJA", db: -9, max: 1.1 }, { t: T.kerupuk, s: "KRIUK", db: -7, max: 0.6 }, ...every(18.3, 19.0, 0.35, (t, i): Cue => ({ t, s: "KETUK", db: -16 - i, rate: 1.3, max: 0.25 })), into(S3),
    // the king's hall
    ...lari(19.6, 21.9, 0.3, -15), ...[0, 1, 2, 3, 4].map((i): Cue => ({ t: 22.35 + 0.2 * i, s: "KETUK", db: -13, rate: 1.1 + 0.12 * i, max: 0.3 })), { t: 27.0, s: "KELUK", db: -15, max: 0.5 }, { t: 29.12, s: "KETUK", db: -14, rate: 0.9, max: 0.3 }, ...T.palu3.map((t) => ketuk(t, -6)), ...bubuk(T.duar, -3), { t: T.duar, s: "impact/deep", db: -8, max: 1.2 }, { t: 34.9, s: "note/kalimba", db: -14, rate: 0.67 }, { t: 36.15, s: "note/kalimba", db: -14, rate: 0.6 },
    ...[37.7, 38.35, 39.0, 39.65].map((t, i): Cue => ({ t, s: "PAPER", db: -10, rate: 1 + 0.08 * i, max: 0.4 })), into(S4),
    // molten glass, cold water
    { t: T.jatuh + 0.32, s: "CEBUR", db: -8, max: 0.7 }, { t: T.jatuh + 0.36, s: "DESIS", db: -9, max: 0.8 }, into(S5),
    { t: 45.1, s: "ES", db: -10, max: 0.9 }, { t: 48.65, s: "DESIS", db: -16, max: 0.9, rate: 0.8 }, { t: 50.3, s: "ES", db: -14, max: 0.8, rate: 0.8 }, { t: 53.45, s: "impact/deep", db: -12, max: 0.9 }, { t: 55.15, s: "impact/deep", db: -13, max: 0.9, rate: 0.85 }, into(S6),
    // the narrow door
    ...every(57.5, 59.0, 0.5, (t, i): Cue => ({ t, s: "knock/wood", db: -14 - i, rate: 0.8, max: 0.3 })), { t: 59.05, s: "POP", db: -9, max: 0.4 }, into(S7),
    { t: 61.95, s: "ES", db: -10, max: 0.9, rate: 1.1 }, { t: 64.35, s: "impact/deep", db: -10, max: 0.8 }, { t: 65.52, s: "POP", db: -9, max: 0.4 }, into(S8),
    // the machine counts
    ...every(67.35, 68.95, 0.2, (t, i): Cue => ({ t, s: "TIK", db: -17, rate: 1 + 0.08 * i, max: 0.2 })), { t: 69.0, s: "NADA", db: -11, max: 1.2 }, { t: 71.2, s: "BAJA", db: -14, max: 0.9 }, into(S9),
    ...lari(74.2, 75.4, 0.4, -18), { t: T.putus, s: "TIK", db: -5, rate: 1.4, max: 0.3 }, { t: T.putus + 0.02, s: "BULB", db: -10, rate: 1.3 }, ...every(76.3, 78.2, 0.25, (t, i): Cue => ({ t, s: "ES", db: -15, rate: 1.4 + 0.05 * i, max: 0.24 })), { t: 80.65, s: "ES", db: -9, max: 1.0 }, { t: 81.6, s: "ES", db: -9, max: 1.0, rate: 1.15 }, into(S10),
    ...every(83.0, 85.6, 0.24, (t, i): Cue => ({ t, s: "ES", db: -14 + 0.4 * i, rate: 1.2 + 0.05 * i, max: 0.26 })), ...prang(85.95, -5), into(S11),
    { t: T.rekam - 0.02, s: "KAMERA", db: -7, max: 0.4 }, ...bubuk(T.rekam + 0.06, -9), ...every(T.rekam + 0.35, T.rekam + 1.35, 0.2, (t, i): Cue => ({ t, s: "KAMERA", db: -14, rate: 1.2 + 0.04 * i, max: 0.18 })), into(S12),
    // the shower door, the car
    ...[90.98, 91.35, 91.72].map((t): Cue => ({ t, s: "PINTU", db: -10, max: 0.35 })), into(S13), ...[93.0, 93.37, 93.74].map((t): Cue => ({ t, s: "PINTU", db: -11, max: 0.35, rate: 1.1 })), { t: 94.72, s: "NADA", db: -15, max: 0.9 }, into(S14),
    // the factory
    { t: 96.55, s: "ANGIN", db: -9, max: 1.4 }, { t: 97.85, s: "impact/deep", db: -13, max: 0.8 }, { t: 98.7, s: "impact/deep", db: -14, max: 0.8, rate: 0.85 }, { t: 99.2, s: "ROLL", db: -20, max: 1.1 }, { t: T.pukul, s: "KETUK", db: -4, rate: 0.7, max: 0.7 }, { t: T.pukul, s: "impact/deep", db: -12, max: 0.6, rate: 1.2 }, ...prang(T.hancur, -3), { t: T.hancur, s: "impact/deep", db: -11, max: 0.9 }, ...prang(T.biasa, -5), { t: T.biasa + 0.45, s: "PECAH", db: -11, rate: 0.75 }, into(S15),
    // the stowaway
    ...every(110.5, 112.6, 0.507, (t, i): Cue => ({ t, s: "NEXT", db: -15, rate: 0.7 + 0.05 * (i % 2), max: 0.2 })), { t: 113.0, s: "NADA", db: -13, rate: 0.75, max: 1 }, { t: 116.5, s: "POP", db: -13, max: 0.4 }, ...[118.75, 119.4, 120.05].map((t): Cue => ({ t, s: "PAPER", db: -11, max: 0.4 })), ...every(118.4, 120.9, 0.5, (t): Cue => ({ t, s: "JAM", db: -15, max: 0.3 })), { t: 121.9, s: "TIK", db: -10, max: 0.3 }, { t: 125.0, s: "KERET", db: -13, max: 1.3 }, { t: 126.0, s: "impact/deep", db: -13, max: 0.9 }, { t: T.batin, s: "ES", db: -5, max: 1.1 }, { t: T.batin + 0.6, s: "ES", db: -7, max: 1.0, rate: 0.85 }, into(S16),
    ...prang(T.prang, -1), { t: T.prang, s: "impact/deep", db: -10, max: 1.2 }, ...lari(T.prang + 0.16, 133.3, 0.13, -14), { t: 134.45, s: "note/kalimba", db: -13, rate: 1.2 }, into(S17),
    { t: 137.4, s: "ROLL", db: -20, max: 1.0 }, { t: 138.5, s: "NADA", db: -15, max: 0.8 }, ...prang(T.panggang, -7), into(S18),
    // the same tension
    ketuk(T.palu5, -6), { t: 145.35, s: "NADA", db: -15, rate: 0.75, max: 1 }, ...bubuk(T.lagi + 0.05, -5), { t: 151.15, s: "KETUK", db: -13, rate: 0.95, max: 0.3 },
  ];
  const nama = (s: string) => NAMA[s as keyof typeof NAMA] ?? s;
  return { CUES: CUES.map((c) => ({ ...c, s: nama(c.s) })), BEDS: BEDS.map((b) => ({ ...b, s: nama(b.s) })) };
};
const NAMA = { BIRD: "forest/morning", BULB: "bulb/burst", PECAH: "break/glass", ES: "ice/crack", KETUK: "glass/tap", PINTU: "glass/knock", SPARKLE: "sparkle/burst", TIK: "tick/glass", BAJA: "anvil/strike", KRIUK: "egg/crack", CEBUR: "splash/plunge", DESIS: "water/sizzle", PAPER: "page/turn", STONE: "step/tile", POP: "bubblewrap/pop", KAMERA: "camera/shutter", JAM: "clock/mechanical", NADA: "note/felt_piano", NEXT: "next/step", ANGIN: "water/sizzle", API: "fire/small", ROLL: "office_chair/roll", KERET: "knuckles/crack", SIKAT: "pencil/write", KELUK: "ice/cubes" };
type Waktu = typeof import("./film").T;
/** the camera shakes only when something bursts: the king's DUAR, the tempered pane, PRANG in the night */
export const JOLTS = [32.8, 104.12, 132.56];
export const shakesOf = (cues: Cue[]) => jolts(cues, JOLTS);
