// Pohon Ténéré · THREE PLACES, one at a time (the camera whips between them). Metres, y up.
//   gurun   the desert: nothing but dunes round the one tree (0, 0, 0); flat along X, where the trucks come from (−X)
//   irisan  a cut through the ground, seen from +z: the sand on top, the layers under it, a well, a house of ten floors for a measure, the root, the water
//   museum  a hall with the trunk on a stand
// Ground and rock wear Material Maker paints, the tree is ProcThreeTree, everything else Sculta.
import * as THREE from "three";
import { noise } from "../../kit/noise";
import { DAY, ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { grass, groundGrid } from "../../kit/toon/grass";
import { many, model } from "../../kit/toon/models";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { hills, land, rock } from "../../kit/toon/terrain";
import { paint, rng } from "../../kit/toon/tex";
import { shaft } from "../../kit/toon/fx";
import { cloud, skyDome } from "../../kit/toon/world";
import { PI, PX, benda, clamp, mix, sm } from "./things";

export const SIANG: Look = { ...DAY, sun: [-0.5, 0.7, 0.55], lit: "#fff3da", shade: "#94809a", cast: "#d09a80", fog: "#f6dfc0", fogD: [70, 460] },
  /** the glare of noon, and the yellow light of a sandstorm */ TERIK: Look = { ...SIANG, lit: "#fff6d8", fog: "#fbe3b4" }, BADAI: Look = { ...SIANG, lit: "#f6d8a4", shade: "#9a7464", fog: "#e8bf86", fogD: [6, 60], sunShadow: 0.35, sky: [[0, "#f0c98c"], [0.12, "#ecbf7e"], [0.3, "#dda865"], [0.6, "#c98f50"], [1, "#a8733f"]], cloud: { top: "#f4d6a2", low: "#c9945c" } },
  TANAH: Look = { ...DAY, sun: [-0.42, 0.62, 0.72], lit: "#fff0d8", shade: "#7d6a94", cast: "#b0806e", fog: "#f6dfc0", fogD: [80, 460] },
  MUSEUM: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.5, sun: [-0.42, 0.75, 0.6], lit: "#fff0d2", shade: "#9a86a4", cast: "#c4a8a4", fogD: [18, 80], sunShadow: 0.55 };

// ---------- the desert ----------
export const PAPAN: V3 = [-2.6, 0, -4.9], LARANG: V3 = [1.55, 0, 1.25], SUMUR: V3 = [4.5, 0, -5.6];
const bukit = hills({ seed: 11, at: [0, 0], flat: 24, rise: 80, h: 10 }), riak = noise({ seed: 5, freq: 0.05, octaves: 2 });
/** flat round the tree and along the way of the trucks, dunes everywhere else */
export const tanah = (x: number, z: number) => bukit(x, z) * sm(9, 46, Math.abs(z)) + 0.5 * sm(12, 40, Math.hypot(x, z)) * sm(5, 18, Math.abs(z)) * (0.6 + riak(x, z));
/** the way of the green truck: where it is by the second; its tracks lie on it */
export const LINTAS = (x: number) => 1.9 * Math.sin(0.19 * x + 0.6) * sm(-22, -40, x) - 0.12;
const gurun = () => {
  const g = new THREE.Group(), r = rng(17);
  g.add(land({ paint: "desert", color: "#ffdba8", shade: "#b57a62", height: tanah, size: 620, cells: 190 }));
  // stones, small and few: an empty place
  for (let i = 0; i < 46; i++) { const a = 2 * PI * r(), d = mix(3.6, 34, Math.sqrt(r())), x = d * Math.cos(a), z = d * Math.sin(a), k = 0.06 + 0.26 * r() ** 3; if ((z > -4 - k && z < 2 + k) || (Math.abs(x) < 3 && z > 0 && z < 9) || Math.hypot(x - SUMUR[0], z - SUMUR[2]) < 1.8 || Math.hypot(x - PAPAN[0], z - PAPAN[2]) < 0.8) continue; g.add(rock([x, tanah(x, z) + 0.1 * k, z], [1.3 * k, 0.7 * k, k], i + 2, { color: "#d99a6a", shade: "#8e5850" }), contact(x, z, 1.3 * k, 0.012 + tanah(x, z), 0.28)); }
  // dry grass: a few tufts that gave up
  const R: V3[] = Array.from({ length: 24 }, (_, i) => { const a = i * 2.4, d = 1.1 + 0.9 * i; return [d * Math.cos(a), 0, (d * Math.sin(a) > -4 && d * Math.sin(a) < 2 && d > 2.4 ? (i % 2 ? 2.6 : -4.4) : d * Math.sin(a))] as V3; }).filter(([x, , z]) => !(Math.abs(x) < 2.6 && z > 0.8 && z < 9));
  g.add(grass(900, 14, (i, q) => { const c = R[i % R.length], a = 6.28 * q(), d = 0.22 * Math.sqrt(q()), x = c[0] + d * Math.cos(a), z = c[2] + d * Math.sin(a); return { p: [x, tanah(x, z) - 0.02, z] as V3, h: 0.1 + 0.22 * q() * (1.3 - d) }; }, "goldenSavanna"));
  g.add(put(benda("papan_km"), PAPAN, 0.14), contact(PAPAN[0], PAPAN[2], 0.3, 0.012)); return g;
};

