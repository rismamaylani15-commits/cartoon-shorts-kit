// Danau hilang · THE PLACES. Metres, y up, the full lake's face at y = 0. The rig, and later the whirlpool, stand at the origin; right under it lies the salt mine (a set of its own, floor at y = 0).
// The bed is always the empty crater: while the lake is full its water hides it, so one world serves the full lake, the whirlpool, the empty hole and the lake that comes back.
import * as THREE from "three";
import { DAY, rgb, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { blooms, meadow, turf } from "../../kit/toon/grass";
import { plant, plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { cloud, skyDome } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { inkAll } from "../../kit/toon/ink";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { boil, lakeWater, runningWater } from "./water";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const NOON: Look = { ...DAY, sun: [-0.5, 0.7, 0.5], sea: { far: "#9fd3d6", mid: "#3fa6b8", near: "#17738f", stroke: "#c4e8ea", dark: "#1f7f97" }, fogD: [60, 700] };
/** the same day when the lake goes: a low, heavy light */
export const STORMY: Look = { ...NOON, lit: "#fff1dc", shade: "#837a9e", sky: [[0, "#c3ccd4"], [0.05, "#cdd0d4"], [0.12, "#bcc8da"], [0.22, "#8fa9cb"], [0.42, "#6486b6"], [0.7, "#4a6ca0"], [1, "#3a5a8c"]], fog: "#c3ccd4", sea: { far: "#8db9bd", mid: "#3f8f9c", near: "#1f6478", stroke: "#cfe4e2", dark: "#1d6274" } };
export const MINE: Look = { ...DAY, sun: [0.32, 0.86, 0.4], lit: "#f3f1ff", shade: "#7f86bd", cast: "#8f93c8", fog: "#2c3566", fogD: [16, 84], sky: DAY.sky.map(([h]) => [h, "#2c3566"]) as Look["sky"], sea: { far: "#8cc4d8", mid: "#4aa3c4", near: "#2a7fa8", stroke: "#e6f6fb", dark: "#2d7da2" }, character: { light: "#fffaf0", shade: "#c9cae8", ink: "#221a2c" } };

// ---------- 1 · the lake ----------
/** which way the canal leaves, its half width, how far down the crater goes */
export const CANAL = -1.02, HALF = 5.2, DEEP = 30;
const wob = noise({ seed: 21, freq: 0.9, octaves: 3 }), bump = noise({ seed: 5, freq: 0.05, octaves: 4 }), fine = noise({ seed: 8, freq: 0.22, octaves: 3 }), gap = (a: number) => Math.atan2(Math.sin(a - CANAL), Math.cos(a - CANAL));
/** how far the shore is in that direction */
export const shore = (a: number) => 50 + 5.5 * wob(Math.cos(a), Math.sin(a)) + 3 * wob(Math.cos(a) * 3, Math.sin(a) * 3 + 9);
export const ground = (x: number, z: number) => {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), S = shore(a), u = r - S, g = gap(a), side = Math.abs(g) < 1.4 ? Math.abs(Math.sin(g) * r) : 99, cut = 1 - sm(HALF - 0.6, HALF + 2.4, side), cliff = Math.exp(-((side / 15) ** 2));
  if (u < 0) { const run = 15 - 10 * cliff, d = sm(-0.12, 1, (-u - 2.6) / run) - sm(-0.12, 1, 0) * Math.max(0, 1 - Math.max(0, -u - 2.6) / run); return -0.25 - 1.55 * sm(0, 5, -u) - (DEEP - 1.8) * Math.max(0, d) ** 0.85 + (0.4 + 1.6 * d * (1 - 0.6 * d)) * bump(x * 2.4, z * 2.4) * sm(0, 4, -u) + 0.35 * fine(x, z) * sm(0, 4, -u) - 0.5 * cut * sm(4, 0, -u); }
  return -0.25 + 0.95 * sm(0, 6, u) + 0.5 * sm(4, 30, u) * (0.6 + bump(x, z)) + 26 * sm(240, 860, r) - 1.75 * cut;
};
/** a ring of ground from `from` to `to` metres outside the shore, its corners at the angles where the canal needs them */
const ring = (rows: ((S: number) => number)[]) => {
  const A: number[] = [], p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i < 300; i++) A.push((i / 300) * 2 * PI - PI);
  for (let i = -44; i <= 44; i++) A.push(CANAL + Math.sign(i) * (i / 44) ** 2 * 0.34 + 1e-4);
  A.sort((q, w) => q - w); const n = A.length;
  for (const f of rows) for (const a of A) { const r = f(shore(a)), x = Math.cos(a) * r, z = Math.sin(a) * r; p.push(x, ground(x, z), z); uv.push(x / 5, z / 5); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); ix.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** a strip of water that follows a line of points, `half` metres to each side */
const strip = (pts: V3[], half: (k: number) => number, bulge = 0, W = 12) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], P = pts.map((q) => new THREE.Vector3(...q)), side = new THREE.Vector3(-Math.sin(CANAL), 0, Math.cos(CANAL)), out = new THREE.Vector3(-Math.cos(CANAL), 0, -Math.sin(CANAL)); let L = 0; const len = [0];
  P.slice(1).forEach((q, i) => len.push((L += q.distanceTo(P[i]))));
  P.forEach((q, i) => { for (let j = 0; j <= W; j++) { const k = j / W, s = 2 * k - 1, c = q.clone().addScaledVector(side, s * half(i / (P.length - 1))).addScaledVector(out, bulge * (1 - s * s) * Math.min(1, (i / P.length) * 3)); p.push(...c.toArray()); uv.push(k, len[i] / L); } });
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j; ix.push(a, a + 1, a + W + 1, a + 1, a + W + 2, a + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return { g, L };
};
export const LIP = shore(CANAL) - 4.5, onCanal = (r: number, y = 0): V3 => [Math.cos(CANAL) * r, y, Math.sin(CANAL) * r];
/** the tree the fisherman ties his boat to, where he lands, and the house that looks at the lake */
const spot = (a: number, u: number): V3 => { const r = shore(a) + u, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, ground(x, z), z]; };
export const TREE = spot(1.12, 3.2), LANDING = spot(1.12, -2.2), /** where he stands when the lake is gone, across from the fall */ RIM = spot(0.99, 2.8), HOUSE = spot(-2.05, 17), PIT = spot(-2.62, 34);
export const danau = () => {
  const g = new THREE.Group(), r = rng(3), bed = mesh(ring([(S) => 0.4, ...[0.1, 0.2, 0.3].map((k) => (S: number) => S * k), ...Array.from({ length: 34 }, (_, i) => (S: number) => S - 30 + i * 0.93), (S) => S + 1.4]), toon({ color: "#ffffff", coat: "earth", coatK: 0.55, relief: 0.45, vertexColors: true, side: THREE.DoubleSide }));
  // the layers of the ground, from the beach down to the salt
  { const P = bed.geometry.attributes.position, C = new Float32Array(P.count * 3), L = ([[1, "#d8b27e"], [-1.6, "#c99a66"], [-3.2, "#7d5a48"], [-5, "#a8683f"], [-9, "#c07a48"], [-12, "#94614c"], [-16, "#b98a68"], [-21, "#a99aa6"], [-25, "#d9d2dc"], [-40, "#b7aab0"]] as [number, string][]).map(([y, c]) => ({ y, c: rgb(c) }));
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 0.9 * fine(P.getX(i) * 0.6, P.getZ(i) * 0.6), k = Math.max(1, L.findIndex((q) => q.y < y) === -1 ? L.length - 1 : L.findIndex((q) => q.y < y)), a = L[k - 1], b = L[k], c = a.c.clone().lerp(b.c, sm(0.55, 1, (a.y - y) / (a.y - b.y))); C.set([c.x, c.y, c.z], 3 * i); }
    bed.geometry.setAttribute("color", new THREE.BufferAttribute(C, 3)); }
  const green = turf(ring([1.4, 2.2, 3.2, 4.5, 6, 9, 14, 22, 32, 46, 66, 95, 140, 200, 270, 360, 480, 640, 850, 1300].map((u) => (S: number) => S + u)), "lawn", [TREE[0], TREE[2]], 26);
  bed.castShadow = false; bed.userData.noInk = true; bed.receiveShadow = true;
  const water = lakeWater(68), canal = strip([460, 300, 200, 150, 120, 100, 85, 72, 64, 58, LIP + 3, LIP].map((q) => onCanal(q, -0.12)), () => HALF + 1.6), run = runningWater(canal.g, [2 * HALF + 3, canal.L], { speed: 1.2, foam: 0.12, blue: "#3c9db2", pale: "#c4e8ea", edge: 0.01 });
  const drop = Array.from({ length: 26 }, (_, i): V3 => { const t = (i / 25) * 2.42; return onCanal(LIP + 1.5 - 1.5 * Math.min(1, t * 2) - 3.4 * t, -0.1 - 4.9 * t * t); }), sheet = strip(drop, (k) => HALF + 0.9 + 0.8 * k, 1.1), fall = runningWater(sheet.g, [2 * HALF + 2, sheet.L], { speed: 13, foam: 0.74, edge: 0.05 }), foam = put(boil(6.5, 60, 4), onCanal(LIP - 9.5, -DEEP + 2.2)), rush = runningWater(strip([110, 85, 72, 64, 58, LIP + 3, LIP + 1.4, LIP].map((q) => onCanal(q, -0.1)), () => HALF + 1.2).g, [2 * HALF + 2, 62], { speed: 7, foam: 0.5, edge: 0.02 });
  // the tree the lake takes: it stands in a group of its own, so it can lean and go
  const oak = put(new THREE.Group().add(plant("oak", { at: [0, 0, 0], h: 7.6, k: 0.5, turn: 1 })), [TREE[0], TREE[1] - 0.1, TREE[2]]);
  // trees: near the shore in groups, a closed wood behind; none on the canal, the house, the mine or the landing
  const free = (x: number, z: number, w: number) => { const a = Math.atan2(z, x), q = Math.hypot(x, z); return !(Math.abs(gap(a)) < 1 && Math.abs(Math.sin(gap(a)) * q) < 9 + w) && ([[HOUSE, 13], [PIT, 24], [TREE, 8 + w]] as const).every(([p, d]) => Math.hypot(x - p[0], z - p[2]) > d); };
  const wood = (n: number, a: number, b: number, h: number) => { const L: { p: V3; h: number; k: number }[] = []; while (L.length < n) { const q = r() * 2 * PI, d = shore(q) + a + (b - a) * r(), x = Math.cos(q) * d, z = Math.sin(q) * d; if (free(x, z, 2)) L.push({ p: [x, ground(x, z) - 0.1, z], h: h * (0.75 + 0.5 * r()), k: 0.25 + 0.5 * r() }); } return (i: number) => L[i]; };
  g.add(bed, green, water, run, fall, foam, rush, skyDome(),
    plants(["oak", "maple"], 34, 5, wood(34, 6, 30, 8.5)), plants(["hazel", "hawthorn"], 46, 6, wood(46, 3, 24, 1.7)), plants(["oak_far", "maple_far"], 230, 7, wood(230, 45, 150, 10)), plants(["oak_far"], 260, 8, wood(260, 150, 330, 13)),
    oak,
    ...[TREE].flatMap((q, i) => { const o = { preset: "lawn" as const, at: [q[0], q[2]] as [number, number], r: 22, h: 0.2, seed: 7 + i, height: ground, bare: (x: number, z: number) => Math.hypot(x, z) < shore(Math.atan2(z, x)) + 1.5 }; return [meadow(o), blooms(o)]; }),
    put(model("lake_house", { px: 2.2, line: 1.1, angle: 30 }), [HOUSE[0], HOUSE[1] - 0.15, HOUSE[2]], Math.atan2(-HOUSE[0], -HOUSE[2])), put(model("headframe", { px: 2.2, line: 1.1, angle: 30 }), [PIT[0], PIT[1] - 0.1, PIT[2]], Math.atan2(-PIT[0], -PIT[2])),
    ...([[-150, 95, -330, 120, 1], [90, 130, -380, 150, 2], [260, 90, -200, 110, 3], [-300, 100, 60, 120, 4], [180, 105, 260, 130, 5], [-80, 120, 330, 140, 6]] as const).map(([x, y, z, w, n]) => cloud([x, y, z], w, n)));
  return Object.assign(g, { userData: { water, run, rush, fall, foam, oak } });
};
/** the rig with its drill; the drill turns about its own axis */
export const rigSet = () => { const g = new THREE.Group(), drill = model("drill_string", { px: 2, line: 1, angle: 40 }); g.add(model("oil_rig", { px: 2.1, line: 1, angle: 40 }), drill); return Object.assign(g, { userData: { drill } }); };

