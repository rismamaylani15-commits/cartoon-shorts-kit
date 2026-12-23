// Kodok tebu · THE PEOPLE AND THE SIX PICTURES of the places (the set stills for approval). The film itself comes after the user has approved them.
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { loadAnimals, swarm, type Member } from "../../kit/toon/animals";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import type { Key, Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { HATS } from "../../kit/drawn/hats";
import { rng } from "../../kit/toon/tex";
import { crawl, goanna } from "./goanna";
import { MORNING, PEN, PEN_D, POND, SOIL, WEST, barat, grub, ground, kebun, leaf, plain, sign, tanah, toadCrate } from "./sets";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });

// ---------- the people ----------
/** the insect man of the sugar office: khaki, a tie, round glasses, a pale sun hat */
export const DIA: DrawnStyle = { hats: [{ ...HATS.straw, color: "#efe2bd", band: "#6a4a30", sideburn: "#5a3420" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#d8b878", layers: [{ t: "pocket", side: -1 }, { t: "pocket", side: 1 }, { t: "tie", color: "#a8322c", collar: "#f4e4bc" }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.14 }] } },
  /** the planter: a big straw hat, a walrus moustache, braces over a red check */
  TANI: DrawnStyle = { hats: [HATS.farmer], wear: { mustache: { kind: "walrus", color: "#8a4a26" } }, body: { shape: "barrel", base: "#d9483a", layers: [{ t: "check", color: "rgba(90,20,20,0.4)" }, { t: "suspenders", color: "#33496e" }] } },
  TANI2: DrawnStyle = { hats: [{ ...HATS.farmer, color: "#e6c98a", band: "#7a3a2a" }], body: { shape: "bean", base: "#3f7fc0", layers: [{ t: "overalls", color: "#2f4a7a" }] } },
  TANI3: DrawnStyle = { hats: [{ ...HATS.farmer, color: "#d9a94e", band: "#2f7a4e" }], wear: { mustache: { kind: "handlebar", color: "#2a1c18" } }, body: { shape: "bean", base: "#f4ecdc", layers: [{ t: "suspenders", color: "#8a4a2a" }] } },
  /** the old man who said no */
  KAKEK: DrawnStyle = { hats: [HATS.bowler], wear: { beard: "#f4f1f0" }, body: { shape: "slim", base: "#6f7488", layers: [{ t: "open", color: "#f7efe2", top: 0.34, s: 0.6 }, { t: "bow", color: "#7a2a3a" }] } };

// ---------- animals in numbers ----------
const M = { px: 2.6, line: 1.2, angle: 36 }, GAIN: [number, number, number] = [1.3, 1.14, 0.95];
/** n copies of one Sculta thing: at(i) = its matrix, or null */
export const many = (name: string, n: number, px = 1.6) => {
  const src = model(name, { px }), g = new THREE.Group(), L: { m: THREE.InstancedMesh; own: THREE.Matrix4 }[] = []; src.updateMatrixWorld(true);
  src.traverse((o) => { const s = o as THREE.Mesh; if (s.isMesh && !s.userData.isInk) { const m = new THREE.InstancedMesh(s.geometry, s.material, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); L.push({ m, own: s.matrixWorld.clone() }); } }); inkAll(g, { px, edges: false });
  const q = new THREE.Matrix4(); return Object.assign(g, { at: (who: (i: number) => THREE.Matrix4 | null) => { for (const { m, own } of L) { m.count = 0; for (let i = 0; i < n; i++) { const w = who(i); if (w) m.setMatrixAt(m.count++, q.multiplyMatrices(w, own)); } m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } } });
};
const HOP = "toad_hop", SITS = "toad_idle";
/** toads by the dozen, some of them with a farmer's hat on: hat(i) = yes or no */
export const toads = (n: number, keep: number, hat?: (i: number) => boolean) => {
  const g = new THREE.Group(), s = swarm([HOP, SITS], n, { keep, eye: 1.2, gain: GAIN, px: keep > 0.5 ? 2.2 : 1.6 }), h = hat && many("straw_hat", n), Q = new THREE.Object3D(), H = new THREE.Object3D(); Q.rotation.order = "YZX"; Q.add(H); g.add(s); if (h) g.add(h);
  return Object.assign(g, { speed: s.speed(HOP), at: (who: (i: number) => Member) => { s.at(who); h?.at((i) => { const w = hat!(i) ? who(i) : null; if (!w) return null; const b = s.brow(w.clip, w.f); Q.position.set(...w.p); Q.rotation.set(0, w.ry ?? 0, w.tip ?? 0); Q.scale.setScalar(w.s ?? 1); H.position.set(b[0] - 0.02, b[1] + 0.012, 0); H.rotation.z = 0.3; H.scale.setScalar(0.078); Q.updateMatrixWorld(true); return H.matrixWorld; }); } });
};

// ---------- the pictures ----------
type Place = "kebun" | "tanah" | "barat";
const still = (set: Place, look: Shot["look"], focus: V3, r: number, cam: [V3, V3, number], actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => (t: number, P: Pose3[], cam: V3) => void): Shot<Place> => ({ len: 2, set, look, focus, r, cam: [st(0, ...cam), st(2, ...cam)], actors, build: (g, s) => { const f = build(g, s); return (t, P, c) => { f(t, P, c); return []; }; } });
const one = (style: DrawnStyle, key: Partial<Key>, fix?: Actor["fix"], seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -5, ...key }] } as Script, fix });
const FRONT = -PI / 2, r0 = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// 1 · the hiring table: a hundred toads want the job
const TX = -0.42, TZ = -1.0, hook = still("kebun", () => MORNING, [0, 0.7, -3], 9, [[0.75, 1.42, 4.05], [-0.42, 1.0, -3], 59], [
  one(DIA, { at: D(TX, TZ - 0.72), turn: 0.2, handR: [0.6, 0.95, 0.5], handL: [-1.0, 1.5, 0.5], elbowL: [-1, -0.4, 0], head: { tilt: 0.05 }, face: F("lid", "smile", [0.5, -0.35], 0.05, 0.07) }),
], (g) => {
  const table = put(model("work_table", M), [TX, 0.04, TZ], 0.1), board = put(sign(["LOWONGAN", "KERJA"], { scale: [1, 1] }), [TX - 1.02, 0.04, TZ - 1.0], 0.26), hatted = model("straw_hat", { px: 2 }), boss = realAnimal("toad", { size: 4.4 }), stamp = put(model("rubber_stamp", { px: 2 }), [TX - 0.62, 0.765, TZ + 0.12], 0.4);
  board.scale.setScalar(0.86); hatted.scale.setScalar(0.36); boss.position.set(TX + 0.36, 0.765, TZ + 0.1); boss.rotation.y = FRONT + 0.3; boss.at("idle", 12);
  const front = toads(24, 1, () => true), rest = toads(110, 0.3, (i) => i % 3 !== 1);
  front.at((i) => { const k = Math.floor(i / 4), j = i % 4, z = 1.75 - k * 0.8 - 0.2 * r0(i, 2), x = (z > -0.4 ? -0.62 : 0.78) + j * 0.62 + 0.14 * (r0(i, 1) - 0.5); return z < -0.4 && x > 2.2 ? null : { clip: i % 5 === 2 ? HOP : SITS, f: i * 13, p: [x, 0.045, z], ry: FRONT + 0.5 * (r0(i, 3) - 0.5), s: 4 + 0.7 * r0(i, 4) }; });
  rest.at((i) => { const k = Math.floor(i / 5), j = i % 5, z = -3.1 - k * 0.72 - 0.25 * r0(i, 6); return { clip: r0(i, 9) < 0.4 ? HOP : SITS, f: i * 7, p: [0.75 * Math.max(0, 1 + (z + 3.1) / 5) + 0.5 * Math.sin(z * 0.12) + (j - 2) * 0.54 + 0.16 * (r0(i, 5) - 0.5), 0.045, z], ry: FRONT + 0.5 * (r0(i, 7) - 0.5), s: 3.8 + 0.8 * r0(i, 8) }; });
  g.add(table, board, hatted, boss, stamp, front, rest, contact(TX, TZ, 0.9, 0.06));
  return (_t, P, c) => { hold(hatted, P[0].handL, c, [0.1, -0.05], -0.12, 0.05); };
});

