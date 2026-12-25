// Merpati bom · THE WORLDS. HALAMAN: his yard with the training box. LAUT: a warship on the open sea. RUANG: the meeting room with the nose of the bomb on its stand. LANGIT: the bomb cut open, high over the sea.
// Things and rooms: Sculta. Ship: the mesh builder of threejs-worldgen (tools/vehicles/warship.mjs). Grass: threejs-worldgen. Trees: ProcThreeTree. Birds: procedural-animals. Hills: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { lawn } from "../../kit/toon/grass";
import { plant, plants } from "../../kit/toon/plants";
import { cloud, skyDome, toonSea } from "../../kit/toon/world";
import { contact } from "../../kit/toon/props";
import { hills } from "../../kit/toon/terrain";
import { model } from "../../kit/toon/models";
import { plate } from "../pulpen/sets";
import { dove, pane, quiet, thing } from "./things";

const PI = Math.PI;
const clouds = (g: THREE.Object3D, n: number, d: number, y: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI + 0.3, c = cloud([Math.sin(a) * d, y + 13 * (i % 3), -Math.cos(a) * d], 46 + 16 * (i % 2), i + 2); g.add(c); return c; });

// ---------- his yard ----------
/** the glass of the training box: its middle, its size; the feet of the bird that pecks it; its size */
export const KACA: V3 = [0, 1.05, 0.45], KACA_S: [number, number] = [0.94, 0.78], /** it stands a little aside, so that its head and bill show; its bill still hits the middle of the glass */ ASIDE = 0.42, PERCH: V3 = [-0.4256 * Math.sin(0.42), 0.705, 0.4476 - 0.4256 * Math.cos(0.42)], PET = 1.6, SWITCH: V3 = [-0.6, 0.98, 0.49], HOME: V3 = [-3.3, 0, -7.6];
export const halaman = () => {
  const H = hills({ seed: 8, flat: 15, rise: 40, h: 7 }), g = new THREE.Group().add(skyDome()); clouds(g, 9, 170, 34);
  g.add(lawn({ preset: "toonMeadow", at: [0, -0.6], r: 14, h: 0.12, height: H, flowers: 0.3, bare: (x, z) => (Math.abs(x) < 0.75 && Math.abs(z) < 0.62) || (Math.abs(x + 3.3) < 3.4 && z < -7.4) }));
  const home = model("cermin_house", { px: 2.2, line: 1.6, mats: { house: toon({ color: "#f3dfb4" }), roof_tile: toon({ color: "#c4553c" }) } }); home.position.set(...HOME); home.rotation.y = 0.12; g.add(home);
  const alat = thing("alat", [0, 0, 0], 0, 1, 2.6), glass = pane(...KACA_S, "ship", "photo", { zoom: 0.62, base: 0.08 }), lever = thing("tuas", [SWITCH[0], SWITCH[1], SWITCH[2] + 0.1], 0, 1); glass.position.set(...KACA); g.add(alat, glass, thing("tumpu", [PERCH[0], 0.62, PERCH[2] - 0.03], ASIDE), thing("sakelar", SWITCH), lever, contact(0, 0, 0.8, 0.02, 0.3, 0.6));
  // a real bomb on two saw horses: what the birds are for
  const bom = thing("bom", [1.62, 0.84, -0.95], 0.32, 1.12, 2.5); g.add(bom, thing("kuda", [1.32, 0, -0.85], 0.32), thing("kuda", [1.98, 0, -1.07], 0.32), contact(1.62, -0.95, 0.9, 0.02, 0.3, 0.4), thing("rumah_burung", [2.55, 0, -3.1], -0.25, 1.05), contact(2.55, -3.1, 0.3));
  for (let i = 0; i < 9; i++) g.add(thing("pagar", [-9.6 + i * 2.4, 0, -5.4 - 0.0 * i], 0, 1, 2.2)); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) g.add(thing("pagar", [s * 10.8, 0, -4.2 + i * 2.4], PI / 2, 1, 2.2));
  g.add(plant("apple", { at: [3.9, 0, -6.6], h: 4.4, k: 0.2, seed: 3 }), plant("oak", { at: [-8.2, 0, -8.6], h: 6.2, k: 0.4, seed: 5 }), plant("hazel", { at: [-1.4, 0, -6.4], h: 1.5, seed: 2 }), plant("hazel", { at: [6.2, 0, -5.9], h: 1.3, seed: 8 }));
  g.add(plants(["oak_far", "maple_far", "spruce_far"], 120, 9, (i, r) => { const a = (i / 120) * 2 * PI + r() * 0.05, d = 19 + 34 * r(), x = Math.sin(a) * d, z = -2 + Math.cos(a) * d; return { p: [x, H(x, z) - 0.3, z], h: 4.5 + 3.5 * r(), k: 0.4 * r() }; }, { wood: false }));
  g.userData = { glass, lever, bom }; return g;
};
export interface Yard { glass: ReturnType<typeof pane>; lever: THREE.Object3D; bom: THREE.Object3D }

