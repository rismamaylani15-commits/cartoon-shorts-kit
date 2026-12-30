// Topeng Hitam · WHAT BREAKS. The bridge, two houses, a water tower, a fence and a hut are built of pieces of Sculta. They stand until a blow reaches them (EVENTS, on the clock of the story); from then on they fall by physics (Rapier), and lie where they fell until the end.
// The whole story is simulated once, before the first picture (siapkan), in steps of 1/60 s without any chance: every render shows the same.
import RAPIER from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { many } from "../../kit/toon/models";
import { rng } from "../../kit/toon/tex";

const PI = Math.PI;
export type Jenis = "papan" | "tiang" | "rel" | "genteng" | "dinding" | "balok" | "bambu" | "jerami" | "tong";
/** half the size of each piece (m), its own axes: X length, Y up, Z depth; how heavy */
const UKURAN: Record<Jenis, { h: V3; model: string; k: number }> = { papan: { h: [0.225, 0.035, 0.85], model: "th_papan", k: 1 }, tiang: { h: [0.06, 0.6, 0.06], model: "th_tiang", k: 1 }, rel: { h: [0.5, 0.036, 0.036], model: "th_rel", k: 1 }, genteng: { h: [0.5, 0.06, 0.42], model: "th_genteng", k: 1 }, dinding: { h: [0.5, 0.64, 0.03], model: "th_dinding", k: 1 }, balok: { h: [1, 0.065, 0.065], model: "th_balok", k: 1 }, bambu: { h: [0.045, 0.62, 0.045], model: "th_bambu", k: 1 }, jerami: { h: [0.5, 0.07, 0.43], model: "th_jerami", k: 1 }, tong: { h: [0.5, 0.62, 0.5], model: "barrel", k: 1.35 } };
export interface Keping { jenis: Jenis; di: string; p: V3; q: THREE.Quaternion }
const E = new THREE.Euler(), q = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(E.set(x, y, z, "YXZ"));
export const KEPING: Keping[] = [], pasang = (jenis: Jenis, di: string, p: V3, r: THREE.Quaternion = q()) => { KEPING.push({ jenis, di, p, q: r }); };

// ---------- 1 · the bridge: 12 m over the river, the deck's upper side at y = 0 ----------
export const JEMBATAN = 6; for (let i = 0; i < 25; i++) pasang("papan", "jembatan", [-6 + 0.5 * i, -0.036 - 0.0 * i, 0], q(0, 0.03 * Math.sin(7 * i), 0));
for (const s of [-1, 1]) { /* the side towards the lens lost its middle long ago */ const ada = (x: number) => s < 0 || Math.abs(x) > 4.2; for (let i = 0; i <= 12; i++) if (ada(-6 + i)) pasang("tiang", "jembatan", [-6 + i, 0.5, 0.86 * s]); for (let i = 0; i < 12; i++) if (ada(-5.5 + i)) { pasang("rel", "jembatan", [-5.5 + i, 0.94, 0.86 * s]); if (i % 2 || s < 0) pasang("rel", "jembatan", [-5.5 + i, 0.52, 0.86 * s]); } }
// ---------- 2 · two houses, their ridges along X: whoever fights up there runs on the ridge ----------
export const ATAP = 4.0, RUMAH = [-13, -22.4], PJ = 3.5; const EAVE = 2.35, ZE = 2.7, lereng = Math.atan2(ATAP - EAVE - 0.05, ZE), L = Math.hypot(ATAP - EAVE - 0.05, ZE);
RUMAH.forEach((X, n) => { const di = `rumah${n}`;
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const u = (j + 0.5) / 4, z = s * ZE * u, y = ATAP - 0.09 - (ATAP - EAVE) * u; pasang("genteng", di, [X - 3 + i, y, z], q(0, s > 0 ? 0 : PI, 0).multiply(q(lereng, 0, 0))); }
  for (let i = 0; i < 3; i++) pasang("balok", di, [X - 2.4 + 2.4 * i, ATAP - 0.14, 0]); for (const z of [-2.1, 2.1]) for (let i = 0; i < 3; i++) pasang("balok", di, [X - 2.4 + 2.4 * i, 2.66, z]);
  for (const x of [-3.3, 3.3]) for (const z of [-2.1, 2.1]) pasang("balok", di, [X + x, 1.3, z], q(0, 0, PI / 2)); for (const x of [-3.3, 3.3]) pasang("balok", di, [X + x, 3.0, 0], q(0, 0, PI / 2));
  for (const y of [0.66, 1.94]) { for (let i = 0; i < 6; i++) for (const z of [-2.1, 2.1]) { if (z > 0 && (i === 2 || i === 3) && y < 1) continue; pasang("dinding", di, [X - 2.6 + 1.04 * i, y, z]); } for (const x of [-3.2, 3.2]) for (let i = 0; i < 4; i++) pasang("dinding", di, [X + x, y, -1.55 + 1.03 * i], q(0, PI / 2, 0)); } });
