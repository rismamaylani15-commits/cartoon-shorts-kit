// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is the first, what is seen comes on its word.
//   npx esbuild shorts/air_mancur/checks.ts --bundle --platform=node --outfile=out/air_mancur/checks.cjs --log-level=error && node out/air_mancur/checks.cjs
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { field, ground } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s, i) => s.gate), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  const under = s.actors.map(() => 0);
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) continue; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as [number, number, number])).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) under[s.actors.indexOf(a)] += 1 / FPS; }
    const h = c.pos[1] - (s.set === "taman" ? ground(c.pos[0], c.pos[2]) : s.set === "kanal" ? field(c.pos[0], c.pos[2]) : s.set === "dalam" ? -99 : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
  if (s.match) { const d = motionPx(camOf(SHOTS, i, s.len - 0.4), camOf(SHOTS, i, s.len)); ok(d < 60, `place ${i + 1}: the picture stands for the change: ${d.toFixed(0)} px in 0.4 s`); }
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.45) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("mancur", T.open, 0, 0.45); on("dimatikan", T.off, 0, 2); on("seribu", T.all, 0, 0.9); on("tapi", T.sag, 0, 0.8); on("peluit", T.blow1[0], 1, 0.3); on("dibuka", T.front, 0, 0.45); on("lagi", T.blow2[0], 1, 0.3); on("ditutup", T.back, 0, 0.2);
on("kering", T.plink[0], 0, 0.55); on("menyembur", T.squirt, 0, 0.05); on("tinggi", T.lift[0], 1, 0.2); on("dorongannya", T.wet, 0, 0.6); on("melesat", T.burst, 0, 0.9); on("rumah", T.floors, 0, 1); on("kosong", T.empty + 0.9, 0, 0.1); on("raksasa", T.drop, 0, 0.1);
on("bukit", T.beat + 1.2, 0, 0.2); on("berisiknya", T.bang, 0, 0.15); on("dinyalakan", T.again + 1.1, 0, 0.5); on("seharian", T.sand, 0, 0.3); on("membelokkan", T.line, 0, 0.1); on("pecah", T.boom, 0, 0.1); on("raja", T.alone, 7, 0.2); on("bergantung", T.pull, 0, 0.1);
on("kerannya", T.now, 0, 0.5); on("dibuka", T.small, 1, 0.2);
process.exit(bad ? 1 : 0);
