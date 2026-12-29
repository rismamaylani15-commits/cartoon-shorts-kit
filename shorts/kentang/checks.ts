// Kentang · CHECKS. The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the camera never goes into the ground or through a head, the last picture is the first,
// what is seen comes on its word; and the rules of RULES.md.
//   npx esbuild shorts/kentang/checks.ts --bundle --platform=node --outfile=out/kentang/checks.cjs --log-level=error && node out/kentang/checks.cjs
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { solvePose } from "../../kit/character/skeleton";
import { DRAWN_DIM } from "../../kit/drawn/build";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { BEDS, DEEP, KURSI, TAKHTA } from "./sets";
import { PEOPLE } from "./people";
import { PEOPLE as LOCK } from "../gembok/people";
import { PEOPLE as SHIP } from "../kapal_raja/people";
import { PEOPLE as SUN } from "../air_mancur/people";
import { PEOPLE as BALL } from "../bola_kosong/people";
import { PEOPLE as KRAK } from "../krakatau/people";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3();
SHOTS.forEach((s, i) => {
  /** the picture's speed is measured against what the camera rides with */ const cam = (t: number) => { const c = camOf(SHOTS, i, t), d = s.carry?.(t) ?? [0, 0, 0]; return { ...c, pos: c.pos.map((v, j) => v - d[j]) as typeof c.pos, target: c.target.map((v, j) => v - d[j]) as typeof c.pos }; };
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0);
  let top = [0, 0], near = [9, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), p = motionPx(cam(t - 1 / FPS), cam(t)); if (p > top[0]) top = [p, START[i] + t];
    // the middle of a head: 1.55 D over the hips along the back, 0.5 m per D
    for (const a of s.actors) { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)]; /* under the leaves nobody is seen */ if (q.hips[1] / 2 + 0.78 * up[1] < (s.set === "tanah" ? DEEP : 0) + 0.75) continue; const d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) continue; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as [number, number, number])).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[s.actors.indexOf(a)] += 1 / FPS; when[s.actors.indexOf(a)] = START[i] + t; } }
    const h = c.pos[1] - (s.set === "tanah" ? DEEP : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), at = s.gate.at, d = Math.hypot(...c.pos.map((v, j) => v - at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
const n = SHOTS.length - 1, a = camOf(SHOTS, 0, 0), b = camOf(SHOTS, n, END - START[n] - 1 / FPS), apart = motionPx(a, b);
ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`);
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w)).at(k); if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.3) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("tentara", T.guard, 0, 0.1); on("supaya", T.rise, 0, 0.1); on("dicuri", T.steal, 0, 0.1); on("babi", T.toss, 0, 0.1); on("kusta", T.no, 0, 0.1); on("makan", T.give, 1, 0.1); on("bukannya", T.bowls, 0, 0.1); on("dia", T.well, 2, 0.1); on("dua", T.lids, 0, 0.1); on("kentang", T.spud, 5, 0.1); on("bangsawan", T.full, 1, 0.1);
on("menolak", T.refuse, 0, 0.1); on("itu", T.shout, 0, 0.1); on("meminta", T.ask, 0, 0.1); on("raja", T.deed, 0, 0.1); on("berpasir", T.dry, 0, 0.1); on("tandus", T.dig, 0, 0.1); on("menanam", T.plant, 0, 0.1); on("tentara", T.march, 1, 0.1); on("berjaga", T.post, 0, 0.1); on("pasti", T.whisper, 0, 0.1); on("disuruh", T.home, 0, 0.1);
on("kresek", T.rustle, 0, 0.05); on("satu", T.one, 0, 0.1); on("dua", T.two, 1, 0.1); on("sekampung", T.all, 0, 0.1); on("mengintip", T.peek, 0, 0.1); on("tersenyum", T.smile, 0, 0.1); on("kok", T.why, 0, 0.1); on("mata", T.eyes, 0, 0.1); on("tumbuh", T.grow, 0, 0.1); on("potong", T.cut, 0, 0.1); on("empat", T.four, 0, 0.1);
on("tumbuhlah", T.up, 0, 0.1); on("segerombol", T.hoard, 0, 0.1); on("makin", T.gardens, 1, 0.1); on("tanpa", T.free, 0, 0.1); on("memasang", T.pin, 0, 0.1); on("gandum", T.wheat, 0, 0.1); on("roti", T.bread, 0, 0.1); on("perut", T.fed, 0, 0.1); on("sejarawan", T.argue, 0, 0.1); on("apotekernya", T.real, 0, 0.1); on("kentang", T.lay, -1, 0.1); on("tidak", T.none, 0, 0.1);

const src = Object.fromEntries(["sets", "film", "things", "people"].map((f) => [f, readFileSync(`shorts/kentang/${f}.ts`, "utf8")]));
ok(/loadCity\(url, "countryside"\)/.test(src.film) && /city\("countryside"/.test(src.sets), "the village is baked from worldgen"); ok(/loadReal\(url, \["pig"\]\)/.test(src.film), "the pigs come from procedural-animals");
const mine = Object.values(PEOPLE).map((p) => JSON.stringify(p)); ok(!mine.some((p) => [LOCK, SHIP, SUN, BALL, KRAK].some((L) => Object.values(L).some((q) => JSON.stringify(q) === p))), "nobody wears the look of an earlier short");
// whoever sits touches the seat with his seat, not with his back or his knees
{ let off = 0, low = 9; const seats: [number, number, [number, number, number]][] = [...KURSI.map(([q, z], i): [number, number, [number, number, number]] => [3, i, [q * 1.12, 0.47, z]]), [5, 0, [TAKHTA[0], 1.02, TAKHTA[2] + 0.12]], [11, 0, [TAKHTA[0], 1.02, TAKHTA[2] + 0.12]]];
  for (const [i, k, [x, y, z]] of seats) for (let t = 0; t < SHOTS[i].len; t += 3 / FPS) { const q = poseOf(SHOTS[i].actors[k], t, camOf(SHOTS, i, t).pos), j = solvePose(q, new THREE.Vector3(0, 0, 1), DRAWN_DIM); off = Math.max(off, Math.hypot(q.hips[0] / 2 - x, q.hips[2] / 2 - z), Math.abs(q.hips[1] / 2 - y)); low = Math.min(low, Math.min(j.hipR.y, j.kneeR.y, j.hipL.y, j.kneeL.y) / 2 - y); }
  ok(off < 0.16 && low > -0.02, `ten who sit: ${(100 * off).toFixed(1)} cm from the seat, thighs ${(100 * low).toFixed(1)} cm over it`); }
const S = 0.6, OFF = 0.6, plan = JSON.parse(readFileSync("public/city/index.json", "utf8")).countryside as { houses: number; streets: { width: number; pts: [number, number][] }[]; yards: number[][] };
ok(plan.houses >= 100, `${plan.houses} houses in the hamlet`);
/** metres from x, z to the edge of the nearest lane */
const lane = (x: number, z: number) => Math.min(...plan.streets.flatMap((s) => s.pts.slice(1).map((b, i) => { const a = s.pts[i], [ax, az, bx, bz] = [a[0] * S + OFF, a[1] * S, b[0] * S + OFF, b[1] * S], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z) - (s.width * S) / 2; })));
const all = [...BEDS.map(([x, z, w, d]) => [x, z, 0, w, d]), ...plan.yards.map(([x, z, a, w, d]) => [x * S + OFF, z * S, a, w * S, d * S])];
let least = 99; for (const [x, z, a, w, d] of all) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = (w / 8) * i, v = (d / 8) * j; least = Math.min(least, lane(x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a))); }
ok(least > 0, `${all.length} potato beds, the nearest ends ${least.toFixed(2)} m from a lane`);
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
