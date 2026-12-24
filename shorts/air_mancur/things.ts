// Air mancur · SMALL THINGS THAT MOVE: the sound of a whistle, a whirl in the water, a great drop, the map of the canal, a sand glass that runs, a hose, clods of earth.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { rng } from "../../kit/toon/tex";

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), v3 = (p: V3) => new THREE.Vector3(...p);
const bare = <T extends THREE.Object3D>(m: T) => { m.castShadow = false; m.userData.noInk = m.userData.noAO = true; return m; };
/** a flat ribbon along points of a plane (x, y), w wide; at(k) shows its first part */
const ribbon = (P: [number, number][], w: number, color: string, z: number, glow = 0) => {
  const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0))), n = 90, p: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const a = c.getPointAt(i / n), t = c.getTangentAt(i / n); p.push(a.x - t.y * w, a.y + t.x * w, z, a.x + t.y * w, a.y - t.x * w, z); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return Object.assign(bare(mesh(g, toon({ color, glow, side: THREE.DoubleSide }))), { tip: (k: number): V3 => { const a = c.getPointAt(clamp(k)); return [a.x, a.y, z]; }, at: (k: number) => g.setDrawRange(0, 6 * Math.round(clamp(k) * n)) });
};

/** the sound of a whistle: arcs in ink that run away from its mouth. at(s, bursts [from, to], place, eye, way in the picture (rad), size) */
export const toot = () => {
  const g = new THREE.Group(), L = Array.from({ length: 9 }, () => { const o = new THREE.Group(); for (const [w, c, z, a] of [[0.11, "#2b1a20", 0, 1.32], [0.062, "#fff6df", 0.06, 1.2]] as const) o.add(bare(mesh(new THREE.TorusGeometry(1, w, 6, 30, a).rotateZ(-a / 2), toon({ color: c, glow: 1, opacity: 0.99 }), [0, 0, z]))); g.add(o); return o; });
  return Object.assign(g, { at: (s: number, B: [number, number][], p: V3, eye: V3, way: number, size = 1) => {
    g.position.set(...p); g.quaternion.setFromUnitVectors(Z, v3(eye).sub(g.position).normalize()); g.rotateZ(way); let n = 0;
    for (const [a, b] of B) for (let t0 = a; t0 < b; t0 += 0.12) { const k = (s - t0) / 0.42; if (k <= 0 || k >= 1 || n >= L.length) continue; const m = L[n++]; m.visible = true; m.scale.setScalar(size * (0.1 + 0.5 * k)); m.children.forEach((q) => (((q as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.97 * (1 - k) ** 0.6)); }
    for (; n < L.length; n++) L[n].visible = false;
  } });
};

/** water that runs down a hole: a dark eye (`hole`, the opening) with four white arms round it that turn; lies flat, r = its radius */
export const whirl = (r: number) => {
  const g = new THREE.Group(), hole = bare(mesh(new THREE.CircleGeometry(0.62 * r, 48).rotateX(-PI / 2), toon({ color: "#123a4c", glow: 0.4 }))), arms = new THREE.Group(); hole.position.y = 0.01;
  for (let k = 0; k < 5; k++) { const p: number[] = [], ix: number[] = [], n = 40; for (let i = 0; i <= n; i++) { const u = i / n, a = (k / 5) * 2 * PI + 2.6 * u, q = r * (1.5 - 0.95 * u), w = 0.13 * r * Math.sin(PI * Math.min(1, u * 1.15 + 0.02)) * (1 - 0.35 * u); for (const s of [-1, 1]) p.push(Math.cos(a) * (q + s * w * 0.5), 0.035, Math.sin(a) * (q + s * w * 0.5)); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); arms.add(bare(mesh(q, toon({ color: "#f4fdff", glow: 0.5, side: THREE.DoubleSide })))); }
  const lip = bare(mesh(new THREE.TorusGeometry(0.66 * r, 0.055 * r, 8, 48).rotateX(PI / 2), toon({ color: "#dff6fb", glow: 0.4 }))); lip.position.y = 0.02; g.add(hole, arms, lip); return Object.assign(g, { hole, at: (s: number, k = 1) => { arms.rotation.y = 3.4 * s; g.scale.set(k, 1, k); g.visible = k > 0.01; } });
};

/** a drop of water as big as a head that hangs before the lens; `hole` is its clear middle */
export const greatDrop = (r: number) => {
  const g = new THREE.Group(), hole = bare(mesh(new THREE.CircleGeometry(r, 56), toon({ color: "#9fe0f2", glow: 0.55 }))), rim = mesh(new THREE.TorusGeometry(r, 0.085 * r, 14, 64), toon({ color: "#d9f6fd", glow: 0.35, spec: 0.8 })), shine = [[-0.42, 0.45, 0.16], [-0.6, 0.16, 0.07]].map(([x, y, q]) => { const m = bare(mesh(new THREE.CircleGeometry(r * q, 24), toon({ color: "#ffffff", glow: 1 }), [r * x, r * y, 0.02])); m.renderOrder = 60; return m; }); rim.userData.noEdges = true; g.add(hole, rim); inkAll(g, { px: 2.2, edges: false }); g.add(...shine);
  return Object.assign(g, { hole, at: (s: number, p: V3, eye: V3, k = 1) => { g.position.set(...p); g.quaternion.setFromUnitVectors(Z, v3(eye).sub(g.position).normalize()); const w = 0.09 * Math.sin(13 * s); g.scale.set(k * (1 + w), k * (1 - w), k); } });
};

/** the map: the river, the hills, the palace with its garden, and the red line of the canal. 1.7 x 1.2 m, stands upright, front to +Z; line(k) draws it, tip(k) = where the line has got to */
export const chart = () => {
  const g = new THREE.Group(), W = 1.7, H = 1.2, sheet_ = mesh(new THREE.BoxGeometry(W, H, 0.02), toon({ color: "#f3e2b8", glow: 0.8 }), [0, 0, -0.012]), blob = (x: number, y: number, a: number, b: number, c: string, z = 0.004) => bare(mesh(new THREE.CircleGeometry(1, 34).scale(a, b, 1), toon({ color: c, glow: 0.8 }), [x, y, z])), rect = (x: number, y: number, a: number, b: number, c: string, z = 0.008) => bare(mesh(new THREE.PlaneGeometry(a, b), toon({ color: c, glow: 0.8 }), [x, y, z])), river = ribbon([[-0.86, 0.5], [-0.68, 0.32], [-0.72, 0.08], [-0.52, -0.12], [-0.6, -0.36], [-0.42, -0.6]], 0.052, "#4aa6d6", 0.007), red = ribbon([[-0.56, -0.04], [-0.36, 0.1], [-0.16, 0.02], [0.02, 0.16], [0.24, 0.08], [0.46, 0.2]], 0.021, "#d8332c", 0.013, 0.3), r = rng(4);
  sheet_.userData.noEdges = false; g.add(sheet_); inkAll(g, { px: 2.2 }); g.add(blob(-0.1, -0.34, 0.34, 0.15, "#b9d38a"), blob(0.2, 0.44, 0.4, 0.1, "#b9d38a"), blob(0.62, -0.38, 0.17, 0.13, "#b9d38a"), river);
  for (let i = 0; i < 17; i++) { const [cx, cy, a, b] = i % 3 === 0 ? [0.2, 0.44, 0.33, 0.06] : i % 3 === 1 ? [-0.1, -0.34, 0.27, 0.09] : [0.62, -0.38, 0.11, 0.08], x = cx + a * (2 * r() - 1), y = cy + b * (2 * r() - 1); g.add(blob(x, y, 0.026, 0.034, "#4f8f45", 0.009)); }
  // the palace, its garden, its basin
  g.add(rect(0.58, 0.2, 0.36, 0.26, "#8cc06a", 0.006), rect(0.58, 0.3, 0.3, 0.07, "#e9c98a"), rect(0.58, 0.31, 0.07, 0.1, "#e9c98a", 0.009), rect(0.58, 0.35, 0.32, 0.025, "#5b6d94", 0.01), blob(0.58, 0.17, 0.045, 0.045, "#4aa6d6", 0.009), rect(0.58, 0.1, 0.05, 0.05, "#4aa6d6", 0.009)); for (const x of [-0.11, -0.055, 0.055, 0.11]) g.add(rect(0.58 + x, 0.295, 0.022, 0.034, "#5b6d94", 0.01));
  for (const s of [-1, 1]) g.add(bare(mesh(new THREE.BoxGeometry(0.02, H - 0.09, 0.004), toon({ color: "#a5793f", glow: 0.8 }), [s * (W / 2 - 0.045), 0, 0.001])), bare(mesh(new THREE.BoxGeometry(W - 0.09, 0.02, 0.004), toon({ color: "#a5793f", glow: 0.8 }), [0, s * (H / 2 - 0.045), 0.001]))); g.add(red);
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.12), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); gate.position.z = 0.02; gate.userData = { noInk: true, noAO: true }; g.add(gate);
  return Object.assign(g, { gate, line: red.at, tip: red.tip });
};

