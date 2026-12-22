// Toraja · THE ACTING: every pose is a pure function of the frame (30 fps frames; 60 fps renders pass half frames).
// Units: D (head widths) in the characters' group, which stands on the valley floor (y = 0; x and z as the world, ÷ D_SCALE).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk } from "../../kit/character/motion";
import { m2D } from "./layout";
import { CAST, type CastMember } from "./cast";

/** offset in the character's own frame (right, up, front) → group space, around the origin */
export const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
/** world metres (x, z) → group D */
export const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
export const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);

// ---------- a resting stance: weight on one leg, the free foot open and a little forward (from examples/pirate_ship) ----------
export type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"];
  /** hands relative to the hips (right, up, front) … */ handR: V3; handL: V3;
  /** … or absolute (group space, D) */ handRAt?: V3; handLAt?: V3;
  elbowR?: V3; elbowL?: V3; face: Face; hipsY?: number; /** D: standing on something (a crate, the boardwalk) */ floor?: number };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, fl = o.floor ?? 0, c = local([o.at[0], (o.hipsY ?? 1.21) + fl, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034 + fl, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** the face with the mouth of the word being said (one mouth shape per syllable) */
export const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words); return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base; };

// ---------- the cast line-up (step 4 check): everyone standing on the road in front of the shops ----------
const REST: Pick<Stance, "handR" | "handL"> = { handR: [0.5, 0.3, 0.12], handL: [-0.5, 0.3, 0.12] };
/** step 4 check: the whole cast in a row on the yard */
export const LINEUP: { m: CastMember; pose: Pose3 }[] = CAST.map((m, i) => ({ m, pose: stance({ at: D2([-6.05 + i * 1.1, 3]), turn: 0, weight: i % 2 ? 1 : -1, ...REST, face: m.face }) }));
