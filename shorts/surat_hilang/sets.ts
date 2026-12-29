// Surat Hilang · THE PLACES, closed on every side. Metres, y up, the lens looks at −Z. arsip: a hall whose walls are drawers, thousands of them, two of them (LA, LB) slide open. kampung: a lane between small houses, a bare yard at the origin: by night, by day, full of candles.
// istana: a white palace behind a wet drive, by dusk and by night. ruang: a tall room with windows, by night and by day. The village and its grass: threejs-worldgen; trees: ProcThreeTree; every other thing: Sculta.
import * as THREE from "three";
import { DAY, DUSK, NIGHT, ROOM, rgb, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { halo } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { meadow } from "../../kit/toon/grass";
import { wet } from "../../kit/toon/wet";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { grove } from "../beringin/sets";
import { all, at, clouds, floor } from "../krakatau/sets";
import { abu, hujan, lautLilin } from "../dua_kata/things";
import { benda, etiket, mix, sm } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 }, FAR = { px: 1.6, line: 0.7, angle: 40 };
export const ARSIP: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.4, sun: [-0.42, 0.75, 0.5], lit: "#f0cfa0", shade: "#6a5684", cast: "#806a94", fogD: [10, 58], fog: "#4a3654", sunShadow: 0.3 };
/** somebody searches with a torch */
export const GELAP: Look = { ...NIGHT, hdriK: 0.3, sun: [-0.4, 0.8, 0.5], lit: "#7f76b0", shade: "#2a2660", cast: "#3a3470", fogD: [8, 44], fog: "#241f4a", sunShadow: 0 };
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.6, sun: [-0.46, 0.66, 0.58], lit: "#7480c8", shade: "#232e72", cast: "#303c82", fogD: [16, 150], fog: "#262f6c", sunShadow: 0 };
export const SIANG: Look = { ...DAY, hdri: "kloofendal_43d_clear_puresky", sun: [-0.5, 0.62, 0.6], lit: "#fff1d6", fogD: [80, 700], fog: "#d6e3e0" };
/** the grey day after */
export const KELABU: Look = { ...SIANG, lit: "#d5cfcf", shade: "#747694", cast: "#828399", fogD: [40, 320], fog: "#c3c6cd", sunShadow: 0.35, sky: [[0, "#e2dcd8"], [0.15, "#cdcdd4"], [0.5, "#aab2c4"], [1, "#8490a8"]], cloud: { top: "#e6e4e6", low: "#a4a8b8" } };
export const SENJA: Look = { ...DUSK, sun: [-0.55, 0.45, 0.6], lit: "#d5a0a4", fogD: [40, 420], sunShadow: 0.25 };
export const RUANG: Look = { ...ROOM, hdriK: 0.4, sun: [-0.42, 0.75, 0.5], lit: "#eac79c", shade: "#5d4c7c", cast: "#725e88", fogD: [10, 50], fog: "#3e3050", sunShadow: 0 };
export const SEPI: Look = { ...RUANG, lit: "#c9c0c8", shade: "#5c5a80", cast: "#6c6a90", fog: "#4a4866" };

type Tree = { p: V3; h: number; k?: number };
const KEBUN: NonNullable<Parameters<typeof city>[1]>["kinds"] = [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]];
const tebar = (r: () => number, n: number, box: [number, number, number, number], h: [number, number], ok: (x: number, z: number) => boolean, gap: number): Tree[] => { const L: Tree[] = []; for (let i = 0; i < n * 60 && L.length < n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z) && L.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > gap)) L.push({ p: [x, 0, z], h: mix(h[0], h[1], r()), k: r() }); } return L; };
const AWAN: [number, number, number, number, number][] = [[-150, 96, -420, 170, 1], [120, 120, -460, 210, 2], [330, 100, -260, 180, 4], [-360, 98, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 104, 110, 190, 2]];

