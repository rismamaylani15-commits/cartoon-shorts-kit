// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice.
//   npx esbuild shorts/kapal_es/checks.ts --bundle --platform=node --outfile=out/kapal/checks.cjs --log-level=error && node out/kapal/checks.cjs
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { CRACK1, FRAMES, PATH, SHOTS, START, along, guardAt } from "./film";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === 2094, `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// what the voice speaks of is in the picture: x and y from -1 to 1
const see = (name: string, a: number, b: number, at: (t: number) => [number, number, number]) => { const out: string[] = []; for (let t = a; t <= b; t += 0.2) { const i = START.filter((s) => s <= t).length - 1, c = camOf(SHOTS, i, t - START[i]), k = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999); k.position.set(...c.pos); k.lookAt(...c.target); k.updateMatrixWorld(); const p = new Vector3(...at(t)).applyMatrix4(new Matrix4().copy(k.matrixWorldInverse)); const q = p.clone().applyMatrix4(k.projectionMatrix); if (p.z > 0 || Math.abs(q.x) > 0.8 || Math.abs(q.y) > 0.9) out.push(`${t.toFixed(1)}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`); } ok(!out.length, `${name} is in the picture ${out.join("  ")}`); };
see("plane lands", 0, 1.7, (t) => [0.1, 0.9, -17 + 14.2 * (1 - (1 - t / 2.3) ** 2)]); see("admirals laugh", 2.8, 4.4, () => [-1.55, 0.85, -0.5]); see("submarine", 7.5, 8.0, () => [14.5, -1.4, -5]); see("ships go down", 8.4, 9.6, () => [17.8, -2.4, -9.6]); see("guard", 10.4, 11.8, (t) => guardAt(t));
see("ship and iceberg", 13.4, 15.0, () => [0, 0, -14]); see("hammer", 16.6, 18.7, () => [1.62, 0.6, -0.1]); see("vat", 20.4, 22.0, () => [-1.55, 0.7, -0.1]); see("admirals watch", 23.8, 23.9, () => [3.1, 0.8, -0.35]); see("clear ice", 24.6, 26.0, () => [1.35, 0.85, 0]); see("gun", 24.7, 25.1, () => [0.35, 0.85, 0]);
see("bullet", 27.7, 30.7, (t) => along(PATH, t)); see("trousers", 30.7, 31.2, () => [3.1, 0.4, -0.3]); see("crack", 34.6, 36.9, (t) => [CRACK1[0][0] + (CRACK1[10][0] - CRACK1[0][0]) * ((t - 34.3) / 2.7) ** 1.15, 1.6, 0]); see("fibres", 38.4, 40, () => [1.85, 1.6, 0.1]); see("sun and ice", 40.9, 42.6, () => [3.9, 1.45, 0.1]);
see("ship on the lake", 43.8, 46.4, () => [-0.4, 0.3, -3]); see("machine", 46.9, 48.4, () => [0.6, 0.7, -2.7]); see("man in the sun", 49.4, 50.3, () => [-2.4, 0.8, 0.2]); see("it floats", 50.9, 51.8, () => [-0.4, 0, -3]); see("bill", 52.8, 54.3, () => [4, 0.8, 0.2]); see("new plane", 54.9, 55.4, (t) => { const u = (t - 54.4) / 2.9; return [-2.5 + 15.5 * u, 2.9, -9.5 + 6.3 * u]; });
see("stamp", 57.1, 58.3, () => [6.6, 1.35, -0.35]); see("summers", 60.9, 62.8, () => [1.25, 1.4, -0.55]); see("what is left", 60.9, 63.2, () => [-0.3, -0.2, -2.8]); see("admiral asks", 64.9, 65.9, () => [-0.2, 0.95, -0.6]); see("glass", 65.4, 69.7, () => [0, 0.95, 0.14]);
process.exit(bad ? 1 : 0);
