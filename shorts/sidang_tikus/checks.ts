// Sidang Tikus · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/sidang_tikus/checks.ts --bundle --platform=node --outfile=out/sidang_tikus/checks.cjs --log-level=error && node out/sidang_tikus/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, seenPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { ada, BAGIAN, CAHAYA, END, FRAMES, gelap, KELUAR, KURANG, NOL, PINDAH, SHOTS, SORAKAN, T, WARGA_ADA } from "./film";
import { DUDUK, GEROBAK, KURSI, lantai, LORONG, PANEN, PONDOK, RUMAH, TONG } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "people", "tikus"].map((f) => [f, readFileSync(`shorts/sidang_tikus/${f}.ts`, "utf8")]));
ok(SHOTS.length === 1 && !SHOTS[0].cut && !SHOTS[0].gate, "ONE WORLD: the film is one shot; the camera really flies from place to place");
const GANTI = SHOTS[0].cam.filter((q) => q.whip).map((q) => q.f / FPS); ok(GANTI.length === 0 && GANTI.every((g, i) => Math.abs(g - PINDAH[i]) < 0.02), `the whole story is one square, the camera never whips: ${GANTI.map((g) => g.toFixed(1)).join(" ")} s`);
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
/** a child is drawn at 0.72 round its hips: its head is lower */
const KECIL = 0.78 * 0.72, anak = (x: { style: { size?: number } }) => !!x.style.size;
const headOf = (q: ReturnType<typeof poseOf>, kecil = false) => { const [r, l] = q.lean ?? [0, 0]; return [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + (kecil ? KECIL : 0.78) * v); };
const onScreen = (c: ReturnType<typeof camOf>, h: number[]) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(h[0], h[1], h[2]).project(lens); const d = Math.hypot(...c.pos.map((v, j) => v - h[j])); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / d / Math.tan((c.fov * Math.PI) / 360), d, front: on2.z < 1 }; };
/** the take in eight shares of the same length: BAGIAN_KE=0,1 */
const PARUH = Array.from({ length: 8 }, (_, i) => (i * END) / 8);
const [F] = SHOTS, cam = (t: number) => camOf(SHOTS, 0, t), awal = PARUH; let mulai = 0; const BAGIAN_OF = BAGIAN.flatMap((b) => b.actors.map(() => b.i));
/** BAGIAN_KE=3,4: only the path through these parts (the slow half of the checks can run in shares) */
const KE = process.env.BAGIAN_KE?.split(",").map(Number);
PARUH.forEach((_, i) => {
  if (KE && !KE.includes(i)) return;
  let top = [0, 0], near = [9, 0], low = [9, 0]; const mine = F.actors, under = mine.map(() => 0), when = mine.map(() => 0), a = awal[i], z = awal[i + 1] ?? END;
  for (let f = Math.max(1, Math.round((a - 0.5) * FPS)); f < z * FPS; f++) {
    const t = f / FPS, c = cam(t), p = seenPx(cam(t - 1 / FPS), c, false, F.cam.find((q) => !q.via && q.f >= f - 14)?.deep); if (p > top[0] && !false) top = [p, t]; { const [x, y, z] = c.pos, h = y - lantai(x, z); if (h < low[0]) low = [h, t]; }
    F.actors.forEach((x, n) => { if (!ada(BAGIAN_OF[n], t)) return; const h = headOf(poseOf(x, t, c.pos), anak(x)); if (h[1] < -50) return; const q = onScreen(c, h); if (q.d < near[0]) near = [q.d, t]; const m = mine.indexOf(x), w = WORDS.find((o) => t >= o.a && t < o.b), R = q.tall / 2; void n; if (m >= 0 && t >= a && ada(BAGIAN_OF[n], t) && w && q.front && R > 0.022 && Math.abs(q.x) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(q.y + R, 0.722) - Math.max(q.y - R, 0.675) > 0.012) { under[m] += 1 / FPS; when[m] = t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `share ${i}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `share ${i}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.035, `share ${i}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `share ${i}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
if (KE && !KE.includes(99)) { console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0); }
// nobody comes or goes while the lens sees him (a jump of 200 px a frame hides nothing here: he must be out of the picture)
{ const L: string[] = []; mulai = 0; for (const b of BAGIAN) for (const x of b.actors) for (let f = 1; f < FRAMES; f++) { const t = f / FPS, here = (q: number) => ada(b.i, q) && poseOf(x, q, [0, 1, 4]).hips[1] > -99, now = here(t), was = here(t - 1 / FPS); if (now === was ) continue; const s = now ? t : t - 1 / FPS, c = cam(s), q = onScreen(c, headOf(poseOf(x, s, c.pos), anak(x))); if (q.front && Math.abs(q.x) < 0.5 + 0.35 * q.tall && Math.abs(q.y - 0.5) < 0.5 + 1.6 * q.tall && q.d < 40) L.push(`part ${b.i} ${now ? "comes" : "goes"} ${t.toFixed(2)} s (${q.d.toFixed(0)} m, x ${q.x.toFixed(2)})`); } ok(!L.length, `nobody comes or goes in the picture ${L.slice(0, 6).join("; ")}`); }
// the loop: the last picture is the first: the same camera, a pair of feet that dance
{ const p = cam(0), q = cam(END), d = (c: typeof p) => { const v = c.target.map((x, k) => x - c.pos[k]), l = Math.hypot(...v); return v.map((x) => x / l); }, w = 100 * Math.hypot(...d(p).map((x, k) => x - d(q)[k])), e = 100 * Math.hypot(...p.pos.map((x, k) => x - q.pos[k])); ok(w < 2 && e < 5 && Math.abs(p.fov - q.fov) < 0.1 && NOL.length === 2, `the last camera is the first one (${e.toFixed(1)} cm, ${w.toFixed(1)} % of the direction)`); }
// the things that change place do so while the lens is elsewhere
{ const lihat = (t: number, p: number[], r: number) => { const c = cam(t); lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); const v = new THREE.Vector3(...p).applyMatrix4(lens.matrixWorldInverse), a = Math.tan((c.fov * Math.PI) / 360), z = -v.z; return z > -r && Math.abs(v.x) < a * (9 / 16) * Math.max(0, z) + 1.15 * r && Math.abs(v.y) < a * Math.max(0, z) + 1.15 * r; };
  for (const [n, t, p, r] of [["the chart goes", 36.2, [1.6, 1.4, -9.15], 1.3], ["the first cobweb comes", 21, [KURSI[0], 1.8, KURSI[2]], 0.5], ["the second cobweb comes", 36, [KURSI[0], 1.8, KURSI[2]], 0.5], ["the cobwebs, the board, the inkwell, the cat of the court go", 64, [-1, 1.8, -9.3], 1.6], ["the cat comes to the bench", 50, [0.95, 1.8, -10.2], 0.5], ["the cats go", 49.5, [TONG[0], 1, TONG[2]], 0.6], ["the cats come", 40, [PONDOK[0], 2.2, PONDOK[2]], 1.2], ["the cats come", 40, [GEROBAK[0], 0.3, GEROBAK[2]], 0.6], ["the lane comes", 44, [LORONG[0], 1, LORONG[2]], 3], ["the lane goes", 56.4, [LORONG[0], 1, LORONG[2]], 3], ["the stand comes", 58, [-2.6, 1, 0.6], 1.6], ["the stand goes", 67.9, [-2.6, 1, 0.6], 1.6], ["the mice of the harvest go", 13.2, [PANEN[0], 0.5, PANEN[2]], 1.6], ["the mouse at home comes", 17, [RUMAH[0], 0.4, RUMAH[2]], 1], ["the mouse at home goes", 24.3, [RUMAH[0], 0.4, RUMAH[2]], 1]] as [string, number, number[], number][]) ok(!lihat(t, p, r), `${n} while the lens looks elsewhere (${t} s)`); void DUDUK; }
ok(gelap(60) === 0 && gelap(69) === 1 && gelap(END) === 0 && WARGA_ADA(60) === 1 && WARGA_ADA(69) === 0 && SORAKAN(62) > 0.9 && KELUAR[0] === 63.7, "day, night from 67.6 s, day again in the last picture; the people go home at night");
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.15) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("membela", T.membela, 0, 0.4); on("menghabiskan", T.habis, 0, 0.3) ;on("hakim", T.hakim); on("pemuda", T.pemuda); on("tertawa", T.tertawa, 0, 0.3); on("keju", T.keju); on("gereja", 21.3); on("kosong", T.kosong); on("ribuan", T.lubang, 0, 0.35); on("menggaruk", T.garuk, 0, 0.35); on("desa", T.desa, 0, 0.3); on("kosong", T.kosong2, 1); on("jendela", T.jendela); on("kucing", T.k1, 1); on("atap", T.atap, 0, 0.45); on("gerobak", T.gerobak, 0, 0.5); on("harimau", 50.84, 0, 0.3); on("menolak", T.tolak, 0, 0.45); on("kucingnya", 56.0, 0, 0.35); on("ditunda", T.tunda - 0.7, 0, 0.4); on("bebas", T.bebas); on("terkenal", T.terkenal, 0, 0.6); on("gelap", T.gelap, 0, 0.35); on("krik", T.krik1); on("krik", T.krik2, 1); on("krik", T.krik3, 2); on("datang", 72.9, 2, 0.5);
// the close-up on the one who speaks
const TALKS = talksOf(F); ok(TALKS.length === 5, `the camera zooms in on everybody who speaks: ${TALKS.length} times (the prosecutor twice, the lawyer three times)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = cam(t), p = onScreen(c, headOf(poseOf(F.actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${q.a.toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
{ KURANG.length = 0; let n0 = 0, dekat = [9, 0]; for (const b of BAGIAN) { const mine = F.actors.slice(n0, (n0 += b.actors.length)); if (process.env.TANGAN && b.i !== +process.env.TANGAN) continue; /* the slow one: one run a part, TANGAN=0..7 */ for (let f = 0; f < END * FPS; f += 3) { const t = f / FPS; if (!ada(b.i, t) || !mine.length) continue; const c = cam(t).pos; mine.forEach((x) => { const h = poseOf(x, t, c).hips, d = Math.hypot(c[0] - h[0] * 0.5, c[2] - h[2] * 0.5), y = c[1] - h[1] * 0.5; if (h[1] > -9 && y > -0.9 && y < 1.1 && d < dekat[0]) dekat = [d, t]; }); } } const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 5, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); ok(dekat[0] > 0.45, `the lens flies through nobody: ${dekat[0].toFixed(2)} m from the nearest body (${dekat[1].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
/** how far (m) a point lies outside the square that throws shadows, as fit() in look.ts lays it: across the sun, r to each side */
const diLuar = (tengah: number[], p: number[], sun: number[], r: number) => { const d = new THREE.Vector3(...sun).normalize(), ex = new THREE.Vector3(0, 1, 0).cross(d).normalize(), ey = d.clone().cross(ex), q = new THREE.Vector3(...p).sub(new THREE.Vector3(...tengah)); return Math.max(Math.abs(q.dot(ex)), Math.abs(q.dot(ey))) - r; };
// the light and the shadows change place while the camera flies (or whips), never before it has left: at 13.1 and 52.4 s every shadow on the ground vanished in a standing picture
CAHAYA.forEach(([t, k], i) => { if (!i) return; const [, l] = CAHAYA[i - 1], luar = diLuar(BAGIAN[k].focus(t), BAGIAN[l].focus(t), BAGIAN[k].look(t).sun, BAGIAN[k].r(t)), a = cam(t - 1 / 60).pos, b = cam(t + 1 / 60).pos, v = 30 * Math.hypot(...a.map((x, n) => x - b[n])); ok(v > 4, `the shadows change place at ${t.toFixed(2)} s (part ${l} to ${k}, the old middle ${luar.toFixed(1)} m outside), the camera flies at ${v.toFixed(1)} m/s`); });
if (!process.env.TANGAN) { /* slow: once is enough */ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/realAnimal\("cat_ginger"/.test(src.film) && /city\("royaltown"/.test(src.sets) && /plants\(\["maple"/.test(src.sets) && /model\("st_"/.test(src.sets), "the cats from procedural-animals, the town from worldgen, trees from ProcThreeTree, court and things from Sculta");
ok(!/rat_giant|"rat"/.test(src.film) && /own design/.test(src.tikus) && /fur_slate: BULU/.test(src.tikus) && /color: "#9c5f34"/.test(src.tikus), "the mice are brown cartoon mice of our own design");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const s = readFileSync("shorts/sidang_tikus/script_id.txt", "utf8"); ok(/konon/i.test(s) && !/autun|chasseneu|perancis|15\d\d/i.test(s), "the voice says konon, and names nobody, no year and no place"); }
{ const S = cuesOf(T, END), W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)); ok(W.length === PINDAH.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - PINDAH[i]) < 0.02), `a whoosh only where the scene changes: ${W.length} of ${PINDAH.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
