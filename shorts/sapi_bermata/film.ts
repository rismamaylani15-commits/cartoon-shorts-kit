// Sapi bermata · THE FILM: one flying take: a farmer paints eyes on the rumps of his cows; through a painted pupil to the lion in the grass, through the lion's
// eye into its head, out through its window to the test field, and through a bucket of black paint into the night. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { DAY, NIGHT, ROOM, mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { halo, shaft } from "../../kit/toon/fx";
import { puff } from "../../kit/toon/world";
import { bucket, contact, mesh, pool } from "../../kit/toon/props";
import { loadReal } from "../../kit/toon/real_animals";
import { inkAll } from "../../kit/toon/ink";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import { HATS } from "../../kit/drawn/hats";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { COW, EYE, brush, cow, lion, seat } from "./beasts";
import { BOARD, DESK, ROW, WALL, WIN, kepala, ladang, lapangan, malam, sabana } from "./sets";
import { button, flipSign, screen, tally } from "./signs";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI,
  clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k,
  pop = (t: number, a: number) => (t < a ? 0 : 1 - Math.exp(-9 * (t - a)) * Math.cos(16 * (t - a))), bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((PI * (t - a)) / (b - a))),
  m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 17.95, 35.0, 48.25, 63.55], END = 69.9,
  T = { stroke: 0.15, done: 1.75, open: 6.15, ears: 8.75, c2: 10.75, run3: 11.35, c3: 11.95, run4: 12.5, laugh: 13.3, joke: 14.75, mute: 16.5, c4: 16.0,
    step1: 20.75, step2: 21.55, wiggle: 24.9, tail: 26.75, stare: 28.4, freeze: 30.9, retreat: 32.6,
    rub: 36.3, hover: 37.2, surprise: 38.9, theory: 40.6, seen: 42.05, flip: 43.6, hide: 44.9, found: 46.55, over: 47.45,
    write: 48.6, herd: 50.9, board: 53.0, zero: 54.72, hungry: 55.5, turn: 57.5, plain: 58.6, bolt: 60.6, follow: 61.9,
    knock: 63.9, ask: 65.2, give: 65.9, laugh2: 66.3, p1: 66.95, p2: 67.75, last: 68.6 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], in_ = (i: number) => (t: number) => t - START[i], b2 = in_(1), b3 = in_(2), b4 = in_(3), b5 = in_(4);

const BROWN: [number, number, number] = [0.62, 0.32, 0.16]; // the coat of the neighbour's cow

// ---------- the people ----------
const HERO: DrawnStyle = { hats: [HATS.farmer], body: { shape: "bean", base: "#f7f1e4", layers: [{ t: "overalls", color: "#2f7d5b" }] } },
  PANTS = "#7a4fb0",
  NEIGHBOUR: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#5a3324" }], wear: { mustache: { kind: "walrus", color: "#5a3324" } }, body: { shape: "barrel", base: "#f2a033", layers: [{ t: "band", color: PANTS, s0: -0.1, s1: 0.3 }, { t: "belt", color: "#4a2c22", buckle: "#f0c040", s: 0.3 }, { t: "buttons", color: "#fff0dc", n: 3 }] } },
  NURSE = (hair: string, tie: string, glasses: "round" | "shades" = "round"): DrawnStyle => ({ hats: [{ t: "hair", style: hair === "#2f2430" ? "bob" : "crop", color: hair }], wear: { glasses }, body: { shape: "bean", base: "#f6f8fb", layers: [{ t: "open", color: "#a9d4ee" }, { t: "tie", color: tie }, { t: "pocket", side: 1 }] } }),
  PROF = NURSE("#b9b2ba", "#c2332b"), AIDE = NURSE("#2f2430", "#2f6fb0"),
  PILOT: DrawnStyle = { hats: [], skin: "#f6b44e", body: { shape: "bean", base: "#e9963a", layers: [{ t: "band", color: "#ffe0a0", s0: 0.1, s1: 0.62 }] } };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, HIPS = { handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 },
  UP = { handR: [0.6, 1.4, 0.15] as V3, handL: [-0.6, 1.4, 0.15] as V3, elbowR: [1, 0.1, 0] as V3, elbowL: [-1, 0.1, 0] as V3 };

const SUNNY: Look = { ...DAY, sun: [0.42, 0.72, 0.6], fog: "#f0d9ae", fogD: [40, 460] }, MORNING: Look = { ...DAY, sun: [-0.75, 0.62, 0.08], lit: "#fff0d8", shade: "#c8a898", fog: "#f4dcae", fogD: [36, 420] }, BRAIN: Look = { ...ROOM, sun: [0.25, 0.8, 0.75], fogD: [30, 90] };

// ---------- painting ----------
/** the middle of a painted eye of a cow whose rump looks to +z, standing at x, z */
const eyeOf = (x: number, z: number, side: -1 | 1): V3 => [x + side * EYE.c[0] * COW, EYE.c[1] * COW, z + 0.95 * COW];
/** the tip of the brush goes over an eye from the top down, left and right */
const sweep = (at: V3, r: number, u: number): V3 => [at[0] + Math.sin(u * 22) * r * 0.75, at[1] + r * (1 - 2 * u), at[2] + 0.03];
interface Stroke { t0: number; t1: number; at: V3; r: number }
/** hand (picture right of the eye) and tip while a stroke lasts; between two strokes the arm travels */
const paintAt = (l: Stroke[], t: number): { hand: V3; tip: V3; k: number } => {
  let i = 0; while (i < l.length - 1 && t > (l[i].t1 + l[i + 1].t0) / 2) i++;
  const s = l[i], tip = sweep(s.at, s.r, clamp((t - s.t0) / (s.t1 - s.t0)));
  return { tip, hand: add(tip, [0.3, -0.13, 0.27]), k: ease((t - s.t0 + 0.25) / 0.25) * (1 - ease((t - s.t1) / 0.25)) };
};
const show = (s: Stroke, t: number) => clamp((t - s.t0) / (s.t1 - s.t0));
/** the hand on picture right belongs to the left arm of somebody who faces the lens */
const painter = (l: Stroke[]) => (p: Pose3, t: number): Pose3 => { const q = paintAt(l, t); return q.k > 0 ? { ...p, handR: d2(m2(p.handR).map((v, i) => mix(v, q.hand[i], q.k)) as V3) } : p; };
const holdBrush = (b: ReturnType<typeof brush>, l: Stroke[], p: Pose3, t: number, cam: V3) => {
  const q = paintAt(l, t), h = m2(p.handR), side = Math.atan2(cam[0] - h[0], cam[2] - h[2]), idle = add(h, [Math.cos(side) * -0.12, 0.4, -Math.sin(side) * -0.12]);
  b.from(h, idle.map((v, i) => mix(v, q.tip[i], q.k)) as V3);
};

