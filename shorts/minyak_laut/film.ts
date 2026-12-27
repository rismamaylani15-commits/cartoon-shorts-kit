// Minyak laut · THE FILM: one flying take. A captain pours fish oil into a storm: through the oil to the skin of the sea, back up to ten saved men, to a scholar and his tank, and to a sailor
// asleep with the barrel. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { bucket, contact, mesh, oakBarrel, pool } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { inkAll } from "../../kit/toon/ink";
import { signTex } from "../../kit/toon/tex";
import { halo, splinters } from "../../kit/toon/fx";
import { hold } from "../../kit/drawn/actions";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import type { Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { BOARD4, BUNK, CLEARING, DAVIT, DECK_Z, LAB, MACRO, PH, PHOTO, SEA_Y, STORM, TANK, WALL, afloat, clock, foto, kamar, kapal, keg, kulit, lab, tank, years } from "./sets";
import { pour, splash, waveH, type Sea } from "./sea";
import { crest, skinH, type Skin } from "./skin";
import WORDS from "./words_id.json";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI,
  clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((PI * (t - a)) / (b - a))), d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 26.1, 43.0, 54.05, 58.85], END = 63.9,
  T = { bolt: 2.72, crush: 11.12, joke: 13.6, flip: 14.32, laugh: 15.02, m5: 17.15, slam: 18.85, m10: 19.72, pray: 20.6, m20: 22.34, calm: 23.9,
    ask: 26.19, wind: 30.45, grab: 31.75, push: 32.5, fling: 33.3, drop: 33.3, splat: 33.72, back: 37.55, feel: 38.75, run: 39.4, slip: 39.92, tiles: 40.6, jog: 40.9, fall2: 41.85,
    swell: 46.35, lower: 47.15, wet: 48.4, g1: 49.35, g2: 50.05, g3: 50.85, flash: 53.5, write: 54.9, years: 56.55, eureka: 57.55, pat: 61.2 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], at = (i: number) => (t: number) => t - START[i], b2 = at(1), b3 = at(2), b4 = at(3), b5 = at(4);
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  DOWN = { elbowR: [0.6, -1, -0.1] as V3, elbowL: [-0.6, -1, -0.1] as V3 }, REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, HIPS = { handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 },
  UP = { handR: [0.6, 1.4, 0.15] as V3, handL: [-0.6, 1.4, 0.15] as V3, elbowR: [1, 0.1, 0] as V3, elbowL: [-1, 0.1, 0] as V3 }, PRAY = { handR: [0.05, 0.72, 0.42] as V3, handL: [-0.05, 0.72, 0.42] as V3, elbowR: [1, -0.6, 0] as V3, elbowL: [-1, -0.6, 0] as V3 };
/** the words of the voice between two seconds, for the mouth of the one who says them in shot i */
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));

// ---------- the people ----------
const KAPTEN: DrawnStyle = { hats: [{ t: "cop", color: "#22386b", hair: "#d9d4d2" }], wear: { beard: "#f1eeea" }, body: { shape: "barrel", base: "#24427e", layers: [{ t: "open", color: "#f6efe2" }, { t: "buttons", color: "#f0c23c", n: 4 }] } },
  USIL: DrawnStyle = { hats: [{ t: "knit", color: "#e04b1f", tail: "pom" }], body: { shape: "bean", base: "#f3eef2", layers: [{ t: "stripes", color: "#2c74cf" }] } },
  KOKI: DrawnStyle = { hats: [{ t: "bandana", color: "#f4efe6" }], wear: { mustache: { kind: "walrus", color: "#5a3324" } }, body: { shape: "barrel", base: "#e8980f", layers: [] } },
  KELASI: DrawnStyle = CAST.greenSailor, MUALIM: DrawnStyle = CAST.navySailor,
  ANGIN: DrawnStyle = { hats: [{ t: "hair", style: "tuft", color: "#ffffff" }], skin: "#d3ecff", sleeve: "#4f8fc4", body: { shape: "barrel", base: "#8cc8f2", layers: [{ t: "stripes", color: "#e4f5ff" }] } },
  PROF: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#8a5a3a" }], wear: { glasses: "round" }, body: { shape: "bean", base: "#f6f8fb", layers: [{ t: "open", color: "#a9d4ee" }, { t: "tie", color: "#c2332b" }, { t: "pocket", side: 1 }] } };
const shirts = ["#e83c20", "#f2a033", "#2c74cf", "#f3eef2", "#1f7f5c", "#e2a01c", "#6f45b6", "#df3f26", "#46c4a4", "#d8a94e"], heads: DrawnStyle["hats"][] = [[{ t: "bandana", color: "#2c74cf" }], [{ t: "hair", style: "crop", color: "#5a3324" }], [{ t: "knit", color: "#e04b1f", tail: "pom" }], [{ t: "hair", style: "side", color: "#c9762e" }], [{ t: "knit", color: "#2a5cb8", tail: "flop" }], [HATS.straw], [{ t: "bandana", color: "#e2a01c" }], [{ t: "hair", style: "bald", color: "#8a6a50" }], [{ t: "hair", style: "tuft", color: "#2f2430" }], [HATS.sailor]];
const SAVED: DrawnStyle[] = shirts.map((c, i) => ({ hats: heads[i], wear: i === 1 ? { mustache: { kind: "handlebar" } } : i === 7 ? { beard: "#8a6a50" } : undefined, body: { shape: i % 3 === 1 ? "barrel" : "bean", base: c, layers: i % 2 ? [{ t: "stripes", color: "#fff4e4" }] : [{ t: "belt", color: "#4a2c22", buckle: "#f0c040", s: 0.2 }] } }));

// ---------- poses ----------
/** moves a whole pose by d (D) */
const by = (p: Pose3, d: V3): Pose3 => ({ ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } });
const up = (p: Pose3, y: number) => by(p, [0, y * 2, 0]);
/** the pose with its feet at a point of the world (m) */
const shift = (p: Pose3, to: V3) => by(p, [to[0] * 2 - p.hips[0], to[1] * 2, to[2] * 2 - p.hips[2]]);
/** the feet as they are when somebody sits, kneels (back < 0) or lies: `front` D before the body, `y` D over the floor */
const feet = (p: Pose3, front: number, y = 0.034, k = 1, wide = 0.2): Pose3 => { const f = (s: 1 | -1, q: Pose3["footR"]): Pose3["footR"] => ({ ...q, toe: front > 0.6 ? -1.1 * k : q.toe, p: mix3(q.p, [p.hips[0] + Math.sin(p.turn) * front - Math.cos(p.turn) * s * wide, y, p.hips[2] + Math.cos(p.turn) * front + Math.sin(p.turn) * s * wide], k) }); return { ...p, footR: f(1, p.footR), footL: f(-1, p.footL) }; };
/** on the knees: the lower the hips, the farther the feet lie behind */
const kneel = (p: Pose3) => { const k = ease((0.86 - p.hips[1]) / 0.2); return k > 0 ? feet(p, -0.62, 0.034, k, 0.15) : p; };
/** legs that whirl on the spot: they run and do not get on */
const whirl = (p: Pose3, t: number, k: number): Pose3 => { const f = (s: 0 | 1, q: Pose3["footR"]): Pose3["footR"] => { const a = t * 26 + s * PI, c = Math.cos(a) * 0.5, y = 0.05 + 0.3 * Math.max(0, Math.sin(a)); return { ...q, toe: 0.7 * Math.sin(a), p: mix3(q.p, [p.hips[0] + Math.sin(p.turn) * c - Math.cos(p.turn) * (s ? -0.1 : 0.1), y, p.hips[2] + Math.cos(p.turn) * c + Math.sin(p.turn) * (s ? -0.1 : 0.1)], k) }; }; return { ...p, footR: f(0, p.footR), footL: f(1, p.footL) }; };

