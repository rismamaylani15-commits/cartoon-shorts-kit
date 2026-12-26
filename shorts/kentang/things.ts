// Kentang · THE THINGS: the king's white flag with golden lilies, the board at the field, the dinner of twenty potato dishes, a potato flower for a hand, a fire of the camp.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { toon, type Glow, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { halo } from "../../kit/toon/fx";
import { paintTex, rng, signTex } from "../../kit/toon/tex";
import { put } from "../../kit/toon/player";

const PI = Math.PI, M = { px: 2.4, line: 1.1, angle: 38 };
type Ctx2 = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** a golden lily of the French kings, its middle at x, y */
const lily = (x: Ctx2, X: number, Y: number, s: number) => {
  x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = "#e0a526"; x.strokeStyle = "#7a4a1a"; x.lineWidth = 0.05; x.lineJoin = "round";
  const P = (f: () => void) => { x.beginPath(); f(); x.closePath(); x.fill(); x.stroke(); };
  for (const q of [-1, 1]) P(() => { x.moveTo(q * 0.1, 0.12); x.bezierCurveTo(q * 0.2, -0.4, q * 0.62, -0.5, q * 0.6, -0.08); x.bezierCurveTo(q * 0.52, -0.2, q * 0.36, -0.1, q * 0.28, 0.12); });
  P(() => { x.moveTo(0, -0.72); x.bezierCurveTo(0.3, -0.36, 0.2, -0.06, 0.09, 0.14); x.lineTo(-0.09, 0.14); x.bezierCurveTo(-0.2, -0.06, -0.3, -0.36, 0, -0.72); });
  P(() => x.rect(-0.32, 0.12, 0.64, 0.12)); P(() => { x.moveTo(0, 0.62); x.quadraticCurveTo(0.2, 0.42, 0.1, 0.24); x.lineTo(-0.1, 0.24); x.quadraticCurveTo(-0.2, 0.42, 0, 0.62); });
  x.restore();
};
const lilies = () => paintTex("kentang_lili", 640, 420, [1, 1], (x) => { x.fillStyle = "#fdf8ea"; x.fillRect(0, 0, 640, 420); for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - (j % 2); i++) lily(x, 100 + 147 * i + (j % 2) * 73, 82 + 128 * j, 62); });
/** a hanging of sky blue with golden lilies (the wall behind the throne) */
export const lilyCloth = () => paintTex("kentang_kain", 512, 768, [1, 1], (x) => { x.fillStyle = "#3f78c0"; x.fillRect(0, 0, 512, 768); x.strokeStyle = "#e0a526"; x.lineWidth = 22; x.strokeRect(20, 20, 472, 728); for (let j = 0; j < 5; j++) for (let i = 0; i < 3 - (j % 2); i++) lily(x, 118 + 138 * i + (j % 2) * 69, 122 + 132 * j, 56); });
/** the royal flag on its pole, H metres high; at(t) = the wind in it */
export const flagpole = (H = 6, w = 2.1) => {
  const g = new THREE.Group(), pole = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.035, 0.055, H, 14), toon({ color: "#b98458", coat: "wood" }), [0, H / 2, 0]), mesh(new THREE.SphereGeometry(0.09, 18, 12), toon({ color: "#eab53a", spec: 0.8 }), [0, H + 0.05, 0])); inkAll(pole, { px: 2, edges: false }); g.add(pole);
  const h = w * 0.66, geo = new THREE.PlaneGeometry(w, h, 24, 8).translate(w / 2 + 0.03, H - 0.12 - h / 2, 0), P = geo.attributes.position, X = Float32Array.from({ length: P.count }, (_, i) => P.getX(i)), c = mesh(geo, toon({ map: lilies().map, side: THREE.DoubleSide })); inkAll(c, { px: 2, edges: false }); g.add(c);
  const at = (t: number) => { for (let i = 0; i < P.count; i++) { const u = (X[i] - 0.03) / w; P.setZ(i, 0.16 * w * u * Math.sin(5.2 * u - 5.4 * t)); P.setX(i, X[i] - 0.05 * w * u * u); } P.needsUpdate = true; geo.computeVertexNormals(); }; at(0); return Object.assign(g, { at });
};
/** a board on two posts: this land is the king's */
export const board_ = (w = 1.5) => {
  const g = new THREE.Group(), wood = toon({ color: "#8a5a38", coat: "wood", flat: true }), t = signTex(["TANAH", "RAJA"], { w: 640, h: 420, back: "#f3e2bb", ink: "#6a2f22", face: "roman" }), h = w * 0.62;
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.09, 1.7, 0.09), wood, [s * w * 0.4, 0.82, -0.05])); g.add(mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), wood, [0, 1.32, 0]), mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map }), [0, 1.32, 0.034])); inkAll(g, { px: 2.2 }); return g;
};
/** the camp fire: logs and three flames; at(t) gives back its light */
export const campfire = (p: V3) => {
  const g = new THREE.Group(), log = toon({ color: "#6a4430", coat: "wood" }), r = rng(4), F: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; g.add(mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.62, 12), log, [0.16 * Math.cos(a), 0.13, 0.16 * Math.sin(a)], [0.95 * Math.sin(a), 0, -0.95 * Math.cos(a) + PI])); } for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, m = mesh(new THREE.SphereGeometry(0.09 + 0.03 * r(), 14, 10), toon({ color: "#9a9298", coat: "stone" }), [0.44 * Math.cos(a), 0.05, 0.44 * Math.sin(a)]); m.scale.y = 0.75; g.add(m); } inkAll(g, { px: 2, edges: false });
  const lit = [["#ff7a2a", 0.23, 0.62], ["#ffab35", 0.165, 0.46], ["#ffe27a", 0.1, 0.3]] as const; for (const [c, R, H] of lit) { const m = mesh(new THREE.LatheGeometry([[0, 0], [R * 0.8, H * 0.12], [R, H * 0.3], [R * 0.62, H * 0.62], [0, H]].map(([a, b]) => new THREE.Vector2(a, b)), 20), toon({ color: c, glow: 1 }), [0, 0.1, 0.02 * F.length]); m.castShadow = false; m.userData.noInk = true; F.push(m); g.add(m); } const h = put(halo("#ff9a3a", 2.6, 0.5), [0, 0.5, 0]); g.add(h); g.position.set(...p);
  return Object.assign(g, { at: (t: number, k = 1): Glow[] => { F.forEach((m, i) => { m.visible = k > 0.02; m.scale.set(1 + 0.1 * Math.sin(17 * t + i), k * (1 + 0.16 * Math.sin(13 * t + 2 * i) + 0.08 * Math.sin(29 * t + i)), 1 + 0.1 * Math.cos(15 * t + i)); }); h.visible = k > 0.02; return k > 0.02 ? [{ pos: [p[0], p[1] + 0.6, p[2]], color: "#ffa04a", strength: k * (0.9 + 0.08 * Math.sin(19 * t)), reach: 7.5 }] : []; } });
};
/** a potato flower: five pale petals, a yellow heart, a stalk; the end of the stalk at the origin, 0.2 m tall */
export const blossom = (k = 1) => {
  const g = new THREE.Group(), petal = toon({ color: "#f6eeff", shade: "#c7b2e8", side: THREE.DoubleSide }), stalk = toon({ color: "#5f9a44" });
  g.add(mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.16, 10), stalk, [0, 0.08, 0])); const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.03, 0.012, 0.045, 0.045, 0, 0.082); s.bezierCurveTo(-0.045, 0.045, -0.03, 0.012, 0, 0);
  const G = new THREE.ShapeGeometry(s, 10), head = new THREE.Group(); for (let i = 0; i < 5; i++) head.add(mesh(G, petal, [0, 0, 0.002 * i], [0, 0, (i / 5) * 2 * PI])); head.add(mesh(new THREE.ConeGeometry(0.018, 0.04, 14).rotateX(PI / 2), toon({ color: "#ffc22e" }), [0, 0, 0.02])); head.position.y = 0.17; g.add(head);
  for (const q of [-1, 1]) { const l = mesh(G, stalk, [0, 0.05, 0], [0, 0, q * 1.1]); l.scale.set(0.7, 0.9, 1); g.add(l); } inkAll(g, { px: 1.8, edges: false }); g.scale.setScalar(k); return g;
};
/** the twenty dishes on the long table (its top at y, its length along Z), candles between them: gives back the flames' places, and the dishes that have a silver cover */
export const dinner = (y: number, z0: number, z1: number) => {
  const g = new THREE.Group(), kinds = ["dish_mash", "dish_roast", "dish_soup", "dish_roast", "dish_mash"], n = 10, F: V3[] = [], D: V3[] = [];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const m = put(model(i === 2 || i === 7 ? "dish_tower" : kinds[(i * 2 + (s > 0 ? 3 : 0)) % 5], M), [s * (i === 2 || i === 7 ? 0.24 : 0.3), y, z0 + ((z1 - z0) * (i + 0.5)) / n], s * 0.3 + i); m.scale.setScalar(i === 2 || i === 7 ? 0.78 : 0.92); g.add(m); if (i !== 2 && i !== 7) D.push([m.position.x, y, m.position.z]); }
  for (const i of [0, 1, 2]) { const p: V3 = [0, y, z0 + ((z1 - z0) * (i + 0.45)) / 3], c = put(model("candelabra", { ...M, mats: { flame: toon({ color: "#ffd35a", glow: 1 }) } }), p, 0.4); c.scale.setScalar(1.15); g.add(c); F.push([p[0], y + 0.65, p[2]]); }
  return Object.assign(g, { F, D });
};
