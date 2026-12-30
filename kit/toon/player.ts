// KIT · TOON PLAYER: plays a list of shots. A shot = a set, a light, a camera path, actors with key poses, and effects on their second.
//   const film = toonFilm({ deck: pirateDeck, hold }, [shotA, shotB]);   export const { init, draw } = film;   // for <ToonFilm film={…} />
// Each set is built once and shared by its shots; what a shot adds itself is only visible in that shot.
// ONE FLYING TAKE is the default: there is no cut between two shots. The camera whips to the side; when the picture is one smear the next place is there, and the whip runs out in it.
// Nothing ever opens on another place: no hole, no ring, no window (the user). `gate`, the old flight through an opening, stays only for the shorts finished before. `cut: true` = a hard cut.
import { SPEAKS, streak, swayOf, wideOf } from "./glide";
import { heavyInk } from "../drawn/head";
import * as THREE from "three";
import { finish } from "./toy";
import { LIGHT_LAYER, bloom, lampsOf, lightAt, mountLamps } from "./lamps";
import { STYLE, U, mountSun, setLook, type Glow, type Look, type V3 } from "./look";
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
  /** the camera rides a measured track: where it is off its path at second t of the shot (ridden) */ ride?: (t: number) => Ride;
  /** and covers the way between its stations when the measured camera moved: its speed at frame f of the shot */ pace?: (f: number) => number;
  /** who speaks when (seconds of the shot; who = place in `actors`): the camera pushes in on that face before the first word and stays to the last. Left out: read from the `words` of the actors; [] = nobody */ talks?: { who: number; a: number; b: number }[];
  /** the camera of the second reference (glide.ts): a very wide lens, a pace that never lets go, and streaks */ glide?: boolean;
  /** with glide: when the people (and things on CAST_LAYER) travel along with the camera, so that only the world behind them is streaked */ along?: (s: number) => boolean;
  /** false = the camera rests between its moves (toy look only: otherwise it goes on slowly) */ sway?: boolean;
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
  /** the side the camera whips to when it leaves: 1 = left, -1 = right (left out: by turns) */ whip?: 1 | -1;
  /** NOT for a new short (only those finished with it): the opening this shot leaves through: its middle, the way it faces (default +Z), how near the camera goes (0.3 m), seconds of flight (1.2).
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

/** off the path, round the point looked at (what is far: round a point on the way to it, 3.5 m or 0.4 of the way): yaw and lift (rad), nearer or farther (log), roll (deg); then the head of the camera alone: to the side and up (rad) */
export type Ride = [number, number, number, number, number, number];
export const ridden = (c: Cam, [yaw, lift, away, roll, pan, tilt]: Ride): Cam => {
  const d = c.pos.map((v, j) => v - c.target[j]), far = Math.hypot(...d), near = Math.min(far, Math.max(3.5, 0.4 * far)), F = c.pos.map((v, j) => v - (d[j] * near) / far),
    a = Math.atan2(d[0], d[2]) + yaw, e = Math.min(1.4, Math.asin(d[1] / far) + lift), u = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], r = near * Math.exp(away), pos = F.map((v, j) => v + u[j] * r) as V3, b = a + pan, g = e - tilt, w = [Math.sin(b) * Math.cos(g), Math.sin(g), Math.cos(b) * Math.cos(g)];
  return { ...c, pos, target: pos.map((v, j) => v - w[j] * far) as V3, roll: (c.roll ?? 0) + roll };
};
const WHIP = 0.5, SWING = 630, SMEAR = 5, // s before and after the change of place; px of the picture the camera turns in each half (126 px a frame at the change); frames on each side that are smeared
  PUSH = 0.06, // the camera goes this share nearer (or, every third time, farther) in a second while it rests
  SETTLE = 0.6, // s: the new shot comes to rest
  soft = (v: number) => {
    const u = Math.min(1, Math.max(0, v));
    return u * u * (3 - 2 * u);
  },
  flight = (s?: Shot) => (!s || s.cut ? 0 : s.gate ? (s.gate.fly ?? 1.2) : s.match ? 0.6 : WHIP),
  melt = (s: Shot) => (s.gate ? 8 : 12) / FPS;
/** the stations of one place inside a shot: a station with `whip` begins a new place, the camera does not fly to it. from/to = s of the change before and after, on = the side of each */
const placeOf = (L: Station[], t: number) => { const W = L.map((q, k) => (q.whip ? k : -1)).filter((k) => k > 0), n = W.filter((k) => L[k].f / FPS <= t).length, a = W[n - 1], b = W[n];
  return { cam: L.slice(a ?? 0, b ?? L.length), from: a === undefined ? -9 : L[a].f / FPS, to: b === undefined ? 1e9 : L[b].f / FPS, on: [L[a]?.whip ?? 0, L[b]?.whip ?? 0] }; };
