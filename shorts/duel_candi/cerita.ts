// Duel Candi · THE STORY before the fight, and the memory in the middle of it. Told by the voice, in seconds of the recording: the two in the rain; ten years before; a broom instead of a lesson; morning and evening; the question. The camera whips from place to place.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Look, V3 } from "../../kit/toon/look";
import { DAY, mixLook, SUNSET, toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { FPS, st, type Actor, type Shot } from "../../kit/toon/player";
import { rng } from "../../kit/toon/tex";
import { DRAWN_DIM, type DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key, Script } from "../../kit/drawn/perform";
import { solvePose, type Face, type Pose3 } from "../../kit/character/skeleton";
import { keris } from "../keris/things";
import WORDS from "./words_id.json";
import { PEOPLE as P } from "./people";
import { KILAT, MALAM } from "./sets";
import * as X from "./vfx";
export type Tempat = "halaman" | "siang";
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k, add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], d2 = (v: V3): V3 => [v[0] / M_PER_D, v[1] / M_PER_D, v[2] / M_PER_D], unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, D = (x: number, z = 0): [number, number] => [x / M_PER_D, z / M_PER_D];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03): Face => ({ eyes, mouth, look, brows: { ang: -ang, height } });
/** where each place begins (s): rain; ten years before; morning and evening; the question; and the fight */
export const START = [0, 4.6, 11.1, 14.5, 21.1];
type Sapu = { /** he sweeps from second a to b, one stroke every `d` s, first to his right (1) or left (−1) */ a: number; b: number; d: number; dulu: 1 | -1; /** before and after it the broom stands beside him */ low?: number };
/** which way the broom goes, −1..1 */
export const ayun = (q: Sapu, t: number) => { const u = clamp((t - q.a) / q.d, -0.5, (q.b - q.a) / q.d), n = Math.floor(u + 0.5), f = u + 0.5 - n; return q.dulu * (n % 2 ? -1 : 1) * mix(-1, 1, sm(0.08, 0.72, f)); };
const depan = (p: Pose3, x: number, z: number): V3 => { const a = p.turn ?? 0, h = m2(p.hips); return [h[0] + x * Math.cos(a) + z * Math.sin(a), 0, h[2] + z * Math.cos(a) - x * Math.sin(a)]; };
/** the broom in his hands: [its upper end, the way down along it] */
const gagang = (p: Pose3, q: Sapu, t: number): [V3, V3] => { const k = sm(q.a - 0.3, q.a, t) * (1 - sm(q.b, q.b + 0.35, t)), s = ayun(q, t), h = m2(p.hips), low = q.low ?? 0, tip = depan(p, mix(0.42, 0.72 * s, k), mix(0.3, 0.72, k)), d0 = depan(p, mix(0.36, -0.16 * s, k), mix(0.3, 0.22, k)), top: V3 = [d0[0], mix(1.5, h[1] + 0.37 - 0.05 * low, k), d0[2]]; tip[1] = 0.02 + 0.05 * k * (1 - Math.abs(s)); const d = unit(add(tip, top, -1)); return [add(tip, d, -1.5), d]; };
const nyata = (p: Pose3, cam: V3): Pose3 => { const J = solvePose(p, new THREE.Vector3(cam[0] / M_PER_D - p.hips[0], 0, cam[2] / M_PER_D - p.hips[2]).normalize(), DRAWN_DIM); return { ...p, handR: J.handR.toArray() as V3, handL: J.handL.toArray() as V3 }; };
/** a man who sweeps: his body goes with the broom, both hands are on it (from second `ambil` on) */
const menyapu = (q: Sapu, ambil = -9) => (p: Pose3, t: number): Pose3 => { const k = sm(q.a - 0.3, q.a, t) * (1 - sm(q.b, q.b + 0.35, t)), s = ayun(q, t) * k, low = (q.low ?? 0) * k, r: Pose3 = { ...p, turn: p.turn + 0.28 * s, lean: [(p.lean?.[0] ?? 0) + 0.13 * s, (p.lean?.[1] ?? 0) + 0.26 * k], hips: add(p.hips, [0.1 * s, -0.12 * k - 0.4 * low, 0]) }, [top, d] = gagang(r, q, t), g = sm(ambil - 0.12, ambil, t), pada = (h: V3, a: number): V3 => h.map((v, i) => mix(v, (top[i] + d[i] * a) / M_PER_D, g)) as V3; return { ...r, handR: pada(p.handR, mix(0.55, 0.14, k)), handL: k > 0.02 ? (p.handL.map((v, i) => mix(v, (top[i] + d[i] * 0.62) / M_PER_D, g * k)) as V3) : p.handL }; };
const siapa = (i: number, style: DrawnStyle, script: Script, ...fix: ((p: Pose3, t: number) => Pose3)[]): Actor => ({ style, script: { idle: 0.6, awake: true, ...script }, fix: (p, t, cam) => nyata(fix.reduce((q, f) => f(q, t + START[i]), p), cam) });
const keys = (i: number, L: Key[]): Key[] => L.map((k) => ({ ...k, t: k.t - START[i] })), at = (i: number) => (t: number, pos: V3, target: V3, fov: number, roll = 0) => ({ ...st(t - START[i], pos, target, fov), roll });
const kata = (a: number, b: number, i: number): Script["words"] => WORDS.filter((o) => o.a >= a && o.a < b).map((o) => ({ t: o.w, f0: Math.round((o.a - START[i]) * FPS), f1: Math.round((o.b - START[i]) * FPS) }));
const UP = new THREE.Vector3(0, 1, 0), vv = new THREE.Vector3();
const arahkan = (o: THREE.Object3D, p: V3, d: V3) => { o.position.set(...p); o.quaternion.setFromUnitVectors(UP, vv.set(...d).normalize()); };
const M = { px: 2, line: 0.9, angle: 40 };
/** dead leaves: they lie about, they fall, and the broom drives them before it */
const daunan = (g: THREE.Group, jatuh = 16, seed = 3) => {
  const r = rng(seed), src: THREE.Mesh[] = []; model("duel_daun_a", M).traverse((m) => { if ((m as THREE.Mesh).isMesh && !m.userData.ink && src.length < 1) src.push(m as THREE.Mesh); });
  const datar = mergeGeometries([src[0].geometry, src[0].geometry.clone().rotateY(PI)])!.rotateX(-PI / 2).scale(0.52, 0.52, 0.52), // both halves of the leaf, lying flat
    N = 150, K = 56, all = N + jatuh + K, L = ["#c8792e", "#a5552a", "#d9a53a"].map((color, c) => { const m = new THREE.InstancedMesh(datar, toon({ color, spec: 0.1 }), Math.ceil(all / 3)); m.frustumCulled = false; m.castShadow = c === 0; g.add(m); return m; });
  const diam = [...Array(N)].map(() => { const a = 2 * PI * r(), R = 0.9 + 8 * Math.sqrt(r()); return [R * Math.cos(a), R * Math.sin(a) * 0.62 - 0.4, 6.3 * r(), 0.7 + 0.5 * r()]; }), acak = [...Array(all)].map(() => [r(), r(), r(), r()]), o = new THREE.Object3D();
  const taruh = (i: number, p: V3, e: V3, s: number) => { o.position.set(...p); o.rotation.set(...e); o.scale.setScalar(s); o.updateMatrix(); L[i % 3].setMatrixAt(Math.floor(i / 3), o.matrix); };
  return (t: number, q?: Sapu, p?: Pose3) => {
    diam.forEach(([x, z, a, s], i) => taruh(i, [x, 0.03, z], [0, a, 0], s));
    for (let i = 0; i < jatuh; i++) { const a = acak[N + i], T = 2.6 + 1.2 * a[0], u = ((t / T + a[1]) % 1 + 1) % 1, y = Math.max(0.03, 3.6 * (1 - u * 1.12)), k = y > 0.04 ? 1 : 0; taruh(N + i, [mix(-3.4, 3.4, a[2]) + 0.35 * Math.sin(5 * u * PI + 6 * a[3]) * k, y, mix(-3.2, 1.4, a[3])], [k * Math.sin(9 * u + 5 * a[0]), 6 * a[1] + 2 * u, k * Math.cos(8 * u)], 1.15); }
    for (let i = 0; i < K; i++) { const a = acak[N + jatuh + i]; if (!q || !p) { taruh(N + jatuh + i, [0, -1, 0], [0, 0, 0], 0.001); continue; }
      // stroke n of the broom takes its own leaves with it
      const G = 14, n = Math.floor((t - q.a) / q.d + 0.5) - Math.floor(i / G) + 0, m = Math.max(0, n), s = q.dulu * (m % 2 ? -1 : 1), t0 = q.a + (m - 0.5 + 0.12) * q.d, w = t0 + q.d * 0.62 * (0.15 + 0.6 * (i % G) / G), age = Math.max(0, t - w), u = Math.min(1, age / 0.55), x0 = s * mix(-0.62, 0.55, (i % G) / G), gone = n < 0 || n > (q.b - q.a) / q.d + 0.01;
      const c = depan({ ...p, turn: p.turn - 0.28 * ayun(q, t) }, x0 + s * (0.25 + 0.75 * a[0]) * (1 - (1 - u) ** 2), 0.72 + 0.35 * (a[1] - 0.3) + 0.35 * u * a[2]); taruh(N + jatuh + i, gone ? [0, -1, 0] : [c[0], 0.03 + 4 * (0.1 + 0.4 * a[3]) * u * (1 - u), c[2]], [6 * u * (1 - u) * 4 * a[2], 6 * a[1], 5 * u * a[3]], gone ? 0.001 : 1); }
    L.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  };
};
const sapuDi = (g: THREE.Group) => { const m = model("sapu_lidi", M); g.add(m); return m; }, bayangan = (g: THREE.Group, n: number) => { const L = [...Array(n)].map(() => contact(0, 0, 0.44, 0.035)); g.add(...L); return (Q: Pose3[]) => L.forEach((m, i) => { const h = m2(Q[i].hips); m.position.set(h[0], 0.035, h[2] + 0.04); }); };
/** the teacher and his tea */
const teh = (g: THREE.Group) => { const c = model("china_cup", M); c.scale.setScalar(1.7); g.add(c); return (p: Pose3) => { const h = m2(p.handR); c.position.set(h[0], h[1] + 0.03, h[2] + 0.05); c.rotation.y = 0.6; }; };
const shot = (i: number, look: (t: number) => Look, set: Tempat, focus: V3, r: number, cam: Shot["cam"], actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => (t: number, Q: Pose3[], eye: V3) => void, more: Partial<Shot<Tempat>> = {}): Shot<Tempat> => ({ len: START[i + 1] - START[i], set, look: (t) => look(t + START[i]), focus, r, cam, actors, build: (g, w) => { const f = build(g, w); return (t, Q, e) => f(t + START[i], Q, e); }, ...more });
const TEH = { handR: [0.36, 0.62, 0.42] as V3, handL: [-0.22, 0.1, -0.3] as V3 }, HIRUP = { handR: [0.12, 1.22, 0.46] as V3 };

