// Pulpen · THE FILM: one flying take through the hole of a pen cap: a giant desk, an exam, a pipe that is shut, an empty classroom with nine pens, England,
// the pipe with a little air, and back to the classroom. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { DUSK, ROOM, mixLook, rgb, toon, type Look, type V3 } from "../../kit/toon/look";
import { flash, shaft, smoke, splinters, type Fx } from "../../kit/toon/fx";
import { contact, mesh } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { inkAll } from "../../kit/toon/ink";
import { FPS, poseOf, put, run, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { pathAt } from "../../kit/camera/moves";
import { acted, sit } from "../../kit/drawn/actions";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import type { Pose3 } from "../../kit/character/skeleton";
import { facePlane } from "../batu_rel/cutaway";
import { BELT, COL, desk, examPaper, EXIT, HOLE, HOSPITAL, inggris, kelas, PIPE, pipa, ROW } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI,
  clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)),
  /** pops up past its size and settles; 0 before a, away again at b */
  pop = (t: number, a: number, b = 1e9) => (t < a ? 0 : (1 - Math.exp(-9 * (t - a)) * Math.cos(16 * (t - a))) * (1 - ease((t - b) / 0.18))),
  m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2];

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 9.5, 21.2, 26.0, 34.9, 44.8, 51.4], END = 62,
  T = { drop: 2.75, cross: 4.62, scared: 8.3, bite: 12.5, sneak: 14.6, boo: 17.2, gasp: 17.5, inhale: 18.5, in: 19.75, cork: 22.45, stop: 24.95, gavel: 36.3, drill: 41.75, thin: 46.4, drive: 48.2, glare: 52.15, light: 54.9, you: 57.05, offer: 58.9 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], on = (i: number) => (t: number) => t - START[i];

// ---------- the people ----------
const uniform = (tie: string): DrawnStyle["body"] => ({ shape: "bean", base: "#fbfaf5", layers: [{ t: "band", color: "#2c4a8c", s0: -0.1, s1: 0.2 }, { t: "pocket", side: 1 }, { t: "tie", color: tie, collar: "#ffffff" }] }),
  HERO: DrawnStyle = { hats: [{ t: "hair", style: "tuft", color: "#2c2230" }], body: uniform("#e0402e") },
  JAIL: DrawnStyle = { hats: [{ t: "hair", style: "crop", color: "#7a4526" }], body: uniform("#2f7f78") },
  MATES: DrawnStyle[] = [["bob", "#3a2430"], ["side", "#b5652c"], ["crop", "#1f1a26"], ["bob", "#8a4a2a"]].map(([style, color]) => ({ hats: [{ t: "hair", style: style as "bob", color }], body: uniform("#e0402e") })),
  GURU: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#6b6470" }], wear: { glasses: "round", mustache: { kind: "walrus", color: "#6b6470" } }, body: { shape: "barrel", base: "#8a4a2a", layers: [{ t: "dots", color: "#f0b95a" }, { t: "collar", color: "#6d3520" }, { t: "band", color: "#2b2b35", s0: -0.1, s1: 0.16 }] } },
  LORD = (hat: DrawnStyle["hats"], suit: string, tie: string, wear: DrawnStyle["wear"] = {}): DrawnStyle => ({ hats: hat, wear, body: { shape: "barrel", base: suit, layers: [{ t: "tie", color: tie, collar: "#fbfaf5" }, { t: "seam" }] } }),
  WORKER: DrawnStyle = { hats: [{ t: "flatcap", color: "#5f8fb0" }], body: { shape: "bean", base: "#f6efe0", layers: [{ t: "overalls", color: "#3f6fa8" }] } };

/** lays a pen (its long axis is +Y) from point a (end of the cap) towards b, in metres */
const aim = (o: THREE.Object3D, a: V3, b: V3, s: number, top = 0.38) => {
  const A = new THREE.Vector3(...a), dir = A.clone().sub(new THREE.Vector3(...b)).normalize();
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  o.position.copy(A).addScaledVector(dir, -top * s);
  o.scale.setScalar(s);
};
const mouthOf = (p: Pose3, s: DrawnStyle, cam: V3, out = 0.12): V3 => { const h = headAt(p, s, d2(cam)); return m2(h.at(h.mouth[0], h.mouth[1], out)); };
const seat = (i: number): [number, number] => D(COL[i % 3], ROW[Math.floor(i / 3)] - 0.5);
const DAYROOM: Look = { ...ROOM, sun: [-0.62, 0.7, 0.42], lit: "#fff6e6", shade: "#a3a0c0", cast: "#a39cc0" };

