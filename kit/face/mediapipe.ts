// kit/face · OPTIONAL HUMAN REFERENCE: MediaPipe Face Landmarker output (52 ARKit-style blendshapes + the 4×4 face transform)
// retargeted onto the cartoon rig. Only the COEFFICIENTS are used, never the 478 landmark positions: the cartoon keeps its own proportions.
// Capture: tools/face_capture/extract.py writes the raw track; keep it as is and retarget a cleaned copy.
import { NEUTRAL_RIG, clampRig, type FaceRig } from "./rig";

export type Blendshapes = Record<string, number>;
export type CaptureFrame = { t: number; blendshapes: Blendshapes | null; matrix: number[] | null };
export type CaptureTrack = { fps: number; frames: CaptureFrame[] };

/** gain > 1 exaggerates (cartoon acting reads bigger than a human face); mirror = the performer faces the camera like a mirror (their left = image left) */
export type RetargetOpts = { gain?: number; mirror?: boolean; /** the performer's neutral face (one captured frame): subtracted first, so their resting brows/squint do not read as an expression */ neutral?: Blendshapes };
export function retargetBlendshapes(bs: Blendshapes, o: RetargetOpts = {}): FaceRig {
  const g = o.gain ?? 1.3, v = (k: string) => Math.max(0, (bs[k] ?? 0) - (o.neutral?.[k] ?? 0)) * g;
  // MediaPipe "Left" = the performer's left. The rig's L = the character's left. A mirrored take swaps them.
  const [A, B] = o.mirror ? ["Right", "Left"] : ["Left", "Right"];
  const r: FaceRig = { ...NEUTRAL_RIG };
  // a broad smile pushes the cheeks into the brows and MediaPipe reports it as browDown + eyeSquint (measured on a real smiling face:
  // browDown 0.77, eyeSquint 0.7): gate browDown by the smile and move the squint into the cheeks, or every smile reads as anger
  const smile = Math.min(1, ((bs["mouthSmileLeft"] ?? 0) + (bs["mouthSmileRight"] ?? 0)) / 2), gate = 1 - 0.85 * smile;
  const down = (side: string) => v("browDown" + side) * gate;
  r.eyeL_upper = v("eyeBlink" + A) - v("eyeWide" + A); r.eyeR_upper = v("eyeBlink" + B) - v("eyeWide" + B);
  r.eyeL_lower = v("eyeSquint" + A) * (0.8 - 0.4 * smile) + v("cheekSquint" + A) * 0.4; r.eyeR_lower = v("eyeSquint" + B) * (0.8 - 0.4 * smile) + v("cheekSquint" + B) * 0.4;
  // gaze: both eyes' in/out averaged into one image-space direction
  const right = (v("eyeLookOutRight") + v("eyeLookInLeft")) / 2, left = (v("eyeLookOutLeft") + v("eyeLookInRight")) / 2;
  r.gazeX = (o.mirror ? -1 : 1) * (left - right) / g; r.gazeY = ((v("eyeLookDownLeft") + v("eyeLookDownRight")) - (v("eyeLookUpLeft") + v("eyeLookUpRight"))) / 2 / g;
  r.browL_raise = v("browOuterUp" + A) * 0.7 + v("browInnerUp") * 0.4 - down(A); r.browR_raise = v("browOuterUp" + B) * 0.7 + v("browInnerUp") * 0.4 - down(B);
  r.browL_inner = v("browInnerUp") - down(A); r.browR_inner = v("browInnerUp") - down(B);
  r.cheekL = Math.max(v("cheekSquint" + A), v("eyeSquint" + A) * smile * 0.8); r.cheekR = Math.max(v("cheekSquint" + B), v("eyeSquint" + B) * smile * 0.8);
  r.jaw = v("jawOpen") - v("mouthClose") * 0.5;
  r.smileL = v("mouthSmile" + A) - v("mouthFrown" + A); r.smileR = v("mouthSmile" + B) - v("mouthFrown" + B);
  r.wide = (v("mouthStretchLeft") + v("mouthStretchRight")) / 2 - v("mouthPucker") * 0.6;
  r.round = Math.max(v("mouthPucker"), v("mouthFunnel"));
  r.press = (v("mouthPressLeft") + v("mouthPressRight")) / 2 + (v("mouthRollLower") + v("mouthRollUpper")) / 2 + v("mouthClose") * 0.5;
  r.upperLip = (v("mouthUpperUpLeft") + v("mouthUpperUpRight")) / 2; r.lowerLip = (v("mouthLowerDownLeft") + v("mouthLowerDownRight")) / 2;
  r.teeth = Math.max(r.upperLip, r.jaw * 0.6); r.tongue = v("tongueOut");
  r.mouthX = (o.mirror ? -1 : 1) * (v("mouthLeft") - v("mouthRight")) / g;
  r.sneerL = v("noseSneer" + A); r.sneerR = v("noseSneer" + B); r.nose = Math.max(r.sneerL, r.sneerR);
  return clampRig(r);
}

/** head yaw / pitch / roll (rad) from MediaPipe's column-major 4×4 facial transformation matrix */
export function headFromMatrix(m: number[]): { yaw: number; pitch: number; roll: number } {
  const r00 = m[0], r10 = m[1], r20 = m[2], r21 = m[6], r22 = m[10];
  return { yaw: Math.atan2(-r20, Math.hypot(r21, r22)), pitch: Math.atan2(r21, r22), roll: Math.atan2(r10, r00) };
}

/** cleaned copy of a raw track at the film's fps: nearest capture frames blended, gaps held, then a light 3-tap smoothing.
 *  The raw track is never changed. */
export function retargetTrack(track: CaptureTrack, fps: number, frames: number, o: RetargetOpts = {}): FaceRig[] {
  const raw = track.frames.map((c) => (c.blendshapes ? retargetBlendshapes(c.blendshapes, o) : null));
  const out: FaceRig[] = [];
  let last = NEUTRAL_RIG;
  for (let f = 0; f < frames; f++) { const i = Math.min(raw.length - 1, Math.round((f / fps) * track.fps)); last = (i >= 0 && raw[i]) || last; out.push(last); }
  return out.map((r, f) => {
    const a = out[Math.max(0, f - 1)], b = out[Math.min(out.length - 1, f + 1)];
    const s = { ...r }; for (const k in s) { const K = k as keyof FaceRig; if (!/upper$/.test(K)) s[K] = (a[K] + 2 * r[K] + b[K]) / 4; }   // blinks stay sharp
    return s;
  });
}
