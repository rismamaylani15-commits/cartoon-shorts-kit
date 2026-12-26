// KIT · TOON PLAYER: plays a list of shots. A shot = a set, a light, a camera path, actors with key poses, and effects on their second.
//   const film = toonFilm({ deck: pirateDeck, hold }, [shotA, shotB]);   export const { init, draw } = film;   // for <ToonFilm film={…} />
// Each set is built once and shared by its shots; what a shot adds itself is only visible in that shot.
// ONE FLYING TAKE is the default: there is no cut between two shots. The camera flies into an opening of a story object (`gate`), the next place is already
// alive inside it, and it opens until it fills the lens. A shot without a gate keeps pushing in and the next one dissolves in on the motion. `cut: true` = a hard cut.
import * as THREE from "three";
import { LIGHT_LAYER, bloom, lampsOf, lightAt, mountLamps } from "./lamps";
import { U, mountSun, setLook, type Glow, type Look, type V3 } from "./look";
import { renderToon } from "./ao";
import { inkHour } from "./ink";
import { loadPaints, signFonts } from "./tex";
import { loadModels } from "./models";
import { loadPlants } from "./plants";
import { loadHdri } from "./hdri";
import type { Fx } from "./fx";
import type { Caption } from "./ToonFilm";
import { stageActors } from "../drawn/stage";
import { perform, type Script } from "../drawn/perform";
import type { DrawnStyle } from "../drawn/build";
import type { Pose3 } from "../character/skeleton";
import { dash, swoop, flyInto, flyOut, kick, motionPx, pathAt, type Cam, type Station } from "../camera/moves";

export const FPS = 30;
export interface Actor {
  style: DrawnStyle;
  script: Script;
  /** hands on a moving thing: changes the pose after the body has moved. cam = where the camera is (m) */
  fix?: (p: Pose3, t: number, cam: V3) => Pose3;
}
export interface Shot<S extends string = string> {
  len: number; // s
  set: S;
  look: (t: number) => Look;
  cam: Station[];
  /** how the camera goes between its stations: it leaps off and runs out long, as in the pirate reference; false = dash and drift */ swoop?: boolean;
  /** the camera rides along with something that moves: how far (m) that has gone at this second is added to every station */
  carry?: (t: number) => V3;
  /** camera kicks: second and size in pixels */
  hits?: { t: number; px: number }[];
  actors: Actor[];
  /** things and effects of this shot; returns what moves them, and the lamps that burn on that second */
  build?: (g: THREE.Group, set: THREE.Group) => (t: number, actors: Pose3[], cam: V3) => Glow[] | void;
  /** the middle of the action and how far around it things cast shadows (m); a shot that travels gives them by its second */
  focus: V3 | ((t: number) => V3);
  r?: number | ((t: number) => number);
  /** the opening this shot leaves through: its middle, the way it faces (default +Z), how near the camera goes (0.3 m), seconds of flight (1.2).
   *  build() names the mesh that opens: g.userData.gate = mesh */
  gate?: Gate;
  /** no opening: the next shot begins on a picture of this one's last view (a photograph in a frame). The camera stands still while it melts into it */
  match?: boolean;
  /** a hard cut to the next shot instead */
  cut?: boolean;
  /** how far behind its first station the camera comes in (0.6 m): less when a wall stands there */
  enter?: number;
}
export interface Gate {
  at: V3;
  face?: V3;
  near?: number; /** how far into the flight it opens, 0..1 (0.08); 2 = never, only the melt at its end */ from?: number;
  fly?: number;
}
/** a camera station at a second of the shot: the camera gets there on that second. travel = frames of the move, only with `swoop: false` */
export const st = (t: number, pos: V3, target: V3, fov: number, travel?: number): Station => ({ f: t * FPS, pos, target, fov, travel });
export const put = <T extends THREE.Object3D>(o: T, p: V3, ry = 0) => {
  o.position.set(...p);
  o.rotation.y = ry;
  return o;
};
/** plays effects, each from its own second */
export const run = (fx: [Fx, number][]) => (t: number) => fx.forEach(([f, t0]) => f.at(t - t0));
export const poseOf = (a: Actor, t: number, cam: V3 = [0, 1, 4]): Pose3 => {
  const p = perform(a.script, t);
  return a.fix ? a.fix(p, t, cam) : p;
};

const SETTLE = 0.6, // s: the new shot comes to rest
  soft = (v: number) => {
    const u = Math.min(1, Math.max(0, v));
    return u * u * (3 - 2 * u);
  },
  flight = (s?: Shot) => (!s || s.cut ? 0 : s.gate ? (s.gate.fly ?? 1.2) : 0.6),
  melt = (s: Shot) => (s.gate ? 8 : 12) / FPS;