// ---------- 1 · the giant desk ----------
const meja: Shot<"desk"> = {
  len: len(0), set: "desk", look: () => ({ ...DAYROOM, fogD: [30, 90] }), focus: [0.4, 0.6, 0], r: 6,
  cam: [st(0, [0.02, 0.55, 0.62], [0, 0.52, 0], 50), st(0.5, [0.0, 0.58, 0.8], [0.02, 0.54, 0], 50), st(2.3, [-0.65, 1.28, 3.9], [0.45, 1.06, 0], 54), st(4.4, [-0.5, 1.25, 3.75], [0.48, 1.1, 0], 54), st(6.4, [-0.25, 1.18, 3.4], [0.55, 0.98, 0], 54), st(9.5, [0.1, 1.0, 2.4], [0.4, 0.75, 0], 52)],
  gate: { at: HOLE.at, face: [0, 0.02, 1], near: 0.34, fly: 1.7 },
  hits: [{ t: T.cross + 0.06, px: 9 }],
  actors: [{ style: HERO, script: { seed: 3, keys: [
    { t: 0, at: D(1.12, 0.25), turn: -0.5, lean: [0, 0.12], face: { eyes: "O", mouth: "o", look: [-0.8, 0.5] } },
    { t: 2.15, turn: -0.1, handR: [0.35, 0.5, 0.45], face: { eyes: "lid", mouth: "smirk", look: [-0.2, 0], brows: { ang: -0.2, height: 0.05 } } },
    { t: T.drop - 0.05, k: 1.5, handR: [0.55, 1.3, 0.25], elbowR: [1, -0.4, 0], face: { eyes: "lid", mouth: "grin", look: [-0.4, -0.7] } },
    { t: 3.45, k: 1.3, lean: [0, 0.2], head: { dy: -0.03 }, face: { eyes: "arc", mouth: "smile" } }, { t: 3.8, lean: [0, -0.03], head: { dy: 0 } }, { t: 4.1, k: 1.3, lean: [0, 0.18] },
    { t: T.cross, k: 2, calm: true, lean: [0.18, -0.2], handR: [0.65, 0.9, 0.1], handL: [-0.6, 0.8, 0.1], face: { eyes: "O", mouth: "o", look: [-0.5, -0.8], brows: { ang: 0.4, height: 0.07 } } },
    { t: 6.1, lean: [0, 0.1], turn: -0.65, handR: [0.34, 0.95, 0.4], elbowR: [1, -0.5, 0], handL: [-0.36, 0, 0.12], face: { eyes: "lid", mouth: "wavy", look: [-0.8, 0.6], brows: { ang: 0.25, height: 0.02 } } },
    { t: T.scared, k: 1.7, lean: [0.1, -0.12], handR: [0.3, 1.0, 0.36], handL: [-0.3, 1.0, 0.36], face: { eyes: "O", mouth: "teeth", look: [-0.8, 0.6], brows: { ang: 0.5, height: 0.05 }, sweat: 1 } as Pose3["face"] },
  ], jumps: [{ t: T.cross + 0.06, h: 0.2 }] } }],
  build: (g) => {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(HOLE.r * 1.02, 48), toon({ color: "#0d1838", glow: 1, coat: false }));
    hole.position.set(HOLE.at[0], HOLE.at[1], HOLE.at[2] - 0.03);
    hole.userData.noInk = true;
    // what he thinks: a drop of ink that stays wet; then the cross falls on it
    const idea = new THREE.Group(), white = toon({ color: "#ffffff", glow: 0.7 }), drop = mesh(new THREE.LatheGeometry([[0, -0.2], [0.1, -0.18], [0.17, -0.1], [0.18, -0.02], [0.13, 0.1], [0.05, 0.22], [0, 0.3]].map((p) => new THREE.Vector2(...(p as [number, number]))), 32), toon({ color: "#2458d8", spec: 0.8 }));
    const cloud = [[0, 0, 0.42], [-0.36, -0.03, 0.3], [0.36, -0.02, 0.31], [-0.17, 0.22, 0.3], [0.2, 0.22, 0.3], [0, -0.2, 0.32]].map(([x, y, r]) => mesh(new THREE.SphereGeometry(r, 26, 18), white, [x, y, -0.42]));
    idea.add(...cloud, put(drop, [0, -0.03, 0.12]), mesh(new THREE.SphereGeometry(0.09, 16, 12), white, [0.55, -0.42, -0.2]), mesh(new THREE.SphereGeometry(0.055, 16, 12), white, [0.72, -0.56, -0.15]));
    const cross = new THREE.Group().add(...[0.785, -0.785].map((a) => mesh(new THREE.BoxGeometry(1.35, 0.27, 0.16), toon({ color: "#e3262b" }), [0, 0, a > 0 ? 0 : 0.012], [0, 0, a])));
    inkAll(idea, { px: 3, edges: false }); inkAll(cross, { px: 4 });
    const puff = smoke({ R: 0.3, n: 9, a: 0.7, seed: 4, dir: [0, 0.4, 0.3], life: 0.7, top: "#ffffff", low: "#d5d2e2" });
    g.add(hole, put(idea, [0.16, 1.72, -0.1]), cross, put(puff, [0.16, 1.7, 0.3]), contact(1.12, 0.25, 0.32, 0.012, 0.3));
    g.userData.gate = hole;
    return (t) => {
      idea.scale.setScalar(Math.max(1e-3, pop(t, T.drop, 6.35)));
      idea.position.y = 1.72 + 0.03 * Math.sin(t * 2.2);
      drop.scale.set(1 + 0.05 * Math.sin(t * 7), 1 - 0.05 * Math.sin(t * 7), 1);
      const a = t - T.cross + 0.1;
      cross.visible = a > 0 && t < 6.6;
      const k = clamp(a / 0.16);
      cross.position.set(0.16, 1.69 + 1.6 * (1 - k) ** 1.5, 0.42);
      cross.scale.setScalar(Math.max(1e-3, (1 + 0.8 * (1 - k)) * (1 - ease((t - 6.35) / 0.18))));
      cross.rotation.z = 0.12 * Math.exp(-6 * Math.max(0, a - 0.16)) * Math.sin(40 * a);
      puff.at(t - T.cross - 0.04);
    };
  },
};

// ---------- 2 · the exam ----------
const a1 = on(1), E1 = len(1), FA = a1(17.78), FB = a1(18.3), FC = a1(19.1);
/** the picture freezes for half a second in the middle of the fright, then time catches up */
const warp = (t: number) => (t < FA ? t : t < FB ? FA : t < FC ? FA + ((t - FB) * (FC - FA)) / (FC - FB) : t),
  frozen = (a: Actor): Actor => ({ ...a, fix: (_p, t, cam) => poseOf(a, warp(t), cam) });
