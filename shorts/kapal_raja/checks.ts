// Kapal Raja · CHECKS. The take in numbers: no cut, no picture faster than 150 px per frame (the fastest whip of the boat reference: 144), no hole that opens on the next place, the camera never goes into the ground or through a head, the last picture is
// the first, what is seen comes on its word; and the rules of RULES.md.
//   npx esbuild shorts/kapal_raja/checks.ts --bundle --platform=node --outfile=out/kapal_raja/checks.cjs --log-level=error && node out/kapal_raja/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { TALKS, END, FRAMES, SHOTS, START, T } from "./film";
import { BALAI, GALANGAN, GELADAK, LOW, MUSEUM } from "./sets";
import { PEOPLE } from "./people";
import { PEOPLE as SUN } from "../air_mancur/people";
import { PEOPLE as BALL } from "../bola_kosong/people";
import WORDS from "./words_id.json";
import TRACK from "./kamera.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.every((s) => !s.gate) && !/opening\(|userData\.gate/.test(readFileSync("shorts/kapal_raja/film.ts", "utf8")), "no place opens in a hole of another (the user): the camera whips over");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  /** the picture's speed is measured against what the camera rides with */ const cam = (t: number) => { const c = camOf(SHOTS, i, t), d = s.carry?.(t) ?? [0, 0, 0]; return { ...c, pos: c.pos.map((v, j) => v - d[j]) as typeof c.pos, target: c.target.map((v, j) => v - d[j]) as typeof c.pos }; };
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0);
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(cam(t - 1 / FPS), cam(t)); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { /* the lens he holds is the door to the next place */ if ((i === 2 && a === s.actors[0] && t > s.len - 1.1) || (i === 11 && a === s.actors[2] && t > s.len - 1.1)) continue; const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) continue; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as [number, number, number])).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[s.actors.indexOf(a)] += 1 / FPS; when[s.actors.indexOf(a)] = START[i] + t; } }
    const h = c.pos[1] - (s.set.startsWith("teluk") && c.pos[2] < 0 ? LOW : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("enam", T.guns, 0, 0.1); on("satu", T.one, 0, 0.1); on("bawahnya", T.whisper, 0, 0.1); on("kapal", T.never, 2, 0.1); on("berlari", T.run1, 0, 0.1); on("miring", T.lean1, 0, 0.3); on("miring", T.lean2, 1, 0.3); on("berpegangan", T.lean3, 0, 0.3); on("berhenti", T.stop, 0, 0.1);
on("sabar", T.slam, 0, 0.1); on("melambai", T.wave, 0, 0.1); on("meriam", T.salute, 1, 0.1); on("miring", T.tilt1, 2, 0.1); on("tegak", T.up1, 0, 0.2); on("bangun", T.down, 0, 0.1); on("kecil", T.small, 1, 0.3); on("bawah", T.low, 1, 0.5); on("boneka", T.push1, 0, 0.3); on("didorong", T.push2, 0, 0.1); on("berat", T.top, 1, 0.1); on("perutnya", T.belly, 0, 0.1);
on("menyerbu", T.flood, 0, 0.2); on("tenggelam", T.sink, 0, 0.1); on("marah", T.angry, 0, 0.1); on("siapa", T.who, 0, 0.1); on("ukurannya", T.size, 0, 0.1); on("raja", T.king, 4, 0.1); on("tidak", T.none, 4, 0.1); on("utuh", T.whole, 0, 0.5); on("tidak", T.half, 5, 0.1);

const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/kapal_raja/${f}.ts`, "utf8")]));
// rule 1: ships and town from threejs-worldgen
ok(/loadVehicles\(url, \["royal_warship"/.test(src.film) && /loadCity\(url, "oldtown"\)/.test(src.film), "the ships and the town are baked from worldgen");
// rule 2: no other king of the shorts looks like him
const K = JSON.stringify(PEOPLE.raja); ok(![SUN, BALL].some((L) => Object.values(L).some((p) => JSON.stringify(p) === K)), "the king wears no other king's look");
// rule 4: the voice as it was read
ok(WORDS.length === 194, `${WORDS.length} words, as recorded`);
// rule 5: nothing modern in 1628
ok(!/drill|tugboat|barge/.test(src.sets.slice(src.sets.indexOf("export const galangan"), src.sets.indexOf("export const tenda"))), "no machine in the shipbuilder's room");
// rule 6: the raised ship has only stumps
ok(/royal_warship_wreck/.test(src.sets + src.things), "the ship of 1961 is the wreck without masts");
{ let swings = 0; for (let f = 1; f < TRACK.ride.length - 1; f++) { const a = TRACK.ride[f][0] - TRACK.ride[f - 1][0], b = TRACK.ride[f + 1][0] - TRACK.ride[f][0]; if (a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > 0.004) swings++; } ok(swings < 4, `the camera does not stutter: ${swings} pictures where it swings back at once`); }
// the user: the camera pushes in on the one who speaks, and sways less
const faceAt = (s: number, style: unknown) => { let i = START.length - 1; while (i && s < START[i]) i--; const a = SHOTS[i].actors.find((x) => x.style === style)!, t = s - START[i], c = camOf(SHOTS, i, t), q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], h = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + 0.78 * v), tan = Math.tan((c.fov * Math.PI) / 360); lens.fov = c.fov; lens.up.set(0, 1, 0); lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(h as [number, number, number])).project(lens); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / Math.hypot(...c.pos.map((v, j) => v - h[j])) / tan }; };
ok(TALKS.length === 5 && TALKS.every((q) => !q.open), "five lines are spoken by the people");
for (const q of TALKS) { const p = faceAt((q.a + q.b) / 2, q.style), w = faceAt(q.a - 0.55, q.style); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${q.a.toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height (${(100 * w.tall).toFixed(0)} % before), at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}`); }
{ const roll = TRACK.ride.map((r) => Math.abs(r[3])).sort((a, b) => a - b), jolt = Math.max(0, ...TRACK.ride.slice(1).map((r, f) => Math.abs(r[0] - TRACK.ride[f][0]))); ok(roll[Math.floor(0.9 * roll.length)] < 1 && jolt < 0.012, `a calm camera: it leans ${roll[Math.floor(0.9 * roll.length)].toFixed(2)} degrees at most in 9 of 10 pictures, swings ${jolt.toFixed(4)} rad a picture at most`); }
{ const Q = shakesOf(cuesOf(T, START, END).CUES); ok(Q.length === JOLTS.length && Q.every((q) => q.px >= 7) && SHOTS.every((s) => !s.hits), `the camera shakes only on the ${JOLTS.length} jolts of the story (${Q.map((q) => q.t.toFixed(1)).join(" ")} s)`); }
ok(T.scope >= TALKS[2].b, `the spyglass comes up after the last word of the admiral (${T.scope} s, he speaks until ${TALKS[2].b.toFixed(2)})`);
// the user: shadows fall away from the lamp; where the sun comes in, it comes through the window that is there
ok(GELADAK.sunShadow === 0 && MUSEUM.sunShadow === 0, "in the closed rooms only the lamps throw shadows");
ok(GALANGAN.sun[2] < 0 && (GALANGAN.sunShadow ?? 1) <= 0.5 && BALAI.sun[0] < 0, "in the workshop and the council room the sun stands behind the window it shines through");
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
