// Pohon Ténéré · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/pohon_tenere/checks.ts --bundle --platform=node --outfile=out/pohon_tenere/checks.cjs --log-level=error && node out/pohon_tenere/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, seenPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { ada, BAGIAN, END, FOKUS, FRAMES, KIBAS, KURANG, MULAI, NOL, O, PINDAH, pohonA, SHOTS, START, T, tempat, XT } from "./film";
import { LINTAS, tanah } from "./sets";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/pohon_tenere/${f}.ts`, "utf8")]));
ok(SHOTS.length === 1 && !SHOTS[0].cut && !SHOTS[0].gate, "ONE WORLD: the film is one shot; the camera really flies from place to place");
const GANTI = SHOTS[0].cam.filter((q) => q.whip).map((q) => q.f / FPS); ok(GANTI.length === 4 && GANTI.every((g, i) => Math.abs(g - PINDAH[i]) < 0.02), `the camera whips only into another place or time: ${GANTI.map((g) => g.toFixed(1)).join(" ")} s`);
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
    const t = f / FPS, c = cam(t), p = seenPx(cam(t - 1 / FPS), c, false, F.cam.find((q) => !q.via && q.f >= f - 14)?.deep); if (p > top[0] && !GANTI.some((g) => g <= t && g > t - 1 / FPS)) top = [p, t]; { const [x, y, z] = c.pos, di = tempat(t), h = di === "irisan" ? (z > 0.3 ? 9 : y) : y - (di === "museum" ? 0 : tanah(x, z)); if (h < low[0]) low = [h, t]; }
    F.actors.forEach((x, n) => { if (!ada(BAGIAN_OF[n], t)) return; const h = headOf(poseOf(x, t, c.pos), anak(x)); if (h[1] < -50) return; const q = onScreen(c, h); if (q.d < near[0]) near = [q.d, t]; const m = mine.indexOf(x), w = WORDS.find((o) => t >= o.a && t < o.b), R = q.tall / 2; void n; if (m >= 0 && t >= a && w && q.front && R > 0.022 && Math.abs(q.x) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(q.y + R, 0.722) - Math.max(q.y - R, 0.675) > 0.012) { under[m] += 1 / FPS; when[m] = t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `part ${b.i}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `part ${b.i}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.035, `part ${b.i}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `part ${b.i}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
if (KE && !KE.includes(99)) { console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0); }
// nobody comes or goes while the lens sees him (a jump of 200 px a frame hides nothing here: he must be out of the picture)
{ const L: string[] = []; mulai = 0; for (const b of BAGIAN) for (const x of b.actors) for (let f = 1; f < FRAMES; f++) { const t = f / FPS, now = ada(b.i, t), was = ada(b.i, t - 1 / FPS); if (now === was || GANTI.some((g) => Math.abs(g - t) < 0.06)) continue; /* the picture is one smear */ const s = now ? t : t - 1 / FPS, c = cam(s), q = onScreen(c, headOf(poseOf(x, s, c.pos), anak(x))); if (q.front && Math.abs(q.x) < 0.5 + 0.35 * q.tall && Math.abs(q.y - 0.5) < 0.5 + 1.6 * q.tall && q.d < 40) L.push(`part ${b.i} ${now ? "comes" : "goes"} ${t.toFixed(2)} s (${q.d.toFixed(0)} m, x ${q.x.toFixed(2)})`); } ok(!L.length, `nobody comes or goes in the picture ${L.slice(0, 6).join("; ")}`); }
// the loop: the last picture is the first: the same camera, the same wall of sand
{ const p = cam(0), q = cam(END), d = (c: typeof p) => { const v = c.target.map((x, k) => x - c.pos[k]), l = Math.hypot(...v); return v.map((x) => x / l); }, w = 100 * Math.hypot(...d(p).map((x, k) => x - d(q)[k])), e = 100 * Math.hypot(...p.pos.map((x, k) => x - q.pos[k])); ok(w < 2 && e < 5 && Math.abs(p.fov - q.fov) < 0.1 && NOL.length === 2, `the last camera is the first one (${e.toFixed(1)} cm, ${w.toFixed(1)} % of the direction)`); }
// the things that change place (truck, broken tree, caravan, well) do so while the lens is elsewhere
{ const lihat = (t: number, p: number[], r: number) => { const c = cam(t); lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); const v = new THREE.Vector3(...p).applyMatrix4(lens.matrixWorldInverse), a = Math.tan((c.fov * Math.PI) / 360), z = -v.z; return z > -r && Math.abs(v.x) < a * (9 / 16) * Math.max(0, z) + 1.15 * r && Math.abs(v.y) < a * Math.max(0, z) + 1.15 * r; };
  for (const [n, t, p, r] of [["the truck of the first hit and the broken tree go", 6.35, [-2, 1.5, 0], 6.5], ["the caravan comes", 10.2, [-16, 1.2, 0], 6], ["the head of the caravan", 10.2, [-8.5, 0.9, 2], 1.5], ["the well comes", 20.05, [4.5, 1, -5.6], 1.6], ["the camel of the storm goes", 55.2, [-4.7, 1, 0.45], 1.6], ["the tanker comes", 49.5, [-66, 2, -2], 8], ["the tanker goes", 56.9, [60, 2, -2], 8], ["the shadow of the tree goes", FOKUS, [0, 1.5, -0.4], 3.5], ["the shadow of the truck comes", FOKUS, [XT(FOKUS), 1.5, LINTAS(XT(FOKUS))], 5], ["the green truck comes", 55.6, [XT(55.6), 2, LINTAS(XT(55.6))], 5]] as [string, number, number[], number][]) ok(!lihat(t, p, r), `${n} while the lens looks elsewhere (${t} s)`); }
ok(pohonA(1).rebah! > 0.9 && pohonA(20).rebah === 0 && pohonA(56).dahan! > 0 && pohonA(51).dahan === 0 && pohonA(67).rebah! > 0.9, "the tree: down in the first picture, whole in the story, without its limb after the first truck, down after the second");
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.15) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("menabrak", T.tabrak, 0, 0.25); on("pasir", T.pasir); on("pohon", T.pohon, 1); on("kecil", T.kecil); on("bengkok", T.bengkok); on("sendirian", T.sendiri); on("mercusuar", T.mercu); on("unta", T.unta); on("menggigit", T.gigit); on("pantang", T.pantang); on("sekering", T.sekering); on("sumur", T.sumur); on("gedung", T.gedung); on("air", T.air); on("akar", T.akar); on("pucuknya", T.pucuk); on("akarnya", T.akarnya); on("sedotan", T.sedotan); on("minum", T.minum); on("panas", T.panas); on("badai", T.badai); on("lapar", T.lapar); on("truk", T.truk); on("krak", T.krak); on("patah", T.patah); on("sopirnya", T.sopir); on("kiri", T.kiri, 1); on("kanan", T.kanan, 1); on("gurun", T.gurun, 2); on("lurus", T.lurus1); on("lurus", T.lurus3, 2); on("brak", T.brak); on("museum", T.museum); on("logam", T.logam); on("penyok", T.penyok);
// the close-up on the one who speaks
const TALKS = talksOf(F); ok(TALKS.length === 1, `the camera zooms in on everybody who speaks: ${TALKS.length} (the head of the caravan)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = cam(t), p = onScreen(c, headOf(poseOf(F.actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${q.a.toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
{ KURANG.length = 0; let n0 = 0; for (const b of BAGIAN) { const mine = F.actors.slice(n0, (n0 += b.actors.length)); for (let f = 0; f < END * FPS; f += 3) { const t = f / FPS; if (!ada(b.i, t) || !mine.length) continue; const c = cam(t).pos; mine.forEach((x) => poseOf(x, t, c)); } } const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 5, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
/** how far (m) a point lies outside the square that throws shadows, as fit() in look.ts lays it: across the sun, r to each side */
const diLuar = (tengah: number[], p: number[], sun: number[], r: number) => { const d = new THREE.Vector3(...sun).normalize(), ex = new THREE.Vector3(0, 1, 0).cross(d).normalize(), ey = d.clone().cross(ex), q = new THREE.Vector3(...p).sub(new THREE.Vector3(...tengah)); return Math.max(Math.abs(q.dot(ex)), Math.abs(q.dot(ey))) - r; };
// the light and the shadows change place while the camera flies (or whips), never before it has left: at 13.1 and 52.4 s every shadow on the ground vanished in a standing picture
MULAI.forEach((t, i) => { const lompat = (q: number) => BAGIAN[q].focus(t).map((v, k) => v + O[q][k]); if (t > 0) console.log(`     part ${i}: the old place lies ${diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)).toFixed(1)} m outside the new shadows`); if (t <= 0 || diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)) < 0 || KIBAS.includes(i)) return; const a = cam(t - 1 / 60).pos, b = cam(t + 1 / 60).pos, v = 30 * Math.hypot(...a.map((x, k) => x - b[k])); ok(v > 4, `part ${i}: the shadows change place at ${t.toFixed(2)} s, the camera flies at ${v.toFixed(1)} m/s`); });
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/realAnimal\("camel"/.test(src.things) && /"cargo_truck" \| "yellow_truck" \| "tank_truck"/.test(src.things) && /plants\(\["acacia"\]/.test(src.things) && /ten_/.test(src.things), "camels from procedural-animals, trucks from worldgen, the tree from ProcThreeTree, signs, root, house, stand and metal tree from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const s = readFileSync("shorts/pohon_tenere/script_id.txt", "utf8"); ok(!/niger|sahara|t[eé]n[eé]r[eé]|1973|agadez/i.test(s), "the voice names nobody and no place"); }
{ const S = cuesOf(T, START, END), W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)); ok(W.length === PINDAH.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - PINDAH[i]) < 0.02), `a whoosh only where the scene changes: ${W.length} of ${PINDAH.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
