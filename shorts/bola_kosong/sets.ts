// Bola kosong · THE PLACES, closed on every side. Metres, y up.
// 1 lapangan: the field at Regensburg, the ball at the origin, fifteen horses along +x and fifteen along −x, the emperor's stand at −Z, a town of threejs-worldgen far behind it.
// 2 aula: the hall of the palace, the throne at −Z. 3 bengkel: the mayor's workshop with the wooden barrel, its door at +X. 4 dalam: inside the copper ball, as big as a hall.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { CABIN, DAY, ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { board, contact, mesh, pool } from "../../kit/toon/props";
import { blooms, grass, meadow, turf } from "../../kit/toon/grass";
import { halo, shaft } from "../../kit/toon/fx";
import { crowd, type Spectator } from "../../kit/toon/crowd";
import { city } from "../../kit/toon/city";
import { hills } from "../../kit/toon/terrain";
import { put } from "../../kit/toon/player";
import { rock } from "../../kit/toon/terrain";
import { cloud, skyDome } from "../../kit/toon/world";
import { paint, paintTex, rng, tone } from "../../kit/toon/tex";
import { all, at, floor, lines, sheet, spots, woods } from "../krakatau/sets";
import { eagleFlag, hanging, ropes } from "./things";

const PI = Math.PI, M = { px: 2.4, line: 1.2, angle: 36 }, mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---------- the light ----------
export const SIANG: Look = { ...DAY, sun: [0.46, 0.68, 0.56], fogD: [60, 620], fog: "#c6dfe8" };
export const ISTANA: Look = { ...ROOM, sun: [0.5, 0.62, 0.5], lit: "#fff3da", shade: "#9a8fae", cast: "#a394b0", fog: "#d9cdbf", fogD: [16, 80], sky: DAY.sky };
export const BENGKEL: Look = { ...CABIN, sun: [0.5, 0.7, 0.55], lit: "#ffeccb", shade: "#9a7c78", cast: "#a5867e", fog: "#6b4a38", fogD: [9, 34], sky: DAY.sky };
export const TEMBAGA: Look = { ...CABIN, sun: [0.3, 0.9, 0.35], lit: "#ffd9b0", shade: "#7a3f3a", cast: "#7a3f3a", fog: "#3a1a1c", fogD: [9, 34], sky: DAY.sky.map(([h]) => [h, "#3a1a1c"]) as Look["sky"], character: { light: "#fff0dc", shade: "#d9b0a4", ink: "#2b1216" } };

const floorTiles = (key: string, a: string, b: string, line: string) => paintTex(key, 1024, 1024, [2.4, 2.4], (x, r) => {
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = tone((i + j) % 2 ? a : b, 0.05 * (r() - 0.5)); x.fillRect(i * 512, j * 512, 512, 512); x.globalAlpha = 0.16; x.strokeStyle = (i + j) % 2 ? "#c9b08a" : "#a88a9c"; x.lineWidth = 7; for (let k = 0; k < 4; k++) { let X = i * 512 + r() * 512, Y = j * 512 + r() * 512; x.beginPath(); x.moveTo(X, Y); for (let n = 0; n < 5; n++) { X = Math.min(i * 512 + 505, Math.max(i * 512 + 7, X + 150 * (r() - 0.4))); Y = Math.min(j * 512 + 505, Math.max(j * 512 + 7, Y + 150 * (r() - 0.4))); x.lineTo(X, Y); } x.stroke(); } x.globalAlpha = 1; x.strokeStyle = line; x.lineWidth = 9; x.strokeRect(i * 512, j * 512, 512, 512); x.strokeStyle = "rgba(255,250,235,0.6)"; x.lineWidth = 6; x.beginPath(); x.moveTo(i * 512 + 12, (j + 1) * 512 - 14); x.lineTo(i * 512 + 12, j * 512 + 12); x.lineTo((i + 1) * 512 - 14, j * 512 + 12); x.stroke(); }
});

