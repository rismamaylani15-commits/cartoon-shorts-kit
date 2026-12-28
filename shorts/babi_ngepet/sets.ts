// Babi Ngepet · THE PLACES, closed on every side. Metres, y up, the lens mostly looks at −Z. The village: threejs-worldgen ("kampung") with trees of ProcThreeTree; the watch hut, the rooms and every thing: Sculta; the pig: procedural-animals.
// desa: the green of the village with its watch hut, by day, at dusk, at night. kamar: his bedroom at night. gudang: the shed where they rehearse. cermin: a dark round room, one candle, eight mirrors. kantor: the police station.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { CABIN, DAY, DUSK, NIGHT, SUNSET, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { halo } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { meadow } from "../../kit/toon/grass";
import { cover } from "../../kit/toon/roof";
import { litter } from "../../kit/toon/litter";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { shine } from "../../kit/toon/lamps";
import { grove } from "../beringin/sets";
import { clouds } from "../krakatau/sets";
import { cermin, lilin } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 }, mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---------- the light: from the upper left in every place ----------
export const PAGI: Look = { ...DAY, hdri: "kloofendal_43d_clear_puresky", sun: [-0.5, 0.62, 0.6], lit: "#fff3da", fogD: [90, 760], fog: "#d3e3e2" };
/** early: long shadows, gold */
export const SUBUH: Look = { ...PAGI, sun: [-0.72, 0.42, 0.5], lit: "#ffe3b4", fog: "#f0dcc0", fogD: [60, 620] };
export const SORE: Look = { ...SUNSET, hdri: "belfast_sunset_puresky", sun: [-0.62, 0.46, 0.56], fogD: [70, 700] };
export const SENJA: Look = { ...DUSK, sun: [-0.6, 0.42, 0.5], lit: "#cf9aa8", fogD: [60, 620], sunShadow: 0.25 };
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.7, sun: [-0.46, 0.66, 0.58], lit: "#8e98d2", shade: "#2a357f", cast: "#3a4591", fogD: [30, 420], fog: "#313c8c", sunShadow: 0.25 };
export const KAMAR: Look = { ...NIGHT, sun: [-0.5, 0.7, 0.5], lit: "#7480c4", shade: "#232c74", cast: "#36418c", fogD: [9, 60], sunShadow: 0.25 };
export const GUDANG: Look = { ...CABIN, sun: [-0.4, 0.8, 0.5], lit: "#ffe2b4", shade: "#8a5f55", cast: "#9a7068", fogD: [12, 60], sunShadow: 0 };
export const CERMIN: Look = { ...NIGHT, hdriK: 0.35, sun: [-0.4, 0.8, 0.5], lit: "#5b5796", shade: "#1f1b58", cast: "#332d72", fogD: [9, 50], sunShadow: 0 };
export const KANTOR: Look = { ...DAY, hdri: "small_empty_room_1", hdriK: 0.7, sun: [-0.42, 0.75, 0.5], lit: "#fff0d2", shade: "#8b86a4", cast: "#97909f", fogD: [12, 60], sunShadow: 0 };

type Tree = { p: V3; h: number; k?: number };
const KEBUN: NonNullable<Parameters<typeof city>[1]>["kinds"] = [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]];
const tebar = (r: () => number, n: number, box: [number, number, number, number], h: [number, number], ok: (x: number, z: number) => boolean, gap: number): Tree[] => { const L: Tree[] = []; for (let i = 0; i < n * 60 && L.length < n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z) && L.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > gap)) L.push({ p: [x, 0, z], h: mix(h[0], h[1], r()), k: r() }); } return L; };
const AWAN: [number, number, number, number, number][] = [[-150, 96, -420, 170, 1], [120, 120, -460, 210, 2], [330, 100, -260, 180, 4], [-360, 98, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 104, 110, 190, 2]];

