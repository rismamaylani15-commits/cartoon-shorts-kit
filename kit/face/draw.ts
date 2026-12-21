// kit/face · DRAWING the rigged face on the kit's face canvas (called by kit/character/paint.ts drawFace when face.rig is set).
// The look is the kit's heavy-lid face (oval pupil + catch-light, thick lid, thick brows, lens mouth); the rig bends those same curves.
// Deformation = weighted control points of smooth quadratic curves (not a triangle mesh): curves cannot tear or fold, and every
// control is clamped, so extreme values still draw a clean face.
import type { Face } from "../character/skeleton";
import { smooth01, type FaceRig } from "./rig";

type Ctx = CanvasRenderingContext2D;
const INK = "#2B1820", TONGUE = "#E69A9C";
/** tapered brush stroke along a quadratic curve (same as the kit's face pen) */
function pen(x: Ctx, ax: number, ay: number, cx: number, cy: number, bx: number, by: number, w: number) {
  let nx = -(by - ay), ny = bx - ax; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx + nx * w, cy + ny * w, bx, by); x.quadraticCurveTo(cx - nx * w, cy - ny * w, ax, ay); x.closePath(); x.fill();
  x.save(); x.lineWidth = w * 0.45; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx, cy, bx, by); x.stroke(); x.restore();
}
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const q = (y0: number, yc: number, y1: number) => 0.25 * y0 + 0.5 * yc + 0.25 * y1;   // mid point of a quadratic

/** upper lid curve (ends y, control y) for u = −1 wide … 0 rest … 1 closed */
function upperLid(u: number): [number, number] {
  return u >= 0 ? [mixN(0.004, 0.05, u), mixN(-0.008, 0.095, u)] : [mixN(0.004, -0.05, -u), mixN(-0.008, -0.1, -u)];
}

/** half width of the mouth (D); a small resting mouth (mouthScale < 1.1) still opens to a readable width when it talks */
export const mouthHalfWidth = (face: Face, r: FaceRig) =>
  (0.105 * Math.max(1.1, face.mouthScale ?? 1) / 2) * (1 + 0.3 * r.wide - 0.28 * r.round + 0.14 * Math.max(0, (r.smileL + r.smileR) / 2) + 0.3 * r.jaw);
/** mouth centre on the face canvas (D, y down) */
export const mouthCentre = (face: Face, r: FaceRig, dx: number, dy: number, comp: number): [number, number] =>
  [1.43 * dx + ((face.mouthX ?? 0) + 0.045 * r.mouthX) * comp, 0.158 + (face.mouthY ?? 0) + dy * 1.1 + 0.004];

