// Batu Petir · ONE WORLD. Metres, y up, the lens always looks at −Z. Everything stands in one village, and the camera really flies from place to place: the pavilion with its yard, the fence and the gate at the origin,
// the field where the bolt strikes on the left (PETIR), the hill that is the course of an illness before it (BUKIT), the lane by which they go home on the right (PULANG), the open school (SEKOLAH).
// The village and its grass: threejs-worldgen; trees: ProcThreeTree; the pavilion, the fence, the hill, the school and every thing: Sculta.
import * as THREE from "three";
import { NIGHT, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { city } from "../../kit/toon/city";
import { meadow } from "../../kit/toon/grass";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { grove } from "../beringin/sets";
import { clouds } from "../krakatau/sets";
import { hujan } from "../dua_kata/things";
import { PAGI as P0, SORE as S0 } from "../babi_ngepet/sets";
import { gambar, mix, PX, sm } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 };
export const PAGI: Look = { ...P0, sun: [-0.45, 0.6, 0.66] }, SORE: Look = { ...S0 };
/** the storm: a dark green-blue evening; the bolt lights it for a moment */
export const BADAI: Look = { ...NIGHT, hdriK: 0.6, sun: [-0.4, 0.8, 0.5], lit: "#8791cc", shade: "#30376e", cast: "#3c4686", fogD: [16, 90], fog: "#39427c", sunShadow: 0, cloud: { top: "#59639c", low: "#2a3066" } }, KILAT: Look = { ...BADAI, lit: "#f2f5ff", shade: "#8c98d8", cast: "#8f9be0", fog: "#aab4ee", cloud: { top: "#c6cef6", low: "#7f89c8" } };
/** the grey minute without a word */
export const SENDU: Look = { ...P0, sun: [-0.45, 0.6, 0.66], lit: "#c3c8d6", shade: "#6f7690", cast: "#7d849c", fog: "#b9c0cc", fogD: [30, 260], sunShadow: 0.3, sky: [[0, "#dcdfe2"], [0.2, "#c2c9d4"], [0.6, "#a6b0c2"], [1, "#8d99b0"]], cloud: { top: "#dde0e9", low: "#a7adc1" } };
/** the rain in which he beats the pan */
export const HUJAN: Look = { ...SENDU, lit: "#a8b4d2", shade: "#5a6690", fog: "#93a0bd", fogD: [18, 130], sunShadow: 0, sky: [[0, "#a9b2c6"], [0.2, "#8791ac"], [0.5, "#697493"], [1, "#4f5a7c"]], cloud: { top: "#8d96af", low: "#59627f" } };
/** in the school: the sun comes in at the open front */
export const KELAS: Look = { ...PAGI, lit: "#fff0d4", sunShadow: 0.45 };

type Tree = { p: V3; h: number; k?: number };
const KEBUN: NonNullable<Parameters<typeof city>[1]>["kinds"] = [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]];
const tebar = (r: () => number, n: number, box: [number, number, number, number], h: [number, number], ok: (x: number, z: number) => boolean, gap: number): Tree[] => { const L: Tree[] = []; for (let i = 0; i < n * 60 && L.length < n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z) && L.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > gap)) L.push({ p: [x, 0, z], h: mix(h[0], h[1], r()), k: r() }); } return L; };
const AWAN: [number, number, number, number, number][] = [[-150, 96, -420, 170, 1], [120, 120, -460, 210, 2], [330, 100, -260, 180, 4], [-360, 98, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 104, 110, 190, 2]];