// ---------- the archive ----------
/** the fronts of the two drawers when shut, and how far they come out */
export const LA: V3 = [-0.3, 1.0, 0], LB: V3 = [0.3, 1.0, 0], TARIK = 0.56;
export const arsip = () => {
  const g = new THREE.Group(), LX = 2.4, H = 5.37, N = 6, SX = LX * (N + 0.5), L: THREE.Matrix4[] = []; let laci = 0;
  for (let y = 0; y < 2; y++) for (let i = -N; i <= N; i++) if (i || y) L.push(at([i * LX, y * H, 0]));
  for (const s of [-1, 1]) for (let y = 0; y < 2; y++) for (let j = 0; j < 8; j++) L.push(at([s * SX, y * H, LX * (j + 0.5)], -s * PI / 2));
  laci = L.length * 60 + 60; g.userData.laci = laci; g.add(all("surat_lemari", L, 1.7), put(benda("lemari_buka", 1, M), [0, 0, 0]));
  // the floor of boards, the ceiling, the wall behind the lens
  g.add(floor(new THREE.PlaneGeometry(2 * SX + 2, 24, 24, 24).rotateX(-PI / 2).translate(0, 0, 10), "#7a4a3a", "stone", 0.5), mesh(new THREE.PlaneGeometry(2 * SX + 2, 24), toon({ color: "#4a3148" }), [0, 2 * H, 10], [PI / 2, 0, 0]), mesh(new THREE.PlaneGeometry(2 * SX + 2, 2 * H), toon({ color: "#5a3c4c" }), [0, H, 19.4], [0, PI, 0]));
  const karpet = mesh(new THREE.PlaneGeometry(3.4, 18).rotateX(-PI / 2), toon({ color: "#8f2f38", coat: "cloth" }), [0, 0.012, 9.6]); karpet.userData.noInk = true; karpet.castShadow = false; g.add(karpet);
  // lamps on long cords in two rows
  const kap = [-7.2, -2.6, 2.6, 7.2].flatMap((x) => [3.2, 8.2, 13].map((z) => [x, 6.1, z] as V3)); for (const p of kap) { const m = put(model("ngepet_lampu", { ...M, line: 0.7 }), p); m.scale.setScalar(1.9); const h = halo("#ffcf80", 2.6, 0.55); h.position.set(p[0], p[1] - 0.15, p[2]); g.add(m, h); }
  const debu = abu(150, [9, 6, 8], { size: 0.009, color: "#ffe6b0", fall: 0.07, seed: 6, glow: 0.7 }); debu.position.set(0, 0, 4.2); g.add(debu);
  const A = put(benda("laci", 1, M), LA), B = put(benda("laci", 1, M), LB); A.add(etiket("11 MARET|1966")); g.add(A, B);
  /** a, b: how far the two drawers are open 0..1; lampu: the lamps of the hall */
  g.userData.at = (t: number, q: { a?: number; b?: number; lampu?: number; mata?: V3 } = {}): Glow[] => { A.position.z = TARIK * (q.a ?? 0); B.position.z = TARIK * (q.b ?? 0); debu.at(t, 0.9, q.mata); const k = q.lampu ?? 1; return k < 0.03 ? [] : [{ pos: [-2.6, 5.2, 3.2], color: "#ffc274", strength: 0.6 * k, reach: 7 }, { pos: [2.6, 5.2, 3.2], color: "#ffc274", strength: 0.4 * k, reach: 7 }]; };
  return g;
};