// ---------- 1 · the farm ----------
const ZC = -0.75, S1: Stroke[] = [{ t0: -2, t1: -1, at: eyeOf(ROW[0], ZC, -1), r: 0.13 }, { t0: T.stroke, t1: T.done, at: eyeOf(ROW[0], ZC, 1), r: 0.13 }, { t0: T.c2, t1: T.c2 + 0.28, at: eyeOf(ROW[1], ZC, -1), r: 0.13 }, { t0: T.c2 + 0.32, t1: T.c2 + 0.6, at: eyeOf(ROW[1], ZC, 1), r: 0.13 },
    { t0: T.c3, t1: T.c3 + 0.26, at: eyeOf(ROW[2], ZC, -1), r: 0.13 }, { t0: T.c3 + 0.3, t1: T.c3 + 0.56, at: eyeOf(ROW[2], ZC, 1), r: 0.13 }, { t0: T.c4, t1: T.c4 + 0.5, at: eyeOf(ROW[3], ZC, -1), r: 0.13 }, { t0: T.c4 + 0.62, t1: T.c4 + 1.1, at: eyeOf(ROW[3], ZC, 1), r: 0.13 }],
  PUPIL = eyeOf(ROW[3], ZC, 1), LAIR: V3 = [-2.75, 0, 1.0];
