// Api dilawan dinamit · THE FILM: one flying take: a burning well in the desert, into the heart of the blast that puts it out, through a ring of candle smoke
// and back to the well, which still has to be shut. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { DAY, SUNSET, mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { blast, flash, halo, smoke, sparks, splinters, type Fx } from "../../kit/toon/fx";
import { puff } from "../../kit/toon/world";
import { board, contact, mesh, wood } from "../../kit/toon/props";
import { paint, signTex } from "../../kit/toon/tex";
import { drive, loadVehicles, model } from "../../kit/toon/models";
import { animal, loadAnimals } from "../../kit/toon/animals";
import { wobble } from "../../kit/noise";
import { inkAll } from "../../kit/toon/ink";
import { FPS, put, run, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { onHead } from "../../kit/drawn/actions";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { facePlane } from "../batu_rel/cutaway";
import { CANDLE, gurun, gusher, hose, inti, jet, MOUTH, OIL, pillar, tongue } from "./sets";
import words from "./words_id.json";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI,
  clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k,
  pop = (t: number, a: number, b = 1e9) => (t < a ? 0 : (1 - Math.exp(-9 * (t - a)) * Math.cos(16 * (t - a))) * (1 - ease((t - b) / 0.18))),
  lerp3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2];
const mouthOf = (p: Pose3, s: DrawnStyle, cam: V3, out = 0.12): V3 => { const h = headAt(p, s, d2(cam)); return m2(h.at(h.mouth[0], h.mouth[1], out)); };

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 37.1, 48.0], END = 69.2,
  T = { water: 4.0, run: 4.7, roll: 7.2, up: 9.75, laugh: 11.4, wrap: 16.0, swing: 16.9, hook: 18.3, curtain: 20.3, drive: 20.4, down: 26.75, press: 29.05, snake: 29.0, laugh2: 31.1, boom: 33.52, out: 34.0,
    fuel: 38.9, air: 39.85, heat: 40.65, push: 41.6, alone: 44.1, gone: 44.95, blow: 46.45, candle: 46.85, spark: 50.8, hit: 54.55, lower: 56.2, seat: 57.45, turn: 57.9, shut: 61.25, light: 63.7, lean: 65.8, puff: 67.1, last: 67.7 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], a1 = (t: number) => t - START[1], a2 = (t: number) => t - START[2];

// ---------- the people ----------
const HERO: DrawnStyle = { hats: [{ t: "brim", crown: [0.42, 0.3, 1], brim: [0.52, 0.05], color: "#e5322a", band: "#b3201c", bandH: 0.04, y: -0.26 }], body: { shape: "bean", base: "#e5392c", layers: [{ t: "seam" }, { t: "pocket", side: 1 }, { t: "belt", color: "#3a2a2a", buckle: "#f0c040" }, { t: "collar", color: "#b3201c", tee: "#ffffff" }] } },
  BOSS: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#8a5a36" }], wear: { mustache: { kind: "handlebar", color: "#8a5a36" } }, body: { shape: "barrel", base: "#fbf4e4", layers: [{ t: "bow", color: "#c2332b" }, { t: "buttons", color: "#e0a93a", n: 3 }, { t: "chain", color: "#e0a93a" }, { t: "belt", color: "#7a4a2c", buckle: "#f0c040" }] } },
  OILY: DrawnStyle = { ...BOSS, body: { shape: "barrel", base: "#33262a", layers: [{ t: "dots", color: "#fbf4e4" }, { t: "bow", color: "#5a2422" }, { t: "belt", color: "#1c1416", buckle: "#a8842c" }] } },
  CREW = (shirt: string, pants: string): DrawnStyle => ({ hats: [{ t: "brim", crown: [0.42, 0.3, 1], brim: [0.52, 0.05], color: "#ffc53a", band: "#d99a1c", bandH: 0.04, y: -0.26 }], body: { shape: "bean", base: shirt, layers: [{ t: "overalls", color: pants }] } }),
  LEFT = CREW("#f6efe0", "#3f6fa8"), RIGHT = CREW("#f3d9a8", "#3d7a58"), RUNNER = CREW("#ffffff", "#8a5aa8");
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  EARS = { handR: [0.52, 1.5, 0.12] as V3, handL: [-0.52, 1.5, 0.12] as V3, elbowR: [1, -0.1, 0] as V3, elbowL: [-1, -0.1, 0] as V3 },
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, HIPS = { handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 },
  HOLD = { handR: [0.2, 0.62, 0.55] as V3, handL: [-0.1, 0.62, 0.75] as V3 };

// ---------- the tractor with its boom ----------
const LEAN = 0.3217, NOSE = -0.4;
/** where the tip of the boom is: base, the way it points (0 = +z), how far the boom is raised */
const tipOf = ([x, z]: [number, number], a: number, lift: number): V3 => { const r = 0.8 + 4.74 * Math.cos(LEAN + lift); return [x + Math.sin(a) * r, 1.1 + 4.74 * Math.sin(LEAN + lift), z + Math.cos(a) * r]; };
const crane = () => {
  const g = new THREE.Group(), body = model("lift_boom", { px: 2.4 }), tractor = model("tractor", { px: 2.4, line: 1.6 }), boom = body.getObjectByName("boom")!, steel = toon({ color: "#4a4652", coat: "metal" }), rope = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 10), steel), hook = mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 24, 4.6), steel);
  inkAll(hook, { px: 2, edges: false });
  tractor.scale.setScalar(0.5); tractor.position.z = NOSE; body.add(tractor);
  g.add(body, rope, hook);
  return Object.assign(g, { at: (b: [number, number], a: number, lift: number, load: V3, shake = 0, road = 0): void => {
    body.position.set(b[0], 0.012 * shake, b[1]); body.rotation.y = a; boom.rotation.x = -lift; drive(tractor, road / 0.5);
    const A = new THREE.Vector3(...tipOf(b, a, lift)), B = new THREE.Vector3(...load), d = B.clone().sub(A);
    rope.position.copy(A).add(B).multiplyScalar(0.5); rope.scale.y = d.length(); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); hook.position.copy(B);
  } });
};
const nozzle = () => { const g = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.4, 18), toon({ color: "#e8b83a", coat: "metal" }))); inkAll(g, { px: 2.2 }); return g; };
const aimAt = (o: THREE.Object3D, a: V3, b: V3) => { o.position.set(...a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()); };
const NL: V3 = [-1.42, 0.92, 4.85], NR: V3 = [2.55, 0.92, 4.4];
/** a fireman keeps both hands on his nozzle */
const onNozzle = (n: V3) => (p: Pose3): Pose3 => ({ ...p, handR: d2([n[0] - 0.02, n[1] - 0.02, n[2] + 0.06]), handL: d2([n[0] + 0.05, n[1] - 0.09, n[2] + 0.2]) });

const FIRE: Look = { ...SUNSET, sun: [-0.35, 0.62, 0.7], lit: "#ffdcb4", shade: "#8a5c86", cast: "#a86f78", fog: "#f0a878", fogD: [40, 420] }, CLEAR: Look = { ...DAY, sun: [-0.4, 0.75, 0.55], shade: "#94809c", fog: "#cfe0e6", fogD: [40, 460] };