export function drawRigFace(x: Ctx, face: Face, r: FaceRig, dx: number, dy: number, comp: number, skin: string, mustache = false) {
  const e = face.eyeScale ?? 1, sep = 0.285 * comp, ey = (face.eyesY ?? 0) + dy, blinkIn = Math.min(1, Math.max(0, face.blink ?? 0));
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = INK; x.fillStyle = INK;
  for (const s of [-1, 1]) {
    const L = s > 0, up = Math.max(L ? r.eyeL_upper : r.eyeR_upper, blinkIn), cheek = L ? r.cheekL : r.cheekR;
    const lo = Math.min(1, (L ? r.eyeL_lower : r.eyeR_lower) + 0.55 * cheek), inner = L ? r.browL_inner : r.browR_inner, raise = L ? r.browL_raise : r.browR_raise;
    x.save(); x.translate(dx + (s * sep) / 2, ey); x.scale(comp * e, e);
    // brows (hidden under a hat or bandana when the face has none)
    if (face.brows) {
      x.save(); x.translate(0, -0.118 - face.brows.height - (L ? face.brows.lift ?? 0 : 0) - 0.05 * raise + 0.012 * Math.max(0, up)); x.rotate(s * (face.brows.ang + 0.32 * inner));
      pen(x, -0.08, 0.002, 0, -0.006 - 0.022 * Math.max(0, raise), 0.08, 0, 0.04); x.restore();
    }
    // the lids tilt with the inner brow (anger: inner end down; worry: outer end down)
    const tilt = s * 0.2 * inner, [uy, uc] = upperLid(up), ly = mixN(0.085, 0.055, lo), lc = mixN(0.115, 0.03, lo);
    x.save(); x.rotate(tilt);
    if (up < 0.9 && q(uy, uc, uy) < q(ly, lc, ly) - 0.006) {
      // the eye opening: under the upper lid and over the lower lid; the pupil and its catch-light live inside it
      x.save(); x.beginPath(); x.moveTo(-0.095, uy - 0.01); x.quadraticCurveTo(0, uc, 0.095, uy - 0.01); x.lineTo(0.095, ly); x.quadraticCurveTo(0, lc, -0.095, ly); x.closePath(); x.clip();
      const px = 0.035 * r.gazeX - s * 0.014 * r.focus, py = 0.03 + 0.03 * r.gazeY, k = 1 + 0.18 * r.pupil;
      x.beginPath(); x.ellipse(px, py, 0.048 * k, 0.062 * k, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#ffffff"; x.beginPath(); x.arc(px - 0.014, py - 0.008, 0.013, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    pen(x, -0.09, uy - 0.002, 0, uc, 0.09, uy + 0.002, 0.032);   // the thick upper lid (a closed eye = the same lid bowed down)
    const la = Math.max(smooth01((lo - 0.12) / 0.4), 0.55 * smooth01(-up / 0.6));   // a squint, or a wide-open eye, shows the lower lid
    if (la > 0.01) { x.save(); x.globalAlpha = la; x.lineWidth = 0.012; x.beginPath(); x.moveTo(-0.07, ly); x.quadraticCurveTo(0, lc, 0.07, ly); x.stroke(); x.restore(); }
    x.restore();
    // cheek raise: a short cheek line and a faint warm blush; eye bags on the shade layer
    if (cheek > 0.05) {
      x.save(); x.globalAlpha = Math.min(1, cheek * 0.9); x.lineWidth = 0.012; x.beginPath(); x.moveTo(s * 0.03, 0.175); x.quadraticCurveTo(s * 0.105, 0.17 - 0.02 * cheek, s * 0.125, 0.125); x.stroke();
      x.globalAlpha = 0.2 * cheek; x.fillStyle = "#F08A84"; x.beginPath(); x.ellipse(s * 0.05, 0.2, 0.075, 0.04, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    if (r.shade > 0.05) { x.save(); x.globalAlpha = 0.45 * r.shade; x.lineWidth = 0.01; x.beginPath(); x.moveTo(-0.06, 0.125); x.quadraticCurveTo(0, 0.16, 0.065, 0.12); x.stroke(); x.restore(); }
    x.restore();
  }
  // shade layer between and over the brows: frown lines (angry) and forehead lines (brows high)
  const innerAvg = (r.browL_inner + r.browR_inner) / 2, raiseAvg = (r.browL_raise + r.browR_raise) / 2;
  if (face.brows) {
    const fr = Math.max(0, -innerAvg - 0.35) * (0.6 + 0.6 * r.shade);
    if (fr > 0.01) { x.save(); x.globalAlpha = Math.min(0.8, fr); x.lineWidth = 0.009; for (const l of [-1, 1]) { x.beginPath(); x.moveTo(dx + l * 0.022 * comp, ey - 0.15); x.quadraticCurveTo(dx + l * 0.012 * comp, ey - 0.12, dx + l * 0.026 * comp, ey - 0.09); x.stroke(); } x.restore(); }
    const fh = Math.max(0, raiseAvg - 0.55) * 1.2;
    if (fh > 0.01) { x.save(); x.globalAlpha = Math.min(0.45, fh); x.lineWidth = 0.008; for (const h of [0.27, 0.31]) { x.beginPath(); x.moveTo(dx - 0.12 * comp, ey - h); x.quadraticCurveTo(dx, ey - h - 0.02, dx + 0.12 * comp, ey - h); x.stroke(); } x.restore(); }
  }
  // nose: the face has no drawn nose at rest; a wrinkle or a sneer shows as short creases over the bridge
  for (const s of [-1, 1]) {
    const a = Math.max(r.nose * 0.8, s > 0 ? r.sneerL : r.sneerR);
    if (a > 0.05) { x.save(); x.globalAlpha = Math.min(0.85, a); x.lineWidth = 0.009; x.beginPath(); x.moveTo(dx + s * 0.03 * comp, ey + 0.085); x.lineTo(dx + s * 0.055 * comp, ey + 0.105); x.moveTo(dx + s * 0.028 * comp, ey + 0.11); x.lineTo(dx + s * 0.05 * comp, ey + 0.125); x.stroke(); x.restore(); }
  }
  // mouth: the lens mouth, opened by the jaw, bent by the corners, narrowed by the rounding, thinned by the press
  const S = Math.max(0.8, (face.mouthScale ?? 1) / 1.5), smAvg = (r.smileL + r.smileR) / 2, hw = mouthHalfWidth(face, r);
  const yl = (-0.036 * r.smileR - 0.014 * r.sneerR) * S, yr = (-0.036 * r.smileL - 0.014 * r.sneerL) * S;
  const hh = 0.033 * S * (1 - 0.78 * r.press), lift = (r.upperLip * 0.03 + r.round * 0.018) * S;
  const yu = -hh - lift + 0.03 * S * Math.max(0, smAvg), yd = hh * 1.1 + 2 * (r.jaw * 0.17 + r.lowerLip * 0.03 + r.round * r.jaw * 0.05) * S + 0.03 * S * Math.max(0, smAvg);
  x.save(); x.translate(...mouthCentre(face, r, dx, dy, comp)); x.rotate((face.mouthTilt ?? 0) * (1 - 0.7 * Math.min(1, r.jaw * 2))); x.scale(comp, 1);   // an open mouth straightens the resting tilt
  // lower lip = a cubic with the same middle depth as the lens' quadratic, so a deep open mouth is a round U, never a spike
  // the upper lip rounds too (an O is an oval, not a teardrop): its control points spread out with r.round
  const cd = (q(yl, yd, yr) - 0.125 * (yl + yr)) / 0.75, cu = (q(yl, yu, yr) - 0.125 * (yl + yr)) / 0.75, ku = 0.3 + 0.62 * r.round;
  if (mustache) for (const sg of [-1, 1]) {   // handlebar mustache (the kit's mark): rides the upper lip, its tips follow the smile corners
    const up = -0.4 * lift, tip = -0.022 * (sg > 0 ? r.smileL : r.smileR) * S;
    x.beginPath(); x.moveTo(0, -0.08 + up); x.bezierCurveTo(sg * 0.06, -0.105 + up, sg * 0.15, -0.06 + up + tip, sg * 0.2, -0.112 + up + tip); x.bezierCurveTo(sg * 0.19, -0.03 + up + tip, sg * 0.08, -0.022 + up, 0, -0.048 + up); x.closePath(); x.fill();
  }
  const shape = () => { x.beginPath(); x.moveTo(-hw, yl); x.bezierCurveTo(-hw * ku, cu, hw * ku, cu, hw, yr); x.bezierCurveTo(hw * 0.92, cd, -hw * 0.92, cd, -hw, yl); x.closePath(); };
  shape(); x.fill();
  const open = smooth01((q(yl, yd, yr) - q(yl, yu, yr) - 0.05 * S) / (0.05 * S));
  if (open > 0.01) {
    x.save(); shape(); x.clip(); x.globalAlpha = open;
    if (r.tongue > 0.02) { x.globalAlpha = open * Math.min(1, r.tongue * 1.5); x.fillStyle = TONGUE; x.beginPath(); x.ellipse(0, q(yl, yd, yr) - 0.005, hw * 0.6, 0.045 * S, 0, 0, Math.PI * 2); x.fill(); }
    if (r.teeth > 0.02) { x.globalAlpha = open * Math.min(1, r.teeth * 1.5); x.fillStyle = skin; const t0 = q(yl, yu, yr) - 0.03; x.fillRect(-hw, t0, 2 * hw, 0.03 + 0.032 * S * Math.min(1, r.teeth)); }
    x.restore();
  }
  x.lineWidth = 0.014; shape(); x.stroke();
  // smile creases out of the corners, and small press dimples
  const cr = Math.max(0, smAvg - 0.4) * 1.1, pd = Math.max(0, r.press - 0.45) * 1.4;
  for (const s of [-1, 1]) {
    const cx = s * hw, cy = s > 0 ? yr : yl;
    if (cr > 0.01) { x.save(); x.globalAlpha = Math.min(0.7, cr); x.lineWidth = 0.01; x.beginPath(); x.moveTo(cx + s * 0.012, cy - 0.055 * S); x.quadraticCurveTo(cx + s * 0.04, cy - 0.01, cx + s * 0.018, cy + 0.03 * S); x.stroke(); x.restore(); }
    if (pd > 0.01) { x.save(); x.globalAlpha = Math.min(0.7, pd); x.lineWidth = 0.009; x.beginPath(); x.moveTo(cx + s * 0.008, cy - 0.012); x.lineTo(cx + s * 0.016, cy + 0.012); x.stroke(); x.restore(); }
  }
  x.restore();
}