/** the whip from one place to the next: the camera turned on the spot by so many px of its picture */
export const whipped = (c: Cam, px: number): Cam => {
  const a = px / (960 / Math.tan((c.fov * Math.PI) / 360)), x = c.target[0] - c.pos[0], z = c.target[2] - c.pos[2];
  return { ...c, target: [c.pos[0] + x * Math.cos(a) + z * Math.sin(a), c.target[1], c.pos[2] + z * Math.cos(a) - x * Math.sin(a)] };
};
const SPOKEN = new WeakMap<Shot, NonNullable<Shot["talks"]>>();
/** the lines of a shot: words of one actor less than 0.8 s apart are one line */
export const talksOf = (s: Shot) => {
  if (s.talks) return s.talks;
  if (!STYLE.toy) return []; // a short finished before this was the default
  let L = SPOKEN.get(s);
  if (!L) {
    L = s.actors.flatMap((x, who) => (x.script.words ?? []).reduce<{ who: number; a: number; b: number }[]>((l, w) => { const q = l[l.length - 1], a = w.f0 / FPS, b = w.f1 / FPS; if (q && a - q.b < 0.8) q.b = b; else l.push({ who, a, b }); return l; }, [])).sort((p, q) => p.a - q.a);
    SPOKEN.set(s, L);
  }
  return L;
};
/** pushed in on the one who speaks: the head FACE of the picture high, a little over the middle, clear of the captions */
const FACE = 0.27, closeUp = (c: Cam, s: Shot, t: number): Cam => {
  for (const { who, a, b } of talksOf(s)) {
    const k = soft((t - a + 0.3) / 0.65) * (b > s.len - 0.9 ? 1 : 1 - soft((t - b - 0.15) / 0.6)); // so near the end the whip takes over
    if (!k) continue;
    const q = poseOf(s.actors[who], (a + b) / 2, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], h = q.hips.map((v, j) => v / 2 + 0.78 * up[j]), d = c.pos.map((v, j) => v - h[j]), far = Math.hypot(...d),
      lens = s.glide ? SPEAKS : c.fov, tan = Math.tan((lens * Math.PI) / 360), want = Math.min(far, (0.27 / (FACE * tan)) * (1 - 0.05 * soft((t - a) / Math.max(0.5, b - a)))), flat = [d[0], 0.25 * d[1], d[2]], n = Math.hypot(...flat) || 1, pos = h.map((v, j) => v + (flat[j] / n) * want) as V3, aim = [h[0], h[1] - 0.2 * tan * want, h[2]];
    const e = c.target.map((v, j) => v - c.pos[j]), f = Math.hypot(...e), p = c.pos.map((v, j) => v + (pos[j] - v) * k) as V3, g = aim.map((v, j) => (v - pos[j]) / want), m = e.map((v, j) => v / f + (g[j] - v / f) * k), z = Math.hypot(...m), long = f + (want - f) * k;
    c = { ...c, fov: c.fov + (lens - c.fov) * k, pos: p, target: p.map((v, j) => v + (m[j] / z) * long) as V3, roll: (c.roll ?? 0) * (1 - k) };
  }
  return c;
};
const side = (shots: Shot[], i: number) => shots[i].whip ?? (i % 2 ? -1 : 1);
/** the camera of shot i at its second t (it may be a little before 0: seen through the opening of the shot before) */
export const camOf = (shots: Shot[], i: number, t: number): Cam => {
  const s = shots[i],
    into = flight(shots[i - 1]),
    out = i < shots.length - 1 ? flight(s) : 0;
  const here = placeOf(s.cam, t);
  let c = pathAt(here.cam, s.swoop === false ? dash(here.cam, t * FPS) : swoop(here.cam, t * FPS, s.pace, s.glide));
  if (s.glide) c = wideOf(c);
  if (s.ride) c = ridden(c, s.ride(t));
  else if (s.glide) { if (s.sway !== false) c = ridden(c, swayOf(t, 1.3 * (into ? 1 : soft(t / 1.2)) * (out ? 1 : soft((s.len - t) / 1.2)))); }
  else if (STYLE.toy && s.sway !== false) { // between two flights the camera goes on slowly, straight in or out, as measured on the reference; only the first and the last picture of the film are on the path
    const S = s.cam.filter((q) => !q.via).map((q) => q.f / FPS), j = S.filter((q) => q <= t).length, a = j ? S[j - 1] : 0, b = S[j] ?? 1e9, far = Math.hypot(...c.target.map((v, k) => v - c.pos[k])),
      go = (PUSH * (t - a) * (1 - soft((t - b + 0.6) / 0.6)) * ((i + j) % 3 ? 1 : -1) * (into ? 1 : soft(t / 0.8)) * (out ? 1 : soft((s.len - t) / 1.1)) * Math.min(3.5, far)) / far;
    c = { ...c, pos: c.pos.map((v, k) => v + (c.target[k] - v) * go) as V3 };
  }
  if (s.carry) {
    const d = s.carry(t);
    c = { ...c, pos: c.pos.map((v, j) => v + d[j]) as V3, target: c.target.map((v, j) => v + d[j]) as V3 };
  }
  c = closeUp(c, s, t);
  if (into && shots[i - 1].gate && t < SETTLE) c = flyOut(c, (t + into) / (into + SETTLE), s.enter);
  else if (into && !shots[i - 1].gate && !shots[i - 1].match && t < WHIP) c = whipped(c, -side(shots, i - 1) * SWING * (t < 0 ? 1 - (3 * t) / WHIP : (1 - t / WHIP) ** 3));
  if (t < here.from + WHIP) c = whipped(c, -here.on[0] * SWING * (1 - (t - here.from) / WHIP) ** 3);
  if (t > here.to - WHIP) c = whipped(c, here.on[1] * SWING * (1 - (here.to - t) / WHIP) ** 3);
  if (out && !s.match && t > s.len - out) {
    const u = (t - s.len + out) / out;
    c = s.gate ? flyInto(c, s.gate, u) : whipped(c, side(shots, i) * SWING * u ** 3);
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
export const toonFilm = <S extends string>(sets: Record<S, () => THREE.Group>, shots: Shot<S>[], o: { hdri?: boolean; /** the world is lit like a painted model, without ink on it (toy.ts). "ink" = the drawn world, only for the shorts finished before that became the default: do not copy it into a new short */ look?: "toy" | "ink"; /** camera shakes on the seconds of the film, beside the `hits` of the shots: jolts(CUES, [seconds]) (quake.ts) */ shakes?: { t: number; px: number }[] } = {}) => {
  STYLE.toy = o.look !== "ink"; U.uToy.value = STYLE.toy ? 1 : 0; if (STYLE.toy) heavyInk();
  const starts = shots.map((_, i) => shots.slice(0, i).reduce((s, q) => s + q.len, 0)),
    frames = Math.round(shots.reduce((s, q) => s + q.len, 0) * FPS),
    worlds = new Map<S, World>(),
    built = new Map<Shot<S>, { g: THREE.Group; play: ReturnType<NonNullable<Shot["build"]>> }>();
  let cam: THREE.PerspectiveCamera, next: THREE.FramebufferTexture | undefined;
  const door = peek("void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", true),
    veil = peek("void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }", false),
    over = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2), veil),
    overScene = new THREE.Scene().add(over),
    // the middle of a whip is one smear: two places are never seen through each other
    smear = new THREE.ShaderMaterial({ uniforms: { tNext: { value: null }, uPx: { value: new THREE.Vector2() }, uW: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: "void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: "uniform sampler2D tNext; uniform vec2 uPx; uniform float uW; void main(){ vec2 p = gl_FragCoord.xy * uPx; vec3 c = vec3(0.0); float n = 0.0; for (int i = -24; i <= 24; i++) { float x = float(i) / 24.0, w = exp(-2.2 * x * x); c += w * texture2D(tNext, p + vec2(0.5 * x * uW, 0.0)).rgb; n += w; } gl_FragColor = vec4(c / n, 1.0); }" }),
    hold = (gl: THREE.WebGLRenderer) => { // the picture as it is now, for the veil and the smear
      const { width: w, height: h } = gl.domElement;
      if (!next || next.image.width !== w || next.image.height !== h) { next?.dispose(); next = new THREE.FramebufferTexture(w, h); }
      gl.copyFramebufferToTexture(next);
      for (const m of [door, veil, smear]) { m.uniforms.tNext.value = next; m.uniforms.uPx.value.set(1 / w, 1 / h); }
    };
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
    const w = { scene, set, sun: mountSun(scene, gl, STYLE.toy ? 4096 : 2048), lamps: o.hdri === false ? undefined : mountLamps(scene), actors: stageActors(scene) };
    worlds.set(n, w);
    return w;
  };
  /** the camera of a frame as it is drawn: with the kicks of the blows and the hand-held breath */
  const lensOf = (s: Shot<S>, t: number, view?: { pos: V3; target: V3; fov: number }): Cam => {
    const T = starts[shots.indexOf(s)] + t, from = starts[shots.indexOf(s)], heard = (o.shakes ?? []).map((h) => ({ f: (h.t - from) * FPS, px: h.px })), own = (s.hits ?? []).map((h) => ({ f: h.t * FPS, px: h.px })).filter((h) => !heard.some((q) => Math.abs(q.f - h.f) < 4 && q.px >= h.px)), kicks = [...own, ...heard.filter((h) => !own.some((q) => Math.abs(q.f - h.f) < 4))],
      c = view ? { ...view, roll: 0 } : kick(camOf(shots, shots.indexOf(s), t), t * FPS, kicks);
    return { ...c, pos: [c.pos[0] + 0.008 * Math.sin(T * 1.7), c.pos[1] + 0.006 * Math.sin(T * 2.3 + 1), c.pos[2]] };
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
    const c = lensOf(s, t, view);
    cam.fov = c.fov;
    cam.aspect = gl.domElement.width / gl.domElement.height;
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.target);
    cam.rotateZ((-(c.roll ?? 0) * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.lamps?.fit(glows, T);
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
    if (s.glide && !view && !U.uHoles.value) { const i = shots.indexOf(s), P = placeOf(s.cam, t); if (Math.min(t - P.from + 0.5 / FPS, P.to - t - 0.5 / FPS) * FPS > SMEAR - 0.01) { /* where the smear of the whip ends (`near` in draw) */ const h = t - 1 / 60 < Math.max(P.from, 0) ? -1 : 1, near = camOf(shots, i, t - h / 60), now = camOf(shots, i, t); // just after a change: the way it goes on
      streak(gl, w.scene, cam, w.actors.group, h > 0 ? near : { ...now, pos: now.pos.map((v, k) => 2 * v - near.pos[k]) as V3, target: now.target.map((v, k) => 2 * v - near.target[k]) as V3 }, s.along?.(t)); } }
    if (STYLE.toy && !U.uHoles.value) finish(gl);
  };
  const draw = (gl: THREE.WebGLRenderer, f: number) => {
    let i = shots.length - 1;
    while (i > 0 && f < Math.round(starts[i] * FPS)) i--;
    const s = shots[i],
      t = f / FPS - starts[i],
      fly = i < shots.length - 1 ? flight(s) : 0,
      u = fly ? (t - s.len + fly) / fly : 0,
      k = fly && (s.gate || s.match) ? soft(1 - (s.len - t) / melt(s)) : 0, // a whip changes place in one frame
      whip = (j: number) => j >= 0 && j < shots.length - 1 && !shots[j].gate && !shots[j].match && !shots[j].cut, here = placeOf(s.cam, t), near = Math.min(whip(i) ? s.len - t - 0.5 / FPS : 9, whip(i - 1) ? t + 0.5 / FPS : 9, here.to - t - 0.5 / FPS, t - here.from + 0.5 / FPS) * FPS; // frames to the change of place
    door.uniforms.uK.value = s.gate ? soft((u - (s.gate.from ?? 0.08)) / 0.25) : 0;
    if (door.uniforms.uK.value > 0 || k > 0) {
      const inside = door.uniforms.uK.value;
      door.uniforms.uK.value = 0;
      drawShot(gl, shots[i + 1], t - s.len);
      hold(gl);
      door.uniforms.uK.value = inside;
    }
    drawShot(gl, s, t);
gl.autoClear = false;
    if (k > 0) {
      over.material = veil;
      veil.uniforms.uK.value = k;
      gl.render(overScene, cam);
    }
    if (near < SMEAR && !U.uHoles.value) {
      hold(gl);
      over.material = smear;
      smear.uniforms.uW.value = 0.52 * soft(1.15 - near / SMEAR);
      gl.render(overScene, cam);
    }
    gl.autoClear = true;
  };
  /** captions of one shot: [words, from, to] in seconds of the shot */
  const say = (shot: number, words: [string, number, number][]): Caption[] =>
    words.map(([t, a, b]) => ({ t, f0: Math.round((starts[shot] + a) * FPS), f1: Math.round((starts[shot] + b) * FPS) }));
  return { init, draw, drawShot, lensOf, say, starts, frames, joins: shots.slice(0, -1).map(flight) };
};
