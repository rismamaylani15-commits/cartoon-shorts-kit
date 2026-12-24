// The vehicles, ships and heavy machines of the toon look, from threejs-worldgen (package threejs-vehicles, github.com/AskAlice/threejs-worldgen, Apache-2.0)
// → public/vehicles/<name>.glb + index.json. kit/toon/models.ts loads them next to the Sculta things; they keep their own clean paint, without a Material Maker coat.
//   node tools/vehicles/build.mjs [name ...]      no names = all
// The source is fetched at one fixed commit (the npm release has no tractor yet). +Z is the front, the ground (for a ship: the water line) is y = 0, metres.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

/** type, params and seed go to buildVehicle(); color = the body paint (left out: the first of the model's own palette) */
const VEHICLES = [
  { name: "tractor", type: "tractor", params: { cab: "rops", family: "red" }, seed: 3 },
  { name: "farm_tractor", type: "tractor", params: { cab: "cab", family: "green", implement: "plough" }, seed: 5 },
  { name: "tank_truck", type: "truck", params: { body: "tractor", trailer: "tanker", sleeper: false }, seed: 4, color: "#d8482c" },
  { name: "machine_truck", type: "truck", params: { trailer: "flatbed", load: "machinery" }, seed: 6, color: "#e0a32a" },
  { name: "pipe_truck", type: "truck", params: { trailer: "flatbed", load: "pipes" }, seed: 8, color: "#3f7fa8" },
  { name: "box_truck", type: "truck", params: { body: "rigid", trailer: "box" }, seed: 2, color: "#3f8f7c" },
  { name: "pickup", type: "pickup", params: { style: "fullSize", cab: "regular", bed: "long", painted: true }, seed: 7, color: "#3f8f7c" },
  { name: "car", type: "car", params: { style: "vintage" }, seed: 1, color: "#c8452e" },
  { name: "van", type: "car", params: { style: "van" }, seed: 3, color: "#e9dfc8" },
  { name: "bus", type: "car", params: { style: "bus" }, seed: 2, color: "#e0a32a" },
  { name: "diesel_loco", type: "train", params: { car: "locomotive", traction: "diesel" }, seed: 2, color: "#c8452e" },
  { name: "steam_green", type: "train", params: { car: "locomotive", traction: "steam" }, seed: 2, color: "#2f9a62", add: american },
  { name: "steam_red", type: "train", params: { car: "locomotive", traction: "steam" }, seed: 2, color: "#dd4128", add: american },
  { name: "boxcar", type: "train", params: { car: "freight", freight: "boxcar" }, seed: 2, color: "#e8a92e" },
  { name: "boxcar_blue", type: "train", params: { car: "freight", freight: "boxcar" }, seed: 2, color: "#3a86b8" },
  { name: "boxcar_brick", type: "train", params: { car: "freight", freight: "boxcar" }, seed: 2, color: "#b8502f" },
  { name: "fishing_boat", type: "fishing-boat", params: { length: 13, outriggers: true }, seed: 3, color: "#1f5f99" },
  { name: "tugboat", type: "fishing-boat", params: { length: 11, outriggers: false }, seed: 5, color: "#c8452e" },
  { name: "speedboat", type: "speedboat", params: { length: 5 }, seed: 2, color: "#3f8f7c" },
  { name: "barge", make: barge, color: "#b8402a" },
  { name: "steamer", make: steamer, color: "#f4efe4" },
  { name: "gunboat", make: (w) => sailSteamer(w, { L: 36, masts: [10.5, -1.5, -12], funnel: 4.2, guns: 5, buff: "#e0b45a" }), color: "#2c3040" },
  { name: "mail_ship", make: (w) => sailSteamer(w, { L: 32, masts: [9.6, -9.6], funnel: 0.6, awning: true, buff: "#2b2c34" }), color: "#24584e" },
  { name: "perahu", make: perahu, color: "#a5673a" },
  { name: "sloop", make: sloop, color: "#f3ead6" },
];
/** worldgen has no barge: this one is built with its own MeshBuilder and loft, the way its fishing boat is. 13 m, the water line at y = 0 */
function barge({ MeshBuilder, paint, FINISH }) {
  const L = 13, W = 4.6, m = new MeshBuilder(), BODY = paint("#ffffff", 1), TRIM = paint("#2b2c30"), WHITE = paint("#eceef0"), GREY = paint("#9aa1a8"), HATCH = paint("#f2b632"), DECK = paint("#c9b394"), TYRE = paint("#1a1a1c", 0, 0, FINISH.rubber);
  const at = (z, bottom, w = W / 2) => ({ z, w, top: 1.15, bottom, round: 0.06, keel: 0.02 });
  m.loft([at(-L / 2, 0.55, W * 0.48), at(-L * 0.42, -0.6), at(L * 0.36, -0.6), at(L / 2, 0.6, W * 0.46)], BODY, 16, { y: 0.1, paint: paint("#7e2a20") });
  m.box([0, 1.17, 0], [W * 0.94, 0.06, L * 0.97], DECK);
  for (const s of [-1, 1]) {
    m.box([s * W * 0.485, 1.12, 0], [0.16, 0.24, L * 0.97], TRIM);
    m.box([0, 1.12, s * L * 0.488], [W * 0.95, 0.24, 0.16], TRIM);
    for (const z of [-L * 0.44, L * 0.44]) m.cylinder("y", [s * W * 0.38, 1.38, z], 0.12, 0.4, TRIM, 12).cylinder("y", [s * W * 0.38, 1.6, z], 0.19, 0.08, TRIM, 12);
    for (const z of [-3.4, 0, 3.4]) m.tube("x", [s * (W / 2 + 0.06), 0.62, z], 0.42, 0.2, 0.2, TYRE, 18);
  }
  m.box([0, 1.42, 1.2], [3.1, 0.46, 7.8], GREY);
  for (let i = 0; i < 4; i++) m.box([0, 1.72, -1.7 + 1.93 * i], [3.3, 0.14, 1.78], HATCH);
  m.box([0, 2.05, -4.5], [2.5, 1.72, 1.8], WHITE).box([0, 2.42, -4.5], [2.54, 0.56, 1.3], paint("#2c3b46", 0, 0.4, FINISH.glass)).box([0, 2.42, -4.5], [1.9, 0.56, 1.84], paint("#2c3b46", 0, 0.4, FINISH.glass)).box([0, 2.98, -4.5], [2.8, 0.14, 2.1], paint("#2f6fa8"));
  m.cylinder("y", [0.8, 3.4, -5.0], 0.14, 0.8, TRIM, 14);
  return { parts: [{ name: "body", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] }] };
}
/** a small excursion steamer of about 1900 (the kind that sails up to the foot of Niagara), with worldgen's MeshBuilder: two open decks, a wheelhouse, one funnel. 22 m, the water line at y = 0 */
function steamer({ MeshBuilder, paint, FINISH }) {
  const L = 22, W = 5.4, m = new MeshBuilder(), BODY = paint("#ffffff", 1), RED = paint("#b8382a"), DARK = paint("#2b2c34"), DECK = paint("#d9b184"), HOUSE = paint("#fbf6ea"), TRIM = paint("#2f7f5f"), GLASS = paint("#2c3b52", 0, 0.4, FINISH.glass), BRASS = paint("#d9a53a", 0, 0, FINISH.chrome);
  const at = (z, w, top, bottom) => ({ z, w, top, bottom, round: 0.5, keel: 0.1 });
  m.loft([at(-L / 2, W * 0.34, 1.5, 0.3), at(-L * 0.42, W * 0.44, 1.35, -0.7), at(-L * 0.2, W / 2, 1.2, -0.9), at(L * 0.2, W * 0.49, 1.25, -0.9), at(L * 0.38, W * 0.32, 1.55, -0.8), at(L * 0.47, W * 0.12, 1.85, -0.5), at(L / 2, 0.06, 2.0, 0.2)], BODY, 18, { y: 0.35, paint: RED });
  // the decks follow the hull: narrow boards, wide in the middle
  const wide = (z) => W * (z > L * 0.2 ? 0.96 - 1.55 * ((z - L * 0.2) / L) ** 1.15 * 1.6 : z < -L * 0.3 ? 0.96 - 1.0 * ((-L * 0.3 - z) / L) * 1.6 : 0.96);
  for (let z = -10; z <= 9; z += 1) m.box([0, 1.32, z], [Math.max(0.6, wide(z)), 0.08, 1.01], DECK);
  for (let z = -9.5; z <= 4.5; z += 1) m.box([0, 3.72, z], [Math.min(5.3, wide(z) + 0.35), 0.12, 1.01], DECK);
  for (let z = -9.5; z <= 4.5; z += 1) for (const s of [-1, 1]) m.box([s * Math.min(2.62, wide(z) / 2 + 0.14), 3.66, z], [0.1, 0.24, 1.01], TRIM);
  // the house on the main deck, its windows and doors
  m.box([0, 2.5, -2.6], [3.5, 2.3, 11.2], HOUSE).box([0, 3.02, -2.6], [3.56, 0.62, 10.6], GLASS);
  for (let z = -7.8; z <= 2.8; z += 1.05) m.box([0, 3.02, z], [3.62, 0.66, 0.16], HOUSE);
  m.box([0, 1.55, -2.6], [3.58, 0.2, 11.3], TRIM);
  const rail = (y, z0, z1, x) => { for (const s of [-1, 1]) { for (let z = z0; z <= z1 + 0.01; z += 1) { m.box([s * x(z), y + 0.5, z], [0.06, 1.0, 0.06], HOUSE); if (z < z1) { const d = x(z + 1) - x(z), a = Math.atan2(d, 1); for (const h of [0.98, 0.66, 0.34]) m.box([s * (x(z) + d / 2), y + h, z + 0.5], [h > 0.9 ? 0.09 : 0.045, h > 0.9 ? 0.07 : 0.045, 1.03 / Math.cos(a)], h > 0.9 ? BRASS : HOUSE, [0, s * a]); } } } };
  rail(1.36, -9.5, 8.5, (z) => Math.max(0.3, wide(z) / 2 - 0.08)); rail(3.78, -9.5, 4.5, (z) => Math.min(2.55, wide(z) / 2 + 0.06));
  for (const s of [-1, 1]) for (let z = -9; z <= 4; z += 2.6) m.cylinder("y", [s * Math.min(2.45, wide(z) / 2), 2.5, z], 0.06, 2.4, HOUSE, 10);
  // wheelhouse, funnel, masts, whistle
  m.box([0, 4.95, 2.6], [2.5, 2.3, 2.3], HOUSE).box([0, 5.35, 2.6], [2.56, 0.8, 1.9], GLASS).box([0, 5.35, 2.6], [2.1, 0.8, 2.36], GLASS).box([0, 6.16, 2.6], [3.0, 0.16, 2.8], TRIM).box([0, 4.2, 2.6], [2.56, 0.16, 2.36], TRIM);
  m.lathe("y", [0, 0, -2.4], [[0.62, 3.7], [0.62, 4.0], [0.55, 4.05], [0.5, 7.6], [0.58, 7.62], [0.58, 7.85], [0.44, 7.85], [0.42, 7.2], [0.001, 7.2]], DARK, 30).lathe("y", [0, 0, -2.4], [[0.545, 6.1], [0.535, 6.9]], RED, 30);
  m.cylinder("y", [0, 5.4, 6.2], 0.08, 8, BRASS, 12).cylinder("y", [0, 5.2, -8.6], 0.07, 3, BRASS, 12).cylinder("y", [0.5, 6.2, -1.7], 0.05, 1.2, BRASS, 10);
  for (const s of [-1, 1]) for (const z of [-6, -2.4, 1.2]) m.tube("x", [s * 1.83, 2.35, z + 0.5], 0.3, 0.17, 0.12, z === -2.4 ? HOUSE : RED, 20);
  return { parts: [{ name: "body", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] }] };
}
/** a ship of the 1880s, steam and sail, with worldgen's MeshBuilder: a clipper bow, square yards with furled sails, shrouds, one funnel. guns = ports on each side; awning = a cream sun roof over the deck and people's rails.
 * The water line at y = 0, the deck at y = 2.5, bow to +Z */
