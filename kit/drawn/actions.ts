// KIT · DRAWN ACTIONS: small acts with everything that belongs to them, timed on the reference frame by frame: things stuffed into the shirt (and taken
// out again), a bite and the chewing after it, noodles from a cup, a drink with its gulps. An act gives the key poses (the body moves with the springs of
// perform) and lays the fine work over the pose: the hand ends exactly on the mouth, the jaw goes round, the cheeks fill, the belly swells load by load.
//   const loot = stuff({ t: 0.5, side: -1, n: 3 }), actor = acted(CAST.tunneler, { seed: 5, keys: [...] }, loot);
//   build: … loot.thing(pose, t) is where the bundle is; put it there with hold()
// Everything is a pure function of the time. Units: D and s. side: 1 = the character's right hand, on picture left when they face the lens.
import * as THREE from "three";
import type { MouthShape, Pose3, V3 } from "../character/skeleton";
import { clamp, mix, mix3, smooth } from "../character/motion";
import { DRAWN_DIM, headAt, type DrawnStyle } from "./build";
import { settle, swing, type Key, type Script } from "./perform";
import type { P2 } from "./pen";
import { LIPS } from "./speech";
import { M_PER_D, toD } from "./stage";

type Side = 1 | -1;
export interface Act {
  keys: Key[];
  /** s: the act is over */ end: number;
  over: (p: Pose3, t: number, camD: V3, st: DrawnStyle) => Pose3;
}
/** an actor of the toon player that plays these acts */
export const acted = (style: DrawnStyle, script: Script, ...acts: Act[]) => ({
  style,
  script: { ...script, keys: [...script.keys, ...acts.flatMap((a) => a.keys)] },
  fix: (p: Pose3, t: number, cam: V3) => acts.reduce((q, a) => a.over(q, t, toD(cam), style), p),
});
const HAND = (s: Side) => (s > 0 ? ("handR" as const) : ("handL" as const)),
  bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))),
  /** 0 → 1 at a, back at b, with a settle on both ends */
  away = (t: number, a: number, b: number, w = 16) => settle(t - a, w, 0.82) - settle(t - b, w * 0.78, 0.8);

/** puts a thing in a hand (D): it turns with the camera round its own upright axis, then rolls in the picture. at = from the hand to its origin (m, picture right and up) before the roll */
export const hold = (o: THREE.Object3D, handD: V3, cam: V3, at: P2 = [0, 0], roll = 0, near = 0.02) => {
  const p = new THREE.Vector3(...handD).multiplyScalar(M_PER_D),
    yaw = Math.atan2(cam[0] - p.x, cam[2] - p.z);
  o.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
  o.position.set(at[0], at[1], 0).applyQuaternion(o.quaternion).add(p);
  o.position.addScaledVector(new THREE.Vector3(...cam).sub(p).normalize(), near);
};

/** the top of the head (D) for a thing that lies on it, `up` D above the middle of the head; tilt = its roll in the picture */
export const onHead = (p: Pose3, st: DrawnStyle, cam: V3, up = 0.5) => {
  const h = headAt(p, st, toD(cam));
  return { p: h.at(0, -up * (p.head?.squash ?? 1), 0.05), tilt: -h.tilt };
};

// ---------- into the shirt ----------
/** Loads go from a pile into the shirt. Measured (30 fps): 6 f lean and reach, the bundle is in the hand, 4 f to the chest, 5 f there, down the collar,
 *  5 f in which the shirt swells past its new size and settles; 19 f a load. `full`: at the end the cheeks blow up and one more lands on the head.
 *  out: the other way round, each load goes from the collar to the pile and the shirt gets thinner. */
