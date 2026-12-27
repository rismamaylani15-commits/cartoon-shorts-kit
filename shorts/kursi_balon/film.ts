// Kursi balon · THE FILM: one flying take. A man ties 42 balloons to his lawn chair and flies away: through a balloon to why it lifts, through the gauge to five kilometres up, through a hole in the
// clouds down to a street whose light he puts out, and up into a balloon again, where the film begins. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { contact } from "../../kit/toon/props";
import { loadCity } from "../../kit/toon/city";
import { drive, loadVehicles, model } from "../../kit/toon/models";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { flash, halo, sparks, splinters } from "../../kit/toon/fx";
import { hold } from "../../kit/drawn/actions";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import { seated } from "../../kit/drawn/actions";
import type { Key, Script } from "../../kit/drawn/perform";
import { settle, swing } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { pour } from "../minyak_laut/sea";
import { BELOW, BIG, CHAIR, CRATE, DARK, EVENING, FLOOR, GAUGE, HIGH, HITCH, LOAD, MATE, N, NOON, OVER, W, atas, cord, gauge, glassBalloon, halaman, kota, middle, rideM, rig, udara, type Ride } from "./sets";
import WORDS from "./words_id.json";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((PI * (t - a)) / (b - a))), D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a smooth way through [second, value] pairs that never turns back between them */
const track = (P: [number, number][]) => (t: number) => {
  let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++;
  if (t <= P[0][0]) return P[0][1]; if (t >= P[P.length - 1][0]) return P[P.length - 1][1];
  const s = (j: number) => (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]), m = (j: number) => { if (j === 0 || j === P.length - 1) return j ? s(j - 1) : s(0); const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }, h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h;
  return P[i][1] * (1 + 2 * u) * (1 - u) ** 2 + h * m(i) * u * (1 - u) ** 2 + P[i + 1][1] * u * u * (3 - 2 * u) + h * m(i + 1) * u * u * (u - 1);
};

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 21.4, 33.45, 47.1], END = 64,
  T = { knot: 1.72, sit: 3.62, take: [4.82, 5.76, 6.66], laugh: 8.42, tug: [10.95, 11.65, 12.3], snap: 14.42, small: 16.5, no: 19.54, ask: 20.54,
    air: 22.62, lift: 24.16, hands: 25.3, heave: 26.54, climb: 28.1, grow: 30.7, gauge: 32.2,
    pilot: 35.7, says: 36.88, bite: 38.95, less: 39.98, draw: 40.6, shot1: 41.98, shot2: 43.1, sink: 43.7, slip: 45.55, fall: 46.0,
    pour1: 48.6, pour2: 49.35, catch: 51.3, spark: 52.05, dark: 53.4, hop: 54.35, safe: 54.95, cop: 55.5, cuff: 56.5, flash: 57.75, mic: 58.75, answer: 60.46, up: 62.2 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], on = (i: number) => (t: number) => t - START[i];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, /** on the arms of the chair */ ARMS = { handR: [0.54, 0.4, 0.42] as V3, handL: [-0.54, 0.4, 0.42] as V3, elbowR: [1, -0.5, -0.2] as V3, elbowL: [-1, -0.5, -0.2] as V3 }, LAP = { handR: [0.14, 0.42, 0.42] as V3, handL: [-0.14, 0.42, 0.42] as V3 }, UP = { handR: [0.6, 1.4, 0.15] as V3, handL: [-0.6, 1.4, 0.15] as V3, elbowR: [1, 0.1, 0] as V3, elbowL: [-1, 0.1, 0] as V3 };
/** the words of the voice between two seconds, for the mouth of the one who says them in shot i */
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));
/** the keys of an actor in seconds of the film */
const keys = (i: number, k: Key[]): Key[] => k.map((q) => ({ ...q, t: q.t - START[i] }));

// ---------- the people ----------
export const LARRY: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#6e3f1f" }], wear: { mustache: { kind: "handlebar", color: "#6e3f1f" } }, body: { shape: "bean", base: "#2f7ae0", layers: [{ t: "band", color: "#e9c88e", s0: -0.1, s1: 0.2 }, { t: "collar", color: "#5fa0f4", tee: "#fff6e8" }, { t: "buttons", color: "#fff0dc", n: 3 }] } },
  NEIGHBOUR: DrawnStyle = { hats: [{ t: "hair", style: "bald", color: "#e3dfe2" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#8a5cc4", layers: [{ t: "suspenders", color: "#ffcf4a" }] } };
const HELIUM: DrawnStyle = { hats: [{ t: "hair", style: "tuft", color: "#fff6d8" }], body: { shape: "slim", base: "#ffd83a", layers: [{ t: "bow", color: "#fff6e0" }] } }, AIR: DrawnStyle = { hats: [HATS.bowler], body: { shape: "barrel", base: "#5b86c8", layers: [{ t: "belt", color: "#2c3f6e", buckle: "#cfe0ff" }, { t: "buttons", color: "#d6e4ff", n: 3 }] } },
  PILOT: DrawnStyle = { hats: [{ t: "cop", color: "#22386b", hair: "#4a3026" }], wear: { glasses: "aviator" }, body: { shape: "bean", base: "#f6f3ee", layers: [{ t: "tie", color: "#1e2c54", collar: "#ffffff" }, { t: "band", color: "#22386b", s0: -0.1, s1: 0.18 }] } },
  REPORTER: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: "#8a2f22" }], body: { shape: "bean", base: "#e8506a", layers: [{ t: "open", color: "#fff4ea" }] } };

/** moves a whole pose by d (m) */
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m); return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
/** a pose in the chair's own metres, put where the chair is */
const aboard = (p: Pose3, r: Ride): Pose3 => {
  const M = rideM(r), ry = r.ry ?? 0, f = (q: V3): V3 => new THREE.Vector3(...m2(q)).applyMatrix4(M).multiplyScalar(2).toArray(), dir = (q?: V3) => q && (new THREE.Vector3(...q).transformDirection(M).toArray() as V3), a = r.roll ?? 0, b = r.pitch ?? 0;
  return { ...p, turn: p.turn + ry, hips: f(p.hips), handR: f(p.handR), handL: f(p.handL), footR: { ...p.footR, p: f(p.footR.p), heading: p.footR.heading + ry }, footL: { ...p.footL, p: f(p.footL.p), heading: p.footL.heading + ry }, elbowPoleR: dir(p.elbowPoleR), elbowPoleL: dir(p.elbowPoleL), kneePoleR: dir(p.kneePoleR), kneePoleL: dir(p.kneePoleL),
    lean: [(p.lean?.[0] ?? 0) - a * Math.cos(ry) + b * Math.sin(ry), (p.lean?.[1] ?? 0) + a * Math.sin(ry) + b * Math.cos(ry)] };
};
/** the top of the lawn chair's seat (D) */
const SEAT_D = 0.78;
/** somebody who sits, with dangling legs that kick when hang = 1. k = how much he sits; seat = its top (D), without it he sits where his keys put him */
const legs = (p: Pose3, t: number, hang = 0, k = 1, kick = 0.12, seat?: number): Pose3 => {
  if (k <= 0) return p;
  const q = seated(p, { k, floor: hang > 0 ? -9 : 0, on: seat === undefined ? undefined : [p.hips[0], seat, p.hips[2]] }), f = (s: 1 | -1, o: Pose3["footR"]): Pose3["footR"] => { const w = kick * Math.sin(t * 3.1 + s) * hang * k; return { ...o, toe: (o.toe ?? 0) - w, p: [o.p[0] + Math.sin(p.turn) * w, o.p[1] + 0.8 * w * w, o.p[2] + Math.cos(p.turn) * w] }; };
  return { ...q, footR: f(1, q.footR), footL: f(-1, q.footL) };
};
/** a thing in a hand, seen from the side: its muzzle to the right of the picture before the roll */
const sideways = (name: string, ry = PI / 2) => new THREE.Group().add(put(model(name, { px: 2.6, line: 1.2, angle: 40 }), [0, 0, 0], ry));
const P32 = middle(32), POPS = [19, 14], RED = (r: Ride): V3 => new THREE.Vector3(...P32).applyMatrix4(rideM(r)).toArray();