// ---------- the plan of the world ----------
/** where the places stand (m); the pavilion and the gate are at the origin */
export const PETIR: V3 = [-13, 0, 6], BUKIT: V3 = [-18, 0, 17], PULANG: V3 = [10.5, 0, 16], SEKOLAH: V3 = [20.5, 0.05, -2];
/** where people act: x0, z0, x1, z1 */
const PANGGUNG: [number, number, number, number][] = [[-5, -9.5, 6.2, 16], [-9.5, -2.5, 0, 12], [-17, 3, -9, 14.5], [-28.5, 14.5, -7.5, 31.5], [9, 15, 18, 25], [16, -8.2, 25, 6]];
/** the ways of the camera from place to place: no crown of a tree hangs into them */
export const TERBANG: [number, number][][] = [[[0, 2], [-12.5, 12.3]], [[4, 7], [11, 6.5], [20.6, 3.6]], [[20.6, 0], [16.5, 3.6], [8, 4.6], [0, 2]], [[0, 6.8], [-20.3, 29.4]], [[-12.7, 23.2], [3.4, 7.1]], [[4.3, 6], [9, 14], [13.5, 22.6]], [[10.1, 22.6], [5, 12], [0, 3.7]], [[0, 1.3], [2, 3.6], [11, 5.4], [20.6, 1.5]]];
/** houses and sheds that stood in the way */
const BONGKAR: [number, number, number, number][] = [[-24, 18, -14.2, 31], [-23.5, -1.6, -1.9, 14.8], [-2.5, 2.4, 2, 13.4], [-1.4, 13.4, 20, 34.6], [6.6, 1.5, 9.4, 13.5]];
const LEGA: [number, number, number][] = [[0, 0, 12.5], [1.5, -7, 6], [-13, 9, 6.5], [-18, 19, 10], [-18, 26, 8], [-15, 10.5, 8], [13.5, 20, 6.5], [20.5, -1.5, 8], [18.5, -5.5, 5], [22.5, -5.5, 5], [20.5, 5, 6], [9, 6, 5], [14, 5, 5], [-6, 8, 5], [-10, 17, 5], [-5, 13, 5], [5, 13, 5], [9, 15, 4], [4, 18, 5]];

/** no tree of the village within 3.6 m of a way */
const JALUR_BEBAS = TERBANG.flatMap((L) => L.slice(1).flatMap(([x, z], i) => { const [a, b] = L[i], n = Math.ceil(Math.hypot(x - a, z - b) / 2); return Array.from({ length: n + 1 }, (_, k): [number, number, number] => [mix(a, x, k / n), mix(b, z, k / n), 3.6]); }));

