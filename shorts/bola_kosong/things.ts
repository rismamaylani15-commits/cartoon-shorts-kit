// Bola kosong · THE THINGS THAT MOVE: the ball of two bowls, the fifteen horses of a side with their ropes, the emperor's eagle, little balls of air.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { many, model } from "../../kit/toon/models";
import { mesh, sail } from "../../kit/toon/props";
import { realAnimal } from "../../kit/toon/real_animals";
import { paintTex, rng } from "../../kit/toon/tex";
import { patch, poly, disc, type P2 } from "../../kit/drawn/pen";

const PI = Math.PI, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const PX = { px: 2.8, line: 1.2, angle: 38 };

// ---------- the ball ----------
/** its middle over the ground on its trestle, its radius, and where a rope is tied to each half (from the middle, along x) */
export const BALL: V3 = [0, 0.82, 0], RB = 0.306, RING = 0.56;
/** where the tap stands on the right half: how far it leans away from the top (rad) */
const LEAN = 0.4;
/** the mouth of the tap when the ball is shut (world) */
export const MOUTH: V3 = [BALL[0] + (RB + 0.19) * Math.sin(LEAN), BALL[1] + (RB + 0.19) * Math.cos(LEAN), 0], MOUTH_N: V3 = [Math.sin(LEAN), Math.cos(LEAN), 0];
/** the two bowls: at(gap, key) = m between their rims, and how far the key of the tap is turned (rad). `left` and `right` can also be moved by hand */
export const ball = (o: { cut?: boolean } = {}) => {
  const n = o.cut ? "copper_half_cut" : "copper_half", g = new THREE.Group(), left = new THREE.Group(), right = new THREE.Group(), L = model(n, PX), R = model(n, PX), tap = new THREE.Group(), key = model("ball_key", PX);
  if (o.cut) L.scale.set(-1, 1, 1); else L.rotation.y = PI;
  tap.add(model("ball_tap", PX), key); key.position.y = 0.085; tap.position.set(RB * Math.sin(LEAN), RB * Math.cos(LEAN), 0); tap.rotation.z = -LEAN;
  left.add(L); right.add(R, tap); g.add(left, right);
  return Object.assign(g, { left, right, tap, key, at: (gap: number, turn = 0) => { left.position.x = -gap / 2; right.position.x = gap / 2; key.rotation.z = turn; } });
};

// ---------- ropes ----------
/** n straight pieces of rope, r thick: at((i) => its two ends) */
export const ropes = (n: number, r = 0.022, color = "#d9b678") => {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 10), toon({ color }), n), g = new THREE.Group().add(m), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0); m.frustumCulled = false; m.castShadow = true; inkAll(g, { px: 1.8, edges: false });
  return Object.assign(g, { at: (f: (i: number) => [V3, V3] | null) => { m.count = 0; for (let i = 0; i < n; i++) { const p = f(i); if (!p) continue; a.set(...p[0]); b.set(...p[1]); const d = b.clone().sub(a), l = d.length(); q.setFromUnitVectors(Y, d.divideScalar(l || 1)); m.setMatrixAt(m.count++, M.compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, l + 0.01, 1))); } m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } });
};