// ---------- 1 · the front lawn, and up ----------
/** how far the world has sunk under the chair (m) */
export const rise1 = (t: number) => { const u = t - T.snap; return u <= 0 ? 0 : 26 * (u - 0.6 * (1 - Math.exp(-u / 0.6))); };
export const ride1 = (t: number): Ride => {
  const u = t - T.snap, sat = settle(t - T.sit - 0.12, 15, 0.3) - 1, tugs = T.tug.reduce((q, a) => q + swing(t - a, 13, 0.25), 0), free = t > 4 && u < 0 ? ease((t - 9.6) / 1.2) : 0, fly = u > 0 ? Math.exp(-u / 0.95) - Math.exp(-u / 0.1) : 0, w = u > 0 ? ease(u / 1.2) : 0;
  return { p: [CHAIR[0], 0.055 * free * (1 + 0.4 * Math.sin(t * 5)) + 0.05 * Math.max(0, tugs) + 1.5 * fly, CHAIR[2]], roll: (t > T.sit && t < 6 ? 0.03 * sat * Math.exp(-(t - T.sit)) : 0) + 0.035 * tugs + 0.05 * w * Math.sin(t * 1.5) - 0.16 * swing(u, 4, 0.3), pitch: 0.04 * w * Math.sin(t * 1.1 + 1) + 0.12 * swing(u - 0.1, 5, 0.3), pivot: 3 };
};
const seated1 = (t: number) => ease((t - T.sit + 0.12) / 0.25), full1 = (t: number) => T.take.reduce((q, a) => q + settle(t - a - 0.5, 17, 0.46) * 0.24, 0);
const box = (n: keyof typeof LOAD): V3 => add(CRATE, LOAD[n].p), NAMES = ["sandwich", "photo_camera", "air_pistol"] as const;
/** the hand takes the three things one by one and puts them down his collar */
const takes: Key[] = T.take.flatMap((a, i): Key[] => [
  { t: a - 0.3, k: 1.5, handLAt: d2(add(box(NAMES[i]), [0, 0.02, 0.02])), lean: [-0.16, 0.12], turn: 0.16, face: F("dot", "smirk", [0.8, 0.8], 0.1, 0.03), head: { tilt: 0.05 } },
  { t: a + 0.14, k: 1.7, handLAt: null, handL: [-0.12, 1.02, 0.4], elbowL: [-1, 0.1, 0.1], lean: [0.02, -0.04], turn: 0, face: F("O", "o", [0.1, 0.7], -0.1, 0.07), head: { tilt: 0 } },
  { t: a + 0.42, k: 2, handL: [-0.05, 0.72, 0.36], elbowL: [-1, -0.1, 0.1], face: F("arc", "grin", [0, 0], 0, 0.06), head: { tilt: -0.04 } },
]);
const tie0 = (i: number): Key[] => { const s = i % 2; return [{ t: 0.12 + i * 0.24, k: 1.9, calm: true, handRAt: d2([-0.3 - 0.05 * s, 0.68 + 0.1 * s, 0.3]), handLAt: d2([-0.27 + 0.06 * s, 0.75 - 0.09 * s, 0.22]), head: { tilt: 0.03 * (s ? 1 : -1) } }]; };
const yardLarry: Script = { seed: 3, hits: [{ t: T.snap + 0.02, dir: [0.2, -0.4], k: 1.6 }], keys: [
  { t: 0, at: D(-0.66, 0.2), turn: 1.15, handRAt: d2([-0.33, 0.7, 0.3]), handLAt: d2([-0.25, 0.7, 0.22]), lean: [0, 0.16], hip: 1.1, face: F("lid", "smirk", [0.5, 0.7], 0.25, 0.02) },
  ...[0, 1, 2, 3, 4].flatMap(tie0),
  { t: T.knot - 0.3, k: 1.4, handRAt: d2([-0.42, 0.74, 0.3]), handLAt: d2([-0.15, 0.66, 0.24]), lean: [0, 0.1], face: F("line", "gnash", [0, 0.4], 0.35, 0.0) }, { t: T.knot, k: 2.2, handRAt: d2([-0.62, 0.86, 0.34]), handLAt: d2([-0.2, 0.62, 0.24]), lean: [0.05, -0.12], face: F("chevron", "gnash", [0, 0], 0.4, 0) },
  { t: 2.12, handRAt: null, handLAt: null, handR: [0.5, 0.42, 0.05], handL: [-0.5, 0.42, 0.05], hip: 1.17, lean: [0, -0.04], face: F("O", "grin", [0.2, -0.9], -0.1, 0.1), head: { tilt: -0.05 } },
  { t: 2.42, at: D(-0.3, 0.82), turn: 1.2, stepT: 0.26, ...REST, face: F("dot", "smile", [0.4, 0.2]) }, { t: 2.86, at: D(0, 0.52), turn: 0.1, stepT: 0.24 },
  { t: T.sit - 0.3, k: 1.3, at: D(0, -0.02), stepT: 0.26, hip: 1.0, lean: [0, 0.22], turn: 0, handR: [0.55, 0.36, 0.3], handL: [-0.55, 0.36, 0.3], face: F("line", "o", [0, 0], 0, 0.05) }, { t: T.sit, k: 1.6, hip: 0.8, lean: [0, -0.12], ...ARMS }, { t: 3.9, k: 1.2, hip: 0.88, lean: [0, -0.06], face: F("arc", "grin", [0, 0], 0, 0.09), head: { tilt: 0.05 } },
  ...takes,
  { t: 7.5, ...ARMS, face: F("arc", "grin", [0, 0], 0, 0.08), head: { tilt: 0.04 } },
  { t: 8.55, head: { turn: -0.35, tilt: 0 }, face: F("lid", "line", [-0.9, 0], 0.2, 0.02) }, { t: 9.7, handR: [0.5, 0.98, 0.35], elbowR: [1, -0.6, 0], face: F("lid", "smirk", [-0.8, 0], -0.1, 0.06) },
  { t: 10.5, ...ARMS, head: { turn: 0.2 }, face: F("dot", "line", [0.7, 0.4], 0, 0.04) }, { t: T.tug[0], k: 1.6, face: F("O", "o", [0.8, 0.5], -0.2, 0.09), lean: [-0.06, 0.05], head: { turn: 0.3 } },
  { t: 12.75, k: 1.2, head: { turn: 0 }, lean: [0.24, 0.18], handR: [0.8, 0.12, 0.3], elbowR: [1, -0.2, -0.3], handL: [-0.54, 0.4, 0.42], face: F("dot", "smirk", [-0.7, 0.9], 0.1, 0.02) }, { t: 13.3, handR: [0.74, 0.04, 0.22] }, { t: 13.75, handR: [0.82, 0.14, 0.3], face: F("dot", "o", [-0.6, 0.8], 0, 0.05) },
  { t: T.snap - 0.12, k: 2.2, lean: [0, 0.02], face: F("ring", "o", [0.4, 0.3], -0.3, 0.13) }, { t: T.snap + 0.04, k: 2.4, calm: true, hip: 0.74, ...ARMS, lean: [0, 0.16], face: F("ring", "laugh", [0, 0.2], -0.45, 0.15, { sweat: 0.6 }), head: { dy: 0.03, tilt: 0 } }, { t: 14.95, k: 1.2, hip: 0.86, lean: [0, -0.1], face: F("ring", "gnash", [0, 0.6], -0.45, 0.13, { sweat: 0.8 }) },
  { t: 15.65, k: 1, hip: 0.88, lean: [0.2, 0.2], face: F("O", "gnash", [-0.35, 0.95], -0.4, 0.1, { sweat: 0.8 }), head: { tilt: 0.09 } }, { t: 16.7, lean: [-0.16, 0.22], face: F("ring", "wavy", [0.35, 0.95], -0.45, 0.12, { sweat: 0.8 }), head: { tilt: -0.08 } },
  { t: 17.4, lean: [0, -0.06], ...ARMS, face: F("O", "line", [0, -0.9], -0.1, 0.1), head: { tilt: 0 } }, { t: 18.0, handR: [0.3, 0.86, 0.42], elbowR: [1, -0.5, 0.1], face: F("lid", "line", [0.2, 0.7], 0.1, 0.03), head: { tilt: 0.06 } }, { t: 18.75, ...LAP, face: F("O", "smirk", [0, -0.8], -0.1, 0.08), head: { tilt: -0.04 } },
  { t: T.no - 0.12, k: 1.6, face: F("lid", "line", [0, 0], 0.05, 0.02), head: { tilt: 0 }, lean: [0, 0] }, { t: 20.3, face: F("lid", "wavy", [0, 0], -0.2, 0.05) }, { t: T.ask, lean: [0, -0.14], handR: [0.55, 0.9, 0.3], handL: [-0.55, 0.9, 0.3], elbowR: [1, -0.8, 0], elbowL: [-1, -0.8, 0], face: F("O", "o", [0.2, -1], -0.2, 0.13), head: { tilt: -0.05 } } ] };
const mate1: Script = { seed: 8, words: says(9.3, 10.7, 0), keys: [
  { t: 0, at: D(MATE[0], MATE[2]), turn: 0.7, handR: [0.3, 0.6, 0.45], handL: [-0.3, 0.6, 0.45], lean: [0, 0.06], face: F("lid", "smirk", [0.7, 0.1], 0.2, 0.04) }, { t: 3.4, face: F("O", "o", [0.8, 0], -0.1, 0.08), lean: [0.03, 0.12] }, { t: 6.8, face: F("lid", "smirk", [0.8, 0.2], 0.2, 0.04) },
  { t: 7.9, k: 1.5, lean: [0, -0.22], face: F("arc", "laugh", [0, 0], 0, 0.1), handR: [0.2, 0.42, 0.45], handL: [-0.2, 0.42, 0.45], head: { tilt: -0.08 } }, { t: 8.3, lean: [0, 0.2], hip: 1.08 }, { t: 8.62, lean: [0, -0.18], hip: 1.17 }, { t: 8.92, lean: [0, 0.14], hip: 1.1, head: { tilt: 0.06 } },
  { t: 9.28, k: 1.3, turn: 0.55, hip: 1.17, lean: [0, -0.06], handR: [0.82, 1.3, 0.2], elbowR: [1, -0.6, 0], handL: [-0.42, 0.42, 0.1], face: F("lid", "grin", [0.3, -0.3], 0.2, 0.06), head: { tilt: 0.1 } }, { t: 10.12, handR: [0.86, 1.62, 0.1], face: F("lid", "grin", [0.5, -0.7], 0.2, 0.08), head: { tilt: -0.06 } },
  { t: 10.7, face: F("arc", "laugh", [0, 0], 0, 0.1), handR: [0.2, 0.5, 0.45], elbowR: [1, -0.4, 0], lean: [0, 0.12] }, { t: 11.6, lean: [0, -0.1] }, { t: 12.4, lean: [0, 0.06], face: F("lid", "smirk", [0.7, 0], 0.2, 0.05), ...REST },
  { t: T.snap + 0.08, k: 2, turn: 0.4, lean: [0, -0.2], handR: [0.55, 1.2, 0.3], handL: [-0.55, 1.2, 0.3], face: F("ring", "o", [0.3, -1], -0.4, 0.16, { mouthScale: 1.5 }), head: { tilt: -0.1 } } ] };