// ---------- the sea of shots 1 and 3 ----------
const OIL: [number, number] = [0.5, -5.2];
/** T0 = second of the film. The oil grows with the minutes; no breaker inside it */
export const seaAt = (T0: number): Sea => {
  const r = 1.2 + 0.09 * T0 + 2.0 * ease((T0 - T.m5) / 0.5) + 4.0 * ease((T0 - T.m10) / 0.5) + 6.0 * ease((T0 - T.m20) / 0.6) + 34 * ease((T0 - T.calm + 0.1) / 1.5) + (T0 > 40 ? 90 : 0);
  if (T0 > 40) { const u = (T0 - T.swell) / 1.5; return { storm: 0.85, oil: [...OIL, r], big: [-6.6, -5.2 + 5.2 * u, 1.25 * ease(1.6 - Math.abs(u) * 0.8), 2.4] }; }
  if (T0 < 13) { const u = (T0 - T.crush) / 0.9; return { storm: 1, oil: [...OIL, r], big: [-6.6, -5.9 + 6.2 * u, 1.75 * ease(2.2 - Math.abs(u)), 1.7] }; }
  const u = (T0 - T.slam) / 0.8; return { storm: 1, oil: [...OIL, r], big: [-3.6, -3.6 + 6 * Math.min(u, 0.25), 1.9 * ease(u + 1.6) * ease((0.75 - u) / 0.6), 1.6] };
};
/** the ship is moved first, then the people who stand on what floats: a fix runs before build() */
let deck: THREE.Object3D, moved = "";
const sail1 = (t: number) => { if (moved === "1" + t) return; moved = "1" + t;
  deck.userData.play(t, seaAt(t), { rain: t < 23.6 ? 0.65 + 0.35 * ease(t - 17) : 0.6 * (1 - ease((t - 23.6) / 1.2)), roll: 1 + 0.5 * ease(t - 17) * (1 - ease(t - 23)) });
  const slam = bump(t, T.crush - 0.1, T.crush + 1.4), boat = deck.userData.boat as THREE.Object3D; boat.rotation.x += 0.45 * Math.sin((t - T.crush) * 6.5) * slam; boat.position.y += 0.2 * slam * Math.sin((t - T.crush) * 4); };
const sail3 = (T0: number) => { if (moved === "3" + T0) return; moved = "3" + T0; const sea = seaAt(T0), k = boatAt(T0), a = afloat(sea, T0, DAVIT.x, DAVIT.z, 0, 5, 1.7), on = ease((k - 0.9) / 0.1), go = (lower: number) => deck.userData.play(T0, sea, { rain: 0, roll: 0.55, lower });
  go(0); go((DAVIT.y - new THREE.Vector3(DAVIT.x, a.y + SEA_Y + 0.12, DAVIT.z).applyMatrix4(deck.userData.out.matrixWorld).y) * k); const boat = deck.userData.boat as THREE.Object3D; boat.rotation.x += a.roll * on; boat.rotation.z += a.pitch * on + 0.05 * bump(k, 0, 1) * Math.sin(T0 * 5); boat.updateMatrixWorld(true); };
const TEN = Array.from({ length: 10 }, (_, i) => ({ x: -8.4 + 1.85 * i + 0.4 * Math.sin(i * 5), z: 0.55 * Math.sin(i * 2.3) + 0.4 }));
const onWreck = (i: number) => (p: Pose3, t: number): Pose3 => { sail1(t); const v = (deck.userData.wreck as THREE.Object3D).localToWorld(new THREE.Vector3(TEN[i].x, 2.45 + (Math.abs(TEN[i].x) > 7 ? 0.35 : 0), TEN[i].z)), w = 0.28 * Math.sin(t * 9 + i * 1.7), q = shift(p, [v.x, v.y + 0.06 * Math.max(0, Math.sin(t * 6 + i * 2)), v.z]); return { ...q, handR: add(q.handR, [w, 0.05 * Math.cos(t * 9 + i), 0]), handL: add(q.handL, i % 2 ? [w, 0, 0] : [0, 0, 0]) }; };
const wreckMen = SAVED.map((style, i) => ({ style, fix: onWreck(i), script: { seed: 20 + i, keys: [{ t: 0, at: [0, 0] as [number, number], turn: 1.2, handR: [0.6, 1.45, 0.1] as V3, handL: [-0.6, i % 2 ? 1.4 : 0.4, 0.1] as V3, face: F("O", "o", [0, 0], -0.2, 0.1) }] } }));

