// Cangkir · CHECKS of the sets: the rules of RULES.md that can be measured. (The checks of the take come with the film.)
//   npx esbuild shorts/cangkir/checks.ts --bundle --platform=node --outfile=out/cangkir/checks.cjs --log-level=error && node out/cangkir/checks.cjs
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, poseOf } from "../../kit/toon/player";
import { envTurn, type Look, type V3 } from "../../kit/toon/look";
import { SHOTS } from "./film";
import { API, APITUNGKU, AULA, BARA, HX, HZ, JAGA, KILN, KOTA, LEMPUNG, LENTERA, LILINAN, MALAM, PABRIK, SEL, SOFA, WIN } from "./sets";
import { PEOPLE } from "./people";
import { PEOPLE as SPUD } from "../kentang/people";
import { PEOPLE as LOCK } from "../gembok/people";
import { PEOPLE as SHIP } from "../kapal_raja/people";
import { PEOPLE as SUN } from "../air_mancur/people";
import { PEOPLE as BALL } from "../bola_kosong/people";
import { PEOPLE as KRAK } from "../krakatau/people";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film"].map((f) => [f, readFileSync(`shorts/cangkir/${f}.ts`, "utf8")]));

// the town
ok(/loadCity\(url, "royaltown"\)/.test(src.film) && /city\("royaltown"/.test(src.sets), "the royal town is baked from worldgen");
const town = JSON.parse(readFileSync("public/city/index.json", "utf8")).royaltown as { houses: number; square: number[][] };
ok(town.houses >= 300 && town.square.length > 2, `${town.houses} houses round a market square`);

// nobody looks like someone of an earlier short
const mine = Object.values(PEOPLE).map((p) => JSON.stringify(p)); ok(!mine.some((p) => [SPUD, LOCK, SHIP, SUN, BALL, KRAK].some((L) => Object.values(L).some((q) => JSON.stringify(q) === p))), "nobody wears the look of an earlier short");

// the light: the crescent on the heads lies low on the right, so the key comes from the upper left
const looks: Record<string, Look> = { SEL, KOTA, AULA, BARA, LILINAN, LEMPUNG, PABRIK, MALAM }, unit = (v: V3) => new THREE.Vector3(...v).normalize();
for (const [n, l] of Object.entries(looks)) ok(l.sun[0] < -0.2 && l.sun[1] > 0.3 && l.sun[2] > 0, `${n}: the light comes from the upper left, before them`);
const away = (a: V3, b: V3, l: Look) => (unit(a.map((v, i) => v - b[i]) as V3).angleTo(unit(l.sun)) * 180) / Math.PI;
for (const [n, l, at] of [["sel", SEL, [0.25, 0.9, 1.3]], ["tungku", BARA, [0, 0.9, 0.6]]] as const) { const d = away(LENTERA[n], at as unknown as V3, l); ok(d < 40, `${n}: the light comes from the lantern (${d.toFixed(0)} degrees off)`); }
ok(APITUNGKU.sun[2] < -0.5 && KILN[2] < -1, "before the open kiln the light comes from the fire behind them");
ok(!SHOTS.some((s) => s.set === "tungku" && ![BARA, APITUNGKU, LILINAN].includes(typeof s.look === "function" ? s.look(0) : s.look)), "every picture in the cellar has the light of one of its own sources");
// the sun through the windows of the king's room reaches the floor inside the room
for (const z of WIN) { const k = 4.9 / AULA.sun[1], x = -HX - k * AULA.sun[0], zz = z - k * AULA.sun[2]; ok(x > -HX + 1 && x < HX && zz > -HZ, `the sun of the window at ${z} m paints the floor up to x ${x.toFixed(1)}, z ${zz.toFixed(1)}`); }

// the HDRI of every look is there, gives the average light 1, and turns until its brightest light stands where the sun of the look is
const baked = JSON.parse(readFileSync("public/hdri/index.json", "utf8")) as Record<string, { sh: V3[]; key: V3 }>;
for (const [n, l] of Object.entries({ ...looks, APITUNGKU })) {
  const e = baked[l.hdri ?? ""]; if (!e || !existsSync(`public/hdri/${l.hdri}.jpg`)) { ok(false, `${n}: no HDRI`); continue; }
  const a = envTurn(e.key, l.sun), [x, , z] = l.sun, p = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)], off = Math.abs(Math.atan2(p[0] * e.key[2] - p[1] * e.key[0], p[0] * e.key[0] + p[1] * e.key[2])), mean = e.sh[0][0] * 0.282095 * 0.2126 + e.sh[0][1] * 0.282095 * 0.7152 + e.sh[0][2] * 0.282095 * 0.0722;
  ok(off < 0.01 && Math.abs(mean - 1) < 0.08, `${n}: the light of ${l.hdri} stands where the sun is (average ${mean.toFixed(2)})`);
}

// the king's room: a guard on either side of him, two fireplaces, no throne
const room = SHOTS.filter((s) => s.set === "porselen" && s.actors.length > 1);
ok(room.length >= 4 && room.every((s) => JAGA.every(([x, , z]) => s.actors.some((a) => { const q = poseOf(a, 0.7, [0, 1.5, 5]); return Math.hypot(q.hips[0] / 2 - x, q.hips[2] / 2 - z) < 0.25; }))), "two guards stand left and right of the settee in every picture of the king's room");
ok(JAGA[0][0] < SOFA[0] - 1 && JAGA[1][0] > SOFA[0] + 1 && API > 2 && !/model\("(grand_)?throne/.test(src.sets), "the settee is between them and there is no throne");
// fire is drawn by the kit, never cones
ok(/fire\(w \* /.test(src.sets) && !/ConeGeometry/.test(src.sets), "every fire is the drawn fire of the kit");

// whoever sits really sits
{ const near = SHOTS.flatMap((s, i) => s.actors.map((a) => poseOf(a, 0.7, camOf(SHOTS, i, 0.7).pos)).filter((q) => s.set === "porselen" && Math.hypot(q.hips[0] / 2 - SOFA[0], q.hips[2] / 2 - SOFA[2]) < 0.6)), off = Math.max(...near.map((q) => Math.max(Math.hypot(q.hips[0] / 2 - SOFA[0], q.hips[2] / 2 - SOFA[2]), Math.abs(q.hips[1] / 2 - SOFA[1])))); ok(near.length > 0 && off < 0.16, `the king sits ${(100 * off).toFixed(1)} cm from the seat of his settee`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