const sitter = (i: number, style: DrawnStyle, keys: Actor["script"]["keys"], more: Partial<Actor["script"]> = {}) => acted(style, { seed: 20 + i, ...more, keys: [{ t: 0, at: seat(i), turn: 0, hip: 0.84, feet: { width: 0.2, stagger: 0.05 }, handR: [0.3, 0.3, 0.62], handL: [-0.3, 0.3, 0.62], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], ...keys[0] }, ...keys.slice(1)] }, sit(0.5));
const mate = (i: number, s: number, at: number): Actor => frozen(sitter(i, MATES[s], [
  { t: 0, lean: [0, 0.22], face: { eyes: "lid", mouth: "line", look: [0, 0.9] } }, { t: 2 + s * 0.7, head: { tilt: 0.06 }, look: [0.3, 0.8] }, { t: 4.6 + s * 0.5, head: { tilt: -0.05 } },
  { t: a1(17.45) + 0.05 * s, k: 1.8, lean: [0, -0.05], head: { turn: at, tilt: 0 }, face: { eyes: "O", mouth: "o", look: [at * 1.2, 0], brows: { ang: 0.2, height: 0.06 } } },
])) as Actor;
const heroExam: Actor = frozen(sitter(1, HERO, [
  { t: 0, lean: [0, 0.14], face: { eyes: "dot", mouth: "line", look: [0, 0.8] } },
  { t: a1(11.35), k: 1.2, lean: [0.05, 0.02], head: { tilt: 0.1 }, handL: [-0.36, 1.05, 0.28], elbowL: [-1, -0.3, 0.1], face: { eyes: "lid", mouth: "wavy", look: [0.3, -0.8], brows: { ang: 0.45, height: 0.03 }, sweat: 1 } as Pose3["face"] },
  { t: a1(T.bite), k: 0.9, handR: [0.46, 0.56, 0.6], lean: [0, 0.05], head: { tilt: 0.03 }, face: { eyes: "lid", mouth: "o", look: [0.2, -0.5], brows: { ang: 0.4, height: 0.02 }, sweat: 1 } as Pose3["face"] },
  { t: a1(13.7), face: { eyes: "lid", mouth: "gnash", look: [0.4, -0.6], brows: { ang: 0.4, height: 0.01 }, sweat: 1 } as Pose3["face"] },
  { t: a1(15.3), face: { eyes: "lid", mouth: "gnash", look: [-0.5, 0.4], brows: { ang: 0.3, height: 0.0 }, sweat: 1 } as Pose3["face"] },
  { t: a1(T.gasp), k: 2, calm: true, hip: 0.98, lean: [0.08, -0.16], handL: [-0.75, 1.05, 0.2], face: { eyes: "O", mouth: "gnash", brows: { ang: 0.4, height: 0.09 } } },
  { t: a1(T.inhale), k: 1.2, hip: 0.86, lean: [0, -0.18], handL: [-0.5, 0.6, 0.35], face: { eyes: "O", mouth: "o", mouthScale: 1.25, brows: { ang: 0.5, height: 0.09 } } },
  { t: a1(T.in) + 0.1, k: 1.6, lean: [0, 0.02], handR: [0.55, 0.3, 0.5], handL: [-0.34, 0.75, 0.4], face: { eyes: "O", mouth: "o", mouthScale: 1.5, look: [0, 0.5], brows: { ang: 0.6, height: 0.06 }, cheeks: [0.12, 0.12] } as Pose3["face"] },
], { jumps: [{ t: a1(T.gasp), h: 0.28 }] })) as Actor;
const jail: Actor = frozen({ style: JAIL, script: { seed: 9, keys: [
  { t: 0, at: D(-0.02, -2.12), turn: 0, face: { eyes: "lid", mouth: "smirk", look: [0.1, 0.4] }, lean: [0, 0.12] },
  { t: a1(T.sneak), at: D(-0.74, -1.5), turn: 0.25, k: 0.9, hip: 1.02, lean: [0, 0.22], handR: [0.4, 0.9, 0.4], handL: [-0.4, 0.9, 0.4], face: { eyes: "lid", mouth: "grin", look: [0.7, 0.1], brows: { ang: -0.45, height: 0.02 } } },
  { t: a1(16.2), at: D(-0.72, -0.92), turn: 0.55, hip: 0.98, lean: [0, 0.2] },
  { t: a1(T.boo), k: 2, hip: 1.2, lean: [0.1, 0.12], handR: [0.62, 1.45, 0.3], handL: [-0.62, 1.45, 0.3], face: { eyes: "O", mouth: "grin", mouthScale: 1.3, look: [0.6, 0.2], brows: { ang: -0.4, height: 0.08 } } },
  { t: a1(19.0), k: 1.3, lean: [0, -0.12], handR: [0.36, 1.0, 0.36], handL: [-0.36, 1.0, 0.36], face: { eyes: "O", mouth: "teeth", look: [0.8, 0.2], brows: { ang: 0.5, height: 0.05 } } },
], jumps: [{ t: a1(T.boo) + 0.05, h: 0.4 }] } });
const examCam = [st(0, [-0.62, 1.55, 2.75], [0.05, 1.05, -1.0], 60), st(a1(11.4), [-0.55, 1.36, 2.0], [0.02, 0.95, -0.7], 58), st(a1(13.6), [-0.42, 1.18, 1.2], [0.0, 0.95, -0.55], 56), st(a1(15.2), [-0.35, 1.2, 1.32], [-0.1, 0.96, -0.6], 57), st(a1(17.1), [-0.3, 1.24, 1.75], [-0.14, 0.98, -0.6], 60), st(a1(18.6), [-0.18, 1.26, 1.85], [-0.06, 1.0, -0.6], 60), st(E1, [-0.05, 1.18, 1.3], [0, 1.0, -0.5], 58)],
  MOUTH = (() => { const c = pathAt(examCam, E1 * FPS).pos; return mouthOf(poseOf(heroExam, E1 - 0.3, c), HERO, c, 0.1); })();
const kelasUjian: Shot<"kelas"> = {
  len: E1, set: "kelas", focus: [0, 0.6, -0.8], r: 4.5, cam: examCam, enter: 0.5,
  look: (t) => mixLook(DAYROOM, { ...DAYROOM, lit: "#cfe2ff", shade: "#7d8bc4", cast: "#7d8bc4", character: { ...DAYROOM.character, light: "#dfeaff", shade: "#b9c4e6" } }, t > FA && t < FB ? 0.85 : 0.85 * Math.exp(-9 * Math.max(0, t - FB)) * +(t >= FB)),
  gate: { at: MOUTH, face: [-0.05, 0.02, 1], near: 0.13, fly: 1.35 }, hits: [{ t: a1(T.boo) + 0.1, px: 8 }, { t: a1(T.gasp) + 0.1, px: 10 }],
  actors: [heroExam, jail, mate(2, 0, -0.9), mate(5, 1, -0.7), mate(3, 2, 0.75), mate(8, 3, -0.5)],
  build: (g, set) => {
    const pen = model("pen", { px: 2.4 }), cap = model("pen_cap_shut", { px: 2.6 }), hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 36), toon({ color: "#4a1420", glow: 1, coat: false })), S = 0.42;
    hole.userData.noInk = true;
    const lines = [-1, 0, 1].map((i) => { const m = mesh(new THREE.BoxGeometry(0.03, 0.17, 0.02), toon({ color: "#ff5a36", glow: 1 })); m.userData.a = i * 0.5; return m; }), bang = new THREE.Group().add(...lines);
    lines.forEach((m) => { m.position.set(Math.sin(-m.userData.a) * 0.42, Math.cos(m.userData.a) * 0.42, 0); m.rotation.z = m.userData.a; });
    inkAll(bang, { px: 2 });
    g.add(pen, cap, hole, bang, ...[1, 2, 3, 4, 5, 8].map(examPaper), shaft([-3.6, 2.6, -1.6], [-3.6, 2.6, -0.2], [1, -0.72, 0.1], 4.2, { strength: 0.16 }));
    g.userData.gate = hole;
    set.userData.sky.uniforms.uColor.value.set(1, 1, 1);
    return (t, [p], cam) => {
      const { boards, sky, door } = set.userData; door.visible = true; boards.exam.visible = true; boards.years.visible = boards.rule.visible = false; sky.uniforms.uColor.value.set(1, 1, 1);
      const mouth = mouthOf(p, HERO, cam, 0.16), hand = m2(p.handR), w = ease((t - a1(T.bite) - 0.1) / 0.45), bite = t > a1(13.75) && t < a1(17.4) ? Math.sin(t * 21) * (0.5 + 0.5 * Math.sin(t * 3.1)) : 0;
      // he writes with it, then the cap goes to the mouth; on the breath the cap flies in
      const rest: V3 = [hand[0] - 0.05, hand[1] + 0.2, hand[2] + 0.03], end: V3 = [0, 1, 2].map((i) => rest[i] + (mouth[i] - rest[i]) * w + (i === 1 ? 0.006 * bite : 0)) as V3;
      const u = clamp((t - a1(T.in)) / 0.22), low: V3 = [hand[0] - 0.05, hand[1] + 0.2, hand[2] + 0.03], q = ease((t - a1(T.in) + 0.05) / 0.3), body: V3 = [0, 1, 2].map((i) => end[i] + (low[i] - end[i]) * q) as V3;
      aim(pen, body, [hand[0] + 0.02, hand[1] - 0.04, hand[2]], S);
      aim(cap, u > 0 ? mouth : end, u > 0 ? [mouth[0] + 0.12, mouth[1] - 0.1, mouth[2] + 0.12] : [hand[0] + 0.02, hand[1] - 0.04, hand[2]], S * (1 - 0.9 * u * u));
      cap.visible = u < 1;
      const k = ease((t - a1(T.in) - 0.12) / 0.2), o = mouthOf(p, HERO, cam, 0.13);
      hole.visible = k > 0.01; hole.position.set(...o); hole.lookAt(...cam); hole.scale.set(0.8 * k + 1e-3, k + 1e-3, 1);
      const b = pop(t, a1(T.gasp), a1(18.6)), h = headAt(p, HERO, d2(cam));
      bang.visible = b > 0.01; bang.position.set(...m2(h.at(0, 0, 0.1))); bang.lookAt(...cam); bang.scale.setScalar(Math.max(1e-3, b));
    };
  },
};

