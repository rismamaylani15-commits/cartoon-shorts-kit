// Babi kastil · THE WORLDS. MEDAN: the camp of the king before the keep (whole). TANAH: the ground cut open under its corner. RUNTUH: the same field after the fall. KINI: the castle today.
// Things and buildings: Sculta. Grass: threejs-worldgen. Trees: ProcThreeTree. Pigs: procedural-animals. Hills: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { grass, lawn } from "../../kit/toon/grass";
import { plant, plants } from "../../kit/toon/plants";
import { cloud, skyDome } from "../../kit/toon/world";
import { contact } from "../../kit/toon/props";
import { hills, land, rock } from "../../kit/toon/terrain";
import { quiet } from "../merpati_bom/things";
import { stones, thing, toyTower } from "./things";

const PI = Math.PI;
/** the keep: its middle, the height of its deck, the middle of the turret that falls */
export const KEEP: V3 = [0, 0, -15], DECK = 10, SUDUT: V3 = [3.85, 0, -11.15], OUT: [number, number] = [0.8, 1];
export const LUBANG: V3 = [2.4, 0, -2.6], MOUTH: V3 = [LUBANG[0], 0.93, LUBANG[2] - 0.12], RAJA_AT: V3 = [-0.75, 0, 0.35], TREB: V3[] = [[-3.4, 0, -3.4], [-6.6, 0, -4.6]], TOY: V3 = [-0.62, 0.63, 0.86], FIRE: V3 = [0.75, 0, 0.2], SLIT: V3 = [SUDUT[0], 2, SUDUT[2] + 2.0], PIG0: V3 = [0.12, 0, 1.55];
const clouds = (g: THREE.Object3D, n: number, d: number, y: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.3; g.add(cloud([Math.sin(a) * d, y + 13 * (i % 3), -Math.cos(a) * d], 46 + 16 * (i % 2), i + 2)); } };
/** the walls: body with three turrets and its banners */
const keep = (p: V3, flag: string) => { const g = new THREE.Group().add(thing("benteng", [0, 0, 0], 0, 1, 3)); for (const [x, z] of [[-3.85, 3.85], [-3.85, -3.85], [3.85, -3.85]]) g.add(thing("panji", [x, 12.6, z], 0.3, 1, 2.4, { flag_blue: toon({ color: flag }) })); g.position.set(...p); return g; };
const field = (o: { war: boolean }) => {
  const H = hills({ seed: 6, at: [0, -6], flat: 24, rise: 46, h: 9 }), g = new THREE.Group().add(skyDome()); clouds(g, 10, 175, 36);
  g.add(lawn({ preset: "toonMeadow", at: [0, -5], r: 22, h: 0.19, thick: 2.4, height: H, flowers: o.war ? 0.3 : 0.2, bare: (x, z) => (Math.abs(x) < 5.8 && z < -9.2 && z > -21) || Math.hypot(x - LUBANG[0], z - LUBANG[2] + 1.6) < (o.war ? 2.3 : 0) }));
  // taller tufts in the damp at the foot of the walls, and here and there on the field
  const hide = (x: number, z: number) => (Math.abs(x) < 5.3 && z < -9.6 && z > -20.4) || (o.war && Math.hypot(x - LUBANG[0], z - LUBANG[2] + 1.6) < 2.5) || Math.hypot(x - PIG0[0], z - PIG0[2] - 0.8) < 1.5;
  g.add(grass(620, 12, (i, r) => { let x = 0, z = 0; do { if (i < 260) { const u = r(); x = u < 0.6 ? -5.4 + 10.8 * r() : (r() < 0.5 ? -1 : 1) * (5.35 + 0.3 * r()); z = u < 0.6 ? -9.5 + 0.35 * r() : -20 + 10.4 * r(); } else { const a = r() * 2 * PI, d = 1.8 + 15 * Math.sqrt(r()); x = Math.sin(a) * d; z = -3 + Math.cos(a) * d; } } while (hide(x, z)); return { p: [x, H(x, z), z], h: (i < 260 ? 0.34 : 0.26) + 0.2 * r() }; }));
  g.add(plants(["oak_far", "maple_far", "spruce_far"], 230, 9, (i, r) => { const a = (i / 230) * 2 * PI + r() * 0.05, d = 27 + 34 * r(), x = Math.sin(a) * d, z = -6 + Math.cos(a) * d; return { p: [x, H(x, z) - 0.3, z], h: 5 + 4 * r(), k: 0.4 * r() }; }, { wood: false }));
  // a wood that comes close on three sides: not in front, where the lens flies
  g.add(plants(["oak_far", "maple_far", "spruce_far", "oak_far"], 58, 21, (_, r) => { let x = 0, z = 0; do { const a = r() * 2 * PI, d = 12 + 15 * r(); x = Math.sin(a) * d; z = KEEP[2] + Math.cos(a) * d; } while ((x > -11.5 && x < 13 && z > -22) || z > 0); return { p: [x, H(x, z) - 0.2, z], h: 4.5 + 4 * r(), k: 0.35 * r() }; }, { wood: false }));
  g.add(plant("maple", { at: [-10.6, 0, -9.5], h: 5.6, k: 0.3, seed: 11 }), plant("hazel", { at: [-9.2, 0, -7.4], h: 1.4, seed: 4 }), plant("oak", { at: [12.6, 0, -17.5], h: 6.8, k: 0.3, seed: 9 }));
  g.add(plant("oak", { at: [-12.5, 0, -17], h: 7.5, k: 0.4, seed: 5 }), plant("hazel", { at: [7.4, 0, -13], h: 1.5, seed: 2 }), plant("hazel", { at: [-7.0, 0, -11.5], h: 1.3, seed: 8 }), contact(0, KEEP[2] + 0.2, 6.4, 0.02, 0.28, 5.4));
  return g;
};
const camp = (g: THREE.Group) => {
  const mine = new THREE.Group(); g.add(mine);
  // the mine: a heap of earth, a timber mouth
  const soil = { color: "#a8744c", shade: "#6e4632" }; for (const [p, s, q] of [[[2.4, 0.1, -5.7], [2.6, 2.85, 2.2], 4], [[0.75, 0, -3.6], [1.15, 1.35, 1.2], 7], [[4.85, 0, -4.7], [1.2, 1.5, 1.2], 9]] as [V3, V3, number][]) { mine.add(rock(p, s, q, soil)); }
  const mouth = quiet(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), toon({ color: "#1d1216", glow: 1, fog: 0 }))); mouth.position.set(...MOUTH); mine.add(thing("lubang", LUBANG, 0, 1, 2.8), mouth);
  g.add(grass(150, 17, (_, r) => ({ p: [LUBANG[0] - 1.1 + 2.2 * r(), 0, LUBANG[2] + 0.12 + 0.75 * r()], h: 0.12 + 0.1 * r() })));
  const arms = TREB.map((p, i) => { const a = new THREE.Group(), l = thing("lengan", [0, 0, 0], PI, 1, 2.8), w = thing("beban", [0, 0, 0], 0, 1, 2.6); a.add(l); a.position.set(0, 3, 0); const t = new THREE.Group().add(thing("rangka", [0, 0, 0], 0, 1, 2.6), a, w); t.position.set(...p); t.rotation.y = i ? -0.32 : -0.16; g.add(t, contact(p[0], p[2], 1.9, 0.02, 0.3, 2.2)); return { a, w, t }; });
  g.add(thing("tenda", [-4.6, 0, 1.2], 0.5, 1, 2.4), contact(-4.6, 1.2, 1.9, 0.02, 0.3, 1.8), thing("tenda", [10.2, 0, -4.4], -0.5, 1, 2.4, { tent_red: toon({ color: "#e0913a" }) }), contact(10.2, -4.4, 1.9, 0.02, 0.3, 1.8), thing("tenda", [-9.4, 0, -1.6], 0.6, 1, 2.2, { tent_red: toon({ color: "#4f9a58" }) }));
  g.add(thing("panji", [-5.6, 0, -1.4], 0.2, 1, 2.4, { flag_blue: toon({ color: "#d23a2e" }) }), thing("panji", [9.4, 0, -8.6], -0.2, 1, 2.4, { flag_blue: toon({ color: "#d23a2e" }) }));
  return { arms, mouth, mine };
};
/** the long arm of a trebuchet at angle a over the ground (it points away from the castle at 0) */
export const swing = (T: Arm, a: number) => { T.a.rotation.x = -a; T.w.position.set(0, 3 - 1.25 * Math.sin(a), -1.25 * Math.cos(a)); };
export interface Arm { a: THREE.Object3D; w: THREE.Object3D; t: THREE.Object3D }
export const medan = () => {
  const g = field({ war: true }), k = keep(KEEP, "#3f6cc0"), sudut = thing("sudut", SUDUT, 0, 1, 3), crack = thing("retak", [SUDUT[0], 0.4, SUDUT[2]], 0, 1, 2), broken = stones(SUDUT, OUT), c = camp(g); g.add(k, sudut, crack, broken); g.userData = { ...c, sudut, crack, broken }; return g;
};
export interface Camp { arms: Arm[]; mouth: THREE.Mesh; mine: THREE.Object3D; sudut: THREE.Object3D; crack: THREE.Object3D; broken: ReturnType<typeof stones> }

