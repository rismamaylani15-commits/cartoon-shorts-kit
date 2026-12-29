// KIT · DRAWN PERFORM: realistic movement for the drawn characters, as a pure function of the time.
// You give KEY POSES in seconds; the body does what a body does between them:
//   · every part is a damped spring (second order): it starts, passes the target a little, settles. Hips go first, chest, head and hands follow a moment later
//   · before a big move the body dips and pulls back a little (anticipation); the eyes and the head turn before the shoulders
//   · feet never slide: a foot is planted or it steps. A key somewhere else becomes real steps (heel, roll, toe-off), hips ride over the standing leg, arms swing against the legs
//   · hits push the body and it swings back; jumps are ballistic (crouch, flight at g, landing on bent knees)
//   · breathing, a slow shift of weight and blinks never stop; on every blink the head bounces a little, up and wide, and settles
// Same input, same pose: no state between frames. Units: D (0.5 m) and seconds.
import type { Face, Foot, Pose3, V3 } from "../character/skeleton";
import { blinkAt, clamp, faceChange, mix, mix3, smooth, swingFoot, type Word } from "../character/motion";
import { DRAWN_DIM } from "./build";
import { STYLE } from "../toon/look";
import { line, lips, stress } from "./speech";

type XZ = [number, number];
/** One key pose. What a key leaves out keeps the value of the key before. Body frame = [right, up, front] of the character, from the hips. */
export interface Key {
  t: number; // s: the moment the body STARTS to go there
  at?: XZ; // where it stands (world x, z). Far away = it walks there
  run?: boolean;
  stepT?: number; // run instead of walk; seconds per step
  turn?: number; // rad, 0 = faces +z
  hip?: number; // hip height (1.17 = standing, 0.85 = crouched, 0.6 = squatting)
  weight?: number; // −1..1: weight on the left / right leg
  feet?: { width?: number; stagger?: number; splay?: number }; // stance: half width, right foot in front (+), toes out
  lean?: XZ; // rad: [to the right, forward]
  bend?: XZ; // D: [to the right, forward] belly out or curled
  head?: { turn?: number; tilt?: number; dx?: number; dy?: number };
  handR?: V3;
  handL?: V3; // body frame
  handRAt?: V3 | null;
  handLAt?: V3 | null; // world: the hand holds or touches this point and stays on it (null = let go)
  elbowR?: V3;
  elbowL?: V3; // body frame: where the elbow points
  face?: Face;
  look?: XZ;
  k?: number; // speed of this move (1 = natural, 1.6 = snap, 0.6 = slow and heavy)
  calm?: boolean; // no anticipation (a small or tired move)
}
export interface Hit {
  t: number;
  dir?: XZ;
  k?: number;
} // a push along world (x, z): a blast, a slap, a recoil
export interface Jump {
  t: number;
  h?: number;
} // both feet leave the floor, h = height (D)
export interface Script {
  keys: Key[];
  hits?: Hit[];
  jumps?: Jump[];
  words?: Word[];
  fps?: number;
  seed?: number;
  /** size of breathing and swaying */ idle?: number;
  /** the small faces between two faces of the story never shut the lids halfway: for a moustache (lids, eyes and moustache run into one dark blot) or a mood that must not look sly */ awake?: boolean;
}

export const frame3 = (o: V3, g: number, r: number, u: number, f: number): V3 => [
  o[0] - Math.cos(g) * r + Math.sin(g) * f,
  o[1] + u,
  o[2] + Math.sin(g) * r + Math.cos(g) * f,
];
const dir3 = (g: number, v: V3): V3 => frame3([0, 0, 0], g, ...v);
/** answer of a damped spring to a step at 0: starts at rest, ends at 1, passes it by exp(−πζ/√(1−ζ²)) */
export const settle = (t: number, w: number, z: number) => {
  if (t <= 0) return 0;
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
};
/** answer to a push at 0: out and back, peak about 1 */
export const swing = (t: number, w: number, z: number) => (t <= 0 ? 0 : Math.exp(-z * w * t) * Math.sin(w * Math.sqrt(1 - z * z) * t) * 1.35);
const G = 19.6,
  ANKLE = 0.034,
  LEG = DRAWN_DIM.thigh + DRAWN_DIM.shin - 0.004;
