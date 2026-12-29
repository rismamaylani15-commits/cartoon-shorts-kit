// Beringin · CHECKS. The take in numbers (no cut, no picture faster than 130 px per frame, every flight ends at its opening, never into the ground or a head, the last picture is the first, what is seen comes on its word), and the rules of RULES.md
// that can be measured.
//   npx esbuild shorts/beringin/checks.ts --bundle --platform=node --outfile=out/beringin/checks.cjs --log-level=error && node out/beringin/checks.cjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import * as THREE from "three";
import type { Look, V3 } from "../../kit/toon/look";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { END, FRAMES, KURANG, SHOTS, START, T } from "./film";
import WORDS from "./words_id.json";
import { BARIS, DALAM, DEEP, HIJAU, KERING, MALAM, PAGI, PETAK, WIDE, kakiH, lereng } from "./sets";
import { PEOPLE } from "./people";
import * as KERIS from "../keris/people";
import * as CUP from "../cangkir/people";
import * as SPUD from "../kentang/people";
import * as LOCK from "../gembok/people";
import * as SHIP from "../kapal_raja/people";
import * as SUN from "../air_mancur/people";
import * as BALL from "../bola_kosong/people";
import * as KRAK from "../krakatau/people";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things"].map((f) => [f, readFileSync(`shorts/beringin/${f}.ts`, "utf8")])), code = Object.values(src).join("\n"), town = readFileSync("tools/city/build.mjs", "utf8");

// ---------- the take ----------
ok(!SHOTS.some((s) => s.cut), "no hard cut"); ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening"); ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0), floor = (x: number, z: number) => (s.set === "bukit" ? lereng(x, z) : s.set === "mataair" ? kakiH(x, z) : s.set === "akar" && z > 0 && z < WIDE ? DEEP : 0); let top = [0, 0], near = [9, 0, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    s.actors.forEach((a, n) => { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t, n];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) return; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as V3)).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[n] += 1 / FPS; when[n] = START[i] + t; } });
    const h = c.pos[1] - floor(c.pos[0], c.pos[2]); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  // (into the laughing mouth the camera flies on purpose)
  ok(near[0] > 0.42 || (i === 7 && near[1] > START[i] + s.len - 0.4), `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head (actor ${near[2]}) at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
{ const n = SHOTS.length - 1, apart = motionPx(camOf(SHOTS, 0, 0), camOf(SHOTS, n, END - START[n] - 1 / FPS)); ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`); }
// a hand that holds a thing is on it
{ const far = KURANG.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]); ok(KURANG.length > 100 && far[1] < 8, `a hand on a thing touches it: ${far[1].toFixed(1)} cm away at the most (${far[0].toFixed(1)} s)`); }
// what is seen comes on its word: [the word, which one of them, the second in the film]
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.toLowerCase().startsWith(w)).at(k); if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; };
const SEEN: [string, number, number][] = [["gila", 0, T.mad], ["kambingnya", 0, T.goats], ["bibit", 0, T.crate], ["wonogiri", 0, T.sign], ["gundul", 0, T.bare], ["kebakaran", 0, T.fire], ["mengering", 0, T.dry], ["seember", 0, T.bucket], ["susah", 0, T.hard], ["naik", 0, T.climbs], ["cangkul", 0, T.hoe], ["bibit", 1, T.seedlings], ["beringin", 1, T.why], ["akarnya", 0, T.roots], ["menyimpan", 0, T.keep], ["berbuah", 0, T.fruit], ["dijual", 0, T.sell], ["tertawa", 0, T.laugh], ["takut", 0, T.afraid], ["penunggunya", 0, T.ghost], ["menanam", 0, T.plants], ["satu", 0, T.one], ["seratus", 0, T.hundred], ["ribuan", 0, T.thousands], ["mati", 0, T.dead], ["ganti", 0, T.again], ["demi", 0, T.years], ["hijau", 0, T.green], ["keluar", 0, T.out], ["mata", 1, T.spring], ["muncul", 0, T.more], ["mengalir", 0, T.pipe], ["rumah", 0, T.homes], ["sawah", 0, T.fields], ["minum", 0, T.drinks], ["20", 0, T.twenty], ["sebelas", 0, T.forest], ["satu", 1, T.one_man]];
{ const late = SEEN.filter(([w, k, t]) => Math.abs(word(w, k) - t) > 0.1); ok(!late.length, `what is seen comes on its word (${SEEN.length} words)${late.map(([w, k, t]) => ` · "${w}" ${word(w, k)} s, seen at ${t} s`).join("")}`); }

