// Tabrak kereta · THE PLACES. Metres, y up. The field: the rails run along X through the origin (the engines meet at x = 0), the ground rises on both sides like
// the banks of a stadium. The boiler: the inside of an engine as big as a hall, its axis along X.
import * as THREE from "three";
import { DAY, DUSK, metal, toon, type Look, type V3 } from "../../kit/toon/look";
import { drive, model } from "../../kit/toon/models";
import { board, mesh } from "../../kit/toon/props";
import { blooms, meadow, turf } from "../../kit/toon/grass";
import { plants } from "../../kit/toon/plants";
import { telegraph } from "../../kit/toon/places";
import { put } from "../../kit/toon/player";
import { cloud, skyDome } from "../../kit/toon/world";
import { crowd, type Spectator } from "../../kit/toon/crowd";
import { inkAll } from "../../kit/toon/ink";
import { paint, rng, signTex } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const NOON: Look = { ...DAY, sun: [-0.42, 0.72, 0.55], fogD: [70, 760] };
/** the same evening: "sebelum malam" */
export const EVENING: Look = { ...DUSK, sun: [-0.66, 0.36, 0.55], lit: "#f4c4a4", shade: "#8a6a94", cast: "#a898c8", fogD: [50, 640], character: { ...DUSK.character, light: "#f2bfa4", shade: "#c4938a" } };
export const STEAM: Look = { ...DAY, sun: [0.25, 0.8, 0.55], lit: "#ffe9d0", shade: "#6a5a5e", cast: "#94847e", fog: "#3c2c2a", fogD: [16, 60], sky: DAY.sky.map(([h]) => [h, "#3c2c2a"]) as Look["sky"], character: { light: "#fff4e8", shade: "#d8c4d0", ink: "#22161c" } };

