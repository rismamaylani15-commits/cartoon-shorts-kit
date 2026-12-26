// Gelas api · THE THINGS: the faces of the drops, the balls of heat and the flames, the water of the cup, the stream. Models: tools/props/gelas_*.sculta. Metres, y up.
import * as THREE from "three";
import { rgb, toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { paintTex, rng } from "../../kit/toon/tex";
import { puff } from "../../kit/toon/world";
import { noise } from "../../kit/noise";
import { balls } from "../api_dinamit/sets";
import { clamp, mix } from "../babi_kastil/things";
import { quiet } from "../merpati_bom/things";

const TAU = 2 * Math.PI, frac = (v: number) => v - Math.floor(v);
export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("gelas_" + n, { px, line: 1.6, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };

// ---------- faces ----------
export type Mood = "kerja" | "senang" | "capek" | "kaget" | "nakal" | "cemberut";
const faceOf = (k: Mood) => paintTex("gelas_muka_" + k, 512, 512, [1, 1], (x) => {
  x.clearRect(0, 0, 512, 512); x.strokeStyle = x.fillStyle = "#2b1a20"; x.lineWidth = 28; x.lineCap = x.lineJoin = "round";
  const L = (p: number[][]) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); }, arc = (cx: number, cy: number, r: number, a: number, b: number) => { x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); };
  const eye = (cx: number, rx: number, ry: number, dy = 0) => { x.fillStyle = "#2b1a20"; x.beginPath(); x.ellipse(cx, 230 + dy, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx - rx * 0.3, 230 + dy - ry * 0.4, rx * 0.36, ry * 0.3, 0, 0, 7); x.fill(); };
  const teeth = (y: number, w: number, h: number) => { x.fillStyle = "#fffaf2"; x.lineWidth = 20; x.beginPath(); x.roundRect(256 - w / 2, y, w, h, 28); x.fill(); x.stroke(); L([[256 - w / 2, y + h / 2], [256 + w / 2, y + h / 2]]); for (const d of [-0.22, 0, 0.22]) L([[256 + d * w, y + 2], [256 + d * w, y + h - 2]]); };
  if (k === "kerja") { eye(165, 34, 46); eye(347, 34, 46); L([[95, 128], [222, 172]]); L([[417, 128], [290, 172]]); teeth(335, 180, 76); }
  if (k === "senang") { arc(165, 250, 48, Math.PI + 0.15, -0.15); arc(347, 250, 48, Math.PI + 0.15, -0.15); x.fillStyle = "#7a2230"; x.beginPath(); x.moveTo(160, 318); x.lineTo(352, 318); x.arc(256, 318, 96, 0, Math.PI); x.fill(); x.stroke(); }
  if (k === "capek") { eye(165, 34, 24, 12); eye(347, 34, 24, 12); L([[110, 222], [220, 222]]); L([[292, 222], [402, 222]]); L([[100, 160], [205, 120]]); L([[412, 160], [307, 120]]); L([[170, 372], [205, 350], [240, 376], [275, 350], [310, 376], [342, 354]]); }
  if (k === "kaget") { for (const c of [160, 352]) { x.fillStyle = "#fff"; x.lineWidth = 20; x.beginPath(); x.arc(c, 225, 62, 0, 7); x.fill(); x.stroke(); x.fillStyle = "#2b1a20"; x.beginPath(); x.arc(c, 225, 22, 0, 7); x.fill(); } x.fillStyle = "#7a2230"; x.beginPath(); x.ellipse(256, 385, 46, 58, 0, 0, 7); x.fill(); x.stroke(); }
  if (k === "nakal") { eye(165, 34, 48); eye(347, 34, 48); L([[95, 118], [225, 170]]); L([[417, 118], [287, 170]]); x.fillStyle = "#fffaf2"; x.lineWidth = 22; x.beginPath(); x.moveTo(140, 318); x.quadraticCurveTo(256, 356, 372, 318); x.quadraticCurveTo(340, 432, 256, 432); x.quadraticCurveTo(172, 432, 140, 318); x.fill(); x.stroke(); }
  if (k === "cemberut") { eye(165, 34, 40); eye(347, 34, 40); L([[105, 175], [215, 130]]); L([[407, 175], [297, 130]]); arc(256, 425, 78, Math.PI + 0.35, -0.35); }
});
/** a face that changes its mood: set(mood) */
export const muka = (w: number, moods: Mood[]) => {
  const g = new THREE.Group(), P = moods.map((k) => { const m = quiet(new THREE.Mesh(new THREE.PlaneGeometry(w, w), toon({ map: faceOf(k).map, glow: 1, relief: 0, fog: 0, opacity: 0.999 }))); m.renderOrder = 2; g.add(m); return m; });
  return Object.assign(g, { set: (k: Mood) => P.forEach((m, i) => (m.visible = moods[i] === k)) });
};

