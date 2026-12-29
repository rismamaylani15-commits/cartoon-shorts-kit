// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice.
//   npx esbuild shorts/koin/checks.ts --bundle --platform=node --outfile=out/koin/checks.cjs --log-level=error && node out/koin/checks.cjs
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FRAMES, SHOTS, START } from "./film";
import { A, B, C_, D_, E_, F_ } from "./sets";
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
const on = (x: number, y: number, z: number) => (): [number, number, number] => [x, y, z];
see("ridged coin", 0, 1.5, on(0, 0.9, 0.12)); see("smooth coin", 2.3, 2.9, on(0.62, 0.86, 0.12)); see("ridges", 3.4, 4.3, on(0.1, 0.92, 0.12)); see("trap", 4.8, 6.0, on(0, 0.75, 0.12)); see("thief at the trap", 4.8, 5.4, on(-0.66, 0.9, -0.4));
see("silver coin", 8.2, 10.2, on(A + 0.05, 0.9, 0.05)); see("he looks round", 11.4, 12.6, on(B, 0.95, -0.45)); see("clipping", 12.9, 14.6, on(B + 0.02, 0.36, -0.1)); see("spent", 15.3, 16.2, on(B + 0.8, 0.88, 0.05)); see("heap", 17.6, 20.8, on(C_ - 0.42, 0.55, 0)); see("pot", 21.2, 22.0, on(C_ + 0.62, 0.65, -0.1)); see("bar", 22.3, 23.0, on(C_ + 0.15, 1.1, -0.3));
see("crooked coins", 24.2, 26.8, on(D_ - 0.1, 0.75, 0.1)); see("the coin shrinks", 28.6, 31.2, on(E_ + 0.1, 0.8, -0.15)); see("door", 32.9, 36.8, on(F_, 1.0, -1.6)); see("Newton", 37.0, 39.2, on(F_ - 0.22, 1.0, -1.2)); see("Newton says no", 40.2, 41.7, on(-0.45, 0.9, -0.4));
see("press", 43.0, 44.4, on(1, 1.1, -0.6)); see("new coin", 45.2, 47.4, on(2.35, 0.86, 0.05)); see("cut", 48.0, 51.2, on(B + 0.02, 0.9, 0)); see("all look", 52.2, 52.7, on(B + 0.55, 0.9, -1.3)); see("all look, left", 52.2, 52.7, on(B - 0.5, 0.9, -1.25));
see("coin of today", 53.9, 54.8, on(0, 0.9, 0.12)); see("no use", 55.6, 56.9, on(-0.6, 0.86, -0.1)); see("ridges stay", 57.6, 58.5, on(0.1, 0.92, 0.12)); see("he feels it", 59.4, 61.2, on(1.54, 0.86, 0.24)); see("the question", 62.8, 64.5, on(0, 0.9, 0.12));
process.exit(bad ? 1 : 0);
