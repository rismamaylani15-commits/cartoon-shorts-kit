// Air mancur · THE PLACES. Metres, y up. 1 the garden: the palace front to −Z, a gravel avenue down to the great basin at the origin and on to the long water at +Z, clipped hedges on both sides,
// woods behind them, and to −X a hill with the reservoir on it. 2 under the garden: a vaulted gallery with the great pipes. 3 the river with the fourteen wheels, a wooded hill and an
// aqueduct on it. 4 the dry canal that never got its water.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { blooms, flowers, meadow, turf } from "../../kit/toon/grass";
import { leaves, plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { rock } from "../../kit/toon/terrain";
import { cloud, mist, skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { boil } from "../danau_hilang/water";
import { OPEN, jet, pond, type Jet, type Win } from "./water";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k, M = { px: 2.2, line: 1.1, angle: 34 };
export const SUNNY: Look = { ...DAY, sun: [-0.5, 0.66, 0.56], fogD: [70, 700] };
/** under the ground: lantern light on stone */
export const VAULT: Look = { ...DAY, sun: [0.25, 0.75, 0.6], lit: "#d8c4a8", shade: "#5a5068", cast: "#75667e", fog: "#2a2436", fogD: [8, 40], sky: DAY.sky.map(([h]) => [h, "#2a2436"]) as Look["sky"], character: { light: "#ffe9cc", shade: "#d0b8b0", ink: "#1c1420" } };
/** a hot late afternoon with war in the air */
export const LATE: Look = { ...DAY, sun: [-0.62, 0.44, 0.5], lit: "#fff0d2", shade: "#8d7296", cast: "#b98a84", fog: "#efcf9e", fogD: [60, 620], cloud: { top: "#fff3dd", low: "#c9a3b4" }, sky: [[0, "#ffd99a"], [0.05, "#ffdfa8"], [0.12, "#f6dcb4"], [0.2, "#cfd2c4"], [0.32, "#94bcc8"], [0.5, "#6a9fc4"], [0.75, "#4f86ba"], [1, "#3d6fa6"]], character: { light: "#fff6e6", shade: "#f0dcd4", ink: "#2b1a20" } };

// ---------- ground ----------
const swell = noise({ seed: 31, freq: 0.02, octaves: 3 }), ridge = noise({ seed: 12, freq: 0.0075, octaves: 5 }), rag = noise({ seed: 6, freq: 0.4, octaves: 3 }), leafy = noise({ seed: 41, freq: 1.4, octaves: 2 });
const run = (a: number, b: number, d: number) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); }, OUT = [230, 262, 300, 345, 400, 470, 560, 680, 840, 1060, 1350], far = (a: number, b: number, d: number) => [...OUT.map((v) => -v).reverse().filter((v) => v < a - 6), ...run(a, b, d), ...OUT.filter((v) => v > b + 6)];
const sheet = (X: number[], Z: number[], y: (x: number, z: number) => number, tile = 5) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = X.length;
  for (const z of Z) for (const x of X) { p.push(x, y(x, z), z); uv.push(x / tile, z / tile); }
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** a level floor (gravel, bare earth): no line round it, no shadow of its own */
const patch = noise({ seed: 52, freq: 0.13, octaves: 4 }), floor = (geo: THREE.BufferGeometry, color: string, coat: "earth" | "stone" = "earth", coatK = 0.55) => { const P = geo.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = 1 + 0.2 * patch(P.getX(i), P.getZ(i)) + 0.07 * rag(P.getX(i), P.getZ(i)); C.set([k, k * (0.99 + 0.01 * k), 0.97 * k], 3 * i); } geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); const m = mesh(geo, toon({ color, coat, coatK, vertexColors: true })); m.castShadow = false; m.userData.noInk = true; return m; };
const GRAVEL = "#ecd6ae";
/** the bushes and trees of a wooded slope: n plants where `ok` says, between a and b metres from the middle */
const woods = (n: number, seed: number, box: [number, number, number, number], y: (x: number, z: number) => number, h: number, ok: (x: number, z: number) => boolean = () => true) => {
  const r = rng(seed), L: { p: V3; h: number; k: number }[] = []; for (let i = 0; L.length < n && i < n * 30; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z)) L.push({ p: [x, y(x, z) - 0.4, z], h: h * (0.72 + 0.56 * r()), k: 0.1 + 0.65 * r() }); }
  return plants(["maple_far", "oak_far", "fig_far"], L.length, seed, (i) => L[i], { cell: 26 });
};

// ---------- clipped green ----------
/** a cast shadow on clipped leaves stays green (the brown one of the look turns them olive) */
const green = (m: THREE.ShaderMaterial) => { const f = m.fragmentShader.replace("mix(uCast, vec3(1.0), sh)", "mix(vec3(0.58, 0.68, 0.6), vec3(1.0), sh)"); if (f === m.fragmentShader && !f.includes("0.58, 0.68")) throw new Error("no cast shadow in the leaves"); m.fragmentShader = f; return m; };
/** sixteen leaves of the hazel laid flat, as the shears leave them */
const tile = () => {
  const src = plants(["hazel_far"], 1, 1, () => ({ p: [0, 0, 0], h: 1 }), { wood: false }).children[0] as THREE.InstancedMesh, G = src.geometry, P = G.attributes.position, T = G.attributes.uv, r = rng(9), p: number[] = [], uv: number[] = [], nor: number[] = [], col: number[] = [], ix: number[] = [], v = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < 16; i++) {
    const q = 4 * Math.floor(r() * (P.count / 4)), a = r() * 6.283, d = 0.3 * Math.sqrt(r()), k = 0.8 + 0.34 * r(), y = 0.015 + 0.05 * r(); e.set(0.5 * (r() - 0.5), 0, 0.5 * (r() - 0.5)); c.set(0, 0, 0); for (let j = 0; j < 4; j++) c.add(v.fromBufferAttribute(P, q + j)); c.multiplyScalar(0.25);
    const u = new THREE.Vector3().fromBufferAttribute(P, q + 1).sub(v.fromBufferAttribute(P, q)), w = new THREE.Vector3().fromBufferAttribute(P, q + 2).sub(v.fromBufferAttribute(P, q)), s = 0.19 / Math.max(u.length(), 0.01), t = 0.19 / Math.max(w.length(), 0.01), n = new THREE.Vector3(0.35 * (r() - 0.5), 1, 0.35 * (r() - 0.5)).normalize(), f = r() * 6.283;
    for (let j = 0; j < 4; j++) { const lx = ((j % 2) - 0.5) * u.length() * s, lz = ((j >> 1) - 0.5) * w.length() * t; v.set(lx * Math.cos(f) - lz * Math.sin(f), 0, lx * Math.sin(f) + lz * Math.cos(f)).applyEuler(e); p.push(v.x + Math.cos(a) * d, v.y + y, v.z + Math.sin(a) * d); uv.push(T.getX(q + j), T.getY(q + j)); nor.push(n.x, n.y, n.z); col.push(k, k, k); }
    ix.push(4 * i, 4 * i + 1, 4 * i + 3, 4 * i, 4 * i + 3, 4 * i + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); return { g, m: green(src.material as THREE.ShaderMaterial) };
};
/** hedges, cones and balls of clipped yew: the shapes in dark green, covered with leaves; `near` = where people act: full leaves there, bigger and fewer far away */
export const clipped = (shapes: THREE.BufferGeometry[], near: [number, number][], seed = 3) => {
  const g = new THREE.Group(), body = mergeGeometries(shapes.map((s) => { const q = s.index ? s.toNonIndexed() : s.clone(); for (const k of Object.keys(q.attributes)) if (!["position", "normal"].includes(k)) q.deleteAttribute(k); return q; }))!, P = body.attributes.position, N = body.attributes.normal, r = rng(seed);
  for (let i = 0; i < P.count; i++) { const k = 0.05 * leafy(P.getX(i) + P.getY(i), P.getZ(i) - P.getY(i) * 0.7); P.setXYZ(i, P.getX(i) + N.getX(i) * k, P.getY(i) + N.getY(i) * k, P.getZ(i) + N.getZ(i) * k); }
  const core = mesh(body, green(toon({ color: "#3f7d3a" }) as THREE.ShaderMaterial)); core.userData.noEdges = true; g.add(core);
  const s = (new MeshSurfaceSampler(core) as MeshSurfaceSampler & { setRandomGenerator: (f: () => number) => MeshSurfaceSampler }).setRandomGenerator(r).build(), t = tile(), v = new THREE.Vector3(), n = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Object3D(), L: { m: THREE.Matrix4; c: THREE.Color }[][] = [], cells = new Map<string, number>(); let area = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(); for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i + 1).sub(v.fromBufferAttribute(P, i)); b.fromBufferAttribute(P, i + 2).sub(v); area += 0.5 * a.cross(b).length(); }
  for (let i = 0; i < area * 11; i++) {
    s.sample(v, n); if (v.y < 0.03 || n.y < -0.5) continue; const d = Math.min(...near.map(([x, z]) => Math.hypot(v.x - x, v.z - z))), keep = 1 / (1 + (Math.max(0, d - 9) / 9) ** 2); if (r() > Math.max(0.1, keep)) continue;
    q.position.copy(v); q.quaternion.setFromUnitVectors(Y, n).multiply(new THREE.Quaternion().setFromAxisAngle(Y, r() * 6.283)); q.scale.setScalar(Math.min(2.4, 1 / Math.sqrt(Math.max(0.17, keep))) * (0.85 + 0.3 * r())); q.updateMatrix();
    const key = `${Math.floor(v.x / 16)},${Math.floor(v.z / 16)}`, c = cells.get(key) ?? cells.size; cells.set(key, c); (L[c] ??= []).push({ m: q.matrix.clone(), c: new THREE.Color().setRGB(0.27, 0.56, 0.25).lerp(new THREE.Color().setRGB(0.6, 0.85, 0.36), Math.min(1, Math.max(0, 0.4 + 0.5 * leafy(v.x * 0.5, v.z * 0.5 + v.y) + 0.35 * (r() - 0.5)))) });
  }
  for (const l of L) { const im = new THREE.InstancedMesh(t.g, t.m, l.length); l.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c); }); im.computeBoundingSphere(); im.receiveShadow = true; im.userData.noInk = im.userData.noAO = true; g.add(im); }
  return g;
};
const box = (x0: number, x1: number, z0: number, z1: number, h: number, y = 0) => new THREE.BoxGeometry(x1 - x0, h, z1 - z0, Math.ceil((x1 - x0) / 0.6), Math.ceil(h / 0.6), Math.ceil((z1 - z0) / 0.6)).translate((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2),
  /** a hedge along a curve */ bent = (p: (u: number) => [number, number], u0: number, u1: number, w: number, h: number) => { const n = Math.ceil((Math.abs(u1 - u0) * 26) / 0.6), g = new THREE.BoxGeometry(1, h, 1, Math.ceil(w / 0.6), Math.ceil(h / 0.6), n), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = mix(u0, u1, P.getZ(i) + 0.5), [x, z] = p(u), [x2, z2] = p(u + 1e-3), l = Math.hypot(x2 - x, z2 - z), s = P.getX(i) * w; P.setXYZ(i, x + (-(z2 - z) / l) * s, P.getY(i) + h / 2, z + ((x2 - x) / l) * s); } g.computeVertexNormals(); return g; };
