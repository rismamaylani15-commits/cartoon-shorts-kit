// Siram lava · THE WORLDS. PULAU: the island: volcano, lava that has buried a street, harbour with its mouth, sea all round (night of the eruption, the day after five months, winter: one set). DALAM: the front of the lava cut open.
// MANDI: the bathroom in winter, the warm rock behind its window. Things: Sculta. Village: threejs-worldgen. Ground: Material Maker. Hills, rock, lava: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { paint, rng } from "../../kit/toon/tex";
import { city } from "../../kit/toon/city";
import { meadow } from "../../kit/toon/grass";
import { hills } from "../../kit/toon/terrain";
import { skyDome, toonSea } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { noise, roughen } from "../../kit/noise";
import { boat, crust, house, lavaFlow, magma, snowy, thing, volcano, scoria } from "./things";
import { heaven } from "../kebun_es/sets";

const PI = Math.PI;
type P2 = [number, number];
/** quay line, water level, and what people stand next to */
export const QUAY = 3.4, WATER = -0.72, PUMP: V3 = [2.15, 0, -1.0], PIPE: V3 = [1.52, 0, -1.0], LIGHT: V3 = [16.8, 0.1, -24.5], VOLCANO: V3 = [-15, -2, -112], HOME: V3 = [-6.4, 0, 2.6];
const FRONT: P2[] = [[-78, -10], [-48, -9], [-30, -7], [-18, -7.6], [-11, -6.2], [-6, -5.2], [-2.4, -4.5], [0.4, -4.9], [2.6, -5.6], [4.4, -9.8], [8.2, -16], [10.6, -21.5], [9.6, -28], [7, -38], [9, -56], [12, -80]],
  BACK: P2[] = [[-66, -100], [-50, -98], [-40, -97], [-34, -96], [-29, -95], [-25, -94], [-22, -93], [-19, -92], [-17, -91], [-15, -90], [-13, -89], [-12, -88], [-11, -88], [-10, -90], [-10, -94], [-10, -98]];