const kandang: Shot = {
  len: len(0), set: "ladang", look: () => SUNNY, focus: [0, 0.5, -1.5], r: 13, gate: { at: PUPIL, near: 0.14, fly: 1.1 },
  swoop: true, cam: [
    st(0, [0.12, 0.86, 1.3], [0.0, 0.82, 0], 46), st(1.75, [0.2, 0.92, 1.95], [0.1, 0.82, 0], 52), st(3.0, [0.2, 1.25, 4.0], [0.25, 0.8, -0.2], 56), st(4.6, [-2.2, 1.6, 4.9], [-4.6, 0.6, -2.4], 58), st(6.5, [-3.2, 1.2, 4.9], [-5.0, 0.6, -0.8], 58), st(8.8, [-2.85, 0.72, 3.8], [LAIR[0], 0.5, LAIR[2]], 48),
    st(10.8, [1.2, 1.15, 3.9], [1.75, 0.78, 0], 52), st(12.2, [3.3, 1.05, 3.3], [3.65, 0.8, 0], 52), st(13.7, [6.1, 1.3, 3.6], [7.0, 0.95, 0.1], 52), st(15.1, [6.7, 1.15, 2.6], [7.4, 0.98, 0.1], 46), st(16.4, [5.6, 0.95, 2.1], [5.5, 0.84, 0.1], 48),
  ],
  actors: [
    { style: HERO, fix: painter(S1), script: { seed: 3, keys: [
      { t: 0, at: D(0.66, 0.42), turn: -0.45, ...REST, face: F("dot", "smile", [-0.9, 0.1], 0.1, 0.05), head: { turn: -0.2 } },
      { t: T.done, turn: 0.1, handR: [-0.42, 0.55, 0.3], ...{ handL: [-0.5, 0.4, 0.05] as V3 }, elbowL: [-1, 0, -0.2], face: F("arc", "grin", [0, 0], 0, 0.08), head: { tilt: 0.06 } },
      { t: 3.1, turn: -0.3, handR: [-0.4, 0.95, 0.25], face: F("O", "o", [-0.6, 0.1], -0.2, 0.09) },
      { t: 6.5, at: D(ROW[1] + 0.66, 0.42), turn: -0.4, ...REST, face: F("dot", "smile", [-0.9, 0], 0.1, 0.04) },
      { t: T.run3 - 0.02, at: D(ROW[2] + 0.66, 0.42), run: true, turn: 0.2, face: F("dot", "grin", [0.7, 0]) }, { t: T.c3 - 0.05, turn: -0.4, face: F("dot", "smile", [-0.9, 0]) },
      { t: T.run4 + 0.02, at: D(ROW[3] + 0.66, 0.42), run: true, turn: 0.2, face: F("dot", "smile", [0.7, 0]) }, { t: 13.6, turn: 0.4, ...REST, face: F("lid", "line", [0.8, 0.1], 0, 0.02) },
      { t: T.c4 - 0.1, turn: 0, face: F("lid", "line", [0, 0], 0, 0.0), head: { turn: 0 } }, { t: 17.0, turn: -0.2, face: F("lid", "smirk", [0.2, 0], -0.1, 0.02), head: { tilt: 0.05 } } ] } },
    { style: NEIGHBOUR, script: { seed: 8, keys: [
      { t: 0, at: D(7.55, 0.05), turn: -0.45, ...HIPS, face: F("dot", "line", [-0.8, 0]) }, { t: 12.6, face: F("O", "o", [-0.8, 0], -0.2, 0.08) },
      { t: T.laugh, turn: -0.15, lean: [0, -0.22], handR: [0.2, 0.42, 0.42], handL: [-0.2, 0.42, 0.42], face: F("arc", "laugh", [0, 0], 0, 0.09), head: { tilt: -0.12 } }, { t: 13.65, lean: [0, 0.16], hip: 1.08, k: 1.5, face: F("chevron", "laugh") }, { t: 14.0, lean: [0, -0.18], hip: 1.17, k: 1.5, face: F("arc", "laugh") }, { t: 14.35, lean: [0, 0.12], hip: 1.1, k: 1.5 },
      { t: T.joke, hip: 1.17, lean: [0.06, 0.04], turn: -0.4, handR: [0.75, 0.95, 0.25], handL: [-0.42, 0.42, 0.05], face: F("lid", "grin", [-0.9, 0], 0.15, 0.09) }, { t: 15.1, handR: [0.9, 0.85, 0.2], face: F("lid", "o", [-0.9, 0], 0.15, 0.09) }, { t: 15.4, handR: [0.7, 0.98, 0.2], face: F("lid", "grin", [-0.9, 0], 0.15, 0.09) },
      { t: 15.75, handR: [0.55, 0.8, 0.3], turn: -0.1, face: F("arc", "laugh"), lean: [0, -0.15], k: 1.4 } ] } },
  ],
  build: (g, set) => {
    const row = ROW.map((x) => put(cow(), [x, 0, ZC], PI / 2)), pen = [0, 1, 2].map(() => cow()), plain = put(cow({ tint: BROWN }), [8.75, 0, -1.7], 2.2), b = brush(), can = put(bucket({ r: 0.17, water: false }), [ROW[0] + 1.0, 0, 0.75]), ink = mesh(new THREE.CircleGeometry(0.15, 30).rotateX(-PI / 2), toon({ color: "#1f1820", spec: 1 }), [ROW[0] + 1.0, 0.25, 0.75]), cat = lion(), leaf = set.userData.leaf as THREE.Group;
    pen.forEach((c) => c.show(1, 1));
    const dot = mesh(new THREE.CircleGeometry(0.14, 40), toon({ color: "#17101a" }), [PUPIL[0], PUPIL[1], PUPIL[2] + 0.02]); dot.userData.noInk = dot.userData.noAO = true; dot.castShadow = false; g.userData.gate = dot;
    g.add(...row, ...pen, plain, b, can, ink, cat, dot, contact(7.55, 0.05, 0.36), ...ROW.map((x) => contact(x, ZC, 0.45, 0.006, 0.34, 0.95)), contact(8.75, -1.7, 0.7));
    // three cows walk out of the pen, one behind the other
    const start = [[-6.0, -2.6], [-6.0, -4.0], [-6.3, -5.4]] as const, sp = pen[0].speed("walk");
    return (t, [h], cam) => {
      row.forEach((c, i) => { c.pose("idle", t * FPS + i * 23, 0.3 * Math.sin(t * 2.1 + i * 2) ** 3); c.show(show(S1[i * 2], t), show(S1[i * 2 + 1], t)); });
      leaf.rotation.y = 1.9 * ease((t - T.open + 0.1) / 0.6) * -1;
      pen.forEach((c, i) => { const go = Math.max(0, t - T.open - 0.15 - i * 0.25), d = sp * FPS * go * 1.25, [x, z] = start[i]; c.rotation.y = -PI / 2 + 0.12 * i; c.position.set(x - Math.sin(0.12 * i) * d * 0.4, 0, z + d); c.pose(go > 0 ? "walk" : "idle", go > 0 ? go * FPS * 1.25 : t * FPS + i * 31, 0.25 * Math.sin(t * 2 + i), ["idle", t * FPS + i * 31, go > 0 ? 1 - ease(go / 0.4) : 0]); });
      plain.pose("idle", t * FPS + 40);
      const up = ease((t - T.ears) / 0.5); cat.position.set(LAIR[0], -0.5 + 0.5 * up, LAIR[2]); cat.rotation.y = -PI / 2 + 0.12; cat.pose("stalk", 4 + 2 * Math.sin(t * 1.7), { wide: 0.25 + 0.3 * up, look: [0.55 * Math.sin((t - T.ears) * 2.4), 0.05], small: 0.8 });
      holdBrush(b, S1, h, t, cam);
      dot.visible = t > START[1] - 0.7;
    };
  },
};

// ---------- 2 · the savanna ----------
const PREY: V3 = [0, 0, -0.75], STOP = 3.45, // z of the lion when it is about to jump
  lionZ = (t: number) => { const a = b2(T.step1), b = b2(T.step2); return STOP + 3.6 - 1.3 * ease((t - 0.2) / 2.4) - 0.75 * ease((t - a) / 0.75) - 0.85 * ease((t - b) / 0.8) - 0.7 * ease((t - b2(23.0)) / 1.3) + 0.95 * ease((t - b2(T.retreat)) / 1.7); },
  LAST = STOP + 0.95, LIONEYE: V3 = [0.094, 0.803, LAST - 0.682];
