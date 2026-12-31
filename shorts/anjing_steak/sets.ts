// Anjing Steak · ONE WORLD: a quay on a river in old Paris, about 1900. Metres, y up; the street lies at 0, the water at AIR. The river runs along X, the near bank is z > 0, the far bank z < -SEBERANG.
// From left to right along the wall: the newspaper column (-5.2), the slope into the water (0), the post with the day (2.55), the butcher (7.9), the bushes (12), the machine (15.2); behind them the stand of the hero (8.4, 8.2).
// Houses on both banks: threejs-worldgen; trees and bushes: ProcThreeTree; walls, slope, bridges, lamps and things: Sculta.
import * as THREE from "three";
import { city } from "../../kit/toon/city";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { grass } from "../../kit/toon/grass";
import { many, model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { rng, paint } from "../../kit/toon/tex";
import { cloud, skyDome, toonSea } from "../../kit/toon/world";
import { potong } from "../pesawat_motor/sets";
import { PI, PX, benda, clamp, mix } from "./things";

const LAUT = { far: "#a9d3dc", mid: "#4aa3a4", near: "#1f7a86", stroke: "#e6f4ef", dark: "#2a7f8a" };
export const SIANG: Look = { ...DAY, sun: [-0.5, 0.7, 0.55], shade: "#8f80a0", cast: "#cfa192", sea: LAUT, fogD: [70, 480] };
export const AIR = -0.75, SEBERANG = 26, KOLOM: V3 = [-5.2, 0, 2.1], TIANG: V3 = [2.55, 0, 1.35], LAPAK: V3 = [7.9, 0, 1.75], MESIN: V3 = [15.2, 0, 2.6], TOMBOL: V3 = [MESIN[0] - 1.5, 0.33, MESIN[2] + 0.5], PODIUM: V3 = [8.4, 0, 8.2];
/** the slope: the height of its stones */
export const lereng = (z: number) => (z > 1.6 ? 0 : -0.25 * (1.6 - z));
/** the height of the ground (or of the river bed) */
export const tanah = (x: number, z: number) => (Math.abs(x) < 2 && z < 1.6 && z > -4.4 ? lereng(z) : z < 0 && z > -SEBERANG ? -2.4 : 0);
/** paving in metres: x0..x1, z0..z1 */
const lantai = (name: string, x0: number, x1: number, z0: number, z1: number, color: string, y = 0, k = name === "flagstone" ? 0.55 : 1) => {
  const t = paint(name), c = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), P = c.attributes.position, uv = c.attributes.uv;
  for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / t.size[0] / k, P.getZ(i) / t.size[1] / k);
  const m = mesh(c, toon({ map: t.map, color })); m.castShadow = false; m.userData.noInk = true; return m;
};
const at = ([x, y, z]: V3, a = 0, k: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(...k));
/** the bushes people hide behind: x, height */
export const SEMAK: [number, number][] = [[11.35, 0.92], [12.0, 1.02], [12.65, 0.96], [13.25, 1.02]], SEMAK_Z = 2.3;