const near = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)); // the short way round
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Full = Required<Omit<Key, "face" | "look" | "head" | "feet" | "run" | "stepT" | "handRAt" | "handLAt">> & {
  head: Required<NonNullable<Key["head"]>>;
  feet: Required<NonNullable<Key["feet"]>>;
  handRAt: V3 | null;
  handLAt: V3 | null;
  face: Face;
  look: XZ | undefined;
  run: boolean;
  stepT: number;
};
const BASE: Full = {
  t: -99,
  at: [0, 0],
  turn: 0,
  hip: 1.17,
  weight: 0.4,
  feet: { width: 0.24, stagger: 0.06, splay: 0.5 },
  lean: [0, 0.02],
  bend: [0, 0],
  head: { turn: 0, tilt: 0, dx: 0, dy: 0 },
  handR: [0.4, -0.06, 0.12],
  handL: [-0.4, -0.06, 0.12],
  handRAt: null,
  handLAt: null,
  elbowR: [1, -0.1, -0.5],
  elbowL: [-1, -0.1, -0.5],
  face: { eyes: "dot", mouth: "smile" },
  look: undefined,
  k: 1,
  calm: false,
  run: false,
  stepT: 0.36,
};
interface Step {
  side: 1 | -1;
  t0: number;
  t1: number;
  a: XZ;
  b: XZ;
  ha: number;
  hb: number;
  lift: number;
}
interface Plan {
  keys: Full[];
  steps: Step[];
  first: { R: [XZ, number]; L: [XZ, number] };
  walks: { t0: number; t1: number; n: number; T: number; from: XZ; to: XZ; run: boolean; first: 1 | -1; dir: number }[];
  blinks: number[];
  /** every new face, those of the keys and the small ones between them, with the way the head and the hands stand from then on */ faces: Beat[];
}

interface Beat { t: number; face: Face; tilt: number; dy: number; dx: number; hand: number }
/** Measured on the divers reference: nobody keeps one face for longer than 0.4 to 0.9 s. Between two faces of the story come small ones of the same mood: other eyes, a brow, a mouth that gives way.
 *  Each is a beat for the whole body: the eyes shut for two frames, the head sets itself a little lower or more tilted, hands and shoulders follow. */
const EYES: Partial<Record<Face["eyes"], Face["eyes"][]>> = { lid: ["lid", "dot", "lid"], dot: ["dot", "lid", "dot"], O: ["ring", "O", "O"], ring: ["O", "ring", "big"], big: ["ring", "big"], arc: ["arc", "dot", "arc"] };
const MOUTHS: Partial<Record<Face["mouth"], Face["mouth"][]>> = { smile: ["smirk", "smile", "smile"], smirk: ["smile", "smirk", "line"], line: ["line", "smirk", "lens"], lens: ["line", "lens", "frown"], frown: ["lens", "frown"], wavy: ["line", "wavy"], o: ["o", "line"], laugh: ["laugh", "grin", "smile"], grin: ["grin", "smile", "laugh"], gnash: ["gnash", "teeth", "wavy"], teeth: ["gnash", "teeth"] };
const beats = (K: Full[], seed: number, idle: number, awake = false): Beat[] => {
  const out: Beat[] = [], own = K.filter((k, i) => !i || k.face !== K[i - 1].face), live = STYLE.toy && idle > 0, amp = Math.min(1, idle * 1.4), stand = (n: number) => (live ? { tilt: amp * 0.11 * (hash(n + 0.2) - 0.5), dy: amp * (0.025 - 0.085 * hash(n + 0.4)), dx: amp * 0.05 * (hash(n + 0.6) - 0.5), hand: amp * (hash(n + 0.8) - 0.5) } : { tilt: 0, dy: 0, dx: 0, hand: 0 });
  own.forEach((k, i) => {
    out.push({ t: k.t, face: k.face, ...(i ? stand(seed * 31 + i) : { tilt: 0, dy: 0, dx: 0, hand: 0 }) });
    if (!live) return;
    const f = k.face, E = EYES[f.eyes]?.filter((e) => !awake || e !== "lid" || f.eyes === "lid"), M = MOUTHS[f.mouth]?.filter((m) => !awake || m !== "smirk" || f.mouth === "smirk"), last = own[i + 1]?.t ?? k.t + 30;
    if (!E || f.rig) return;
    let was = f;
    for (let t = Math.max(k.t, -2) + 0.45 + 0.4 * hash(seed * 7 + i), n = 1; t < last - 0.35; n++) {
      const h = (q: number) => hash(seed * 13.7 + i * 5.1 + n * 1.9 + q), back = n % 3 === 0; // every third time he falls back into the face of the story
      const at = Math.floor(h(0.1) * 6), eyes = E.map((_, j) => E[(at + j) % E.length]).find((e) => e !== was.eyes) ?? f.eyes, mouth = M && h(0.3) < 0.55 ? (M.map((_, j) => M[(at + j) % M.length]).find((m) => m !== was.mouth) ?? f.mouth) : was.mouth;
      was = back ? f : { ...f, eyes, mouth, brows: f.brows === null ? null : { ang: 0, height: 0, ...f.brows, lift: (f.brows?.lift ?? 0) + (h(0.7) < 0.4 ? 0.05 : 0) } };
      out.push({ t, face: was, ...stand(seed * 17 + i * 3 + n) });
      t += 0.4 + 0.36 * h(0.9);
    }
  });
  return out;
};

