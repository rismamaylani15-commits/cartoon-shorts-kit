// Danau hilang · THE FILM: one flying take. A rig drills in a shallow lake; its bit goes through the roof of a salt mine and the lake runs out. Down through the hole in the water to the mine,
// up through the grown hole into the whirlpool, and on the shore until the lake is back, where the film begins again at the cork. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { NIGHT, mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { signTex } from "../../kit/toon/tex";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { smoke, splinters, steam } from "../../kit/toon/fx";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import { settle, swing, type Key, type Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { HATS } from "../../kit/drawn/hats";
import { cord } from "../kursi_balon/sets";
import { splash } from "../minyak_laut/sea";
import { DEEP, LAMPS, LIP, MINE, NOON, RIM, ROOF, STORMY, TREE, danau, ground, onCanal, rigSet, shore, tambang } from "./sets";
import { type Move, boil, lakeH, lakeWater, onWhirl, runningWater, type Lake } from "./water";
import WORDS from "./words_id.json";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], tri = (q: V3) => new THREE.Vector3(...q);

/** the same view, but its point of interest m times as far away: a long flight then goes at an even pace */
const far = (m: number, s: ReturnType<typeof st>) => ({ ...s, target: s.target.map((v, i) => s.pos[i] + (v - s.pos[i]) * m) as V3 });
/** where each place begins (s of the film), and the moments in it */
export const START = [0, 20.75, 37.5], END = 68.4,
  T = { gone: 1.62, back: 2.68, laugh: 5.1, stuck: 9.22, tilt: 12.78, flee: 14.02, jump: [14.5, 14.82, 15.12], sink: 15.35, under: 17.15,
    pierce: 23.86, pull: 24.95, jet: 26.0, splat: 26.62, melt: 28.35, cube: 30.36, sweet: 31.35, grow: [31.75, 32.4, 33.3, 33.62], run: 32.7, lift: 35.35, up: 36.7,
    plug: 40.42, out: 40.92, eat: 41.55, tie: 44.5, dash: 46.0, look: 47.4, tree: 48.05, dry: 51.0, fall: 51.75, night: 55.25, full: 57.0, scoop: 57.55, spit: 58.5, barge: 59.72, duck: 61.3, wave: 62.7, rod: 64.75, cast: 65.35, cork: 65.7, says: 66.78 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], on = (i: number) => (t: number) => t - START[i];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, UP = { handR: [0.62, 1.75, 0.2] as V3, handL: [-0.62, 1.75, 0.2] as V3, elbowR: [1, -0.4, 0] as V3, elbowL: [-1, -0.4, 0] as V3 };
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));
/** the same keys with the hands changed over */
const flip = (k: Key[]): Key[] => k.map((q) => { const x = (v?: V3 | null) => v && ([-v[0], v[1], v[2]] as V3), o: Key = { ...q, handR: x(q.handL) as V3, handL: x(q.handR) as V3, handRAt: q.handLAt, handLAt: q.handRAt, elbowR: x(q.elbowL) as V3, elbowL: x(q.elbowR) as V3 }; for (const n of Object.keys(o) as (keyof Key)[]) if (o[n] === undefined) delete o[n]; return o; });
/** the keys of an actor in seconds of the film */
const keys = (i: number, k: Key[]): Key[] => k.map((q) => ({ ...q, t: q.t - START[i] }));

// ---------- the people ----------
export const FISHER: DrawnStyle = { hats: [HATS.farmer], wear: { mustache: { kind: "walrus", color: "#8a8088" } }, body: { shape: "barrel", base: "#e2483a", layers: [{ t: "check", color: "#a82a2a" }, { t: "overalls", color: "#3f6fb4" }] } },
  DRILLER: DrawnStyle = { hats: [{ t: "knit", color: "#f0b52a" }], body: { shape: "slim", base: "#35a06a", layers: [{ t: "belt", color: "#2a2430", buckle: "#f0c23c" }] } };
const helmet = (base: string, more: Partial<DrawnStyle> = {}, o: { shape?: "bean" | "barrel" | "slim"; tee?: string } = {}): DrawnStyle => ({ hats: [{ t: "lamp" }], body: { shape: o.shape ?? "bean", base, layers: [{ t: "belt", color: "#3a2c38", buckle: "#f0c23c" }, { t: "collar", color: "#fff0dc", tee: o.tee ?? "#fff0dc" }] }, ...more });
const MINER_A = helmet("#f2852a"), MINER_B: DrawnStyle = { hats: [{ t: "lamp" }], wear: { mustache: { kind: "handlebar", color: "#4a3026" } }, body: { shape: "barrel", base: "#3a78c0", layers: [{ t: "suspenders", color: "#ffcf4a" }] } }, MINER_C = helmet("#c23c4a", { wear: { glasses: "round" } }), MINER_D = helmet("#6a9a3c", {}, { shape: "slim" }), MINER_E = helmet("#8a5cc4", {}, { shape: "barrel" }),
  CREW_B: DrawnStyle = { hats: [{ t: "knit", color: "#d8443a" }], body: { shape: "barrel", base: "#e9a13a", layers: [{ t: "suspenders", color: "#6a3a26" }] } }, CREW_C: DrawnStyle = { hats: [{ t: "hair", style: "tuft", color: "#8a4a22" }], body: { shape: "bean", base: "#4a8ad0", layers: [{ t: "belt", color: "#2a2430", buckle: "#f0c23c" }] } };

/** moves a whole pose by d (m) */
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m); return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
/** a pose in the metres of a thing that leans (roll about z, pitch about x), put where that thing is */
const carry = (p: Pose3, M: THREE.Matrix4, roll = 0, pitch = 0): Pose3 => {
  const f = (q: V3): V3 => tri(m2(q)).applyMatrix4(M).multiplyScalar(2).toArray(), dir = (q?: V3) => q && (tri(q).transformDirection(M).toArray() as V3);
  return { ...p, hips: f(p.hips), handR: f(p.handR), handL: f(p.handL), footR: { ...p.footR, p: f(p.footR.p) }, footL: { ...p.footL, p: f(p.footL.p) }, elbowPoleR: dir(p.elbowPoleR), elbowPoleL: dir(p.elbowPoleL), kneePoleR: dir(p.kneePoleR), kneePoleL: dir(p.kneePoleL), lean: [(p.lean?.[0] ?? 0) - roll, (p.lean?.[1] ?? 0) + pitch] };
};
const ship = (n: string, line = 1.1) => model(n, { px: 2.4, line, angle: 32 });
type Water = { water: ReturnType<typeof lakeWater>; run: ReturnType<typeof runningWater>; rush: ReturnType<typeof runningWater>; fall: ReturnType<typeof runningWater>; foam: ReturnType<typeof boil>; oak: THREE.Group };
const wet = (set: THREE.Group, s: Lake, t: number, falling = 0, move?: Move) => { const u = set.userData as Water; u.water.at(s, t, move); u.run.at(t); u.rush.at(t, falling); u.fall.at(t, falling); u.foam.at(t, ease((falling - 0.82) / 0.16) * clamp((s.level + DEEP) * -0.25 + 1.6)); };
/** lies on the water: its place, turned round its own axis by ry, tipped as the water is */
const afloat = (o: THREE.Object3D, s: Lake, x: number, z: number, ry: number, t: number, tip = 0, dy = -0.1, e = 1.5) => {
  const n = new THREE.Vector3(lakeH(s, x - e, z, t) - lakeH(s, x + e, z, t), 2 * e, lakeH(s, x, z - e, t) - lakeH(s, x, z + e, t)).normalize();
  o.position.set(x, lakeH(s, x, z, t) + dy, z); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, ry, 0, "YXZ")));
};
/** the cork from right above, in the direction the man throws: the first and the last picture of the film */
const corkCam = (c: V3, to: [number, number]): [V3, V3, number] => [[c[0] - to[0] * 0.42, c[1] + 0.95, c[2] - to[1] * 0.42], [c[0] + to[0] * 0.03, c[1], c[2] + to[1] * 0.03], 44];
const tackle = () => {
  const rod = model("fishing_rod", { px: 1.8, line: 0.8, angle: 50 }), line = cord("#f4f1ea", 0.004), cork = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), toon({ color: "#e8402c", spec: 0.6 })), cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 24, 10, 0, 7, 0, 1.25), toon({ color: "#fff6ea" })), rings = [0, 1].map(() => new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48).rotateX(-PI / 2), toon({ color: "#eaf7f6", opacity: 0.7 })));
  cork.add(cap); rod.scale.setScalar(0.8); rings.forEach((r) => { r.userData.noInk = r.userData.noAO = true; });
  const tip = () => { rod.updateMatrixWorld(true); return rod.localToWorld(new THREE.Vector3(0, 2.1, 0.2)); };
  /** the line from the tip of the rod to `end`, slack by `sag` */
  const lay = (end: V3, sag: number, t: number, wet = true) => { const a = tip().toArray() as V3, m = mix3(a, end, 0.55); line.lay([a, mix3(a, end, 0.28).map((v, i) => (i === 1 ? v - sag * 0.75 : v)) as V3, [m[0], m[1] - sag, m[2]], mix3(a, end, 0.8).map((v, i) => (i === 1 ? v - sag * 0.6 : v)) as V3, end]); cork.position.set(...end); rings.forEach((r, i) => { const u = (t * 0.55 + i * 0.5) % 1; r.visible = wet; r.position.set(end[0], end[1] - 0.005, end[2]); r.scale.setScalar(0.06 + 0.3 * u); (r.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.8 * (1 - u); }); };
  return { rod, line, cork, rings, tip, lay, all: [rod, line, cork, ...rings] };
};

