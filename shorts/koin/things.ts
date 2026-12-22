// Koin · THE THINGS: coins (ridged, smooth, crooked, clipped), the trap in the rim, shears, clippings, the melting pot, the coin press, an apple. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paintTex, rng } from "../../kit/toon/tex";
import { mesh } from "../../kit/toon/props";
import { roughen } from "../../kit/noise";
import { line } from "../kapal_es/things";

const PI = Math.PI, TAU = PI * 2;
export const SILVER = "#cfd8e4", BRASS = "#f0bf4a";
// ---------- coins ----------
const faceMap = (old: boolean, color: string) => paintTex(`koin_${old}_${color}`, 512, 512, [1, 1], (x) => {
  x.fillStyle = color; x.fillRect(0, 0, 512, 512); x.lineWidth = 12; x.strokeStyle = "rgba(60,40,50,0.55)"; x.beginPath(); x.arc(256, 256, 206, 0, TAU); x.stroke();
  x.fillStyle = "rgba(60,40,50,0.5)"; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(256 + 228 * Math.cos((i / 40) * TAU), 256 + 228 * Math.sin((i / 40) * TAU), 6, 0, TAU); x.fill(); }
  x.fillStyle = x.strokeStyle = "rgba(52,34,44,0.82)"; x.lineJoin = "round"; x.lineWidth = 16;
  if (old) { x.beginPath(); x.moveTo(136, 330); x.lineTo(118, 190); x.lineTo(196, 262); x.lineTo(256, 150); x.lineTo(316, 262); x.lineTo(394, 190); x.lineTo(376, 330); x.closePath(); x.stroke(); x.fillRect(136, 352, 240, 26); for (const [a, b] of [[118, 178], [256, 134], [394, 178]]) { x.beginPath(); x.arc(a, b, 16, 0, TAU); x.fill(); } }
  else line(x, "100", 256, 268, 170, "rgba(52,34,44,0.85)", 330);
});
/** a coin that stands and looks along +Z: r = radius; reeds = ridges on its rim (0 = smooth); crooked = seed of a hand-struck coin; clip = its right side is cut off; old = a crown on it */
export const coin = (r: number, o: { reeds?: number; crooked?: number; clip?: boolean; old?: boolean; color?: string; thick?: number; px?: number } = {}) => {
  const N = o.reeds ? o.reeds * 4 : 72, color = o.color ?? SILVER, d = (o.thick ?? 0.3) * r, c = o.crooked, sh = new THREE.Shape();
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU, k = 1 - (o.reeds && i % 4 > 1 ? 0.055 : 0) + (c ? 0.055 * Math.sin(a * 2 + c) + 0.05 * Math.sin(a * 3 + c * 2.3) + 0.025 * Math.sin(a * 7 + c) : 0); let x = Math.cos(a) * k, y = Math.sin(a) * k; if (o.clip) { const q = x * 0.94 + y * 0.34 - 0.7; if (q > 0) { x -= q * 0.94; y -= q * 0.34; } } sh[i ? "lineTo" : "moveTo"](x * r, y * r); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), P = g.attributes.position, U = g.attributes.uv, cap = g.groups[0].count;
  for (let i = 0; i < cap; i++) U.setXY(i, P.getX(i) / (2 * r) + 0.5, P.getY(i) / (2 * r) + 0.5);
  const m = mesh(g, [toon({ map: faceMap(!!o.old, color).map, spec: 0.6, relief: 0 }), toon({ color, spec: 0.5, flat: true })] as unknown as THREE.Material), q = new THREE.Group().add(m); inkAll(q, { px: o.px ?? 3, line: o.reeds ? 1.6 : undefined, angle: 25 }); return q;
};
/** the smooth cut of a clipped coin, burning red */
export const wound = (r: number, thick = 0.3) => { const m = mesh(new THREE.BoxGeometry(0.03 * r, 1.42 * r, thick * r * 1.12), toon({ color: "#ff3a24", glow: 1, relief: 0 }), [0.7 * r * 0.94, 0.7 * r * 0.34, 0]); m.rotation.z = Math.atan2(0.34, 0.94); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return m; };
/** the rim as a trap: two jaws with teeth lie open round the coin; shut(0..1) */
export const trap = (R: number) => {
  const g = new THREE.Group(), iron = toon({ color: "#7d8797", spec: 0.7 }), jaws = [1, -1].map((s) => { const j = new THREE.Group(); j.add(mesh(new THREE.TorusGeometry(R, 0.02, 12, 48, PI), iron)); for (let i = 0; i < 11; i++) { const a = ((i + (s > 0 ? 0.75 : 0.25)) / 11) * PI; j.add(mesh(new THREE.ConeGeometry(0.026, 0.09, 10).rotateX((s * PI) / 2), iron, [R * Math.cos(a), R * Math.sin(a), s * 0.05])); } inkAll(j, { px: 3, edges: false }); g.add(j); return { j, s }; });
  for (const s of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.13, 20).rotateX(PI / 2), iron, [s * R, 0, 0]); inkAll(b, { px: 2.6 }); g.add(b); }
  return Object.assign(g, { shut: (k: number) => jaws.forEach(({ j, s }) => { j.rotation.x = -s * (PI / 2) * 0.96 * (1 - k); j.position.z = -s * 0.03 * k; }) });
};

