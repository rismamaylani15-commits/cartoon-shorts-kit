// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, the swell never goes flat.
//   npx esbuild shorts/minyak_laut/checks.ts --bundle --platform=node --outfile=out/minyak/checks.cjs --log-level=error && node out/minyak/checks.cjs
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T, seaAt } from "./film";
import { waveH } from "./sea";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s, i) => (i === 2 ? s.match && !s.gate : s.gate)), "every place is left through an opening; only the rescue melts, into its own photograph");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
const range = (t: number) => { const h = Array.from({ length: 200 }, (_, i) => waveH(seaAt(t), -10 + (i % 20), -20 + Math.floor(i / 20), t, 0)); return Math.max(...h) - Math.min(...h); };
ok(range(44) > 0.8, `the swell stays under the oil: ${range(44).toFixed(1)} m high (storm: ${range(5).toFixed(1)} m)`);
ok([T.g1, T.g2, T.g3].every((g, i) => Math.abs(g - [49.24, 50.08, 50.91][i]) < 0.15), "three, three and four men come on their words");
process.exit(bad ? 1 : 0);