/** where the coast of the island runs: x of the edge at each z */
const coast = (z: number) => (z > -13 ? QUAY - 0.12 : QUAY - 0.12 + 5.5 * Math.min(1, (-13 - z) / 9) + 22 * Math.max(0, Math.min(1, (-40 - z) / 40)));
const swell = hills({ seed: 5, at: [-6, 0], flat: 26, rise: 70, h: 13 });
const groundY = (x: number, z: number) => { const c = coast(z), e = x - c; return e > 0 ? (z > -13 ? -6 : -Math.min(6, e * 0.9)) : swell(x, z) * Math.min(1, -e / 24) * (z < -60 ? 0.5 : 1); };
/** ground on lines of its own: fine near the people, an edge along the quay, flat to the horizon in the west and south */
const island = () => {
  const line = (l: number[]) => [...new Set(l)].sort((a, b) => a - b), step = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s), xs = line([-1300, ...step(-260, -30, 10), ...step(-28, 2, 1), QUAY - 0.13, QUAY - 0.11, ...step(4, 34, 1.5), 60]), zs = line([-1300, ...step(-260, -60, 10), ...step(-56, -14, 1.5), -13.01, -12.99, ...step(-12, 24, 1.5), ...step(30, 260, 10), 1300]);
  const t = paint("dirt_road"), P: number[] = [], U: number[] = [], I: number[] = []; for (const z of zs) for (const x of xs) { P.push(x, groundY(Math.max(-260, x), Math.max(-260, Math.min(260, z))), z); U.push(x / t.size[0], z / t.size[1]); }
  const w = xs.length; for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const q = j * w + i; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  const g = new THREE.BufferGeometry().setIndex(I); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, snowy(toon({ map: t.map, color: "#a08e94", shade: "#4d4058" }))); m.receiveShadow = true; m.userData.noInk = true; return m;
};
/** heaps of boulders along a line: the breakwater */
const boulders = (line: P2[], n: number, seed: number) => {
  const r = rng(seed), g = new THREE.Group(), c = new THREE.CatmullRomCurve3(line.map(([x, z]) => new THREE.Vector3(x, 0, z))), m = snowy(toon({ color: "#8d8494", shade: "#453c56", coat: "stone", coatK: 1.5, relief: 1.6 })), q = new THREE.Object3D();
  for (let k = 0; k < 3; k++) { const im = new THREE.InstancedMesh(roughen(new THREE.IcosahedronGeometry(1, 3), { seed: seed + k, freq: 0.8, amp: 0.5, octaves: 3 }), m, Math.ceil(n / 3)); for (let i = 0; i < im.count; i++) { const p = c.getPointAt((i + r()) / im.count), top = r(), s = 0.85 + 0.75 * r(); q.position.set(p.x + (r() - 0.5) * 3.4 * (1 - top), WATER - 0.2 + 1.35 * top, p.z + (r() - 0.5) * 3.4 * (1 - top)); q.rotation.set(r() * 6, r() * 6, r() * 6); q.scale.set(s, s * 0.8, s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.userData.noEdges = true; g.add(im); }
  return g;
};
/** whole houses of a town that do not pass keep(right edge, near edge) are taken away: walls that touch are one house */
const thinOut = (root: THREE.Object3D, keep: (x1: number, z1: number) => boolean) => {
  root.updateWorldMatrix(true, true); const v = new THREE.Vector3(), key = (a: number, b: number) => a + "," + b, cell = (p: THREE.Vector3) => key(Math.round(p.x / 1.2), Math.round(p.z / 1.2)), homes = new Map<string, number>(), all: THREE.Mesh[] = []; root.traverse((o) => { if ((o as THREE.Mesh).isMesh) all.push(o as THREE.Mesh); });
  for (const m of all) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) homes.set(cell(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)), -1); }
  const ok: boolean[] = []; for (const start of homes.keys()) { if (homes.get(start) !== -1) continue; const id = ok.length, todo = [start]; let X = -1e9, Z = -1e9; homes.set(start, id); while (todo.length) { const [a, b] = todo.pop()!.split(",").map(Number); X = Math.max(X, a); Z = Math.max(Z, b); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = key(a + i, b + j); if (homes.get(k) === -1) { homes.set(k, id); todo.push(k); } } } ok.push(keep(X * 1.2, Z * 1.2)); }
  for (const m of all) { const g = m.geometry, p = g.attributes.position, take: number[] = []; for (let i = 0; i < p.count; i += 3) if (ok[homes.get(cell(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)))!]) take.push(i, i + 1, i + 2); const out = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const s = a.itemSize, A = new (a.array.constructor as Float32ArrayConstructor)(take.length * s); take.forEach((q, i) => { for (let k = 0; k < s; k++) A[i * s + k] = a.array[q * s + k]; }); out.setAttribute(n, new THREE.BufferAttribute(A, s, a.normalized)); } m.geometry = out; if (!take.length) m.removeFromParent(); }
};
/** the fishing village: only the houses of a worldgen village, its main street running to the volcano */
const village = (x: number, z: number) => { const v = city("village", { trees: false, flowers: 0, size: 0.8 }), inner = v.children[0] as THREE.Group, homes = inner.children[0]; inner.remove(...inner.children.slice(1)); const roads: THREE.Object3D[] = []; homes.traverse((o) => { if (/^(asphalt|dirt_road|flagstone|concrete|marking|kerb)_/.test(o.name)) roads.push(o); }); roads.forEach((o) => o.removeFromParent());
  homes.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && (me.material as THREE.ShaderMaterial).userData.toon) snowy(me.material as THREE.Material); }); v.rotation.y = PI / 2; v.position.set(x, 0.1, z); thinOut(homes, (a) => a < -17); return v; };

