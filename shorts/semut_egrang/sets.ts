// Semut Egrang · ONE WORLD: a camp in a North African desert, closed on every side by dunes and tables of rock. Metres, y up; the lens mostly looks at −Z. From left to right along X: the food (0), the work table (4), the nest (10), the 15 m stake, the taxi (19.5, behind), the pigsty (19).
// Ground and rock wear Material Maker paints, palms and bushes are ProcThreeTree, the taxi is threejs-worldgen, everything else Sculta.
import * as THREE from "three";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { grass } from "../../kit/toon/grass";
import { drive, model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { hills, land, mesa, rock } from "../../kit/toon/terrain";
import { rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { PI, PX, benda, mix } from "./things";

export const TERIK: Look = { ...DAY, sun: [-0.5, 0.72, 0.52], shade: "#94809a", cast: "#d09a80", fog: "#f3dcc0", fogD: [60, 420] };
export const MAKANAN: V3 = [0, 0, 0.25], MEJA: V3 = [4, 0, 5], ATAS = 0.72, SARANG: V3 = [10, 0, -1.6], /** the line the ants run on */ LINTASAN = 0.25, /** before the door */ PINTU: V3 = [10, 0, -0.1], REMAH: V3 = [10.2, 0, 6.2], TAKSI: V3 = [19.6, 0, -4.6], KANDANG: V3 = [19.6, 0, 2.2], /** the race of the two ants: from z0 to the sign and past it */ LOMBA = { x: [15.8, 16.85] as [number, number], z0: -4.6, rumah: -0.6, lewat: 1.4 };
const RED = { color: "#d98a5a", shade: "#94504a" };
const bukit = hills({ seed: 11, at: [10, 1], flat: 21, rise: 60, h: 7.5 });
export const tanah = (x: number, z: number) => bukit(x, z);
/** nothing is planted here: x, z, radius */
const LEGA: [number, number, number][] = [[0, 1, 3.4], [4, 5, 4.2], [7, 1.5, 4], [10, 2, 5], [10, 6.6, 4], [14.5, 0, 4.5], [15, -4, 2.6], [19.5, -3, 4.6], [19, 2.4, 3.6], [15.5, 3, 4], [3.4, 0, 3], [22.2, 2, 2.4], [16.3, -3, 2.4]];
const bebas = (x: number, z: number, m = 0) => !LEGA.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m);

export const dunia = () => {
  const g = new THREE.Group(), r = rng(17), M = PX;
  g.add(skyDome(), land({ paint: "desert", color: "#ffdba8", shade: "#b57a62", height: tanah, size: 620, cells: 170 }));
  ([[-90, 62, -190, 60], [80, 80, -210, 76], [20, 50, -240, 46], [-160, 70, 60, 60], [170, 64, 40, 58], [40, 76, 210, 70], [-60, 60, 200, 52]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => g.add(cloud([x, y, z], w, i + 2)));
  ([[-54, -120, 26, 34, 1], [48, -150, 30, 27, 4], [108, -92, 24, 38, 7], [-112, -52, 24, 30, 9], [8, -190, 40, 22, 3], [120, 40, 26, 30, 5], [-100, 70, 24, 28, 6], [60, 130, 30, 32, 8], [-20, 140, 26, 26, 2]] as [number, number, number, number, number][]).forEach(([x, z, w, h, s]) => g.add(mesa([x, -1, z], w, h, s, RED)));
  // rocks, big ones on the dunes, small ones near
  for (let i = 0; i < 70; i++) { const x = mix(-26, 46, r()), z = mix(-26, 22, r()), k = 0.12 + 0.75 * r() ** 3; if (!bebas(x, z, k)) continue; g.add(rock([x, tanah(x, z) + 0.12 * k, z], [1.3 * k, 0.8 * k, k], i + 2, RED), contact(x, z, 1.3 * k, 0.012)); }
  // the oasis behind, single palms round the camp, thorn bushes, dry grass
  const tempat = (n: number, x0: number, x1: number, z0: number, z1: number, m = 0) => { const L: V3[] = []; for (let i = 0; L.length < n && i < 60 * n; i++) { const x = mix(x0, x1, r()), z = mix(z0, z1, r()); if (bebas(x, z, m)) L.push([x, tanah(x, z) - 0.05, z]); } return L; };
  const oasis = tempat(26, -6, 34, -26, -13, 1), jauh = [...tempat(30, -40, 70, -48, -26), ...tempat(24, -40, 60, 16, 44)], dekat: V3[] = [[-3.4, 0, -4.6], [6.4, 0, -5.4], [12.7, 0, -7.6], [23.8, 0, -1.4], [-3.9, 0, 4.6]], semak = [...tempat(70, -14, 34, -22, 14, 0.6)];
  const pohon = (L: V3[], a: number, b: number) => (i: number, q: () => number) => ({ p: L[i], h: a + (b - a) * q(), k: 0.3 + 0.5 * q(), lean: 0.12 * (q() - 0.5) });
  g.add(plants(["palm"], oasis.length, 3, pohon(oasis, 4.5, 8)), plants(["palm_far"], jauh.length, 4, pohon(jauh, 5, 9)), plants(["palm"], dekat.length, 5, pohon(dekat, 3.6, 5.4)), plants(["hazel_far", "hawthorn_far"], semak.length, 8, pohon(semak, 0.4, 1.1), { dark: "#6f7f3e", light: "#c3c566" }));
  dekat.forEach(([x, , z]) => g.add(contact(x, z, 0.7, 0.012)));
  const RUMPUN = tempat(150, -12, 34, -18, 15, -1.4); g.add(grass(3600, 14, (i, q) => { const c = RUMPUN[i % RUMPUN.length], a = 6.28 * q(), d = 0.34 * Math.sqrt(q()), x = c[0] + d * Math.cos(a), z = c[2] + d * Math.sin(a); return { p: [x, tanah(x, z) - 0.02, z], h: 0.16 + 0.34 * q() * (1.3 - d) }; }, "goldenSavanna"));
  // the camp: a sail with crates under it, two tents
  const kemah = (x: number, z: number, a: number, k: number, warna: string) => g.add(Object.assign(put(model("army_tent", { ...M, mats: { tent_blue: toon({ color: warna, coat: "cloth", side: THREE.DoubleSide }) } }), [x, 0, z], a)), contact(x, z, 2.0 * k, 0.012));
  kemah(1.2, -5.2, 0.35, 1, "#d8562f"); kemah(16.2, -8.0, -0.15, 1, "#2f8fa0");
  g.add(put(benda("terpal"), [4.4, 0, -4.4], 0.06), contact(4.4, -4.4, 2.2, 0.012, 0.3)); for (const [x, z, a, k] of [[3.5, -4.6, 0.2, 1], [4.6, -4.9, -0.1, 1.1], [3.7, -4.55, 0.5, 0.8]] as const) g.add(put(model("crate", M), [x, k === 0.8 ? 0.56 : 0, z], a)); g.add(put(model("oil_lantern", M), [4.7, 0.62, -4.9], 0.3), put(model("rope_coil", M), [5.7, 0, -3.9], 0.4));
  // the work table, the food, the stakes with the metres, the nest with its open door
  g.add(put(model("work_table", M), MEJA), contact(MEJA[0], MEJA[2], 1.15, 0.012, 0.4)); g.add(put(benda("biskuit", 1.25), [MAKANAN[0] - 0.62, 0, MAKANAN[2] - 0.35], 0.5), contact(MAKANAN[0] - 0.62, MAKANAN[2] - 0.35, 0.5, 0.012), put(benda("biskuit", 0.8), [REMAH[0] + 0.2, 0, REMAH[2] - 0.05], -0.5), contact(REMAH[0] + 0.2, REMAH[2], 0.34, 0.012));
  for (let m = 0; m <= 15; m++) { if (m === 10) continue; g.add(m % 5 ? put(benda("bendera"), [m, 0, LINTASAN - 0.75], 0) : put(benda(`patok_${m}`), [m, 0, LINTASAN - 0.85], 0), contact(m, LINTASAN - 0.75, m % 5 ? 0.1 : 0.2, 0.012)); }
  const pasir = toon({ color: "#e9b877", shade: "#a86a4e", coat: "earth", coatK: 0.8, relief: 0.9 }), gundukan = (n: string) => model(n, { ...M, mats: { sand_mound: pasir } });
  g.add(put(gundukan("semut_sarang"), SARANG), contact(SARANG[0], SARANG[2], 1.45, 0.012), put(benda("pintu"), [SARANG[0] + 0.32, 0.02, SARANG[2] + 0.95], -1.15), put(benda("patok_10"), [SARANG[0] + 0.12, 0.82, SARANG[2] - 0.35], 0));
  // the race: a rope of flags across both lanes, and the sign
  g.add(put(benda("rumah"), [LOMBA.x[0] - 0.6, 0, LOMBA.rumah - 0.25], 0.12), contact(LOMBA.x[0] - 0.6, LOMBA.rumah - 0.25, 0.22, 0.012));
  { const garis = mesh(new THREE.PlaneGeometry(2.2, 0.14).rotateX(-PI / 2), toon({ color: "#d8362f", flat: true }), [(LOMBA.x[0] + LOMBA.x[1]) / 2, 0.02, LOMBA.rumah]); garis.castShadow = false; garis.userData.noInk = true; g.add(garis); }
  // the taxi (threejs-worldgen), yellow, its lamp lit
  const taksi = put(model("sedan", { ...M }), TAKSI, PI / 2 - 0.12); drive(taksi, 0); taksi.traverse((o) => { const m = o as THREE.Mesh; if (/paint|body|carpaint/.test(m.userData.paint ?? "")) m.material = toon({ color: "#ffc62e", shade: "#c07a1c", coat: "paint", coatK: 0.12, relief: 0.04, spec: 0.8 }); }); const lampu = put(benda("taksi", 1, { ...M, mats: { paper: toon({ color: "#fff6d2", glow: 0.75 }) } }), [TAKSI[0] - 0.1, 1.44, TAKSI[2]], -0.12); g.add(taksi, lampu, contact(TAKSI[0], TAKSI[2], 2.3, 0.012, 0.5, 0.55));
  // the pigsty: a hut, a rough fence open to the left, mud, a trough
  const [kx, , kz] = KANDANG, lumpur = mesh(new THREE.CircleGeometry(1, 56).rotateX(-PI / 2), toon({ color: "#8a5a3e", shade: "#5a3630", coat: "earth", coatK: 0.35, relief: 0.25, spec: 0.7 }), [kx, 0.02, kz]); lumpur.scale.set(1.75, 1, 1.35); lumpur.castShadow = false; lumpur.userData.noInk = true;
  g.add(lumpur, put(model("pig_sty", M), [kx + 2.75, 0, kz - 0.9], -0.55), contact(kx + 2.75, kz - 0.9, 1.8, 0.012), put(model("pig_trough", M), [kx + 0.7, 0, kz - 1.25], 0.05));
  for (const [x, z, a] of [[-1.25, -1.75, 0], [0.05, -1.8, 0.03], [1.3, -1.75, -0.03], [1.95, 1.45, PI / 2 + 0.3], [0.8, 1.82, -0.04]] as const) g.add(put(benda("pagar"), [kx + x, 0, kz + z], a), contact(kx + x, kz + z, 0.62, 0.012, 0.3, 0.3));
  return Object.assign(g, { userData: { at: () => [] } });
};