// 0 · rain, night: the pupil, the teacher
const GEMURUH = [0.25, 3.32], sambar = (s: number) => (s < 0 || s > 0.45 ? 0 : s < 0.05 ? 1 : s < 0.1 ? 0.35 : 0.9 * (1 - (s - 0.1) / 0.35) ** 1.6);
const hujanMalam = shot(0, (t) => mixLook(MALAM, KILAT, clamp(Math.max(...GEMURUH.map((a) => 0.85 * sambar(t - a))))), "halaman", [0, 0.9, 0], 5, [at(0)(0, [-0.95, 1.22, 1.55], [-1.72, 1.2, 0], 46, -3), at(0)(1.0, [-1.1, 1.24, 1.35], [-1.72, 1.22, 0], 44, -2), at(0)(1.45, [1.0, 1.2, 1.6], [1.76, 1.22, 0], 46, 3), at(0)(2.1, [1.1, 1.22, 1.45], [1.76, 1.23, 0], 45, 2), at(0)(2.65, [0, 0.72, 6.9], [0, 1.4, -0.4], 60), at(0)(4.6, [0, 0.74, 6.4], [0, 1.38, -0.4], 60)],
  [siapa(0, P.merah, { seed: 3, idle: 0.3, keys: keys(0, [{ t: -9, at: D(-1.7), turn: 0.95, hip: 0.95, lean: [0, 0.12], feet: { width: 0.4, stagger: 0.25 }, handR: [0.62, 0.2, 0.1], handL: [-0.55, 0.55, 0.4], face: F("dot", "line", [0.5, 0], 0.55, 0) }, { t: 3.2, k: 1.4, hip: 0.86, lean: [0, 0.22], face: F("dot", "gnash", [0.6, 0], 0.65, 0) }]) }),
    siapa(0, P.putih, { seed: 5, idle: 0.3, keys: keys(0, [{ t: -9, at: D(1.7), turn: -0.95, hip: 1.08, lean: [0, 0.02], feet: { width: 0.32 }, handR: [0.58, 0.55, 0.35], handL: [-0.4, 0.0, -0.25], face: F("lid", "line", [-0.4, 0], 0.4, 0.01) }, { t: 3.2, k: 1.3, hip: 0.95, lean: [0, 0.14], face: F("dot", "line", [-0.6, 0], 0.6, 0) }]) })],
  (g, set) => { const k = keris("done", 1.35), t0 = model("tombak", { px: 2.2, line: 1, angle: 40 }), hj = X.hujan(1500, [15, 8.5, 13]), sh = bayangan(g, 2), a = X.aura(X.API, "#ffd56a", 1), b = X.aura(X.AIR, "#d8f4ff", 2), kl = [X.kilat([30, 62, -40], [16, 14, -36], 21), X.kilat([-8, 70, -60], [-1.6, 21, -21], 5)]; t0.scale.setScalar(0.95); g.add(k, t0, hj, a, b, ...kl);
    return (t, Q, eye) => { set.userData.at(t); sh(Q); const h = m2(Q[0].handR), l = m2(Q[1].handR); arahkan(k, h, [1, 0.5, -0.5]); arahkan(t0, [l[0], l[1] + 0.35, l[2]], [-0.06, 1, 0]); a.at(t, 0.55, [m2(Q[0].hips)[0], 0, 0], eye); b.at(t, 0.55, [m2(Q[1].hips)[0], 0, 0], eye, 1.08); hj.at(t, 1, [eye[0] * 0.4, 0, eye[2] * 0.4], eye, []); kl.forEach((m, i) => { const f = Math.floor((t - GEMURUH[i]) * FPS + 0.01); m.at([1, 0.45, 1, 0.7, 0.3][f] ?? 0); }); }; }, { talks: [] });