export const stuff = (o: { t: number; side: Side; n?: number; every?: number; reach?: V3; color?: string; full?: boolean; out?: boolean }) => {
  const { t: T, side: s, n = 3, every = 0.63, color = "#7fc08c", full = !o.out, out = false } = o,
    reach = o.reach ?? [s * 0.7, 0.74, -0.02],
    far = HAND(s),
    near = HAND(-s as Side),
    keys: Key[] = [],
    end = T + n * every,
    IN = out ? 0.14 : 0.47; // s after the start of a load: it is in (or comes out)
  for (let i = 0; i < n; i++) {
    const b = T + i * every;
    if (out)
      keys.push(
        { t: b, k: 1.4, [far]: [s * 0.1, 0.72, 0.42], lean: [0, 0.05], weight: 0, head: { turn: 0, tilt: 0 }, look: [0.1 * s, 0.8] },
        {
          t: b + 0.2,
          k: 1.3,
          [far]: reach,
          lean: [s * 0.13, 0.03],
          weight: s * 0.6,
          head: { turn: -s * 0.2, tilt: s * 0.05 },
          look: [-s * 0.7, 0.5],
        },
      );
    else
      keys.push(
        {
          t: b,
          k: 1.3,
          lean: [s * 0.2, 0.02],
          weight: s * 0.9,
          [far]: reach,
          [near]: [-s * 0.02, 0.42, 0.42],
          head: { turn: -s * 0.28, tilt: s * 0.05 },
          look: [-s * 0.75, 0.2],
        },
        {
          t: b + 0.2,
          k: 1.45,
          lean: [-s * 0.03, 0.04],
          weight: -s * 0.2,
          [far]: [s * 0.17, 0.58, 0.46],
          [near]: [-s * 0.12, 0.56, 0.46],
          head: { turn: 0, tilt: -s * 0.03 },
          look: [-s * 0.1, 0.7],
        },
        { t: b + 0.33, k: 1.7, calm: true, [far]: [s * 0.11, 0.76, 0.44], [near]: [-s * 0.09, 0.74, 0.44] },
        { t: b + 0.43, k: 1.9, calm: true, [far]: [s * 0.12, 0.36, 0.44], [near]: [-s * 0.1, 0.38, 0.44], lean: [0, 0.09] },
      );
  }
  if (full)
    keys.push(
      {
        t: end,
        k: 1.2,
        hip: 1.08,
        lean: [0, 0.02],
        weight: 0,
        feet: { width: 0.34, stagger: 0.02 },
        [far]: [s * 0.62, 0.3, 0.3],
        [near]: [-s * 0.62, 0.3, 0.3],
        head: { turn: 0, tilt: 0 },
        look: [0, 0],
        face: { eyes: "O", mouth: "gnash", brows: { ang: -0.12, height: 0.03 }, sweat: 0.7 },
      },
      { t: end + 0.3, k: 2.2, calm: true, hip: 0.94 }, // the last one lands
      { t: end + 0.5, k: 0.9, calm: true, hip: 1.05 },
      { t: end + 0.72, k: 1.2, calm: true, hip: 1.0, weight: s * 0.7, lean: [s * 0.05, 0] }, // the load is heavy: from one leg to the other
      { t: end + 1.02, k: 1.2, calm: true, hip: 1.04, weight: -s * 0.6, lean: [-s * 0.05, 0] },
      { t: end + 1.34, k: 1, calm: true, weight: 0, lean: [0, 0] },
    );
  const LAND = end + 0.34,
    count = (t: number) => clamp(Math.floor((t - T - IN) / every) + 1, 0, n),
    level = (t: number) => {
      let v = 0;
      for (let i = 0; i < n; i++) v += settle(t - T - i * every - IN, 17, 0.46) / n;
      return out ? 1 - v : v * (full ? 0.86 : 1) + (full ? 0.14 * settle(t - end - 0.1, 17, 0.4) : 0);
    };
  return {
    keys,
    end: full ? end + 0.7 : end,
    /** 0..1 how full the shirt is */ level,
    /** the bundle that is on its way: its middle (D) and how far it is down the collar (0..1); null = none */
    thing: (p: Pose3, t: number): { p: V3; sunk: number } | null => {
      const i = clamp(Math.floor((t - T) / every), 0, n - 1),
        a = t - T - i * every;
      if (t < T || (out ? a < IN || a > 0.47 : a < 0.2 || a > 0.53)) return null;
      return out
        ? { p: p[far], sunk: 1 - clamp((a - IN) / 0.07) }
        : { p: mix3(p[far], mix3(p[far], p[near], 0.5), smooth((a - 0.22) / 0.12)), sunk: smooth((a - 0.43) / 0.1) };
    },
    /** the one that lands on the head: D above it (0 = it lies there); null = not there yet */
    drop: (t: number): number | null => (full && t > LAND - 0.2 ? Math.max(0, 60 * (LAND - t) * Math.max(0, LAND - t)) : null),
    /** the moments a load goes in (or out), and the landing: for the sound */
    beats: {
      grab: Array.from({ length: n }, (_, i) => T + i * every + 0.2),
      in: Array.from({ length: n }, (_, i) => T + i * every + IN),
      land: LAND,
    },
    over: (p: Pose3, t: number): Pose3 => {
      const f = level(t),
        left = out ? n - count(t) : count(t),
        puff = full ? clamp(settle(t - end - 0.04, 19, 0.42), 0, 1.3) : 0,
        hit = full ? swing(t - LAND, 17, 0.35) : 0;
      if (f < 0.004 && !left && !puff) return p;
      return {
        ...p,
        fat: Math.max(0, f),
        loot: { n: left * 2, color },
        head: { ...p.head, dy: (p.head?.dy ?? 0) - 0.05 * hit, squash: (p.head?.squash ?? 1) * (1 - 0.09 * hit) },
        face: puff > 0.01 ? { ...p.face, cheeks: [0.85 * puff, puff] } : p.face,
      };
    },
  };
};

