// Sidang Tikus · ONE WORLD: the market square of an old town with its court house, open to the square. Metres, y up, the paving at 0, the floor of the court at 0.3. Houses and streets: threejs-worldgen; trees: ProcThreeTree; court, things and signs: Sculta.
import * as THREE from "three";
import { city } from "../../kit/toon/city";
import { crowd, type Spectator } from "../../kit/toon/crowd";
import { DAY, NIGHT, SUNSET, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";

export const PI = Math.PI, PX = { px: 2.2, line: 1.1, angle: 36 };
export const benda = (n: string, k = 1) => { const m = model("st_" + n, PX); m.scale.setScalar(k); return m; };
export const SIANG: Look = { ...DAY, sun: [-0.42, 0.66, 0.62], shade: "#96809a", cast: "#cfa192", fogD: [60, 420] }, SENJA: Look = { ...SUNSET, fogD: [60, 420] }, MALAM: Look = { ...NIGHT, sun: [-0.8, 0.62, 0.36], fogD: [50, 380] };
/** the court: its middle, its floor; then the places in it and round the square */
export const SIDANG: V3 = [0, 0, -8], LANTAI = 0.3, BANGKU: V3 = [0, LANTAI, -10.3], KURSI: V3 = [-2.0, LANTAI, -8.0], DUDUK = 1.07, MEJA: V3 = [0.4, LANTAI, -7.6], MEJA_J: V3 = [3.05, LANTAI, -8.35], PETA: V3 = [-2.75, LANTAI, -10.55],
  PANEN: V3 = [9.3, 0, 2.3], KUCING0: V3 = [4.5, 0, 2.2], GEREJA: V3 = [-12.0, 0, 3.2], RUMAH: V3 = [-7.0, 0, 5.9], DESA: V3[] = [[-2.7, 0, 10], [0.5, 0, 10.4], [3.6, 0, 10]], TONG: V3 = [-6.9, 0, -6.3], PONDOK: V3 = [-9.0, 0, -9.7], GEROBAK: V3 = [-9.7, 0, -4.9], LORONG: V3 = [-2.5, 0, 5], JUARA: V3 = [-2.6, 0, 0.6];
/** the height of the floor under x, z */
export const lantai = (x: number, z: number) => (Math.abs(x) < 4.8 && z > -11.8 && z < -4.2 ? (Math.abs(x) < 1.95 && z < -9.75 && z > -12 ? LANTAI + 0.4 : LANTAI) : 0);

export const dunia = () => {
  const g = new THREE.Group(), r = rng(31), t = city("royaltown", { size: 0.7, px: 2, line: 1, hills: 34, clear: [[0, 0, 27]], bare: (x, z) => Math.abs(x) < 31 && Math.abs(z) < 24 });
  g.add(skyDome(), put(t, [0, -0.1085, 0]));
  ([[-90, 62, -190, 60], [70, 80, -230, 76], [10, 54, -260, 46], [-170, 70, 60, 60], [180, 64, 40, 58], [40, 76, 220, 70], [-60, 60, 210, 52]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => g.add(cloud([x, y, z], w, i + 2)));
  const POHON: V3[] = [[-21, 0, -14.5], [-20.5, 0, 12.5], [-9.5, 0, 15.6], [-1, 0, 16.2], [8, 0, 15.8], [16.5, 0, 15.2], [22.5, 0, 9.5], [22.8, 0, -2.5], [22, 0, -13.5], [12.5, 0, -15.5], [8.2, 0, -11.6], [-15.4, 0, -12.6], [-17.8, 0, -3.2], [7.4, 0, -4.6], [15.2, 0, 6.8]];
  g.add(plants(["maple", "oak"], POHON.length, 3, (i, q) => ({ p: POHON[i], h: 4.6 + 1.6 * q(), k: 0.3 + 0.5 * q(), lean: 0.05 * (q() - 0.5) })));
  POHON.forEach(([x, , z]) => { const m = mesh(new THREE.CircleGeometry(0.7, 40).rotateX(-PI / 2), toon({ color: "#a8784e", shade: "#6e4a3c", coat: "earth", coatK: 0.5 }), [x, 0.03, z]); m.castShadow = false; m.userData.noInk = true; g.add(m, contact(x, z, 0.9, 0.036)); });
  const PERDU: V3[] = []; POHON.forEach(([x, , z]) => { for (let i = 0; i < 3; i++) { const a = 2.1 * i + r(); PERDU.push([x + 0.85 * Math.cos(a), 0, z + 0.85 * Math.sin(a)]); } }); g.add(plants(["hazel", "hawthorn"], PERDU.length, 9, (i, q) => ({ p: PERDU[i], h: 0.5 + 0.3 * q(), k: 0.5 }), { dark: "#3f7a34", light: "#9cc84a" }));
  // the court; its roof throws no shadow, so that the sun comes in and everybody is seen
  const atap = benda("atap"); atap.traverse((o) => { o.castShadow = false; }); put(atap, SIDANG); g.add(put(benda("ruang"), SIDANG), atap, contact(0, -8, 6, 0.028, 0.35, 5), put(benda("hakim"), BANGKU), put(benda("kursi"), KURSI, 0.12), put(benda("meja"), MEJA, 0.05), put(benda("meja"), MEJA_J, -0.35));
  for (const [x, z, a, b] of [[0, -9.95, 2.0, 1.2], [KURSI[0], KURSI[2], 1.15, 1.15], [MEJA[0], MEJA[2], 0.95, 0.5], [MEJA_J[0], MEJA_J[2], 0.95, 0.55]]) { const c = contact(x, z, a, LANTAI + 0.008, 0.34, b); g.add(c); }
  g.add(put(model("candelabra", PX), [1.15, 1.62, -10.15]), put(benda("tinta", 1.1), [3.3, 1.1, -8.3]));
  // round the square
  g.add(put(benda("panen"), [PANEN[0] + 0.9, 0, PANEN[2] - 1.7], -0.15), put(model("wm_kapel", PX), GEREJA, PI / 2 - 0.15), contact(GEREJA[0] - 2, GEREJA[2], 3.0, 0.03, 0.4, 2.8), put(benda("rumah", 0.95), RUMAH, 0.7), contact(RUMAH[0], RUMAH[2], 0.9, 0.03), put(benda("pondok"), PONDOK, 0.35), contact(PONDOK[0], PONDOK[2], 1.7, 0.03, 0.4, 1.2));
  DESA.forEach((p, i) => g.add(put(benda("desa" + (i + 1)), [p[0] - 0.95, 0, p[2] + 0.25], PI + [0.2, 0, -0.2][i]), contact(p[0] - 0.95, p[2] + 0.25, 0.22, 0.03)));
  for (const [n, x, z, a, k] of [["hay_cart", GEROBAK[0], GEROBAK[2], 0.25, 1], ["barrel", TONG[0], TONG[2], 0.3, 0.85], ["crate", -7.7, -6.7, 0.4, 1], ["wellhead", -15.6, -7.6, 0, 1], ["king_statue", 14.5, -3.2, -0.4, 1.1], ["bread_stall", 17.5, -9.5, -0.9, 1], ["barrel", 12.3, 3.6, 0, 0.9], ["barrel", 12.7, 2.7, 1, 0.8], ["basket", 8.0, 3.5, 0, 0.9], ["basket", 10.9, 3.3, 1, 0.9], ["coach", -18, 9.6, 1.3, 0.85], ["bread_stall", -8.2, 12.6, PI - 0.2, 1], ["bread_stall", 9.3, 13.2, PI, 1], ["wheat_sheaf", 6.2, 10.9, 0.3, 1.1], ["wheat_sheaf", 2.3, 11.6, 0.8, 1.1], ["crate", -1.0, 12.2, 0.3, 0.9], ["barrel", -5.9, 10.6, 0, 0.85], ["platform_bench", 6.9, -7.4, -PI / 2, 0.9], ["wheelbarrow", 12.6, 0.6, 0.6, 0.9]] as const) { const m = put(model(n, PX), [x, n === "wheat_sheaf" ? 0.32 : 0, z], a); m.scale.setScalar(k); g.add(m, contact(x, z, n.length > 9 || n === "coach" || n === "hay_cart" ? 1.2 * k : 0.5 * k, 0.03)); }
  // who finds no room in the court stands on both sides of its front; who cheers the winner, too
  const A: Spectator[] = []; for (let n = 0; A.length < 64 && n < 9000; n++) { const s = n % 2 ? 1 : -1, x = s * (2.7 + 3.6 * r()), z = -3.6 + 3.4 * r(); if (A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 0.72) && Math.hypot(x - 7.4, z + 4.6) > 1.5) A.push({ p: [x, 0, z], to: [-0.35 * x, -7 - z], from: [s * 24, 0, 4 + 8 * r()] }); }
  const a = crowd(A, 5); g.add(a);
  /** sorak 0..1: how many cheer; ada 0..1: how many are here; malam 0..1 */
  return Object.assign(g, { userData: { at: (s: number, sorak: number, ada: number, malam: number) => { a.at(sorak, ada); return [{ pos: [1.15, 2.5, -10.0] as V3, color: "#ffc070", strength: (1.0 + 0.06 * Math.sin(s * 11)) * malam, reach: 4.5 }, { pos: [1.1, 1.5, -7.5] as V3, color: "#ffb45a", strength: (1.15 + 0.08 * Math.sin(s * 9 + 1)) * malam, reach: 3.6 }]; } } });
};