/** the new round turret in rings: the first is ring 0 on the grass; the arrow slits take two layers */
const RINGS: [string, number][] = [["cincin", 0], ["celah", 1], ["cincin", 3], ["cincin", 4], ["cincin", 5], ["cincin", 6], ["celah", 7], ["cincin", 9], ["cincin", 10], ["cincin", 11], ["mahkota", 12]];
const round = (g: THREE.Group) => RINGS.map(([n, y]) => { const m = thing(n, [SUDUT[0], y, SUDUT[2]], n === "cincin" ? y * 1.3 : 0, 1, 2.8); g.add(m); return { m, y }; });
export const runtuh = () => {
  const g = field({ war: true }), c = camp(g), broken = stones(SUDUT, OUT), k = keep(KEEP, "#3f6cc0"), rings = round(g), slit = quiet(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.42), toon({ color: "#1d1216", glow: 1, fog: 0 }))), dark = quiet(new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 12, 30), toon({ color: "#4a3530", glow: 0.7 }))); broken.at(99, 0.16);
  const scaf = thing("perancah", [SUDUT[0] + 3.0, 0, SUDUT[2] + 0.6], PI / 2 - 0.2, 1, 2.6), toy = toyTower(TOY); g.add(k, broken, slit, dark, scaf, thing("meja", [-0.9, 0, TOY[2] + 0.02], 0, 1, 2.8), contact(-0.9, TOY[2], 0.8, 0.02, 0.32, 0.5), toy);
  slit.position.set(SLIT[0], SLIT[1], SLIT[2] - 0.5); dark.position.set(SUDUT[0], 6, SUDUT[2]); g.userData = { ...c, broken, rings, slit, dark, scaf, toy }; return g;
};
export interface Ruin extends Camp { rings: { m: THREE.Object3D; y: number }[]; slit: THREE.Mesh; dark: THREE.Mesh; scaf: THREE.Object3D; toy: ReturnType<typeof toyTower> }
export const kini = () => {
  const g = field({ war: false }), k = keep(KEEP, "#e2564a"), rings = round(g), floor = quiet(new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 11.6, 30), toon({ color: "#5a4034", glow: 0.5 }))); floor.position.set(SUDUT[0], 5.8, SUDUT[2]); g.add(k, floor, thing("papan", [0.32, 0, -4.4], 0, 1.35, 2.6), contact(0.32, -4.4, 0.8, 0.02, 0.3, 0.3));
  // a rope on posts keeps the visitors off the walls
  const N = 13, X = (i: number) => -7.2 + i * 1.2; for (let i = 0; i < N; i++) g.add(thing("rambu", [X(i), 0, -5.6], 0, 1, 2.2)); const rope = Array.from({ length: (N - 1) * 8 + 1 }, (_, i) => { const u = (i % 8) / 8; return new THREE.Vector3(X(0) + (i / 8) * 1.2, 0.66 - 0.72 * u * (1 - u), -5.6); }); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rope), 220, 0.02, 8), toon({ color: "#c9382e" })));
  g.add(plant("apple", { at: [5.6, 0, -4.4], h: 3.6, k: 0.2, seed: 3 }), plant("maple", { at: [-8.6, 0, -5.4], h: 5.6, k: 0.3, seed: 6 })); g.userData = { rings }; return g;
};
export interface Now { rings: { m: THREE.Object3D; y: number }[] }