// ---------- the yard ----------
/** the floor of the pavilion; the fence and the middle of its gate */
export const LANTAI = 0.35, PAGAR_Z = -6.3, GERBANG = 2.2;
/** where the village lies: its long lane comes in at the gate and winds away to the hills behind the pavilion */
const GESER = -3.85, SAMPING = 20.07, JALAN: [number, number][] = [[6.2, 1.1], [4.56, -2.0], [2.93, -5.2], [1.3, -8.3], [0.02, -11.65], [-1.25, -15.02], [-2.52, -18.39], [-3.79, -21.76], [-5.07, -25.12], [-6.34, -28.49], [-7.24, -32.0], [-8.14, -35.52]];
const dekat = (L: [number, number][], x: number, z: number) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, e] = L[i], u = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - a - u * (c - a), z - b - u * (e - b))); } return d; };
const lantaiSekolah = (x: number, z: number) => Math.abs(x - SEKOLAH[0]) < 3.5 && z > SEKOLAH[2] - 2.8 && z < SEKOLAH[2] + 2.8, kakiBukit = (x: number, z: number) => Math.abs(z - BUKIT[2]) < 1.45 && Math.abs(x - BUKIT[0]) < 9;
export const diBalai = (x: number, z: number, d = 0) => Math.abs(x) < 1.8 + d && z > -1.3 - d && z < 1.65 + d;
/** the way of the queue: from the step of the pavilion round behind it, through the gate, down the lane */
const JALUR: [number, number][] = [[2.25, 0.5], [2.35, -0.6], [2.2, -1.7], [1.5, -2.2], [0.6, -2.3], [-0.3, -2.35], [-1.2, -2.5], [-1.7, -3.1], [-1.1, -3.6], [-0.2, -3.7], [0.7, -3.75], [1.6, -3.9], [2.1, -4.6], [2.2, -5.5], [2.2, -6.4], ...JALAN.slice(3)], PANJANG = JALUR.reduce<number[]>((L, q, i) => [...L, i ? L[i - 1] + Math.hypot(q[0] - JALUR[i - 1][0], q[1] - JALUR[i - 1][1]) : 0], []);
/** the place u metres back in the queue */
export const ANTRE = (u: number): [number, number] => { let i = 0; while (i < JALUR.length - 2 && PANJANG[i + 1] < u) i++; const k = Math.min(1, Math.max(0, (u - PANJANG[i]) / (PANJANG[i + 1] - PANJANG[i]))); return [mix(JALUR[i][0], JALUR[i + 1][0], k), mix(JALUR[i][1], JALUR[i + 1][1], k)]; };
/** where a person can stand: set by halaman() */
export let luang: (x: number, z: number) => boolean = () => true;
/** the village, the yard and the field of the bolt */
const kampung = () => {
  const g = new THREE.Group(), r = rng(57), kota = city("kampung", { size: 0.7, hills: 16, thick: 3, reach: 32, kinds: KEBUN, clear: [...[...LEGA, ...JALUR_BEBAS].map(([x, z, d]) => [x - SAMPING, z - GESER, d] as [number, number, number]), ...[4, 5, 6, 7, 8, 9].map((i) => [JALAN[i][0] - SAMPING, JALAN[i][1] - GESER, 3.4] as [number, number, number])], raze: BONGKAR.map(([a, b, c, d]) => [a - SAMPING, b - GESER, c - SAMPING, d - GESER] as [number, number, number, number]), bare: (x, z) => diBalai(x + SAMPING, z + GESER, -0.1) || lantaiSekolah(x + SAMPING, z + GESER) || kakiBukit(x + SAMPING, z + GESER) }), taken = (x: number, z: number) => kota.taken(x - SAMPING, z - GESER); kota.position.set(SAMPING, 0, GESER); g.add(skyDome(), kota); const awan = new THREE.Group(); clouds(awan, AWAN); g.add(awan);
  const warna: { v: THREE.Vector3; o: THREE.Vector3 }[] = []; awan.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uColor; if (u && !warna.some((w) => w.v === u.value)) warna.push({ v: u.value, o: u.value.clone() }); });
  luang = (x, z) => !diBalai(x, z, 0.35) && Math.abs(z - PAGAR_Z) > 0.4 && (!taken(x, z) || dekat(JALAN, x, z) < 1.5);
  const luas = (x: number, z: number, d: number) => ![0, 1, 2, 3, 4, 5, 6, 7].some((i) => taken(x + d * Math.cos((i * PI) / 4), z + d * Math.sin((i * PI) / 4))) && !taken(x, z), bebas = (x: number, z: number, d: number) => !PANGGUNG.some(([a, b, c, e]) => x > a - d && x < c + d && z > b - d && z < e + d) && TERBANG.every((L) => dekat(L, x, z) > 2.4 + d) && dekat(JALAN, x, z) > 2.6 + d;
  const A = tebar(r, 48, [-34, 24, -24, 13], [3.6, 6.8], (x, z) => bebas(x, z, 0.6) && luas(x, z, 0.8), 2.3), B = tebar(r, 56, [-40, 32, -28, 34], [4, 7.4], (x, z) => Math.hypot(x, z - 1) > 11 && bebas(x, z, 1.4) && luas(x, z, 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 2.3), 3), C = tebar(r, 90, [-28, 20, -17, 13], [0.6, 1.4], (x, z) => bebas(x, z, 0.1) && luas(x, z, 0.3), 1.05);
  g.add(grove(["palm", "mango", "banana", "fig"], A, 61), grove(KEBUN![1], B, 62), grove(["monstera", "fern", "hazel_far"], C, 63), meadow({ preset: "toonMeadow", at: [0.5, -1], r: 17, h: 0.13, seed: 8, thick: 1.5, bare: (x, z) => taken(x, z) || diBalai(x, z, -0.12) || Math.hypot(x - 1.2, z - 1.95) < 0.22 }));
  g.add(model("petir_balai", M), contact(0, 0, 2.3, 0.02, 0.45, 0.75));
  // the table and the bench of the boy, his bag on the post
  const meja = put(model("petir_mejaku", M), [0, LANTAI, 0.15]); meja.scale.y = 0.9; g.add(meja, put(model("petir_bangku", M), [0, LANTAI, -0.27]), contact(0, 0.05, 0.95, LANTAI + 0.012, 0.35, 0.6), put(model("petir_tas", { ...M, line: 0.9 }), [1.5, 1.2, 1.2]));
  // the garden: ferns at the corners of the pavilion
  g.add(grove(["fern", "monstera"], [{ p: [-2.0, 0, 0.9], h: 0.6, k: 0.3 }, { p: [-1.95, 0, -1.1], h: 0.7, k: 0.7 }, { p: [-2.35, 0, 0.1], h: 0.5, k: 0.5 }], 64));
  // the fence with its gate; the two leaves turn about the posts
  const pagar = [-1.6, 0.2, 4.15, 5.95, 7.75, 9.55].map((x, i) => put(model("petir_pagar", M), [x, 0, PAGAR_Z - 0.03 * (i % 2)])); g.add(...pagar, put(model("petir_gapura", M), [GERBANG, 0, PAGAR_Z]));
  const daun = [-1, 1].map((s) => { const e = new THREE.Group(), m = model("petir_gerbang", M); m.position.x = -s * 0.47; e.position.set(GERBANG + s * 0.945, 0.04, PAGAR_Z); e.add(m); g.add(e); return e; });
  const air = hujan(900, [13, 7, 13], 9); air.position.set(1.5, 0, 0); g.add(air);
  /** gerbang: 0 = shut, 1 = open inwards; goyang: the fence shakes; hujan: how hard it rains; mata: the lens (no drop runs into it); mendung: how dark the clouds are */
  g.userData.at = (t: number, q: { gerbang?: number; goyang?: number; hujan?: number; mata?: V3; mendung?: number; di?: V3 } = {}): Glow[] => { const m = q.mendung ?? 0; warna.forEach((w) => w.v.set(w.o.x * mix(1, 0.36, m), w.o.y * mix(1, 0.39, m), w.o.z * mix(1, 0.52, m))); const k = 1.75 * (q.gerbang ?? 1), w = (q.goyang ?? 0) * (0.035 * Math.sin(13 * t) + 0.02 * Math.sin(23 * t + 1)); daun[0].rotation.y = -k + w; daun[1].rotation.y = k + w; pagar.forEach((m, i) => { m.rotation.x = w * (0.7 + 0.3 * Math.sin(2 * i)); }); { const o = q.di ?? [0, 0, 0], m = q.mata; air.position.set(1.5 + o[0], 0, o[2]); air.at(t, q.hujan ?? 0, m && [m[0] + o[0], m[1], m[2] + o[2]]); } return []; };
  return g;
};