// ---------- the village ----------
/** the watch hut */
export const POS: V3 = [0.4, 0, -3.9], /** the middle of the mound: no grass there */ KUBUR: V3 = [0.05, 0, 0.35];
/** the town is moved so that two houses look at the green from behind the hut */
const GESER = 12.5, SAMPING = -6;
export const desa = () => {
  const galian = (x: number, z: number) => Math.hypot((x - KUBUR[0]) / 0.95, (z - KUBUR[2]) / 0.68) < 1, g = new THREE.Group(), r = rng(57), kota = city("kampung", { size: 0.7, hills: 16, thick: 3, reach: 32, kinds: KEBUN, clear: [[-SAMPING, -GESER, 8.6], [-3, -20, 7], [10, -25, 6]], bare: (x, z) => galian(x + SAMPING, z + GESER) }), taken = (x: number, z: number) => kota.taken(x - SAMPING, z - GESER); kota.position.set(SAMPING, 0, GESER); g.add(skyDome(), kota); clouds(g, AWAN);
  const luas = (x: number, z: number, d: number) => ![0, 1, 2, 3, 4, 5, 6, 7].some((i) => taken(x + d * Math.cos((i * PI) / 4), z + d * Math.sin((i * PI) / 4))) && !taken(x, z), pos = (x: number, z: number, d = 2.7) => Math.hypot(x - POS[0], z - POS[2]) > d;
  const A = tebar(r, 24, [-15, 15, -24, -5.4], [3.6, 6.8], (x, z) => pos(x, z, 3.1) && Math.abs(x + 0.5) > 4.2 && luas(x, z, 0.8), 2.3), B = tebar(r, 30, [-27, 27, -26, 24], [4, 7.4], (x, z) => Math.hypot(x, z - 1) > 11 && luas(x, z, 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 2.3), 3), C = tebar(r, 60, [-14, 14, -17, 12], [0.6, 1.4], (x, z) => pos(x, z, 2.3) && !(Math.abs(x) < 5 && z > -4.6) && luas(x, z, 0.3), 1.05);
  g.add(grove(["palm", "mango", "banana", "fig"], A, 61), grove(KEBUN![1], B, 62), grove(["monstera", "fern", "hazel_far"], C, 63), meadow({ preset: "toonMeadow", at: [0, -1], r: 17, h: 0.2, seed: 8, thick: 1.5, bare: (x, z) => taken(x, z) || galian(x, z) || (Math.abs(x - POS[0]) < 1.3 && Math.abs(z - POS[2]) < 0.95) }));
  // the hut under its roof of tiles, a lantern in it
  const h = put(new THREE.Group(), POS); h.add(model("ngepet_pos", { ...M, hide: ["roof"] }), cover([[[-1.75, 2.05, 1.35], [1.75, 2.05, 1.35], [1.75, 2.05, -1.35], [-1.75, 2.05, -1.35]], [[-0.55, 2.85, 0.06], [0.55, 2.85, 0.06], [0.55, 2.85, -0.06], [-0.55, 2.85, -0.06]]], { kind: "tiles" })); g.add(h, contact(POS[0], POS[2], 1.9, 0.02));
  const L = shine(put(model("oil_lantern", M), [POS[0] + 0.55, 1.98, POS[2] + 0.72]), { color: "#ffb04a", strength: 1, reach: 4.5, at: [0, -0.28, 0] }), H = halo("#ffb347", 0.9, 0.6); H.position.set(POS[0] + 0.55, 1.7, POS[2] + 0.75); g.add(L, H);
  // light in the doors and beside them, house by house
  const rumah = kota.doors.map(([x, z0, nx, nz]) => [x + SAMPING, z0 + GESER, nx, nz] as const).map(([x, z, nx, nz], i) => ({ x, z, nx, nz, d: Math.hypot(x, z), i })).filter((q) => q.d < 48).sort((a, b) => a.d - b.d), terang = rumah.map(({ x, z, nx, nz }) => { const w = new THREE.Group(), q = toon({ color: "#ffd27a", glow: 1, flat: true }); for (const [dx, y, a, b] of [[0, 1.55, 0.62, 1.3], [-1.35, 1.75, 0.55, 0.6], [1.35, 1.75, 0.55, 0.6]]) { const m = mesh(new THREE.PlaneGeometry(a, b), q, [dx, y, 0.12]); m.castShadow = false; m.userData.noInk = m.userData.noAO = true; w.add(m); } const o = halo("#ffb84a", 4.2, 0.55); o.position.set(0, 1.6, 0.5); w.add(o); w.position.set(x, 0, z); w.rotation.y = Math.atan2(nx, nz); g.add(w); return w; });
  const bulan = mesh(new THREE.CircleGeometry(15, 48), toon({ color: "#fff4d2", glow: 1, fog: 0 }), [-70, 150, -330]); bulan.lookAt(0, 2, 6); bulan.castShadow = false; bulan.userData.noInk = bulan.userData.noAO = true; const sinar = put(halo("#cfd8ff", 76, 0.3), [-69, 149, -326]); g.add(bulan, sinar);
  g.userData.rumah = rumah; g.userData.taken = taken;
  /** lampu: the lantern of the hut 0..1; jendela: how many houses are lit (0..all, the nearest first); malam: the moon is up */
  g.userData.at = (t: number, q: { lampu?: number; jendela?: number; malam?: boolean } = {}): Glow[] => { const k = (q.lampu ?? 0) * (0.94 + 0.06 * Math.sin(9 * t + Math.sin(23 * t))); L.userData.lampK = k; H.visible = k > 0.02; H.scale.setScalar(Math.max(0.01, 0.9 * k)); bulan.visible = sinar.visible = !!q.malam; terang.forEach((w, i) => { const u = sm(i, i + 0.6, q.jendela ?? 0); w.visible = u > 0.02; }); return []; };
  return g;
};

