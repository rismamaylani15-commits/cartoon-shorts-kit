// Sapi bermata · THE WORLDS: a farm at the edge of the savanna, the open grass, the control room in a lion's head, the test field, and the farm by night.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { board, contact, mesh, wood } from "../../kit/toon/props";
import { plants } from "../../kit/toon/plants";
import { hills, land, mesa, rock } from "../../kit/toon/terrain";
import { meadow } from "../../kit/toon/grass";

const PI = Math.PI;
export const ROW = [0, 1.7, 3.4, 5.1]; // the cows that wait for the brush: x
/** a fence of rough poles through these points (x, z) */
export const fence = (p: [number, number][], h = 0.8) => {
  const g = new THREE.Group(), pole = toon({ color: "#9a6a44", coat: "wood" });
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k <= n; k++) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, h + 0.12, 10), pole, [a[0] + ((b[0] - a[0]) * k) / n, h / 2, a[1] + ((b[1] - a[1]) * k) / n]));
    for (const y of [0.42, 0.85]) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.035, L + 0.15, 10).rotateZ(PI / 2), pole, [(a[0] + b[0]) / 2, h * y, (a[1] + b[1]) / 2]); r.rotation.y = turn; g.add(r); }
  }
  inkAll(g, { px: 2.6, edges: false });
  return g;
};
/** a round house of clay under a hat of straw; its door looks to +z */
export const hut = (at: V3, r = 1.5, o: { lit?: boolean; turn?: number } = {}) => {
  const g = new THREE.Group(), h = r * 1.05;
  g.add(mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 40), toon({ color: "#e0a26c", coat: "wall" }), [0, h / 2, 0]), mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.06, h * 0.2, 40), toon({ color: "#a8583c", coat: "wall" }), [0, h * 0.1, 0]));
  const straw = [toon({ color: "#e2b659" }), toon({ color: "#cf9d45" })];
  for (let i = 0; i < 4; i++) { const a = 1 - i * 0.25, R = r * 1.42 * a; g.add(mesh(new THREE.ConeGeometry(R, r * 0.52, 40, 1, true), straw[i % 2], [0, h + r * (0.12 + 0.24 * i), 0])); }
  g.add(mesh(new THREE.SphereGeometry(r * 0.12, 14, 10), straw[1], [0, h + r * 1.12, 0]));
  g.add(board(r * 0.62, h * 0.84, 0.08, wood("#7a4a2c"), paint("wood"), [0, h * 0.42, r * 1.05]), mesh(new THREE.SphereGeometry(0.035, 12, 8), toon({ color: "#e8b83a" }), [r * 0.2, h * 0.42, r * 1.09]));
  const win = mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.1, 24).rotateX(PI / 2), toon(o.lit ? { color: "#ffd36a", glow: 1 } : { color: "#5a3a34" }));
  win.position.set(Math.sin(0.62) * r, h * 0.6, Math.cos(0.62) * r); win.rotation.y = 0.62; g.add(win);
  inkAll(g, { px: 3, line: 1.4, angle: 50 });
  g.position.set(...at); g.rotation.y = o.turn ?? 0;
  return g;
};
type Bare = (x: number, z: number) => boolean;
const box = (x0: number, x1: number, z0: number, z1: number): Bare => (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
/** the land under every scene: ochre earth, golden grass, umbrella trees, tables of rock, hills all round */
const savanna = (o: { at: [number, number]; r: number; h: number; bare: Bare; thick?: number; seed?: number; clear?: number; trees?: V3[] }) => {
  const g = new THREE.Group(), up = hills({ seed: (o.seed ?? 5) + 6, at: o.at, flat: 24, rise: 90, h: 8 }), r = rng(o.seed ?? 5), wobb: Bare = (x, z) => o.bare(x + 0.25 * Math.sin(z * 2.1), z + 0.25 * Math.sin(x * 1.7));
  g.add(skyDome(), land({ paint: "earth", color: "#eebb74", height: up }), meadow({ preset: "goldenSavanna", at: o.at, r: o.r, h: o.h, bare: wobb, thick: o.thick ?? 1, height: up, seed: o.seed }));
  // far tufts keep the plain from looking bare
  const spots = (n: number, a: number, b: number) => Array.from({ length: n }, () => { const t = r() * 2 * PI, d = a + (b - a) * Math.sqrt(r()), x = o.at[0] + Math.cos(t) * d, z = o.at[1] + Math.sin(t) * d; return [x, up(x, z), z] as V3; });
  const near = o.trees ?? [], far = spots(34, 30, 110), bush = spots(60, 17, 80);
  g.add(plants(["hawthorn_far"], far.length, 3, (i, q) => ({ p: far[i], h: 4 + 3 * q(), k: 0.35 }), { dark: "#5c7a34", light: "#b3bf52" }), plants(["hazel_far"], bush.length, 8, (i, q) => ({ p: bush[i], h: 0.7 + 0.9 * q(), k: 0.5 }), { dark: "#8a7a34", light: "#d8b858" }));
  if (near.length) g.add(plants(["hawthorn"], near.length, 5, (i) => ({ p: [near[i][0], 0, near[i][2]], h: near[i][1], k: 0.45 }), { dark: "#4f7a34", light: "#a9c052" }));
  const [ax, az] = o.at;
  g.add(mesa([ax - 60, -1, az - 130], 26, 26, 5), mesa([ax + 75, -1, az - 150], 34, 32, 9), mesa([ax + 10, -1, az - 210], 30, 22, 3), mesa([ax + 60, -1, az + 140], 30, 26, 4), mesa([ax - 90, -1, az + 90], 28, 24, 7));
  for (let i = 0; i < 9; i++) { const t = i * 0.7 + 0.3, d = 170; g.add(cloud([ax + Math.sin(t) * d, 48 + 16 * (i % 3), az - Math.cos(t) * d], 46 + 14 * (i % 2), i + 2)); }
  return g;
};
const stones = (l: [number, number, number][]) => l.map(([x, z, s], i) => rock([x, s * 0.25, z], [s, s * 0.7, s * 0.85], i + 3, { color: "#c99c74" }));

export const PEN = { x0: -8.4, x1: -3.6, z0: -6.4, z1: -1.4, gate: -6.9 };
export const ladang = () => {
  const g = savanna({ at: [-1, -0.5], r: 17, h: 0.42, seed: 5, bare: (x, z) => box(-1.5, 8.8, -3.4, 5)(x, z) || box(PEN.x0, PEN.x1, PEN.z0, PEN.z1)(x, z) || box(-7.6, -4.6, -1.5, 0.6)(x, z), trees: [[-12.5, 5.4, -10], [11.5, 6, -9], [2.6, 5, -12]] });
  g.add(hut([-1.6, 0, -9.5], 1.7, { turn: 0.25 }), hut([6.8, 0, -8.4], 1.5, { turn: -0.35 }), ...stones([[-10.6, -6.4, 0.8], [9.6, 1.8, 0.5], [-2.2, -4.6, 0.45]]));
  // the rail the cows look over, the fence of the neighbour, the pen (its gate swings: userData.gate)
  g.add(fence([[-1.3, -2.45], [6.6, -2.45]], 0.7), fence([[6.75, -4.5], [6.75, -0.2]], 0.72), fence([[PEN.x0, PEN.z1], [PEN.x0, PEN.z0], [PEN.x1, PEN.z0], [PEN.x1, PEN.z1], [-5.1, PEN.z1]]), fence([[PEN.x0, PEN.z1], [PEN.gate, PEN.z1]]));
  const leaf = fence([[0, 0], [1.8, 0]]); leaf.position.set(PEN.gate, 0, PEN.z1); g.add(leaf); g.userData.leaf = leaf;
  for (const [x, z, s] of [[-4.4, -5.4, 0.55], [-5.4, -5.75, 0.45], [-4.7, -4.6, 0.4]] as V3[]) { const m = mesh(new THREE.SphereGeometry(1, 28, 18), toon({ color: "#e9bf55" }), [x, s * 0.2, z]); m.scale.set(s * 1.15, s, s); inkAll(m, { px: 2.6, edges: false }); g.add(m); }
  return g;
};
export const sabana = () => {
  const g = savanna({ at: [0, 3], r: 15, h: 0.5, thick: 1.15, seed: 12, bare: (x, z) => Math.hypot(x, (z - 0.4) * 0.8) < 1.25 || box(-3.4, -0.6, -3, 7.5)(x, z) || Math.hypot(x - 0.3, z - 6.2) < 0.45 || box(-0.5, 0.6, 0, 2.3)(x, z), trees: [[-5.5, 6, -7], [7, 5.4, -10], [-9, 5, 12], [6.5, 6, 13]] });
  g.add(...stones([[3.6, 0.6, 0.6], [-4.4, 1.6, 0.5], [2.6, 9.8, 0.7]]));
  return g;
};
export const BOARD: V3 = [3.8, 0, -1.3];
export const lapangan = () => {
  const g = savanna({ at: [3, 0], r: 16, h: 0.32, seed: 21, bare: (x, z) => box(-3.4, 12.8, -2.4, 6)(x, z), trees: [[-9, 6, -8], [15, 5.6, -7]] });
  g.add(...stones([[13.4, 0.8, 0.8], [6, -4.2, 0.5], [-4.4, 0.6, 0.6]]));
  for (const s of [-1, 1]) g.add(board(0.09, 2.3, 0.09, wood("#7a4a2c"), paint("wood"), [BOARD[0] + s * 0.85, 1.15, BOARD[2] - 0.08]));
  g.add(board(2.1, 1.35, 0.08, wood("#8a5a36"), paint("wood"), [BOARD[0], 1.7, BOARD[2] - 0.02]));
  inkAll(g.children[g.children.length - 1], { px: 3 });
  return g;
};
export const DOOR: V3 = [0, 0, -2.6];
export const malam = () => {
  const g = savanna({ at: [0.6, 0], r: 13, h: 0.34, seed: 33, bare: (x, z) => box(-1.9, 3.4, -2.6, 4)(x, z), trees: [[-6.5, 5.6, -6], [7.5, 6, -7]] });
  g.add(hut([0, 0, -4.4], 1.7, { lit: true }), hut([6.4, 0, -10], 1.5, { lit: true, turn: -0.5 }), fence([[2.6, -3.2], [5.4, -3.6]], 0.7), ...stones([[-3.2, -2.4, 0.5], [4.6, -1.2, 0.4]]));
  const moon = mesh(new THREE.CircleGeometry(9, 40), toon({ color: "#fff4d2", glow: 1, fog: 0 }), [38, 62, -150]); moon.castShadow = moon.receiveShadow = false; moon.userData.noInk = moon.userData.noAO = true; g.add(moon);
  const star = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 8), toon({ color: "#fff8e0", glow: 1, fog: 0 }), 90), q = new THREE.Object3D(), r = rng(4);
  for (let i = 0; i < 90; i++) { const a = r() * 2 * PI, e = 0.2 + r() * 1.0, d = 300; q.position.set(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d); q.lookAt(0, 0, 0); q.scale.setScalar(0.5 + r()); q.updateMatrix(); star.setMatrixAt(i, q.matrix); }
  star.frustumCulled = false; star.userData.noInk = star.userData.noAO = true; g.add(star);
  return g;
};