// ---------- the ground cut open ----------
/** the height of the grass, the middle of the turret, the props under it */
export const GRASS = 4.2, KAKI: V3 = [1.9, GRASS, -1.8], PROPS: V3[] = [[0.75, 0, -0.75], [3.05, 0, -0.75], [1.9, 0, -0.75], [1.2, 0, -2.4], [2.6, 0, -2.4]];
export const tanah = () => {
  const g = new THREE.Group().add(skyDome()); clouds(g, 9, 170, 34); g.add(thing("tebing", [0, 0, 0], 0, 1, 3));
  const H = hills({ seed: 9, at: [0, 251], flat: 22, rise: 50, h: 9 }), far = land({ paint: "fields", color: "#a9d46a", height: H, size: 520 }); far.position.set(0, GRASS - 0.06, -268.4); g.add(far, plants(["oak_far", "maple_far"], 130, 4, (i, r) => { const x = -46 + 92 * r(), z = -13 - 33 * r(); return { p: [x, GRASS + H(x, z + 268.4) - 0.4, z], h: 4 + 3 * r(), k: 0.4 * r() }; }, { wood: false }));
  g.add(lawn({ preset: "toonMeadow", at: [0, -4.2], r: 4.2, size: 0.1, cells: 1, h: 0.2, thick: 2.6, flowers: 0.4, height: () => GRASS + 0.02, bare: (x, z) => Math.abs(z + 4.2) > 3.95 || (x > -7 && x < 3.5 && z < -0.25) }));
  const k = keep([KAKI[0] - 3.85, GRASS, KAKI[2] - 3.85], "#3f6cc0"), sudut = new THREE.Group().add(thing("sudut", [0, 0, 0], 0, 1, 3)); sudut.position.set(...KAKI); g.add(k, sudut);
  for (let i = 0; i < 12; i++) g.add(thing("lantai", [-10.6 + i * 1.02, 0, 0], 0, 1, 2)); for (const x of [-9, -7, -5, -3, -1]) g.add(thing("penyangga", [x, 0, 0], 0, 1, 2.6));
  const props = PROPS.map((p) => { const m = thing("tiang", p, 0, 1, 2.8); g.add(m); return m; });
  // the turf at the cut, and trees beside the castle
  g.add(grass(520, 5, (_, r) => { let x = 0; do x = -9 + 20 * r(); while (Math.abs(x - KAKI[0]) < 1.75); return { p: [x, GRASS, -0.08 - 1.5 * r() * r()], h: 0.24 + 0.2 * r() }; }));
  g.add(plants(["oak_far", "maple_far", "spruce_far"], 16, 6, (i, r) => ({ p: [i % 4 ? 6.6 + 9 * r() : -14 - 7 * r(), GRASS - 0.1, -5.5 - 6 * r()], h: 3.6 + 2.6 * r(), k: 0.3 * r() }), { wood: false }));
  // stones in the earth
  for (const [x, y, s, q] of [[-3.4, 3.05, 0.3, 1], [-6.2, -1.1, 0.5, 2], [0.2, -1.5, 0.62, 3], [5.6, 1.4, 0.55, 4], [4.9, 2.9, 0.3, 5], [3.2, -2.6, 0.45, 6], [-1.6, -2.7, 0.4, 7], [6.6, -1.2, 0.7, 8], [-8.4, 3.0, 0.36, 9], [7.4, 2.7, 0.42, 10], [-4.4, -3.4, 0.6, 11]]) g.add(rock([x, y, -0.05], [s * 1.25, s, 0.22], q, { color: "#c9b8a8" }));
  g.userData = { sudut, props }; return g;
};
export interface Cutaway { sudut: THREE.Group; props: THREE.Object3D[] }