// 2 · the beetles on a leaf over the dying field
const LEAF: V3 = [-1.4, 1.0, -2.2], bugs = still("kebun", () => MORNING, [0, 1.6, -4], 8, [[0.55, 2.1, 1.7], [-0.2, 1.62, -5], 62], [
  one(TANI, { at: D(-0.62, -2.9), turn: 0.3, handR: [0.62, 1.72, 0.2], handL: [-0.62, 1.72, 0.2], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("ring", "o", [0.3, 0.4], -0.2, 0.12) }),
], (g) => {
  const TW = 0.7, bites: [number, 1 | -1, number][] = [[0.42, 1, 0.09], [0.46, 1, 0.11], [0.44, -1, 0.08], [0.475, -1, 0.07], [0.695, 1, 0.07], [0.733, 1, 0.09], [0.775, 1, 0.08], [0.72, -1, 0.07], [0.755, -1, 0.08]], l = leaf(3.1, 0.74, { rise: 1.0, fall: 1.55, twist: TW, bites }), l2 = leaf(2.4, 0.4, { rise: 1.25, fall: 2.3, bites: [[0.5, 1, 0.1], [0.6, -1, 0.12]], color: "#8fae4a" }); l.position.set(...LEAF); l.rotation.y = -0.18; l2.position.set(2.2, 0.5, -3.4); l2.rotation.y = PI - 0.3; l.rotation.order = "YXZ"; l.rotation.x = 0.2; l2.rotation.order = "YXZ"; l2.rotation.x = -0.5; g.add(l, l2);
  const sit = (o: THREE.Object3D, s: number, side: number, dir: 1 | -1, size: number) => { const q = l.spot(s), b = new THREE.Group().add(o); o.rotation.y = dir > 0 ? PI / 2 : -PI / 2; o.scale.setScalar(size); b.position.set(q.p[0] - Math.sin(q.a) * 0.03, q.p[1] + Math.cos(q.a) * 0.03, side); b.rotation.set(TW, 0, q.a, "ZXY"); l.add(b); };
  sit(model("cane_beetle", M), 0.3, 0.02, 1, 0.62); sit(model("cane_beetle", M), 0.6, -0.03, 1, 0.68); sit(model("cane_beetle", M), 0.86, 0.02, -1, 0.5);
  const fly = put(model("cane_beetle", M), [1.0, 2.75, -2.6], -0.9); fly.scale.setScalar(0.5); fly.rotation.z = 0.3; for (const [n, s] of [["wing_l", 1], ["wing_r", -1]] as const) { const w = fly.getObjectByName(n); if (w) w.rotation.y = 0.9 * s; } g.add(fly);
  return () => {};
});

