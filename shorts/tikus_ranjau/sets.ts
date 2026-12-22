// Tikus ranjau · THE WORLDS: the mine field (three stretches of one valley, side by side) and a cut through its ground.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { contact, mesh } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { hills, land, mesa, rock } from "../../kit/toon/terrain";
import { meadow } from "../../kit/toon/grass";
import { danger, nail, record, timeBoard, tin } from "./things";

const PI = Math.PI;
type Bare = (x: number, z: number) => boolean;
const box = (x0: number, x1: number, z0: number, z1: number): Bare => (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
/** red and white tape on short poles, from point to point (x, z) */
export const tape = (p: [number, number][], y0 = 0, h = 0.5) => {
  const g = new THREE.Group(), pole = toon({ color: "#f4ead8" }), red = toon({ color: "#d8301f" }), band = [red, toon({ color: "#fff6e4" })];
  for (const [x, z] of p) g.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, h + 0.08, 12), pole, [x, y0 + h / 2, z]), mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 12), red, [x, y0 + h, z]));
  for (let i = 0; i + 1 < p.length; i++) {
    const a = new THREE.Vector3(p[i][0], y0 + h * 0.9, p[i][1]), b = new THREE.Vector3(p[i + 1][0], y0 + h * 0.9, p[i + 1][1]), n = Math.max(2, Math.round(a.distanceTo(b) / 0.22));
    for (let k = 0; k < n; k++) { const q = (u: number) => a.clone().lerp(b, u).add(new THREE.Vector3(0, -0.22 * h * 4 * u * (1 - u), 0)), u = q(k / n), v = q((k + 1) / n), m = mesh(new THREE.BoxGeometry(u.distanceTo(v) + 0.004, 0.055, 0.006), band[k % 2], u.clone().add(v).multiplyScalar(0.5).toArray() as V3); m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.clone().sub(u).normalize()); g.add(m); }
  }
  inkAll(g, { px: 2.2, edges: false });
  return g;
};
const stones = (l: [number, number, number, number?][]) => l.map(([x, z, s, y = 0], i) => rock([x, y + s * 0.22, z], [s, s * 0.7, s * 0.85], i + 3, { color: "#b9aa9c" }));
/** a green valley between hills, flat round `at` */
const valley = (o: { at: [number, number]; bare: Bare; y?: number; trees: V3[]; r?: number; h?: number; ground?: boolean }) => {
  const g = new THREE.Group(), y = o.y ?? 0, up0 = hills({ seed: 17, at: o.at, flat: 26, rise: 90, h: 9 }), up = (x: number, z: number) => y + up0(x, z), r = rng(9), [ax, az] = o.at;
  g.add(skyDome());
  if (o.ground !== false) g.add(land({ paint: "earth", color: "#a9b860", height: up }));
  g.add(meadow({ preset: "toonMeadow", at: o.at, r: o.r ?? 20, h: o.h ?? 0.17, thick: 0.9, bare: (x, z) => o.bare(x + 0.16 * Math.sin(z * 2.3), z + 0.16 * Math.sin(x * 1.9)), height: up, seed: 4 }));
  const spots = (n: number, a: number, b: number) => Array.from({ length: n }, () => { const t = r() * 2 * PI, d = a + (b - a) * Math.sqrt(r()), x = ax + Math.cos(t) * d, z = az + Math.sin(t) * d; return [x, up(x, z), z] as V3; });
  const far = spots(70, 32, 120), bush = spots(70, 20, 80);
  g.add(plants(["hawthorn_far"], far.length, 3, (i, q) => ({ p: far[i], h: 4 + 4 * q(), k: 0.35 }), { dark: "#3f7a3a", light: "#9cc25a" }), plants(["hazel_far"], bush.length, 8, (i, q) => ({ p: bush[i], h: 0.8 + 1.1 * q(), k: 0.5 }), { dark: "#47803a", light: "#a9cc62" }), plants(["hawthorn"], o.trees.length, 5, (i) => ({ p: [o.trees[i][0], y, o.trees[i][2]], h: o.trees[i][1], k: 0.4 }), { dark: "#3f7a3a", light: "#a2c95a" }));
  g.add(mesa([ax - 70, y - 1, az - 140], 26, 30, 5, { color: "#b58a72" }), mesa([ax + 60, y - 1, az - 160], 32, 36, 9, { color: "#b58a72" }), mesa([ax + 5, y - 1, az - 210], 30, 26, 3, { color: "#b58a72" }), mesa([ax + 70, y - 1, az + 140], 30, 26, 4, { color: "#b58a72" }), mesa([ax - 90, y - 1, az + 90], 28, 24, 7, { color: "#b58a72" }));
  for (let i = 0; i < 9; i++) { const t = i * 0.7 + 0.2, d = 170; g.add(cloud([ax + Math.sin(t) * d, 46 + 16 * (i % 3), az - Math.cos(t) * d], 46 + 14 * (i % 2), i + 2)); }
  return g;
};
export const bags = (x: number, z: number, n: number, rows = 2) => { const g = new THREE.Group(); for (let y = 0; y < rows; y++) for (let i = 0; i < n - y; i++) { const b = model("sandbag", { px: 2.4, angle: 60 }); b.position.set(x + 0.56 * (i + y / 2), 0.21 * y, z + 0.03 * Math.sin(i * 5 + y)); b.rotation.y = 0.12 * Math.sin(i * 3.1 + y * 2); g.add(b); } return g; };