const RED0 = RED({ p: CHAIR });
let lawnSet: THREE.Object3D;
const yard: Shot = {
  len: len(0), set: "halaman", look: () => NOON, focus: [CHAIR[0], 1.4, CHAIR[2]], r: 8,
  hits: [{ t: T.sit + 0.1, px: 8 }, { t: T.snap + 0.02, px: 26 }],
  gate: { at: [RED0[0], RED0[1], RED0[2] + 0.4], face: [0.1, -0.4, 1], near: 0.3, fly: 0.95, from: 0.3 },
  cam: [
    st(0, [RED0[0] - 0.02, RED0[1] - 0.02, RED0[2] + 0.82], RED0, 60), st(0.95, [1.35, 0.95, -1.75], [0.78, 2.3, -5.9], 80), st(2.75, [-0.02, 1.15, -3.35], [0.72, 0.95, -5.75], 62), st(4.35, [1.4, 1.35, -3.3], [1.05, 0.95, -5.9], 58),
    st(6.3, [2.15, 1.25, -3.75], [1.22, 0.75, -5.65], 56), st(7.45, [1.35, 1.0, -3.0], [1.0, 1.1, -5.9], 62), st(8.3, [0.45, 1.45, -4.35], [-0.72, 1.15, -6.35], 54), st(10.35, [0.55, 1.05, -4.5], [-0.72, 1.4, -6.35], 60),
    st(11.6, [2.75, 0.85, -4.05], [1.75, 0.45, -6.45], 62), st(12.85, [2.0, 0.55, -5.2], [2.1, 0.32, -6.75], 56), st(13.75, [0.35, 0.95, -3.7], [0.95, 0.85, -5.9], 60), st(14.75, [1.5, 0.42, -2.85], [0.95, 1.9, -5.9], 80),
    st(16.0, [2.9, 3.3, -3.9], [0.7, 0.1, -6.3], 76), st(17.1, [2.35, 2.75, -4.7], [0.75, -0.6, -6.25], 76), st(18.6, [2.4, 1.6, -2.7], [0.95, 1.35, -5.9], 66), st(19.4, [1.15, 1.25, -4.1], [1.0, 1.2, -5.9], 52), st(20.1, [1.35, 1.6, -2.4], [1.15, 3.0, -5.9], 68),
  ],
  actors: [
    { style: LARRY, script: yardLarry, fix: (p, t) => { const f = full1(t), u = t - T.snap, q = legs(p, t, ease(u / 0.4), seated1(t), 0.12, SEAT_D); return { ...aboard(q, ride1(t)), fat: f }; } },
    { style: NEIGHBOUR, script: mate1, fix: (p, t) => by(p, [0, -rise1(t), 0]) },
  ],
  build: (g, set) => {
    lawnSet = set;
    const ground = set.userData.ground as THREE.Group, car = set.userData.car as THREE.Object3D, carX = car.position.x, chair = rig(), rope = cord("#c99a58", 0.016), stump = cord("#c99a58", 0.016), things = NAMES.map((n) => { const m = model(n, { px: 2.4, line: 1.1, angle: 40 }); return m; }), shade = contact(CHAIR[0], CHAIR[2], 0.5, 0.012, 0.42, 0.45), last = cord("#f4ead6", 0.007),
      bits = splinters({ n: 22, v: 2.6, dir: [0.1, 1, 0.2], seed: 4, floor: -0.2, size: 0.05, colors: ["#d9ad68", "#b98848"] }), dog = realAnimal("dog", { size: 0.7 });
    bits.position.set(...HITCH); ground.add(bits, shade, stump, put(dog, [0.1, 0, -7.1], 0.5));
    g.add(chair, rope, last, ...things);
    return (t, [p], cam) => {
      const A = rise1(t), r = ride1(t), M = rideM(r), u = t - T.snap, at = (q: V3): V3 => new THREE.Vector3(...q).applyMatrix4(M).toArray(), back = at([0.24, 0.05, -0.24]);
      ground.position.y = -A; set.userData.land.at(A);
      const pull = T.tug.reduce((q, a) => q + Math.max(0, swing(t - a, 13, 0.3)), 0);
      car.position.x = carX - 0.05 * pull; car.rotation.z = 0.012 * pull;
      chair.play(r, t, { pull: (i) => 0.05 * ease((t - 9.6) / 1.2) * (u < 0 ? 1 : 1.6) + 0.16 * Math.max(0, swing(u - 0.004 * i, 9, 0.35)) + 0.05 * pull });
      // the line he ties: from his hands to the bunch
      last.lay(t < T.knot + 0.3 ? [m2(p.handR), at([-0.3, 0.66, 0.24]), at([-0.33, 1.4, 0.17]), at([-0.34, 1.95, 0.12])] : null);
      dog.at(t < T.snap ? "idle" : "idle", t * FPS);
      bits.at(u);
      if (u < 0) { const sag = 0.13 * (1 - ease((t - 9.8) / 1.2)) * (1 - clamp(pull)) + 0.004; rope.hang(back, [HITCH[0] - 0.05 * pull, HITCH[1], HITCH[2]], sag); stump.lay(null); }
      else { // it breaks at the bumper: the tail whips after the chair, a stump stays
        const w = Math.exp(-u * 1.2), q = (k: number): V3 => [back[0] + k * (0.75 * w + 0.12 * Math.sin(t * 3 - k * 2)), back[1] - 1.05 * k * (1 - 0.6 * w), back[2] + k * (0.1 + 0.3 * w * Math.sin(u * 15 - k * 4))]; rope.lay([0, 0.25, 0.5, 0.75, 1].map(q));
        stump.lay([HITCH, [HITCH[0] - 0.1, HITCH[1] - 0.14, HITCH[2] + 0.06], [HITCH[0] - 0.18, 0.02, HITCH[2] + 0.12]]);
      }
      things.forEach((m, i) => {
        const a = T.take[i], n = NAMES[i], w = add(CHAIR, box(n)), k = ease((t - a - 0.12) / 0.12), gone = t > a + 0.56; m.visible = !gone;
        if (t < a + 0.1) { m.position.set(...w); m.position.y -= A; m.rotation.set(...LOAD[n].r, "YXZ"); m.scale.setScalar(1); return; }
        const hand = m2(p.handL), roll = i === 2 ? -1.5 : 0; hold(m, p.handL, cam, [0, i === 1 ? -0.05 : -0.02], roll * k, 0.05); if (i === 2) m.rotateY(PI / 2 * k);
        m.position.lerp(new THREE.Vector3(...w), 1 - ease((t - a - 0.08) / 0.1)); m.position.y -= 0.06 * ease((t - a - 0.44) / 0.1); void hand;
        m.scale.setScalar(1 - 0.75 * ease((t - a - 0.44) / 0.12)); // down the collar
      });
    };
  },
};

// ---------- 2 · why it flies ----------
/** how full his shirt is while everything is in it */
const SHY = 0.62;
const s2 = on(1), rise2 = (T0: number) => 18 * ease((T0 - T.climb) / 3.6), grow = (T0: number) => 1 + 0.42 * settle(T0 - T.grow, 5.5, 0.5), bob2 = (T0: number): number => 0.12 * swing(T0 - T.lift, 7, 0.22) + 0.05 * Math.sin(T0 * 2);
/** a helium man: he floats in the balloon and presses against its top; k = his place */
const HE: V3[] = [[-0.72, 0.1, 0.1], [0.06, 0.32, -0.35], [0.74, 0.02, 0.15], [-0.12, -0.62, 0.3]];
const helium = (i: number): Shot["actors"][number] => ({ style: HELIUM, script: { seed: 20 + i, keys: keys(1, [
  { t: 0, at: [0, 0], turn: 0.3 * Math.sin(i * 2), ...UP, feet: { width: 0.2, stagger: 0.1 }, face: F("arc", "grin", [0, 0], 0, 0.08), head: { tilt: 0.08 * Math.sin(i * 3) } }, { t: 21.9 + 0.1 * i, handR: [0.62, 1.1, 0.3], face: F("O", "smile", [0.3, 0.2], 0, 0.08) }, { t: 22.7, ...UP, face: F("arc", "laugh", [0, 0], 0, 0.1) },
  { t: T.lift - 0.1, k: 1.8, hip: 1.04, handR: [0.4, 1.15, 0.2], handL: [-0.4, 1.15, 0.2] }, { t: T.lift + 0.1, k: 2, hip: 1.2, ...UP, face: F("line", "gnash", [0, -0.5], 0.3, 0.02) }, { t: 27.5, face: F("O", "smile", [0, 0.6], 0, 0.08), handR: [0.5, 1.0, 0.3] }, { t: 29.4, ...UP, face: F("O", "o", [0.4, 0.5], -0.1, 0.1) },
  { t: T.grow, k: 1.3, handR: [0.86, 1.1, 0.1], handL: [-0.86, 1.1, 0.1], feet: { width: 0.42 }, face: F("arc", "laugh", [0, 0], 0, 0.12) }, { t: 32.0, ...UP, face: F("line", "grin", [0, 0], 0.2, 0.04) } ]) },
  fix: (p, t) => { const T0 = t + START[1], s = grow(T0), q = HE[i], y = BIG.neck[1] + (0.72 * 2 * BIG.R) * s + bob2(T0); return by(legs(p, T0 + i, 0, 0), [q[0] * s * 1.05, y + q[1] * s - 0.72 + 0.07 * Math.sin(T0 * 1.7 + i * 1.9), q[2] * s]); } });
