// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes under the ground or through a head, the last picture is the first, what is seen comes on its word.
//   npx esbuild shorts/tabrak_kereta/checks.ts --bundle --platform=node --outfile=out/tabrak_kereta/checks.cjs --log-level=error && node out/tabrak_kereta/checks.cjs
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { ground } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s, i) => s.gate || s.set === SHOTS[i + 1].set), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), d = Math.hypot(c.pos[0] - q.hips[0] / 2, c.pos[1] - q.hips[1] / 2 - 0.78, c.pos[2] - q.hips[2] / 2); if (d < near[0]) near = [d, START[i] + t]; }
    const h = c.pos[1] - ground(c.pos[0], c.pos[2]); if (s.set === "padang" && h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  if (s.set === "padang") ok(low[0] > 0.3, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
const a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, 4, END - START[4] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, n = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[n]; if (!q) throw new Error(`no word "${w}" ${n}`); return q.a; }, on = (w: string, t: number, n = 0, d = 0.45) => ok(Math.abs(word(w, n) - t) <= d, `"${w}" ${word(w, n).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("menabrakkan", T.hit); on("jual", T.pay); on("tiket", T.ticket); on("membangun", T.build); on("tenda", T.tent); on("mekaniknya", T.tap, 0, 0.6); on("aman", T.plug, 0, 0.55); on("lokomotif", T.meet); on("petinju", T.gloves, 0, 0.6); on("bersalaman", T.shake); on("mundur", T.back, 0, 0.8); on("tarik", T.lever); on("melompat", T.leap); on("brak", T.crash, 0, 0.1); on("meledak", T.boom, 0, 0.1);
on("panas", (T.boil + T.over) / 2, 0, 0.45); on("seratus", T.over); on("tekanan", T.press); on("robek", T.tear, 0, 0.2); on("dikocok", T.shakeB, 0, 0.8); on("dibuka", T.pop, 0, 0.2); on("uap", T.puff); on("bom", T.bang, 0, 0.6); on("ratusan", T.land - 0.6, 0, 1.0); on("baut", T.bolt, 0, 0.2); on("malam", T.dusk + 2, 0, 0.8); on("dipecat", T.fired, 0, 0.2); on("terkenal", T.rich, 0, 0.2); on("hari", T.later, 0, 0.5); on("dipekerjakan", T.hat, 0, 0.2); on("nyata", T.truth, 0, 0.7);
process.exit(bad ? 1 : 0);
