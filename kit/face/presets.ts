// kit/face · THE 12 EXPRESSIONS as rig deltas from neutral, and a timeline blender with smooth cross-fades (no hard swaps).
import { sumRig, smooth01, type RigDelta, type FaceRig } from "./rig";

const both = (l: string, r: string, v: number, vr = v): RigDelta => ({ [l]: v, [r]: vr } as RigDelta);
const eyes = (upper: number, lower: number, ur = upper, lr = lower): RigDelta => ({ eyeL_upper: upper, eyeR_upper: ur, eyeL_lower: lower, eyeR_lower: lr });
const brows = (raise: number, inner: number, rr = raise, ir = inner): RigDelta => ({ browL_raise: raise, browR_raise: rr, browL_inner: inner, browR_inner: ir });

export const FACE_PRESETS = {
  neutral: {},
  happy: { ...both("smileL", "smileR", 0.7), ...both("cheekL", "cheekR", 0.45), ...brows(0.15, 0.05), ...eyes(0.05, 0.2), jaw: 0.04 },
  sad: { ...both("smileL", "smileR", -0.55), ...brows(-0.1, 0.85), ...eyes(0.35, 0), gazeY: 0.35, press: 0.25, shade: 0.35 },
  angry: { ...brows(-0.4, -0.95), ...eyes(0.18, 0.35), ...both("smileL", "smileR", -0.4), press: 0.65, nose: 0.25, ...both("sneerL", "sneerR", 0.2), shade: 0.5 },
  surprised: { ...brows(0.95, 0.2), ...eyes(-0.85, 0), jaw: 0.5, round: 0.45, pupil: -0.35 },
  confused: { ...brows(0.7, 0.1, -0.3, -0.45), ...eyes(0, 0.05, 0.12, 0.3), smileL: -0.15, smileR: 0.12, mouthX: 0.3, gazeX: 0.25, gazeY: -0.3 },
  scared: { ...brows(0.8, 0.9), ...eyes(-0.65, 0), jaw: 0.25, wide: 0.6, ...both("smileL", "smileR", -0.35), pupil: 0.45, shade: 0.3 },
  disgusted: { sneerL: 0.85, sneerR: 0.45, nose: 0.85, upperLip: 0.6, ...brows(-0.25, -0.5), ...eyes(0.15, 0.5, 0.1, 0.35), smileL: -0.2, smileR: -0.45, mouthX: -0.2, shade: 0.4 },
  laughing: { ...both("smileL", "smileR", 1), ...both("cheekL", "cheekR", 0.9), ...eyes(0.45, 0.7), ...brows(0.3, 0.25), jaw: 0.7, wide: 0.5, teeth: 1, tongue: 0.45 },
  thinking: { ...brows(0.45, 0.1, -0.15, -0.3), ...eyes(0.12, 0.15), gazeX: 0.55, gazeY: -0.6, press: 0.35, mouthX: 0.4, smileL: -0.1, smileR: 0.15 },
  suspicious: { ...eyes(0.5, 0.4), ...brows(0.2, -0.3, -0.4, -0.35), gazeX: 0.55, smileL: 0.25, smileR: -0.1, press: 0.3 },
  // two extras for the kit's existing expression names (kit/character/expressions.ts): smug and proud
  smug: { ...eyes(0.35, 0.25), ...brows(0.05, -0.15, 0.35, 0.05), smileL: 0.55, smileR: -0.05, mouthX: 0.25, press: 0.2, gazeX: 0.2 },
  proud: { ...eyes(0.25, 0.15), ...brows(0.2, -0.05), ...both("smileL", "smileR", 0.45), ...both("cheekL", "cheekR", 0.25), gazeY: -0.2, press: 0.25 },
  exhausted: { ...eyes(0.6, 0.05), ...brows(-0.2, 0.45), ...both("smileL", "smileR", -0.2), jaw: 0.15, gazeY: 0.35, shade: 0.85, pupil: -0.1 },
} satisfies Record<string, RigDelta>;
export type FacePreset = keyof typeof FACE_PRESETS;

/** a beat of the timeline: from frame f the face goes to expr (weight w, default 1) over `ease` frames */
export type ExprBeat = { f: number; expr: FacePreset; w?: number; ease?: number };

/** blended expression at frame f: each beat cross-fades from the previous one with a smoothstep (default 9 frames) */
export function expressionRig(f: number, beats: ExprBeat[]): FaceRig {
  const bs = [...beats].sort((a, b) => a.f - b.f);
  let cur: { d: RigDelta; w: number }[] = [{ d: {}, w: 1 }];
  for (const b of bs) {
    if (b.f > f) break;
    const t = smooth01((f - b.f) / (b.ease ?? 9));
    cur = [...cur.map((p) => ({ d: p.d, w: p.w * (1 - t) })), { d: FACE_PRESETS[b.expr], w: t * (b.w ?? 1) }].filter((p) => p.w > 1e-4);
  }
  return sumRig(cur);
}