/** a wet strip of bare ground with ragged edges along a line, w m to each side */
const ribbon = (line: P2[], w: number) => { const c = new THREE.CatmullRomCurve3(line.map(([x, z]) => new THREE.Vector3(x, 0.014, z))), n = noise({ seed: 3, freq: 1.1, octaves: 3 }), t = paint("dirt_road"), P: number[] = [], U: number[] = [], I: number[] = [], N = 60; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N), d = c.getTangentAt(i / N), e = Math.min(1, Math.min(i, N - i) / 5); for (const s of [-1, 1]) { const k = s * w * e * (1 + 0.45 * n(p.x * 2, p.z * 2 + s * 9)), x = p.x - d.z * k, z = p.z + d.x * k; P.push(x, 0.014, z); U.push(x / t.size[0], z / t.size[1]); } if (i) { const q = 2 * i; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } } const g = new THREE.BufferGeometry().setIndex(I); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, toon({ map: t.map, color: "#8a727a", side: THREE.DoubleSide })); m.receiveShadow = true; m.userData.noInk = true; return m; };

export const pulau = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(WATER), island()), lava = lavaFlow(FRONT, BACK, { near: [-0.5, 1], H: 2.0, rise: 0.028, lumps: 110 }), volc = volcano(VOLCANO, 58, 50), sky = heaven([190, 190, -330]);
  g.add(lava, volc, sky, village(-34, -30));
  // the street the lava has swallowed: roofs and gables stick out of it
  const COL: [V3, number, string, string][] = [[[-4.6, -0.35, -7.4], 0.18, "#e9b84a", "#c43c2e"], [[-10.2, -0.1, -8.8], -0.22, "#5fa8b8", "#7a3a2c"], [[0.2, -0.75, -9.4], -0.35, "#d8694e", "#3f6f8c"], [[-15.8, -0.4, -11], 0.3, "#e8e0d0", "#b8402e"], [[-7.4, -0.2, -13.6], 0.1, "#8dbb6a", "#4f5f7c"], [[-2.6, -0.5, -15.2], -0.15, "#e6d08a", "#a83c30"], [[3.6, -1.0, -16.4], 0.4, "#7fb0d0", "#8a3a2e"]];
  const lost = COL.map(([p, a, w, r]) => { const h = house(p, a, w, r); h.rotation.z = 0.05 * Math.sin(p[0] * 3); g.add(h); return h; });
  const rooms: THREE.ShaderMaterial[] = [], lit = (home: THREE.Group) => { const rm = toon({ color: "#ffcf86", glow: 0.55, side: THREE.BackSide }) as THREE.ShaderMaterial, room = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2, 2.6), rm); rooms.push(rm); room.position.set(0, 1.1, -1.45); room.userData.noInk = true; home.add(room);
  for (const x of [0.26, 0.96]) { const c = model("kebun_curtain", { px: 2, line: 1.4 }); c.position.set(x, 1.66, -0.16); home.add(c); } return home; }, home = lit(house(HOME, 0.72, "#f0c75a", "#c63d2f"));
  g.add(home, ...([[[-13.2, 0, -0.6], 0.95, "#6fb0bd", "#4a5a78"], [[-12.8, 0, 6.2], 1.35, "#e08a6a", "#7a3a30"], [[-19.4, 0, 2.6], 1.2, "#8dbb6a", "#b8402e"], [[-20.5, 0, 9.8], 1.6, "#e8e0d0", "#3f6f8c"], [[-26, 0, -1.2], 1.0, "#d8694e", "#4f5f7c"]] as [V3, number, string, string][]).map((h) => lit(house(...h))));
  for (let i = -3; i < 6; i++) g.add(thing("quay", [QUAY, 0, i * 4 + 4], PI / 2, 1, 2.2)); // the stones face the water
  const lampM = toon({ color: "#ffe28a", glow: 1, fog: 0 }), beam = halo("#ffd66a", 7, 0.8); beam.position.set(LIGHT[0], LIGHT[1] + 5.4, LIGHT[2] + 0.6);
  g.add(boulders([[33, 26], [34, 4], [31, -12], [25.5, -20.5], [16.6, -24.6]], 330, 7), boulders([[3.6, -12.4], [5.2, -14], [7.4, -16.6]], 24, 3), thing("light", LIGHT, 0, 1.25, 2.4, { lamp_glass: lampM }), beam);
  const BOATS: [V3, number, string, number][] = [[[5.0, WATER, -2.6], 1.5, "#d8432f", 1], [[7.9, WATER, -5.4], 1.85, "#2f7fb8", 1.05], [[5.2, WATER, 3.0], 1.62, "#3f9a6a", 1], [[10.8, WATER, -1.6], 1.2, "#e8a02c", 1.1], [[13.8, WATER, -8.4], 2.1, "#7a5ab0", 1.05]], boats = BOATS.map(([p, a, c, s]) => { const b = boat(p, a, c, s); g.add(b); return b; });
  // pump, pipe line, sign
  g.add(thing("pump", PUMP, 0, 1), contact(PUMP[0], PUMP[2], 0.62, 0.012, 0.4, 0.34)); const lever = thing("lever", [PUMP[0] + 0.18, 0.78, PUMP[2] + 0.33], 0, 1); lever.rotation.z = -0.5; g.add(lever, thing("sign", [2.5, 0, -2.5], -0.3, 1));
  const pipes = [0, 1].map((i) => { const p = thing("pipe", [PIPE[0] - 0.05 - i * 2, 0.26, PIPE[2]], PI, 1, 2.4); g.add(p); return p; }); for (const x of [1.0, -0.2, -1.0, -2.2]) g.add(model("crate", { px: 2 }).translateX(x).translateZ(PIPE[2]).translateY(-0.12)); 
  const suck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[PUMP[0] + 0.62, 0.42, PUMP[2]], [PUMP[0] + 0.95, 0.42, PUMP[2]], [QUAY + 0.2, 0.3, PUMP[2] + 0.02], [QUAY + 0.32, -0.3, PUMP[2] + 0.05], [QUAY + 0.32, -1.4, PUMP[2] + 0.05]].map((p) => new THREE.Vector3(...(p as V3)))), 50, 0.075, 14), toon({ color: "#e0a02f", spec: 0.4 })); suck.castShadow = true; g.add(suck);
  const bare = (x: number, z: number) => x > QUAY - 1.1 || z < -3.6 || (Math.abs(z - PIPE[2]) < 0.35 && x > -3) || Math.hypot(x + 0.4, z + 0.4) < 1.0 || (x < HOME[0] + 2.9 && x > HOME[0] - 2.6 && z < HOME[2] + 0.8 && z > HOME[2] - 3.8);
  const green = meadow({ preset: "toonMeadow", at: [-2.4, 3.2], r: 13, h: 0.13, thick: 0.42, height: groundY, bare }); g.add(green);
  // in winter: the pipe that carries the heat of the rock to the house
  const heat = new THREE.Group(); for (let i = 0; i < 3; i++) heat.add(thing("pipe", [-3.9 - 0.62 * i * 1.0, 0.1, -4.5 + 1.9 * i], -PI / 2 - 0.31, 1, 2.4, { pipe_blue: toon({ color: "#e0703a", spec: 0.5 }), pipe_deep: toon({ color: "#9a3a28", spec: 0.3 }) })); g.add(heat);
  // the snow has melted along the pipe; feet have gone from the door to the quay
  const wet = ribbon([[-3.2, -5.2], [-3.9, -4.4], [-4.6, -2.4], [-5.3, -0.2], [-5.7, 1.0]], 0.62); heat.add(wet); const prints = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-PI / 2), toon({ color: "#9fadd8", relief: 0 }), 44), pq = new THREE.Object3D(); for (let i = 0; i < 44; i++) { const k = i / 43, x = HOME[0] + 0.4 + 7.6 * k, z = HOME[2] + 1.3 + 0.9 * Math.sin(k * 3.2) - 1.4 * k + (i % 2 ? 0.12 : -0.12); pq.position.set(x, 0.012, z); pq.scale.set(0.12, 1, 0.055); pq.updateMatrix(); prints.setMatrixAt(i, pq.matrix); } prints.userData.noInk = prints.userData.noAO = true; prints.receiveShadow = true; prints.frustumCulled = false; heat.add(prints);
  const drifts = new THREE.InstancedMesh(roughen(new THREE.IcosahedronGeometry(1, 4), { seed: 31, freq: 0.7, amp: 0.35, octaves: 2 }), toon({ color: "#f1f5ff", shade: "#93a4d6" }), 46), dr = rng(17), dq = new THREE.Object3D(); for (let i = 0; i < 46; i++) { let x = 0, z = 0; do { x = -15 + 17 * dr(); z = -3.6 + 14 * dr(); } while (bare(x, z) || Math.abs(x + 4.4 - 0.33 * (z + 2)) < 1.1 && z < 1.2); const s = 0.25 + 0.75 * dr(); dq.position.set(x, -0.1 * s, z); dq.rotation.set(0, dr() * 6, 0); dq.scale.set(s * 1.5, s * 0.36, s); dq.updateMatrix(); drifts.setMatrixAt(i, dq.matrix); } drifts.receiveShadow = drifts.castShadow = true; drifts.frustumCulled = false; drifts.userData.noInk = true; heat.add(drifts);
  return Object.assign(g, { userData: { lava, volc, sky, lost, boats, lever, pipes, green, heat, beam, rooms, home } });
};