/** a yew cut to a cone on a drum, or to balls on a stem */
const yew = (x: number, z: number, h: number, kind: 0 | 1 | 2) => (kind === 0 ? [new THREE.ConeGeometry(h * 0.27, h, 22, 9).translate(x, h / 2 + 0.05, z)] : kind === 1 ? [new THREE.CylinderGeometry(h * 0.2, h * 0.22, h * 0.36, 20, 3).translate(x, h * 0.18, z), new THREE.SphereGeometry(h * 0.19, 20, 14).translate(x, h * 0.52, z), new THREE.ConeGeometry(h * 0.13, h * 0.34, 18, 4).translate(x, h * 0.84, z)] : [new THREE.SphereGeometry(h * 0.3, 20, 14).translate(x, h * 0.28, z), new THREE.SphereGeometry(h * 0.21, 20, 14).translate(x, h * 0.68, z), new THREE.SphereGeometry(h * 0.13, 18, 12).translate(x, h * 0.95, z)]);

// ---------- 1 · the garden ----------
/** the reservoir: its middle, the height of its rim, half its size, the way down to the garden is +X */
export const RES: V3 = [-150, 27, 4], RW = 24, RD = 15;
/** the hatches behind the hedge where the valve men wait: one for the front, one farther back */
export const PIT: V3 = [27.2, 0.03, 27], PIT2: V3 = [27.2, 0.03, 18.6];
const land = (x: number, z: number) => { const u = Math.abs(x - RES[0]), v = Math.abs(z - RES[2]), d = Math.max(u - RW - 7, v - RD - 7, 0), e = Math.hypot(x, z + 10); if (u < RW + 0.6 && v < RD + 0.6) return RES[1] - 9; return RES[1] * (1 - sm(0, 62, d)) + 1.6 * swell(x, z) * sm(150, 230, e) + (22 + 52 * (0.5 + 0.5 * ridge(x, z))) * sm(250, 640, e) * sm(26, 90, z > 0 ? Math.abs(x) : 90) + 34 * sm(560, 1100, e); };
/** the lawn: sunk under the hatch and under the gravel ride up to the reservoir */
export const ground = (x: number, z: number) => land(x, z) - ([PIT, PIT2].some((p) => Math.abs(x - p[0]) < 0.6 && Math.abs(z - p[2]) < 0.5) ? 2 : 0) - (x > -122.5 && x < -30.5 && Math.abs(z) < 3.2 ? 0.7 : 0);
/** the small fountains on both sides of the avenue: x, z. Those with z > −14 are the front ones, the others lie behind the king */
export const SMALL: [number, number][] = [-86, -66, -46, -28, 28, 46, 66, 86].flatMap((z): [number, number][] => [[-14.2, z], [14.2, z]]);
/** the frogs of the great basin spout to its rim; the main jet stands in the middle */
export const FROGS = 8, MAIN_H = 21, POOL = 0.38, NOZZLE: V3 = [0, 3.75, 0];
/** the hedges stand this far from the avenue */
export const HEDGE_X = 22.5;
const S0 = 1.25; // the middle of the great basin, larger than it was modelled
export const taman = () => {
  const g = new THREE.Group(), r = rng(5), q = new THREE.Object3D(), at = (p: V3, ry = 0, s = 1) => { q.position.set(...p); q.rotation.set(0, ry, 0); q.scale.setScalar(s); q.updateMatrix(); return q.matrix.clone(); }, all = (name: string, L: THREE.Matrix4[], px = 1.6) => g.add(many(name, L.length, px).at((i) => L[i]));
  /** lines of the ground on both sides of an edge, for each [middle, half] that is let into it */
  const cut = (L: number[], E: [number, number][]) => E.reduce((A, [m, h]) => [...A.filter((v) => Math.abs(Math.abs(v - m) - h) > 0.3), ...[-1, 1].flatMap((k) => [m + k * (h - 0.05), m + k * (h + 0.05)])], L).sort((a, b) => a - b);
  g.add(turf(sheet(cut(far(-222, 130, 6), [[RES[0], RW + 0.6], [PIT[0], 0.6], [-76.5, 46]]), cut(far(-190, 190, 6), [[RES[2], RD + 0.6], [PIT[2], 0.5], [PIT2[2], 0.5], [0, 3.2]]), ground), "lawn", [0, 14], 30), skyDome());
  // gravel: the avenue, the round place, the terrace of the palace, the alley behind the hedge and the walk round the reservoir
  const ring = new THREE.RingGeometry(8.6, 17.5, 128, 9).rotateX(-PI / 2), flat = (x0: number, x1: number, z0: number, z1: number, y = 0.03) => sheet(run(x0, x1, 1.5), run(z0, z1, 1.5), () => y);
  g.add(floor(ring.translate(0, 0.034, 0), GRAVEL), floor(flat(-8, 8, -112, 128), GRAVEL), floor(flat(-205, 205, -152, -100, 0.026), GRAVEL), ...([[24.4, PIT[0] - 0.6, -96, 118], [PIT[0] + 0.6, 29.8, -96, 118], [PIT[0] - 0.6, PIT[0] + 0.6, -96, PIT2[2] - 0.5], [PIT[0] - 0.6, PIT[0] + 0.6, PIT2[2] + 0.5, PIT[2] - 0.5], [PIT[0] - 0.6, PIT[0] + 0.6, PIT[2] + 0.5, 118]] as [number, number, number, number][]).map((q3) => floor(flat(...q3), "#d9bd8e")), floor(flat(-29.8, -24.4, -96, 118), "#d9bd8e"), floor(flat(8, 24.6, 22.4, 25.2, 0.026), GRAVEL), floor(flat(-24.6, -8, 22.4, 25.2, 0.026), GRAVEL));
  // the palace: a middle that steps forward, two wings, plain roofs
  const bays: THREE.Matrix4[] = [], F = -116, B = -150, W = 200; for (let x = -47.5; x <= 47.5; x += 5) if (Math.abs(x) > 8) bays.push(at([x, 0, F])); for (let x = 52.5; x <= W; x += 5) bays.push(at([x, 0, B]), at([-x, 0, B])); for (let z = B + 2.5; z < F; z += 5) bays.push(at([50, 0, z], PI / 2), at([-50, 0, z], -PI / 2)); for (let z = B - 2.5; z > B - 26; z -= 5) bays.push(at([W + 2.5, 0, z], PI / 2), at([-W - 2.5, 0, z], -PI / 2));
  all("palace_bay", bays, 1.4); g.add(put(model("palace_porch", { px: 1.6, line: 0.8, angle: 34 }), [0, 0, F]));
  const roof = toon({ color: "#8f8aa0" }); for (const [w, d, x, z] of [[99, 36, 0, F - 18.4], [150, 26, 125, B - 13.5], [150, 26, -125, B - 13.5]] as const) g.add(mesh(new THREE.BoxGeometry(w, 17.6, d), roof, [x, 8.8, z]));
  // the great basin
  const small: Jet[] = []; g.add(put(model("great_basin", M), [0, 0, 0])); const mid = put(model("sun_fountain", { px: 2, line: 0.9, angle: 40 }), [0, 0, 0]); mid.scale.setScalar(S0); g.add(mid);
  const spout: V3[] = Array.from({ length: FROGS }, (_, i) => { const a = (i / FROGS) * 2 * PI; return [Math.cos(a), 0, Math.sin(a)]; }), main = jet({ at: NOZZLE, H: MAIN_H, n: 2600, pool: 1, r: 0.2, wide: 1 });
  const frogs = spout.map(([c, , s], i) => jet({ at: [c * 3.72, 1.55, s * 3.72], H: 1.5, dir: [c * 0.92, 1, s * 0.92], n: 300, pool: POOL, r: 0.06, wide: 0.6, seed: 20 + i })), rimJets = Array.from({ length: 12 }, (_, i) => { const a = ((i + 0.5) / 12) * 2 * PI; return jet({ at: [Math.cos(a) * 7.7, POOL, Math.sin(a) * 7.7], H: 3.3, dir: [-Math.cos(a) * 0.34, 1, -Math.sin(a) * 0.34], n: 320, pool: POOL, r: 0.065, wide: 0.8, seed: 40 + i }); });
  const pool = put(pond(new THREE.CircleGeometry(8.5, 72).rotateX(-PI / 2), { land: [[0, 0, 4.6], ...frogs.map((j): [number, number, number] => [j.position.x + j.land.x, j.position.z + j.land.z, 0.7])] }), [0, POOL, 0]), froth = put(boil(3.9, 60, 4, 0.8), [0, POOL, 0]), haze = [mist([0, 3.2, 0.6], 17, 8, "#f2fbff", 0.5), mist([0, 9, 0], 12, 16, "#f2fbff", 0.22)]; g.add(pool, froth, ...haze, main, ...frogs, ...rimJets);
  // the small ones
  const basins = SMALL.map(([x, z]) => at([x, 0, z])), ponds = SMALL.map(([x, z], i) => { const close = Math.hypot(x, z - 16) < 42, j = jet({ at: [x, 0.74, z], H: 6.2, n: close ? 900 : 260, pool: 0.36, r: 0.085, wide: 0.9, seed: 60 + i, far: !close }), w = put(pond(new THREE.CircleGeometry(2.55, 40).rotateX(-PI / 2), { land: [[0, 0, 1.3]] }), [x, 0.36, z]); small.push(j); g.add(j, w); return w; }); all("garden_basin", basins, 1.8);
  // stone and gold along the avenue
  const urns: THREE.Matrix4[] = [], tubs: V3[] = []; for (const s of [-1, 1]) { for (const z of [-96, -76, -56, -37, 37, 56, 76, 96]) urns.push(at([s * 9.6, 0, z])); for (const a of [0.36, 0.64, 1.36, 1.64]) urns.push(at([Math.cos(a * PI) * 18.6, 0, Math.sin(a * PI) * 18.6])); for (const z of [-91, -71, -51, 32.5, 51, 71, 91]) tubs.push([s * 9.6, 0, z]); }
  all("garden_urn", urns.slice(0, 28), 1.8); all("orange_tub", tubs.map((p) => at(p)), 1.8);
  g.add(plants(["hawthorn_far"], tubs.length, 7, (i) => ({ p: [tubs[i][0], 0.75, tubs[i][2]], h: 2.1, k: 0.35 }), { cell: 0 })); const fruit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 8), toon({ color: "#ff9a24", spec: 0.6 }), tubs.length * 16); for (let i = 0; i < fruit.count; i++) { const [x, , z] = tubs[i % tubs.length], a = r() * 6.283, h = r(); fruit.setMatrixAt(i, at([x + Math.cos(a) * 0.72 * Math.sin(0.5 + h * 2.2), 1.75 + 0.95 * h, z + Math.sin(a) * 0.72 * Math.sin(0.5 + h * 2.2)])); } fruit.frustumCulled = false; fruit.userData.noInk = true; g.add(fruit);
  g.add(put(model("king_statue", M), [-9.9, 0, 20.4], 0.35), put(model("king_statue", M), [9.9, 0, -20.4], -0.35), contact(-9.9, 20.4, 1, 0.05), contact(9.9, -20.4, 1, 0.05));
  // clipped green: walls on both sides that swing out round the great basin, with a gap for the men; low boxes round the lawns; yews
  const H = 3.5, X = HEDGE_X, arc = (s: number) => (u: number): [number, number] => [s * Math.sqrt(Math.max(0, 25.5 ** 2 - (u * 26) ** 2)), u * 26], ring2 = (s: number) => [box(Math.min(s * X, s * (X + 1.6)), Math.max(s * X, s * (X + 1.6)), -96, -11.4, H), box(Math.min(s * X, s * (X + 1.6)), Math.max(s * X, s * (X + 1.6)), 11.4, 22.2, H), box(Math.min(s * X, s * (X + 1.6)), Math.max(s * X, s * (X + 1.6)), 25.4, 118, H), bent(arc(s), -0.45, 0.45, 1.6, H)], low: THREE.BufferGeometry[] = [], cones: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) { for (const [a, b] of [[-94, -38], [38, 94]] as const) for (const x of [8.5, 19.4]) low.push(box(Math.min(s * x, s * (x + 0.5)), Math.max(s * x, s * (x + 0.5)), a, b, 0.5)); for (const z of [-94, -38.5, 37.5, 93.5]) low.push(box(Math.min(s * 8.5, s * 19.9), Math.max(s * 8.5, s * 19.9), z, z + 0.5, 0.5)); [-81, -61, -41.5, 41.5, 61, 81].forEach((z, i) => cones.push(...yew(s * 11.2, z, 2.9, 0), ...yew(s * 17.4, z, 3.3, ((i % 2) + 1) as 1 | 2))); cones.push(...yew(s * 12.6, 15.2, 3.1, 1), ...yew(s * 12.6, -15.2, 3.1, 1), ...yew(s * 10.6, 26.5, 3.3, 0), ...yew(s * 19.6, 26.8, 3.4, 2), ...yew(s * 10.6, -26.5, 3.3, 0), ...yew(s * 19.6, -26.8, 3.4, 2)); }
  g.add(clipped([...ring2(-1), ...ring2(1), ...low, ...cones], [[0, 20], [22, 27], [0, -16], [-10, 24], [10, 36]]));
  // flowers: a ring of beds round the place, borders along the low hedges
  g.add(flowers(1500, 12, (i, q2) => { if (i % 3) { const k = Math.floor(q2() * 4), a = (k * 0.5 + 0.145 + 0.21 * q2()) * PI; return { p: [Math.cos(a) * (18.6 + 1.5 * q2()), 0.02, Math.sin(a) * (18.6 + 1.5 * q2())], h: 0.3 + 0.16 * q2(), kind: k % 2 }; } const s = q2() < 0.5 ? -1 : 1, z = 38.6 + 24 * q2(); return { p: [s * (9.3 + 0.8 * q2()), 0.02, q2() < 0.75 ? z : -z], h: 0.32, kind: 2 }; }));
  g.add(meadow({ preset: "lawn", at: [0, 18], r: 26, h: 0.13, bare: (x, z) => { const d = Math.hypot(x, z); return d < 17.7 || Math.abs(x) < 8.1 || Math.abs(x) > HEDGE_X - 0.1 || (z > 22.2 && z < 25.4) || SMALL.some(([a, b]) => Math.hypot(x - a, z - b) < 3.1) || (Math.abs(x) > 8 && Math.abs(x) < 24.6 && z > 22.3 && z < 25.3); } }), blooms({ at: [0, 18], r: 22, bare: (x, z) => Math.hypot(x, z) < 21 || Math.abs(x) < 10.3 || Math.abs(x) > 19 }));
  g.add(floor(sheet(run(-124, -29, 2), [-3.5, -3.1, -1.5, 0, 1.5, 3.1, 3.5], (x, z) => land(x, z) + 0.06), GRAVEL));
  // the hatch
  for (const [p, a] of [[PIT, 0], [PIT2, 0]] as const) { const pit = put(model("valve_pit", M), p, a); pit.scale.setScalar(0.9); g.add(pit, contact(p[0], p[2], 1.1, 0.045)); }
  // woods: tall trees in rows behind the hedges, a loose wood beyond, wooded hills
  /** the ride cut through the wood from the great basin up to the reservoir */
  const ride = (x: number, z: number) => x < 0 && Math.abs(z) < 11.5, free = (x: number, z: number) => !ride(x, z) && z > -96 && Math.max(Math.abs(x - RES[0]) - RW - 9, Math.abs(z - RES[2]) - RD - 9) > 0 && !(x < -96 && Math.abs(z - RES[2]) < 26) && (x > 0 || Math.hypot(x - RES[0], z - RES[2]) > 40);
  const rows: V3[] = []; for (const s of [-1, 1]) for (let z = -92; z <= 150; z += 7.4) for (let k = 0; k < 4; k++) if (!ride(s, z + (k % 2) * 3.7)) rows.push([s * (32.6 + 7.6 * k) + r() - 0.5, 0, z + (k % 2) * 3.7 + r() - 0.5]); g.add(plants(["maple_far", "oak_far"], rows.length, 3, (i, q2) => ({ p: rows[i], h: 11.5 + 3 * q2(), k: 0.25 + 0.4 * q2() }), { cell: 22 }));
  g.add(woods(260, 8, [-215, -62, -92, 185], ground, 12, free), woods(170, 9, [62, 190, -92, 185], ground, 12), woods(420, 10, [-560, 560, -520, 620], ground, 17, (x, z) => { const e = Math.hypot(x, z + 10); return e > 250 && e < 620 && Math.abs(x) > (z > 0 ? 34 : 0); }), leaves(700, 11, (i, q2) => { const a = q2() * 2 * PI, d = 330 + 420 * q2(), x = Math.cos(a) * d, z = Math.sin(a) * d - 10; return Math.abs(x) < 34 && z > 0 ? { p: [x + 80, ground(x + 80, z), z], s: 9 } : { p: [x, ground(x, z), z], s: 7 + 5 * q2(), k: 0.15 + 0.5 * q2() }; }));
  // the long water at the end of the garden
  const canal = put(pond(new THREE.PlaneGeometry(34, 420, 1, 1).rotateX(-PI / 2), { rough: 0.02 }), [0, 0.12, 345]); g.add(canal, floor(flat(-19.6, 19.6, 133, 557, 0.05), "#efe3cd", "stone")); g.add(floor(flat(-60, 60, 122, 133, 0.028), GRAVEL));
  // the reservoir: a stone rim, water that can sink, a stake with marks, the sluice to the pipe on the garden side
  const [rx, ry, rz] = RES, rim = toon({ color: "#f1e3c8", coat: "stone", coatK: 1.5 }), bank = toon({ color: "#c9b18e", coat: "stone", coatK: 1.5 }); for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(2 * RW + 3.4, 0.7, 1.7), rim, [rx, ry + 0.2, rz + s * (RD + 0.85)]), mesh(new THREE.BoxGeometry(1.7, 0.7, 2 * RD), rim, [rx + s * (RW + 0.85), ry + 0.2, rz]));
  const tub = mesh(new THREE.BoxGeometry(2 * RW, 6, 2 * RD), bank, [rx, ry - 2.6, rz]); (tub.material as THREE.ShaderMaterial).side = THREE.BackSide; tub.castShadow = false; tub.userData.noInk = true; const lake = put(pond(new THREE.PlaneGeometry(2 * RW, 2 * RD).rotateX(-PI / 2), { flow: [0.35, 0.1] }), [rx, ry, rz]); g.add(tub, lake, ...[-1, 1].flatMap((k) => [floor(flat(rx - RW - 6, rx + RW + 6, rz + (k > 0 ? RD + 0.8 : -RD - 6), rz + (k > 0 ? RD + 6 : -RD - 0.8), ry + 0.035), "#e2cda2"), floor(flat(rx + (k > 0 ? RW + 0.8 : -RW - 6), rx + (k > 0 ? RW + 6 : -RW - 0.8), rz - RD - 1, rz + RD + 1, ry + 0.03), "#e2cda2")]));
  g.add(put(model("sluice", M), [rx + RW + 1.2, ry + 0.3, rz + 12], PI / 2), put(model("depth_stake", M), [rx + RW - 1.4, ry - 3, rz - 7], PI / 2));
  for (const [x, y, z, w, n] of [[-150, 130, -420, 170, 11], [120, 150, -460, 190, 14], [330, 120, -160, 140, 3], [-400, 140, 60, 150, 4], [120, 135, 420, 170, 5], [-160, 120, 440, 140, 7]] as const) g.add(cloud([x, y, z], w, n));
  // the many others, deep in the woods: only their tops stand over the trees
  const deep = Array.from({ length: 46 }, (_, i) => { const x = (i % 2 ? 1 : -1) * (40 + 92 * r()), z = -84 + 190 * ((i + r()) / 46); return Math.abs(z) < 16 && x < 0 ? null : jet({ at: [x, ground(x, z) + 5, z], H: 16 + 5 * r(), n: 150, pool: 1, r: 0.4, wide: 1.2, seed: 120 + i, far: true }); }).filter((j) => j !== null); g.add(...deep);
  // and rows of them in the lawns
  const lawn = [45.6, 50, 54, 57.6, 65.4, 70, 74, 77.4, 85.4, 90].flatMap((z) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [10.9, 18.3].map((x): V3 => [a * x, 0.2, b * z])))), rowJets = lawn.map((p, i) => jet({ at: p, H: 4.6 + 0.6 * r(), n: 80, pool: 0.05, r: 0.1, wide: 0.9, seed: 200 + i, far: true })); g.add(...rowJets);
  const lips = new THREE.InstancedMesh(new THREE.TorusGeometry(0.42, 0.11, 8, 22).rotateX(PI / 2), toon({ color: "#efe0cc" }), lawn.length), caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.12, 0.24, 12), toon({ color: "#e0b040", spec: 0.8 }), lawn.length); lawn.forEach(([x, , z], i) => { lips.setMatrixAt(i, at([x, 0.06, z])); caps.setMatrixAt(i, at([x, 0.12, z])); }); for (const o of [lips, caps]) { o.frustumCulled = false; inkAll(o, { px: 1.4, edges: false }); g.add(o); }
  /** when the valves are open (s of t): main = the great basin, rim = the ring in it, small = the fountains of the avenue, rows = the rows in the lawns (z of each), woods = the others; level = how far the reservoir has sunk (m) */
  g.userData.at = (t: number, o: { main?: Win[]; rim?: (i: number) => Win[]; small?: (i: number, x: number, z: number) => Win[]; rows?: (z: number, i: number) => Win[]; woods?: (i: number) => Win[]; level?: number } = {}) => {
    const m = o.main ?? OPEN; [main, ...frogs].forEach((j) => j.at(t, m)); rimJets.forEach((j, i) => j.at(t, o.rim?.(i) ?? m)); const k = main.wet(t, m); pool.at(t, k); froth.at(t, k); froth.visible = k > 0.02; haze.forEach((h, i) => { h.visible = k > 0.02; ((h.material as THREE.ShaderMaterial).uniforms.uA.value as number) = (i ? 0.22 : 0.5) * k; });
    small.forEach((j, i) => { const w = o.small?.(i, ...SMALL[i]) ?? m; j.at(t, w); ponds[i].at(t, j.wet(t, w)); }); deep.forEach((j, i) => j.at(t, o.woods?.(i) ?? m)); rowJets.forEach((j, i) => j.at(t, o.rows?.(lawn[i][2], i) ?? m)); canal.at(t); lake.at(t); lake.position.y = ry - (o.level ?? 0);
  };
  return g;
};

