// Cangkir · CHECKS. The take in numbers (no cut, no picture faster than 130 px per frame, every flight ends at its opening, never into the ground, a head or a bar, the last picture is the first, what is seen
// comes on its word), and the rules of RULES.md that can be measured.
//   npx esbuild shorts/cangkir/checks.ts --bundle --platform=node --outfile=out/cangkir/checks.cjs --log-level=error && node out/cangkir/checks.cjs
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { camOf, FPS, poseOf } from "../../kit/toon/player";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { solvePose } from "../../kit/character/skeleton";
import { DRAWN_DIM } from "../../kit/drawn/build";
import { envTurn, type Look, type V3 } from "../../kit/toon/look";
import { END, FRAMES, SHOTS, START, T } from "./film";
import { API, APITUNGKU, AULA, BAR, BARA, HX, HZ, JAGA, KILN, KOTA, LEMPUNG, LENTERA, LILINAN, MALAM, PABRIK, SEL, SOFA, WIN } from "./sets";
import { PEOPLE } from "./people";
import { PEOPLE as SPUD } from "../kentang/people";
import { PEOPLE as LOCK } from "../gembok/people";
import { PEOPLE as SHIP } from "../kapal_raja/people";
import { PEOPLE as SUN } from "../air_mancur/people";
import { PEOPLE as BALL } from "../bola_kosong/people";
import { PEOPLE as KRAK } from "../krakatau/people";
import WORDS from "./words_id.json";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film"].map((f) => [f, readFileSync(`shorts/cangkir/${f}.ts`, "utf8")]));

