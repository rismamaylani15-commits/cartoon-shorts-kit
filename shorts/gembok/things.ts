// Gembok · THE THINGS that move: the challenge lock (its shackle opens, its keyhole turns), the sign in the window, the brass plate with the measures.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { board, mesh } from "../../kit/toon/props";
import { paintTex } from "../../kit/toon/tex";
import { put } from "../../kit/toon/player";

/** the middle of the keyhole over the bottom of the lock (m), and how far it stands in front of the lock's middle */
export const HOLE = 0.107, FRONT = 0.092;
/** parts of a model hung on a new axis, to turn there */
const pivot = (g: THREE.Object3D, names: string[], p: V3) => { const q = new THREE.Group(); q.position.set(...p); g.updateMatrixWorld(true); const L = names.map((n) => g.getObjectByName(n)).filter((o): o is THREE.Object3D => !!o); if (L.length !== names.length) throw new Error(`parts missing: ${names.join(" ")}`); (L[0].parent ?? g).add(q); q.updateMatrixWorld(true); L.forEach((o) => q.attach(o)); return q; };
/** the padlock, its front to +Z. at({ turn: the keyhole turns (rad), open: 0 shut .. 1 the shackle has sprung up and swung away }) */
export const lock = (o: { px?: number; line?: number; steel?: boolean } = {}) => {
  const g = new THREE.Group(), b = model("bramah_lock", { px: o.px ?? 2.4, line: o.line ?? 1.2, angle: 34 }); g.add(b);
  const barrel = pivot(b, ["slides", "pin"], [0, HOLE, 0.06]), arm = pivot(b, ["shackle"], [-0.078, 0.19, 0]); const leg = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.1, 20), toon({ color: "#9ea6bd", spec: 0.6 }), [0, -0.048, 0])); inkAll(leg, { px: o.px ?? 2.4 }); arm.add(leg); /* the hinge leg stays in the body when it springs up */
  return Object.assign(g, { at: (q: { turn?: number; open?: number } = {}) => { barrel.rotation.z = -(q.turn ?? 0); const k = q.open ?? 0; arm.position.y = 0.19 + 0.062 * Math.min(1, k * 2.2); arm.rotation.y = 1.0 * Math.max(0, (k - 0.35) / 0.65); } });
};
/** the sign of the challenge: a picture of the lock with a wire, an arrow, a heap of coins and the number 200. No sentence: everybody understands it */
export const prizeTex = () => paintTex("gembok_papan", 768, 512, [1, 1], (x) => {
  x.fillStyle = "#fff3d2"; x.fillRect(0, 0, 768, 512); x.strokeStyle = "#1f4a43"; x.lineWidth = 26; x.strokeRect(24, 24, 720, 464); x.strokeStyle = "#d9a02e"; x.lineWidth = 8; x.strokeRect(50, 50, 668, 412);
  const ink = "#3a2320", R = (X: number, Y: number, w: number, h: number, c: string) => { x.fillStyle = c; x.fillRect(X, Y, w, h); x.strokeStyle = ink; x.lineWidth = 10; x.strokeRect(X, Y, w, h); }, C = (X: number, Y: number, r: number, c: string) => { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = c; x.fill(); x.strokeStyle = ink; x.lineWidth = 9; x.stroke(); };
  x.lineCap = "round"; for (const [c, w] of [[ink, 44], ["#a9b2c4", 26]] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(125, 250); x.lineTo(125, 190); x.arc(190, 190, 65, Math.PI, 0); x.lineTo(255, 250); x.stroke(); }
  R(90, 236, 200, 170, "#e9ae34"); C(190, 320, 46, "#c98a3c"); C(190, 320, 22, ink);
  x.strokeStyle = ink; x.lineWidth = 16; x.beginPath(); x.moveTo(330, 320); x.lineTo(414, 320); x.moveTo(384, 288); x.lineTo(416, 320); x.lineTo(384, 352); x.stroke();
  for (const [X, Y] of [[500, 396], [580, 396], [660, 396], [540, 340], [620, 340], [580, 284]]) C(X, Y, 40, "#f4c23c");
  x.fillStyle = "#b8322c"; x.font = "bold 150px Georgia, 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("200", 578, 210);
});
export const prizeSign = (w = 0.72) => { const g = new THREE.Group(), h = (w * 512) / 768; g.add(board(w + 0.06, h + 0.06, 0.03, toon({ color: "#1f4a43", coat: "wood", flat: true }), null), mesh(new THREE.PlaneGeometry(w, h), toon({ map: prizeTex().map }), [0, 0, 0.018])); inkAll(g, { px: 2.4, edges: false }); return g; };
/** the thin brass plate on which he scratched the right depth of every slide: n lines are there already */
export const plate = (w = 0.4) => {
  const g = new THREE.Group(), h = w * 0.62, brass = toon({ color: "#efbd4e", shade: "#c08a3a", spec: 0.6, glow: 0.35 }), L: THREE.Object3D[] = []; g.add(mesh(new THREE.BoxGeometry(w, h, 0.008), brass));
  for (let i = 0; i < 18; i++) { const k = 0.25 + 0.65 * Math.abs(Math.sin(i * 2.1 + 0.7)), m = mesh(new THREE.BoxGeometry(w * 0.012, h * 0.7 * k, 0.003), toon({ color: "#5a3218" }), [w * (-0.44 + (0.88 * i) / 17), -h * 0.4 + (h * 0.7 * k) / 2, 0.005]); m.castShadow = false; m.userData.noInk = true; g.add(m); L.push(m); }
  inkAll(g, { px: 2.2, edges: false }); return Object.assign(g, { at: (n: number) => L.forEach((m, i) => { const k = Math.min(1, Math.max(0, n - i)); m.visible = k > 0.01; m.scale.y = Math.max(0.01, k); }) });
};
/** the lock clamped between its two boards, standing on a table: only the keyhole can be reached. Its hole is SLOT high */
export const SLOT = 0.36;
export const clamped = (o: { px?: number; line?: number } = {}) => {
  const g = new THREE.Group(), l = lock(o), b = model("lock_boards", { px: o.px ?? 2.4, line: o.line ?? 1.2, angle: 34 }), lid = pivot(b, ["front", "ring_", "seals"], [0, 0, 0]), iron = pivot(b, ["straps"], [0, 0, -0.1]); g.add(b, put(l, [0, SLOT - HOLE, -0.04]));
  /** lid = how far the front board is off the lock; strap = 0..1: the irons come round from behind */
  return Object.assign(g, { at: (q: { turn?: number; open?: number; lid?: V3; strap?: number } = {}) => { l.at(q); lid.position.set(...(q.lid ?? [0, 0, 0])); iron.scale.z = Math.max(0.05, q.strap ?? 1); } });
};
