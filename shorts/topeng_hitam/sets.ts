// Topeng Hitam · ONE NIGHT WORLD, closed on every side, 60 m long along x: the burnt land (x > 6), the river with the bridge (−6..6), the village (−8..−27), the rice field (x < −27). Metres, y up; the fight runs along z = 0.
// What breaks (bridge, two houses, tower, fence, hut) is not here but in hancur.ts. Houses from Sculta, plants from ProcThreeTree, grass from worldgen, ground and hills from FastNoiseLite.
import * as THREE from "three";
import { NIGHT, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { fire, halo } from "../../kit/toon/fx";
import { plants } from "../../kit/toon/plants";
import { meadow } from "../../kit/toon/grass";
import { hills } from "../../kit/toon/terrain";
import { put } from "../../kit/toon/player";
import { rng } from "../../kit/toon/tex";
import { skyDome, toonSea } from "../../kit/toon/world";
import { wet } from "../../kit/toon/wet";
import { clouds, floor, lines, sheet, woods } from "../krakatau/sets";
import { GUBUK, MENARA, RUMAH } from "./hancur";

const M = { px: 2, line: 1, angle: 38 }, PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
/** a night lit by a burning village: violet shade, a warm cast */
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.6, sun: [-0.42, 0.62, 0.62], lit: "#a79bd8", shade: "#3a3078", cast: "#5a3f86", fogD: [26, 190], fog: "#5a3566", sunShadow: 0.25, sky: [[0, "#f08a4a"], [0.09, "#c4557a"], [0.24, "#6a3f92"], [0.55, "#33307a"], [1, "#1b1d55"]] };
export const KILAT: Look = { ...MALAM, lit: "#efe8ff", shade: "#7a6cc8", cast: "#9184d6", fog: "#9a80d2", sky: [[0, "#ffd0b0"], [0.12, "#d7a4e6"], [0.4, "#8a7ce0"], [1, "#4a48a6"]] };
export const SUNGAI = -4.3, LEBAR = 6.3, SAWAH = -27.6;
const ring = hills({ flat: 52, rise: 150, h: 34, freq: 0.008, seed: 21 }), kelok = (z: number) => 3.4 * Math.sin(z / 21) * sm(9, 30, Math.abs(z));
const jarakSungai = (x: number, z: number) => Math.abs(x - kelok(z)) - LEBAR;
export const tinggi = (x: number, z: number) => { const d = jarakSungai(x, z), s = x < SAWAH && x > SAWAH - 26 && Math.abs(z) < 15 ? -0.07 : 0, bukit = ring(x + 16, z) * sm(3, 40, d); return d < 0 ? -5.4 : d < 0.7 ? -5.4 + 5.4 * sm(0, 0.7, d) : s + bukit; };
/** the houses that stay: x, z, turn, kind, burning (0..1) */
export const RUMAH_LAIN: [number, number, number, "air_rumah" | "stilt_house", number][] = [[-9.6, -10.5, 0.12, "stilt_house", 1], [-17.4, -12.6, -0.1, "air_rumah", 0.8], [-24.6, -10.2, 0.2, "stilt_house", 1], [-13.4, -21, 0.1, "air_rumah", 0.7], [-22.5, -22, -0.2, "stilt_house", 0], [-31, -19.5, 0.35, "air_rumah", 0.9], [-9.5, 14.5, 2.9, "air_rumah", 0.8], [-17.5, 13, 3.2, "stilt_house", 1], [-25.5, 15, 3.4, "air_rumah", 0], [-55.5, -5, 1.4, "stilt_house", 0], [-55, 7, 1.7, "air_rumah", 0]];
/** the seventh village: black ruins beyond the bridge */
const RUINS: [number, number, number, number][] = [[13, -9.5, 0.4, 1], [19, 5.8, 2.2, 1.05], [24, -5.2, -0.5, 1.1], [31, 3.4, 1.2, 1], [33, -13, 0.2, 1.1], [14.5, 14, 2.6, 1]];
export const dunia = () => {
  const g = new THREE.Group(), r = rng(8); g.add(skyDome()); clouds(g, [[-140, 74, -330, 200, 1], [90, 92, -360, 240, 2], [330, 84, -120, 200, 4], [-360, 80, -60, 200, 5], [-200, 90, 270, 220, 3], [170, 96, 300, 230, 1]]); const asap = toon({ color: "#f7f9ff", fog: 0.1, glow: 0.12, side: THREE.DoubleSide }); asap.uniforms.uColor.value.set(0.52, 0.3, 0.5); g.children.slice(1).forEach((c) => c.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).material = asap; }));
  // the ground: bare earth on the way of the fight, ash beyond the river
  const X = [...new Set([...lines(-16, 34, 1.1, 1.13), -7.1, -6.95, -6.75, -6.5, -6.3, 6.3, 6.5, 6.75, 6.95, 7.1].map((v) => +v.toFixed(3)))].filter((x) => Math.abs(x) < 640).sort((a, b) => a - b), Z = lines(0, 22, 1.1, 1.13).filter((z) => Math.abs(z) < 640), tanah = new THREE.Color(), WARNA = { jalan: "#a87a5c", abu: "#6d6272", rumput: "#5c7a4e", tebing: "#8a5f52", sawah: "#6b5a48" }, cat = (h: string) => tanah.setStyle(h, THREE.LinearSRGBColorSpace);
  g.add(floor(sheet(X, Z, tinggi), (x, y, z, ny) => { const d = jarakSungai(x, z); if (d < 0.9 || ny < 0.8 && y < 0) return cat(WARNA.tebing); if (x > 6) return cat(WARNA.abu); if (x < SAWAH && x > SAWAH - 26 && Math.abs(z) < 15) return cat(WARNA.sawah); const c = new THREE.Color().setStyle(WARNA.jalan, THREE.LinearSRGBColorSpace); return c.lerp(new THREE.Color().setStyle(WARNA.rumput, THREE.LinearSRGBColorSpace), sm(4.2, 7.5, Math.abs(z) + (x < SAWAH ? 9 : 0))); }));
  const laut = toonSea(SUNGAI); g.add(laut);
  // the rice field: water that mirrors the fire, dikes, rice on both sides of the way they fight
  const air = wet(new THREE.PlaneGeometry(25.4, 29.4), 0.012); air.position.x = SAWAH - 12.9; g.add(air); const pematang = toon({ color: "#8a6a4c", coat: "earth" }); for (const z of [-15, 15, -8.2, 9.2]) g.add(mesh(new THREE.BoxGeometry(26, 0.3, 0.6), pematang, [SAWAH - 13, 0.03, z])); g.add(mesh(new THREE.BoxGeometry(0.6, 0.3, 30), pematang, [SAWAH - 26, 0.03, 0]));
  const padi = (x: number, z: number) => z < -3.1 && !(Math.hypot(x - GUBUK[0], z - GUBUK[2]) < 2.2) || z > 4.8; g.add(plants(["rice"], 1500, 31, () => { let x = 0, z = 0; for (let n = 0; n < 12; n++) { x = SAWAH - 0.6 - 24.6 * r(); z = -14.4 + 28.8 * r(); if (padi(x, z) && Math.abs(z + 8.2) > 0.5 && Math.abs(z - 9.2) > 0.5) break; } return { p: [x, -0.05, z] as V3, h: 0.62 + 0.3 * r(), k: 0.3 + 0.6 * r() }; }, { cell: 9 }));
  // houses that stay, most of them burning
  const API: { f: ReturnType<typeof fire>; k: number }[] = [], bakar = (x: number, y: number, z: number, w: number, h: number, k = 1, n = 5) => { const f = fire(w, h, { n, seed: API.length + 1 }); f.position.set(x, y, z); g.add(f); API.push({ f, k }); };
  RUMAH_LAIN.forEach(([x, z, a, n, k], i) => { const y = tinggi(x, z); g.add(put(model(n, { ...M, px: Math.abs(z) > 16 ? 1.5 : 2 }), [x, y - 0.02, z], a), contact(x, z, 3.4, y + 0.02, 0.4, 2.6)); if (k > 0) { const s = z < 0 ? 1 : -1; bakar(x - 1.2, y + 3.0, z + s * 0.4, 2.4, 3.0 * k, 1, 6); bakar(x + 1.3, y + 2.7, z + s * 0.9, 1.9, 2.3 * k, 1, 5); if (i % 2 === 0) bakar(x + 0.2, y + 0.9, z + s * 2.4, 1.2, 1.4 * k); } });
  const hangus = toon({ color: "#3b3040", coat: "wood" }), arang = toon({ color: "#2b2430", coat: "wood" }); const ruin = (x: number, z: number, a: number, k: number) => { const q = new THREE.Group(), kayu = (w: number, h: number, d: number, p: V3, rz = 0, rx = 0) => q.add(mesh(new THREE.BoxGeometry(w, h, d), r() > 0.5 ? hangus : arang, p, [rx, 0, rz])); for (const u of [-2.2, 0, 2.2]) for (const v of [-1.7, 1.7]) kayu(0.22, 1.6 + 1.8 * r(), 0.22, [u, 1.1, v], 0.12 * (r() - 0.5)); kayu(4.8, 0.2, 0.2, [0, 2.3, -1.7], 0.1); kayu(4.4, 0.2, 0.2, [0.2, 1.5, 1.7], -0.35); kayu(3.4, 0.18, 0.18, [-0.6, 1.5, 0], 0.7, 0.4); kayu(3.0, 0.3, 2.4, [0.2, 0.18, 0], 0.03); q.scale.setScalar(k); g.add(put(q, [x, tinggi(x, z) - 0.05, z], a), contact(x, z, 2.8, tinggi(x, z) + 0.02, 0.45, 2.2)); }; RUINS.forEach(([x, z, a, k], i) => { ruin(x, z, a, k); if (i % 2 === 0) bakar(x, tinggi(x, z) + 0.3, z, 1.5, 1.2); });
  // the glow of what burns behind the horizon
  for (const [x, y, z, s] of [[60, 6, -40, 34], [70, 5, 26, 30], [44, 5, 60, 28], [-20, 7, -58, 32]] as [number, number, number, number][]) g.add(put(halo("#ff7a34", s, 0.42), [x, y, z]));
  const dekatRumah = (x: number, z: number, m: number) => RUMAH_LAIN.some(([a, b]) => Math.hypot(a - x, b - z) < m) || RUMAH.some((a) => Math.abs(a - x) < 4.4 && Math.abs(z) < 4) || RUINS.some(([a, b]) => Math.hypot(a - x, b - z) < m), sawah = (x: number, z: number) => x < SAWAH + 0.6 && x > SAWAH - 27 && Math.abs(z) < 16, /* nothing tall between the lens and the fight */ bebas = (x: number, z: number) => !sawah(x, z) && (z < -7.4 || z > 17 || x < SAWAH - 30) && !dekatRumah(x, z, 4.6) && jarakSungai(x, z) > 1.6 && Math.hypot(x - MENARA[0], z - MENARA[2]) > 3;
  g.add(woods(["palm", "banana", "bamboo", "mango"], 64, 6, [-60, -8, -30, 30], tinggi, 6.6, bebas), woods(["fig_far", "mango_far", "palm_far", "banana_far"], 560, 7, [-170, -9, -140, 140], tinggi, 9.5, (x, z) => bebas(x, z) && Math.hypot(x + 24, z) > 34));
  { const L: { p: V3; h: number; k: number; lean: number }[] = []; for (let i = 0; i < 900 && L.length < 120; i++) { const n = L.length < 34, x = 8.5 + (n ? 36 : 130) * r(), z = (n ? 60 : 220) * (r() - 0.5); if (Math.abs(z) > (n ? 4.4 : 8) && !dekatRumah(x, z, 3.4) && jarakSungai(x, z) > 1.5) L.push({ p: [x, tinggi(x, z) - 0.2, z], h: 4.5 + 4 * r(), k: 0.2, lean: 0.24 * (r() - 0.5) }); } g.add(plants(["gum", "oak"], L.length, 41, (i) => L[i], { leaves: false, bark: "#4a3a44" })); }
  g.add(meadow({ preset: "lawn", at: [-17, 0], r: 17, h: 0.26, thick: 1.2, height: tinggi, bare: (x, z) => Math.abs(z) < 4.6 + 0.8 * Math.sin(x) || x > -7.4 || x < SAWAH + 0.8 || dekatRumah(x, z, 2.9), seed: 4 }));
  // stones in the river and on its banks
  const batu = toon({ color: "#8d7f96", coat: "stone", coatK: 1.2 }); for (let i = 0; i < 26; i++) { const z = -26 + 52 * r(), s = 0.3 + 0.7 * r(), d = 0.3 + 1.6 * r(), q = mesh(new THREE.IcosahedronGeometry(1, 1), batu, [kelok(z) + (i % 2 ? 1 : -1) * (LEBAR - d), SUNGAI - 0.1, z], [r() * 3, r() * 3, r() * 3]); q.scale.set(s * 1.3, s * 0.8, s); if (Math.abs(z) > 2.4) g.add(q); }
  /** cermin: how much the field mirrors (0 while the fight is far from it: the mirror draws the whole night twice) */ g.userData.at = (t: number, cermin = 1): Glow[] => { API.forEach(({ f, k }) => f.at(t, k)); air.at(t, cermin, 0.25, 0.3); return []; }; return g;
};
