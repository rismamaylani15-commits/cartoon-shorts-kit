// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is the first, what is seen comes on its word.
//   npx esbuild shorts/kodok_tebu/checks.ts --bundle --platform=node --outfile=out/kodok_tebu/checks.cjs --log-level=error && node out/kodok_tebu/checks.cjs
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { plain } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s, i) => s.gate || s.match || s.set === SHOTS[i + 1].set), "every place is left through an opening, or on the same picture of the crate");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t]; }
    const h = c.pos[1] - (s.set === "barat" ? plain(c.pos[0], c.pos[2]) : s.set === "tanah" ? -2.8 : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
  if (s.match) { const d = motionPx(camOf(SHOTS, i, s.len - 0.4), camOf(SHOTS, i, s.len)); ok(d < 60, `place ${i + 1}: the picture stands for the change: ${d.toFixed(0)} px in 0.4 s`); }
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.45) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("kodok", T.stamp, 0, 0.5); on("diserang", T.land, 0, 0.3); on("kumbangnya", T.bites, 0, 0.3); on("layu", T.wilt, 0, 0.2); on("mati", T.die, 0, 0.1); on("jadi", T.idea, 0, 0.1); on("menjemput", T.grab, 0, 0.3); on("peti", T.crates, 0, 0.3); on("basah", T.water, 0, 0.7); on("australia", T.open, 0, 0.2);
on("beranak", T.eggs, 0, 0.3); on("bulan", T.months, 0, 0.2); on("jumlahnya", T.many, 0, 0.4); on("senang", T.cheers, 0, 0.5); on("protes", T.shout, 0, 0.7); on("hama", T.onHat, 0, 0.2); on("dijauhi", T.shun, 0, 0.5); on("dilarang", T.forbid, 0, 0.2); on("memaksa", T.push, 0, 0.1); on("masuk", T.flood + 2, 0, 0.5); on("makan", T.zap, 2, 0.15); on("kumbang", T.zap2, 2, 0.35);
on("panennya", T.harvest, 0, 0.2); on("naik", T.flat, 0, 0.2); on("kok", T.shrug, 0, 0.05); on("anak", T.eye, 1, 0.45); on("dimakan", T.ants, 0, 0.1); on("kumbang", T.snap, 5, 0.15); on("menggigit", T.bite, 0, 0.1); on("kulit", T.poison, 0, 0.2); on("mati", T.dead, 1, 0.2); on("kebal", T.rats, 0, 0.2); on("tebu", T.falls, 3, 0.1); on("malingnya", T.thieves, 0, 0.3); on("bertambah", T.thieves + 0.6, 0, 0.1);
on("kumbangnya", T.beetle, 2, 0.1); on("masih", T.chew, 0, 0.2); on("nyata", T.photo, 0, 0.1);
process.exit(bad ? 1 : 0);