// ---------- 2 · under the garden ----------
/** the gallery bends away on both sides, so that its ends are never seen: x of its middle at z */
export const bendX = (z: number) => 9 * sm(-14, -52, z) - 9 * sm(14, 52, z);
/** the round shaft in the vault that goes up to the fountain, and the leak in the great main */
export const SHAFT: V3 = [0.2, 3.98, -0.7], LEAK: V3 = [-0.9, 1.02, -1.52];
export const pipa = () => {
  const g = new THREE.Group(), r = rng(3), Z = run(-56, 56, 1.4), prof: [number, number][] = [[-2.7, 0], [-2.7, 0.9], [-2.7, 1.8], ...Array.from({ length: 15 }, (_, i): [number, number] => { const a = PI - (i / 14) * PI; return [Math.cos(a) * 2.7, 1.9 + Math.sin(a) * 2.2]; }), [2.7, 1.8], [2.7, 0.9], [2.7, 0]];
  const p: number[] = [], ix: number[] = [], n = prof.length; Z.forEach((z) => prof.forEach(([x, y]) => p.push(bendX(z) + x + 0.05 * rag(z * 2, y * 3 + x), y + (y > 1.9 ? 0.05 * rag(x * 3, z * 2) : 0), z))); for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const shell = new THREE.BufferGeometry(); shell.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); shell.setIndex(ix); shell.computeVertexNormals(); const vault = mesh(shell, toon({ color: "#c7a98a", coat: "stone", coatK: 1.9, side: THREE.DoubleSide, relief: 1.4 })); vault.castShadow = false; vault.userData.noInk = true;
  g.add(vault, floor(sheet(run(-1, 1, 0.25).map((v) => v * 2.75), Z, () => 0), "#a98f78", "stone", 1.7)); const fl = (g.children[1] as THREE.Mesh).geometry.attributes.position; for (let i = 0; i < fl.count; i++) fl.setX(i, fl.getX(i) + bendX(fl.getZ(i)));
  for (const z of [-56, 56]) g.add(put(mesh(new THREE.PlaneGeometry(8, 8), toon({ color: "#2a2436", side: THREE.DoubleSide })), [bendX(z), 2, z]));
  const ribs = Z.filter((_, i) => i % 5 === 2); for (const z of ribs) { const a = Math.atan2(bendX(z + 0.1) - bendX(z - 0.1), 0.2), rib = new THREE.Group(), st = toon({ color: "#e0c6a2", coat: "stone", coatK: 1.6 }); rib.add(mesh(new THREE.TorusGeometry(2.62, 0.2, 6, 26, PI).scale(1, 0.82, 1.5), st, [0, 1.9, 0]), mesh(new THREE.BoxGeometry(0.42, 1.95, 0.6), st, [-2.6, 0.97, 0]), mesh(new THREE.BoxGeometry(0.42, 1.95, 0.6), st, [2.6, 0.97, 0])); g.add(put(rib, [bendX(z), 0, z], a)); }
  // three mains: two great ones on the left, one above on the right; iron saddles under them
  const q = new THREE.Object3D(), mains: [number, number, number][] = [[-1.72, 0.72, 1.55], [-1.86, 2.02, 1.15], [1.95, 0.52, 1.1]], L: THREE.Matrix4[] = []; for (const [x, y, s] of mains) for (let z = -54; z <= 54; z += 3) { const a = Math.atan2(bendX(z + 0.5) - bendX(z - 0.5), 1); q.position.set(bendX(z) + x * Math.cos(a), y, z); q.rotation.set(0, a + PI / 2, 0); q.scale.set(1.0, s, s); q.updateMatrix(); L.push(q.matrix.clone()); } g.add(many("lead_pipe", L.length, 2).at((i) => L[i]));
  const ring = mesh(new THREE.TorusGeometry(0.66, 0.13, 10, 44).rotateX(PI / 2), toon({ color: "#e0c6a2", coat: "stone", coatK: 1.4 }), SHAFT); ring.userData.noEdges = true; g.add(ring, mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 44), toon({ color: "#2a2436" }), [SHAFT[0], SHAFT[1] + 0.03, SHAFT[2]]));
  // puddles, lanterns, a wheel on the right main
  const blot = (s: number, k: number) => { const c = new THREE.CircleGeometry(s * 0.8, 48).rotateX(-PI / 2), P = c.attributes.position; for (let i = 1; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), w = 1 + 0.3 * rag(Math.cos(a) * 1.3 + k * 5, Math.sin(a) * 1.3); P.setXYZ(i, P.getX(i) * w, 0, P.getZ(i) * w * 1.5); } return c; };
  const pools = ([[0.35, 1.6, 0.8], [0.15, -3.4, 0.6], [0.5, 6, 0.7], [0.2, -8, 0.9]] as const).map(([x, z, s]) => { const w = put(pond(blot(s, z), { land: [[0, 0, s * 0.28]], deep: "#3a6a86", pale: "#8fc6d8", rough: 0 }), [x, 0.012, z]); g.add(w); return w; });
  const lamps: V3[] = []; for (const z of [-22, -12.6, -5.6, 1.4, 8.4, 15.4]) { const l = put(model("oil_lantern", { px: 2, line: 1, angle: 40 }), [bendX(z) + 0.2, 3.88, z], 0.4); l.scale.setScalar(1.5); l.traverse((m) => { if (m.userData.paint === "lamp_light") (m as THREE.Mesh).material = toon({ color: "#ffd98a", glow: 1 }); }); lamps.push([bendX(z) + 0.2, 3.45, z]); g.add(l); }
  for (let i = 0; i < 9; i++) g.add(rock([bendX(-14 + 4 * i) + (i % 2 ? 0.95 : 0.7) + 0.2 * r(), 0.03, -14 + 4 * i], [0.12 + 0.1 * r(), 0.08 + 0.05 * r(), 0.12 + 0.08 * r()], 80 + i, { color: "#9c8878" }));
  const leak = jet({ at: [bendX(-1.5) - 1.05, 1.02, -1.52], H: 0.35, dir: [1, 0.55, 0.3], n: 150, pool: 0.02, r: 0.02, wide: 0.7, seed: 5 }), leak2 = jet({ at: [bendX(-7.5) - 1.2, 2.2, -7.52], H: 0.16, dir: [1, 0.3, 0.4], n: 110, pool: 0.02, r: 0.017, wide: 0.7, seed: 6 }); g.add(leak, leak2);
  g.userData.at = (t: number) => { pools.forEach((w) => w.at(t, 0.5)); leak.at(t); leak2.at(t); return lamps.map((pos) => ({ pos, color: "#ffb45a", strength: 0.95, reach: 7.5 })); };
  return g;
};