// 1 · ten years before: he comes to learn, and gets a broom
const LEMPAR = 8.95, TANGKAP = 9.4, S1: Sapu = { a: 10.05, b: 11.6, d: 0.55, dulu: 1 };
const datang = shot(1, () => DAY, "siang", [0, 0.8, 0], 6, [at(1)(4.6, [-0.5, 1.2, 5.7], [-0.4, 1.05, 0], 52), at(1)(6.6, [0.0, 1.25, 5.1], [0.05, 1.05, 0], 50), at(1)(7.5, [0.05, 1.2, 4.9], [0.05, 1.02, 0], 50), at(1)(8.35, [0.35, 1.25, 2.6], [0.85, 1.12, 0], 48, 2), at(1)(9.4, [-0.4, 1.15, 2.9], [-0.55, 1.02, 0], 48, -2), at(1)(11.1, [-0.75, 1.1, 2.6], [-0.75, 0.95, 0], 48)],
  [siapa(1, P.baru, { seed: 7, keys: keys(1, [{ t: -9, at: D(-2.5), turn: 1.0, face: F("dot", "smile", [0.4, 0], 0, 0.05), handR: [0.45, 0, 0.2], handL: [-0.45, 0, 0.2] }, { t: 4.55, at: D(-0.85), turn: 1.0, stepT: 0.27 }, { t: 6.75, lean: [0, 0.75], handR: [0.1, 0.35, 0.5], handL: [-0.1, 0.35, 0.5], face: F("arc", "smile", [0, 0], 0, 0.05), k: 1.2 }, { t: 7.5, lean: [0, 0], turn: 0.75, face: F("ring", "laugh", [0.4, 0], -0.2, 0.08), handR: [0.55, 0.75, 0.4], handL: [-0.55, 0.75, 0.4], k: 1.3 }, { t: 8.7, handR: [0.6, 0.9, 0.5], handL: [-0.4, 0.6, 0.4], k: 1.3 }, { t: 9.42, turn: 0.35, face: F("O", "o", [0.2, 0.4], -0.35, 0.09), handR: [0.5, 0.5, 0.4], handL: [-0.4, 0.1, 0.2], k: 1.5 }, { t: 9.75, turn: 0.15, face: F("lid", "wavy", [0, 0.3], -0.25, 0.03), k: 1 }]) }, (p, t) => (t < TANGKAP - 0.2 ? p : menyapu(S1, TANGKAP)(p, t))),
    siapa(1, P.putih, { seed: 5, keys: keys(1, [{ t: -9, at: D(0.95), turn: -0.75, ...TEH, face: F("lid", "line", [-0.4, 0], 0.1, 0.04) }, { t: 5.4, ...HIRUP, k: 1 }, { t: 6.5, ...TEH, k: 1 }, { t: 7.7, face: F("lid", "line", [-0.4, 0.1], 0.2, 0.05), k: 1 }, { t: 8.5, handL: [-0.75, 0.55, -0.2], lean: [-0.05, -0.05], k: 1 }, { t: 8.9, handL: [-0.15, 0.95, 0.75], lean: [0.05, 0.1], k: 1.8 }, { t: 9.5, handL: TEH.handL, lean: [0, 0], face: F("lid", "smirk", [-0.4, 0], 0.1, 0.05), k: 1 }, { t: 10.2, ...HIRUP, face: F("arc", "smile", [0, 0], 0, 0.05), k: 1 }]) })],
  (g) => { const s = sapuDi(g), sh = bayangan(g, 2), cup = teh(g), ln = daunan(g); return (t, Q) => { sh(Q); cup(Q[1]); ln(t, t > 9.5 ? S1 : undefined, Q[0]);
    // it stands at the teacher's side, he throws it, the boy has it
    const l = m2(Q[1].handL), A: [V3, V3] = [[l[0], l[1] + 0.45, l[2]], [0.02, -1, 0.05]], [zt, zd] = gagang(Q[0], S1, t), u = clamp((t - LEMPAR) / (TANGKAP - LEMPAR)), top = t < LEMPAR ? A[0] : add(add(A[0], add(zt, A[0], -1), u), [0, 1, 0], 4 * 0.55 * u * (1 - u)), dir = unit(add(A[1], add(zd, A[1], -1), u)), a = 2 * PI * sm(0, 1, u) * (t > LEMPAR && t < TANGKAP ? 1 : 0), d: V3 = [dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a), dir[2]]; arahkan(s, u > 0 && u < 1 ? add(add(top, dir, 0.75), d, -0.75) : top, [-d[0], -d[1], -d[2]]); }; }, { talks: [] });