// ---------- the sea ----------
export const SHIP: V3 = [0, -0.5, -2.2], DECK = SHIP[1] + 1.74, PORT: V3 = [SHIP[0] + 0.6, SHIP[1] + 2.95, SHIP[2] + 0.32], MARK: V3 = [-1.0, 0, SHIP[2] + 0.98];
export const laut = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(0)); clouds(g, 10, 170, 30); const ship = new THREE.Group(); ship.position.set(...SHIP);
  const hull = model("warship", { px: 2.6, line: 1.4 }); hull.rotation.y = PI / 2; ship.add(hull); g.add(ship);
  // the target on her side
  const t = plate("merpati_sasaran", 1.35, 1.35, (x, W, H) => { x.clearRect(0, 0, W, H); [["#d8332a", 0.5], ["#fff6ea", 0.38], ["#d8332a", 0.26], ["#fff6ea", 0.13]].forEach(([c, r]) => { x.fillStyle = c as string; x.beginPath(); x.arc(W / 2, H / 2, (r as number) * W * 0.98, 0, 2 * PI); x.fill(); }); }); t.geometry = new THREE.CircleGeometry(0.6, 56); (t.material as THREE.Material).polygonOffset = true; t.position.set(0.3, 1.0, 1.775); ship.add(t);
  const foam = quiet(new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.05, 8, 44).rotateX(PI / 2), toon({ color: "#f1fbff", glow: 0.6 }), 1)); foam.setMatrixAt(0, new THREE.Matrix4().makeScale(6.9, 0.6, 1.72).setPosition(0, 0.02, SHIP[2])); g.add(foam);
  g.userData = { ship }; return g;
};

