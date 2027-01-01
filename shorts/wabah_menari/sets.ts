// Wabah Menari · ONE WORLD: the market square of an old town. Metres, y up, the paving at 0. Houses and streets: threejs-worldgen; trees: ProcThreeTree; hall, stage, tub, stall, boards, pot, cart, chapel: Sculta.
// Round the square, as the story goes: where she dances (0, 0), the hall of the council (BALAI), the stage (PANGGUNG), the tub (BAK), the shoes (SEPATU), the man and his leg (KAKI), the empty stall (LAPAK), the board of the curse
// (KUTUKAN), the pot (PANCI), three who watch (TONTON), the crate for the music (LARANG), the chapel (KAPEL).
import * as THREE from "three";
import JALAN from "./jalan.json";
import { city } from "../../kit/toon/city";
import { crowd, type Spectator } from "../../kit/toon/crowd";
import { fire } from "../../kit/toon/fx";
import { DAY, NIGHT, SUNSET, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";

export const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 };
export const benda = (n: string, k = 1) => { const m = model("wm_" + n, PX); m.scale.setScalar(k); return m; };
export const SIANG: Look = { ...DAY, sun: [-0.5, 0.72, 0.5], shade: "#96809a", cast: "#cfa192", fogD: [60, 420] }, SENJA: Look = { ...SUNSET, fogD: [60, 420] }, MALAM: Look = { ...NIGHT, fogD: [50, 380] };
export const BALAI: V3 = [-13, 0, -8.5], BALAI_A = 0.6, LANTAI = 0.3, PANGGUNG: V3 = [1.5, 0, -10], DEK = 0.84, BAK: V3 = [8.6, 0, -7.6], AMBRUK: V3 = [-3.7, 0, 0.9], SEPATU: V3 = [-5.7, 0, 2.3], KAKI: V3 = [-2.8, 0, 5.4], LAPAK: V3 = [4.4, 0, 6.9], KUTUKAN: V3 = [8.1, 0, 7.2], PANCI: V3 = [12.2, 0, 6.4], TONTON: V3[] = [[9.0, 0, 1.7], [7.8, 0, 1.4], [6.6, 0, 1.7]], LARANG: V3 = [-2.9, 0, -7.0], KAPEL: V3 = [-14.6, 0, 3.6];
/** a point of the hall in the world: x to its right, z out of its front */
export const diBalai = ([x, y, z]: V3): V3 => [BALAI[0] + x * Math.cos(BALAI_A) + z * Math.sin(BALAI_A), y, BALAI[2] + z * Math.cos(BALAI_A) - x * Math.sin(BALAI_A)];
/** the height of the floor under x, z */
export const lantai = (x: number, z: number) => { const a = x - BALAI[0], b = z - BALAI[2], u = a * Math.cos(BALAI_A) - b * Math.sin(BALAI_A), v = a * Math.sin(BALAI_A) + b * Math.cos(BALAI_A); return Math.abs(u) < 3.4 && Math.abs(v) < 2.3 ? LANTAI : 0; };
/** torches beside the place where she dances */
const OBOR: V3[] = [[-2.6, 0, -2.2], [3.9, 0, -2.6]];
/** nobody of the crowd stands here: [x, z, radius] */
const BEBAS: [number, number, number][] = [[1.2, -0.7, 3.0], [-3.7, 0.9, 1.3], [-5.5, 2.3, 1.2], [-2.8, 5.4, 1.4], [-13, -8.5, 5.2], [1.5, -10, 3.9], [1.5, -7.6, 2.2], [8.4, -7.6, 1.8], [4.4, 7.4, 2.4], [8.1, 7.6, 1.9], [11.6, 6.6, 2.0], [7.8, 1.6, 2.2], [-2.9, -7, 1.9], [-14, 3.6, 4.6]];
/** where the lens flies low while they are here, and what it looks at: [x, z, x, z] on the ground, written by `jalan.ts` from the camera of the film */
const LINTAS = JALAN as [number, number, number, number][][];
/** n = 0: one of the first thirty (here from 18 s), 1: one of the four hundred (34 s) */
const bebas = (x: number, z: number, n: 0 | 1) => BEBAS.every(([a, b, r]) => Math.hypot(a - x, b - z) > r) && LINTAS[n].every(([a, b, c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, u = l ? Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) > 0.95; });
/** they come from the houses round the square and go back there */
const dari = (x: number, z: number, r: () => number): V3 => (Math.abs(x) / 24 > Math.abs(z) / 18 ? [Math.sign(x) * 26.5, 0, z + 3 * (r() - 0.5)] : [x + 3 * (r() - 0.5), 0, Math.sign(z) * 20]);