// ---------- 1 · the burning well ----------
const DRUM: V3 = [0.55, 0, 8.6], BOX: V3 = [0.02, 0, 10.72], HEART: V3 = [0.25, 3.1, 1.9];
/** the tractor: it stands off the picture, swings its boom over the drum, and carries it to the fire */
const ride = (t: number) => {
  const u = ease((t - T.drive) / 5.6), P: [number, number][] = [[5.4, 6.5], [6.425, 5.55], [1.75, 6.4]], q = (i: 0 | 1) => (1 - u) ** 2 * P[0][i] + 2 * u * (1 - u) * P[1][i] + u * u * P[2][i],
    a = mix(-0.1, -1.162, ease((t - T.swing) / 1.1)) + (-2.874 + 1.162) * u, b: [number, number] = [q(0), q(1)], tip = tipOf(b, a, 0), up = ease((t - T.hook) / 1.0);
  return { b, a, tip, drum: [t < T.hook ? DRUM[0] : tip[0], 1.05 * up, t < T.hook ? DRUM[2] : tip[2]] as V3, go: u > 0.01 && u < 0.99 ? 1 : 0, road: 5.2 * u };
};
const boomHits = [{ t: T.boom + 0.03, dir: [0, 1] as [number, number], k: 1.6 }];
const heroA: Actor = { style: HERO, script: { seed: 2, hits: boomHits, keys: [
  { t: 0, at: D(-1.75, 9.5), turn: 1.15, handR: [0.34, 1.12, 0.3], handL: [-0.42, 0.1, 0.1], elbowR: [1, -0.6, 0], face: F("lid", "smirk", [0.5, -0.1], -0.2, 0.03) },
  { t: 0.01, at: D(-0.35, 9.0), stepT: 0.5 }, { t: 2.1, turn: 0.4, face: F("lid", "smile", [0, 0], -0.2, 0.04) },
  { t: 3.4, at: D(-2.1, 8.7), turn: -1.2, run: true }, { t: 6.0, turn: 1.3 },
  { t: 6.75, at: D(-0.2, 8.6), turn: 1.2, stepT: 0.42, lean: [0, 0.26], handR: [0.2, 0.42, 1.0], handL: [-0.2, 0.42, 1.0], face: F("lid", "gnash", [0.5, 0.2], -0.3, 0) },
  { t: T.up - 0.1, k: 1.2, turn: 0.7, lean: [0, 0.1], handR: [0.2, 0.7, 0.95], handL: [-0.25, 0.6, 0.95] }, { t: 10.5, turn: 0.15, lean: [0, 0], ...HIPS, face: F("lid", "smirk", [0.2, 0], -0.25, 0.04) },
  { t: 12.9, head: { turn: 0.35 }, face: F("lid", "line", [0.8, 0], -0.1, 0.0) }, { t: 14.4, head: { turn: 0 }, face: F("lid", "line", [0, 0], 0, 0) },
  { t: T.wrap - 0.3, turn: 1.0, handR: [0.15, 0.75, 1.0], handL: [-0.3, 0.55, 1.0], face: F("lid", "line", [0.7, 0.4], -0.2, 0.0) }, { t: 16.6, handR: [0.1, 0.3, 1.05], handL: [-0.3, 0.95, 1.0] }, { t: 17.2, handR: [0.15, 0.9, 1.0], handL: [-0.3, 0.4, 1.0] },
  { t: 17.8, turn: 0.3, handR: [0.55, 1.5, 0.2], handL: [-0.4, 0.05, 0.1], face: F("lid", "smile", [0.4, -0.7], -0.1, 0.05) }, { t: 19.6, handR: [0.7, 1.05, 0.5] },
  { t: 20.2, at: D(-2.0, 9.4), turn: 0.2, ...REST }, { t: 24.4, at: D(0.02, 10.22), turn: 0 }, { t: T.down, k: 1.6, hip: 0.74, lean: [0, 0.12], ...EARS, face: F("chevron", "teeth", [0, 0], 0.3, 0.0) },
  { t: 28.0, k: 1.3, lean: [0, 0.24], face: F("lid", "gnash", [0, 0.5], -0.35, 0.0) }, { t: T.press - 0.1, k: 2, calm: true, lean: [0, 0.4], face: F("chevron", "teeth", [0, 0], -0.4, 0.0) },
  { t: 29.8, k: 1, lean: [0, 0.16], face: F("O", "line", [0, 0], 0.1, 0.05) }, { t: 30.6, head: { tilt: 0.12 }, face: F("lid", "wavy", [0.1, 0.8], 0.3, 0.04) }, { t: 32.0, head: { tilt: 0 }, lean: [0, 0.34], face: F("dot", "o", [0, 0.9], 0.3, 0.05) },
  { t: 34.6, k: 1.1, hip: 1.17, lean: [0, 0], ...HIPS, face: F("lid", "smirk", [0, 0], -0.25, 0.05) }, { t: 36.1, handR: [0.62, 0.95, 0.4], face: F("lid", "grin", [0, 0], -0.2, 0.06) },
] },
  fix: (p, t) => { // on the handle of the box, down with it, twice more in vain
    const w = ease((t - 28.05) / 0.3) * (1 - ease((t - 34.5) / 0.3)); if (w <= 0) return p;
    const y = 0.62 - pressAt(t), g = (s: number): V3 => d2([BOX[0] + s * 0.11, y, BOX[2]]);
    return { ...p, handR: lerp3(p.handR, g(-1), w), handL: lerp3(p.handL, g(1), w) };
  } };
/** how far the handle is down (m) */
const pressAt = (t: number) => { const d = (a: number) => ease((t - a) / 0.09); return 0.2 * (d(T.press) - ease((t - 30.9) / 0.35) + d(31.7) - ease((t - 32.0) / 0.2) + d(32.4) - ease((t - 32.7) / 0.2) + d(T.boom - 0.1)); };
const talk = words.slice(words.findIndex((w) => w.w.includes("Mau")), words.findIndex((w) => w.w.includes("Mau")) + 3).map((w) => ({ t: w.w.replace(/\W/g, ""), f0: w.a * FPS, f1: w.b * FPS }));
const laughing = (t0: number, t1: number) => Array.from({ length: Math.floor((t1 - t0) / 0.24) }, (_, i) => ({ t: t0 + i * 0.24, k: 1.7, calm: true, lean: [0, i % 2 ? -0.22 : -0.1] as [number, number], head: { tilt: i % 2 ? 0.07 : -0.03 } })),
  LAUGH = { handR: [0.42, 0.62, 0.5] as V3, handL: [-0.42, 0.55, 0.5] as V3, face: F("arc", "grin", [0, 0], 0.1, 0.06, { mouthScale: 1.25 }) };