// ---------- to the mouth ----------
/** Bites: the hand brings the food, the mouth opens on the way and shuts on it, the head jerks back as the piece comes off; then the jaw goes round, one cheek
 *  full, less with every turn, a swallow. grip = from the hand to the edge that is bitten (D, picture right and up). from = where the hand waits (body frame).
 *  With several bites give a grip for each, the edge moves as the food gets smaller. dip: before every bite the hand goes down to a cup in the other hand (body frame), and what hangs from the sticks is slurped in. */
export const eat = (o: {
  t: number;
  side: Side;
  bites?: number;
  chews?: number;
  from: V3;
  grip?: P2 | P2[];
  dip?: V3;
  crumbs?: string;
  noodles?: string;
  rest?: number;
}) => {
  const { t: T, side: s, bites = 1, chews = 5, from, dip, noodles } = o,
    CHEW = 0.19,
    PRE = dip ? 0.62 : 0, // s: down to the cup and up again
    SLURP = noodles ? 0.38 : 0,
    every = PRE + 0.34 + SLURP + chews * CHEW + (o.rest ?? 0.28),
    hand = HAND(s),
    keys: Key[] = [],
    start = (i: number) => T + i * every + PRE,
    grip = (i: number) => (Array.isArray(o.grip?.[0]) ? (o.grip as P2[])[Math.min(i, o.grip.length - 1)] : ((o.grip as P2) ?? [0, 0.16])),
    open = (a: number) => clamp((a - 0.06) / 0.1) * (1 - clamp((a - 0.29) / 0.05));
  for (let i = 0; i < bites; i++) {
    const b = start(i);
    if (dip)
      keys.push(
        { t: b - PRE, k: 1.1, [hand]: dip, look: [-s * 0.1, 0.9], head: { tilt: 0.03 * s, turn: 0 } },
        { t: b - PRE + 0.26, k: 1.3, calm: true, [hand]: [dip[0], dip[1] - 0.05, dip[2]] },
      );
    keys.push(
      { t: b - 0.04, k: 1.2, [hand]: from, look: [-s * 0.2, 0.6], lean: [s * 0.03, 0.07], head: { tilt: 0.05 * s, turn: -0.06 * s } },
      {
        t: b + 0.32,
        k: 1.6,
        calm: true,
        lean: [-s * 0.03, -0.03],
        head: { tilt: -0.05 * s, turn: 0.03 * s },
        look: [0, 0],
        ...(dip && { [hand]: dip }),
      },
    );
  }
  const phase = (t: number) => {
    const i = clamp(Math.floor((t - T) / every), 0, bites - 1);
    return { i, a: t - start(i) };
  };
  return {
    keys,
    end: T + bites * every,
    /** how many bites are gone */
    eaten: (t: number) => Array.from({ length: bites }, (_, i) => t >= start(i) + 0.31).filter(Boolean).length,
    /** what hangs from the sticks: 0..1 of its length (dip only) */
    load: (t: number) => {
      const { a } = phase(t);
      return t < T || a < 0.04 || a > 0.3 + SLURP ? 0 : a < 0.3 ? smooth((a - 0.04) / 0.1) : 1 - (a - 0.3) / SLURP;
    },
    /** 0..1: the sticks are down in the cup */
    dipping: (t: number) => {
      const { a } = phase(t);
      return dip ? 1 - smooth((a + 0.06) / 0.2) + smooth((a - 0.42 - SLURP) / 0.2) : 0;
    },
    beats: {
      bite: Array.from({ length: bites }, (_, i) => start(i) + 0.31),
      chew: Array.from({ length: bites }, (_, i) => start(i) + 0.4 + SLURP),
      CHEW,
      chews,
    },
    over: (p: Pose3, t: number, camD: V3, st: DrawnStyle): Pose3 => {
      if (t < T || t > T + bites * every + (noodles ? 0.6 : 0.4)) return p;
      const { a } = phase(t),
        h = headAt(p, st, camD),
        w = away(t, start(phase(t).i) + 0.04, start(phase(t).i) + 0.36 + SLURP),
        [gx, gy] = grip(phase(t).i),
        target = h.at(h.mouth[0] - gx, h.mouth[1] + gy, 0.28),
        c0 = 0.38 + SLURP,
        c = (a - c0) / CHEW,
        on = c > 0 && c < chews,
        left = on ? 1 - 0.65 * (c / chews) : 0,
        turn = Math.sin(Math.PI * c),
        slurp = noodles && a > 0.3 && a < c0,
        gulp = bump(a, c0 + chews * CHEW, c0 + chews * CHEW + 0.24),
        k = open(a);
      const wide: MouthShape = { ...LIPS.A, w: 0.15 + 0.07 * k, h: 0.02 + 0.17 * k };
      const face =
        k > 0.05
          ? { ...p.face, mouth: "talk" as const, talk: wide }
          : slurp
            ? { ...p.face, mouth: "talk" as const, talk: LIPS.U, bits: { color: noodles, n: 3, long: true } }
            : on
              ? {
                  ...p.face,
                  mouth: "talk" as const,
                  talk: { w: 0.1 + 0.025 * Math.abs(turn), h: 0 },
                  mouthX: 0.024 * turn,
                  mouthY: 0.012 * Math.cos(2 * Math.PI * c),
                  mouthTilt: 0.16 * turn,
                  bits: o.crumbs && c < chews - 1 ? { color: o.crumbs, n: 6 } : undefined,
                }
              : gulp > 0
                ? { ...p.face, mouth: "talk" as const, talk: LIPS.M }
                : noodles && a > c0
                  ? { ...p.face, bits: { color: noodles, n: 2, long: true } } // one stays on the lip while they talk
                  : p.face;
      const full = clamp((a - 0.31) / 0.06) * left,
        side: [number, number] = [full * (0.42 + 0.3 * turn), full * (0.42 - 0.3 * turn)];
      return {
        ...p,
        [hand]: mix3(p[hand], target, clamp(w, 0, 1.03)),
        face: on ? { ...face, cheeks: side } : face,
        head: {
          ...p.head,
          dy: (p.head?.dy ?? 0) - 0.028 * bump(a, 0.18, 0.36) - (on ? 0.012 * Math.abs(turn) : 0) - 0.034 * gulp,
          dx: (p.head?.dx ?? 0) + (on ? 0.006 * turn : 0),
        },
      };
    },
  };
};