// ---------- the sets ----------
// 2 nobody looks like someone of an earlier short
const old = [KERIS, CUP, SPUD, LOCK, SHIP, SUN, BALL, KRAK].flatMap((L) => Object.values(L.PEOPLE).map((q) => JSON.stringify(q))); ok(!Object.values(PEOPLE).some((p) => old.includes(JSON.stringify(p))), "nobody wears the look of an earlier short");
ok(new Set([PEOPLE.sadiman, PEOPLE.sadimanAbu, PEOPLE.sadimanPutih].map((p) => JSON.stringify(p))).size === 3, "his hair is black, then grey, then white");
// 3 all that grows is ProcThreeTree
{
  const grown = JSON.parse(readFileSync("public/plants/index.json", "utf8")) as string[], recipe = readFileSync("tools/plants/build.mjs", "utf8"), sculta = readdirSync("tools/props").map((f) => f.replace(".sculta", ""));
  const wood = /tree|palm|bush|shrub|fern|leaf|plant|bamboo|rice|crop/, fake = [...code.matchAll(/(?:model|many|all|thing)\((?:g, )?"([a-z_]+)"/g)].map((m) => m[1]).filter((n) => sculta.includes(n) && wood.test(n)); ok(fake.length === 0, `no tree or plant is a model of something else${fake.length ? ": " + fake : ""}`);
  const used = ["beringin", "bibit", "rice", "fig", "mango", "palm", "banana", "gum", "oak", "maple", "fern", "monstera", "hazel", "hawthorn"].filter((n) => new RegExp(`"${n}(_far)?"`).test(code)); ok(used.length >= 10 && used.every((n) => grown.includes(n) && recipe.includes(`name: "${n}"`)) && /threejs-tree-gen/.test(recipe), `${used.length} kinds of plants, all grown with ProcThreeTree`);
  ok(/leaves: false, bark:/.test(src.sets), "the burnt trees are the same trees without leaves");
}
// 4 the village: many plants, much grass (where they stand is tested in the browser: desa().userData)
ok(/dekat\(r, 20,/.test(src.sets) && /dekat\(r, 26,/.test(src.sets) && /dekat\(r, 46,/.test(src.sets) && /luas\(x, z, 0\.8\)/.test(src.sets) && /thick: 3, reach: 32/.test(src.sets) && /meadow\(\{ preset: "toonMeadow", at: \[0, -1\]/.test(src.sets), "92 more plants round the green, each asked whether a lane or a house lies there; thick lawn and high grass over it");
// 5 the houses
{ const k = town.slice(town.indexOf("kampung")), one = k.slice(0, 1400); ok(/stilts: 1\.75/.test(one) && /houseMaterials: \{ wood: 1, plaster: 0, stone: 0, brick: 0 \}/.test(one) && existsSync("public/city/kampung.glb"), "every house of the village is of wood and stands on posts of 1.75 (1.2 m in the film)"); ok([...code.matchAll(/city\("([a-z_]+)"/g)].every((m) => m[1] === "kampung"), "no other town is seen"); }
// 6 the light
const looks: Record<string, Look> = { PAGI, KERING, HIJAU, MALAM, DALAM }, sky = readdirSync("public").flatMap((d) => (/hdri/.test(d) ? readdirSync(`public/${d}`) : []));
for (const [n, l] of Object.entries(looks)) ok(l.sun[0] < -0.2 && l.sun[1] > 0.3 && l.sun[2] > 0 && !!l.hdri && sky.some((f) => f.startsWith(l.hdri!)), `${n}: the light comes from the upper left, before them, with the HDRI ${l.hdri}`);
// 7 the hill
ok(BARIS.length >= 2500, `${BARIS.length} seedlings can stand on the hill`); ok(BARIS.every(([x, y, z]) => Math.abs(y - lereng(x, z)) < 0.01), "each stands on the ground"); ok(lereng(0, -120) > 25 && lereng(0, 70) < -25, `the hill climbs ${lereng(0, -120).toFixed(0)} m behind him, the valley lies ${(-lereng(0, 70)).toFixed(0)} m below`);
// 8 the water runs downhill
{ const Y = [-1.5, 1, 4, 7, 12, 20, 30, 45].map((z) => kakiH(z < 7 ? 1.5 * Math.min(1, Math.max(0, z) / 6) : 1, z)); ok(Y[Y.length - 1] < Y[0] - PETAK.drop * (PETAK.n - 1) + 1 && Y.slice(3).every((y, i) => i === 0 || y <= Y[i + 2] + 0.2), `the fields step down ${(Y[0] - Y[Y.length - 1]).toFixed(1)} m from the spring`); }
// 9 where things come from
ok(/loadReal\(url, \["goat"\]\)/.test(src.film) && /loadCity\(url, "kampung"\)/.test(src.film), "goats from procedural-animals, the village from worldgen");
ok(new Set(SHOTS.map((s) => s.set)).size === 4 && SHOTS.length === START.length, `${SHOTS.length} pictures in 4 places`);
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