// ---------- 1 · the lake, the rig ----------
/** morning: where the sun stands before the long wait, and again on the last day */
const MORN: Look = { ...NOON, sun: [0.58, 0.62, 0.52] };
/** the water runs away for a moment, as he will see it later, and comes back */
export const lake1 = (t: number): Lake => ({ level: t < T.gone || t > T.back + 0.6 ? 0 : t < T.back ? -(DEEP + 4) * clamp((t - T.gone) / 0.5) ** 1.7 : -(DEEP + 4) * (1 - ease((t - T.back) / 0.3)), whirl: 0.5 * ease((t - 18.5) / 1.7), spin: Math.max(0, t - T.under) * 2.4, mud: 0, wind: ease(t / 1.5) });
const BOAT: V3 = [2.2, 0, 20.5], BOAT_RY = PI + 0.95, K = 0.62;
/** a place in a boat that stands at p, turned by ry: x to its left, z towards the bow (m) */
const inBoat = (p: V3, ry: number, x: number, z: number): [number, number] => [p[0] + x * Math.cos(ry) + z * Math.sin(ry), p[2] - x * Math.sin(ry) + z * Math.cos(ry)];
const SEAT = inBoat(BOAT, BOAT_RY, 0, -0.66);
export const CORK: V3 = [SEAT[0] + 1.25, 0.03, SEAT[1] - 2.2], CAST: [number, number] = [1.25 / Math.hypot(1.25, 2.2), -2.2 / Math.hypot(1.25, 2.2)], STAKE: V3 = [SEAT[0] - 1.15, 0, SEAT[1] - 1.0];
/** the rig: roll as it leans, y as it goes down */
export const rig1 = (t: number) => {
  const jerk = 0.012 * swing(t - T.stuck, 22, 0.12) + 0.006 * swing(t - 9.95, 20, 0.15), lean = 0.13 * settle(t - T.tilt, 5, 0.42) + 0.03 * ease((t - 13.6) / 0.5), u = clamp((t - T.sink) / (T.under - T.sink));
  return { roll: jerk + lean + 0.42 * u ** 1.4, pitch: 0.02 * lean + 0.1 * u, y: -33 * u ** 1.9, shake: t < T.stuck ? 0.004 * Math.sin(t * 55) : 0 };
};
const rigM = (t: number) => { const r = rig1(t); return new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r.pitch, 0, r.roll)).setPosition(r.shake, r.y, 0); };
const DECK = 2.4, LEVER: V3 = [-0.95, DECK, 1.25], /** how the lever leans */ lever = (t: number) => (t < 8.2 ? 0.42 - 0.3 * ease((t - 0.55) / 0.35) + 0.12 * ease((t - 1.5) / 0.3) : 0.12 + 0.5 * swing(t - 9.6, 9, 0.18) - 0.35 * swing(t - 9.95, 10, 0.2) + 0.25 * ease((t - 10.2) / 0.4)),
  ball = (t: number): V3 => { const a = lever(t); return [LEVER[0] - Math.sin(a) * 0.82, LEVER[1] + 0.1 + Math.cos(a) * 0.82, LEVER[2]]; };
/** the barge that takes the crew */
const RAFT = (t: number): V3 => [1.7 + 13 * (1 - ease((t - 10.3) / 2.1)) + 15 * ease((t - 15.5) / 2.4), lake1(t).level + 0.05 * Math.sin(t * 1.4) - 0.12 * T.jump.reduce((q, a) => q + swing(t - a - 0.5, 8, 0.3), 0), 9.0 + 1.6 * ease((t - 15.6) / 3)], RAFT0: V3 = [1.7, 0, 9];
/** off the edge of the deck, through the air, onto the hatches of the barge */
const leap = (i: number, to: V3) => (p: Pose3, t: number): Pose3 => {
  const a = T.jump[i], u = clamp((t - a) / 0.5), r = rig1(t); if (t < a) return carry(by(p, [0, DECK, 0]), rigM(t), r.roll, r.pitch);
  const from = tri([EDGE[i][0], DECK, EDGE[i][1]]).applyMatrix4(rigM(a)).toArray() as V3, R = RAFT(t), land = add(to, R), q = mix3(from, land, u); q[1] += 1.5 * 4 * u * (1 - u);
  return by(p, [q[0] - EDGE[i][0], q[1], q[2] - EDGE[i][1]]);
};
const EDGE: [number, number][] = [[1.55, 4.35], [1.0, 4.35], [1.3, 4.35]], HATCH: V3[] = [[2.3, 1.79, -0.4], [0.9, 1.79, 0.3], [1.6, 1.79, 0.75]];
const flight = (i: number, t: number): Key[] => [
  { t: t, k: 1.6, at: EDGE[i].map((v) => v * 2) as [number, number], run: true, stepT: 0.13, turn: 0.4, handR: [0.6, 1.5, 0.2], handL: [-0.6, 1.5, 0.2], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], lean: [0, 0.2], hip: 1.1, face: F("ring", "gnash", [0.3, 0.2], -0.45, 0.13, { sweat: 0.7 }) },
  { t: T.jump[i], k: 2, hip: 1.1, ...UP, feet: { width: 0.36, stagger: 0.3 }, face: F("ring", "laugh", [0, 0.4], -0.5, 0.16, { sweat: 0.9 }), lean: [0, -0.1] }, { t: T.jump[i] + 0.5, k: 2, hip: 0.72, lean: [0, 0.3], handR: [0.7, 0.4, 0.3], handL: [-0.7, 0.4, 0.3], feet: { width: 0.2, stagger: 0 }, face: F("line", "gnash", [0, 0], 0.3, 0) }, { t: T.jump[i] + 0.95, hip: 1.15, lean: [0, 0], ...REST, face: F("ring", "o", [-0.7, -0.7], -0.4, 0.13) },
];
const driller: Script = { seed: 4, hits: [{ t: T.stuck, dir: [0.4, 0.2], k: 1.4 }], keys: [
  { t: 0, at: D(-1.62, 1.3), turn: 0.35, handRAt: d2(ball(0)), handL: [-0.5, 0.75, 0.2], elbowL: [-1, 0, -0.3], lean: [0.02, 0.05], face: F("lid", "smirk", [0.4, 0.2], 0.2, 0.04) },
  { t: 0.5, k: 1.7, lean: [-0.16, 0.12], hip: 1.08, face: F("line", "gnash", [0, 0], 0.35, 0.0) }, { t: 1.15, lean: [0, -0.04], hip: 1.17, face: F("arc", "grin", [0, 0], 0, 0.08) },
  { t: 1.95, k: 1.8, face: F("O", "line", [0.3, 0.9], -0.1, 0.09), lean: [0.1, 0.16], head: { tilt: 0.06 } }, { t: 2.3, k: 1.8, face: F("ring", "o", [0, 0.9], -0.45, 0.16), lean: [0, 0.05], hip: 1.0, handL: [-0.7, 1.2, 0.3], head: { tilt: 0 } },
  { t: 2.95, k: 1.4, hip: 1.17, lean: [0, -0.04], handL: [-0.72, 0.95, 0.35], elbowL: [-1, -0.8, 0], face: F("lid", "line", [0, 0], -0.15, 0.08), head: { tilt: 0.09 } }, { t: 3.5, handL: [-0.32, 1.18, 0.5], elbowL: [-1, -0.7, 0], face: F("shine", "grin", [0, 0], 0.1, 0.09), head: { tilt: -0.05 } },
  { t: 3.85, k: 1.7, handL: [-0.28, 1.26, 0.5] }, { t: 4.02, k: 1.7, handL: [-0.36, 1.18, 0.5] }, { t: 4.2, k: 1.7, handL: [-0.28, 1.26, 0.5] }, { t: 4.8, handL: [-0.5, 0.75, 0.2], face: F("lid", "smirk", [0.5, 0.2], 0.2, 0.04) },
  { t: T.stuck, k: 2.2, face: F("ring", "gnash", [0.7, 0.2], -0.4, 0.13), hip: 1.05 }, { t: 9.55, k: 1.8, handLAt: null, handL: [0.2, 0.9, 0.5], lean: [-0.3, -0.1], hip: 1.0, face: F("chevron", "gnash", [0, 0], 0.4, 0, { sweat: 0.5 }) }, { t: 9.92, k: 2, lean: [0.24, 0.1], hip: 0.95 },
  { t: 10.3, k: 1, handRAt: null, ...REST, lean: [0, 0.1], hip: 1.1, face: F("lid", "wavy", [0.6, 0.2], -0.2, 0.05) }, { t: 10.62, at: D(-1.0, 1.85), turn: 0.15, hip: 0.6, lean: [0, 0.24], handR: [0.1, 0.92, 0.42], elbowR: [1, -0.8, 0.2], handL: [-0.4, 0.45, 0.45], face: F("lid", "line", [0.5, 0.1], 0, 0.03), head: { tilt: -0.1 }, feet: { width: 0.3 } }, { t: 11.4, k: 0.7, face: F("line", "frown", [0, 0], -0.1, 0.03), head: { tilt: -0.17 }, lean: [0.05, 0.3] },
  { t: T.tilt + 0.1, k: 2, hip: 1.02, face: F("ring", "o", [0, 0], -0.4, 0.15), head: { tilt: 0.1 }, handR: [0.8, 0.7, 0.2], handL: [-0.8, 0.7, 0.2], lean: [0.12, 0], elbowR: [1, 0, 0], elbowL: [-1, 0, 0] }, { t: 13.35, k: 1.4, lean: [-0.05, 0.1], face: F("ring", "wavy", [0.6, -0.8], -0.45, 0.13, { sweat: 0.6 }) }, ...flight(2, T.flee) ] },
  crewB: Script = { seed: 7, hits: [{ t: T.stuck, dir: [-0.4, 0.2], k: 1 }], keys: [
    { t: 0, at: D(1.75, 0.55), turn: -0.5, ...REST, face: F("lid", "smile", [-0.6, 0.2], 0, 0.05) }, { t: 1.9, k: 1.8, ...UP, face: F("ring", "o", [0, 0.9], -0.45, 0.15) }, { t: 2.9, ...REST, face: F("lid", "line", [-0.6, 0], 0, 0.05) }, { t: 8.9, handR: [0.3, 1.2, 0.4], face: F("O", "o", [-0.7, 0.2], -0.2, 0.09) },
    { t: 10.5, at: D(1.0, 1.75), hip: 0.55, lean: [0, 0.3], handR: [0.3, 0.4, 0.4], handL: [-0.3, 0.4, 0.4], face: F("line", "line", [0, 0], 0, 0.02), head: { tilt: 0.16 }, feet: { width: 0.3 } }, { t: 11.3, k: 0.6, head: { tilt: 0.24 }, lean: [0, 0.38], face: F("line", "o", [0, 0], 0, 0.02) }, { t: T.tilt + 0.06, k: 2, hip: 1.05, lean: [0.1, 0], handR: [0.8, 0.8, 0.2], handL: [-0.8, 0.8, 0.2], face: F("ring", "o", [-0.4, -0.6], -0.4, 0.15), head: { tilt: 0 } }, ...flight(0, T.flee - 0.1) ] },
  crewC: Script = { seed: 11, keys: [
    { t: 0, at: D(2.9, -0.5), turn: -0.7, handR: [0.4, 0.8, 0.4], handL: [-0.4, 0.8, 0.4], face: F("dot", "line", [-0.5, 0.2]) }, { t: 1.95, k: 1.8, ...UP, face: F("ring", "o", [0, 0.9], -0.45, 0.15) }, { t: 2.9, ...REST, face: F("dot", "line", [-0.5, 0]) }, { t: 9.4, face: F("O", "wavy", [-0.7, 0], -0.3, 0.08) }, { t: 10.6, handL: [-0.15, 1.05, 0.45], elbowL: [-1, -0.6, 0], face: F("lid", "o", [0, -0.5], 0, 0.05), head: { tilt: -0.1 } }, { t: 11.3, handL: [-0.42, 0.05, 0.1], face: F("lid", "line", [-0.6, 0], 0, 0.03) },
    { t: T.tilt + 0.12, k: 2, lean: [0.14, 0], handR: [0.8, 0.8, 0.2], handL: [-0.8, 0.8, 0.2], face: F("ring", "gnash", [-0.4, -0.8], -0.4, 0.15), head: { tilt: 0 } }, ...flight(1, T.flee - 0.05) ] },
  angler: Script = { seed: 3, words: says(6.6, 8, 0), keys: flip([
    { t: 0, at: D(...SEAT), turn: 0.3, handR: [0.62, 0.95, 0.6], handL: [-0.42, 0.4, 0.2], elbowR: [1, -0.5, 0], face: F("lid", "smirk", [0.5, 0.3], 0.1, 0.05) }, { t: 4.6, face: F("lid", "smirk", [-0.6, -0.2], 0.15, 0.06), head: { tilt: 0.05 } },
    { t: T.laugh, k: 1.6, lean: [0, -0.22], hip: 1.17, handL: [-0.12, 0.5, 0.48], elbowL: [-1, -0.2, 0], face: F("arc", "laugh", [0, 0], 0, 0.1), head: { tilt: -0.08 } }, { t: 5.42, lean: [0, 0.14], hip: 1.08 }, { t: 5.74, lean: [0, -0.18], hip: 1.17 }, { t: 6.06, lean: [0, 0.1], hip: 1.1, head: { tilt: 0.06 } },
    { t: 6.4, k: 1.4, lean: [0, 0.04], hip: 1.17, handL: [-0.8, 1.45, 0.2], elbowL: [-1, -0.6, 0], face: F("lid", "grin", [-0.4, -0.2], 0.2, 0.07), head: { tilt: 0.08 } }, { t: 7.1, k: 1.5, handL: [-0.86, 1.65, 0.15], head: { tilt: -0.07 } }, { t: 7.95, lean: [0, -0.2], handL: [-0.12, 0.5, 0.48], face: F("arc", "laugh", [0, 0], 0, 0.1) }, { t: 8.3, lean: [0, 0.1] }, { t: 8.7, lean: [0, 0], handL: [-0.42, 0.4, 0.2], face: F("lid", "smirk", [-0.6, 0], 0.1, 0.05) },
    { t: 13.4, k: 1.6, face: F("O", "o", [-0.7, -0.4], -0.3, 0.12), head: { tilt: 0 } }, { t: 15.6, k: 1.7, lean: [0, -0.12], handL: [-0.66, 1.3, 0.25], elbowL: [-1, -0.6, 0], face: F("ring", "o", [-0.6, -0.5], -0.45, 0.16) }, { t: 16.7, face: F("ring", "wavy", [-0.6, 0.2], -0.45, 0.13, { sweat: 0.5 }) },
    { t: 17.65, k: 1.3, turn: -0.5, lean: [0.06, 0.05], handL: [-0.2, 1.12, 0.45], face: F("lid", "line", [-0.8, 0.1], 0.1, 0.04), head: { tilt: 0.1 } }, { t: 18.62, handL: [-0.9, 1.0, 0.25], elbowL: [-1, 0, 0], face: F("O", "line", [-0.8, 0.2], -0.1, 0.1), head: { tilt: -0.04 } }, { t: 19.3, face: F("dot", "wavy", [-0.2, -0.3], -0.3, 0.06) },
    { t: 19.85, k: 1.7, turn: 0, lean: [0, -0.08], handL: [-0.78, 0.98, 0.35], elbowL: [-1, -0.8, 0], face: F("O", "o", [0, 0], -0.25, 0.13), head: { tilt: 0.12 } } ]) };