// ---------- tools ----------
/** big shears; the blades point to +X, the handles lie in the hand at 0 */
export const shears = (L = 0.34) => {
  const g = new THREE.Group(), steel = toon({ color: "#a9b4c4", spec: 0.8 }), red = toon({ color: "#c8452f" }), half = [1, -1].map((s) => { const h = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, -0.02); sh.lineTo(L * 0.62, 0); sh.lineTo(0, 0.035); sh.closePath(); const b = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), steel, [0, 0, s * 0.007 - 0.006]); b.scale.y = s; h.add(b, mesh(new THREE.CapsuleGeometry(0.014, L * 0.2, 6, 12).rotateZ(PI / 2), red, [-L * 0.13, -s * 0.015, 0]), mesh(new THREE.TorusGeometry(0.045, 0.014, 10, 28), red, [-L * 0.32, -s * 0.045, 0])); h.position.x = L * 0.34; g.add(h); return { h, s }; }), pin = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.05, 16).rotateX(PI / 2), steel, [L * 0.34, 0, 0]);
  g.add(pin); inkAll(g, { px: 2.6 }); return Object.assign(g, { open: (k: number) => half.forEach(({ h, s }) => (h.rotation.z = s * 0.42 * k)) });
};
const sliverGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => (g ??= new THREE.TorusGeometry(0.07, 0.013, 6, 14, 1.5).scale(1, 1, 1.7).translate(-0.05, -0.05, 0)); })();
/** a clipping of silver: a thin bow */
export const sliver = (px = 2.4) => { const g = new THREE.Group().add(mesh(sliverGeo(), toon({ color: "#e4ebf4", spec: 0.8 }))); inkAll(g, { px, edges: false }); return g; };
/** a heap of clippings that rain down: at(k) = how much lies there (0..1), melt(m) = how much hopped away to `to` */
export const heap = (n: number, R: number, to: V3) => {
  const r = rng(6), g = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const m = sliver(1.8), u = i / n, a = r() * TAU, d = R * (1 - u * 0.85) * Math.sqrt(r()); m.rotation.set(r() * 6, r() * 6, r() * 6); g.add(m); return { m, u, p: [Math.cos(a) * d, 0.02 + 0.25 * u ** 1.1, Math.sin(a) * d * 0.7] as V3 }; });
  return Object.assign(g, { at: (k: number, melt: number) => l.forEach(({ m, u, p }) => { const f = Math.min(1, Math.max(0, (k * 1.25 - u) / 0.25)), q = Math.min(1, Math.max(0, (melt * 1.4 - (1 - u)) / 0.4)); m.visible = f > 0 && q < 1; m.position.set(p[0] + (to[0] - p[0]) * q, p[1] + 1.1 * (1 - f) ** 2 + (to[1] - p[1]) * q + 0.4 * Math.sin(PI * q), p[2] + (to[2] - p[2]) * q); }) });
};
/** three tongues of fire: at(t) */
export const fire = (s = 1) => { const g = new THREE.Group(), l = ["#ff7a2a", "#ffb43a", "#ffe38a"].flatMap((c, k) => [-1, 0, 1].map((i) => { const m = mesh(new THREE.ConeGeometry(0.09 - 0.022 * k, 0.34 - 0.08 * k, 14).translate(0, 0.17 - 0.04 * k, 0), toon({ color: c, glow: 1, relief: 0 }), [i * 0.11, 0, 0.03 * k]); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; g.add(m); return { m, i, k }; })); g.scale.setScalar(s); return Object.assign(g, { at: (t: number) => l.forEach(({ m, i, k }) => { m.scale.set(1, 0.8 + 0.3 * Math.sin(t * 13 + i * 2 + k), 1); m.rotation.z = 0.16 * Math.sin(t * 9 + i * 3 + k); }) }); };
/** a pot of clay on bricks with a fire under it; fill(k) = molten silver */
export const pot = () => {
  const g = new THREE.Group(), clay = toon({ color: "#a8583a" }), dark = toon({ color: "#5a4a52" }), f = fire(0.9), brick = toon({ color: "#b86a4a", coat: "stone" }); for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.16, 0.36, 0.5), brick, [s * 0.33, 0.18, 0])); g.add(mesh(new THREE.BoxGeometry(0.82, 0.05, 0.5), dark, [0, 0.385, 0]), mesh(new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.25, 0.14], [0.235, 0.27], [0.27, 0.3], [0.225, 0.3], [0.21, 0.2], [0, 0.18]].map(([a, b]) => new THREE.Vector2(a, b)), 44), clay, [0, 0.41, 0]));
  const hot = mesh(new THREE.CircleGeometry(0.215, 40).rotateX(-PI / 2), toon({ color: "#fff0c0", glow: 1, relief: 0 }), [0, 0.6, 0]); hot.userData.noInk = hot.userData.noAO = true; hot.castShadow = false; inkAll(g, { px: 3 }); f.position.set(0, 0.02, 0.14); g.add(hot, f); return Object.assign(g, { at: (t: number, fill: number) => { f.at(t); hot.visible = fill > 0; hot.position.y = 0.6 + 0.09 * fill; } });
};
export const ingot = () => { const sh = new THREE.Shape(); sh.moveTo(-0.17, -0.05); sh.lineTo(0.17, -0.05); sh.lineTo(0.13, 0.05); sh.lineTo(-0.13, 0.05); sh.closePath(); const g = new THREE.Group().add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.13, bevelEnabled: false }).translate(0, 0, -0.065), toon({ color: "#dfe7f0", spec: 0.9 }))); inkAll(g, { px: 3 }); return g; };
/** a star of light: at(age) */
export const glint = (s = 0.16) => { const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? 0.16 : 1; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } const m = mesh(new THREE.ShapeGeometry(sh), toon({ color: "#ffffff", glow: 1, relief: 0, fog: 0 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return Object.assign(m, { at: (u: number, life = 0.6) => { const k = Math.sin(PI * Math.min(1, Math.max(0, u / life))); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, s * k)); m.rotation.z = u * 1.5; } }); };
export const apple = () => { const g = new THREE.Group(), red = toon({ color: "#e0372c", spec: 0.6 }); g.add(mesh(new THREE.SphereGeometry(0.085, 28, 20).scale(1, 0.92, 1), red), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 8), toon({ color: "#5a3a26" }), [0, 0.095, 0]), mesh(new THREE.SphereGeometry(0.035, 14, 10).scale(1.3, 0.35, 0.7), toon({ color: "#5fae4a" }), [0.04, 0.11, 0])); inkAll(g, { px: 2.6, edges: false }); return g; };

