// Suara Krakatau · CHECKS. The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is the first,
// what is seen comes on its word; and the rules of RULES.md.
//   npx esbuild shorts/krakatau/checks.ts --bundle --platform=node --outfile=out/krakatau/checks.cjs --log-level=error && node out/krakatau/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, SHIPS, SHOTS, START, T } from "./film";
import { COAST, GLOBE, LOW, before, fort, garden, java, strand } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
/** the ground or the water under a place */
const floor = (set: string, x: number, z: number, s: number) => set === "pelabuhan" ? (z > -0.2 ? 0 : LOW) : set === "benteng" ? fort(x, z) : set === "pulau" ? Math.max(0, strand(x, z)) : set === "kolam" ? Math.max(0, garden(x, z)) : set === "selat" ? Math.max(0, z > COAST - 20 ? java(x, z) : s < T.boom ? before(x, z) : 0) : set === "bumi" ? -1e3 : 0;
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
    const h = c.pos[1] - (floor(s.set, c.pos[0], c.pos[2], START[i] + t)); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.45) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
SHOTS.forEach((s, i) => { if (s.set !== "bumi") return; let d = 99; for (let f = 0; f < s.len * FPS; f++) d = Math.min(d, Math.hypot(...camOf(SHOTS, i, f / FPS).pos) - GLOBE); ok(d > 0.3, `place ${i + 1}: ${d.toFixed(2)} m over the globe`); });
on("mengirim", T.sail, 0, 0.2); on("tolong", T.toss, 0, 0.15); on("diserang", T.bucket, 0, 0.45); on("mendengar", T.boom2, 1, 0.75); on("hampir", T.way, 0, 0.1); on("delapan", T.ship, 0, 0.1); on("aman", T.quake, 0, 0.1); on("meledak", T.boom, 0, 0.1); on("dua", T.sink, 0, 0.15); on("ombak", T.wave, 0, 0.3);
on("jatuh", T.plop, 0, 0.05); on("menjalar", T.ring, 0, 0.1); on("pecah", T.glass, 0, 0.05); on("empat", T.clock, 0, 0.05); on("terdengar", T.boom3, 0, 0.15); on("gelombangnya", T.round, 0, 0.1); on("bergerak", T.needle, 0, 0.05); on("tumbuh", T.grow, 0, 0.4);

// rule 2: ships only from threejs-worldgen
const src = ["sets", "film"].map((f) => readFileSync(`shorts/krakatau/${f}.ts`, "utf8")).join("\n"), baked = readFileSync("public/vehicles/index.json", "utf8");
for (const s of ["gunboat", "mail_ship", "perahu", "sloop"]) ok(baked.includes(`"${s}"`) && SHIPS.includes(s), `${s} is baked from worldgen, and the film loads it`);
const sculta = /(farShip|"dinghy"|"ship"|"rowboat|props\/ship)/.exec(src); ok(!sculta, `no ship from Sculta or from the kit's own code${sculta ? `: ${sculta[0]}` : ""}`);
// rule 3: nobody stands in the way of the wave, nobody in the grey days
ok(SHOTS.filter((s, i) => START[i] >= 29 && START[i] < 40).every((s) => s.actors.length === 0), "no person in the blast, the wave and the days after");
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