const lakeDay: Shot<"danau" | "tambang"> = {
  len: len(0), set: "danau", look: (t) => mixLook(MORN, NOON, ease((t - 10.2) / 2)), focus: [1, 2, 10], r: 17,
  hits: [{ t: T.back + 0.25, px: 12 }, { t: T.stuck, px: 24 }, { t: T.tilt, px: 16 }, { t: T.under, px: 14 }],
  gate: { at: [0, -5.5, 0], face: [0.1, 0.8, 1], near: 1.2, fly: 1.45, from: 0.5 },
  cam: [
    st(0, ...corkCam(CORK, CAST)), st(1.05, [CORK[0] + 0.1, 1.7, CORK[2] + 1.1], [0.6, 5.2, 4], 78), st(2.27, [2.2, 5.0, 15.5], [0.2, -1.5, 2], 80), far(2.5, st(3.3, [-0.95, 3.65, 3.6], [-1.5, 3.4, 1.2], 52)),
    st(4.95, [3.9, 1.7, 23.0], [1.6, 2.0, 12], 62), st(6.4, [2.2, 1.55, 22.7], [2.65, 1.5, 20.8], 52), st(7.5, [SEAT[0] + 1.35, 1.75, SEAT[1] + 2.15], [SEAT[0] - 2.2, 3.6, SEAT[1] - 9], 82),
    far(4, st(8.65, [0.5, 3.7, 4.7], [-0.4, 3.15, 0.5], 62)), far(0.6, st(9.75, [-1.6, 3.8, 4.1], [-1.05, 3.35, 0.9], 58)), far(1.6, st(10.95, [0.35, 4.1, 6.5], [0.0, 3.2, 1.2], 58)),
    st(12.75, [6.5, 2.9, 15.5], [-0.4, 6.5, 2], 84), st(13.45, [0.5, 3.9, 6.9], [0.0, 3.4, 1.2], 62), st(14.55, [5.0, 3.6, 13.0], [1.4, 2.7, 6.2], 66),
    st(15.95, [SEAT[0] + 1.35, 1.75, SEAT[1] + 2.4], [SEAT[0] - 1.3, 4.4, SEAT[1] - 5], 88), st(17.95, [SEAT[0] - 0.45, 1.5, SEAT[1] + 2.0], [SEAT[0] - 0.55, 1.3, SEAT[1] - 0.6], 62), st(19.4, [SEAT[0] - 0.05, 1.7, SEAT[1] + 2.2], [SEAT[0] - 0.3, 1.45, SEAT[1] - 2], 60),
  ],
  actors: [
    { style: FISHER, script: angler, fix: (p, t) => by(p, [0, 0.44 + lakeH(lake1(t), BOAT[0], BOAT[2], t), 0]) },
    { style: DRILLER, script: driller, fix: leap(2, HATCH[2]) }, { style: CREW_B, script: crewB, fix: leap(0, HATCH[0]) }, { style: CREW_C, script: crewC, fix: leap(1, HATCH[1]) },
  ],
  build: (g, set) => {
    const boat = new THREE.Group().add(ship("speedboat")), rig = rigSet(), k = tackle(), raft = new THREE.Group().add(put(ship("barge"), [0, 0, 0], PI / 2)), others = ([["barge", -19, -6, 0.5], ["barge", 15, -24, -0.7], ["tugboat", 21, -10, -2.2], ["barge", -8, -27, 1.4]] as const).map(([n, x, z, ry]) => { const o = put(ship(n), [x, 0, z], ry); g.add(o); return { o, x, z }; }),
      arm = put(new THREE.Group(), [LEVER[0], LEVER[1] + 0.1, LEVER[2]]), stake = put(model("depth_stake", { px: 2.2, line: 1.1, angle: 40 }), STAKE, 0.32), plate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), toon({ map: signTex(["DALAM", "3 METER"], { w: 0.58, h: 0.36, back: "#f7f1e2", ink: "#b52f22", face: "roman" }).map })),
      foam = put(boil(4.6, 60, 6, 0.9), [0, -0.1, 0]), burst = put(splash({ at: [0, 0, 0], R: 5, n: 140, life: 2.0 }), [0, 0.2, 0]), end = put(splash({ at: [0, 0, 0], R: 4, n: 110, life: 1.7, seed: 3 }), [0, 0, 0]), hole = put(new THREE.Mesh(new THREE.CircleGeometry(2.4, 48).rotateX(-PI / 2), toon({ color: "#0d2c3a" })), [0, -3.0, 0]), dust = put(smoke({ R: 0.2, n: 8, life: 1.3, dir: [0, 1, 0.4], top: "#f2ede4", low: "#c9bfae" }), [0, DECK + 0.2, 0.3]), chips = put(splinters({ n: 26, v: 3, dir: [0, 1, 0.3], seed: 5, floor: 0, size: 0.06, colors: ["#8f98ad", "#c9a24a"] }), [0, DECK + 0.2, 0]);
    boat.scale.setScalar(K); arm.add(put(model("brake_lever", { px: 2.4, line: 1.1, angle: 40 }), [0, -0.1, 0], PI / 2)); rig.add(arm, dust, chips); plate.position.set(0, 1.62, 0.095); plate.userData.noInk = true; stake.add(plate); hole.userData.noInk = hole.userData.noAO = true;
    g.add(boat, rig, raft, ...k.all, stake, foam, burst, end, hole); g.userData.gate = hole;
    return (t, [p], cam) => {
      const L = lake1(t), r = rig1(t), oak = (set.userData as Water).oak; oak.visible = true; oak.position.set(TREE[0], TREE[1] - 0.1, TREE[2]); oak.rotation.set(0, 0, 0); oak.scale.setScalar(1);
      wet(set, L, t); rig.position.set(r.shake, r.y, 0); rig.rotation.set(r.pitch, 0, r.roll); rig.visible = t < T.under + 0.2;
      rig.userData.drill.rotation.y = t < T.stuck ? t * 9 : T.stuck * 9 + 0.12 * swing(t - T.stuck, 18, 0.12); arm.rotation.z = lever(t); dust.at(t - T.stuck); chips.at(t - T.stuck);
      afloat(boat, L, BOAT[0], BOAT[2], BOAT_RY, t, 0, 0); others.forEach(({ o, x, z }) => { o.position.y = lakeH(L, x, z, t); }); raft.position.set(...RAFT(t)); raft.rotation.z = 0.02 * Math.sin(t * 1.3);
      hold(k.rod, p.handL, cam, [0, 0], -0.55); k.lay([CORK[0], lakeH(L, CORK[0], CORK[2], t) + 0.03 + 0.015 * Math.sin(t * 3), CORK[2]], 0.18, t);
      foam.at(t, ease((t - T.sink - 0.1) / 0.5) * (1 - ease((t - 18.1) / 1.2))); burst.at(t - T.sink - 0.9); end.at(t - T.under + 0.15); hole.visible = t > 18.6; hole.scale.setScalar(ease((t - 18.6) / 0.9)); hole.position.y = lakeH(L, 2.1, 0, t);
    };
  },
};