// ---------- 1 · the storm ----------
const AT: [number, number] = [0.15, -2.3], TURN = 2.3, FACE: V3 = [Math.sin(TURN), 0, Math.cos(TURN)];
/** the keg over the rail: its middle, how far it tips (0 upright, 1.95 pouring), how full the stream is */
const kegAt = (t: number) => { const lift = 1 - ease((t - 23.0) / 0.5); return { p: [AT[0] + 0.12, 1.3 + 0.02 * Math.sin(t * 2.1) + 0.05 * (1 - lift), -DECK_Z - 0.12] as V3, tip: mix(0.35, 1.95 + 0.06 * Math.sin(t * 1.7), lift) }; };
const gripKeg = (p: Pose3, t: number): Pose3 => { const k = kegAt(t), a: V3 = [Math.cos(TURN) * 0.17, 0, -Math.sin(TURN) * 0.17]; return { ...p, handR: d2(add(k.p, [-a[0], 0.02, -a[2]])), handL: d2(add(k.p, [a[0], 0.02, a[2]])) }; };
const MAST: V3 = [-2.4, 0, -0.1], CLOCK: V3 = [-2.2, 1.5, -0.1], FLASH: Look = { ...STORM, lit: "#ffffff", shade: "#b9c4e4", fog: "#e6eef4", sky: STORM.sky.map(([h]) => [h, "#dfe8f2"]) as Look["sky"] };
const blink = (T0: number, a: number) => Math.max(bump(T0, a, a + 0.14), 0.7 * bump(T0, a + 0.2, a + 0.36));
const GATE1: V3 = [1.0, SEA_Y + waveH(seaAt(START[1]), 1.0, -8.6, START[1]), -8.6], BARREL: [number, number] = [-7.0, -6.1];
const badai: Shot = {
  len: len(0), set: "kapal", look: (t) => mixLook(mixLook(STORM, CLEARING, 0.45 * ease((t - 23.4) / 1.6)), FLASH, Math.max(blink(t, T.bolt), 0.8 * blink(t, 18.6))), focus: [-1.5, 0.5, -1.5], r: 11, gate: { at: GATE1, face: [0.05, 0.94, 0.33], near: 0.7, fly: 1.2, from: 0.35 },
  hits: [{ t: T.crush + 0.05, px: 26 }, { t: T.slam + 0.05, px: 30 }, { t: T.bolt + 0.25, px: 8 }],
  cam: [
    // a long move lands about 0.6 s after its second: those stations stand early
    st(0, [3.3, 1.7, -3.35], [-0.75, 1.05, -2.84], 60), st(1.9, [2.6, 1.75, -3.45], [-0.5, 1.12, -2.8], 56), st(4.05, [-10.0, 3.5, -8.3], [-33, 0.6, -11.2], 50), st(6.1, [-29.2, 2.9, -4.2], [-31.2, 0.9, -12.0], 46),
    st(8.0, [-4.4, 2.7, -7.4], [-10.6, 2.1, -2.9], 58), st(10.3, [-2.9, 2.0, -8.3], [-7.0, -0.3, -5.5], 58), { ...st(11.95, [2.7, 2.7, -4.2], [-2.0, 0.9, -1.7], 56), via: true }, st(12.65, [1.25, 1.35, -0.75], [-1.6, 0.92, -1.02], 56), st(14.2, [0.75, 1.2, -0.85], [-1.6, 0.92, -1.02], 54),
    st(15.7, [2.35, 1.6, -3.75], [-0.3, 1.18, -2.72], 50), { ...st(16.45, [1.6, 2.0, -1.6], [-2.0, 1.4, -0.6], 50), via: true }, st(17.1, [0.0, 1.5, 0.25], CLOCK, 44), st(18.6, [0.95, 1.4, 0.35], [-2.1, 1.0, -0.45], 58), st(19.75, [-0.45, 1.5, 0.15], [-2.2, 1.4, -0.12], 46), st(20.9, [1.3, 1.05, 0.2], [-2.05, 0.75, -0.2], 58), st(22.25, [-0.5, 1.5, 0.2], [-2.2, 1.42, -0.12], 46),
    st(23.45, [0.65, 3.3, 0.35], [0.25, -0.5, -7.5], 60), st(25.3, [0.75, 3.4, -0.1], [0.5, -1.0, -8.0], 60),
  ],
  actors: [
    { style: KAPTEN, fix: gripKeg, script: { seed: 2, keys: [
      { t: 0, at: D(...AT), turn: TURN, ...REST, ...DOWN, lean: [0, 0.06], face: F("dot", "smirk", [0.2, -0.2], 0.1, 0.03) }, { t: T.bolt + 0.05, face: F("O", "smirk", [0, -0.6], 0, 0.09), head: { tilt: -0.05 } }, { t: 3.3, face: F("dot", "smirk", [-0.7, 0], 0.1, 0.03), head: { tilt: 0 } },
      { t: 15.2, face: F("lid", "smirk", [0.3, 0], 0.1, 0.02), head: { tilt: 0.05 } }, { t: 16.0, face: F("arc", "smile", [0, 0], 0, 0.07), head: { tilt: 0.09 } }, { t: 23.2, lean: [0, -0.04], turn: 2.7, face: F("O", "smile", [0, 0.3], 0, 0.08), head: { tilt: 0 } }, { t: 24.9, face: F("arc", "grin", [0, 0], 0, 0.09) } ] } },
    { style: USIL, fix: kneel, script: { seed: 5, words: says(T.joke, 15.1, 0), hits: [{ t: T.slam + 0.12, dir: [0.4, 1], k: 1.5 }], keys: [
      { t: 0, at: D(-1.35, -1.75), turn: 1.5, ...REST, face: F("O", "o", [0.5, 0], -0.2, 0.09) }, { t: 9, at: D(-1.25, -1.35), turn: 1.35 }, { t: 12.4, ...REST, face: F("ring", "o", [0.3, 0.1], -0.2, 0.12), head: { dy: -0.02 }, lean: [0, 0.1] }, { t: T.joke, turn: 1.7, lean: [0, 0], handR: [0.55, 0.95, 0.4], elbowR: [1, -0.4, 0], face: F("lid", "grin", [0.3, 0], 0.2, 0.05), head: { tilt: 0.08 } }, { t: 14.5, handR: [0.7, 1.05, 0.25], head: { tilt: -0.05 } },
      { t: T.laugh, turn: 1.6, lean: [0, -0.24], handR: [0.2, 0.42, 0.42], handL: [-0.2, 0.42, 0.42], face: F("arc", "laugh", [0, 0], 0, 0.1), k: 1.5 }, { t: 15.4, lean: [0, 0.16], hip: 1.08 }, { t: 15.75, lean: [0, -0.18], hip: 1.17 },
      { t: 16.1, at: D(-2.12, -0.52), run: true, turn: 1.5, face: F("dot", "line") }, { t: 16.9, turn: 1.3, handRAt: d2([-2.26, 1.12, 0.05]), handLAt: d2([-2.25, 0.86, -0.28]), face: F("O", "gnash", [-0.5, 0.2], -0.35, 0.1, { sweat: 0.3 }), lean: [-0.08, 0.04] }, { t: T.slam - 0.35, face: F("ring", "gnash", [0.7, -0.3], -0.4, 0.13), head: { turn: 0.3 } }, { t: T.slam + 0.1, hip: 0.95, face: F("chevron", "gnash", [0, 0], -0.3, 0.1), head: { turn: 0 } },
      { t: T.pray - 0.15, handRAt: null, handLAt: null, at: D(-1.95, -0.6), turn: 1.55, hip: 1.17, lean: [0, 0] }, { t: T.pray + 0.15, hip: 0.5, ...PRAY, lean: [0, 0.12], face: F("line", "wavy", [0, 0], -0.4, 0.09), head: { tilt: 0.05 } }, { t: 21.55, face: F("O", "wavy", [0, -0.9], -0.4, 0.12), head: { tilt: -0.05, dy: 0.02 } }, { t: 22.4, face: F("lid", "wavy", [-0.8, -0.6], -0.3, 0.08) },
      { t: 23.05, hip: 1.17, ...REST, face: F("ring", "o", [0.7, 0], -0.2, 0.12) }, { t: 23.35, at: D(1.05, -2.25), run: true, turn: PI, face: F("ring", "o", [0, 0], -0.2, 0.13) }, { t: 24.75, turn: 2.7, handR: [0.35, 1.02, 0.3], handL: [-0.35, 1.02, 0.3], face: F("ring", "o", [0, 0.2], -0.2, 0.14) } ] } },
    { style: KOKI, fix: kneel, script: { seed: 9, hits: [{ t: T.slam + 0.1, dir: [0.4, 1], k: 1.4 }], keys: [
      { t: 0, at: D(-2.3, -1.2), turn: 1.4, ...REST, face: F("dot", "line", [0.5, 0], -0.1, 0.06) }, { t: 11.6, at: D(-1.75, -0.72), turn: 1.35, handR: [0.42, 0.62, 0.42], elbowR: [1, -0.6, 0], face: F("O", "o", [0.4, 0], -0.1, 0.1) }, { t: 13.7, turn: 1.3, face: F("dot", "line", [0.7, 0], 0, 0.06) }, { t: T.flip - 0.16, handR: [0.42, 0.5, 0.42] }, { t: T.flip, handR: [0.42, 0.86, 0.42], face: F("O", "smile", [0.2, -0.6], 0, 0.1), k: 1.6 }, { t: T.flip + 0.24, handR: [0.42, 0.62, 0.42] }, { t: T.laugh + 0.05, face: F("arc", "laugh", [0, 0], 0, 0.1), lean: [0, -0.18] }, { t: 15.5, lean: [0, 0.1] },
      { t: 16.0, at: D(-2.05, 0.5), turn: 1.6, run: true, handR: [0.4, 0.05, 0.1], lean: [0, 0] }, { t: 16.9, handLAt: d2([-2.25, 0.95, 0.1]), handR: [0.3, 0.7, 0.35], face: F("O", "wavy", [0.5, 0], -0.35, 0.1), lean: [0.08, 0] }, { t: T.slam + 0.1, hip: 0.92, face: F("chevron", "gnash", [0, 0], -0.3, 0.1) }, { t: T.pray - 0.05, handLAt: null, turn: 1.6, hip: 1.17 }, { t: T.pray + 0.25, hip: 0.5, ...PRAY, lean: [0, 0.14], face: F("line", "wavy", [0, 0], -0.4, 0.08) }, { t: 23.1, hip: 1.17, ...REST, face: F("ring", "o", [0.6, 0], -0.2, 0.12) }, { t: 23.5, at: D(-0.55, -2.2), run: true, turn: PI } ] } },
    { style: KELASI, fix: kneel, script: { seed: 12, hits: [{ t: T.slam + 0.1, dir: [0.4, 1], k: 1.3 }], keys: [
      { t: 0, at: D(-3.3, -1.75), turn: 1.4, ...REST, face: F("dot", "o", [0.5, 0], -0.2, 0.08) }, { t: 11.6, at: D(-2.2, -1.65), turn: 1.3, face: F("ring", "o", [0.4, 0], -0.2, 0.12) }, { t: 13.8, face: F("dot", "line", [0.5, 0], 0.1, 0.05), head: { turn: 0.3 } }, { t: T.laugh + 0.1, head: { turn: 0 }, face: F("arc", "laugh", [0, 0], 0, 0.09), handR: [0.2, 0.42, 0.42], handL: [-0.2, 0.42, 0.42], lean: [0, -0.15] },
      { t: 16.2, at: D(-2.35, -1.02), turn: 1.45, ...REST, lean: [0, 0] }, { t: 16.9, handLAt: d2([-2.35, 1.2, -0.28]), face: F("O", "gnash", [0.4, 0], -0.35, 0.1, { sweat: 0.4 }) }, { t: T.slam + 0.1, hip: 0.95, face: F("chevron", "gnash", [0, 0], -0.3, 0.1) }, { t: T.pray + 0.1, handLAt: null, hip: 0.5, ...PRAY, face: F("line", "wavy", [0, 0], -0.4, 0.08), lean: [0, 0.1] }, { t: 23.2, hip: 1.17, ...REST, face: F("ring", "o", [0.6, 0], -0.2, 0.12) }, { t: 23.6, at: D(-1.3, -2.2), run: true, turn: PI } ] } },
    { style: MUALIM, fix: (p) => up(p, 1.87), script: { seed: 15, hits: [{ t: T.crush + 0.1, dir: [0.2, 1], k: 1.3 }], keys: [
      { t: 0, at: D(-9.5, -2.15), turn: 2.2, ...REST, face: F("dot", "o", [0.3, 0], -0.2, 0.07) }, { t: 8.35, turn: 2.35, handR: [0.85, 0.95, 0.25], handL: [-0.85, 0.95, 0.25], face: F("O", "o", [0, 0], -0.1, 0.1) }, { t: 9.2, handR: [0.16, 0.92, 0.4], handL: [-0.16, 0.92, 0.4], face: F("lid", "wavy", [0, 0.2], -0.3, 0.06), head: { tilt: 0.1 } }, { t: 10.5, face: F("ring", "o", [0.2, 0.8], -0.3, 0.13), head: { tilt: 0 } }, { t: T.crush + 0.05, ...UP, hip: 1.0, face: F("chevron", "gnash", [0, 0], -0.4, 0.12), k: 1.6 }, { t: 11.75, ...REST, hip: 1.12, face: F("ring", "wavy", [0.1, 0.7], -0.4, 0.13) } ] } },
    ...wreckMen,
  ],
  build: (g) => {
    const k = keg(), oil = pour(), pan = model("skillet", { px: 3 }), fish = new THREE.Group(), clk = put(clock(0.3), CLOCK, PI / 2), cask = oakBarrel({ h: 0.85, seed: 2 }), chips = splinters({ n: 70, v: 4.2, dir: [0.1, 0.75, 0.35], floor: -40, size: 0.2 }), s1 = splash({ at: [BARREL[0], SEA_Y + 1.6, -5.2], dir: [0, 1, 0.4], R: 1.7, n: 150 }), s2 = splash({ at: [-3.9, 0.7, -2.75], dir: [0.45, 0.85, 0.8], R: 1.7, n: 150, seed: 4 }), s3 = splash({ at: [2.5, -0.2, -3.3], dir: [-0.1, 1, 0.1], R: 0.9, n: 70, seed: 7 });
    // what the cook tosses in his pan: a small fish
    const fs = new THREE.Shape(); fs.moveTo(-0.1, 0); fs.bezierCurveTo(-0.05, 0.055, 0.05, 0.05, 0.085, 0.008); fs.lineTo(0.135, 0.045); fs.lineTo(0.135, -0.045); fs.lineTo(0.085, -0.008); fs.bezierCurveTo(0.05, -0.05, -0.05, -0.055, -0.1, 0);
    fish.add(mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.02, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), toon({ color: "#8fb8c8" })), mesh(new THREE.SphereGeometry(0.01, 10, 8), toon({ color: "#1a1418" }), [-0.062, 0.012, 0.03])); inkAll(fish, { px: 2.4, edges: false });
    const zig = new THREE.Shape([[0, 0], [2, 9], [-1, 9.6], [3, 20], [-1.5, 20.6], [4, 36], [7, 36], [2, 22.5], [5, 22], [1.4, 11], [3.6, 10.6]].map(([x, y]) => new THREE.Vector2(x, y))), bolt = mesh(new THREE.ShapeGeometry(zig), new THREE.MeshBasicMaterial({ color: "#fffbe0", side: THREE.DoubleSide })); bolt.position.set(-210, 6, -46); bolt.rotation.y = PI / 2; bolt.scale.setScalar(2); bolt.castShadow = false; bolt.userData.noInk = bolt.userData.noAO = true;
    const eye = mesh(new THREE.CircleGeometry(1.6, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), GATE1); eye.userData.noInk = eye.userData.noAO = true; eye.castShadow = false; g.userData.gate = eye;
    g.add(k, oil, pan, fish, clk, cask, chips, s1, s2, s3, bolt, eye);
    return (t, [, , cook], cam) => {
      const sea = seaAt(t); sail1(t); eye.position.set(GATE1[0], SEA_Y + waveH(sea, GATE1[0], GATE1[2], t) + 0.3, GATE1[2]).applyMatrix4(deck.userData.out.matrixWorld);
      const q = kegAt(t); k.position.set(...q.p); k.quaternion.setFromAxisAngle(new THREE.Vector3(FACE[2], 0, -FACE[0]).normalize(), q.tip);
      const s = Math.sin(q.tip), c = Math.cos(q.tip); oil.from(add(q.p, [FACE[0] * 0.2 * s, 0.2 * c - 0.09, FACE[2] * 0.2 * s]), [FACE[0] * 0.55, -0.15, FACE[2] * 0.55], SEA_Y, t, { r: 0.06 * (1 - 0.7 * ease((t - 22.2) / 0.9)), tail: Math.max(0, t - 23.05) });
      // the empty cask on the waves shows what one breaker does
      const a = afloat(sea, t, BARREL[0], BARREL[1], 0.5, 0.8, 0.6), whole = t < T.crush; cask.visible = whole; cask.position.set(BARREL[0], a.y + SEA_Y - 0.25, BARREL[1]).applyMatrix4(deck.userData.out.matrixWorld); cask.rotation.set(1.25 + a.roll, 0.5, a.pitch); chips.position.set(BARREL[0], SEA_Y + 1.1, BARREL[1] + 0.5); chips.at(t - T.crush); s1.at(t - T.crush + 0.06); s2.at(t - T.slam); s3.at(t - 2.95);
      const holds = t > 11.6 && t < 16.0, h = holds ? cook.handR : cook.handL, at0 = m2(h), dir = Math.atan2(cam[0] - at0[0], cam[2] - at0[2]); pan.visible = holds; fish.visible = holds; pan.position.set(...at0); pan.rotation.set(0, dir + PI - 0.5, -0.1 - 0.5 * bump(t, T.flip - 0.05, T.flip + 0.3)); pan.position.y -= 0.05;
      const fl = clamp((t - T.flip - 0.04) / 0.62), ctr = pan.localToWorld(new THREE.Vector3(-0.42, 0.045, 0)); fish.position.copy(ctr); fish.position.y += 2.1 * 4 * 0.24 * fl * (1 - fl); fish.rotation.order = "YXZ"; fish.scale.setScalar(0.8); fish.rotation.set(-PI / 2 * (fl > 0 && fl < 1 ? 0 : 1), dir, 2 * PI * fl * (fl < 1 ? 1 : 0));
      clk.turn(t < T.m5 ? 0 : 5 * ease((t - T.m5) / 0.35) + 5 * ease((t - T.m10) / 0.35) + 10 * ease((t - T.m20) / 0.45));
      bolt.visible = t > T.bolt && t < T.bolt + 0.32 && Math.sin(t * 60) > -0.4;
    };
  },
};

