// Air Berkah · THE PLACES, closed on every side. Metres, y up, the lens mostly looks at −Z. desa: the green before the grandfather's house, the puddle at the origin, a tap on the wall of the house. tanah: the same ground cut open, with the old pipe in it. mandi: a bathroom.
// The village and its grass: threejs-worldgen; trees: ProcThreeTree; the house, the ground, the pipe, the rooms and every thing: Sculta.
import * as THREE from "three";
import { CABIN, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { halo } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { meadow } from "../../kit/toon/grass";
import { litter } from "../../kit/toon/litter";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { shine } from "../../kit/toon/lamps";
import { runningWater } from "../danau_hilang/water";
import { grove } from "../beringin/sets";
import { clouds } from "../krakatau/sets";
import { MALAM as M0, PAGI as P0, SORE as S0, SUBUH as F0 } from "../babi_ngepet/sets";
import { mix, sm, sumber } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 };
export const PAGI: Look = { ...P0 }, SUBUH: Look = { ...F0, sun: [-0.6, 0.45, 0.62] }, SORE: Look = { ...S0 }, MALAM: Look = { ...M0 };
/** the ground cut open: the light comes from the front, so that the cut is bright */
export const TANAH: Look = { ...P0, sun: [-0.42, 0.55, 0.8], cast: "#a58478" };
export const MANDI: Look = { ...CABIN, sun: [-0.4, 0.75, 0.6], lit: "#fff1d6", shade: "#8f8aa8", cast: "#efe3e6", fogD: [12, 60], sunShadow: 0.65 };

type Tree = { p: V3; h: number; k?: number };
const KEBUN: NonNullable<Parameters<typeof city>[1]>["kinds"] = [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]];
const tebar = (r: () => number, n: number, box: [number, number, number, number], h: [number, number], ok: (x: number, z: number) => boolean, gap: number): Tree[] => { const L: Tree[] = []; for (let i = 0; i < n * 60 && L.length < n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z) && L.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > gap)) L.push({ p: [x, 0, z], h: mix(h[0], h[1], r()), k: r() }); } return L; };
const AWAN: [number, number, number, number, number][] = [[-150, 96, -420, 170, 1], [120, 120, -460, 210, 2], [330, 100, -260, 180, 4], [-360, 98, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 104, 110, 190, 2]];