/** the fat men of the air: many below, who shove, and ever fewer above. a = angle round the balloon, h = height, d = distance */
const FAT: { a: number; h: number; d: number }[] = [{ a: -0.95, h: 0, d: 1.75 }, { a: 0.95, h: -0.1, d: 1.75 }, { a: -2.0, h: 0.15, d: 1.7 }, { a: 2.0, h: 0.1, d: 1.75 }, { a: -0.5, h: -1.5, d: 2.3 }, { a: 0.62, h: -1.65, d: 2.2 }, { a: -0.8, h: 7.0, d: 2.4 }, { a: 0.8, h: 9.2, d: 2.4 }, { a: 0.95, h: 18.6, d: 2.5 }];
const footOf = (q: (typeof FAT)[number]): V3 => [Math.sin(q.a) * q.d, BIG.neck[1] - 0.55 + q.h, Math.cos(q.a) * q.d - 0.1];
const airman = (i: number): Shot["actors"][number] => { const q = FAT[i], low = i < 6, side = q.a > 0 ? -1 : 1; return { style: AIR, script: { seed: 40 + i, keys: keys(1, low ? [
  { t: 0, at: D(footOf(q)[0], footOf(q)[2]), turn: side * 0.5, hip: 1.0, handR: [0.35, 1.0, 0.45], handL: [-0.35, 1.0, 0.45], lean: [0, 0.08], face: F("lid", "frown", [side * 0.5, -0.4], 0.3, 0.02) },
  { t: 22.5, k: 1.3, hip: 0.96, face: F("line", "gnash", [0, -0.3], 0.4, 0.0, { sweat: 0.5 }) }, { t: 23.2, hip: 1.05 }, { t: 23.75, hip: 0.94 }, { t: T.lift, k: 2, hip: 1.15, handR: [0.35, 1.3, 0.4], handL: [-0.35, 1.3, 0.4], face: F("chevron", "gnash", [0, 0], 0.4, 0.02, { sweat: 0.7 }) }, { t: 25.0, hip: 1.02, handR: [0.35, 1.05, 0.45], handL: [-0.35, 1.05, 0.45] },
  { t: T.climb + 0.1, k: 1.2, hip: 1.17, lean: [0, -0.1], handR: [0.5, 0.9, 0.3], handL: [-0.4, 0.1, 0.1], face: F("O", "o", [side * 0.3, -1], -0.2, 0.1) } ] : [
  { t: 0, at: D(footOf(q)[0], footOf(q)[2]), turn: side * 0.6, ...REST, face: F("lid", "line", [side * 0.6, 0], 0, 0.03) }, { t: 29.3 + (i - 6) * 0.7, face: F("O", "o", [side * 0.7, -0.2], -0.1, 0.09), handR: [0.55, 1.2, 0.25] }, { t: 30.4 + (i - 6) * 0.5, handR: [0.7, 1.25, 0.2], face: F("lid", "wavy", [side * 0.5, -0.5], -0.3, 0.05) } ]) },
  fix: (p, t) => { const T0 = t + START[1]; return by(p, [0, footOf(q)[1] - rise2(T0) + 0.03 * Math.sin(T0 * 2 + i), 0]); } }; };
/** the gloves: balloon after balloon turns into a hand; they take turns to pull */
const gloved = (T0: number) => (i: number) => ease((T0 - T.hands - 0.017 * ((i * 11) % N)) / 0.2) * (1 - ease((T0 - 28.5) / 0.3)), heave = (T0: number) => (i: number) => 0.12 * Math.max(0, Math.sin((T0 - T.heave) * 7 + (i % 2) * PI)) * ease((T0 - T.heave + 0.3) / 0.3);
const ride2 = (T0: number): Ride => ({ p: [BELOW[0], BELOW[1] + 0.55 * ease((T0 - T.heave) / 0.9) + 0.06 * Math.abs(Math.sin((T0 - T.heave) * 7)) * ease((T0 - T.heave) / 0.3), BELOW[2]], roll: 0.05 * Math.sin(T0 * 2.2) + 0.03 * Math.sin(T0 * 7) * ease((T0 - T.heave) / 0.4), pitch: 0.03 * Math.sin(T0 * 1.7) });
const why: Shot = {
  len: len(1), set: "udara", look: () => OVER, focus: [0, -1, 0], r: 7, enter: 0.35,
  gate: { at: [GAUGE[0], GAUGE[1], GAUGE[2] + 0.07], near: 0.16, fly: 1.0, from: 0.35 },
  cam: [
    st(s2(21.4), [0.05, 0.12, 1.5], [0.0, 0.2, -0.4], 78), st(s2(22.1), [-0.3, -0.05, 1.42], [0.05, 0.25, -0.4], 76), st(s2(23.1), [2.4, -1.2, 6.4], [0, -0.95, 0], 60), st(s2(24.5), [-1.9, -3.4, 5.4], [0, -0.5, 0], 68),
    st(s2(25.55), [1.7, -7.4, 6.6], [0, -7.7, 0], 62), st(s2(27.1), [-1.6, -10.4, 4.6], [0, -8.4, 0], 70), st(s2(28.75), [0.9, 0.5, 7.4], [0, -0.4, 0], 62), st(s2(30.2), [-2.2, 1.5, 7.2], [0, 0.0, 0], 62), st(s2(31.2), [1.3, -0.9, 7.2], [0, 0.1, 0], 64),
    st(s2(32.45), [0.4, -3.2, 2.6], [GAUGE[0], GAUGE[1] + 0.12, 0], 50), st(s2(33.4), [0.2, -3.35, 1.9], GAUGE, 46),
  ],
  actors: [...HE.map((_, i) => helium(i)), ...FAT.map((_, i) => airman(i)),
    { style: LARRY, script: { seed: 3, keys: keys(1, [{ t: 0, at: [0, 0], turn: 0, hip: 0.88, ...ARMS, face: F("O", "o", [0, -1], -0.2, 0.12) }, { t: 26.5, face: F("ring", "grin", [0, -0.9], -0.3, 0.13), lean: [0, -0.1] }, { t: 27.3, ...UP, face: F("arc", "laugh", [0, 0], 0, 0.1) }]) }, fix: (p, t) => ({ ...aboard(legs(p, t + START[1], 1, 1, 0.12, SEAT_D), ride2(t + START[1])), fat: SHY }) }],
  build: (g, set) => {
    const ground = set.userData.ground as THREE.Group, big = glassBalloon(), gg = gauge(), a = cord("#f4ead6", 0.014), b = cord("#f4ead6", 0.014), below = rig(), seats = FAT.map((q) => { const f = footOf(q), c = new THREE.Group(); const m = toon({ color: "#ffffff", shade: "#b9b6e6" }); [[0, 0, 0.3], [0.26, 0.02, 0.2], [-0.27, 0.01, 0.22], [0.12, 0.03, 0.24], [-0.12, -0.02, 0.26]].forEach(([x, y, r], k) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); s.scale.y = 0.62; s.position.set(x, y - 0.17, 0.05 * Math.sin(k * 2)); s.userData.noInk = true; c.add(s); }); return Object.assign(c, { f }); });
    g.add(big, gg, a, b, below, ...seats); g.userData.gate = gg.dial;
    return (t) => {
      const T0 = t + START[1], s = grow(T0), y = bob2(T0), neck: V3 = [0, BIG.neck[1] + y, 0], tremble = 0.012 * Math.sin(T0 * 31) * ease((T0 - T.gauge + 0.3) / 0.3), hub: V3 = [tremble, GAUGE[1] + y * 0.6, 0];
      ground.position.y = -rise2(T0); set.userData.land.at(26 + rise2(T0) - 1.2);
      big.scale.setScalar(s); big.position.set(...neck); big.rotation.z = 0.02 * Math.sin(T0 * 1.3);
      gg.position.set(...hub); { const k = Math.max(0.001, 1 - ease((T0 - 32.78) / 0.14)); gg.getObjectByName("needle")!.scale.setScalar(k); gg.knob.scale.setScalar(k); /* the camera goes through here */ } gg.needle(0.86 + 0.03 * Math.sin(T0 * 9) + 0.1 * swing(T0 - T.lift, 9, 0.2));
      a.lay([neck, mix3(neck, [0, hub[1] + 0.52, 0], 0.5), [hub[0], hub[1] + 0.52, 0]]);
      const r = ride2(T0), top: V3 = new THREE.Vector3(0, 5.2, 0).applyMatrix4(rideM(r)).toArray();
      b.lay([[hub[0], hub[1] - 0.52, 0], mix3([0, hub[1] - 0.52, 0], top, 0.5), top]);
      below.play(r, T0, { hands: gloved(T0), pull: heave(T0) });
      seats.forEach((c, i) => c.position.set(c.f[0], c.f[1] - rise2(T0) + 0.03 * Math.sin(T0 * 2 + i), c.f[2]));
    };
  },
};

