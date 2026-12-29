// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes under the ground or the water or through a head, the last picture is the first, what is seen comes on its word.
//   npx esbuild shorts/tong_niagara/checks.ts --bundle --platform=node --outfile=out/tong_niagara/checks.cjs --log-level=error && node out/tong_niagara/checks.cjs
import type { V3 } from "../../kit/character/skeleton";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { edge, land, SURFACE } from "./sets";
import { DROP, brink, poolH, riverH } from "./water";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** what lies under the camera: water between the banks, land outside them; behind the curtain it is the pool */
const under = ([x, y, z]: V3, t: number) => (edge(x, z) > 0 ? land(x, z) : z < brink(x) && y > -DROP / 2 ? riverH(x, z, t) : poolH(x, z, t));
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s, i) => s.gate || s.match || s.set === SHOTS[i + 1].set), "every place is left through an opening, or on the same picture of the barrel");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), was = camOf(SHOTS, i, t - 1 / FPS);
    // riding with the barrel is no movement of the picture: only what the camera does besides that counts
    const ride: V3 = s.carry ? (s.carry(t).map((v, j) => v - s.carry!(t - 1 / FPS)[j]) as V3) : [0, 0, 0], p = motionPx({ ...was, pos: plus(was.pos, ride), target: plus(was.target, ride) }, c); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t]; }
    const h = s.set === "niagara" ? c.pos[1] - under(c.pos, START[i] + t) : c.pos[1] - 1.0; if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground or the water at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
  if (s.match) { const e = camOf(SHOTS, i, s.len - 0.4), ride = s.carry ? (s.carry(s.len).map((v, j) => v - s.carry!(s.len - 0.4)[j]) as V3) : ([0, 0, 0] as V3), z = camOf(SHOTS, i, s.len), d = Math.min(motionPx(e, z), motionPx({ ...e, pos: plus(e.pos, ride), target: plus(e.target, ride) }, z)); ok(d < 60, /* it stands in the world, or it rides along with the barrel and stands beside it */ `place ${i + 1}: the picture stands for the change: ${d.toFixed(0)} px in 0.4 s`); }
});
ok(camOf(SHOTS, 6, START[7] - START[6] - 1 / FPS).pos[1] < SURFACE, "the camera leaves the water through its surface");
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.45) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("uangnya", T.sums, 0, 0.5); on("habis", T.coin); on("ngakunya", T.age); on("enam", T.note, 0, 0.1); on("rencananya", T.plan, 0, 0.1); on("kaya", T.dollars, 0, 0.2); on("pola", T.ring); on("landasan", T.clang, 0, 0.6); on("terjun", T.cat, 1, 0.5); on("mukanya", T.face, 0, 0.2); on("gilirannya", T.turn, 0, 0.1);
on("tutupnya", T.lid, 0, 0.3); on("dikunci", T.bolt, 0, 0.2); on("dipompa", T.pump, 0, 0.3); on("disumbat", T.cork, 0, 0.2); on("dilepas", T.rope, 0, 0.15); on("jatuh", T.brink, 0, 0.3); on("meter", T.splash, 0, 0.35); on("tegak", T.upright + 0.6, 0, 0.6); on("mainan", T.poke, 0, 0.2); on("air", T.soft, 1, 0.2); on("tongnya", T.rise + 1.5, 2, 0.5); on("tapi", T.cave, 1, 0.3);
on("dikocok", T.churn, 0, 0.4); on("masuk", T.leak, 1, 0.4); on("melemparnya", T.out, 0, 0.6); on("dibuka", T.open, 0, 0.15); on("perempuannya", T.alive, 0, 0.05); on("kaya", T.purse, 1, 0.3); on("kabur", T.runs, 0, 0.15); on("nyata", T.coinC, 0, 0.1); on("meninggal", T.grave, 0, 0.4); on("orang", T.carved, 1, 0.1);
process.exit(bad ? 1 : 0);