// ---------- the green ----------
/** the house of the grandfather, and the mouth of its tap */
export const RUMAH: V3 = [-2.95, 0, -1.62], KERAN: V3 = [RUMAH[0] + 2.28, 0.78, RUMAH[2] + 0.27], /** the valve box, by the puddle */ KATUP: V3 = [0.62, 0, 2.05];
/** the plates of dry mud over the spring (tools/props/air_keping*.sculta) */
const KEPING: [number, number][] = [[-0.093, -0.031], [0.085, 0.126], [0.17, -0.121], [-0.013, -0.222], [-0.105, 0.214]];
const GESER = 12.5, SAMPING = -6;
export const diRumah = (x: number, z: number, d = 0) => x > RUMAH[0] - 2.7 - d && x < RUMAH[0] + 2.7 + d && z < RUMAH[2] + 0.9 + d && z > RUMAH[2] - 4.4 - d;
/** the way of the queue: from the first place back between the trees */
const JALUR: [number, number][] = [[0.55, -1.75], [1.15, -2.2], [1.9, -2.3], [2.55, -2.75], [2.2, -3.4], [1.5, -3.55], [0.75, -3.65], [0.2, -4.1], [0.65, -4.7], [1.4, -4.8], [2.2, -4.85], [3.0, -4.8], [3.8, -4.7], [4.6, -4.6], [5.4, -4.4]];
export const ANTRE = (u: number): [number, number] => { const i = Math.min(JALUR.length - 2, Math.max(0, Math.floor(u))), k = u - i; return [mix(JALUR[i][0], JALUR[i + 1][0], k), mix(JALUR[i][1], JALUR[i + 1][1], k)]; };
export const desa = () => {
  const lumpur = (x: number, z: number) => Math.hypot(x / 1.42, z / 1.02) < 1, g = new THREE.Group(), r = rng(57), kota = city("kampung", { size: 0.7, hills: 16, thick: 3, reach: 32, kinds: KEBUN, clear: [[-SAMPING, -GESER, 8.6], [-3, -20, 7], [10, -25, 6]], bare: (x, z) => lumpur(x + SAMPING, z + GESER) || diRumah(x + SAMPING, z + GESER, -0.3) }), taken = (x: number, z: number) => kota.taken(x - SAMPING, z - GESER); kota.position.set(SAMPING, 0, GESER); g.add(skyDome(), kota); clouds(g, AWAN);
  const luas = (x: number, z: number, d: number) => ![0, 1, 2, 3, 4, 5, 6, 7].some((i) => taken(x + d * Math.cos((i * PI) / 4), z + d * Math.sin((i * PI) / 4))) && !taken(x, z), antre = (x: number, z: number, d: number) => { for (let u = 0; u < 14; u += 0.4) { const [a, b] = ANTRE(u); if (Math.hypot(a - x, b - z) < d) return false; } return true; }, bebas = (x: number, z: number, d: number) => !diRumah(x, z, d) && antre(x, z, d + 0.5);
  const A = tebar(r, 30, [-15, 15, -24, -5], [3.6, 6.8], (x, z) => bebas(x, z, 1.2) && luas(x, z, 0.8), 2.3), B = tebar(r, 34, [-27, 27, -26, 24], [4, 7.4], (x, z) => Math.hypot(x, z - 1) > 11 && bebas(x, z, 1.4) && luas(x, z, 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 2.3), 3), C = tebar(r, 70, [-14, 14, -17, 12], [0.6, 1.4], (x, z) => bebas(x, z, 0.3) && !(Math.abs(x - 2) < 7.5 && z > -4.2) && luas(x, z, 0.3), 1.05);
  g.add(grove(["palm", "mango", "banana", "fig"], A, 61), grove(KEBUN![1], B, 62), grove(["monstera", "fern", "hazel_far"], C, 63), meadow({ preset: "toonMeadow", at: [0, -1], r: 17, h: 0.17, seed: 8, thick: 1.5, bare: (x, z) => taken(x, z) || lumpur(x, z) || diRumah(x, z, -0.35) || Math.hypot(x - KATUP[0], z - KATUP[2]) < 0.45 }));
  g.add(put(model("air_rumah", M), RUMAH), contact(RUMAH[0], RUMAH[2] - 2, 3.1, 0.02, 0.4, 0.75), put(model("air_kerak", M), [0, 0.012, 0]));
  const kontrol = put(model("air_kontrol", M), KATUP), tutup = model("air_tutupkotak", M); g.add(kontrol, tutup, contact(KATUP[0], KATUP[2], 0.55, 0.02));
  // the garden of the house: two pots with ferns under the window
  g.add(grove(["fern", "monstera"], [{ p: [RUMAH[0] - 1.9, 0.05, RUMAH[2] + 0.75], h: 0.7, k: 0.3 }, { p: [RUMAH[0] - 0.95, 0.05, RUMAH[2] + 0.7], h: 0.55, k: 0.7 }], 64));
  const keping = KEPING.map(([x, z], i) => { const m = put(model(`air_keping${i}`, M), [x, 0.012, z]); g.add(m); return m; }), mata = sumber(); g.add(mata);
  const bulan = mesh(new THREE.CircleGeometry(15, 48), toon({ color: "#fff4d2", glow: 1, fog: 0 }), [70, 150, -330]); bulan.lookAt(0, 2, 6); bulan.castShadow = false; bulan.userData.noInk = bulan.userData.noAO = true; const sinar = put(halo("#cfd8ff", 76, 0.3), [69, 149, -326]); g.add(bulan, sinar);
  const jendela = mesh(new THREE.PlaneGeometry(1.0, 1.0), toon({ color: "#ffd27a", glow: 1, flat: true }), [RUMAH[0] - 1.65, 1.6, RUMAH[2] - 0.06]); jendela.castShadow = false; jendela.userData.noInk = jendela.userData.noAO = true; g.add(jendela);
  /** besar, deras: the puddle and its spring; buka: how far the plates of mud are pushed apart 0..1; malam: the moon is up, a light in the window; terbuka: the lid of the valve box lies beside it */
  g.userData.at = (t: number, q: { besar?: number; deras?: number; buka?: number; malam?: boolean; terbuka?: boolean; cermin?: number } = {}): Glow[] => {
    mata.at(t, q.besar ?? 0, q.deras ?? 0, q.cermin); const k = q.buka ?? 1; keping.forEach((m, i) => { const [x, z] = KEPING[i], l = Math.hypot(x, z) || 1, u = sm(0.08 * i, 0.6 + 0.08 * i, k); m.position.set(x + (x / l) * 0.2 * u, 0.012 + 0.03 * Math.sin(PI * u) + 0.012 * u, z + (z / l) * 0.17 * u); m.rotation.set((z / l) * 0.75 * Math.sin(PI * u * 0.8), 0.5 * u * (i % 2 ? 1 : -1), (-x / l) * 0.75 * Math.sin(PI * u * 0.8)); });
    tutup.position.set(KATUP[0] + (q.terbuka ? 0.76 : 0), q.terbuka ? 0.02 : 0.12, KATUP[2] + (q.terbuka ? 0.1 : 0)); tutup.rotation.y = q.terbuka ? 0.35 : 0; bulan.visible = sinar.visible = jendela.visible = !!q.malam; return q.malam ? [{ pos: [RUMAH[0] - 1.6, 1.5, RUMAH[2] + 0.6], color: "#ffb84a", strength: 0.6, reach: 3.5 }] : []; };
  return g;
};