// ---------- 3 · five kilometres up ----------
const s3 = on(2), /** how far the clouds have come up while the chair sinks (m) */ sunk = (T0: number) => { const u = T0 - T.sink; return u <= 0 ? 0 : 4.6 * (u - 0.9 * (1 - Math.exp(-u / 0.9))); }, DECK = -18.8;
export const ride3 = (T0: number): Ride => ({ p: [0, 0.08 * Math.sin(T0 * 1.4) - 0.22 * swing(T0 - T.shot1 - 0.1, 6, 0.3) - 0.3 * swing(T0 - T.shot2 - 0.1, 6, 0.3), 0], roll: 0.045 * Math.sin(T0 * 1.2) + 0.07 * swing(T0 - T.shot1 - 0.1, 5, 0.25) - 0.08 * swing(T0 - T.shot2 - 0.1, 5, 0.25), pitch: 0.035 * Math.sin(T0 * 0.9) });
/** the airliner comes from behind on the right, flies along for the pilot's look, and goes */
const planeX = track([[33.4, 34], [34.6, 15], [35.6, 3.4], [36.6, 2.5], [38.4, 1.9], [39.6, -9], [41.2, -46]]), plane = (T0: number): V3 => [planeX(T0), 0.35 + 0.05 * Math.sin(T0 * 2.3), -7.2];
const /** when he lets go of the pistol, and how it falls */ gunAt = (T0: number, hand: V3, end: V3): V3 => { const u = (T0 - T.fall) / 0.48; return mix3(hand, end, 1).map((_, i) => (i === 1 ? mix(hand[1], end[1], u ** 1.25) + 0.12 * bump(u, 0, 0.3) : mix(hand[i], end[i], ease(u * 1.4)))) as V3; }, HOLE: V3 = [0.1, -5.2, 1.2];
const skyLarry: Script = { seed: 3, hits: [{ t: s3(T.shot1), dir: [-0.6, -0.2], k: 1.2 }, { t: s3(T.shot2), dir: [0.6, -0.2], k: 1.2 }], keys: keys(2, [
  { t: 0, at: [0, 0], turn: 0, hip: 0.88, ...ARMS, lean: [0, 0.05], face: F("O", "wavy", [0.3, 0.8], -0.35, 0.1), head: { tilt: 0.03 } }, { t: 34.5, lean: [0.14, 0.14], face: F("ring", "gnash", [-0.3, 1], -0.4, 0.12, { sweat: 0.6 }) }, { t: 35.5, lean: [0, 0], face: F("O", "o", [0.9, 0], -0.1, 0.1), head: { turn: 0.4 } },
  { t: 36.6, handR: [0.3, 0.95, 0.42], elbowR: [1, -0.4, 0.1], face: F("arc", "smile", [0, 0], 0, 0.07), head: { turn: 0 } }, { t: 37.5, handL: [-0.66, 1.3, 0.2], elbowL: [-1, -0.2, 0] }, { t: 37.8, handL: [-0.8, 1.26, 0.2] }, { t: 38.1, handL: [-0.62, 1.34, 0.2] }, { t: 38.4, handL: [-0.8, 1.26, 0.2] },
  { t: T.bite - 0.3, k: 1.4, handR: [0.12, 1.24, 0.42], face: F("arc", "laugh", [0, 0], 0, 0.07) }, { t: T.bite, k: 1.8, face: F("line", "grin", [0, 0], 0, 0.04, { cheeks: [0.5, 0.5] }), head: { dy: 0.03 } }, { t: 39.3, handR: [0.34, 0.85, 0.42], ...{ handL: [-0.54, 0.4, 0.42] as V3 }, face: F("dot", "smirk", [0.2, -0.3], 0, 0.05, { cheeks: [0.35, 0.2] }), head: { dy: 0 } },
  { t: 39.75, lean: [0, -0.16], ...ARMS, face: F("O", "line", [0, -1], -0.1, 0.1), head: { tilt: -0.06 } }, { t: 40.35, face: F("lid", "smirk", [0.1, -0.8], 0.25, 0.04) },
  { t: T.draw - 0.05, k: 1.6, lean: [0, 0.04], handR: [0.05, 0.86, 0.34], elbowR: [1, -0.1, 0.2], face: F("lid", "smirk", [0, 0.6], 0.3, 0.02), head: { tilt: 0.04 } }, { t: 41.0, k: 1.8, handR: [0.5, 1.12, 0.35], elbowR: [1, -0.4, 0], face: F("arc", "grin", [0, 0], 0, 0.07) },
  { t: 41.45, k: 1.5, lean: [0.03, -0.12], handR: [0.4, 1.56, 0.16], elbowR: [1, 0.1, 0], face: F("lid", "gnash", [-0.2, -0.9], 0.4, 0.0), head: { tilt: -0.1 } }, { t: T.shot1 + 0.03, k: 2.4, calm: true, handR: [0.56, 1.42, 0.12], face: F("chevron", "gnash", [0, 0], -0.2, 0.06) }, { t: 42.45, k: 1.4, handR: [0.24, 1.58, 0.18], face: F("O", "grin", [0.4, -0.9], 0.2, 0.05), head: { tilt: 0.1 } },
  { t: T.shot2 + 0.03, k: 2.4, calm: true, handR: [0.42, 1.44, 0.12], face: F("chevron", "gnash", [0, 0], -0.2, 0.06) }, { t: 43.65, k: 1.2, handR: [0.55, 1.05, 0.35], elbowR: [1, -0.4, 0], lean: [0, 0], face: F("arc", "grin", [0, 0], 0, 0.09), head: { tilt: 0 } }, { t: 44.5, face: F("lid", "smirk", [0.5, 0.2], 0, 0.07), handR: [0.62, 1.0, 0.35] }, { t: 45.0, handR: [0.5, 1.08, 0.38], head: { tilt: 0.05 } },
  { t: T.slip, k: 2.2, handR: [0.62, 1.2, 0.35], handL: [-0.1, 0.95, 0.5], elbowL: [-1, -0.5, 0.1], face: F("ring", "o", [-0.3, 0.2], -0.3, 0.13), lean: [0.08, 0.1] }, { t: 45.72, k: 2.4, handR: [0.2, 0.95, 0.55], handL: [-0.3, 1.2, 0.45] }, { t: 45.88, k: 2.4, handR: [0.55, 1.15, 0.45], handL: [0.05, 0.95, 0.55] },
  { t: T.fall + 0.02, k: 2, handR: [0.62, 0.3, 0.75], handL: [0.1, 0.4, 0.8], elbowR: [1, -0.2, 0], lean: [0.12, 0.34], face: F("ring", "laugh", [-0.2, 1], -0.5, 0.15, { sweat: 0.8 }) } ]) };
const flyer: Script = { seed: 60, words: says(T.says, 38.4, 2), keys: keys(2, [
  { t: 0, at: [0, 0], turn: -PI / 2, hip: 0.86, feet: { width: 0.2 }, handR: [0.3, 0.62, 0.6], handL: [-0.3, 0.62, 0.6], face: F("lid", "line", [-0.5, 0], 0, 0.03) }, { t: 35.55, k: 1.2, head: { turn: 1.1, tilt: 0 }, face: F("lid", "smile", [0.2, 0], 0, 0.04) }, { t: 35.95, head: { turn: 0 }, face: F("dot", "line", [-0.4, 0], 0, 0.03) },
  { t: 36.28, k: 2.2, turn: -0.5, head: { turn: 0.2, dy: -0.03 }, face: F("ring", "o", [0.2, 0], -0.2, 0.16) }, { t: 36.62, k: 1.6, handR: [0.2, 0.8, 0.45], elbowR: [1, -0.4, 0], face: F("ring", "line", [0.2, 0], -0.1, 0.13), head: { dy: 0, tilt: 0.05 } }, { t: 37.75, turn: -0.35, head: { tilt: -0.05 }, face: F("lid", "line", [0.1, 0], 0, 0.09) }, { t: 38.5, face: F("lid", "wavy", [0, 0], -0.1, 0.06) } ]) };
