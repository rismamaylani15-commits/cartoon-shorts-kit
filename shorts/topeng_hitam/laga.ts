// Topeng Hitam · THE FIGHT AS KEY POSES (from duel_candi) seen from the side: kicks, flips, falls. A key says where the body is (x in m, h = height of the hips in D as if it stood upright), how far the trunk is turned over (r, rad, + = towards the enemy, full turns allowed)
// and where hands and feet are. Between two keys the body turns the short way round its middle, limbs travel in the frame of the body, a planted foot stays where it is. The body is not a spring here: a blow is slow, then all at once, then held.
import type { Face, Pose3, V3 } from "../../kit/character/skeleton";
import { M_PER_D } from "../../kit/drawn/stage";
type P2 = [number, number];
/** a foot: number = on the ground so far before the hips (D); "=" = stays where it was; [forward, up] from the hips in the frame of the body; [forward, up, 1] = in the frame of the world */
export type Kaki = number | "=" | P2 | [number, number, 1];
export type Gaya = "s" | "o" | "l" | undefined; // strike (slow, then all at once), out (all at once, then slow), even
export interface Jurus { t: number; x: number; h: number; /** the floor under him (m): a deck, a ridge, or the air he falls through */ y?: number; r?: number; b?: number; z?: number; turn?: number; R: Kaki; L: Kaki; hR?: P2; hL?: P2; e?: Gaya; face?: Face; /** the weapon: its middle from the hips (D, frame of the world), its angle (0 = at the enemy, up +), how far it points at the lens */ s?: [number, number, number, number?]; /** how far the left hand has let go of it */ lepas?: number }
export const gaya = (u: number, g: Gaya) => (g === "s" ? u ** 2.6 : g === "o" ? 1 - (1 - u) ** 3 : g === "l" ? u : u * u * (3 - 2 * u));
const mix = (a: number, b: number, k: number) => a + (b - a) * k, near = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)), POROS = 0.45;
export interface Saat { /** m */ lantai: number; hips: V3; r: number; turn: number; R: V3; L: V3; hR: V3; hL: V3; airR: boolean; airL: boolean; b: number; face: Face; s: [V3, number, number]; lepas: number; tilt: number }
export const laga = (keys: Jurus[], s: 1 | -1, turn0: number) => {
  const dir = (r: number): P2 => [s * Math.sin(r), Math.cos(r)], maju = (r: number): P2 => [s * Math.cos(r), -Math.sin(r)];
  const pinggul = (x: number, h: number, r: number): P2 => { const d = dir(r); return [x / M_PER_D - POROS * d[0], h + POROS - POROS * d[1]]; };
  const keluar = (r: number, [f, u]: P2): P2 => { const d = dir(r), m = maju(r); return [d[0] * u + m[0] * f, d[1] * u + m[1] * f]; }, masuk = (r: number, w: P2): P2 => { const d = dir(r), m = maju(r); return [w[0] * m[0] + w[1] * m[1], w[0] * d[0] + w[1] * d[1]]; };
  type Q = { p: P2; ground: number | null }; let gR = 0, gL = 0;
  const K = keys.map((k, i) => {
    const r = k.r ?? 0, o = pinggul(k.x, k.h, r), kaki = (f: Kaki, was: number): Q => { if (typeof f === "number" || f === "=") { const x = f === "=" ? was : o[0] + s * f; return { p: masuk(r, [x - o[0], 0.05 - o[1]]), ground: x }; } return { p: f.length === 3 ? masuk(r, [s * f[0], f[1]]) : (f as P2), ground: null }; }, R = kaki(k.R, gR), L = kaki(k.L, gL); gR = R.ground ?? gR; gL = L.ground ?? gL;
    void i; return { ...k, r, R, L };
  });
  let hR: P2 = [0.5, 0.55], hL: P2 = [0.35, 0.75], face: Face = { eyes: "dot", mouth: "line" }, sj: [number, number, number, number?] = [0.3, 0.4, 0.5]; const H = K.map((k) => ({ hR: (hR = k.hR ?? hR), hL: (hL = k.hL ?? hL), face: (face = k.face ?? face), s: (sj = k.s ?? sj) }));
  return { keys, dari: keys[0].t, sampai: keys[keys.length - 1].t, at: (w: number): Saat => {
    let i = 0; while (i < K.length - 2 && w >= K[i + 1].t) i++; const a = K[i], b = K[i + 1], v = Math.min(1, Math.max(0, (w - a.t) / (b.t - a.t))), u = gaya(v, b.e), lt = mix(a.y ?? 0, b.y ?? 0, v) / M_PER_D, ul = gaya(Math.max(0, v - 0.12 * (1 - v)), b.e);
    const rb = near(a.r, b.r), r = mix(a.r, rb, u), x = mix(a.x, b.x, u), h = mix(a.h, b.h, u), o = pinggul(x, h, r), z = mix(a.z ?? 0, b.z ?? 0, u) / M_PER_D, turn = turn0 + mix(a.turn ?? 0, b.turn ?? 0, u), rz = Math.sin(turn);
    const kaki = (p: Q, q: Q, side: number): V3 => { const dz = z + side * 0.13 * rz; if (p.ground !== null && q.ground !== null) return [mix(p.ground, q.ground, u), lt + 0.05 + (Math.abs(p.ground - q.ground) > 0.08 ? 0.2 * Math.sin(Math.PI * u) : 0), dz]; const c = keluar(r, [mix(p.p[0], q.p[0], u), mix(p.p[1], q.p[1], u)]); return [o[0] + c[0], lt + Math.max(0.05, o[1] + c[1]), dz]; };
    const tangan = (p: P2, q: P2, side: number): V3 => { const c = keluar(r, [mix(p[0], q[0], ul), mix(p[1], q[1], ul)]); return [o[0] + c[0], lt + Math.max(0.06, o[1] + c[1]), z + side * 0.2 * rz + 0.12]; };
    const S = H[i].s, E = H[i + 1].s;
    return { lantai: lt * M_PER_D, hips: [o[0], lt + o[1], z], r, turn, R: kaki(a.R, b.R, 1), L: kaki(a.L, b.L, -1), hR: tangan(H[i].hR, H[i + 1].hR, 1), hL: tangan(H[i].hL, H[i + 1].hL, -1), airR: (u < 0.5 ? a : b).R.ground === null, airL: (u < 0.5 ? a : b).L.ground === null, b: mix(a.b ?? 0, b.b ?? 0, u), face: H[u < 0.35 ? i : i + 1].face, s: [[s * mix(S[0], E[0], u), mix(S[1], E[1], u), 0.45], mix(S[2], near(S[2], E[2]), u), mix(S[3] ?? 0, E[3] ?? 0, u)], lepas: mix(a.lepas ?? 0, b.lepas ?? 0, u), tilt: Math.max(-0.3, Math.min(0.3, (0.03 * s * (rb - a.r)) / (b.t - a.t))) };
  } };
};
/** the pose for the drawn figure */
export const tubuh = (q: Saat, s: 1 | -1): Pose3 => { const m: P2 = [s * Math.cos(q.r), -Math.sin(q.r)], d: P2 = [s * Math.sin(q.r), Math.cos(q.r)], siku: V3 = [-0.7 * m[0] - 0.4 * d[0], -0.7 * m[1] - 0.4 * d[1], 0.25], lutut: V3 = [m[0], m[1], 0.12]; return { hips: q.hips, turn: q.turn, lean: [s * q.r, 0], bend: [q.b * m[0], 0, q.b * m[1]], head: { tilt: q.tilt }, handR: q.hR, handL: q.hL, footR: { p: q.R, heading: q.turn, toe: q.airR ? 0.7 * Math.cos(q.r) : 0 }, footL: { p: q.L, heading: q.turn, toe: q.airL ? 0.7 * Math.cos(q.r) : 0 }, elbowPoleR: siku, elbowPoleL: siku, kneePoleR: lutut, kneePoleL: lutut, face: q.face } as Pose3; };
