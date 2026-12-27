// Beringin · THINGS put together from models of Sculta and plants of ProcThreeTree: a seedling in its bag, a crate full of them, the baskets of a carrying pole, the sign of the village, a basket of mangoes, drops of water.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { toon, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { plants } from "../../kit/toon/plants";
import { rng, signTex } from "../../kit/toon/tex";
import { at } from "../krakatau/sets";

const PX = { px: 2.4, line: 1.1, angle: 36 };
/** the leaves of a young banyan, h m tall (ProcThreeTree); dead = brown leaves that hang */
export const sprig = (h = 0.42, o: { dead?: boolean; far?: boolean; seed?: number } = {}) => plants([o.far ? "bibit_far" : "bibit"], 1, o.seed ?? 3, () => ({ p: [0, 0, 0], h, k: o.dead ? 0.3 : 0.75, turn: 0.6 + (o.seed ?? 0) }), { cell: 0, ...(o.dead ? { dark: "#6a4a30", light: "#b98a52" } : { dark: "#2f8a3e", light: "#8fd45a" }) });
/** a seedling in its black bag, k = 1: 0.17 m of bag, 0.42 m of plant */
export const bibit = (k = 1, o: { dead?: boolean; h?: number; seed?: number } = {}) => { const g = new THREE.Group(), s = sprig(o.h ?? 0.42, o); s.position.y = 0.15; if (o.dead) s.rotation.z = -0.5; g.add(model("polibag", PX), s); g.scale.setScalar(k); return g; };
/** n seedlings that stand close together on y = 0, within w x d */
export const bunch = (n: number, w: number, d: number, seed = 5, h = 0.4) => { const r = rng(seed), L = Array.from({ length: n }, (_, i): V3 => { const c = Math.ceil(Math.sqrt((n * w) / d)), R = Math.ceil(n / c); return [((i % c) + 0.5 + 0.3 * (r() - 0.5) - c / 2) * (w / c), 0, (Math.floor(i / c) + 0.5 + 0.3 * (r() - 0.5) - R / 2) * (d / R)]; }), g = new THREE.Group(); g.add(many("polibag", n, 2).at((i) => at(L[i], 6 * r(), 0.86)), plants(["bibit"], n, seed, (i, q) => ({ p: [L[i][0], 0.13, L[i][2]], h: h * (0.8 + 0.4 * q()), k: 0.5 + 0.4 * q() }), { cell: 0, dark: "#2f8a3e", light: "#8fd45a" })); return g; };
/** a crate full of them */
export const peti = (k = 1) => { const g = new THREE.Group(), b = bunch(9, 0.5, 0.36); b.position.y = 0.22; g.add(model("crate", { ...PX, hide: ["lid"] }), b); g.scale.setScalar(k); return g; };
/** the carrying pole with its two baskets; its middle (the shoulder) is the origin, it lies along X. swing(t): the baskets sway */
export const pikul = (k = 1) => { const g = new THREE.Group(), B = [-0.83, 0.83].map((x, i) => { const q = new THREE.Group(), s = bunch(7, 0.32, 0.3, 11 + i, 0.44); s.position.y = -0.72; q.add(model("bakul", PX), s); q.position.set(x, -0.065, 0); g.add(q); return q; }); g.add(model("pikulan", PX)); g.scale.setScalar(k); return Object.assign(g, { swing: (t: number, a = 0.06) => B.forEach((q, i) => q.rotation.set(a * Math.sin(5.2 * t + i), 0, a * Math.sin(4.1 * t + 2 * i))) }); };
/** a basket of ripe mangoes */
export const keranjang = (k = 1) => { const g = new THREE.Group(), r = rng(8), L = Array.from({ length: 15 }, (_, i) => at([0.32 * (r() - 0.5), 0.24 + 0.05 * Math.floor(i / 6), 0.19 * (r() - 0.5)], 6 * r(), 1.05, 0.5 * r(), 0.5 * r())); g.add(model("basket", { ...PX, hide: ["cloth", "flap"] }), many("mangga", L.length, 2.2).at((i) => L[i])); g.scale.setScalar(k); return g; };
/** one of them */
export const mangga = (k = 1) => { const m = model("mangga", PX); m.scale.setScalar(k); return m; };
/** the sign of the village on two posts */
export const papan = (w = 1.7) => {
  const g = new THREE.Group(), wood = toon({ color: "#8a5a38", coat: "wood", flat: true }), roof = toon({ color: "#b5654a" }), t = signTex(["DESA GENENG", "WONOGIRI"], { w: 760, h: 360, back: "#f6efda", ink: "#2f6a4a", face: "roman" }), h = w * 0.47;
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.1, 1.95, 0.1), wood, [s * w * 0.47, 0.95, -0.06])); g.add(mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), wood, [0, 1.28, 0]), mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map }), [0, 1.28, 0.034]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.04, 0.3), roof, [0, 1.98, -0.06 + 0.12 * s], [0.62 * s, 0, 0])); inkAll(g, { px: 2.2 }); return g;
};
const DROP = (() => { const p: THREE.Vector2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = Math.PI * u; p.push(new THREE.Vector2(0.5 * Math.sin(a) * Math.pow(Math.sin(a / 2 + 0.001), 1.5) * 1.3, 1.25 * (1 - u) + 0.02)); } return new THREE.LatheGeometry(p.reverse(), 22); })();
export const AIR = () => toon({ color: "#45b4ee", shade: "#2277c4", spec: 1, glow: 0.28 });
/** one drop of water, h m tall, its tip up */
export const tetes = (h = 0.12) => { const m = new THREE.Mesh(DROP, AIR()); m.scale.setScalar(h); m.userData.noAO = true; inkAll(m, { px: 1.8, edges: false }); return m; };
/** many drops: at(i) → matrix or null */
export const drops = (n: number) => { const m = new THREE.InstancedMesh(DROP, AIR(), n); m.frustumCulled = false; m.userData.noInk = m.userData.noAO = true; const zero = new THREE.Matrix4().makeScale(0, 0, 0); return Object.assign(m, { set: (f: (i: number) => THREE.Matrix4 | null) => { for (let i = 0; i < n; i++) m.setMatrixAt(i, f(i) ?? zero); m.instanceMatrix.needsUpdate = true; } }); };
