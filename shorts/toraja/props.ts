// Toraja · PROPS of the film: what the hands hold, the ancestor's glasses, the buffalo and the rice sheaves of the luck montage,
// and two small effects (the "pop" of each new thing, the dust over the opened coffin). Characters' group units (D) unless noted.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { flatPaint } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import type { Held } from "./shots";

const once = <T,>(f: () => T) => { let v: T | undefined; return () => (v ??= f()); };
const M = {
  shirt: once(() => flatPaint("#F6F1E6", 0.8)), dark: once(() => flatPaint("#1E1A1E", 0.4)), screen: once(() => new THREE.MeshBasicMaterial({ color: "#9fd4ff" })),
  wood: once(() => flatPaint("#7A5232", 0.8)), bristle: once(() => flatPaint("#D9C08A", 0.9)), blade: once(() => flatPaint("#B9C0C8", 0.35)),
  straw: once(() => flatPaint("#E2B84A", 0.85)), strawDark: once(() => flatPaint("#A8802E", 0.9)), hide: once(() => flatPaint("#3C3A40", 0.7)),
  horn: once(() => flatPaint("#E9E0CC", 0.6)), rim: once(() => flatPaint("#141010", 0.4)), lens: once(() => new THREE.MeshBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.35 })),
};

/** a held object at a hand (D); toCam = unit vector from the hand to the camera; heading = the character's turn */
export const heldObject = (h: Held, hand: THREE.Vector3, toCam: THREE.Vector3, heading: number): THREE.Object3D => {
  const A = new Builder(), fwd = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
  if (h.what === "shirt") {   // a folded shirt: a flat white block with a collar line, held flat between the hands
    A.box(0.62, 0.12, 0.5, M.shirt(), 0, 0, 0, 0.03).box(0.3, 0.03, 0.08, M.dark(), 0, 0.07, -0.18, 0.01);
    const o = A.done(); o.position.copy(hand).add(new THREE.Vector3(0, 0.04, 0)); o.rotation.y = heading; o.rotation.x = 0.25; return o;
  }
  if (h.what === "brush") { A.cyl(0.03, 0.5, M.wood(), 0, 0.2, 0).box(0.16, 0.14, 0.08, M.bristle(), 0, -0.08, 0, 0.02); const o = A.done(); o.position.copy(hand); o.lookAt(hand.clone().add(fwd)); o.rotateX(0.9); return o; }
  if (h.what === "phone") { A.box(0.26, 0.46, 0.04, M.dark(), 0, 0, 0, 0.03).box(0.22, 0.4, 0.01, M.screen(), 0, 0, -0.025, 0); const o = A.done(); o.position.copy(hand).add(new THREE.Vector3(0, 0.18, 0)); o.lookAt(o.position.clone().add(fwd)); return o; }
  if (h.what === "spear") {   // a long shaft held upright, an iron blade at the top
    A.cyl(0.035, 4.2, M.wood(), 0, 0.9, 0, [0, 0, 0], 8).put(new THREE.ConeGeometry(0.08, 0.45, 8), M.blade(), [0, 3.2, 0]);
    const o = A.done(); o.position.copy(hand); return o;
  }
  // a rice sheaf
  A.cyl(0.18, 0.9, M.straw(), 0, 0, 0, [0, 0, 0], 10, 0.3).cyl(0.2, 0.08, M.strawDark(), 0, -0.1, 0, [0, 0, 0], 10);
  const o = A.done(); o.position.copy(hand); void toCam; return o;
};