// ---------- 2 · the salt mine ----------
export const ROOF = 9;
const vein = noise({ seed: 31, freq: 0.16, octaves: 4 }), dent = noise({ seed: 33, freq: 0.5, octaves: 3 });
const strata = (y: number, x: number, z: number) => { const q = y + 0.55 * vein(x * 0.6, z * 0.6), b = Math.sin(q * 2.6) * 0.5 + 0.5; return 1 - 0.34 * b ** 8 - 0.14 * (Math.sin(q * 7.1 + 1) * 0.5 + 0.5) ** 4; };
const salted = (geo: THREE.BufferGeometry, f: (p: THREE.Vector3) => void) => {
  const P = geo.attributes.position, C = new Float32Array(P.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); f(v); P.setXYZ(i, v.x, v.y, v.z); const k = strata(v.y, v.x, v.z); C.set([k, k * 1.0, Math.min(1, k * 1.03)], 3 * i); }
  geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.computeVertexNormals(); return geo;
};
const SALT = () => toon({ color: "#f6f1f6", shade: "#8e90c4", coat: "cement", coatK: 0.7, relief: 1, vertexColors: true, side: THREE.DoubleSide });
export const LAMPS: V3[] = [[-4.1, 5.2, 4.9], [4.1, 5.2, -4.9], [-4.1, 5.2, -22.9], [4.1, 5.2, -22.9], [-22.9, 5.2, 4.1], [22.9, 5.2, -4.1]];
export const tambang = () => {
  const g = new THREE.Group(), salt = SALT(), r = rng(12), glow = toon({ color: "#fff3c4", glow: 1 }), cable = toon({ color: "#2b2430" });
  for (let i = -4; i < 4; i++) for (let k = -4; k < 4; k++) {
    const cx = 9 + 18 * i, cz = 9 + 18 * k, near = Math.hypot(cx, cz) < 30, geo = salted(new THREE.BoxGeometry(9, ROOF + 1, 9, near ? 26 : 9, near ? 28 : 9, near ? 26 : 9), (p) => { const x = p.x + cx, z = p.z + cz, y = p.y + ROOF / 2, w = 0.93 + 0.1 * Math.abs((2 * y) / ROOF - 1) ** 3 + 0.05 * vein(x + z, y * 1.4) + 0.022 * dent(x * 1.3 + z, y * 1.3), rnd = 1 - 0.07 * Math.min(1, (Math.abs(p.x) * Math.abs(p.z)) / 20.25) ** 5; p.set(cx + p.x * w * rnd, y, cz + p.z * w * rnd); });
    const m = mesh(geo, salt); m.userData.noEdges = true; g.add(m);
  }
  const disc = (N: number, y: (x: number, z: number) => number, r0: number) => { const S = 96, p: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) for (let j = 0; j < S; j++) { const q = r0 + 108 * (i / N) ** 2, a = (j / S) * 2 * PI, x = Math.cos(a) * q, z = Math.sin(a) * q; p.push(x, y(x, z), z); } for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); ix.push(a, b, a + S, b, b + S, a + S); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); return salted(q, () => {}); };
  const floor = mesh(disc(60, (x, z) => { const q = Math.hypot(x, z) + 0.7 * vein(x, z); return 0.1 * vein(x * 1.5, z * 1.5) * sm(5, 12, q) - 0.2 * (1 - sm(1.2, 3.1, q)); }, 0.01), salt), roof = mesh(disc(70, (x, z) => ROOF + 0.3 * vein(x * 1.2, z * 1.2) + 0.1 * dent(x, z), 0.27), salt), wall = mesh(salted(new THREE.CylinderGeometry(80, 80, ROOF + 2, 96, 8, true).translate(0, ROOF / 2, 0), () => {}), salt);
  // the bore: a ragged pipe up into the dark
  const bore = mesh(new THREE.CylinderGeometry(0.3, 0.27, 7, 28, 6, true).translate(0, ROOF + 3.3, 0), toon({ color: "#5d6296", side: THREE.DoubleSide }));
  for (const m of [floor, roof, wall, bore]) { m.castShadow = false; m.userData.noEdges = m.userData.noInk = true; }
  g.add(floor, roof, wall, bore);
  // lamps on the pillars, a cable from one to the next
  const lamps = LAMPS.map((p) => { const b = mesh(new THREE.SphereGeometry(0.17, 20, 14), glow, p), h = halo("#ffd98a", 2.6, 0.55), cage = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.12, 18), cable, [p[0], p[1] + 0.2, p[2]]); h.position.set(...p); b.castShadow = false; g.add(b, h, cage); return b; });
  // spilled salt against the pillars
  for (let i = 0; i < 26; i++) { const sx = r() > 0.5 ? 1 : -1, x = sx * (3.9 + 0.5 * r()), z = -42 + 56 * r(), h = 0.25 + 0.55 * r(), c = mesh(salted(new THREE.ConeGeometry(h * 1.9, h, 26, 6).translate(x, h / 2 - 0.03, z), (p) => { p.x += 0.16 * dent(p.x * 2, p.z * 2 + p.y); p.z += 0.16 * dent(p.z * 2, p.x * 2); }), salt); g.add(c); }
  inkAll(g, { px: 2.2, line: 1, angle: 50 });
  g.add(skyDome());
  // the hole grows: the ground round it gives way, further out it stays where it is
  const P = roof.geometry.attributes.position, rest = Float32Array.from(P.array), WIDE = 6;
  const hole = (R: number) => {
    for (let i = 0; i < P.count; i++) { const x = rest[3 * i], z = rest[3 * i + 2], q = Math.hypot(x, z); if (q > WIDE) continue; const a = Math.atan2(z, x), rag = R * (1 + (R > 0.4 ? 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7) : 0)), w = rag + ((q - 0.27) * (WIDE - rag)) / (WIDE - 0.27); P.setXYZ(i, (x / q) * w, rest[3 * i + 1], (z / q) * w); }
    P.needsUpdate = true; bore.scale.set(R / 0.27, 1, R / 0.27);
  };
  return Object.assign(g, { userData: { lamps, salt, hole } });
};
