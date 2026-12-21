// character · facial expressions: named faces built from the kit's own eyes, mouths and brows, and a timeline that moves
// between them the way a face does: the brows glide, the eyes and the mouth swap inside a blink (faceChange), and the
// brows give a small lift on each word while talking. Pure functions of the frame.
import type { Face } from "./skeleton";
import { faceChange, mix, ramp, type Word } from "./motion";
import { faceRigAt, fromClassic } from "../face/acting";

export type Expression = "neutral" | "happy" | "laugh" | "smug" | "sad" | "angry" | "surprised" | "scared" | "confused" | "thinking" | "proud";
type Brows = NonNullable<Face["brows"]>;

/** brows.ang > 0 lifts the inner ends (worry, sadness), < 0 pulls them down (anger); lift raises one brow (doubt) */
export const EXPRESSIONS: Record<Expression, Partial<Face> & { brows: Brows }> = {
  neutral:   { eyes: "lid", mouth: "lens", brows: { ang: 0, height: 0 } },
  happy:     { eyes: "arc", mouth: "smile", mouthScale: 0.9, brows: { ang: 0.08, height: 0.03 } },
  laugh:     { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.14, height: 0.05 } },
  smug:      { eyes: "lid", mouth: "smile", mouthScale: 0.7, mouthTilt: -0.28, mouthX: 0.03, brows: { ang: -0.06, height: -0.01, lift: 0.05 } },
  sad:       { eyes: "moon", lid: 0.55, mouth: "frown", mouthScale: 0.8, brows: { ang: 0.32, height: 0.01 } },
  angry:     { eyes: "lid", mouth: "frown", mouthScale: 1.1, brows: { ang: -0.38, height: -0.04 } },
  surprised: { eyes: "O", mouth: "o", mouthScale: 1.2, brows: { ang: 0.04, height: 0.08 } },
  scared:    { eyes: "O", mouth: "wavy", mouthScale: 0.8, brows: { ang: 0.34, height: 0.06 } },
  confused:  { eyes: "O", mouth: "wavy", mouthScale: 0.6, mouthX: -0.02, brows: { ang: 0.1, height: 0.01, lift: 0.07 } },
  thinking:  { eyes: "lid", mouth: "line", mouthScale: 0.7, mouthX: 0.04, mouthTilt: 0.15, brows: { ang: -0.12, height: -0.01, lift: 0.04 } },
  proud:     { eyes: "lid", mouth: "smile", mouthScale: 0.75, brows: { ang: -0.04, height: 0.02 } },
};

export interface ExprKey { f: number; expr: Expression; hold?: Partial<Face> }   // hold: extra face fields kept while this key is on
const TRANS = 10;   // frames from one expression to the next

/** The face at frame f: `base` (the character's own eyes position, eyeScale, mouthY…) with the expression keys on top. */
export function expressionAt(f: number, keys: ExprKey[], base: Face, words?: Word[]): Face {
  const face = (k: ExprKey): Face => ({ ...base, ...EXPRESSIONS[k.expr], ...k.hold } as Face);
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  const a = keys[Math.max(0, i - 1)], b = keys[i], q = i === 0 ? 1 : ramp(f, b.f, b.f + TRANS);
  const out = faceChange(face(a), face(b), q), A = face(a).brows!, B = face(b).brows!, s = q * q * (3 - 2 * q);
  const brows: Brows = { ang: mix(A.ang, B.ang, s), height: mix(A.height, B.height, s), lift: mix(A.lift ?? 0, B.lift ?? 0, s) };
  // talking: the brows pop up a little on the first frames of each word, and settle back
  if (words) for (const w of words) if (f >= w.f0 && f < w.f0 + 8) brows.height += 0.018 * Math.sin((Math.PI * (f - w.f0)) / 8);
  // faceChange shrinks and regrows the mouth around the swap: keep each expression's own mouth size on top of that
  const ms = q > 0 && q < 1 ? (q < 0.68 ? face(a).mouthScale : face(b).mouthScale) ?? 1 : 1;
  // every character draws with the rigged face (kit/face): same eyes, brows and expressions as the rig presets; a face that already has a rig keeps it
  const rig = base.rig ?? faceRigAt(f, { seed: Math.round(keys[0]?.f ?? 0) + keys.length, expr: fromClassic(keys), words });
  return { ...out, mouthScale: (out.mouthScale ?? 1) * ms, brows, rig };
}
