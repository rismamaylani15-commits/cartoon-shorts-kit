// Dua Kata · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/dua_kata/checks.ts --bundle --platform=node --outfile=out/dua_kata/checks.cjs --log-level=error && node out/dua_kata/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { END, FRAMES, GORES, KURANG, SHOTS, START, T } from "./film";
import { LILIN } from "./things";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/dua_kata/${f}.ts`, "utf8")]));
ok(!SHOTS.some((s) => s.cut || s.gate) && !/userData\.gate/.test(src.film), "no cut, no place that opens in a hole of another: the camera whips over");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
const headOf = (q: ReturnType<typeof poseOf>) => { const [r, l] = q.lean ?? [0, 0]; return [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + 0.78 * v); };
const onScreen = (c: ReturnType<typeof camOf>, h: number[]) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(h[0], h[1], h[2]).project(lens); const d = Math.hypot(...c.pos.map((v, j) => v - h[j])); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / d / Math.tan((c.fov * Math.PI) / 360), d, front: on2.z < 1 }; };
SHOTS.forEach((s, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0]; const under = s.actors.map(() => 0), when = s.actors.map(() => 0);
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t]; if (c.pos[1] < low[0]) low = [c.pos[1], START[i] + t];
    s.actors.forEach((a, n) => { const q = onScreen(c, headOf(poseOf(a, t, c.pos))); if (q.d < near[0]) near = [q.d, START[i] + t]; const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b), R = q.tall / 2; if (w && q.front && R > 0.022 && Math.abs(q.x) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(q.y + R, 0.722) - Math.max(q.y - R, 0.675) > 0.012) { under[n] += 1 / FPS; when[n] = START[i] + t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.3, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `place ${i + 1}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
// the loop: the last picture is the first: the same camera, an empty door
{ const p = camOf(SHOTS, 0, 0), q = camOf(SHOTS, 12, END - START[12]), d = Math.hypot(...p.pos.map((v, i) => v - q.pos[i])) + Math.hypot(...p.target.map((v, i) => v - q.target[i])); ok(d < 0.02 && Math.abs(p.fov - q.fov) < 0.1, `the last camera is the first one (${(100 * d).toFixed(1)} cm apart)`); ok(GORES.k0(0) === 0 && GORES.k12(END - 1 / 30) < 0.001, "nothing is painted in the first and in the last picture"); for (const [i, t, w] of [[0, 0, "first"], [12, END - START[12], "last"]] as const) for (const a of SHOTS[i].actors) { const c = camOf(SHOTS, i, t), h = onScreen(c, headOf(poseOf(a, t, c.pos))); ok(!h.front || Math.abs(h.x) - h.tall > 0.5, `nobody's head stands in the ${w} picture (x ${h.x.toFixed(2)}, half ${h.tall.toFixed(2)})`); } }
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("harga", T.harga[0], 0, 0.1); on("uang", T.susut, 0, 0.15); on("orang-orang", T.marah, 0, 0.4); on("terbakar", T.api, 0, 1.6); on("menurunkan", T.tarik, 0, 0.1); on("milik", T.tulis, 0, 0.7); on("pribumi", T.dua, 0, 0.2); on("kakeknya", T.foto, 0, 0.1); on("disalahkan", T.satu, 0, 0.1); on("kambing", T.tanda, 0, 0.15); on("menghukum", T.tatap, 0, 0.7); on("hujan", T.kilat, 0, 0.1); on("berhenti", T.berhenti, 0, 0.1); on("menahan", T.napas, 0, 0.1); on("pergi", T.lega, 0, 0.2); on("abu", T.abu, 0, 0.2); on("mengerok", T.kerok, 0, 0.4); on("membekas", T.bekas, 0, 0.15); on("siapa", T.tanya, 0, 0.1);
// the close-ups on the three who speak
const TALKS = SHOTS.flatMap((s, i) => talksOf(s).map((q) => ({ i, ...q }))); ok(TALKS.length === 1, `the camera zooms in on everybody who speaks: ${TALKS.length} (the granddaughter)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = camOf(SHOTS, q.i, t), p = onScreen(c, headOf(poseOf(SHOTS[q.i].actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${(START[q.i] + q.a).toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
// hands
{ KURANG.length = 0; SHOTS.forEach((s, i) => { for (let f = 0; f < s.len * FPS; f += 2) s.actors.forEach((a) => poseOf(a, f / FPS, camOf(SHOTS, i, f / FPS).pos)); }); const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 4, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 40, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/city\("city"/.test(src.sets) && /benda\("ruko_a"/.test(src.sets) && /grove\(/.test(src.sets), "city from worldgen, trees from ProcThreeTree, houses from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
ok(/basah: 1, genang: 0\.3, hujan: 1/.test(src.film) && /wet\(new THREE/.test(src.sets), "it rains in the storm and the road mirrors the street");
ok(LILIN === 1217, `${LILIN} candles, one for each of the dead the volunteers counted`);
{ const S = cuesOf(T, START, END), all = [...S.CUES, ...S.BEDS].map((c) => c.s).join(" "); ok(!/gun|scream|siren|crowd|explosion|hurt/.test(all), "no shot, no scream, no siren, no crowd in the sound"); const W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)), at = [...START.slice(1, 13), T.mundur + 0.2]; ok(W.length === at.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - at[i]) < 0.01), `a whoosh only where the scene changes: ${W.length} of ${at.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