// ---------- 3 and 6 · the pipe ----------
const PAPER: Look = { ...DAYROOM, sun: [-0.4, 0.75, 0.6], lit: "#fffaf0", shade: "#b8b2cc", cast: "#c2bcd0", fogD: [30, 80] };
const arrowGeo = (() => { const s = new THREE.Shape([[-0.09, 0.32], [0.09, 0.32], [0.09, 0], [0.21, 0], [0, -0.3], [-0.21, 0], [-0.09, 0]].map((p) => new THREE.Vector2(...(p as [number, number])))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); g.translate(0, 0, -0.05); return g; });
/** the cap in the pipe, the arrows of the air, two balloons for what waits below */
const pipeWorks = (g: THREE.Group, open: boolean, t0: number) => {
  const S = 5.9, cap = put(model(open ? "pen_cap" : "pen_cap_shut", { px: 3.4 }), [0, PIPE.at, 0]), geo = arrowGeo();
  cap.scale.setScalar(S); cap.rotation.y = 2.2;
  const arrows = Array.from({ length: open ? 9 : 5 }, () => { const m = mesh(geo, toon({ color: "#2f9be8" })), q = new THREE.Group().add(m); inkAll(q, { px: 2.6 }); q.userData.m = m.material; return q; });
  const balloons = [-1, 1].map((s) => {
    const q = new THREE.Group(), b = mesh(new THREE.SphereGeometry(0.5, 32, 24), toon({ color: "#ff9aa2", shade: "#d0657a", spec: 0.5 })), sad = facePlane("sulk", 0.6), glad = facePlane("calm", 0.6);
    for (const f of [sad, glad]) f.position.set(0, 0, 0.51);
    q.add(b); inkAll(q, { px: 3, edges: false }); q.add(sad, glad); q.position.set(s * 0.72, 0.78, 0.12); q.userData = { sad, glad, s };
    return q;
  });
  const bad = new THREE.Group().add(...[0.785, -0.785].map((a) => mesh(new THREE.BoxGeometry(0.62, 0.13, 0.08), toon({ color: "#e3262b" }), [0, 0, a > 0 ? 0 : 0.006], [0, 0, a])));
  inkAll(bad, { px: 3.4 });
  g.add(cap, ...arrows, ...balloons, put(bad, [0.02, 4.72, 0.45]), contact(0, 0.12, 1.2, 0.012, 0.25, 0.5));
  const top = PIPE.at + 0.38 * S;
  return (t: number) => {
    // a sudden stop when it lands in the pipe
    const a = t - t0, drop = open ? 0 : Math.max(0, 1 - a / 0.35) ** 2 * 2.6;
    cap.position.y = PIPE.at + drop + 0.05 * Math.exp(-7 * Math.max(0, a - 0.35)) * Math.sin(38 * a);
    arrows.forEach((q, i) => {
      if (open) { // a thin line of air: down to the hole, through it, out below
        const w = ((t * 1.25 + i * 0.86) % (9 * 0.86)), y = 7.4 - w, inCap = y < top + 0.25 && y > PIPE.at - 0.05, k = clamp((y - top - 0.2) / 1.1);
        q.visible = !inCap && y > 1.35; q.position.set(0, y, 0.05 + 0.1 * k); q.scale.setScalar(0.34 + 0.5 * k); if (y < PIPE.at) q.scale.setScalar(0.42);
      } else { // they come fast, hit the cap and pile up
        const land = t0 + 0.75 + 0.42 * i, fall = t - land, rest = top + 0.32 + 0.36 * i, y = fall < 0 ? rest + 4.6 * -fall : rest + 0.05 * Math.exp(-5 * fall) * Math.sin(24 * fall);
        q.position.set(0.07 * Math.sin(i * 5), y, 0.12); q.visible = y < 8.5; q.rotation.z = fall > 0 ? 0.16 * Math.sin(i * 7) * ease(fall / 0.2) : 0;
        const sq = fall > 0 ? Math.exp(-6 * fall) * Math.cos(20 * fall) * 0.35 : 0; q.scale.set(0.95 + sq, 0.62 * (1 - sq), 0.95);
        q.userData.m.uniforms.uColor.value.copy(rgb("#2f9be8")).lerp(rgb("#8a93a8"), ease((t - (T.stop - START[2])) / 0.4));
      }
    });
    const stop = open ? 0 : pop(t, T.stop - START[2]);
    bad.visible = stop > 0.01; bad.scale.setScalar(Math.max(1e-3, stop));
    balloons.forEach((b) => {
      const { sad, glad, s } = b.userData, air = open ? 0.8 + 0.09 * Math.sin(t * 3.4) + 0.06 * ease((t - 1) / 1.5) : 0.98 - 0.36 * ease((a - 0.5) / 2.4);
      b.scale.set(air, air * (open ? 1 : 1 - 0.12 * ease((a - 0.5) / 2.4)), air); b.position.y = 0.3 + 0.5 * air;
      b.rotation.z = -s * 0.05; sad.visible = !open || t < 1.5; glad.visible = !sad.visible;
    });
  };
};
const a2 = on(2), pipa1: Shot<"pipa"> = {
  len: len(2), set: "pipa", look: () => PAPER, focus: [0, 2, 0], r: 6, enter: 1.2,
  cam: [st(0, [-0.5, 4.1, 5.0], [-0.55, 3.75, 0], 56), st(a2(22.9), [-0.45, 3.9, 4.9], [-0.5, 3.65, 0], 56), st(a2(24.6), [-0.1, 3.3, 5.7], [-0.05, 3.05, 0], 56), st(len(2), [0.05, 2.8, 5.4], [0, 2.7, 0], 56)],
  gate: { at: [0, PIPE.at + 0.38 * 5.9 * 0.42, 0.34], face: [0, 0, 1], near: 0.3, fly: 1.5 }, hits: [{ t: 0.35, px: 6 }, { t: a2(T.stop), px: 6 }],
  actors: [],
  build: (g) => {
    const play = pipeWorks(g, false, 0), cork = mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.3, 28), toon({ color: "#c98a4e", coat: "food" })), q = new THREE.Group().add(cork), puff = smoke({ R: 0.13, n: 7, a: 0.7, seed: 2, dir: [0, 0.5, 0.2], life: 0.5, top: "#ffffff", low: "#d5d2e2" });
    inkAll(q, { px: 3 });
    // the dark that opens on the next place: a shade on the wall of the cap
    const dark = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), toon({ color: "#173a94", opacity: 0.0, coat: false }));
    dark.position.set(0, PIPE.at + 0.38 * 5.9 * 0.42, 0.33); dark.userData.noInk = dark.userData.noAO = true;
    g.add(q, put(puff, [-1.42, 4.5, -0.4]), dark); g.userData.gate = dark;
    return (t) => { play(t); const a = t - a2(T.cork), k = clamp(1 + a / 0.3); q.position.set(-1.42, 4.6 + 1.7 * (1 - k * k) + 0.02 * Math.exp(-8 * Math.max(0, a)) * Math.sin(50 * a), -0.6); puff.at(a); };
  },
};

