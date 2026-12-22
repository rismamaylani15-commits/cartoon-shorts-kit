// Tetes kaca · small tools of the film: hands and things on exact tracks (a blow must land on the glass), actors that wait outside, openings, word times.
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import type { Actor, Shot } from "../../kit/toon/player";
import type { Pose3 } from "../../kit/character/skeleton";
import { clamp, mix, mix3, smooth, type Word } from "../../kit/character/motion";
import { toD } from "../../kit/drawn/stage";
import words from "./voice/words_id.json";

export type S = "hall" | "shop" | "deep";
export type TShot = Shot<S>;
/** second, values, how it gets there: "in" = a blow (faster and faster), "out" = thrown and stopping, else soft at both ends */
export type Row = [t: number, v: number[], ease?: "in" | "out"];
export const tween = (R: Row[], t: number): number[] => {
  if (t <= R[0][0]) return R[0][1];
  for (let i = 1; i < R.length; i++) {
    const [b, v, e] = R[i],
      [a, u] = R[i - 1];
    if (t >= b) continue;
    const q = (t - a) / (b - a),
      k = e === "in" ? q * q * q : e === "out" ? 1 - (1 - q) ** 3 : smooth(q);
    return u.map((x, j) => mix(x, v[j], k));
  }
  return R[R.length - 1][1];
};
/** a hand that follows points of the world (m) from the first row to the last, eased in and out of the free movement */
export const reach = (p: Pose3, hand: "handR" | "handL", R: Row[], t: number, ease = 0.2): Pose3 => {
  const w = smooth(clamp((t - R[0][0] + ease) / ease)) * (1 - smooth(clamp((t - R[R.length - 1][0]) / ease)));
  return w <= 0 ? p : { ...p, [hand]: mix3(p[hand], toD(tween(R, t) as V3), w) };
};
/** the whole body moved by d (D): under water, or out of the picture */
export const moved = (p: Pose3, d: V3): Pose3 => {
  const m = (v: V3): V3 => [v[0] + d[0], v[1] + d[1], v[2] + d[2]];
  return {
    ...p,
    hips: m(p.hips),
    handR: m(p.handR),
    handL: m(p.handL),
    footR: { ...p.footR, p: m(p.footR.p) },
    footL: { ...p.footL, p: m(p.footL.p) },
  };
};
/** an actor who is only there from a to b (the camera looks elsewhere, or smoke covers the change) */
export const during = (a: Actor, from: number, to: number): Actor => ({
  ...a,
  fix: (p, t, cam) => (t < from || t >= to ? moved(p, [0, -200, 0]) : a.fix ? a.fix(p, t, cam) : p),
});
/** an unseen surface where the next place opens */
export const opening = (geo: THREE.BufferGeometry) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  m.userData = { noInk: true, noAO: true };
  return m;
};
/** up and back under gravity, h m high, from second 0; bounces once */
export const hop = (a: number, h: number) => {
  if (a <= 0) return 0;
  const T = 2 * Math.sqrt((2 * h) / 9.8);
  if (a < T) return 4.9 * a * (T - a);
  const b = a - T,
    B = T * 0.45;
  return b < B ? 4.9 * b * (B - b) : 0;
};
/** second of a word in the film: the n-th word that starts with w */
export const WORDS = words as { w: string; a: number; b: number }[];
/** a spoken line for a mouth: words i..j of the voice, on the frames of a shot that starts at s0 */
export const quote = (from: string, to: string, s0: number): Word[] => {
  const i = WORDS.findIndex((q) => q.w === from),
    j = WORDS.findIndex((q, k) => k >= i && q.w === to);
  if (i < 0 || j < 0) throw new Error(`no line ${from} … ${to}`);
  return WORDS.slice(i, j + 1).map((q) => ({ t: q.w.replace(/["!,.]/g, ""), f0: Math.round((q.a - s0) * 30), f1: Math.round((q.b - s0) * 30) }));
};