// ---------- the meeting room ----------
/** the pivot of the bomb nose; the middle of the toy ship; how far the nose turns to point at it; the table */
export const RIG: V3 = [1.9, 1.32, -0.7], TOY: V3 = [3.55, 1.27, 1.75], AIM = Math.atan2(TOY[0] - RIG[0], TOY[2] - RIG[2]), TABLE: V3 = [-1.25, 0, -0.2], TOP = 0.727, WINDOW: V3 = [-2.75, 1.75, -2.96], BIRD = 1.05, PAPER: V3 = [-1.12, TOP + 0.006, -0.46];
/** a point of the nose (its own metres, front to +Z) in the room, when it is turned by yaw */
export const onRig = (p: V3, yaw: number): V3 => [RIG[0] + p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), RIG[1] + p[1], RIG[2] - p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];
export const CELL_X = [-0.47, 0, 0.47], cell = (i: number): V3 => [CELL_X[i], -0.232, 0.466], LENS: V3 = [0, -0.53, 0.765];
const signal = (c: string, glow: number) => ({ signal: toon({ color: c, glow, spec: 0.8 }) });
/** a lamp that is dark, green or red: set(0 | 1 | 2) */
const lamp = (p: V3, s: number) => { const g = new THREE.Group(), L = [thing("lampu", [0, 0, 0], 0, s, 2.6, signal("#8f9a92", 0)), thing("lampu", [0, 0, 0], 0, s, 2.6, signal("#4dff7a", 0.9)), thing("lampu", [0, 0, 0], 0, s, 2.6, signal("#ff3b30", 0.9))]; g.add(...L); g.position.set(...p); return Object.assign(g, { set: (k: number) => L.forEach((l, i) => (l.visible = i === k)) }); };
export const moncong = (pics: ("ship" | "cloud")[] = ["ship", "ship", "ship"]) => {
  const g = new THREE.Group().add(thing("moncong", [0, 0, 0], 0, 1, 2.8)), fins = [0, 1, 2, 3].map((k) => { const a = new THREE.Group(), f = thing("kemudi", [0, 0.56, -1.02], 0, 1.5); a.rotation.z = (k * PI) / 2 + PI / 4; a.add(f); g.add(a); return f; });
  const doors = CELL_X.map((x, i) => { const h = new THREE.Group(), s = pane(0.36, 0.41, pics[i], "cloud", { zoom: 0.66 }); h.position.set(x, 0.252, 0.745); s.position.set(0, -0.23, 0); h.add(thing("layar", [0, -0.23, 0], 0, 1, 2.4), s); g.add(h); return { h, s }; });
  const lamps = CELL_X.map((x) => { const l = lamp([x, 0.41, 0.755], 1); g.add(l); return l; }), lens = quiet(new THREE.Mesh(new THREE.CircleGeometry(0.168, 44), toon({ color: "#2c4a78", glow: 0.35, spec: 1 }))); lens.position.set(LENS[0], LENS[1], 0.752); g.add(lens);
  g.position.set(...RIG); return Object.assign(g, { fins, doors, lamps, lens });
};
export const ruang = () => {
  const g = new THREE.Group().add(skyDome()), hill = lawn({ preset: "lawn", at: [-2.7, -8], r: 7, flowers: 0, height: () => -0.6 }); g.add(hill, plant("oak", { at: [-4.4, -0.6, -13], h: 6 }), plant("apple", { at: [-1.6, -0.6, -11], h: 4 })); clouds(g, 5, 150, 30);
  g.add(thing("ruang", [0, 0, 0], 0, 1, 2.4, { wall_cream: toon({ color: "#d9efe4", coat: "cement" }), ceiling_cream: toon({ color: "#fff1d6", glow: 0.35 }) }), thing("meja", TABLE, 0, 1, 2.6), contact(TABLE[0], TABLE[2], 1.5, 0.004, 0.32, 0.6), contact(RIG[0], RIG[2], 0.85, 0.004, 0.36, 0.7));
  // the map of the sea on the wall, an arrow to the ship
  const map = plate("merpati_peta", 2.12, 1.18, (x, W, H) => { x.fillStyle = "#9fd0dc"; x.fillRect(0, 0, W, H); x.fillStyle = "#e9d8a0"; x.strokeStyle = "#7a5a3a"; x.lineWidth = 5; const blob = (cx: number, cy: number, a: number, b: number, s: number) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const q = (i / 40) * 2 * PI, r = 1 + 0.16 * Math.sin(q * 3 + s) + 0.1 * Math.sin(q * 7 + 2 * s); x[i ? "lineTo" : "moveTo"](cx + Math.cos(q) * a * r, cy + Math.sin(q) * b * r); } x.closePath(); x.fill(); x.stroke(); }; blob(W * 0.16, H * 0.4, W * 0.15, H * 0.32, 1); blob(W * 0.84, H * 0.62, W * 0.16, H * 0.27, 2.4); blob(W * 0.5, H * 0.86, W * 0.08, H * 0.09, 4);
    x.strokeStyle = "rgba(60,110,130,0.35)"; x.lineWidth = 3; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo((W * i) / 8, 0); x.lineTo((W * i) / 8, H); x.stroke(); } for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, (H * i) / 5); x.lineTo(W, (H * i) / 5); x.stroke(); }
    x.strokeStyle = "#d8332a"; x.lineWidth = 12; x.setLineDash([34, 22]); x.beginPath(); x.moveTo(W * 0.27, H * 0.42); x.quadraticCurveTo(W * 0.44, H * 0.12, W * 0.58, H * 0.34); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(W * 0.56, H * 0.32); x.lineTo(W * 0.64, H * 0.46); x.moveTo(W * 0.64, H * 0.32); x.lineTo(W * 0.56, H * 0.46); x.stroke(); }, 0.1); map.position.set(-0.2, 1.72, -2.945); g.add(map);
  const stand = thing("dudukan", [RIG[0], 0, RIG[2]], 0, 1, 2.8), rig = moncong(["ship", "ship", "ship"]); g.add(stand, rig);
  const toy = model("warship", { px: 2, line: 1 }); toy.position.set(TOY[0], 1.09, TOY[2]); toy.rotation.y = PI / 2 + 0.25; toy.scale.setScalar(0.062); g.add(thing("tiang", [TOY[0], 0, TOY[2]], 0, 1, 2.6), toy, contact(TOY[0], TOY[2], 0.3));
  const birds = [0, 1, 2].map((i) => dove({ size: BIRD, seed: i + 1, tint: [[1, 1, 1], [1.28, 1.24, 1.2], [0.86, 0.86, 0.92]][i] as [number, number, number] })); g.add(...birds);
  const pass = lamp([RIG[0], 2.62, -2.94], 2.6); g.add(pass);
  g.userData = { rig, stand, birds, pass, toy }; return g;
};
export interface Room { rig: ReturnType<typeof moncong>; stand: THREE.Object3D; birds: ReturnType<typeof dove>[]; pass: ReturnType<typeof lamp>; toy: THREE.Object3D }