// ---------- 4 · nine desks, nine pens ----------
const a3 = on(3), QUIET: Look = { ...DUSK, sun: [-0.8, 0.42, 0.25], lit: "#ffc79a", shade: "#7a6a9c", cast: "#6f6296", fog: "#8a6f96", fogD: [8, 40] };
const kosong: Shot<"kelas"> = {
  len: len(3), set: "kelas", look: () => QUIET, focus: [0, 0.6, -1.5], r: 5.5, enter: 0.5,
  cam: [st(0, [-1.0, 1.9, 3.3], [-0.2, 1.2, -2.2], 62), st(a3(28.6), [-0.6, 2.0, 3.5], [-0.1, 1.1, -2.2], 63), st(a3(31.4), [0.0, 2.55, 3.95], [0.0, 0.72, -1.7], 68), st(a3(33.0), [0.1, 2.5, 3.85], [0.05, 0.74, -1.7], 68), st(len(3), [0.9, 2.1, 2.6], [0.8, 0.85, -2.4], 62)],
  gate: { at: [EXIT.x, EXIT.h / 2, EXIT.z], face: [-0.12, 0.08, 1], near: 0.75, fly: 2.3 }, actors: [],
  build: (g, set) => {
    const pens = COL.flatMap((_, j) => COL.map((x, i) => { const q = new THREE.Group().add(model("pen", { px: 2.2 }), model("pen_cap_shut", { px: 2.4 })); q.scale.setScalar(0.4); return put(q, [x * 0.8, 0.52 + 0.655 * 0.4, ROW[j]], 2.6 + i); })),
      door = new THREE.Mesh(new THREE.PlaneGeometry(EXIT.w, EXIT.h), toon({ color: "#ffe6b8", glow: 1, coat: false }));
    door.userData.noInk = door.userData.noAO = true;
    g.add(...pens, put(door, [EXIT.x, EXIT.h / 2, EXIT.z - 0.05]), ...[-3.4, -0.9, 1.6].map((z) => shaft([-3.6, 2.6, z - 0.6], [-3.6, 2.6, z + 0.6], [1, -0.48, -0.1], 5, { color: "#ffb676", strength: 0.24 })));
    g.userData.gate = door;
    return (t) => {
      const { boards, sky, door: shut } = set.userData; shut.visible = false; boards.years.visible = true; boards.exam.visible = boards.rule.visible = false; sky.uniforms.uColor.value.set(1.0, 0.72, 0.5);
      // each pen stands up in the light, one after the other, on "nine children"
      return [{ pos: [COL[Math.floor(clamp((t - a3(31.6)) / 0.3, 0, 8)) % 3] * 0.8, 1.0, ROW[Math.floor(clamp((t - a3(31.6)) / 0.3, 0, 8) / 3)]], color: "#ffd08a", strength: 0.5 * ease((t - a3(31.3)) / 0.5), reach: 1.3 }];
    };
  },
};

