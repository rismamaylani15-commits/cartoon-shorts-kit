// Kaca Tegang · THE PLACES, closed on every side. Metres, y up, the lens looks at −Z; the picture is 16:9, so every place is wide. bengkel: a workshop with one long bench. istana: the hall of the king (from Jam Laut). studio: a huge hall round the giant drop, cut open. lorong: a wall with a narrow door.
// mandi: a bathroom with a shower door of glass, by day and by night. langit: high over the sea. jalan: a street with a parked car. pabrik: a hall where panes hang from a rail: oven, jets of air, a stand. batin: inside a pane, between its two skins. Rooms: Sculta; town and car: threejs-worldgen; trees: ProcThreeTree.
import * as THREE from "three";
import { CABIN, DAY, NIGHT, ROOM, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh, pool } from "../../kit/toon/props";
import { halo, shaft } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { cloud, skyDome, toonSea } from "../../kit/toon/world";
import { put } from "../../kit/toon/player";
import { rng } from "../../kit/toon/tex";
import { grove } from "../beringin/sets";
import { istana as aula } from "../jam_laut/sets";
import { ISTANA as AULA } from "../jam_laut/cast";
import { cutDrop } from "../tetes_kaca/drop";
import { benda, kabut, papan, PI, plat } from "./things";

const M = { px: 2.2, line: 1.1, angle: 36 };
export const BENGKEL: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.5, sun: [-0.45, 0.72, 0.6], lit: "#fff0d2", shade: "#9f8fae", cast: "#c9b4b8", fogD: [16, 80], sunShadow: 0.6 };
export const ISTANA: Look = { ...AULA, sunShadow: 0.5 };
export const STUDIO: Look = { ...ROOM, hdriK: 0.45, sun: [-0.4, 0.75, 0.6], lit: "#e2eeff", shade: "#4d5c9c", cast: "#5a6cab", fogD: [16, 70], fog: "#2a4470", sunShadow: 0.45 };
export const LORONG: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.5, sun: [-0.4, 0.72, 0.6], lit: "#fff0cf", shade: "#a98c9e", cast: "#cdb0a8", fogD: [16, 80], sunShadow: 0.55 };
export const MANDI: Look = { ...CABIN, hdri: "small_empty_room_1", sun: [-0.4, 0.75, 0.6], lit: "#fff6e6", shade: "#93a0bd", cast: "#c4d2dc", fogD: [14, 70], fog: "#cfe3e8", sunShadow: 0.55 };
/** the same room at night: the moon in the window */
export const GELAP: Look = { ...NIGHT, hdriK: 0.5, sun: [-0.45, 0.7, 0.55], lit: "#8b97da", shade: "#2c3576", cast: "#3c4788", fogD: [12, 60], fog: "#27306a", sunShadow: 0.3 };
export const LANGIT: Look = { ...DAY, hdri: "kloofendal_43d_clear_puresky", sun: [-0.5, 0.62, 0.6], lit: "#fff6e2", fogD: [120, 1100], fog: "#cfe6f2" };
export const JALAN: Look = { ...DAY, hdri: "kloofendal_43d_clear_puresky", sun: [-0.5, 0.62, 0.6], lit: "#fff3da", fogD: [90, 760], fog: "#d3e6ea" };
export const PABRIK: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.5, sun: [-0.45, 0.72, 0.58], lit: "#fff3dc", shade: "#8b93b0", cast: "#aab4c2", fogD: [18, 90], sunShadow: 0.55 };
export const BATIN: Look = { ...ROOM, hdriK: 0.4, sun: [-0.4, 0.75, 0.6], lit: "#ffe6bc", shade: "#a8604e", cast: "#c67a58", fogD: [12, 48], fog: "#d9824a", sunShadow: 0.5 };

