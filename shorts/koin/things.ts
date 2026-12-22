// Koin · THE THINGS, modelled in Sculta (tools/props/koin_*.sculta): coins (ridged, smooth, crooked, clipped), the trap in the rim, shears, clippings, the melting pot, the coin press,
// an apple, a cane. Only light, fire and shadow are made here. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { model } from "../../kit/toon/models";
import { paintTex, rng } from "../../kit/toon/tex";
import { mesh } from "../../kit/toon/props";

const PI = Math.PI, TAU = PI * 2, group = (...o: THREE.Object3D[]) => new THREE.Group().add(...o);
export const SILVER = "#cfd8e4", BRASS = "#ffcb4c";
// ---------- coins ----------
/** a coin that stands and looks along +Z: r = radius; reeds = a ridged rim; crooked = seed of a hand-struck coin; clip = its right side is cut off; old = a crown on it, else 100 */
export const coin = (r: number, o: { reeds?: boolean; crooked?: number; clip?: boolean; old?: boolean; color?: string; px?: number } = {}) => {
  const n = o.crooked ? (o.clip ? "old_cut" : `old_${Math.round(o.crooked * 10) % 3}`) : o.clip ? "new_cut" : o.old ? "new" : o.reeds ? "100" : "100_smooth";
  const c = model("koin_" + n, { px: o.px ?? 3, line: 1.6, angle: 25, mats: o.color ? { coin_silver: toon({ color: o.color, spec: 0.5, flat: true }) } : undefined }); c.scale.setScalar(r); return group(c);
};
/** the smooth cut of a clipped coin, burning red */
export const wound = (r: number) => { const m = model("koin_wound", { px: 2, mats: { wound: toon({ color: "#ff3a24", glow: 1, relief: 0 }) } }), g = group(m); m.scale.setScalar(r); g.position.set(0.7 * r * 0.94, 0.7 * r * 0.34, 0); g.rotation.z = Math.atan2(0.34, 0.94); return g; };
/** the rim as a trap: two jaws with teeth lie open round the coin; shut(0..1) */
export const trap = () => {
  const jaws = [1, -1].map((s) => { const m = model("koin_jaw", { px: 3, line: 1.6 }), j = group(m); if (s < 0) m.rotation.y = PI; return { j, s }; });
  return Object.assign(group(...jaws.map((q) => q.j)), { shut: (k: number) => jaws.forEach(({ j, s }) => { j.rotation.x = -s * (PI / 2) * 0.96 * (1 - k); j.position.z = -s * 0.03 * k; }) });
};

// ---------- tools ----------
/** big shears; the blades point to +X, the handles lie in the hand at 0 */
export const shears = (L = 0.34) => {
  const half = [1, -1].map((s) => { const m = model("koin_shear", { px: 2.6, line: 1.6 }), h = group(m); m.position.z = s * 0.007; m.scale.y = s; h.position.x = 0.116; return { h, s }; }), g = group(...half.map((q) => q.h)); g.scale.setScalar(L / 0.34);
  return Object.assign(group(g), { open: (k: number) => half.forEach(({ h, s }) => (h.rotation.z = s * 0.42 * k)) });
};
/** a clipping of silver: a thin bow */
export const sliver = (px = 2.4) => model("koin_sliver", { px, line: 1.2 });
/** a heap of clippings that rain down: at(k) = how much lies there (0..1), melt(m) = how much hopped away to `to` */
export const heap = (n: number, R: number, to: V3) => {
  const r = rng(6), g = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const m = sliver(1.8), u = i / n, a = r() * TAU, d = R * (1 - u * 0.85) * Math.sqrt(r()); m.rotation.set(r() * 6, r() * 6, r() * 6); g.add(m); return { m, u, p: [Math.cos(a) * d, 0.02 + 0.25 * u ** 1.1, Math.sin(a) * d * 0.7] as V3 }; });
  return Object.assign(g, { at: (k: number, melt: number) => l.forEach(({ m, u, p }) => { const f = Math.min(1, Math.max(0, (k * 1.25 - u) / 0.25)), q = Math.min(1, Math.max(0, (melt * 1.4 - (1 - u)) / 0.4)); m.visible = f > 0 && q < 1; m.position.set(p[0] + (to[0] - p[0]) * q, p[1] + 1.1 * (1 - f) ** 2 + (to[1] - p[1]) * q + 0.4 * Math.sin(PI * q), p[2] + (to[2] - p[2]) * q); }) });
};
/** three tongues of fire: at(t) */
export const fire = (s = 1) => { const g = new THREE.Group(), l = ["#ff7a2a", "#ffb43a", "#ffe38a"].flatMap((c, k) => [-1, 0, 1].map((i) => { const m = mesh(new THREE.ConeGeometry(0.09 - 0.022 * k, 0.34 - 0.08 * k, 14).translate(0, 0.17 - 0.04 * k, 0), toon({ color: c, glow: 1, relief: 0 }), [i * 0.11, 0, 0.03 * k]); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; g.add(m); return { m, i, k }; })); g.scale.setScalar(s); return Object.assign(g, { at: (t: number) => l.forEach(({ m, i, k }) => { m.scale.set(1, 0.8 + 0.3 * Math.sin(t * 13 + i * 2 + k), 1); m.rotation.z = 0.16 * Math.sin(t * 9 + i * 3 + k); }) }); };
/** a pot of clay on bricks with a fire under it; fill(k) = molten silver */
export const pot = () => {
  const f = fire(0.9), hot = model("koin_melt", { px: 1.6, mats: { melt: toon({ color: "#fff0c0", glow: 1, relief: 0 }) } }), g = group(model("koin_pot", { px: 3, line: 1.8 }), hot, f); f.position.set(0, 0.02, 0.14);
  return Object.assign(g, { at: (t: number, fill: number) => { f.at(t); hot.visible = fill > 0; hot.position.y = 0.6 + 0.09 * fill; } });
};
export const ingot = () => model("koin_ingot", { px: 3 });
/** a star of light: at(age) */
export const glint = (s = 0.16) => { const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? 0.16 : 1; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } const m = mesh(new THREE.ShapeGeometry(sh), toon({ color: "#ffffff", glow: 1, relief: 0, fog: 0 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return Object.assign(m, { at: (u: number, life = 0.6) => { const k = Math.sin(PI * Math.min(1, Math.max(0, u / life))); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, s * k)); m.rotation.z = u * 1.5; } }); };
export const apple = () => model("koin_apple", { px: 2.6, line: 1.2 });
export const cane = () => model("koin_cane", { px: 2.4, line: 1.2 });