// ---------- 5 · England ----------
const a4 = on(4), END4: V3 = [BELT.drill + 2 * BELT.step, BELT.y + 0.38 * 1.5, BELT.z];
const aturan: Shot<"inggris"> = {
  len: len(4), set: "inggris", look: () => ({ ...DAYROOM, sun: [-0.3, 0.85, 0.5] }), focus: [4, 0.6, 0], r: 9, enter: 0.5,
  cam: [st(0, [0.25, 1.6, 3.1], [0, 1.3, -1.7], 58), st(a4(36.2), [0.22, 1.5, 2.2], [0.04, 1.3, -1.7], 57), st(a4(36.8), [0.3, 1.5, 2.1], [0.2, 1.3, -1.7], 57), st(a4(38.05), [1.0, 1.52, 1.8], [2.7, 1.35, -0.95], 61), st(a4(39.2), [2.6, 1.6, 1.3], [6.0, 1.4, -0.6], 62), st(a4(40.4), [5.4, 1.75, 1.7], [8.2, 1.4, -0.6], 62), st(a4(41.6), [7.75, 1.72, 2.0], [8.6, 1.45, -0.6], 58), st(a4(42.4), [8.3, 1.8, 2.1], [9.1, 1.4, -0.7], 58), st(len(4), [9.8, 2.2, 1.4], [10.15, 1.39, -0.6], 58)],
  gate: { at: END4, face: [-0.05, 0.8, 0.62], near: 0.14, fly: 2.4 }, hits: [{ t: a4(T.gavel) + 0.02, px: 9 }, { t: a4(T.gavel) + 0.42, px: 6 }, { t: a4(T.drill), px: 7 }],
  actors: [
    { style: LORD([{ t: "hair", style: "bald", color: "#cfc8cc" }], "#33343f", "#b3262b", { glasses: "monocle", mustache: { kind: "handlebar" } }), script: { seed: 4, keys: [
      { t: 0, at: D(0.0, -1.85), turn: 0, handR: [0.5, 1.2, 0.6], elbowR: [1, -0.3, 0], handL: [-0.4, 0.62, 0.55], face: { eyes: "lid", mouth: "line", look: [0, 0.2], brows: { ang: -0.35, height: 0 } } },
      { t: a4(T.gavel) - 0.3, k: 1.5, handR: [0.55, 1.6, 0.35], face: { eyes: "O", mouth: "o", brows: { ang: -0.4, height: 0.05 } } }, { t: a4(T.gavel) - 0.09, k: 2, calm: true, lean: [0, 0.16], handR: [0.55, 0.92, 0.95], face: { eyes: "lid", mouth: "gnash", brows: { ang: -0.5, height: 0 } } },
      { t: a4(T.gavel) + 0.16, k: 1.7, handR: [0.55, 1.3, 0.6] }, { t: a4(T.gavel) + 0.32, k: 2, calm: true, handR: [0.55, 0.92, 0.95] }, { t: a4(37.3), lean: [0, 0], handL: [-0.55, 1.35, 0.3], face: { eyes: "lid", mouth: "smirk", look: [0.4, 0], brows: { ang: -0.3, height: 0.03 } } }] } },
    { style: LORD([{ t: "brim", crown: [0.35, 0.28, 1], brim: [0.46, 0.05], color: "#2b2934", band: "#8a2f2a", bandH: 0.045, y: -0.27 }], "#5a4636", "#2f6fc4"), script: { seed: 5, keys: [{ t: 0, at: D(-1.1, -1.85), turn: 0.2, handR: [0.35, 0.62, 0.55], handL: [-0.35, 0.62, 0.55], face: { eyes: "dot", mouth: "line", look: [0.6, 0] } }, { t: a4(T.gavel) + 0.03, k: 1.8, lean: [-0.08, -0.1], face: { eyes: "chevron", mouth: "teeth" } }, { t: a4(37.0), lean: [0, 0.1], face: { eyes: "arc", mouth: "smile" } }] } },
    { style: LORD([{ t: "hair", style: "bob", color: "#c8562c" }], "#3d6f6a", "#f0b95a"), script: { seed: 6, keys: [{ t: 0, at: D(1.1, -1.85), turn: -0.2, handR: [0.35, 0.62, 0.55], handL: [-0.35, 0.62, 0.55], face: { eyes: "lid", mouth: "line", look: [-0.6, 0.3] } }, { t: a4(T.gavel) + 0.05, k: 1.8, lean: [0.06, -0.1], face: { eyes: "O", mouth: "o" } }, { t: a4(37.0), k: 1.2, handR: [0.55, 1.45, 0.2], face: { eyes: "arc", mouth: "grin" } }] } },
    { style: WORKER, script: { seed: 7, keys: [{ t: 0, at: D(9.75, -1.4), turn: -0.5, handR: [0.35, 0.3, 0.3], handL: [-0.35, 0.3, 0.3], face: { eyes: "lid", mouth: "line", look: [-0.7, 0.5] } }, { t: a4(T.drill) + 0.1, k: 1.7, lean: [0, -0.1], face: { eyes: "O", mouth: "o", look: [-0.7, 0.5] } }, { t: a4(42.35), k: 1.4, turn: -0.2, handR: [0.6, 1.25, 0.4], face: { eyes: "arc", mouth: "grin" } }] } },
  ],
  build: (g) => {
    const gavel = model("gavel", { px: 2.6 }), drill = put(model("cap_drill", { px: 3 }), [BELT.drill, 0, BELT.z]), head = drill.getObjectByName("head")!, y0 = head.position.y,
      caps = Array.from({ length: 17 }, () => [model("pen_cap_shut", { px: 2.6 }), model("pen_cap", { px: 2.6 })]);
    caps.flat().forEach((c) => c.scale.setScalar(1.5));
    const chips = splinters({ n: 22, seed: 5, v: 1.5, dir: [0, 1, 0.5], floor: -0.5, size: 0.022, lumps: true, colors: ["#2458d8", "#5f8cf0", "#1c3f9c"] }), spark = flash({ R: 0.3, color: "#fff0b8" }), hole = new THREE.Mesh(new THREE.CircleGeometry(0.037, 32), toon({ color: "#0d1838", glow: 1, coat: false }));
    hole.rotation.x = -PI / 2; hole.position.set(END4[0], END4[1] - 0.004, END4[2]); hole.userData.noInk = true;
    g.add(gavel, drill, ...caps.flat(), put(chips, [BELT.drill, BELT.y + 0.6, BELT.z]), put(spark, [BELT.drill, BELT.y + 0.62, BELT.z + 0.1]), hole, contact(9.75, -1.4, 0.3, 0.01));
    g.userData.gate = hole;
    const P = 0.62, hits = (t: number) => (t - a4(T.drill)) / P, play = run([[chips, a4(T.drill)], [spark, a4(T.drill)]] as [Fx, number][]);
    return (t, [judge]) => {
      const h = m2(judge.handR), dip = clamp((h[1] - 0.95) / 0.5);
      gavel.position.set(h[0], h[1], h[2] + 0.02); gavel.rotation.set(0, PI - 0.15, -0.15 + 0.9 * dip);
      // the belt goes on one place between two strokes; the last one stops for the camera
      const n = Math.min(hits(t), 1.9), k = Math.floor(n), f = n - k, shift = k + ease((f - 0.3) / 0.45), punch = clamp(1 - Math.abs(n - Math.round(n)) / 0.22), stroke = n >= 1.9 ? 0 : punch * punch * (3 - 2 * punch);
      head.position.y = y0 - 0.12 * stroke; head.rotation.y = t * 30 * +(stroke > 0.01);
      caps.forEach(([shut, open], i) => {
        const x = BELT.drill + (i - 9 + shift) * BELT.step, done = x > BELT.drill + 0.02 || (Math.abs(x - BELT.drill) <= 0.02 && f < 0.3 && n > -20);
        const seen = x > 4.75 && x < 16; shut.visible = seen && !done; open.visible = seen && done;
        for (const c of [shut, open]) { c.position.set(x, BELT.y, BELT.z); c.rotation.y = 0.5; }
      });
      hole.visible = t > a4(43.2);
      play(t);
    };
  },
};