// ---------- the village ----------
const GESER = -3.85, SAMPING = 20.07, JALAN: [number, number][] = [[11.07, 10.55], [9.47, 7.45], [7.87, 4.25], [6.2, 1.1], [4.56, -2.0], [2.93, -5.2], [1.3, -8.3], [0.02, -11.65], [-1.25, -15.02], [-2.52, -18.39], [-3.79, -21.76], [-5.07, -25.12], [-6.34, -28.49], [-7.24, -32.0], [-8.14, -35.52]];
const dekat = (x: number, z: number) => { let d = 1e9; for (let i = 1; i < JALAN.length; i++) { const [a, b] = JALAN[i - 1], [c, e] = JALAN[i], u = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - a - u * (c - a), z - b - u * (e - b))); } return d; };
/** u metres down the lane from its bend behind the lens, s metres to its left (−) or right */
export const DI_JALAN = (u: number, s = 0): { p: V3; arah: number } => { let i = 1, v = u; for (; i < JALAN.length - 1; i++) { const l = Math.hypot(JALAN[i][0] - JALAN[i - 1][0], JALAN[i][1] - JALAN[i - 1][1]); if (v < l) break; v -= l; } const [a, b] = JALAN[i - 1], [c, e] = JALAN[i], l = Math.hypot(c - a, e - b), dx = (c - a) / l, dz = (e - b) / l; return { p: [a + dx * v - dz * s, 0, b + dz * v + dx * s], arah: Math.atan2(dx, dz) }; };
/** the small houses on both sides of the lane: how far down it, on which side; the last one has somebody in its door */
export const RUMAH: { u: number; s: -1 | 1; p: V3; ry: number }[] = ([[4, -1], [8.5, 1], [13.5, 1], [18.5, 1], [23.5, -1], [26.5, 1]] as const).map(([u, s]) => { const { p, arah } = DI_JALAN(u, s * 3.7); return { u, s, p, ry: arah + s * (PI / 2 + 0.45) }; });
/** a place of house i in its own metres */
export const DI_RUMAH = (i: number, x: number, y: number, z: number): V3 => { const h = RUMAH[i], c = Math.cos(h.ry), s = Math.sin(h.ry); return [h.p[0] + x * c + z * s, y, h.p[2] + z * c - x * s]; };
const TERANG = rgb("#ffc862"), PADAM = rgb("#1b2358"), HALAMAN = 5.4;
export const kampung = () => {
  const g = new THREE.Group(), r = rng(57), kosong = (x: number, z: number, d = 0) => Math.hypot(x, z) < HALAMAN + d, dirumah = (x: number, z: number, d = 0) => RUMAH.some((h) => Math.hypot(x - h.p[0], z - h.p[2]) < 1.6 + d);
  const kota = city("kampung", { size: 0.7, hills: 16, thick: 3, reach: 34, kinds: KEBUN, clear: [[-SAMPING, -GESER, 9.5], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [JALAN[i][0] - SAMPING, JALAN[i][1] - GESER, 5.4] as [number, number, number])], bare: (x, z) => kosong(x + SAMPING, z + GESER, -0.3) || dirumah(x + SAMPING, z + GESER) }), taken = (x: number, z: number) => kota.taken(x - SAMPING, z - GESER);
  kota.position.set(SAMPING, 0, GESER); g.add(skyDome(), kota); const awan = new THREE.Group(); clouds(awan, AWAN); g.add(awan);
  const luas = (x: number, z: number, d: number) => ![0, 1, 2, 3, 4, 5, 6, 7].some((i) => taken(x + d * Math.cos((i * PI) / 4), z + d * Math.sin((i * PI) / 4))) && !taken(x, z), bebas = (x: number, z: number, d: number) => !kosong(x, z, d) && !dirumah(x, z, d) && dekat(x, z) > 2.7 + d && !(Math.abs(x) < 4.6 && z > 0 && z < 14) && !DI_JALAN(0).p.every((v, i) => Math.abs(v - [x, 0, z][i]) < 5);
  const A = tebar(r, 34, [-17, 20, -26, 2], [3.6, 6.8], (x, z) => bebas(x, z, 0.6) && luas(x, z, 0.8), 2.3), B = tebar(r, 34, [-28, 30, -28, 28], [4, 7.4], (x, z) => Math.hypot(x, z - 1) > 12 && bebas(x, z, 1.4) && luas(x, z, 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 2.3), 3), C = tebar(r, 80, [-14, 16, -20, 9], [0.6, 1.4], (x, z) => bebas(x, z, 0.1) && luas(x, z, 0.3), 1.05);
  g.add(grove(["palm", "mango", "banana", "fig"], A, 61), grove(KEBUN![1], B, 62), grove(["monstera", "fern", "hazel_far"], C, 63), meadow({ preset: "toonMeadow", at: [0.5, -1], r: 18, h: 0.13, seed: 8, thick: 1.5, bare: (x, z) => taken(x, z) || kosong(x, z, -0.35 + 0.25 * Math.sin(5 * Math.atan2(x, z))) || dirumah(x, z) }));
  // the swept yard
  const tanah = floor(new THREE.CircleGeometry(HALAMAN, 72).rotateX(-PI / 2).translate(0, 0.012, 0), "#dcae7c", "earth", 0.8); tanah.castShadow = false; g.add(tanah);
  // the houses: windows with light behind, a lantern beside the door, its light
  const J = RUMAH.map((h) => { const e = put(new THREE.Group(), h.p, h.ry), kaca = toon({ color: "#ffc862", glow: 0.95, bare: true }), l = put(model("oil_lantern", { ...M, line: 0.8 }), [0.52, 1.5, 1.16]), q = halo("#ffb850", 1.7, 0.85); for (const x of [-0.75, 0.75]) { const m = mesh(new THREE.PlaneGeometry(0.5, 0.54), kaca, [x, 1.1, 0.915]); m.userData.noInk = true; m.castShadow = false; e.add(m); } q.position.set(0.52, 1.28, 1.24); e.add(benda("rumah", 1, M), l, q, contact(0, 0, 1.7, 0.02, 0.45, 0.8)); g.add(e); return { kaca, q }; });
  // two sandals before every door
  RUMAH.forEach((_, i) => { for (const x of [-0.12, 0.12]) { const m = model("ngepet_sandal", { ...M, line: 0.8 }), p = DI_RUMAH(i, x + 0.03, 0.1, 1.27); m.scale.setScalar(1.6); m.position.set(...p); m.rotation.y = RUMAH[i].ry + PI + 3 * x; g.add(m); } });
  const lilin = lautLilin(-4.7, 4.7, -4.9, 2.1, 0.02, (x, z) => Math.hypot(x, z) < HALAMAN - 0.3 && !(Math.abs(x) < 1.5 && Math.abs(z + 2.6) < 0.45)); g.add(lilin); g.userData.lilin = lilin.banyak;
  /** nyala: how bright house i is; awan: clouds (by day); lilin: how many candles burn 0..1 (left out: none stand there) */
  g.userData.at = (t: number, q: { nyala?: (i: number) => number; awan?: boolean; lilin?: number } = {}): Glow[] => { awan.visible = !!q.awan; J.forEach(({ kaca, q: h }, i) => { const k = (q.nyala?.(i) ?? 0) * (0.94 + 0.06 * Math.sin(9 * t + 2 * i)); kaca.uniforms.uGlow.value = 0.95 * k; (kaca.uniforms.uColor.value as THREE.Vector3).copy(PADAM).lerp(TERANG, k); h.visible = k > 0.02; h.scale.setScalar(Math.max(0.01, 1.7 * k)); }); lilin.visible = q.lilin !== undefined; if (q.lilin !== undefined) lilin.at(t, q.lilin); return []; };
  return g;
};