// 3 · the grubs at the roots: every one has a root between its jaws
const root = still("tanah", () => SOIL, [0, -0.5, 0], 10, [[0.7, -0.6, 6.4], [-0.15, -0.35, -2], 68], [], (g, set) => {
  const R = (set.userData.ROOTS as { curve: THREE.CatmullRomCurve3 }[]).map((q) => q.curve), at: [V3, number][] = [[[0.95, -1.35, 3.0], 1.6], [[-1.1, 0.75, 2.2], 1.25], [[2.0, 0.5, 0.6], 1.2], [[-1.3, -2.0, 1.4], 1.5], [[2.4, -1.9, 0.2], 1.4], [[0.7, 2.3, -0.6], 1.1], [[-3.2, -0.6, -0.6], 1.2]], o = new THREE.Vector3(), best = new THREE.Vector3();
  const G = at.map(([want, s], i) => { let d = 1e9; for (const c of R) for (let k = 0; k <= 40; k++) { c.getPointAt(k / 40, o); const e = o.distanceTo(new THREE.Vector3(...want)); if (e < d) { d = e; best.copy(o); } } const q = grub(i + 1), dir = best.x > 0.2 ? 1 : -1, a = 0.25 * (r0(i, 11) - 0.5); q.scale.setScalar(s); q.rotation.set(0, dir > 0 ? 0.25 : PI - 0.25, a, "YXZ"); q.position.copy(best).add(new THREE.Vector3(-0.17 * s * dir, 0.04 * s, 0.05)); g.add(q); return q; }); return (t) => G.forEach((q) => q.at(t));
});