// 2 · morning, evening, ten years: the boy grows into his red jacket, the leaves do not stop
const S2: Sapu = { a: 11.25, b: 14.6, d: 0.42, dulu: -1 };
const tahun = shot(2, (t) => mixLook(DAY, SUNSET, sm(12.0, 12.35, t)), "siang", [0, 0.8, 0], 7, [at(2)(11.1, [1.25, 0.6, 3.0], [0.05, 0.88, 0], 52, 3), at(2)(12.0, [0.5, 0.6, 3.1], [0.0, 0.9, 0], 52, 1), at(2)(12.45, [-1.7, 1.0, 2.9], [0, 0.95, 0], 52, -3), at(2)(13.1, [-1.5, 1.2, 3.1], [0, 0.95, 0], 52), at(2)(13.6, [0.4, 4.3, 4.6], [0.3, 0.4, -1.1], 58, 2), at(2)(14.5, [0.5, 4.6, 4.9], [0.3, 0.4, -1.1], 58)],
  [siapa(2, P.merah, { seed: 9, keys: keys(2, [{ t: -9, at: D(0), turn: 0.1, face: F("lid", "wavy", [0, 0.3], -0.2, 0.03), feet: { width: 0.34 } }, { t: 12.2, face: F("line", "wavy", [0, 0.3], -0.3, 0.02), k: 1 }, { t: 13.25, face: F("ring", "gnash", [0, 0], 0.4, 0.05), k: 1.2 }]) }, menyapu(S2)), siapa(2, P.putih, { seed: 5, keys: keys(2, [{ t: -9, at: D(2.3, -2.4), turn: -0.7, ...TEH, face: F("arc", "smile", [0, 0], 0, 0.05) }, { t: 11.6, ...HIRUP, k: 1 }, { t: 12.6, ...TEH, k: 1 }, { t: 13.6, ...HIRUP, k: 1 }]) })],
  (g) => { const s = sapuDi(g), sh = bayangan(g, 2), cup = teh(g), ln = daunan(g, 60, 8); return (t, Q) => { sh(Q); cup(Q[1]); ln(t * 1.4, undefined); ln(t, S2, Q[0]); const [a, d] = gagang(Q[0], S2, t); arahkan(s, a, [-d[0], -d[1], -d[2]]); }; }, { talks: [] });

