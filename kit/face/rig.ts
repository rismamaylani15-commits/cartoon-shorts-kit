// kit/face · THE FACIAL RIG: a flat set of continuous controls (blendshape-like weights) for the kit's 2D face.
// The face stays the kit's drawing (heavy-lid eyes, thick brows, lens mouth); the rig only moves and bends its curves.
// Side convention = the kit's: L = the character's left = +1 = right of the image.
// Pure data + pure functions: no randomness, no three.js, so any frame renders on its own and tests run in node.

export const RIG_KEYS = [
  "eyeL_upper", "eyeR_upper",   // −1 wide open (lid lifts) … 0 rest … 1 closed
  "eyeL_lower", "eyeR_lower",   // 0 rest … 1 squint (lower lid rises)
  "gazeX", "gazeY",             // −1..1: pupils right of the image (+x) / down (+y)
  "pupil",                      // −1 small … 1 dilated
  "focus",                      // 0 far … 1 near (pupils converge)
  "browL_raise", "browR_raise", // −1 down … 1 up
  "browL_inner", "browR_inner", // −1 inner end down (anger) … 1 inner end up (worry)
  "cheekL", "cheekR",           // 0..1 cheek raise (pushes the lower lid up, a cheek line)
  "jaw",                        // 0..1 jaw open
  "smileL", "smileR",           // −1 frown corner … 1 smile corner (per side = asymmetry)
  "wide", "round",              // −1..1 mouth width; 0..1 rounded (O / U)
  "press",                      // 0..1 lip compression (thin lips, M B P closure)
  "upperLip", "lowerLip",       // 0..1 upper lip raise / lower lip drop
  "teeth", "tongue",            // 0..1 visibility inside an open mouth
  "mouthX",                     // −1..1 mouth shift (image x)
  "nose", "sneerL", "sneerR",   // 0..1 nose wrinkle, one-sided sneer
  "shade",                      // 0..1 strength of the soft shadow/crease layer (eye bags, frown lines)
] as const;
export type RigKey = (typeof RIG_KEYS)[number];
export type FaceRig = Record<RigKey, number>;
export type RigDelta = Partial<FaceRig>;

const RANGE: Partial<Record<RigKey, [number, number]>> = {
  eyeL_lower: [0, 1], eyeR_lower: [0, 1], focus: [0, 1], cheekL: [0, 1], cheekR: [0, 1], jaw: [0, 1], round: [0, 1], press: [0, 1],
  upperLip: [0, 1], lowerLip: [0, 1], teeth: [0, 1], tongue: [0, 1], nose: [0, 1], sneerL: [0, 1], sneerR: [0, 1], shade: [0, 1],
};
export const rangeOf = (k: RigKey): [number, number] => RANGE[k] ?? [-1, 1];
export const NEUTRAL_RIG: FaceRig = Object.fromEntries(RIG_KEYS.map((k) => [k, 0])) as FaceRig;

export const clampRig = (r: FaceRig): FaceRig => {
  const o = { ...r };
  for (const k of RIG_KEYS) { const [a, b] = rangeOf(k); o[k] = Math.min(b, Math.max(a, Number.isFinite(o[k]) ? o[k] : 0)); }
  return o;
};
/** neutral + Σ w·delta, clamped */
export function sumRig(parts: { d: RigDelta; w: number }[], base: FaceRig = NEUTRAL_RIG): FaceRig {
  const o = { ...base };
  for (const { d, w } of parts) for (const k in d) o[k as RigKey] += (d[k as RigKey] ?? 0) * w;
  return clampRig(o);
}
export const lerpRig = (a: FaceRig, b: FaceRig, t: number): FaceRig =>
  Object.fromEntries(RIG_KEYS.map((k) => [k, a[k] + (b[k] - a[k]) * t])) as FaceRig;
export const smooth01 = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
/** deterministic hash in [0,1) (the only "randomness" of the face: same seed + index → same number) */
export const hash01 = (seed: number, i: number) => { const s = Math.sin(seed * 12.9898 + i * 78.233 + 0.5) * 43758.5453; return s - Math.floor(s); };
