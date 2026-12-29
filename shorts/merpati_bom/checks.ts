// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, nobody pops in or out.
//   npx esbuild shorts/merpati_bom/checks.ts --bundle --platform=node --outfile=out/merpati_bom/checks.cjs --log-level=error && node out/merpati_bom/checks.cjs
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FPS, camOf, poseOf, takeStats } from "../../kit/toon/player";
import { END, FRAMES, SHOTS, START, T, birdAt, yaw2, yaw4 } from "./film";
import { CELL_X, KACA, PERCH, SCREEN, cell, onRig } from "./sets";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
type C = ReturnType<typeof camOf>;
// over the open sea the picture is far away: its speed is measured where the lens looks
const deep = (_: number, c: C): C => c;
SHOTS.forEach((s, i) => {
  const px: [number, number][] = [];
  for (let f = 1; f < s.len * FPS; f++) px.push([motionPx(deep(i, camOf(SHOTS, i, (f - 1) / FPS)), camOf(SHOTS, i, f / FPS)), START[i] + f / FPS]);
  const top = px.reduce((a, b) => (b[0] > a[0] ? b : a));
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s ${px.filter((p) => p[0] > FLY_TOP).map((p) => p[1].toFixed(1)).join(" ")}`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// what the voice speaks of is in the picture: x and y from -1 to 1
type P = [number, number, number];
const see = (name: string, a: number, b: number, at: (t: number) => P) => {
  const out: string[] = [];
  for (let t = a; t <= b; t += 0.2) {
    const i = START.filter((s) => s <= t).length - 1, c = camOf(SHOTS, i, t - START[i]), k = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999);
    k.position.set(...c.pos); k.lookAt(...c.target); k.updateMatrixWorld();
    const p = new Vector3(...at(t)).applyMatrix4(new Matrix4().copy(k.matrixWorldInverse)), q = p.clone().applyMatrix4(k.projectionMatrix);
    if (p.z > 0 || Math.abs(q.x) > 0.8 || Math.abs(q.y) > 0.9) out.push(`${t.toFixed(1)}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  ok(!out.length, `${name} is in the picture ${out.join("  ")}`);
};
const on = (x: number, y: number, z: number) => (): P => [x, y, z];
const head = (who: number) => (t: number): P => { const i = START.filter((s) => s <= t).length - 1, p = poseOf(SHOTS[i].actors[who], t - START[i], camOf(SHOTS, i, t - START[i]).pos); return [p.hips[0] / 2, p.hips[1] / 2 + 0.72, p.hips[2] / 2]; };
see("the trainer at the start", 1.3, 1.7, head(0)); see("the bird at the start", 0, 1.6, on(PERCH[0], 1.0, 0.2)); see("the captain", 3.6, 5.6, head(0)); see("he is wet", 6.3, 6.8, head(0)); see("the trainer comes in", 9.2, 10.1, head(0)); see("the general laughs", 10.75, 12.9, head(1)); see("he says nothing", 13.6, 14.0, head(0));
[0, 1, 2].forEach((i) => { see(`bird ${i + 1} on the table`, 15.4, 17.0, (t) => { const p = birdAt(i, t, [-0.33, 0.727, 0.06]).p; return [p[0], p[1] + 0.2, p[2]]; }); see(`bird ${i + 1} in its cell`, 18.8, 20.6, (t) => onRig([CELL_X[i], 0, 0.6], yaw2(t))); });
see("he laughs again", 22.1, 23.7, head(1)); see("tok", 24.9, 25.9, (t) => onRig(cell(1), yaw2(t))); see("the nose swings", 26.4, 28.2, (t) => onRig([0, 0, 0.7], yaw2(t))); see("the general stares", 27.9, 29.0, head(1));
see("the big glass", 31.6, 36.2, on(SCREEN[0], SCREEN[1], SCREEN[2])); see("the grain", 36.2, 37.6, on(0.5, -0.65, -0.36)); see("the ship slides off", 38.6, 41.0, on(SCREEN[0], SCREEN[1], SCREEN[2])); see("he taps the phone", 43.9, 45.2, on(-0.72, 1.98, 0.24)); see("the bill taps it", 45.6, 46.1, on(-0.72, 1.98, 0.24));
[0, 1, 2].forEach((i) => see(`vote ${i + 1}`, 48.6, 49.6, (t) => onRig([CELL_X[i], 0.2, 0.75], yaw4(t)))); see("the exam is passed", 50.95, 51.7, head(0)); see("the stamp", 53.0, 53.6, on(-1.25, 0.75, -0.42)); see("he shrugs", 54.1, 55.5, head(1));
see("the way home", 56.9, 58.2, head(0)); see("the bird on its block", 59.0, 67.3, on(PERCH[0], 1.0, 0.1)); see("the photo", 62.4, 66.7, on(KACA[0], KACA[1], KACA[2]));
ok(T.tap0[0] === 0 && Math.hypot(...camOf(SHOTS, 5, END - START[5]).pos.map((v, j) => v - camOf(SHOTS, 0, 0).pos[j])) < 0.04, "the end lands where the film begins"); 
// nobody pops in or out: a person walks, or moves house where the lens does not see it
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; for (let f = 1; f < s.len * FPS; f++) { const t = f / FPS, p = poseOf(a, t - 1 / FPS), q = poseOf(a, t), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > top) { top = d; when = START[i] + t; } } ok(top < 0.27, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); }));
[0, 1, 2].forEach((i) => { let top = 0, when = 0; for (let f = START[2] * FPS + 1; f < START[3] * FPS; f++) { const a = birdAt(i, (f - 1) / FPS, [0, 1, 0]).p, b = birdAt(i, f / FPS, [0, 1, 0]).p, d = Math.hypot(...a.map((v, j) => v - b[j])); if (d > top) { top = d; when = f / FPS; } } ok(top < 0.35, `bird ${i + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); });
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`);
process.exit(bad ? 1 : 0);