// ---------- 3 · the machine on the river ----------
export const BAYS = 14, BAY = 6, AXLE = 4.6, DECK = 10.5, WHEEL_X = (i: number) => (i - (BAYS - 1) / 2) * BAY;
/** the river runs to +Z, 1.5 m lower below the machine; the hill rises to +X with the aqueduct along its top */
export const TOP = 74, AQ: [number, number] = [176, TOP];
const bankAt = (z: number, s: 1 | -1) => s * (47 + 2.5 * swell(z * 1.4, s * 40) + (s < 0 ? 40 : 60) * sm(120, 420, Math.abs(z)));
export const shoreH = (x: number, z: number) => { const d = x > 0 ? x - bankAt(z, 1) : bankAt(z, -1) - x; if (d < 0) return -3.2 + 3 * sm(-6, 0, d); const rise = x > 0 ? TOP * sm(4, 118, d) ** 1.1 + 3 * swell(x, z) * sm(10, 40, d) * (1 - sm(118, 134, d)) : 1.2 * swell(x, z) * sm(8, 40, d) + (20 + 45 * (0.5 + 0.5 * ridge(x, z))) * sm(170, 600, d); return 0.6 + 1.6 * sm(0, 5, d) + rise + (24 * (0.5 + 0.5 * ridge(x, z)) + 20) * sm(260, 800, Math.abs(z)) * (x > 0 ? 0.3 : 1); };
const levelAt = (z: number) => 1.5 * (1 - sm(-8, -2.4, z));
/** the three lines of pipe up the hill: their z */
export const LINES = [-9, -3, 3];
export const sungai = () => {
  const g = new THREE.Group(), r = rng(8), q = new THREE.Object3D(), at = (p: V3, ry = 0, s = 1) => { q.position.set(...p); q.rotation.set(0, ry, 0); q.scale.setScalar(s); q.updateMatrix(); return q.matrix.clone(); };
  const X = [...OUT.map((v) => -v).reverse(), ...run(-222, -62, 8), ...run(-58, -38, 1.6), -20, 0, 20, ...run(38, 60, 1.6), ...run(63, 222, 5), ...OUT], Zs = far(-222, 222, 7); g.add(turf(sheet(X, Zs, shoreH), "lawn", [70, 20], 60), skyDome());
  // the river in one piece: it slides down 1.5 m between the wheels and foams below them
  const rows = [...OUT.map((v) => -v).reverse(), ...run(-220, -14, 12), ...run(-12, 36, 1.2), ...run(48, 222, 12), ...OUT], cols = run(-120, 120, 3), geo = sheet(cols, rows, (_x, z) => levelAt(z)), F = new Float32Array(geo.attributes.position.count); for (let i = 0; i < F.length; i++) { const x = geo.attributes.position.getX(i), z = geo.attributes.position.getZ(i), lane = 0.55 + 0.45 * Math.cos((x / BAY) * 2 * PI); F[i] = Math.abs(x) > 44 ? 0.25 * sm(-8, -2, z) * sm(40, 0, z) : Math.max(0.95 * sm(-6, -2, z) * sm(34, 4, z) * (0.55 + 0.45 * lane), 0.3 * sm(60, 10, z) * sm(-6, 0, z)); } geo.setAttribute("aF", new THREE.BufferAttribute(F, 1));
  const water = pond(geo, { flow: [0, 3.2], rough: 0.12, deep: "#2f8a86", pale: "#8fd0be" }); g.add(water);
  // the machine
  const B = Array.from({ length: BAYS }, (_, i) => at([WHEEL_X(i), 0, 0])); g.add(many("wheel_bay", BAYS, 2).at((i) => B[i])); const wheels = many("water_wheel", BAYS, 2), beams = many("pump_beam", BAYS, 2); g.add(wheels, beams);
  g.add(put(model("pump_house", M), [-18, DECK, -1.4]), put(model("pump_house", M), [18, DECK, -1.4])); const froth = Array.from({ length: BAYS }, (_, i) => put(boil(2.4, 26, 30 + i, 0.75), [WHEEL_X(i), 0, 5.4])), spray = Array.from({ length: BAYS }, (_, i) => mist([WHEEL_X(i), 1.6, 6.6], 7.5, 5, "#f4fcff", 0.42)); g.add(...froth, ...spray);
  // gangway from the machine to the bank, a stone quay
  g.add(mesh(new THREE.BoxGeometry(14, 0.24, 3), toon({ color: "#c08a58", coat: "wood" }), [48.6, DECK - 0.1, -1]), mesh(new THREE.BoxGeometry(5, 14, 30), toon({ color: "#e2caa2", coat: "stone", coatK: 1 }), [46.6, 3.2, 0]), mesh(new THREE.BoxGeometry(5, 9, 30), toon({ color: "#e2caa2", coat: "stone", coatK: 1.6 }), [-46.6, 1.2, 0]));
  // the pipes up the hill, on stone blocks, a second house of pumps half way, then the aqueduct
  const P: THREE.Matrix4[] = [], blocks: THREE.Matrix4[] = [], up = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); for (const z of LINES) for (let x = 50; x < AQ[0] - 3; ) { const s = 2.1, y0 = Math.max(DECK * sm(60, 50, x), shoreH(x, z)) + 1.3; a.set(x, y0, z); const x1 = x + 5.6, y1 = Math.max(DECK * sm(60, 50, x1), shoreH(x1, z)) + 1.3; b.set(x1, y1, z); up.copy(b).sub(a); q.position.copy(a).add(b).multiplyScalar(0.5); q.rotation.set(0, 0, Math.atan2(up.y, up.x)); q.scale.set(up.length() / 2.94, s, s); q.updateMatrix(); P.push(q.matrix.clone()); q.position.set(x, y0 - 1.5, z); q.rotation.set(0, 0, 0); q.scale.set(1.2, 2.4, 2.2); q.updateMatrix(); blocks.push(q.matrix.clone()); x = x1; } const line = many("lead_pipe", P.length, 2), own = P.map((m) => m.elements[12]); g.add(line);
  const bl = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon({ color: "#e8d3ac", coat: "stone" }), blocks.length); blocks.forEach((m, i) => bl.setMatrixAt(i, m)); bl.castShadow = bl.receiveShadow = true; bl.frustumCulled = false; g.add(bl);
  const HX = 112; g.add(put(model("pump_house", M), [HX, shoreH(HX, -3) - 0.4, -3], -PI / 2));
  const arch: THREE.Matrix4[] = []; for (let i = -9; i <= 9; i++) arch.push(at([AQ[0], AQ[1] - 0.5, i * 16], PI / 2)); g.add(many("aqueduct_bay", arch.length, 1.8).at((i) => arch[i]));
  // the banks: poplar rows and woods, reeds and rocks by the water
  const clear = (x: number, z: number) => (x > 0 ? x > bankAt(z, 1) + 5 && Math.abs(z + 3) > (x > 95 && x < 128 ? 17 : 11) && (x < AQ[0] - 30 || x > AQ[0] + 9) : x < bankAt(z, -1) - 5) && !(Math.abs(z) < 24 && Math.abs(x) < 60);
  g.add(woods(620, 4, [52, 236, -210, 210], shoreH, 11, clear), woods(260, 5, [-230, -54, -210, 210], shoreH, 11, clear), leaves(520, 6, (i, q2) => { const s = i % 3 ? 1 : -1, z = -200 + 400 * q2(), x = bankAt(z, s) + s * (2 + 2.5 * q2()); return { p: [Math.abs(z) < 18 ? x + s * 5 : x, shoreH(x, z) + 0.3, z], s: 1 + 0.8 * q2(), k: 0.3 + 0.5 * q2() }; }), woods(300, 7, [-620, 620, -640, 640], shoreH, 17, (x, z) => { const e = Math.hypot(x, z); return e > 235 && e < 640 && (x > 0 ? x > bankAt(z, 1) + 12 : x < bankAt(z, -1) - 12); }));
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = -60 + 6.2 * i + 3 * r(); if (Math.abs(z) > 17) g.add(rock([bankAt(z, s) - s * (0.4 + r()), 0.1, z], [1 + r(), 0.7 + 0.5 * r(), 0.9 + r()], 100 + i, { color: "#b7a794" })); }
  for (const [x, y, z, w, n] of [[-210, 140, -430, 170, 21], [90, 190, -470, 190, 24], [-420, 130, -60, 150, 23], [-160, 130, 420, 160, 25], [260, 200, 380, 170, 26]] as const) g.add(cloud([x, y, z], w, n));
  /** turn = how far the wheels have turned (rad), up = how far each wheel still is from its axle ([up, to the front], m), beat = the water that is pushed up the hill (x of the pipes → 0..1 thicker) */
  g.userData.at = (t: number, o: { turn?: number; up?: (i: number) => [number, number]; beat?: (x: number) => number } = {}) => {
    const turn = o.turn ?? t * 0.75, fat = new THREE.Matrix4(); water.at(t); froth.forEach((f) => f.at(t)); wheels.at((i) => { const [y, z] = o.up?.(i) ?? [0, 0]; q.position.set(WHEEL_X(i), AXLE + y, z); q.rotation.set(turn + i * 0.9, 0, 0); q.scale.setScalar(1); q.updateMatrix(); return q.matrix; }); beams.at((i) => { q.position.set(WHEEL_X(i) + 2.75, DECK + 2.1, 3.4); q.rotation.set(0.2 * Math.sin(turn * 2 + i * 1.8), 0, 0); q.scale.setScalar(0.72); q.updateMatrix(); return q.matrix; });
    line.at((i) => { const k = 1 + (o.beat?.(own[i]) ?? 0); return fat.makeScale(1, k, k).premultiply(P[i]); });
  };
  return g;
};