// ---------- the hill of an illness ----------
/** its height (tools/props/petir_bukit.sculta) */
export const TINGGI = (x: number) => 2.6 * Math.exp(-((x / 3) ** 2));
const bukit = () => {
  const g = new THREE.Group(); g.position.set(...BUKIT);
  g.add(meadow({ preset: "toonMeadow", at: [0, 2], r: 14, h: 0.16, seed: 12, thick: 1.3, bare: (x, z) => Math.abs(z) < 1.45 && Math.abs(x) < 9 }), model("petir_bukit", M), put(model("petir_puncak", M), [0, TINGGI(0) - 0.03, -1.05]));
  const raksa = put(model("kebun_mercury", M), [0, TINGGI(0) + 0.38, -0.965]); /* in front of its glass */ raksa.scale.set(1.7, 1, 1.7); g.add(raksa);
  /** panas: how high the column of the thermometer stands, 0..1 */
  g.userData.at = (_t: number, q: { panas?: number } = {}): Glow[] => { raksa.scale.y = 0.15 + 1.25 * (q.panas ?? 0); return []; };
  return g;
};

// ---------- the school ----------
const kelas = () => {
  const g = new THREE.Group(); g.position.set(...SEKOLAH); g.add(model("petir_sekolah", M));
  for (const [i, x, w, h] of [[0, -0.35, 0.8, 0.62], [1, 0.65, 0.72, 0.86], [2, 1.65, 0.8, 0.62]] as const) { const p = gambar(i, w, h); p.position.set(x, 1.78 + 0.03 * i, -2.545); p.rotation.z = [0.03, -0.02, 0.025][i]; g.add(p); }
  for (const [x, z] of [[0.05, -0.35], [-1.22, -1.03], [1.5, -0.98]]) { const m = put(model("petir_mejaku", PX), [x, 0, z]); m.scale.y = 0.9; g.add(m, put(model("petir_bangku", PX), [x, 0, z - 0.42]), contact(x, z - 0.1, 0.85, 0.016, 0.35, 0.5)); }
  g.add(contact(0, 0, 4.4, -0.02, 0.4, 0.8));
  g.userData.at = (): Glow[] => [{ pos: [-1.2, 2.1, 0.6], color: "#ffe9b8", strength: 0.45, reach: 5 }]; return g;
};
/** the whole world; its places are at userData: halaman (the state of the yard, the gate and the sky), bukit, kelas */
export const dunia = () => { const g = new THREE.Group(), halaman = kampung(), b = bukit(), k = kelas(); g.add(halaman, b, k); g.userData = { halaman, bukit: b, kelas: k }; return g; };
export { sm };