// 4 · the toads arrive, the farmers cheer, one old man outside says no
const PZ = PEN[2] - PEN_D / 2, C1: V3 = [6.0, 0.04, 12.5], C2: V3 = [5.0, 0.04, 14.6], pen = still("kebun", () => MORNING, [7.8, 0.8, 13], 11, [[8.7, 3.0, 20.9], [7.5, 1.0, 11], 58], [
  one(DIA, { at: D(7.15, 12.0), turn: 0.1, handR: [0.6, 0.75, 0.45], handL: [-0.8, 0.7, 0.35], face: F("lid", "smile", [-0.4, -0.35], 0, 0.06) }),
  one(TANI, { at: D(9.85, 12.3), turn: -0.2, handR: [0.62, 2.1, 0.1], handL: [-0.62, 2.1, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.08) }, undefined, 5),
  one(TANI2, { at: D(8.85, 11.5), turn: 0.1, handR: [0.6, 2.0, 0.1], handL: [-0.62, 1.95, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.08) }, undefined, 7),
  one(KAKEK, { at: D(7.95, PZ - 1.0), turn: 0.15, handR: [0.8, 1.75, 0.2], handL: [-0.75, 1.15, 0.3], face: F("chevron", "o", [0, -0.1], 0.25, 0) }, undefined, 9),
], (g) => {
  const a = put(toadCrate(1.95, 3), C1, 0.45), b = put(toadCrate(1.95, 5), C2, 1.1), stick = model("walking_stick", { px: 2.4 }), T = toads(70, 0.6), gone = (x: number, z: number, L: [number, number, number][]) => L.every(([a, b, d]) => Math.hypot(x - a, z - b) > d);
  const free: V3[] = []; for (let i = 0; free.length < 48 && i < 1200; i++) { const x = PEN[0] - 3.6 + 7.2 * r0(i, 21), z = PEN[2] - 2.6 + 5.2 * r0(i, 22); if (gone(x, z, [[POND[0], POND[2], 1.98], [C1[0], C1[2], 0.85], [C2[0], C2[2], 0.85], [7.15, 12, 0.45], [9.85, 12.3, 0.45], [8.85, 11.5, 0.45]]) && free.every((q) => Math.hypot(q[0] - x, q[2] - z) > 0.42)) free.push([x, 0.03, z]); }
  const n = free.length, leap: [V3, number, number][] = [[[6.35, 0.85, 13.15], FRONT + 0.4, 0.3], [[5.75, 0.62, 13.35], FRONT - 0.2, -0.1], [[5.75, 0.8, 14.95], FRONT + 0.8, 0.25], [[7.9, 0.35, 13.5], FRONT + 0.9, -0.2]];
  T.at((i) => i < n ? { clip: i % 3 ? SITS : HOP, f: i * 11, p: free[i], ry: 6.28 * r0(i, 23), s: 3.2 + 0.8 * r0(i, 24) } : i < n + 14 ? { clip: SITS, f: i * 9, p: add(i % 2 ? C1 : C2, [0.62 * (r0(i, 25) - 0.5), 0.27 + 0.06 * r0(i, 28), 0.5 * (r0(i, 26) - 0.5)]), ry: FRONT + 2 * (r0(i, 27) - 0.5), s: 3.1 } : i < n + 18 ? { clip: HOP, f: 6, p: leap[i - n - 14][0], ry: leap[i - n - 14][1], tip: leap[i - n - 14][2], s: 3.4 } : null);
  g.add(a, b, stick, T, contact(C1[0], C1[2], 0.8, 0.05), contact(C2[0], C2[2], 0.8, 0.05));
  return (_t, P, c) => { hold(stick, P[3].handR, c, [-0.02, -0.12], -0.5, 0.03); };
});

