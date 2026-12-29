// Gembok · CHECKS. The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is
// the first, what is seen comes on its word; and the rules of RULES.md.
//   npx esbuild shorts/gembok/checks.ts --bundle --platform=node --outfile=out/gembok/checks.cjs --log-level=error && node out/gembok/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { POST, STOOL } from "./sets";
import { solvePose } from "../../kit/character/skeleton";
import { DRAWN_DIM } from "../../kit/drawn/build";
import { PEOPLE } from "./people";
import { PEOPLE as SHIP } from "../kapal_raja/people";
import { PEOPLE as SUN } from "../air_mancur/people";
import { PEOPLE as BALL } from "../bola_kosong/people";
import { PEOPLE as KRAK } from "../krakatau/people";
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
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) continue; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as [number, number, number])).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[s.actors.indexOf(a)] += 1 / FPS; when[s.actors.indexOf(a)] = START[i] + t; } }
    /* inside the lock the floor is the post, as long as the camera is over it */ const h = s.set === "dalam" ? (c.pos[2] < 6 ? Math.hypot(c.pos[0], c.pos[1]) - POST : 9) : c.pos[1]; if (h < low[0]) low = [h, START[i] + t];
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
on("dua", T.coins, 0, 0.1); on("selebar", T.palm, 0, 0.4); on("tidak", T.clang, 0, 0.1); on("gemboknya", T.pull1, 0, 0.1); on("masih", T.pull2, 0, 0.1); on("tertawa", T.laugh, 0, 0.1); on("tidak", T.stern, 1, 0.1); on("tiga", T.chalk, 0, 0.1); on("disegel", T.seal, 0, 0.1); on("dijepit", T.lid, 0, 0.1);
on("jarum", T.needle, 0, 0.1); on("mendorong", T.push, 0, 0.1); on("menarik", T.draw, 0, 0.1); on("mencatat", T.note, 0, 0.1); on("krek", T.crack, 0, 0.05); on("tergelincir", T.slip, 0, 0.05); on("delapan", T.ring, 0, 0.1); on("takik", T.notch, 0, 0.1); on("harus", T.line, 1, 0.1); on("terbuka", T.doors, 0, 0.05);
on("menekan", T.key, 0, 0.1); on("sekaligus", T.all, 0, 0.1); on("meraba", T.one[0], 0, 0.1); on("terasa", T.feel, 0, 0.1); on("padahal", T.trap, 0, 0.1); on("menekan", T.press, 1, 0.1); on("menggores", T.scratch, 0, 0.1); on("kuningan", T.brass, 0, 0.1); on("belas", T.day16, 2, 0.1); on("lima", T.hours, 0, 0.1); on("klik", T.click, 0, 0.05);
on("terbuka", T.open, 1, 0.1); on("protes", T.protest, 0, 0.1); on("membayar", T.pay, 0, 0.1); on("gembok", T.fresh, 6, 0.1); on("hadiah", T.prize, 0, 0.1); on("mendaftar", T.sign, 0, 0.1); on("buru", T.gone, 0, 0.1); on("dicabut", T.blind, 0, 0.1);

const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/gembok/${f}.ts`, "utf8")]));
// rule 1: the town from threejs-worldgen
ok(/loadCity\(url, "oldtown"\)/.test(src.film) && /city\("oldtown"/.test(src.sets), "the far town is baked from worldgen");
// rule 2: nobody looks like a person of an earlier short
const mine = Object.entries(PEOPLE).map(([n, p]) => [n, JSON.stringify(p)]); ok(!mine.some(([, p]) => [SHIP, SUN, BALL, KRAK].some((L) => Object.values(L).some((q) => JSON.stringify(q) === p))), "nobody wears the look of an earlier short");
// rule 4: the voice as it was read
ok(WORDS.length === 204, `${WORDS.length} words, as recorded`);
// rule 5: eighteen slides, eighteen doors
ok(/N = 18/.test(src.sets) && /i < 9; i\+\+\) \{ const z = Z0/.test(src.sets), "eighteen slides and two rows of nine doors");
// rule 8: he sits on the stool as long as he is seen at work
{ let off = [0, 0], low = [9, 0], knee = [9, 0]; const [sx, sy, sz] = STOOL;
  for (const [i, a, b] of [[4, 26.2, 38.3], [8, 63.75, 71.4]]) for (let s = a; s < b; s += 1 / FPS) { const c = camOf(SHOTS, i, s - START[i]).pos, q = poseOf(SHOTS[i].actors[0], s - START[i], c), j = solvePose(q, new THREE.Vector3(0, 0, 1), DRAWN_DIM);
    const d = Math.hypot(q.hips[0] / 2 - sx, q.hips[1] / 2 - sy, q.hips[2] / 2 - sz); if (d > off[0]) off = [d, s];
    for (const [h, k] of [[j.hipR, j.kneeR], [j.hipL, j.kneeL]]) { low = Math.min(h.y, k.y) / 2 - sy < low[0] ? [Math.min(h.y, k.y) / 2 - sy, s] : low; const r = Math.hypot(k.x / 2 - sx, k.z / 2 - sz) - 0.185; if (r < knee[0]) knee = [r, s]; } }
  ok(off[0] < 0.03 && low[0] > 0.015 && knee[0] > 0.05, `he sits: ${(100 * off[0]).toFixed(1)} cm from the seat, thighs ${(100 * low[0]).toFixed(1)} cm over it, knees ${(100 * knee[0]).toFixed(1)} cm past its edge`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
