// Koin · THE WORLDS: a warung of today, a market street in London 300 years ago with the mint at its end, the hall of the coin press. Metres, y up.
// Things and rooms: Sculta (tools/props/koin_*.sculta). The town (old_town) and the grass: threejs-worldgen.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { city } from "../../kit/toon/city";
import { lawn } from "../../kit/toon/grass";
import { model } from "../../kit/toon/models";
import { skyDome } from "../../kit/toon/world";
import { contact, crate, oakBarrel } from "../../kit/toon/props";
import { hills } from "../../kit/toon/terrain";
import { plant } from "../../kit/toon/plants";
import { clouds } from "../kapal_es/sets";

/** a model in its place: at, scale, and what its paints are changed to */
const thing = (n: string, p: V3 = [0, 0, 0], s: V3 = [1, 1, 1], mats?: Record<string, THREE.Material>) => { const m = model("koin_" + n, { px: 2.8, line: 1.7, mats }); m.position.set(...p); m.scale.set(...s); return m; };
const still = (o: THREE.Object3D) => { o.traverse((m) => (m.castShadow = false)); return o; }; // a room lets the light in
const table = (x0: number, x1: number, z: number, y: number, d = 0.5) => thing("table", [(x0 + x1) / 2, 0, z], [(x1 - x0) / 1.5, y / 0.62, d / 0.5]);

// ---------- the warung ----------
export const TOP = 0.66, BIG_R = 0.24, BIG: V3 = [0, TOP + BIG_R, 0.12];
export const warung = () => {
  const g = new THREE.Group().add(skyDome(), still(thing("warung")), thing("counter", [-0.025, 0, 0.1]), thing("shelf", [1.2, 0, -1.7]), thing("sign_warung", [1.0, 2.46, -1.68]));
  g.add(lawn({ preset: "toonMeadow", at: [-2.2, -7], r: 9, height: (x, z) => -0.4 + hills({ seed: 3, flat: 14, rise: 40, h: 8 })(x, z), bare: (x, z) => z > -2 && x > -3 }), plant("banana", { at: [-3.4, -0.4, -4.4], h: 3.6 }), plant("palm", { at: [-5.4, -0.4, -9], h: 6 }), plant("mango", { at: [-1.2, -0.4, -10], h: 5 })); clouds(g, 4, 70, 18);
  const C = ["#d8483a", "#3f8f7a", "#f0b84a", "#4a7fc0", "#8f5aa8"]; [-0.75, -0.5, 2.3, 2.6, 2.85].forEach((x, i) => { const c = (k: number) => toon({ color: C[(i * 2 + k) % 5], spec: 0.5 }); g.add(thing("bags", [x, 2.54, -1.0], [1, 1, 1], { bag_a: c(0), bag_b: c(1), bag_c: c(2) })); });
  for (const [x, z] of [[2.9, -1.2], [2.95, -0.55]]) { const c = crate({ w: 0.6, h: 0.45, d: 0.5 }); c.position.set(x, 0, z); g.add(c); } g.add(contact(0, 0.1, 1.0, 0.006, 0.2));
  return g;
};

// ---------- the market ----------
export const TT = 0.62, A = 0, B = 2.9, C_ = 6.0, D_ = 8.3, E_ = 11.1, F_ = 15, DOOR: V3 = [F_ + 0.22, 0.82, -2.15], BLOCK: V3 = [C_ - 0.42, 0.42, 0.0], POT: V3 = [C_ + 0.62, 0, -0.1];
/** a stall: a table under a striped cloth on two poles */
const stall = (x: number, w: number, c: string) => [table(x - w / 2, x + w / 2, 0, TT), thing("awning", [x, 0, -0.55], [w / 1.5, 1, 1], { awning_a: toon({ color: c }) })];
export const pasar = () => {
  const g = new THREE.Group().add(skyDome()); clouds(g, 9, 120, 34, [5, 0, 0]);
  // the row of houses behind the stalls has its fronts 6.8 m from the middle of the street
  const town = city("old_town", { hills: 14, flowers: 0, clear: [[6, -1, 20]] }); town.position.set(4, 0, 3.4); g.add(town);
  g.add(...stall(A, 1.5, "#d8483a"), ...stall(B, 1.5, "#3f7fb8"), ...stall(B + 1.75, 1.35, "#e0a02c"), ...stall(D_, 1.7, "#3f9a6a"));
  for (let j = 0; j < 5; j++) g.add(thing("bread", [A - 0.6 + (j % 3) * 0.2, TT + 0.09 * +(j > 2), 0.1 - 0.17 * (j % 2)])); for (let j = 0; j < 7; j++) { const m = thing("cabbage", [B + 1.3 + (j % 4) * 0.2 + 0.1 * +(j > 3), TT + 0.15 * +(j > 3), 0.1]); m.rotation.y = j * 1.9; g.add(m); }
  for (const [bx, bz] of [[1.45, -0.75], [7.35, -1.1], [9.6, -0.9], [12.6, -1.1], [13.1, -0.75]]) { const b = oakBarrel({ h: 0.62 }); b.position.set(bx, 0, bz); g.add(b); } for (const [cx, cz, s] of [[4.35 + 1.4, -1.35, 0.5], [9.75, -1.45, 0.6], [-1.4, -0.9, 0.55]]) { const c = crate({ w: s, h: s * 0.8, d: s }); c.position.set(cx, 0, cz); g.add(c); }
  g.add(thing("block", [BLOCK[0], 0, BLOCK[2]]), contact(BLOCK[0], BLOCK[2], 0.4), contact(POT[0], POT[2], 0.5), thing("mint", [F_, 0, -1.55]), plant("oak", { at: [F_ - 2.9, 0, -0.9], h: 3.7, turn: 1 }));
  return g;
};

// ---------- the mint ----------
export const PRESS: V3 = [1.0, 0, -0.62], ROW: V3 = [2.35, TOP, 0.05];
export const cetak = () => {
  const g = new THREE.Group().add(still(thing("hall")), table(1.72, 3.55, 0.05, TOP, 0.62), thing("sign_baru", [2.75, 2.1, -2.28]), contact(PRESS[0], PRESS[2], 0.8)); for (const [x, z] of [[-2.2, -1.7], [-1.6, -1.85], [4.2, -1.6]]) { const b = oakBarrel({ h: 0.7 }); b.position.set(x, 0, z); g.add(b, contact(x, z, 0.32)); } return g;
};