// ---------- the workshop ----------
/** the top of the bench, and of the steel block on it */
export const TOP = 0.62, BLOK = TOP + 0.12;
const luar = (g: THREE.Group, z: number, x = 0) => g.add(skyDome(), ...[[-60, 26, -150, 60, 1], [50, 34, -170, 74, 2], [-6, 30, -190, 66, 4]].map(([a, b, c, w, s]) => cloud([a + x, b, c], w, s)), grove(["oak", "maple", "hazel"], [{ p: [x - 4.6, -0.6, z - 2.6], h: 4.6, k: 0.3 }, { p: [x - 2.6, -0.6, z - 4], h: 5.6, k: 0.7 }, { p: [x + 2.6, -0.6, z - 3.4], h: 5.2, k: 0.4 }, { p: [x + 4.7, -0.6, z - 2.6], h: 4.4, k: 0.8 }, { p: [x + 0.4, -0.6, z - 5.4], h: 6, k: 0.5 }], 8));
export const bengkel = () => {
  const g = new THREE.Group(); luar(g, -2.8); g.add(model("kaca_bengkel", M), benda("meja", 1, M), contact(0, 0, 2.5, 0.012, 0.34, 0.75));
  g.add(put(benda("rak", 1, M), [-0.05, 1.3, -2.42]), put(model("barrel", M), [-4.5, 0, -1.9]), contact(-4.5, -1.9, 0.5), put(model("crate", M), [4.45, 0, -1.8], -0.2), contact(4.45, -1.8, 0.55), put(model("work_stool", M), [3.1, 0, -1.5], 0.4), contact(3.1, -1.5, 0.35));
  for (const x of [-3.1, 3.1]) g.add(shaft([x - 0.8, 2.4, -2.5], [x + 0.8, 2.4, -2.5], [0.35, -0.8, 1], 4.4, { strength: 0.12 }));
  g.add(pool(0.4, 0.2, 2.2, "#fff0c8", 0.25)); g.userData.at = (): Glow[] => []; return g;
};
export const istana = () => { const g = aula(); g.userData.at = (): Glow[] => []; return g; };

// ---------- the giant drop ----------
/** its middle, the metres of half its length; the tail runs to −X */
export const TENGAH: V3 = [0.4, 2.9, 0], S = 2;
/** a place of the cut drop: u along its axis (−1 the round end at the right … 1 where the tail begins), v across (up +), in half lengths */
export const DI_TETES = (u: number, v: number, z = 0): V3 => [TENGAH[0] - u * S, TENGAH[1] + v * S, TENGAH[2] + z];
/** the tip of its tail */
export const UJUNG: V3 = [TENGAH[0] - (0.47 / 0.12) * S, TENGAH[1] - S, 0];
const dudukan = () => { const m = put(benda("dudukan", 1, M), [TENGAH[0] + 0.55, 0, -0.35]); m.scale.y = 1.4; return m; };
/** the shell of a room open to the front: its own shadow would lie on its walls as a wedge */
const rata = (m: THREE.Object3D) => { m.traverse((o) => (o.castShadow = false)); return m; };
export const studio = () => {
  const g = new THREE.Group(), m = cutDrop(S), putar = new THREE.Group(); m.userData.hand.rotation.z = -PI / 2; putar.add(m); putar.rotation.z = PI / 2; putar.position.set(...TENGAH);
  // the model lies on its side: turned about its own axis so that the tail bends down to the floor
  g.add(rata(model("kaca_studio", M)), putar, dudukan(), contact(TENGAH[0] + 0.55, -0.35, 2.3, 0.014, 0.3));
  const h = halo("#ffb050", 5.2, 0.35); h.position.set(TENGAH[0] + 0.8, TENGAH[1], -0.9); g.add(h);
  for (const [x, l] of [[-7, 0.25], [-1.2, 0.1], [5, -0.25]]) g.add(shaft([x - 0.9, 9.2, -1.5], [x + 0.9, 9.2, -1.5], [l, -1, 0.12], 9.4, { color: "#dcecff", strength: 0.13 }));
  g.userData.u = m.userData.u; g.userData.kaca = m.userData.glass; g.userData.halo = h; g.userData.putar = putar; g.userData.hand = m.userData.hand;
  g.userData.at = (): Glow[] => [{ pos: [-6, 6, 4], color: "#cfe2ff", strength: 0.35, reach: 9 }]; return g;
};
export const lorong = () => { const g = new THREE.Group(); g.add(model("kaca_lorong", M)); for (const s of [-1, 1]) g.add(grove(["monstera"], [{ p: [s * 3.7, 0.34, 0.5], h: 1.1, k: 0.5 }], 4 + s)); for (const x of [-2.6, 2.6]) { const h = halo("#ffe6a8", 1.1, 0.5); h.position.set(x, 2.8, 2); g.add(h); } g.userData.at = (): Glow[] => [{ pos: [0, 2.4, -2.4], color: "#ffd890", strength: 0.7, reach: 4 }]; return g; };