const footOf = (k: Full, side: 1 | -1): [XZ, number] => {
  const p = frame3([k.at[0], 0, k.at[1]], k.turn, side * k.feet.width, 0, side * k.feet.stagger);
  return [[p[0], p[2]], k.turn - side * k.feet.splay];
};
const plans = new WeakMap<Script, Plan>();
/** fills the keys and turns every change of place into footsteps */
const plan = (s: Script): Plan => {
  const old = plans.get(s);
  if (old) return old;
  const keys: Full[] = [];
  let p = BASE;
  for (const k of [...s.keys].sort((a, b) => a.t - b.t)) {
    const { head, feet, ...rest } = k;
    const n = {
      ...p,
      k: 1,
      calm: false,
      run: false,
      stepT: k.run ? 0.21 : 0.36,
      ...Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)),
      head: { ...p.head, ...head },
      feet: { ...p.feet, ...feet },
    } as Full;
    if (k.look === undefined && k.face) n.look = k.face.look;
    if (k.turn !== undefined) n.turn = near(p.turn, k.turn);
    keys.push(n);
    p = n;
  }
  const steps: Step[] = [],
    walks: Plan["walks"] = [],
    cur = { [1]: footOf(keys[0], 1), [-1]: footOf(keys[0], -1) } as Record<number, [XZ, number]>,
    first = { R: cur[1], L: cur[-1] };
  let free = -99;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i],
      q = keys[i - 1],
      d = Math.hypot(k.at[0] - q.at[0], k.at[1] - q.at[1]),
      t0 = Math.max(k.t, free);
    if (d > 0.5) {
      const n = Math.max(2, Math.round(d / (k.run ? 1.25 : 0.92)) + 1),
        T = k.stepT,
        dir = Math.atan2(k.at[0] - q.at[0], k.at[1] - q.at[1]),
        u: XZ = [(k.at[0] - q.at[0]) / d, (k.at[1] - q.at[1]) / d],
        back = (sd: 1 | -1) => (cur[sd][0][0] - q.at[0]) * u[0] + (cur[sd][0][1] - q.at[1]) * u[1],
        f1: 1 | -1 = back(1) <= back(-1) ? 1 : -1;
      const fwd = Math.cos(k.turn - dir) > 0.2 || Math.abs(Math.cos(k.turn - dir)) <= 0.2;
      const hd = fwd ? near(k.turn, dir) : k.turn;
      for (let j = 1; j <= n; j++) {
        const side = (j % 2 ? f1 : -f1) as 1 | -1,
          m = Math.min(j, n - 1) / (n - 1),
          end = j >= n - 1,
          c: XZ = [q.at[0] + u[0] * d * m, q.at[1] + u[1] * d * m],
          r = frame3([c[0], 0, c[1]], dir, side * 0.13, 0, 0),
          goal: [XZ, number] = end ? footOf(k, side) : [[r[0], r[2]], hd - side * 0.12];
        steps.push({
          side,
          t0: t0 + (j - 1) * T,
          t1: t0 + j * T * 1 - (k.run ? 0 : 0.06 * T),
          a: cur[side][0],
          b: goal[0],
          ha: cur[side][1],
          hb: near(cur[side][1], goal[1]),
          lift: k.run ? 0.5 : j === n ? 0.14 : 0.24,
        });
        cur[side] = [goal[0], near(cur[side][1], goal[1])];
      }
      walks.push({ t0, t1: t0 + n * T, n, T, from: q.at, to: k.at, run: k.run, first: f1, dir: hd });
      free = t0 + n * T;
    } else {
      const mv = ([1, -1] as const)
        .map((sd) => {
          const g = footOf(k, sd);
          return { sd, g, m: Math.hypot(g[0][0] - cur[sd][0][0], g[0][1] - cur[sd][0][1]) + 0.35 * Math.abs(near(cur[sd][1], g[1]) - cur[sd][1]) };
        })
        .filter((x) => x.m > 0.09)
        .sort((a, b) => b.m - a.m);
      let t = t0;
      for (const x of mv) {
        const T = clamp(0.17 + 0.16 * x.m, 0.18, 0.32) / Math.sqrt(k.k);
        steps.push({
          side: x.sd,
          t0: t,
          t1: t + T,
          a: cur[x.sd][0],
          b: x.g[0],
          ha: cur[x.sd][1],
          hb: near(cur[x.sd][1], x.g[1]),
          lift: 0.05 + 0.16 * x.m,
        });
        cur[x.sd] = [x.g[0], near(cur[x.sd][1], x.g[1])];
        t += T * 0.92;
      }
      if (mv.length) free = t;
    }
  }
  const blinks: number[] = [];
  const end = keys[keys.length - 1].t + 30;
  for (let t = keys[0].t + 0.8 + 1.6 * hash(s.seed ?? 1), i = 0; t < end; i++) {
    blinks.push(t);
    t += 1.7 + 2.9 * hash((s.seed ?? 1) * 17 + i);
  }
  if (s.words) {
    // a talking character blinks in the pauses, not in the middle of a word
    const f = s.fps ?? 30,
      { gaps, end: last } = line(s.words),
      from = s.words[0].f0 / f;
    for (let i = blinks.length - 1; i >= 0; i--) if (blinks[i] > from - 0.1 && blinks[i] < last / f) blinks.splice(i, 1);
    blinks.push(...gaps.map(([a]) => (a + 1) / f));
  }
  const faces = beats(keys, s.seed ?? 1, s.idle ?? 1, s.awake);
  if (STYLE.toy) for (let i = blinks.length - 1; i >= 0; i--) if (faces.some((b, j) => j && Math.abs(b.t - blinks[i]) < 0.42)) blinks.splice(i, 1); // a new face has its own blink
  const out = { keys, steps, first, walks, blinks, faces };
  plans.set(s, out);
  return out;
};