// ---------- 1 · the field ----------
const rise = hills({ seed: 5, at: [0, -70], flat: 190, rise: 200, h: 46, freq: 0.005 });
export const field = (x: number, z: number) => rise(x, z);
/** the trodden strip where the horses pull: < 1 inside */
const strip = (x: number, z: number) => Math.max(Math.abs(x) / 33, Math.abs(z) / 3.6) ** 4 + 0.16 * Math.sin(x * 1.3 + z) + 0.12 * Math.sin(x * 0.47 - 2 * z);
/** the floor of the emperor's stand, the seat of his throne, the cart with hay */
export const STAND: V3 = [0, 0.63, -9.2], HAY: V3 = [24.6, 0, 2.4];
const TOWN: V3 = [4, 0.02, -160];
export const lapangan = () => {
  const g = new THREE.Group(), r = rng(8), X = lines(0, 30, 0.8, 1.12), Z = lines(0, 14, 0.5, 1.12);
  g.add(skyDome(), turf(sheet(X, Z, (x, z) => field(x, z) - 0.25 * sm(1.1, 0.7, strip(x, z))), "lawn", [0, 2], 26), floor(sheet(X, Z, (x, z) => (Math.abs(x) > 40 || Math.abs(z) > 9 ? -3 : 0.012 - 0.25 * sm(0.75, 1.15, strip(x, z)))), "#dba874", "earth", 0.9));
  // the emperor's stand with its throne, flags on both sides
  g.add(put(model("royal_pavilion", { px: 2.6, line: 1.1, angle: 40 }), [STAND[0], 0, STAND[2]]), contact(0, STAND[2], 4.4, 0.02, 0.3, 3), put(model("throne", M), [0, STAND[1], STAND[2] - 0.75]));
  for (const s of [-1, 1]) { g.add(put(eagleFlag(7.4, 2.3), [s * 4.3, 0, -8.0]), contact(s * 4.3, -8, 0.4, 0.03)); g.add(put(eagleFlag(5.6, 1.7), [s * 13, 0, -11]), put(eagleFlag(5.6, 1.7), [s * 21, 0, -11])); }
  // a red carpet from its steps to the ball
  const red = mesh(new THREE.PlaneGeometry(1.7, 2.2).rotateX(-PI / 2), toon({ color: "#c22b3a", flat: true }), [0, 0.03, -13.4 + 8.2 - 0.05]); red.castShadow = false; for (const s of [-1, 1]) g.add(mesh(new THREE.PlaneGeometry(0.09, 2.2).rotateX(-PI / 2), toon({ color: "#eab53a", flat: true }), [s * 0.74, 0.036, -5.25])); g.add(red);
  // ropes keep the people away from the horses
  const posts: V3[] = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) posts.push([s * (4.2 + 2.4 * i), 0, -5.7]); for (let i = 0; i < 8; i++) posts.push([s * (6.4 + 2.4 * i), 0, 6.6]); } g.add(all("rope_post", posts.map((p) => at(p)), 2));
  const pairs: [V3, V3][] = []; posts.forEach((p, i) => { const q = posts[i + 1]; if (!q || q[2] !== p[2] || q[0] * p[0] < 0) return; const n = 6; for (let k = 0; k < n; k++) { const e = (u: number): V3 => [mix(p[0], q[0], u), 0.88 - 0.6 * u * (1 - u), p[2]]; pairs.push([e(k / n), e((k + 1) / n)]); } }); const line = ropes(pairs.length, 0.02, "#c23a34"); line.at((i) => pairs[i]); g.add(line);
  // the people behind them
  const L: Spectator[] = []; for (const s of [-1, 1]) for (let j = 0; j < 4; j++) for (let i = 0; i < 21; i++) { const x = 4.9 + 0.92 * i + 0.4 * r(); if (x < 6 && j > 1) continue; L.push({ p: [s * x, 0, -6.6 - 0.95 * j - 0.3 * r()], to: [0, 1], k: 1 }); } for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) L.push({ p: [s * (7 + 0.98 * i + 0.4 * r()), 0, 7.6 + 0.95 * j + 0.3 * r()], to: [0, -1], k: 1 }); const folk = crowd(L.filter((q) => q.p[2] < 0 || q.p[0] < 18.5), 5); g.add(folk);
  // tents of the camp, a hay cart at the end of the strip
  const tents: [number, number, number][] = [[-10, -17, 0.3], [-14.6, -18.5, 0.1], [-19.4, -17.2, -0.2], [10.6, -17.4, -0.2], [15.2, -18.6, 0.2], [20, -17, 0.4], [25, -19, 0.1], [-25, -19.4, 0.2], [-30, 9, 1.4], [-31, 3.6, 1.7]]; for (const [x, z, a] of tents) g.add(put(model("army_tent", M), [x, 0, z], a), contact(x, z, 2.1, 0.03));
  g.add(put(model("hay_cart", M), HAY, -0.5), contact(HAY[0], HAY[2], 1.7, 0.03)); const hay = new THREE.Group(), straw = toon({ color: "#e8c25c", shade: "#b98a3a" }); for (let i = 0; i < 16; i++) { const m = mesh(new THREE.SphereGeometry(0.42 + 0.16 * r(), 18, 14), straw, [1.9 * (r() - 0.44), 1.34 + 0.66 * r() * (1 - Math.abs(i / 8 - 1) * 0.4), 0.4 * (r() - 0.5)]); m.scale.y = 0.75; hay.add(m); } inkAll(hay, { px: 1.6, edges: false }); g.add(put(hay, HAY, -0.5), grass(260, 5, () => { const a = r() * 2 * PI, d = Math.sqrt(r()) * 1.2; return { p: [HAY[0] + Math.cos(a) * d, 1.55 + 0.35 * r(), HAY[2] + Math.sin(a) * d * 0.7], h: 0.34 }; }, "goldenSavanna"));
  for (const [x, z, k] of [[27.4, 4.3, 1], [26.7, 5.0, 0.8], [-24.5, 4.8, 0.95]] as const) { const m = mesh(new THREE.SphereGeometry(0.55 * k, 22, 16), straw, [x, 0.26 * k, z]); m.scale.y = 0.62; inkAll(m, { px: 2, edges: false }); g.add(m, contact(x, z, 0.7 * k, 0.03)); }
  // the town: an old one of threejs-worldgen without its own ground, the cathedral over its roofs
  const t = city("oldtown", { trees: false, size: 0.8 }), houses = t.children[0].children[0], town = put(new THREE.Group().add(houses), TOWN, 0.5); houses.traverse((o) => { if (/^(asphalt|kerb|concrete|marking)/.test(o.name)) o.visible = false; }); town.scale.setScalar(0.8); g.add(town, put(model("twin_church", { px: 2, line: 0.9, angle: 40 }), [-14, 0, -150], 0.28));
  // trees: a wood on both sides, gardens before the town
  const free = (x: number, z: number) => { const e = Math.hypot(x, z); return e > 44 && !(Math.abs(z) < 6 && Math.abs(x) < 80) && !(z < -20 && Math.abs(x) < 8 - 0.62 * z) && !(z < -30 && Math.hypot(x - 4, z + 160) < 116); };
  g.add(woods(["oak_far", "maple_far"], 210, 3, [-130, 130, -130, 130], field, 9, free), woods(["oak_far", "maple_far"], 420, 4, [-420, 420, -420, 420], field, 13, (x, z) => { const e = Math.hypot(x, z); return e > 140 && free(x, z); }), woods(["oak_far", "maple_far"], 26, 5, [-60, 60, -60, -34], field, 4.2, (x) => Math.abs(x) > 9), woods(["oak", "maple"], 5, 6, [-46, 46, -34, -23], field, 7, (x) => Math.abs(x) > 26));
  g.add(meadow({ preset: "lawn", at: [0, 3], r: 24, h: 0.24, bare: (x, z) => strip(x, z) < 1.15 || (z < -5 && z > -20 && Math.abs(x) < 23) || (Math.abs(x) < 1 && z < -3.7 && z > -6) || (Math.abs(x) > 5.8 && z > 6 && z < 10.6) }), blooms({ at: [0, 4], r: 24, h: 0.24, bare: (x, z) => strip(x, z) < 1.2 || (z < -5 && z > -20 && Math.abs(x) < 23) || (Math.abs(x) < 1 && z < -3.7 && z > -6) }), meadow({ preset: "lawn", at: [23, 8], r: 5.5, h: 0.24, bare: (x, z) => strip(x, z) < 1.15 }), blooms({ at: [23, 8], r: 5.5, h: 0.24, bare: (x, z) => strip(x, z) < 1.2 }));
  g.add(...spots(20, 5, (q) => { const x = -24 + 48 * q(), z = (q() < 0.5 ? -1 : 1) * (2.4 + 1.6 * q()); return at([x, 0, z]); }).map((m, i) => { const p = new THREE.Vector3().setFromMatrixPosition(m), k = 0.05 + 0.09 * r(); return rock([p.x, k * 0.2, p.z], [k * 1.4, k * 0.8, k], 30 + i, { color: "#c9a88a" }); }));
  for (const [x, y, z, w, n] of [[-150, 84, -420, 170, 1], [110, 110, -460, 210, 2], [330, 92, -260, 180, 4], [-360, 90, -160, 190, 5], [-240, 110, 330, 230, 3], [180, 120, 390, 240, 1], [420, 100, 110, 190, 2]] as const) g.add(cloud([x, y, z], w, n));
  /** cheer = how many of the people jump and wave */
  g.userData.at = (_t: number, o: { cheer?: number } = {}) => folk.at(o.cheer ?? 0.1); return g;
};

