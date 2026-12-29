// Keris · CHECKS. The take in numbers (no cut, no picture faster than 130 px per frame, every flight ends at its opening, never into the ground or a head, the last picture is the first, what is seen comes on its
// word), and the rules of RULES.md that can be measured.
//   npx esbuild shorts/keris/checks.ts --bundle --platform=node --outfile=out/keris/checks.cjs --log-level=error && node out/keris/checks.cjs
import { readFileSync, readdirSync } from "node:fs";
import * as THREE from "three";
import type { Look, V3 } from "../../kit/toon/look";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { coverGeometry, rect } from "../../kit/toon/roof";
import { DRAWN_DIM } from "../../kit/drawn/build";
import { END, FRAMES, SHOTS, START, T } from "./film";
import WORDS from "./words_id.json";
import { API, ATAP, BESALEN, CANDI, DUDUK, HALAMAN, JAGA, LANTAI, LOGAM, PANTAI, PENDOPO, POHON_CANDI, POHON_HALAMAN, SINGGASANA, UNDAK, ladang, sandy, tanah } from "./sets";
import { PEOPLE } from "./people";
import * as CUP from "../cangkir/people";
import * as SPUD from "../kentang/people";
import * as LOCK from "../gembok/people";
import * as SHIP from "../kapal_raja/people";
import * as SUN from "../air_mancur/people";
import * as BALL from "../bola_kosong/people";
import * as KRAK from "../krakatau/people";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film"].map((f) => [f, readFileSync(`shorts/keris/${f}.ts`, "utf8")]));

// ---------- the take ----------
ok(!SHOTS.some((s) => s.cut), "no hard cut"); ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening"); ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0), floor = (x: number, z: number) => (s.set === "candi" ? (i === 2 ? tanah : ladang)(x, z) : s.set === "keraton" && s.look(0) === PENDOPO && z < 0.5 ? LANTAI : 0); let top = [0, 0], near = [9, 0, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(camOf(SHOTS, i, t - 1 / FPS), c); if (p > top[0]) top = [p, START[i] + t];
    s.actors.forEach((a, n) => { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t, n];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) return; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as V3)).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[n] += 1 / FPS; when[n] = START[i] + t; } });
    const h = c.pos[1] - floor(c.pos[0], c.pos[2]); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  // (into the eye of the king the camera flies on purpose)
  ok(near[0] > 0.42 || (s.set === "keraton" && /near: 0\.\d+, fly/.test(src.film) && near[1] > START[i] + s.len - 0.4 && i === 11), `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head (actor ${near[2]}) at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
{ const n = SHOTS.length - 1, apart = motionPx(camOf(SHOTS, 0, 0), camOf(SHOTS, n, END - START[n] - 1 / FPS)); ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`); }
// what is seen comes on its word: [the word, which one of them, the second in the film]
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w)).at(k); if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; };
const SEEN: [string, number, number][] = [["batu", 0, T.stone], ["jatuh", 0, T.falls], ["tambang", 0, T.mine], ["besi", 0, T.iron], ["tidak", 0, T.none], ["dibeli", 0, T.buy], ["wuuush", 0, T.whoosh], ["jatuh", 1, T.hit], ["empu", 0, T.smith], ["ketuk", 0, T.knock], ["ting", 0, T.ting], ["batu", 2, T.rock], ["mendengar", 0, T.hears], ["kelapa", 0, T.coconut], ["besar", 0, T.big], ["satu", 0, T.metre], ["tiga", 0, T.thirteen], ["gelar", 0, T.title], ["bangsawan", 0, T.noble], ["memotong", 0, T.cut], ["secuil", 0, T.bit], ["menyala", 0, T.glow], ,
  ["teng", 0, T.teng[0]], ["teng", 1, T.teng[1]], ["teng", 2, T.teng[2]], ["abu", 0, T.grey], ["menatap", 0, T.looks], ["menatap", 1, T.looks2], ["langitnya", 0, T.where], ["batu", -4, T.stoneIs], ["besi", 2, T.ironIs], ["nikel", 0, T.nickel], ["menjepitnya", 0, T.clamps], ["biasa", 0, T.plain], ["melipatnya", 0, T.folds], ["menempanya", 1, T.again], ["berlapis", 0, T.layers], ["kue", 0, T.cake], ["jeruk", 0, T.lime], ["arsenik", 0, T.arsenic], ["menghitam", 0, T.black], ["nikelnya", 0, T.stays], ["berubah", 0, T.not], ["muncul", 0, T.out], ["kilat", 0, T.lightning], ["lupa", 0, T.forgets], ["nikel", -1, T.factory], ["murah", 0, T.cheap], ["rumah", 0, T.house], ["sekarang", 0, T.now], ["menjatuhkan", 0, T.drops], ["kecuali", 0, T.but]];
{ const late = SEEN.filter(([w, k, t]) => Math.abs(word(w, k) - t) > 0.1); ok(!late.length, `what is seen comes on its word (${SEEN.length} words)${late.map(([w, k, t]) => ` · "${w}" ${word(w, k)} s, seen at ${t} s`).join("")}`); }

