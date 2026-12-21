// headball · draws the ball in the character's own group, on the head the character build just drew (g.userData.head).
// Painted like the rest of the kit: paint material + an ink shell. Scale, squash and wobble come from the HeadBallFrame.
import * as THREE from "three";
import { paintMat, inkMat, INK } from "../character/paint";
import { HEAD_BALL_DEFAULTS, type HeadBallFrame, type HeadBallParams } from "./headball";

interface HeadInfo { pos: THREE.Vector3; axis: THREE.Vector3; toCam: THREE.Vector3; scale: number; top: number }
const ball = new THREE.SphereGeometry(1, 32, 20);

/** Adds the ball to group `g` (built by buildCharacter); returns it, or null when the group carries no head info. */
export function attachHeadBall(g: THREE.Group, fr: HeadBallFrame, color: string, light: [number, number, number], o: Partial<HeadBallParams> = {}): THREE.Object3D | null {
  const h = g.userData.head as HeadInfo | undefined; if (!h) return null;
  const P = { ...HEAD_BALL_DEFAULTS, ...o }, k = h.scale;
  const up = h.axis.clone().normalize(), side = new THREE.Vector3().crossVectors(up, h.toCam).normalize(), fwd = new THREE.Vector3().crossVectors(side, up);
  const b = new THREE.Group();
  b.position.copy(h.pos).addScaledVector(up, k * (h.top + P.rest + fr.up)).addScaledVector(side, k * fr.side);
  b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, fwd)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), fr.rot));
  const sx = 1 / Math.sqrt(fr.squash); b.scale.set(k * P.radius * sx, k * P.radius * fr.squash, k * P.radius * sx);
  const paint = new THREE.Mesh(ball, paintMat({ color, shade: [0.72, 0.62, 0.7], bright: 0.05, rim: 0.12, sheen: 0.45, paint: 1, light }));
  const shell = new THREE.Mesh(ball, inkMat(INK, THREE.BackSide)); shell.scale.setScalar(1.22);
  b.add(paint, shell); g.add(b);
  ((g.userData.trash ??= []) as THREE.Material[]).push(paint.material, shell.material);   // freed with the character (disposeCharacter)
  return b;
}
