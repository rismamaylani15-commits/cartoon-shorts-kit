// kit/face · MESH DEFORMATION: the face layer is a subdivided grid whose vertices are pushed by soft "muscles"
// (gaussian falloff around each feature), so the drawn artwork bends like skin: cheeks lift the lower lids, smile corners pull
// up and out, the jaw stretches the lower face, the press squeezes the lips, brows drag the forehead, a sneer bunches the nose.
// Each push is small and smooth (sigma ≥ 1.5 grid cells) and the result is checked not to fold (face.test.ts: min cell area).
import * as THREE from "three";
import type { Face } from "../character/skeleton";
import type { FaceRig } from "./rig";
import { mouthHalfWidth, mouthCentre } from "./draw";

export const FACE_SIZE = 1.05, FACE_SEGS = 40;
type Muscle = { c: [number, number]; sigma: number; d: [number, number] } | { c: [number, number]; sigma: number; squeeze: number };

/** the muscles for this face and rig, in face-canvas coordinates (D, y down; the same space drawFace uses) */
export function muscles(face: Face, r: FaceRig, dx: number, dy: number, comp: number): Muscle[] {
  const e = face.eyeScale ?? 1, ey = (face.eyesY ?? 0) + dy, sep = 0.285 * comp, [mx, my] = mouthCentre(face, r, dx, dy, comp), hw = mouthHalfWidth(face, r) * comp;
  const out: Muscle[] = [];
  for (const s of [-1, 1]) {
    const L = s > 0, ex = dx + (s * sep) / 2;
    const cheek = L ? r.cheekL : r.cheekR, smile = L ? r.smileL : r.smileR, raise = L ? r.browL_raise : r.browR_raise, inner = L ? r.browL_inner : r.browR_inner;
    const lower = L ? r.eyeL_lower : r.eyeR_lower, sneer = L ? r.sneerL : r.sneerR;
    out.push({ c: [ex + s * 0.02 * comp, ey + 0.17 * e], sigma: 0.11, d: [0, -0.034 * cheek] });                        // cheek raise
    out.push({ c: [ex, ey + 0.08 * e], sigma: 0.075, d: [0, -0.01 * (lower + cheek * 0.5)] });                          // lower lid bunching
    out.push({ c: [mx + s * hw, my], sigma: 0.08, d: [s * 0.014 * Math.max(0, smile) * comp, -0.024 * smile] });      // smile / frown corner
    out.push({ c: [ex, ey - 0.13 * e], sigma: 0.085, d: [0, -0.022 * raise] });                                         // brow raise drags the forehead
    out.push({ c: [ex - s * 0.06 * comp, ey - 0.12 * e], sigma: 0.065, d: [s * 0.006 * Math.min(0, inner) * comp, -0.014 * inner] });   // corrugator: inner brow
    out.push({ c: [dx + s * 0.04 * comp, ey + 0.1], sigma: 0.065, d: [-s * 0.008 * sneer * comp, -0.014 * Math.max(sneer, r.nose * 0.6)] });   // sneer / nose wrinkle
  }
  out.push({ c: [mx, my + 0.13], sigma: 0.13, d: [0, 0.035 * r.jaw] });                                                // jaw: the chin drops
  out.push({ c: [mx, my], sigma: 0.07, squeeze: 0.18 * r.press });                                 // lip press: the lips gather in
  // a turned face crowds both sides' muscles together: soften them with the turn so their sum never pinches the grid
  const k = 0.55 + 0.45 * comp;
  return out.map((m) => ("d" in m ? { ...m, d: [m.d[0] * k, m.d[1] * k] as [number, number] } : { ...m, squeeze: m.squeeze * k }));
}

/** displacement (D, canvas space) of point p */
export function displace(ms: Muscle[], p: [number, number]): [number, number] {
  let x = 0, y = 0;
  for (const m of ms) {
    const ox = p[0] - m.c[0], oy = p[1] - m.c[1], w = Math.exp(-(ox * ox + oy * oy) / (2 * m.sigma * m.sigma));
    if ("d" in m) { x += m.d[0] * w; y += m.d[1] * w; } else { x -= ox * m.squeeze * w; y -= oy * m.squeeze * 0.4 * w; }
  }
  return [x, y];
}

/** the deformed face grid: positions moved, UVs untouched, so the artwork moves with the skin */
export function deformedFaceGeometry(face: Face, r: FaceRig, dx: number, dy: number, comp: number): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(FACE_SIZE, FACE_SIZE, FACE_SEGS, FACE_SEGS), pos = g.attributes.position as THREE.BufferAttribute, ms = muscles(face, r, dx, dy, comp);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), [ux, uy] = displace(ms, [px, -py]);   // plane y is up, canvas y is down
    pos.setXY(i, px + ux, py - uy);
  }
  pos.needsUpdate = true; return g;
}

/** smallest (deformed area / rest area) over the grid cells: < 0.5 would be a visible pinch, ≤ 0 a fold */
export function minCellRatio(face: Face, r: FaceRig, dx = 0, dy = 0, comp = 1, n = FACE_SEGS): number {
  const ms = muscles(face, r, dx, dy, comp), h = FACE_SIZE / n, P = (i: number, j: number): [number, number] => { const p: [number, number] = [-FACE_SIZE / 2 + i * h, -FACE_SIZE / 2 + j * h]; const d = displace(ms, p); return [p[0] + d[0], p[1] + d[1]]; };
  let m = Infinity;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1);
    m = Math.min(m, ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / (h * h));
  }
  return m;
}

let meshDebug = false;
/** show the deformed grid as a wireframe over the face (test scene) */
export const setFaceMeshDebug = (on: boolean) => { meshDebug = on; };
export const faceMeshDebug = () => meshDebug;
