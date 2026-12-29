// Duel Candi · THE YARD of a temple in the rain, closed on every side. Metres, y up. The two fight along the x axis; the great tower stands behind them (−z), another at the end of the axis (+x), where the first picture looks. Temple, guardians and stones from Sculta, trees from ProcThreeTree, grass from worldgen, hills from FastNoiseLite.
import * as THREE from "three";
import { NIGHT, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { plants } from "../../kit/toon/plants";
import { blooms, grass, meadow, turf } from "../../kit/toon/grass";
import { hills } from "../../kit/toon/terrain";
import { put } from "../../kit/toon/player";
import { rng } from "../../kit/toon/tex";
import { skyDome } from "../../kit/toon/world";
import { wet } from "../../kit/toon/wet";
import { clouds, lines, sheet, woods } from "../krakatau/sets";
import { torch } from "../keris/things";

const M = { px: 2.2, line: 1.1, angle: 36 }, FAR = { px: 1.6, line: 0.7, angle: 40 }, PI = Math.PI;
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.6, sun: [-0.42, 0.62, 0.62], lit: "#8f99d6", shade: "#28337e", cast: "#38438f", fogD: [22, 210], fog: "#2f3a80", sunShadow: 0.25 };
/** the moment of a flash of lightning */
export const KILAT: Look = { ...MALAM, lit: "#e6e9ff", shade: "#6a74c4", cast: "#7f88d2", fog: "#7a84d6", sky: [[0, "#aab2f2"], [0.2, "#7f88dc"], [0.5, "#5a62be"], [1, "#3a409a"]] };
/** the paved yard: half its width and depth, its middle */
export const LX = 13, LZ = 8.5, ZM = -0.5;
export const TUMPUK: V3 = [-4.25, 0, -0.35];
const ring = hills({ flat: 46, rise: 150, h: 30, freq: 0.008, seed: 11 }), y = (x: number, z: number) => { const d = Math.max(Math.abs(x) - LX, Math.abs(z - ZM) - LZ, 0); return -0.09 + 0.05 * Math.min(1, d) + ring(x, z); };
const KECIL: [number, number, number, number][] = [[8.6, -13.2, -0.35, 1], [-12.6, -12.6, 0.5, 1.05], [17.6, 5.4, -1.35, 1], [18.2, -13.6, -1.0, 0.95], [-18.4, -4.6, 1.3, 1.05], [-17.4, 7.2, 1.8, 1], [6.5, 14.6, 3.0, 1.05], [-7.4, 15.2, 3.3, 1]], BESAR: [number, number, number][] = [[-1.6, -21, 0.04], [30.5, -4.2, -1.5], [-31, -14, 1.1], [16, -36, -0.4]], PUING: [number, number, number, number][] = [[4.6, -9.9, 0.5, 0.8], [-7.6, -10.1, 2.2, 0.85], [14.3, -6.6, 1.2, 0.9], [-14.6, 1.4, 0.2, 0.85], [14.6, 9.0, 2.6, 0.8], [-13.2, 9.9, 0.7, 0.9], [1.2, 10.6, 2.0, 0.8]];
const OBOR: V3[] = [[-4.4, 0, -7.6], [2.0, 0, -7.6], [10.8, 0, -4.2], [10.8, 0, 3.0], [-10.8, 0, -4.4], [-10.6, 0, 4.4]];
/** the yard; siang = by day, ten years of days: dry, white clouds, dead leaves on the stones, no fire on the torches */
export const halaman = (siang = false) => {
  const g = new THREE.Group(), r = rng(5); g.add(skyDome()); clouds(g, [[-120, 70, -330, 190, 1], [90, 92, -360, 230, 2], [330, 84, -120, 200, 4], [-330, 80, -60, 190, 5], [-200, 90, 270, 220, 3], [170, 96, 300, 230, 1]]); if (!siang) { const badai = toon({ color: "#f7f9ff", fog: 0.1, glow: 0.12, side: THREE.DoubleSide }); badai.uniforms.uColor.value.set(0.42, 0.46, 0.77); g.children.slice(1).forEach((c) => c.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).material = badai; })); } // clouds of a storm, in their own paint: the kit's is shared with the clouds by day
  if (siang) g.children.slice(1).forEach((c) => c.traverse((m) => { m.receiveShadow = false; m.castShadow = false; })); // the clouds by day: no ripples of a shadow on them
  const X = lines(0, 20, 1.1, 1.13).filter((x) => Math.abs(x) < 640), Z = lines(ZM, 16, 1.1, 1.13).filter((z) => Math.abs(z) < 640), dalam = (x: number, z: number, m = 0) => Math.abs(x) < LX + m && Math.abs(z - ZM) < LZ + m;
  g.add(turf(sheet(X, Z, y), "lawn", [0, 0], 20));
  // the floor of the yard: cut stones, a raised rim, water that stands on it
  const lantai = mesh(new THREE.BoxGeometry(2 * LX, 0.5, 2 * LZ), toon({ color: siang ? "#c9bda8" : "#8a8ca4", coat: "stone", coatK: 1.1, cobble: 0.62 }), [0, -0.25, ZM]); lantai.castShadow = false; g.add(lantai);
  const rim = toon({ color: "#9a98a8", coat: "stone", coatK: 1.3, flat: true }); for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 2 * LZ + 1), rim, [s * (LX + 0.2), 0, ZM]), mesh(new THREE.BoxGeometry(2 * LX + 0.9, 0.3, 0.5), rim, [0, 0, ZM + s * (LZ + 0.2)]));
  const air = wet(new THREE.PlaneGeometry(2 * LX - 0.2, 2 * LZ - 0.2), 0.02); air.position.z = ZM; if (!siang) g.add(air);
  const berdiri = (n: string, x: number, z: number, a: number, k = 1, o: typeof M & { hide?: string[] } = M) => { const m = put(model(n, o), [x, y(x, z) - 0.05, z], a); m.scale.setScalar(k); g.add(m); };
  BESAR.forEach(([x, z, a], i) => berdiri("candi_tower", x, z, a, i > 1 ? 1.05 : 1, { ...(i > 1 ? FAR : M), hide: ["moss"] })); KECIL.forEach(([x, z, a, k]) => berdiri("candi_small", x, z, a, k)); PUING.forEach(([x, z, a, k]) => berdiri("candi_heap", x, z, a, k)); berdiri("dwarapala", -4.6, -10.2, 0.12, 1.05); berdiri("dwarapala", 1.5, -10.2, -0.12, 1.05); berdiri("dwarapala", 15.6, -2.4, -1.45, 1);
  const bebas = (x: number, z: number) => !dalam(x, z, 2.2) && BESAR.every(([a, b]) => Math.hypot(a - x, b - z) > 9.5) && KECIL.every(([a, b]) => Math.hypot(a - x, b - z) > 3.6) && !(Math.abs(x + 1.6) < 6 && z < 0 && z > -21) && !(Math.abs(z + 1) < 4 && x > 12 && x < 28);
  g.add(meadow({ preset: "lawn", at: [0, ZM], r: 24, h: 0.32, thick: 1.5, height: y, bare: (x, z) => dalam(x, z, 0.55), seed: 4 }), blooms({ preset: "lawn", at: [0, ZM], r: 20, height: y, bare: (x, z) => dalam(x, z, 0.7), seed: 5 }));
  const kaki = [...KECIL.map(([x, z]) => [x, z, 2.5]), ...PUING.map(([x, z]) => [x, z, 1.6]), [-4.6, -10.2, 1], [1.5, -10.2, 1]]; g.add(plants(["fern", "monstera", "hazel"], 90, 23, (i) => { const [x, z, d] = kaki[i % kaki.length], a = 2 * PI * r(), e = d * (1.05 + 0.5 * r()), X1 = x + e * Math.cos(a), Z1 = z + e * Math.sin(a); return { p: [X1, dalam(X1, Z1, 0.5) ? -9 : y(X1, Z1), Z1], h: 0.6 + 0.6 * r(), k: 0.35 + 0.4 * r() }; }), grass(420, 21, (i, q) => { const [x, z, d] = kaki[i % kaki.length], a = 2 * PI * q(), e = d * (0.85 + 0.5 * q()), X1 = x + e * Math.cos(a), Z1 = z + e * Math.sin(a); return { p: [X1, dalam(X1, Z1, 0.4) ? -9 : y(X1, Z1), Z1], h: 0.4 + 0.4 * q() }; }, "lawn"));
  g.add(woods(["fig", "palm", "banana", "mango"], 74, 6, [-34, 38, -34, 30], y, 7.2, bebas), woods(["fig_far", "mango_far", "palm_far", "banana_far"], 640, 7, [-150, 150, -150, 140], y, 10, (x, z) => bebas(x, z) && Math.hypot(x, z) > 30));
  const T = OBOR.map((p, i) => { const m = put(torch(2.0, i + 2), p); if (siang) m.children.slice(1).forEach((c) => { c.visible = false; }); g.add(m, contact(p[0], p[2], 0.24, 0.03)); return m; });
  if (!siang) { const s = model("sapu_lidi", { px: 2, line: 0.9, angle: 40 }); s.position.set(-1.5, 0.07, 1.55); s.rotation.set(0, 0.25, PI / 2); g.add(s); } // the broom, forgotten on the stones
  g.userData.at = (t: number): Glow[] => { if (siang) return []; T.forEach((m, i) => m.at(t + i)); air.at(t, 1, 1, 0.13); return []; }; return g;
};
