// Babi kastil · THE FILM: one flying take on the seconds of the voice (words_id.json). The production sheet (production_sheet.md) has what happens on every sentence.
import * as THREE from "three";
import { mixLook, toon, type V3 } from "../../kit/toon/look";
import { FPS, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { model } from "../../kit/toon/models";
import { noise } from "../../kit/noise";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { drift } from "../kebun_es/things";
import { quiet, spill } from "../merpati_bom/things";
import { plate } from "../pulpen/sets";
import { TABLE_X, blaze, clamp, dust, ease, fume, lerp, mix, onHead, smell, thing, win } from "./things";
import { DECK, FIRE, GRASS, KAKI, KEEP, LUBANG, MOUTH, PIG0, PROPS, RAJA_AT, SLIT, SUDUT, TOY, TREB, kini, medan, runtuh, swing, tanah, type Arm, type Camp, type Cutaway, type Now, type Ruin } from "./sets";
import { KINI, MUSUH, PENGGALI, PERANG, RAJA, SORE, TANAH, TUKANG, TURIS } from "./cast";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.05, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const w1 = noise({ seed: 4, freq: 1 }), bump = (t: number, a: number, d = 0.4) => (t < a || t > a + d ? 0 : Math.sin((PI * (t - a)) / d));

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 31.9, 47.65, 61.8], END = 67.9;
export const T = {
  key: 4.75, shoot: [6.6, 7.75], hit: [7.45, 8.6], wipe: 9.35, march: 10.95, laugh: 13.2, order: 18.5, roll: [18.75, 19.4], fume: 21.35, smell: 22.5, sniff: 23.5, plates: 24.75, crack: 27.18, lean: 28.35, fall: 29.12, brush: 30.3,
  hush: 32.15, prop: 36.45, knock: [36.95, 37.4, 37.85], creak: 40.35, barrels: [41.1, 41.55], torch: 42.75, char: 44.7, snap: [45.75, 45.9, 46.02, 46.15, 46.28], drop: 46.0,
  pull: 48.86, flag: 50.85, nose: 51.82, move: 52.75, hungry: 55.2, rings: 57.15, crown: 59.45, strike: 60.0,
  rise: 63.4, pop: [64.05, 64.32, 64.6], pop2: 64.95, pig: 66.2,
};
const B = START.map((s) => (t: number) => t - s), len = (i: number) => (START[i + 1] ?? END) - START[i];
const early = (l: ReturnType<typeof st>[]) => l.map((c, i) => (i ? { ...c, f: Math.max(l[i - 1].f - 0.42 * FPS + 4, c.f - 0.42 * FPS) } : c));
/** a bend of a long flight: the lens draws back from the wall there, so the picture never tears */
const by = (...a: Parameters<typeof at>) => ({ ...at(...a), via: true });
const at = (i: number, t: number, p: V3, q: V3, fov = 60) => st(t - START[i], p, q, fov);

// ---------- people ----------
const REST = { handLAt: null, handRAt: null, handR: [0.45, 0.2, 0.12] as V3, handL: [-0.45, 0.2, 0.12] as V3 }, JOY = { handR: [0.72, 1.62, 0.2] as V3, handL: [-0.72, 1.62, 0.2] as V3 }, BELLY = { handR: [0.2, 0.45, 0.5] as V3, handL: [-0.2, 0.45, 0.5] as V3 };
const move = (p: Pose3, f: (v: V3) => V3): Pose3 => ({ ...p, hips: f(p.hips), handL: f(p.handL), handR: f(p.handR), footL: { ...p.footL, p: f(p.footL.p) }, footR: { ...p.footR, p: f(p.footR.p) } });
const raise = (p: Pose3, y: number): Pose3 => move(p, (v) => [v[0], v[1] + 2 * y, v[2]]);
/** laughter from the belly: k 0..1 */
const shake = (p: Pose3, t: number, k: number): Pose3 => { if (k < 0.01) return p; const a = 0.05 * k * Math.abs(Math.sin(t * 15)), q = (v: V3): V3 => [v[0], v[1] + a, v[2]]; return { ...p, hips: q(p.hips), handL: q(p.handL), handR: q(p.handR), head: { ...p.head, tilt: (p.head?.tilt ?? 0) + 0.05 * k * Math.sin(t * 7.5) } }; };
const crown = () => model("crown", { px: 3, line: 1.6 }), helm = () => thing("helm", [0, 0, 0], 0, 1, 3);
/** a thing held in a hand: its own Z (up) leans by `tilt` to the side */
const hold = (m: THREE.Object3D, h: V3, tilt = 0, yaw = 0, z = 0.05) => { m.position.set(h[0] / 2, h[1] / 2, h[2] / 2 + z); m.rotation.set(0, yaw, tilt); };
const gateMesh = (g: THREE.Group, geo: THREE.BufferGeometry, p: V3, color: string) => { const m = quiet(new THREE.Mesh(geo, toon({ color, glow: 1, fog: 0 }))); m.position.set(...p); g.add(m); g.userData.gate = m; return m; };

/** an opening with a rim of flames */
const flameHole = () => { const s = new THREE.Shape(), N = 72; for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI, r = 0.8 + 0.16 * Math.abs(Math.sin(a * 5.5)) * (1 + 0.5 * w1(Math.cos(a) * 3, Math.sin(a) * 3)); s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(s); };

// ---------- the pig at the lens ----------
/** the camera at its snout: the first frame of the film and its last */
const SNOUT = [[PIG0[0] + 0.01, 0.6, PIG0[2] + 1.12], [PIG0[0], 0.545, PIG0[2]]] as [V3, V3];
const pigFrame = (t: number) => Math.round((t < 10 ? t : t - END) * FPS) + 900;
type Beast = ReturnType<typeof realAnimal>;
/** a drove that trots by: rows of pigs behind each other; go(t) = metres */
const drove = (g: THREE.Group, n: number) => Array.from({ length: n }, (_, i) => { const s = 0.86 + 0.2 * ((i * 7) % 5) / 5, a = realAnimal("pig_far", { size: s, tint: ([[1, 1, 1], [1.05, 0.95, 0.92], [0.94, 0.86, 0.84], [1.08, 1.02, 0.98]] as [number, number, number][])[i % 4] }); g.add(a); return { a, s, i }; });

