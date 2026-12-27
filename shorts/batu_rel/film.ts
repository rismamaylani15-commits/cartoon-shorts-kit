// Batu rel · THE FILM: one shot, one flying take along one railway line, on the words of the voice. Numbers: layout.ts. World: sets.ts.
import * as THREE from "three";
import { DAY, mixHex, mixLook, type Look, type V3 } from "../../kit/toon/look";
import { flash, smoke, splinters, type Fx } from "../../kit/toon/fx";
import { contact } from "../../kit/toon/props";
import { FPS, put, run, toonFilm, type Actor, type Shot as AnyShot, type Sound } from "../../kit/toon/player";
import { dash, pathAt } from "../../kit/camera/moves";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import type { Pose3 } from "../../kit/character/skeleton";
import { CAM, LEN, T, X, filmAt, heatAt, rainAt, voiceAt } from "./layout";
import { DECK, line } from "./sets";
import { CAPTIONS } from "./words";

export { FPS, CAPTIONS };
export const WIDTH = 1080,
  HEIGHT = 1920;
type XZ = [number, number];
const D = (x: number, z: number): XZ => [x * 2, z * 2];

// ---------- the light: a clear day, a shower, the heat, a clear day
const clear: Look = { ...DAY, sun: [-0.5, 0.8, 0.28], fog: "#c3e0ea", fogD: [45, 330], sky: DAY.sky.map(([h, c]) => [h, h < 0.2 ? "#b4daf6" : mixHex(c, "#9fd4ff", 0.4)]) },
  shower: Look = { ...clear, lit: "#b9c4d6", shade: "#66708f", cast: "#808aac", fog: "#93a3b8", fogD: [16, 95], sky: [[0, "#a2b1c4"], [0.25, "#8596ae"], [0.6, "#66779a"], [1, "#52628a"]], cloud: { top: "#b7c2d2", low: "#75839f" }, character: { light: "#e3e8f2", shade: "#a9b2ca", ink: "#241a24" } },
  heat: Look = { ...clear, lit: "#ffe9bd", shade: "#b08478", cast: "#c08f80", fog: "#ffc98a", fogD: [40, 300], sky: [[0, "#ffd58c"], [0.12, "#ffb35e"], [0.35, "#ff8f4e"], [0.7, "#f2704e"], [1, "#d95a4e"]], cloud: { top: "#fff0c9", low: "#ffb878" }, character: { light: "#fff0d2", shade: "#e8b795", ink: "#2b1a20" } };

// ---------- the people (invented for this short)
const TOKOH: DrawnStyle = { hats: [{ t: "hair", style: "tuft", color: "#2c2230" }], body: { shape: "bean", base: "#16a39a", layers: [{ t: "scarf", color: "#ff5a36", collar: "#f7efe0" }] } },
  HELMET = { t: "brim", crown: [0.36, 0.34, 1], brim: [0.52, 0.05], color: "#ffc928", band: "#e89a12", bandH: 0.03, y: -0.26 } as Hat,
  vest = (shape: "bean" | "barrel"): DrawnStyle["body"] => ({ shape, base: "#ff7420", layers: [{ t: "band", color: "#2e4a86", s0: -0.1, s1: 0.12 }, { t: "band", color: "#fff38a", s0: 0.34, s1: 0.45 }, { t: "suspenders", color: "#fff38a" }] }),
  MANDOR: DrawnStyle = { hats: [HELMET], wear: { mustache: { kind: "walrus", color: "#4a3a36" } }, body: vest("barrel") },
  BUDI: DrawnStyle = { hats: [HELMET], body: vest("bean") };
