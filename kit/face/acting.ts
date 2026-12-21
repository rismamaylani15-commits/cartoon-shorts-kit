// kit/face · FACIAL ACTING: one call per frame puts together expression, speech, blinks, gaze and the reactions to the body
// (head turns, steps, runs, jumps, landings, tool impacts, listening). Pure function of the frame.
import { sumRig, smooth01, type FaceRig, type RigDelta } from "./rig";
import { expressionRig, type ExprBeat, type FacePreset } from "./presets";
import { blinkAt, saccade, gazeAt, type LookKey } from "./eyes";
import { lipSyncAt, type Word } from "./lipsync";

export type BodyEvent = { f: number; kind: "step" | "run" | "jump" | "land" | "impact" };
export type FaceActing = {
  seed: number;
  expr?: ExprBeat[];
  words?: Word[];            // what this character says (lip sync + brow beats)
  listen?: Word[];           // what someone else says while this one listens (nods of the brows, slower blinks)
  look?: LookKey[];
  headYaw?: (f: number) => number;   // the head's turn (rad) per frame: the eyes lead it and big turns trigger a blink
  events?: BodyEvent[];
  blinkEvery?: number;
};

/** a short bump: 0 before f0, up in `up` frames, back down over `down` frames */
const bump = (f: number, f0: number, up: number, down: number) => f < f0 ? 0 : f < f0 + up ? smooth01((f - f0) / up) : 1 - smooth01((f - f0 - up) / down);

/** the kit's classic expression names (kit/character/expressions.ts) as rig presets, so an existing expression track drives the rig */
const CLASSIC: Record<string, FacePreset> = { laugh: "laughing" };
export const fromClassic = (keys: { f: number; expr: string }[]): ExprBeat[] => keys.map((k) => ({ f: k.f, expr: (CLASSIC[k.expr] ?? k.expr) as FacePreset }));

export function faceRigAt(f: number, o: FaceActing): FaceRig {
  const parts: { d: RigDelta; w: number }[] = [];
  const base = expressionRig(f, o.expr ?? []);
  // speech: visemes replace the expression's jaw/lips while talking; a stressed syllable lifts the brows a little
  const sp = lipSyncAt(f, o.words ?? []);
  if (sp.talking || Object.keys(sp.d).length) {
    for (const k of ["jaw", "round", "press", "teeth", "tongue"] as const) base[k] *= 0.35;
    parts.push({ d: sp.d, w: 1 });
    const beat = (o.words ?? []).reduce((m, w) => Math.max(m, bump(f, w.f0, 2, 7) * (w.t.length > 4 ? 1 : 0.5)), 0);
    parts.push({ d: { browL_raise: 0.22, browR_raise: 0.22 }, w: beat });
  }
  // listening: a small brow lift on every third word of the other speaker
  (o.listen ?? []).forEach((w, i) => { if (i % 3 === 0) parts.push({ d: { browL_raise: 0.15, browR_raise: 0.12, cheekL: 0.08, cheekR: 0.08 }, w: bump(f, w.f0 + 3, 3, 10) }); });

  // body reactions
  const extraBlinks: number[] = [];
  for (const e of o.events ?? []) {
    if (e.kind === "step") parts.push({ d: { eyeL_lower: 0.08, eyeR_lower: 0.08 }, w: bump(f, e.f, 1, 3) });
    if (e.kind === "run") parts.push({ d: { jaw: 0.2, press: -0.2, browL_inner: -0.2, browR_inner: -0.2 }, w: bump(f, e.f, 2, 6) });
    if (e.kind === "jump") parts.push({ d: { eyeL_upper: -0.5, eyeR_upper: -0.5, browL_raise: 0.5, browR_raise: 0.5, jaw: 0.25, round: 0.3 }, w: bump(f, e.f - 3, 3, 10) });
    if (e.kind === "land") { parts.push({ d: { eyeL_upper: 0.45, eyeR_upper: 0.45, eyeL_lower: 0.4, eyeR_lower: 0.4, cheekL: 0.3, cheekR: 0.3, press: 0.4 }, w: bump(f, e.f, 1, 6) }); extraBlinks.push(e.f); }
    if (e.kind === "impact") parts.push({ d: { eyeL_upper: 0.5, eyeR_upper: 0.35, eyeL_lower: 0.5, eyeR_lower: 0.45, press: 0.7, nose: 0.3, browL_inner: -0.4, browR_inner: -0.4 }, w: bump(f, e.f, 1, 5) });
  }
  // head turns: the eyes lead the head (look where it is going) and a fast turn starts with a blink
  let lead = 0;
  if (o.headYaw) {
    const yaw = o.headYaw, v = (g: number) => (yaw(g + 1) - yaw(g - 1)) / 2;
    lead = Math.max(-0.8, Math.min(0.8, (yaw(f + 5) - yaw(f)) * 3.5));
    for (let k = 0; k <= 8; k++) if (Math.abs(v(f - k)) > 0.02 && Math.abs(v(f - k - 1)) <= 0.02) extraBlinks.push(f - k);
  }
  const listening = (o.listen ?? []).some((w) => f >= w.f0 && f <= w.f1 + 15);
  const b = blinkAt(f, { seed: o.seed, every: (o.blinkEvery ?? 110) * (listening ? 1.4 : 1), at: extraBlinks });

  // gaze: authored look + the expression's own gaze + small saccades (the eyes are never frozen) + the turn lead
  const g = gazeAt(f, o.look ?? []), s = saccade(f, o.seed, sp.talking ? 0.7 : 1);
  parts.push({ d: { gazeX: g.x + s[0] - lead, gazeY: g.y + s[1], focus: g.near } , w: 1 });
  // lids follow the gaze: looking down closes the upper lid a little, looking up opens it
  const gy = base.gazeY + g.y;
  parts.push({ d: { eyeL_upper: 0.25 * gy, eyeR_upper: 0.25 * gy }, w: 1 });
  const r = sumRig(parts, base);
  r.eyeL_upper = Math.max(r.eyeL_upper, b.L); r.eyeR_upper = Math.max(r.eyeR_upper, b.R);
  return r;
}