// ---------- the horses ----------
export const HORSE = 0.8;
/** seven pairs and one that leads: [x, z] of each horse of the right side (the left one is its mirror picture) */
export const FIRST = 3.0, STEP = 2.35, PLACES: [number, number][] = Array.from({ length: 15 }, (_, i) => (i < 14 ? [FIRST + STEP * (i >> 1), i % 2 ? 0.66 : -0.66] : [FIRST + STEP * 7, 0]));
/** collar of a horse whose middle stands at the origin: forward and up (m), and how far it leans */
const COLLAR: [number, number] = [0.5, 1.02], TINT: [number, number, number][] = [[1, 1, 1], [0.42, 0.4, 0.44], [1.9, 1.75, 1.6], [1.35, 1.0, 0.75], [0.7, 0.55, 0.5], [2.9, 2.9, 3.0]];
export interface Pull { /** frame of the clock of the legs */ f: number; clip?: "idle" | "walk" | "run"; /** 0 slack, 1 as hard as they can */ pull?: number; /** how many are there (1 to 15) */ n?: number; /** 0 = the first horse stands alone in the middle, 1 = beside its mate */ two?: number; /** every horse stands this much farther out (m) */ out?: (i: number) => number }
/** a side of the pull: s = 1 pulls to +x, −1 to −x. near = that many have all their hair, the others are the light ones */
export const team = (s: 1 | -1, near = 4) => {
  const g = new THREE.Group(), H = PLACES.map((_, i) => realAnimal(i < near ? "horse" : "horse_far", { size: HORSE * (0.97 + 0.06 * rng(40 + i + (s > 0 ? 0 : 20))()), tint: TINT[(i * 5 + (s > 0 ? 0 : 2) + (i >> 1)) % 6] })), col = many("horse_collar", 15, 2), bars = many("swingle", 7, 2), tr = ropes(15 * 2, 0.014, "#8a5a38"), main = ropes(16 * 6, 0.026), q = new THREE.Object3D();
  H.forEach((h) => { h.rotation.y = s > 0 ? 0 : PI; }); g.add(...H, col, bars, tr, main);
  return Object.assign(g, { horses: H, at: (o: Pull) => {
    const k = o.pull ?? 0, n = o.n ?? 15, P = PLACES.map(([x, z], i): V3 => [s * (x + (o.out?.(i) ?? 0)), 0, i ? z : z * (o.two ?? 1)]), heave = (i: number) => k * 0.035 * Math.sin(o.f * 0.42 + i * 1.7);
    H.forEach((h, i) => { h.visible = i < n; if (!h.visible) return; h.position.set(P[i][0] + s * heave(i), -0.03 * k, P[i][2]); h.rotation.z = -0.07 * k; h.updateMatrixWorld(true); h.at(o.clip ?? "idle", o.f + i * 23); });
    const neck = (i: number): V3 => [P[i][0] + s * (COLLAR[0] + heave(i)), COLLAR[1] - 0.05 * k, P[i][2]];
    col.at((i) => { if (i >= n) return null; const c = neck(i); q.position.set(...c); q.rotation.set(0, s > 0 ? 0 : PI, -0.32); q.scale.setScalar(0.86); q.updateMatrix(); return q.matrix; });
    // the great rope runs from the ball between the pairs to the one that leads; it hangs when nobody pulls
    const last = Math.max(0, (n >= 15 ? 7 : Math.ceil(n / 2) - 1)), far = P[Math.min(14, last * 2)], end = Math.abs(far[0]) - 1.15, y = (x: number) => { const u = (x - RING) / (end - RING), seg = ((x - RING) % STEP) / STEP; return mix(BALL[1], 0.86, Math.min(1, u * 1.6)) - (1 - k) * 0.42 * Math.sin(PI * Math.min(1, Math.max(0, seg))) * (u > 0.999 ? 0 : 1); };
    const cut = Math.max(2, Math.ceil((end - RING) / 0.4)); main.at((i) => { if (n < 1 || i >= cut) return null; const a = RING + ((end - RING) * i) / cut, b = RING + ((end - RING) * (i + 1)) / cut; return [[s * a, y(a), 0], [s * b, y(b), 0]]; });
    const bar = (j: number): V3 => { const x = Math.abs(P[j * 2][0]) - 1.15; return [s * x, y(Math.min(end, x)) + 0.02, 0]; };
    bars.at((j) => { if (j * 2 >= n) return null; q.position.set(...bar(j)); q.rotation.set(0, s > 0 ? 0 : PI, 0); q.scale.setScalar(1); q.updateMatrix(); return q.matrix; });
    tr.at((i) => { const h = i >> 1; if (h >= n) return null; const c = neck(h), side = i % 2 ? 1 : -1, b = h < 14 ? bar(h >> 1) : ([s * end, y(end), 0] as V3); return [[b[0], b[1], h < 14 ? P[h][2] + side * 0.24 : 0], [c[0], c[1] - 0.05, c[2] + side * 0.25]]; });
  } });
};