// ---------- 2 · the salt mine ----------
const s2 = on(1), HOLE = (T0: number) => 0.27 + 0.16 * ease((T0 - T.melt) / 0.7) + 0.4 * settle(T0 - T.grow[0], 14, 0.6) + 0.45 * settle(T0 - T.grow[1], 14, 0.6) + 0.5 * settle(T0 - T.grow[2], 14, 0.6) + 0.55 * settle(T0 - T.grow[3], 14, 0.6), CAGE: V3 = [1.9, 0, -8.2], TABLE: V3 = [1.75, 0, 2.55], GLASS: V3 = [1.62, 0.56, 2.62], SHOVEL: V3[] = [[-3.0, 0, -1.6], [2.7, 0, -1.9]];
/** how high the lift is */
const cageY = (T0: number) => { const u = T0 - T.lift; return u <= 0 ? 0 : 1.9 * u * u * (u < 0.8 ? 1 : (1.6 * u - 0.64) / (u * u)) + 0.05 * swing(u, 14, 0.2); }, flood = (T0: number) => 0.3 * ease((T0 - 31.6) / 4);
const IN: [number, number][] = [[-0.62, 0.45], [0.62, 0.5], [0.0, 0.62], [-0.32, -0.35], [0.36, -0.3]];
/** to the lift, up with it, waving */
const saved = (i: number, t: number, step: number): Key[] => [
  { t: t - 0.35, k: 2, hip: 1.1, face: F("ring", "o", [0.2, -0.6], -0.45, 0.16), handR: [0.7, 1.3, 0.2], handL: [-0.7, 1.3, 0.2], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], handRAt: null, handLAt: null },
  { t, at: D(CAGE[0] + IN[i][0], CAGE[2] + IN[i][1]), run: true, stepT: step, turn: PI * 0.96, k: 1.5, lean: [0, 0.22], face: F("ring", "gnash", [0, -0.2], -0.45, 0.13, { sweat: 0.8 }), handR: [0.6, 1.4, 0.2], handL: [-0.6, 1.4, 0.2] },
  { t: 35.12 + 0.05 * i, k: 1.5, turn: 0.2 * Math.sin(i * 2), lean: [0, 0], hip: 1.17, ...(i % 2 ? { handR: [0.42, 0.6, 0.3] as V3, handL: [-0.42, 0.6, 0.3] as V3 } : UP), face: F("O", "o", [0, -0.6], -0.3, 0.1, { sweat: 0.6 }) }, { t: 35.75 + 0.08 * i, k: 1.3, ...(i === 1 || i === 3 ? { handR: [0.5, 1.2, 0.3] as V3, handL: [-0.42, 0.6, 0.3] as V3 } : UP), face: F("arc", i % 2 ? "grin" : "laugh", [0, 0], 0, 0.1), head: { tilt: 0.08 * Math.sin(i * 3) } },
];
const ride = (p: Pose3, t: number): Pose3 => { const T0 = t + START[1]; return by(p, [0, p.hips[2] / 2 < CAGE[2] + 1.05 ? Math.max(0.12, cageY(T0) + 0.12) : 0, 0]); };
const digger = (i: number, x: number, z: number, turn: number, run: number): Shot["actors"][number] => ({ style: [MINER_C, MINER_D][i], script: { seed: 31 + i, keys: keys(1, [
  { t: 20.75, at: D(x, z), turn, handR: [0.3, 0.75, 0.5], handL: [-0.12, 0.4, 0.55], lean: [0, 0.2], face: F("lid", "line", [0, 0.5], 0.2, 0.02) },
  ...[21.0, 21.75, 22.5].flatMap((a): Key[] => [{ t: a + 0.1 * i, k: 1.5, lean: [0, 0.42], hip: 1.0, handR: [0.3, 0.55, 0.55], handL: [-0.12, 0.2, 0.6] }, { t: a + 0.36 + 0.1 * i, k: 1.7, lean: [0.05, -0.05], hip: 1.17, handR: [0.4, 1.0, 0.45], handL: [-0.2, 0.75, 0.6] }]),
  { t: T.pierce + 0.05, k: 2, lean: [0, -0.12], face: F("ring", "o", [i ? -0.6 : 0.6, -0.9], -0.45, 0.16) }, { t: 25.4, face: F("O", "wavy", [i ? -0.5 : 0.5, -0.8], -0.3, 0.1) }, ...saved(3 + i, run, 0.16) ]) }, fix: ride });