const bossA: Actor = { style: BOSS, script: { seed: 5, hits: boomHits, words: talk, keys: [
  { t: 0, at: D(1.62, 8.45), turn: -0.45, ...HIPS, face: F("lid", "frown", [-0.6, 0], -0.3, 0) }, { t: 10.6, face: F("O", "o", [-0.8, 0.4], 0.1, 0.07) }, { t: T.laugh - 0.1, ...LAUGH }, ...laughing(T.laugh, 12.7),
  { t: 12.75, lean: [0, 0.12], handR: [0.55, 1.0, 0.7], face: F("lid", "smirk", [-0.7, 0], 0.1, 0.06) }, { t: 13.95, ...LAUGH }, ...laughing(14.0, 15.3), { t: 15.5, lean: [0, 0], head: { tilt: 0 }, ...HIPS, face: F("lid", "smirk", [-0.6, 0.2], 0, 0.04) }, { t: 17.2, face: F("O", "line", [-0.2, -0.9], 0.1, 0.05) },
  { t: 20.4, at: D(2.4, 9.4), turn: -0.2 }, { t: 24.4, at: D(0.95, 10.2), turn: -0.1 }, { t: T.down + 0.1, k: 1.5, hip: 0.78, lean: [0, 0.1], ...EARS, face: F("chevron", "teeth", [0, 0], 0.4, 0.0) }, { t: 30.2, face: F("O", "wavy", [-0.5, 0.2], 0.2, 0.05) },
  { t: T.laugh2 - 0.15, k: 1.4, hip: 1.17, ...LAUGH }, ...laughing(T.laugh2 + 0.1, 33.4), { t: T.boom, k: 2, calm: true, lean: [0.1, 0.35], handR: [0.8, 1.2, 0.3], handL: [-0.8, 1.2, 0.3], face: F("O", "teeth", [0, 0], 0.5, 0.09) },
  { t: 34.7, k: 1, lean: [0, -0.06], ...REST, face: F("O", "o", [-0.7, -0.4], 0.3, 0.09, { mouthScale: 1.3 }) },
] } };
const crewKeys = (x: number, z: number, turn: number): Actor["script"]["keys"] => [{ t: 0, at: D(x, z), turn, lean: [0, -0.06], ...HOLD, face: F("lid", "gnash", [turn > 0 ? 0.6 : -0.6, -0.3], -0.3, 0, { sweat: 1 }) }, { t: 5.9, face: F("O", "wavy", [turn > 0 ? 0.6 : -0.6, -0.6], 0.4, 0.05, { sweat: 1 }) }, { t: 7.5, face: F("lid", "gnash", [0, -0.2], -0.3, 0) }, { t: 34.5, face: F("O", "smile", [0, -0.5], 0.1, 0.07) }];
const runnerA: Actor = { style: RUNNER, script: { seed: 8, hits: boomHits, keys: [
  { t: 0, at: D(2.5, 7.4), turn: -1.1, face: F("O", "teeth", [-0.5, 0], 0.4, 0.05) }, { t: T.run, at: D(-3.0, 7.9), run: true, turn: -1.3, handR: [0.6, 1.6, 0.2], handL: [-0.6, 1.6, 0.2], face: F("chevron", "teeth", [-0.5, 0], 0.5, 0.06, { sweat: 1 }) }, { t: 8.5, ...REST },
  { t: 24.0, at: D(-0.92, 10.24), turn: 0.1 }, { t: T.down - 0.1, k: 1.6, hip: 0.72, lean: [0, 0.12], ...EARS, face: F("chevron", "wavy", [0, 0], 0.5, 0.02) }, { t: 30.0, face: F("O", "line", [0.6, 0.2], 0.2, 0.05) }, { t: T.boom, k: 2, face: F("chevron", "teeth", [0, 0], 0.5, 0.05) },
  { t: 34.7, k: 1.5, hip: 1.17, handR: [0.62, 1.7, 0.1], handL: [-0.62, 1.7, 0.1], face: F("arc", "grin", [0, 0], 0, 0.07) },
], jumps: [{ t: 34.95, h: 0.35 }, { t: 35.6, h: 0.3 }] } };
const sumur: Shot<"gurun"> = {
  len: len(0), set: "gurun", focus: [0.2, 0.5, 7.5], r: 9, look: (t) => mixLook(FIRE, CLEAR, ease((t - T.out - 0.2) / 1.2)),
  cam: [st(0, [-1.9, 0.95, 12.7], [-0.95, 2.05, 8], 62), st(3.1, [-1.4, 1.05, 12.4], [-0.55, 2.3, 7.5], 62), st(5.0, [-0.5, 1.7, 11.8], [0, 3.9, 1], 62), st(6.7, [-0.2, 1.65, 12.0], [0.1, 3.5, 1], 62), st(8.7, [0.55, 1.55, 13.0], [0.6, 1.35, 8.5], 60), st(13.0, [0.72, 1.5, 12.7], [0.72, 1.25, 8.5], 58), st(15.2, [0.5, 1.5, 12.3], [0.5, 1.15, 8.5], 58), st(17.6, [0.35, 1.65, 12.6], [0.45, 1.35, 8.5], 58), st(20.0, [0.1, 1.8, 12.4], [0.3, 1.6, 7.5], 58), st(23.6, [-0.5, 2.1, 9.0], [0.1, 1.75, 1.5], 58), st(25.3, [-0.45, 2.3, 8.4], [0.2, 1.9, 1.0], 58), st(26.7, [-0.1, 3.0, 11.6], [0.05, 1.5, 6.5], 60), st(28.3, [0.05, 1.45, 13.9], [0.05, 1.0, 9], 60), st(33.2, [0.05, 1.35, 13.5], [0.05, 1.3, 9], 60), st(34.7, [0.05, 1.7, 14.0], [0.05, 2.2, 6], 62), st(37.1, [0.1, 2.0, 13.0], [0.2, 2.6, 2], 60)],
  gate: { at: HEART, face: [-0.01, 0, 1], near: 0.75, fly: 1.9 },
  hits: [{ t: 10.25, px: 5 }, { t: T.press + 0.08, px: 4 }, { t: T.boom, px: 26 }, { t: T.boom + 0.35, px: 14 }],
  actors: [heroA, bossA, { style: LEFT, script: { seed: 6, keys: crewKeys(-1.75, 5.05, 2.2) }, fix: onNozzle(NL) }, { style: RIGHT, script: { seed: 7, keys: crewKeys(2.85, 4.55, -2.4) }, fix: onNozzle(NR) }, runnerA],
  build: (g) => {
    const fire = pillar(), oil = gusher(), car = crane(), hat = model("cowboy_hat", { px: 2.8 }), bundle = model("dynamite", { px: 2.6 }), nl = nozzle(), nr = nozzle(), box = model("plunger", { px: 2.6 }), handle = box.getObjectByName("handle")!, y0 = handle.position.y, snake = animal("ular", { px: 2.2, eye: 1.7 });
    // the drum: it rolls in, stands up, gets its silver coat and a lid
    const drum = new THREE.Group(), spin = new THREE.Group().add(model("dynamite_drum", { px: 2.8 })), s = signTex("DINAMIT", { w: 0.5, h: 0.2, back: "#fff3d6", ink: "#c21f1a", face: "stencil" }), tag = mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.2, 24, 1, true, -0.82, 1.64), toon({ map: s.map })), silver = toon({ color: "#dfe6ee", shade: "#8e9ab4", spec: 0.9, coat: "metal", side: THREE.DoubleSide }),
      coat = mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.98, 60, 1, true), silver, [0, 0.49, 0]), lid = new THREE.Group().add(mesh(new THREE.SphereGeometry(0.335, 40, 12, 0, 2 * PI, 0, PI / 2), silver)), bands = [0.2, 0.5, 0.8].map((y) => mesh(new THREE.TorusGeometry(0.337, 0.014, 8, 48), toon({ color: "#d8412f" }), [0, y, 0], [PI / 2, 0, 0]));
    tag.position.y = 0.465; tag.userData.noInk = coat.userData.noInk = true; lid.scale.y = 1.0; inkAll(lid, { px: 2.6, edges: false });
    spin.add(tag); drum.add(spin, coat, lid, ...bands);
    // water: at the fire first, then a curtain on both sides of the way
    const at1 = jet(NL, [-0.2, 2.3, 0.5], 0.7, 0.055, 1), at2 = jet(NR, [0.35, 1.9, 0.6], 0.6, 0.055, 2), fan = [0, 1, 2, 3].flatMap((i) => [jet(NL, [-0.85, 0, 3.9 - 0.95 * i], 1.9 - 0.12 * i, 0.045, i), jet(NR, [1.45, 0, 3.6 - 0.95 * i], 1.9 - 0.12 * i, 0.045, i + 2)]);
    const bang = blast({ R: 3.2, seed: 4, dir: [0, 0.8, 0.4], drops: 9 }), bang2 = blast({ R: 2.3, seed: 9, dir: [0, 1, 0], drops: 6 }), star = flash({ R: 9, color: "#fff0b8" }), cloudy = smoke({ R: 1.9, n: 16, life: 5, seed: 3, dir: [0, 0.45, 0], rise: 0.12, top: "#fff4e4", low: "#a88f98" }), bits = splinters({ n: 46, v: 7, dir: [0, 1, 0.6], size: 0.22, seed: 7, floor: -1.4, colors: ["#4a3a3c", "#dfe6ee", "#e8b83a"] }), dust = smoke({ R: 1.3, n: 12, life: 1.8, seed: 6, dir: [0, 0.1, 1], top: "#ffe6bd", low: "#d9a877" });
    put(bang, [0.3, 2.3, 1.2]); put(bang2, [0.1, 4.2, 0.6]); put(star, [0.3, 2.4, 1.6]); put(cloudy, [HEART[0], HEART[1] - 0.35, HEART[2] - 1.1]); put(bits, [0.3, 1.4, 1.4]); put(dust, [0.2, 0.4, 3]);
    const heart = new THREE.Mesh(new THREE.CircleGeometry(0.95, 56), toon({ color: "#ffb04a", glow: 1, coat: false })), glow = halo("#ff9a3a", 4.2, 0.9); heart.userData.noInk = heart.userData.noAO = true; put(heart, HEART); put(glow, [HEART[0], HEART[1], HEART[2] - 0.15]);
    const hot = [0, 1, 2, 3, 4].map((i) => { const m = puff({ seed: 1 + (i % 4), top: "#6b5a60", low: "#3a2e34" }); g.add(m); return m; });
    g.add(fire, oil, car, hat, bundle, nl, nr, hose(NL, -1), hose(NR, 1), put(box, BOX), snake, drum, at1, at2, ...fan, bang, bang2, star, cloudy, bits, dust, heart, glow, contact(BOX[0], BOX[2], 0.3, 0.012, 0.3), ...[[-1.75, 5.05], [2.85, 4.55]].map(([x, z]) => contact(x, z, 0.3, 0.012, 0.3)));
    g.userData.gate = heart;
    const boom = run([[bang, T.boom], [bang2, T.boom + 0.12], [star, T.boom], [cloudy, T.boom + 0.1], [bits, T.boom], [dust, T.boom + 0.15]] as [Fx, number][]);
    return (t, [h, b, , , r], cam) => {
      const power = t < T.boom ? 1 : 1 - ease((t - T.boom - 0.12) / 0.35);
      fire.at(t, power); oil.at(t, t < T.boom ? 0 : 6.6 * ease((t - T.boom - 0.3) / 0.7));
      // the bundle on his shoulder, until he is out of the picture
      bundle.visible = t < 6; { const p = h, hh = m2(headAt(p, HERO, d2(cam)).at(-0.62, 0.42, 0.1)); bundle.position.set(...hh); bundle.rotation.set(0.2, -0.35, 0.22); bundle.scale.setScalar(0.9); }
      // the drum
      const c = ride(t), x = Math.min(DRUM[0], h.hips[0] / 2 + 0.72), up = ease((t - T.up) / 0.5), lie = 1 - up;
      drum.visible = t > 6.3 && t < T.boom; spin.rotation.y = -(x - DRUM[0]) / 0.305; drum.rotation.set((PI / 2) * lie, 0, 0.03 * Math.sin(t * 2.6) * ease((t - T.hook - 0.3) / 0.6));
      if (t < T.hook) drum.position.set(x, 0.305 * lie, DRUM[2] - 0.47 * lie); else drum.position.set(...c.drum);
      const w = ease((t - T.wrap) / 1.35); coat.visible = w > 0.01; (coat.geometry as THREE.BufferGeometry).setDrawRange(0, 6 * Math.round(60 * w)); coat.rotation.y = -2.2 * (1 - w);
      const l = ease((t - 17.35) / 0.35); lid.visible = l > 0.01; lid.position.y = 0.97 + 1.6 * (1 - l); lid.scale.set(1, 0.9, 1); bands.forEach((q, i) => { const k = pop(t, 17.3 + 0.1 * i); q.visible = k > 0.01; q.scale.setScalar(Math.max(1e-3, k)); });
      if (t > T.boom) c.a -= 1.35 * ease((t - T.boom) / 0.7); // the blast throws the boom aside
      c.tip = tipOf(c.b, c.a, 0);
      const free: V3 = [c.tip[0] + 0.12 * Math.sin(t * 2.1) * +(t < T.hook), 1.42, c.tip[2]], top: V3 = [c.drum[0], c.drum[1] + 1.3, c.drum[2]];
      car.at(c.b, c.a, 0, t < T.hook ? lerp3(free, [DRUM[0], 1.3, DRUM[2]], ease((t - T.hook + 0.5) / 0.4)) : t < T.boom ? top : [c.tip[0], 2.1, c.tip[2]], c.go * Math.sin(t * 40), c.road);
      // hoses
      const first = ease((t - T.water) / 0.5) * (1 - ease((t - T.curtain) / 0.4)), wall = ease((t - T.curtain) / 0.8) * (1 - ease((t - 28.2) / 0.5));
      at1.at(t, first); at2.at(t, first); fan.forEach((j) => j.at(t, wall));
      aimAt(nl, NL, [mix(-0.9, -1.2, wall), mix(1.6, 2.0, wall), 3.8]); aimAt(nr, NR, [mix(1.9, 2.3, wall), mix(1.5, 1.9, wall), 3.4]);
      // the hat of the boss, until the blast takes it
      const o = onHead(b, BOSS, cam, 0.4), a = t - T.boom - 0.06, hp = m2(o.p as V3);
      if (a < 0) { hat.position.set(...hp); hat.rotation.set(0.12, 0, o.tilt); } else { hat.position.set(hp[0] + 1.5 * a, 1.75 + 4.6 * a - 3.2 * a * a, 10.3 + 1.7 * a); hat.rotation.set(5 * a, 4 * a, -6 * a); }
      hat.visible = a < 1.9;
      // the runner's hat smokes
      const rh = m2(headAt(r, RUNNER, d2(cam)).at(0, -0.62, 0.05)); hot.forEach((m, i) => { const u = (t * 1.5 + i / 5) % 1, k = 0.18 + 0.5 * u; m.visible = t > 4.2 && t < 8; m.position.set(rh[0] + 0.55 * u, rh[1] + 0.7 * u, rh[2]); m.scale.set(k, k, 1); (m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.9 * clamp(u * 6) * clamp((1 - u) * 2); });
      // the box, the snake
      handle.position.y = y0 - pressAt(t);
      snake.visible = t > T.snake && t < T.boom; snake.position.set(-1.45, 0, 11.05); snake.scale.setScalar(1.6); snake.at((t - T.snake) * FPS);
      boom(t);
      const k = ease((t - 35.0) / 0.6); heart.scale.setScalar(Math.max(1e-3, k * (1 + 0.03 * Math.sin(t * 9)))); heart.visible = glow.visible = k > 0.01; glow.scale.setScalar(4.2 * Math.max(0.01, k));
      const lum = 0.85 * power + 1.4 * Math.exp(-5 * Math.max(0, t - T.boom)) * +(t > T.boom);
      return [{ pos: [0, 4, 1.5], color: "#ff8a30", strength: lum * (1 + 0.06 * Math.sin(t * 19)), reach: 13 }];
    };
  },
};

