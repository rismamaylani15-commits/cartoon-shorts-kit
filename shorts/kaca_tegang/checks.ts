// Kaca Tegang · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/kaca_tegang/checks.ts --bundle --platform=node --outfile=out/kaca_tegang/checks.cjs --log-level=error && node out/kaca_tegang/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { END, FRAMES, HEIGHT, WIDTH, KURANG, SHOTS, START, T } from "./film";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/kaca_tegang/${f}.ts`, "utf8")]));
ok(!SHOTS.some((s) => s.cut || s.gate) && !/userData\.gate/.test(src.film), "no cut, no place that opens in a hole of another: the camera whips over");
ok(WIDTH === 1920 && HEIGHT === 1080, `a landscape picture, ${WIDTH} x ${HEIGHT}`);
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 2000), on2 = new THREE.Vector3();
const headOf = (q: ReturnType<typeof poseOf>) => { const [r, l] = q.lean ?? [0, 0]; return [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + 0.78 * v); };
const onScreen = (c: ReturnType<typeof camOf>, h: number[]) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(h[0], h[1], h[2]).project(lens); const d = Math.hypot(...c.pos.map((v, j) => v - h[j])); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / d / Math.tan((c.fov * Math.PI) / 360), d, front: on2.z < 1 }; };
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0]; const under = s.actors.map(() => 0), when = s.actors.map(() => 0);
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t]; if (c.pos[1] < low[0]) low = [c.pos[1], START[i] + t];
    s.actors.forEach((a, n) => { const q = onScreen(c, headOf(poseOf(a, t, c.pos))); if (q.d < near[0]) near = [q.d, START[i] + t]; const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b), R = q.tall / 2; if (w && q.front && R > 0.04 && Math.abs(q.x) < 0.008 * w.w.length + 0.7 * R && Math.min(q.y + R, 0.935) - Math.max(q.y - R, 0.865) > 0.03) { under[n] += 1 / FPS; when[n] = START[i] + t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.3, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `place ${i + 1}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
// the loop: the last picture is the first: the same camera, the same drop on its block, the hammer raised
{ const L = SHOTS.length - 1, t = END - START[L], p = camOf(SHOTS, 0, 0), q = camOf(SHOTS, L, t), far = (u: number[], v: number[]) => 100 * Math.hypot(...u.map((x, i) => x - v[i])), a = poseOf(SHOTS[0].actors[0], 0, p.pos), b = poseOf(SHOTS[L].actors[0], t, q.pos); ok(far(p.pos, q.pos) + far(p.target, q.target) < 1 && Math.abs(p.fov - q.fov) < 0.1, `the last camera is the first one (${(far(p.pos, q.pos) + far(p.target, q.target)).toFixed(1)} cm)`); ok(far(a.handR, b.handR) / 2 < 1.5 && far(a.hips, b.hips) / 2 < 3, `his hand is where it was (${(far(a.handR, b.handR) / 2).toFixed(1)} cm), and so is he (${(far(a.hips, b.hips) / 2).toFixed(1)} cm)`); }
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("palu", T.palu[0], 0, 0.15); on("meledak", T.patah, 0, 0.9); on("pecah", T.sendiri, 0, 0.6); on("baja", T.baja, 0, 0.5); on("kerupuk", T.kerupuk, 0, 0.5); on("duar", T.duar, 0, 0.15); on("prang", T.prang, 0, 0.15);
{ const list = WORDS.map((w) => `${w.w}@${w.a}`).join(" "); ok(list.length > 100, `${WORDS.length} words`); }
// hands
{ KURANG.length = 0; SHOTS.forEach((s, i) => { for (let f = 0; f < s.len * FPS; f += 3) s.actors.forEach((a) => poseOf(a, f / FPS, camOf(SHOTS, i, f / FPS).pos)); }); const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 4, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} bursts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
{ const q = takeStats(SHOTS); ok(q.leaps > 8 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/city\("kampung"/.test(src.sets) && /grove\(/.test(src.sets) && /model\("sedan"/.test(src.film) && /model\("jetliner"/.test(src.film), "street, car and airliner from worldgen, trees from ProcThreeTree, every other thing and room from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const up = readFileSync("shorts/kaca_tegang/UPLOAD.md", "utf8"); ok(/jangan/i.test(up) && /kacamata/i.test(up) && /ringkasan/i.test(up), "UPLOAD.md warns not to try it without eye protection and says that the facts come from summaries"); }
{ const C = cuesOf(T, START, END).CUES, W = C.filter((c) => /whoosh|swell/.test(c.s)), at = START.slice(1); ok(W.length === at.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - at[i]) < 0.01), `a whoosh only where the scene changes: ${W.length} of ${at.length}, all whoosh/soft`); const S2 = [...C].sort((a, b) => a.t - b.t).map((c) => c.t), gap = Math.max(...S2.slice(1).map((t, i) => t - S2[i])); ok(gap < 4, `never more than ${gap.toFixed(1)} s without an effect (after ${S2[S2.slice(1).findIndex((t, i) => t - S2[i] === gap)].toFixed(1)} s)`); ok(!C.some((c) => /mouth|crowd|scream|laugh/.test(c.s)), "no sound that is like a voice"); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