export const dunia = () => {
  const g = new THREE.Group(), r = rng(31), t = city("royaltown", { size: 0.7, px: 2, line: 1, hills: 34, clear: [[0, 0, 27]], bare: (x, z) => Math.abs(x) < 31 && Math.abs(z) < 24 });
  g.add(skyDome(), put(t, [0, -0.1085, 0]));
  ([[-90, 62, -190, 60], [70, 80, -230, 76], [10, 54, -260, 46], [-170, 70, 60, 60], [180, 64, 40, 58], [40, 76, 220, 70], [-60, 60, 210, 52]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => g.add(cloud([x, y, z], w, i + 2)));
  // trees round the square, each in a ring of earth
  const POHON: V3[] = [[-21, 0, -14.5], [-20.5, 0, 12.5], [-9.5, 0, 15.6], [-1, 0, 16.2], [8, 0, 15.8], [16.5, 0, 15.2], [22.5, 0, 9.5], [22.8, 0, -2.5], [22, 0, -13.5], [12.5, 0, -16], [-4.8, 0, -16.2], [-21.8, 0, -1.6]];
  g.add(plants(["maple", "oak"], POHON.length, 3, (i, q) => ({ p: POHON[i], h: 4.6 + 1.6 * q(), k: 0.3 + 0.5 * q(), lean: 0.05 * (q() - 0.5) })));
  POHON.forEach(([x, , z]) => { const m = mesh(new THREE.CircleGeometry(0.7, 40).rotateX(-PI / 2), toon({ color: "#a8784e", shade: "#6e4a3c", coat: "earth", coatK: 0.5 }), [x, 0.03, z]); m.castShadow = false; m.userData.noInk = true; g.add(m, contact(x, z, 0.9, 0.036)); });
  const PERDU: V3[] = []; POHON.forEach(([x, , z]) => { for (let i = 0; i < 3; i++) { const a = 2.1 * i + r(); PERDU.push([x + 0.85 * Math.cos(a), 0, z + 0.85 * Math.sin(a)]); } }); g.add(plants(["hazel", "hawthorn"], PERDU.length, 9, (i, q) => ({ p: PERDU[i], h: 0.5 + 0.3 * q(), k: 0.5 }), { dark: "#3f7a34", light: "#9cc84a" }));
  // the houses of the story
  g.add(put(benda("balai"), BALAI, BALAI_A), put(benda("meja"), diBalai([0, LANTAI, 0]), BALAI_A), put(benda("kapel"), KAPEL, PI / 2), contact(KAPEL[0] - 2, KAPEL[2], 3.0, 0.03, 0.4, 2.8), contact(BALAI[0], BALAI[2], 4.2, 0.028, 0.35, 3.2));
  g.add(put(benda("lapak"), LAPAK, 0.06), contact(LAPAK[0], LAPAK[2], 1.35, 0.03, 0.4, 0.7), put(benda("kutukan"), KUTUKAN, -0.12), contact(KUTUKAN[0], KUTUKAN[2], 0.95, 0.03, 0.35, 0.3), put(benda("tungku"), PANCI), contact(PANCI[0], PANCI[2], 0.72, 0.03), put(benda("bak"), BAK), contact(BAK[0], BAK[2], 0.85, 0.03));
  // the life of a market
  for (const [n, x, z, a, k] of [["wellhead", -7.6, -11.4, 0, 1], ["king_statue", 14.5, -3.2, -0.4, 1.1], ["bread_stall", 17.5, -9.5, -0.9, 1], ["hay_cart", 16.6, 3.0, 1.1, 0.9], ["barrel", 6.1, 6.6, 0, 0.8], ["barrel", 6.5, 6.1, 1, 0.7], ["crate", 2.5, 6.5, 0.3, 0.9], ["basket", 2.6, 7.4, 0, 0.9], ["wheat_sheaf", 17.8, 4.6, 0.3, 0.9], ["barrel", -16.6, -4.6, 0, 0.9], ["crate", -17.1, -3.8, 0.4, 1], ["coach", -18, 9.6, 1.3, 0.85], ["wheelbarrow", 13.9, 8.3, 0.6, 0.9], ["bread_stall", -8.2, 12.2, PI - 0.2, 1], ["bread_stall", 2.6, 14, PI, 1], ["barrel", -5.9, 11.9, 0, 0.8], ["platform_bench", -11.2, 1.3, 0.2, 0.9]] as const) { const m = put(model(n, PX), [x, 0, z], a); m.scale.setScalar(k); g.add(m, contact(x, z, n.length > 8 || n === "coach" || n === "hay_cart" ? 1.2 * k : 0.5 * k, 0.03)); }
  const api = OBOR.map((p, i) => { const f = put(fire(0.26, 0.5, { n: 5, seed: 3 + i }), [p[0], 1.52, p[2]]); g.add(mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.5, 14), toon({ color: "#6a4630", coat: "wood" }), [p[0], 0.75, p[2]]), mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.2, 18, 1, true), toon({ color: "#3c404c", side: THREE.DoubleSide }), [p[0], 1.52, p[2]]), contact(p[0], p[2], 0.24, 0.03), f); return f; });
  // thirty, then four hundred
  const A: Spectator[] = [], B: Spectator[] = []; for (let n = 0; A.length < 25 && n < 9000; n++) { const x = -9 + 18 * r(), z = -9 + 9 * r(); if (Math.hypot(x, z) > 4.0 && bebas(x, z, 0) && !(Math.hypot(x - OBOR[0][0], z - OBOR[0][2]) < 0.8 || Math.hypot(x - OBOR[1][0], z - OBOR[1][2]) < 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 0.95) && Math.hypot(x - LARANG[0], z - LARANG[2]) > 1.6) A.push({ p: [x, 0, z], to: [-x, 4 - z], from: dari(x, z, r) }); }
  const RUMIT: [number, number, number][] = [[-7.6, -11.4, 1.4], [14.5, -3.2, 1.6], [17.5, -9.5, 1.8], [16.6, 3.4, 2.4], [-16.8, -4.2, 1.2], [-18, 9.6, 2.6], [13.9, 8.3, 1.2], [-8.2, 12.2, 1.9], [2.6, 14, 1.8], ...POHON.map((p): [number, number, number] => [p[0], p[2], 1.3])];
  for (let n = 0; B.length < 375 && n < 60000; n++) { const tengah = B.length < 130 && n < 20000, x = tengah ? -9 + 21 * r() : -23.5 + 47.5 * r(), z = tengah ? -9 + 18 * r() : -17.6 + 35 * r(); if (bebas(x, z, 1) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 0.78) && RUMIT.every(([a, b, d]) => Math.hypot(a - x, b - z) > d) && B.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 0.78)) B.push({ p: [x, 0, z], to: [r() - 0.5, r() - 0.35], from: dari(x, z, r) }); }
  const a = crowd(A, 5), b = crowd(B, 6); g.add(a, b);
  /** a30, a400: how many have come (0..1); malam: torches burn */
  return Object.assign(g, { userData: { jumlah: A.length + B.length, at: (s: number, a30: number, a400: number, malam: number) => { a.at(1, a30); b.at(1, a400); api.forEach((f) => { f.visible = malam > 0.03; f.at(s, Math.max(0.05, malam)); }); return OBOR.map(([x, , z], i) => ({ pos: [x, 1.9, z] as V3, color: "#ffae52", strength: (1.5 + 0.12 * Math.sin(s * 10 + i)) * malam, reach: 6.5 })); } } });
};