/** stands on something h metres high */
const on = (h: (t: number) => number) => (p: Pose3, t: number): Pose3 => {
  const y = h(t) * 2, up = (v: V3): V3 => [v[0], v[1] + y, v[2]];
  return { ...p, hips: up(p.hips), footR: { ...p.footR, p: up(p.footR.p) }, footL: { ...p.footL, p: up(p.footL.p) }, handR: up(p.handR), handL: up(p.handL) };
};
const HX = X.home + 0.2;
interface Cue extends Actor { from: number; to: number }
export const CAST: Cue[] = [
  {
    // he looks at the stones, the train blows past, he snaps his fingers
    from: 0, to: 10.5, style: TOKOH, fix: on(() => DECK),
    script: { seed: 3, keys: [
      { t: 0, at: D(0.05, -2.12), turn: 0.1, lean: [0, 0.16], bend: [0, 0.05], face: { eyes: "O", mouth: "smile", look: [0.1, 0.9] }, head: { tilt: 0.04 } },
      { t: 1.2, weight: -0.5, lean: [0.05, 0.22], handR: [0.3, 0.95, 0.3], elbowR: [1, -0.4, 0.2], face: { eyes: "lid", mouth: "smirk", look: [0.1, 0.9], brows: { ang: -0.2, height: 0.05 } }, head: { tilt: -0.07 } },
      { t: 3.0, turn: -0.7, lean: [0, 0.05], handR: [0.4, -0.06, 0.12], face: { eyes: "O", mouth: "o", look: [-0.7, 0.1] }, head: { turn: -0.2 } },
      { t: 4.75, at: D(0.0, -2.5), turn: -0.5, k: 1.7, lean: [0.1, -0.22], handR: [0.62, 0.75, 0.2], handL: [-0.62, 0.8, 0.2], face: { eyes: "chevron", mouth: "teeth", brows: { ang: 0.3, height: 0.05 } } },
      { t: 6.75, at: D(0.05, -2.25), turn: -0.75, lean: [0, 0.03], handR: [0.42, 0, 0.15], handL: [-0.4, -0.05, 0.1], face: { eyes: "lid", mouth: "smirk", look: [0.2, 0.5], brows: { ang: -0.3, height: 0 } } },
      { t: 7.15, turn: -0.95, hip: 1.12, handR: [0.5, 1.12, 0.45], elbowR: [1, -0.6, 0], face: { eyes: "lid", mouth: "grin", look: [0, 0] } },
      { t: T.snap - 0.04, k: 2, calm: true, hip: 1.18, lean: [0, -0.05], handR: [0.66, 1.3, 0.35], face: { eyes: "arc", mouth: "grin" }, head: { tilt: 0.08 } },
      { t: 8.6, turn: 0.4, handR: [0.45, 0.2, 0.2], face: { eyes: "O", mouth: "o", look: [0.6, 0.6] } },
    ], hits: [{ t: 5.05, dir: [0.7, -0.4], k: 0.9 }] },
  },
  {
    // the track drowns: he runs out of ideas
    from: 0, to: 17, style: MANDOR, fix: on(() => 0),
    script: { seed: 7, keys: [
      { t: 9, at: D(15.0, 2.35), turn: -2.4, face: { eyes: "O", mouth: "o", look: [0, 0.6] } },
      { t: 12.0, turn: -2.3, handR: [0.35, 1.45, 0.25], elbowR: [1, 0.2, 0], lean: [0, -0.1], face: { eyes: "O", mouth: "wavy", look: [0, -0.8], brows: { ang: 0.35, height: 0.05 } } },
      { t: 12.75, at: D(13.9, 2.3), run: true, k: 1.4, handR: [0.55, 1.35, 0.1], handL: [-0.55, 1.35, 0.1], face: { eyes: "O", mouth: "teeth", brows: { ang: 0.5, height: 0.06 }, sweat: 1 } as Pose3["face"] },
      { t: 13.7, at: D(15.0, 2.35), run: true, k: 1.4, turn: -2.0, handR: [0.6, 1.2, 0.15], handL: [-0.6, 1.4, 0.1], face: { eyes: "chevron", mouth: "gnash", brows: { ang: 0.4, height: 0.05 } } },
      { t: 14.6, turn: -2.3, hip: 1.0, lean: [0, 0.2], k: 1.5, handR: [0.3, 1.3, 0.28], handL: [-0.3, 1.3, 0.28], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: { eyes: "O", mouth: "teeth", look: [0, 0.8], brows: { ang: 0.55, height: 0.06 } } },
    ], jumps: [{ t: 12.3, h: 0.3 }, { t: 14.75, h: 0.22 }] },
  },
  {
    // round stones: he is sure of himself, until they roll
    from: 15.4, to: 23.6, style: BUDI, fix: on((t) => (t < 20.9 ? 0.1 : 0.04)),
    script: { seed: 11, keys: [
      { t: 15.4, at: D(29.1, 2.05), turn: -2.4, handR: [0.34, 0.24, 0.02], elbowR: [1, 0, -0.1], face: { eyes: "O", mouth: "o", look: [0, -0.7] } },
      { t: 17.0, weight: -0.5, handR: [0.6, 0.95, 0.35], face: { eyes: "arc", mouth: "grin" } },
      { t: 18.2, handR: [0.4, 0, 0.1], face: { eyes: "O", mouth: "smile", look: [-0.7, 0] } },
      { t: 20.25, k: 1.7, lean: [0.22, -0.1], hip: 1.05, handR: [0.85, 0.7, 0], handL: [-0.8, 1.0, 0], face: { eyes: "O", mouth: "teeth", look: [0, 0.8], brows: { ang: 0.4, height: 0.05 } } },
      { t: 20.6, k: 1.9, calm: true, lean: [-0.3, -0.05], handR: [0.8, 1.1, 0], handL: [-0.85, 0.5, 0] },
      { t: 20.95, k: 2, calm: true, hip: 0.36, lean: [0.1, -0.35], feet: { width: 0.42, stagger: 0.1, splay: 0.8 }, handR: [0.75, 0.9, 0.2], handL: [-0.75, 0.9, 0.2], face: { eyes: "chevron", mouth: "teeth", brows: { ang: 0.3, height: 0.05 } } },
      { t: 21.7, calm: true, lean: [0.05, 0.05], handR: [0.5, -0.1, -0.1], handL: [-0.35, 1.15, 0.2], elbowL: [-1, 0, 0], face: { eyes: "lid", mouth: "wavy", look: [0.2, 0.6], brows: { ang: 0.4, height: 0 } }, head: { tilt: 0.12 } },
    ], jumps: [{ t: 20.72, h: 0.35 }] },
  },
  {
    // the machine works, the foreman watches
    from: 49, to: 56, style: MANDOR, fix: on(() => 0),
    script: { seed: 13, keys: [
      { t: 49, at: D(94.75, -2.12), turn: -0.2, handR: [0.34, 0.2, 0.04], elbowR: [1, 0, -0.1], handL: [-0.34, 0.2, 0.04], elbowL: [-1, 0, -0.1], face: { eyes: "lid", mouth: "line", look: [0.7, 0.2], brows: { ang: -0.2, height: 0 } } },
      { t: 51.9, weight: -0.6, lean: [0, 0.12], face: { eyes: "O", mouth: "o", look: [0.7, 0.5] } },
      { t: 52.9, turn: -0.75, hip: 1.12, handR: [0.62, 1.0, 0.4], elbowR: [1, -0.6, 0], face: { eyes: "arc", mouth: "grin" }, head: { tilt: -0.06 } },
      { t: 53.55, at: D(94.75, -3.7), k: 1.3 },
    ], jumps: [{ t: 53.1, h: 0.12 }] },
  },
  {
    // the same platform kind, further down the line: he salutes the stones, then looks at us, then at one bolt
    from: 54, to: 64, style: TOKOH, fix: on(() => DECK),
    script: { seed: 5, keys: [
      { t: 54, at: D(HX, -2.2), turn: -0.55, face: { eyes: "arc", mouth: "smile" } },
      { t: 56.1, k: 1.4, lean: [0.06, -0.08], face: { eyes: "chevron", mouth: "smile" } },
      { t: 56.95, turn: -1.1, hip: 1.18, weight: 0, lean: [0, 0], feet: { width: 0.12, stagger: 0, splay: 0.5 }, face: { eyes: "lid", mouth: "line", look: [0.4, 0.7], brows: { ang: -0.25, height: 0.02 } } },
      { t: T.salute, k: 1.7, handR: [0.8, 1.44, 0.72], elbowR: [1, -0.5, 0], handL: [-0.32, -0.1, 0], lean: [0, -0.05], head: { tilt: 0.03 }, face: { eyes: "lid", mouth: "smirk", look: [0.4, 0.7], brows: { ang: -0.3, height: 0.03 } } },
      { t: 58.6, k: 1.3, handR: [0.42, 0.1, 0.2] },
      { t: T.ask, turn: -1.25, feet: { width: 0.24, stagger: 0.06, splay: 0.5 }, handR: [0.62, 0.7, 0.4], elbowR: [1, -0.6, -0.2], lean: [0, 0.05], face: { eyes: "O", mouth: "smile", look: [0, 0], brows: { ang: 0, height: 0.07 } } },
      { t: T.doubt, at: D(117.0, -2.65), turn: -1.7, handR: [0.4, 0, 0.15], lean: [0, 0.05], head: { turn: -0.25 }, face: { eyes: "O", mouth: "o", look: [-0.7, 0.6] } },
      { t: 61.35, turn: -2.2, hip: 1.04, lean: [-0.06, 0.2], handR: [0.32, 0.95, 0.35], elbowR: [1, -0.5, 0.2], head: { tilt: -0.12, turn: -0.2 }, face: { eyes: "lid", mouth: "wavy", look: [-0.5, 0.9], brows: { ang: -0.45, height: 0.02 } } },
    ] },
  },
];

