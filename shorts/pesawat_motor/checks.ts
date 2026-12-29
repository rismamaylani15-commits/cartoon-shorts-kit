// Pesawat Motor · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/pesawat_motor/checks.ts --bundle --platform=node --outfile=out/pesawat_motor/checks.cjs --log-level=error && node out/pesawat_motor/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { END, FRAMES, GERAK, KURANG, LENSA, SHOTS, START, T } from "./film";
import { TEMBOK } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/pesawat_motor/${f}.ts`, "utf8")]));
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
// the loop: in the first and in the last picture the same sarong hangs before the lens and covers it
ok(LENSA.w / 2 > LENSA.d * Math.tan((62 * Math.PI) / 360) * (9 / 16) * 1.25 && LENSA.h / 2 > LENSA.d * Math.tan((62 * Math.PI) / 360) * 1.1, "the sarong before the lens is larger than the picture");
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("sayapnya", T.tarik, 0, 0.2); on("rodanya", T.roda, 0, 0.5); on("mesinnya", T.mesin, 0, 0.45); on("motor", T.pasang, 0, 0.2); on("youtube", T.youtube, 0, 0.1); on("mendorongnya", T.dorong, 0, 0.45); on("brak", T.brak, 0, 0.1); on("gagal", T.meledak, 0, 0.1); on("gas", T.gas, 0, 0.1); on("rodanya", T.lompat, 1, 0.1); on("getarannya", T.angkat, 0, 0.6);
on("terbang", T.terbang, 0, 0.3); on("angin", T.angin, 0, 0.1); on("dibelokkan", T.belok, 0, 0.1); on("udaranya", T.bawah, 0, 0.1); on("layangannya", T.atas, 0, 0.1); on("menariknya", T.tarikan, 0, 0.8); on("dorongan", T.dorongan, 0, 0.1); on("beratnya", T.menang, 0, 0.1); on("menggeleng", T.belum, 0, 1); 
// the close-ups on the three who speak
const TALKS = SHOTS.flatMap((s, i) => talksOf(s).map((q) => ({ i, ...q }))); ok(TALKS.length === 2, `the camera zooms in on everybody who speaks: ${TALKS.length} (the neighbour, the officer)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = camOf(SHOTS, q.i, t), p = onScreen(c, headOf(poseOf(SHOTS[q.i].actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${(START[q.i] + q.a).toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
// hands
{ KURANG.length = 0; SHOTS.forEach((s, i) => { for (let f = 0; f < s.len * FPS; f += 2) s.actors.forEach((a) => poseOf(a, f / FPS, camOf(SHOTS, i, f / FPS).pos)); }); const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 4, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 40, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/"motor_plane"/.test(src.things) && /city\("kampung"/.test(src.sets) && /meadow\(/.test(src.sets) && /realAnimal\(/.test(src.film), "plane, village and grass from worldgen, chickens from procedural-animals");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const { G6, z6 } = GERAK; let s0 = 0; for (let s = START[6]; s < START[7]; s += 1 / 60) if (z6(s) + 1.8 > TEMBOK - 0.35 && !s0) s0 = s; const low = s0 ? G6(s0).p[1] : 9; ok(low > 1.12, `fifth try: ${s0 ? `the wheels are ${low.toFixed(2)} m high when it reaches the wall (${s0.toFixed(1)} s), the wall 1.07 m` : "it is in the air before the wall"}`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