// ---------- the control room in the lion's head ----------
export const WIN: [number, number, number] = [0.92, 1.85, 0.72]; // half the way between the windows, their height, their radius
export const WALL = -2.4, DESK: V3 = [0.28, 0, -1.0];
export const kepala = () => {
  const g = new THREE.Group(), skin = toon({ color: "#e59a6a", coat: "wall", side: THREE.BackSide }), dome = mesh(new THREE.SphereGeometry(5.2, 60, 40), skin, [0, 1.2, 1.6]); dome.castShadow = false; dome.userData.noInk = true; g.add(dome);
  g.add(mesh(new THREE.CylinderGeometry(5, 5, 0.1, 60), toon({ color: "#b9705c", coat: "cement" }), [0, -0.05, 1.6]), board(6.4, 3.9, 0.16, toon({ color: "#d98a62", coat: "wall" }), null, [0, 1.95, WALL - 0.1]));
  for (const s of [-1, 1]) {
    const ring = mesh(new THREE.TorusGeometry(WIN[2] + 0.05, 0.1, 18, 60), toon({ color: "#6b4636" }), [s * WIN[0], WIN[1], WALL + 0.02]); inkAll(ring, { px: 3, edges: false }); g.add(ring);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), toon({ color: "#f0c040" }), [s * WIN[0] + Math.cos(a) * (WIN[2] + 0.05), WIN[1] + Math.sin(a) * (WIN[2] + 0.05), WALL + 0.12])); }
  }
  // nerves: cables that run along the walls
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, c = new THREE.CatmullRomCurve3([0, 1, 2, 3].map((k) => new THREE.Vector3(Math.sin(a) * (4.6 - 0.1 * k), 0.1 + k * 1.1, 1.6 - Math.cos(a) * (4.7 - 0.35 * k * k * 0.5)))); if (Math.abs(a) > 0.75) { const m = mesh(new THREE.TubeGeometry(c, 30, 0.045, 10), toon({ color: ["#c2502e", "#f0b040", "#8a5aa8"][i % 3] })); inkAll(m, { px: 2.2, edges: false }); g.add(m); } }
  const desk = board(0.5, 0.62, 0.4, wood("#7c4a34"), paint("wood"), [DESK[0], 0.31, DESK[2]]); inkAll(desk, { px: 3 }); g.add(desk, contact(DESK[0], DESK[2], 0.5));
  const crate = board(0.95, 0.72, 0.6, wood("#c08a50"), paint("wood"), [-1.75, 0.36, -0.95]); inkAll(crate, { px: 3 }); g.add(crate, contact(-1.75, -0.95, 0.75));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), toon({ color: "#4a2f2a" }), [s * 0.7, 3.5, -2.2]));
  return g;
};