const high: Shot = {
  len: len(2), set: "atas", look: () => HIGH, focus: [0, 1.4, -1.5], r: 9, enter: 0.3,
  hits: [{ t: s3(T.shot1), px: 14 }, { t: s3(T.shot2), px: 14 }],
  gate: { at: HOLE, face: [0, 1, 0], near: 0.3, fly: 1.45, from: 0.2 },
  cam: [
    st(s3(33.45), [0.9, 1.35, 3.1], [0, 1.4, 0], 66), st(s3(34.5), [3.6, 4.4, 5.6], [0.2, 1.7, -1.6], 74), st(s3(35.75), [2.9, 1.5, -4.2], [2.4, 1.32, -7.2], 56), st(s3(37.1), [2.15, 1.35, -4.9], [2.2, 1.36, -7.2], 46), st(s3(38.05), [0.6, 1.4, 3.4], [0.0, 1.3, -0.3], 52),
    st(s3(40.15), [-1.3, 0.9, 5.0], [0, 3.2, 0], 74), st(s3(41.15), [0.6, 1.3, 2.5], [0, 1.25, 0], 56), st(s3(42.0), [-1.5, 0.75, 3.9], [0, 2.9, 0], 78), st(s3(43.1), [1.6, 1.1, 4.3], [-0.1, 2.9, 0], 76), st(s3(44.55), [1.9, 3.9, 5.2], [0, 1.6, 0], 72), st(s3(45.35), [-0.25, 2.7, 2.0], [0.0, 0.1, 0.6], 68),
  ],
  actors: [
    { style: LARRY, script: skyLarry, fix: (p, t) => { const T0 = t + START[2]; return { ...aboard(legs(p, T0, 1, 1, 0.12, SEAT_D), ride3(T0)), fat: SHY - 0.26 * ease((T0 - 36.7) / 0.2) - 0.24 * ease((T0 - 40.8) / 0.2) }; } },
    { style: PILOT, script: flyer, fix: (p, t) => { const q = plane(t + START[2]); return by(legs(p, t, 0, 1), [q[0] + 0.22, q[1], q[2]]); } },
  ],
  build: (g, set) => {
    const ground = set.userData.ground as THREE.Group, chair = rig(POPS), jet = model("airliner", { px: 3, line: 1.4, angle: 35 }), mic = model("microphone", { px: 2.2, line: 1, angle: 50 }), bread = model("sandwich", { px: 2.4, line: 1.1, angle: 40 }), gun = sideways("air_pistol"), puff1 = flash({ R: 0.34, color: "#ffd98a" }), puff2 = flash({ R: 0.34, color: "#ffd98a" }), hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40).rotateX(-PI / 2), toon({ color: "#ffffff", opacity: 0 }));
    hole.position.set(...HOLE); hole.userData.noInk = true; hole.castShadow = false; g.userData.gate = hole;
    const wool = toon({ color: "#ffffff", shade: "#b9b6e6" }); for (let i = 0; i < 26; i++) { const a = i * 2.4, b = new THREE.Mesh(new THREE.SphereGeometry(0.2 + 0.07 * Math.sin(i * 3.3), 24, 16), wool); b.position.set(HOLE[0] + Math.cos(a) * (0.8 + 0.09 * (i % 4)), HOLE[1] - 0.02 * (i % 3), HOLE[2] + Math.sin(a) * (0.8 + 0.09 * (i % 4))); b.scale.y = 0.6; b.userData.noInk = true; b.castShadow = false; g.add(b); }
    g.add(chair, jet, mic, bread, gun, puff1, puff2, hole);
    return (t, [p, q], cam) => {
      const T0 = t + START[2], r = ride3(T0), pl = plane(T0);
      ground.position.y = DECK + sunk(T0); set.userData.land.at(-DECK - sunk(T0) - 1.2);
      chair.play(r, T0, { hands: (i) => (i % 3 ? 0 : 1) * 0 + ease((T0 - T.less - 0.008 * ((i * 11) % N)) / 0.14) * (1 - ease((T0 - 40.85 - 0.004 * i) / 0.14)), pull: (i) => 0.08 * Math.max(0, Math.sin((T0 - T.less) * 9 + (i % 2) * PI)) * bump(T0, T.less, 41), burst: [T.shot1 + 0.05, T.shot2 + 0.05] });
      jet.traverse((o) => { o.castShadow = false; }); jet.visible = T0 < 41; jet.position.set(...pl); jet.rotation.set(0.03 * Math.sin(T0 * 1.3), 0, 0);
      mic.visible = jet.visible; hold(mic, q.handR, cam, [0, 0], 0.25, 0.06);
      const eats = T0 > 36.7 && T0 < 39.85; bread.visible = eats; if (eats) { hold(bread, p.handR, cam, [0, 0.0], 0, 0.06); bread.rotateX(PI / 2 - 0.35); bread.scale.setScalar(ease((T0 - 36.7) / 0.18) * (T0 > T.bite ? 0.82 : 1) * (1 - ease((T0 - 39.65) / 0.2))); }
      // the pistol: out of the collar, two shots, out of the hands
      const has = T0 > T.draw + 0.1; gun.visible = has;
      const kickUp = 0.5 * (swing(T0 - T.shot1, 14, 0.4) + swing(T0 - T.shot2, 14, 0.4)), aim = mix(1.75, 2.1, ease((T0 - 42.3) / 0.3)) + kickUp /* always up and away from his face */;
      if (has && T0 < T.slip) { hold(gun, p.handR, cam, [0, 0], aim, 0.07); gun.scale.setScalar(1.35 * ease((T0 - T.draw - 0.1) / 0.18)); }
      else if (has) { // it jumps from hand to hand, then it is gone
        const j = (T0 - T.slip) / 0.16, a = m2(j < 1 || (j >= 2 && j < 3) ? p.handR : p.handL), b = m2(j < 1 || (j >= 2 && j < 3) ? p.handL : p.handR), f = j % 1, w: V3 = T0 < T.fall ? add(mix3(a, b, f), [0, 0.13 * Math.sin(PI * f), 0.08]) : gunAt(T0, add(mix3(m2(p.handR), m2(p.handL), 0.5), [0, 0.1, 0.25]), HOLE);
        gun.scale.setScalar(1.35); gun.position.lerpVectors(gun.position.clone().set(...w), new THREE.Vector3(...w), 1); gun.rotation.set(0.5 * (T0 - T.slip), 0.4, aim + (T0 - T.slip) * 11);
      }
      const muzzle = new THREE.Vector3(0.3, 0.07, 0).applyQuaternion(gun.quaternion).add(gun.position); [[puff1, T.shot1], [puff2, T.shot2]].forEach(([f, a]) => { (f as THREE.Object3D).position.copy(muzzle); (f as typeof puff1).at(T0 - (a as number)); });
    };
  },
};

// ---------- 4 · the street at sunset ----------
const s4 = on(3), /** the seat's floor over the street */ fallH = track([[46.9, 37], [48.2, 22.5], [49.2, 14], [50.1, 8.2], [50.8, 3.6], [51.3, 1.25], [51.55, FLOOR - 0.25], [51.85, FLOOR + 0.16], [52.15, FLOOR]]), live = (T0: number) => (T0 > T.spark && T0 < T.dark ? 1 : 0);
export const ride4 = (T0: number): Ride => ({ p: [0, 0, 0], ry: PI / 2, roll: 0.05 * Math.sin(T0 * 2.4) * (T0 < T.catch ? 1.4 : 0.4) + 0.2 * swing(T0 - T.catch, 4.4, 0.16) + live(T0) * 0.02 * Math.sin(T0 * 55), pitch: 0.06 * Math.sin(T0 * 1.9) * (T0 < T.catch ? 1 : 0.3) - 0.24 * swing(T0 - T.catch - 0.05, 4.2, 0.2), pivot: T0 < T.catch ? 3 : 3.1 });
/** he hops down: a forward step off the seat, then he stands on the street */
const hop = (T0: number) => { const u = clamp((T0 - T.hop) / 0.36); return -FLOOR * u * u + 0.22 * Math.sin(PI * Math.min(1, u * 1.15)) * (u < 0.87 ? 1 : 0); }, down = (T0: number) => ease((T0 - T.hop + 0.05) / 0.12);
const CUFFED = { handR: [0.28, 0.6, 0.45] as V3, handL: [-0.28, 0.6, 0.45] as V3, elbowR: [1, -0.5, 0] as V3, elbowL: [-1, -0.5, 0] as V3 };
const townLarry: Script = { seed: 3, words: says(T.answer, 62.2, 3), keys: keys(3, [
  { t: 0, at: [0, 0], turn: 0, hip: 0.86, ...ARMS, lean: [0, 0.18], face: F("ring", "laugh", [0, 0.9], -0.5, 0.15, { sweat: 0.9 }) }, { t: 47.7, lean: [0.05, 0.1], face: F("ring", "gnash", [0.2, 0.8], -0.5, 0.13, { sweat: 0.9 }), head: { tilt: 0.06 } },
  { t: 48.3, k: 1.8, lean: [0.2, 0.05], handR: [0.72, 0.1, 0.25], elbowR: [1, -0.2, -0.2], face: F("O", "gnash", [-0.8, 0.8], -0.3, 0.08, { sweat: 0.7 }) }, { t: T.pour1 - 0.1, k: 1.7, lean: [0.1, 0], handR: [0.84, 0.78, 0.3], elbowR: [1, 0, 0], face: F("chevron", "gnash", [0, 0], 0.3, 0.02) },
  { t: 48.98, k: 1.8, lean: [-0.2, 0.05], handL: [-0.72, 0.1, 0.25], elbowL: [-1, -0.2, -0.2], face: F("O", "gnash", [0.8, 0.8], -0.3, 0.08, { sweat: 0.7 }) }, { t: T.pour2 - 0.1, k: 1.7, lean: [-0.08, 0], handL: [-0.84, 0.78, 0.3], elbowL: [-1, 0, 0], face: F("chevron", "gnash", [0, 0], 0.3, 0.02) },
  { t: 50.35, k: 1.4, ...ARMS, lean: [0, -0.05], face: F("O", "smile", [0, 0.8], 0, 0.09), head: { tilt: 0 } }, { t: 50.95, k: 2, face: F("ring", "o", [0, -0.6], -0.3, 0.15) }, { t: T.catch + 0.05, k: 2.2, calm: true, hip: 0.78, lean: [0, 0.22], face: F("chevron", "gnash", [0, 0], -0.4, 0.05), head: { dy: 0.04 } }, { t: 51.75, hip: 0.88, lean: [0, -0.05], face: F("O", "o", [0.3, -0.8], -0.2, 0.12), head: { dy: 0 } },
  { t: T.spark, k: 2, handR: [0.62, 1.1, 0.2], handL: [-0.62, 1.1, 0.2], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("ring", "gnash", [0, -0.6], -0.4, 0.15, { sweat: 0.8 }), lean: [0, 0.05] }, { t: T.dark + 0.1, k: 1.4, ...LAP, face: F("O", "o", [-0.7, 0], -0.2, 0.12) }, { t: 53.85, face: F("O", "wavy", [0.7, 0], -0.3, 0.1) },
  { t: T.hop - 0.2, k: 1.7, hip: 0.82, lean: [0, 0.25], ...ARMS, face: F("dot", "line", [0, 0.8], 0, 0.05) }, { t: T.hop, k: 1.9, at: D(0, 0.95), stepT: 0.36, run: true, hip: 1.17, handR: [0.7, 1.0, 0.1], handL: [-0.7, 1.0, 0.1] }, { t: T.hop + 0.36, k: 2.2, calm: true, hip: 0.86, lean: [0, 0.2], face: F("line", "gnash", [0, 0], 0.1, 0.03) },
  { t: T.safe - 0.1, k: 1.6, hip: 1.17, lean: [0, 0.05], handR: [0.18, 0.86, 0.36], handL: [-0.18, 0.86, 0.36], face: F("O", "o", [0, 0.9], -0.1, 0.09) }, { t: 55.02, k: 1.8, handR: [0.24, 0.4, 0.38], handL: [-0.24, 0.4, 0.38] }, { t: 55.25, k: 1.5, ...UP, lean: [0, -0.12], face: F("arc", "laugh", [0, 0], 0, 0.12) },
  { t: 55.95, k: 1.6, head: { turn: -0.3 }, face: F("O", "smile", [-0.8, 0], -0.1, 0.08) }, { t: 56.2, k: 1.8, ...CUFFED, lean: [0, 0], head: { turn: 0 }, face: F("O", "line", [-0.3, 0.9], -0.2, 0.08) }, { t: T.cuff + 0.04, k: 1.6, face: F("O", "wavy", [0, 0.9], -0.4, 0.1), head: { dy: 0.02 } },
  { t: 57.3, k: 1.2, face: F("lid", "line", [0, 0], 0, 0.05), head: { dy: 0, tilt: 0.03 } }, { t: 57.7, k: 1.6, face: F("arc", "grin", [0, 0], 0, 0.1), head: { tilt: 0.09 } }, { t: 58.6, face: F("dot", "line", [0.7, 0], 0, 0.04), head: { turn: 0.2, tilt: 0 } }, { t: 59.6, face: F("lid", "line", [0.5, -0.6], 0, 0.05), head: { tilt: 0.06 } },
  { t: T.answer - 0.2, k: 1.4, turn: 0.1, face: F("lid", "line", [0, 0], 0.1, 0.03), head: { turn: 0, tilt: 0 } }, { t: 61.3, handR: [0.3, 0.8, 0.45], handL: [-0.26, 0.8, 0.45], head: { tilt: 0.07 } }, { t: 61.95, face: F("lid", "smirk", [0, 0], 0, 0.09), handR: [0.28, 0.6, 0.45], handL: [-0.28, 0.6, 0.45], head: { tilt: -0.05 } }, { t: 62.4, face: F("arc", "grin", [0, 0], 0, 0.09) } ]) };