// ---------- 1 · the field ----------
const swell = noise({ seed: 14, freq: 0.03, octaves: 4 }), rag = noise({ seed: 4, freq: 0.35, octaves: 3 });
/** the top of the rail; how much smaller than life the trains are; half the gauge */
export const RAIL = 0.42, KS = 0.72, GAUGE = 0.72 * KS;
/** level ground for the buildings: x, z, radius, height */
const PADS: [number, number, number, number][] = [[6.5, -37, 12, 2.4], [27, -12, 10, 0.15], [17, -20, 4, 0.5]];
export const ground = (x: number, z: number) => {
  const d = Math.abs(z), bank = 8.5 * sm(11, 62, d) + 0.9 * swell(x, z) * sm(9, 24, d) + 15 * sm(260, 900, Math.hypot(x, z)) * sm(20, 120, d);
  return PADS.reduce((h, [px, pz, r, y]) => { const k = 1 - sm(r, r + 9, Math.hypot(x - px, z - pz)); return h * (1 - k) + k * y; }, bank);
};
const grid = () => {
  const line = (near: number, step: number, far: number[]) => { const a: number[] = []; for (let v = 0; v <= near; v += step) a.push(v); a.push(...far); return [...a.slice(1).map((v) => -v).reverse(), ...a]; },
    X = line(96, 3, [104, 116, 134, 160, 200, 260, 340, 460, 640, 900, 1300]), Z = line(72, 1.5, [76, 84, 96, 114, 140, 180, 240, 330, 460, 640, 900, 1300]), p: number[] = [], uv: number[] = [], ix: number[] = [], n = X.length;
  for (const z of Z) for (const x of X) { p.push(x, ground(x, z), z); uv.push(x / 5, z / 5); }
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** half the width of the bare earth beside the rails */
export const BARE = (x: number) => 4.6 + 0.9 * rag(x * 0.4, 3);
const track = () => {
  const g = new THREE.Group(), L = 2400, strip = (half: (x: number, s: number) => number, y: (k: number) => number, rows: number, tile: number) => {
    const p: number[] = [], uv: number[] = [], ix: number[] = [], X: number[] = []; for (let x = -120; x <= 120; x += 0.8) X.push(x); X.unshift(-1200, -400, -200); X.push(200, 400, 1200);
    for (const x of X) for (let j = 0; j <= rows; j++) { const s = (2 * j) / rows - 1, z = s * half(x, Math.sign(s)); p.push(x, y(s), z); uv.push(x / tile, z / tile); }
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j; ix.push(a, a + 1, a + rows + 1, a + 1, a + rows + 2, a + rows + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return q;
  };
  const bed = paint("ballast"), dirt = mesh(strip((x, s) => 4.6 + 0.9 * rag(x * 0.4, 3 + 6 * s), () => 0.035, 2, 5), toon({ color: "#d9a870", coat: "earth", coatK: 1.1 })), stones = mesh(strip((x, s) => 1.75 + 0.1 * rag(x, 9 * s), (s) => 0.22 - 0.24 * sm(0.62, 1, Math.abs(s)), 12, bed.size[0]), toon({ map: bed.map, color: "#d8cabf" }));
  for (const m of [dirt, stones]) { m.castShadow = false; m.userData.noInk = true; g.add(m); }
  const old = paint("old_wood"), tie = board(0.3, 0.16, 2.1, toon({ map: old.map, color: "#b98a6c" }), old), ties = new THREE.InstancedMesh(tie.geometry, tie.material, 401), q = new THREE.Object3D(), r = rng(8);
  for (let i = 0; i < 401; i++) { q.position.set((i - 200) * 0.66, 0.24, 0.05 * (r() - 0.5)); q.rotation.y = 0.03 * (r() - 0.5); q.updateMatrix(); ties.setMatrixAt(i, q.matrix); }
  ties.castShadow = ties.receiveShadow = true; ties.frustumCulled = false; inkAll(ties, { px: 2 }); g.add(ties);
  const steel = metal("steel", { spec: 0.5 });
  for (const s of [-1, 1]) for (const [h, w, y] of [[0.035, 0.15, RAIL - 0.1], [0.05, 0.035, RAIL - 0.06], [0.05, 0.08, RAIL - 0.025]]) { const m = mesh(new THREE.BoxGeometry(L, h, w), steel, [0, y, s * GAUGE]); m.receiveShadow = true; inkAll(m, { px: 1.6, line: 0.8 }); g.add(m); }
  return g;
};
/** a sign board's face: words on painted wood, turned to +Z */
export const words = (text: string | string[], w: number, h: number, o: { back?: string; ink?: string; face?: "stencil" | "roman"; border?: string; scale?: number[] } = {}) => {
  const t = signTex(text, { w, h, back: o.back ?? "#fdf4e0", ink: o.ink ?? "#a02a1c", face: o.face ?? "roman", border: o.border, scale: o.scale }), m = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map })); m.userData.noInk = true; m.castShadow = false; return m;
};
/** an engine with its wagons, 0 = the tip of its cowcatcher, running to +X (`dir` 1) or −X (−1). at(x) puts its tip at x: the wheels roll with it */
export const train = (kind: "red" | "green", dir: 1 | -1, cars = ["boxcar", "boxcar_blue", "boxcar_brick"]) => {
  const g = new THREE.Group(), loco = model("steam_" + kind, { px: 2.6, line: 1.2, angle: 34 }), plate = words(kind === "red" ? "1001" : "999", 1.0, 0.46, { back: "#f2c14a", ink: "#3a1c14" }), wagons = cars.map((n) => model(n, { px: 2.4, line: 1.1, angle: 34 }));
  const TIP = 12.05, GAP = 9.6; // metres of the model before it is made smaller
  loco.position.z = -TIP; plate.position.set(0, 2.62, 9.8); loco.add(plate);
  wagons.forEach((w, i) => { w.position.z = -TIP - 10.7 - GAP - 18.4 * i;
    for (const s of [-1, 1]) { const b = words([["TABRAKAN", "KERETA"], ["GRATIS", "MASUK"], ["KOTA", "CRUSH"]][i % 3], 5.4, 2.3, { back: ["#fff3d6", "#ffe08a", "#fff3d6"][i % 3], ink: ["#b02a1a", "#1f4f8a", "#7a2a18"][i % 3] }); b.position.set(s * 1.56, 3.1, -4.9); b.rotation.y = (s * PI) / 2; w.add(b); } });
  g.add(loco, ...wagons); g.scale.setScalar(KS); g.rotation.y = (dir * PI) / 2; g.position.y = RAIL;
  let x0: number | undefined;
  return Object.assign(g, { loco, wagons, at: (x: number) => { x0 ??= x; g.position.x = x; g.children.forEach((c) => drive(c, (dir * (x - x0!)) / KS)); } });
};
/** the length of the engine, tip to tender, as it stands in the field */
export const ENGINE = 22.6 * KS;
export const DEPOT: V3 = [27, 0.12, -10.5], TENT: V3 = [6.5, 2.35, -37], BOOTH: V3 = [15.4, 0, -10.4], STAND: V3 = [-11, 0.1, -12.6], TOWER: [number, number] = [17, -20];
/** no spectator stands here: x, z, radius (the places of the actors and the camera) */
const FREE: V3[] = [[-2, 12, 9], [42, -7, 7.5]];
export const padang = () => {
  const g = new THREE.Group(), r = rng(3), green = turf(grid(), "lawn", [0, 6], 30), at = (x: number, z: number, y = 0): V3 => [x, ground(x, z) + y, z];
  const M = { px: 2.2, line: 1.1, angle: 34 }, tent = put(model("circus_tent", { ...M, line: 0.9 }), TENT, 0.35), depot = put(model("depot", M), DEPOT), booth = put(model("ticket_booth", M), at(BOOTH[0], BOOTH[2]), 0.45), stand = put(model("grandstand", M), at(STAND[0], STAND[2]), 0.12), tower = put(model("water_tower", M), at(...TOWER), 0.9);
  const name = words("CRUSH", 3.4, 0.64, { back: "#fdf4e0", ink: "#2a3f58" }), tickets = words("KARCIS", 1.9, 0.44, { back: "#fdf4e0", ink: "#b02a1a" }); name.position.set(0, 4.02, 3.04); const side = put(mesh(new THREE.BoxGeometry(3.6, 0.8, 0.1), toon({ color: "#fdf4e0" })), [5.5, 4.0, -0.2], PI / 2), again = words("CRUSH", 3.4, 0.64, { back: "#fdf4e0", ink: "#2a3f58" }); again.position.z = 0.056; inkAll(side, M); side.add(again); depot.add(name, side); tickets.position.set(0, 2.9, 0.81); booth.add(tickets);
  const town = new THREE.Group().add(tent, depot, booth, stand, tower);
  // the rope that keeps the people away: posts on both sides
  const rope: THREE.Object3D[] = [], post = toon({ color: "#fff3e0" }), cord = toon({ color: "#c8402c" });
  for (const s of [-1, 1]) { const z0 = s * 8.6; for (let x = -60; x < 60; x += 3) { const p = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 12), post, at(x, z0, 0.42)), a = new THREE.Vector3(...at(x, z0, 0.78)), b = new THREE.Vector3(...at(x + 3, z0, 0.78)), m = a.clone().lerp(b, 0.5).setY((a.y + b.y) / 2 - 0.3), c = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 10, 0.022, 7), cord); inkAll(p, { px: 1.8, edges: false }); inkAll(c, { px: 1.4, edges: false }); const u = new THREE.Group().add(p, c); u.userData.side = s; u.userData.x = x; rope.push(u); } }
  // the people: on the banks, on the steps, none in a building or on the rails
  const people: Spectator[] = [], open = (x: number, z: number) => Math.hypot(x - TENT[0], z - TENT[2]) > 12.5 && !(Math.abs(x - DEPOT[0]) < 7.6 && z > -15.5 && z < -4) && Math.hypot(x - BOOTH[0], z - BOOTH[2]) > 2.6 && Math.hypot(x - TOWER[0], z - TOWER[1]) > 3 && !(Math.abs(x - STAND[0]) < 7.4 && z > -18.6 && z < -11), clear = (x: number, z: number) => open(x, z) && FREE.every(([a, b, q]) => Math.hypot(x - a, z - b) > q);
  while (people.length < 9000) { const s = r() < 0.55 ? -1 : 1, z = s * (9.6 + 60 * r() ** 1.45), x = (r() - 0.5) * (90 + 1.6 * Math.abs(z)); if (clear(x, z)) { const l = Math.hypot(x * 0.5, z), bx = x + (8 * x) / l, bz = z + (16 * z) / l; people.push({ p: at(x, z), to: [-x * 0.5, -z], from: at(bx, bz) }); } }
  for (let i = 0; i < 6; i++) for (let k = 0; k < 15; k++) if (r() < 0.93) { const v = new THREE.Vector3(-5.6 + 0.8 * k + 0.25 * (r() - 0.5), 0.45 * (i + 1) + 0.02, -0.8 * i).applyEuler(stand.rotation).add(stand.position); people.push({ p: v.toArray() as V3, to: [-v.x * 0.3, -v.z], from: at(v.x - 3, -19 - 0.6 * i) }); }
  const folk = crowd(people), far = (x: number, z: number) => Math.hypot(x, z) > 1 && Math.abs(z) > 74;
  const wood = (n: number, a: number, b: number, h: number) => { const L: { p: V3; h: number; k: number }[] = []; while (L.length < n) { const q = r() * 2 * PI, d = a + (b - a) * r(), x = Math.cos(q) * d * 1.25, z = Math.sin(q) * d; if (far(x, z)) L.push({ p: at(x, z, -0.1), h: h * (0.75 + 0.5 * r()), k: 0.25 + 0.5 * r() }); } return (i: number) => L[i]; };
  const bare = (x: number, z: number) => Math.abs(z) < 4.6 + 0.9 * rag(x * 0.4, 3 + 6 * Math.sign(z)) || !open(x, z), patches = ([[-1, 10, 15], [38, -10, 14]] as const).map(([x, z, q], i) => ({ preset: "lawn" as const, at: [x, z] as [number, number], r: q, h: 0.24, seed: 7 + i, height: ground, bare }));
  g.add(green, track(), skyDome(), town, ...rope, folk, ...patches.flatMap((p) => [meadow(p), blooms({ ...p, flowers: 0.5 })]),
    telegraph(Array.from({ length: 23 }, (_, i): V3 => [-252 + 24 * i, 0.05, -6.5]), 6.4),
    plants(["oak", "maple"], 26, 5, wood(26, 80, 112, 8.5)), plants(["oak_far", "maple_far"], 240, 7, wood(240, 96, 200, 10)), plants(["oak_far"], 280, 8, wood(280, 190, 380, 13)),
    ...([[-150, 95, -330, 120, 1], [70, 125, -380, 150, 2], [260, 90, -200, 110, 3], [-300, 100, 60, 120, 4], [180, 105, 260, 130, 5], [-80, 120, 330, 140, 6]] as const).map(([x, y, z, w, n]) => cloud([x, y, z], w, n)));
  return Object.assign(g, { userData: { folk, tent, depot, booth, stand, tower, rope } });
};