// ---------- the cut ----------
/** the foot of the tree, the middle of the shaft, the house, the surface of the water and the bed under it */
export const POHON_B: V3 = [0, 0, -0.34], XS = 4.15, GEDUNG: V3 = [8.0, -18, 0.95], AIR = -18.75, DASAR = -24, LANGIT_AIR = -17.7;
/** the line of the main root in the cut: x by y (tools/props/ten_akar.sculta, drawn 1.5 times as thick) */
const MAIN: [number, number][] = [[0.08, 0], [-0.6, 0.05], [-2.2, -0.22], [-4.4, 0.18], [-7, -0.16], [-9.6, 0.2], [-12.2, -0.12], [-14.8, 0.1], [-17.2, -0.05], [-18.9, 0]];
export const AKAR_K = 1.5, AKAR_Z = 0.24, akarX = (y: number) => { const i = clamp(MAIN.findIndex((q) => q[0] < y) - 1, 0, MAIN.length - 2), [a, x] = MAIN[i], [b, w] = MAIN[i + 1]; return AKAR_K * mix(x, w, sm(a, b, y)); };
const wave = noise({ seed: 12, freq: 0.16, octaves: 3 });
const datar = (m: THREE.Mesh) => { m.castShadow = false; m.userData.noInk = true; return m; };
/** a layer of the ground from its wavy top down to −64 */
const lapis = (y: number, i: number, tex: string, color: string, k: number, amp: number) => {
  const t = paint(tex), W = 150, H = 64 + y, geo = new THREE.PlaneGeometry(W, H, 300, 1), P = geo.attributes.position, U = geo.attributes.uv;
  for (let n = 0; n < P.count; n++) { const x = P.getX(n), atas = P.getY(n) > 0, yy = atas ? y + amp * wave(x + 31 * i, 9 * i) : -64; P.setXYZ(n, x, yy, 0.012 * i); U.setXY(n, x / t.size[0] / k, yy / t.size[1] / k); }
  return datar(mesh(geo, toon({ map: t.map, color, shade: "#7a5a72" })));
};
const gua = (k: number, atas?: number) => { const s = new THREE.Shape(), n = 90, w = noise({ seed: 4, freq: 0.9, octaves: 3 }); for (let i = 0; i <= n; i++) { const a = (2 * PI * i) / n, r = 1 + 0.07 * w(3 * Math.cos(a), 3 * Math.sin(a)), x = 1.2 + 7.6 * k * r * Math.cos(a), y = Math.min(atas ?? 99, (LANGIT_AIR + DASAR) / 2 + ((LANGIT_AIR - DASAR) / 2) * (k + 0.06 * (k - 1)) * r * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62); if (i) s.lineTo(x, y); else s.moveTo(x, y); } return new THREE.ShapeGeometry(s, 1); };
const irisan = () => {
  const g = new THREE.Group(), r = rng(29);
  { // the sand on top, only behind the cut
    const t = paint("desert"), h = (x: number, z: number) => sm(-9, -50, z) * (4.5 + 7 * (0.5 + 0.5 * riak(x * 0.5, z * 0.5))), geo = groundGrid(520, 130, (x, z) => (z < 0 ? h(x, z) : 0)), P = geo.attributes.position, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) { if (P.getZ(i) > 0) P.setZ(i, 0.03); U.setXY(i, P.getX(i) / t.size[0], P.getZ(i) / t.size[1]); } geo.computeVertexNormals(); g.add(datar(mesh(geo, toon({ map: t.map, color: "#ffdba8", shade: "#b57a62" })))); }
  ([["desert", "#ffd79c", 1, 0], ["sand", "#eeb274", 1.6, -1.5], ["earth", "#d98e5c", 1.4, -4.4], ["soil", "#c07a5c", 1.4, -8], ["earth", "#a8645a", 1.6, -11.6], ["cliff", "#a06c74", 1.5, -15], ["cliff", "#6f5876", 1.6, -24.6]] as [string, string, number, number][]).forEach(([n, c, k, y], i) => g.add(lapis(y, i, n, c, k, i ? 0.55 : 0)));
  // stones, shells and a fish of old times in the layers, out of the way of the well, the house and the root
  const bebas = (x: number, y: number, m: number) => Math.abs(x - akarX(y)) > 1.5 + m && Math.abs(x - XS) > 1.25 + m && !(x > GEDUNG[0] - 2.6 - m && x < GEDUNG[0] + 2.6 + m && y > -19) && !(y < LANGIT_AIR + 0.8 && y > DASAR - 0.8 && Math.abs(x - 1.2) < 8.6 + m);
  for (let i = 0; i < 120; i++) { const x = mix(-15, 15, r()), y = mix(-29, -0.9, r()), k = 0.14 + 0.5 * r() ** 2; if (!bebas(x, y, k)) continue; const m = rock([x, y, 0.06], [1.25 * k, 0.85 * k, 0.5 * k], i + 3, { color: y < -14 ? "#9a8094" : "#d6a07a", shade: "#7a5668" }); m.castShadow = false; g.add(m); }
  for (const [n, x, y, a, k] of [["amonit", -2.9, -3.2, 0.3, 1], ["tulang_ikan", -3.4, -8.8, -0.2, 1.2], ["amonit", 2.0, -12.9, 1.2, 0.8], ["tulang_ikan", -3.3, -14.4, 0.25, 0.95], ["amonit", -4.6, -12.0, 2, 1.3], ["amonit", 12.3, -7, 0.6, 1.2], ["tulang_ikan", 13, -13, 0.1, 1.3]] as [string, number, number, number, number][]) { const m = benda(n, k); m.position.set(x, y, 0.16); m.rotation.z = a; g.add(m); }
  // the root, the cave with its water
  const A = benda("akar"); A.scale.set(AKAR_K, 1, AKAR_K); A.position.set(0, 0, AKAR_Z); g.add(A);
  g.add(datar(mesh(gua(1.05), toon({ color: "#3a2b46", shade: "#2c2038", coat: "stone", coatK: 0.6 }), [0, 0, 0.1])), datar(mesh(gua(1, AIR), toon({ color: "#2f86c4", shade: "#20609c", glow: 0.35 }), [0, 0, 0.13])));
  // a house of ten floors stands in the ground, its roof level with the sand: how deep that is
  const ceruk = datar(mesh(new THREE.PlaneGeometry(4.9, 18.5), toon({ color: "#4a3340", shade: "#33222e" }), [GEDUNG[0], -9.15, 0.11])); g.add(ceruk, put(benda("gedung"), GEDUNG)); return g;
};
/** the front sheet of the water, the light in it, and the shaft as deep as it has been dug: at(seconds, depth, glow) */
const irisanHidup = (g: THREE.Group) => {
  const depan = datar(mesh(gua(1, AIR), toon({ color: "#57bdf0", shade: "#3f95d6", glow: 0.45, opacity: 0.4, fog: 0 }), [0, 0, 1.5])); depan.renderOrder = 3; depan.receiveShadow = false;
  const garis = datar(mesh(new THREE.PlaneGeometry(14.9, 0.09), toon({ color: "#dff6ff", glow: 0.8, fog: 0 }), [1.2, AIR, 1.49])); garis.receiveShadow = false; g.add(depan, garis);
  const N = 38, H = 0.5, L = Array.from({ length: N }, (_, i) => { const s = new THREE.Group(), y = -H * (i + 0.5); s.add(datar(mesh(new THREE.PlaneGeometry(1.9, H + 0.01), toon({ color: i % 2 ? "#5d3b36" : "#553430", shade: "#3c2428" }), [XS, y, 0.13]))); for (const q of [-1, 1]) { const m = mesh(new THREE.BoxGeometry(0.09, H - 0.03, 0.5), toon({ color: "#b98250", shade: "#7a5040", coat: "wood" }), [XS + q * 0.98, y, 0.34]); s.add(m); } g.add(s); return s; });
  return (s: number, dalam: number) => { L.forEach((m, i) => (m.visible = H * (i + 0.35) < dalam)); garis.position.y = AIR + 0.02 * Math.sin(2.2 * s); };
};