let now = 0; // the second that is being drawn (draw sets it: the take is one shot, so its sun and its cast follow the camera)
const shot: AnyShot<"line"> = {
  len: LEN,
  set: "line",
  look: (t) => mixLook(mixLook(clear, shower, rainAt(t)), heat, heatAt(t)),
  cam: CAM,
  swoop: false, // made for dash and drift
  hits: [{ t: 5.1, px: 7 }, { t: 9.9, px: 5 }, { t: 14.4, px: 6 }, { t: 18.4, px: 5 }, { t: 21.35, px: 8 }, { t: T.push, px: 9 }, { t: T.lock, px: 6 }, { t: T.bend, px: 9 }, { t: 56.2, px: 5 }],
  get focus() { const c = pathAt(CAM, dash(CAM, now * FPS)), d = c.target.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return [c.pos[0] + (d[0] / l) * 5.5, 0.6, c.pos[2] + (d[2] / l) * 5.5] as V3; },
  r: 9,
  get actors() { return CAST.filter((a) => now >= a.from && now < a.to); },
  build: (g, set) => {
    const pop = flash({ R: 0.35, color: "#fff0c8" }), dust = smoke({ R: 0.28, n: 9, a: 0.75, seed: 4, dir: [1.4, 0.15, 0], life: 1.1, top: "#f4ece8", low: "#cbbfc4" }),
      splash = [12.9, 14.2].map((_, i) => splinters({ n: 26, seed: 60 + i, v: 2.1, dir: [0, 0.9, -0.1], floor: 0.02, size: 0.05, lumps: true, colors: ["#84553a", "#6b432e", "#9d6b4a"] })),
      fall = smoke({ R: 0.22, n: 7, a: 0.7, seed: 8, dir: [0, 0.4, -0.3], life: 0.9, top: "#f3ead6", low: "#cdbd9f" }),
      bench = (set.children.filter((o) => o.userData.bench)[1].userData.bench as THREE.Group).getObjectByName("bolt")!, by = bench.position.y;
    splash.forEach((f, i) => put(f, [X.mud + 0.2 + i, 0.05, i ? 0.55 : -0.55]));
    put(fall, [29.1, 0.2, 1.9]);
    put(dust, [0.3, 0.35, -0.4]);
    g.add(pop, dust, ...splash, fall, contact(0.05, -2.2, 0.34, DECK + 0.01, 0.3), contact(HX, -2.25, 0.34, DECK + 0.01, 0.3), contact(94.75, -2.12, 0.4, 0.02, 0.3), contact(29.1, 2.05, 0.4, 0.02, 0.25), contact(15, 2.35, 0.4, 0.02, 0.2));
    const play = run([[pop, T.snap], [dust, T.snap + 0.05], [splash[0], 12.9], [splash[1], 14.2], [fall, 21.05]] as [Fx, number][]);
    return (t, poses, cam) => {
      if (t > T.snap - 0.1 && t < T.snap + 0.4 && poses[0]) pop.position.set(...(poses[0].handR.map((v) => v / 2) as V3));
      play(t);
      set.userData.update(t, cam);
      const a = t - 60.4;
      bench.rotation.y = a > 0 ? 0.6 * Math.sin(a * 9) * Math.abs(Math.sin(a * 2.4)) : 0;
      bench.position.y = by + (a > 0 ? 0.035 * Math.abs(Math.sin(a * 7)) * Math.abs(Math.sin(a * 2.4)) : 0);
    };
  },
};
export const SHOTS = [shot],
  film = toonFilm({ line }, SHOTS, { hdri: false, look: "ink" }),
  init = film.init,
  draw = (gl: THREE.WebGLRenderer, f: number) => { now = filmAt(f / FPS); film.draw(gl, now * FPS); },
  FRAMES = Math.round(voiceAt(LEN) * FPS);
export const SOUND: Sound = { beds: [], cues: [] };