// ---------- 2 · the skin of the sea ----------
const X0 = 0.15;
export const skinAt = (T0: number): Skin => {
  const grow = ease((T0 - 27.2) / 1.4), rough = ease((T0 - 29.1) / 0.9), spread = 0.35 * ease((T0 - T.splat) / 0.25) + 1.5 * ease((T0 - 33.95) / 1.7) + 4.2 * ease((T0 - 36.1) / 1.6) + 60 * ease((T0 - 37.4) / 1.2), go = Math.max(0, T0 - T.fling);
  return { rip: 0.035 + 0.13 * grow + 0.13 * rough, rough, swell: 0.02 + 0.05 * grow + 0.03 * ease((T0 - 38) / 1), hump: [0.55 + 0.5 * ease((T0 - T.push) / 0.8) + 7 * go * go, 1.05 * ease((T0 - T.push) / 0.75) * (1 - ease(go / 1.2)), 0.85], film: [X0, spread], tiles: ease((T0 - T.tiles) / 0.5) };
};
const onSkin = (T0: number, x: number, z: number) => skinH(skinAt(T0), x, z, b2(T0));
const buoyX = (T0: number) => 0.95 + 0.25 * ease((T0 - 29) / 1) + 1.1 * ease((T0 - T.push - 0.25) / 1.1) + 0.3 * ease((T0 - 36) / 3), BZ = -0.75;
/** the ripple the wind holds on to */
const KNOB = -3, knob = (T0: number): V3 => { const x = crest(KNOB, b2(Math.min(T0, T.fling))) ; return [x, onSkin(T0, x, -0.5) + 0.03, -0.5]; };
const windFix = (p: Pose3, t: number): Pose3 => {
  const T0 = t + START[1]; let q = p;
  const on = ease((T0 - T.grab + 0.12) / 0.2) * (1 - ease((T0 - T.fling) / 0.15)); if (on > 0) { const k = knob(T0); q = { ...q, handR: mix3(q.handR, d2([k[0], k[1], k[2] + 0.13]), on), handL: mix3(q.handL, d2([k[0], k[1], k[2] - 0.13]), on) }; }
  // it slips: the feet fly up, it lands on its seat and slides on
  const f1 = ease((T0 - T.slip) / 0.22) * (1 - ease((T0 - 40.62) / 0.3)), f2 = ease((T0 - T.fall2) / 0.2);
  if (T0 > T.jog - 0.2 && T0 < T.fall2 + 0.1) q = whirl(q, T0, ease((T0 - T.jog + 0.15) / 0.2) * (1 - f2));
  if (f1 > 0) q = feet(q, 1.15, 0.12 + 0.55 * bump(T0, T.slip, T.slip + 0.5), f1); if (f2 > 0) q = feet(q, 1.15, 0.1 + 0.6 * bump(T0, T.fall2, T.fall2 + 0.45), f2);
  const slide = 1.35 * ease((T0 - T.slip) / 0.85); q = by(q, [slide * 2 * (T0 > T.slip ? 1 : 0), 0, 0]);
  return up(q, onSkin(T0, q.hips[0] / 2, -0.55) * 0.6);
};
const kulitS: Shot = {
  len: len(1), set: "kulit", look: () => MACRO, focus: [0, 0.3, -0.8], r: 6, enter: 0.35, gate: { at: [1.35, 0.03, -0.55], face: [0, 0.75, 0.66], near: 0.4, fly: 0.95, from: 0.45 },
  cam: [
    st(0, [1.0, 1.05, 2.5], [0.95, 0.42, BZ], 52), st(b2(27.55), [-0.15, 0.62, 1.55], [-0.5, 0.05, -0.6], 50), st(b2(29.6), [0.5, 0.95, 3.1], [0.5, 0.3, -0.8], 56), st(b2(30.7), [-1.15, 0.95, 2.6], [-1.25, 0.5, -0.5], 54), st(b2(32.15), [-0.75, 0.85, 1.9], [-1.0, 0.45, -0.5], 50), st(b2(32.8), [0.35, 1.05, 3.3], [0.6, 0.6, -0.6], 60),
    st(b2(33.65), [0.2, 0.6, 1.7], [X0, 0.06, -0.3], 50), st(b2(35.6), [0.75, 0.2, 0.85], [0.6, 0.0, -0.2], 48), st(b2(36.4), [1.9, 0.72, 2.4], [2.15, 0.3, -0.65], 56), st(b2(37.75), [-1.5, 0.95, 2.5], [-1.6, 0.5, -0.5], 54), st(b2(39.6), [0.0, 0.85, 2.7], [0.1, 0.35, -0.55], 54), st(b2(40.9), [1.2, 1.15, 3.2], [1.15, 0.45, -0.7], 58), st(b2(42.0), [0.9, 1.0, 2.7], [0.95, 0.42, -0.6], 54),
  ],
  hits: [{ t: b2(T.splat), px: 8 }, { t: b2(T.slip + 0.28), px: 14 }, { t: b2(T.fall2 + 0.25), px: 16 }],
  actors: [
    { style: USIL, fix: (p, t) => { const T0 = t + START[1], x = buoyX(T0), s = skinH(skinAt(T0), x, BZ, t), sl = (skinH(skinAt(T0), x + 0.3, BZ, t) - s) / 0.3; const q = shift(p, [x, s - 0.62, BZ]); return { ...q, lean: [(q.lean?.[0] ?? 0) - 0.7 * sl, q.lean?.[1] ?? 0] }; }, script: { seed: 5, words: says(T.ask, 26.9, 1), keys: [
      { t: 0, at: D(0.95, BZ), turn: -0.1, handR: [0.75, 0.9, 0.2], handL: [-0.75, 0.9, 0.2], elbowR: [1, -0.5, 0], elbowL: [-1, -0.5, 0], face: F("O", "o", [0, 0], -0.2, 0.1), head: { tilt: 0.12 } }, { t: b2(27.2), handR: [0.5, 0.62, 0.25], handL: [-0.5, 0.62, 0.25], face: F("dot", "line", [-0.7, 0.5], 0, 0.06), head: { tilt: 0 } }, { t: b2(29.3), face: F("O", "gnash", [-0.4, 0.4], -0.3, 0.1), lean: [0.1, 0] }, { t: b2(31), face: F("ring", "o", [-0.9, 0], -0.3, 0.12) }, { t: b2(T.push + 0.2), ...UP, face: F("ring", "laugh", [-0.4, 0.3], -0.4, 0.14), k: 1.5 },
      { t: b2(34.4), handR: [0.5, 0.62, 0.25], handL: [-0.5, 0.62, 0.25], face: F("O", "o", [-0.8, 0.4], -0.1, 0.1) }, { t: b2(36.6), handR: [0.5, 0.5, 0.2], handL: [-0.42, 0.95, 0.3], face: F("arc", "smile", [0, 0], 0, 0.08), head: { tilt: 0.14 } }, { t: b2(T.slip + 0.1), face: F("ring", "o", [-0.8, 0.2], -0.2, 0.12), head: { tilt: 0 } }, { t: b2(T.jog), face: F("arc", "laugh", [0, 0], 0, 0.1), head: { tilt: -0.1 }, lean: [0, -0.1] } ] } },
    { style: ANGIN, fix: windFix, script: { seed: 31, hits: [{ t: b2(T.fling + 0.05), dir: [-1, 0], k: 1.2 }], keys: [
      { t: 0, at: D(-2.95, -0.55), turn: PI / 2 - 0.35, ...REST, face: F("lid", "o", [0.8, 0], 0.25, 0.04) }, { t: b2(T.wind), at: D(-1.22, -0.55), run: true, stepT: 0.15, face: F("lid", "o", [0.8, 0], 0.3, 0.04, { cheeks: [0.8, 0.8] }) }, { t: b2(T.grab - 0.05), turn: PI / 2 - 0.3, lean: [0, 0.18], hip: 1.0, face: F("dot", "grin", [0.8, 0.3], 0.3, 0.02) }, { t: b2(T.push), at: D(-0.98, -0.55), stepT: 0.28, lean: [0, 0.42], hip: 0.92, face: F("chevron", "gnash", [0.8, 0], 0.4, 0.02, { cheeks: [0.9, 0.9] }) }, { t: b2(T.fling), lean: [0, -0.05], hip: 1.17, ...UP, face: F("arc", "laugh", [0, 0], 0, 0.1) },
      { t: b2(34.0), at: D(-2.6, -0.55), turn: PI / 2 - 0.5, ...HIPS, face: F("dot", "line", [0.9, 0.4], 0.1, 0.05) }, { t: b2(T.back), at: D(-1.75, -0.55), turn: PI / 2 - 0.4, ...REST, face: F("lid", "grin", [0.7, 0.4], 0.3, 0.03) }, { t: b2(T.feel), lean: [0, 0.4], hip: 0.86, handR: [0.12, 0.12, 0.72], handL: [-0.12, 0.12, 0.72], face: F("O", "o", [0.4, 0.8], -0.1, 0.1) }, { t: b2(T.feel + 0.2), handR: [0.3, 0.12, 0.62], handL: [-0.3, 0.12, 0.82], k: 1.5 }, { t: b2(T.feel + 0.4), handR: [0.12, 0.12, 0.82], handL: [-0.12, 0.12, 0.62], k: 1.5, face: F("ring", "wavy", [0.4, 0.8], -0.2, 0.1) },
      { t: b2(T.run), at: D(-0.6, -0.55), run: true, stepT: 0.13, hip: 1.15, lean: [0, 0.2], ...REST, face: F("chevron", "gnash", [0.8, 0], 0.4, 0.02) }, { t: b2(T.slip), hip: 0.36, lean: [0, -0.75], turn: PI / 2 - 0.5, ...UP, k: 1.7, face: F("ring", "laugh", [0, -0.6], -0.4, 0.14) }, { t: b2(40.4), lean: [0, -0.3], handR: [0.55, 0.1, -0.3], handL: [-0.55, 0.1, -0.3], face: F("lid", "wavy", [0, 0], -0.2, 0.06) }, { t: b2(40.62), hip: 1.12, lean: [0, 0.3], turn: PI / 2 - 0.45, handR: [0.5, 0.75, 0.3], handL: [-0.5, 0.45, -0.3], face: F("chevron", "gnash", [0.8, 0], 0.4, 0.02, { sweat: 0.4 }) },
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: b2(T.jog + 0.05 + i * 0.2), handR: [0.45, i % 2 ? 0.8 : 0.4, i % 2 ? 0.4 : -0.35] as V3, handL: [-0.45, i % 2 ? 0.4 : 0.8, i % 2 ? -0.35 : 0.4] as V3, k: 1.7, calm: true })), { t: b2(T.fall2), hip: 0.36, lean: [0, -0.7] as [number, number], ...UP, k: 1.7, face: F("ring", "laugh", [0, -0.6], -0.4, 0.14, { sweat: 1 }) } ] } },
    { style: KELASI, fix: (p, t) => { const T0 = t + START[1], w = 0.16 * Math.sin(T0 * 7); return { ...up(p, 0.02), handR: add(p.handR, [w * 0.7, 0, 0]), handL: add(p.handL, [w, 0, 0]) }; }, script: { seed: 12, keys: [{ t: 0, at: D(6.5, -1.5), turn: -0.7, ...REST, face: F("dot", "smile", [-0.3, 0.6], 0, 0.05) }, { t: b2(40.0), at: D(1.95, -1.45), stepT: 0.17, handR: [-0.12, 0.6, 0.42], handL: [-0.36, 0.36, 0.45], turn: -0.5, lean: [0, 0.12] }, { t: b2(T.fall2 - 0.1), turn: -0.75, face: F("O", "o", [-0.7, 0.2], -0.1, 0.1) }] } },
  ],
  build: (g, set) => {
    const buoy = model("lifebuoy", { px: 3 }), ring = new THREE.Group().add(buoy), mop = model("mop", { px: 2.8, line: 1.2 }), pail = put(bucket({ r: 0.17 }), [2.75, 0.03, -1.15]), sign = new THREE.Group(), drop = mesh(new THREE.SphereGeometry(0.12, 28, 20), toon({ color: "#f0b02c", spec: 1 })), tail = mesh(new THREE.ConeGeometry(0.112, 0.26, 28), toon({ color: "#f0b02c" }), [0, 0.15, 0]), gold = splash({ at: [X0, 0.05, -0.35], dir: [0, 1, 0], R: 0.32, n: 46, seed: 3, life: 0.7 }), water = splash({ at: [0, 0, -0.4], dir: [0.4, 0.8, 0.1], R: 0.3, n: 40, seed: 5, life: 0.7 }), gust: THREE.Mesh[] = [];
    buoy.rotation.x = PI / 2; const dr = new THREE.Group().add(drop, tail); inkAll(dr, { px: 3, edges: false });
    gold.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.fragmentShader) m.fragmentShader = m.fragmentShader.replace("vec3(0.42, 0.62, 0.7)", "vec3(0.78, 0.45, 0.08)").replace("vec3(0.95, 0.98, 0.98)", "vec3(1.0, 0.8, 0.3)"); });
    const yel = toon({ map: signTex(["AWAS", "LICIN"], { w: 0.4, h: 0.5, back: "#ffd23a", ink: "#2b1a20", face: "roman", border: "#2b1a20" }).map, relief: 0 }), side = toon({ color: "#ffd23a" }); for (const s of [1, -1]) { const b = mesh(new THREE.BoxGeometry(0.42, 0.62, 0.025), [side, side, side, side, yel, yel] as unknown as THREE.Material, [0, 0.3, 0.11 * s], [-0.33 * s, s < 0 ? PI : 0, 0]); sign.add(b); } sign.children.forEach((b) => { b.userData.noInk = true; }); const edge = new THREE.Group(); for (const s of [1, -1]) { const e = mesh(new THREE.BoxGeometry(0.425, 0.625, 0.02), side, [0, 0.3, 0.105 * s], [-0.33 * s, 0, 0]); edge.add(e); } inkAll(edge, { px: 2.8 }); sign.add(edge); put(sign, [0.05, 0.03, -1.7], 0.25);
    for (let i = 0; i < 6; i++) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, k) => { const u = k / 23, v = Math.max(0, u - 0.55) / 0.45, a = v * 5.2, r = 0.13 * (1 - 0.5 * v); return new THREE.Vector3(-1.3 * (1 - Math.min(1, u / 0.55)) + r * Math.sin(a), 0.04 * Math.sin(Math.min(u, 0.55) * 9 + i) + 0.13 - r * Math.cos(a), 0); })), m = mesh(new THREE.TubeGeometry(c, 60, 0.012, 6), new THREE.MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.85 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; gust.push(m); }
    const eye = mesh(new THREE.CircleGeometry(0.7, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), [1.35, 0.05, -0.55]); eye.userData.noInk = eye.userData.noAO = true; eye.castShadow = false; g.userData.gate = eye;
    g.add(ring, mop, pail, sign, dr, gold, water, eye, ...gust);
    return (t, [, wind, boy]) => {
      const T0 = t + START[1], s = skinAt(T0); set.userData.skin.at(s, t);
      const x = buoyX(T0), y = skinH(s, x, BZ, t), sl = (skinH(s, x + 0.3, BZ, t) - y) / 0.3; ring.position.set(x, y + 0.02, BZ); ring.rotation.set(0.05 * Math.sin(T0 * 2), 0, Math.atan(sl));
      const h = m2(boy.handL), fx = h[0] - 0.42 + 0.16 * Math.sin(T0 * 7), foot = new THREE.Vector3(fx, 0.02, h[2] + 0.4), top = new THREE.Vector3(...h).sub(foot).normalize(); mop.position.copy(foot); mop.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top);
      const tl = ease((T0 - T.tiles + 0.1) / 0.35), pop1 = 1 - Math.exp(-8 * Math.max(0, T0 - T.tiles)) * Math.cos(14 * Math.max(0, T0 - T.tiles)); for (const [o, k] of [[sign, 1], [pail, 1]] as const) { o.visible = tl > 0.02; o.scale.setScalar(Math.max(0.001, k * pop1)); }
      const a = T0 - T.drop + 0.35, fall = 2.1 - 4.9 * Math.max(0, a - 0.0) ** 2 * 2.9; dr.visible = a > 0 && T0 < T.splat; dr.position.set(X0, Math.max(0.05, fall), -0.35); gold.at(T0 - T.splat); water.position.x = buoyX(T0) - 0.2; water.position.y = y; water.at(T0 - T.push - 0.45);
      const w = m2(wind.hips), blow = Math.max(ease((T0 - T.wind) / 0.3) * (1 - ease((T0 - T.fling - 0.3) / 0.5)), ease((T0 - T.run + 0.1) / 0.2) * (1 - ease((T0 - T.fall2) / 0.3)));
      gust.forEach((m, i) => { const u = (T0 * 1.5 + i * 0.37) % 1; m.visible = blow > 0.05; m.position.set(w[0] - 0.5 + 0.9 * u, 0.35 + 0.24 * i, -0.75 - 0.12 * (i % 3)); m.scale.set(0.55 + 0.4 * u, 1, 1); (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * blow * Math.sin(PI * u); });
    };
  },
};

