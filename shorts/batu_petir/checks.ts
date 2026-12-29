// Batu Petir · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/batu_petir/checks.ts --bundle --platform=node --outfile=out/batu_petir/checks.cjs --log-level=error && node out/batu_petir/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { DUDUK, END, FRAMES, KETUK, KURANG, NOL, OH, OK, SHOTS, START, T } from "./film";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/batu_petir/${f}.ts`, "utf8")]));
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
// the loop: the last picture is the first: the same camera over the table, the same fist in the same glass before the same sleeper
{ const L = SHOTS.length - 1, a = poseOf(SHOTS[0].actors[0], 0, NOL(OH)[0]), b = poseOf(SHOTS[L].actors[0], END - START[L], NOL(OK)[0]), rel = (v: number[], o: number[], k: number) => v.map((x, i) => x * k - o[i]), p = camOf(SHOTS, 0, 0), q = camOf(SHOTS, L, END - START[L]), far = (u: number[], v: number[]) => 100 * Math.hypot(...u.map((x, i) => x - v[i])), c = far(rel(p.pos, OH, 1), rel(q.pos, OK, 1)) + far(rel(p.target, OH, 1), rel(q.target, OK, 1)); ok(c < 2 && Math.abs(p.fov - q.fov) < 0.1, `over the table the last camera is the first one (${c.toFixed(1)} cm apart)`); const h = far(rel(a.handL, OH, 0.5), rel(b.handL, OK, 0.5)), k = far(rel(a.hips, OH, 0.5), rel(b.hips, OK, 0.5)); ok(h < 1.5 && k < 3, `the fist is where it was in the first picture (${h.toFixed(1)} cm), and so is he (${k.toFixed(1)} cm)`); }
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("mengantre", T.antre, 0, 0.1); on("masuk", T.masuk, 0, 0.1); on("petir", T.guruh, 0, 0.1); on("menyambar", T.petir, 0, 0.1); on("batu", T.batu, 0, 0.1); on("kepalan", T.kepal, 0, 0.15); on("dicelupkan", T.celup, 0, 0.1); on("meminumnya", T.minum, 0, 0.1); on("panasku", T.turun, 0, 0.1); on("sepuluh", T.sepuluh, 0, 0.1); on("ribuan", T.ribuan, 1, 0.1); on("botol", T.botol, 0, 0.1); on("ember", T.ember, 0, 0.1); on("galon", T.galon, 0, 0.1); on("kelas", T.kelas, 0, 0.1); on("tertidur", T.tidur, 0, 0.1); on("memegang", T.pegang, 0, 0.1); on("mencelupkannya", T.celup2, 0, 0.1); on("lagi", T.celup3, 0, 0.2); on("berdesakan", T.desak, 0, 0.1); on("meninggal", T.hening, 0, 0.1); on("ditutup", T.tutup, 0, 0.1); on("datang", T.datang, 1, 0.1); on("semua", T.tanya, 0, 0.1); on("parah", T.parah, 0, 0.1); on("reda", T.reda, 0, 0.55); on("memukul", KETUK[0], 0, 0.1); on("reda", T.terang, 1, 0.1); on("pancinya", T.panci, 0, 0.35); on("dipuji", T.puji, 0, 0.1); on("bercerita", T.cerita, 0, 0.1); on("pulang", T.pulang, 0, 0.7); on("aku", T.aku, 0, 0.1); on("duduk", T.duduk, 0, 0.1); on("tertidur", T.tidur2, 1, 0.1); on("gelas", T.gelas, 0, 0.1); on("kiri", T.kiri, 0, 0.1); on("kanan", T.kanan, 0, 0.1); on("meminumnya", T.minum2, 1, 0.1);
// the close-ups on the two who speak
const TALKS = SHOTS.flatMap((s, i) => talksOf(s).map((q) => ({ i, ...q }))); ok(TALKS.length === 2, `the camera zooms in on everybody who speaks: ${TALKS.length} (the neighbour, the boy)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = camOf(SHOTS, q.i, t), p = onScreen(c, headOf(poseOf(SHOTS[q.i].actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${(START[q.i] + q.a).toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
// hands
{ KURANG.length = 0; SHOTS.forEach((s, i) => { for (let f = 0; f < s.len * FPS; f += 2) s.actors.forEach((a) => poseOf(a, f / FPS, camOf(SHOTS, i, f / FPS).pos)); }); const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 4, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END, KETUK).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/city\("kampung"/.test(src.sets) && /model\("petir_balai"/.test(src.sets) && /grove\(/.test(src.sets) && /model\("tank_truck"/.test(src.film), "village and truck from worldgen, trees from ProcThreeTree, the pavilion from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const script = readFileSync("shorts/batu_petir/script_id.txt", "utf8"); ok(!/ponari|jombang|dukun|suci|keramat/i.test(script), "the voice names neither the boy nor the place"); const up = readFileSync("shorts/batu_petir/UPLOAD.md", "utf8"); ok(/dokter/i.test(up) && /rekaan/i.test(up), "UPLOAD.md sends the ill to a doctor and says that the people are invented"); }
{ const S = cuesOf(T, START, END, KETUK), a = T.hening - 0.2, b = T.tutup - 0.05, loud = [...S.CUES.filter((c) => c.t > a && c.t < b && c.s !== "whoosh/soft"), ...S.BEDS.filter((q) => q.a < b && q.b > a + 0.2)]; ok(!loud.length, `not a sound from the word "meninggal" to the shut gate (${loud.map((c) => c.s).join(" ")})`); }
{ let up = 9; const d = SHOTS[11], c = d.len - 1; up = Math.abs(poseOf(d.actors[0], c, [0, 1, 3]).hips[1] / 2 - OH[1] - DUDUK); ok(up < 0.06, `he sits on his bench (${(100 * up).toFixed(0)} cm)`); }
{ const S = cuesOf(T, START, END, KETUK), all = [...S.CUES, ...S.BEDS].map((c) => c.s).join(" "); ok(!/gun|scream|siren|crowd|explosion|hurt/.test(all), "no shot, no scream, no siren, no crowd in the sound"); const W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)), at = START.slice(1); ok(W.length === at.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - at[i]) < 0.01), `a whoosh only where the scene changes: ${W.length} of ${at.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
