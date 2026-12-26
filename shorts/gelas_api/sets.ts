// Gelas api · THE PLACES: the camp by the ravine at night, and the inside of the paper cup, cut open. Things in Sculta, grass from threejs-worldgen, trees from ProcThreeTree. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { rng, paint } from "../../kit/toon/tex";
import { contact, mesh } from "../../kit/toon/props";
import { groundGrid, lawn, turf } from "../../kit/toon/grass";
import { hills, rock } from "../../kit/toon/terrain";
import { plants } from "../../kit/toon/plants";
import { cloud, farRange, skyDome } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { noise } from "../../kit/noise";
import { heaven } from "../kebun_es/sets";
import { blaze, clamp, ease } from "../babi_kastil/things";
import { quiet } from "../merpati_bom/things";
import { api, thing } from "./things";

const PI = Math.PI;
/** the cup on the grate: its foot */
export const CUP: V3 = [0, 0.432, 0], RIM = CUP[1] + 0.262, HERO: V3 = [-0.56, 0, -0.34], FRIEND: V3 = [0.58, 0, -0.36], BOWL: V3 = [1.12, 0.265, 0.2], EDGE = -2.55;
/** tall trees with a clear stem round the camp: x, z, height */
const STEMS: V3[] = [[-1.5, -4.3, 8.4], [-0.35, -5.4, 9.2], [1.0, -4.5, 8.0], [2.0, -6.0, 9.6], [4.5, -4.2, 8.6], [5.2, -1.6, 9.0], [5.0, 1.8, 8.2], [-2.0, -6.6, 9.4], [3.4, -7.2, 9.0], [0.3, -7.6, 10], [6.2, -6.0, 9.5], [4.2, 5.2, 8.6], [-1.4, 7.8, 9.0]];
const lip = noise({ seed: 9, freq: 0.35 }), far = hills({ seed: 5, flat: 15, rise: 60, h: 13 });
/** the brink of the ravine at z */
export const brink = (z: number) => EDGE + 0.5 * lip(z, 3);
/** the rocks the pot strikes on its way down */
export const CLIFF: V3[] = [[EDGE - 0.95, -0.95, 0.75], [EDGE - 1.6, -2.05, 1.1], [EDGE - 2.4, -3.9, 1.35]];
const height = (x: number, z: number) => { const d = brink(z) - x, deep = d > 0 ? 17 * ease(d / 2.6) * (1 - ease((d - 17) / 14)) : 0; return far(x, z) - deep; };
/** a patch of trodden earth */
const patch = (x: number, z: number, r: number, seed: number) => {
  const t = paint("soil"), n = noise({ seed, freq: 0.9 }), g = new THREE.CircleGeometry(r, 64).rotateX(-PI / 2), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getZ(i), k = i ? 1 + 0.22 * n(a, b) : 1; P.setXYZ(i, a * k, i ? 0 : 0.012, b * k * 0.8); U.setXY(i, (x + a * k) / t.size[0], (z + b * k) / t.size[1]); }
  g.computeVertexNormals(); const m = mesh(g, toon({ map: t.map, color: "#e2bf9c" }), [x, 0.012, z]); m.castShadow = false; m.userData.noInk = true; return m;
};
export interface Camp { fire: ReturnType<typeof blaze>; glow: THREE.Mesh }
export const kemah = () => {
  const g = new THREE.Group().add(skyDome()), sky = heaven([150, 190, -360]); sky.light(1); g.add(sky);
  const bare = (x: number, z: number) => Math.hypot(x - 0.1, (z + 0.1) * 1.2) < 1.62 || x < brink(z) + 0.1 || (Math.abs(x - 2.75) < 1.15 && Math.abs(z + 3.1) < 1.4);
  g.add(lawn({ preset: "toonMeadow", at: [0.2, -1.2], r: 17, h: 0.17, height, bare, size: 110, cells: 330, flowers: 0.25 }), patch(0.1, -0.1, 1.72, 4));
  const more = turf(groundGrid(520, 130, (x, z) => height(x, z) - (Math.max(Math.abs(x), Math.abs(z)) < 53 ? 1.2 : 0)), "toonMeadow"); more.userData.noInk = true; g.add(more);
  const face = rng(16); for (let i = 0; i < 9; i++) { const z = -1.2 + i * 0.52, x = brink(z); if (z > 0.15 && z < 2.2) continue; g.add(rock([x - 0.62 - 0.2 * face(), -1.0 - 0.35 * face(), z], [0.62, 0.72 + 0.2 * face(), 0.55], i + 60, { color: "#a29bb0" }), rock([x - 1.15 - 0.25 * face(), -2.5 - 0.4 * face(), z + 0.2], [0.75, 0.9, 0.62], i + 80, { color: "#8f8aa4" })); }
  for (const [i, c] of CLIFF.entries()) g.add(rock([c[0] + 0.1, c[1] - 0.62, c[2]], [0.55, 0.42, 0.55], i + 90, { color: "#b0a9bc" }));
  // the brink: rocks in the wall of the ravine, and the other side
  const r = rng(6); for (let i = 0; i < 16; i++) { const z = -9 + i * 1.05, x = brink(z), near = z > -1.1 && z < 2.9, a = rock([x - 0.35 - 0.3 * r(), -0.42 - 0.3 * r(), z], [0.55 + 0.3 * r(), 0.42 + 0.15 * r(), 0.62], i + 2, { color: "#a9a2b4" }); if (!near) g.add(a); g.add(rock([x - 1.1 - 0.4 * r(), -2.6 - 1.4 * r(), z + 0.4], [0.9, 1.2 + 0.5 * r(), 0.9], i + 30, { color: "#8f8aa4" })); }
  g.add(plants(["hazel", "fern", "hawthorn"], 26, 31, (i, q) => { const z = -1.2 + 4.4 * q(), x = brink(z) - 0.25 - 1.5 * q(); return { p: [x, height(x, z) - 0.08, z], h: 0.35 + 0.4 * q(), k: 0.9 * q(), lean: 0.5 }; }, { dark: "#3a9a62", light: "#b4ea86" }));
  for (const [x, z, s] of [[-1.7, -2.6, 0.42], [2.5, 1.5, 0.3], [3.6, -0.6, 0.5], [-1.6, 2.2, 0.26]]) g.add(rock([x, s * 0.35, z], [s, s * 0.72, s * 0.9], Math.round(x * 9 + 40), { color: "#b9b2c0" }));
  // a dense forest closes the camp on every side but the ravine: tall trees, bushes between them, ferns at their feet
  const free = (x: number, z: number) => x > brink(z) + 0.7 || x < brink(z) - 19, ring = (n: number, i: number, q: () => number, d0: number, d1: number): [number, number] => { for (let k = 0; ; k++) { const a = ((i + q()) / n) * 2 * PI + k * 0.7, d = d0 + (d1 - d0) * Math.sqrt(q()), x = 0.4 + Math.sin(a) * d, z = -0.4 + Math.cos(a) * d; if (k > 30 || (free(x, z) && !(z > 0 && Math.abs(x) < 1.9 && z < 7.5) && Math.hypot(x - 2.75, z + 3.1) > 1.7)) return [x, z]; } };
  const stems = plants(["oak", "maple", "oak", "hawthorn"], 13, 41, (i, q) => { const [x, z, h] = STEMS[i]; return { p: [x, height(x, z) - 0.05, z], h, k: 0.25 + 0.7 * q(), turn: i * 1.7 }; }, { dark: "#2f8058", light: "#a6dc80" }); stems.traverse((o) => (o.castShadow = false)); g.add(stems); // the moon and the fire still reach the camp
  g.add(plants(["spruce", "oak", "spruce", "maple"], 46, 4, (i, q) => { const [x, z] = ring(46, i, q, 8.2, 13.5); return { p: [x, height(x, z) - 0.05, z], h: 4.2 + 3.6 * q(), k: 0.95 * q() }; }, { dark: "#2a765c", light: "#86cf86" }));
  g.add(plants(["hazel", "hawthorn", "hazel_far"], 190, 14, (i, q) => { const [x, z] = ring(190, i, q, 3.0, 8.6); return { p: [x, height(x, z) - 0.06, z], h: 0.7 + 0.8 * q(), k: 0.95 * q() }; }, { dark: "#3a9a62", light: "#b4ea86" }));
  g.add(plants(["fern"], 170, 24, (i, q) => { const [x, z] = ring(170, i, q, 2.5, 7); return { p: [x, height(x, z) - 0.02, z], h: 0.3 + 0.32 * q(), k: 0.3 + 0.5 * q() }; }, { dark: "#3a9a58", light: "#a4e47c" }));
  g.add(plants(["spruce_far", "oak_far", "maple_far"], 460, 9, (i, q) => { const a = ((i + q()) / 460) * 2 * PI * 5, d = 10.5 + 42 * q(), x = Math.sin(a) * d, z = Math.cos(a) * d - 1; return { p: [x, height(x, z) - 0.3, z], h: 5 + 4.5 * q(), k: 0.3 * q() }; }, { dark: "#2a6a60", light: "#58a67a", wood: false }));
  g.add(farRange(-230, 700, 74, 3, "#5a64ae")); const back = farRange(-230, 700, 60, 5, "#5a64ae"); const turn = new THREE.Group().add(back); turn.rotation.y = PI / 2; g.add(turn);
  for (const [x, y, z, w] of [[-60, 62, -210, 70], [85, 80, -215, 84], [-150, 70, -120, 80]] as const) g.add(cloud([x, y, z], w, 2));
  // the camp
  g.add(thing("tungku", [0, 0, 0], 0.3, 0.82), thing("kisi", [0, 0, 0], 0, 1, 2.2), thing("tenda", [2.75, 0, -3.1], -0.42), thing("ransel", [1.75, 0, -2.0], -0.3), thing("ransel", [-1.35, 0, -1.75], 0.5, 0.92, 2.6, { bag_green: toon({ color: "#c8553d" }), bag_green_dark: toon({ color: "#8f3a30" }) }), thing("papan", [0.14, 0, -2.55], 0.02, 1.16, 2.8), thing("kayu", [1.14, 0, 0.18], 0.08, 0.8), thing("mangkuk", BOWL, 0.4, 1, 2.4));
  g.add(contact(2.75, -3.1, 1.3), contact(1.75, -2.0, 0.3), contact(-1.35, -1.75, 0.28), contact(1.14, 0.18, 0.45));
  const lampu = quiet(mesh(new THREE.CircleGeometry(0.5, 24), toon({ color: "#ffcf7a", glow: 1 }), [2.5, 0.52, -4.3])); lampu.visible = false; g.add(lampu);
  const fire = blaze(0.36, 0.3, 0.52, 64, 5); fire.position.set(0, 0.09, 0); const glow = halo("#ff8a2e", 2.1, 0.42); glow.position.set(0, 0.42, -0.1); g.add(fire, glow);
  return Object.assign(g, { userData: { fire, glow } satisfies Camp });
};

