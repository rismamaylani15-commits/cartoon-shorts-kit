// Norton · LAYOUT: where things are and when, as plain numbers and pure functions (no three.js, no browser).
// The scene and the checkers read the same numbers. Units: metres in the world. y = up (sea level 0), x = along the street
// (towards the bow of the wharf = −x), z = towards the bay (+z) / inland (−z). Characters work in D: 1 D = D_SCALE m.
import WORDS from "./voice/words_id.json";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
/** the voice: 65.54 s (voice_prep.py) → frames at 30 fps; the performance is written in these frames */
export const FRAMES = 1967;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

/** word clock: one entry per spoken word, frames at 30 fps */
export type Word = { t: string; f0: number; f1: number };
export const WORDS_F: Word[] = (WORDS as { w: string; a: number; b: number }[]).map((w) => ({ t: w.w, f0: Math.round(w.a * FPS), f1: Math.max(Math.round(w.a * FPS) + 1, Math.round(w.b * FPS)) }));
/** frame of the n-th (1-based) occurrence of a word (punctuation ignored, case ignored) */
export const at = (word: string, n = 1): number => {
  const k = word.toLowerCase(); let c = 0;
  for (const w of WORDS_F) if (w.t.toLowerCase().replace(/[^a-z0-9-]/g, "") === k && ++c === n) return w.f0;
  throw new Error(`word "${word}" #${n} is not in words_id.json`);
};

// ---------- the world (m) ----------
/** street level: the town stands on a quay this high above the sea */
export const STREET_Y = 1.6;
/** the street runs along x; storefronts face the bay at z = FRONT_Z, the boardwalk in front of them, the road, then the quay edge */
export const FRONT_Z = -6, BOARDWALK_Z = -4.6, ROAD_Z: [number, number] = [-3.2, 3.4], QUAY_Z = 4.2;
export const STREET_X: [number, number] = [-34, 30];
/** storefronts, left to right (x of the centre, width, height, colour, sign) */
export const SHOPS = [
  { x: -27, w: 6, h: 7.2, color: "#7a8f6a", sign: "GENERAL STORE", kind: "store" },
  { x: -20.6, w: 6.2, h: 8.6, color: "#c9b48a", sign: "BANK", kind: "bank" },
  { x: -14, w: 6.4, h: 7.6, color: "#8f5a3e", sign: "POLICE", kind: "police" },
  { x: -7.2, w: 6.8, h: 8.2, color: "#4f6f8f", sign: "THE BULLETIN", kind: "bulletin" },
  { x: -0.2, w: 6.6, h: 7.4, color: "#b0573e", sign: "SALOON", kind: "saloon" },
  { x: 6.6, w: 6.2, h: 9.4, color: "#d8c9a8", sign: "HOTEL", kind: "hotel" },
  { x: 13.2, w: 6.4, h: 7.0, color: "#6a7a9a", sign: "BAKERY", kind: "bakery" },
  { x: 19.8, w: 6.2, h: 7.8, color: "#9a6a8a", sign: "TAILOR", kind: "tailor" },
  { x: 26.2, w: 6.0, h: 7.0, color: "#7f9a7a", sign: "BARBER", kind: "barber" },
] as const;
/** the wharf: a pier into the bay at the west end of the street, the mountain of rice on it, ships along it */
export const PIER = { x: [-33, -25] as [number, number], z: [QUAY_Z, 30] as [number, number], y: STREET_Y };
export const RICE_AT: [number, number, number] = [-29, STREET_Y, 12];
export const SHIPS_AT: { x: number; z: number; ry: number }[] = [{ x: -39, z: 18, ry: Math.PI / 2 }, { x: -19.5, z: 20, ry: -Math.PI / 2 }, { x: -2, z: 60, ry: 2.6 }];
/** the bridge across the bay (row 25 only), far out */
export const BRIDGE = { z: 380, x: [-600, 800] as [number, number], deckY: 40, towerY: 135, towers: [-25, 125] };
/** the far shore across the bay (hills), seen behind the bridge */
export const FAR_SHORE_Z = 900;
/** trees and shrubs (ProcThreeTree GLBs in public/trees, built by tools/trees): [kind, x, z, scale] in world metres, on the ground they stand on */
export const PLANTS: [kind: "cypress" | "oak" | "coyote_brush" | "elderberry", x: number, z: number, scale: number][] = [
  // the hills behind the town (their foot rises from z ≈ -36): tall cypresses on the skyline
  ["cypress", -58, -48, 1.6], ["cypress", -30, -44, 1.4], ["cypress", -6, -52, 1.7], ["cypress", 18, -46, 1.5], ["cypress", 44, -50, 1.6], ["oak", -42, -40, 1.4], ["oak", 30, -40, 1.3],
  // the ends of the street and the quay
  ["oak", -38.5, -1.0, 1.1], ["oak", 34.5, -2.0, 1.0], ["cypress", 37, 2.6, 0.9],
  ["coyote_brush", -35.5, 2.8, 1.0], ["coyote_brush", -36.8, -3.5, 1.1], ["elderberry", -37.5, 0.6, 1.0], ["coyote_brush", 32.5, 3.2, 0.9], ["elderberry", 33.4, -4.6, 1.0],
  ["coyote_brush", 31.6, 0.4, 0.8], ["coyote_brush", -24.2, 3.6, 0.7], ["coyote_brush", 12.5, 3.7, 0.6], ["elderberry", -40.5, 3.0, 0.9],
];
/** Norton's crate (the soapbox of the hook) */
export const CRATE_AT: [number, number, number] = [-2.6, STREET_Y, -1.2];

// ---------- the camera (stills for now; the shot list comes with the animation) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
/** the set still (stop 3): the street from the quay edge, low, the bay and the wharf on the left */
export const SET_STILLS: Record<string, Shot> = {
  street: { pos: [4.5, STREET_Y + 1.35, 2.6], target: [-8, STREET_Y + 2.4, -5.2], fov: 62, roll: 0 },
  wharf: { pos: [-17.5, STREET_Y + 2.0, 5.5], target: [-30, STREET_Y + 2.6, 17], fov: 66, roll: 0 },
  bulletin: { pos: [-6.4, STREET_Y + 1.4, -1.6], target: [-7.2, STREET_Y + 1.6, -7.5], fov: 56, roll: 0 },
  cast0: { pos: [-6.8, STREET_Y + 1.0, 6.2], target: [-6.8, STREET_Y + 0.85, -1.2], fov: 50, roll: 0 },
  cast1: { pos: [-2.2, STREET_Y + 1.0, 6.2], target: [-2.2, STREET_Y + 0.85, -1.2], fov: 50, roll: 0 },
  bay: { pos: [-10, STREET_Y + 3.5, 3.6], target: [50, 58, 380], fov: 52, roll: 0 },
};

/** a standing barrel (props.ts deckBarrel): height H; profile radius at height y above its base */
export const BARREL = { at: [-4.8, -4.9] as [number, number], height: 0.9 };
export const barrelRadius = (y: number, H = BARREL.height) => { const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5)), R = H * 0.34; return R * (1 - 0.56 * u * u); };
export const barrelLid = (H = BARREL.height) => H - 0.015;
export const barrelLidRadius = (H = BARREL.height) => barrelRadius(H, H) * 0.85;