// ---------- 2 · inside the boiler ----------
export const SHELL = 4.2, LONG = 26, SURFACE = 0.55;
/** the fire tubes: y, z of each */
export const TUBES: [number, number][] = [[-0.55, -2.4], [-0.55, -0.85], [-0.55, 0.85], [-0.55, 2.4], [-1.75, -1.7], [-1.75, 0], [-1.75, 1.7], [-2.85, -0.85], [-2.85, 0.85]];
export const ketel = () => {
  const g = new THREE.Group(), r = rng(6), iron = toon({ color: "#9a8a80", coat: "cement", coatK: 0.8, relief: 0.8, side: THREE.DoubleSide }), seam = metal("iron"), rivet = metal("iron", { spec: 0.4 }), dots: V3[] = [];
  const shell = mesh(new THREE.CylinderGeometry(SHELL, SHELL, LONG, 72, 1, true).rotateZ(PI / 2), iron), plate = (x: number) => mesh(new THREE.CircleGeometry(SHELL, 72), iron, [x, 0, 0], [0, x < 0 ? PI / 2 : -PI / 2, 0]);
  shell.castShadow = false; shell.userData.noInk = true; g.add(shell);
  for (const x of [-LONG / 2, LONG / 2]) { const p = plate(x); p.castShadow = false; p.userData.noInk = true; g.add(p); for (let i = 0; i < 40; i++) dots.push([x - Math.sign(x) * 0.05, Math.cos((i / 40) * 2 * PI) * (SHELL - 0.35), Math.sin((i / 40) * 2 * PI) * (SHELL - 0.35)]); }
  // the seams of the shell: a band and two rows of rivets
  for (let x = -10.4; x < 11; x += 5.2) { const b = mesh(new THREE.CylinderGeometry(SHELL - 0.07, SHELL - 0.07, 0.95, 72, 1, true).rotateZ(PI / 2), toon({ color: "#84746c", coat: "cement", coatK: 0.8, side: THREE.DoubleSide }), [x, 0, 0]); b.castShadow = false; b.userData.noInk = true; g.add(b, ...[-0.475, 0.475].map((d) => { const e = mesh(new THREE.TorusGeometry(SHELL - 0.06, 0.035, 8, 96).rotateY(PI / 2), seam, [x + d, 0, 0]); e.userData.noInk = true; return e; })); for (const d of [-0.26, 0.26]) for (let i = 0; i < 56; i++) { const a = (i / 56) * 2 * PI; dots.push([x + d, Math.cos(a) * (SHELL - 0.1), Math.sin(a) * (SHELL - 0.1)]); } }
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 14, 10), rivet, dots.length), q = new THREE.Object3D(); dots.forEach((d, i) => { q.position.set(...d); q.updateMatrix(); heads.setMatrixAt(i, q.matrix); }); inkAll(heads, { px: 1.6, edges: false }); heads.frustumCulled = false; g.add(heads);
  // long stays under the roof hold the two ends together
  for (const [y, z] of [[2.7, -1.5], [3.05, 0], [2.7, 1.5]]) { const s = mesh(new THREE.CylinderGeometry(0.07, 0.07, LONG, 14).rotateZ(PI / 2), seam, [0, y, z]); inkAll(s, { px: 2, edges: false }); g.add(s); }
  // the tubes the fire blows through: copper, hot from the end at −X
  const hot = TUBES.map(([y, z]) => { const geo = new THREE.CylinderGeometry(0.42, 0.42, LONG, 36, 60, true).rotateZ(PI / 2), P = geo.attributes.position, C = new Float32Array(P.count * 3), a = new THREE.Color("#ff7a24"), b = new THREE.Color("#cf6030"); a.convertLinearToSRGB(); b.convertLinearToSRGB(); for (let i = 0; i < P.count; i++) { const c = a.clone().lerp(b, sm(-12, 8, P.getX(i))); C.set([c.r, c.g, c.b], 3 * i); } geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); const m = mesh(geo, toon({ color: "#ffffff", vertexColors: true, spec: 0.35, glow: 0.18, side: THREE.DoubleSide }), [0, y, z]); inkAll(m, { px: 2.4, edges: false }); g.add(m); return m; });
  // the water: a wavy skin; its body tints what lies under it
  const N = [150, 48], wide = Math.sqrt(SHELL ** 2 - SURFACE ** 2) - 0.02, top = new THREE.PlaneGeometry(LONG - 0.1, 2 * wide, N[0], N[1]).rotateX(-PI / 2), rest = Float32Array.from(top.attributes.position.array), skin = mesh(top, toon({ color: "#38b4d8", opacity: 0.3, spec: 0.9, side: THREE.DoubleSide }), [0, SURFACE, 0]); skin.castShadow = false; skin.userData.noInk = true; skin.renderOrder = 2;
  // bubbles leave the hot tubes, climb, and break at the skin
  const B = Array.from({ length: 520 }, () => { const [y, z] = TUBES[Math.floor(r() * TUBES.length)]; return { x: -LONG / 2 + (LONG - 6) * r(), y: y + 0.4, z: z + 0.6 * (r() - 0.5), s: 0.05 + 0.15 * r() ** 2, v: 1.1 + 1.1 * r(), p: r() * 9 }; }), bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), toon({ color: "#dff6fb", spec: 0.8, glow: 0.35 }), B.length); bub.frustumCulled = false; bub.castShadow = false; inkAll(bub, { px: 1.6, edges: false });
  // rings where they broke
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.88, 1, 36).rotateX(-PI / 2), toon({ color: "#f4fdff", glow: 1, opacity: 0.85, side: THREE.DoubleSide }), B.length); ring.frustumCulled = false; ring.renderOrder = 3; ring.userData.noInk = true;
  g.add(skin, bub, ring);
  const wave = noise({ seed: 9, freq: 0.5, octaves: 2 });
  /** boil = how the water heaves; few = the size of the bubbles (0 = pressed flat, none) */
  const at = (t: number, boil = 1, few = 1) => {
    const P = top.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, boil * (0.07 * Math.sin(rest[3 * i] * 1.7 + t * 5) + 0.12 * wave(rest[3 * i] * 1.4 + t * 2.2, rest[3 * i + 2] * 1.6 - t * 1.4))); P.needsUpdate = true; top.computeVertexNormals();
    B.forEach((b, i) => { const way = SURFACE - b.y, T = way / b.v + 0.5, a = (t + b.p * T) % T, y = Math.min(SURFACE, b.y + b.v * a), broke = a - way / b.v; q.rotation.set(0, 0, 0); q.position.set(b.x + 0.08 * Math.sin(5 * a + b.p), y, b.z + 0.08 * Math.cos(4 * a + b.p)); q.scale.setScalar(broke > 0 ? 1e-4 : few * b.s * (0.5 + 0.6 * Math.min(1, a / (way / b.v))) + 1e-4); q.updateMatrix(); bub.setMatrixAt(i, q.matrix); q.position.y = SURFACE + 0.13; q.scale.setScalar(broke > 0 ? few * b.s * (1 + 2.4 * broke) * (broke > 0.46 ? 0.01 : 1) : 1e-4); q.updateMatrix(); ring.setMatrixAt(i, q.matrix); });
    bub.instanceMatrix.needsUpdate = ring.instanceMatrix.needsUpdate = true;
  };
  return Object.assign(g, { userData: { at, hot, shell } });
};