// ---------- the ground cut open ----------
/** the axis of the pipe; the crack: x by depth; the house that the water goes to: where its branch leaves the pipe */
export const PIPA_Y = -1.35, RETAK: [number, number][] = [[0, 0.03], [-0.25, 0.13], [-0.5, -0.06], [-0.74, 0.1], [-0.96, 0]], CABANG = [5.1, 11.6];
export const retakX = (y: number) => { for (let i = 1; i < RETAK.length; i++) if (y >= RETAK[i][0]) return mix(RETAK[i][1], RETAK[i - 1][1], (y - RETAK[i][0]) / (RETAK[i - 1][0] - RETAK[i][0])); return 0; };
export const tanah = () => {
  const g = new THREE.Group(); g.add(skyDome(), mesh(new THREE.PlaneGeometry(700, 420), toon({ color: "#79b84e" }), [0, -0.12, -216], [-PI / 2, 0, 0])); clouds(g, AWAN);
  g.add(model("air_tanah", M), put(model("air_pipa", M), [0, PIPA_Y, 0]));
  // below and beside the cut there is more earth
  g.add(mesh(new THREE.PlaneGeometry(240, 60), toon({ color: "#c08d58", coat: "earth" }), [0, -36.9, -0.4]), mesh(new THREE.PlaneGeometry(100, 40), toon({ color: "#c08d58", coat: "earth" }), [-66.9, -20.0, -0.2]), mesh(new THREE.PlaneGeometry(100, 40), toon({ color: "#c08d58", coat: "earth" }), [66.9, -20.0, -0.2]));
  g.add(meadow({ preset: "toonMeadow", at: [0, -4], r: 17, h: 0.15, seed: 12, thick: 1.6, bare: (x, z) => z > -0.05 || z < -7.9 || (Math.abs(x) < 0.32 && z > -0.55) || CABANG.some((c) => Math.abs(x - c + 2.28) < 2.62 && z < -0.5 && z > -5) }));
  for (const c of CABANG) g.add(put(model("air_rumah", M), [c - 2.28, 0, -0.9]), put(model("air_cabang", M), [c, 0, 0]));
  const r = rng(21), T = tebar(r, 16, [-16, 16, -7.6, -5], [3, 5.6], (x) => CABANG.every((c) => Math.abs(x - c + 2.28) > 3.6), 1.7), F = tebar(r, 40, [-40, 40, -30, -9], [4, 7.5], () => true, 3);
  g.add(grove(["mango", "banana", "palm", "fig"], T, 71), grove(KEBUN![1], F, 72));
  // the water in the pipe runs behind the drops, and stands in the crack as far as it has risen
  const arus = runningWater(new THREE.PlaneGeometry(0.69, 34), [0.69, 34], { speed: -1.7, foam: 0.12, blue: "#3f9fd8", pale: "#9fdcf8", edge: 0.02 }); arus.rotation.z = -PI / 2; arus.position.set(0, PIPA_Y, -0.05); g.add(arus);
  const n = 48, pos = new Float32Array(n * 6), idx: number[] = []; for (let i = 0; i < n - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); cg.setIndex(idx); const celah = mesh(cg, toon({ color: "#62c0ec", shade: "#3a93cf", spec: 0.7, glow: 0.18 }), [0, 0, 0]); celah.frustumCulled = false; celah.castShadow = false; celah.userData.noInk = celah.userData.noAO = true; (celah.material as THREE.Material).side = THREE.DoubleSide; g.add(celah);
  const gelap = mesh(new THREE.PlaneGeometry(0.44, 0.98), toon({ color: "#3a2218" }), [0.03, -0.49, -0.3]); gelap.userData.noInk = true; g.add(gelap);
  /** naik: the height of the water in the crack (m; PIPA_Y + 0.4 = none, 0 = it is up) */
  g.userData.at = (t: number, q: { naik?: number } = {}): Glow[] => { arus.at(t); const a = -0.98, b = Math.max(a, Math.min(0.02, q.naik ?? a)); celah.visible = b > a + 0.01; for (let i = 0; i < n; i++) { const y = mix(a, b, i / (n - 1)), x = retakX(y), w = 0.058 + 0.008 * Math.sin(14 * y - 9 * t); pos.set([x - w, y, -0.13, x + w, y, -0.13], 6 * i); } cg.attributes.position.needsUpdate = true; return []; };
  return g;
};