/** sum of the spring answers to every key: the value of one channel at time t */
const chan = (K: Full[], t: number, get: (k: Full) => number, w: number, z: number, late: number, ant = 0) => {
  let v = get(K[0]);
  for (let i = 1; i < K.length; i++) {
    const d = get(K[i]) - get(K[i - 1]);
    if (d === 0) continue;
    const k = K[i].k,
      a = t - K[i].t - late / k;
    if (a <= 0 && !ant) break;
    v += d * settle(a - (ant && !K[i].calm ? 0.09 / k : 0), w * k, z);
    if (ant && !K[i].calm && a > -0.02 && a < 0.26 / k) v -= d * ant * Math.sin(Math.PI * clamp((a + 0.02) / (0.28 / k))) ** 2;
  }
  return v;
};
/** how much big movement starts around t: the dip of the hips before it */
const effort = (K: Full[], t: number) => {
  let v = 0;
  for (let i = 1; i < K.length; i++) {
    const a = K[i],
      b = K[i - 1];
    if (a.calm) continue;
    const m =
        Math.hypot(a.handR[0] - b.handR[0], a.handR[1] - b.handR[1], a.handR[2] - b.handR[2]) +
        Math.hypot(a.handL[0] - b.handL[0], a.handL[1] - b.handL[1], a.handL[2] - b.handL[2]) +
        1.5 * Math.abs(a.hip - b.hip) +
        0.4 * Math.abs(a.turn - b.turn),
      q = (t - a.t + 0.03) / (0.32 / a.k);
    if (q > 0 && q < 1) v += Math.min(1, m * 0.6) * Math.sin(Math.PI * q) ** 2;
  }
  return v;
};