// ---------- the crew of the water ----------
const WATER = () => toon({ color: "#58bdf3", shade: "#2f86cf", spec: 0.9, glow: 0.12 });
/** one drop with a face and two hands, 0.6 m to the side; pose(up 0..1): its hands hold a ball over its head */
export const tetes = (moods: Mood[], towel = false) => {
  const g = new THREE.Group(), body = model("kebun_drop", { px: 3, line: 1.6, mats: { ice: WATER() } }), face = muka(1.25, moods), H = [0, 1].map(() => thing("tangan", [0, 0, 0], 0, 1.15, 2.6)); face.position.set(0, -0.12, 1.02); face.rotation.x = -0.06; g.add(body, face, ...H);
  if (towel) { const b = thing("handuk", [0, 0.72, 0], 0, 1.08, 2.8); b.rotation.x = 0.12; g.add(b); }
  return Object.assign(g, { face, body, pose: (up: number, t: number) => H.forEach((h, i) => { const s = i ? -1 : 1, w = 0.12 * Math.sin(t * 7 + i * 3) * (1 - up); h.position.set(s * mix(1.12, 0.62, up), mix(-0.25 + w, 1.55, up), mix(0.35, 0.75, up)); h.scale.x = s * 1.15; }) });
};
/** a ball of heat with a cheeky face */
export const panas = () => { const g = new THREE.Group(), b = thing("panas", [0, 0, 0], 0, 1, 2.8, { heat: toon({ color: "#ff9a2e", shade: "#e2561c", glow: 0.45 }), heat_red: toon({ color: "#f2551d", glow: 0.5 }) }), f = muka(0.6, ["nakal"]); f.set("nakal"); f.position.set(0, -0.02, 0.44); g.add(b, f); return g; };
/** a flame of the camp fire, big as a man: it licks the paper from below */
export const api = () => { const g = new THREE.Group(), b = thing("lidah", [0, 0, 0], 0, 1, 3, { flame_orange: toon({ color: "#ff7a1c", shade: "#e0441a", glow: 0.6 }), flame_mid: toon({ color: "#ffa526", glow: 0.7 }), flame_yellow: toon({ color: "#ffd84a", glow: 0.8 }) }), face = muka(0.95, ["nakal", "kerja", "cemberut"]); face.position.set(0, 0.72, 0.62); g.add(b, face); return Object.assign(g, { face }); };
/** a cloud of steam with a glad face */
export const uap = (seed: number) => { const g = new THREE.Group(), P = [[0, 0, 1.9], [-0.7, -0.15, 1.35], [0.72, -0.1, 1.4], [0.1, 0.5, 1.4]].map(([x, y, s], i) => { const m = puff({ seed: 1 + ((seed + i) % 4), top: "#ffffff", low: "#cfe0f2" }); m.position.set(x, y, -0.05 * i); m.scale.set(s, s, 1); g.add(m); return m; }), f = muka(0.85, ["senang"]); f.set("senang"); f.position.set(0, -0.02, 0.25); f.traverse((o) => (o.renderOrder = 6)); g.add(f); return Object.assign(g, { fade: (a: number) => P.forEach((m) => ((m.material as THREE.ShaderMaterial).uniforms.uA.value = a)) }); };

/** bubbles that rise through the water, x0..x1, up to y1 */
export const gelembung = (n: number, x: [number, number], y: [number, number], z: [number, number], size: number, seed = 3) => {
  const r = rng(seed), b = balls(n, toon({ color: "#d8f3ff", spec: 1, glow: 0.35 })), w = noise({ seed, freq: 0.6 }), P = Array.from({ length: n }, () => [r(), r(), r(), 0.4 + 0.8 * r()]);
  return Object.assign(b.g, { at: (t: number, power = 1, rate = 0.3) => P.forEach(([a, q, d, s], i) => { const k = frac(a + t * rate * (0.7 + 0.6 * q)); b.set(i, [mix(x[0], x[1], q) + size * 2 * w(i * 3, t * 2), mix(y[0], y[1], k), mix(z[0], z[1], d)], i / n < power ? size * s * (0.4 + 0.6 * k) * clamp((1 - k) * 14) : 0); }) });
};
/** water that runs from a to b in a bow; at(k 0..1 of its flow) */
export const pancur = () => {
  const n = 34, b = balls(n, toon({ color: "#a9e2fb", spec: 0.9, glow: 0.3 }));
  return Object.assign(b.g, { at: (t: number, a: V3, c: V3, k: number) => { b.g.visible = k > 0.01; for (let i = 0; i < n; i++) { const u = frac(i / n + t * 2.4), h = a[1] - c[1]; b.set(i, [mix(a[0], c[0], Math.min(1, u * 1.15)), a[1] - h * u * u, mix(a[2], c[2], u)], 0.021 * k * (1 - 0.35 * u) * (1 + 0.2 * Math.sin(i * 5 + t * 20)), 1.9, 0); } } });
};
/** a thing that turns from one colour to another: char(m, 0..1) */
export const char = (m: THREE.Material, from: string, k: number, to = "#2c1a16") => (m as THREE.ShaderMaterial).uniforms.uColor.value.copy(rgb(from).lerp(rgb(to), clamp(k)));
export { TAU };
/** the flames go round the cup, not through it: r = the free radius above y (both in the space of the fire) */
export const around = (fire: THREE.Object3D, r = 0.135, y = 0.3) => { const M = new THREE.Matrix4(); fire.traverse((o) => { const im = o as THREE.InstancedMesh; if (!im.isInstancedMesh) return; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const e = M.elements, d = Math.hypot(e[12], e[14]) || 1e-3, k = clamp((e[13] - y + 0.12) / 0.12), want = r * k; if (d < want) { const a = d < 0.004 ? i * 2.4 : Math.atan2(e[14], e[12]); e[12] = Math.cos(a) * want; e[14] = Math.sin(a) * want; im.setMatrixAt(i, M); } } im.instanceMatrix.needsUpdate = true; }); };