function sailSteamer({ MeshBuilder, paint, FINISH }, { L, masts, funnel, guns = 0, awning = false, buff }) {
  const W = L * 0.185, m = new MeshBuilder(), BODY = paint("#ffffff", 1), RED = paint("#a83a2a"), WHITE = paint("#f8f3e6"), DECK = paint("#dcb684"), DARK = paint("#26262e"), WOOD = paint("#b57a42"), SAIL = paint("#f3e6c6"), ROPE = paint("#5a4636"), GOLD = paint("#dda63a"), BUFF = paint(buff), GLASS = paint("#2c3b52", 0, 0.4, FINISH.glass), Y = 2.5;
  // half the width of the hull at z
  const half = (z) => { const u = z / L; return (W / 2) * (u > 0.12 ? Math.max(0.02, 1 - ((u - 0.12) / 0.38) ** 2.1) : u < -0.25 ? 1 - 0.55 * ((-0.25 - u) / 0.25) ** 1.8 : 1); }, sheer = (z) => 0.5 * Math.max(0, z / L) ** 2 * 4 + 0.35 * Math.max(0, -z / L) ** 2 * 4;
  const S = Array.from({ length: 25 }, (_, i) => -L / 2 + (L * i) / 24), ring = (z, k, top, bottom, round) => ({ z, w: Math.max(0.03, half(z) * k), top: top + sheer(z), bottom, round, keel: 0.1 });
  m.loft(S.map((z) => ring(z, 1, Y, z > L * 0.4 ? -1.2 + 6 * (z / L - 0.4) : z < -L * 0.42 ? -1.2 + 14 * (-z / L - 0.42) : -1.2, 0.42)), BODY, 20, { y: 0.3, paint: RED });
  m.loft(S.map((z) => ring(z, 1.012, Y - 0.72, Y + sheer(z) - (guns ? 1.42 : 0.92), 0.1)), WHITE, 12);
  m.loft(S.map((z) => ring(z, 1.03, Y + 0.02, Y + sheer(z) - 0.12, 0.1)), GOLD, 8);
  for (let i = 0; i < 48; i++) { const z = -L / 2 + (L * (i + 0.5)) / 48; m.box([0, Y + 0.05 + sheer(z), z], [2 * half(z) * 0.97, 0.08, L / 48 + 0.02], DECK); }
  // bulwark or rail, bowsprit, figurehead
  for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const a = S[i], b = S[i + 1], p = (z, y) => [s * half(z) * 0.98, Y + y + sheer(z), z]; for (const y of guns ? [0.18, 0.34, 0.5, 0.66] : [0.4, 0.8]) m.beam(p(a, y), p(b, y), guns ? 0.17 : 0.06, guns ? BODY : WHITE); m.beam(p(a, 0.84), p(b, 0.84), 0.12, guns ? GOLD : WOOD); if (!guns) m.beam(p(a, 0), p(a, 0.84), 0.08, WHITE); }
  const bow = [0, Y + 0.75, L / 2 - 0.6], tip = [0, Y + 2.6, L / 2 + 5.2]; m.beam(bow, tip, 0.24, WOOD).ellipsoid([0, Y + 0.2, L / 2 + 0.25], [0.22, 0.6, 0.34], GOLD, 12, 8);
  // guns: a port, a square lid over it and the muzzle
  for (const s of [-1, 1]) for (let i = 0; i < guns; i++) { const z = -L * 0.27 + (L * 0.5 * i) / Math.max(1, guns - 1), x = half(z); m.box([s * x * 0.985, Y - 1.07, z], [0.16, 0.66, 0.8], DARK).box([s * (x + 0.2), Y - 0.62, z], [0.5, 0.07, 0.86], RED).cylinder("x", [s * (x + 0.34), Y - 1.07, z], 0.15, 0.9, DARK, 14).cylinder("x", [s * (x + 0.76), Y - 1.07, z], 0.2, 0.12, DARK, 14); }
  if (!guns) for (const s of [-1, 1]) for (let z = -L * 0.34; z < L * 0.3; z += 1.7) m.cylinder("x", [s * half(z) * 0.99, 1.2, z], 0.2, 0.12, GOLD, 14).cylinder("x", [s * half(z) * 1.0, 1.2, z], 0.14, 0.14, GLASS, 14);
  // funnel, ventilators, deck houses
  m.lathe("y", [0, 0, funnel], [[0.98, Y], [0.98, Y + 0.5], [0.82, Y + 0.6], [0.78, Y + 5.6], [0.88, Y + 5.62], [0.88, Y + 5.9], [0.7, Y + 5.9], [0.68, Y + 5.2], [0.001, Y + 5.2]], BUFF, 28).lathe("y", [0, 0, funnel], [[0.8, Y + 4.7], [0.8, Y + 5.64]], guns ? DARK : RED, 28);
  for (const s of [-1, 1]) m.cylinder("y", [s * 1.5, Y + 0.9, funnel + 1.4], 0.16, 1.8, WHITE, 12).cylinder("z", [s * 1.5, Y + 1.9, funnel + 1.55], 0.32, 0.4, WHITE, 16).cylinder("z", [s * 1.5, Y + 1.9, funnel + 1.76], 0.25, 0.03, RED, 16);
  const house = (z, w, l, h) => { m.box([0, Y + h / 2, z], [w, h, l], WHITE).box([0, Y + h + 0.06, z], [w + 0.3, 0.12, l + 0.3], WOOD); for (const s of [-1, 1]) for (let q = z - l / 2 + 0.6; q < z + l / 2 - 0.3; q += 0.95) m.box([s * w * 0.5, Y + h * 0.62, q], [0.06, 0.5, 0.5], GLASS); };
  house(funnel - 3.4, 2.3, 3.4, 1.9); house(funnel - 8.4, 2.1, 2.6, 1.7);
  if (awning) { for (const [a, b] of [[-L * 0.43, funnel - 1.4], [funnel + 2.4, L * 0.26]]) { const n = Math.ceil((b - a) / 1.6); for (let i = 0; i < n; i++) { const z0 = a + ((b - a) * i) / n, z1 = a + ((b - a) * (i + 1)) / n, w = 2 * Math.min(half(z0), half(z1)) * 0.94; m.box([0, Y + 2.62, (z0 + z1) / 2], [w, 0.09, z1 - z0], i % 2 ? SAIL : WHITE); for (const s of [-1, 1]) m.cylinder("y", [s * w * 0.48, Y + 1.32, z0 + 0.1], 0.04, 2.6, WHITE, 8); } } }
  // boats in their davits
  for (const s of [-1, 1]) for (const z of [funnel - 5.6, funnel - 10.2]) { const x = half(z) + 0.1; m.ellipsoid([s * x, Y + 1.7, z], [0.55, 0.5, 1.7], WHITE, 16, 10).box([s * x, Y + 1.98, z], [0.86, 0.06, 2.7], WOOD); for (const d of [-1.1, 1.1]) m.beam([s * (x - 0.5), Y, z + d], [s * (x - 0.4), Y + 2.5, z + d], 0.09, DARK).beam([s * (x - 0.4), Y + 2.5, z + d], [s * (x + 0.1), Y + 2.6, z + d], 0.09, DARK); }
  // masts, yards with furled sails, shrouds and stays
  const top = masts.map((z, i) => { const H = (guns ? 19 : 15) * (i === masts.length - 1 && masts.length > 2 ? 0.8 : 1), x = half(z) * 0.98; m.lathe("y", [0, 0, z], [[0.24, Y], [0.2, Y + H * 0.55], [0.12, Y + H], [0.001, Y + H + 0.1]], WOOD, 14).box([0, Y + H * 0.5, z], [1.5, 0.12, 0.8], WOOD);
    if (guns || i === 0) for (const [k, w] of [[0.36, 1.0], [0.62, 0.8], [0.84, 0.56]]) { const y = Y + H * k, l = W * 1.6 * w; m.cylinder("x", [0, y, z + 0.32], 0.1, l, WOOD, 10); for (let j = 0; j < 5; j++) m.ellipsoid([l * 0.88 * ((j + 0.5) / 5 - 0.5), y + 0.2, z + 0.34], [l * 0.105, 0.24, 0.26], SAIL, 10, 8); }
    for (const s of [-1, 1]) { for (const d of [-1.1, -0.4, 0.3]) m.beam([s * x, Y + 0.8, z + d], [s * 0.3, Y + H * 0.5, z - 0.05 + d * 0.15], 0.055, ROPE); for (let j = 1; j < 8; j++) { const u = j / 8, y = Y + 0.8 + (H * 0.5 - 0.8) * u, q = (d) => [s * (x + (0.3 - x) * u), y, z + d + (d * 0.15 - 0.05 - d) * u]; m.beam(q(-1.1), q(0.3), 0.035, ROPE); } }
    return [0, Y + H * 0.97, z]; });
  m.beam(tip, top[0], 0.05, ROPE).beam(bow, [0, top[0][1] * 0.6, top[0][2]], 0.05, ROPE); for (let i = 1; i < top.length; i++) m.beam(top[i - 1], top[i], 0.045, ROPE);
  // the Dutch flag at the stern, blown out a little
  const st = -L / 2 + 0.2; m.beam([0, Y + 0.5, st], [0, Y + 4.4, st - 1.1], 0.09, WOOD); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = (k) => 0.16 * Math.sin(k * 1.15) * Math.min(1, k / 2), z = (k) => st - 1.0 - 0.42 * k; const y = Y + 4.15 - 0.42 * j - 0.06 * i, c = [paint("#c8323a"), WHITE, paint("#2f4f9e")][j]; m.fin([[0, 0], [1, 0], [1, 0.42], [0, 0.42]], [x(i), y - 0.42, z(i)], [x(i + 1) - x(i), -0.06, z(i + 1) - z(i)], [0, 1, 0], 0.03, c); }
  return { parts: [{ name: "body", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] }] };
}
/** an open rowing boat, 4.6 m, the water line at y = 0, bow to +Z: a shell one looks into, three benches, two oars laid in */
function sloop({ MeshBuilder, paint }) {
  const L = 4.6, m = new MeshBuilder(), BODY = paint("#ffffff", 1), IN = paint("#c98f58"), RIM = paint("#b8402e"), WOOD = paint("#d9a868"), N = 14, half = (u) => 0.78 * (1 - Math.abs(u) ** 2.6) + (u < 0 ? 0.36 * (-u) ** 4 : 0.03 * u ** 4), sheer = (u) => 0.5 + 0.22 * u * u;
  // a half ring of the hull at u (-1 stern, 1 bow), k = 1 outside, less inside
  const ring = (u, k) => Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 8; return [half(u) * k * Math.sin(a) * Math.abs(Math.sin(a)) ** -0.25 || 0, sheer(u) - (sheer(u) + 0.3 - 0.35 * Math.abs(u) ** 3) * (Math.cos(a) ** 0.7) * k, (u * L) / 2]; });
  for (const [k, c, to] of [[1, BODY, 1], [0.93, IN, -1]]) for (let i = 0; i < N; i++) { const a = ring(-1 + (2 * i) / N, k), b = ring(-1 + (2 * (i + 1)) / N, k); for (let j = 0; j < 8; j++) { const q = [a[j], a[j + 1], b[j + 1], b[j]], mid = q.reduce((s, p) => s.map((v, h) => v + p[h] / 4), [0, 0, 0]); m.face(q, c, to > 0 ? [0, sheer(0), mid[2]] : [mid[0] * 9, mid[1] * 9 - 6, mid[2]]); } }
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const p = (u) => [s * half(u) * 0.97, sheer(u) + 0.02, (u * L) / 2]; m.beam(p(-1 + (2 * i) / N), p(-1 + (2 * (i + 1)) / N), 0.09, RIM); }
  m.box([0, 0.38, -L / 2 + 0.02], [0.7, 0.62, 0.06], BODY); for (const z of [-1.35, -0.1, 1.15]) m.box([0, 0.36, z], [2 * half((2 * z) / L) * 0.9, 0.06, 0.3], WOOD);
  for (const s of [-1, 1]) m.beam([s * 0.3, 0.45, -1.7], [s * 0.36, 0.52, 1.2], 0.06, WOOD).box([s * 0.375, 0.54, 1.5], [0.18, 0.03, 0.6], WOOD);
  return { parts: [{ name: "body", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] }] };
}
/** a small sailing boat of the Makassar roads: high stem and stern, a tripod mast, one tilted sail. 11 m, the water line at y = 0 */
function perahu({ MeshBuilder, paint }) {
  const L = 11, W = 2.7, m = new MeshBuilder(), BODY = paint("#ffffff", 1), DARK = paint("#5a3524"), DECK = paint("#d9ab74"), SAIL = paint("#f0dcb0"), RED = paint("#c2452e"), WHITE = paint("#f4ecd8"), POLE = paint("#c08a4a"), THATCH = paint("#c79a55");
  const at = (u, w, top, bottom) => ({ z: u * L, w: (w * W) / 2, top, bottom, round: 0.62, keel: 0.15 });
  m.loft([at(-0.5, 0.12, 2.1, 1.2), at(-0.42, 0.5, 1.5, 0.1), at(-0.25, 0.9, 1.05, -0.45), at(0, 1, 0.9, -0.55), at(0.25, 0.86, 1.05, -0.45), at(0.4, 0.5, 1.45, 0.0), at(0.5, 0.06, 2.3, 1.5)], BODY, 18, { y: 0.12, paint: DARK });
  m.loft([at(-0.42, 0.52, 1.44, 1.26), at(-0.25, 0.93, 1.0, 0.8), at(0, 1.03, 0.85, 0.65), at(0.25, 0.89, 1.0, 0.8), at(0.4, 0.52, 1.39, 1.2)], WHITE, 10);
  for (let i = -3; i <= 3; i++) m.box([0, 0.98 + 0.02 * i * i, i * 1.05], [W * (0.86 - 0.03 * i * i), 0.08, 1.02], DECK);
  m.box([0, 1.5, -2.2], [1.7, 1.0, 2.4], DECK).beam([-1.15, 1.95, -3.6], [0, 2.75, -3.6], 0.12, THATCH); for (const s of [-1, 1]) m.fin([[0, 0], [2.9, 0], [2.9, 1.5], [0, 1.5]], [s * 1.2, 1.9, -3.65], [0, 0, 1], [-s * 0.8, 0.6, 0], 0.12, THATCH);
  const top = [0, 7.4, 1.0]; for (const p of [[-0.8, 0.95, 0.6], [0.8, 0.95, 0.6], [0, 0.95, 2.6]]) m.beam(p, top, 0.13, POLE);
  // the sail hangs askew between two bamboo spars
  const A = [0.35, 8.6, -4.6], B = [0.35, 5.6, 4.6], C = [0.35, 2.1, 3.9], D = [0.35, 4.5, -5.0], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), n = 6; m.beam(A, B, 0.12, POLE).beam(D, C, 0.1, POLE);
  const P = (i, j) => { const u = i / n, v = j / n, p = mix(mix(A, B, u), mix(D, C, u), v); return [p[0] + 1.0 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v), p[1], p[2]]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = j === 1 ? RED : SAIL, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; m.face(q.map(([x, y, z]) => [x + 0.08, y, z]), c, [-900, 5, 0]).face(q.map(([x, y, z]) => [x - 0.08, y, z]), c, [900, 5, 0]); }
  m.beam([0, 1.5, -5.0], [0, -0.6, -5.4], 0.24, DARK).beam([0, 1.7, -5.0], [0, 2.0, -3.4], 0.1, POLE);
  return { parts: [{ name: "body", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] }] };
}
/** worldgen's steam engine is a European one: this hangs the American front of the 1890s on it (cowcatcher, funnel stack, box lamp, bell), with worldgen's own MeshBuilder */
function american({ MeshBuilder, paint, FINISH }) {
  const m = new MeshBuilder(), BODY = paint("#ffffff", 1), IRON = paint("#33343c"), SLAT = paint("#c23a26"), BRASS = paint("#d9a53a", 0, 0, FINISH.chrome), F = 10.5; // F = the face of the buffer beam
  for (let i = -5; i <= 5; i++) { const far = 1.75 - 0.24 * Math.abs(i); m.box([i * 0.25, 0.62, F - 0.25 + far / 2], [0.13, 0.94, far], SLAT, [1, 0.16], -far * 0.42); }
  m.box([0, 0.2, F + 0.2], [2.9, 0.12, 0.3], IRON).box([0, 1.12, F + 0.05], [2.95, 0.2, 0.34], IRON);
  m.lathe("y", [0, 0, F - 1.6], [[0.27, 3.75], [0.3, 4.1], [0.86, 4.95], [0.86, 5.1], [0.5, 5.42], [0.001, 5.42]], IRON, 28).lathe("y", [0, 0, F - 1.6], [[0.88, 4.93], [0.88, 5.03]], BRASS, 28);
  m.box([0, 4.02, F - 0.62], [0.86, 0.86, 0.72], BODY).box([0, 4.5, F - 0.62], [0.98, 0.1, 0.84], IRON).box([0, 3.58, F - 0.62], [0.98, 0.08, 0.9], IRON).cylinder("z", [0, 4.02, F - 0.24], 0.36, 0.08, BRASS, 28).cylinder("z", [0, 4.02, F - 0.2], 0.29, 0.08, paint("#fff3c0"), 28);
  m.lathe("y", [0, 0, F - 4.4], [[0.3, 3.82], [0.26, 3.94], [0.17, 4.2], [0.1, 4.28], [0.001, 4.28]], BRASS, 22);
  for (const s of [-1, 1]) m.box([s * 0.36, 3.88, F - 4.4], [0.07, 0.8, 0.1], IRON);
  m.box([0, 4.3, F - 4.4], [0.8, 0.08, 0.12], IRON);
  // worldgen's cab is a closed box (openCab cuts it out): this one has a floor, a door gap at the back, windows, a hot fire door and gauges, so the engineer can be seen
  const C0 = 0.5, C1 = -2.2, IN = paint("#f3dcae"), Z = (C0 + C1) / 2;
  m.box([0, 1.5, Z], [2.9, 0.12, C0 - C1], paint("#7a5238"));
  m.box([0, 2.55, C0 - 0.06], [2.9, 2.05, 0.12], IN).box([0, 2.55, C0 + 0.02], [2.9, 2.05, 0.06], BODY);
  for (const s of [-1, 1]) {
    m.box([s * 1.42, 1.98, 0.02], [0.08, 0.85, 0.96], BODY).box([s * 1.42, 2.43, 0.02], [0.16, 0.08, 1.0], BRASS).box([s * 1.42, 3.45, Z], [0.1, 0.26, C0 - C1], BODY);
    m.box([s * 1.42, 2.55, -0.42], [0.1, 2.05, 0.1], BODY).box([s * 1.42, 2.55, C1 + 0.06], [0.1, 2.05, 0.12], BODY).cylinder("y", [s * 1.5, 2.2, -0.52], 0.035, 1.2, BRASS, 12).box([s * 1.5, 1.2, -1.2], [0.3, 0.08, 0.7], IRON);
  }
  m.cylinder("z", [0, 2.6, C0 - 0.18], 0.74, 0.16, IRON, 32).box([0, 2.02, C0 - 0.28], [0.56, 0.42, 0.06], paint("#ff8a2a", 0, 1));
  for (const [x, y, r] of [[-0.3, 3.0, 0.15], [0.28, 3.05, 0.18], [0.02, 2.72, 0.12]]) m.cylinder("z", [x, y, C0 - 0.28], r, 0.08, BRASS, 24).cylinder("z", [x, y, C0 - 0.33], r * 0.78, 0.03, paint("#fff6e2"), 24);
  return { name: "front", mesh: m.build(), mounts: [{ position: [0, 0, 0] }] };
}
/** takes worldgen's closed cab box and its panes out of a steam engine's body */
const openCab = ({ position, index, ...rest }) => ({ ...rest, position, index: index.filter((_, i) => { const t = 3 * Math.floor(i / 3); return ![0, 1, 2].every((j) => { const v = 3 * index[t + j]; return position[v + 1] > 1.5 && position[v + 1] < 3.58 && position[v + 2] > -2.25 && position[v + 2] < 0.56 && (Math.abs(position[v]) > 1.4 || Math.abs(position[v]) < 1.0); }) || [0, 1, 2].every((j) => Math.abs(position[3 * index[t + j] + 2] - 0.3) < 0.01 && Math.hypot(position[3 * index[t + j]], position[3 * index[t + j] + 1] - 2.65) < 0.9); }) });
const COMMIT = "625146f", ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), SRC = path.join(ROOT, "out/worldgen"), OUT = path.join(ROOT, "public/vehicles");
const git = (...a) => execFileSync("git", ["-C", SRC, ...a], { stdio: ["ignore", "pipe", "inherit"] });
if (!fs.existsSync(path.join(SRC, "packages/vehicles/src/models.ts"))) {
  fs.mkdirSync(path.dirname(SRC), { recursive: true });
  execFileSync("git", ["clone", "-q", "--filter=blob:none", "--no-checkout", "https://github.com/AskAlice/threejs-worldgen.git", SRC], { stdio: "inherit" });
  git("sparse-checkout", "set", "packages/vehicles/src", "packages/biomes/src");
  git("checkout", "-q", COMMIT);
}
await build({
  stdin: { contents: `export { buildVehicle } from "./models.ts"; export * from "./mesh.ts";`, resolveDir: path.join(SRC, "packages/vehicles/src"), loader: "ts" }, outfile: path.join(ROOT, "out/worldgen_vehicles.mjs"), bundle: true, format: "esm", platform: "node", logLevel: "error",
  external: ["three"], alias: { "threejs-biomes": path.join(SRC, "packages/biomes/src/noise.ts"), "three/webgpu": "three" },
});
const worldgen = await import(pathToFileURL(path.join(ROOT, "out/worldgen_vehicles.mjs"))), { buildVehicle } = worldgen;