const mine: Shot<"danau" | "tambang"> = {
  len: len(1), set: "tambang", look: () => MINE, focus: [0, 2, -1], r: 13, enter: 0.3,
  hits: [{ t: s2(T.pierce), px: 26 }, ...T.grow.map((t, i) => ({ t: s2(t), px: 12 + 4 * i }))],
  gate: { at: [0, ROOF + 1.4, 0], face: [0.04, -1, 0.06], near: 1.5, fly: 1.4, from: 0.35 },
  cam: [
    st(s2(20.75), [0.4, 7.6, 2.6], [-0.2, 1.0, -3.5], 80), st(s2(22.0), [0.45, 1.35, 7.6], [0.0, 3.2, -4], 84), st(s2(23.35), [0.45, 1.0, 5.0], [0.0, 5.0, 0.0], 80), far(1.6, st(s2(24.75), [-0.1, 1.5, 4.7], [-0.45, 1.9, 1.0], 72)),
    far(0.6, st(s2(25.8), [-0.45, 0.6, 2.75], [-0.45, 4.6, 0.55], 76)), far(4, st(s2(26.95), [0.75, 1.55, 3.3], [-0.55, 1.5, 1.0], 60)), far(2.5, st(s2(28.0), [0.8, 2.4, 4.4], [0.0, 8.8, 0.0], 58)), far(7, st(s2(29.4), [1.5, 1.05, 3.75], [1.66, 0.84, 2.3], 52)),
    st(s2(31.87), [-0.5, 1.2, 7.2], [0, 4.6, 0], 84), st(s2(33.0), [-3.3, 1.5, 6.4], [0.1, 2.4, -1], 76), { ...st(s2(33.75), [-3.95, 1.6, 1.2], [0.6, 1.7, -7], 74), via: true }, st(s2(34.3), [-3.3, 1.6, -3.1], [1.5, 1.6, CAGE[2]], 72), st(s2(35.6), [1.2, 1.4, -3.6], [1.9, 3.0, CAGE[2]], 74), st(s2(35.9), [0.9, 1.8, -3.0], [1.2, 7.4, -5.6], 82),
  ],
  actors: [
    { style: MINER_A, script: { seed: 5, keys: keys(1, [
      { t: 20.75, at: D(-1.05, 1.25), turn: 0.5, handL: [-0.3, 0.9, 0.5], handR: [0.3, 0.9, 0.5], face: F("arc", "smile", [0, 0.4], 0, 0.07) }, { t: 22.6, face: F("lid", "smile", [0.2, 0.7], 0, 0.06) }, { t: T.pierce + 0.02, k: 2, lean: [0, -0.16], hip: 1.05, face: F("ring", "o", [0.5, -0.9], -0.45, 0.16) },
      { t: 25.12, k: 1.3, lean: [0, -0.05], hip: 1.17, handL: [-0.35, 1.95, 0.35], elbowL: [-1, -0.2, 0], handR: [0.42, 0.3, 0.2], face: F("lid", "line", [0.3, -0.9], 0.1, 0.07), head: { tilt: 0.1 } }, { t: 25.75, face: F("lid", "smirk", [0.3, -0.9], 0.2, 0.08), head: { tilt: -0.05 } },
      { t: T.splat, k: 2.2, lean: [0, 0.14], hip: 0.98, face: F("line", "gnash", [0, 0], 0.2, 0.03) }, { t: 27.1, k: 1.3, hip: 1.17, lean: [0, 0], handL: [-0.35, 1.25, 0.5], face: F("lid", "wavy", [-0.4, 0.3], -0.3, 0.05, { sweat: 0.7 }) }, { t: 31.9, k: 1.6, face: F("ring", "o", [0.3, -0.9], -0.45, 0.16), handL: [-0.4, 0.9, 0.4] }, ...saved(0, T.run, 0.15) ]) }, fix: ride },
    { style: MINER_B, script: { seed: 9, keys: keys(1, [
      { t: 20.75, at: D(1.85, 1.95), turn: -0.15, hip: 0.66, handR: [0.4, 0.5, 0.4], handL: [-0.3, 0.55, 0.45], feet: { width: 0.3 }, face: F("lid", "smirk", [-0.3, 0.4], 0.1, 0.04) }, { t: T.pierce + 0.05, k: 2, hip: 0.72, lean: [0, -0.16], face: F("ring", "gnash", [-0.6, -0.9], -0.4, 0.15) }, { t: 26.8, face: F("arc", "laugh", [-0.3, 0], 0, 0.09), lean: [0, 0.05] }, { t: 28.6, k: 1.2, hip: 0.66, lean: [0, 0.12], face: F("lid", "smile", [-0.4, 0.8], 0, 0.06), handLAt: d2([GLASS[0], 0.98, GLASS[2]]) },
      { t: T.cube + 0.12, k: 1.6, handLAt: d2([GLASS[0] - 0.1, 1.06, GLASS[2] - 0.05]), face: F("O", "o", [-0.4, 0.9], -0.1, 0.1) }, { t: 30.5, handLAt: null, handL: [-0.3, 0.9, 0.4], face: F("arc", "smile", [0, 0], 0, 0.08), head: { tilt: 0.06 } }, { t: 31.8, k: 1.8, hip: 1.05, face: F("ring", "o", [-0.5, -0.9], -0.45, 0.16) }, ...saved(1, T.run + 0.06, 0.16) ]) }, fix: ride },
    { style: MINER_E, script: { seed: 15, keys: keys(1, [ { t: 20.75, at: D(-2.6, -4.9), turn: 0.9, handR: [0.4, 0.9, 0.4], handL: [-0.4, 0.9, 0.4], face: F("lid", "line", [0.4, 0.2], 0.1, 0.03) }, { t: 22.0, handR: [0.6, 1.4, 0.3] }, { t: 22.7, handR: [0.4, 0.7, 0.4] }, { t: T.pierce + 0.1, k: 2, ...UP, face: F("ring", "o", [0.6, -0.6], -0.45, 0.15) }, { t: 25.5, ...REST, face: F("O", "wavy", [0.6, -0.4], -0.3, 0.1) }, ...saved(2, T.run + 0.3, 0.2) ]) }, fix: ride },
    digger(0, SHOVEL[0][0] + 0.7, SHOVEL[0][2] + 0.35, -0.7, T.run + 0.12), digger(1, SHOVEL[1][0] - 0.7, SHOVEL[1][2] + 0.35, 0.7, T.run + 0.2),
  ],
  build: (g, set) => {
    const salt = toon({ color: "#f6f1f6", shade: "#8e90c4", coat: "cement", coatK: 0.7, relief: 1 }), hole = set.userData.hole as (R: number) => void, bit = model("drill_bit", { px: 2.4, line: 1.2, angle: 40 }), plug = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 14).scale(1, 0.35, 1), salt), pool = put(lakeWater(4.4), [0, -0.07, 0]), foam = put(boil(1.15, 46, 6, 0.8), [0, -0.05, 0]), tray = model("pizza_tray", { px: 2.4, line: 1.2, angle: 40 }), wetTop = put(splash({ at: [0, 0, 0], R: 0.34, n: 50, life: 0.7 }), [0, 0, 0]),
      N = 9, jets = Array.from({ length: N }, (_, i) => { const m = runningWater(new THREE.BufferGeometry(), [0.9, ROOF], { speed: 9, foam: 0.6, edge: 0 }); g.add(m); return { m, a: 2.27 + (((i + 5) % N) - 5) * 0.65, /* none on the side of the lift */ out: [1.15, 0.62, 0.5, 0.7, 0.46, 0.6, 0.52, 0.68, 0.48][i], w: 0.09 + 0.045 * (i % 2) }; }),
      falls = [T.pierce, T.melt, ...T.grow].map((t, i) => { const f = put(splinters({ n: i > 1 ? 46 : 26, v: i > 1 ? 1.7 : 1.4, dir: [0, -0.6, 0.1], seed: 9 + i, floor: -ROOF + 0.35, size: [0.17, 0.05, 0.2, 0.24, 0.28, 0.3][i], lumps: true, colors: ["#f4eff4", "#d6cfe0", "#b9b2d0"], clear: i > 1 ? 0.6 : 0 }), [0, ROOF - 0.35, 0]); g.add(f); return { f, t }; }),
      dust = put(smoke({ R: 0.6, n: 12, dir: [0, -1, 0.2], top: "#ffffff", low: "#c6c4e4", rise: -0.3 }), [0, ROOF - 0.6, 0]), cage = put(model("mine_cage", { px: 2.4, line: 1.2, angle: 40 }), CAGE), shaft = put(new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 2.7), toon({ color: "#1d2148" })), [CAGE[0], ROOF - 0.42, CAGE[2]]), frame = [-1.65, 1.65].map((x) => put(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 3.2), toon({ color: "#e0a03c" })), [CAGE[0] + x, ROOF - 0.45, CAGE[2]])),
      tractor = put(model("tractor", { px: 2.4, line: 1.2, angle: 32 }), [-2.5, 0, -11.5], 0.5), crate = put(model("crate", { px: 2.4, line: 1.2, angle: 40 }), TABLE, 0.08), glass = put(new THREE.Group(), GLASS), tea = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.076, 0.17, 36), toon({ color: "#c8601c", opacity: 0.72 })), wall = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.082, 0.26, 36, 1, true), toon({ color: "#e8f4ff", opacity: 0.2, spec: 1, side: THREE.DoubleSide })), foot = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.025, 36), toon({ color: "#dcecf6" })), lip = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.005, 10, 40).rotateX(PI / 2), toon({ color: "#ffffff" })), sugar = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.056, 0.066), toon({ color: "#ffffff", shade: "#c9c4de" })), grains = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), toon({ color: "#fff6e0" })); m.userData.noInk = true; return m; }), vapour = put(steam({ H: 0.3, a: 0.6 }), [0, 0.24, 0]), plop = put(splash({ at: [0, 0, 0], R: 0.09, n: 26, life: 0.5 }), [0, 0.21, 0]),
      shovels = SHOVEL.map(() => model("shovel", { px: 2.2, line: 1.1, angle: 40 })), heaps = SHOVEL.map(([x, , z], i) => put(new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.7, 22, 5), salt), [x - (i ? -0.1 : 0.1), 0.33, z - 0.2])),
      tally = put(new THREE.Group(), [0.05, 0, -7.6]), counts = [0, 11, 22, 33, 44, 55].map((n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.66), toon({ map: signTex(["NAIK", `${n} / 55`], { w: 1.24, h: 0.66, back: "#f7e9c8", ink: "#7a2f22", face: "roman" }).map })); m.position.set(0, 2.35, 0.045); m.userData.noInk = true; return m; });
    tractor.scale.setScalar(0.62); tea.position.y = 0.115; wall.position.y = 0.14; foot.position.y = 0.012; lip.position.y = 0.27; for (const m of [tea, wall]) { (m.material as THREE.Material).depthWrite = false; m.castShadow = false; } sugar.renderOrder = 1; tea.renderOrder = 5; wall.renderOrder = 6; wall.userData.noInk = lip.userData.noInk = shaft.userData.noInk = true;
    glass.add(foot, sugar, ...grains, tea, wall, lip, vapour, plop); tally.add(new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.78, 0.07).translate(0, 2.35, 0), toon({ color: "#8a5a34" })), ...[-0.5, 0.5].map((x) => new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 0.07).translate(x, 1.0, -0.02), toon({ color: "#8a5a34" }))), ...counts);
    const mouth = put(new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(PI / 2), toon({ color: "#bfe4ee", glow: 1 })), [0, ROOF + 1.6, 0]); mouth.userData.noInk = mouth.userData.noAO = true;
    g.add(bit, plug, pool, foam, tray, wetTop, dust, cage, shaft, ...frame, tractor, crate, glass, ...shovels, ...heaps, tally, mouth); g.userData.gate = mouth;
    return (t, P, cam) => {
      const T0 = t + START[1], R = HOLE(T0), big = clamp((R - 0.43) / 1.9), fl = flood(T0);
      hole(R); plug.visible = T0 < T.pierce; plug.position.set(0, ROOF + 0.02 - 0.06 * ease((T0 - 23.2) / 0.6), 0); mouth.visible = T0 > T.grow[2]; mouth.scale.setScalar(R * 1.3);
      const out = T0 > T.pull; bit.position.set(0.01 * Math.sin(T0 * 60) * (T0 < T.pull ? 1 : 0), ROOF + 0.35 - 3.9 * settle(T0 - T.pierce, 16, 0.45) + (out ? 14 * ease((T0 - T.pull) / 0.7) : 0), 0); bit.rotation.y = T0 * 11; bit.visible = T0 > T.pierce - 0.02 && T0 < T.pull + 0.7;
      falls.forEach(({ f, t: a }) => f.at(T0 - a)); dust.at(T0 - T.pierce);
      // the water: one rope of it at first, then a ring that grows with the hole
      jets.forEach(({ m, a, out: o, w }, i) => { const from = i === 0 ? T.jet + 0.2 : T.melt + 0.25 + 0.12 * i, k = clamp((T0 - from) / 0.42) ** 2, W = w * (0.62 + 0.38 * ease((T0 - T.melt) / 0.6) + 2.1 * big), r0 = Math.max(0.12, R - 0.4 * W); if (k <= 0) { m.at(T0, 0); return; }
        const stop = i === 0 && T0 < 27.15 ? 1.95 : 0, H = ROOF + 0.25 - stop, C = Array.from({ length: 12 }, (_, j) => { const u = j / 11, r = r0 + (o + 0.3 * big) * Math.sqrt(u) * (stop ? 0.95 : 1); return new THREE.Vector3(Math.cos(a) * r, ROOF + 0.25 - H * u ** 1.25, Math.sin(a) * r); }), geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C), 30, W, 12), uv = geo.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getY(q), uv.getX(q)); m.geometry.dispose(); m.geometry = geo; m.at(T0, k); });
      const deep = ease((T0 - T.melt - 0.4) / 1); pool.visible = T0 > 27.2; pool.position.y = -0.17 + 0.1 * deep + fl; pool.scale.setScalar(0.25 + 0.75 * deep + 2.4 * ease((T0 - 31.7) / 2.4)); pool.at({ level: 0, whirl: 0, spin: 0, mud: 0, wind: 0.35 + 0.5 * big }, T0); foam.position.y = -0.05 + fl; foam.scale.setScalar(0.5 + 0.5 * deep + 0.75 * big); foam.at(T0, deep);
      // the pizza: carried, held up beside the hole, soaked
      const A = m2(P[0].handL), up = ease((T0 - 25.15) / 0.3) * (1 - ease((T0 - 26.95) / 0.35)); if (T0 < T.run - 0.3) { tray.position.set(A[0] + 0.05, A[1] + 0.03, A[2] + 0.06); tray.rotation.set(mix(0.25, 0.75, up) - 0.4 * swing(T0 - T.splat, 12, 0.3), 0, 0.08 * Math.sin(T0 * 2)); } else { const u = T0 - T.run + 0.3, a0: V3 = [-1.2, 0.95, 1.5]; tray.position.set(a0[0] - 0.7 * u, Math.max(0.02 + fl, a0[1] + 1.4 * u - 4.9 * u * u), a0[2] + 0.4 * u); tray.rotation.set(0.25 * Math.max(0, 1 - u), u, 3 * Math.min(u, 0.55) * 1.9 * (u < 0.55 ? 1 : 1)); }
      wetTop.position.set(tray.position.x, tray.position.y + 0.08, tray.position.z); wetTop.at(T0 - T.splat);
      // the sugar in the tea
      const hand = m2(P[1].handL), drop = T0 - T.cube, k = ease((drop - 0.3) / 0.95), inTea = drop > 0.14, sy = Math.max(0.055, 0.4 - 4.9 * drop * drop); if (drop < 0) { sugar.position.set(hand[0] - GLASS[0], hand[1] - GLASS[1] - 0.075, hand[2] - GLASS[2] + 0.02); sugar.visible = T0 > 28.7; sugar.scale.setScalar(1); } else { sugar.visible = k < 0.98; sugar.position.set(0, inTea ? mix(0.2, 0.055, ease((drop - 0.14) / 0.4)) : sy, 0); sugar.scale.setScalar(1 - 0.95 * k); sugar.rotation.set(0.3 * ease(drop / 0.3), drop * 1.2, 0.2); }
      grains.forEach((m, i) => { const u = ((drop - 0.4) * 0.8 + i / 16) % 1, a = i * 2.4 + drop * 3; m.visible = drop > 0.4 + i * 0.03 && T0 < T.sweet + 0.3; m.position.set(Math.cos(a) * 0.055 * u ** 0.5, 0.06 + 0.12 * u, Math.sin(a) * 0.055 * u ** 0.5); m.scale.setScalar(1.2 * (1 - u)); }); plop.at(drop - 0.2); vapour.at(T0);
      shovels.forEach((m, i) => { const p = P[3 + i], a = m2(p.handR), b = m2(p.handL), dir = tri(a).sub(tri(b)).normalize(); if (T0 < T.run - 0.3) { m.position.copy(tri(b)).addScaledVector(dir, -0.42); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); } else { m.position.set(SHOVEL[i][0] + (i ? -0.9 : 0.9), 0.05, SHOVEL[i][2] + 0.7); m.rotation.set(PI / 2, 0, 0.6); } });
      cage.position.y = Math.max(0, cageY(T0)); cage.visible = cage.position.y < ROOF + 1; const n = clamp(Math.floor((T0 - 34.2) / 0.29), 0, 5); counts.forEach((m, i) => { m.visible = i === n; });
      return LAMPS.map((pos) => ({ pos, color: "#ffc46a", strength: 0.8, reach: 9 }));
    };
  },
};