export const dunia = () => {
  const g = new THREE.Group(), r = rng(23), JAUH = 900;
  g.add(skyDome(), toonSea(AIR));
  ([[-90, 62, -190, 60], [70, 80, -230, 76], [10, 54, -260, 46], [-170, 70, 60, 60], [180, 64, 40, 58], [40, 76, 220, 70], [-60, 60, 210, 52]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => g.add(cloud([x, y, z], w, i + 2)));
  // the two banks: big flags along the wall, a road behind them, earth to the horizon
  const B = "#efe0c4"; g.add(lantai("flagstone", -60, -2, 0.2, 5.6, B), lantai("flagstone", 2, 60, 0.2, 5.6, B), lantai("flagstone", -2, 2, 1.6, 5.6, B), lantai("flagstone", -60, 60, 5.6, 13, "#e3cfae"));
  g.add(lantai("dirt_road", -JAUH, JAUH, 13, JAUH, "#d9c096", -0.01), lantai("dirt_road", -JAUH, -60, 0.2, 13, "#d9c096", -0.01), lantai("dirt_road", 60, JAUH, 0.2, 13, "#d9c096", -0.01), lantai("dirt_road", -JAUH, JAUH, -JAUH, -SEBERANG, "#d9c096", 0));
  const W: THREE.Matrix4[] = []; for (let i = 0; i < 38; i++) { W.push(at([-4 - 4 * i, 0, 0]), at([4 + 4 * i, 0, 0])); } for (let i = -38; i < 38; i++) W.push(at([4 * i, 0.03, -SEBERANG])); g.add(many("anjing_talud", W.length, 2).at((i) => W[i]));
  g.add(put(benda("lereng"), [0, 0, 0]));
  // the town on both banks, the bridges that close the river
  // its main street runs along X between two closed rows of houses: one row and all behind it goes to each bank
  const isi = city("old_town", { trees: false, flowers: 0, hills: 0, px: 1.8, line: 0.9 }).children[0].children[0];
  isi.traverse((o) => { if (/^(asphalt|kerb|flagstone|concrete|marking|dirt_road)/.test(o.name)) o.visible = false; });
  for (const [sisi, z] of [[-1, -SEBERANG + 2.5], [1, 9.5]] as const) { const m = isi.clone(true); potong(m, (_x, w) => w * sisi > 6.2, 1); g.add(put(new THREE.Group().add(m), [6, 0, z])); }
  const J = many("anjing_jembatan", 2, 2), JP = [at([-46, 0, -SEBERANG / 2], 0), at([58, 0, -SEBERANG / 2], 0)]; g.add(J.at((i) => JP[i]));
  // trees in two rows, along the road and over there; round each a ring of earth
  const POHON: V3[] = []; for (let x = -40; x <= 52; x += 6.2) { if (Math.hypot(x - PODIUM[0], 11.6 - 12.4) > 4.6) POHON.push([x + 0.6 * r(), 0, 12.4 + 0.5 * r()]); } for (const x of [-17.5, -11.5, 20.5, 26.5, 32.5]) POHON.push([x, 0, 4.6]);
  const SANA: V3[] = []; for (let x = -66; x <= 78; x += 5.4) SANA.push([x + 1.2 * r(), 0, -SEBERANG - 2.6 - 0.8 * r()]);
  const pohon = (L: V3[], a: number, b: number) => (i: number, q: () => number) => ({ p: L[i], h: a + (b - a) * q(), k: 0.3 + 0.5 * q(), lean: 0.05 * (q() - 0.5) });
  g.add(plants(["maple", "oak"], POHON.length, 3, pohon(POHON, 5.2, 7)), plants(["maple_far", "oak_far"], SANA.length, 4, pohon(SANA, 5, 7.4)));
  POHON.forEach(([x, , z]) => { const m = mesh(new THREE.CircleGeometry(0.62, 40).rotateX(-PI / 2), toon({ color: "#a8784e", shade: "#6e4a3c", coat: "earth", coatK: 0.5 }), [x, 0.012, z]); m.castShadow = false; m.userData.noInk = true; g.add(m, contact(x, z, 0.8, 0.016)); });
  // the bushes, and grass at their feet and along the wall of the road
  g.add(plants(["hazel", "hawthorn"], SEMAK.length, 8, (i) => ({ p: [SEMAK[i][0], -0.04, SEMAK_Z + 0.08 * (i % 2)] as V3, h: SEMAK[i][1], k: 0.45 }), { dark: "#3f7a34", light: "#9cc84a" })); SEMAK.forEach(([x]) => g.add(contact(x, SEMAK_Z, 0.62, 0.012)));
  const PETAK: [number, number, number, number][] = [[10.9, 13.7, 1.95, 2.7], [10.1, 13.2, 3.8, 4.8], [-40, -8.5, 5.9, 6.7], [18.5, 48, 5.9, 6.7], [-9.8, -7.6, 1.2, 2.4]];
  for (const [a, b, c, d] of PETAK) { const m = mesh(new THREE.PlaneGeometry(b - a, d - c).rotateX(-PI / 2), toon({ color: "#7f9a4a", shade: "#4c6a3c", coat: "earth", coatK: 0.4 }), [(a + b) / 2, 0.014, (c + d) / 2]); m.castShadow = false; m.userData.noInk = true; g.add(m); }
  const luas = PETAK.map(([a, b, c, d]) => (b - a) * (d - c)), semua = luas.reduce((a, b) => a + b, 0); g.add(grass(9000, 14, (_i, q) => { let u = q() * semua, n = 0; while (n < luas.length - 1 && u > luas[n]) u -= luas[n++]; const [a, b, c, d] = PETAK[n]; return { p: [mix(a, b, q()), 0, mix(c, d, q())] as V3, h: 0.1 + 0.16 * q() }; }, "lawn"));
  const PAGAR: V3[] = [[-9.2, 0, 1.8], [-8.3, 0, 1.75], [11.6, 0, 4.15], [12.6, 0, 3.95], [10.7, 0, 4.45]]; g.add(plants(["hazel"], PAGAR.length, 9, (i) => ({ p: PAGAR[i], h: 0.95, k: 0.5 }), { dark: "#3f7a34", light: "#9cc84a" })); PAGAR.forEach(([x, , z]) => g.add(contact(x, z, 0.6, 0.012)));
  // things of the street
  for (const [x, z, a] of [[-7.7, 1.0, 0], [6.1, 1.0, 0], [18.0, 1.0, 0], [-12, 1.0, 0], [28, 1.0, 0], [-1.5, 10.8, 0], [15.5, 10.8, 0]] as const) g.add(put(benda("lampu"), [x, 0, z], a), contact(x, z, 0.32, 0.012));
  g.add(put(benda("kolom"), KOLOM), contact(KOLOM[0], KOLOM[2], 0.95, 0.012), put(benda("koran"), [KOLOM[0], 1.32, KOLOM[2] + 0.575]));
  g.add(put(benda("tiang"), TIANG), contact(TIANG[0], TIANG[2], 0.3, 0.012), put(benda("gerobak"), LAPAK, 0.06), contact(LAPAK[0], LAPAK[2], 1.35, 0.012, 0.4, 0.8), put(benda("mesin"), MESIN), contact(MESIN[0], MESIN[2], 1.5, 0.012, 0.45, 0.75));
  g.add(put(benda("podium"), PODIUM), contact(PODIUM[0], PODIUM[2], 1.25, 0.012), put(benda("gawang"), [PODIUM[0], 0, PODIUM[2] - 1.0]));
  for (const [x, z, a] of [[-6.6, 6.4, PI], [2.6, 10.6, PI], [21.5, 6.2, PI], [-13.5, 6.4, PI]] as const) g.add(put(model("platform_bench", PX), [x, 0, z], a), contact(x, z, 1.0, 0.012, 0.35, 0.4));
  // boats at the far wall and in the river
  for (const [x, z, a] of [[-9.5, -1.5, 0.06], [9.8, -9.5, 0.3], [-19, -17, -0.2], [26, -20, 0.15], [-31, -7, 0.1]] as const) g.add(put(model("dinghy", PX), [x, AIR - 0.12, z], a));
  void clamp;
  return Object.assign(g, { userData: { at: () => [] } });
};