// 5 · in the field: they eat the ants too, the goanna bites one, the rats eat the cane
const GX = -0.2, GZ = -8.9, field = still("kebun", () => MORNING, [0, 0.5, -9], 7, [[0.75, 0.95, -5.0], [-0.02, 0.5, -10], 60], [], (g) => {
  const L = goanna(3.3), ry = -0.32, ln = crawl([GX + 0.62, 0.05, GZ + 0.55], ry, 3.3, (s) => 0.75 * s * Math.sin(2.4 + s * 5), (s) => 0.012 + 0.08 * (1 - Math.min(1, Math.max(0, s - 0.3) / 0.35)) + 0.045 * (1 - Math.min(1, s / 0.15))); L.pose({ line: ln, head: [0.12, 0.16], jaw: 0.95, feet: [[GX + 0.62, 0.07, GZ - 0.02], [GX + 0.3, 0.07, GZ + 0.86], [GX - 0.35, 0.07, GZ - 0.4], [GX - 0.62, 0.07, GZ + 0.6]] }); g.add(L);
  L.updateMatrixWorld(true); const mouth = L.head.localToWorld(new THREE.Vector3(0.098 * L.L, -0.004 * L.L, 0)), bit = realAnimal("toad", { size: 3.4 }); bit.position.copy(mouth).add(new THREE.Vector3(-0.02, -0.16, 0.05)); bit.rotation.set(0, FRONT + 0.75, 0.15); bit.at("hop", 20); g.add(bit);
  const T = toads(26, 1), S: [number, number, number, string][] = [[0.95, -6.75, 3.0, SITS], [-0.7, -6.85, 0.3, SITS], [1.15, -7.9, 3.6, SITS], [1.0, -10.6, 3.3, HOP], [-1.0, -12.2, 0.2, SITS], [0.6, -12.7, 1.9, SITS], [-0.2, -13.9, 1.2, HOP], [0.9, -14.9, 2.2, SITS], [-0.9, -15.6, 1.4, HOP]];
  T.at((i) => (S[i] ? { clip: S[i][3], f: i * 17, p: [S[i][0], 0.045, S[i][1]], ry: S[i][2], s: 3.5 + 0.5 * r0(i, 31) } : null)); g.add(T);
  const ants = many("meat_ant", 34, 1.4), Q = new THREE.Object3D(); ants.at((i) => { const u = i / 33, x = -1.25 + 2.5 * u + 0.1 * Math.sin(i * 2.1), z = -6.15 - 0.55 * Math.sin(u * 3) - 0.12 * r0(i, 33); Q.position.set(x, 0.05, z); Q.rotation.set(0, PI / 2 + 0.35 * Math.cos(u * 3) + 0.3 * (r0(i, 34) - 0.5), 0); Q.scale.setScalar(0.2); Q.updateMatrix(); return Q.matrix; }); g.add(ants);
  for (const [x, z, ry, s, up] of [[-0.22, -7.0, 0.1, 3.7, 0], [1.2, -9.3, 0.4, 4.2, 0], [-1.25, -10.6, 2.9, 4, 0]] as const) { const q = realAnimal("rat", { size: s, tint: [1.7, 1.45, 1.25] }); q.position.set(x, 0.045 + up, z); q.rotation.y = ry; q.at("idle", 9); g.add(q, contact(x, z, 0.25, 0.06)); }
  g.add(put(model("cane_piece", M), [0.28, 0.085, -7.1], 1.0)); return () => {};
});

// 6 · two hundred million of them walk into the west
const west = still("barat", () => WEST, [0, 0.6, -6], 13, [[1.25, 1.65, 6.6], [-0.75, 1.2, -10], 58], [
  one(KAKEK, { at: D(1.35, 1.2), turn: 0.35, handR: [0.62, 0.62, 0.35], handL: [-0.95, 1.1, 0.1], elbowL: [-1, -0.6, 0], head: { tilt: -0.05 }, face: F("lid", "line", [-0.6, -0.3], -0.05, 0.08) }),
], (g) => {
  const stick = model("walking_stick", { px: 2.4 }), A = toads(60, 0.7), B = toads(900, 0.08), away = PI / 2, X = (z: number) => -1.7 - 0.06 * (z - 2);
  A.at((i) => { const k = Math.floor(i / 5), j = i % 5, z = 5.0 - k * 0.8 - 0.3 * r0(i, 41), x = X(z) + (j - 2) * 0.62 + 0.25 * (r0(i, 42) - 0.5); return x > 0.75 && Math.abs(z - 1.2) < 0.9 ? null : { clip: i % 3 ? HOP : SITS, f: i * 7, p: [x, plain(x, z), z], ry: away + 0.4 * (r0(i, 43) - 0.5), s: 3.8 + 0.8 * r0(i, 44) }; });
  B.at((i) => { const u = (i / 900) ** 1.35, z = -4.8 - 112 * u, w = 3.4 + 9 * u, x = X(Math.max(z, -40)) + (r0(i, 45) - 0.5) * w; return { clip: HOP, f: i * 5, p: [x, plain(x, z), z], ry: away + 0.4 * (r0(i, 46) - 0.5), s: 4 + 1.2 * r0(i, 47) }; });
  g.add(stick, A, B); return (_t, P, c) => { hold(stick, P[0].handR, c, [0, -0.86], 0, 0.03); };
});

export const SHOTS = [hook, bugs, root, pen, field, west], film = toonFilm<Place>({ kebun, tanah, barat }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await Promise.all([loadReal(url, ["toad", "rat"]), loadAnimals(url, ["toad_hop", "toad_idle"])]); await film.init(gl, url); };
void rng; void ground; void TANI3;