const padang: Shot = {
  len: len(1), set: "sabana", look: () => MORNING, focus: [0, 0.4, 2.5], r: 8, gate: { at: LIONEYE, face: [0.12, 0, -1], near: 0.07, fly: 1.05, from: 2 /* it never opens: the eye stays whole, and the picture melts into the head */ }, enter: 0.3,
  swoop: true, cam: [
    st(0, [-2.4, 0.75, 4.4], [0.1, 0.42, 6.2], 56), st(b2(19.8), [-1.9, 0.5, 3.9], [0, 0.42, 5.5], 52), st(b2(21.4), [-2.7, 0.5, 3.6], [0, 0.45, 3.9], 52), st(b2(23.2), [-6.2, 1.25, 4.9], [0, 0.5, 3.0], 56),
    st(b2(25.0), [-1.2, 0.95, 6.4], [0.02, 0.5, 2.6], 54), st(b2(26.4), [0.16, 0.78, 1.9], [0.0, 0.58, 0], 44), st(b2(27.6), [0.1, 0.76, 1.6], [0, 0.66, 0], 42), st(b2(28.8), [0, 0.82, 1.0], [0, 0.82, 0], 48), st(b2(31.0), [-3.0, 1.1, 5.3], [0, 0.6, 1.9], 56), st(b2(32.8), [-2.3, 0.85, 2.1], [0, 0.62, 4.1], 52), st(b2(34.0), [-0.5, 0.82, 1.95], [0.03, 0.74, 3.8], 44),
  ],
  actors: [],
  build: (g) => {
    const prey = put(cow(), PREY, PI / 2), cat = lion(), herd = [[-5, -5.5, 0.4], [4.8, -6.4, 2.3], [-2.6, -10, 1.2], [7.5, -2.5, 2.9]].map(([x, z, a]) => put(cow({ far: true }), [x, 0, z], a)), dust = [0, 1].map((i) => puff({ seed: i + 3, top: "#fff0cf", low: "#e0b67c" }));
    prey.show(1, 1); herd.forEach((c) => c.show(1, 1));
    const dot = mesh(new THREE.CircleGeometry(0.012, 40), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), LIONEYE, [0, PI - 0.12, 0]); dot.userData.noInk = dot.userData.noAO = true; dot.castShadow = false; g.userData.gate = dot;
    g.add(prey, cat, ...herd, ...dust, dot, contact(0, PREY[2], 0.5, 0.006, 0.34, 1));
    return (t) => {
      const T0 = t + START[1], z = lionZ(t), frozen = T0 > 28.5, back_ = T0 > T.retreat - 0.05, aside = 1.95 * ease((T0 - T.tail) / 0.5) + 0.06 * Math.sin(T0 * 5) * (T0 > T.tail ? 1 : 0);
      prey.pose("idle", t * FPS, aside || 0.06 * Math.sin(T0 * 2)); prey.position.y = 0.006 * Math.sin(T0 * 9); prey.peep(0, 0.06 * ease((T0 - 28.7) / 0.3));
      herd.forEach((c, i) => c.pose("far", t * FPS + i * 17));
      const wig = T0 > T.wiggle && T0 < 26.4 ? Math.sin((T0 - T.wiggle) * 17) * 0.05 * ease((T0 - T.wiggle) / 0.4) : 0, shake = T0 > T.freeze && T0 < T.retreat ? 0.012 * Math.sin(T0 * 70) : 0;
      cat.position.set(shake, 0, z); cat.rotation.y = PI / 2 + wig;
      const walked = (z - STOP) / (frozen ? cat.speed("walk") : cat.speed("stalk"));
      const fear = ease((t - len(1) + 0.95) / 0.7), mood = { wide: 1.15 * pop(T0, 28.6), small: 0.45 + 0.55 * fear + 0.38 * fear * fear }, left = T.retreat + 1.55;
      if (!frozen) cat.pose("stalk", -walked, { wide: 0.12, small: 0.75, look: [0, 0.1] });
      else if (!back_) cat.pose("idle", 0, { ...mood, from: ["stalk", 0, 1 - ease((T0 - 28.5) / 0.3)] });
      else if (T0 < left) cat.pose("walk", -walked, { ...mood, from: ["idle", 0, 1 - ease((T0 - T.retreat) / 0.35)] });
      else cat.pose("idle", 0, { ...mood, from: ["walk", -walked, 1 - ease((T0 - left) / 0.3)] });
      dust.forEach((p, i) => { const a = T0 - [T.step1, T.step2][i] - 0.35, k = clamp(a / 0.9); p.visible = a > 0 && k < 1; p.position.set(i % 2 ? 0.25 : -0.25, 0.1 + 0.15 * k, z - 0.55); p.scale.setScalar(0.25 + 0.5 * k); (p.material as THREE.ShaderMaterial).uniforms.uA.value = 0.6 * (1 - k); });
      dot.visible = T0 > START[2] - 0.6;
    };
  },
};

