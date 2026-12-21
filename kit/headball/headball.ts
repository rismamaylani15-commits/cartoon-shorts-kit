// headball · a bouncy head: the head itself springs like a ball when the character blinks, turns, steps, talks or jumps
// (bouncyHead below). The spring is the same one that could drive a ball riding above the head. Pure and deterministic: the ball at frame f comes from integrating a damped spring from frame 0
// with impulses read off the poses themselves, so any frame renders on its own and always gives the same ball. No randomness.
// Units: D (head widths) and seconds; the ball lives in head-local space: `up` along the head axis, `side` across it (screen right).
import type { Pose3 } from "../character/skeleton";
import { syllables, type Word } from "../character/motion";

export interface HeadBallParams {
  bounceAmplitude: number;  // multiplies every impulse (1 = standard)
  springStiffness: number;  // pull back to rest, 1/s²
  damping: number;          // 1/s; below 2·sqrt(stiffness) the ball overshoots a little before it settles
  blinkImpulse: number;     // D/s upwards on each blink
  walkImpulse: number;      // D/s upwards on each footfall (×runBoost when running)
  speechImpulse: number;    // D/s upwards on each syllable onset, scaled by how wide the mouth opens
  turnLag: number;          // how far the ball lags behind the head's angular acceleration
  landingImpulse: number;   // D/s on landing after a jump (and a lag downwards on take-off)
  runBoost: number;         // impulse factor when the hips move faster than runSpeed
  runSpeed: number;         // D per frame
  rest: number;             // D, ball centre above the top of the head
  radius: number;           // D
  gap: number;              // D, the closest the ball's bottom may come to the head top
  maxUp: number;            // D, highest offset above rest
  maxSide: number;          // D, widest offset sideways
}
export const HEAD_BALL_DEFAULTS: HeadBallParams = {
  bounceAmplitude: 1, springStiffness: 190, damping: 9.5, blinkImpulse: 0.55, walkImpulse: 0.42, speechImpulse: 0.3, turnLag: 0.9,
  landingImpulse: 1.1, runBoost: 1.8, runSpeed: 0.09, rest: 0.26, radius: 0.1, gap: 0.035, maxUp: 0.4, maxSide: 0.22,
};

/** What the ball reads from one pose. */
export interface HeadBallSignals { blink: number; yaw: number; footY: [number, number]; mouth: number; hips: [number, number, number]; syl?: number }   // syl: index of the syllable being said (from word timing), when known
export function signalsOf(p: Pose3, f = 0, words?: Word[]): HeadBallSignals {
  const talking = p.face?.mouth === "talk", rig = p.face?.rig;
  // a rigged face (kit/face) blinks with its lids and talks with its jaw: read those (jaw 0.75 ≈ the talking mouth's widest 0.17 D)
  const blink = Math.max(p.face?.blink ?? 0, rig ? (rig.eyeL_upper + rig.eyeR_upper) / 2 : 0), mouth = rig ? rig.jaw * 0.22 : talking ? p.face?.talk?.h ?? 0 : 0;
  return { blink, yaw: p.turn + (p.head?.turn ?? 0), footY: [p.footR.p[1], p.footL.p[1]], mouth, hips: p.hips,
    syl: words ? syllableIndex(f, words) : undefined };
}
/** Running count of syllable onsets up to frame f (same split as the kit's talking mouth: talk() in motion.ts); −1 before the first word. */
export function syllableIndex(f: number, words: Word[]): number {
  let n = -1;
  for (const w of words) { if (f < w.f0) break; const k = syllables(w.t).length; n += Math.min(k, Math.floor(((Math.min(f, w.f1 - 1) - w.f0) * k) / (w.f1 - w.f0)) + 1); }
  return n;
}

export type HeadBallEvent = "blink" | "step" | "syllable" | "takeoff" | "land" | "bump";
export interface HeadBallFrame { up: number; side: number; rot: number; squash: number; events: HeadBallEvent[] }

const FPS = 30, SUB = 4, GROUND = 0.012, SYL_OPEN = 0.05;   // GROUND: D above the lowest foot of the run (planted ankles are not at 0)

