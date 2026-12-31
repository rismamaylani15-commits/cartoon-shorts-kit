// Pesawat Motor · THE PLACES, closed on every side. Metres, y up. desa: the village (threejs-worldgen "kampung") with the open workshop, by day and in the evening. pantai: the long beach that serves as a runway along Z, the sea on the right (+X),
// a sea wall and the village behind it on the left, and a wall across the end of the runway. Trees: ProcThreeTree. Everything solid that is not a house: Sculta.
import * as THREE from "three";
import { DAY, NIGHT, SUNSET, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { halo } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { meadow, turf } from "../../kit/toon/grass";
import { litter } from "../../kit/toon/litter";
import { put } from "../../kit/toon/player";
import { skyDome, toonSea } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { shine } from "../../kit/toon/lamps";
import { noise } from "../../kit/noise";
import { grove } from "../beringin/sets";
import { all, at, clouds, floor, lines, sheet, woods } from "../krakatau/sets";
import { benda } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 }, FAR = { px: 1.6, line: 0.7, angle: 40 }, mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, tint = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);

// ---------- the light: from the upper left in every place ----------
export const SIANG: Look = { ...DAY, hdri: "kloofendal_43d_clear_puresky", sun: [-0.5, 0.62, 0.6], lit: "#fff3da", fogD: [110, 900], fog: "#d3e6ea" };
export const EMAS: Look = { ...SIANG, sun: [-0.66, 0.46, 0.56], lit: "#ffe6bc", fog: "#ecdcc4", fogD: [90, 760] };
export const SORE: Look = { ...SUNSET, hdri: "belfast_sunset_puresky", sun: [-0.62, 0.42, 0.58], fogD: [80, 760] };
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.7, sun: [-0.46, 0.66, 0.58], lit: "#8e98d2", shade: "#2a357f", cast: "#3a4591", fogD: [30, 420], fog: "#313c8c", sunShadow: 0 };
/** the wind is easier to see before a deep blue sky */
export const ANGIN: Look = { ...SIANG, fogD: [120, 1000] };

type Tree = { p: V3; h: number; k?: number };
const tebar = (r: () => number, n: number, box: [number, number, number, number], h: [number, number], ok: (x: number, z: number) => boolean, gap: number): Tree[] => { const L: Tree[] = []; for (let i = 0; i < n * 60 && L.length < n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z) && L.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > gap)) L.push({ p: [x, 0, z], h: mix(h[0], h[1], r()), k: r() }); } return L; };
const KEBUN: NonNullable<Parameters<typeof city>[1]>["kinds"] = [["mango", "palm", "banana", "fig"], ["mango_far", "palm_far", "banana_far", "fig_far"]];
const AWAN: [number, number, number, number, number][] = [[-150, 96, -420, 170, 1], [120, 120, -460, 210, 2], [330, 100, -260, 180, 4], [-360, 98, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 104, 110, 190, 2]];