// ---------- 0 · the camp before the keep ----------
const b0 = B[0], ORDER = 0.62, GAL = [[-3.0, 0.5], [-1.9, 1.6]] as const;
const E0: V3 = [0, DECK, -11.05], E1: V3 = [-1.17, DECK, -10.98], E2: V3 = [1.17, DECK, -11.0], HITS: V3[] = [[-1.17, 9.75, -9.85], [2.9, 8.3, -9.5]];
/** the angle of a trebuchet's arm */
const armAt = (t: number, s: number) => mix(-0.74, 2.05, clamp((t - s) / 0.42) ** 2.2) + 0.28 * Math.sin((t - s - 0.42) * 7) * Math.exp(-Math.max(0, t - s - 0.42) * 2.2) * (t > s + 0.42 ? 1 : 0);
const cup = (i: number, a: number): V3 => { const r = i ? -0.32 : -0.16, y = 3 + 3.75 * Math.sin(a) + 0.25 * Math.cos(a), z = 3.75 * Math.cos(a) - 0.25 * Math.sin(a), p = TREB[i]; return [p[0] + z * Math.sin(r), y, p[2] + z * Math.cos(r)]; };
const ball = (t: number, i: number): V3 => { const s = T.shoot[i], off = s + 0.36; if (t < off) return cup(i, armAt(t, s)); const a = cup(i, armAt(off, s)), k = (t - off) / (T.hit[i] - off), h = HITS[i]; if (k < 1) { const p = lerp(a, h, k); return [p[0], p[1] + 4 * 1.6 * k * (1 - k), p[2]]; } const u = t - T.hit[i], y = h[1] + 1.4 * u - 6.5 * u * u; return [h[0] + 0.5 * u * (i ? 1 : -1), Math.max(0.3, y), h[2] + 1.7 * Math.min(u, 1.35)]; };
const lean = (t: number) => 0.2 * clamp((t - T.lean) / (T.fall - T.lean)) ** 1.8 + 0.012 * bump(t, T.crack, 0.3);
const barrelX = (t: number, i: number) => { const s = T.roll[i], k = clamp((t - s) / 1.75); return { x: mix(-1.3, LUBANG[0], Math.min(1, k * 1.25)), z: mix(0.9 + 0.25 * i, LUBANG[2] - 1.0, ease((k - 0.32) / 0.68)), k }; };
const kepung: Shot = {
  len: len(0), set: "medan", look: () => PERANG, focus: [0, 4, -5], r: 15, enter: 0, swoop: true, gate: { at: MOUTH, face: [0, 0, 1], near: 0.24, fly: 1.0 }, hits: [{ t: T.hit[0], px: 12 }, { t: T.hit[1], px: 10 }, { t: T.crack, px: 16 }, { t: T.fall + 0.75, px: 24 }],
  cam: early([
    at(0, 0, ...SNOUT, 50), at(0, 1.35, [0.3, 1.45, 6.1], [-0.12, 2.35, -4], 62), by(0, 3.2, [0.1, 6.5, -2.8], [0, 12.2, -23], 61), at(0, 4.2, [0.12, 11.55, -7.3], [0.02, 10.95, -11.2], 60),
    by(0, 6.05, [-0.4, 6.1, -2.7], [-0.4, 9.7, -14.6], 62), at(0, 6.6, [-0.7, 2.6, 6.2], [-1.7, 2.75, -5], 64), at(0, 8.0, [-0.2, 4.6, 4.6], [0.1, 7.0, -10], 62), at(0, 9.65, [-0.85, 10.9, -7.3], [-1.1, 10.45, -11], 58),
    by(0, 10.75, [-1.0, 5.5, -2.8], [-1.4, 10, -16], 60), at(0, 11.35, [0.6, 1.0, 5.6], [0.15, 1.05, 0], 60), by(0, 12.7, [-0.6, 3, -2.6], [-0.4, 9, -13.8], 60), at(0, 13.25, [0.4, 11.7, -6.0], [0.05, 10.95, -11.1], 59),
    by(0, 16.4, [-0.8, 5.5, -2.8], [-0.8, 9.5, -15], 58), at(0, 16.95, [-0.56, 1.25, 2.9], [-0.72, 1.1, 0], 56), at(0, 19.3, [0.75, 1.75, 3.9], [0.95, 0.9, -1.4], 60), at(0, 20.9, [1.5, 1.45, 2.3], [1.95, 1.05, -2.4], 59),
    by(0, 22.55, [0.6, 5.5, -2.8], [0.4, 10, -16], 59), at(0, 23.2, [0.3, 11.6, -6.1], [0.02, 10.9, -11.1], 59), at(0, 27.1, [0.7, 11.6, -6.3], [0.6, 10.8, -11.1], 58), at(0, 28.4, [8.4, 5.4, 1.4], [3.0, 7.4, -11.5], 64), at(0, 30.65, [1.9, 1.35, 2.6], [1.42, 1.0, -0.6], 57),
  ]),
  actors: [
    { style: RAJA, script: { seed: 3, keys: [
      { t: 0, at: D(RAJA_AT[0], RAJA_AT[2]), turn: 0.1, ...REST, handR: [0.42, 0.95, 0.5], handL: [-0.3, 0.9, 0.55], face: F("dot", "grin", [0.4, 0.3], 0, 0.1) }, { t: 1.4, handR: [0.5, 1.02, 0.5], lean: [-0.03, 0.03], face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: 2.4, face: F("lid", "smirk", [0.5, 0.2], 0, 0.09) },
      { t: 5.8, ...REST, handR: [0.8, 1.5, 0.3], turn: -0.2, face: F("chevron", "gnash", [-0.5, -0.5], 0.3, 0.04) }, { t: T.shoot[0], handR: [0.7, 0.6, 0.55], k: 1.8 }, { t: T.shoot[1] - 0.3, handR: [0.8, 1.5, 0.3] }, { t: T.shoot[1], handR: [0.7, 0.6, 0.55], k: 1.8 }, { t: 9.6, ...REST, face: F("lid", "frown", [0, -0.4], 0.25, 0.04) },
      { t: 10.8, turn: 0, handR: [0.62, 1.0, 0.45], handL: [-0.5, 0.35, 0.3], face: F("dot", "grin", [-0.6, 0.4], 0, 0.1) }, { t: 12.2, face: F("lid", "smirk", [0.7, 0.4], 0, 0.09) }, { t: 13.4, ...REST, handR: [0.24, 0.55, 0.45], handL: [-0.24, 0.55, 0.45], face: F("lid", "line", [0, -0.3], 0.1, 0.04) },
      { t: 17.0, face: F("lid", "line", [0, 0], 0, 0.03) }, { t: 17.95, face: F("lid", "smirk", [0.7, 0], 0, 0.08) }, { t: T.order, turn: 0.5, handL: [-0.86, 1.15, 0.5], handR: [0.45, 0.25, 0.15], lean: [0.06, 0.02], face: F("dot", "grin", [0.9, 0], 0, 0.09), k: 1.5 }, { t: 20.6, ...REST, handR: [0.3, 0.5, 0.45], handL: [-0.3, 0.5, 0.45], turn: 0.25 },
      { t: T.crack, turn: 0, handL: [-0.55, 1.35, 0.3], handR: [0.55, 1.35, 0.3], face: F("arc", "grin", [0, 0], 0, 0.12) }, { t: 27.6, at: D(1.35, -0.55), stepT: 0.24, ...REST, face: F("lid", "smirk", [0, 0], 0, 0.08) }, { t: T.brush, handR: [-0.22, 1.02, 0.42], face: F("lid", "smirk", [-0.3, 0.3], 0, 0.1), k: 1.5 }, { t: T.brush + 0.22, handR: [-0.05, 0.86, 0.5], k: 1.9 }, { t: T.brush + 0.42, handR: [-0.24, 1.02, 0.42], k: 1.9 }, { t: 31.0, turn: 0.4, handL: [-0.84, 1.0, 0.5], lean: [0.05, 0], face: F("lid", "grin", [0.8, 0], 0, 0.1), k: 1.6 },
    ] } },
    // the besieged: leader, duster, the young one
    { style: MUSUH[0], fix: (p, t) => shake(raise(p, DECK), t, win(t, T.laugh, T.laugh + 0.2) * (1 - win(t, 16.4, 16.7))), script: { seed: 11, keys: [
      { t: 0, at: D(E0[0], E0[2]), turn: 0, ...REST, handR: [0.24, 0.62, 0.45], handL: [-0.24, 0.62, 0.45], face: F("lid", "line", [0, 0.4], 0.1, 0.05) }, { t: 4.2, handR: [0.42, 0.6, 0.6], face: F("lid", "smirk", [0.4, 0.3], 0, 0.09) }, { t: T.key, handR: [0.44, 0.7, 0.62], turn: 0.1, face: F("arc", "grin", [0, 0], 0, 0.11), k: 1.6 }, { t: 6.9, ...REST, hip: 0.95, face: F("O", "o", [0, 0.4], -0.2, 0.13) }, { t: 9.0, hip: 1.17, handR: [0.24, 0.62, 0.45], handL: [-0.24, 0.62, 0.45], face: F("lid", "smirk", [-0.8, 0.3], 0, 0.08) },
      { t: 12.6, handR: [0.25, 0.7, 0.5], lean: [0, 0.14], face: F("O", "o", [0, 0.8], -0.1, 0.13) }, { t: T.laugh, ...BELLY, lean: [0, -0.16], head: { tilt: 0.08 }, face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.6 }, { t: 15.3, handR: [0.62, 1.1, 0.5], handL: [-0.2, 0.45, 0.5], lean: [0.05, 0.12], face: F("arc", "teeth", [0, 0.4], 0, 0.12), k: 1.6 }, { t: 16.8, ...REST, lean: [0, 0], head: { tilt: 0 }, face: F("dot", "smirk", [0.4, 0.6], 0, 0.08) },
      { t: T.sniff, head: { tilt: -0.06, dy: 0.08 }, lean: [0.05, 0.12], face: F("line", "smile", [0, -0.3], -0.1, 0.13) }, { t: 24.3, lean: [-0.04, 0.16], face: F("line", "smile", [0, -0.3], -0.15, 0.15) }, { t: T.plates, handR: [0.42, 0.95, 0.55], handL: [-0.4, 0.72, 0.55], lean: [0, 0.05], face: F("shine", "grin", [0, 0.3], -0.1, 0.13), k: 1.6 },
      { t: T.crack + 0.06, hip: 1.05, lean: [-0.08, 0.05], face: F("ring", "o", [0.8, 0.7], -0.3, 0.15), k: 1.9 }, { t: 27.75, at: D(-1.05, -11.6), stepT: 0.17, hip: 1.1, ...REST, handR: [0.6, 1.2, 0.3], handL: [-0.6, 1.2, 0.3], face: F("ring", "gnash", [0.5, 0], -0.3, 0.14), k: 1.6 },
    ] } },
    { style: MUSUH[1], fix: (p, t) => { const q = shake(raise(p, DECK), t, win(t, T.laugh + 0.15, T.laugh + 0.35) * (1 - win(t, 16.4, 16.7))), k = win(t, T.wipe, T.wipe + 0.15) * (1 - win(t, 10.75, 10.95)); return k > 0 ? { ...q, handR: [q.handR[0] + 0.2 * k * Math.sin(t * 19), q.handR[1], q.handR[2]] } : q; }, script: { seed: 12, keys: [
      { t: 0, at: D(E1[0], E1[2]), turn: 0.1, ...REST, face: F("dot", "line", [0.2, 0.4], 0, 0.06) }, { t: T.key, face: F("arc", "grin", [0.6, 0], 0, 0.1) }, { t: 6.9, hip: 0.8, handR: [0.3, 1.45, 0.2], handL: [-0.3, 1.45, 0.2], face: F("chevron", "gnash", [0, 0], 0.2, 0.05), k: 1.6 }, { t: 9.0, hip: 1.17, ...REST, face: F("dot", "line", [0, 0.8], 0, 0.08) }, { t: T.wipe - 0.15, lean: [0.02, 0.2], handR: [0.16, 0.46, 0.72], handL: [-0.4, 0.4, 0.4], face: F("lid", "smile", [0, 0.8], 0, 0.08) }, { t: 10.75, lean: [0, 0], ...REST, face: F("lid", "smirk", [0, 0], 0, 0.07) },
      { t: T.laugh + 0.15, ...BELLY, lean: [0, -0.14], face: F("arc", "teeth", [0, 0], 0, 0.11), k: 1.6 }, { t: 16.8, ...REST, lean: [0, 0], face: F("dot", "smile", [0.4, 0.6], 0, 0.08) }, { t: T.sniff - 0.1, head: { dy: 0.08 }, lean: [0.1, 0.1], face: F("line", "smile", [0.3, -0.3], -0.1, 0.13) }, { t: T.plates + 0.1, handR: [0.36, 0.9, 0.55], handL: [-0.42, 0.9, 0.5], lean: [0, 0.03], face: F("shine", "teeth", [0, 0.3], 0, 0.12), k: 1.6 }, { t: T.crack + 0.1, ...REST, lean: [-0.06, 0], face: F("ring", "wavy", [0.9, 0.6], -0.3, 0.15), k: 1.9 }, { t: 27.7, at: D(-2.0, -11.4), stepT: 0.17, handR: [0.6, 1.2, 0.3], handL: [-0.6, 1.2, 0.3], k: 1.6 },
    ] } },
    { style: MUSUH[2], fix: (p, t) => shake(raise(p, DECK), t, win(t, T.laugh + 0.3, T.laugh + 0.5) * (1 - win(t, 16.4, 16.7))), script: { seed: 13, keys: [
      { t: 0, at: D(E2[0], E2[2]), turn: -0.1, ...REST, face: F("dot", "smile", [-0.2, 0.4], 0, 0.07) }, { t: T.key, ...JOY, handR: [0.5, 1.4, 0.2], face: F("arc", "grin", [-0.5, 0], 0, 0.1) }, { t: 6.9, hip: 0.85, ...REST, face: F("O", "o", [0, 0.4], -0.2, 0.14) }, { t: 9.0, hip: 1.17, face: F("dot", "smile", [-0.6, 0.3], 0, 0.08) }, { t: 12.8, lean: [0, 0.12], face: F("O", "o", [-0.3, 0.8], -0.1, 0.14) }, { t: T.laugh + 0.3, ...BELLY, lean: [0, -0.12], face: F("arc", "teeth", [0, 0], 0, 0.1), k: 1.6 }, { t: 16.8, ...REST, lean: [0, 0], face: F("dot", "smile", [-0.4, 0.6], 0, 0.08) },
      { t: T.sniff + 0.1, head: { dy: 0.08 }, lean: [-0.1, 0.12], face: F("line", "smile", [-0.3, -0.3], -0.1, 0.13) }, { t: T.plates + 0.2, handR: [0.34, 0.66, 0.5], handL: [-0.34, 0.66, 0.5], face: F("shine", "o", [0, 0.3], -0.1, 0.13) }, { t: T.crack, hip: 1.0, ...REST, handR: [0.7, 0.9, 0.2], handL: [-0.7, 0.9, 0.2], face: F("ring", "o", [0.6, 0.8], -0.3, 0.16), k: 1.9 }, { t: 27.6, at: D(-0.15, -11.2), stepT: 0.17, ...REST, handR: [0.6, 1.3, 0.3], handL: [-0.6, 1.3, 0.3], face: F("ring", "gnash", [0.5, 0], -0.3, 0.14), k: 1.6 },
    ] } },
    // the miners: one works the engines and rolls the fat, one waits at the mouth
    { style: PENGGALI[0], script: { seed: 5, keys: [
      { t: 0, at: D(-2.1, -1.6), turn: 0.2, ...REST, face: F("dot", "line", [0.4, 0], 0, 0.06) }, { t: T.shoot[0] - 0.25, handL: [-0.6, 1.2, 0.3], face: F("dot", "gnash", [-0.5, 0], 0.1, 0.05) }, { t: T.shoot[0], handL: [-0.6, 0.35, 0.3], hip: 0.95, k: 1.9 }, { t: 8.2, ...REST, hip: 1.17, face: F("dot", "o", [0, -0.6], -0.1, 0.12) }, { t: 9.9, face: F("lid", "frown", [0, -0.4], 0.1, 0.05) }, { t: 14, at: D(-1.95, 0.95), stepT: 0.3, turn: 0.6 },
      { t: T.roll[1] + 0.05, at: D(0.9, 0.35), stepT: 0.17, handL: [-0.6, 0.12, 0.45], handR: [-0.2, 0.12, 0.5], hip: 0.95, lean: [0.12, 0.12], face: F("dot", "gnash", [0.8, 0.3], 0.1, 0.06) }, { t: 20.75, at: D(1.15, -1.0), stepT: 0.2, ...REST, hip: 1.17, lean: [0, 0], face: F("dot", "grin", [0.7, 0], 0, 0.09) }, { t: T.fume, face: F("O", "smile", [0.8, -0.2], -0.1, 0.12) }, { t: 21.9, handR: [0.12, 0.95, 0.5], handL: [-0.12, 0.95, 0.5], face: F("arc", "grin", [0, 0], 0, 0.1), k: 1.5 },
    ] } },
    { style: PENGGALI[1], script: { seed: 6, keys: [
      { t: 0, at: D(4.15, -1.5), turn: -0.4, ...REST, face: F("dot", "line", [-0.4, 0], 0, 0.06) }, { t: 17.6, at: D(3.75, -1.2), stepT: 0.3, turn: -0.4, face: F("dot", "smile", [-0.8, 0.2], 0, 0.08) }, { t: T.roll[0] + 0.5, handL: [0.35, 1.0, 0.5], handR: [0.8, 0.9, 0.4], lean: [-0.08, 0], face: F("dot", "grin", [-0.8, 0.2], 0, 0.1) }, { t: 20.7, ...REST, lean: [0, 0] }, { t: T.fume, face: F("O", "o", [-0.8, 0], -0.1, 0.12) }, { t: T.fume + 0.35, handR: [-0.05, 1.12, 0.45], face: F("lid", "smirk", [-0.4, 0], 0, 0.09), k: 1.5 },
    ] } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Camp, pig = realAnimal("sow", { size: 1, shells: 8, tint: [0.97, 0.9, 0.88] }), herd = drove(g, 13), kr = crown(), H = [helm(), helm(), helm()], scroll = plate("babi_surat", 0.42, 0.34, (x, W, h) => { x.fillStyle = "#fbf0d2"; x.fillRect(0, 0, W, h); x.fillStyle = "#e0c896"; x.fillRect(0, 0, W, h * 0.09); x.fillRect(0, h * 0.91, W, h * 0.09); x.fillStyle = "#b3261e"; x.textAlign = "center"; x.font = `900 ${h * 0.4}px LibreFranklin, Montserrat, sans-serif`; x.fillText("40", W / 2, h * 0.47); x.font = `900 ${h * 0.2}px LibreFranklin, Montserrat, sans-serif`; x.fillText("BABI GEMUK", W / 2, h * 0.76, W * 0.86); }, 0.25), key = thing("kunci", [0, 0, 0], 0, 1.25, 3), duster = thing("kemoceng", [0, 0, 0], 0, 1.15, 3), balls = [thing("peluru", [0, 0, 0], 0, 1, 2.6), thing("peluru", [0, 0, 0], 0, 1, 2.6)], puffs = [dust(HITS[0], 1.0, 12, { seed: 3 }), dust(HITS[1], 1.15, 12, { seed: 5 })], bits = [spill(26, { from: HITS[0], spread: 0.2, v: [1.3, 2.4], size: 0.05, color: "#e6cfae", floor: null, seed: 3 }), spill(26, { from: HITS[1], spread: 0.2, v: [1.3, 2.4], size: 0.05, color: "#e6cfae", floor: null, seed: 5 })], sweep = dust([E1[0] + 0.1, 10.45, -10.05], 0.42, 8, { life: 1.5, seed: 9 }),
      tongs = [0, 1].map(() => { const m = thing("tong", [0, 0, 0], 0, 1.2, 3); g.add(m); return m; }), out = fume([LUBANG[0], 1.25, LUBANG[2] + 0.1], [0.1, 3.6, 1.0], 0.55, 16), mark = plate("babi_lemak", 0.62, 0.2, (x, W, h) => { x.fillStyle = "#fbf0d2"; x.fillRect(0, 0, W, h); x.fillStyle = "#5a2f1e"; x.textAlign = "center"; x.font = `900 ${h * 0.74}px LibreFranklin, Montserrat, sans-serif`; x.fillText("LEMAK", W / 2, h * 0.76, W * 0.9); }), scent = smell([[LUBANG[0], 1.6, LUBANG[2] + 0.4], [2.2, 4.2, -5.6], [1.3, 7.6, -8.6], [0.5, 10.4, -9.5], [0.95, 10.78, -9.75], [0.05, 10.62, -9.9], [-1.0, 10.72, -9.95]], 0.34, 0.75),
      plates = [0, 1, 2].map(() => { const m = thing("piring", [0, 0, 0], 0, 1.15, 3); g.add(m); return m; }), forks = [0, 1].map(() => { const m = model("cermin_fork", { px: 3, line: 1.4 }); g.add(m); return m; }), crash = [dust([SUDUT[0] + 1.4, 0.5, SUDUT[2] + 1.6], 4.6, 26, { up: 0.75, life: 3.4, seed: 21 }), dust([SUDUT[0], 6.5, SUDUT[2]], 2.6, 16, { up: 0.9, life: 1.7, seed: 22 }), dust([SUDUT[0], 0.6, SUDUT[2] + 1.7], 1.4, 12, { life: 1.4, seed: 23 })], veil = [1.4, 3.6, 5.8, 8, 10.2, 12.4].map((y, i) => dust([SUDUT[0] + 1.3 + 0.5 * (i % 2), y, SUDUT[2] + 2.2], 3, 18, { up: 0.45, life: 1.3, seed: 51 + i })), split = thing("retak", [0.6, 8.7, -10.42], 0, 0.3, 2), grit = drift({ n: 60, at: [SUDUT[0], 7, SUDUT[2] + 1.8], box: [4, 11, 2], v: [0, -2.4, 0], s: 0.05, color: "#e6cfae", glow: 0.2, seed: 6 });
    sweep.renderOrder = 3; pig.position.set(...PIG0); pig.rotation.y = -PI / 2; plates.forEach((p) => (p.rotation.x = 0.35)); g.add(pig, kr, ...H, scroll, key, duster, ...balls, ...puffs, ...bits, sweep, out, scent, ...crash, ...veil, split, grit, mark); g.userData.gate = u.mouth;
    return (t, p) => {
      const [k, e0, e1, e2] = p; onHead(kr, k); [e0, e1, e2].forEach((e, i) => onHead(H[i], e));
      // the order in his hand, then folded away; the pigs
      scroll.visible = t < 4; const hr = m2(k.handR), hl = m2(k.handL); scroll.position.set((hr[0] + hl[0]) / 2, (hr[1] + hl[1]) / 2 - 0.02, Math.max(hr[2], hl[2]) + 0.05); scroll.rotation.set(-0.1, 0, 0.03);
      pig.visible = t < 4; pig.at("watch", pigFrame(t), { eye: 1.45, pupil: 0.45 });
      const hook = t < 4; herd.forEach(({ a, s, i }) => { if (hook) { const x = 0.95 + 0.85 * (i % 4) + 0.4 * ((i * 5) % 3), z = 0.9 - 0.95 * Math.floor(i / 4) - 0.3 * (i % 2); a.position.set(x, 0, z); a.rotation.y = -PI / 2 - 0.35 + 0.35 * ((i * 3) % 5) / 2; a.at("idle", t * 30 + i * 23); a.visible = true; } else { const X = -1.3 - 1.02 * Math.floor(i / 2) - 0.45 * (i % 2) + 2.38 * s * (t - T.march) * 1.05; a.visible = t > 10.5 && X < 9; a.position.set(X, 0, 1.35 + 0.72 * (i % 2) + 0.12 * Math.sin(i * 3)); a.rotation.y = 0; a.at("run", t * 30 + i * 11); } });
      // the walls hold: key, stones, duster
      key.visible = t < 6.3; hold(key, e0.handR, -1.25 + 0.3 * bump(t, T.key, 0.9) * Math.sin(t * 14)); T.shoot.forEach((s, i) => { swing(u.arms[i] as Arm, armAt(t, s)); balls[i].position.set(...ball(t, i)); balls[i].rotation.set(-t * 5, 0, 0); balls[i].visible = t < 17; puffs[i].at(t - T.hit[i]); bits[i].at(t - T.hit[i]); });
      duster.visible = t > 8.7 && t < 12.9; hold(duster, e1.handR, 0.1, 0, 0.02); duster.rotation.x = mix(3.0, 2.05, win(t, 9.1, 9.35) * (1 - win(t, 10.6, 10.8))); duster.rotation.z = 0.35 * Math.sin(t * 19 + 1); sweep.at((t - T.wipe - 0.1) * (t < 10.9 ? 1 : 1));
      // the fat goes in, the smell comes out
      tongs.forEach((m, i) => { const q = barrelX(t, i); m.position.set(q.x, 0.3, q.z); m.rotation.set(0, 0, 0); m.rotation.order = "YXZ"; const yaw = PI / 2 * (1 - ease((q.k - 0.25) / 0.3)); m.rotation.y = yaw; m.rotation.x = -(q.k * 14); m.visible = t > 16.9 && q.k < 1; }); mark.visible = false;
      out.at(t, win(t, T.fume - 0.2, T.fume + 0.4) * (1 - 0.35 * win(t, 30, 31)), t - T.fume + 0.2); scent.at(t, clamp((t - T.smell) / 1.35) * 1.0 + 0.55 * clamp((t - 24.2) / 2), win(t, T.smell, T.smell + 0.2) * (1 - win(t, 25.6, 26.3)));
      [e0, e1, e2].forEach((e, i) => { const h = m2(i === 2 ? [(e.handL[0] + e.handR[0]) / 2, e.handL[1], e.handL[2]] : e.handL), on = win(t, T.plates + 0.1 * i - 0.1, T.plates + 0.1 * i + 0.1), f = Math.max(0, t - T.crack - 0.08); plates[i].visible = on > 0 && t < 28.2; plates[i].position.set(h[0], h[1] + 0.04 + (f > 0 ? 0.2 * f - 5.5 * f * f : 0), h[2] + 0.1 + 0.5 * f); plates[i].scale.setScalar(1.15 * Math.max(0.01, on)); plates[i].rotation.x = 0.35 + 7 * f; if (i < 2) { const r = e.handR; forks[i].visible = on > 0 && t < 28.2; hold(forks[i], r, -0.1); forks[i].scale.setScalar(1.5 * Math.max(0.01, on)); if (f > 0) { forks[i].position.y += 1.4 * f - 4.9 * f * f; forks[i].rotation.z = 9 * f; } } });
      // the corner
      const a = lean(t), whole = t < T.fall; u.sudut.visible = whole; u.crack.visible = t > T.crack && whole; u.crack.scale.set(1, 0.25 + 1.35 * win(t, T.crack, T.crack + 0.5), 1); const axis = new THREE.Vector3(1, 0, -0.8).normalize(); for (const m of [u.sudut, u.crack]) m.quaternion.setFromAxisAngle(axis, a); u.broken.visible = !whole; if (!whole) u.broken.at(t - T.fall, lean(T.fall - 0.001));
      veil.forEach((d) => d.at(t - T.fall + 0.26)); split.visible = t > T.crack; split.scale.set(0.3, 0.3 * win(t, T.crack - 0.02, T.crack + 0.2) + 0.001, 0.3); crash[0].at(t - T.fall - 0.45); crash[1].at(t - T.fall + 0.05); crash[2].at(t - T.crack - 0.05); grit.at(t, win(t, T.crack, T.crack + 0.2) * (1 - win(t, T.fall, T.fall + 0.8)));
      return [{ pos: [LUBANG[0], 0.9, LUBANG[2] - 0.6], color: "#ff9a3c", strength: 0.35 * win(t, T.fume, T.fume + 0.5), reach: 1.4 }];
    };
  },
};

// ---------- 1 · the ground cut open ----------
const b1 = B[1], WALL: V3 = [3.35, 0, -1.25], NZ = -1.0, sink = (t: number) => clamp((t - T.drop) / 0.55) ** 2;
const propAt = (i: number, t: number) => { const s = T.snap[i], f = clamp((t - s) / 0.32); return { char: win(t, T.char + 0.06 * i, T.char + 0.9), thin: 1 - 0.45 * win(t, T.char, s), fall: f * f }; };
const gali: Shot = {
  len: len(1), set: "tanah", look: () => TANAH, focus: [0.8, 2.6, -1.2], r: 9, enter: 0.5, swoop: true, gate: { at: [1.9, 0.88, -0.35], face: [0, 0, 1], near: 0.3, fly: 1.05, from: 0.5 }, hits: [...T.knock.map((k) => ({ t: k - START[1], px: 7 })), { t: T.drop + 0.5 - START[1], px: 24 }],
  cam: early([at(1, 31.9, [-3.75, 1.25, 1.9], [-4.0, 1.02, -1], 57), at(1, 34.0, [0.4, 3.0, 10.4], [0.4, 3.5, -1], 60), at(1, 36.7, [1.35, 1.7, 4.0], [1.75, 1.35, -1], 60), at(1, 38.85, [3.2, 3.8, 14.5], [1.2, 6.0, -2], 62), at(1, 41.2, [0.9, 1.6, 5.2], [0.9, 1.2, -1], 60), at(1, 43.6, [1.7, 1.75, 5.4], [1.8, 1.55, -1], 60), at(1, 46.0, [2.2, 3.6, 9.6], [1.8, 3.8, -2], 62)]),
  actors: [
    { style: PENGGALI[0], script: { seed: 5, keys: [
      { t: 0, at: D(-4.0, NZ), turn: 0.1, ...REST, handR: [0.62, 0.75, 0.4], face: F("dot", "smile", [0.6, 0], 0, 0.09) }, { t: b1(T.hush), handL: [-0.06, 1.06, 0.55], lean: [0.02, 0.08], face: F("O", "o", [0, 0], -0.1, 0.13), k: 1.5 }, { t: b1(33.0), face: F("lid", "smirk", [0.8, 0], 0, 0.08) }, { t: b1(33.4), ...REST, handR: [0.62, 0.75, 0.4], lean: [0, 0], at: D(-1.3, NZ), stepT: 0.24 },
      { t: b1(35.7), at: D(1.28, -0.42), stepT: 0.2, turn: 0.4, handL: [-0.55, 1.2, 0.3], handR: [0.4, 0.4, 0.3], face: F("dot", "line", [0.7, 0], 0, 0.06) }, { t: b1(T.prop), handL: [-0.72, 1.35, 0.35], face: F("dot", "gnash", [0.8, -0.3], 0.1, 0.05) }, ...T.knock.flatMap((k): Key[] => [{ t: b1(k - 0.24), handL: [-0.86, 1.5, 0.3], lean: [-0.08, -0.05], k: 1.7 }, { t: b1(k - 0.06), handL: [-0.8, 1.3, 0.4], lean: [0.08, 0.04], k: 2.2 }]), { t: b1(38.3), ...REST, lean: [0, 0], face: F("dot", "grin", [0.4, -0.6], 0, 0.1) },
      { t: b1(38.9), at: D(-2.6, NZ), stepT: 0.16 }, { t: b1(T.barrels[0]), at: D(0.02, NZ + 0.3), stepT: 0.17, turn: 0.6, handL: [-0.6, 0.12, 0.45], handR: [-0.2, 0.12, 0.5], hip: 0.95, lean: [0.12, 0.1], face: F("dot", "gnash", [0.8, 0.2], 0.1, 0.06) }, { t: b1(42.3), hip: 1.17, lean: [-0.05, 0], turn: 0.3, ...REST, handL: [-0.84, 1.15, 0.35], face: F("lid", "grin", [0.8, 0], 0, 0.09), k: 1.5 }, { t: b1(T.torch - 0.05), handL: [-0.85, 0.95, 0.4], lean: [0.1, 0.06], k: 2 }, { t: b1(43.1), ...REST, lean: [0, 0], at: D(-7.5, NZ), stepT: 0.15, face: F("ring", "grin", [-0.6, 0], -0.2, 0.13) },
    ] } },
    { style: PENGGALI[1], script: { seed: 6, keys: [
      { t: 0, at: D(2.75, NZ), turn: 0.5, ...REST, handL: [-0.6, 1.3, 0.3], face: F("dot", "gnash", [0.8, 0], 0.1, 0.05) }, ...Array.from({ length: 4 }, (_, i): Key[] => [{ t: b1(33.4 + 0.62 * i), handL: [-0.35, 1.7, 0.1], handR: [-0.1, 1.4, 0.3], lean: [-0.1, -0.05], k: 1.5 }, { t: b1(33.7 + 0.62 * i), handL: [-0.75, 0.95, 0.35], handR: [-0.45, 0.8, 0.45], lean: [0.12, 0.08], k: 2.1 }]).flat(), { t: b1(36.0), ...REST, handR: [0.55, 1.15, 0.35], handL: [0.35, 0.85, 0.45], at: D(2.62, NZ), turn: -0.4, lean: [0, 0], face: F("dot", "line", [-0.8, -0.2], 0, 0.07) }, { t: b1(38.2), ...REST, face: F("dot", "grin", [-0.2, -0.7], 0, 0.1) }, { t: b1(T.creak), hip: 1.02, face: F("ring", "wavy", [0, -0.9], -0.3, 0.14), k: 1.8 }, { t: b1(40.9), at: D(-3.2, NZ - 0.35), stepT: 0.15, hip: 1.17 }, { t: b1(43.0), at: D(-8.4, NZ), stepT: 0.17 },
    ] } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Cutaway, lamp = model("kebun_lantern", { px: 2.8, line: 1.6 }), pick = thing("beliung", [0, 0, 0], 0, 1, 3), mallet = thing("palu", [0, 0, 0], 0, 1.1, 3), cart = thing("gerobak", [0, 0, 0], 0, 1.05, 2.8), torch = thing("obor", [0, 0, 0], 0, 1.1, 3), tfire = blaze(0.13, 0.1, 0.3, 16, 3), tongs = [0, 1].map(() => { const m = thing("tong", [0, 0, 0], 0, 1.15, 3); g.add(m); return m; }), fire = blaze(3.4, 1.3, 2.3, 110, 5), fat = quiet(new THREE.Mesh(new THREE.CircleGeometry(1, 44).rotateX(-PI / 2), toon({ color: "#ffe9a8", spec: 1, glow: 0.2 }))), crumbs = spill(30, { from: [3.55, 1.35, -0.9], spread: 0.15, v: [0.9, 1.3], size: 0.045, color: "#8a5a3a", floor: 0.02, time: 2.4, seed: 4 }), grit = drift({ n: 46, at: [1.9, 2.3, -0.9], box: [3.4, 2, 1.4], v: [0, -1.5, 0], s: 0.03, color: "#c79a72", glow: 0.2, seed: 6 }), smoke = fume([1.9, 1.6, -0.5], [-1.2, 5.4, 0.6], 0.6, 16, { top: "#cbbfbd", low: "#7f7078", rate: 0.35 }), boom = dust([1.9, 1.4, 0.2], 3.4, 24, { up: 0.6, life: 2.4, seed: 14 }), knocks = T.knock.map((_, i) => dust([PROPS[2][0], 2.85, -0.7], 0.5, 7, { life: 0.8, seed: 30 + i })), black = new Map<THREE.ShaderMaterial, THREE.Vector3>(), glow = gateMesh(g, flameHole(), [1.9, 0.88, -0.4], "#ffce6a");
    u.props.forEach((m) => m.traverse((o) => { const k = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (k?.uniforms?.uColor && !black.has(k)) { const c = (((o as THREE.Mesh).material as THREE.ShaderMaterial) = k.clone()); c.uniforms = { ...k.uniforms, uColor: { value: (k.uniforms.uColor.value as THREE.Vector3).clone() } }; black.set(c, (c.uniforms.uColor.value as THREE.Vector3).clone()); } }));
    fire.position.set(1.9, 0, -0.95); fat.position.set(1.9, 0.02, -0.7); g.add(lamp, pick, mallet, cart, torch, tfire, fire, fat, crumbs, grit, smoke, boom, ...knocks);
    return (t0, [a, b]) => {
      const t = t0 + START[1]; hold(lamp, a.handR, 0.05 * Math.sin(t * 6)); lamp.position.y -= 0.32; if (t > 35.6) lamp.position.set(-0.99, 0.03, NZ + 0.25); pick.visible = t < 36.05; hold(pick, b.handL, -0.5 + 0.5 * Math.sin(t * 9)); hold(mallet, a.handL, mix(0.12, -0.6, Math.max(...T.knock.map((k) => win(t, k - 0.16, k) * (1 - win(t, k + 0.12, k + 0.3)))))); { const u = t < 37 ? 1 - win(t, 36.15, 36.35) : win(t, 38.3, 38.5), P: V3 = t < 37 ? [0.52, 0.16, -0.55] : [1.6, 0.16, -0.98]; mallet.position.lerp(new THREE.Vector3(...P), u); mallet.rotation.z = mix(mallet.rotation.z, -0.17, u); }
      cart.position.set(mix(-0.6, -9, clamp((t - 34.0) / 3.2)), 0.05, -1.75); cart.rotation.y = PI; crumbs.at(t - 33.6); knocks.forEach((d, i) => d.at(t - T.knock[i]));
      // the last prop goes in; the props stand, squeeze, burn, fall
      const tilt = 0.5 * (1 - win(t, T.prop, T.prop + 0.35)) * (t < T.knock[0] ? 1 : 0); u.props.forEach((m, i) => { const q = propAt(i, t), p = PROPS[i], sq = 1 - 0.02 * bump(t, T.creak, 0.5) * (1 + 0.6 * Math.sin(t * 40)); m.position.set(p[0] + (i === 2 ? -0.62 * tilt * 2 : 0), p[1], p[2] + 0.35 * q.fall); m.scale.set(q.thin, sq * (1 - 0.1 * q.fall), q.thin); m.rotation.set(0, 0, (i === 2 ? tilt * 0.9 : 0) + [1.35, -1.3, 1.45, -1.4, 1.3][i] * q.fall); });
      black.forEach((c, m) => { const k = win(t, T.char, T.char + 1.0); (m.uniforms.uColor.value as THREE.Vector3).copy(c).lerp(new THREE.Vector3(0.12, 0.08, 0.08), k); });
      grit.at(t, Math.max(win(t, 38.4, 38.8) * (1 - win(t, 41, 41.4)) * 0.6, win(t, 45, 45.3) * (1 - win(t, 47, 47.4)))); const s = sink(t); u.sudut.position.set(KAKI[0], KAKI[1] - 1.1 * s - 0.02 * bump(t, T.creak, 0.5), KAKI[2]); u.sudut.rotation.set(0.07 * s, 0, -0.06 * s);
      // fat, torch, fire
      tongs.forEach((m, i) => { const k = clamp((t - T.barrels[i]) / 1.15), x = mix(-3.4, i ? 1.35 : 2.55, 1 - (1 - k) ** 1.7); m.visible = t > 40.9; m.position.set(x, 0.28, NZ + 0.55 + 0.1 * i); m.rotation.set(0, PI / 2, 0); m.rotation.order = "YXZ"; m.rotation.x = (x * 1.0) / 0.29; });
      const f = win(t, 42.0, 42.9); fat.visible = f > 0; fat.scale.set(0.3 + 1.3 * f, 1, 0.15 + 0.42 * f); const fly = clamp((t - T.torch) / 0.42), h = m2(t < 36 ? a.handR : a.handL), to: V3 = [1.9, 0.12, -0.6], from = lerp(h, to, fly); torch.visible = t > 41.9 && t < 43.6; if (fly <= 0) hold(torch, a.handL, -0.2); else { torch.position.set(from[0], from[1] + 1.6 * fly * (1 - fly), from[2]); torch.rotation.set(0, 0, -0.2 - 7 * fly); } const tip = new THREE.Vector3(0, 0.5, 0).applyEuler(torch.rotation).add(torch.position); tfire.position.copy(tip); tfire.at(t, torch.visible ? win(t, 41.9, 42.0) : 0);
      const P = win(t, T.torch + 0.4, 43.9) * (1 - 0.25 * s) * (0.75 + 0.25 * win(t, 43.4, 44.2)) * (1 - win(t, START[2] - 0.55, START[2] - 0.2)); fire.at(t, P); smoke.at(t, win(t, 43.3, 44.0) * 0.9, t - 43.3); boom.at(t - T.drop - 0.42); { const k = win(t, START[2] - 0.72, START[2] - 0.45); glow.visible = k > 0; glow.scale.setScalar(Math.max(0.01, k)); } const fl = 1 + 0.12 * w1(t * 7, 1);
      return [{ pos: [h[0], h[1] - 0.15, h[2] + 0.3], color: "#ffc768", strength: t < 35.7 ? 0.5 * fl : 0, reach: 1.7 }, { pos: [1.9, 1.1, -0.2], color: "#ff8a30", strength: 0.75 * P * fl, reach: 3.6 }];
    };
  },
};

// ---------- 2 · after the fall ----------
const b2 = B[2], KING2: V3 = [-1.2, 0, 0.42], Eb0: V3 = [1.17, DECK, -10.98], Eb1: V3 = [0, DECK, -11.1], Eb2: V3 = [1.95, DECK, -11.5], MASON: V3 = [SUDUT[0] - 2.55, 0, SUDUT[2] + 2.75], HACK: V3 = [SUDUT[0] - 0.62, 0, SLIT[2] + 0.72], ringT = (i: number) => T.rings + 0.19 * i;
const bangun: Shot = {
  len: len(2), set: "runtuh", look: (t) => mixLook(PERANG, SORE, win(t, b2(52.6), b2(55.5)) * (1 - win(t, b2(56.7), b2(57.4)))), focus: [0.6, 4, -5], r: 15, enter: 0.3, swoop: true, gate: { at: SLIT, face: [0, 0, 1], near: 0.2, fly: 1.0, from: 0.4 }, hits: [{ t: b2(T.crown + 0.06), px: 14 }, { t: b2(T.strike + 0.12), px: 10 }],
  cam: early([at(2, 47.65, [-0.75, 1.35, 2.85], [-0.92, 1.03, 0.5], 57), at(2, 48.9, [-0.8, 1.35, 2.65], [-0.9, 1.0, 0.5], 57), by(2, 50.15, [0.1, 5.5, -2.8], [0.5, 10, -16], 59), at(2, 50.8, [0.9, 11.6, -6.6], [0.8, 10.9, -11.1], 59), at(2, 53.3, [4.6, 12.9, -4.4], [0.6, 10.3, -11.9], 62), at(2, 55.3, [-0.65, 11.5, -6.4], [-0.75, 10.8, -11.2], 59), at(2, 57.3, [6.4, 4.4, 2.2], [2.7, 5.9, -11.0], 65), at(2, 60.0, [3.55, 1.5, -4.1], [3.35, 1.3, -8.6], 59)]),
  actors: [
    { style: RAJA, script: { seed: 3, keys: [
      { t: 0, at: D(KING2[0], KING2[2]), turn: 0, ...REST, handL: [-0.4, 0.62, 0.5], handR: [0.36, 0.55, 0.45], face: F("lid", "smirk", [-0.6, 0.4], 0, 0.08) }, { t: b2(48.3), handL: [-0.6, 0.6, 0.6], lean: [0.04, 0.08], face: F("dot", "smirk", [-0.7, 0.8], 0, 0.1) }, { t: b2(48.62), handLAt: d2([TOY[0] - 0.1, TOY[1] + 0.09, TOY[2] - 0.02]), k: 1.5 }, { t: b2(T.pull - 0.03), handLAt: null, handL: [-0.3, 0.56, 0.62], lean: [-0.08, -0.04], face: F("dot", "grin", [0, 0.6], 0, 0.12), k: 2.1 }, { t: b2(49.7), lean: [0, 0], face: F("arc", "grin", [0, 0], 0, 0.12) }, { t: b2(50.5), face: F("lid", "smirk", [0.4, -0.6], 0, 0.09) }, { t: b2(52.5), ...REST, face: F("lid", "frown", [0.3, -0.6], 0.15, 0.04) },
    ] } },
    { style: MUSUH[0], fix: (p) => raise(p, DECK), script: { seed: 11, keys: [
      { t: 0, at: D(Eb0[0], Eb0[2]), turn: 0, ...REST, face: F("ring", "wavy", [0, 0.4], -0.3, 0.13) }, { t: b2(50.6), handR: [0.5, 1.7, 0.4], face: F("lid", "frown", [0, 0], -0.25, 0.08) }, ...[0, 1, 2].map((i): Key => ({ t: b2(T.flag + 0.27 * i), handR: [i % 2 ? 0.75 : 0.3, 1.7, 0.4], k: 1.7 })), { t: b2(T.nose - 0.12), handR: [0.1, 0.98, 0.55], handL: [-0.12, 0.98, 0.55], lean: [0, 0.12], face: F("line", "o", [0, 0], 0.2, 0.05), k: 1.9 }, { t: b2(T.nose + 0.5), handR: [0.62, 0.9, 0.45], handL: [-0.45, 0.25, 0.15], lean: [0, -0.06], face: F("lid", "smirk", [0, 0], 0, 0.1), k: 1.6 },
      { t: b2(T.move), at: D(-0.1, -11.4), stepT: 0.19, ...REST, lean: [0, 0], face: F("dot", "gnash", [-0.7, 0], 0.1, 0.06) }, { t: b2(54.8), at: D(-0.12, -11.05), hip: 0.98, handL: [-0.36, 0.72, 0.5], handR: [0.4, 0.6, 0.45], lean: [0, 0.05], face: F("lid", "frown", [0, 0.7], -0.25, 0.06), calm: true, k: 0.8 }, { t: b2(56.0), handR: [0.3, 0.72, 0.6], head: { tilt: 0.1 }, face: F("lid", "wavy", [-0.4, 0.8], -0.3, 0.08) },
    ] } },
    { style: MUSUH[1], fix: (p) => raise(p, DECK), script: { seed: 12, keys: [
      { t: 0, at: D(Eb1[0], Eb1[2]), turn: 0.1, ...REST, face: F("ring", "o", [0.6, 0.4], -0.3, 0.13) }, { t: b2(50.9), face: F("dot", "line", [0.8, 0], 0, 0.08) }, { t: b2(T.nose + 0.1), face: F("O", "o", [0.9, 0], -0.2, 0.13) }, { t: b2(T.move), at: D(-1.12, -11.35), stepT: 0.19, face: F("dot", "gnash", [-0.7, 0], 0.1, 0.06) }, { t: b2(54.7), at: D(-1.13, -11.0), hip: 1.02, handR: [0.14, 0.86, 0.55], handL: [-0.14, 0.8, 0.55], face: F("lid", "gnash", [0, 0.2], 0.1, 0.05) }, ...[0, 1, 2, 3].map((i): Key => ({ t: b2(55.3 + 0.36 * i), head: { tilt: i % 2 ? 0.12 : -0.1 }, handR: [0.14, i % 2 ? 0.8 : 0.9, 0.55], face: F(i % 2 ? "chevron" : "lid", "gnash", [0, 0.2], 0.1, 0.05), k: 1.5 })),
    ] } },
    { style: MUSUH[2], fix: (p) => raise(p, DECK), script: { seed: 13, keys: [
      { t: 0, at: D(Eb2[0], Eb2[2]), turn: -0.1, ...REST, face: F("ring", "o", [0.3, 0.7], -0.3, 0.14) }, { t: b2(T.nose + 0.1), face: F("dot", "smile", [-0.8, 0], 0, 0.1) }, { t: b2(T.move + 0.1), at: D(-2.0, -11.9), stepT: 0.16, face: F("dot", "gnash", [-0.7, 0], 0.1, 0.06) }, { t: b2(54.9), at: D(-1.98, -11.25), hip: 0.86, handR: [0.18, 0.3, 0.5], handL: [-0.18, 0.3, 0.5], lean: [0.05, 0.12], head: { tilt: 0.16 }, face: F("lid", "wavy", [0.3, 0.6], -0.3, 0.06), k: 0.8, calm: true },
    ] } },
    { style: TUKANG, script: { seed: 21, keys: [
      { t: 0, at: D(MASON[0], MASON[2]), turn: 0.5, ...REST, face: F("dot", "smile", [0.6, -0.4], 0, 0.09) }, ...Array.from({ length: 6 }, (_, i): Key[] => [{ t: b2(57.2 + 0.38 * i), handL: [-0.62, 1.55, 0.3], face: F("dot", "grin", [0.7, -0.8], 0, 0.1), k: 1.6 }, { t: b2(57.4 + 0.38 * i), handL: [-0.55, 1.1, 0.4], k: 1.8 }]).flat(), { t: b2(T.crown + 0.1), ...REST, handL: [-0.4, 0.55, 0.4], handR: [0.4, 0.55, 0.4], face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: b2(T.strike + 0.2), face: F("lid", "smirk", [0.8, 0], 0, 0.09) },
    ] } },
    { style: PENGGALI[0], fix: (p, t0) => { const t = t0 + START[2], a = t - T.strike - 0.1; if (a < 0 || a > 1.4) return p; const s = 0.09 * Math.sin(a * 62) * Math.exp(-a * 2.6); return move(p, (v) => [v[0] + s, v[1], v[2]]); }, script: { seed: 5, keys: [
      { t: 0, at: D(-3.1, -2.4), turn: 0.3, ...REST, face: F("dot", "grin", [0.6, 0], 0, 0.09) }, { t: b2(51.5), at: D(HACK[0] - 0.12, HACK[2]), stepT: 0.2, turn: 0.35, handL: [-0.55, 1.2, 0.3] }, { t: b2(59.4), handL: [-0.75, 1.5, 0.15], handR: [-0.45, 1.1, 0.3], lean: [-0.1, -0.06], face: F("dot", "gnash", [0.8, 0], 0.15, 0.05) }, { t: b2(T.strike - 0.04), handL: [-0.78, 0.95, 0.3], handR: [-0.5, 0.8, 0.4], lean: [0.12, 0.06], k: 2.2 }, { t: b2(T.strike + 0.12), face: F("ring", "gnash", [0, 0], -0.3, 0.14), k: 2 }, { t: b2(60.75), ...REST, handL: [-0.55, 0.6, 0.35], lean: [-0.05, -0.05], face: F("lid", "wavy", [0.6, -0.5], -0.2, 0.08) },
    ] } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Ruin, kr = crown(), H = [helm(), helm(), helm()], cloth = thing("kain", [0, 0, 0], 0, 1.3, 2.8), plateM = thing("piring", [0, 0, 0], 0, 1.15, 3), fork = model("cermin_fork", { px: 3, line: 1.4 }), boot = thing("sepatu", [0, 0, 0], 0, 1.15, 3), pick = thing("beliung", [0, 0, 0], 0, 1, 3), mallet = thing("palu", [0, 0, 0], 0, 0.8, 3), camp = blaze(0.5, 0.4, 0.7, 30, 7), land = Array.from({ length: 11 }, (_, i) => dust([SUDUT[0], u.rings[i].y, SUDUT[2] + 1.6], 0.9, 8, { life: 0.7, seed: 40 + i })), hit = dust([HACK[0] + 0.55, 0.8, HACK[2] - 0.2], 0.4, 7, { life: 0.8, seed: 60 }), blow = dust([Eb0[0], 11.0, Eb0[2] + 0.35], 0.5, 8, { life: 0.7, color: "#ffffff", low: "#cfe0f2", seed: 61 }), logs = [0, 1, 2].map((i) => { const m = thing("tiang", [FIRE[0] + 0.24 * Math.cos(i * 2.1), 0.07, FIRE[2] + 0.2 * Math.sin(i * 2.1)], 0, 0.22, 2.4); m.rotation.set(0, i * 2.1, 1.35); return m; });
    camp.position.set(FIRE[0], 0.04, FIRE[2]); g.add(kr, ...H, cloth, plateM, fork, boot, pick, mallet, camp, ...logs, ...land, hit, blow); g.userData.gate = u.slit;
    return (t0, [k, e0, e1, e2, m, h]) => {
      const t = t0 + START[2]; onHead(kr, k); [e0, e1, e2].forEach((e, i) => onHead(H[i], e)); const hr = m2(k.handL); u.toy.at(t, T.pull, t > 48.81 ? [hr[0] + 0.08 * (1 - win(t, 48.91, 49.16)), hr[1], hr[2] + 0.08] : null); camp.at(t, 1);
      cloth.visible = t < 53.6; hold(cloth, e0.handR, 0.25 * Math.sin(t * 11) * (t < T.nose - 0.1 ? 1 : 0)); if (t > T.nose - 0.05 && t < T.nose + 0.5) { cloth.position.x = (e0.handR[0] + e0.handL[0]) / 4; cloth.position.y += 0.1; } blow.at(t - T.nose - 0.08);
      plateM.visible = fork.visible = boot.visible = t > 54.3; const L = m2(e0.handL), b = m2(e1.handR), bl = m2(e1.handL); plateM.position.set(L[0], L[1] + 0.03, L[2] + 0.1); plateM.rotation.x = 0.4; hold(fork, e0.handR, 0.1); fork.scale.setScalar(1.5); boot.position.set((b[0] + bl[0]) / 2 - 0.06, (b[1] + bl[1]) / 2 - 0.12, b[2] + 0.1); boot.rotation.set(0, 0.25, 0.5 + 0.12 * Math.sin(t * 9));
      // the builders: the rubble is cleared while the lens is up on the wall
      const work = t > 56.2; u.broken.visible = u.mine.visible = !work; u.scaf.visible = work; u.rings.forEach(({ m: r, y }, i) => { const s = i === 10 ? T.crown : ringT(i), a = clamp((t - s + 0.34) / 0.34); r.visible = work && a > 0; r.position.y = y + 15 * (1 - a) ** 1 * (1 - a) + 0.12 * bump(t, s, 0.18); land[i].at(t - s); }); { const up = u.rings.filter((_, i) => t > (i === 10 ? T.crown : ringT(i))).length, top = work && up ? (u.rings[up]?.y ?? 12) : 0; u.dark.visible = top > 0; u.dark.scale.y = Math.max(0.01, top / 12); u.dark.position.y = top / 2; u.slit.visible = work && t > ringT(1); }
      hold(mallet, m.handL, -0.3); pick.visible = true; hold(pick, h.handL, t > T.strike - 0.06 && t < T.strike + 1 ? -1.1 + 0.18 * Math.sin((t - T.strike) * 62) * Math.exp(-(t - T.strike) * 2.6) : -0.2); hit.at(t - T.strike - 0.05);
      T.shoot.forEach((_, i) => swing(u.arms[i] as Arm, 2.0 + 0.02 * Math.sin(t))); return [{ pos: [FIRE[0], 0.5, FIRE[2] + 0.2], color: "#ff9a3c", strength: 0.5 * (1 + 0.12 * w1(t * 7, 1)), reach: 1.5 }];
    };
  },
};

// ---------- 3 · today ----------
const b3 = B[3], TU0: V3 = [-1.0, 0, 0.0], TU1: V3 = [1.75, 0, -1.7];
const sekarang: Shot = {
  len: len(3), set: "kini", look: () => KINI, focus: [0, 4, -5], r: 15, enter: 1.2, swoop: true,
  cam: early([at(3, 61.8, [0.5, 1.7, 7.4], [0.15, 3.3, -6], 62), at(3, 64.0, [6.4, 25.0, 4.8], [-0.5, 9.6, -14.6], 62), at(3, 65.35, [5.6, 20.5, 3.4], [0.7, 10.5, -13], 65), by(3, 66.19, [-0.43, 1.22, 2.51], [3.01, 10.26, -13.39], 54), at(3, 66.68, ...SNOUT, 50)]),
  actors: [
    { style: TURIS[0], script: { seed: 31, keys: [{ t: 0, at: D(TU0[0], TU0[2]), turn: 0.2, ...REST, handR: [0.24, 0.98, 0.55], handL: [-0.2, 0.96, 0.55], face: F("dot", "smile", [0.6, 0], 0, 0.09) }, { t: b3(62.5), lean: [0.03, 0.05], face: F("line", "grin", [0.5, 0], 0, 0.1) }, { t: b3(64.5), ...REST, lean: [0, 0], handR: [0.3, 0.62, 0.45], face: F("dot", "o", [0.8, 0.6], 0, 0.1) }] } },
    { style: TURIS[1], script: { seed: 32, keys: [{ t: 0, at: D(TU1[0], TU1[2]), turn: -0.1, ...REST, handR: [0.62, 1.55, 0.2], face: F("arc", "grin", [0, 0], 0, 0.1) }, { t: b3(62.6), handL: [-0.62, 1.55, 0.2], k: 1.5 }, { t: b3(64.5), ...REST, face: F("O", "o", [-0.6, 0.6], -0.1, 0.12) }] } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Now, pig = realAnimal("sow", { size: 1, shells: 8 }), cam = thing("kamera", [0, 0, 0], 0, 1.1, 3), rays = [[-3.85, -11.15], [-3.85, -18.85], [3.85, -18.85]].map(([x, z]) => { const r = quiet(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.13, 10, 4).rotateZ(PI / 4).rotateX(PI / 2), toon({ color: "#ffd23c", glow: 0.9 }))); r.position.set(x, 14.1, z); g.add(r); return r; }), ring = quiet(new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.17, 10, 64).rotateX(PI / 2), toon({ color: "#ff4f3c", glow: 0.9 }))), snap = quiet(new THREE.Mesh(new THREE.CircleGeometry(0.3, 30), toon({ color: "#ffffff", glow: 1, opacity: 0.8 })));
    pig.position.set(...PIG0); pig.rotation.y = -PI / 2; ring.position.set(SUDUT[0], 14.2, SUDUT[2]); g.add(pig, cam, ring, snap);
    return (t0, [a]) => {
      const t = t0 + START[3], q = (s: number) => { const v = t - s; return v < 0 ? 0 : Math.max(0.001, 1 + 0.45 * Math.exp(-v * 7) * Math.cos(v * 16)) * ease(v / 0.12); }; const out = 1 - win(t, 66.1, 66.4); rays.forEach((r, i) => { const k = q(T.pop[i]) * out; r.visible = k > 0; r.scale.setScalar(Math.max(0.001, k)); }); const k = q(T.pop2) * out; ring.visible = k > 0; ring.scale.setScalar(k > 0 ? 0.75 + 0.25 * k : 0.001); u.rings.forEach(({ m, y }) => { m.visible = true; m.position.y = y; });
      const h = m2(a.handR), l = m2(a.handL); cam.position.set((h[0] + l[0]) / 2, (h[1] + l[1]) / 2 + 0.03, Math.max(h[2], l[2]) + 0.06); snap.visible = Math.abs(t - 62.12) < 0.05; snap.position.set(cam.position.x, cam.position.y, cam.position.z + 0.2);
      // it eats at their feet, and looks up in time
      const up = win(t, 65.2, 65.7); pig.at("watch", pigFrame(t), { eye: 1.45, pupil: 0.45, from: up < 1 ? ["eat", t * 30, 1 - up] : undefined } as never); return [];
    };
  },
};

export const SHOTS = [kepung, gali, bangun, sekarang] as Shot[];
const film = toonFilm({ medan, tanah, runtuh, kini } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" });
export const { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await loadReal(url, ["sow", "pig_far"]); await film.init(gl, url); };
void KEEP; void GRASS; void WALL; void GAL; void ORDER; void b0; export type { Actor, Beast };