void L;
// ---------- 3 · the water tower between them ----------
export const MENARA: V3 = [-17.6, 0, -4.6]; for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) for (const y of [1, 3]) pasang("balok", "menara", [MENARA[0] + x, y, MENARA[2] + z], q(0, 0, PI / 2)); for (const z of [-0.7, 0.7]) for (const y of [2.0, 4.06]) pasang("balok", "menara", [MENARA[0], y, MENARA[2] + z]); pasang("tong", "menara", [MENARA[0], 4.13 + 0.84, MENARA[2]]);
// ---------- 4 · the fence and the hut in the rice field ----------
export const PAGAR = -2.3, GUBUK: V3 = [-38.6, 0, -4.2]; for (let i = 0; i < 44; i++) pasang("bambu", "pagar", [-42 + 0.42 * i, 0.55 + 0.04 * Math.sin(5 * i), PAGAR + 0.03 * Math.sin(9 * i)], q(0, i, 0.05 * Math.sin(3 * i))); for (let i = 0; i < 18; i++) pasang("rel", "pagar", [-41.6 + 1.0 * i, 0.78, PAGAR + 0.08]);
for (const x of [-1.2, 1.2]) for (const z of [-0.9, 0.9]) pasang("balok", "gubuk", [GUBUK[0] + x, 1.0, GUBUK[2] + z], q(0, 0, PI / 2)); for (const z of [-0.9, 0.9]) pasang("balok", "gubuk", [GUBUK[0], 2.05, GUBUK[2] + z], q()); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) pasang("jerami", "gubuk", [GUBUK[0] - 1 + i, 2.72 - 0.42 * j, GUBUK[2] + s * (0.36 + 0.72 * j)], q(0, s > 0 ? 0 : PI, 0).multiply(q(0.52, 0, 0))); for (let i = 0; i < 5; i++) pasang("papan", "gubuk", [GUBUK[0] - 0.95 + 0.47 * i, 0.6, GUBUK[2]]);

/** what lets go and when: w = second of the story, which pieces, the speed they get (m/s), how fast they spin */
export interface Pecah { w: number; di: string; kena: (p: V3, k: Keping, i: number) => boolean; v?: (p: V3, r: () => number) => V3; spin?: number }
/** a push away from a point: everything within R of it */
export const ledak = (w: number, di: string, c: V3, R: number, v: number, up = 2, spin = 7): Pecah => ({ w, di, kena: (p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < R, v: (p, r) => { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], l = Math.hypot(...d) + 0.2, k = v * (0.6 + 0.8 * r()); return [(d[0] / l) * k, (d[1] / l) * k * 0.5 + up * (0.5 + r()), (d[2] / l) * k]; }, spin });