// ---------- 4 · the canal that was given up ----------
/** half the width of its floor, how deep it lies; it runs along Z and stops at END, where the arches should have carried it over the valley */
export const CW = 5.5, DEEP = 4.6, END = -46;
const canalD = (x: number, z: number) => Math.max(Math.abs(x + 5 * Math.sin(z * 0.011)) - CW, (END - z) * 0.9);
export const field = (x: number, z: number) => { const d = canalD(x, z), dig = -DEEP * (1 - sm(0, 6.5, d)), heap = 2.9 * sm(8, 12, d) * sm(23, 15, d) * (0.62 + 0.6 * swell(x * 3, z * 3)) * sm(END - 4, END + 10, z), e = Math.hypot(x, z + 30), vale = -7 * sm(END - 14, END - 48, z) * sm(330, 210, -z); return dig + Math.max(0, heap) + vale + 0.8 * swell(x, z) * sm(12, 40, d) + (16 + 40 * (0.5 + 0.5 * ridge(x, z))) * sm(210, 620, e); };
/** the arches: where the row starts, the way it goes */
export const ROW: V3 = [-3, -8, -66], ROW_A = 0.62;
export const kanal = () => {
  const g = new THREE.Group(), r = rng(6), q = new THREE.Object3D(), X = [...OUT.map((v) => -v).reverse(), ...run(-222, -32, 7), ...run(-28, 28, 1.1), ...run(34, 222, 7), ...OUT], Z = [...OUT.map((v) => -v).reverse(), ...run(-222, -64, 6), ...run(-60, 40, 1.6), ...run(44, 222, 6), ...OUT];
  g.add(turf(sheet(X, Z, (x, z) => field(x, z) - 0.5 * sm(16.6, 14.5, canalD(x, z))), { ...{ density: 90, h: 0.24, w: 0.02, vary: 0.5, droop: 0.3, clump: 0.9, size: 0.3, dry: 0.3, patch: 0.4, root: "#6f8a34", tip: "#d9d27c", lush: 10 } }, [12, 8], 30), skyDome());
  // bare earth: the trench and its heaps, the cart road beside it
  const bare = sheet(run(-1, 1, 0.022).map((v) => v * 23), run(END - 9, 222, 1.5), () => 0), P = bare.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), k = P.getX(i) / 23, x = -5 * Math.sin(z * 0.011) + P.getX(i) * (1 + 0.06 * Math.sign(k) * rag(z * 0.3, k > 0 ? 3 : 9) * Math.abs(k)); P.setXYZ(i, x, field(x, z) + 0.05 * sm(1, 0.93, Math.abs(k)) - 0.1 * sm(0.93, 1, Math.abs(k)), z); } bare.computeVertexNormals(); g.add(floor(bare, "#c98a56", "earth", 0.8));
  // the arches: eight done, then a stump in its scaffold, a crane, and lone piers that wait
  const dir = [Math.cos(ROW_A), -Math.sin(ROW_A)], along = (d: number): V3 => { const x = ROW[0] - dir[0] * d, z = ROW[2] + dir[1] * d; return [x, field(x, z) - 1.2, z]; }, row: THREE.Matrix4[] = []; for (let i = 0; i < 9; i++) { const [x, , z] = along(26 + 16 * i); q.position.set(x, ROW[1] - 2, z); q.rotation.set(0, -ROW_A, 0); q.scale.setScalar(1); q.updateMatrix(); row.push(q.matrix.clone()); } g.add(many("aqueduct_bay", row.length, 2).at((i) => row[i]));
  const stump = along(14.6), pier = along(-6), pier2 = along(-26); g.add(put(model("aqueduct_stub", M), [stump[0], ROW[1] - 1.6, stump[2]], -ROW_A), put(model("aqueduct_stub", M), [pier[0], ROW[1] - 6, pier[2]], -ROW_A), put(model("aqueduct_stub", M), [pier2[0], ROW[1] - 10, pier2[2]], -ROW_A)); g.add(put(model("scaffold", M), [stump[0] + 0.8, field(stump[0], stump[2] + 4) - 0.2, stump[2] + 4.4], -ROW_A), put(model("tread_crane", M), [pier[0] + 1.5, field(pier[0], pier[2] + 8) - 0.05, pier[2] + 9], 2.6));
  // a way of planks for the barrows, then what was left lying about
  for (let i = 0; i < 12; i++) { const z = 6 - 3.9 * i, x = -1.7 + 0.12 * Math.sin(i * 2.3), w = mesh(new THREE.BoxGeometry(0.5, 0.06, 3.8), toon({ color: i % 3 ? "#d9a86c" : "#c08a55", coat: "wood" }), [x, field(x, z) + 0.09, z], [0, 0.05 * Math.sin(i * 5), 0]); g.add(w); }
  const drop = (name: string, x: number, z: number, ry: number, tip = 0, s = 1, y = 0) => { const o = put(model(name, M), [x, field(x, z) + y + 0.03, z], ry); o.rotation.z = tip; o.scale.setScalar(s); g.add(o, contact(x, z, 0.5 * s, field(x, z) + 0.07)); return o; };
  drop("wheelbarrow", 1.2, -1.2, 2.3); drop("wheelbarrow", -3.0, -9, 0.6, 1.35, 1, 0.32); drop("wheelbarrow", 2.6, -21, 1.8); drop("crate", 3.6, -5.6, 0.5, 0, 0.7); drop("barrel", 11.4, -8, 0); drop("barrel", 12.6, -8.6, 0);
  for (const [x, z, a, b2] of [[0.1, -3.4, 0.3, 0.2], [-2.4, -5.2, 1.6, -0.25], [2.4, -12, 2.6, 0.3], [-1.2, -16, 0.9, -0.15], [3.4, -1.5, 2.2, 0.28]] as const) { const s = put(model("shovel", M), [x, field(x, z) - 0.16, z], a); s.rotation.z = b2; g.add(s); }
  const tents: [number, number, number][] = [[17.5, -14, -0.5], [21.5, -11, -0.6], [18.5, -21, -0.4], [23, -18, -0.5], [27, -14.5, -0.7], [19.5, -28, -0.3], [24.5, -25.5, -0.45], [-19, -26, 0.6], [-23, -22, 0.7], [-20, -33, 0.5]]; for (const [x, z, a] of tents) g.add(put(model("army_tent", M), [x, field(x, z) - 0.05, z], a), contact(x, z, 1.8, field(x, z) + 0.06));
  for (let i = 0; i < 30; i++) { const z = -44 + 2.4 * i, s = i % 2 ? 1 : -1, x = -5 * Math.sin(z * 0.011) + s * (3 + 4 * r()); g.add(rock([x, field(x, z) + 0.04, z], [0.15 + 0.3 * r(), 0.12 + 0.2 * r(), 0.15 + 0.25 * r()], 140 + i, { color: "#b58a66" })); }
  g.add(woods(150, 14, [-230, 230, -300, 220], field, 10, (x, z) => canalD(x, z) > 40 && Math.hypot(x, z) > 60 && !(x < 40 && z < -40 && z > -230)), woods(330, 15, [-620, 620, -620, 620], field, 16, (x, z) => { const e = Math.hypot(x, z + 30); return e > 260 && e < 620 && canalD(x, z) > 40; }), plants(["hawthorn", "hazel"], 44, 16, (i, q2) => { const s = i % 2 ? 1 : -1, z = -58 + 3.4 * i, x = s * (30 + 14 * q2()); return { p: [x, field(x, z) - 0.1, z], h: 1.6 + 1.6 * q2(), k: 0.4 + 0.4 * q2() }; }));
  g.add(meadow({ preset: "lawn", at: [14, 6], r: 24, h: 0.3, height: field, bare: (x, z) => canalD(x, z) < 17.5 || tents.some(([a, b]) => Math.hypot(x - a, z - b) < 2.2) }));
  for (const [x, y, z, w, n] of [[-170, 120, -420, 170, 31], [130, 150, -440, 190, 34], [360, 110, -120, 140, 33], [-400, 120, 60, 150, 36], [90, 130, 420, 170, 35]] as const) g.add(cloud([x, y, z], w, n));
  g.userData.at = () => {}; return g;
};

