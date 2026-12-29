// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice.
//   npx esbuild shorts/kebun_es/checks.ts --bundle --platform=node --outfile=out/kebun_es/checks.cjs --log-level=error && node out/kebun_es/checks.cjs
import { camOf, poseOf, takeStats, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FRAMES, SHOTS, START, T } from "./film";
import { FALLEN, FL, LIMB } from "./things";
import { BLOOM, N, TAP, THERMO, WINDOW } from "./sets";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === 1908, `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// what the voice speaks of is in the picture: x and y from -1 to 1
const see = (name: string, a: number, b: number, at: (t: number) => [number, number, number]) => { const out: string[] = []; for (let t = a; t <= b; t += 0.2) { const i = START.filter((s) => s <= t).length - 1, c = camOf(SHOTS, i, t - START[i]), k = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999); k.position.set(...c.pos); k.lookAt(...c.target); k.updateMatrixWorld(); const p = new Vector3(...at(t)).applyMatrix4(new Matrix4().copy(k.matrixWorldInverse)); const q = p.clone().applyMatrix4(k.projectionMatrix); if (p.z > 0 || Math.abs(q.x) > 0.8 || Math.abs(q.y) > 0.9) out.push(`${t.toFixed(1)}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`); } ok(!out.length, `${name} is in the picture ${out.join("  ")}`); };
const on = (x: number, y: number, z: number) => (): [number, number, number] => [x, y, z];
/** the head of an actor (0 farmer, 1 neighbour) in m */
const head = (who: number) => (t: number): [number, number, number] => { const i = START.filter((s) => s <= t).length - 1, p = poseOf(SHOTS[i].actors[who], t - START[i], camOf(SHOTS, i, t - START[i]).pos); return [p.hips[0] / 2, p.hips[1] / 2 + 0.72, p.hips[2] / 2]; };
see("farmer", 0, 3.2, head(0)); see("blossom", 4.75, 6.1, on(...FL)); see("empty basket", 7.0, 7.8, on(FL[0], 0.15, FL[2] + 0.2)); see("neighbour laughs", 9.0, 11.0, head(1)); see("neighbour sleeps", 12.7, 13.2, head(1)); see("farmer sprays on", 15.3, 16.8, head(0));
see("bough in ice", 17.8, 19.5, on(FL[0], FL[1], FL[2])); see("limb breaks", 21.3, 22.3, on(LIMB[0] + 0.4, 1.5, LIMB[2] + 0.6)); see("he jumps", 21.3, 22.4, head(0)); see("limb on the grass", 22.3, 24.0, on(FALLEN[0] + 0.7, 0.1, FALLEN[2])); see("he doubts", 25.0, 25.5, head(0)); see("hand on the wheel", 26.15, 26.5, on(TAP[0], 0.88, TAP[2])); see("he sprays on", 27.2, 27.5, head(0)); see("he and the blossom", 28.7, 29.7, on(...FL)); see("his face", 28.7, 29.4, head(0));
see("the giant blossom", 31.2, 46.4, on(...BLOOM)); see("thermometer rises to 0", 34.0, 35.0, on(THERMO[0], THERMO[1] + 0.67, THERMO[2])); see("thermometer at 0", 42.6, 45.2, on(THERMO[0], THERMO[1] + 0.67, THERMO[2]));
see("fresh blossom", 53.2, 53.9, on(...FL)); see("his face at the blossom", 53.2, 54.1, head(0)); see("dead blossoms", 56.0, 56.9, on(7.0, 0.8, -3.13)); see("window", 55.8, 56.9, on(...WINDOW)); see("dry tree", 54.85, 55.3, on(2.9, 1.3, -4.1)); see("neighbour at night", 58.8, 60.0, head(1)); see("farmer at the fence", 60.5, 61.2, head(0)); see("block of ice", 60.4, 63.5, on(N[0], 0.9, N[2]));
// nobody pops in or out: an actor never jumps, also not from one garden shot to itself
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; for (let f = 1; f < s.len * FPS; f++) { const p = poseOf(a, (f - 1) / FPS), q = poseOf(a, f / FPS), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > top) { top = d; when = START[i] + f / FPS; } } ok(top < 0.27, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); }));
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`); void T;
process.exit(bad ? 1 : 0);