// ---------- 3 · in the lion's head ----------
const GATE3: V3 = [-WIN[0], WIN[1], WALL + 0.06], TAPE = [-0.5, -0.62] as [number, number], NOTE: V3 = [0.36, 0.62, 0.3];
const kepalaS: Shot = {
  len: len(2), set: "kepala", look: () => BRAIN, focus: [0, 0.8, -1], r: 4.5, enter: 0.4, gate: { at: GATE3, near: 0.3, fly: 1.0 },
  swoop: true, cam: [
    st(0, [0, 1.2, 2.4], [0, 1.25, -1.5], 58), st(b3(36.5), [-0.75, 1.1, 1.55], [-0.2, 1.05, -1.2], 54), st(b3(38.1), [-0.05, 1.05, 1.3], [-0.22, 0.92, -1.0], 48), st(b3(40.7), [0.7, 1.1, 1.75], [1.25, 0.95, -0.9], 54), st(b3(42.2), [-0.1, 1.4, 1.95], [-0.35, 1.55, -2.0], 56), st(b3(43.7), [-0.15, 1.45, 2.0], [-0.4, 1.6, -2.0], 62), st(b3(45.2), [-0.9, 1.05, 2.0], [-1.1, 0.85, -0.9], 54), st(b3(46.7), [-1.35, 0.95, 1.3], [-1.55, 0.92, -0.9], 50),
  ],
  hits: [{ t: b3(T.flip) + 0.15, px: 16 }],
  actors: [
    { style: PILOT, script: { seed: 5, keys: [
      { t: 0, at: D(...TAPE), turn: 0.1, handR: [0.55, 0.75, 0.3], handL: [-0.55, 0.75, 0.3], face: F("dot", "smile", [0, 0], 0, 0.07), head: { tilt: 0.1 } }, { t: b3(T.rub), turn: 0.35, handR: [0.12, 0.55, 0.42], handL: [-0.08, 0.6, 0.42], face: F("lid", "grin", [0.8, 0], 0.25, 0.02), lean: [0, 0.1] },
      { t: b3(36.6), handR: [0.05, 0.62, 0.42], handL: [-0.02, 0.52, 0.42], k: 1.6 }, { t: b3(36.85), handR: [0.12, 0.54, 0.42], handL: [-0.08, 0.62, 0.42], k: 1.6 }, { t: b3(T.hover), turn: 0.5, handR: [0.3, 0.2, 0.2], handLAt: d2([DESK[0], 1.0, DESK[2] + 0.05]), face: F("lid", "grin", [0.8, 0.5], 0.3, 0.02) },
      { t: b3(T.surprise), handLAt: d2([DESK[0], 0.88, DESK[2] + 0.05]), face: F("ring", "grin", [0.6, 0.6], 0.3, 0.08), lean: [0.1, 0.16] }, { t: b3(41.0), handLAt: d2([DESK[0], 0.98, DESK[2] + 0.05]), face: F("lid", "grin", [0.7, 0.3], 0.2, 0.02), lean: [0, 0.05] },
      { t: b3(T.seen) + 0.12, turn: 0.1, handLAt: null, ...UP, lean: [0, -0.2], k: 1.7, face: F("ring", "gnash", [0.2, -0.7], -0.3, 0.12, { sweat: 0.3 }) }, { t: b3(T.flip) + 0.2, handR: [0.3, 1.02, 0.25], handL: [-0.3, 1.02, 0.25], face: F("ring", "wavy", [0.2, -0.8], -0.4, 0.12, { sweat: 0.8 }), hip: 1.1 },
      { t: b3(44.62), at: D(-1.72, -1.42), run: true, turn: -0.4, ...REST, face: F("O", "gnash", [-0.6, 0], -0.3, 0.1) }, { t: b3(45.45), turn: 0.1, hip: 0.52, lean: [0, 0.1], handR: [0.28, 0.75, 0.3], handL: [-0.28, 0.75, 0.3], face: F("O", "line", [0.6, 0], -0.2, 0.08) },
      { t: b3(T.found), hip: 1.2, ...UP, lean: [0, -0.08], k: 1.7, face: F("ring", "o", [0, 0], -0.3, 0.14) }, { t: b3(T.over), hip: 1.15, handR: [0.62, 0.72, 0.3], handL: [-0.62, 0.72, 0.3], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("lid", "wavy", [0, 0], -0.25, 0.06), head: { tilt: 0.14 } } ] } },
    { style: PROF, script: { seed: 9, keys: [
      { t: 0, at: D(1.42, -0.95), turn: -0.45, handL: NOTE.map((v, i) => (i ? v : -v)) as V3, handR: [0.12, 0.66, 0.42], face: F("dot", "line", [-0.7, 0]) }, { t: b3(T.theory), turn: -0.1, handR: [0.42, 1.12, 0.3], face: F("O", "o", [0, 0], -0.1, 0.09), head: { tilt: 0.07 } }, { t: b3(41.3), handR: [0.3, 0.98, 0.35], face: F("dot", "smile", [-0.4, -0.2], 0, 0.06) }, { t: b3(41.8), turn: -0.5, handR: [0.62, 1.2, 0.1], face: F("O", "o", [-0.6, -0.8], -0.1, 0.1) }, { t: b3(44.2), handR: [0.12, 0.66, 0.42], face: F("dot", "smile", [-0.4, 0.5]) } ] } },
  ],
  build: (g) => {
    const plain = [-1, 1].map((s) => put(screen(false, WIN[2]), [s * WIN[0], WIN[1], WALL + 0.02])), eyes = [-1, 1].map((s) => put(screen(true, WIN[2]), [s * WIN[0], WIN[1], WALL + 0.035])), sign = put(flipSign(), [0, 2.98, WALL + 0.16]), red = put(button(), [DESK[0], 0.62, DESK[2]]), glow = halo("#ff5a3a", 1.3, 0), beams = [-1, 1].map((s) => shaft([s * WIN[0] - 0.12, WIN[1], WALL + 0.1], [s * WIN[0] + 0.12, WIN[1], WALL + 0.1], [-1.7 - s * WIN[0], -0.95, 0.95], 2.6, { color: "#fff2b0", strength: 0.5 }));
    const mane = new THREE.Group(), petals = new THREE.Shape(), tuft = toon({ color: "#a8501f" }); for (let i = 0; i <= 96; i++) { const a = (i / 96) * 2 * PI, r = 0.37 + 0.055 * Math.abs(Math.sin(a * 6)); petals[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    mane.add(mesh(new THREE.ShapeGeometry(petals), tuft)); for (const s of [-1, 1]) mane.add(mesh(new THREE.CircleGeometry(0.085, 24), toon({ color: "#f6b44e" }), [s * 0.25, 0.29, 0.004]), mesh(new THREE.CircleGeometry(0.045, 20), toon({ color: "#c96a3a" }), [s * 0.25, 0.29, 0.008]));
    mane.children.forEach((m) => (m.castShadow = false)); inkAll(mane, { px: 3, edges: false });
    const pad = new THREE.Group().add(mesh(new THREE.BoxGeometry(0.2, 0.27, 0.015), toon({ color: "#a8703c" })), mesh(new THREE.BoxGeometry(0.17, 0.23, 0.004), toon({ color: "#fffdf4" }), [0, -0.005, 0.009])); inkAll(pad, { px: 2.4 });
    const spot = pool(-1.7, -0.6, 1.0, "#fff2b0", 0.6);
    g.add(...plain, ...eyes, sign, red, glow, ...beams, mane, pad, spot, contact(1.42, -0.95, 0.32)); g.userData.gate = eyes[0];
    glow.position.set(DESK[0], 0.76, DESK[2] + 0.1);
    return (t, [p, q], cam) => {
      const T0 = t + START[2], open = pop(T0, T.seen), found = T0 > T.found - 0.25, light = clamp((T0 - T.found + 0.25) / 0.1);
      eyes.forEach((e) => { e.visible = open > 0.02; e.scale.set(1, clamp(open, 0.02, 1), 1); });
      sign.rotation.x = PI * (T0 < T.flip ? 0 : clamp(pop(T0, T.flip), 0, 1.15));
      const lit = T0 < T.flip ? (T0 > T.hover ? 0.5 + 0.5 * Math.sin(T0 * 11) : 0.25) : 0; red.press(0, lit); (glow.material as THREE.ShaderMaterial).uniforms.uA.value = 0.55 * lit;
      const h = headAt(p, PILOT, d2(cam)), at = new THREE.Vector3(...m2(h.at(0, 0, 0))), look = new THREE.Vector3(...cam).sub(at).normalize(); mane.position.copy(at).addScaledVector(look, -0.09); mane.lookAt(...cam); mane.rotateZ(-h.tilt);
      hold(pad, q.handL, cam, [0, 0.06], 0.1);
      beams.forEach((b) => { b.visible = found; }); spot.visible = found;
      const alarm = T0 > T.flip && T0 < 45.6 ? 0.5 + 0.5 * Math.sin(T0 * 14) : 0;
      return [{ pos: [0, 2.9, -1.5], color: "#ffcf4a", strength: 0.5 * alarm, reach: 3.5 }, { pos: [-1.7, 1.6, -0.2], color: "#fff0b0", strength: 0.6 * light, reach: 1.8 }, { pos: [DESK[0], 0.9, DESK[2] + 0.2], color: "#ff5a3a", strength: 0.35 * lit, reach: 1 }];
    };
  },
};

// ---------- 4 · the test field ----------
const LION4: V3 = [6.7, 0, -1.7], SNACK: V3 = [9.3, 0, -0.9], CAN: V3 = [8.5, 0, 1.7], GATE4: V3 = [CAN[0], 0.3, CAN[2]];
/** the way of the plain cow: it turns and gallops past the lens on the right */
const runway = (t: number): { p: [number, number]; a: number; s: number } => { const u = Math.max(0, t - b4(T.bolt)), s = 3.2 * Math.max(0, u - 0.25) + 0.5 * Math.min(u, 0.25), k = ease(u / 0.6); return { p: [SNACK[0] + 0.55 * k + s * 0.18, SNACK[2] + s], a: mix(PI / 2 + 0.25, -PI / 2 + 0.18 + 2 * PI, k), s }; };
const uji: Shot = {
  len: len(3), set: "lapangan", look: () => ({ ...SUNNY, sun: [-0.35, 0.75, 0.6] }), focus: [3.5, 0.5, -0.5], r: 12, enter: 0.4, gate: { at: GATE4, face: [-0.1, 0.6, 0.8], near: 0.2, fly: 1.1 },
  swoop: true, cam: [
    st(0, [0.1, 1.3, 2.6], [0.05, 1.0, -1.5], 56), st(b4(50.0), [0.45, 1.15, 2.2], [0.3, 0.98, -0.8], 52), st(b4(51.5), [1.5, 1.9, 2.3], [1.6, 0.8, -5.0], 58), st(b4(53.6), [3.3, 1.65, 2.3], [BOARD[0], 1.5, BOARD[2]], 54), st(b4(54.8), [3.8, 1.65, 2.05], [BOARD[0] + 0.03, 1.62, BOARD[2]], 54),
    st(b4(56.1), [5.6, 1.15, 2.2], [6.6, 0.66, -1.7], 52), st(b4(57.5), [6.5, 0.95, 0.9], [6.95, 0.65, -1.7], 50), st(b4(59.0), [8.4, 1.05, 2.6], [9.65, 0.75, -0.7], 52), st(b4(61.2), [8.3, 1.2, 4.7], [10.0, 0.65, 0.4], 58), st(b4(62.6), [8.15, 1.2, 5.0], [9.5, 0.55, 1.2], 58),
  ],
  hits: [{ t: b4(T.bolt) + 0.6, px: 6 }],
  actors: [
    { style: PROF, script: { seed: 9, keys: [{ t: 0, at: D(-0.35, -0.95), turn: 0.2, handL: [-0.3, 0.62, 0.36], handR: [0.1, 0.68, 0.42], face: F("dot", "line", [0.6, 0.5]) }, { t: b4(49.0), handR: [0.02, 0.62, 0.42] }, { t: b4(49.3), handR: [0.1, 0.68, 0.42], face: F("dot", "smile", [0.4, 0.5]) }, { t: b4(49.7), handR: [0.02, 0.62, 0.42] }, { t: b4(50.2), turn: 0.5, handR: [0.12, 0.68, 0.4], face: F("O", "smile", [0.8, 0], 0, 0.07) }, { t: b4(T.zero), turn: -0.5, handR: [0.6, 1.3, 0.1], face: F("arc", "grin") }] } },
    { style: AIDE, script: { seed: 6, keys: [{ t: 0, at: D(0.62, -0.8), turn: -0.25, ...HIPS, face: F("dot", "smile", [-0.6, 0]) }, { t: b4(49.4), handL: [-0.75, 0.95, 0.15], turn: 0.4, face: F("O", "o", [0.8, 0], 0, 0.08) }, { t: b4(50.6), handL: [-0.85, 1.05, 0.0], face: F("dot", "grin", [0.8, 0], 0, 0.06) }] } },
    { style: NEIGHBOUR, script: { seed: 8, keys: [{ t: 0, at: D(10.35, -0.55), turn: -0.6, ...HIPS, face: F("dot", "smile", [-0.5, 0]) }, { t: b4(59.2), turn: -0.9, handR: [0.6, 0.8, 0.3], face: F("O", "o", [-0.8, 0], -0.2, 0.1) }, { t: b4(60.5), ...UP, hip: 1.05, k: 1.6, face: F("ring", "gnash", [-0.8, 0], -0.4, 0.14) }, { t: b4(T.follow) - 0.45, at: D(10.35, 7), run: true, turn: 0, stepT: 0.17, ...UP, lean: [0, 0.18], face: F("ring", "laugh", [0, 0], -0.4, 0.14, { sweat: 0.6 }) }] } },
  ],
  build: (g) => {
    const spots: V3[] = []; for (let r = 0; r < 7; r++) for (let i = 0; i < 4 + r; i++) spots.push([1.5 + (i - (3 + r) / 2) * 1.5 + 0.2 * Math.sin(i * 7 + r), 0, -3.4 - r * 2.3]);
    const near = [0, 1, 2].map(() => { const c = cow({ far: true }); c.show(1, 1); return c; }), herd = spots.map((p, i) => put(near[i % 3].twin(), p, PI / 2 + 0.12 * Math.sin(i * 5)));
    const sheet = put(tally(1.94, 1.25), [BOARD[0], 1.7, BOARD[2] + 0.03]), cat = lion(), snack = cow({ tint: BROWN }), can = put(bucket({ r: 0.2, water: false }), CAN), ink = mesh(new THREE.CircleGeometry(0.185, 34).rotateX(-PI / 2), toon({ color: "#15101c" }), GATE4), pad = new THREE.Group().add(mesh(new THREE.BoxGeometry(0.2, 0.27, 0.015), toon({ color: "#a8703c" })), mesh(new THREE.BoxGeometry(0.17, 0.23, 0.004), toon({ color: "#fffdf4" }), [0, -0.005, 0.009])), dust = Array.from({ length: 12 }, (_, i) => puff({ seed: i + 1, top: "#fff0cf", low: "#dcb078" }));
    inkAll(pad, { px: 2.4 }); ink.userData.noInk = ink.userData.noAO = true;
    g.add(...herd, sheet, cat, snack, can, ink, pad, ...dust, contact(CAN[0], CAN[2], 0.3)); g.userData.gate = ink;
    return (t, [p], cam) => {
      const T0 = t + START[3]; near.forEach((c, i) => c.pose("far", t * FPS + i * 40));
      const spin = T0 < T.zero - 0.12 ? [7, 3, 9, 5, 2, 8, 4, 1, 6][Math.floor(Math.max(0, T0 - 52.6) * 12) % 9] : 0; sheet.eaten(spin, spin ? 1 : 1 + 0.35 * bump(T0, T.zero - 0.12, T.zero + 0.4));
      // the lion: its belly rumbles, it looks round, then it runs after the plain cow
      const rumble = bump(T0, T.hungry, T.hungry + 1.7), go = Math.max(0, T0 - T.bolt - 0.55), d = 3.4 * go * clamp(go / 0.5), way = ((q: number): [number, number, number] => (q < 2.6 ? [LION4[0] + q, LION4[2] + 0.08 * q * q, -Math.atan(0.16 * q)] : [LION4[0] + 2.6 + 0.6 * (1 - Math.exp(-(q - 2.6))), LION4[2] + 0.54 + (q - 2.6) * 0.95, -0.4 - 0.95 * ease((q - 2.6) / 1.2)]))(d), turnTo = ease((T0 - T.turn) / 0.5);
      cat.position.set(way[0], 0, way[1]); cat.rotation.y = mix(-0.75, 0, turnTo) + way[2]; cat.scale.set(0.75, 0.75 * (1 + 0.02 * rumble * Math.sin(T0 * 40)), 0.75 * (1 + 0.06 * rumble * Math.sin(T0 * 31)));
      if (go > 0.01) cat.pose("run", d / cat.speed("run"), { wide: 0.6, small: 1, from: ["idle", t * FPS, 1 - ease(go / 0.3)] }); else cat.pose("idle", t * FPS, { wide: 0.45, small: 0.9, look: T0 < T.turn - 0.25 ? [0.2 * Math.sin(T0 * 2), -0.6 * rumble] : [turnTo < 0.5 ? -0.9 : -0.1, 0.1] });
      const w = runway(t), on = T0 > T.bolt; snack.position.set(w.p[0], 0, w.p[1]); snack.rotation.y = on ? w.a : PI / 2 + 0.25; snack.pose(on ? "run" : "idle", on ? w.s / snack.speed("run") : t * FPS, on ? 0 : 0.5 * Math.sin(T0 * 3) ** 3, on ? ["idle", b4(T.bolt) * FPS, 1 - ease((T0 - T.bolt) / 0.25)] : undefined);
      dust.forEach((q, i) => { const born = T.bolt + 0.3 + i * 0.13, a = T0 - born, k = clamp(a / 0.9), at = runway(b4(born)); q.visible = a > 0 && k < 1; q.position.set(at.p[0] + 0.2 * Math.sin(i * 9), 0.12 + 0.3 * k, at.p[1] - 0.5); q.scale.setScalar(0.35 + 0.9 * k); (q.material as THREE.ShaderMaterial).uniforms.uA.value = 0.75 * (1 - k); });
      hold(pad, p.handL, cam, [0, 0.06], 0.1);
    };
  },
};

// ---------- 5 · the night ----------
const SEAT: V3 = [1.75, 0, 0.1], CHEEK = (s: -1 | 1): V3 => [SEAT[0] + s * 0.163, 0.61, SEAT[2] + 0.27], S5: Stroke[] = [{ t0: b5(T.p1), t1: b5(T.p1 + 0.6), at: CHEEK(-1), r: 0.12 }, { t0: b5(T.p2), t1: b5(T.last), at: CHEEK(1), r: 0.12 }], swap = 66.55;
const DARK: Look = mixLook(NIGHT, { ...NIGHT, lit: "#cfd8ff" }, 0.5);
const pintu: Shot = {
  len: len(4), set: "malam", look: () => DARK, focus: [0.8, 0.6, -0.6], r: 5, enter: 0.4,
  swoop: true, cam: [st(0, [0.7, 1.35, 3.1], [0.35, 0.95, -1.4], 54), st(b5(65.0), [0.45, 1.15, 2.1], [0.25, 0.95, -1.2], 52), st(b5(66.0), [0.5, 1.12, 1.9], [0.25, 0.98, -1.2], 52), st(b5(67.2), [1.6, 0.95, 2.6], [1.7, 0.78, 0.1], 50), st(b5(68.4), [1.8, 0.85, 2.15], [1.78, 0.76, 0.1], 46), st(b5(69.6), [1.75, 0.76, 1.8], [1.75, 0.72, 0.1], 44)],
  actors: [
    { style: HERO, script: { seed: 3, keys: [{ t: 0, at: D(-0.3, -1.55), turn: 0.45, handR: [0.35, 0.45, 0.3], handL: [-0.35, 0.1, 0.1], face: F("lid", "line", [0.7, 0], 0, 0.04) }, { t: b5(64.7), turn: 0.6, face: F("O", "o", [0.8, 0], 0, 0.08) }, { t: b5(T.ask), handLAt: d2([0.42, 0.8, -1.2]), handR: [0.4, 0.4, 0.15], face: F("dot", "smile", [0.8, 0.2], 0, 0.06) }, { t: b5(T.give) + 0.25, handLAt: null, turn: 0.1, handR: [0.18, 0.92, 0.4], handL: [-0.4, 0.4, 0.1], face: F("arc", "smile", [0, 0], 0, 0.08) }, { t: b5(T.laugh2) + 0.1, lean: [0, -0.15], face: F("arc", "laugh"), k: 1.4 }] } },
    { style: NEIGHBOUR, fix: (p, t) => (t > b5(swap) ? painter(S5)(p, t) : p), script: { seed: 8, keys: [{ t: 0, at: D(1.75, -0.75), turn: -0.5, ...REST, face: F("lid", "wavy", [-0.6, 0.3], -0.3, 0.05) }, { t: 0.12, at: D(0.88, -1.15), turn: -0.75, handR: [0.18, 0.5, 0.4], handL: [-0.14, 0.5, 0.4], face: F("dot", "wavy", [-0.7, 0.2], -0.35, 0.07, { sweat: 0.3 }) }, { t: b5(T.ask) - 0.1, handR: [0.35, 0.85, 0.5], face: F("dot", "o", [-0.8, 0], -0.35, 0.09), hip: 1.08 }, { t: b5(T.give) - 0.1, handRAt: d2([0.5, 0.82, -1.1]), face: F("dot", "smile", [-0.8, 0.2], -0.2, 0.08) },
      { t: b5(T.give) + 0.22, handRAt: null, handR: [0.3, 0.7, 0.3], at: D(SEAT[0] + 0.02, SEAT[2] - 0.36), stepT: 0.15, run: true, turn: 0.3 }, { t: b5(swap) + 0.02, turn: 0.1, hip: 0.95, lean: [0.06, 0.12], handL: [-0.52, 0.5, 0.3], face: F("lid", "line", [0.2, 0.8], 0.2, 0.05), head: { tilt: 0.1 } }, { t: b5(T.p2) - 0.05, lean: [-0.02, 0.12], face: F("dot", "gnash", [0.3, 0.8], 0.2, 0.06), head: { tilt: -0.05 } }, { t: b5(T.last) + 0.1, turn: 0, face: F("arc", "grin", [0, 0], 0, 0.09), handR: [0.62, 1.02, 0.25], elbowR: [1, -0.2, 0], head: { tilt: 0.1 } }] } },
  ],
  build: (g) => {
    const b = brush(), rump = put(seat(PANTS), SEAT), can = put(bucket({ r: 0.17, water: false }), [2.55, 0, 0.2]), ink = mesh(new THREE.CircleGeometry(0.15, 30).rotateX(-PI / 2), toon({ color: "#15101c", spec: 1 }), [2.55, 0.25, 0.2]), lamp = halo("#ffcf7a", 2.6, 0.5), sleepy = put(cow(), [-2.7, 0, -0.9], 0.35);
    sleepy.show(1, 1); lamp.position.set(1.0, 1.0, -2.6);
    g.add(b, rump, can, ink, lamp, sleepy, contact(SEAT[0], SEAT[2], 0.5), contact(2.55, 0.2, 0.24), pool(0.6, -1.4, 2.2, "#ffd98a", 0.35));
    return (t, [h, n], cam) => {
      const T0 = t + START[4], his = T0 < T.give + 0.1; sleepy.pose("idle", t * FPS);
      rump.visible = T0 > swap; rump.show(show(S5[0], t), show(S5[1], t));
      if (T0 > swap) holdBrush(b, S5, n, t, cam); else { const q = m2(his ? h.handL : n.handR); b.from(q, add(q, [0.06, 0.42, 0.08])); }
      return [{ pos: [0.9, 1.3, -1.9], color: "#ffc66a", strength: 0.75, reach: 3.2 }, { pos: [2.2, 1.5, 1.4], color: "#ffd9a0", strength: 0.5, reach: 2.6 }];
    };
  },
};

export const SHOTS = [kandang, padang, kepalaS, uji, pintu] as Shot[], film = toonFilm({ ladang, sabana, kepala, lapangan, malam } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" }), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await loadReal(url, ["cow", "cow_far", "lion"]); await film.init(gl, url); };
