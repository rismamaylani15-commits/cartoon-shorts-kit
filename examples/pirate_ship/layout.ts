// Pirate ship example · LAYOUT: everything about WHERE things are and WHEN, as plain numbers and pure functions (no three.js, no browser).
// The scene reads it to place things; the checkers (checks.ts) read the SAME numbers to measure the shot without rendering it.
// Units: metres on the deck (x = towards the bow, y = up from the deck planks, z = to starboard). Characters work in D (head width): 1 D = D_SCALE m.

export const FPS = 30, FRAMES = 300, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D without a hat = 1.65 m; the hips (1.21 D) sit at 0.6 m and the bulwark (0.78 m) reaches the waist */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- marks on the deck (m) ----------
/** the barrel the captain leans on: standing on the deck, height H, centre of its base at `at` */
export const BARREL = { at: [2.35, -1.25] as [number, number], height: 0.9 };
/** barrel profile: radius at height y above its base (staves bulge in the middle: 0.86 R at the ends, R in the middle, R = 0.34 H) */
export const barrelRadius = (y: number, H = BARREL.height) => { const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5)), R = H * 0.34; return R * (1 - 0.56 * u * u); };
/** top of the lid (m above the deck): the lid sits 1.5 cm below the rim of the staves */
export const barrelLid = (H = BARREL.height) => H - 0.015;
/** radius of the lid you can put a hand on */
export const barrelLidRadius = (H = BARREL.height) => barrelRadius(H, H) * 0.85;

export const CAPTAIN_AT: [number, number] = [1.95, -0.8];
/** the deckhand walks in from aft (behind the mast) and stops near the captain */
export const DECKHAND_FROM: [number, number] = [-1.55, 1.0], DECKHAND_TO: [number, number] = [0.95, -0.02];
export const MAST_AT: [number, number] = [-0.75, 0], MAST_R = 0.17;

// ---------- timing (frames) ----------
export const BEATS = {
  walkStart: 18,          // the deckhand starts walking
  captainTurns: 70,       // the captain turns his head from the sea to the deckhand
  captainTalks: [92, 168] as [number, number],
  point: [112, 128] as [number, number],    // the captain raises his arm to point at the sea (anticipation before, hold after)
  deckhandGrins: 172,
  deckhandTalks: [196, 236] as [number, number],
  salute: [238, 252] as [number, number],
};
/** the captain's words (one word per entry, frames) */
export const CAPTAIN_WORDS = [
  { t: "The", f0: 92, f1: 97 }, { t: "wind", f0: 97, f1: 106 }, { t: "is", f0: 106, f1: 110 }, { t: "ours,", f0: 110, f1: 124 },
  { t: "lad!", f0: 126, f1: 138 }, { t: "Hoist", f0: 144, f1: 154 }, { t: "the", f0: 154, f1: 158 }, { t: "sail!", f0: 158, f1: 168 },
];
export const DECKHAND_WORDS = [{ t: "Aye,", f0: 196, f1: 208 }, { t: "aye,", f0: 208, f1: 218 }, { t: "captain!", f0: 218, f1: 236 }];

// ---------- the camera: one continuous take, mounted on the ship (it pitches and rolls with the deck) ----------
// Like the target style (measured, references/camera_and_cuts.md): low (≈ 0.8 × the characters' height), moving on ~2/3 of the frames,
// symmetric ease-in-out glides of 23 f between framings (~6 moves per 10 s), a slow push-in while it holds, a stronger push on the
// emphasis word, a dutch tilt on the order, and short impact shakes that flip side every frame. Always on the same side of the
// line between the two characters (screen direction never flips). No cuts.
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
type V3m = [number, number, number];
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3m;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t));   // symmetric: as long to speed up as to slow down
const GLIDE = 23, PUSH = 0.0014;   // frames per glide; push-in while holding (fraction of the field per frame)
/** framings (deck m): the glide to each one starts at f */
const FRAMINGS: { f: number; pos: V3m; target: V3m; fov: number }[] = [
  { f: 0, pos: [4.9, 1.3, 1.25], target: [1.4, 1.0, -0.6], fov: 52 },      // wide and low: the captain at his barrel, the sea; the deckhand walks in
  { f: 62, pos: [3.7, 1.3, 0.75], target: [1.95, 1.22, -0.8], fov: 46 },   // medium on the captain as he turns to the deckhand
  { f: 128, pos: [2.75, 1.3, 1.45], target: [0.95, 1.18, -0.02], fov: 44 }, // the deckhand's reaction to the point, the captain at the frame edge
  { f: 172, pos: [2.5, 1.28, 1.25], target: [0.95, 1.2, -0.02], fov: 46 }, // close on the deckhand's grin and his answer
  { f: 238, pos: [4.6, 1.35, 1.7], target: [1.5, 1.0, -0.45], fov: 52 },  // two-shot for the salute and the laugh
];
/** stronger push-ins on emphasis (fraction of the field per frame, over n frames) */
const EMPHASIS = [{ f: 110, n: 35, rate: 0.006 }, { f: 196, n: 30, rate: 0.002 }];
/** impact shakes: px at 1920 high, flipping side every frame, gone in 7 f */
const SHAKES = [{ f: 144, px: 9 }, { f: 252, px: 6 }];
const framingAt = (F: number): { pos: V3m; target: V3m; fov: number } => {
  let i = 0; while (i + 1 < FRAMINGS.length && F >= FRAMINGS[i + 1].f) i++;
  const k = FRAMINGS[i], hold = (fr: { pos: V3m; target: V3m; fov: number }, f0: number) => ({ ...fr, fov: fr.fov * Math.pow(1 - PUSH, F - f0) });
  if (i === 0) return hold(k, k.f);
  const from = framingAt(k.f - 1e-6), u = ease((F - k.f) / GLIDE), to = hold(k, k.f + GLIDE);
  return { pos: lerp3(from.pos, k.pos, u), target: lerp3(from.target, k.target, u), fov: from.fov + (to.fov - from.fov) * u };
};
/** deck-local camera at frame F (fractional frames allowed: 60 fps renders) */
export const shipCam = (F: number): Shot => {
  const s = framingAt(F);
  let fov = s.fov; for (const e of EMPHASIS) fov *= Math.pow(1 - e.rate, Math.min(e.n, Math.max(0, F - e.f)));
  // dutch tilt on the captain's order ("Hoist the sail!"), back to level for the deckhand's close-up
  const r = (a: number, b: number) => ease((F - a) / (b - a)), roll = 3.6 * r(144, 162) * (1 - r(176, 194));
  // impact shakes: sideways and up, opposite sign every frame, decaying
  const target = [...s.target] as V3m, dist = Math.hypot(...s.pos.map((v, j) => v - s.target[j])), radPerPx = ((fov * Math.PI) / 180) / 1920;
  for (const k of SHAKES) { const d = F - k.f; if (d >= 0 && d < 7) { const a = k.px * radPerPx * dist * (1 - d / 7) * (Math.floor(d) % 2 ? -1 : 1); target[2] += a; target[1] += 0.5 * a; } }
  return { pos: s.pos, target, fov, roll };
};