// ---------- the take ----------
ok(!SHOTS.some((s) => s.cut), "no hard cut"); ok(SHOTS.slice(0, -1).every((s) => s.gate), "every place is left through an opening"); ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
const lens = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 2000), on2 = new THREE.Vector3(), OUT = -0.5;
SHOTS.forEach((s, i) => {
  const under = s.actors.map(() => 0), when = s.actors.map(() => 0); let top = [0, 0], near = [9, 0, 0], low = [9, 0];
  for (let f = 1; f < s.len * FPS; f++) {
    const t = f / FPS, c = camOf(SHOTS, i, t), was = camOf(SHOTS, i, t - 1 / FPS), p = motionPx(was, c); if (p > top[0]) top = [p, START[i] + t];
    // through the bars: in the middle between two of them, clear of the rails
    if (s.set === "sel" && (was.pos[2] - BAR) * (c.pos[2] - BAR) < 0) { const k = (BAR - was.pos[2]) / (c.pos[2] - was.pos[2]), x = was.pos[0] + (c.pos[0] - was.pos[0]) * k, y = was.pos[1] + (c.pos[1] - was.pos[1]) * k, off = Math.abs((((x / 0.19) % 1) + 1) % 1 - 0.5) * 0.19; ok(Math.abs(x) < 0.38 && off < 0.03 && ((y > 0.98 && y < 1.36) || (y > 1.74 && y < 2.12)), `place ${i + 1}: through the bars at ${(START[i] + t).toFixed(1)} s, ${(100 * off).toFixed(1)} cm from the middle, ${y.toFixed(2)} m high`); }
    s.actors.forEach((a, n) => { const q = poseOf(a, t, c.pos), [r, l] = q.lean ?? [0, 0], up = [Math.sin(r), Math.cos(r) * Math.cos(l), Math.cos(r) * Math.sin(l)], d = Math.hypot(...c.pos.map((v, j) => v - q.hips[j] / 2 - 0.78 * up[j])); if (d < near[0]) near = [d, START[i] + t, n];
      const w = WORDS.find((o) => START[i] + t >= o.a && START[i] + t < o.b); if (!w) return; lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.target); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); on2.set(...(up.map((v, j) => q.hips[j] / 2 + 0.78 * v) as V3)).project(lens);
      const y = 0.5 - on2.y / 2, R = 0.27 / d / (2 * Math.tan((c.fov * Math.PI) / 360)); if (on2.z < 1 && R > 0.022 && Math.abs(on2.x / 2) < Math.min(0.42, 0.028 * w.w.length) + 1.4 * R && Math.min(y + R, 0.722) - Math.max(y - R, 0.675) > 0.012) { under[n] += 1 / FPS; when[n] = START[i] + t; } });
    const h = c.pos[1] - (s.set === "porselen" && c.pos[2] < -HZ ? OUT : 0); if (h < low[0]) low = [h, START[i] + t];
  }
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s`);
  ok(near[0] > 0.42, `place ${i + 1}: ${near[0].toFixed(2)} m from the nearest head (actor ${near[2]}) at ${near[1].toFixed(1)} s`);
  ok(Math.max(0, ...under) < 0.25, `place ${i + 1}: a head is under the captions for ${Math.max(0, ...under).toFixed(2)} s (actor ${under.indexOf(Math.max(...under))}, ${when[under.indexOf(Math.max(...under))]?.toFixed(1)} s)`);
  ok(low[0] > 0.2, `place ${i + 1}: ${low[0].toFixed(2)} m above the ground at ${low[1].toFixed(1)} s`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < Math.max(0.12, 0.2 * (s.gate.near ?? 0.3)), `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
{ const n = SHOTS.length - 1, apart = motionPx(camOf(SHOTS, 0, 0), camOf(SHOTS, n, END - START[n] - 1 / FPS)); ok(apart < 3, `the last picture is the first: ${apart.toFixed(2)} px apart`); }
// what is seen comes on its word
const word = (w: string, k = 0) => { const q = WORDS.filter((q) => q.w.replace(/["“”]/g, "").toLowerCase().startsWith(w)).at(k); if (!q) throw new Error(`no word "${w}" ${k}`); return q.a; }, on = (w: string, t: number, k = 0, d = 0.1) => ok(Math.abs(word(w, k) - t) <= d, `"${w}" ${word(w, k).toFixed(2)} s, seen at ${t.toFixed(2)} s`);
on("mengurung", T.rattle); on("emas", T.gold); on("keluar", T.spit); on("cangkir", T.cup); on("pamer", T.boast); on("belas", T.coins); on("jadi", T.turn); on("emas", T.one, 1); on("sulap", T.trick); on("dua", T.kings); on("menangkapnya", T.tug); on("buatkan", T.order); on("dikunci", T.lock); on("mencampur", T.blend); on("membakar", T.burn); on("mengulang", T.again); on("emasnya", T.where); on("ejek", T.mock);
on("kabur", T.flee); on("tertangkap", T.caught); on("tergila", T.mad); on("porselen", T.china); on("menukar", T.trade); on("tentara", T.soldiers); on("porselen", T.vase, 1); on("tidak", T.none); on("putih", T.white); on("dipindah", T.moved); on("tungku", T.kiln); on("membara", T.blaze); on("tanah", T.earths, 1); on("coba", T.tried); on("retak", T.crack); on("meleleh", T.melt); on("hancur", T.crumble); on("teko", T.pot); on("batu", T.stone); on("merah", T.red);
on("datang", T.comes); on("tepung", T.flour); on("bubuk", T.powder); on("membakarnya", T.fire); on("mengangkat", T.lift); on("lilin", T.candle); on("jarinya", T.fingers); on("tembus", T.through); on("cahaya", T.light); on("panas", T.heat); on("runtuh", T.stands); on("meleleh", T.runs, 1); on("kaca", T.glass); on("mengisi", T.fills); on("gula", T.sugar); on("kacang", T.nuts); on("dingin", T.cool); on("putih", T.pure, -1); on("keras", T.hard); on("ting", T.ting);
on("membuka", T.opens); on("pabrik", T.factory); on("emas", T.makes, -1); on("dibebaskan", T.free); on("belum", T.no); on("rahasianya", T.secret); on("dikunci", T.locked, 1);
ok(/fly1 = thrown\(mouthFire/.test(src.film) && Math.abs(T.no + 0.04 - word("belum")) < 0.1, "the gate slams on \"belum\"");

// ---------- the sets ----------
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
// everything that glows is a lamp, and the shadows fall away from it
ok([SEL, BARA].every((l) => (l.sunShadow ?? 1) <= 0.25) && [APITUNGKU, LILINAN].every((l) => l.sunShadow === 0) && [KOTA, AULA, PABRIK, MALAM].every((l) => (l.sunShadow ?? 1) === 1), "lantern, fire and candle throw the shadows of their places, the sun and the moon those outside");
ok(!/hdri: false/.test(src.film) && /wicks/.test(src.sets), "the lamps of the kit are on, and the lanterns hold a flame");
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
ok(room.length >= 2 && room.every((s) => [0.1, s.len / 2, s.len - 0.1].every((t) => JAGA.every(([x, , z]) => s.actors.some((a) => { const q = poseOf(a, t, [0, 1.5, 5]); return Math.hypot(q.hips[0] / 2 - x, q.hips[2] / 2 - z) < 0.25; })))), "two guards stand left and right of the settee in every picture of the king's room");
ok(JAGA[0][0] < SOFA[0] - 1 && JAGA[1][0] > SOFA[0] + 1 && API > 2 && !/model\("(grand_)?throne/.test(src.sets), "the settee is between them and there is no throne");
// fire is drawn by the kit, never cones
ok(["a", "b", "bad", "bowl", "sh8"].every((n) => src.film.includes(`take(${n}, `)) && (src.film.match(/"pot_whole"/g) ?? []).length === 2, "what a hand holds comes from its place; every failed pot has the shape of the whole one");
ok(/fire\(w \* /.test(src.sets) && !/ConeGeometry/.test(src.sets), "every fire is the drawn fire of the kit");

// whoever sits really sits: his seat on the seat, his thighs over it, as long as he is there
{ const i = SHOTS.findIndex((s) => s.set === "porselen"), a = SHOTS[i].actors[0], at = [SOFA[0], SOFA[1], SOFA[2] - 0.05]; let off = 0, low = 9;
  for (let t = 0; t < SHOTS[i].len; t += 3 / FPS) { const q = poseOf(a, t, camOf(SHOTS, i, t).pos), j = solvePose(q, new THREE.Vector3(0, 0, 1), DRAWN_DIM); off = Math.max(off, Math.hypot(q.hips[0] / 2 - at[0], q.hips[2] / 2 - at[2]), Math.abs(q.hips[1] / 2 - at[1])); low = Math.min(low, Math.min(j.hipR.y, j.kneeR.y, j.hipL.y, j.kneeL.y) / 2 - at[1]); }
  ok(off < 0.16 && low > -0.02, `the king sits ${(100 * off).toFixed(1)} cm from the seat of his settee, thighs ${(100 * low).toFixed(1)} cm over it`); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