// ---------- 2 · the heart of the blast ----------
const RING: V3 = [CANDLE[0], 1.72, CANDLE[2] + 0.1];
const blower: Actor = { style: HERO, script: { seed: 11, keys: [
  { t: 0, at: D(CANDLE[0] - 0.62, CANDLE[2] - 0.62), turn: 0.5, handR: [0.3, 0.72, 0.6], handL: [-0.3, 0.72, 0.6], face: F("lid", "smile", [0.6, 0.3], 0, 0.04) }, { t: a1(45.7), k: 1.3, lean: [0, -0.12], face: F("O", "o", [0.6, 0.2], 0.1, 0.07, { cheeks: [0.5, 0.5] }) },
  { t: a1(T.blow), k: 1.7, lean: [-0.12, 0.3], face: F("chevron", "o", [0.6, 0.2], -0.1, 0.03, { cheeks: [0.15, 0.15], mouthScale: 0.7 }) }, { t: a1(47.1), k: 1, lean: [0, 0.02], face: F("lid", "smirk", [0, 0], -0.2, 0.05) } ] } };
const jantung: Shot<"inti"> = {
  len: len(1), set: "inti", focus: [1.6, 1, 0.3], r: 5, enter: 1.0, look: () => ({ ...CLEAR, sun: [-0.35, 0.7, 0.62], lit: "#fff4de", shade: "#d79a78", cast: "#d79a78", fogD: [60, 200] }),
  cam: [st(0, [0, 2.15, 6.0], [0, 2.1, 0], 58), st(a1(41.3), [0.05, 2.1, 5.75], [0, 2.1, 0], 58), st(a1(42.6), [0, 2.1, 6.0], [0, 2.05, 0], 60), st(a1(44.6), [0.15, 2.0, 5.2], [0.05, 1.85, 0], 58), st(a1(46.3), [CANDLE[0] - 0.12, 1.5, 3.7], [CANDLE[0] - 0.18, 1.35, 0.2], 54), st(len(1), [CANDLE[0], 1.6, 3.3], [CANDLE[0] - 0.02, 1.6, 0.2], 54)],
  gate: { at: RING, face: [0, -0.02, 1], near: 0.26, fly: 1.7 }, hits: [{ t: a1(T.push), px: 14 }], actors: [blower],
  build: (g) => {
    const guy = tongue(1, 3.4), face = [facePlane("tough", 0.62), facePlane("calm", 0.62), facePlane("sulk", 0.62)], wick = tongue(4, 2.6), dark = (o: THREE.Group, px = 3.2) => (inkAll(o, { px, edges: false }), o);
    const drip = dark(new THREE.Group().add(mesh(new THREE.LatheGeometry([[0, -0.42], [0.22, -0.38], [0.36, -0.22], [0.38, -0.05], [0.27, 0.2], [0.1, 0.45], [0, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 40), OIL()))),
      wind = dark(new THREE.Group().add(...[[0, 0, 0.36], [-0.32, -0.04, 0.26], [0.32, -0.03, 0.27], [-0.14, 0.2, 0.26], [0.18, 0.19, 0.26]].map(([x, y, r]) => mesh(new THREE.SphereGeometry(r, 26, 18), toon({ color: "#bfe6fb", shade: "#7fb6de", glow: 0.35, coat: false }), [x, y, 0])))),
      warm = dark(new THREE.Group().add(mesh(new THREE.SphereGeometry(0.26, 30, 20), toon({ color: "#e8322a", spec: 0.7, coat: false }), [0, -0.38, 0]), mesh(new THREE.CapsuleGeometry(0.13, 0.86, 8, 22), toon({ color: "#fdf8ee", coat: "paper" }), [0, 0.2, -0.02]), mesh(new THREE.CapsuleGeometry(0.06, 0.62, 8, 16), toon({ color: "#e8322a", coat: false }), [0, 0.06, 0.1])));
    const sign = (s: string, w: number) => { const q = new THREE.Group().add(board(w, 0.26, 0.05, wood("#a5643a"), paint("wood"))), f = mesh(new THREE.PlaneGeometry(w - 0.06, 0.2), toon({ map: signTex(s, { w: w - 0.06, h: 0.2, back: "#fff3d6", ink: "#7a2a20", face: "roman" }).map, glow: 0.4 }), [0, 0, 0.03]); inkAll(q, { px: 2.4 }); f.userData.noInk = true; q.add(f); return q; };
    const three = [[drip, sign("MINYAK", 0.86), T.fuel, [-0.95, 2.35, 0.3], [-4.2, 3.1, 0.6], 42.75], [wind, sign("UDARA", 0.8), T.air, [0.95, 2.35, 0.3], [4.2, 3.1, 0.6], 42.25], [warm, sign("PANAS", 0.8), T.heat, [0, 3.45, 0], [0, 7.5, 0], 43.2]] as [THREE.Group, THREE.Group, number, V3, V3, number][];
    const ring = mesh(new THREE.TorusGeometry(1, 0.07, 16, 72), toon({ color: "#fff6dc", glow: 0.9, coat: false })), ring2 = ring.clone(), bang = blast({ R: 0.85, seed: 6, dir: [0, 0.2, 1] }), star = flash({ R: 3.4, color: "#fff0b8" }), out = smoke({ R: 0.26, n: 9, life: 1.3, seed: 3, dir: [0, 1, 0], top: "#ffffff", low: "#c9bfc9" }), breath = smoke({ R: 0.13, n: 8, life: 0.7, seed: 5, dir: [1.4, -0.12, 0.35], rise: 0, top: "#ffffff", low: "#dfeaf2" });
    const flock = Array.from({ length: 14 }, (_, i) => { const oilish = i % 2 === 0, m = mesh(new THREE.SphereGeometry(oilish ? 0.09 : 0.12, 16, 12), oilish ? OIL() : toon({ color: "#bfe6fb", shade: "#7fb6de", glow: 0.35, coat: false })), q = dark(new THREE.Group().add(m), 2.4); q.userData.a = (i / 14) * 2 * PI + 0.2; return q; });
    const hoop = new THREE.Group().add(mesh(new THREE.TorusGeometry(0.23, 0.045, 14, 48), toon({ color: "#f4eef2", shade: "#bdb2c4", glow: 0.3, coat: false }))), hole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), toon({ color: "#cfe6f0", glow: 1, opacity: 0, coat: false }));
    hole.userData.noInk = hole.userData.noAO = true; dark(hoop, 2.6);
    face.forEach((f) => { f.position.set(0, 0.36, 0.42); guy.add(f); });
    g.add(guy, wick, ring, ring2, put(bang, [0, 1.75, 0.5]), put(star, [0, 1.8, 0.7]), put(out, [0, 1.3, 0.3]), breath, ...flock, ...three.flatMap(([o, s]) => [o, s]), put(hoop, RING), put(hole, RING), contact(CANDLE[0] - 0.62, CANDLE[2] - 0.62, 0.3));
    g.userData.gate = hole;
    return (t, [p], cam) => {
      const k = 1.55 * (1 + 0.12 * ease((t - a1(T.heat) - 0.4) / 0.4)) * (1 - 0.35 * ease((t - a1(42.6)) / 1.2)) * (1 - ease((t - a1(T.alone)) / (T.gone - T.alone)));
      guy.position.set(0.03 * Math.sin(t * 5), 1.05, 0.02); guy.at(t, k, 0.12 * Math.sin(t * 30) * Math.exp(-3 * Math.max(0, t - a1(T.push))) * +(t > a1(T.push)));
      face[0].visible = t < a1(T.heat); face[1].visible = t >= a1(T.heat) && t < a1(T.push); face[2].visible = t >= a1(T.push);
      three.forEach(([o, s, on, home, far, go], i) => {
        const from: V3 = i === 2 ? [0, 6.4, 0] : [home[0] * 3.4, 2.7, 0.3], a = t - a1(on) + 0.35, inn = 1 - Math.exp(-7 * Math.max(0, a)) * Math.cos(7 * Math.max(0, a)), off = ease((t - a1(go)) / 1.15), q = lerp3(lerp3(from, home, inn), far, off), sh = t > a1(T.push) && t < a1(go) + 0.2 ? 0.03 * Math.sin(t * 60) : 0;
        o.visible = s.visible = a > 0 && off < 1; o.position.set(q[0] + sh, q[1] + 0.05 * Math.sin(t * 2.4 + i * 2), q[2]); o.rotation.z = (i === 1 ? -1 : 1) * 2.4 * off * +(i < 2); s.position.set(q[0] + sh, q[1] - (i === 2 ? -1.0 : 0.72), q[2] + 0.1); s.rotation.z = o.rotation.z * 0.5;
      });
      [ring, ring2].forEach((r, i) => { const a = (t - a1(T.push) - 0.16 * i) / 1.1; r.visible = a > 0 && a < 1; r.position.set(0, 1.8, 0.4); r.scale.setScalar(0.2 + 4.6 * (1 - (1 - clamp(a)) ** 2)); });
      flock.forEach((q, i) => { const a = t - a1(T.push) - 0.1, d = 0.5 + 3.6 * (1 - Math.exp(-1.5 * Math.max(0, a))); q.visible = a > 0 && a < 2.6; q.position.set(Math.cos(q.userData.a) * d, 1.8 + Math.sin(q.userData.a) * d, 0.5 + 0.1 * (i % 3)); });
      bang.at(t - a1(T.push)); star.at(t - a1(T.push)); out.at(t - a1(T.gone) + 0.1);
      const b = t - a1(T.blow), m = mouthOf(p, HERO, cam, 0.2); breath.position.set(...m); breath.at(b);
      wick.position.set(CANDLE[0], 1.27, CANDLE[2]); wick.at(t, 0.3 * (1 - ease((t - a1(T.candle) + 0.2) / 0.22)), -0.7 * ease(b / 0.15));
      const h = ease((t - a1(T.candle)) / 0.9); hoop.visible = h > 0.01; hoop.scale.setScalar(Math.max(1e-3, 0.15 + 0.85 * h)); hole.scale.setScalar(Math.max(1e-3, 0.15 + 0.85 * h)); hole.visible = h > 0.02; hoop.position.y = hole.position.y = mix(1.33, RING[1], h);
      return [{ pos: [CANDLE[0], 1.4, CANDLE[2] + 0.3], color: "#ffb04a", strength: 0.45 * (1 - ease((t - a1(T.candle)) / 0.2)), reach: 1.4 }];
    };
  },
};