// ---------- 2 · the hall ----------
export const HX = 6.4, HZ = 11.4, HH = 9.4, THRONE: V3 = [0, 0.6, -9.1];
export const aula = () => {
  const g = new THREE.Group(), still = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => (m.castShadow = false)); return o; }, fl = floorTiles("aula", "#f6ead2", "#8d6a86", "#5a3d4e"), plaster = toon({ color: "#f2dcb4", coat: "wall", coatK: 0.8, flat: true }), wood = toon({ color: "#8a5232", coat: "wood", flat: true }), trim = toon({ color: "#fff2d4", coat: "stone", coatK: 0.5, flat: true }), gold = toon({ color: "#e8b43c", spec: 0.8 }), red = toon({ color: "#a8283a", flat: true });
  const room = new THREE.Group(); room.add(board(2 * HX + 0.4, 0.1, 2 * HZ + 0.4, toon({ map: fl.map, flat: true }), { ...fl, level: true }, [0, -0.05, 0]), board(2 * HX + 0.6, 0.2, 2 * HZ + 0.6, toon({ color: "#34508a", flat: true }), null, [0, HH + 0.4, 0]));
  for (const [w, d, x, z] of [[2 * HX + 0.6, 0.3, 0, -HZ - 0.15], [2 * HX + 0.6, 0.3, 0, HZ + 0.15], [0.3, 2 * HZ + 0.6, -HX - 0.15, 0], [0.3, 2 * HZ + 0.6, HX + 0.15, 0]] as const) { const nx = x ? -Math.sign(x) * 0.18 : 0, nz = z ? -Math.sign(z) * 0.18 : 0; room.add(board(w, HH + 0.6, d, plaster, null, [x, (HH + 0.6) / 2, z]), board(w, 1.5, d, wood, null, [x + nx * 0.5, 0.75, z + nz * 0.5]), board(w, 0.12, d + 0.0, gold, null, [x + nx * 0.7, 1.54, z + nz * 0.7]), board(w, 0.34, d, trim, null, [x + nx * 1.4, HH - 0.75, z + nz * 1.4]), board(w, 0.12, d, gold, null, [x + nx * 1.6, HH - 0.98, z + nz * 1.6]), board(w, 0.22, d, trim, null, [x + nx * 1.2, 0.11, z + nz * 1.2])); }
  // a coffered ceiling: blue fields with golden stars between beams
  for (let i = -5; i <= 5; i++) room.add(board(2 * HX, 0.34, 0.3, wood, null, [0, HH + 0.15, i * 2.2])); for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) room.add(board(0.26, 0.28, 2 * HZ, wood, null, [x, HH + 0.18, 0])); const star = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16, 0), toon({ color: "#ffd35a", glow: 0.6 }), 60); let n = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) star.setMatrixAt(n++, at([-5.5 + 2.2 * j, HH + 0.28, -9.9 + 2.2 * i])); star.frustumCulled = false; room.add(star);
  // red damask between the windows
  inkAll(room, { px: 2 }); g.add(still(room));
  const Wz = [-6.2, -2.1, 2.0, 6.1], glass = toon({ color: "#bfe6fb", glow: 1, fog: 0 });
  for (const s of [-1, 1]) for (const z of Wz) { const w = new THREE.Group(), pane = mesh(new THREE.PlaneGeometry(1.26, 3.1), glass, [0, 1.6, -0.01]); pane.userData.noInk = true; w.add(pane, model("arch_window", { px: 2.4, line: 1.2 })); w.scale.set(1.75, 1.75, 1); g.add(still(put(w, [s * (HX - 0.03), 2.0, z], -s * PI / 2))); }
  for (const s of [-1, 1]) { const w = new THREE.Group(), pane = mesh(new THREE.PlaneGeometry(1.26, 3.1), glass, [0, 1.6, -0.01]); pane.userData.noInk = true; w.add(pane, model("arch_window", { px: 2.4, line: 1.2 })); w.scale.set(1.5, 1.75, 1); g.add(still(put(w, [s * 3.85, 2.0, -HZ + 0.03]))); }
  for (const s of [-1, 1]) for (const z of [-8.25, -4.15, -0.05, 4.05, 8.15]) { const c = model("column", { px: 2.4, line: 1.1, angle: 60 }); c.scale.set(1.55, 1.88, 1.55); g.add(put(c, [s * 5.3, 0, z]), contact(s * 5.3, z, 1.0, 0.012)); if (z < 8) g.add(put(hanging(1.15, 3.0), [s * 4.86, 7.5, z], -s * PI / 2)); }
  // the throne: three steps, a red cloth with gold behind it, the eagle
  const seat = new THREE.Group(); for (const [w, d, y] of [[5.0, 3.6, 0.1], [4.2, 3.1, 0.3], [3.4, 2.6, 0.5]] as const) seat.add(board(w, 0.2, d, trim, null, [0, y, -HZ + d / 2 + 0.1]), board(1.7, 0.02, d + 0.02, red, null, [0, y + 0.11, -HZ + d / 2 + 0.1])); seat.add(board(1.7, 0.02, 15.6, red, null, [0, 0.012, 0])); for (const s of [-1, 1]) seat.add(board(0.09, 0.026, 15.6, gold, null, [s * 0.76, 0.013, 0]));
  seat.add(board(3.4, 6.4, 0.08, red, null, [0, 3.8, -HZ + 0.12]), board(3.8, 0.2, 0.26, gold, null, [0, 7.05, -HZ + 0.2])); for (const s of [-1, 1]) seat.add(board(0.1, 6.4, 0.1, gold, null, [s * 1.62, 3.8, -HZ + 0.14])); inkAll(seat, { px: 2.2 }); g.add(seat, put(hanging(2.3, 3.6), [0, 6.8, -HZ + 0.22]));
  const drape = (s: number) => { const geo = new THREE.PlaneGeometry(1, 1, 24, 12), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, v = 0.5 - P.getY(i), pinch = 0.34 + 0.66 * Math.abs(v - 0.62) ** 0.8 * 1.5; P.setXYZ(i, s * (2.35 - 1.05 * u * Math.min(1, pinch)), 7.1 - 6.4 * v, -HZ + 0.55 + 0.09 * Math.sin(u * 22)); } geo.computeVertexNormals(); const m = mesh(geo, toon({ color: "#c22b3a", side: THREE.DoubleSide })); inkAll(m, { px: 2.2, edges: false }); return m; }; g.add(drape(1), drape(-1), put(model("throne", { px: 3, line: 1.4, angle: 45 }), THRONE));
  // light on the floor, chandeliers
  for (const z of Wz) g.add(pool(-2.4, z + 0.6, 1.5, "#ffe2a4", 0.42)); const F: V3[] = []; for (const z of [-5.4, 0, 5.4]) { const c = model("chandelier", { px: 2.2, line: 1.1, mats: { flame: toon({ color: "#ffd35a", glow: 1 }) } }); c.scale.setScalar(1.5); g.add(still(put(c, [0, HH + 0.1, z], 0.2 + z)), put(halo("#ffc65a", 3.4, 0.32), [0, HH - 2.0, z])); F.push([0, HH - 2.1, z]); }
  for (const z of Wz.slice(0, 3)) g.add(shaft([-HX + 0.2, 6.6, z - 0.7], [-HX + 0.2, 3.2, z + 0.7], [0.75, -0.62, 0.16], 7.5, { color: "#fff0c4", strength: 0.16 }));
  // the great door at +Z
  const door = new THREE.Group(); for (let i = 0; i < 10; i++) door.add(board(0.3, 4.4, 0.12, toon({ map: paint("crate").map, color: "#b98458", flat: true }), paint("crate"), [-1.35 + 0.3 * i, 2.2, 0])); for (const y of [0.7, 2.2, 3.7]) door.add(board(3.1, 0.16, 0.18, gold, null, [0, y, 0])); door.add(board(0.34, 4.8, 0.3, trim, null, [-1.7, 2.4, 0]), board(0.34, 4.8, 0.3, trim, null, [1.7, 2.4, 0]), board(3.9, 0.4, 0.36, trim, null, [0, 4.9, 0])); inkAll(door, { px: 2.2 }); g.add(put(door, [0, 0, HZ - 0.1], PI), put(hanging(2.0, 2.8), [0, 8.3, HZ - 0.1], PI));
  // people who watch from far
  const L: Spectator[] = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const z = -7.6 + 0.98 * i; if (z > 0.8) continue; L.push({ p: [s * (2.9 + 0.85 * j + 0.15 * (i % 2)), 0, z], to: [-s, 0.35] }); } const folk = crowd(L, 9); g.add(folk);
  g.userData.at = (t: number, o: { cheer?: number } = {}) => { folk.at(o.cheer ?? 0.05); return F.map((pos, i) => ({ pos, color: "#ffcf7a", strength: 0.55 + 0.05 * Math.sin(t * 9 + i * 2), reach: 9 })); }; return g;
};