// ---------- the village with the workshop ----------
/** the workshop: its open front is at z = BENGKEL + 0.45; the plane stands in it on two trestles at HANGAR */
export const BENGKEL = -5.2, HANGAR: V3 = [0, 0.22, -5.75], TIANG: V3[] = [[0.85, 0, -1.35], [5.05, 0, -1.5]], TALI = 1.86;
const GX = -6, GZ = 12.5;
/** takes what the town put up (a piece of fence) out of the yard: every triangle over the ground in the box x0, x1, z0, z1 */
const bersih = (kota: THREE.Object3D, [x0, x1, z0, z1]: number[]) => { kota.updateMatrixWorld(true); kota.traverse((o) => { const m = o as THREE.Mesh, p = m.geometry?.attributes.position as THREE.BufferAttribute | undefined, ix = m.geometry?.index; if (!m.isMesh || !p || (m as THREE.InstancedMesh).isInstancedMesh) return; const keep: number[] = [], v = new THREE.Vector3(), n = ix ? ix.count : p.count, at_ = (i: number) => (ix ? ix.getX(i) : i); for (let i = 0; i < n; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, at_(i + k)).applyMatrix4(m.matrixWorld); x += v.x / 3; y += v.y / 3; z += v.z / 3; } if (!(y > 0.12 && y < 2 && x > x0 && x < x1 && z > z0 && z < z1)) keep.push(at_(i), at_(i + 1), at_(i + 2)); } if (keep.length === n) return; m.geometry = m.geometry.clone(); m.geometry.setIndex(keep); }); };
export const desa = () => {
  const g = new THREE.Group(), r = rng(57), kota = city("kampung", { size: 0.7, hills: 16, thick: 2.4, reach: 32, kinds: KEBUN, clear: [[-GX, -GZ, 10], [-GX, -GZ - 7, 9], [-3, -20, 7], [10, -25, 6]] }), taken = (x: number, z: number) => kota.taken(x - GX, z - GZ), gudang = (x: number, z: number, d = 0) => Math.abs(x) < 5.1 + d && z < BENGKEL + 0.8 + d && z > BENGKEL - 5 - d; kota.position.set(GX, 0, GZ); bersih(kota, [-4.6, 4.6, -4.7, 3.5]); g.add(skyDome(), kota); clouds(g, AWAN);
  const luas = (x: number, z: number, d: number) => !gudang(x, z, d + 0.6) && !taken(x, z) && ![0, 1, 2, 3, 4, 5, 6, 7].some((i) => taken(x + d * Math.cos((i * PI) / 4), z + d * Math.sin((i * PI) / 4)));
  const A = tebar(r, 26, [-16, 16, -26, -4], [4.2, 7.4], (x, z) => (Math.abs(x) > 6.6 || z < -12) && luas(x, z, 0.8), 2.3), B = tebar(r, 30, [-27, 27, -28, 24], [4, 7.4], (x, z) => Math.hypot(x, z + 1) > 12.5 && luas(x, z, 0.8) && A.every((q) => Math.hypot(q.p[0] - x, q.p[2] - z) > 2.3), 3), C = tebar(r, 54, [-15, 15, -19, 12], [0.6, 1.4], (x, z) => !(Math.abs(x) < 6.9 && z > -5) && luas(x, z, 0.3), 1.05);
  g.add(grove(["palm", "mango", "banana", "fig"], A, 61), grove(KEBUN![1], B, 62), grove(["monstera", "fern", "hazel_far"], C, 63), meadow({ preset: "toonMeadow", at: [0, -1], r: 17, h: 0.17, seed: 8, thick: 1.3, bare: (x, z) => taken(x, z) || gudang(x, z) || Math.hypot(x / 2.2, (z + 0.4) / 4) < 0.55 }));
  g.add(put(model("pesawat_bengkel", M), [0, 0, BENGKEL]), contact(0, BENGKEL - 1.9, 5.2, 0.075, 0.25, 0.5), litter(-4.4, 4.4, -9, -5, 0.07, { per: 0.8, seed: 5, paint: "wood" }));
  // what stands about in a workshop
  for (const [n, x, z, a, k, y] of [["crate", -4.0, -4.5, 0.2, 1, 0.06], ["crate", -4.05, -4.5, -0.2, 0.8, 0.61], ["barrel", 4.2, -4.7, 0, 0.9, 0.06], ["work_stool", -2.7, -4.4, 0.4, 1, 0.06], ["work_table", -3.2, -8.3, 0, 1, 0.06]] as const) { const m = put(model(n, M), [x, y, z], a); m.scale.setScalar(k); g.add(m); }
  // the lamp under its roof
  const L = shine(put(model("ngepet_lampu", M), [0.2, 2.95, -4.65]), { color: "#ffd38a", strength: 1, reach: 6.5, at: [0, -0.16, 0] }), H = halo("#ffcf7a", 1, 0.55); H.position.set(0.2, 2.8, -4.6); g.add(L, H);
  g.userData.taken = taken;
  g.userData.at = (t: number, q: { lampu?: number } = {}): Glow[] => { const k = (q.lampu ?? 0) * (0.96 + 0.04 * Math.sin(9 * t + Math.sin(23 * t))); L.userData.lampK = k; H.visible = k > 0.02; H.scale.setScalar(Math.max(0.01, k)); return []; };
  return g;
};

