// perform tests: the movement has to obey the body, not only look nice.   npm run test:perform → PASS/FAIL per test, exits 1 on any failure
import { perform, settle, type Script } from "./perform";
import { DRAWN_DIM as M } from "./build";
import type { Pose3, V3 } from "../character/skeleton";

let fails = 0;
const test = (name: string, ok: boolean, info = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${info ? "  " + info : ""}`);
};
const S: Script = {
  seed: 3,
  keys: [
    { t: 0, at: [0, 0], turn: 0 },
    { t: 0.6, at: [3.6, 1], turn: 1.2 },
    { t: 3, handR: [0.5, 1.2, 0.3], lean: [0, -0.1] },
    { t: 4, at: [3.9, 1], turn: 0.2, handR: [0.4, 0, 0.2] },
    { t: 5, at: [-1, 1], turn: -1.5, run: true },
    { t: 8, hip: 0.8, handRAt: [-1.2, 0.5, 1.4] },
    { t: 9, hip: 1.17 },
  ],
  hits: [{ t: 10.2, dir: [1, 0] }],
  jumps: [{ t: 12, h: 0.4 }],
};
const N = 14 * 60,
  P = Array.from({ length: N }, (_, i) => perform(S, i / 60)),
  d3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// a foot moves only in the air (or rolling on its toe): on the ground its x and z do not change at all
let slide = 0;
for (let i = 1; i < N; i++)
  for (const k of ["footR", "footL"] as const) {
    const a = P[i - 1][k],
      b = P[i][k];
    if (b.p[1] < 0.0345 && a.p[1] < 0.0345 && !(b.toe || a.toe)) slide = Math.max(slide, Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]));
  }
test("planted feet never slide", slide < 1e-6, `max ${slide.toExponential(1)} D`);
const under = Math.min(...P.map((p) => Math.min(p.footR.p[1], p.footL.p[1])));
test("feet never go into the floor", under > 0.03, under.toFixed(3));
// at least one foot carries the body, except when jumping or running
test(
  "walking always has a foot on the ground",
  P.every((p, i) => {
    const t = i / 60;
    return (t > 4.9 && t < 7.2) || (t > 11.8 && t < 13) || Math.min(p.footR.p[1], p.footL.p[1]) < 0.17;
  }),
);
// legs are never longer than they are
const leg = (p: Pose3, sd: number) => {
  const f = sd > 0 ? p.footR.p : p.footL.p,
    h: V3 = [p.hips[0] - Math.cos(p.turn) * sd * M.hipX, p.hips[1] + M.hipS, p.hips[2] + Math.sin(p.turn) * sd * M.hipX];
  return d3(f, h);
};
const over = Math.max(...P.map((p) => Math.max(leg(p, 1), leg(p, -1))));
test("legs never stretch", over < M.thigh + M.shin + 0.13, `longest ${over.toFixed(3)} D of ${(M.thigh + M.shin).toFixed(2)}`);
// nothing teleports: hands, hips and head at human speeds (D per s; 1 D = 0.5 m)
const vmax = (g: (p: Pose3) => V3) => Math.max(...P.slice(1).map((p, i) => d3(g(p), g(P[i])) * 60));
const vh = vmax((p) => p.handR),
  vb = vmax((p) => p.hips);
test("no jumps between frames", vh < 24 && vb < 11, `hand ${vh.toFixed(1)} D/s, hips ${vb.toFixed(1)} D/s`);
// a big move starts the other way, passes its target, then rests on it
const up: Script = {
    idle: 0,
    keys: [
      { t: 0, at: [0, 0] },
      { t: 1, handR: [0.4, 1.1, 0.12] },
    ],
  },
  y = (t: number) => {
    const p = perform(up, t);
    return p.handR[1] - p.hips[1];
  },
  y0 = y(0.9),
  mn = Math.min(...Array.from({ length: 20 }, (_, i) => y(1 + i / 60))),
  mx = Math.max(...Array.from({ length: 90 }, (_, i) => y(1 + i / 60)));
test("anticipation: the hand goes down before it goes up", mn < y0 - 0.03, `${(mn - y0).toFixed(3)} D`);
test(
  "follow-through: it passes the target and comes back",
  mx > 1.12 && mx < 1.3 && Math.abs(y(3) - 1.1) < 0.01,
  `peak ${mx.toFixed(2)}, rest ${y(3).toFixed(3)}`,
);
// a hand that holds something stays on it, whatever the body does
const hold: Script = {
  keys: [
    { t: 0, at: [0, 0], handRAt: [-0.4, 1.3, 0.5] },
    { t: 1, hip: 0.95, lean: [0.1, 0.2] },
  ],
  hits: [{ t: 2, dir: [0, 1] }],
};
test(
  "a holding hand stays on its point",
  Array.from({ length: 180 }, (_, i) => d3(perform(hold, i / 60).handR, [-0.4, 1.3, 0.5])).every((e) => e < 1e-9),
);
test("pure: any order gives the same pose", JSON.stringify(perform(S, 3.3)) === JSON.stringify((perform(S, 9), perform(S, 1), perform(S, 3.3))));
test("the spring rests on its target", Math.abs(settle(3, 9, 0.7) - 1) < 1e-6 && settle(0, 9, 0.7) === 0);
process.exit(fails ? 1 : 0);