// ---------- the bathroom ----------
export const BAK: V3 = [-0.55, 0, -0.85];
export const mandi = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("lava_bath", M), put(model("air_bakmandi", M), BAK), contact(BAK[0], BAK[2], 0.8, 0.012, 0.4, 0.7), litter(-2, 2, -1, 2, 0.012, { per: 0.4, seed: 5, paint: "wood" }));
  const lampu = shine(put(model("ngepet_lampu", M), [0.2, 2.35, 0.1]), { color: "#ffe2a8", strength: 0.35, reach: 5, at: [0, -0.16, 0] }), h = put(halo("#ffe6b0", 0.8, 0.5), [0.2, 2.19, 0.12]); g.add(lampu, h);
  const luar = mesh(new THREE.PlaneGeometry(60, 40), toon({ color: "#8fd0f0", glow: 0.6, flat: true }), [0, 6, -16]); luar.userData.noInk = true; luar.castShadow = false; g.add(luar, grove(["banana", "mango"], [{ p: [0.9, -0.4, -4.4], h: 3, k: 0.4 }, { p: [-0.6, -0.4, -6], h: 4.4, k: 0.6 }, { p: [2.4, -0.4, -6.4], h: 5, k: 0.3 }], 6));
  g.userData.at = (): Glow[] => []; return g;
};
