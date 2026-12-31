// Semut Egrang · CHECKS. The take in numbers: no cut, no picture faster than the fastest flight of the reference (FLY_TOP, 417 px per frame), no hole that opens on the next place, the camera never through a head or into the ground, what is seen comes on its word, hands hold
// what they hold; and the rules of RULES.md.
//   npx esbuild shorts/semut_egrang/checks.ts --bundle --platform=node --outfile=out/semut_egrang/checks.cjs --log-level=error && node out/semut_egrang/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf, takeStats, talksOf } from "../../kit/toon/player";
import { FLY_TOP, seenPx } from "../../kit/camera/moves";
import { cuesOf, JOLTS, shakesOf } from "./cues";
import { ada, AKHIR, AWAL, BAGIAN, END, FRAMES, KIBAS, KURANG, MULAI, O, PINDAH, SHOTS, START, T } from "./film";
import { LOMBA, MEJA, tanah } from "./sets";
import { LANGKAH, LANGKAH_EGRANG } from "./things";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/semut_egrang/${f}.ts`, "utf8")]));
ok(SHOTS.length === 1 && !SHOTS[0].cut && !SHOTS[0].gate, "ONE WORLD: the film is one shot; the camera really flies from place to place");
const GANTI = SHOTS[0].cam.filter((q) => q.whip).map((q) => q.f / FPS); ok(!GANTI.length && !PINDAH.length, "one place, one hour: the camera never whips");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
const headOf = (q: ReturnType<typeof poseOf>) => { const [r, l] = q.lean ?? [0, 0]; return [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)].map((v, j) => q.hips[j] / 2 + 0.78 * v); };
const onScreen = (c: ReturnType<typeof camOf>, h: number[]) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(h[0], h[1], h[2]).project(lens); const d = Math.hypot(...c.pos.map((v, j) => v - h[j])); return { x: on2.x / 2, y: 0.5 - on2.y / 2, tall: 0.27 / d / Math.tan((c.fov * Math.PI) / 360), d, front: on2.z < 1 }; };
const [F] = SHOTS, cam = (t: number) => camOf(SHOTS, 0, t), awal = START; let mulai = 0;
BAGIAN.forEach((b, i) => {
  let top = [0, 0], near = [9, 0], low = [9, 0]; const mine = F.actors.slice(mulai, (mulai += b.actors.length)), under = mine.map(() => 0), when = mine.map(() => 0), a = awal[i], z = awal[i + 1] ?? END;
  for (let f = Math.max(1, Math.round((a - 0.5) * FPS)); f < z * FPS; f++) {
    const t = f / FPS, c = cam(t), p = seenPx(cam(t - 1 / FPS), c, false, F.cam.find((q) => !q.via && q.f >= f - 14)?.deep); if (p > top[0] && !GANTI.some((g) => g <= t && g > t - 1 / FPS)) top = [p, t]; { const [x, y, z] = c.pos, dasar = Math.abs(x - MEJA[0]) < 1.05 && Math.abs(z - MEJA[2]) < 0.47 ? 0.72 : tanah(x, z), h = y - dasar; if (h < low[0]) low = [h, t]; }
    F.actors.forEach((x, n) => { if (!ada(b.i, t) && mine.includes(x)) return; const h = headOf(poseOf(x, t, c.pos)); if (h[1] < -50) return; const q = onScreen(c, h); if (q.d < near[0]) near = [q.d, t]; const m = mine.indexOf(x), w = WORDS.find((o) => t >= o.a && t < o.b), R = q.tall / 2; void n; if (m >= 0 && t >= a && w && q.front && R > 0.022 && Math.abs(q.x) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(q.y + R, 0.722) - Math.max(q.y - R, 0.675) > 0.012) { under[m] += 1 / FPS; when[m] = t; } });
  }
  ok(top[0] <= 1.15 * FLY_TOP, `part ${b.i}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`); ok(near[0] > 0.42, `part ${b.i}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`); ok(low[0] > 0.035, `part ${b.i}: ${low[0].toFixed(2)} m above the ground`);
  const u = Math.max(0, ...under); ok(u < 0.3, `part ${b.i}: a head is under the captions for ${u.toFixed(2)} s (actor ${under.indexOf(u)}, ${when[under.indexOf(u)]?.toFixed(1)} s)`);
});
// nobody comes or goes while the lens sees him (a jump of 200 px a frame hides nothing here: he must be out of the picture)
{ const L: string[] = []; mulai = 0; for (const b of BAGIAN) for (const x of b.actors) for (let f = 1; f < FRAMES; f++) { const t = f / FPS, now = ada(b.i, t), was = ada(b.i, t - 1 / FPS); if (now === was || GANTI.some((g) => Math.abs(g - t) < 0.06)) continue; /* the picture is one smear */ const s = now ? t : t - 1 / FPS, c = cam(s), q = onScreen(c, headOf(poseOf(x, s, c.pos))); if (q.front && Math.abs(q.x) < 0.5 + 0.35 * q.tall && Math.abs(q.y - 0.5) < 0.5 + 1.6 * q.tall && q.d < 40) L.push(`part ${b.i} ${now ? "comes" : "goes"} ${t.toFixed(2)} s (${q.d.toFixed(0)} m, x ${q.x.toFixed(2)})`); } ok(!L.length, `nobody comes or goes in the picture ${L.slice(0, 6).join("; ")}`); }
// the loop: the last picture is the first: the same camera under the same ant, nothing but sky behind it
{ const p = cam(0), q = cam(END), d = (c: typeof p) => { const v = c.target.map((x, k) => x - c.pos[k]), l = Math.hypot(...v); return v.map((x) => x / l); }, w = 100 * Math.hypot(...d(p).map((x, k) => x - d(q)[k])), a = p.pos.map((x, k) => x - AWAL[k]), b = q.pos.map((x, k) => x - AKHIR[k]), e = 100 * Math.hypot(...a.map((x, k) => x - b[k])); ok(w < 2 && e < 5 && Math.abs(p.fov - q.fov) < 0.1, `the last camera stands to the ant as the first one (${e.toFixed(1)} cm, ${w.toFixed(1)} % of the direction)`); }
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w))[k]; if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.15) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("enam", T.enam); on("bau", T.bau); on("lurus", T.lurus, 0, 0.35); on("sarangnya", T.sarang, 0, 0.2); on("bulu", T.bulu); on("lem", T.lem); on("menempelkannya", T.tempel[0]); on("satu", T.tempel[2]); on("berdiri", T.berdiri); on("goyang", T.goyang); on("berjalan", T.jalan, 0, 0.2); on("sepuluh", T.sepuluh); on("pulang.", T.pulang, 0, 0.3); on("berhenti", T.berhenti); on("satu,", T.satu); on("dua", T.dua); on("tiga", T.tiga); on("argo", T.argo); on("sampai", T.sampai); on("depan", T.depan, 0, 0.2); on("mata", T.mata); on("hitung", T.hitung); on("kandang", T.babi);
// the fact of the film: as many steps, each one and a half times as long
{ const L = LOMBA, a = (L.rumah - L.z0) / LANGKAH, b = (L.lewat - L.z0) / LANGKAH_EGRANG; ok(Math.abs(a - b) < 1e-6 && Math.abs(LANGKAH_EGRANG / LANGKAH - 1.5) < 1e-9, `both ants take ${(2 * a).toFixed(0)} and ${(2 * b).toFixed(0)} steps, the long ones 1.5 times as long (10 m and 15 m)`); }
// the close-up on the one who speaks
const TALKS = talksOf(F); ok(TALKS.length === 1, `the camera zooms in on everybody who speaks: ${TALKS.length} (the friend)`);
for (const q of TALKS) { const t = (q.a + q.b) / 2, c = cam(t), p = onScreen(c, headOf(poseOf(F.actors[q.who], t, c.pos))); ok(p.tall > 0.24 && Math.abs(p.x) < 0.14 && p.y > 0.3 && p.y < 0.52, `${q.a.toFixed(1)} s: the face of the speaker fills ${(100 * p.tall).toFixed(0)} % of the height`); }
{ KURANG.length = 0; let n0 = 0; for (const b of BAGIAN) { const mine = F.actors.slice(n0, (n0 += b.actors.length)); for (let f = 0; f < END * FPS; f += 3) { const t = f / FPS; if (!ada(b.i, t) || !mine.length) continue; const c = cam(t).pos; mine.forEach((x) => poseOf(x, t, c)); } } const w = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(w[1] < 5, `a hand stays ${w[1].toFixed(1)} cm away from what it holds at most (${w[0].toFixed(1)} s)`); }
{ const q = shakesOf(cuesOf(T, START, END).CUES); ok(q.length === JOLTS.length, `the camera shakes only on the ${JOLTS.length} jolts of the story (${q.map((x) => x.t.toFixed(1)).join(" ")} s)`); }
/** how far (m) a point lies outside the square that throws shadows, as fit() in look.ts lays it: across the sun, r to each side */
const diLuar = (tengah: number[], p: number[], sun: number[], r: number) => { const d = new THREE.Vector3(...sun).normalize(), ex = new THREE.Vector3(0, 1, 0).cross(d).normalize(), ey = d.clone().cross(ex), q = new THREE.Vector3(...p).sub(new THREE.Vector3(...tengah)); return Math.max(Math.abs(q.dot(ex)), Math.abs(q.dot(ey))) - r; };
// the light and the shadows change place while the camera flies (or whips), never before it has left: at 13.1 and 52.4 s every shadow on the ground vanished in a standing picture
MULAI.forEach((t, i) => { const lompat = (q: number) => BAGIAN[q].focus(t).map((v, k) => v + O[q][k]); if (t > 0) console.log(`     part ${i}: the old place lies ${diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)).toFixed(1)} m outside the new shadows`); if (t <= 0 || diLuar(lompat(i), lompat(i - 1), BAGIAN[i].look(t).sun, BAGIAN[i].r(t)) < 0 || KIBAS.includes(i)) return; const a = cam(t - 1 / 60).pos, b = cam(t + 1 / 60).pos, v = 30 * Math.hypot(...a.map((x, k) => x - b[k])); ok(v > 4, `part ${i}: the shadows change place at ${t.toFixed(2)} s, the camera flies at ${v.toFixed(1)} m/s`); });
{ const q = takeStats(SHOTS); ok(q.leaps > 12 && q.leaps < 60, `${q.leaps.toFixed(0)} leaps a minute, mean ${q.mean.toFixed(1)} px`); }
// rules
ok(/loadVehicles\(url, \["sedan"\]\)/.test(src.film) && /realAnimal\("sow"/.test(src.film) && /plants\(\["palm"\]/.test(src.sets) && /semut_sarang/.test(src.sets), "taxi from worldgen, pigs from procedural-animals, palms from ProcThreeTree, ant, stilts, nest and meter from Sculta");
ok(!/Math\.random/.test(Object.values(src).join("")), "no chance in the pictures");
{ const s = readFileSync("shorts/semut_egrang/script_id.txt", "utf8"); ok(!/cataglyphis|wittlinger|wehner|tunisia/i.test(s), "the voice names nobody"); }
{ const S = cuesOf(T, START, END), W = S.CUES.filter((c) => /whoosh|swell/.test(c.s)); ok(W.length === PINDAH.length && W.every((c, i) => c.s === "whoosh/soft" && Math.abs(c.t + 0.23 - PINDAH[i]) < 0.02), `a whoosh only where the scene changes: ${W.length} of ${PINDAH.length}, all whoosh/soft`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