/** the front of the lava cut open along z = 0: hot lava from the left, the wall of new rock at x = 0, the man with the hose to its right */
export const LAYERS = 3, TOP = 2.6, SHORE = 4.4;
export const dalam = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(WATER)), n = noise({ seed: 21, freq: 0.5, octaves: 3 }), topAt = (x: number, z: number) => TOP + 0.02 * -x + 0.16 * n(x, z);
  // ground with a cut edge of its own, in front of it a dark floor
  const t = paint("dirt_road"), gs = new THREE.Shape([[-1300, -1300], [1300, -1300], [1300, SHORE], [0.1, SHORE], [0.1, 1300], [-1300, 1300]].map(([x, y]) => new THREE.Vector2(x, y))), gg = new THREE.ShapeGeometry(gs).rotateX(-PI / 2), U = gg.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, (gg.attributes.position.getX(i)) / t.size[0], gg.attributes.position.getZ(i) / t.size[1]); const floor = new THREE.Mesh(gg, toon({ map: t.map, color: "#8f7d86", shade: "#4d4058" })); floor.receiveShadow = true; floor.userData.noInk = true; g.add(floor);
  // the cut face; edge = the outline of the wall, d metres into it
  const bulge = (y: number) => 0.32 * Math.sin((y / TOP) * PI) + 0.05 * n(y * 2, 4), edge = (y: number, d: number) => bulge(y) + 0.05 * n(y * 2.2, d * 7 + 30) - d;
  const L = 26, sh = new THREE.Shape(); sh.moveTo(-L, -0.05); for (let i = 0; i <= 90; i++) { const x = -L + (L * i) / 90; sh.lineTo(x, topAt(x, 0) - 0.05); } for (let i = 26; i >= 0; i--) { const y = -0.05 + ((topAt(0, 0) + 0.02) * i) / 26; sh.lineTo(edge(y, 0) - 0.01, y); } const face = new THREE.Mesh(new THREE.ShapeGeometry(sh), magma()); face.userData.noInk = true; g.add(face);
  // its skin on top
  const W = 90, D = 36, top = new THREE.PlaneGeometry(L, 15, W, D).rotateX(-PI / 2), P = top.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) - L / 2, z = P.getZ(i) - 7.5; P.setXYZ(i, x, topAt(x, z) - (z < -13.4 ? 3 * (-13.4 - z) : 0), z); } top.computeVertexNormals(); const skin = new THREE.Mesh(top, crust({ size: 4.2, heat: 1.15 })); skin.castShadow = skin.receiveShadow = true; skin.userData.noInk = true; g.add(skin);
  const rimS = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const x = -L + (L * i) / 90; rimS[i ? "lineTo" : "moveTo"](x, topAt(x, 0) + 0.02); } for (let i = 90; i >= 0; i--) { const x = -L + (L * i) / 90; rimS.lineTo(x, topAt(x, 0) - 0.17 - 0.06 * n(x * 2, 9)); } const rim = new THREE.Mesh(new THREE.ShapeGeometry(rimS), toon({ color: "#3a2f3a", shade: "#241c2c", coat: "stone" })); rim.position.z = 0.012; g.add(rim);
  // the wall: plates of rock, the oldest outside. Each grows into the lava
  const thick = 1, plates = Array.from({ length: LAYERS }, (_, k) => {
    const s = new THREE.Shape(), q = edge, e = 0.012; for (let i = 0; i <= 26; i++) { const y = -0.05 + ((topAt(0, 0) + 0.13) * i) / 26; s[i ? "lineTo" : "moveTo"](q(y, k * thick) - e, y); } for (let i = 26; i >= 0; i--) { const y = -0.05 + ((topAt(0, 0) + 0.13) * i) / 26; s.lineTo(q(y, (k + 1) * thick) + e, y); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false, steps: 34 }), Q = geo.attributes.position, out = new Float32Array(Q.count), into = new Float32Array(Q.count); for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i) - 14, w = Math.min(1, -z / 0.4), q0 = edge(y, k * thick) - e; into[i] = q0 - x; out[i] = q0 + 0.2 * w * n(y * 1.4, z); Q.setXYZ(i, x + 0.2 * w * n(y * 1.4, z), y + 0.1 * w * n(x + 9, z), z); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, toon({ color: ["#857c8c", "#6a6074", "#7a7080"][k], shade: "#342b40", coat: "stone", coatK: 1.7, relief: 1.5 })); m.position.z = 0.03 + 0.004 * k; m.castShadow = m.receiveShadow = true; m.userData.noEdges = true; g.add(m);
    /** thickness 0..1: it grows from the outside into the lava */ let had = 1; return Object.assign(m, { grow: (v: number) => { m.visible = v > 0.005; if (v === had) return; had = v; for (let i = 0; i < Q.count; i++) Q.setX(i, out[i] - into[i] * v); Q.needsUpdate = true; } });
  });
  const back = new THREE.PlaneGeometry(110, 118, 60, 60).rotateX(-PI / 2), bp = back.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i) - 54.4, z = bp.getZ(i) - 72, e = Math.max(0, x + 1.2) / 1.8; bp.setXYZ(i, x + 0.9 * n(3, z * 0.4) * (e > 0 ? 1 : 0), topAt(x, z) + 0.035 * (-13 - z) - 3.4 * e ** 1.6 - (z > -13.6 ? 0.4 : 0), z); } back.computeVertexNormals(); const field = new THREE.Mesh(back, crust({ size: 6, heat: 1 })); field.userData.noInk = true; field.receiveShadow = true; field.frustumCulled = false; g.add(field);
  // what the wall protects: the harbour behind the man
  for (let i = 0; i < 6; i++) g.add(thing("quay", [0.2 + 4 * (i + 1), 0, -SHORE], PI, 1, 2.2)); g.add(thing("sign", [2.7, 0, -3.7], -0.14, 1.05), boat([2.5, WATER, -7.6], 0.25, "#d8432f", 0.95), boat([5.6, WATER, -11.5], 0.5, "#2f7fb8"), boat([3.6, WATER, -17], 0.1, "#e8a02c"), thing("light", [9, -0.3, -38], 0, 1.4, 2.4, { lamp_glass: toon({ color: "#ffe28a", glow: 1, fog: 0 }) }), boulders([[9, -38], [18, -36], [40, -30]], 120, 7));
  g.add(volcano([-30, -3, -150], 62, 54), heaven([190, 190, -330])); const far = hills({ seed: 9, at: [0, 0], flat: 40, rise: 90, h: 17 }), hg = new THREE.PlaneGeometry(420, 300, 90, 60).rotateX(-PI / 2), H = hg.attributes.position; for (let i = 0; i < H.count; i++) { const x = H.getX(i) * 1.4, z = H.getZ(i); H.setXYZ(i, x - 300, far(x - 300, z) - 0.3, z); } hg.computeVertexNormals(); const range = new THREE.Mesh(hg, toon({ color: "#6f6390", shade: "#4a3f74", relief: 0 })); range.userData.noInk = true; g.add(range);
  const floeM = crust({ size: 2.2, heat: 0.9 }), floes = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(scoria(40 + i), floeM); m.castShadow = true; m.userData.noEdges = true; g.add(m); return m; });
  const ruler = thing("ruler", [-0.72, 1.05, 0.12], 0, 1, 2.8), stop = thing("buntu", [-0.62, TOP + 0.02, -0.9], 0.06, 0.95, 2.6), car = model("car", { px: 2.4, line: 1.4 }); car.position.set(-2.75, TOP + 0.14, -1.5); car.rotation.y = PI / 2; car.scale.setScalar(0.62); g.add(ruler, stop, car);
  return Object.assign(g, { userData: { face, skin, plates, ruler, stop, car, floes, volc: g.children.find((o) => "at" in o) } });
};

