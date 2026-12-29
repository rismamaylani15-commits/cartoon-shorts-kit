// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes under the ground or through a head, the last picture is the first, what is seen comes on its word.
//   npx esbuild shorts/danau_hilang/checks.ts --bundle --platform=node --outfile=out/danau/checks.cjs --log-level=error && node out/danau/checks.cjs
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { CAST, CAST3, C3, CORK, END, FRAMES, SHOTS, START, T, lake1, lake3 } from "./film";
import { ground } from "./sets";
import { lakeH } from "./water";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), d = Math.hypot(c.pos[0] - q.hips[0] / 2, c.pos[1] - q.hips[1] / 2 - 0.78, c.pos[2] - q.hips[2] / 2); if (d < near[0]) near = [d, START[i] + t]; }
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
for (const i of [0, 2]) { let low = [9, 0]; for (let t = 0; t < SHOTS[i].len - (i ? 0 : 1.4); t += 1 / FPS) { const p = camOf(SHOTS, i, t).pos, h = p[1] - Math.max(ground(p[0], p[2]), lakeH(i ? lake3(START[2] + t) : lake1(t), p[0], p[2], t)); if (h < low[0]) low = [h, START[i] + t]; } ok(low[0] > 0.3, `place ${i + 1}: ${low[0].toFixed(2)} m above ground and water at ${low[1].toFixed(1)} s`); }
// round the cork, seen in the direction of the throw
const rel = (p: number[], o: number[], d: [number, number]) => [(p[0] - o[0]) * d[0] + (p[2] - o[2]) * d[1], p[1] - o[1], -(p[0] - o[0]) * d[1] + (p[2] - o[2]) * d[0]], a = rel(camOf(SHOTS, 0, 0).pos, CORK, CAST), b = rel(camOf(SHOTS, 2, END - START[2] - 1 / FPS).pos, C3, CAST3);
ok(Math.hypot(...a.map((v, i) => v - b[i])) < 0.03, `the last picture is the first: ${Math.hypot(...a.map((v, i) => v - b[i])).toFixed(3)} m apart`);
const word = (w: string, n = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[n]; if (!q) throw new Error(`no word "${w}" ${n}`); return q.a; }, on = (w: string, t: number, n = 0, d = 0.45) => ok(Math.abs(word(w, n) - t) <= d, `"${w}" ${word(w, n).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("hilang", T.gone, 0, 0.5); on("tertawa", T.laugh, 0, 0.6); on("macet", T.stuck); on("miring", T.tilt, 0, 0.55); on("kabur", T.flee); on("menara", T.sink, 1); on("menembus", T.pierce); on("pizza", T.splat); on("melarutkan", T.melt); on("gula", T.cube, 0, 0.5); on("melarutkan", T.sweet - 0.7, 1, 0.5);
on("berhasil", T.lift, 0, 0.75); on("naik", T.up); on("dicabut", T.plug); on("sumbatnya", T.out); on("tongkang", T.eat, 0, 0.6); on("mengikat", T.tie); on("lari", T.dash); on("menoleh", T.look); on("pohonnya", T.tree); on("kosong", T.dry); on("berbalik", T.fall, 0, 0.5); on("dua hari".split(" ")[1], T.night, 0, 0.6); on("penuh", T.full); on("asin", T.spit); on("muncul", T.barge, 0, 0.7); on("bebek", T.duck); on("tuh", T.says);
process.exit(bad ? 1 : 0);