// ---------- the bathroom ----------
/** the middle of its glass door, its size */
export const PINTU: V3 = [1.5, 1.0, -0.1], PINTU_S: [number, number] = [1.06, 1.98], KAIT: V3 = [-2.75, 1.86, -1.82];
export const mandi = () => {
  const g = new THREE.Group(); luar(g, -3.2, -0.6); g.add(model("kaca_mandi", M), put(benda("wastafel", 1, M), [-2.05, 0, -1.55]), contact(-2.05, -1.5, 0.8, 0.012, 0.3, 0.45), put(benda("handuk", 1, M), [KAIT[0] - 0.55, KAIT[1], KAIT[2]]));
  const alas = mesh(new THREE.CircleGeometry(0.62, 48).rotateX(-PI / 2).scale(1, 1, 0.62), toon({ color: "#f2705a", coat: "cloth" }), [1.5, 0.016, 0.62]); alas.castShadow = false; alas.userData.noInk = true; g.add(alas);
  g.add(grove(["fern"], [{ p: [-0.62, 1.24, -1.8], h: 0.5, k: 0.5 }], 3)); const lampu = put(halo("#fff0c0", 1.4, 0.5), [0, 2.62, 0.6]), bulan = put(kabut("#9fb4ff", 2.4, 2.2, 0.4), [-0.62, 1.72, -1.78]); g.add(lampu, bulan);
  /** malam 0..1 */
  g.userData.at = (_t: number, q: { malam?: number } = {}): Glow[] => { const n = q.malam ?? 0; lampu.visible = n < 0.5; bulan.visible = n > 0.5; return n > 0.5 ? [{ pos: [-0.4, 1.9, -0.6], color: "#aebcff", strength: 0.75, reach: 3.4 }, { pos: [1.5, 1.7, 0.9], color: "#8fa4ff", strength: 0.35, reach: 2.4 }] : []; }; return g;
};

// ---------- the sky ----------
export const langit = () => { const g = new THREE.Group().add(skyDome(), toonSea(-42)), r = rng(12); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; g.add(cloud([Math.sin(a) * 210, -14 + 22 * (i % 3), -Math.cos(a) * 210], 70 + 30 * (i % 2), i + 2)); } const dekat = Array.from({ length: 12 }, (_, i) => { const c = cloud([-70 + 13 * i, -13 + 5 * r(), -26 - 26 * r()], 17 + 12 * r(), i + 30); g.add(c); return c; }); g.userData = { dekat, at: (): Glow[] => [] }; return g; };