/** Integrates the ball over a whole run of signals (index = frame). */
export function simulateHeadBall(sig: HeadBallSignals[], o: Partial<HeadBallParams> = {}): HeadBallFrame[] {
  const P = { ...HEAD_BALL_DEFAULTS, ...o }, A = P.bounceAmplitude, dt = 1 / FPS / SUB;
  const minUp = -(P.rest - P.radius - P.gap); // lower than this and the ball's bottom would come within `gap` of the head
  let up = 0, vUp = 0, side = 0, vSide = 0, rot = 0, vRot = 0, blinks = 0;
  const floor = Math.min(...sig.flatMap((s) => s.footY));
  const out: HeadBallFrame[] = [];
  for (let f = 0; f < sig.length; f++) {
    const s = sig[f], a = sig[f - 1] ?? s, b = sig[f - 2] ?? a, ev: HeadBallEvent[] = [];
    // --- events (edges, never levels: holding a pose adds nothing, so the ball does not buzz)
    if (s.blink >= 0.5 && a.blink < 0.5) { ev.push("blink"); vUp += P.blinkImpulse * A; vRot += (blinks++ % 2 ? -1 : 1) * 2.2 * P.blinkImpulse * A; }
    const speed = Math.hypot(s.hips[0] - a.hips[0], s.hips[2] - a.hips[2]), run = speed > P.runSpeed ? P.runBoost : 1;
    const down = (y: number) => y <= floor + GROUND, air = (x: HeadBallSignals) => !down(x.footY[0]) && !down(x.footY[1]);
    if (air(s) && !air(a)) { ev.push("takeoff"); vUp -= 0.5 * P.landingImpulse * A; }
    else if (!air(s) && air(a)) { ev.push("land"); vUp += P.landingImpulse * A; }
    else for (const k of [0, 1] as const) if (down(s.footY[k]) && !down(a.footY[k])) {
      ev.push("step"); vUp += P.walkImpulse * run * A; vSide += (k ? -1 : 1) * 0.35 * P.walkImpulse * run * A;
    }
    const onset = s.syl !== undefined ? s.syl > (a.syl ?? -1) && f > 0 : s.mouth >= SYL_OPEN && s.mouth !== a.mouth;   // word timing when known; else a new open mouth shape
    if (onset) { ev.push("syllable"); vUp += P.speechImpulse * A * Math.min(1.6, Math.max(0.5, s.mouth / 0.12)); }
    // --- head turn: the ball lags against the head's angular acceleration (rad/frame² → D/s of sideways push)
    const acc = s.yaw - 2 * a.yaw + b.yaw;
    vSide -= P.turnLag * A * acc * FPS; vRot -= 3 * P.turnLag * A * acc * FPS;
    // --- spring back to rest, in sub-steps (semi-implicit Euler: stable and deterministic)
    for (let i = 0; i < SUB; i++) {
      vUp += (-P.springStiffness * up - P.damping * vUp) * dt; up += vUp * dt;
      vSide += (-P.springStiffness * side - P.damping * vSide) * dt; side += vSide * dt;
      vRot += (-P.springStiffness * 0.6 * rot - P.damping * vRot) * dt; rot += vRot * dt;
      if (up < minUp) { up = minUp; if (vUp < 0) { vUp = -0.35 * vUp; if (!ev.includes("bump")) ev.push("bump"); } } // never into the head: a soft rebound
      if (up > P.maxUp) { up = P.maxUp; vUp = Math.min(vUp, 0); }
      if (Math.abs(side) > P.maxSide) { side = Math.sign(side) * P.maxSide; vSide = 0; }
    }
    // squash and stretch: stretched along its path while fast, squashed as it presses down near the bottom
    const press = up < minUp + 0.02 && vUp <= 0 ? 0.82 : 1;
    const squash = Math.min(1.25, Math.max(0.78, (1 + Math.min(0.2, Math.abs(vUp) * 0.09)) * press));
    out.push({ up, side, rot: Math.max(-0.5, Math.min(0.5, rot)), squash, events: ev });
  }
  return out;
}

const tracks = new WeakMap<object, { key: string; t: HeadBallFrame[] }>();
/** The ball at frame f for a pose function (the whole track is computed once and cached per function). */
export function headBallAt(poseAt: (f: number) => Pose3, f: number, frames: number, o: Partial<HeadBallParams> = {}, words?: Word[]): HeadBallFrame {
  const key = JSON.stringify([frames, o]); let c = tracks.get(poseAt);
  if (!c || c.key !== key) { c = { key, t: simulateHeadBall(Array.from({ length: frames }, (_, i) => signalsOf(poseAt(i), i, words)), o) }; tracks.set(poseAt, c); }
  // between two frames (e.g. a 60 fps render of a 30 fps performance) the spring is interpolated; events belong to whole frames
  const t = c.t, x = Math.max(0, Math.min(t.length - 1, f)), i = Math.floor(x), j = Math.min(t.length - 1, i + 1), u = x - i, A = t[i], B = t[j];
  if (u === 0) return A;
  const m = (a: number, b: number) => a + (b - a) * u;
  return { up: m(A.up, B.up), side: m(A.side, B.side), rot: m(A.rot, B.rot), squash: m(A.squash, B.squash), events: [] };
}

/** Head-sized spring: the head may sink only a little into the collar and never leaves the body. */
export const HEAD_BOUNCE: Partial<HeadBallParams> = { rest: 0.1, radius: 0.04, gap: 0.02, maxUp: 0.12, maxSide: 0.08, bounceAmplitude: 1.2 };

/** Wraps a pose function: same body, but the head bounces (dy), squashes and stretches (squash) and wobbles and lags on turns (tilt). */
export function bouncyHead(poseAt: (f: number) => Pose3, frames: number, words?: Word[], o: Partial<HeadBallParams> = {}): (f: number) => Pose3 {
  const P = { ...HEAD_BOUNCE, ...o };
  return (f) => {
    const p = poseAt(f), b = headBallAt(poseAt, f, frames, P, words), h = p.head ?? {};
    return { ...p, head: { ...h, dy: (h.dy ?? 0) + b.up, tilt: (h.tilt ?? 0) + 0.35 * b.rot - 0.8 * b.side, squash: (h.squash ?? 1) * Math.min(1.08, Math.max(0.92, 1 + 0.5 * (b.squash - 1) + 1.6 * b.up)) } };   // stretched on the way up, squashed below rest (like a landing ball)
  };
}