// ---------- the field ----------
export const LANE = -1.0; // z of the rope
export const MINE_X = 1.35; // the rat stops here
export const HOLE1: V3 = [-3.3, 0.012, 0.75]; // the burrow the camera dives into
export const WALL_X: [number, number] = [-5.1, -2.6]; // the wall of sandbags
export const X5 = 14; // the second stretch of the valley begins here
/** bare earth on the green ground: [x0, x1, z0, z1] */
const soil = (x0: number, x1: number, z0: number, z1: number) => { const n = 60, s = new THREE.Shape(); for (let i = 0; i <= n; i++) s[i ? "lineTo" : "moveTo"](x0 + ((x1 - x0) * i) / n, -(z0 - 0.06 + 0.07 * Math.sin(i * 1.3) + 0.05 * Math.sin(i * 2.9))); s.lineTo(x1, -z1); s.lineTo(x0, -z1); const m = mesh(new THREE.ShapeGeometry(s).rotateX(-PI / 2), toon({ color: "#dcb07a", coat: "earth" }), [0, 0.004, 0]); m.castShadow = false; m.userData.noInk = true; return m; };
const path: Bare = (x, z) => box(-40, 40, -0.5, 9)(x, z) || Math.abs(z - LANE) < 0.2 && x > -1 && x < 3 || box(-5.6, -2, -2.6, -0.4)(x, z);
export const ladang = () => {
  const g = valley({ at: [0, -0.5], r: 17, bare: (x, z) => path(x, z) || Math.hypot(x - HOLE1[0], z - HOLE1[2]) < 0.4, trees: [[-9.5, 6, -8], [7.5, 5.5, -9], [1.5, 5, -13], [10, 6, 3]] });
  const sign = danger(); sign.position.set(-0.95, 0, -0.42); sign.rotation.y = 0.12; g.add(sign);
  g.add(soil(-40, 40, -0.5, 9), bags(WALL_X[0], -1.0, 5), tape([[-2.6, -0.45], [-0.6, -0.5], [0.0, -0.5]]), tape([[2.4, -0.5], [3.7, -0.45], [6.0, -0.5]]), ...stones([[4.9, -2.4, 0.55], [-2.9, -3.8, 0.7], [7.4, 0.8, 0.5]]), contact(-3.8, -0.98, 1.5, 0.006, 0.3, 0.3));
  // the mouth of the burrow with its rim of loose earth
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; g.add(rock([HOLE1[0] + Math.cos(a) * 0.235, 0.012, HOLE1[2] + Math.sin(a) * 0.235], [0.07, 0.045, 0.06], i + 1, { color: "#a8764a" })); }
  return g;
};
/** the same valley a little farther: man against rat, the board of Ronin, the clean field */
export const MAN: V3 = [-1.0, 0, -0.75], NAP: V3 = [1.25, 0, -0.55], RONIN: V3 = [5.6, 0, -1.2], CLEAN = 9.65;
export const lanjut = () => {
  const g = valley({ at: [4, -0.5], r: 20, h: 0.15, bare: (x, z) => box(-40, 40, -1.6, 9)(x, z), trees: [[-7.5, 6, -7], [3.2, 5.5, -11], [15.5, 6, -8]] });
  const a = timeBoard("MANUSIA", "4 HARI", "#2f6fb0", 2.0), b = timeBoard("TIKUS", "20 MENIT", "#d8301f"); a.position.set(-1.0, 0, -1.95); b.position.set(1.25, 0, -1.95); g.add(a, b);
  g.add(soil(-40, 40, -1.6, 9), tape([[0.12, -2.2], [0.12, -1.2], [0.12, 0.35]]), tape([[-2.6, -2.2], [-2.6, 0.2]]), tape([[2.6, -2.2], [2.6, 0.2]]), ...stones([[-4.6, -2.6, 0.6], [8.0, -3.4, 0.6], [14.6, 0.4, 0.6]]));
  const sign = danger(); sign.position.set(CLEAN + 0.1, 0, -0.88); sign.rotation.y = -0.1; g.add(sign);
  return g;
};