// ---------- the machine ----------
const gear = (R: number, n: number, color: string) => { const sh = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, q = i % 4 < 2 ? R : R * 0.84; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } for (let i = 0; i < 5; i++) { const h = new THREE.Path(), a = (i / 5) * TAU; h.absarc(Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48, R * 0.17, 0, TAU, true); sh.holes.push(h); } const g = new THREE.Group().add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: false }), toon({ color, spec: 0.4 })), mesh(new THREE.CylinderGeometry(R * 0.14, R * 0.14, 0.16, 24).rotateX(PI / 2), toon({ color: "#5b6472" }), [0, 0, 0.06])); inkAll(g, { px: 3 }); return g; };
/** the coin press: at(t, k): the wheels turn, k = how far the stamp is down (0..1) */
export const press = () => {
  const g = new THREE.Group(), iron = toon({ color: "#5f6d86", spec: 0.4 }), wood = toon({ color: "#9a6238", coat: "wood" }), gold = toon({ color: "#e0a33a", spec: 0.6 }); g.add(mesh(new THREE.BoxGeometry(1.15, 0.5, 0.7), wood, [0, 0.25, 0]), mesh(new THREE.BoxGeometry(0.95, 0.08, 0.6), iron, [0, 0.54, 0]), mesh(new THREE.BoxGeometry(1.1, 0.2, 0.36), iron, [0, 1.62, 0]), mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.06, 32), iron, [0, 0.61, 0])); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.98, 24), iron, [s * 0.42, 1.06, 0]), mesh(new THREE.TorusGeometry(0.085, 0.02, 10, 24).rotateX(PI / 2), gold, [s * 0.42, 1.48, 0])); inkAll(g, { px: 3 });
  const ram = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 24), toon({ color: "#a9b4c4", spec: 0.7 }), [0, 0.6, 0]), mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 32), iron, [0, 0.1, 0])), arm = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.5, 14).rotateZ(PI / 2), iron), ...[-1, 1].map((s) => mesh(new THREE.SphereGeometry(0.12, 26, 18), gold, [s * 0.75, 0, 0]))); inkAll(ram, { px: 2.8 }); inkAll(arm, { px: 2.8, edges: false }); g.add(ram, arm);
  const w = [{ m: gear(0.52, 14, "#c98a3a"), p: [-1.02, 1.25, -0.62] as V3, v: 1 }, { m: gear(0.34, 9, "#7d8797"), p: [-0.36, 1.78, -0.6] as V3, v: -14 / 9 }, { m: gear(0.4, 11, "#b8583a"), p: [1.0, 1.72, -0.62] as V3, v: 14 / 11 }]; for (const { m, p } of w) { m.position.set(...p); g.add(m); }
  return Object.assign(g, { at: (t: number, k: number) => { w.forEach(({ m, v }) => (m.rotation.z = t * 1.7 * v)); ram.position.y = 0.94 - 0.27 * k; arm.position.y = 2.02 - 0.27 * k; arm.rotation.y = 2.6 * k; } });
};
// ---------- a man in the dark doorway ----------
/** a black shape over a person who stands there: long hair and a long coat; dark(0..1) */
export const shadeOf = () => { const t = paintTex("koin_shade", 512, 900, [1, 1], (x) => { x.clearRect(0, 0, 512, 900); x.fillStyle = "#1c1420"; const e = (cx: number, cy: number, a: number, b: number) => { x.beginPath(); x.ellipse(cx, cy, a, b, 0, 0, TAU); x.fill(); }; e(256, 190, 178, 176); e(130, 300, 74, 120); e(382, 300, 74, 120); e(256, 500, 136, 190); x.beginPath(); x.moveTo(140, 470); x.lineTo(372, 470); x.lineTo(410, 720); x.lineTo(102, 720); x.fill(); x.fillRect(190, 690, 32, 200); x.fillRect(290, 690, 32, 200); e(120, 560, 36, 100); e(392, 560, 36, 100); e(196, 884, 44, 16); e(316, 884, 44, 16); }), m = mesh(new THREE.PlaneGeometry(0.8, 1.4), toon({ map: t.map, glow: 1, relief: 0, fog: 0 })); const q = m.material as THREE.ShaderMaterial; q.transparent = true; m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.renderOrder = 6; return Object.assign(m, { dark: (k: number) => { m.visible = k > 0.01; q.uniforms.uOpacity.value = k; } }); };
export const ball = (r: number, color: string, seed = 0) => { const m = mesh(seed ? roughen(new THREE.SphereGeometry(r, 24, 18), { seed, freq: 3 / r / 6, amp: r * 0.16 }) : new THREE.SphereGeometry(r, 24, 18), toon({ color })); inkAll(m, { px: 2.4, edges: false }); return m; };