/** a sand glass in the hand: `run` 0..1 = how much has run through */
export const sandGlass = () => {
  const g = new THREE.Group(), m = model("hourglass", { px: 2.2, line: 1, angle: 40 }), R = 0.098, prof = Array.from({ length: 30 }, (_, i) => { const y = -0.175 + (0.35 * i) / 29, a = Math.abs(y) / 0.175; return new THREE.Vector2(0.014 + (R - 0.014) * Math.sin(Math.min(1, a * 1.25) * PI * 0.5) * (a > 0.8 ? Math.sqrt(1 - ((a - 0.8) / 0.215) ** 2) : 1), y + 0.22); }), at = (y: number) => { const q = prof.map((p) => p.y), i = clamp(q.findIndex((v) => v >= y), 1, 29); return prof[i - 1].x + ((prof[i].x - prof[i - 1].x) * (y - q[i - 1])) / (q[i] - q[i - 1]); };
  const glass = bare(mesh(new THREE.LatheGeometry(prof, 36), toon({ color: "#dff4fa", opacity: 0.32, side: THREE.DoubleSide, spec: 0.8 }))), sand = toon({ color: "#e8a948", glow: 0.12 }), body = (y0: number, y1: number, hump: number) => { const p = [new THREE.Vector2(0, y0)]; for (let i = 0; i <= 14; i++) { const y = y0 + ((y1 - y0) * i) / 14; p.push(new THREE.Vector2(Math.max(0.002, at(y) - 0.006), y)); } p.push(new THREE.Vector2(0.004, y1 + hump)); return new THREE.LatheGeometry(p, 30); }, N = 12, tops = Array.from({ length: N }, (_, i) => bare(mesh(body(0.222, 0.225 + 0.115 * Math.sqrt(1 - i / N), -0.03 * Math.min(1, i / 4)), sand))), lows = Array.from({ length: N }, (_, i) => bare(mesh(body(0.047, 0.05 + 0.088 * Math.sqrt((i + 0.6) / N), 0.028), sand))), thread = bare(mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.15, 8), sand, [0, 0.14, 0])); glass.renderOrder = 5;
  g.add(m, ...tops, ...lows, thread, glass); return Object.assign(g, { run: (k: number) => { const i = Math.floor(clamp(k) * N); tops.forEach((o, j) => (o.visible = j === i)); lows.forEach((o, j) => (o.visible = j === Math.min(N - 1, i))); thread.visible = k > 0 && k < 1; } });
};