/** A drink: the cup dips, comes up in 6 f and touches the lip; the head goes back and the cup with it, more with every gulp (cheeks fill and empty, the head
 *  bobs), down again, "aah" with the shoulders falling, and the back of the other hand wipes the foam off. cup = radius and height (D); the hand holds it by the
 *  outer side at half height. roll(t) is its tilt in the picture, for hold(). */
export const drink = (o: { t: number; side: Side; gulps?: number; cup: { r: number; h: number }; foam?: string; wipe?: boolean }) => {
  const { t: T, side: s, gulps = 3, cup, foam, wipe = !!o.foam } = o,
    G = 0.27,
    up = T + 0.3,
    done = up + gulps * G + 0.05,
    hand = HAND(s),
    other = HAND(-s as Side),
    end = done + (wipe ? 1.15 : 0.7),
    // on picture left (s = 1) the cup tips to the right: clockwise
    tip = (t: number) => clamp(away(t, T + 0.08, done, 15), 0, 1.05) * (0.3 + 1.0 * smooth((t - up) / (gulps * G))),
    roll = (t: number) => -s * tip(t),
    WIPE = done + 0.62;
  return {
    keys: [
      { t: T, k: 1.2, lean: [s * 0.02, 0.05], look: [-s * 0.3, 0.7] },
      { t: T + 0.22, k: 0.9, calm: true, lean: [-s * 0.03, -0.13], bend: [0, 0.04], look: [0, -0.4] },
      { t: done, k: 0.9, lean: [0, 0.03], bend: [0, 0], look: [0, 0] },
      ...(wipe ? [{ t: WIPE + 0.42, lean: [0, 0.02] } as Key] : []),
    ] as Key[],
    end,
    roll,
    /** from the hand to the middle of the cup's foot (m, picture right and up): for hold() */
    at: [s * cup.r * M_PER_D, -0.5 * cup.h * M_PER_D] as P2,
    beats: { gulp: Array.from({ length: gulps }, (_, i) => up + (i + 0.4) * G), aah: done + 0.16, wipe: WIPE },
    over: (p: Pose3, t: number, camD: V3, st: DrawnStyle): Pose3 => {
      if (t < T || t > end + 0.4) return p;
      const w = clamp(away(t, T + 0.08, done, 15), 0, 1.03),
        g = (t - up) / G,
        on = g > 0 && g < gulps,
        r = roll(t),
        // the lip of the cup that touches the mouth, from the hand, rolled with the cup
        lip: P2 = [s * 2 * cup.r, 0.5 * cup.h],
        x = lip[0] * Math.cos(r) - lip[1] * Math.sin(r),
        y = lip[0] * Math.sin(r) + lip[1] * Math.cos(r),
        back = {
          ...p,
          head: {
            ...p.head,
            faceY: (p.head?.faceY ?? 0) - 0.055 * w,
            hatTilt: (p.head?.hatTilt ?? 0) - s * 0.02 * w,
            tilt: (p.head?.tilt ?? 0) - s * 0.07 * w,
          },
        },
        h = headAt(back, st, camD),
        target = h.at(h.mouth[0] - x + s * 0.015, h.mouth[1] + y + 0.005, 0.3),
        swallow = on ? Math.sin(Math.PI * (g % 1)) : 0,
        aah = bump(t, done + 0.1, done + 0.62),
        wq = (t - WIPE) / 0.36,
        rub = wipe ? clamp(away(t, WIPE - 0.12, WIPE + 0.34, 15), 0, 1) : 0,
        wet = foam && t > up + G && t < WIPE + 0.2;
      let face = p.face;
      if (t > T + 0.12 && t <= done) face = { ...face, eyes: t > up ? "line" : face.eyes, mouth: "talk", talk: { ...LIPS.O, h: 0.05 + 0.05 * w } };
      if (aah > 0) face = { ...face, eyes: "arc", mouth: "talk", talk: { ...LIPS.a, w: 0.15 + 0.05 * aah, h: 0.02 + 0.11 * aah } };
      if (wet) face = { ...face, bits: { color: foam, n: 9 } };
      if (swallow) face = { ...face, cheeks: [0.34 * (1 - (g % 1)), 0.34 * (1 - (g % 1))] };
      const out: Pose3 = {
        ...back,
        [hand]: mix3(p[hand], target, w),
        hips: [p.hips[0], p.hips[1] - 0.03 * aah, p.hips[2]],
        head: { ...back.head, dy: (p.head?.dy ?? 0) + 0.022 * swallow - 0.03 * aah },
        face,
      };
      if (rub > 0) out[other] = mix3(p[other], h.at(h.mouth[0] - s * mix(-0.2, 0.2, clamp(wq)), h.mouth[1] + 0.03, 0.2), rub);
      return out;
    },
  };
};