/** the ancestor's round glasses, set on the face: centre = the head joint, toCam = towards the camera, up = the head's up (all D) */
export const glasses = (headC: THREE.Vector3, toCam: THREE.Vector3, up: THREE.Vector3, k: number) => {
  const g = new THREE.Group(), right = new THREE.Vector3().crossVectors(up, toCam).normalize(), ring = new THREE.TorusGeometry(0.13, 0.022, 8, 24), disc = new THREE.CircleGeometry(0.12, 24);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(ring, M.rim()), l = new THREE.Mesh(disc, M.lens()); r.position.copy(right).multiplyScalar(0.19 * s); l.position.copy(r.position); g.add(r, l); }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6).rotateZ(Math.PI / 2), M.rim()); g.add(bridge);
  g.position.copy(headC).addScaledVector(toCam, 0.82 * k).addScaledVector(up, -0.02 * k);   // in front of the bigger drawn head (headSize 1.2)
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up.clone().normalize(), toCam)); g.scale.setScalar(k); return g;
};

/** a water buffalo (metres, faces +z): a dark barrel body, a heavy head, wide swept-back horns, four legs */
export const buffalo = once(() => {
  const A = new Builder();
  A.box(1.0, 0.75, 1.9, M.hide(), 0, 1.05, 0, 0.3).box(0.6, 0.55, 0.62, M.hide(), 0, 1.15, 1.15, 0.22);
  for (const [x, z] of [[-0.32, -0.65], [0.32, -0.65], [-0.32, 0.6], [0.32, 0.6]]) A.cyl(0.11, 0.8, M.hide(), x, 0.4, z, [0, 0, 0], 8);
  const horn = new THREE.TorusGeometry(0.55, 0.06, 8, 20, Math.PI * 0.75);
  A.put(horn, M.horn(), [0, 1.42, 1.0], [-0.4, 0, Math.PI * 0.125]);
  A.cyl(0.05, 0.5, M.hide(), 0, 1.15, -1.1, [0.5, 0, 0], 6);   // the tail
  const g = A.done(); inkOutline(g, { width: 0.02, min: 3, max: 20 }); return g;
});
/** a heap of rice sheaves (metres): n of them, stacked on a cone */
export const sheafPile = (n: number) => {
  const A = new Builder();
  for (let i = 0; i < n; i++) { const a = i * 2.399, r = 0.25 + 0.06 * i, ring = Math.floor(i / 7); A.cyl(0.12, 0.7, M.straw(), Math.cos(a) * (0.6 - 0.18 * ring), 0.35 + ring * 0.45, Math.sin(a) * (0.6 - 0.18 * ring), [Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25], 8, 0.2); void r; }
  return A.done();
};

/** soft round sprite (the pop's star and the dust) */
const softTex = once(() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
/** a "pop": a quick white burst with 8 sparks flying out, `t` frames after it fired (0-9), at p (metres), scale s */
export const pop = (p: THREE.Vector3, t: number, s = 1) => {
  const g = new THREE.Group(), k = t / 9, mat = new THREE.SpriteMaterial({ map: softTex(), color: "#fffbe8", transparent: true, opacity: 1 - k, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const core = new THREE.Sprite(mat); core.scale.setScalar(s * (0.3 + 0.9 * Math.sin(Math.min(1, k * 2) * Math.PI / 2)) * (1 - 0.5 * k)); g.add(core);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = new THREE.Sprite(mat); sp.position.set(Math.cos(a) * s * 0.7 * k, Math.sin(a) * s * 0.7 * k, 0); sp.scale.setScalar(s * 0.14); g.add(sp); }
  g.position.copy(p); g.renderOrder = 10; return g;
};
/** dust over an opened coffin: soft grey motes rising and fading, `t` frames after the lid moved (metres, around p) */
export const dust = (p: THREE.Vector3, t: number) => {
  const g = new THREE.Group(), mat = new THREE.SpriteMaterial({ map: softTex(), color: "#d8ccb4", transparent: true, depthWrite: false, opacity: Math.max(0, 0.45 * (1 - t / 70)) });
  for (let i = 0; i < 26; i++) { const h = (j: number) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
    const sp = new THREE.Sprite(mat); sp.position.set((h(1) - 0.5) * 1.6, 0.4 + t * (0.006 + 0.01 * h(2)), (h(3) - 0.5) * 0.6); sp.scale.setScalar(0.12 + 0.25 * h(4) + t * 0.004); g.add(sp); }
  g.position.copy(p); return g;
};