// ---------- 6 · a little air ----------
const a5 = on(5), amb = (t: number) => { const u = clamp((t - a5(T.drive)) / 2.0); return -4.2 + 16.6 * u * u * (3 - 2 * u); };
const pipa2: Shot<"pipa"> = {
  len: len(5), set: "pipa", look: () => PAPER, focus: [5, 1, 1], r: 13, enter: 1.0,
  cam: [st(0, [0.35, 4.3, 4.6], [0.05, 3.9, 0], 56), st(a5(46.2), [0.3, 3.9, 4.9], [0.02, 3.5, 0], 56), st(a5(47.5), [0.25, 2.6, 5.2], [0.1, 2.1, 0], 57), st(a5(48.6), [1.6, 2.4, 6.4], [4.0, 1.5, 0.6], 62), st(a5(49.9), [5.0, 2.2, 5.0], [10.5, 1.3, 0.6], 62), st(len(5), [8.6, 1.9, 2.2], [14.5, 1.3, 0.0], 60)],
  gate: { at: [HOSPITAL.x - 0.24, HOSPITAL.h / 2, HOSPITAL.z], face: [-1, 0.03, 0.02], near: 1.0, fly: 2.1 }, actors: [],
  build: (g) => {
    const play = pipeWorks(g, true, 0), car = model("ambulance", { px: 3 }), siren = mesh(new THREE.SphereGeometry(0.2, 16, 12), toon({ color: "#6fb4ff", glow: 1, opacity: 0.55 })), door = new THREE.Mesh(new THREE.PlaneGeometry(HOSPITAL.w, HOSPITAL.h), toon({ color: "#dff1ff", glow: 1, coat: false })), dust = [0, 1, 2, 3].map((i) => smoke({ R: 0.22, n: 7, a: 0.7, seed: 11 + i, dir: [-1, 0.4, 0], life: 0.8, top: "#ffffff", low: "#d5d2e2" }));
    siren.userData.noInk = true; door.userData.noInk = door.userData.noAO = true;
    const cork = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.3, 28), toon({ color: "#c98a4e", coat: "food" }))); inkAll(cork, { px: 3 });
    g.add(put(cork, [-1.42, 4.6, -0.6]), car, siren, put(door, [HOSPITAL.x - 0.24, HOSPITAL.h / 2, HOSPITAL.z], -PI / 2), ...dust); g.userData.gate = door;
    return (t) => {
      play(t);
      const x = amb(t), v = (amb(t + 0.03) - amb(t - 0.03)) / 0.06;
      car.position.set(x, 0.03 * Math.abs(Math.sin(t * 17)) * clamp(v / 4), 2.2); car.rotation.set(0, 0, 0.004 * (amb(t + 0.2) - 2 * amb(t) + amb(t - 0.2)) / 0.04);
      siren.position.set(x + 0.2, 1.68, 2.2); siren.visible = Math.sin(t * 22) > 0;
      dust.forEach((d, i) => { const s = a5(T.drive) + 0.35 + 0.42 * i; d.position.set(amb(s) - 1.3, 0.2, 2.2); d.at(t - s); });
      return [{ pos: [x + 0.2, 1.9, 2.2], color: Math.sin(t * 22) > 0 ? "#5aa8ff" : "#ff5a4a", strength: 0.5, reach: 1.6 }];
    };
  },
};