const H = 1 / 60; let rekam: Float32Array | null = null, mulai = 0, langkah = 0;
/** simulates the whole story. tubuh(w) = the two bodies (m), they push what falls on them; tinggi = the ground under a place */
export const siapkan = async (o: { a: number; b: number; pecah: Pecah[]; tubuh: (w: number) => V3[] }) => {
  await RAPIER.init(); const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); world.timestep = H; const r = rng(77), N = KEPING.length;
  const lantai = (x0: number, x1: number, y: number) => world.createCollider(RAPIER.ColliderDesc.cuboid((x1 - x0) / 2, 4, 40).setTranslation((x0 + x1) / 2, y - 4, 0).setFriction(0.9)); lantai(-90, -6.4, 0); lantai(6.4, 60, 0); lantai(-6.4, 6.4, -4.75);
  const badan = KEPING.map((k) => { const b = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(...k.p).setRotation(k.q).setLinearDamping(0.12).setAngularDamping(0.5)), h = UKURAN[k.jenis].h; world.createCollider(RAPIER.ColliderDesc.cuboid(h[0] * 0.97, h[1] * 0.97, h[2] * 0.97).setDensity(1).setFriction(0.8).setRestitution(0.18).setCollisionGroups(0x00020003), b); return b; });
  // pieces that still stand do not hold up the falling ones of their own house: they lie in a group of their own until they are let go
  badan.forEach((b) => b.collider(0).setCollisionGroups(0x00040000)); const orang = o.tubuh(o.a).map((p) => { const b = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(...p)); world.createCollider(RAPIER.ColliderDesc.ball(0.34).setCollisionGroups(0x00080002), b); return b; });
  world.forEachCollider((c) => { if (c.parent() === null) c.setCollisionGroups(0x0001ffff); });
  langkah = Math.ceil((o.b - o.a) / H) + 1; mulai = o.a; rekam = new Float32Array(langkah * N * 7); const lepas = new Uint8Array(N), L = [...o.pecah].sort((x, y) => x.w - y.w); let e = 0;
  for (let s = 0; s < langkah; s++) {
    const w = o.a + s * H; while (e < L.length && L[e].w <= w) { const q = L[e++]; KEPING.forEach((k, i) => { if (k.di !== q.di) return; const t = badan[i].translation(), p: V3 = [t.x, t.y, t.z]; if (!q.kena(p, k, i)) return; if (!lepas[i]) { lepas[i] = 1; badan[i].setBodyType(RAPIER.RigidBodyType.Dynamic, true); badan[i].collider(0).setCollisionGroups(0x0002000b); } if (q.v) { const v = q.v(p, r), z = q.spin ?? 5; badan[i].setLinvel({ x: v[0], y: v[1], z: v[2] }, true); badan[i].setAngvel({ x: z * (r() - 0.5), y: z * (r() - 0.5), z: z * (r() - 0.5) }, true); } }); }
    o.tubuh(w).forEach((p, i) => orang[i].setNextKinematicTranslation({ x: p[0], y: p[1], z: p[2] })); world.step();
    for (let i = 0; i < N; i++) { const t = badan[i].translation(), q = badan[i].rotation(); rekam.set([t.x, t.y, t.z, q.x, q.y, q.z, q.w], (s * N + i) * 7); }
  }
  world.free(); return { lepas: lepas.reduce((a, b) => a + b, 0), semua: N };
};
/** where piece i is at second w */
const P0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), S0 = new THREE.Vector3();
export const letak = (w: number, i: number, m: THREE.Matrix4): THREE.Matrix4 => { const N = KEPING.length, R = rekam!, f = Math.min(langkah - 1.001, Math.max(0, (w - mulai) / H)), a = Math.floor(f), u = f - a, x = (a * N + i) * 7, y = x + N * 7; P0.set(R[x] + (R[y] - R[x]) * u, R[x + 1] + (R[y + 1] - R[x + 1]) * u, R[x + 2] + (R[y + 2] - R[x + 2]) * u); Q0.set(R[x + 3], R[x + 4], R[x + 5], R[x + 6]); Q1.set(R[y + 3], R[y + 4], R[y + 5], R[y + 6]); return m.compose(P0, Q0.slerp(Q1, u), S0.setScalar(UKURAN[KEPING[i].jenis].k)); };
/** all pieces, drawn */
export const puing = () => { const g = new THREE.Group(), J = (Object.keys(UKURAN) as Jenis[]).map((j) => { const L = KEPING.map((k, i) => (k.jenis === j ? i : -1)).filter((i) => i >= 0), m = many(UKURAN[j].model, L.length, 1.5); g.add(m); return { m, L }; }), M = new THREE.Matrix4(); return Object.assign(g, { at: (w: number) => J.forEach(({ m, L }) => m.at((i) => letak(w, L[i], M))) }); };