// ---------- 3 · the workshop ----------
/** half its width and depth, its height; the barrel; the pump beside it; the door in the wall at +X (its middle) */
export const BX = 3.6, BZ = 3.6, BH = 3.5, TONG: V3 = [0, 0, -0.6], DOOR: V3 = [BX, 1.05, 0.9];
export const bengkel = () => {
  const g = new THREE.Group(), r = rng(4), plaster = toon({ color: "#f3ddb2", coat: "wall", coatK: 1, flat: true }), fp = paint("cabin_floor"), beam = toon({ map: paint("beam").map, color: "#b98662", flat: true }), bp = paint("beam"), room = new THREE.Group();
  room.add(board(2 * BX + 0.4, 0.1, 2 * BZ + 0.4, toon({ map: fp.map, color: "#d9a878", flat: true }), fp, [0, -0.05, 0]), board(2 * BX + 0.4, 0.12, 2 * BZ + 0.4, toon({ map: fp.map, color: "#a8744e", flat: true }), fp, [0, BH + 0.06, 0]), board(2 * BX + 0.4, BH, 0.24, plaster, null, [0, BH / 2, -BZ - 0.12]), board(2 * BX + 0.4, BH, 0.24, plaster, null, [0, BH / 2, BZ + 0.12]), board(0.24, BH, 2 * BZ, plaster, null, [-BX - 0.12, BH / 2, 0]));
  const d0 = DOOR[2] - 0.62, d1 = DOOR[2] + 0.62; room.add(board(0.24, BH, BZ + d0, plaster, null, [BX + 0.12, BH / 2, (d0 - BZ) / 2]), board(0.24, BH, BZ - d1, plaster, null, [BX + 0.12, BH / 2, (BZ + d1) / 2]), board(0.24, BH - 2.15, d1 - d0, plaster, null, [BX + 0.12, (BH + 2.15) / 2, DOOR[2]]));
  // timber frame
  const T = (w: number, h: number, d: number, p: V3, rot: V3 = [0, 0, 0]) => room.add(board(w, h, d, beam, bp, p, rot)); for (const z of [-2.7, -0.9, 0.9, 2.7]) T(2 * BX, 0.24, 0.22, [0, BH - 0.12, z]); for (const x of [-BX + 0.06, -1.3, 1.3, BX - 0.06]) for (const z of [-BZ + 0.05, BZ - 0.05]) T(0.2, BH, 0.14, [x, BH / 2, z]); for (const z of [-1.4]) for (const x of [-BX + 0.05, BX - 0.05]) T(0.14, BH, 0.2, [x, BH / 2, z]); for (const z of [-BZ + 0.05, BZ - 0.05]) { T(2 * BX, 0.16, 0.13, [0, 1.05, z]); T(2 * BX, 0.16, 0.13, [0, 2.62, z]); } T(2.0, 0.14, 0.12, [-2.45, 1.85, -BZ + 0.05], [0, 0, 0.75]); T(2.0, 0.14, 0.12, [2.45, 1.85, -BZ + 0.05], [0, 0, -0.75]); T(0.13, 0.16, 2 * BZ, [-BX + 0.05, 1.05, 0]);
  for (const s of [-1, 1]) T(0.2, 2.2, 0.16, [BX - 0.02, 1.1, DOOR[2] + s * 0.68]); T(0.2, 0.2, 1.6, [BX - 0.02, 2.22, DOOR[2]]); inkAll(room, { px: 2.2 }); room.traverse((o) => (o.castShadow = false)); g.add(room);
  // daylight: the open door, two windows
  const sky = (w: number, h: number, p: V3, ry: number) => { const m = mesh(new THREE.PlaneGeometry(w, h), toon({ color: "#cdeeff", glow: 1, fog: 0 }), p); m.rotation.y = ry; m.userData.noInk = true; m.castShadow = false; return m; }; const out = sky(1.24, 2.15, [BX + 0.2, 1.075, DOOR[2]], -PI / 2); g.add(out); g.userData.door = out;
  for (const [x, z, ry] of [[0, -BZ + 0.03, 0], [-BX + 0.03, 1.2, PI / 2]] as const) { const w = new THREE.Group().add(sky(1.24, 3.0, [0, 1.5, -0.01], 0), model("arch_window", { px: 2.2, line: 1.2 })); w.scale.set(0.95, 0.52, 1); w.traverse((o) => (o.castShadow = false)); g.add(put(w, [x, 1.16, z], ry)); }
  g.add(shaft([BX - 0.1, 2.1, d0], [BX - 0.1, 0.2, d1], [-0.86, -0.36, -0.1], 4.4, { color: "#fff0c4", strength: 0.2 }), shaft([-0.55, 2.6, -BZ + 0.1], [0.55, 1.3, -BZ + 0.1], [0.12, -0.5, 0.8], 3.4, { color: "#fff0c4", strength: 0.18 }), pool(2.1, DOOR[2], 1.3, "#ffe7b0", 0.5));
  // the barrel on its side blocks, the pump, tools, sketches, a shelf of bottles
  const tb = put(model("work_table", M), [-2.35, 0, -2.4], 0.05); g.add(tb, contact(-2.35, -2.4, 1.1, 0.02), put(model("bucket", M), [2.2, 0, -2.4]), contact(2.2, -2.4, 0.4, 0.02), put(model("rope_coil", M), [2.7, 0, -1.3]), put(model("barrel", M), [-2.8, 0, 2.5]), put(model("barrel", M), [-2.1, 0, 2.95]), contact(-2.5, 2.7, 0.9, 0.02));
  const plan = paintTex("bola_rencana", 760, 560, [1, 1], (x) => { x.fillStyle = "#f4e6c2"; x.fillRect(0, 0, 760, 560); x.strokeStyle = "#5a3a2c"; x.lineWidth = 9; const c = (a: number, b: number, q: number, s = 0, e = 7) => { x.beginPath(); x.arc(a, b, q, s, e); x.stroke(); }; c(200, 250, 120, PI / 2, PI * 1.5); c(250, 250, 120, -PI / 2, PI / 2); x.beginPath(); x.moveTo(200, 110); x.lineTo(200, 390); x.moveTo(250, 110); x.lineTo(250, 390); x.stroke(); c(560, 270, 130); c(560, 270, 116); x.strokeStyle = "#c23a34"; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, k = (q: number): [number, number] => [560 + q * Math.cos(a), 270 + q * Math.sin(a)]; x.beginPath(); x.moveTo(...k(196)); x.lineTo(...k(146)); x.stroke(); x.beginPath(); x.moveTo(...k(146)); x.lineTo(560 + 166 * Math.cos(a + 0.1), 270 + 166 * Math.sin(a + 0.1)); x.moveTo(...k(146)); x.lineTo(560 + 166 * Math.cos(a - 0.1), 270 + 166 * Math.sin(a - 0.1)); x.stroke(); } x.fillStyle = "#5a3a2c"; x.font = "56px serif"; x.textAlign = "center"; x.fillText("?", 560, 290); }); const sheet_ = mesh(new THREE.PlaneGeometry(1.25, 0.92), toon({ map: plan.map }), [-2.35, 1.9, -BZ + 0.16], [0, 0, 0.03]); inkAll(sheet_, { px: 2, edges: false }); g.add(sheet_);
  const shelf = new THREE.Group().add(board(1.6, 0.06, 0.34, toon({ color: "#a86e42", coat: "wood", flat: true }), null, [0, 0, 0]), board(1.6, 0.06, 0.34, toon({ color: "#a86e42", coat: "wood", flat: true }), null, [0, 0.62, 0])); inkAll(shelf, { px: 2 }); for (let i = 0; i < 9; i++) { const k = i % 4 === 0 ? "goblet" : i % 4 === 1 ? "bottle" : i % 4 === 2 ? "kettle" : "tankard", o = put(model(k, { px: 1.8, line: 0.9 }), [-0.62 + 0.31 * (i % 5), i < 5 ? 0.03 : 0.65, 0], i); o.scale.setScalar(k === "bottle" ? 1.1 : k === "kettle" ? 0.55 : 1.1); shelf.add(o); } g.add(put(shelf, [2.35, 1.55, -BZ + 0.2]));
  const lamp = put(model("oil_lantern", M), [-1.1, BH - 0.86, 0.9]); g.add(lamp, put(halo("#ffb95a", 1.5, 0.55), [-1.1, BH - 0.7, 0.9])); for (let i = 0; i < 14; i++) { const w = put(model("wood_curl", { px: 1.6 }), [-1.6 + 3.2 * r(), 0.02, -1.6 + 3.4 * r()], 6 * r()); g.add(w); }
  g.userData.at = (t: number) => [{ pos: [-1.1, BH - 0.8, 0.9] as V3, color: "#ffb45a", strength: 0.8 + 0.05 * Math.sin(t * 11), reach: 5 }]; return g;
};

