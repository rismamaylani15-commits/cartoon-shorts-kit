// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice.
//   npx esbuild shorts/tikus_ranjau/checks.ts --bundle --platform=node --outfile=out/tikus/checks.cjs --log-level=error && node out/tikus/checks.cjs
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FRAMES, SHOTS, START, ratX, trackX, walkX } from "./film";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === 1938, `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// what the voice speaks of is in the picture: x and y from -1 to 1
const see = (name: string, a: number, b: number, at: (t: number) => [number, number, number]) => { const out: string[] = []; for (let t = a; t <= b; t += 0.2) { const i = START.filter((s) => s <= t).length - 1, c = camOf(SHOTS, i, t - START[i]), k = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999); k.position.set(...c.pos); k.lookAt(...c.target); k.updateMatrixWorld(); const p = new Vector3(...at(t)).applyMatrix4(new Matrix4().copy(k.matrixWorldInverse)); const q = p.clone().applyMatrix4(k.projectionMatrix); if (p.z > 0 || Math.abs(q.x) > 0.8 || Math.abs(q.y) > 0.9) out.push(`${t.toFixed(1)}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`); } ok(!out.length, `${name} is in the picture ${out.join("  ")}`); };
see("rat in", 0, 1.8, (t) => [-0.95 + 0.5 * t, 0.2, -0.2]); see("soldiers", 3.4, 4.3, () => [-3.85, 0.6, -1.4]); see("boot", 9.3, 10, () => [0.9, 0.2, 0]);
see("chief", 11.0, 13.7, () => [-0.55, 0.9, 0.1]); see("trainer", 14.5, 15.2, () => [-1.95, 0.7, -1]); see("rat on the rope", 16.3, 19.2, (t) => [trackX(t), 0.2, -0.9]); see("rat back", 20, 21.9, (t) => [trackX(t), 0.2, -0.9]); see("chief holds his breath", 23.2, 24.1, () => [-0.55, 0.8, 0.1]); see("digging, nose", 25.0, 25.9, () => [1.05, 0.12, -0.9]); see("digging, back", 25.4, 25.9, () => [1.6, 0.12, -0.95]); see("chief hides", 27, 27.7, () => [-0.55, 0.6, 0.1]);
see("stamp", 30.7, 31.3, () => [-1.0, 0.05, 0]); see("light rat", 32.2, 34, () => [0.85, 0.1, 0]); see("rat smells", 34.9, 36, (t) => [ratX(t) + 0.2, 0.15, -0.1]); see("rat passes iron", 36.8, 39.4, (t) => [ratX(t) + 0.1, 0.1, -0.1]); see("man with detector", 40.2, 41.2, (t) => [t < 40.7 ? 5.4 : 6.0, 0.6, -0.8]);
see("tired man", 43, 45.6, () => [-1, 0.8, -1]); see("nap", 47, 49, () => [1.25, 0.15, -0.55]); see("banana", 50.4, 53, () => [3.75, 0.25, -0.45]); see("board", 54, 55.6, () => [5.6, 1.42, -1.2]); see("chief stops", 56.4, 58, () => [7.45, 0.9, -0.42]); see("chief on tiptoe", 60, 64.4, (t) => [walkX(t, 7.45), 0.9, -0.42]); see("guide", 60, 64.4, (t) => [walkX(t, 8.05), 0.15, -0.4]);
process.exit(bad ? 1 : 0);