// ---------- 3 · the rescue ----------
/** the ten in three rows before the cabin, as they stand in the photograph */
const PLACE: { p: V3; hip: number }[] = [...[-0.5, 0, 0.5].map((z) => ({ p: [-5.35, 0, z] as V3, hip: 0.6 })), ...[-0.5, 0.02, 0.52].map((z) => ({ p: [-5.95, 0, z] as V3, hip: 1.17 })), ...[-0.74, -0.25, 0.26, 0.76].map((z) => ({ p: [-6.6, 0.42, z] as V3, hip: 1.17 }))];
const leap = (i: number) => (i < 3 ? T.g1 + i * 0.08 : i < 6 ? T.g2 + (i - 3) * 0.08 : T.g3 + (i - 6) * 0.08), AIR = 0.62;
const fly = (i: number) => (p: Pose3, t: number): Pose3 => { const T0 = t + START[2], k = clamp((T0 - leap(i)) / AIR), to = PLACE[i].p, from: V3 = [to[0] + 0.5 + 0.15 * (i % 3), SEA_Y + 0.3, -4.25]; const pos = mix3(from, to, k); pos[1] = mix(from[1], to[1], ease(k)) + 4 * 1.55 * k * (1 - k); const q = shift(p, pos), air = bump(k, 0, 1); if (T0 < leap(i)) return shift(p, [to[0], -14, -4.25]); return air > 0.02 ? { ...q, footR: { ...q.footR, p: add(q.footR.p, [0.1, 0.35 * air, -0.35 * air]) }, footL: { ...q.footL, p: add(q.footL.p, [-0.1, 0.2 * air, -0.5 * air]) } } : q; };
const boatAt = (T0: number) => ease((T0 - T.lower) / (T.wet - T.lower)), PHOTOCAM = { pos: [-2.72, 1.34, 0.02] as V3, target: [-6.1, 0.95, 0.02] as V3, fov: 64 };
const rower = (s: 1 | -1) => (p: Pose3, t: number): Pose3 => { sail3(t + START[2]); const v = (deck.userData.boat as THREE.Object3D).localToWorld(new THREE.Vector3(s > 0 ? 0.95 : -0.35, 0.44, 0)); return shift(feet({ ...p, hips: [p.hips[0], 0.05, p.hips[2]] }, 0.55, -0.55), [v.x, v.y, v.z]); };
const selamat: Shot = {
  len: len(2), set: "kapal", match: true, look: (t) => mixLook(mixLook(STORM, CLEARING, 0.6 + 0.4 * ease(t / 5)), FLASH, bump(t, b3(T.flash), b3(T.flash) + 0.3)), focus: [-5, 0.5, -1.2], r: 7, enter: 0.3,
  cam: [
    st(0, [-2.5, 2.3, -8.6], [-7.2, -0.4, -5.2], 54), st(b3(44.7), [-2.9, 1.9, -8.6], [-7.3, -0.3, -5.4], 60), st(b3(46.2), [-3.5, 1.7, -8.7], [-7.6, -0.4, -5.2], 60), st(b3(47.35), [-4.4, 1.9, -7.9], [-9.4, 0.5, -3.7], 56), { ...st(b3(48.55), [-3.9, 2.5, -4.6], [-7.6, 0.2, -2.6], 58), via: true },
    st(b3(49.1), [-2.85, 1.95, -0.1], [-5.8, 0.8, -0.35], 64), st(b3(51.1), [-2.8, 1.8, 0.1], [-5.95, 0.85, -0.05], 64), st(b3(52.4), [-2.75, 1.5, 0.3], [-6.0, 0.9, 0.05], 62), { ...st(b3(53.4), PHOTOCAM.pos, PHOTOCAM.target, PHOTOCAM.fov) },
  ],
  hits: [T.g1, T.g2, T.g3].map((t) => ({ t: b3(t + AIR + 0.03), px: 9 })),
  actors: [
    { style: KAPTEN, script: { seed: 2, words: undefined, keys: [
      { t: 0, at: D(-5.0, 1.12), turn: 2.2, ...HIPS, face: F("arc", "smile", [0, 0], 0, 0.07) }, { t: b3(48.8), turn: 1.9, face: F("O", "smile", [0.4, 0], 0, 0.09) }, ...[T.g1, T.g2, T.g3].flatMap((g, i) => [{ t: b3(g + 0.15), handR: [0.55, 1.15 + 0.08 * i, 0.35] as V3, elbowR: [1, -0.3, 0] as V3, face: F("dot", "o", [0.5, 0], 0, 0.09), k: 1.5 }, { t: b3(g + 0.5), handR: [0.5, 0.85 + 0.08 * i, 0.35] as V3, face: F("dot", "smile", [0.5, 0], 0, 0.06) }]), { t: b3(52.1), at: D(-5.8, 0.98), turn: 1.45, ...HIPS, face: F("arc", "grin", [0, 0], 0, 0.09) } ] } },
    { style: MUALIM, fix: rower(1), script: { seed: 15, keys: [{ t: 0, at: [0, 0], turn: 2.1, handR: [0.35, 0.5, 0.45], handL: [-0.35, 0.5, 0.45], face: F("O", "line", [0, 0.5], -0.1, 0.08) }, { t: b3(46.2), face: F("ring", "o", [0.4, 0.4], -0.3, 0.12) }, { t: b3(47.1), face: F("arc", "smile", [0, 0], 0, 0.08) }] } },
    { style: KELASI, fix: rower(-1), script: { seed: 12, keys: [{ t: 0, at: [0, 0], turn: 2.3, handR: [0.35, 0.5, 0.45], handL: [-0.35, 0.5, 0.45], face: F("dot", "line", [0.2, 0.5], -0.1, 0.08) }, { t: b3(46.2), face: F("ring", "gnash", [0.4, 0.4], -0.3, 0.12) }, { t: b3(47.1), face: F("dot", "grin", [0, 0], 0, 0.08) }] } },
    { style: USIL, script: { seed: 5, keys: [{ t: 0, at: D(-4.45, -1.95), turn: PI, ...REST, face: F("O", "o", [0, 0], -0.1, 0.1) }, { t: b3(48.6), turn: 2.4, handR: [0.6, 1.0, 0.3], handL: [-0.3, 0.8, 0.4], face: F("O", "o", [0, 0], -0.1, 0.1) }, { t: b3(51.7), at: D(-5.8, -0.98), turn: 1.6, ...REST, face: F("dot", "smile", [0.4, 0]) }, { t: b3(52.7), turn: 1.5, handR: [0.5, 0.95, 0.3], elbowR: [1, -0.4, 0], face: F("lid", "wavy", [-0.6, 0], -0.3, 0.05), head: { tilt: -0.08 } }] } },
    ...SAVED.map((style, i) => { const l = b3(leap(i)), c = l + AIR; return { style, fix: fly(i), script: { seed: 20 + i, hits: [{ t: c, dir: [0, 0.4] as [number, number], k: 0.8 }], keys: [{ t: 0, at: [0, 0] as [number, number], turn: 0.9, ...UP, face: F("O", "laugh", [0, 0], -0.2, 0.12) }, { t: c - 0.05, hip: 0.8, handR: [0.55, 0.5, 0.3] as V3, handL: [-0.55, 0.5, 0.3] as V3, k: 1.5 }, { t: c + 0.2, turn: 1.5, hip: PLACE[i].hip, ...REST, face: F("dot", "smile", [0.2, 0], 0, 0.06) }, { t: b3(52.95 + 0.04 * i), ...(i >= 6 ? { ...UP } : i >= 3 ? {} : { handR: [0.45, 0.5, 0.35] as V3, handL: [-0.45, 0.5, 0.35] as V3 }), face: F(i % 3 ? "arc" : "dot", i % 2 ? "grin" : "laugh", [0, 0], 0, 0.1) }] } }; }),
  ],
  build: (g) => {
    const cask = oakBarrel({ h: 0.85, seed: 2 }), step = new THREE.Group(); for (const z of [-0.78, 0, 0.78]) { const b = mesh(new THREE.BoxGeometry(0.62, 0.42, 0.76), toon({ color: "#b98452", coat: "wood" }), [-6.62, 0.21, z]); step.add(b); } inkAll(step, { px: 2.6 }); const wet = SAVED.map((_, i) => splash({ at: [PLACE[i].p[0], PLACE[i].p[1] + 0.05, PLACE[i].p[2]], dir: [0, 0.4, 0], R: 0.16, n: 26, seed: i + 2, life: 0.5 })), dip = splash({ at: [DAVIT.x, SEA_Y + 0.2, DAVIT.z - 1.05], dir: [0, 0.7, -0.2], R: 0.7, n: 80, seed: 11 });
    g.add(cask, step, ...wet, dip, ...PLACE.map((q) => contact(q.p[0], q.p[2], 0.3, q.p[1] + 0.008)), contact(-5.8, 0.98, 0.36), contact(-5.8, -0.98, 0.32));
    return (t) => {
      const T0 = t + START[2], sea = seaAt(T0); sail3(T0);
      const c = afloat(sea, T0, BARREL[0], BARREL[1], 0.5, 0.8, 0.6); cask.position.set(BARREL[0], c.y + SEA_Y - 0.25, BARREL[1]).applyMatrix4(deck.userData.out.matrixWorld); cask.rotation.set(1.25 + c.roll, 0.5, c.pitch);
      wet.forEach((w, i) => w.at(T0 - leap(i) - AIR)); dip.at(T0 - T.wet + 0.05);
    };
  },
};