// ---------- the machine ----------
/** the coin press: at(t, k): the wheels turn, k = how far the stamp is down (0..1) */
export const press = () => {
  const ram = model("koin_ram", { px: 2.8, line: 1.4 }), arm = model("koin_arm", { px: 2.8, line: 1.4 }), g = group(model("koin_press", { px: 3, line: 1.8 }), ram, arm);
  const w = ([["a", 0.52, [-1.02, 1.25, -0.58], 1], ["b", 0.34, [-0.36, 1.78, -0.56], -14 / 9], ["c", 0.4, [1.0, 1.72, -0.58], 14 / 11]] as [string, number, V3, number][]).map(([n, r, p, v]) => { const m = model("koin_gear_" + n, { px: 3, line: 1.8 }); m.scale.setScalar(r); m.position.set(...p); g.add(m); return { m, v }; });
  return Object.assign(g, { at: (t: number, k: number) => { w.forEach(({ m, v }) => (m.rotation.z = t * 1.7 * v)); ram.position.y = 0.97 - 0.27 * k; arm.position.y = 2.02 - 0.27 * k; arm.rotation.y = 2.6 * k; } });
};
// ---------- a man in the dark doorway ----------
/** a black shape over a person who stands there: long hair and a long coat; dark(0..1) */
export const shadeOf = () => { const t = paintTex("koin_shade", 512, 900, [1, 1], (x) => { x.clearRect(0, 0, 512, 900); x.fillStyle = "#1c1420"; const e = (cx: number, cy: number, a: number, b: number) => { x.beginPath(); x.ellipse(cx, cy, a, b, 0, 0, TAU); x.fill(); }; e(256, 190, 178, 176); e(130, 300, 74, 120); e(382, 300, 74, 120); e(256, 500, 136, 190); x.beginPath(); x.moveTo(140, 470); x.lineTo(372, 470); x.lineTo(410, 720); x.lineTo(102, 720); x.fill(); x.fillRect(190, 690, 32, 200); x.fillRect(290, 690, 32, 200); e(120, 560, 36, 100); e(392, 560, 36, 100); e(196, 884, 44, 16); e(316, 884, 44, 16); }), m = mesh(new THREE.PlaneGeometry(0.8, 1.4), toon({ map: t.map, glow: 1, relief: 0, fog: 0 })); const q = m.material as THREE.ShaderMaterial; q.transparent = true; m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.renderOrder = 6; return Object.assign(m, { dark: (k: number) => { m.visible = k > 0.01; q.uniforms.uOpacity.value = k; } }); };
