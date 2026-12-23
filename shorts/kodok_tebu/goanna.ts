// Kodok tebu · THE GOANNA: procedural-animals has no lizard, so this one is built here: one skin along a line of bones that the film bends every frame, four jointed legs with claws, a jaw that opens,
// a forked tongue. Metres; it looks along the first piece of its line.
import * as THREE from "three";
import { rgb, toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { noise } from "../../kit/noise";

const PI = Math.PI, tri = (v: V3) => new THREE.Vector3(...v), clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** s = share of its length from the neck to the tip of the tail: half width, half height (of its length) */
const SHAPE: [number, number, number][] = [[0, 0.026, 0.026], [0.05, 0.031, 0.031], [0.1, 0.042, 0.037], [0.16, 0.061, 0.047], [0.24, 0.07, 0.051], [0.32, 0.062, 0.048], [0.38, 0.045, 0.042], [0.44, 0.033, 0.036], [0.56, 0.023, 0.029], [0.72, 0.014, 0.02], [0.88, 0.007, 0.01], [1, 0.0015, 0.002]];
const at = (s: number) => { const i = s >= 1 ? SHAPE.length - 2 : Math.max(0, SHAPE.findIndex((r) => r[0] > s) - 1), a = SHAPE[i], b = SHAPE[i + 1], k = sm(a[0], b[0], s) * 0.5 + 0.5 * clamp((s - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const spot = noise({ seed: 6, freq: 2.2, octaves: 2 }), DARK = rgb("#4a3a2c"), GOLD = rgb("#e8c04a"), BELLY = rgb("#f3e3ae"), BROWN = rgb("#7a5a36");
/** the skin: dark, bands of yellow rings across the back, a pale belly. u = along (0..1), a = round it (0 = the top) */
const hue = (u: number, a: number) => {
  const c = DARK.clone().lerp(BROWN, 0.5 + 0.5 * spot(u * 9, a)), band = Math.sin(u * 2 * PI * 17 + 0.5 * spot(u * 20, a * 1.5)), dots = Math.sin(a * 9 + Math.round(u * 17) * 1.3);
  c.lerp(GOLD, 0.92 * sm(0.45, 0.75, band) * (u > 0.45 ? 1 : sm(-0.35, 0.1, dots))); return c.lerp(BELLY, sm(1.75, 2.35, Math.abs(a)));
};
/** a round skin that is filled again every frame: rings of n points round a line */
const hose = (rows: number, n: number, color: (i: number, j: number) => THREE.Vector3, flip = false) => {
  const g = new THREE.BufferGeometry(), P = new Float32Array(rows * (n + 1) * 3), C = new Float32Array(P.length), ix: number[] = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j <= n; j++) color(i, j).toArray(C, 3 * (i * (n + 1) + j));
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < n; j++) { const k = i * (n + 1) + j; if (flip) ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); else ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(rows * (n + 1) * 2), 2)); g.setIndex(ix);
  /** ring i: its middle, right, up, half width, half height */
  const ring = (i: number, c: THREE.Vector3, r: THREE.Vector3, u: THREE.Vector3, w: number, h: number) => { for (let j = 0; j <= n; j++) { const a = (j / n) * 2 * PI, x = Math.sin(a) * w, y = Math.cos(a) * h * (Math.cos(a) < 0 ? 0.86 : 1), k = 3 * (i * (n + 1) + j); P[k] = c.x + r.x * x + u.x * y; P[k + 1] = c.y + r.y * x + u.y * y; P[k + 2] = c.z + r.z * x + u.z * y; } };
  return { g, ring, done: () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
};
const UP = new THREE.Vector3(0, 1, 0);
export interface Pose { /** neck → tip of the tail, evenly along it (m) */ line: V3[]; /** which way the back looks; default up (a dead one: down) */ up?: V3; /** turn and lift of the head against the neck (rad) */ head?: [number, number]; /** how far the mouth is open (rad) */ jaw?: number; tongue?: number; /** the four feet: front left, front right, back left, back right (m) */ feet: V3[]; lid?: number }
/** L = its whole length (m) */
export const goanna = (L = 2.4) => {
  const g = new THREE.Group(), skin = toon({ vertexColors: true }), ROWS = 110, N = 26, body = hose(ROWS, N, (i, j) => { let a = (j / N) * 2 * PI; if (a > PI) a -= 2 * PI; return hue(i / (ROWS - 1), a); }, true), trunk = new THREE.Mesh(body.g, skin);
  const legs = Array.from({ length: 4 }, () => { const h = hose(22, 14, (i, j) => { const c = DARK.clone().lerp(BROWN, 0.35); return c.lerp(GOLD, 0.8 * sm(0.72, 0.9, Math.sin(i * 1.7) * Math.cos(j * 1.8))); }), m = new THREE.Mesh(h.g, skin); g.add(m); return { h, m }; });
  // hands and feet: a palm and five toes with claws, made once
  const paw = (s: number) => { const q = new THREE.Group(), hide = toon({ color: "#5a452f" }), claw = toon({ color: "#1c1416" }); const palm = new THREE.Mesh(new THREE.SphereGeometry(0.026 * L, 16, 12), hide); palm.scale.set(1, 0.42, 0.9); q.add(palm); [-0.85, -0.4, 0, 0.4, 0.85].forEach((a, i) => { const l = [0.032, 0.044, 0.05, 0.044, 0.034][i] * L, t = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058 * L, l, 4, 10).rotateZ(PI / 2).translate(l / 2, 0, 0), hide), c = new THREE.Mesh(new THREE.ConeGeometry(0.005 * L, 0.022 * L, 10).rotateZ(-PI / 2 - 0.35).translate(l + 0.014 * L, -0.001 * L, 0), claw), f = new THREE.Group().add(t, c); f.rotation.y = -a * s; f.position.set(0.012 * L, 0, 0.012 * L * a * s); q.add(f); }); return q; };
  const paws = [1, -1, 1, -1].map((s) => { const p = paw(s); g.add(p); return p; });
  // the head: two halves of one long snout that meet at the line of the lips, hinged at the back
  const half = (top: boolean) => {
    const S: [number, number, number, number][] = [[-0.014, 0.026, 0.027, 0.024], [0.018, 0.036, 0.031, 0.025], [0.045, 0.034, 0.031, 0.021], [0.07, 0.027, 0.023, 0.017], [0.092, 0.022, 0.018, 0.014], [0.108, 0.016, 0.014, 0.011], [0.118, 0.005, 0.006, 0.005]], n = 24, P: number[] = [], C: number[] = [], ix: number[] = [], R = 26, get = (k: number) => { const x = (k / (R - 1)) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(x)), u = x - i; return S[i].map((v, c) => v + (S[i + 1][c] - v) * u); };
    for (let k = 0; k < R; k++) { const [x, w, hi, lo] = get(k); for (let j = 0; j <= n; j++) { const a = -PI / 2 + (j / n) * PI, z = Math.sin(a) * w, y = (top ? 1 : -1) * Math.cos(a) ** 0.8 * (top ? hi : lo); P.push(x * L, y * L, z * L); const c = top ? hue(0.02 + k * 0.004, a * 0.9).lerp(BROWN, 0.35).lerp(BELLY, 0.75 * sm(1.2, 1.5, Math.abs(a))) : BELLY.clone().lerp(BROWN, 0.25 * sm(0.5, 0.9, Math.sin(k * 1.3))); C.push(c.x, c.y, c.z); } }
    for (let k = 0; k < R - 1; k++) for (let j = 0; j < n; j++) { const q = k * (n + 1) + j; if (top) ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); else ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
    const m0 = P.length / 3; // the inside of the mouth: a flat pink floor
    for (let k = 0; k < R; k++) { const [x, w] = get(k); for (const z of [-0.93, 0.93]) { P.push(x * L, (top ? -0.0004 : 0.0004) * L, z * w * L); C.push(0.86, 0.42, 0.45); } }
    for (let k = 0; k < R - 1; k++) { const q = m0 + 2 * k; if (top) ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); else ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); geo.setIndex(ix); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, toon({ vertexColors: true, side: THREE.DoubleSide })), q = new THREE.Group().add(m), bone = toon({ color: "#fff6df" });
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const k = 9 + i * 1.75, [x, w] = get(k), t = new THREE.Mesh(new THREE.ConeGeometry(0.0016 * L, 0.005 * L, 8), bone); t.position.set(x * L, (top ? -0.0018 : 0.0018) * L, s * w * 0.84 * L); if (top) t.rotation.x = PI; q.add(t); }
    return q;
  };
  const skull = half(true), jaw = half(false), head = new THREE.Group().add(skull, jaw), black = toon({ color: "#171013", spec: 1 }), iris = toon({ color: "#e08a2a", spec: 0.5 }), lids: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.0088 * L, 20, 14), iris), p = new THREE.Mesh(new THREE.SphereGeometry(0.0052 * L, 16, 12), black), lid = new THREE.Mesh(new THREE.SphereGeometry(0.0102 * L, 20, 14, 0, 2 * PI, 0, PI / 2), toon({ color: "#6a5034", side: THREE.DoubleSide })), ear = new THREE.Mesh(new THREE.SphereGeometry(0.006 * L, 14, 10), toon({ color: "#2a1c18" })), nose = new THREE.Mesh(new THREE.SphereGeometry(0.0022 * L, 10, 8), black);
    e.position.set(0.048 * L, 0.0185 * L, s * 0.0265 * L); p.position.set(0.0495 * L, 0.019 * L, s * 0.0315 * L); lid.position.copy(e.position); lids.push(lid); ear.position.set(0.006 * L, 0.007 * L, s * 0.0325 * L); ear.scale.set(0.8, 1.2, 0.4); nose.position.set(0.106 * L, 0.0105 * L, s * 0.0125 * L); skull.add(e, p, lid, ear, nose);
  }
  const lick = [-1, 1].map((s) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.05, 0.002, 0], [0.075, 0.001, s * 0.004], [0.1, -0.006, s * 0.014]].map(([x, y, z]) => new THREE.Vector3(x * L, y * L, z * L))), 16, 0.0026 * L, 8), toon({ color: "#c8506a" }))), tongue = new THREE.Group().add(...lick); tongue.position.set(0.07 * L, 0.003 * L, 0); jaw.add(tongue);
  g.add(trunk, head);
  g.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
  tongue.userData.noInk = true; inkAll(g, { px: 2.6, edges: false });
  const pose = (p: Pose) => {
    const line = new THREE.CatmullRomCurve3(p.line.map(tri)), back = p.up ? tri(p.up).normalize() : UP, T = new THREE.Vector3(), R = new THREE.Vector3(), U_ = new THREE.Vector3(), c = new THREE.Vector3(), M = new THREE.Matrix4();
    const frame = (s: number) => { line.getPoint(clamp(s), c); line.getTangent(clamp(s), T).negate(); R.crossVectors(T, back).normalize(); U_.crossVectors(R, T); };
    for (let i = 0; i < ROWS; i++) { const s = i / (ROWS - 1), [w, h] = at(s); frame(s); body.ring(i, c, R, U_, w * L, h * L); } body.done();
    // the head sits on the first ring
    frame(0); const f = T.clone().applyAxisAngle(U_, p.head?.[0] ?? 0), r = new THREE.Vector3().crossVectors(f, U_).normalize(); f.applyAxisAngle(r, p.head?.[1] ?? 0); const u = new THREE.Vector3().crossVectors(r, f);
    head.position.copy(c); head.quaternion.setFromRotationMatrix(M.makeBasis(f, u, r)); skull.rotation.z = 0.35 * (p.jaw ?? 0); jaw.rotation.z = -0.65 * (p.jaw ?? 0); tongue.scale.setScalar(Math.max(1e-3, p.tongue ?? 0)); lids.forEach((l) => { l.rotation.z = 0.5 - 1.6 * (p.lid ?? 0); });
    legs.forEach(({ h }, i) => {
      const s = i % 2 ? 1 : -1, front = i < 2, q = front ? 0.12 : 0.355; frame(q); const [w, hh] = at(q), hip = c.clone().addScaledVector(R, s * w * 0.72 * L).addScaledVector(U_, -0.3 * hh * L), foot = tri(p.feet[i]), out = R.clone().multiplyScalar(s), l1 = 0.085 * L, l2 = 0.09 * L, d = foot.clone().sub(hip), D = Math.min(d.length(), (l1 + l2) * 0.999);
      const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), H = Math.sqrt(Math.max(0, l1 * l1 - a * a)), dir = d.clone().normalize(), pole = out.multiplyScalar(1).addScaledVector(U_, 0.75).addScaledVector(T, front ? -0.45 : 0.35), side = pole.addScaledVector(dir, -pole.dot(dir)).normalize(), knee = hip.clone().addScaledVector(dir, a).addScaledVector(side, H), end = hip.clone().addScaledVector(dir, D), C = new THREE.CatmullRomCurve3([hip, hip.clone().lerp(knee, 0.6), knee, knee.clone().lerp(end, 0.5), end]), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), o = new THREE.Vector3();
      for (let k = 0; k < 22; k++) { const v = k / 21; C.getPoint(v, o); C.getTangent(v, X); Y.crossVectors(X, T).normalize(); if (Y.lengthSq() < 0.1) Y.copy(U_); Z.crossVectors(Y, X); const rad = L * (0.022 - 0.0105 * sm(0, 0.8, v)) * (front ? 0.92 : 1.12); h.ring(k, o, Y, Z, rad, rad); } h.done();
      const pw = paws[i], fwd = T.clone().addScaledVector(R, s * (front ? 0.45 : 0.7)).setY(0).normalize(); pw.position.copy(end); pw.quaternion.setFromRotationMatrix(M.makeBasis(fwd, back, new THREE.Vector3().crossVectors(fwd, back)));
    });
  };
  return Object.assign(g, { pose, head, L });
};
/** a line for it: from the neck back, bending by a(s) rad about y; h(s) = height */
export const crawl = (p: V3, ry: number, L: number, bend: (s: number) => number, h: (s: number) => number = (s) => 0.012 + 0.075 * (1 - sm(0.36, 0.7, s))): V3[] => {
  const out: V3[] = [], n = 24; let x = p[0], z = p[2], a = ry; const l = (L * 0.87) / n;
  for (let i = 0; i <= n; i++) { const s = i / n; out.push([x, p[1] + h(s) * L, z]); a = ry + bend(s); x -= Math.cos(a) * l; z += Math.sin(a) * l; }
  return out;
};
