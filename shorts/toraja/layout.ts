// Toraja · LAYOUT: where things are and when, as plain numbers and pure functions (no three.js, no browser).
// The scene and the checkers read the same numbers. Units: metres. y = up (valley floor 0), x = east, z = south.
// Characters work in D: 1 D = D_SCALE m.
//   the village (tongkonan row facing south, rice barns across the yard) at the origin; rice terraces climb to the east;
//   the burial cliff to the west (its face looks east, +x); the path runs from the village to the cliff foot.
//   The old forest of the legend is a separate place far to the north (z = FOREST.z), reached only through a white flash.
import WORDS from "./voice/words_id.json";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the voice: 58.35 s (voice_prep.py) → frames at 30 fps; the performance is written in these frames (+ 1.5 s of tail) */
export const FRAMES = 1796;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

/** word clock: one entry per spoken word, frames at 30 fps */
export type Word = { t: string; f0: number; f1: number };
export const WORDS_F: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w, f0: Math.round(w.a * FPS), f1: Math.max(Math.round(w.a * FPS) + 1, Math.round(w.b * FPS)) }));
/** frame of the n-th (1-based) occurrence of a word (punctuation and case ignored) */
export const at = (word: string, n = 1): number => {
  const k = word.toLowerCase(); let c = 0;
  for (const w of WORDS_F) if (w.t.toLowerCase().replace(/[^a-z0-9'-]/g, "") === k && ++c === n) return w.f0;
  throw new Error(`word "${word}" #${n} is not in words_id.json`);
};

// ---------- the village ----------
/** tongkonan (ancestral houses): a row facing south (+z) on the north side of the yard; x of the centre and a size factor */
export const HOUSES: { x: number; z: number; s: number }[] = [{ x: -27, z: -14, s: 0.9 }, { x: -9, z: -15, s: 1.08 }, { x: 9, z: -15, s: 1.0 }, { x: 27, z: -14, s: 0.92 }];
/** rice barns (alang) facing the houses across the yard (they face north, −z) */
export const BARNS: { x: number; z: number }[] = [{ x: -24, z: 13 }, { x: -9, z: 14 }, { x: 6, z: 14 }, { x: 21, z: 13 }];
/** the rice terraces: a hill to the east, stepped; region and step height (m) */
export const TERRACE = { x: [34, 190] as [number, number], z: [-110, 110] as [number, number], step: 1.4, top: 46 };
/** height of the terraced hill (before the steps), 0 at its west edge */
export const terraceHill = (x: number, z: number) => {
  const u = Math.min(1, Math.max(0, (x - TERRACE.x[0]) / (TERRACE.x[1] - TERRACE.x[0])));
  return TERRACE.top * Math.pow(u, 1.25) * (1 - 0.25 * Math.pow(Math.abs(z) / TERRACE.z[1], 2)) + 6 * Math.sin(z * 0.035 + x * 0.012) * u;
};

// ---------- the burial cliff ----------
/** the cliff face: a vertical wall at x = CLIFF.x looking east; from z0 to z1, CLIFF.h high */
export const CLIFF = { x: -112, z: [-70, 70] as [number, number], h: 58 };
/** how far the rock bulges out of the wall (+x) at height y, along z (m); the holes and the balcony sit on this surface */
export const cliffBulge = (y: number, z: number) => 1.1 * Math.sin(z * 0.21 + y * 0.13) + 0.7 * Math.sin(z * 0.53 - y * 0.31) + 0.5 * Math.sin(y * 0.6 + z * 0.08);
/** tomb holes (liang) cut in the face: [y, z, w, h] */
export const HOLES: [number, number, number, number][] = [
  [9, -26, 1.3, 1.2], [13, -18, 1.2, 1.2], [8, -12, 1.1, 1.0], [18, -9, 1.4, 1.3], [24, -2, 1.2, 1.1], [17, 13, 1.3, 1.2], [26, 9, 1.2, 1.2],
  [10, 18, 1.2, 1.1], [14, 25, 1.4, 1.3], [21, 30, 1.2, 1.2], [30, -14, 1.3, 1.2], [33, 20, 1.2, 1.1], [7, 30, 1.1, 1.0], [27, -24, 1.2, 1.1],
];
/** the balcony of the tau-tau (wooden effigies): a niche [y floor, z centre, width] */
export const BALCONY = { y: 9.5, z: 4, w: 9, h: 3.2, depth: 2.2 };
/** where the families open the coffins: a flat ground at the cliff foot */
export const RITE = { x: -100, z: 3 };
/** the coffins (erong) brought down for the rite, at the cliff foot: [x, z, turn] */
export const COFFINS: [number, number, number][] = [[-101.5, 1.2, 0.12], [-102.2, 6.4, -0.08], [-104.8, -3.2, 0.3]];
/** the path from the village yard to the cliff foot (x, z) */
export const PATH: [number, number][] = [[-14, 0], [-36, 3], [-55, 9], [-72, 6], [-88, 2], [-98, 3]];

// ---------- the old forest (the legend) ----------
export const FOREST = { x: 0, z: -1600, r: 90 };
/** the hunter finds the body under the big tree; the grave is dug beside it */
export const BIG_TREE: [number, number] = [FOREST.x - 4, FOREST.z - 6];
export const GRAVE: [number, number] = [FOREST.x + 2.5, FOREST.z - 1.5];

/** plants (ProcThreeTree GLBs in public/trees): [kind, x, z, scale] */
export type PlantKind = "banyan" | "bamboo" | "banana" | "tree_fern" | "coffee";
export const PLANTS: [kind: PlantKind, x: number, z: number, scale: number][] = [
  // bamboo clumps and banana behind and between the houses
  ["bamboo", -40, -30, 1.1], ["bamboo", -18, -34, 1.0], ["bamboo", 2, -36, 1.2], ["bamboo", 20, -33, 1.0], ["bamboo", 40, -28, 1.1],
  ["banana", -34, -6, 1.0], ["banana", 36, -6, 1.1], ["banana", -2, -27, 0.9], ["banana", 15, 24, 1.0], ["banana", -33, 22, 0.9],
  ["coffee", 31, 5, 1.0], ["coffee", 33, 10, 0.9], ["coffee", -36, 9, 1.0], ["coffee", 30, 18, 0.8],
  // along the path and at the cliff foot
  ["banyan", -80, -22, 0.9], ["bamboo", -62, 20, 1.0], ["banana", -48, -6, 0.9], ["coffee", -66, -4, 1.0], ["tree_fern", -94, 16, 1.0], ["tree_fern", -96, -12, 1.1], ["bamboo", -86, 24, 0.9],
  // the old forest
  ["banyan", BIG_TREE[0], BIG_TREE[1], 1.5], ["banyan", FOREST.x - 30, FOREST.z - 24, 1.3], ["banyan", FOREST.x + 26, FOREST.z - 30, 1.4], ["banyan", FOREST.x + 34, FOREST.z + 10, 1.2],
  ["banyan", FOREST.x - 34, FOREST.z + 16, 1.3], ["banyan", FOREST.x + 8, FOREST.z - 48, 1.6],
  ["tree_fern", FOREST.x - 10, FOREST.z + 6, 1.0], ["tree_fern", FOREST.x + 12, FOREST.z - 10, 1.2], ["tree_fern", FOREST.x - 16, FOREST.z - 16, 1.1], ["tree_fern", FOREST.x + 18, FOREST.z + 4, 0.9],
  ["bamboo", FOREST.x - 22, FOREST.z - 2, 1.0], ["bamboo", FOREST.x + 22, FOREST.z - 18, 1.1], ["coffee", FOREST.x - 6, FOREST.z + 12, 0.9], ["coffee", FOREST.x + 7, FOREST.z + 9, 1.0],
];

// ---------- the set stills (stop 3) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
export const SET_STILLS: Record<string, Shot> = {
  /** the valley from above the terraces: the tongkonan row, the cliff far behind */
  village: { pos: [44, 16, 34], target: [-6, 5, -10], fov: 58, roll: 0 },
  /** step 4: the cast line-up on the yard */
  cast: { pos: [-3.3, 1.0, 9.5], target: [-3.3, 0.75, 3], fov: 50, roll: 0 },
  cast2: { pos: [3.3, 1.0, 9.5], target: [3.3, 0.75, 3], fov: 50, roll: 0 },
  /** the rice terraces climbing east of the village */
  terraces: { pos: [18, 12, 46], target: [100, 18, 0], fov: 60, roll: 0 },
  /** the cliff foot: the coffins, the balcony of tau-tau and the holes above */
  cliff: { pos: [-86, 2.2, 12], target: [-110, 9, 2], fov: 62, roll: 0 },
  /** the old forest: the big tree in the mist */
  forest: { pos: [FOREST.x + 10, 2.2, FOREST.z + 16], target: [BIG_TREE[0], 4, BIG_TREE[1]], fov: 60, roll: 0 },
  /** dusk over the cliff and the houses (the ending) */
  dusk: { pos: [-60, 28, 30], target: [-110, 16, -4], fov: 60, roll: 0 },
};