// ---------- the beach ----------
/** the sea; the wall across the end of the runway: its middle line, where it ends on the side of the sea; the wall along the village */
export const LAUT = -0.62, TEMBOK = 9, UJUNG = 3.2, TALUD = -10.5;
const bay = noise({ seed: 12, freq: 0.012, octaves: 3 }), bump = noise({ seed: 41, freq: 0.5, octaves: 3 }), bukit = noise({ seed: 9, freq: 0.006, octaves: 4 }), garis = (z: number) => 11 + 5 * bay(z, 3) + 0.0009 * z * z * sm(60, 400, Math.abs(z));
/** the height of the ground */
export const tanah = (x: number, z: number) => { const d = x - garis(z), land = -0.05 + (x < -140 ? (26 + 40 * (0.5 + 0.5 * bukit(x, z))) * sm(-140, -420, x) : 0), sand = -0.05 + 0.035 * bump(x, z) * sm(3.2, 6, Math.abs(x)) * (x > TALUD ? 1 : 0); return x < TALUD ? land : d < -8 ? sand : d < 0 ? mix(sand, LAUT, sm(-8, 0, d)) : Math.max(-6, LAUT - 0.12 * d); };
/** the town of worldgen without the houses that would stand in the water or on the sand: a whole house goes, never half of one. ok(x, z) in its own metres */
export const potong = (g: THREE.Object3D, ok: (x: number, z: number) => boolean, S: number) => {
  const CELL = 0.8, tinggi = new Set<string>(), key = (x: number, z: number) => Math.round(x / CELL) + "," + Math.round(z / CELL), T: { m: THREE.Mesh; p: THREE.BufferAttribute }[] = [];
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) T.push({ m, p: m.geometry.attributes.position as THREE.BufferAttribute }); });
  const mid = (p: THREE.BufferAttribute, i: number) => [(p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3];
  /** every cell a triangle lies over: a roof is made of few and large ones */
  const sel = (p: THREE.BufferAttribute, i: number) => { const L: string[] = [], n = Math.min(12, Math.max(1, Math.ceil(Math.max(Math.hypot(p.getX(i) - p.getX(i + 1), p.getZ(i) - p.getZ(i + 1)), Math.hypot(p.getX(i) - p.getX(i + 2), p.getZ(i) - p.getZ(i + 2)), Math.hypot(p.getX(i + 1) - p.getX(i + 2), p.getZ(i + 1) - p.getZ(i + 2))) / CELL))); for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const u = a / n, v = b / n, w = 1 - u - v; L.push(key(p.getX(i) * w + p.getX(i + 1) * u + p.getX(i + 2) * v, p.getZ(i) * w + p.getZ(i + 1) * u + p.getZ(i + 2) * v)); } return L; };
  for (const { p } of T) for (let i = 0; i < p.count; i += 3) { const [, y] = mid(p, i); if (y > 0.55) for (const k of sel(p, i)) tinggi.add(k); }
  const buang = new Set<string>(), Q = [...tinggi].filter((k) => { const [a, b] = k.split(",").map((v) => +v * CELL * S); return !ok(a, b); }); Q.forEach((k) => buang.add(k));
  while (Q.length) { const [a, b] = Q.pop()!.split(",").map(Number); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = a + i + "," + (b + j); if (tinggi.has(k) && !buang.has(k)) { buang.add(k); Q.push(k); } } }
  for (const { m, p } of T) { const keep: number[] = []; for (let i = 0; i < p.count; i += 3) { const [x, y, z] = mid(p, i); if (ok(x * S, z * S) && !(y > 0.55 ? sel(p, i).some((k) => buang.has(k)) : buang.has(key(x, z)))) keep.push(i, i + 1, i + 2); } if (keep.length === p.count) continue; const q = m.geometry.clone(); q.setIndex(keep); m.geometry = q; if (!keep.length) m.visible = false; }
};
export const KX = -45, KZ = -22;
export const pantai = () => {
  const g = new THREE.Group(), r = rng(21); g.add(skyDome(), toonSea(LAUT)); clouds(g, AWAN);
  const X = lines(0, 16, 0.8, 1.13).filter((x) => Math.abs(x) < 900), Z = lines(-12, 34, 1.2, 1.12).filter((z) => Math.abs(z) < 900), basah = tint("#c9a873"), pasir = tint("#f3dca6"), kering = tint("#ead09a");
  g.add(floor(sheet(X.filter((x) => x > TALUD - 1), Z, tanah), (x, y, z) => pasir.clone().lerp(kering, 0.5 + 0.5 * bump(x * 0.2, z * 0.2)).lerp(basah, sm(LAUT + 0.24, LAUT + 0.02, y)), "earth", 0.75));
  // behind the wall: grass, the village, its gardens
  const XL = [...X.filter((x) => x < TALUD), TALUD]; g.add(turf(sheet(XL, Z, tanah), "lawn", [-18, -8], 26));
  const S = 0.7, kota = city("kampung", { size: S, thick: 0, flowers: 0, trees: false, hills: 0 }), isi = kota.children[0]; isi.remove(isi.children[1]); potong(isi.children[0], (x) => x + KX < TALUD - 5.5, S); kota.position.set(KX, 0, KZ); g.add(kota);
  const rumah = (x: number, z: number) => x < TALUD - 3 && kota.taken(x - KX, z - KZ);
  // the wall along the village, the wall across the runway
  const W: THREE.Matrix4[] = []; for (let z = -118; z < 90; z += 3) W.push(at([TALUD, -0.12, z], PI / 2)); for (let x = TALUD + 1.8; x < UJUNG - 1.4; x += 3) W.push(at([x, -0.1, TEMBOK])); g.add(all("pesawat_talud", W, 1.9), contact(-3.4, TEMBOK, 7.4, 0.0, 0.3, 0.1));
  // palms and trees
  const bebas = (x: number, z: number) => x < TALUD - 1.6 && !rumah(x, z), lega = (x: number, z: number) => bebas(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => !rumah(x + 3 * Math.cos((i * PI) / 4), z + 3 * Math.sin((i * PI) / 4)));
  g.add(grove(["palm"], [...Array(30)].map((_, i) => ({ p: [TALUD - 1.9 - 1.8 * r(), -0.1, -112 + 6.6 * i + 2 * r()] as V3, h: 5.6 + 2.6 * r(), k: r() })).filter((q) => bebas(q.p[0], q.p[2])), 31), woods(["mango", "banana", "palm", "fig"], 44, 32, [-46, -13, -70, 34], (x, z) => tanah(x, z), 4.4, lega), woods(["mango_far", "palm_far", "fig_far", "banana_far"], 420, 33, [-230, -15, -230, 200], (x, z) => tanah(x, z), 6.4, (x, z) => lega(x, z) && (x < -84 || z > 40 || z < -92 || Math.sin(x * 0.31) * Math.sin(z * 0.27) > 0.72)), woods(["palm_far", "mango_far"], 260, 34, [-120, 2, 60, 420], (x, z) => tanah(x, z), 8, (x, z) => x < garis(z) - 9 && !rumah(x, z)), woods(["palm_far", "mango_far"], 260, 35, [-120, 8, -520, -120], (x, z) => tanah(x, z), 8, (x, z) => x < garis(z) - 9 && !rumah(x, z)));
  g.add(meadow({ preset: "lawn", at: [-17, -2], r: 15, h: 0.24, seed: 14, thick: 1.4, height: (x, z) => tanah(x, z), bare: (x, z) => x > TALUD - 0.4 || rumah(x, z) }));
  // boats: two on the sand, some on the water
  const darat = ([[9.4, -13, 0.5], [9.9, -19.5, 0.36], [7.9, 21, 2.7]] as const).map(([x, z, a]) => { const m = put(model("perahu", M), [x, tanah(x, z) + 0.16, z], a); m.rotation.z = 0.12; m.scale.setScalar(0.62); g.add(m, contact(x, z, 1.5, tanah(x, z) + 0.05, 0.35, 0.7)); return m; }), air = ([["perahu", 30, -34, 0.9, 1], ["perahu", 52, -70, -0.7, 1], ["fishing_boat", 74, -52, 2.4, 1], ["perahu", 40, 20, 1.6, 1], ["perahu", 120, -150, 0.3, 1.1], ["fishing_boat", 150, -90, 1.2, 1.2], ["perahu", 34, -96, 1.9, 1]] as const).map(([n, x, z, a, k]) => { const m = put(model(n, FAR), [x, LAUT, z], a); m.scale.setScalar(k); g.add(m); return m; }); void darat;
  g.userData.at = (t: number): Glow[] => { air.forEach((m, i) => { m.position.y = LAUT + 0.09 * Math.sin(t * 1.1 + i); m.rotation.z = 0.03 * Math.sin(t * 0.9 + 2 * i); }); return []; };
  return g;
};
export { benda };
