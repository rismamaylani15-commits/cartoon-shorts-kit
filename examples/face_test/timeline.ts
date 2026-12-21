// Facial test scene · THE TIMELINE: nine 2–3 s segments, one per item of the facial test list, all driven by kit/face.
// Pure functions of the frame (30 fps): any frame renders on its own and the numbers can be checked without a browser.
import type { Pose3 } from "../../kit/character/skeleton";
import { breathing } from "../../kit/character/motion";
import { bouncyHead } from "../../kit/headball/headball";
import { faceRigAt, type FaceActing } from "../../kit/face/acting";
import { smooth01 } from "../../kit/face/rig";
import { stance } from "../pirate_ship/acting";
import { CAPTAIN } from "../pirate_ship/cast";

export const FPS = 30, FRAMES = 600, WIDTH = 1080, HEIGHT = 1920;
export type Dist = "close" | "medium" | "wide";
export const SEGMENTS: { f0: number; label: string; dist: Dist }[] = [
  { f0: 0, label: "1 · natural blinking", dist: "medium" },
  { f0: 60, label: "2 · looking left and right", dist: "close" },
  { f0: 120, label: "3 · looking up and down", dist: "close" },
  { f0: 180, label: "4 · smiling", dist: "close" },
  { f0: 240, label: "5 · frowning", dist: "close" },
  { f0: 300, label: "6 · surprise", dist: "medium" },
  { f0: 360, label: "7 · talking", dist: "close" },
  { f0: 450, label: "8 · head turning", dist: "medium" },
  { f0: 510, label: "9 · combined expressions", dist: "close" },
  { f0: 560, label: "9 · combined expressions", dist: "wide" },
];
export const segmentAt = (f: number) => [...SEGMENTS].reverse().find((s) => f >= s.f0)!;

const W = (t: string, f0: number, f1: number) => ({ t, f0, f1 });
export const WORDS = [W("Ahoy!", 364, 374), W("I", 377, 380), W("found", 381, 389), W("the", 390, 393), W("old", 394, 401), W("map,", 402, 411), W("mate.", 414, 424),
  W("Hmm...", 518, 530), W("are", 540, 544), W("you", 545, 549), W("sure?", 550, 562)];

/** head yaw (rad): a turn to one side, across to the other, and back (segment 8) */
const key = (f: number, a: number, b: number, f0: number, f1: number) => a + (b - a) * smooth01((f - f0) / (f1 - f0));
export const headYaw = (f: number) => f < 450 ? 0 : f < 475 ? key(f, 0, 0.75, 452, 466) : f < 495 ? key(f, 0.75, -0.75, 476, 492) : key(f, -0.75, 0, 497, 509);

export const ACTING: FaceActing = {
  seed: 11, words: WORDS, headYaw, blinkEvery: 95,
  expr: [{ f: 0, expr: "neutral" }, { f: 182, expr: "happy" }, { f: 212, expr: "laughing" }, { f: 242, expr: "sad" }, { f: 270, expr: "angry" },
    { f: 300, expr: "neutral", ease: 4 }, { f: 304, expr: "surprised", ease: 4 }, { f: 332, expr: "scared" }, { f: 360, expr: "happy", w: 0.6 },
    { f: 450, expr: "neutral" }, { f: 512, expr: "confused" }, { f: 532, expr: "suspicious" }, { f: 552, expr: "disgusted" }, { f: 568, expr: "thinking" }, { f: 585, expr: "exhausted" }],
  look: [{ f: 0, x: 0, y: 0 }, { f: 64, x: -1, y: 0 }, { f: 84, x: 1, y: 0 }, { f: 104, x: 0, y: 0 }, { f: 124, x: 0, y: -1 }, { f: 142, x: 0, y: 1 }, { f: 160, x: 0, y: 0 },
    { f: 512, x: 0.35, y: -0.3 }, { f: 540, x: 0, y: 0 }, { f: 568, x: 0.5, y: -0.5 }, { f: 588, x: 0, y: 0.2 }],
};

/** the captain of the pirate example, standing, his face driven entirely by the rig */
export function testPose(f: number): Pose3 {
  const face = { ...CAPTAIN.face, rig: faceRigAt(f, ACTING) };
  return stance({ at: [0, 0], turn: 0, weight: 1, open: 0.1, head: { turn: headYaw(f), tilt: 0.04 * Math.sin(f / 40), hatY: 0.1 },   // hat pushed back a little so the brows show
    handR: [0.55, 0.4, 0.15], handL: [-0.52, 0.38, 0.12], face });
}
export const POSE = bouncyHead(breathing(testPose, 0), FRAMES, WORDS);