/** the camera of shot i at its second t (it may be a little before 0: seen through the opening of the shot before) */
export const camOf = (shots: Shot[], i: number, t: number): Cam => {
  const s = shots[i],
    into = flight(shots[i - 1]),
    out = i < shots.length - 1 ? flight(s) : 0;
  let c = pathAt(s.cam, (s.swoop === false ? dash : swoop)(s.cam, t * FPS));
  if (s.carry) {
    const d = s.carry(t);
    c = { ...c, pos: c.pos.map((v, j) => v + d[j]) as V3, target: c.target.map((v, j) => v + d[j]) as V3 };
  }
  if (into && t < SETTLE && !shots[i - 1].match) c = flyOut(c, (t + into) / (into + SETTLE), s.enter);
  if (out && !s.match && t > s.len - out) {
    const u = (t - s.len + out) / out,
      ahead = c.pos.map((v, j) => v + (c.target[j] - v) * 0.5) as V3;
    c = s.gate ? flyInto(c, s.gate, u) : { ...c, pos: c.pos.map((v, j) => v + (ahead[j] - v) * 0.5 * u * u) as V3 };
  }
  return c;
};
/** the take in numbers: hard cuts, and the picture's speed in px per frame (1920 tall) without the kicks: the top, the mean, and the share of fast frames
 *  (over 16 px). The references: mean 11 to 21, fast 0.21 to 0.42 */
export const takeStats = (shots: Shot[]) => {
  const px: { shot: number; t: number; px: number }[] = [];
  shots.forEach((s, i) => {
    for (let f = 1; f < s.len * FPS; f++) px.push({ shot: i, t: f / FPS, px: motionPx(camOf(shots, i, (f - 1) / FPS), camOf(shots, i, f / FPS)) });
  });
  // a move = faster than 8 px per frame for 5 frames or more; two moves less than 4 frames apart are one
  const moves: [number, number][] = [];
  px.forEach((p, f) => {
    if (p.px <= 8) return;
    const m = moves[moves.length - 1];
    if (m && f - m[1] <= 4) m[1] = f;
    else moves.push([f, f]);
  });
  let leaps = 0, still = 3;
  for (const p of px) { if (p.px > 24 && still >= 3) leaps++; still = p.px < 16 ? still + 1 : p.px > 24 || still < 3 ? 0 : still; }
  const real = moves.filter(([a, b]) => b - a >= 4),
    mid = (v: number[]) => (v.sort((a, b) => a - b)[v.length >> 1] ?? 0) / FPS;
  return {
    cuts: shots.slice(0, -1).filter((s) => s.cut).length,
    seconds: shots.reduce((q, s) => q + s.len, 0),
    mean: px.reduce((q, p) => q + p.px, 0) / px.length,
    fast: px.filter((p) => p.px > 16).length / px.length,
    top: px.reduce((a, b) => (b.px > a.px ? b : a)),
    /** moves per minute, the median length of a move and of the rest after it, in seconds */
    moves: (real.length * 60 * FPS) / px.length,
    /** leaps per minute: how often the camera takes off (over 24 px after 3 frames under 16). Two swoops on end are one move but two leaps */
    leaps: (leaps * 60 * FPS) / px.length,
    move: mid(real.map(([a, b]) => b - a + 1)),
    rest: mid(real.slice(1).map(([a], i) => a - real[i][1] - 1)),
  };
};

/** the next place, already drawn, inside the opening of this one (and over the whole picture at the end of the flight) */
const PEEK = `uniform sampler2D tNext; uniform vec2 uPx; uniform float uK; void main(){ gl_FragColor = vec4(texture2D(tNext, gl_FragCoord.xy * uPx).rgb, uK); }`,
  peek = (vertexShader: string, depthTest: boolean) =>
    new THREE.ShaderMaterial({
      uniforms: { tNext: { value: null }, uPx: { value: new THREE.Vector2() }, uK: { value: 0 } },
      vertexShader,
      fragmentShader: PEEK,
      transparent: true,
      depthTest,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });

/** the sound of a film, on the same seconds as the picture; audio/film_sound.mjs makes and mixes it.
 *  sound = an earshot design ("break/crate"), or "sfx:<name>" = a recipe of sfx-tool. level in dB under a sound at -18 LUFS */
export interface Sound {
  /** under a whole shot, from second `from`: [shot, sound, level, from?] */
  beds: [number, string, number, number?][];
  /** one per movement, on its second of the shot: [shot, second, sound, level, pan -1..1?, semitones?] */
  cues: [number, number, string, number, number?, number?][];
}