// ---------- 3 · the whirlpool, the empty hole, the lake that comes back ----------
const s3 = on(2);
export const lake3 = (T0: number): Lake => {
  const low = -(DEEP - 0.5), level = T0 < 49 ? -0.5 - 1.3 * ease((T0 - 39) / 10) : T0 < T.night ? mix(-1.8, low, ease((T0 - 49) / (T.dry - 49)) ** 1.25) : mix(low, 0, ease((T0 - T.night) / (T.full - T.night)));
  return { level, whirl: T0 < T.night ? clamp((level + DEEP - 1) / 18) * (1 - ease((T0 - 50) / 0.9)) : 0, spin: 1.3 * (T0 - START[2]), mud: T0 < T.night ? 0.28 + 0.47 * ease((T0 - 49) / 2) : 0.75 * (1 - ease((T0 - T.night - 0.6) / 1.4)), wind: mix(1.6, 1, ease((T0 - T.night) / 1.5)) * (1 - ease((T0 - 66.8) / 1.4)) };
};
/** the clock of the water: set in the first night so that the last ripple of the film runs into the first */
const wt = (T0: number) => (T0 > T.night + 0.4 ? T0 - END : T0);
const falling = (T0: number) => (T0 < T.night ? clamp((T0 - T.fall + 0.35) / 0.9) ** 1.4 : 1) * (1 - ease((T0 - T.full + 0.7) / 0.7));
/** a place by its angle on the shore and its distance outwards from the water's edge */
const at = (a: number, u: number): V3 => { const r = shore(a) + u, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, ground(x, z), z]; };
const A1 = 1.12, TIE: V3 = [TREE[0] - 0.35 * Math.cos(A1) - 0.62 * Math.sin(A1), TREE[1], TREE[2] - 0.35 * Math.sin(A1) + 0.62 * Math.cos(A1)], FAR = at(1.1, 10.2), S1 = shore(A1);
/** the tree: how far out it is, and how it leans */
const treeR = (T0: number) => { const u = T0 - T.tree - 0.25; return S1 + 3.2 - (u <= 0 ? 0 : 13 * u * u + 3 * u); }, treeOut = (T0: number) => T0 > 50.35;
export const boat3 = (T0: number) => { const k = 0.05 * ease((T0 - 37.5) / 4) + 0.95 * ease((T0 - 41.3) / 1.2), pull = ease((T0 - 46.6) / 0.9) * 3.2, r = Math.min(mix(35, S1 - 2.4, k) - pull, treeR(T0) - 6.4), a = mix(1.5, A1, k) + (T0 > 48 ? Math.max(0, S1 - 6 - r) * 0.012 : 0), x = Math.cos(a) * r, z = Math.sin(a) * r; return { x, z, r, ry: mix(-0.35, PI / 2 - A1 + PI, k) }; };
export const SEAT3 = (T0: number) => { const b = boat3(T0); return inBoat([b.x, 0, b.z], b.ry, 0, -0.66); };
const feet = (p: Pose3): [number, number] => [p.hips[0] / 2, p.hips[2] / 2];
/** on the ground of the shore */
const grounded = (p: Pose3): Pose3 => { const [x, z] = feet(p); return by(p, [0, Math.max(-0.12, ground(x, z)), 0]); };
const OUT: [number, number] = [Math.cos(0.99), Math.sin(0.99)], SIDE: [number, number] = [-OUT[1], OUT[0]], near = (o: number, s: number): [number, number] => [RIM[0] + OUT[0] * o + SIDE[0] * s, RIM[2] + OUT[1] * o + SIDE[1] * s], nearD = (o: number, s: number) => D(...near(o, s)), cam3 = (o: number, s: number, y: number): V3 => { const [x, z] = near(o, s); return [x, RIM[1] + y, z]; };
/** past the man on the rim to the fall: k metres behind him, `off` to his side */
const TO = onCanal(LIP - 4), AWAY = new THREE.Vector2(RIM[0] - TO[0], RIM[2] - TO[2]).normalize(), past = (k: number, off: number, y: number): V3 => [RIM[0] + AWAY.x * k - AWAY.y * off, RIM[1] + y, RIM[2] + AWAY.y * k + AWAY.x * off];
const CORK3: V3 = [...near(-3.3, 0.25), 0].slice(0, 2).concat(0) as V3;
export const C3: V3 = [CORK3[0], 0.03, CORK3[1]], HAND = near(0, 0), CAST3 = (() => { const x = C3[0] - HAND[0], z = C3[2] - HAND[1], l = Math.hypot(x, z); return [x / l, z / l] as [number, number]; })();
/** lays the water round the last cork over the water round the first */
const OVER: Move = (() => { const a = Math.atan2(CAST[1], CAST[0]) - Math.atan2(CAST3[1], CAST3[0]), c = Math.cos(a), s = Math.sin(a); return [c, s, CORK[0] - c * C3[0] + s * C3[2], CORK[2] - s * C3[0] - c * C3[2]]; })();
const DAYS = (T0: number): Look => {
  const day = T0 < 56 ? mixLook(STORMY, NOON, ease((T0 - 51.2) / 1.2)) : MORN, n = (a: number) => ease((T0 - a) / 0.26) * (1 - ease((T0 - a - 0.42) / 0.28)), k = Math.max(n(T.night + 0.05), n(T.night + 0.95));
  return k > 0 ? mixLook(day, { ...NIGHT, fogD: [60, 700], sun: day.sun }, 0.86 * k) : day;
};
const toFace = PI / 2 - 0.99, /** facing the lake */ toLake = toFace + PI;
const guest = (style: DrawnStyle, seed: number, o: number, s: number, from: number, ks: Key[] = []): Shot["actors"][number] => ({ style, script: { seed, keys: keys(2, [
  { t: START[2], at: nearD(o + 13, s * 1.6), turn: toLake, face: F("arc", "smile", [0, 0], 0, 0.08) }, { t: from, at: nearD(o, s), run: true, stepT: 0.17, turn: toLake, handR: [0.6, 1.2, 0.2], handL: [-0.6, 1.2, 0.2], face: F("arc", "laugh", [0, 0], 0, 0.1) },
  { t: T.wave + 0.09 * seed, k: 1.5, turn: toFace + 0.3 * Math.sin(seed * 2), ...UP, hip: 1.17, face: F("arc", "laugh", [0, 0], 0, 0.11), head: { tilt: 0.07 * Math.sin(seed) } }, { t: 63.5 + 0.06 * seed, k: 1.5, hip: 1.05, handR: [0.7, 1.3, 0.2] }, { t: 63.9 + 0.06 * seed, k: 1.6, hip: 1.17, handR: [0.62, 1.8, 0.2] }, { t: 64.4, k: 1.2, ...REST, face: F("lid", "smile", [0, 0.1], 0, 0.06) }, ...ks ]), jumps: [{ t: s3(63.2 + 0.11 * (seed % 4)), h: 0.5 }] }, fix: grounded });