/** the bathroom of the friend, in winter */
export const TUB: V3 = [-0.24, 0, -0.42];
export const mandi = () => {
  const g = new THREE.Group().add(skyDome(), thing("bath", [0, 0, 0], 0, 1, 2.4, { wall_cream: toon({ color: "#ffe2b4", coat: "wall", coatK: 0.8, relief: 0.25 }) }), thing("tub", TUB, 0, 1, 3, { enamel: toon({ color: "#ffffff", shade: "#d3daf6", spec: 0.7 }) }), thing("riser", [-0.17, 0, 0], 0, 1, 2.6), contact(TUB[0], TUB[2], 0.8, 0.012, 0.36, 0.42)), water = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-PI / 2), toon({ color: "#8fdcee", glow: 0.35, spec: 0.6 })); water.scale.set(0.79, 1, 0.36); water.position.set(TUB[0], 0.53, TUB[2]); water.userData.noInk = true;
  const duck = thing("duck", [TUB[0] + 0.5, 0.56, TUB[2] + 0.14], -0.45, 1.05, 2.4); g.add(water, duck);
  // outside: snow, the warm black rock with its pipe, houses
  const snow = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-PI / 2), toon({ color: "#f2f6ff", shade: "#a8b6dc", relief: 0 })); snow.position.y = -0.12; snow.userData.noInk = true; snow.receiveShadow = true;
  const rock = lavaFlow([[-46, -17], [-22, -15], [-10, -12.6], [-4, -11.6], [1, -11.4], [6, -12.4], [18, -15], [44, -18]], [[-40, -60], [-24, -60], [-10, -60], [-4, -60], [0, -60], [6, -60], [16, -60], [38, -60]], { near: [0, -9], H: 2.1, rise: 0.045, seed: 15 }), pipe = [0, 1, 2, 3, 4].map((i) => thing("pipe", [0.86, 0.02, -1.7 - 2 * i], PI / 2, 1.3, 2.2, { pipe_blue: toon({ color: "#e0703a", spec: 0.5 }), pipe_deep: toon({ color: "#9a3a28", spec: 0.3 }) }));
  g.add(snow, rock, ...pipe, house([-2.6, -0.1, -7.4], 0.35, "#e08a6a", "#4a5a78"), house([5.4, -0.1, -8.2], -0.5, "#6fb0bd", "#b8402e"));
  return Object.assign(g, { userData: { water, duck, rock } });
};