type World = { scene: THREE.Scene; set: THREE.Group; sun: ReturnType<typeof mountSun>; lamps?: ReturnType<typeof mountLamps>; actors: ReturnType<typeof stageActors> };
/** hdri: false = only painted light, for the shorts that were finished before HDRI became the default */
export const toonFilm = <S extends string>(sets: Record<S, () => THREE.Group>, shots: Shot<S>[], o: { hdri?: boolean } = {}) => {
  const starts = shots.map((_, i) => shots.slice(0, i).reduce((s, q) => s + q.len, 0)),
    frames = Math.round(shots.reduce((s, q) => s + q.len, 0) * FPS),
    worlds = new Map<S, World>(),
    built = new Map<Shot<S>, { g: THREE.Group; play: ReturnType<NonNullable<Shot["build"]>> }>();
  let cam: THREE.PerspectiveCamera, next: THREE.FramebufferTexture | undefined;
  const door = peek("void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", true),
    veil = peek("void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }", false),
    over = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil),
    overScene = new THREE.Scene().add(over);
  over.frustumCulled = false;
  const init = async (_gl: THREE.WebGLRenderer, url: (p: string) => string) => {
    await Promise.all([signFonts(url), loadPaints(url).then(() => Promise.all([loadModels(url), loadPlants(url)])), o.hdri === false ? null : loadHdri(url)]);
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
    const w = { scene, set, sun: mountSun(scene, gl), lamps: o.hdri === false ? undefined : mountLamps(scene), actors: stageActors(scene) };
    worlds.set(n, w);
    return w;
  };
  /** one shot at one second; `view` looks from somewhere else (to check the set all round) */
  const drawShot = (gl: THREE.WebGLRenderer, s: Shot<S>, t: number, view?: { pos: V3; target: V3; fov: number }) => {
    const w = world(gl, s.set),
      eye = view?.pos ?? camOf(shots, shots.indexOf(s), t).pos,
      poses = s.actors.map((a) => poseOf(a, t, eye)),
      T = starts[shots.indexOf(s)] + t,
      f = t * FPS;
    let b = built.get(s);
    if (!b && s.build) {
      const g = new THREE.Group();
      w.scene.add(g);
      b = { g, play: s.build(g, w.set) };
      built.set(s, b);
      const gate = g.userData.gate as THREE.Mesh | undefined;
      if (gate) {
        const m = new THREE.Mesh(gate.geometry, door);
        m.renderOrder = 50; // over the glow that lies on a fire or a hole
        m.userData = { noInk: true, noAO: true };
        gate.add(m);
      }
    }
    for (const [q, x] of built) x.g.visible = q === s;
    const named = b?.play(t, poses, eye) || [], focus = typeof s.focus === "function" ? s.focus(t) : s.focus,
      glows = w.lamps ? lampsOf(w.scene, named, focus, T) : named;
    setLook(o.hdri === false ? { ...s.look(t), hdri: undefined } : s.look(t), { t: T, glows });
    inkHour();
    const kicks = (s.hits ?? []).map((h) => ({ f: h.t * FPS, px: h.px })),
      c = view ? { ...view, roll: 0 } : kick(camOf(shots, shots.indexOf(s), t), f, kicks);
    cam.fov = c.fov;
    cam.aspect = gl.domElement.width / gl.domElement.height;
    cam.position.set(c.pos[0] + 0.008 * Math.sin(T * 1.7), c.pos[1] + 0.006 * Math.sin(T * 2.3 + 1), c.pos[2]); // a hand-held breath
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.target);
    cam.rotateZ((-(c.roll ?? 0) * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.lamps?.fit(glows, focus, T);
    w.sun.fit(new THREE.Vector3(...focus), (typeof s.r === "function" ? s.r(t) : s.r) ?? 6);
    w.actors.show(
      cam,
      gl.domElement.height,
      s.actors.map((a, i) => ({ pose: poses[i], style: a.style })),
      w.lamps && ((p) => lightAt(p, glows)),
      w.lamps && LIGHT_LAYER,
    );
    renderToon(gl, w.scene, cam);
    if (w.lamps && !U.uHoles.value) bloom(gl, w.scene, cam);
  };
  const draw = (gl: THREE.WebGLRenderer, f: number) => {
    let i = shots.length - 1;
    while (i > 0 && f < Math.round(starts[i] * FPS)) i--;
    const s = shots[i],
      t = f / FPS - starts[i],
      fly = i < shots.length - 1 ? flight(s) : 0,
      u = fly ? (t - s.len + fly) / fly : 0,
      k = fly ? soft(1 - (s.len - t) / melt(s)) : 0;
    door.uniforms.uK.value = s.gate ? soft((u - (s.gate.from ?? 0.08)) / 0.25) : 0;
    if (door.uniforms.uK.value > 0 || k > 0) {
      const { width: w, height: h } = gl.domElement;
      const inside = door.uniforms.uK.value;
      door.uniforms.uK.value = 0;
      drawShot(gl, shots[i + 1], t - s.len);
      if (!next || next.image.width !== w || next.image.height !== h) {
        next?.dispose();
        next = new THREE.FramebufferTexture(w, h);
      }
      gl.copyFramebufferToTexture(next);
      door.uniforms.uK.value = inside;
      for (const m of [door, veil]) {
        m.uniforms.tNext.value = next;
        m.uniforms.uPx.value.set(1 / w, 1 / h);
      }
    }
    drawShot(gl, s, t);
    if (k > 0) {
      veil.uniforms.uK.value = k;
      gl.autoClear = false;
      gl.render(overScene, cam);
      gl.autoClear = true;
    }
  };
  /** captions of one shot: [words, from, to] in seconds of the shot */
  const say = (shot: number, words: [string, number, number][]): Caption[] =>
    words.map(([t, a, b]) => ({ t, f0: Math.round((starts[shot] + a) * FPS), f1: Math.round((starts[shot] + b) * FPS) }));
  return { init, draw, drawShot, say, starts, frames, joins: shots.slice(0, -1).map(flight) };
};