// ---------- the inside of the cup ----------
export const TERMO: V3 = [-3.95, 0, -2.5], TOP = 9;
export interface Inside { flames: ReturnType<typeof api>[]; bed: ReturnType<typeof blaze>; column: THREE.Object3D; mark: THREE.Object3D; skin: THREE.Mesh }
export const dalam = () => {
  const g = new THREE.Group().add(skyDome()), sky = heaven([90, 210, -330]); sky.light(1); g.add(sky);
  const wet = toon({ color: "#3f9fe0", shade: "#2a7cc4", glow: 0.25, spec: 0.3 }); g.add(thing("dasar", [0, 0, 0], 0, 1, 3), thing("dinding", [0, 0, 0], 0, 1, 3), thing("laut", [0, 0, 0], 0, 1, 1.6, { water_deep: wet }));
  // the skin of the water and its light front edge
  const s = new THREE.Shape(); s.absarc(0, 0, 6.24, 0, PI); const skin = quiet(new THREE.Mesh(new THREE.ShapeGeometry(s, 60).rotateX(-PI / 2), toon({ color: "#9fe0fb", glow: 0.45, spec: 0.6, opacity: 0.82, side: THREE.DoubleSide }))); skin.position.y = TOP; const edge = mesh(new THREE.BoxGeometry(12.5, 0.12, 0.08), toon({ color: "#e2f8ff", glow: 0.7 }), [0, TOP, 0]); edge.userData.noInk = true; edge.castShadow = false; g.add(skin, edge);
  const termo = thing("termo", TERMO, 0.16, 1, 3.2), column = thing("raksa", [-0.42, 0.55, 0.12], 0, 1, 2.2), mark = thing("duaratus", [0.36, 4.62, 0.12], 0, 1.05, 3, { flame_orange: toon({ color: "#ff8a1e", glow: 0.4 }), flame_yellow: toon({ color: "#ffe060", glow: 0.5 }) }); termo.add(column, mark); g.add(termo);
  // under the floor: the camp fire, as big as a street
  const bed = blaze(13, 3, 3.4, 130, 7); bed.position.set(0, -5.2, -1.6); const embers = mesh(new THREE.CircleGeometry(1300, 48).rotateX(-PI / 2), toon({ color: "#c9441c", glow: 0.35, relief: 0 }), [0, -5.4, 0]); embers.userData.noInk = true; g.add(bed, embers);
  const flames = [[-4.9, 0.62], [-3.0, 0.7], [-1.1, 0.64], [0.9, 0.74], [2.9, 0.66], [4.8, 0.7]].map(([x, q]) => { const f = api(); f.position.set(x, -3.05, 0.5); f.scale.setScalar(q); f.userData.k = q; g.add(f); return f; });
  for (const x of [-9, 9]) { const h = halo("#ff7a2a", 13, 0.4); h.position.set(x, -3, -5); g.add(h); }
  return Object.assign(g, { userData: { flames, bed, column, mark, skin } satisfies Inside });
};
void clamp;