// ---------- 4 · the laboratory ----------
const WRITE = [BOARD4[0] - 0.62, BOARD4[1] - 0.42, WALL + 0.12] as V3, YEAR: V3 = [0.42, 2.62, WALL + 0.1], TOY: V3 = [TANK[0] + 0.42, TANK[1] + 0.42, TANK[2]], HERE: [number, number] = [-0.55, -1.86];
const labS: Shot = {
  len: len(3), set: "lab", look: () => LAB, focus: [0.3, 1, -1.2], r: 4.5, enter: 0, gate: { at: TOY, face: [-0.15, 0.12, 1], near: 0.5, fly: 1.1, from: 2 },
  cam: [
    st(0, [PHOTO[0], PHOTO[1], PHOTO[2] + PH / 2 / Math.tan((28 * PI) / 180)], [PHOTO[0], PHOTO[1], PHOTO[2]], 56), st(b4(55.0), [0.2, 1.4, 1.0], [0.05, 1.2, -1.9], 56), st(b4(56.35), [0.05, 1.7, 0.75], [0.0, 1.75, -2.1], 60), st(b4(57.3), [0.3, 1.45, 1.75], [0.08, 1.2, -1.6], 60),
  ],
  actors: [{ style: PROF, script: { seed: 9, keys: [
    { t: 0, at: D(...HERE), turn: 1.5, handR: [0.4, 0.2, 0.2], handL: [-0.42, 0.5, 0.3], face: F("dot", "line", [-0.7, 0.2]), head: { turn: -0.7 } }, { t: b4(T.write), turn: 2.1, handRAt: d2(WRITE), face: F("lid", "line", [0.6, -0.4], 0.1, 0.05), head: { turn: -0.9 } }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: b4(T.write + 0.2 + i * 0.17), handRAt: d2(add(WRITE, [0.045 * i, i % 2 ? 0.05 : -0.04, 0])), k: 1.7, calm: true })), { t: b4(T.years), handRAt: null, turn: 0.5, handR: [0.35, 1.05, 0.3], handL: [-0.52, 0.42, 0.05], face: F("ring", "o", [0.3, -0.9], -0.2, 0.12), head: { turn: 0 } }, { t: b4(T.eureka), turn: 0.15, ...UP, hip: 1.2, face: F("arc", "laugh", [0, 0], 0, 0.12), k: 1.6 } ], jumps: [{ t: b4(T.eureka + 0.1), h: 0.3 }] } }],
  build: (g) => {
    const tk = put(tank(), TANK), y = put(years(), YEAR), stick = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 12), toon({ color: "#fffdf4" })), dust = Array.from({ length: 14 }, (_, i) => mesh(new THREE.BoxGeometry(0.21, 0.004, 0.29), toon({ color: "#fffaf0" })));
    g.add(tk, y, stick, ...dust, contact(HERE[0], HERE[1], 0.32));
    return (t, [p], cam) => {
      const T0 = t + START[3], k = ease((T0 - T.years) / 0.95), spin = T0 > T.years && T0 < T.years + 0.95; tk.play(T0); y.show(spin ? 1883 + 134 * k : k > 0.5 ? 2017 : 1883); y.rotation.x = 0.05 * bump(T0, T.years + 0.9, T.years + 1.2);
      stick.visible = T0 < T.years; hold(stick, p.handR, cam, [0.0, 0.03], 0.5);
      // the sheets of sums fly up when he has it
      dust.forEach((m, i) => { const a = T0 - T.eureka - 0.12 - 0.015 * i, r = Math.sin(i * 12.9) , q = Math.cos(i * 7.7); m.visible = a > 0; m.position.set(HERE[0] + 0.25 * r + r * 1.3 * a, 1.3 + 3.2 * a - 3.2 * a * a, HERE[1] + 0.35 + 0.3 * q + 0.7 * Math.abs(q) * a); m.rotation.set(a * 7 + i, a * 5 * r, a * 4 + i * 2); });
    };
  },
};

