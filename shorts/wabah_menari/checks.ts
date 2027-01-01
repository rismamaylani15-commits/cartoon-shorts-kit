// Wabah Menari · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/wabah_menari/checks.ts --bundle --platform=node --outfile=out/wabah_menari/checks.cjs --log-level=error && node out/wabah_menari/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, seenPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import JALAN from "./jalan.json";
import { ada, BAGIAN, END, FRAMES, KURANG, lintasan, MULAI, NOL, O, PINDAH, RAMAI30, RAMAI400, SHOTS, START, T } from "./film";
import { BALAI, diBalai, KAPEL, lantai, PANCI, PANGGUNG } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "people"].map((f) => [f, readFileSync(`shorts/wabah_menari/${f}.ts`, "utf8")]));
ok(SHOTS.length === 1 && !SHOTS[0].cut && !SHOTS[0].gate, "ONE WORLD: the film is one shot; the camera really flies from place to place");
const GANTI = SHOTS[0].cam.filter((q) => q.whip).map((q) => q.f / FPS); ok(GANTI.length === 0 && GANTI.every((g, i) => Math.abs(g - PINDAH[i]) < 0.02), `the whole story is one square, the camera never whips: ${GANTI.map((g) => g.toFixed(1)).join(" ")} s`);
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
/** a child is drawn at 0.72 round its hips: its head is lower */
const KECIL = 0.78 * 0.72, anak = (x: { style: { size?: number } }) => !!x.style.size;
const headOf = (q: ReturnType<typeof poseOf>, kecil = false) => { const [r, l] = q.lean ?? [0, 0]; return [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + (kecil ? KECIL : 0.78) * v); };
const onScreen = (c: ReturnType<typeof camOf>, h: number[]) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(h[0], h[1], h[2]).project(lens); const d = Math.hypot(...c.pos.map((v, j) => v - h[j])); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / d / Math.tan((c.fov * Math.PI) / 360), d, front: on2.z < 1 }; };
const [F] = SHOTS, cam = (t: number) => camOf(SHOTS, 0, t), awal = START; let mulai = 0; const BAGIAN_OF = BAGIAN.flatMap((b) => b.actors.map(() => b.i));
/** BAGIAN_KE=3,4: only the path through these parts (the slow half of the checks can run in shares) */
const KE = process.env.BAGIAN_KE?.split(",").map(Number);
BAGIAN.forEach((b, i) => {
  if (KE && !KE.includes(i)) { mulai += b.actors.length; return; }
  let top = [0, 0], near = [9, 0], low = [9, 0]; const mine = F.actors.slice(mulai, (mulai += b.actors.length)), under = mine.map(() => 0), when = mine.map(() => 0), a = awal[i], z = awal[i + 1] ?? END;
  for (let f = Math.max(1, Math.round((a - 0.5) * FPS)); f < z * FPS; f++) {
    const t = f / FPS, c = cam(t), p = seenPx(cam(t - 1 / FPS), c, false, F.cam.find((q) => !q.via && q.f >= f - 14)?.deep); if (p > top[0] && !false) top = [p, t]; { const [x, y, z] = c.pos, h = y - lantai(x, z); if (h < low[0]) low = [h, t]; }
    F.actors.forEach((x, n) => { if (!ada(BAGIAN_OF[n], t)) return; const h = headOf(poseOf(x, t, c.pos), anak(x)); if (h[1] < -50) return; const q = onScreen(c, h); if (q.d < near[0]) near = [q.d, t]; const m = mine.indexOf(x), w = WORDS.find((o) => t >= o.a && t < o.b), R = q.tall / 2; void n; if (m >= 0 && t >= a && w && q.front && R > 0.022 && Math.abs(q.x) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(q.y + R, 0.722) - Math.max(q.y - R, 0.675) > 0.012) { under[m] += 1 / FPS; when[m] = t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `part ${b.i}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `part ${b.i}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.035, `part ${b.i}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `part ${b.i}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
if (KE && !KE.includes(99)) { console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0); }
// nobody comes or goes while the lens sees him (a jump of 200 px a frame hides nothing here: he must be out of the picture)
{ const L: string[] = []; mulai = 0; for (const b of BAGIAN) for (const x of b.actors) for (let f = 1; f < FRAMES; f++) { const t = f / FPS, now = ada(b.i, t), was = ada(b.i, t - 1 / FPS); if (now === was ) continue; const s = now ? t : t - 1 / FPS, c = cam(s), q = onScreen(c, headOf(poseOf(x, s, c.pos), anak(x))); if (q.front && Math.abs(q.x) < 0.5 + 0.35 * q.tall && Math.abs(q.y - 0.5) < 0.5 + 1.6 * q.tall && q.d < 40) L.push(`part ${b.i} ${now ? "comes" : "goes"} ${t.toFixed(2)} s (${q.d.toFixed(0)} m, x ${q.x.toFixed(2)})`); } ok(!L.length, `nobody comes or goes in the picture ${L.slice(0, 6).join("; ")}`); }
// the loop: the last picture is the first: the same camera, a pair of feet that dance
{ const p = cam(0), q = cam(END), d = (c: typeof p) => { const v = c.target.map((x, k) => x - c.pos[k]), l = Math.hypot(...v); return v.map((x) => x / l); }, w = 100 * Math.hypot(...d(p).map((x, k) => x - d(q)[k])), e = 100 * Math.hypot(...p.pos.map((x, k) => x - q.pos[k])); ok(w < 2 && e < 5 && Math.abs(p.fov - q.fov) < 0.1 && NOL.length === 2, `the last camera is the first one (${e.toFixed(1)} cm, ${w.toFixed(1)} % of the direction)`); }
// the things that change place do so while the lens is elsewhere
{ const lihat = (t: number, p: number[], r: number) => { const c = cam(t); lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); const v = new THREE.Vector3(...p).applyMatrix4(lens.matrixWorldInverse), a = Math.tan((c.fov * Math.PI) / 360), z = -v.z; return z > -r && Math.abs(v.x) < a * (9 / 16) * Math.max(0, z) + 1.15 * r && Math.abs(v.y) < a * Math.max(0, z) + 1.15 * r; };
  for (const [n, t, p, r] of [["the wreck of the stage goes", 64.3, [PANGGUNG[0], 0.5, PANGGUNG[2] + 1], 3], ["the shoes and the candle go", 48, [-5.5, 0.2, 2.3], 0.5], ["the shoes and the candle come", 31, [-5.5, 0.2, 2.3], 0.5], ["the pot comes", 43.8, [PANCI[0], 0.7, PANCI[2]], 0.7], ["the pot goes", 62, [PANCI[0], 0.7, PANCI[2]], 0.7], ["the cart comes", 60.25, [5.5, 1, -3.4], 2.6], ["the cart goes", 69, [-10.2, 1, -1.45], 2.6], ["the red shoes go", 69, [KAPEL[0] + 3, 0.2, KAPEL[2]], 1.5], ["the trumpet leaves the player's hand", 60.95, diBalai([0, 0, 0]), 1]] as [string, number, number[], number][]) ok(!lihat(t, p, r), `${n} while the lens looks elsewhere (${t} s)`); }
ok(RAMAI30(15) === 0 && RAMAI30(20) === 1 && RAMAI400(30) === 0 && RAMAI400(37.5) === 1 && RAMAI400(67.6) === 0 && RAMAI30(67.6) === 0, "nobody at first, thirty in a week, four hundred after the stage, an empty square at the end"); void BALAI;
{ const J = JALAN as number[][][], lari = Math.max(...[lintasan(18), lintasan(34)].map((L, i) => L.length !== J[i].length ? 9 : Math.max(...L.flatMap((q, k) => q.map((v, n) => Math.abs(v - J[i][k][n]))))));
  ok(lari < 0.15, `the crowd keeps clear of the way of the lens: jalan.json is ${lari.toFixed(2)} m off this camera`); }
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.15) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("menari", T.menari); on("berhenti", T.berhenti); on("musik", T.musik); on("tertawa", T.tertawa); on("terbenam", T.terbenam); on("terbit", T.terbit); on("lecet", T.lecet); on("tolong", T.tolong); on("mengetuk", T.ketuk); on("satu", T.satu); on("lima", T.lima); on("tiga", T.tigapuluh); on("senang", T.senang); on("panik", T.panik); on("obatnya", T.obat); on("panggung", T.panggung); on("drum", T.drum); on("terompet", T.terompet); on("penari", T.penari); on("banjir", T.banjir); on("hujan", T.hujan); on("empat", T.empatratus); on("ambruk", T.ambruk); on("bangun", T.bangun); on("menurut", T.menurut); on("takut", T.takut); on("kelaparan", T.lapar); on("kutukan", T.kutukan); on("menumpuk", T.numpuk); on("panci", T.panci); on("meledak", T.meledak); on("melihat", T.lihat); on("dirobohkan", T.roboh); on("dilarang", T.dilarang); on("gerobak", T.gerobak); on("suci", T.suci); on("merah", T.merah); on("diam", T.diam); on("sunyi", T.sunyi); on("tuk", T.tuk1); on("tuk", T.tuk2, 1); on("tuk", T.tuk3, 2); on("mengetuk", T.mengetuk, 1);
// the close-up on the one who speaks
const TALKS = talksOf(F); ok(TALKS.length === 1, `the camera zooms in on everybody who speaks: ${TALKS.length} (the mayor)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = cam(t), p = onScreen(c, headOf(poseOf(F.actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${q.a.toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
{ KURANG.length = 0; let n0 = 0, dekat = [9, 0]; for (const b of BAGIAN) { const mine = F.actors.slice(n0, (n0 += b.actors.length)); if (process.env.TANGAN && b.i % 4 !== +process.env.TANGAN) continue; /* the slow one: four runs at the same time, TANGAN=0..3 */ for (let f = 0; f < END * FPS; f += 3) { const t = f / FPS; if (!ada(b.i, t) || !mine.length) continue; const c = cam(t).pos; mine.forEach((x) => { const h = poseOf(x, t, c).hips, d = Math.hypot(c[0] - h[0] * 0.5, c[2] - h[2] * 0.5), y = c[1] - h[1] * 0.5; if (h[1] > -9 && y > -0.9 && y < 1.1 && d < dekat[0]) dekat = [d, t]; }); } } const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 5, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); ok(dekat[0] > 0.45, `the lens flies through nobody: ${dekat[0].toFixed(2)} m from the nearest body (${dekat[1].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
/** how far (m) a point lies outside the square that throws shadows, as fit() in look.ts lays it: across the sun, r to each side */
const diLuar = (tengah: number[], p: number[], sun: number[], r: number) => { const d = new THREE.Vector3(...sun).normalize(), ex = new THREE.Vector3(0, 1, 0).cross(d).normalize(), ey = d.clone().cross(ex), q = new THREE.Vector3(...p).sub(new THREE.Vector3(...tengah)); return Math.max(Math.abs(q.dot(ex)), Math.abs(q.dot(ey))) - r; };
// the light and the shadows change place while the camera flies (or whips), never before it has left: at 13.1 and 52.4 s every shadow on the ground vanished in a standing picture
MULAI.forEach((t, i) => { const lompat = (q: number) => BAGIAN[q].focus(t).map((v, k) => v + O[q][k]); if (t > 0) console.log(`     part ${i}: the old place lies ${diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)).toFixed(1)} m outside the new shadows`); if (t <= 0 || diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)) < 0) return; const a = cam(t - 1 / 60).pos, b = cam(t + 1 / 60).pos, v = 30 * Math.hypot(...a.map((x, k) => x - b[k])); ok(v > 4, `part ${i}: the shadows change place at ${t.toFixed(2)} s, the camera flies at ${v.toFixed(1)} m/s`); });
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/realAnimal\("horse"/.test(src.film) && /city\("royaltown"/.test(src.sets) && /plants\(\["maple"/.test(src.sets) && /model\("wm_"/.test(src.sets), "the horse from procedural-animals, the town from worldgen, trees from ProcThreeTree, the things of the story from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const s = readFileSync("shorts/wabah_menari/script_id.txt", "utf8"); ok(!/strasbourg|perancis|1518|troffea|vitus/i.test(s), "the voice names nobody and no place"); }
{ const S = cuesOf(T, START, END), W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)); ok(W.length === PINDAH.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - PINDAH[i]) < 0.02), `a whoosh only where the scene changes: ${W.length} of ${PINDAH.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
