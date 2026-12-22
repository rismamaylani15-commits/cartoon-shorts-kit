// Kursi balon · THE PLACES. Metres, y up. The garden is the front lawn of a house of the kit's village: the door looks to +Z, the street runs along X.
import * as THREE from "three";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { city } from "../../kit/toon/city";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { Ropes } from "../../kit/rope";

const v = (p: V3) => new THREE.Vector3(...p);
export const CHAIR: V3 = [1.0, 0, -5.9], CAR: V3 = [3.75, 0, -7.2], CAR_RY = 0.3 - Math.PI / 2, MATE: V3 = [-0.75, 0, -6.35], /** the front bumper, where the chair is tied */ HITCH: V3 = [CAR[0] + 1.6 * Math.sin(CAR_RY), 0.27, CAR[2] + 1.6 * Math.cos(CAR_RY)];
export const NOON: Look = { ...DAY, sun: [0.5, 0.72, 0.55] };

/** 42 balloons and where they hang: each on its own line, the lines meet in four knots round the sitter's head. Pushed apart until none is inside another */
export const N = 42, KNOT: V3 = [0, 1.95, -0.05], KNOTS: V3[] = [[-0.34, 1.95, 0.12], [0.34, 1.95, 0.12], [-0.34, 1.95, -0.3], [0.34, 1.95, -0.3]];
const TINTS = ["#ee3f2b", "#ffb61e", "#2f86e8", "#fff4e2", "#35b86b", "#f47a2a"];
export const cluster = (() => {
  const G = 2.39996, p = Array.from({ length: N }, (_, i) => { const y = 1 - (i + 0.5) / N * 1.25, r = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.cos(i * G) * r * 1.25, 2.35 + y * 1.6, Math.sin(i * G) * r * 1.25); }), R = p.map((_, i) => 0.4 + 0.045 * Math.sin(i * 7.3)), d = new THREE.Vector3();
  for (let k = 0; k < 260; k++) {
    p.forEach((a) => a.lerp(d.set(0, 2.45, 0), 0.012));
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { d.subVectors(p[i], p[j]); const gap = R[i] + R[j] - d.length(); if (gap > 0) { d.setLength(gap / 2); p[i].add(d); p[j].sub(d); } }
  }
  return p.map((q, i) => ({ p: q, r: R[i] }));
})();

/** the line of balloon i from its knot to its neck, led up the middle of the bunch and round every other balloon in its way */
const clear = (a: THREE.Vector3, b: THREE.Vector3, i: number) => {
  const L = Array.from({ length: 15 }, (_, k) => { const q = a.clone().lerp(b, k / 14), m = 1 - 0.75 * Math.sin((Math.PI * k) / 14); return k % 14 ? q.set(q.x * m, q.y, q.z * m) : q; }), knot = v(KNOT), c = new THREE.Vector3(), d = new THREE.Vector3();
  for (let n = 0; n < 60; n++) {
    for (let k = 1; k < 14; k++) {
      L[k].lerp(d.addVectors(L[k - 1], L[k + 1]).multiplyScalar(0.5), 0.3);
      cluster.forEach((q, j) => { if (j !== i && (d.subVectors(L[k], c.addVectors(knot, q.p))).length() < q.r * 1.06) L[k].copy(c).add(d.setLength(q.r * 1.06)); });
    }
  }
  return L;
};

/** the flying chair: the seat's floor at the origin, the sitter looks to +Z. userData.balloons = the 42, userData.jugs = the 13 */
export const rig = () => {
  const g = new THREE.Group(), chair = model("lawn_chair", { px: 3, line: 1.2, angle: 40 }), lines = new Ropes(), ties = new Ropes(), knot = v(KNOT);
  g.add(chair);
  const balloons = cluster.map(({ p, r }, i) => {
    const b = model("balloon", { px: 3, line: 0, mats: { balloon: toon({ color: TINTS[(i * 5 + (i >> 2)) % 6], spec: 1 }) } }), up = p.clone().normalize(), foot = knot.clone().add(p).addScaledVector(up, -0.72 * r * 2), own = KNOTS.map(v).sort((a, c) => a.distanceTo(foot) - c.distanceTo(foot))[0];
    b.scale.setScalar(r * 2);
    b.position.copy(foot);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    lines.line(clear(own, foot, i), 0.005);
    g.add(b);
    return b;
  });
  const corners: V3[] = [[-0.27, 0.62, 0.24], [0.27, 0.62, 0.24], [-0.25, 0.93, -0.35], [0.25, 0.93, -0.35]];
  corners.forEach((c, i) => ties.rope(v(c), v(KNOTS[i]), { r: 0.011, sag: 0 }));
  [[0, 1], [1, 3], [3, 2], [2, 0]].forEach(([a, b]) => ties.rope(v(KNOTS[a]), v(KNOTS[b]), { r: 0.011, sag: 0.02 }));
  const jugs = Array.from({ length: 13 }, (_, i) => {
    const side = i < 5 ? -1 : i < 10 ? 1 : 0, k = i % 5, j = put(model("water_jug", { px: 2.4, line: 1, angle: 50 }), side ? [side * (0.42 + 0.09 * (k % 2)), 0, 0.3 - 0.17 * k] : [-0.18 + 0.18 * (i - 10), 0, -0.52], side > 0 ? Math.PI : 0.6 * k);
    if (side) ties.rope(v([side * 0.28, 0.6, 0.2 - 0.1 * k]), j.position.clone().add(v([0, 0.26, 0])), { r: 0.006, sag: 0.03 });
    g.add(j);
    return j;
  });
  const twine = (r: Ropes, color: string) => { const m = r.mesh(toon({ color })); m.userData.noInk = true; g.add(m); return m; };
  twine(lines, "#f4ead6");
  twine(ties, "#c99a58");
  return Object.assign(g, { balloons, jugs, chair });
};

const fence = (from: V3, n: number, ry: number) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) g.add(put(model("picket_fence", { px: 2.4, line: 1, angle: 40 }), [i * 1.44 + 0.72, 0, 0]));
  return put(g, from, ry);
};
/** the front lawn: house, fence, the car the chair is tied to */
export const halaman = () => {
  const g = new THREE.Group(), town = city("village", { clear: [[CHAIR[0], CHAIR[2], 6]] }), car = put(model("pickup", { px: 2.6, line: 1.5 }), CAR, CAR_RY);
  town.position.y = -town.ground;
  car.scale.setScalar(0.55);
  g.add(town, skyDome(), car, contact(CAR[0], CAR[2], 1.25, 0.012, 0.4, 0.7), fence([-0.35, 0, -4.3], 3, Math.PI / 2 - 0.12));
  g.userData.town = town;
  return g;
};
