// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice.
//   npx esbuild shorts/sapi_bermata/checks.ts --bundle --platform=node --outfile=out/sapi/checks.cjs --log-level=error && node out/sapi/checks.cjs
import { camOf, FPS } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FRAMES, SHOTS, START } from "./film";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === 2097, `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0];
  for (let f = 1; f < s.len * FPS; f++) { const p = motionPx(camOf(SHOTS, i, (f - 1) / FPS), camOf(SHOTS, i, f / FPS)); if (p > top[0]) top = [p, START[i] + f / FPS]; }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
process.exit(bad ? 1 : 0);