// ---------- 3 · shut it ----------
const VALVE = { y: 0.7, z: 0.78, R: 0.62 }, wheelAt = (t: number) => -2.3 * (ease((t - a2(T.turn)) / 1.0) + ease((t - a2(59.05)) / 0.95) + ease((t - a2(60.15)) / 1.0));
/** hands on the rim: they go with it and take a new hold */
const onRim = (r: number, l: number): Actor["fix"] => (p, t) => {
  const w = ease((t - a2(T.seat) - 0.05) / 0.35) * (1 - ease((t - a2(61.5)) / 0.3)); if (w <= 0) return p;
  const s = (((wheelAt(t) % 0.7) + 0.7) % 0.7) - 0.35, rim = (a: number): V3 => d2([Math.cos(a + s) * VALVE.R, MOUTH + VALVE.y + Math.sin(a + s) * VALVE.R, VALVE.z + 0.05]);
  return { ...p, handR: lerp3(p.handR, rim(r), w), handL: lerp3(p.handL, rim(l), w) };
};
const both = (...f: NonNullable<Actor["fix"]>[]): Actor["fix"] => (p, t, c) => f.reduce((q, g) => g(q, t, c), p);
const N3L: V3 = [-1.55, 0.92, 3.6], N3R: V3 = [1.75, 0.92, 3.3], still = F("O", "line", [0, -0.3], 0.3, 0.06, { cheeks: [0.45, 0.45], sweat: 1 });
const letGo = (n: V3, until: number): NonNullable<Actor["fix"]> => (p, t) => { const w = 1 - ease((t - a2(until)) / 0.25), q = onNozzle(n)(p); return { ...p, handR: lerp3(p.handR, q.handR, w), handL: lerp3(p.handL, q.handL, w) }; };
const drift = wobble(4, 0.02), bob = wobble(9, 0.025);
const EMBER = (t: number): V3 => { const u = clamp((t - a2(T.spark)) / (T.hit - T.spark)); return [mix(1.35, 0.42, u) + 0.3 * (1 - u) * drift(t * FPS), 2.75 - 1.15 * u + 0.18 * (1 - u) * bob(t * FPS), 1.1]; };
const tutup: Shot<"gurun"> = {
  len: len(2), set: "gurun", look: () => CLEAR, focus: [0, 0.6, 3], r: 8, enter: 1.2,
  cam: [st(0, [0.1, 1.85, 9.4], [0, 2.5, 0], 58), st(a2(50.2), [0.25, 1.8, 8.6], [0.1, 2.2, 0], 58), st(a2(51.6), [0.12, 1.65, 9.1], [0.1, 1.75, 1.0], 57), st(a2(53.6), [0.1, 1.6, 8.8], [0.1, 1.7, 1.0], 57), st(a2(55.6), [0.15, 1.95, 8.2], [0.1, 2.2, 0], 58), st(a2(57.5), [0.05, 1.8, 7.0], [0.05, 1.85, 0], 58), st(a2(60.9), [-0.05, 1.7, 5.6], [0, 1.6, 0.4], 58), st(a2(62.1), [0.0, 1.6, 6.2], [0.0, 1.5, 1.5], 57), st(a2(63.8), [0.2, 1.4, 7.6], [0.1, 1.2, 4.4], 54), st(a2(66.6), [0.1, 1.35, 7.35], [0.05, 1.2, 4.4], 53), st(len(2), [0.09, 1.34, 7.1], [0.08, 1.2, 4.4], 52)],
  hits: [{ t: a2(T.seat), px: 10 }, { t: a2(T.shut), px: 5 }],
  actors: [
    { style: HERO, script: { seed: 21, keys: [
      { t: 0, at: D(-0.66, 5.2), turn: 0.5, ...HIPS, face: F("O", "line", [0.4, -0.6], 0.2, 0.05) }, { t: a2(50.9), k: 1.4, face: still }, { t: a2(54.6), at: D(-1.0, 0.95), turn: 0.9, stepT: 0.36, ...REST, face: F("lid", "gnash", [0.5, 0], -0.3, 0) },
      { t: a2(T.turn), lean: [-0.1, 0.12], face: F("chevron", "gnash", [0.5, 0], -0.4, 0, { sweat: 1 }) }, { t: a2(59.0), lean: [0.08, 0.05] }, { t: a2(59.4), lean: [-0.12, 0.14] }, { t: a2(60.2), lean: [0.08, 0.05] }, { t: a2(60.6), lean: [-0.12, 0.14] }, { t: a2(61.6), lean: [0, 0], ...REST, face: F("lid", "o", [0.3, -0.3], 0, 0.05) },
      { t: a2(61.5), at: D(-0.42, 4.42), turn: 0.4, stepT: 0.42, face: F("lid", "smile", [0.2, 0], 0, 0.04) }, { t: a2(64.5), turn: 0.75, ...HIPS, face: F("lid", "line", [0.8, 0.1], -0.1, 0.01) }, { t: a2(T.lean), k: 1.1, lean: [0.05, -0.14], face: F("O", "o", [0.9, 0.1], 0, 0.06, { cheeks: [0.55, 0.55] }) },
      { t: a2(T.puff) - 0.1, k: 1.7, lean: [-0.2, 0.22], face: F("chevron", "o", [0.9, 0.1], -0.2, 0.02, { cheeks: [0.15, 0.15], mouthScale: 0.7 }) }, { t: a2(68.0), k: 1, lean: [0, 0], face: F("lid", "smirk", [0.3, 0], -0.25, 0.05) } ] }, fix: onRim(PI * 0.78, PI * 1.12) },
    { style: OILY, script: { seed: 22, keys: [
      { t: 0, at: D(0.84, 5.15), turn: -0.35, ...REST, face: F("O", "frown", [-0.5, -0.5], 0.4, 0.07, { bits: { color: "#2b1d1c", n: 9 } }) }, { t: a2(50.9), k: 1.4, face: { ...still, bits: { color: "#2b1d1c", n: 9 } } }, { t: a2(55.0), face: F("lid", "wavy", [-0.5, -0.3], 0.3, 0.03, { bits: { color: "#2b1d1c", n: 9 } }) },
      { t: a2(55.4), at: D(2.1, 4.6), turn: -0.4 }, { t: a2(60.9), at: D(0.55, 4.5), turn: -0.25 }, { t: a2(62.5), handR: [0.42, 0.95, 0.62], elbowR: [1, -0.6, 0], face: F("arc", "smile", [-0.2, 0.2], 0, 0.06) }, { t: a2(63.3), k: 1.2, handR: [0.3, 1.2, 0.72], face: F("lid", "smirk", [-0.3, 0.7], 0, 0.04) }, { t: a2(64.75), k: 0.9, handR: [0.5, 0.4, 0.3], lean: [0, -0.1], face: F("arc", "smirk", [0, 0], 0, 0.07) },
      { t: a2(66.2), lean: [0, 0], face: F("lid", "smirk", [-0.7, 0], 0.1, 0.06) }, { t: a2(T.puff) + 0.05, k: 2, lean: [0.0, -0.18], face: F("chevron", "line", [0, 0], 0.4, 0.05) }, { t: a2(T.last) + 0.1, k: 1.3, lean: [0, 0], face: F("O", "line", [-0.5, 0.5], 0.3, 0.09) } ] } },
    { style: LEFT, script: { seed: 23, keys: [{ t: 0, at: D(-1.85, 3.85), turn: 1.9, ...HOLD, face: F("lid", "gnash", [0.6, -0.4], -0.2, 0) }, { t: a2(50.9), face: still }, { t: a2(54.2), k: 1.5, face: F("lid", "gnash", [0.6, 0], -0.4, 0) }, { t: a2(56.0), at: D(-0.02, 1.62), turn: 2.7, stepT: 0.34, hip: 0.8 }, { t: a2(57.4), hip: 0.72, face: F("chevron", "gnash", [0, -0.6], -0.4, 0, { sweat: 1 }) }, { t: a2(61.7), at: D(-1.7, 2.2), turn: 0.4, hip: 1.17, ...REST, face: F("lid", "o", [0, 0], 0.1, 0.05) }] }, fix: both(letGo(N3L, 55.8), onRim(PI * 1.34, PI * 1.62)!) },
    { style: RIGHT, script: { seed: 24, keys: [{ t: 0, at: D(2.05, 3.55), turn: -1.9, ...HOLD, face: F("lid", "gnash", [-0.6, -0.4], -0.2, 0) }, { t: a2(50.9), face: still }, { t: a2(54.2), k: 1.5, face: F("lid", "gnash", [-0.6, 0], -0.4, 0) }, { t: a2(56.0), at: D(1.02, 0.95), turn: -0.9, stepT: 0.36 }, { t: a2(57.6), face: F("chevron", "gnash", [-0.5, 0], -0.4, 0, { sweat: 1 }) }, { t: a2(59.0), lean: [0.1, 0.05] }, { t: a2(59.4), lean: [-0.1, 0.12] }, { t: a2(60.2), lean: [0.1, 0.05] }, { t: a2(61.7), lean: [0, 0], ...REST, face: F("lid", "o", [-0.3, -0.3], 0.1, 0.05) }, { t: a2(62.4), at: D(1.8, 1.6) }] }, fix: both(letGo(N3R, 55.8), onRim(-0.12 * PI, 0.22 * PI)!) },
  ],
  build: (g) => {
    const oil = gusher(), car = crane(), valve = model("big_valve", { px: 2.8 }), wheel = valve.getObjectByName("wheel")!, nl = nozzle(), nr = nozzle(), j1 = jet(N3L, [-0.2, 1.3, 0.6], 0.5, 0.05, 1), j2 = jet(N3R, [0.42, 1.55, 1.0], 0.55, 0.05, 2), ember = mesh(new THREE.SphereGeometry(0.05, 16, 12), toon({ color: "#ffd45a", glow: 1, coat: false })), gl = halo("#ff8a2a", 0.9, 1), tail = sparks({ n: 14, v: 0.7, life: 0.6, loop: true, seed: 4, dir: [0.3, 0.5, 0], color: "#ffb04a" }), hiss = smoke({ R: 0.35, n: 9, life: 1.2, seed: 7, dir: [0, 1, 0], top: "#ffffff", low: "#cfdbe8" }), clang = smoke({ R: 0.5, n: 10, life: 0.9, seed: 8, dir: [0, 0.1, 1], top: "#ffffff", low: "#d9c0a8" });
    // hot things round the well: ends of the beams that glow, warm air
    const coals = ([[-1.0, 0.95, -0.4], [1.15, 1.05, -0.7], [1.35, 0.28, 1.2], [-1.5, 0.25, 1.2]] as V3[]).map((p) => { const q = new THREE.Group().add(mesh(new THREE.IcosahedronGeometry(0.15, 1), toon({ color: "#ff6a1f", glow: 1, coat: false })), halo("#ff6a20", 1.1, 0.7)); return put(q, p); }), haze = coals.map((c, i) => { const s = Array.from({ length: 3 }, (_, k) => { const m = puff({ seed: 1 + ((i + k) % 4), top: "#fff4e6", low: "#d9c8c0" }); g.add(m); return m; }); return { s, p: c.position }; });
    const pools = mesh(new THREE.CircleGeometry(2.1, 48), OIL(), [0, 0.02, 0.4], [-PI / 2, 0, 0]); pools.scale.set(1.2, 0.8, 1); pools.userData.noInk = true; pools.castShadow = false;
    const cigar = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.3, 20), toon({ color: "#8a5230", coat: "leaf" })), mesh(new THREE.CylinderGeometry(0.0365, 0.0365, 0.04, 20), toon({ color: "#e8b83a" }), [0, -0.05, 0])), tip = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 20), toon({ color: "#ff5a1f", glow: 1, coat: false }), [0, 0.155, 0]), small = tongue(7, 2.6), lighter = new THREE.Group().add(mesh(new THREE.BoxGeometry(0.09, 0.15, 0.05), toon({ color: "#e8b83a", coat: "metal" }))), lit = tongue(8, 2.2), breath = smoke({ R: 0.12, n: 9, life: 0.75, seed: 5, dir: [1.8, 0, 0.2], rise: 0, top: "#ffffff", low: "#dfeaf2" }), end = smoke({ R: 0.13, n: 8, life: 1.6, seed: 9, dir: [0.2, 1, 0], rise: 0.35, top: "#ffffff", low: "#c9bfc9" }), drop = mesh(new THREE.SphereGeometry(0.05, 16, 12), OIL());
    inkAll(cigar, { px: 2.4 }); inkAll(lighter, { px: 2.2 }); cigar.add(tip);
    g.add(oil, car, valve, nl, nr, hose(N3L, -1), hose(N3R, 1), j1, j2, ember, gl, tail, hiss, put(clang, [0, 1.05, 0.4]), ...coals, pools, cigar, small, lighter, lit, breath, end, drop);
    return (t, [h, b], cam) => {
      const sitDown = ease((t - a2(T.lower) - 0.75) / 0.45), sw = ease((t - a2(54.9)) / 1.9), a = mix(-3.05, -2.004, sw), base: [number, number] = [4.095, 1.894], tipP = tipOf(base, a, 0.35), vy = mix(1.95, MOUTH, sitDown);
      valve.position.set(tipP[0] * (1 - sitDown), vy, tipP[2] * (1 - sitDown)); wheel.rotation.z = wheelAt(t); valve.rotation.y = 0.5 * (1 - sw);
      car.at(base, a, 0.35, [valve.position.x, vy + 1.42, valve.position.z]); clang.at(t - a2(T.seat));
      const turn = -wheelAt(t) / 6.9, high = 6.6 * (1 - 0.94 * turn) * (1 - ease((t - a2(T.shut) + 0.3) / 0.3)); oil.at(t, high, mix(MOUTH, MOUTH + 1.35, sitDown));
      // the jets: at the hot sand, on the spark, all the time till the tap comes
      const on = ease((t - a2(53.95)) / 0.45) * (1 - ease((t - a2(55.6)) / 0.3)); j1.at(t, on); j2.at(t, on); aimAt(nl, t < a2(55.9) ? N3L : [N3L[0], 0.1, N3L[2]], [-0.8, 1.5, 2.2]); aimAt(nr, t < a2(55.9) ? N3R : [N3R[0], 0.1, N3R[2]], [1.1, 1.6, 2.2]);
      const e = EMBER(t), live = t > a2(T.spark) - 2 && t < a2(T.hit); ember.visible = gl.visible = tail.visible = live; ember.position.set(...e); ember.scale.setScalar(1 + 0.25 * Math.sin(t * 25)); gl.position.set(...e); gl.scale.setScalar(0.9 + 0.2 * Math.sin(t * 19)); tail.position.set(...e); tail.at(t); hiss.position.set(...EMBER(a2(T.hit))); hiss.at(t - a2(T.hit));
      const cool = 1 - ease((t - a2(54.6)) / 1.0); coals.forEach((c, i) => { c.scale.setScalar(Math.max(1e-3, cool * (1 + 0.08 * Math.sin(t * 7 + i)))); c.visible = cool > 0.01; }); haze.forEach(({ s, p }, i) => s.forEach((m, k) => { const u = (t * 0.6 + k / 3 + i * 0.17) % 1, z = 0.3 + 0.8 * u; m.position.set(p.x + 0.1 * Math.sin(t * 3 + k), p.y + 1.3 * u, p.z + 0.1); m.scale.set(z, z, 1); (m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.5 * clamp(u * 5) * clamp((1 - u) * 2) * (1 - ease((t - a2(56.5)) / 1)); }));
      // one last drop in the silence
      const f = t - a2(61.95); drop.visible = f > -0.5 && f < 0.6; drop.position.set(0.36, Math.max(0.05, 2.3 - (f > 0 ? 4.9 * f * f : 0)), 0.16); drop.scale.setScalar(clamp((f + 0.5) / 0.3) + 1e-3);
      // the cigar
      const m = mouthOf(b, OILY, cam, 0.14), A: V3 = [m[0] - 0.07, m[1], m[2] + 0.03], B: V3 = [A[0] - 0.3, A[1] + 0.05, A[2] + 0.06], has = t > a2(60.5); cigar.visible = has; aimAt(cigar, lerp3(A, B, 0.42), B); cigar.position.set(...lerp3(A, B, 0.42));
      const burn = ease((t - a2(T.light) - 0.35) / 0.5) * (1 - ease((t - a2(T.last) + 0.35) / 0.3)); tip.visible = burn > 0.05; small.position.set(B[0] + 0.01, B[1] - 0.005, B[2]); small.at(t, 0.24 * burn, 0.9 * ease((t - a2(T.puff)) / 0.2) * -1);
      const hand = m2(b.handR), show = t > a2(62.3) && t < a2(65.1); lighter.visible = show; lighter.position.set(hand[0], hand[1] + 0.07, hand[2] + 0.05); lit.position.set(hand[0], hand[1] + 0.14, hand[2] + 0.05); lit.at(t, show ? 0.17 * ease((t - a2(63.3)) / 0.1) * (1 - ease((t - a2(64.7)) / 0.1)) : 0);
      const hm = mouthOf(h, HERO, cam, 0.2); breath.position.set(...hm); breath.at(t - a2(T.puff)); end.position.set(...B); end.at(t - a2(T.last) + 0.15);
      return [{ pos: B, color: "#ffb04a", strength: 0.35 * burn, reach: 0.7 }, { pos: e, color: "#ff9a3a", strength: live ? 0.4 : 0, reach: 1.1 }];
    };
  },
};

export const SHOTS = [sumur, jantung, tutup] as Shot[], film = toonFilm({ gurun, inti } as Record<string, () => THREE.Group>, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await Promise.all([loadAnimals(url), loadVehicles(url, ["tractor", "tank_truck", "machine_truck", "pickup"])]); await film.init(gl, url); };