// ---------- 4 · inside the ball ----------
/** the ball from inside is RIN m high and wide (radius); the hole of the tap is up there */
export const RIN = 7, LUB: V3 = [RIN * 0.96 * Math.sin(0.4), RIN * 0.96 * Math.cos(0.4), 0];
export const dalam = () => {
  const g = new THREE.Group(), copper = toon({ color: "#d9794a", shade: "#7a3230", side: THREE.BackSide, spec: 0.5 }), shell = mesh(new THREE.SphereGeometry(RIN, 96, 64), copper), dark = toon({ color: "#9a4a34", shade: "#5a2428", side: THREE.DoubleSide }); shell.castShadow = false; shell.userData.noInk = true; g.add(shell);
  // the seam where the bowls meet, hammered ribs, rivets
  const ring = (R: number, q: number, x: number, m: THREE.Material) => { const o = mesh(new THREE.TorusGeometry(R, q, 14, 120).rotateY(PI / 2), m, [x, 0, 0]); o.castShadow = false; o.userData.noEdges = true; return o; }; g.add(ring(RIN - 0.05, 0.2, -0.2, dark), ring(RIN - 0.05, 0.2, 0.2, dark), ring(RIN + 0.02, 0.13, 0, toon({ color: "#2a1216" })));
  for (const x of [-4.4, -2.4, 2.4, 4.4]) g.add(ring(Math.sqrt(RIN * RIN - x * x) - 0.02, 0.05, x, dark)); const riv = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 14, 10), toon({ color: "#f0a468", spec: 0.8 }), 80); for (let i = 0; i < 80; i++) { const a = ((i >> 1) / 40) * 2 * PI, x = i % 2 ? 0.62 : -0.62, R = Math.sqrt(RIN * RIN - x * x) - 0.03; riv.setMatrixAt(i, at([x, R * Math.cos(a), R * Math.sin(a)])); } riv.frustumCulled = false; g.add(riv); inkAll(g, { px: 2, edges: false });
  // the hole of the tap: daylight falls in
  const n = new THREE.Vector3(...LUB).normalize().negate(), hole = mesh(new THREE.CircleGeometry(0.62, 48), toon({ color: "#e6f7ff", glow: 1, fog: 0, side: THREE.DoubleSide }), LUB); hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); hole.castShadow = false; const lip = mesh(new THREE.TorusGeometry(0.7, 0.12, 14, 60), dark, LUB); lip.quaternion.copy(hole.quaternion); lip.castShadow = false; hole.userData.noInk = true; g.add(hole, lip); g.userData.hole = hole;
  // somebody's eye peeps in through it
  const flat = (color: string) => toon({ color, glow: 1, fog: 0, side: THREE.DoubleSide, flat: true }), eye = new THREE.Group(), lidGeo = new THREE.PlaneGeometry(1, 1, 40, 1), lid = mesh(lidGeo, flat("#e9d6c8"), [0, 0, 0.05]), rim = mesh(new THREE.PlaneGeometry(1, 0.07), flat("#2b1a20"), [0, 0, 0.06]), pupil = new THREE.Group().add(mesh(new THREE.CircleGeometry(0.27, 36), flat("#231a20")), mesh(new THREE.CircleGeometry(0.08, 24), flat("#ffffff"), [0.09, 0.1, 0.01])), R = 0.62;
  eye.add(mesh(new THREE.CircleGeometry(R, 48), flat("#fffdf6")), pupil, lid, rim); eye.traverse((o) => { o.castShadow = false; o.userData.noInk = true; }); eye.position.copy(hole.position).addScaledVector(n, 0.04); eye.quaternion.copy(hole.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), PI / 2)); eye.visible = false; g.add(eye);
  /** the lid hangs from the top of the round eye down to y */
  const close = (k: number) => { const y = R * (1 - 2 * k), w = Math.sqrt(Math.max(0.0001, R * R - y * y)), P = lidGeo.attributes.position; for (let i = 0; i <= 40; i++) { const a = Math.asin(Math.min(1, Math.max(-1, y / R))), q = a + ((PI - 2 * a) * i) / 40, X = R * Math.cos(q); P.setXY(i, X, R * Math.sin(q)); P.setXY(i + 41, X, y); } P.needsUpdate = true; lid.visible = rim.visible = k > 0.02; rim.position.y = y; rim.scale.x = 2 * w; };
  g.add(shaft([LUB[0] - 0.5, LUB[1], LUB[2]], [LUB[0] + 0.5, LUB[1], LUB[2]], [-0.36, -0.93, 0], 12, { color: "#fff0cf", strength: 0.3 }), put(halo("#ffe9c0", 3.2, 0.55), [LUB[0] * 0.93, LUB[1] * 0.93, 0]));
  /** eye = how far the eye has come to the hole (0 none), lid = 0 open .. 1 shut, look = where it looks */
  g.userData.at = (_t: number, o: { eye?: number; lid?: number; look?: [number, number] } = {}) => { const k = o.eye ?? 0; eye.visible = k > 0.01; eye.scale.setScalar(Math.max(0.01, k)); pupil.position.set(0.24 * (o.look?.[0] ?? 0), 0.24 * (o.look?.[1] ?? 0), 0.03); close(o.lid ?? 0.25); return [{ pos: [LUB[0] * 0.8, LUB[1] * 0.8, 0] as V3, color: "#ffe0b0", strength: 1.2, reach: 11 }, { pos: [-3, -4.6, 0] as V3, color: "#ff9a5a", strength: 0.6, reach: 8 }]; }; return g;
};