// 3 · the question and the answer, face to face
const S3: Sapu = { a: 13.5, b: 14.75, d: 0.42, dulu: 1 };
const tanya = shot(3, () => SUNSET, "siang", [0, 0.8, 0], 6, [at(3)(14.5, [0.1, 1.2, 4.1], [0.1, 1.05, 0], 50), at(3)(15.5, [-0.25, 1.2, 2.9], [-0.55, 1.1, 0], 48, -2), at(3)(17.5, [-0.35, 1.22, 2.6], [-0.6, 1.12, 0], 48, -2), at(3)(18.5, [0.45, 1.22, 2.7], [0.85, 1.12, 0], 48, 2), at(3)(21.1, [0.5, 1.24, 2.4], [0.88, 1.14, 0], 48, 3)],
  [siapa(3, P.merah, { seed: 9, words: kata(15.7, 17.6, 3), keys: keys(3, [{ t: -9, at: D(-0.85), turn: 0.3, face: F("lid", "wavy", [0, 0.3], -0.2, 0.03) }, { t: 14.85, turn: 0.75, face: F("dot", "line", [0.5, 0], 0.3, 0.03), handL: [-0.4, 0.05, 0.2], k: 1.3 }, { t: 15.7, handL: [-0.55, 0.85, 0.5], lean: [0, 0.12], face: F("dot", "line", [0.5, 0], 0.4, 0.05), k: 1.3 }, { t: 17.0, handL: [-0.65, 1.0, 0.45], k: 1.2 }, { t: 17.7, handL: [-0.4, 0.1, 0.2], lean: [0, 0.02], face: F("ring", "line", [0.5, 0], 0.1, 0.07), k: 1 }, { t: 20.4, face: F("O", "o", [0.4, 0], -0.3, 0.1), k: 1.3 }]) }, menyapu(S3)),
    siapa(3, P.putih, { seed: 5, words: kata(18.95, 21, 3), keys: keys(3, [{ t: -9, at: D(0.95), turn: -0.75, ...TEH, face: F("lid", "line", [-0.4, 0], 0.1, 0.05) }, { t: 15.6, ...HIRUP, face: F("arc", "line", [0, 0], 0, 0.05), k: 1 }, { t: 17.5, ...TEH, face: F("lid", "line", [-0.4, 0], 0.25, 0.03), k: 1 }, { t: 18.9, turn: -0.5, lean: [0, 0.1], handR: [0.5, 0.3, 0.4], handL: [-0.45, 0.75, 0.55], face: F("lid", "smirk", [-0.5, 0], 0.4, 0.02), k: 1.2 }, { t: 20.1, handL: [-0.25, 0.95, 0.35], face: F("dot", "smirk", [-0.5, 0], 0.55, 0.01), k: 1.4 }]) })],
  (g) => { const s = sapuDi(g), sh = bayangan(g, 2), cup = teh(g), ln = daunan(g); return (t, Q) => { sh(Q); cup(Q[1]); ln(t, S3, Q[0]); const [a, d] = gagang(Q[0], S3, t); arahkan(s, a, [-d[0], -d[1], -d[2]]); }; });