/** people of the street: in metres of the street (x along it, z across), feet on it */
const onStreet = (p: Pose3, t: number) => by(p, [0, -fallH(t + START[3]), 0]);
const cop: Script = { seed: 70, keys: keys(3, [ { t: 0, at: D(-3.4, -2.3), turn: PI / 2, ...REST, face: F("lid", "frown", [0.5, 0], 0.3, 0.02) }, { t: 54.75, at: D(0.72, -0.72), stepT: 0.25, run: true }, { t: 56.05, k: 1.6, turn: PI / 2 - 0.35, handLAt: d2([1.3, 0.62, -0.12]), handRAt: null, handR: [0.3, 0.7, 0.4], face: F("lid", "frown", [0.4, 0.5], 0.4, 0.0) }, { t: T.cuff + 0.25, k: 1.2, handLAt: null, handL: [-0.45, 0.42, 0.1], handR: [0.45, 0.42, 0.1], face: F("lid", "smirk", [0.2, 0], 0.2, 0.03), lean: [0, -0.06] },
  { t: 57.6, face: F("lid", "grin", [0.1, 0], 0.1, 0.04), head: { tilt: -0.06 } }, { t: 61.4, face: F("lid", "line", [0.7, 0], 0, 0.06), head: { turn: -0.25, tilt: 0 } }, { t: 62.05, k: 1.5, handR: [0.12, 1.24, 0.34], elbowR: [1, -0.3, 0.1], face: F("line", "frown", [0, 0], -0.1, 0.02), head: { turn: 0, tilt: 0.12 } } ]) };