// ---------- the palace ----------
/** the height of the ground: five steps up to the portico */
export const TANGGA = (_x: number, z: number) => (z >= 4.6 ? 0 : 0.18 * Math.min(5, Math.ceil((4.6 - z) / 0.4 - 1e-6)));
export const istana = () => {
  const g = new THREE.Group(), r = rng(12); g.add(skyDome(), put(benda("istana", 1, M), [0, 0, 0]));
  g.add(floor(new THREE.PlaneGeometry(420, 420, 30, 30).rotateX(-PI / 2).translate(0, -0.03, 0), "#5f9a4e", "earth", 0.5), floor(new THREE.PlaneGeometry(6.4, 30, 8, 30).rotateX(-PI / 2).translate(0, 0.0, 19.6), "#8a8088", "stone", 0.7), floor(new THREE.PlaneGeometry(26, 4.2, 26, 6).rotateX(-PI / 2).translate(0, 0.004, 8), "#8a8088", "stone", 0.7));
  const jalan = (x: number, z: number, d = 0) => (Math.abs(x) < 3.2 + d && z > 4.4) || (Math.abs(x) < 13 + d && z > 5.9 - d && z < 10.1 + d) || (Math.abs(x) < 13.4 + d && z < 1.6 + d && z > -6) || (Math.abs(x) < 4.5 + d && z < 4.8 + d && z > 0);
  g.add(meadow({ preset: "toonMeadow", at: [0, 8], r: 24, h: 0.12, seed: 4, thick: 1.4, bare: (x, z) => jalan(x, z) }));
  const A = tebar(r, 34, [-32, 32, -26, 26], [5.5, 10], (x, z) => !jalan(x, z, 1.6) && !(Math.abs(x) < 6 && z > 0) && !(Math.abs(x) < 14.5 && z < 1 && z > -8), 3.2), C = tebar(r, 46, [-13, 13, 2.2, 5.6], [0.5, 1.0], (x, z) => !jalan(x, z, 0.35), 0.8);
  g.add(grove(["mango", "fig", "palm"], A.filter((q) => q.p[2] > -9), 21), grove(["mango_far", "fig_far", "palm_far"], A.filter((q) => q.p[2] <= -9).concat(tebar(r, 60, [-90, 90, -80, -34], [9, 15], () => true, 5)), 22), grove(["fern", "monstera", "hazel_far"], C, 23));
  // the film of water on the drive, rain
  const a1 = wet(new THREE.PlaneGeometry(25.8, 4.1), 0.022), a2 = wet(new THREE.PlaneGeometry(6.3, 18), 0.018); a1.position.z = 8; a2.position.z = 19.2; const tetes = hujan(800, [13, 7, 15], 9); tetes.position.set(0, 0, 8); g.add(a1, a2, tetes);
  /** hujan: how hard it rains, mata: the lens */
  g.userData.at = (t: number, q: { hujan?: number; mata?: V3 } = {}): Glow[] => { const k = q.hujan ?? 1; a1.at(t, 0.9, 0.6 * k, 0.16); a2.at(t, 0.9, 0.6 * k, 0.16); tetes.at(t, 0.8 * k, q.mata); return [{ pos: [0, 2.3, 0.4], color: "#ffb75e", strength: 1.1, reach: 6.5 }, { pos: [-7.6, 2.4, 2.6], color: "#ffb75e", strength: 0.5, reach: 5 }, { pos: [7.6, 2.4, 2.6], color: "#ffb75e", strength: 0.5, reach: 5 }]; };
  return g;
};