/** how somebody sits. All in D */
export interface Sit {
  /** 0..1, from standing to sitting */
  k?: number;
  /** the top of the seat under the middle of the body: the body is put there. Without it the body stays where the keys put it */
  on?: V3;
  /** how much lower the knee is than the hip */
  drop?: number;
  /** how far the knees point outwards (rad) */
  spread?: number;
  /** how far each foot is pulled back under the knee, right and left: 0 hangs straight down, 0.2 rests on the rung of a stool */
  tuck?: [number, number];
  /** height of the floor or of whatever the feet can stand on */
  floor?: number;
}
/** how high the hem of the shirt is over the seat */
const HEM = 0.05,
  /** of the ankle over the sole, as in perform.ts */
  ANKLE = 0.034;
/** a pose, sitting: the thighs lie on the seat and point forwards, the knees are past its front edge, the shins go down from there. The front edge has to be less than 0.5 D from the middle of
 * the body, or the shins run through the seat */
export const seated = (p: Pose3, o: Sit = {}): Pose3 => {
  const k = o.k ?? 1;
  if (k <= 0) return p;
  const D = DRAWN_DIM,
    move = o.on ? ([0, 1, 2].map((i) => (o.on![i] + (i === 1 ? HEM : 0) - p.hips[i]) * k) as V3) : ([0, 0, 0] as V3),
    by = (q: V3): V3 => [q[0] + move[0], q[1] + move[1], q[2] + move[2]],
    hips = by(p.hips),
    drop = o.drop ?? 0.06,
    leg = (s: 1 | -1, f: Pose3["footR"]) => {
      const a = p.turn - s * (o.spread ?? 0.3),
        back = o.tuck?.[s === 1 ? 0 : 1] ?? 0,
        out = Math.sqrt(D.thigh ** 2 - drop ** 2) - back,
        low = (o.floor ?? 0) + ANKLE,
        y = Math.max(low, hips[1] + D.hipS - drop - Math.sqrt(D.shin ** 2 - back ** 2)),
        hang = clamp((y - low) / 0.1) * (back ? 0 : 1),
        to: V3 = [hips[0] - Math.cos(p.turn) * s * D.hipX + Math.sin(a) * out, y, hips[2] + Math.sin(p.turn) * s * D.hipX + Math.cos(a) * out];
      return { foot: { heading: mix(f.heading, a, k), toe: mix(f.toe ?? 0, 0.45 * hang, k), p: mix3(f.p, to, k) }, pole: [Math.sin(a), mix(0, 1.2, k), Math.cos(a)] as V3 };
    },
    R = leg(1, p.footR),
    L = leg(-1, p.footL);
  return { ...p, hips, handR: by(p.handR), handL: by(p.handL), footR: R.foot, footL: L.foot, kneePoleR: R.pole, kneePoleL: L.pole, sit: k };
};
/** an actor who sits all the time */
export const sit = (o: Sit = {}): Act => ({ keys: [], end: 0, over: (p) => seated(p, o) });