// ---------- the emperor's eagle ----------
const eagle = (x: Parameters<Parameters<typeof paintTex>[4]>[0], k: number) => {
  // two heads, wings with five feathers, a tail; drawn in units of half the width
  const ink = "#2a1c22", both = (f: (s: 1 | -1) => P2[]) => ([1, -1] as const).forEach((s) => patch(x, () => poly(x, f(s).map(([a, b]): P2 => [a * s * k, b * k])), ink, 0.012 * k));
  both(() => [[0.08, -0.12], [0.3, -0.5], [0.42, -0.72], [0.5, -0.4], [0.64, -0.62], [0.68, -0.28], [0.84, -0.44], [0.82, -0.06], [0.92, -0.1], [0.78, 0.22], [0.56, 0.36], [0.36, 0.3], [0.14, 0.3]]);
  patch(x, () => poly(x, ([[0, -0.3], [0.17, -0.18], [0.18, 0.2], [0.1, 0.42], [0.3, 0.86], [0.12, 0.78], [0, 0.96], [-0.12, 0.78], [-0.3, 0.86], [-0.1, 0.42], [-0.18, 0.2], [-0.17, -0.18]] as P2[]).map(([a, b]): P2 => [a * k, b * k])), ink, 0.012 * k);
  both(() => [[0.02, -0.2], [0.02, -0.44], [0.07, -0.64], [0.18, -0.74], [0.3, -0.7], [0.42, -0.6], [0.28, -0.6], [0.2, -0.54], [0.17, -0.4], [0.14, -0.14]]);
  ([1, -1] as const).forEach((s) => { patch(x, () => disc(x, s * 0.2 * k, -0.66 * k, 0.03 * k), "#fff3d0", 0.006 * k); patch(x, () => poly(x, ([[0.3, -0.7], [0.45, -0.6], [0.3, -0.6]] as P2[]).map(([a, b]): P2 => [a * s * k, b * k])), "#c8323a", 0.008 * k); });
  patch(x, () => poly(x, ([[-0.13, -0.16], [0.13, -0.16], [0.13, 0.08], [0, 0.22], [-0.13, 0.08]] as P2[]).map(([a, b]): P2 => [a * k, b * k])), "#c8323a", 0.014 * k); patch(x, () => poly(x, ([[-0.13, -0.09], [0.13, -0.09], [0.13, 0.0], [-0.13, 0.0]] as P2[]).map(([a, b]): P2 => [a * k, b * k])), "#fbf6ea", 0.008 * k);
  patch(x, () => poly(x, ([[-0.18, -0.8], [-0.2, -0.96], [-0.08, -0.88], [0, -1.02], [0.08, -0.88], [0.2, -0.96], [0.18, -0.8]] as P2[]).map(([a, b]): P2 => [a * k, b * k])), "#c8323a", 0.014 * k);
};
/** the cloth with the black eagle of the empire on gold */
export const eagleTex = (tall = false) => paintTex(`eagle${tall ? 1 : 0}`, 512, tall ? 1024 : 512, [1, 1], (x) => { const H = tall ? 1024 : 512; x.fillStyle = "#f3bf3f"; x.fillRect(0, 0, 512, H); x.strokeStyle = "#b8283a"; x.lineWidth = 26; x.strokeRect(20, tall ? -40 : 20, 472, tall ? 1200 : 472); x.translate(256, tall ? 430 : 262); eagle(x, 200); });
/** a hanging cloth, w wide and h tall, its rod at the origin */
export const hanging = (w: number, h: number) => {
  const s = new THREE.Shape(); ([[-0.5, 0], [0.5, 0], [0.5, -1], [0, -0.86], [-0.5, -1]] as P2[]).forEach(([a, b], i) => (i ? s.lineTo(a * w, b * h) : s.moveTo(a * w, b * h))); s.closePath();
  const geo = new THREE.ShapeGeometry(s), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, 1 + P.getY(i) / h);
  const gold = toon({ color: "#e8b43c", spec: 0.8 }), g = new THREE.Group().add(mesh(geo, toon({ map: eagleTex(true).map, side: THREE.DoubleSide })), mesh(new THREE.CylinderGeometry(0.03, 0.03, w + 0.24, 14), gold, [0, 0.01, 0.01], [0, 0, PI / 2]), mesh(new THREE.SphereGeometry(0.06, 16, 12), gold, [w / 2 + 0.14, 0.01, 0.01]), mesh(new THREE.SphereGeometry(0.06, 16, 12), gold, [-w / 2 - 0.14, 0.01, 0.01])); inkAll(g, { px: 2.2, edges: false }); return g;
};
/** the same eagle on a flag that waves; the pole stands at the origin */
export const eagleFlag = (H = 6, w = 2.0) => {
  const h = w * 0.9, f = sail([[0, 0], [w, 0], [w, h], [0, h]], { belly: 0, wave: 0.1 * w, tex: eagleTex() }), g = new THREE.Group(), gold = toon({ color: "#e0a83a", spec: 0.8 });
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.07, H, 14), toon({ color: "#c23a34" }), [0, H / 2, 0]), mesh(new THREE.SphereGeometry(0.12, 16, 12), gold, [0, H + 0.08, 0]), mesh(new THREE.ConeGeometry(0.06, 0.28, 12), gold, [0, H + 0.3, 0])); inkAll(g, { px: 2, edges: false }); f.position.set(0.05, H - h - 0.15, 0); g.add(f); return g;
};

// ---------- air ----------
/** little balls of air: at((i) => [place, size] or null) */
export const airBalls = (n: number, r = 0.07) => {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 18, 14), toon({ color: "#d6f1ff", shade: "#7fb8e6", spec: 0.9 }), n), g = new THREE.Group().add(m), M = new THREE.Matrix4(); m.frustumCulled = false; m.castShadow = false; inkAll(g, { px: 1.8, edges: false });
  return Object.assign(g, { at: (f: (i: number) => [V3, number] | null) => { m.count = 0; for (let i = 0; i < n; i++) { const p = f(i); if (p && p[1] > 0.01) m.setMatrixAt(m.count++, M.makeScale(p[1], p[1], p[1]).setPosition(...p[0])); } m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } });
};
