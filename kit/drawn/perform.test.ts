// perform tests: the movement has to obey the body, not only look nice.   npm run test:perform → PASS/FAIL per test, exits 1 on any failure
import { perform, settle, type Script } from "./perform";
import { DRAWN_DIM as M, headAt } from "./build";
import type { Pose3, V3 } from "../character/skeleton";
import { CAST } from "./cast";
import { acted, drink, eat, seated, stuff } from "./actions";
import { solvePose } from "../character/skeleton";
import * as THREE from "three";
import { line, lips, lipsOf, spread, stress } from "./speech";

import { STYLE } from "../toon/look";

STYLE.toy = process.env.TOY === "1"; // both looks: npm run test:perform runs this twice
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
// the head bounces on EVERY blink (a loose blink, and the one a new face comes in): up and wide within 5 frames, calm again within 0.6 s
{
  const O = { eyes: "O", mouth: "smile" } as Pose3["face"],
    still: Script = { seed: 5, keys: [{ t: 0, at: [0, 0], face: O }, { t: 6, face: { ...O, mouth: "o" } }, { t: 12, face: O }] },
    at = (f: number) => perform(still, f / 30),
    shut = Array.from({ length: 540 }, (_, f) => f).filter((f) => f > 1 && (at(f).face.blink ?? 0) >= 0.5 && (at(f - 1).face.blink ?? 0) < 0.5),
    span = (f: number, n: number) => Array.from({ length: n }, (_, i) => at(f + i).head!),
    up = shut.map((f) => Math.max(...span(f, 6).map((h) => h.dy!)) - at(f - 2).head!.dy!),
    wide = shut.map((f) => Math.min(...span(f, 6).map((h) => h.squash!))),
    calm = shut.filter((f) => !shut.some((g) => g > f && g < f + 20)).map((f) => Math.abs(at(f + 18).head!.squash! - 1));
  test("the head bounces on every blink", shut.length >= 5 && Math.min(...up) > 0.03 && Math.max(...wide) < 0.97, `${shut.length} blinks, up ${Math.min(...up).toFixed(3)} D or more`);
  test("the bounce is small and settles", Math.max(...up) < 0.11 && Math.min(...wide) > 0.88 && Math.max(...calm) < 0.01, `up to ${Math.max(...up).toFixed(3)} D`);
}
test("pure: any order gives the same pose", JSON.stringify(perform(S, 3.3)) === JSON.stringify((perform(S, 9), perform(S, 1), perform(S, 3.3))));
test("the spring rests on its target", Math.abs(settle(3, 9, 0.7) - 1) < 1e-6 && settle(0, 9, 0.7) === 0);

// ---------- speech ----------
const say = spread("Great. You broke into the wrong bank, buddy.", 0.5),
  L = line(say),
  gapsOf = L.beats.slice(1).map((b, i) => b.f - L.beats[i].f);
test(
  "every mouth drawing stays 2 frames or more",
  Math.min(...gapsOf) >= 2,
  `shortest ${Math.min(...gapsOf)}, mean ${(gapsOf.reduce((a, b) => a + b) / gapsOf.length).toFixed(1)} f`,
);
{
  let leap = 0;
  for (let f = say[0].f0; f < L.end; f++) leap = Math.max(leap, (lips(f, say)?.h ?? 0) - (lips(f - 1, say)?.h ?? 0));
  test("a mouth never springs open in one frame: there is a drawing in between", leap <= 0.0951, `largest step ${leap.toFixed(3)} D`);
}
test("m, b, p shut the lips, a word has one wide mouth", lipsOf("map").join("") === "MAM" && lipsOf("banana").filter((l) => l === "A").length === 1);
test("the mouth rests before, between and after the words", lips(3, say) === null && lips(L.end, say) === null && lips(say[0].f1 + 2, say)?.h === 0);
test("one word of each clause carries it", stress(say[0].f0 + 3, say) > 0.5 && L.strong.length === 3, L.strong.map((w) => w.t).join(" "));