// ---------- the museum ----------
export const ALAS = 0.52;
const lantai = (name: string, x0: number, x1: number, z0: number, z1: number, color: string, k = 1) => { const t = paint(name), c = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), P = c.attributes.position, U = c.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / t.size[0] / k, P.getZ(i) / t.size[1] / k); return datar(mesh(c, toon({ map: t.map, color }))); };
const dinding = (w: number, h: number, p: V3, ry: number, color: string, glow = 0) => datar(mesh(new THREE.PlaneGeometry(w, h), toon({ color, shade: "#5f8f96", coat: "wall", coatK: 0.7, glow }), p, [0, ry, 0]));
const museum = () => {
  const g = new THREE.Group(), W = 7.5, Z0 = -5.2, Z1 = 10, T = 6.2, D = Z1 - Z0, zc = (Z0 + Z1) / 2;
  g.add(lantai("marble", -W, W, Z0, Z1, "#f0dcc4", 1.1), dinding(2 * W, T, [0, T / 2, Z0], 0, "#98dde6"), dinding(D, T, [-W, T / 2, zc], PI / 2, "#90d6e0"), dinding(D, T, [W, T / 2, zc], -PI / 2, "#90d6e0"), dinding(2 * W, T, [0, T / 2, Z1], PI, "#84c6bc"));
  const atap = dinding(2 * W, D, [0, T, zc], 0, "#fff0d6", 0.55); atap.rotation.set(PI / 2, 0, 0); g.add(atap);
  // a low panel, a rail and a cornice run round the walls
  const strip = (y: number, h: number, d: number, color: string) => { for (const [w, x, z, a] of [[2 * W, 0, Z0 + d / 2, 0], [D, -W + d / 2, zc, PI / 2], [D, W - d / 2, zc, PI / 2]] as const) { const m = mesh(new THREE.BoxGeometry(w, h, d), toon({ color, coat: "wood" }), [x, y, z], [0, a, 0]); g.add(m); } };
  strip(0.5, 1.0, 0.08, "#8a5a3c"); strip(1.04, 0.1, 0.16, "#6e4430"); strip(T - 0.12, 0.24, 0.2, "#f4dcae");
  for (const x of [-4.9, 4.9]) g.add(put(model("column", PX), [x, 0, Z0 + 1.0]), contact(x, Z0 + 1.0, 0.7, 0.012));
  for (const x of [-2.6, 2.6]) { const b = put(model("gilt_frame", PX), [x, 2.7, Z0 + 0.12]), q = new THREE.Box3().setFromObject(b), c = q.getCenter(new THREE.Vector3()), u = q.getSize(new THREE.Vector3()); const k = 1.5 / u.y; b.scale.setScalar(k); b.position.set(x - (c.x - x) * k, 2.9 - (c.y - 2.7) * k, Z0 + 0.12); g.add(b, datar(mesh(new THREE.PlaneGeometry(u.x * k * 0.84, 1.26), toon({ map: paint("desert").map, color: x < 0 ? "#ffcf8c" : "#f4b06e", shade: "#a86a5c" }), [x, 2.9, Z0 + 0.14]))); }
  g.add(put(benda("alas", 1.06), [0, 0, 0]), contact(0, 0, 1.5, 0.012, 0.42));
  // a rope round the stand
  const Q = [[-1.75, 1.35], [-0.6, 1.95], [0.6, 1.95], [1.75, 1.35], [2.0, 0], [-2.0, 0]] as const; for (const [x, z] of Q) g.add(put(benda("tiang_tali"), [x, 0, z]), contact(x, z, 0.24, 0.012));
  for (const [a, b] of [[5, 0], [0, 1], [2, 3], [3, 4]] as const) { const A = new THREE.Vector3(Q[a][0], 0.84, Q[a][1]), B = new THREE.Vector3(Q[b][0], 0.84, Q[b][1]), C = A.clone().lerp(B, 0.5); C.y = 0.42; g.add(mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, C, B), 24, 0.028, 10), toon({ color: "#c2303a", shade: "#7c2038", coat: "cloth" }))); }
  for (const x of [-1.6, 0.2, 2.0]) g.add(shaft([x - 0.35, T, -1.2], [x + 0.35, T, -1.2], [0.1, -1, 0.12], 6, { strength: 0.16 }));
  return g;
};

// ---------- all three ----------
export type Tempat = "gurun" | "irisan" | "museum";
export const dunia = () => {
  const g = new THREE.Group(), langit = new THREE.Group(), G = gurun(), I = irisan(), gerak = irisanHidup(I), M = museum(); langit.add(skyDome());
  ([[-120, 74, -230, 64], [90, 96, -250, 80], [-190, 84, 70, 66], [190, 78, 50, 60], [50, 90, 230, 72]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => langit.add(cloud([x, y, z], w, i + 2)));
  g.add(langit, G, I, M); void many;
  return Object.assign(g, { userData: { tempat: (t: Tempat) => { G.visible = t === "gurun"; I.visible = t === "irisan"; M.visible = t === "museum"; langit.visible = t !== "museum"; }, gali: gerak, at: () => [] } });
};
