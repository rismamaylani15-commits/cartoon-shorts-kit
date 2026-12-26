// Keris · CHECKS of the sets: the rules of RULES.md that can be measured. (The checks of the take come with the film.)
//   npx esbuild shorts/keris/checks.ts --bundle --platform=node --outfile=out/keris/checks.cjs --log-level=error && node out/keris/checks.cjs
import { readFileSync, readdirSync } from "node:fs";
import type { Look } from "../../kit/toon/look";
import { camOf, poseOf } from "../../kit/toon/player";
import { coverGeometry, rect } from "../../kit/toon/roof";
import { DRAWN_DIM } from "../../kit/drawn/build";
import { SHOTS } from "./film";
import { API, ATAP, BESALEN, CANDI, DUDUK, HALAMAN, JAGA, LANTAI, LOGAM, PANTAI, PENDOPO, POHON_CANDI, POHON_HALAMAN, SINGGASANA, UNDAK, sandy } from "./sets";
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

// 2 nobody looks like someone of an earlier short
const old = [CUP, SPUD, LOCK, SHIP, SUN, BALL, KRAK].flatMap((L) => Object.values(L.PEOPLE).map((q) => JSON.stringify(q))); ok(!Object.values(PEOPLE).some((p) => old.includes(JSON.stringify(p))), "nobody wears the look of an earlier short");
// 3 the light
const looks: Record<string, Look> = { CANDI, API, PANTAI, PENDOPO, HALAMAN, BESALEN, LOGAM }, sky = readdirSync("public").flatMap((d) => (/hdri/.test(d) ? readdirSync(`public/${d}`) : []));
for (const [n, l] of Object.entries(looks)) ok(l.sun[0] < -0.2 && l.sun[1] > 0.3 && l.sun[2] > 0 && !!l.hdri && sky.some((f) => f.startsWith(l.hdri!)), `${n}: the light comes from the upper left, before them, with the HDRI ${l.hdri}`);
// 4 the guards
const hall = SHOTS.flatMap((s, i) => (s.set === "keraton" && s.look(0) === PENDOPO ? [{ s, i }] : [])), at = (s: (typeof SHOTS)[number], i: number) => s.actors.map((a) => poseOf(a, 0.7, camOf(SHOTS, i, 0.7).pos));
ok(hall.length >= 5 && hall.every(({ s, i }) => JAGA.every(([x, , z]) => at(s, i).some((q) => Math.hypot(q.hips[0] / 2 - x, q.hips[2] / 2 - z) < 0.25))) && JAGA[0][0] < SINGGASANA[0] - 1 && JAGA[1][0] > SINGGASANA[0] + 1, `two guards stand left and right of the seat in all ${hall.length} pictures of the hall`);
// 5 the legs of the king
{
  const Q = hall.flatMap(({ s, i }) => at(s, i).filter((q) => Math.hypot(q.hips[0] / 2 - SINGGASANA[0], q.hips[2] / 2 - SINGGASANA[2] - DUDUK.king) < 0.1)), front = SINGGASANA[2] + DUDUK.edge, stool = LANTAI + UNDAK + DUDUK.h, feet = Q.flatMap((q) => [q.footR.p, q.footL.p]);
  ok(Q.length >= 4, `the king sits in ${Q.length} pictures`); ok(feet.every((f) => f[2] / 2 > front + 0.02), `his shins hang ${(100 * (Math.min(...feet.map((f) => f[2] / 2)) - front)).toFixed(0)} cm before the edge of the seat`);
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