// ---------- 7 · for you ----------
/** where he holds the hole out to us: the take ends on it, as it began */
const TIP: V3 = [-0.14, 0.98, 0.62], a6 = on(6), LASTCAM = [st(0, [-0.5, 1.32, 2.0], [0.2, 1.0, -0.6], 60), st(a6(53.4), [-0.42, 1.26, 1.7], [0.2, 0.98, -0.5], 59), st(a6(55.2), [-0.3, 1.16, 1.0], [0.06, 1.0, -0.5], 54), st(a6(56.9), [-0.2, 1.14, 0.86], [0.05, 1.0, -0.5], 54), st(a6(58.7), [0.0, 1.2, 1.55], [0, 0.98, -0.5], 58), st(a6(59.5), [0.0, 1.19, 1.5], [-0.02, 1.0, -0.4], 58), st(len(6), [TIP[0] + 0.01, TIP[1] + 0.012, TIP[2] + 0.18], TIP, 50)];
const untukmu: Shot<"kelas"> = {
  len: len(6), set: "kelas", focus: [0, 0.6, -0.8], r: 4.5, enter: 0.5, cam: LASTCAM, look: (t) => mixLook(DAYROOM, { ...DAYROOM, lit: "#ffeecb", shade: "#9b93bb" }, ease((t - a6(54.4)) / 0.8)),
  actors: [
    sitter(1, HERO, [
      { t: 0, handR: [0.44, 0.62, 0.55], face: { eyes: "lid", mouth: "o", look: [0.3, 0.2] } },
      { t: a6(T.glare) + 0.12, k: 2, calm: true, lean: [-0.12, -0.08], handR: [0.55, 0.42, 0.6], head: { turn: 0.35 }, face: { eyes: "O", mouth: "teeth", look: [0.8, -0.2], brows: { ang: 0.5, height: 0.07 }, sweat: 1 } as Pose3["face"] },
      { t: a6(53.6), lean: [0, 0.05], face: { eyes: "arc", mouth: "wavy", sweat: 1 } as Pose3["face"] },
      { t: a6(54.35), k: 0.9, head: { turn: -0.25, tilt: 0.04 }, handR: [0.28, 0.78, 0.72], handL: [-0.52, 0.98, 0.55], elbowL: [-1, -0.5, 0], face: { eyes: "O", mouth: "o", look: [-0.7, -0.1], brows: { ang: 0, height: 0.06 } } },
      { t: a6(56.0), k: 0.8, face: { eyes: "shine", mouth: "smile", look: [-0.7, -0.1], brows: { ang: 0.1, height: 0.05 } } },
      { t: a6(T.you) + 0.5, k: 1.1, head: { turn: 0, tilt: 0 }, face: { eyes: "dot", mouth: "smile", look: [0, 0], brows: { ang: 0, height: 0.04 } } },
      { t: a6(T.offer), k: 1.1, lean: [0, 0.16], handL: [-0.34, 0.35, 0.6], handR: [0.3, 0.95, 1.0], elbowR: [1, -0.6, 0], face: { eyes: "lid", mouth: "smirk", look: [0, 0], brows: { ang: -0.2, height: 0.05, lift: 0.04 } } },
      { t: a6(60.4), k: 1.2, head: { tilt: 0.08 }, face: { eyes: "O", mouth: "smile", look: [0, 0], brows: { ang: 0, height: 0.07 } } },
    ]) as Actor,
    { style: GURU, script: { seed: 12, keys: [
      { t: 0, at: D(0.92, -1.0), turn: -0.45, handR: [0.35, 0.3, 0.3], handL: [-0.35, 0.3, 0.3], face: { eyes: "lid", mouth: "line", look: [-0.8, 0.3], brows: { ang: -0.3, height: 0 } } },
      { t: a6(T.glare), k: 1.9, turn: -0.95, lean: [0, 0.3], handR: [0.5, 0.75, -0.1], handL: [-0.3, 1.25, 0.7], elbowL: [-1, 0, 0], face: { eyes: "O", mouth: "gnash", look: [-0.8, 0.4], brows: { ang: -0.6, height: -0.01 } } },
      { t: a6(53.0), k: 1.6, handL: [-0.1, 1.4, 0.7] }, { t: a6(53.35), k: 1.6, handL: [-0.5, 1.4, 0.7] }, { t: a6(53.7), k: 1.6, handL: [-0.1, 1.4, 0.7] },
      { t: a6(54.5), lean: [0, 0], turn: -0.5, handL: [-0.35, 0.1, 0.1], handR: [0.35, 0.1, 0.1], face: { eyes: "lid", mouth: "line", look: [-0.7, 0.2], brows: { ang: -0.2, height: 0.02 } } },
      { t: a6(57.4), face: { eyes: "arc", mouth: "smile" } }] } },
    sitter(2, MATES[0], [{ t: 0, lean: [0, 0.2], face: { eyes: "lid", mouth: "line", look: [0, 0.9] } }, { t: a6(T.glare) + 0.2, k: 1.6, lean: [0, 0], head: { turn: -0.8 }, face: { eyes: "O", mouth: "o", look: [-0.9, 0] } }, { t: a6(54.4), head: { turn: 0 }, lean: [0, 0.18], face: { eyes: "lid", mouth: "smile", look: [0, 0.8] } }]) as Actor,
    sitter(4, JAIL, [{ t: 0, lean: [0, 0.2], face: { eyes: "lid", mouth: "frown", look: [0, 0.8] } }, { t: a6(T.glare) + 0.25, k: 1.4, lean: [-0.25, 0], face: { eyes: "O", mouth: "wavy", look: [0.5, 0] } }]) as Actor,
    sitter(3, MATES[2], [{ t: 0, lean: [0, 0.2], face: { eyes: "lid", mouth: "line", look: [0, 0.9] } }]) as Actor,
  ],
  build: (g, set) => {
    const pen = model("pen", { px: 2.6 }), cap = model("pen_cap", { px: 3 }), beamM = toon({ color: "#fff1b0", glow: 1, opacity: 0.5, coat: false }), beam = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.008, 1, 20, 1, true), beamM), sunray = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.03, 1, 16, 1, true), beamM), glint = flash({ R: 0.16, color: "#fff3b8" });
    for (const b of [beam, sunray]) { b.userData.noInk = b.userData.noAO = true; b.castShadow = false; b.renderOrder = 6; }
    g.add(pen, cap, beam, sunray, glint, ...[1, 2, 3, 4].map(examPaper), contact(0.92, -1.0, 0.3), shaft([-3.6, 2.6, -1.6], [-3.6, 2.6, -0.2], [1, -0.72, 0.1], 4.2, { strength: 0.18 }));
    const stick = (b: THREE.Mesh, p: THREE.Vector3, q: THREE.Vector3) => { b.position.copy(p).add(q).multiplyScalar(0.5); b.scale.set(1, p.distanceTo(q), 1); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()); };
    return (t, [p], cam) => {
      const { boards, sky, door } = set.userData; door.visible = true; boards.rule.visible = true; boards.exam.visible = boards.years.visible = false; sky.uniforms.uColor.value.set(1, 1, 1);
      const R = m2(p.handR), L = m2(p.handL), mouth = mouthOf(p, HERO, cam, 0.16), off = ease((t - a6(54.4)) / 0.5), back = ease((t - a6(58.25)) / 0.4), out = ease((t - a6(T.offer)) / 0.6);
      // the pen: at the lips, then down, then held out to the camera with the hole first
      const tip: V3 = [R[0] - 0.05, R[1] + 0.22, R[2] + 0.04], lips = 1 - ease((t - a6(T.glare) - 0.05) / 0.2);
      const a: V3 = [0, 1, 2].map((i) => { const h = tip[i] + (mouth[i] + (i === 0 ? 0.05 : 0) - tip[i]) * lips; return h + (TIP[i] - h) * out; }) as V3, b: V3 = [R[0] + 0.02 * (1 - out), R[1] - 0.03 - 0.05 * out, R[2]];
      const S = 0.42 + 0.3 * out; aim(pen, a, b, S); const cp = pen.position.clone(), cq = pen.quaternion.clone();
      // the cap comes off into the left hand and is held against the window
      const eye = headAt(p, HERO, d2(cam)), e = new THREE.Vector3(...m2(eye.at(-0.12, -0.02, 0.1))), far = new THREE.Vector3(L[0] - 0.16, L[1] + 0.1, L[2] + 0.03), held = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), far.clone().sub(e).normalize());
      const w = off * (1 - back), hc = far.clone().addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(held), -0.38 * S);
      cap.position.copy(cp).lerp(hc, w); cap.quaternion.copy(cq).slerp(held, w); cap.scale.setScalar(S * (1 + 0.35 * w));
      const k = ease((t - a6(T.light)) / 0.5) * (1 - ease((t - a6(57.7)) / 0.4));
      beam.visible = sunray.visible = k > 0.01 && w > 0.98; beamM.uniforms.uOpacity.value = 0.55 * k;
      if (beam.visible) { const ax = new THREE.Vector3(0, 1, 0).applyQuaternion(held), c0 = cap.position.clone(), c1 = c0.clone().addScaledVector(ax, 0.38 * S * 1.35); stick(beam, e, c0); stick(sunray, c1, c1.clone().addScaledVector(ax, 2.6)); }
      glint.position.copy(cap.position).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(cap.quaternion), 0.38 * S * 1.35); glint.at(t - a6(T.light) - 0.1);
      return [{ pos: e.toArray() as V3, color: "#ffe9a0", strength: 0.35 * k, reach: 0.35 }];
    };
  },
};

export const SHOTS = [meja, kelasUjian, pipa1, kosong, aturan, pipa2, untukmu] as Shot[], film = toonFilm({ desk, kelas, pipa, inggris } as Record<string, () => THREE.Group>, SHOTS), { init, draw, drawShot } = film, FRAMES = film.frames;
