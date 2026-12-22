// KIT · TOON PLAYER: plays a list of shots. A shot = a set, a light, a camera path, actors with key poses, and effects on their second.
//   const film = toonFilm({ deck: pirateDeck, hold }, [shotA, shotB]);   export const { init, draw } = film;   // for <ToonFilm film={…} />
// Each set is built once and shared by its shots; what a shot adds itself is only visible in that shot.
import * as THREE from "three";
import { mountSun, setLook, type Glow, type Look, type V3 } from "./look";
import { renderToon } from "./ao";
import { inkHour } from "./ink";
import { signFonts } from "./tex";
import type { Fx } from "./fx";
import type { Caption } from "./ToonFilm";
import { stageActors } from "../drawn/stage";
import { perform, type Script } from "../drawn/perform";
import type { DrawnStyle } from "../drawn/build";
import type { Pose3 } from "../character/skeleton";
import { kick, pathAt, type Station } from "../camera/moves";

export const FPS = 30;
export interface Actor {
  style: DrawnStyle;
  script: Script;
  /** hands on a moving thing: changes the pose after the body has moved */
  fix?: (p: Pose3, t: number) => Pose3;
}
export interface Shot<S extends string = string> {
  len: number; // s
  set: S;
  look: (t: number) => Look;
  cam: Station[];
  /** camera kicks: second and size in pixels */
  hits?: { t: number; px: number }[];
  actors: Actor[];
  /** things and effects of this shot; returns what moves them, and the lamps that burn on that second */
  build?: (g: THREE.Group, set: THREE.Group) => (t: number, actors: Pose3[]) => Glow[] | void;
  /** the middle of the action and how far around it things cast shadows (m) */
  focus: V3;
  r?: number;
}
/** a camera station at a second of the shot */
export const st = (t: number, pos: V3, target: V3, fov: number): Station => ({ f: t * FPS, pos, target, fov }) as Station;
export const put = <T extends THREE.Object3D>(o: T, p: V3, ry = 0) => {
  o.position.set(...p);
  o.rotation.y = ry;
  return o;
};
/** plays effects, each from its own second */
export const run = (fx: [Fx, number][]) => (t: number) => fx.forEach(([f, t0]) => f.at(t - t0));
export const poseOf = (a: Actor, t: number): Pose3 => {
  const p = perform(a.script, t);
  return a.fix ? a.fix(p, t) : p;
};

type World = { scene: THREE.Scene; set: THREE.Group; sun: ReturnType<typeof mountSun>; actors: ReturnType<typeof stageActors> };
export const toonFilm = <S extends string>(sets: Record<S, () => THREE.Group>, shots: Shot<S>[]) => {
  const starts = shots.map((_, i) => shots.slice(0, i).reduce((s, q) => s + q.len, 0)),
    frames = Math.round(shots.reduce((s, q) => s + q.len, 0) * FPS),
    worlds = new Map<S, World>(),
    built = new Map<Shot<S>, { g: THREE.Group; play: ReturnType<NonNullable<Shot["build"]>> }>();
  let cam: THREE.PerspectiveCamera;
  const init = async (_gl: THREE.WebGLRenderer, url: (p: string) => string) => {
    await signFonts(url);
    cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.06, 1400);
    worlds.clear();
    built.clear();
  };
  const world = (gl: THREE.WebGLRenderer, n: S): World => {
    const had = worlds.get(n);
    if (had) return had;
    const scene = new THREE.Scene(),
      set = sets[n]();
    scene.add(set);
    const w = { scene, set, sun: mountSun(scene, gl), actors: stageActors(scene) };
    worlds.set(n, w);
    return w;
  };
  /** one shot at one second; `view` looks from somewhere else (to check the set all round) */
  const drawShot = (gl: THREE.WebGLRenderer, s: Shot<S>, t: number, view?: { pos: V3; target: V3; fov: number }) => {
    const w = world(gl, s.set),
      poses = s.actors.map((a) => poseOf(a, t)),
      T = starts[shots.indexOf(s)] + t,
      f = t * FPS;
    let b = built.get(s);
    if (!b && s.build) {
      const g = new THREE.Group();
      w.scene.add(g);
      b = { g, play: s.build(g, w.set) };
      built.set(s, b);
    }
    for (const [q, x] of built) x.g.visible = q === s;
    const glows = b?.play(t, poses) || [];
    setLook(s.look(t), { t: T, glows });
    inkHour();
    const kicks = (s.hits ?? []).map((h) => ({ f: h.t * FPS, px: h.px })),
      c = view ? { ...view, roll: 0 } : kick(pathAt(s.cam, f), f, kicks);
    cam.fov = c.fov;
    cam.aspect = gl.domElement.width / gl.domElement.height;
    cam.position.set(c.pos[0] + 0.008 * Math.sin(T * 1.7), c.pos[1] + 0.006 * Math.sin(T * 2.3 + 1), c.pos[2]); // a hand-held breath
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.target);
    cam.rotateZ((-(c.roll ?? 0) * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.sun.fit(new THREE.Vector3(...s.focus), s.r ?? 6);
    w.actors.show(
      cam,
      gl.domElement.height,
      s.actors.map((a, i) => ({ pose: poses[i], style: a.style })),
    );
    renderToon(gl, w.scene, cam);
  };
  const draw = (gl: THREE.WebGLRenderer, f: number) => {
    let i = shots.length - 1;
    while (i > 0 && f < Math.round(starts[i] * FPS)) i--;
    drawShot(gl, shots[i], f / FPS - starts[i]);
  };
  /** captions of one shot: [words, from, to] in seconds of the shot */
  const say = (shot: number, words: [string, number, number][]): Caption[] =>
    words.map(([t, a, b]) => ({ t, f0: Math.round((starts[shot] + a) * FPS), f1: Math.round((starts[shot] + b) * FPS) }));
  return { init, draw, drawShot, say, starts, frames };
};