// ---------- the rooms ----------
/** the bed: its front edge, the seat */
export const RANJANG: V3 = [0.42, 0, -1.42], KASUR = 0.5;
export const kamar = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("ngepet_kamar", M), put(model("ngepet_ranjang", M), RANJANG), contact(RANJANG[0], RANJANG[2], 1.2, 0.012, 0.4, 0.62), litter(-2, 2, -1.8, 1.6, 0.012, { per: 0.5, seed: 4, paint: "wood" }));
  const kebun = grove(["banana", "palm"], [{ p: [-2.4, -0.6, -4.4], h: 3.2, k: 0.4 }, { p: [-0.6, -0.8, -6.2], h: 5.2, k: 0.7 }, { p: [-4.2, -0.8, -6.4], h: 4.4, k: 0.2 }], 5), bulan = mesh(new THREE.CircleGeometry(2.2, 40), toon({ color: "#fff4d2", glow: 1, fog: 0 }), [-21, 17, -44]); bulan.lookAt(-1, 1.5, 0); bulan.castShadow = false; bulan.userData.noInk = true;
  const tanah = mesh(new THREE.PlaneGeometry(120, 120), toon({ color: "#3e7a4a" }), [0, -0.9, -30], [-PI / 2, 0, 0]); g.add(kebun, bulan, tanah, put(halo("#cfd8ff", 9, 0.35), [-20.8, 16.9, -43.6]));
  const rug = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.014, 48), toon({ color: "#c0474a", coat: "cloth" }), [0.3, 0.008, -0.2]), rug2 = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.018, 48), toon({ color: "#f0c25a", coat: "cloth" }), [0.3, 0.009, -0.2]); rug.scale.z = rug2.scale.z = 0.66; g.add(rug, rug2);
  g.userData.at = (): Glow[] => []; return g;
};
/** the little stage in the shed: its floor, its middle */
export const PANGGUNG: V3 = [0, 0.3, -1.55];
export const gudang = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("ngepet_gudang", M), litter(-3, 3, -0.6, 2.4, 0.012, { per: 1.1, seed: 9, paint: "wood" }));
  const L = put(model("ngepet_tirai", M), [-2.02, 2.72, -2.3]), R = put(model("ngepet_tirai", M), [2.02, 2.72, -2.3]); R.scale.x = -1; const palang = mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 12), toon({ color: "#c08a3e", spec: 0.4 }), [0, 2.76, -2.3], [0, 0, PI / 2]); g.add(L, R, palang);
  const lampu = [[-0.95, 2.35, -0.2], [1.05, 2.35, -0.3]].map((p) => { const l = shine(put(model("ngepet_lampu", M), p as V3), { color: "#ffd79a", strength: 0.56, reach: 5.5, at: [0, -0.16, 0] }), h = halo("#ffe0a0", 0.8, 0.55); h.position.set(p[0], p[1] - 0.16, p[2] + 0.02); g.add(l, h); return l; }); g.userData.lampu = lampu;
  const luar = mesh(new THREE.PlaneGeometry(60, 40), toon({ color: "#8fd0f0", glow: 0.6, flat: true }), [4, 6, -16]); luar.userData.noInk = true; luar.castShadow = false; g.add(luar, grove(["banana", "mango"], [{ p: [2.6, -0.2, -5.4], h: 3, k: 0.4 }, { p: [1.2, -0.2, -7.6], h: 4.4, k: 0.6 }, { p: [4.4, -0.2, -7.8], h: 5, k: 0.3 }], 6), mesh(new THREE.PlaneGeometry(60, 26), toon({ color: "#6fb457" }), [0, -0.3, -16], [-PI / 2, 0, 0]));
  g.userData.at = (): Glow[] => []; return g;
};
/** the candle on its table; the eight mirrors stand in a wide bow behind it */
export const MEJA: V3 = [0, 0, 0], API_Y = 0.85;
export const CERMIN8: { p: V3; a: number }[] = Array.from({ length: 8 }, (_, i) => { const a = mix(-1.05, 1.05, i / 7), R = 2.1; return { p: [R * Math.sin(a), 0, -R * Math.cos(a) + 0.1], a: -a }; });
export const ruangCermin = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("ngepet_ruang", M)); const meja = new THREE.Group(), kayu = toon({ color: "#8a5a38", coat: "wood" }); meja.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 36), kayu, [0, 0.415, 0]), mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.38, 16), kayu, [0, 0.21, 0]), mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 24), kayu, [0, 0.03, 0])); inkAll(meja, M);
  const api = lilin(1); api.position.set(0, 0.44, 0); const h = halo("#ffc060", 1.6, 0.75); h.position.set(0, API_Y, 0.04); g.add(meja, api, h, contact(0, 0, 0.42, 0.012));
  const C = CERMIN8.map(({ p }) => { const c = cermin(); c.scale.setScalar(0.68); c.position.set(...p); g.add(c, contact(p[0], p[2], 0.4, 0.012, 0.3)); return c; });
  /** buka(i): how far mirror i has turned to the candle (0 = its edge, 1 = its glass) */
  g.userData.at = (t: number, buka: (i: number) => number): Glow[] => { const K = C.map((c, i) => { const k = buka(i); c.rotation.y = CERMIN8[i].a + (1 - k) * (i < 4 ? 1.5 : -1.5); c.at(t + i, sm(0.45, 0.85, k)); return sm(0.5, 1, k); }), n = K.reduce((a, b) => a + b, 0) / 8; api.burn(t); api.userData.lampK = 0.75 + 0.55 * n; h.scale.setScalar(1.6 * (1 + 0.5 * n) * (1 + 0.04 * Math.sin(11 * t)));
    // the mirrors throw it back: two strong ones from the sides
    return n > 0.02 ? [{ pos: [-1.7, 1.3, -0.9], color: "#ffcf80", strength: 0.95 * n, reach: 5 }, { pos: [1.7, 1.3, -0.9], color: "#ffcf80", strength: 0.95 * n, reach: 5 }] : []; };
  return g;
};
export const MEJA_K: V3 = [0, 0, 0.1];
export const kantor = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("ngepet_kantor", M), put(model("ngepet_meja", M), MEJA_K), contact(MEJA_K[0], MEJA_K[2], 1.1, 0.012, 0.36, 0.5));
  const l = shine(put(model("ngepet_lampu", M), [0, 2.3, 0.05]), { color: "#ffe2a8", strength: 0.52, reach: 5.5, at: [0, -0.16, 0] }), h = halo("#ffe6b0", 0.8, 0.5); h.position.set(0, 2.14, 0.07); g.add(l, h);
  const luar = mesh(new THREE.PlaneGeometry(60, 40), toon({ color: "#8fd0f0", glow: 0.6, flat: true }), [-4, 8, -16]); luar.userData.noInk = true; luar.castShadow = false; g.add(luar);
  g.userData.at = (): Glow[] => []; return g;
};