// ---------- the sets ----------
// 2 nobody looks like someone of an earlier short
const old = [CUP, SPUD, LOCK, SHIP, SUN, BALL, KRAK].flatMap((L) => Object.values(L.PEOPLE).map((q) => JSON.stringify(q))); ok(!Object.values(PEOPLE).some((p) => old.includes(JSON.stringify(p))), "nobody wears the look of an earlier short");
// 3 the light
const looks: Record<string, Look> = { CANDI, API, PANTAI, PENDOPO, HALAMAN, BESALEN, LOGAM }, sky = readdirSync("public").flatMap((d) => (/hdri/.test(d) ? readdirSync(`public/${d}`) : []));
for (const [n, l] of Object.entries(looks)) ok(l.sun[0] < -0.2 && l.sun[1] > 0.3 && l.sun[2] > 0 && !!l.hdri && sky.some((f) => f.startsWith(l.hdri!)), `${n}: the light comes from the upper left, before them, with the HDRI ${l.hdri}`);
// 4 the guards
const hall = SHOTS.flatMap((s, i) => (s.set === "keraton" && s.look(0) === PENDOPO ? [{ s, i }] : [])), times = (s: (typeof SHOTS)[number]) => [0.1, 0.7, s.len / 2, s.len - 0.1], at = (s: (typeof SHOTS)[number], i: number, t = 0.7) => s.actors.map((a) => poseOf(a, t, camOf(SHOTS, i, t).pos));
ok(hall.length >= 4 && hall.every(({ s, i }) => times(s).every((t) => JAGA.every(([x, , z]) => at(s, i, t).some((q) => Math.hypot(q.hips[0] / 2 - x, q.hips[2] / 2 - z) < 0.25)))) && JAGA[0][0] < SINGGASANA[0] - 1 && JAGA[1][0] > SINGGASANA[0] + 1, `two guards stand left and right of the seat in all ${hall.length} places of the hall, all the time`);
// 5 the legs of the king
{
  const Q = hall.flatMap(({ s, i }) => times(s).flatMap((t) => at(s, i, t)).filter((q) => Math.hypot(q.hips[0] / 2 - SINGGASANA[0], q.hips[2] / 2 - SINGGASANA[2] - DUDUK.king) < 0.1)), front = SINGGASANA[2] + DUDUK.edge, stool = LANTAI + UNDAK + DUDUK.h, feet = Q.flatMap((q) => [q.footR.p, q.footL.p]);
  ok(Q.length >= 12, `the king sits in ${Q.length} of the pictures looked at`); ok(feet.every((f) => f[2] / 2 > front + 0.02), `his shins hang ${(100 * (Math.min(...feet.map((f) => f[2] / 2)) - front)).toFixed(0)} cm before the edge of the seat`);
  ok(Q.every((q) => q.hips[2] / 2 + DRAWN_DIM.thigh / 2 > front), "his knees are past the edge"); const off = Math.max(...feet.map((f) => Math.abs(f[1] / 2 - 0.017 - stool))), along = Math.max(...feet.map((f) => Math.abs(f[2] / 2 - SINGGASANA[2] - DUDUK.stool)));
  ok(off < 0.02 && along < 0.16, `his feet rest on the footstool (${(100 * off).toFixed(1)} cm off its top)`); ok(Q.every((q) => Math.abs(q.hips[1] / 2 - SINGGASANA[1]) < 0.05), "his body rests on the cushion");
}
// 6 the roofs
{ const bare = [...src.sets.matchAll(/model\("(joglo|cungkup|panggung)"/g)]; ok(bare.length === 0 && Object.keys(ATAP).length === 3, "no hall, house or tower stands under a plain roof"); const p = coverGeometry(ATAP.joglo).attributes.position, rows = p.count / 12; ok(rows > 150 && coverGeometry([rect(0, 2), rect(1, 1)]).attributes.position.count === 12 * 4 * Math.round(Math.SQRT2 / 0.25), `${rows} rows of tiles lie on the great hall`); }
// 7 trees and grass
ok(POHON_HALAMAN.every(([x, z]) => !sandy(x, z)), `none of the ${POHON_HALAMAN.length} trees of the yard stands on the way`); ok(POHON_CANDI.length >= 15 && (src.sets.match(/meadow\(/g) ?? []).length >= 4, "grass and trees in the three open places");
// 8 where things come from
ok(/loadVehicles\(url, \["royal_warship", "perahu"\]\)/.test(src.film) && /loadReal\(url, \["cow"\]\)/.test(src.film), "ships from worldgen, cattle from procedural-animals");
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