// ---------- the street ----------
/** the parked car: its middle; its side looks at the lens */
export const MOBIL: V3 = [0, 0, -1.7];
export const jalan = () => {
  const g = new THREE.Group(), GX = 20.07, GZ = -3.85, kota = city("kampung", { size: 0.7, hills: 16, thick: 2.4, reach: 30, kinds: [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]], clear: [[-GX, -GZ, 10]], bare: (x, z) => Math.abs(x + GX) < 7.5 && Math.abs(z + GZ + 0.6) < 3.6 }); kota.position.set(GX, 0, GZ);
  g.add(skyDome(), kota, ...[[-150, 70, -420, 170, 1], [90, 90, -460, 200, 2], [320, 76, -300, 180, 4]].map(([x, y, z, w, s]) => cloud([x, y, z], w, s)));
  const aspal = mesh(new THREE.PlaneGeometry(15, 7, 30, 14).rotateX(-PI / 2), toon({ color: "#9a9494", coat: "cement" }), [0, 0.03, 0.6]); aspal.castShadow = false; aspal.userData.noInk = true; g.add(aspal);
  for (let i = -3; i <= 3; i++) { const s = mesh(new THREE.PlaneGeometry(1.1, 0.13).rotateX(-PI / 2), toon({ color: "#fdf6e4", flat: true }), [2 * i, 0.04, 2.0]); s.castShadow = false; s.userData.noInk = true; g.add(s); }
  g.add(grove(["palm", "mango", "banana", "fig"], [{ p: [-6.4, 0, -4.6], h: 5.4, k: 0.3 }, { p: [-3.6, 0, -5.6], h: 4.4, k: 0.6 }, { p: [0.6, 0, -6.2], h: 5.2, k: 0.2 }, { p: [4.2, 0, -5.2], h: 4.6, k: 0.8 }, { p: [7.2, 0, -4.4], h: 5.6, k: 0.5 }], 21), grove(["monstera", "fern", "hazel_far"], Array.from({ length: 16 }, (_, i) => ({ p: [-7.6 + i, 0, -3.8 - 0.5 * (i % 3)] as V3, h: 0.8 + 0.35 * (i % 3), k: (i % 5) / 5 })), 22));
  g.userData.at = (): Glow[] => []; return g;
};

// ---------- the factory ----------
/** the rail; the middles of oven, jets, the test stand of tempered glass, and of ordinary glass */
export const REL = 2.66, OVEN = -4.1, SEMPROT = -0.9, UJI = 2.3, BIASA = 4.75, KACA_Y = 1.42, KACA_S: [number, number] = [1.35, 1.5];
export const pabrik = () => {
  const g = new THREE.Group(); luar(g, -3.4); g.add(model("kaca_pabrik", M), put(benda("oven", 1, M), [OVEN, 0, 0]), contact(OVEN, 0, 1.6, 0.012, 0.36, 1), put(benda("semprot", 1, M), [SEMPROT, 0, 0]), contact(SEMPROT, -0.5, 1.2, 0.012, 0.3, 0.35));
  const o = plat("OVEN", 0.8, 0.24, { ink: "#fff4d8", bg: "#a83a18" }); o.position.set(OVEN, 2.35, 0.79); const u = plat("UDARA DINGIN", 1.25, 0.2, { ink: "#ffffff", bg: "#1f7f8c" }); u.position.set(SEMPROT, 2.46, -0.4); g.add(o, u, put(papan("KACA TEMPERED", 0.86), [UJI - 1.05, 0, -0.75], 0.1), put(papan("KACA BIASA", 0.86), [BIASA + 1.15, 0, -0.7], -0.2));
  const h = halo("#ff9a3a", 3.2, 0.6); h.position.set(OVEN, 1.4, 0.55); g.add(h);
  for (const x of [-6, -3.6, -1.2, 1.2, 3.6, 6]) g.add(shaft([x - 0.7, 4.1, -2.9], [x + 0.7, 4.1, -2.9], [0.25, -0.9, 0.9], 4.6, { strength: 0.08 }));
  g.userData.at = (t: number): Glow[] => { const k = 1 + 0.06 * Math.sin(9 * t) + 0.04 * Math.sin(23 * t); h.scale.setScalar(3.2 * k); return [{ pos: [OVEN, 1.4, 1.25], color: "#ff9a40", strength: 1.1 * k, reach: 2.8 }]; }; return g;
};
export const batin = () => { const g = new THREE.Group(); g.add(rata(model("kaca_batin", { ...M, mats: { skin_ice: toon({ color: "#e4f8ff", shade: "#a6d8ee", glow: 0.3 }) } }))); const h = halo("#ffd070", 12, 0.35); h.position.set(0, 2.6, -5.4); g.add(h); g.userData.at = (): Glow[] => [{ pos: [0, 3.2, 1.6], color: "#ffcf80", strength: 0.6, reach: 6 }]; return g; };