// ---------- the tall room ----------
export const ruang = () => {
  const g = new THREE.Group(); g.add(benda("ruang", 1, M)); const luar = toon({ color: "#2b3a86", glow: 0.8, bare: true }), L = [-1.7, 1.7].map((x) => { const m = mesh(new THREE.PlaneGeometry(1.2, 2.4), luar, [x, 1.85, -2.62]); m.userData.noInk = true; m.castShadow = false; g.add(m); return m; }); void L;
  // the light that falls through the windows: two soft shafts, dust in them
  const sinar = [-1.7, 1.7].map((x) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.3, 1, 12).translate(0, -2.15, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; uniform float uK; void main(){ float a = smoothstep(0.0, 0.18, v.x) * smoothstep(1.0, 0.82, v.x) * v.y * (0.75 + 0.25 * sin(v.x * 21.0)); gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * a * uK, 1.0); }" })); s.position.set(x, 2.9, -2.3); s.rotation.x = -0.86; s.castShadow = false; s.userData.noInk = s.userData.noAO = true; g.add(s); return s; }), debu = abu(130, [5, 3, 3.2], { size: 0.008, color: "#fff0cc", fall: 0.06, seed: 9, glow: 0.8 }); debu.position.set(0, 0, -0.6); g.add(debu);
  const M0 = rgb("#2b3a86"), S0 = rgb("#e6ecf4");
  /** siang: how bright it is outside 0..1 */
  g.userData.at = (t: number, q: { siang?: number; mata?: V3 } = {}): Glow[] => { const k = q.siang ?? 0; (luar.uniforms.uColor.value as THREE.Vector3).copy(M0).lerp(S0, k); sinar.forEach((s) => ((s.material as THREE.ShaderMaterial).uniforms.uK.value = 0.34 * k)); debu.at(t, 0.35 + 0.65 * k, q.mata); return k > 0.05 ? [{ pos: [0, 1.6, -0.9], color: "#fff0d0", strength: 0.35 * k, reach: 5 }] : []; };
  return g;
};
void FAR; void sm;