export const PEMBUKA: Shot<Tempat>[] = [hujanMalam, datang, tahun, tanya];

// the memory, in seconds of the recording: "Menyapu. Kiri, kanan. Kiri, kanan."
const S4: Sapu = { a: 28.95, b: 32.6, d: 0.64, dulu: 1, low: 0.55 }, I0 = 28.5; // a stroke ends on each of the four words
const ingat = siapa(0, P.merah, { seed: 9, idle: 0.3, keys: [{ t: -9, at: D(0), turn: 0.12, face: F("lid", "line", [0, 0.2], 0.1, 0.03), feet: { width: 0.5, stagger: 0.2 } }, { t: 1.6, face: F("dot", "line", [0, 0.1], 0.35, 0.02), k: 1.2 }] }, (p, t) => menyapu(S4)(p, t + I0));
export const KENANGAN: Shot<Tempat> = { len: 3.4, set: "siang", look: () => ({ ...SUNSET, lit: "#ffe6cf" }), focus: [0, 0.8, 0], r: 6, talks: [], cam: [st(0, [1.5, 0.5, 2.9], [0.05, 0.8, 0], 52), { ...st(1.7, [0.3, 0.55, 3.0], [0, 0.82, 0], 52), roll: 2 }, { ...st(3.4, [-1.2, 0.5, 2.6], [0, 0.82, 0], 52), roll: -3 }], actors: [ingat],
  build: (g) => { const s = sapuDi(g), sh = bayangan(g, 1), ln = daunan(g, 40, 12); return (t, Q) => { sh(Q); ln(t + I0, S4, Q[0]); const [a, d] = gagang(Q[0], S4, t + I0); arahkan(s, a, [-d[0], -d[1], -d[2]]); }; } };