// ---------- the cut through the ground ----------
export const TOP = 1.7, MINES = [-1.75, -0.45, 0.85, 2.15, 3.45], MINE_Y = 1.18; // the grass, the mines (x), the height of their feet
export const SCRAP: { k: "nail" | "tin" | "spoon"; at: V3; turn: number }[] = [{ k: "nail", at: [5.0, 1.4, 0.05], turn: 0.9 }, { k: "tin", at: [6.1, 1.3, 0.05], turn: 0.5 }, { k: "nail", at: [6.85, 1.12, 0.05], turn: -0.7 }, { k: "tin", at: [-3.1, 1.2, 0.05], turn: -0.4 }, { k: "nail", at: [0.2, 0.72, 0.04], turn: 1.9 }], SMELLY = 8.0;
export const TIN5: V3 = [6.1, 0.42, 0.62]; // the open tin at the foot of the cut: the way out
export const irisan = () => {
  const g = valley({ at: [2.5, -1], y: TOP, ground: false, h: 0.16, r: 17, bare: (_x, z) => z > -0.05, trees: [[-6.5, 6, -8], [9.5, 6, -8], [2, 5, -14]] });
  const up0 = hills({ seed: 17, at: [2.5, -1], flat: 26, rise: 90, h: 9 });
  // behind the edge the valley goes on; the cut itself is a wall of soil that is never quite flat
  const top = land({ paint: "earth", color: "#a9b860", height: (x, z) => TOP + up0(x, z) }), I = top.geometry.index!, Z = top.geometry.attributes.position, keep: number[] = [];
  for (let i = 0; i < I.count; i += 3) { const t = [0, 1, 2].map((k) => I.getX(i + k)); if (t.every((v) => Z.getZ(v) < 0.01)) keep.push(...t); } top.geometry.setIndex(keep); g.add(top);
  const wall = new THREE.PlaneGeometry(70, TOP + 0.4, 420, 14), P = wall.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, 0.035 * Math.sin(x * 2.3 + y * 3) + 0.025 * Math.sin(x * 5.1 - y * 6) + (y > TOP / 2 + 0.12 ? 0.05 : 0)); } wall.computeVertexNormals();
  g.add(mesh(wall, toon({ color: "#a9714a", coat: "earth", coatK: 1.5 }), [2.5, TOP / 2 - 0.2, 0]), mesh(new THREE.BoxGeometry(70, 0.2, 0.9), toon({ color: "#6b4a34", coat: "earth" }), [2.5, TOP - 0.1, -0.4]));
  g.add(mesh(new THREE.PlaneGeometry(70, 40).rotateX(-PI / 2), toon({ color: "#8a5c3e", coat: "earth" }), [2.5, 0, 20]));
  // darker layers, stones and roots in the wall
  const r = rng(12), layer = [toon({ color: "#7d5238", coat: "earth" }), toon({ color: "#c08a58", coat: "earth" })];
  for (const [y, h, k] of [[0.62, 0.09, 0], [0.3, 0.16, 1]] as const) { const s = new THREE.Shape(), n = 90; for (let i = 0; i <= n; i++) s[i ? "lineTo" : "moveTo"](-32 + (70 * i) / n, h * (0.6 + 0.3 * Math.sin(i * 0.9))); for (let i = n; i >= 0; i--) s.lineTo(-32 + (70 * i) / n, -h * (0.6 + 0.3 * Math.sin(i * 0.7 + 1))); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), layer[k], [0, y, 0.02]); g.add(m); }
  for (let i = 0; i < 60; i++) { const x = -8 + r() * 22, y = 0.08 + r() * 1.0, s = 0.05 + r() * 0.09; if (MINES.some((q) => Math.abs(q - x) < 0.4 && y > 0.95)) continue; g.add(rock([x, y, 0.05], [s, s * 0.75, s * 0.7], (i % 9) + 1, { color: ["#b9aa9c", "#9d8f86", "#cbb79c"][i % 3] })); }
  const root = toon({ color: "#d9b98a" }); for (let i = 0; i < 46; i++) { const x = -7.5 + i * 0.45 + r() * 0.2, L = 0.14 + r() * 0.3, c = new THREE.CatmullRomCurve3([0, 1, 2, 3].map((k) => new THREE.Vector3(x + 0.05 * Math.sin(k * 2 + i), TOP - 0.03 - (L * k) / 3, 0.075))); g.add(mesh(new THREE.TubeGeometry(c, 14, 0.008, 6), root)); }
  for (const s of SCRAP) { const o = s.k === "nail" ? nail() : tin(0.13, s.at[0] < 0 ? "#3a7fc4" : "#d8483a"); o.position.set(...s.at); o.rotation.set(0.25, 0.3, s.turn); g.add(o); }
  // a niche of shade round each mine
  for (const x of [...MINES, SMELLY]) { const m = mesh(new THREE.CircleGeometry(0.36, 40), toon({ color: "#4a3024", coat: "earth" }), [x, MINE_Y + 0.12, 0.078]); m.scale.set(1.05, 0.72, 1); m.castShadow = false; g.add(m); }
  inkAll(g.children[g.children.length - 1], { px: 2 });
  return g;
};
export { record };
