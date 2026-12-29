// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never flies through a balloon, what is seen comes on its word.
//   npx esbuild shorts/kursi_balon/checks.ts --bundle --platform=node --outfile=out/kursi/checks.cjs --log-level=error && node out/kursi/checks.cjs
import * as THREE from "three";
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T, ride1, ride3, ride4 } from "./film";
import { N, cluster, middle, rideM } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// the skin of a balloon is black from inside
([[0, ride1], [2, ride3], [3, ride4]] as const).forEach(([i, ride]) => {
  let low = [9, 0];
  for (let f = 0; f < SHOTS[i].len * FPS; f++) { const t = f / FPS, p = new THREE.Vector3(...camOf(SHOTS, i, t).pos).applyMatrix4(rideM(ride(i ? t + START[i] : t)).invert()); for (let b = 0; b < N; b++) { const gap = p.distanceTo(new THREE.Vector3(...middle(b))) - cluster[b].r * 1.25; if (gap < low[0]) low = [gap, t + START[i]]; } }
  ok(low[0] > 0.08 || (i === 0 && low[1] > START[1] - 0.35), `place ${i + 1}: ${low[0].toFixed(2)} m from the nearest balloon at ${low[1].toFixed(1)} s`);
});
const word = (w: string, n = 0) => WORDS.filter((q) => q.w.replace(/"/g, "").toLowerCase().startsWith(w))[n].a, on = (w: string, t: number, n = 0, d = 0.45) => ok(Math.abs(word(w, n) - t) <= d, `"${w}" ${word(w, n).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("mengikat", T.knot, 0, 1.6); on("duduk", T.sit, 0, 0.6); on("roti", T.take[0]); on("kamera", T.take[1]); on("pistol", T.take[2]); on("tertawa", T.laugh); on("talinya", T.snap); on("tangan", T.hands, 0, 0.8); on("mengembang", T.grow, 0, 0.6); on("balon.", T.shot1, 0, 0.3); on("lagi", T.shot2); on("jatuh", T.fall); on("membuang", T.pour1); on("tersangkut", T.catch); on("padam", T.dark, 0, 0.1); on("selamat", T.hop); on("ditangkap", T.cuff, 0, 0.5); on("masa", T.answer, 0, 0.45);
process.exit(bad ? 1 : 0);