// ---------- 5 · inside the pipe ----------
/** the way of the water: down from the reservoir, round two bends, to the leak at the end; R = the pipe from inside (m) */
export const DEEP_END: Look = { ...VAULT, lit: "#b9d2de", shade: "#46587a", cast: "#5a6a8a", fog: "#1c2c44", fogD: [10, 34], sky: DAY.sky.map(([h]) => [h, "#1c2c44"]) as Look["sky"] };
const WAY = new THREE.CatmullRomCurve3([[0, 17, 6], [0, 13, 2.5], [0.2, 7, -1.5], [0.4, 2.2, -7], [1.4, 0.4, -14], [2.2, 0, -21], [1.6, 0, -28], [0.6, 0, -34], [0.1, 0, -39], [0, 0, -44]].map((p) => new THREE.Vector3(...(p as V3)))), R = 1.15;
export const inPipe = (u: number, up = 0): V3 => { const p = WAY.getPointAt(Math.min(1, Math.max(0, u))); return [p.x, p.y + up, p.z]; }, HOLE_IN: V3 = [0, 0.12, -43.6];
export const dalam = () => {
  const g = new THREE.Group(), lead = toon({ color: "#8f9db8", coat: "stone", coatK: 0.5, side: THREE.BackSide }), tube = mesh(new THREE.TubeGeometry(WAY, 220, R, 44), lead); tube.castShadow = false; tube.userData.noInk = true; g.add(tube);
  // joints with their bolts
  const n = 17, iron = toon({ color: "#6b7894", spec: 0.7 }), z = new THREE.Vector3(0, 0, 1), bolts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 8), toon({ color: "#b9c4d8", spec: 0.8 }), n * 12), q = new THREE.Object3D(); bolts.frustumCulled = false; bolts.userData.noInk = true;
  for (let i = 0; i < n; i++) { const u = (i + 0.6) / n, p = WAY.getPointAt(u), t = WAY.getTangentAt(u), j = mesh(new THREE.TorusGeometry(R - 0.02, 0.09, 10, 48), iron, p.toArray() as V3); j.quaternion.setFromUnitVectors(z, t); j.castShadow = false; j.userData.noEdges = true; g.add(j); for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * PI; q.position.set(Math.cos(a) * (R - 0.13), Math.sin(a) * (R - 0.13), 0.02).applyQuaternion(j.quaternion).add(p); q.updateMatrix(); bolts.setMatrixAt(i * 12 + k, q.matrix); } } g.add(bolts);
  // the water in its lower half, white along the walls
  const N = 200, W = 12, P: number[] = [], A: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const u = i / N, p = WAY.getPointAt(u), t = WAY.getTangentAt(u), side = new THREE.Vector3(-t.z, 0, t.x).normalize(), nor = new THREE.Vector3().crossVectors(side, t).normalize(); if (nor.y < 0) nor.negate(); for (let k = 0; k <= W; k++) { const v = (k / W) * 2 - 1, x = p.clone().addScaledVector(side, v * 1.06).addScaledVector(nor, -0.42 + 0.06 * Math.sin(u * 90 + v * 3)); P.push(x.x, x.y, x.z); A.push(Math.max(0.95 * Math.abs(v) ** 3, 0.85 * sm(0.42, 0.2, u), 0.35)); } } for (let i = 0; i < N; i++) for (let k = 0; k < W; k++) { const a = i * (W + 1) + k; ix.push(a, a + 1, a + W + 1, a + 1, a + W + 2, a + W + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("aF", new THREE.Float32BufferAttribute(A, 1)); geo.setIndex(ix); geo.computeVertexNormals(); const water = pond(geo, { flow: [0, -15], rough: 0.05, deep: "#2f86a8", pale: "#8fd4e4" }); g.add(water);
  // the end: a plate with the leak in it; the start is lost in white water
  g.add(mesh(new THREE.CircleGeometry(R + 0.1, 44), toon({ color: "#5d6a86" }), [0, 0, -43.75]), mesh(new THREE.TorusGeometry(0.47, 0.09, 10, 40), iron, HOLE_IN), mesh(new THREE.CircleGeometry(R + 0.1, 40).rotateX(PI / 2), toon({ color: "#dff4fb", glow: 0.8, side: THREE.DoubleSide }), [0, 17, 6]));
  const L = [0.05, 0.2, 0.36, 0.52, 0.7, 0.86].map((u) => ({ pos: inPipe(u, 0.75), color: "#8fd0f0", strength: 0.85, reach: 8 })); L.push({ pos: [0, 0.2, -43], color: "#ffd08a", strength: 1.1, reach: 7 });
  g.userData.at = (t: number) => { water.at(t); return L; }; return g;
};
