// Bola Kosong Sang Wali Kota · CHECKS. The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is
// the first, what is seen comes on its word; and the rules of RULES.md.
//   npx esbuild shorts/bola_kosong/checks.ts --bundle --platform=node --outfile=out/bola_kosong/checks.cjs --log-level=error && node out/bola_kosong/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, RUN, SHOTS, START, T } from "./film";
import { HAY, field } from "./sets";
import { PLACES } from "./things";
import { PEOPLE } from "./people";
import { PEOPLE as SUN } from "../air_mancur/people";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  /** the picture's speed is measured against what the camera rides with */ const cam = (t: number) => { const c = camOf(SHOTS, i, t), d = s.carry?.(t) ?? [0, 0, 0]; return { ...c, pos: c.pos.map((v, j) => v - d[j]) as typeof c.pos, target: c.target.map((v, j) => v - d[j]) as typeof c.pos }; };
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0);
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(cam(t - 1 / FPS), cam(t)); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { /* the mouth he laughs with is the door to the next place */ if (i === 1 && a === s.actors[2] && t > s.len - 1) continue; const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) continue; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as [number, number, number])).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[s.actors.indexOf(a)] += 1 / FPS; when[s.actors.indexOf(a)] = START[i] + t; } }
    const h = c.pos[1] - (s.set === "lapangan" ? field(c.pos[0], c.pos[2]) : s.set === "dalam" ? -99 : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("menempelkan", T.clap, 0, 0.15); on("tiga", T.tug, 0, 0.25); on("kosong", T.mock, 0, 0.1); on("merembes", T.leak, 0, 0.75); on("merapatkannya", T.shut, 0, 0.25); on("memompa", T.pump, 0, 0.1); on("menarik", T.pull, 0, 0.3); on("bergerak", T.sit, 0, 0.3); on("memanggil", T.call, 0, 0.1); on("dua", T.two, 2, 0.35); on("sepuluh", T.ten, 0, 0.3); on("tiga", T.thirty, 1, 0.15);
on("terbongkar", T.earth, 0, 0.45); on("talinya", T.rope, 0, 0.1); on("menekan", T.press, 0, 0.2); on("menekan", T.back, 1, 0.7); on("gajah", T.land1, 0, 0.1); on("duduk", T.land2, 0, 0.1); on("sihir", T.magic, 0, 0.05); on("satu", T.key, 0, 0.05); on("sss", T.hiss, 0, 0.05); on("lepas", T.apart, 0, 0.05); on("sayangnya", T.bolt, 0, 0.1); on("talinya", T.let, 1, 0.15); on("sekali", T.more, 0, 0.05);

const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/bola_kosong/${f}.ts`, "utf8")]));
// rule 2: the city from threejs-worldgen, the horses real, the elephants from Sculta
ok(/loadCity\(url, "oldtown"\)/.test(src.film) && /city\("oldtown"/.test(src.sets), "the town is baked from worldgen"); ok(/loadReal\(url, \["horse", "horse_far"\]\)/.test(src.film), "the horses are real animals of procedural-animals"); ok(readFileSync("tools/props/elephant_sit.sculta", "utf8").length > 200, "the elephants are modelled in Sculta");
// rule 3: no other king of the shorts looks like him
const K = JSON.stringify(PEOPLE.kaisar); ok(!Object.values(SUN).some((p) => JSON.stringify(p) === K) && /mustache/.test(K) && !/beard/i.test(K), "the emperor: a grey moustache, no beard, no other king's look");
// rule 4: 2, 10 and 30 horses, the same number on both sides
ok(PLACES.length === 15 && PLACES.filter(([, z]) => z < 0).length === 7 && PLACES.filter(([, z]) => z > 0).length === 7, "fifteen horses a side: seven pairs and one that leads"); ok(/n = s < more \? 1 : s < 30\.55 \? 5 : 15/.test(src.film), "one, five, fifteen a side");
// rule 5: copper wears no coat
ok(/mat\("copper/.test(readFileSync("tools/props/copper_half.sculta", "utf8")), "the ball is copper, without a coat of stone or wood");
// rule 7: the horses run away along the free lane, past the hay cart
ok(RUN(T.hay) + 1.4 > HAY[0] - 1.5 && Math.abs(HAY[2]) > 2, `the horses have run ${RUN(T.hay).toFixed(1)} m when he lands beside their lane`);
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