const reporter: Script = { seed: 71, keys: keys(3, [ { t: 0, at: D(-4.2, 2.6), turn: PI / 2, ...REST, face: F("O", "o", [0, -0.9], -0.1, 0.1) }, { t: 55.9, at: D(0.98, 0.78), stepT: 0.26, run: true, face: F("O", "smile", [0.3, 0], 0, 0.08) }, { t: 58.25, k: 1.3, turn: PI / 2 + 0.75, handRAt: null, face: F("O", "talk", [-0.4, 0], 0, 0.1) }, { t: T.mic - 0.25, k: 1.5, handRAt: d2([1.2, 0.98, 0.34]), lean: [0, 0.12], face: F("O", "o", [-0.6, 0], -0.1, 0.1) }, { t: 59.9, face: F("dot", "smile", [-0.6, 0], 0, 0.08) }, { t: 62.05, k: 1.6, face: F("arc", "laugh", [0, 0], 0, 0.1), lean: [0, -0.1] } ]) };
const snapper: Script = { seed: 72, keys: keys(3, [ { t: 0, at: D(-5.4, 1.4), turn: PI / 2, ...REST, face: F("ring", "o", [0, -0.9], -0.1, 0.12) }, { t: 54.9, at: D(2.55, 1.0), stepT: 0.25, run: true, face: F("O", "smile", [0.5, 0], 0, 0.08) }, { t: 57.15, k: 1.4, turn: -PI / 2 - 0.4, handR: [0.16, 1.04, 0.42], handL: [-0.16, 1.04, 0.42], elbowR: [1, -0.2, 0], elbowL: [-1, -0.2, 0], hip: 1.05 }, { t: 58.2, hip: 1.17, handR: [0.3, 0.7, 0.4], handL: [-0.3, 0.7, 0.4], face: F("arc", "grin", [0, 0], 0, 0.08) }, { t: 59.1, at: D(3.0, 2.3), stepT: 0.26 } ]) };
const walker = (i: number, x: number, z: number, x2: number, turn: number): Script => ({ seed: 80 + i, keys: keys(3, [ { t: 0, at: D(x, z), turn, ...REST, face: F("O", "o", [0.3, -0.9], -0.1, 0.1) }, { t: 51.4, k: 1.6, handR: [0.5, 1.2, 0.3], handL: [-0.4, 0.9, 0.3], face: F("ring", "o", [0.2, -0.7], -0.3, 0.14) }, { t: 53.6, k: 1.2, ...REST, face: F("O", "wavy", [0.4, 0], -0.2, 0.1) }, { t: 54.6 + 0.3 * i, at: D(x2, z), turn, stepT: 0.3 }, { t: 57.5, face: F("O", "smile", [0.4, 0], 0, 0.08) }, { t: 62.0, k: 1.4, face: F("arc", "laugh", [0, 0], 0, 0.1), lean: [0, -0.1] } ]) });
const END_RED = RED({ ...ride4(63.9), roll: 0, pitch: 0 });
const town: Shot = {
  len: len(3), set: "kota", look: (t) => (t + START[3] > 63.45 ? mixLook(DARK, { ...NOON, sun: [0.55, 0.72, -0.5] }, ease((t + START[3] - 63.45) / 0.4)) /* only the red skin is in the picture: it takes the light of the first frame */ : mixLook(EVENING, DARK, ease((t + START[3] - T.dark) / 0.35))), focus: [0.6, 0.4, 0], r: 9, enter: 0.6,
  hits: [{ t: s4(T.catch + 0.05), px: 26 }, { t: s4(T.spark), px: 10 }, { t: s4(T.dark), px: 16 }],
  cam: [
    st(s4(47.1), [3.9, 3.7, 0.9], [0, 0.9, 0], 80), st(s4(48.15), [2.3, 1.75, 0.7], [0, 1.05, 0], 62), st(s4(49.15), [3.0, 1.5, 1.7], [0, 0.55, 0.1], 70), st(s4(50.35), [3.5, 1.1, -1.7], [0, 0.5, -0.1], 72), st(s4(51.35), [5.6, 0.5, 1.7], [0, 2.1, 0], 76),
    st(s4(52.4), [2.9, 2.6, -1.25], [0, 2.9, 0], 66), st(s4(53.05), [7.4, 2.5, 0.5], [-4, 1.7, 0], 78), st(s4(54.15), [4.2, 0.45, 1.0], [0.7, 0.05, 0], 58), st(s4(56.25), [3.35, 0.2, 0.75], [1.0, -0.12, -0.1], 52), st(s4(57.25), [5.3, 0.75, 0.0], [1.1, 0.05, 0.2], 54),
    st(s4(59.0), [3.7, 0.35, -0.9], [1.0, 0.05, 0.15], 54), st(s4(60.75), [2.75, 0.3, 0.1], [0.98, 0.2, 0.02], 48), st(s4(61.7), [4.1, 0.5, 0.3], [0.8, 1.1, 0.05], 62), { ...st(s4(62.45), [3.6, 2.2, -0.3], [0.4, 2.4, -0.1], 64), via: true }, st(s4(63.3), [END_RED[0] + 0.82, END_RED[1] - 0.02, END_RED[2]], END_RED, 60),
  ],
  actors: [
    { style: LARRY, script: townLarry, fix: (p, t) => { const T0 = t + START[3], k = down(T0), q = legs(p, T0, 1, 1 - k, T0 < T.catch ? 0.3 : 0.12, SEAT_D), r = ride4(T0), a = aboard(q, r); return k <= 0 ? a : by(k >= 1 ? aboard(q, { p: [0, 0, 0], ry: PI / 2 }) : aboard(q, { ...r, roll: (r.roll ?? 0) * (1 - k), pitch: (r.pitch ?? 0) * (1 - k) }), [0, hop(T0), 0]); } },
    { style: CAST.guard, script: cop, fix: onStreet }, { style: REPORTER, script: reporter, fix: onStreet }, { style: CAST.photographer, script: snapper, fix: onStreet }, { style: CAST.boy, script: walker(0, -4.6, -2.9, -1.6, PI / 2), fix: onStreet }, { style: CAST.clerk, script: walker(1, -6.4, 3.3, -1.9, PI / 2), fix: onStreet },
  ],
  build: (g, set) => {
    const u = set.userData as { ground: THREE.Group; car: THREE.Object3D; bar: THREE.Object3D; power: (a: number) => void }, chair = rig(POPS), wire = cord("#2c2230", 0.02), spit = Array.from({ length: 7 }, (_, i) => sparks({ n: 34, v: 3.4, dir: [0.6 * Math.sin(i * 2), 0.6, 0.5 * Math.cos(i * 3)], seed: 30 + i, life: 0.8, color: i % 2 ? "#fff2b0" : "#8fd0ff" })), zap = Array.from({ length: 6 }, (_, i) => flash({ R: 1.1 + 0.3 * (i % 2), color: i % 2 ? "#ffe08a" : "#86c8ff" })), boom = flash({ R: 3.2, color: "#ffd080" }), waterR = pour("#8fd4f2"), waterL = pour("#8fd4f2"), jugR = model("water_jug", { px: 2.6, line: 1.1, angle: 50 }), jugL = model("water_jug", { px: 2.6, line: 1.1, angle: 50 }), cuffs = model("handcuffs", { px: 2.2, line: 1, angle: 50 }), mic = model("microphone", { px: 2.4, line: 1, angle: 50 }), cam1 = model("photo_camera", { px: 2.4, line: 1.1, angle: 40 }), pop = flash({ R: 0.9, color: "#ffffff" }), redGlow = halo("#ff4030", 2.4, 0), blueGlow = halo("#3f7dff", 2.4, 0), beam = halo("#fff0c0", 1.6, 0), shade = [contact(0.95, 0, 0.36, 0.012, 0.34)];
    u.ground.add(...shade); u.ground.add(redGlow, blueGlow, beam);
    g.add(chair, wire, ...spit, ...zap, boom, waterR, waterL, jugR, jugL, cuffs, mic, cam1, pop);
    return (t, [p, , rep, ph], cam) => {
      const T0 = t + START[3], H = fallH(T0), r = ride4(T0), M = rideM(r), at = (q: V3): V3 => new THREE.Vector3(...q).applyMatrix4(M).toArray();
      u.ground.position.y = -H;
      const load = settle(T0 - T.catch, 9, 0.25) * clamp((T0 - T.catch + 0.1) / 0.1), y0 = W + 0.24 - H, sag = 0.12 + 0.12 * load; wire.lay([[0, y0, -4.4], [0, y0 - sag * 0.62, -2.2], [0.03, y0 - sag, 0], [0, y0 - sag * 0.62, 2.2], [0, y0, 4.4]]);
      chair.play(r, T0, { burst: [0, 0], pull: (i) => 0.05 * live(T0) * Math.sin(T0 * 60 + i) + (T0 < T.catch ? 0.12 : 0.1 * swing(T0 - T.catch, 8, 0.2)) });
      // two of the hanging jugs come up in his hands, empty themselves and hang again
      ([[jugR, waterR, 1, T.pour1, p.handR], [jugL, waterL, 6, T.pour2, p.handL]] as const).forEach(([j, w, n, a, h], s) => {
        const up = ease((T0 - a + 0.32) / 0.2) * (1 - ease((T0 - 50.35) / 0.25)), tip = ease((T0 - a + 0.05) / 0.2), own = chair.jugs[n]; own.visible = up <= 0 && T0 < 50; own.tie.visible = own.visible; j.visible = up > 0; if (!j.visible) { w.visible = false; return; }
        const hd = m2(h), sd = s ? -1 : 1, home = at(own.home); j.position.set(...mix3(home, add(hd, [0.06, -0.1, 0]), up)); j.rotation.set(sd * 2.25 * tip * up, 0, 0);
        const mouth = new THREE.Vector3(0, 0.27, 0).applyQuaternion(j.quaternion).add(j.position), fl = T0 - a - 0.1; if (fl > 0 && fl < 1.35) w.from(mouth.toArray() as V3, [0.1, 1.2, sd * 1.0], mouth.y - 6, T0, { r: 0.055, head: fl, tail: Math.max(0, fl - 0.95) }); else w.visible = false;
      });
      spit.forEach((s, i) => { s.position.set(0.05, y0 - sag, 0.35 * Math.sin(i * 2.4)); s.at(T0 - T.spark - i * 0.19); }); zap.forEach((s, i) => { s.position.set(0.1, y0 - sag, 0.3 * Math.sin(i * 2.4)); s.at(T0 - T.spark - i * 0.22); }); boom.position.set(0, y0, -4.4); boom.at(T0 - T.dark);
      // the grid flickers before it dies
      const age = T0 - T.dark, flick = T0 > 52.4 && T0 < T.dark && Math.sin(T0 * 47) * Math.sin(T0 * 31) > 0.35; u.power(age > 0 ? age : flick ? 99 : -1);
      // the police car
      const x = track([[53.2, -46], [54.9, -7.5], [55.5, -4.6]])(T0); u.car.position.set(x, 0, -1.7); drive(u.car, (x + 46) / 0.55); const blink = Math.floor(T0 * 5) % 2, siren = T0 > 53.2 ? 1 : 0; [redGlow, blueGlow].forEach((h, i) => { h.position.set(x + 0.15, 0.98, -1.7 + (i ? -0.16 : 0.16)); ((h.material as THREE.ShaderMaterial).uniforms.uA.value as number) = siren * (blink === i ? 1.1 : 0.1); }); beam.position.set(x + 1.4, 0.42, -1.7); (beam.material as THREE.ShaderMaterial).uniforms.uA.value = siren * 0.5;
      cuffs.visible = T0 > T.cuff - 0.25; if (cuffs.visible) { const mid = new THREE.Vector3(...m2(p.handR)).add(new THREE.Vector3(...m2(p.handL))).multiplyScalar(0.5), k = ease((T0 - T.cuff + 0.25) / 0.22); hold(cuffs, d2(mid.toArray() as V3), cam, [0, 0.02 + 0.14 * (1 - k)], 0, 0.09); cuffs.rotateX(-0.5); cuffs.scale.setScalar(0.85); }
      hold(mic, rep.handR, cam, [0, 0.0], -0.15, 0.07); hold(cam1, mix3(ph.handR, ph.handL, 0.5), cam, [0, -0.05], 0, 0.1); cam1.rotation.set(0, T0 > 57 ? -PI / 2 : PI / 2, 0); pop.position.set(cam1.position.x - 0.1, cam1.position.y + 0.12, cam1.position.z); pop.at(T0 - T.flash);
      const street = -H + 0.9, hurry = live(T0) * (0.6 + 0.4 * Math.sin(T0 * 70));
      return [ ...(age < 0 && !flick ? [{ pos: [2, street + 2.4, -4.6] as V3, color: "#ffc873", strength: 0.5, reach: 6 }] : []), ...(hurry ? [{ pos: [0.3, y0 - 0.4, 0] as V3, color: "#bfe2ff", strength: 1.1 * hurry, reach: 5 }] : []), ...(siren ? [{ pos: [x + 2.2, street, -1.2] as V3, color: blink ? "#5a8cff" : "#ff5a48", strength: 0.55, reach: 8 }, { pos: [2.6, street + 0.4, 0.4] as V3, color: "#ffe2b0", strength: 0.55 * ease((T0 - 53.9) / 0.6), reach: 4.5 }] : []) ];
    };
  },
};

export const SHOTS = [yard, why, high, town] as Shot<"halaman" | "udara" | "atas" | "kota">[],
  film = toonFilm({ halaman, udara, atas, kota }, SHOTS, { hdri: false, look: "ink" }),
  { draw, drawShot } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await Promise.all([loadVehicles(url, ["pickup", "car"]), loadReal(url, ["dog"])]);
  await film.init(gl, url); // the paints first: the towns wear them
  await Promise.all([loadCity(url, "village"), loadCity(url, "town")]);
};
void lawnSet!;