const spin = (T0: number, r0: number, s: number) => { const u = clamp((T0 - 35.5) / (s - 35.5)), r = r0 * (1 - u ** 3.2) ** 0.9; return { r, a: 0.55 * (T0 - START[2]) + 1.7 * Math.log((r0 + 2) / (r + 2)) }; };
const FLEET: [number, number, number][] = [[13, 2.3, 0], [18, 0.75, 1], [17, 4.4, 2], [22, 5.7, 3], [23, 3.1, 4], [25, 1.5, 5], [27, 0.1, 6], [28, 4.6, 7], [30, 2.4, 8], [32, 5.6, 9], [33, 3.6, 10]];
/** where nine of them come back up: seen from the rim */
const BACK: [number, number, number][] = [[-15, 3.5, 0.5], [-20, -4.5, -0.7], [-28, 5, 1.2], [-25, 0.5, 2.6], [-36, -5.5, 0.3], [-40, 3, -1.0], [-34, 11, 0.9], [-48, -1, 1.7], [-54, 8, -0.4]];
const flood3: Shot<"danau" | "tambang"> = {
  len: len(2), set: "danau", look: (t) => DAYS(t + START[2]), focus: [RIM[0], 0, RIM[2]], r: 30, enter: 0.4,
  hits: [...Array.from({ length: 11 }, (_, i) => ({ t: s3(T.eat + 0.16 * i), px: 5 })), { t: s3(T.tree), px: 14 }, { t: s3(T.fall + 0.9), px: 14 }, ...BACK.map((_, i) => ({ t: s3(T.barge + 0.15 * i), px: 6 }))],
  cam: [],
  actors: [
    { style: FISHER, script: { seed: 3, words: says(T.says - 0.05, 69, 2), keys: keys(2, [
      { t: START[2], at: D(...SEAT3(42.5)), turn: 0.2, handR: [0.55, 0.9, 0.55], handL: [0.2, 0.75, 0.6], elbowR: [1, -0.4, 0], face: F("ring", "gnash", [0.5, 0.3], -0.3, 0.1, { sweat: 0.6 }), lean: [0, -0.1] }, { t: 39.5, k: 1.4, handR: [0.6, 0.8, 0.6], lean: [0, 0.16], hip: 1.05, face: F("line", "gnash", [0.3, 0.5], 0.3, 0.02) },
      { t: T.plug, k: 1.9, handR: [0.55, 1.35, 0.4], lean: [-0.06, -0.3], hip: 1.1, face: F("chevron", "gnash", [0, 0], 0.4, 0) }, { t: T.out + 0.05, k: 1.6, lean: [0, -0.04], hip: 1.17, handR: [0.5, 1.2, 0.5], face: F("O", "line", [0.8, 0.1], -0.1, 0.1), head: { tilt: 0.08 } }, { t: 41.3, k: 1.8, face: F("ring", "o", [0, 0], -0.45, 0.16), head: { tilt: 0 } },
      { t: 42.5, at: D(TIE[0], TIE[2]), run: true, stepT: 0.13, turn: A1 > 0 ? PI / 2 - A1 + 2.0 : 0, ...REST, face: F("ring", "gnash", [0, 0], -0.4, 0.1, { sweat: 0.6 }) },
      ...[43.9, 44.35, 44.8, 45.25].flatMap((a, i): Key[] => [{ t: a, k: 1.6, calm: true, lean: [0.1 * (i % 2 ? 1 : -1), 0.14], handRAt: d2([TREE[0] - 0.24 * Math.cos(A1) + (i % 2 ? 0.2 : -0.16), 1.0 + 0.06 * i, TREE[2] - 0.24 * Math.sin(A1) + 0.12]), handLAt: d2([TREE[0] - 0.28 * Math.cos(A1) - (i % 2 ? 0.24 : -0.1), 0.95 + 0.05 * i, TREE[2] - 0.28 * Math.sin(A1) + 0.14]), face: i === 3 ? F("line", "gnash", [0, 0], 0.35, 0.0, { sweat: 0.6 }) : F("O", "gnash", [0.2, 0.2], -0.2, 0.06, { sweat: 0.6 }) }]),
      { t: 45.7, k: 2, handRAt: null, handLAt: null, handR: [0.7, 0.9, 0.1], handL: [-0.7, 0.9, 0.1], lean: [0, -0.16], face: F("O", "grin", [0, 0], 0, 0.08) },
      { t: T.dash, k: 1.6, at: D(FAR[0], FAR[2]), run: true, stepT: 0.13, turn: toFace, lean: [0, 0.2], handR: [0.55, 1.1, 0.35], handL: [-0.55, 1.1, 0.35], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], face: F("ring", "laugh", [0, 0], -0.5, 0.15, { sweat: 0.9 }) },
      { t: T.look, k: 1.5, turn: toFace + 0.7, lean: [0, -0.02], ...REST, face: F("O", "o", [-0.9, -0.1], -0.2, 0.1), head: { turn: 0.6 } }, { t: T.tree + 0.12, k: 2, hip: 1.05, lean: [0, -0.16], ...UP, face: F("ring", "o", [-0.7, -0.2], -0.5, 0.17, { sweat: 0.5 }), head: { turn: 0.3 } }, { t: 49.0, k: 1, hip: 1.17, handR: [0.22, 1.52, 0.42], handL: [-0.22, 1.52, 0.42], elbowR: [1, -0.4, 0.2], elbowL: [-1, -0.4, 0.2], lean: [0, 0], face: F("ring", "wavy", [0, 0], -0.5, 0.15) },
      { t: 49.45, at: nearD(0, 0), run: true, stepT: 0.12, turn: toLake, ...REST, head: { turn: 0 } }, { t: 51.6, k: 1.4, turn: 0.5, handR: [0.7, 1.5, 0.3], handL: [-0.75, 1.4, 0.3], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("O", "o", [-0.6, 0.1], -0.4, 0.15) }, { t: 53.0, face: F("ring", "wavy", [-0.6, 0.2], -0.45, 0.14) },
      { t: 55.1, k: 1.2, hip: 0.55, lean: [0, 0.22], turn: toFace, handR: [0.12, 0.95, 0.42], elbowR: [1, -0.8, 0.2], handL: [-0.35, 0.42, 0.45], feet: { width: 0.3 }, face: F("lid", "line", [0, 0], 0, 0.03), head: { tilt: -0.1 } }, { t: 55.6, k: 0.8, face: F("line", "o", [0, 0], 0, 0.03), head: { tilt: -0.2 }, lean: [0.05, 0.3] }, { t: 56.75, k: 1.7, face: F("O", "o", [-0.3, 0.5], -0.2, 0.13), head: { tilt: 0 }, lean: [0, 0.05], hip: 0.62 },
      { t: T.scoop - 0.15, k: 1.4, hip: 0.6, lean: [0, 0.5], handR: [0.2, -0.12, 0.85], elbowR: [1, 0, 0], face: F("dot", "smile", [0.2, 0.9], 0, 0.06) }, { t: T.scoop + 0.35, k: 1.4, lean: [0, -0.06], hip: 0.72, handR: [0.05, 1.12, 0.5], elbowR: [1, -0.5, 0.2], face: F("line", "o", [0, 0], 0, 0.06) }, { t: T.spit - 0.2, k: 2, face: F("ring", "wavy", [0, 0], -0.4, 0.13, { cheeks: [0.8, 0.8] }), handR: [0.4, 0.7, 0.3] }, { t: T.spit, k: 2.2, lean: [0, 0.34], hip: 0.66, face: F("line", "gnash", [0, 0], 0.4, 0) }, { t: 58.85, k: 1.4, lean: [0, -0.05], handR: [0.1, 1.12, 0.5], face: F("line", "wavy", [0, 0], -0.3, 0.04), head: { tilt: 0.1 } },
      { t: 59.5, k: 1.8, hip: 1.17, turn: toFace + 0.3, lean: [0, -0.1], ...UP, face: F("ring", "o", [-0.3, -0.1], -0.45, 0.16), head: { tilt: 0 }, feet: { width: 0.17 } }, { t: 60.6, k: 1.2, handR: [0.6, 0.9, 0.3], handL: [-0.6, 0.9, 0.3], face: F("O", "grin", [-0.3, 0], -0.1, 0.12) }, { t: 61.45, k: 1.5, lean: [0, 0.16], face: F("lid", "smirk", [0.3, 0.7], 0, 0.08) },
      { t: T.wave, k: 1.5, turn: toFace, lean: [0, -0.08], ...UP, face: F("arc", "laugh", [0, 0], 0, 0.11) }, { t: 63.6, k: 1.5, handR: [0.72, 1.4, 0.2], handL: [-0.72, 1.4, 0.2], hip: 1.06 }, { t: 64.0, k: 1.5, hip: 1.17, ...REST, face: F("lid", "smile", [0.4, 0.1], 0, 0.06) }, { t: T.rod - 0.25, handL: [-0.62, 0.95, 0.4], elbowL: [-1, -0.5, 0], face: F("lid", "smirk", [0.7, 0.2], 0.1, 0.06) },
      { t: T.cast - 0.22, k: 1.8, turn: toFace + 1.1, handL: [-0.5, 1.55, 0.05], lean: [0, -0.14], face: F("lid", "smirk", [0.3, 0], 0.2, 0.05) }, { t: T.cast, k: 2.2, handL: [-0.62, 0.95, 0.6], lean: [0, 0.12] }, { t: 65.95, k: 1.2, lean: [0, 0], face: F("lid", "smirk", [0.6, 0.1], 0.15, 0.06), head: { tilt: 0.05 } }, { t: 66.25, k: 1.5, turn: toFace + 0.15, handL: [-0.6, 0.8, 0.4], face: F("lid", "smirk", [0, 0], 0.15, 0.06) }, { t: T.says, k: 1.4, handR: [0.55, 1.05, 0.35], elbowR: [1, -0.8, 0], face: F("lid", "smirk", [0, 0], 0.1, 0.09), head: { tilt: -0.07 } }, { t: 67.3, k: 1.4, head: { tilt: 0.08 }, lean: [0, -0.06], handR: [0.3, 0.4, 0.2] }, { t: 67.75, face: F("arc", "laugh", [0, 0], 0, 0.09) },
    ]) }, fix: (p, t) => { const T0 = t + START[2]; if (T0 > 42.5) return grounded(p); const s = SEAT3(T0), s0 = SEAT3(42.5), b = boat3(T0); return by(p, [s[0] - s0[0], 0.44 + lakeH(lake3(T0), b.x, b.z, t), s[1] - s0[1]]); } },
    guest(DRILLER, 4, 0.1, -0.8, 59.6, [{ t: T.rod - 0.45, k: 1.3, handR: [0.8, 0.95, 0.35], elbowR: [1, -0.5, 0], face: F("lid", "smile", [-0.6, 0.1], 0, 0.06) }, { t: T.rod + 0.1, k: 1.2, handR: [0.42, 0.05, 0.1] }]), guest(MINER_A, 5, 0.05, 1.1, 59.8), guest(MINER_B, 9, -0.6, -1.45, 59.7), guest(MINER_C, 13, -0.75, 1.6, 60.0), guest(CREW_B, 7, 0.0, 2.05, 59.9),
  ],
  build: (g, set) => {
    const u = set.userData as Water, rig = rigSet(), fleet = FLEET.map(([r0, a0, i]) => { const o = new THREE.Group().add(ship("barge")); g.add(o); return { o, r0, a0, s: T.eat + 0.16 * i }; }), tug = new THREE.Group().add(ship("tugboat")), boat = new THREE.Group().add(ship("speedboat")), k = tackle(), plug = model("bath_plug", { px: 2.4, line: 1.2, angle: 40 }), rope = cord("#d6a55c", 0.022), knot = [0, 1, 2, 3].map(() => cord("#d6a55c", 0.024)), out = put(splash({ at: [0, 0, 0], R: 0.7, n: 70, life: 0.9 }), [0, 0, 0]),
      dirt = put(splinters({ n: 60, v: 3.6, dir: [-0.3, 1, -0.4], seed: 12, floor: 0.05, size: 0.16, lumps: true, colors: ["#7d5a48", "#a8683f", "#5b7a34"], clear: 0.8 }), TREE), pit = put(new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 12).scale(1, 0.16, 1), toon({ color: "#6a4632", shade: "#3f2a26" })), [TREE[0], TREE[1] - 0.05, TREE[2]]), roots = Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.1, 0], [Math.cos(a) * 0.4, -0.15, Math.sin(a) * 0.4], [Math.cos(a) * 0.95, -0.5 - 0.12 * (i % 3), Math.sin(a) * 0.95]].map((q) => tri(q as V3))), 14, 0.07, 8), toon({ color: "#7a5238" })); }), clod = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 14).scale(1, 0.55, 1), toon({ color: "#7d5a48", coat: "earth" })),
      ups = BACK.map(([o, s, ry], i) => { const [x, z] = near(o, s), b = new THREE.Group().add(ship("barge")), w = splash({ at: [x, 0, z], R: 3.4, n: 80, life: 1.5, seed: 20 + i }); g.add(b, w); return { b, w, x, z, ry, t: T.barge + 0.15 * i }; }), duck = new THREE.Group().add(model("toy_duck", { px: 2.4, line: 1.2, angle: 40 })), duckAt = near(-3.0, 1.5), duckUp = splash({ at: [duckAt[0], 0, duckAt[1]], R: 0.6, n: 60, life: 0.9, seed: 5 }), sip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12).scale(1.2, 0.55, 1), toon({ color: "#9fdcec", spec: 1 })), spray = splash({ at: [0, 0, 0], R: 0.42, n: 60, life: 0.8, dir: [-OUT[0], 0.35, -OUT[1]], seed: 8 }), landing = splash({ at: [C3[0], 0, C3[2]], R: 0.22, n: 34, life: 0.6 });
    boat.scale.setScalar(K); plug.scale.setScalar(1.35); rig.userData.drill.visible = true; duck.scale.setScalar(1.1);
    const stump = new THREE.Group().add(clod, ...roots); u.oak.add(stump); stump.visible = false;
    g.add(rig, tug, boat, ...k.all, plug, rope, ...knot, out, dirt, pit, duck, duckUp, sip, spray, landing);
    return (t, P, cam) => {
      const T0 = t + START[2], L = lake3(T0); wet(set, L, wt(T0), falling(T0), T0 > T.night + 0.4 ? OVER : undefined);
      rig.visible = T0 < 44; rig.position.set(-2.2, -13.5 - 2.2 * Math.max(0, T0 - 40.5) ** 1.6, -1.5); rig.rotation.set(0.12, 0.3 + 0.35 * (T0 - 37.5), 0.42 + 0.03 * Math.sin(T0 * 2.1));
      [...fleet, { o: tug, r0: 26, a0: 5.1, s: T.eat + 1.95 }].forEach(({ o, r0, a0, s }) => { const { r, a } = spin(T0, r0, s), d = T0 - s, q = a0 + a, [x, z] = onWhirl(Math.max(0.6, r), q), nose = 1.15 * ease((9 - r) / 8); o.visible = d < 0.5; if (!o.visible) return; afloat(o, L, x, z, -q, T0, 0.12 + nose, -0.1 - 2.5 * nose - 26 * Math.max(0, d) ** 1.5, 1 + r / 20); });
      // the boat, the plug on the line
      const b = boat3(T0); boat.visible = b.r > 5 && T0 < 50.3; afloat(boat, L, b.x, b.z, b.ry, T0, 0, 0);
      const inHand = T0 < 42.5 || T0 > T.rod - 0.5, own = T0 < 42.5 || T0 > T.rod, hr = T0 < 42.5 ? P[0].handR : own ? P[0].handL : P[1].handR; k.all.forEach((o) => { o.visible = inHand; });
      if (T0 < 42.5) { const sw = 0.5 * swing(T0 - T.plug, 7, 0.4); hold(k.rod, hr, cam, [0, 0], -0.75 - 0.25 * sw); const tip = k.tip(), up = settle(T0 - T.out + 0.12, 7, 0.5), low = lakeH(L, tip.x, tip.z, T0) - 0.5, end: V3 = [tip.x + 0.06 * Math.sin(T0 * 4), mix(low, tip.y - 0.75, up), tip.z + 0.05 * Math.sin(T0 * 3.1)]; k.lay(end, 0.01, T0, false); k.cork.visible = false; plug.visible = true; plug.position.set(end[0], end[1], end[2]); plug.rotation.set(0.12 * Math.sin(T0 * 4), T0 * 1.4, 0.16 * Math.sin(T0 * 3.3)); out.position.set(tip.x, low + 0.5, tip.z); out.at(T0 - T.out + 0.02); }
      else { plug.visible = false; out.at(-1); if (inHand) { const back = ease((T0 - T.cast + 0.25) / 0.2) * (1 - ease((T0 - T.cast) / 0.14)), pass = ease((T0 - T.rod) / 0.25); hold(k.rod, own ? (mix3(P[1].handR, P[0].handL, pass) as V3) : hr, cam, [0, 0], mix(-0.05, -0.55, ease((T0 - T.cast) / 0.15)) + 0.5 * back); const tip = k.tip(), f = clamp((T0 - T.cast - 0.02) / (T.cork - T.cast - 0.02)), rest: V3 = [tip.x, tip.y - 0.5, tip.z], sea: V3 = [C3[0], lakeH(L, C3[0], C3[2], T0 - END) + 0.03 + 0.015 * Math.sin((T0 - END) * 3), C3[2]], q = mix3(rest, sea, f); q[1] += 1.3 * 4 * f * (1 - f) * (f < 1 ? 1 : 0); k.lay(q, 0.05 + 0.13 * f, T0 - END + 10 / 0.55, f >= 1); } } landing.at(T0 - T.cork);
      // the rope, the tree
      const tied = T0 > 43.6 && T0 < 50.3, R = treeR(T0), lean = 1.42 * ease((T0 - T.tree) / 0.75), jolt = 0.03 * swing(T0 - 47.5, 16, 0.15) + 0.02 * swing(T0 - 47.8, 16, 0.15), at1 = Math.min(R, S1 + 3.2), x = Math.cos(A1) * at1, z = Math.sin(A1) * at1, y = Math.max(ground(x, z), lakeH(L, x, z, T0) - 0.6); u.oak.visible = !treeOut(T0) && at1 > 4; u.oak.position.set(x, (T0 < T.tree ? TREE[1] : y) - 0.1 + 0.4 * Math.sin(PI * clamp((T0 - T.tree) / 0.8)), z); u.oak.quaternion.setFromAxisAngle(new THREE.Vector3(-Math.sin(A1), 0, Math.cos(A1)), lean + jolt).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.5 * ease((T0 - T.tree - 0.5) / 1.5))); stump.visible = T0 > T.tree; dirt.at(T0 - T.tree - 0.05); pit.visible = T0 > T.tree + 0.1; pit.scale.setScalar(ease((T0 - T.tree - 0.1) / 0.3));
      if (T0 > T.night) { u.oak.visible = false; }
      const trunk = (h: number, a = 0, r = 0.3): V3 => new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r).applyQuaternion(u.oak.quaternion).add(u.oak.position).toArray(), turns = 4 * clamp((T0 - 44.0) / 1.6), bow = new THREE.Vector3(0, 0.95, 3.6).applyMatrix4((boat.updateMatrixWorld(true), boat.matrixWorld)).toArray() as V3;
      if (tied) rope.hang(T0 < 45.7 ? mix3(m2(P[0].handL), trunk(1.0, A1 + PI), ease((T0 - 44.2) / 0.4)) : trunk(1.05, A1 + PI), bow, 0.35 * (1 - ease((T0 - 46.6) / 0.8)) + 0.01); else rope.lay(null);
      knot.forEach((c, i) => { const n = clamp(turns - i); c.lay(tied && n > 0.05 ? Array.from({ length: 10 }, (_, j) => trunk(0.95 + 0.07 * (i + (n * j) / 9), A1 + PI + (2 * PI * n * j) / 9, 0.31)) : null); });
      // the lake is back: a sip of it, nine barges and a duck
      const h = m2(P[0].handR); sip.visible = T0 > T.scoop + 0.1 && T0 < T.scoop + 0.62; sip.position.set(h[0], h[1] + 0.07, h[2]); spray.position.set(P[0].hips[0] / 2 - OUT[0] * 0.42, P[0].hips[1] / 2 + 0.62, P[0].hips[2] / 2 - OUT[1] * 0.42); spray.at(T0 - T.spit);
      ups.forEach(({ b: o, w, x: bx, z: bz, ry, t: a }, i) => { const v = T0 - a; o.visible = v > 0; w.at(v - 0.12); if (!o.visible) return; o.position.set(bx, -7 + 7 * settle(v, 5.2, 0.3) + lakeH(L, bx, bz, wt(T0)), bz); o.rotation.set(-0.5 * swing(v, 4.6, 0.26), ry, 0.1 * swing(v - 0.2, 5, 0.25) + 0.02 * Math.sin(T0 * 1.2 + i)); });
      const v = T0 - T.duck; duck.visible = v > 0; duck.position.set(duckAt[0], -1 + 1 * settle(v, 8, 0.28) + lakeH(L, duckAt[0], duckAt[1], wt(T0)) + 0.02, duckAt[1]); duck.rotation.set(-0.35 * swing(v, 8, 0.25), toFace - 0.5, 0.12 * Math.sin(T0 * 3)); duckUp.at(v - 0.05);
    };
  },
};
flood3.cam = (() => {
  const b = boat3(40.2), s = SEAT3(40.2), o: [number, number] = [b.x / b.r, b.z / b.r], n: [number, number] = [-o[1], o[0]], hb = lakeH(lake3(40.2), b.x, b.z, 0), bc = (out: number, side: number, y: number): V3 => [s[0] + o[0] * out + n[0] * side, hb + y, s[1] + o[1] * out + n[1] * side], tc = (out: number, side: number, y: number): V3 => [TREE[0] + Math.cos(A1) * out - Math.sin(A1) * side, TREE[1] + y, TREE[2] + Math.sin(A1) * out + Math.cos(A1) * side], fc = (out: number, side: number, y: number): V3 => [FAR[0] + Math.cos(A1) * out - Math.sin(A1) * side, FAR[1] + y, FAR[2] + Math.sin(A1) * out + Math.cos(A1) * side], K0 = corkCam(C3, CAST3);
  return [
    st(s3(37.5), [1.5, -4.5, 6.5], [0.2, -9.5, 0], 84), st(s3(38.55), [8, 17, 37], [-0.5, -3.5, 0], 72), far(4, st(s3(39.75), bc(2.3, 0.75, 1.7), bc(-1.2, -0.25, 0.75), 72)), far(2.5, st(s3(41.0), bc(1.7, -0.3, 1.45), bc(-0.4, -0.2, 0.95), 60)),
    st(s3(41.85), [13, 12, 32], [2, -1, 6], 76), far(4, st(s3(43.85), tc(2.3, 1.45, 1.3), tc(-0.8, 0.45, 1.0), 62)), far(0.6, st(s3(45.52), tc(1.8, 1.2, 1.35), tc(-0.4, 0.4, 1.05), 60)), far(2.5, st(s3(46.75), fc(2.6, 0.7, 1.65), fc(-4, -0.2, 1.35), 74)), st(s3(48.1), fc(2.3, -0.5, 1.6), fc(-4, 0.4, 1.9), 78),
    st(s3(50.1), past(4.6, 1.4, 6.2), past(-20, 0, -7), 78), st(s3(51.95), past(4.0, 0.75, 3.1), [TO[0], -18, TO[2]], 68), st(s3(53.8), past(-6, 3.0, 1.0), [TO[0], -13, TO[2]], 76),
    st(s3(55.6), cam3(2.7, 1.25, 1.35), cam3(-2, -0.45, 0.45), 66), st(s3(57.4), cam3(1.65, -0.75, 1.0), cam3(-0.6, 0.05, 0.6), 60), st(s3(59.55), cam3(3.6, 1.35, 2.6), cam3(-10, -0.6, 0.2), 74), st(s3(61.25), cam3(-0.2, 1.55, 1.05), cam3(-3.2, 1.3, 0.0), 66),
    st(s3(63.1), cam3(4.4, 0.2, 1.75), cam3(-1, 0, 0.8), 64), st(s3(65.15), cam3(2.7, -0.5, 1.5), cam3(-0.6, -0.1, 0.8), 62), far(7, st(s3(66.4), cam3(1.6, 0.4, 1.45), cam3(-0.8, 0.1, 0.85), 58)), st(s3(END - 20 / 30), ...K0),
  ];
})();

export const SHOTS = [lakeDay, mine, flood3],
  film = toonFilm({ danau, tambang }, SHOTS, { hdri: false, look: "ink" }),
  { draw } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await loadVehicles(url, ["speedboat", "barge", "tugboat", "tractor"]);
  await film.init(gl, url);
};