// ---------- the bomb cut open ----------
/** everything of the bomb hangs in one group that turns; BIG = the size of its bird */
export const BIG = 2.6, FEET: V3 = [-0.02, -0.72, -0.52], SCREEN: V3 = [FEET[0] + 0.266 * BIG + 0.03, -0.1, -0.52], SPOUT: V3 = [0.5, 0.42, -0.36], WATER = -11, SHELL = 1.35;
export const langit = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(WATER)), sky = clouds(g, 12, 120, 6), near = Array.from({ length: 7 }, (_, i) => { const c = cloud([-30 + 10 * i, -5 + 3.4 * (i % 3), -26 - 5 * (i % 2)], 13 + 3 * (i % 3), i + 20); g.add(c); return c; });
  const far = model("warship", { px: 2, line: 1 }); far.position.set(46, WATER - 0.7, -30); far.rotation.y = PI + 0.5; far.scale.setScalar(1.5); g.add(far);
  const B = new THREE.Group(); B.add(thing("irisan", [0, 0, 0], 0, 1, 3)); const frame = new THREE.Group(), glass = pane(1.02, 0.9, "ship", "ship", { zoom: 0.72, base: 0.22 }); glass.rotation.y = PI / 2; frame.add(thing("kaca", [0, 0, 0], 0, 1, 3), glass); frame.position.set(...SCREEN); B.add(frame, thing("corong", SPOUT, 0, 1.05, 2.8));
  const fins = [0, 1, 2, 3].map((k) => { const a = new THREE.Group(), f = thing("kemudi", [-3.45, 0.78, 0], PI / 2, 2.1, 3); a.rotation.x = (k * PI) / 2 + PI / 4; a.add(f); B.add(a); return f; });
  const lens = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 20), toon({ color: "#bfeaff", opacity: 0.55, spec: 1, glow: 0.3 }))); lens.scale.set(0.22, 1, 1); lens.position.set(2.66, 0, 0); B.add(lens);
  g.add(B); g.userData = { B, frame, glass, fins, near, sky, far }; return g;
};
export interface Cut { B: THREE.Group; frame: THREE.Group; glass: ReturnType<typeof pane>; fins: THREE.Object3D[]; near: THREE.Mesh[]; sky: THREE.Mesh[]; far: THREE.Object3D }