/** a soft tube through points that move */
export const hose = (n: number, r: number, color: string) => {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), toon({ color }), n), q = new THREE.Object3D(); im.frustumCulled = false; im.castShadow = true; inkAll(im, { px: 2, edges: false }); q.scale.setScalar(r);
  return Object.assign(im, { at: (P: V3[]) => { const c = new THREE.CatmullRomCurve3(P.map(v3)); for (let i = 0; i < n; i++) { q.position.copy(c.getPointAt(i / (n - 1))); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.instanceMatrix.needsUpdate = true; } });
};

/** clods that fly off a shovel: throws = [second, from, to]; they lie where they fall */
export const clods = (throws: [number, V3, V3][], n = 6) => {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toon({ color: "#a8663a", coat: "earth", coatK: 1 }), throws.length * n), q = new THREE.Object3D(), r = rng(3), B = throws.flatMap(([t0, a, b]) => Array.from({ length: n }, () => ({ t0: t0 + 0.05 * r(), a, b: [b[0] + 0.5 * (r() - 0.5), b[1], b[2] + 0.5 * (r() - 0.5)] as V3, s: 0.03 + 0.045 * r(), h: 0.35 + 0.3 * r() }))); im.frustumCulled = false; im.castShadow = true; inkAll(im, { px: 1.4, edges: false });
  return Object.assign(im, { at: (s: number) => { B.forEach((c, i) => { const u = clamp((s - c.t0) / 0.62); q.position.set(...(c.a.map((v, j) => v + (c.b[j] - v) * u) as V3)); q.position.y += 4 * c.h * u * (1 - u); q.rotation.set(7 * u, 5 * u, i); q.scale.setScalar(s < c.t0 ? 1e-5 : c.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};

/** lays a long thing (its own way is +Y) from a to b, its foot `back` metres before a */
export const lay = (o: THREE.Object3D, a: V3, b: V3, back = 0) => { const d = v3(b).sub(v3(a)).normalize(); o.quaternion.setFromUnitVectors(Y, d); o.position.set(...a).addScaledVector(d, -back); };