// ---------- 5 · the crew's quarters ----------
const SEAT: V3 = [-0.28, 0, -1.05], KEG5: V3 = [0.02, 0.4, -0.86];
const asleep = (front: number, wide = 0.2) => (p: Pose3) => feet(p, front, 0.034, 1, wide);
const tidur: Shot = {
  len: len(4), set: "kamar", look: () => BUNK, focus: [0, 0.5, -0.9], r: 4, enter: 0.3,
  cam: [st(0, [0.0, 1.6, 1.7], [-0.2, 0.7, -1.4], 58), st(b5(59.9), [0.05, 1.25, 1.35], [-0.35, 0.66, -1.2], 58), st(b5(61.5), [-0.35, 1.0, 0.85], [-0.3, 0.56, -1.0], 54), st(b5(62.9), [0.3, 0.85, 0.45], [-0.08, 0.52, -0.95], 50), st(b5(63.8), [0.35, 0.82, 0.35], [-0.06, 0.52, -0.95], 50)],
  actors: [
    { style: USIL, fix: (p, t) => { const q = asleep(1.05, 0.28)(p), br = 0.012 * Math.sin(t * 2.1); return { ...q, handR: d2([KEG5[0] - 0.02, KEG5[1] + 0.02 + br, KEG5[2] + 0.2]), handL: d2([KEG5[0] + 0.17, KEG5[1] - 0.06 + br, KEG5[2] + 0.1]) }; }, script: { seed: 5, idle: 1.4, keys: [{ t: 0, at: D(SEAT[0], SEAT[2]), turn: 0.25, hip: 0.2, lean: [-0.2, 0.05], ...REST, ...DOWN, face: F("line", "smile", [0, 0], -0.1, 0.05), head: { tilt: 0.24 } }, { t: b5(61.4), lean: [-0.26, 0.05], face: F("line", "smirk", [0, 0], -0.1, 0.07), head: { tilt: 0.3 }, k: 0.6 }, { t: b5(62.5), face: F("line", "smile", [0, 0], -0.1, 0.05), head: { tilt: 0.26 }, k: 0.6 }] } },
    { style: KOKI, fix: asleep(1.05), script: { seed: 9, idle: 1.6, keys: [{ t: 0, at: D(0.72, -2.25), turn: -0.2, hip: 0.2, lean: [0.14, -0.12], handR: [0.22, 0.32, 0.36], handL: [-0.22, 0.32, 0.36], face: F("line", "o", [0, 0], 0, 0.04), head: { tilt: -0.2 } }] } },
    { style: KAPTEN, script: { seed: 2, keys: [{ t: 0, at: D(-2.6, -1.0), turn: 1.3, handR: [0.5, 0.75, 0.3], handL: [-0.42, 0.05, 0.1], elbowR: [1, -0.6, 0], face: F("dot", "smile", [0.6, 0.2]) }, { t: 0.1, at: D(-1.05, -1.3), stepT: 0.3, turn: 0.95, face: F("dot", "smile", [0.7, 0.5]) }, { t: b5(60.6), face: F("arc", "smile", [0, 0], 0, 0.08), head: { tilt: 0.1 } }, { t: b5(61.9), head: { tilt: -0.04 }, face: F("lid", "smirk", [0.7, 0.5], 0, 0.05) }] } },
  ],
  build: (g) => {
    const k = keg(), lamp = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 20), toon({ color: "#ffe39a", glow: 1 })), mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.025, 20), toon({ color: "#8a6a2a" }), [0, -0.07, 0]), mesh(new THREE.ConeGeometry(0.07, 0.06, 20), toon({ color: "#8a6a2a" }), [0, 0.09, 0]), mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), toon({ color: "#8a6a2a" }), [0, 0.15, 0])), glow = halo("#ffcf7a", 1.0, 0.4), bub = mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshBasicMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.55 })), shine = mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [-0.4, 0.5, 0.75]), dripper = mesh(new THREE.SphereGeometry(0.022, 16, 12), toon({ color: "#f0b02c", spec: 1 }));
    inkAll(lamp, { px: 2.4, edges: false }); bub.add(shine); bub.castShadow = shine.castShadow = false; for (const m of [bub, shine]) m.userData.noInk = m.userData.noAO = true; const film_ = mesh(new THREE.CircleGeometry(0.19, 36).rotateX(-PI / 2), toon({ color: "#e0a22c", spec: 1 }), [0.36, 0.012, -0.5]); film_.userData.noInk = true;
    g.add(k, lamp, glow, bub, dripper, film_, contact(SEAT[0] + 0.05, SEAT[2] + 0.2, 0.6), contact(0.72, -2.1, 0.6), pool(-0.5, -0.9, 1.9, "#ffd98a", 0.32)); k.position.set(...KEG5); k.rotation.set(0.12, 0, -1.05);
    return (t, [u, , c], cam) => {
      hold(lamp, c.handR, cam, [0, -0.17]); glow.position.copy(lamp.position); const snore = (t % 2.1) / 2.1, r = 0.02 + 0.085 * Math.sin(PI * snore) ** 1.5, h = headAt(u, USIL, d2(cam)); bub.scale.setScalar(r); bub.position.set(...m2(h.at(h.mouth[0] + 0.1 + r * 1.5, h.mouth[1] + 0.13 + r * 0.6, 0.1 + r)));
      const mouth = k.localToWorld(new THREE.Vector3(0.12, 0.2, 0)), a = (t % 1.1) - 0.45; dripper.position.set(mouth.x, a < 0 ? mouth.y : mouth.y - 4.9 * a * a, mouth.z); dripper.scale.setScalar(a < 0 ? clamp((a + 0.45) / 0.4) : 1); dripper.visible = dripper.position.y > 0.02;
      return [{ pos: [lamp.position.x, lamp.position.y, lamp.position.z + 0.2], color: "#ffc66a", strength: 0.7, reach: 2.6 }, { pos: [0.5, 1.3, 0.5], color: "#ffd9a0", strength: 0.7, reach: 3.0 }];
    };
  },
};

/** the photograph of the rescue: what the camera sees at the flash, without the flash (make it again when shot 3 changes: see RULES.md) */
export const snap = (gl: THREE.WebGLRenderer) => drawShot(gl, SHOTS[2], len(2) - 1 / FPS);
export const SHOTS = [badai, kulitS, selamat, labS, tidur] as Shot[], film = toonFilm({ kapal: () => (deck = kapal()), kulit, lab, kamar } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" }), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { foto.map = await new THREE.TextureLoader().loadAsync(url("minyak/foto.jpg")); foto.map.anisotropy = 8; await film.init(gl, url); };