/** the toy look: hair, cords and hat brims are late. How far = what the head did in the last moments, on a soft spring (0.36 s back, 6 steps) */
export const perform = (s: Script, t: number): Pose3 => {
  const p = act(s, t);
  if (!STYLE.toy || (s.idle ?? 1) === 0) return p;
  let sw = 0, up = 0;
  const cs = Math.cos(p.turn), sn = Math.sin(p.turn); // one axis for all steps: a turn on the spot must not count as a move, however far from the origin
  const h = (q: Pose3) => q.hips[0] * cs - q.hips[2] * sn + 0.16 * q.turn + (q.head?.dx ?? 0) + 0.5 * ((q.head?.tilt ?? 0) + (q.lean?.[0] ?? 0)), W = [0.9, 0.75, 0.2, -0.3, -0.35, -0.15];
  let a = h(p);
  const wide = (q: Pose3) => ["O", "ring", "big"].includes(q.face.eyes), calm = !wide(act(s, t - 0.62)); // the fright is the moment, not the face: hair falls back while the eyes stay wide
  for (let i = 0; i < 6; i++) { const q = act(s, t - 0.06 * (i + 1)), b = h(q); sw += W[i] * (a - b); a = b; if (calm && wide(q)) up += [0.05, 0.25, 0.35, 0.2, 0.1, 0.05][i]; }
  return { ...p, head: { ...p.head, hair: [clamp(1.5 * sw, -0.32, 0.32) + 0.012 * Math.sin(2.3 * t + (s.seed ?? 1)), Math.min(1, up) * 0.55] } };
};
const act = (s: Script, t: number): Pose3 => {
  const { keys: K, steps, first, walks, blinks, faces } = plan(s),
    fps = s.fps ?? 30,
    idle = s.idle ?? 1,
    ph = (s.seed ?? 1) * 1.9,
    sn = (f: number, p: number) => Math.sin(2 * Math.PI * f * t + p + ph);
  // ---- feet: planted, or on their way
  const foot = (side: 1 | -1): Foot & { up: boolean } => {
    let p = side > 0 ? first.R : first.L;
    for (const q of steps) {
      if (q.side !== side) continue;
      if (t >= q.t1) {
        p = [q.b, q.hb];
        continue;
      }
      if (t > q.t0) return { ...swingFoot((t - q.t0) / (q.t1 - q.t0), q.a, q.b, q.ha, q.hb, q.lift), up: true };
      break;
    }
    return { p: [p[0][0], ANKLE, p[0][1]], heading: p[1], toe: 0, up: false };
  };
  let R = foot(1),
    L = foot(-1);
  // ---- where the body is: on a walk the hips go over the feet, otherwise a spring
  let at: XZ = K[0].at,
    pace = 0,
    env = 0,
    phase = 0,
    wdir = 0,
    run = 0;
  for (let i = 1; i < K.length; i++) {
    const a = K[i - 1].at,
      b = K[i].at;
    if (a === b || (a[0] === b[0] && a[1] === b[1])) continue;
    const w = walks.find((x) => x.to === b && x.from === a);
    let q: number;
    if (w) {
      const tau = clamp((t - w.t0) / w.T, 0, w.n),
        j = Math.floor(tau),
        knot = (m: number) => (m <= 0 ? 0 : m >= w.n ? w.n - 1 : m - 0.5),
        f = tau - j;
      const lin = mix(knot(j), knot(j + 1), f) / (w.n - 1);
      const e = clamp(tau) * clamp(w.n - tau);
      q = mix(smooth(lin), lin, clamp((w.n - 2) / 2));
      if (e > 0) {
        env = Math.max(env, clamp(e * 1.3));
        phase = Math.PI * tau * w.first;
        pace = tau;
        wdir = w.dir;
        run = w.run ? 1 : 0;
      }
    } else q = settle(t - K[i].t, 7.5 * K[i].k, 0.86);
    at = [at[0] + (b[0] - a[0]) * q, at[1] + (b[1] - a[1]) * q];
  }
  const bodyT = chan(K, t, (k) => k.turn, 9, 0.84, 0.07),
    turn = env > 0 ? mix(bodyT, near(bodyT, wdir), 0.85 * env) : bodyT;
  const wt = chan(K, t, (k) => k.weight, 5.5, 0.9, 0) + 0.12 * idle * (1 - env) * sn(0.13, 0),
    breath = sn(0.27, 1) * idle;
  let hip = chan(K, t, (k) => k.hip, 8.5, 0.72, 0.02, 0.0) - 0.075 * effort(K, t) * (1 - env) + 0.006 * breath,
    lx = chan(K, t, (k) => k.lean[0], 9, 0.72, 0.035, 0.12),
    lz = chan(K, t, (k) => k.lean[1], 9, 0.7, 0.035, 0.14) + 0.05 * effort(K, t);
  const bx = chan(K, t, (k) => k.bend[0], 8.5, 0.68, 0.05),
    bz = chan(K, t, (k) => k.bend[1], 8.5, 0.68, 0.05) + 0.008 * breath;
  let hTurn = chan(K, t, (k) => k.turn + k.head.turn, 11, 0.76, 0.0) - turn + 0.03 * idle * sn(0.17, 2),
    hTilt = chan(K, t, (k) => k.head.tilt, 10, 0.6, 0.06, 0.1) + 0.012 * idle * sn(0.21, 4),
    hdx = chan(K, t, (k) => k.head.dx, 10, 0.6, 0.06),
    hdy = chan(K, t, (k) => k.head.dy, 11, 0.55, 0.06, 0.1) + 0.007 * breath;
  if (STYLE.toy) { // measured: in a calm stretch only 1 frame in 10 is still; the head drifts 0.013 D either way in about 1 s, tilts with it and sinks a little when it breathes out
    const q = (1 - env) * Math.min(1, idle * 1.6);
    hdx += q * (0.009 * sn(0.43, 0.5) + 0.005 * sn(0.97, 3)); hdy += q * (0.007 * sn(0.61, 2) + 0.003 * sn(1.3, 1)); hTilt += q * (0.02 * sn(0.37, 1.1) + 0.009 * sn(0.83, 0.2)); lx += q * 0.012 * sn(0.29, 2.2);
  }
  if (env > 0) hTurn = mix(hTurn, clamp(hTurn, -0.5, 0.5), env);
  const hand = (key: "handR" | "handL"): V3 => [0, 1, 2].map((i) => chan(K, t, (k) => k[key][i], 11.5, 0.68, 0.075, 0.13)) as V3,
    hr = hand("handR"),
    hl = hand("handL");
  // a hand going up travels on an arc, out in front of the body, not through it
  // ---- walking: the trunk leans into it and twists, the arms swing against the legs
  const c = Math.cos(phase / 1),
    sw = env * (run ? 0.42 : 0.24),
    leg = Math.sin(Math.PI * (pace % 1));
  const front = (Math.floor(pace) % 2 ? -1 : 1) * (walks.find((w) => t >= w.t0 && t <= w.t1)?.first ?? 1) * -Math.cos(Math.PI * (pace % 1));
  void c;
  hr[2] -= sw * front;
  hl[2] += sw * front;
  hr[1] += sw * 0.35 * Math.abs(front) + run * env * 0.3;
  hl[1] += sw * 0.35 * Math.abs(front) + run * env * 0.3;
  hr[0] -= run * env * 0.05;
  hl[0] += run * env * 0.05;
  lz += env * (run ? 0.24 : 0.07);
  lx += env * 0.035 * (Math.floor(pace) % 2 ? 1 : -1) * leg;
  const twist = env * 0.13 * front;
  hTurn -= twist * 0.8;
  hdy -= env * 0.02 * Math.cos(2 * Math.PI * pace - 0.7);
  // ---- hits: the body is thrown and swings back, the head later and further, the arms fly
  let ox = 0,
    oz = 0,
    wx = 0,
    wz = 0;
  for (const h of s.hits ?? []) {
    const a = t - h.t,
      k = h.k ?? 1;
    if (a <= 0 || a > 2.5) continue;
    const d = h.dir ?? [0, 0];
    const b = swing(a, 9, 0.38) * k,
      q = swing(a - 0.05, 10, 0.3) * k,
      v = swing(a - 0.03, 7, 0.5) * k;
    wx += 0.2 * b * d[0];
    wz += 0.2 * b * d[1];
    ox += 0.09 * v * d[0];
    oz += 0.09 * v * d[1];
    hip -= 0.07 * Math.max(0, swing(a, 8, 0.6)) * k;
    hdx += 0.06 * q * d[0];
    hTilt += 0.07 * q * (d[0] || 0.5);
    hdy -= 0.03 * q;
    for (const [m, sd] of [
      [hr, 1],
      [hl, -1],
    ] as const) {
      m[1] += 0.22 * v;
      m[0] += sd * 0.13 * v;
    }
  }
  // ---- jumps: crouch, flight, landing
  let air = 0;
  for (const j of s.jumps ?? []) {
    const h = j.h ?? 0.35,
      T = 2 * Math.sqrt((2 * h) / G),
      a = t - j.t,
      pre = 0.13;
    if (a < -pre || a > T + 0.9) continue;
    if (a < 0) {
      hip -= 0.2 * Math.min(1, h * 2.4) * Math.sin((Math.PI * (a + pre)) / pre / 1.25);
    } else if (a < T) {
      air = (G / 2) * a * (T - a);
      const q = a / T;
      hip += -0.12 * Math.min(1, h * 2.4) * Math.sin(Math.PI * q);
      hr[1] += 0.32 * Math.sin(Math.PI * q) * Math.min(1, h * 2);
      hl[1] += 0.32 * Math.sin(Math.PI * q) * Math.min(1, h * 2);
    } else {
      const l = swing(a - T, 11, 0.45) * Math.min(1, h * 2.2);
      hip -= 0.24 * l;
      lz += 0.12 * l;
      hdy -= 0.05 * swing(a - T - 0.05, 12, 0.4);
      hr[1] -= 0.12 * l;
      hl[1] -= 0.12 * l;
    }
  }
  // ---- hips: over the feet, and never higher than the standing legs reach (that is what makes a walk bob)
  const side = 0.1 * wt * (1 - env),
    o = frame3([at[0], 0, at[1]], turn, side + env * 0.05 * (R.up ? -1 : L.up ? 1 : 0) * leg, 0, 0);
  const hx = o[0] + ox,
    hz = o[2] + oz;
  let top = hip;
  for (const [f, sd] of [
    [R, 1],
    [L, -1],
  ] as const) {
    const jx = hx - Math.cos(turn) * sd * DRAWN_DIM.hipX,
      jz = hz + Math.sin(turn) * sd * DRAWN_DIM.hipX,
      d = Math.hypot(f.p[0] - jx, f.p[2] - jz),
      reach = Math.sqrt(Math.max(0.05, LEG * LEG - d * d)) + ANKLE - DRAWN_DIM.hipS;
    if (!f.up) top = Math.min(top, reach + (env > 0 ? 0.03 : 0));
  }
  const hips: V3 = [hx, top + air, hz];
  // a foot that cannot reach any more rolls onto its toe (push-off); feet follow a jump
  const roll = (f: Foot & { up: boolean }, sd: 1 | -1): Foot => {
    let y = f.p[1] + air,
      toe = f.toe ?? 0;
    const jx = hx - Math.cos(turn) * sd * DRAWN_DIM.hipX,
      jz = hz + Math.sin(turn) * sd * DRAWN_DIM.hipX,
      d = Math.hypot(f.p[0] - jx, f.p[2] - jz),
      low = hips[1] + DRAWN_DIM.hipS - Math.sqrt(Math.max(0.02, LEG * LEG - d * d));
    if (low > y) {
      const lift = Math.min(0.13, low - y);
      y += lift;
      toe = Math.max(toe, Math.asin(clamp(lift / DRAWN_DIM.foot, 0, 0.95)));
    }
    if (air > 0) toe = Math.max(toe, 0.55 * Math.min(1, air * 6));
    return { p: [f.p[0], y, f.p[2]], heading: f.heading, toe };
  };
  const footR = roll(R, 1),
    footL = roll(L, -1);
  // ---- hands: free ones hang from the body, holding ones stay on their world point
  const chest = turn + twist,
    w3 = (v: V3): V3 => {
      const l = dir3(turn, [lx, 0, lz]);
      const p = frame3(hips, chest, v[0], v[1], v[2]),
        k = clamp((v[1] + 0.1) / 0.9) * 0.75;
      return [p[0] + (l[0] + wx) * k, p[1], p[2] + (l[2] + wz) * k];
    };
  const held = (key: "handRAt" | "handLAt", free: V3): V3 => {
    let w = 0,
      p: V3 | null = null;
    for (let i = 0; i < K.length; i++) {
      const a = K[i][key],
        b = i ? K[i - 1][key] : a;
      if (i === 0) {
        w = a ? 1 : 0;
        p = a;
        continue;
      }
      const q = settle(t - K[i].t - 0.04, 11 * K[i].k, 0.92);
      if (q <= 0) break;
      if (a && b) p = mix3(p ?? b, a, q);
      else if (a) {
        p = a;
        w = mix(w, 1, Math.min(1, q));
      } else if (b) w = mix(w, 0, Math.min(1, q));
    }
    return p && w > 0.002 ? mix3(free, p, Math.min(1, w)) : free;
  };
  const bw = dir3(turn, [bx, 0, bz]);
  // ---- face
  let face = K[0].face,
    hop = 0; // the small bounce of the head on every blink
  for (let i = 1; i < faces.length; i++) {
    const b = faces[i], a = faces[i - 1], d = t - b.t;
    if (d < 0) break;
    hop += swing(d - 0.075, 13, 0.42); // a new face comes inside a blink
    face = faceChange(face, b.face, (d * fps) / (STYLE.toy ? 7 : 9));
    // the head sets itself anew, a moment after the eyes; the hands come last
    const e = (1 - env) * settle(d - 0.06, 12, 0.55);
    hTilt += (b.tilt - a.tilt) * e; hdy += (b.dy - a.dy) * (1 - env) * settle(d - 0.24, 10, 0.6); // first it hops, then it lands in its new place
    hdx += (b.dx - a.dx) * e; lx += 0.5 * (b.tilt - a.tilt) * (1 - env) * settle(d - 0.1, 8, 0.7);
    const m = (b.hand - a.hand) * (1 - env) * settle(d - 0.13, 9, 0.5); hr[1] += 0.07 * m; hl[1] -= 0.06 * m; hr[0] += 0.03 * m; hl[0] += 0.03 * m;
  }
  let lk = K[0].look;
  for (let i = 1; i < K.length; i++) {
    const b = K[i].look;
    if (b === K[i - 1].look || t < K[i].t - 0.05) continue;
    const q = smooth((t - K[i].t + 0.05) / 0.09),
      a: XZ = lk ?? [0, 0],
      e: XZ = b ?? [0, 0];
    lk = [mix(a[0], e[0], q), mix(a[1], e[1], q)];
  }
  if (STYLE.toy) { // the eyes never rest on one point: a jump of two frames, then they hold 0.5 to 1.7 s
    let a = -((s.seed ?? 1) * 0.37) % 1.3, i = (s.seed ?? 1) * 7, was: XZ = [0, 0], now: XZ = [0, 0]; const rnd = (n: number) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); };
    while (a <= t) { was = now; now = rnd(i) < 0.4 ? [0, 0] : [0.34 * (rnd(i + 0.3) - 0.5) * 2, 0.22 * (rnd(i + 0.6) - 0.5) * 2]; i++; const hold = 0.5 + 1.2 * rnd(i + 0.1); if (a + hold > t) break; a += hold; }
    const q = Math.min(1, (t - a) * 15), e = lk ?? [0, 0], k = Math.min(1, idle); lk = [clamp(e[0] + k * mix(was[0], now[0], q), -1, 1), clamp(e[1] + k * mix(was[1], now[1], q), -1, 1)];
  }
  if (lk) face = { ...face, look: lk };
  const bl = blinkAt(
    Math.round(t * fps),
    blinks.map((b) => Math.round(b * fps)),
  );
  if (!["arc", "chevron", "line"].includes(face.eyes)) {
    if (bl) face = { ...face, blink: Math.max(face.blink ?? 0, bl) };
    for (const b of blinks) if (t > b && t < b + 0.8) hop += swing(t - b, 13, 0.42);
  }
  // measured on the pirate reference: 3 frames after the lids close the head is 0.05 to 0.14 D higher and a little wider, 8 frames later it is calm
  hop = Math.min(1, hop);
  hdy += 0.09 * hop;
  if (s.words) {
    const f = t * fps,
      say = lips(f + 1e-6, s.words),
      k = stress(f, s.words);
    if (say) face = { ...face, mouth: "talk", talk: say, mouthTilt: (face.mouthTilt ?? 0) + 0.05 * Math.sin(t * 3.1) };
    if (k) {
      // the word that carries the clause: a small nod, one brow, and the raised hand beats with it
      hdy -= 0.034 * k;
      hTilt += 0.03 * k;
      face = { ...face, brows: { ang: 0, height: 0.01, ...face.brows, lift: (face.brows?.lift ?? 0) + 0.045 * k } };
      for (const h of [hr, hl]) if (h[1] > 0.35) h[1] -= 0.075 * k;
    }
  }
  const e = (k: "elbowR" | "elbowL") => dir3(turn, [0, 1, 2].map((i) => chan(K, t, (q) => q[k][i], 11, 0.8, 0.07)) as V3),
    kp = (sd: number, f: Foot): V3 => [
      Math.sin(f.heading) * 0.55 + Math.sin(turn) * 0.7,
      0.1,
      Math.cos(f.heading) * 0.55 + Math.cos(turn) * 0.7 + 0 * sd,
    ];
  const lw = dir3(turn, [lx, 0, lz]);
  return {
    hips,
    turn: chest,
    lean: [lw[0] + wx, lw[2] + wz],
    bend: [bw[0], bw[2]],
    head: { turn: hTurn, tilt: hTilt, dx: hdx, dy: hdy, squash: 1 - 0.07 * hop },
    footR,
    footL,
    handR: held("handRAt", w3(hr)),
    handL: held("handLAt", w3(hl)),
    elbowPoleR: e("elbowR"),
    elbowPoleL: e("elbowL"),
    kneePoleR: kp(1, footR),
    kneePoleL: kp(-1, footL),
    face,
  };
};
/** the hand of a pose in metres: where a held thing goes. k = metres per D */
export const between = (a: V3, b: V3, q = 0.5): V3 => mix3(a, b, q);