globalThis.FileReader ??= class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend(); }); } }; // the exporter wants the browser's
const hex = (c) => "#" + c.getHexString();
/** painted steel, bare metal, rubber, glass */
const material = (kind, c) => Object.assign(new THREE.MeshStandardMaterial({ color: c, metalness: kind === "chrome_metal" ? 1 : 0, roughness: kind === "glass" ? 0.15 : kind === "chrome_metal" ? 0.35 : 0.8 }), { name: kind });
/** one mesh for each colour and finish of a part */
const split = ({ position, normal, color, style, index }, body) => {
  const sets = new Map(), c = new THREE.Color();
  for (let t = 0; t < index.length; t += 3) {
    const v = index[t], own = style[3 * v] < 0.5, f = Math.round(style[3 * v + 2]);
    c.setRGB(color[3 * v], color[3 * v + 1], color[3 * v + 2]);
    if (!own) c.multiply(body);
    const kind = f === 1 ? "glass" : f === 2 || f === 3 ? "chrome_metal" : f === 4 ? "rubber" : "truck_paint", k = kind + hex(c);
    if (!sets.has(k)) sets.set(k, { kind, c: c.clone(), p: [], n: [] });
    const s = sets.get(k);
    for (let j = 0; j < 3; j++) { const i = 3 * index[t + j]; s.p.push(position[i], position[i + 1], position[i + 2]); s.n.push(normal[i], normal[i + 1], normal[i + 2]); }
  }
  return [...sets.values()].map(({ kind, c: col, p, n }) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    return new THREE.Mesh(mergeVertices(g), material(kind, col));
  });
};
const want = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
for (const { name, type, params = {}, seed, color, make, add } of VEHICLES) {
  if (want.length && !want.includes(name)) continue;
  const m = make ? make(worldgen) : buildVehicle(type, params, seed), g = new THREE.Group(), body = new THREE.Color(color ?? m.palette[0]), list = m.parts.map((part) => ({ part, z: 0, pre: "" }));
  if (params.trailer && params.body !== "rigid") {
    const t = buildVehicle(type, { ...params, piece: "trailer", slot: 0, trailers: 1 }, seed); // hangs with its kingpin on the fifth wheel
    list.push(...t.parts.map((part) => ({ part, z: m.hitch.coupling - t.hitch.kingpin, pre: "trailer_" })));
  }
  if (add) list.push({ part: add(worldgen), z: 0, pre: "" });
  let tris = 0;
  for (const { part, z, pre } of list) {
    const meshes = split(add && part.name === "body" ? openCab(part.mesh) : part.mesh, body); tris += part.mesh.index.length / 3;
    part.mounts.forEach((q, i) => {
      // the mount steers, the part inside it rolls: drive() in models.ts turns both
      const mount = new THREE.Group(), roll = new THREE.Group(); mount.name = `${pre}${part.name}_mount_${i}`; roll.name = `${pre}${part.name}_${i}`;
      mount.position.set(q.position[0], q.position[1], q.position[2] + z); mount.rotation.set(...(q.rotation ?? [0, 0, 0]), "YXZ");
      if (q.steer) mount.userData.steer = q.steer;
      if (q.spin) roll.userData.spin = q.spin;
      meshes.forEach((me) => roll.add(me.clone()));
      g.add(mount.add(roll));
    });
  }
  const glb = Buffer.from(await new GLTFExporter().parseAsync(g, { binary: true }));
  fs.writeFileSync(path.join(OUT, name + ".glb"), glb);
  console.log(`${name}: ${new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join(" x ")} m, ${tris} triangles, ${(glb.length / 1e6).toFixed(2)} MB`);
}
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(VEHICLES.map((v) => v.name)) + "\n");