// ---------- acts: seen from the lens straight ahead ----------
const CAM: V3 = [0, 1.1, 3],
  camD = CAM.map((v) => v * 2) as V3;
{
  const act = stuff({ t: 0.5, side: -1, n: 3 }),
    a = acted(CAST.tunneler, { seed: 5, keys: [{ t: 0, at: [0, 0] }] }, act),
    at = (t: number) => a.fix(perform(a.script, t), t, CAM);
  test(
    "a load goes down the collar only between both hands on the chest",
    act.beats.in.every((t) => {
      const p = at(t - 1 / 30);
      return d3(p.handR, p.handL) < 0.45 && Math.min(p.handR[2], p.handL[2]) > 0.3;
    }),
  );
  test(
    "the bundle is gone when the hands lie flat, and back for the next load",
    act.beats.in.every((t) => !act.thing(at(t + 0.08), t + 0.08)) && !!act.thing(at(act.beats.grab[1] + 0.05), act.beats.grab[1] + 0.05),
  );
  const rest = [0.45, ...act.beats.in.map((t) => t + 0.5)].map((t) => at(t).fat ?? 0);
  test(
    "the shirt gets fuller with every load",
    rest.every((v, i) => !i || v > rest[i - 1] + 0.15) && Math.abs(act.level(9) - 1) < 1e-3,
    rest.map((v) => v.toFixed(2)).join(" "),
  );
  const back = stuff({ t: 0, side: 1, n: 3, out: true });
  test("taken out again: the shirt is empty", back.level(0) === 1 && Math.abs(back.level(9)) < 1e-3);
}
{
  const grip: [number, number] = [0.11, 0.25],
    bite = eat({ t: 0.5, side: 1, bites: 2, from: [0.4, 0.9, 0.42], grip }),
    cup = { r: 0.11, h: 0.21 },
    sip = drink({ t: bite.end + 0.2, side: -1, cup }),
    a = acted(CAST.guard, { seed: 5, keys: [{ t: 0, at: [0, 0], handR: [0.4, 0.86, 0.42], handL: [-0.36, 0.42, 0.5] }] }, bite, sip),
    at = (t: number) => a.fix(perform(a.script, t), t, CAM),
    off = (t: number, hand: "handR" | "handL", gx: number, gy: number) => {
      const p = at(t),
        h = headAt(p, CAST.guard, camD);
      return d3(p[hand], h.at(h.mouth[0] - gx, h.mouth[1] + gy, 0.28));
    };
  const reach = bite.beats.bite.map((t) => off(t, "handR", ...grip));
  test("the food is at the mouth when it is bitten", Math.max(...reach) < 0.06, reach.map((v) => v.toFixed(3)).join(" "));
  test(
    "the mouth is open before the bite, shut on it, and the piece is gone",
    bite.beats.bite.every(
      (t, i) =>
        at(t - 0.06).face.talk!.h > 0.12 && (at(t + 0.06).face.talk?.h ?? 0) < 0.06 && bite.eaten(t - 0.02) === i && bite.eaten(t + 0.02) === i + 1,
    ),
  );
  const chew = bite.beats.chew[0];
  test(
    "chewing: shut lips, a full cheek that gets empty",
    at(chew + 0.1).face.talk!.h === 0 &&
      at(chew + 0.1).face.cheeks![0] + at(chew + 0.1).face.cheeks![1] > at(chew + 0.8).face.cheeks![0] + at(chew + 0.8).face.cheeks![1],
  );
  const lipOff = sip.beats.gulp.map((t) => {
    const r = sip.roll(t),
      x = -2 * cup.r * Math.cos(r) - 0.5 * cup.h * Math.sin(r),
      y = -2 * cup.r * Math.sin(r) + 0.5 * cup.h * Math.cos(r);
    return off(t, "handL", x, y);
  });
  test("the lip of the cup is on the mouth at every gulp", Math.max(...lipOff) < 0.06, lipOff.map((v) => v.toFixed(3)).join(" "));
  const tips = sip.beats.gulp.map((t) => Math.abs(sip.roll(t)));
  test(
    "the cup tips further with every gulp",
    tips.every((v, i) => !i || v > tips[i - 1]),
    tips.map((v) => v.toFixed(2)).join(" "),
  );
  let v = 0;
  for (let t = 0.1; t < sip.end + 0.6; t += 1 / 60)
    v = Math.max(v, 60 * d3(at(t).handR, at(t - 1 / 60).handR), 60 * d3(at(t).handL, at(t - 1 / 60).handL));
  test("no jumps of the hands in an act", v < 24, `${v.toFixed(1)} D/s`);
  test("acts are pure", JSON.stringify(at(1)) === JSON.stringify((at(4), at(1))));
}
{
  // sitting on seats of every usual height: the thigh stays over the seat, the knee is past its front edge (0.45 D), the shin goes down in front of it, no foot in the floor
  const EDGE = 0.45,
    bad: string[] = [];
  for (const top of [0.5, 0.7, 0.78, 1.14])
    for (const turn of [0, 0.6, -1.2]) {
      const p = seated(perform({ seed: 3, keys: [{ t: 0, at: [0, 0], turn }] }, 1.3), { on: [0, top, 0] }),
        j = solvePose(p, new THREE.Vector3(0, 0, 1), M),
        front = (q: THREE.Vector3) => q.x * Math.sin(p.turn) + q.z * Math.cos(p.turn);
      for (const s of ["R", "L"] as const) {
        const hip = j[`hip${s}`], knee = j[`knee${s}`], ankle = j[`ankle${s}`], u = (EDGE - front(hip)) / (front(knee) - front(hip));
        if (!(hip.y - M.stroke > top && hip.y + (knee.y - hip.y) * u - M.stroke > top)) bad.push(`thigh in the seat ${top} ${turn} ${s}`);
        if (!(front(knee) > EDGE + 0.05 && front(ankle) > EDGE + 0.05)) bad.push(`shin in the seat ${top} ${turn} ${s} ${front(knee).toFixed(2)} ${front(ankle).toFixed(2)}`);
        if (ankle.y < 0.03) bad.push(`foot in the floor ${top} ${turn} ${s} ${ankle.y.toFixed(3)}`);
      }
    }
  test("whoever sits, sits: thighs on the seat, knees past its edge, feet over the floor", !bad.length, bad.slice(0, 3).join("; "));
}
if (STYLE.toy) { // the small life, measured on the divers reference: 2.4 changes of the face a second with the blinks, no head that stands still, no jump
  let n = 0, dy = 0, still = 0; const Z: Script = { seed: 4, keys: [{ t: 0, at: [0, 0], face: { eyes: "lid", mouth: "smile" } }] }, F = Array.from({ length: 900 }, (_, i) => perform(Z, i / 30)), eye = (p: Pose3) => p.face.eyes + p.face.mouth + (p.face.brows?.lift ?? 0) + ((p.face.blink ?? 0) > 0.5 ? "shut" : "");
  let last = -9; for (let i = 1; i < 900; i++) { const h = (p: Pose3) => [p.hips[0] + p.head!.dx!, p.hips[1] + p.head!.dy!, p.head!.tilt!]; const a = h(F[i]), b = h(F[i - 1]), d = Math.hypot(a[0] - b[0], a[1] - b[1], 0.5 * (a[2] - b[2])); dy = Math.max(dy, d); still += Number(d < 0.0004); if (eye(F[i]) !== eye(F[i - 1])) { if (i - last > 5) n++; last = i; } }
  test("the face lives: 1.6 to 3 changes a second", n / 30 > 1.6 && n / 30 < 3, (n / 30).toFixed(2)); test("the head is hardly ever still, and never jumps", still < 120 && dy < 0.05, `still ${still} of 900 frames, largest step ${dy.toFixed(3)} D`);
  let jump = 0; for (const x of [0, 6]) { const T: Script = { seed: 11, keys: [{ t: -9, at: [x, -2], turn: -0.75, face: { eyes: "dot", mouth: "line" } }, { t: 1, k: 1.7, turn: 0.75 }] }; for (let i = 1; i < 90; i++) jump = Math.max(jump, Math.abs(perform(T, i / 30).head!.hair![0] - perform(T, (i - 1) / 30).head!.hair![0])); }
  test("the hair of a head that turns swings and never jumps, wherever it stands", jump < 0.12, jump.toFixed(3));
  const lids = (awake: boolean) => Array.from({ length: 600 }, (_, i) => perform({ seed: 5, awake, keys: [{ t: 0, at: [0, 0], face: { eyes: "dot", mouth: "smile" } }] }, i / 30).face).filter((f) => f.eyes === "lid" || f.mouth === "smirk").length;
  test("awake: no half shut lids and no smirk between two faces", lids(true) === 0 && lids(false) > 0, `${lids(true)} against ${lids(false)}`);
}
process.exit(fails ? 1 : 0);
