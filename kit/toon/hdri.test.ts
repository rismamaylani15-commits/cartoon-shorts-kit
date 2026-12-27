// npm run test:hdri: every look of the kit names a photographed place that is baked, and its brightest light stands over the look's sun; everything that glows is a lamp, and shadows follow it without a jump.
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { fire, flash, sparks } from "./fx";
import { lampsOf, lightAt, mountLamps, shine } from "./lamps";
import * as LOOKS from "./look";
import type { Look, V3 } from "./look";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const index = JSON.parse(readFileSync("public/hdri/index.json", "utf8")) as Record<string, { sh: V3[]; key: V3 }>;
for (const n of ["DAY", "DUSK", "CABIN", "EMBER", "NIGHT", "ROOM", "SUNSET"] as const) {
  const l: Look = LOOKS[n], e = index[l.hdri ?? ""];
  if (!e) { ok(false, `${n}: no baked HDRI "${l.hdri}"`); continue; }
  // the shader turns a direction of the world into the picture: the sun must land on the picture's key
  const a = LOOKS.envTurn(e.key, l.sun), c = Math.cos(a), s = Math.sin(a), [x, z] = [l.sun[0] * c - l.sun[2] * s, l.sun[0] * s + l.sun[2] * c], off = Math.abs(Math.atan2(z * e.key[0] - x * e.key[2], x * e.key[0] + z * e.key[2]));
  ok(existsSync(`public/hdri/${l.hdri}.jpg`) && e.sh.length === 9 && off < 1e-6, `${n}: ${l.hdri}, its light ${((off * 180) / Math.PI).toFixed(1)} degrees from the sun`);
}
const mid = LOOKS.mixLook(LOOKS.DAY, LOOKS.NIGHT, 0.5);
ok(mid.hdriK === 0, "one place fades out before the next fades in");

// ---------- lamps ----------
const stage = (...o: THREE.Object3D[]) => { const s = new THREE.Scene(), g = new THREE.Group(); g.add(...o); s.add(g); return s; }, put = <T extends THREE.Object3D>(o: T, x: number, y = 1, z = 0) => { o.position.set(x, y, z); return o; };
const flame = put(fire(0.6, 0.8), -2), spark = put(sparks(), 0), bang = put(flash(), 2), ember = put(new THREE.Mesh(new THREE.SphereGeometry(0.1), LOOKS.toon({ color: "#ff7a2a", glow: 1 })), 4), pot = put(new THREE.Mesh(new THREE.SphereGeometry(0.1), LOOKS.toon({ color: "#ff7a2a" })), 6), all = stage(flame, spark, bang, ember, pot);
flame.at(1); spark.at(0.1); bang.at(0.03);
ok(lampsOf(all, [], [0, 1, 0], 1).length === 4, "a fire, sparks, a flash and an ember give light, a painted pot does not");
flame.at(1, 0); spark.at(9); bang.at(9);
ok(lampsOf(all, [], [0, 1, 0], 1).length === 1, "what is out gives none");
ok(lampsOf(stage(put(fire(0.6, 0.8), 0.3)), [{ pos: [0, 1, 0], color: "#ff9a3c", strength: 1, reach: 5 }], [0, 1, 0], 1).length === 1, "a light the set names wins over the lamp in the same place");
{
  const row = stage(...Array.from({ length: 11 }, (_, i) => put(shine(new THREE.Object3D(), { color: "#ffc877", strength: 0.5 + 0.09 * (i % 5), reach: 4 }), 1.3 * i, 2))), was = new Map<number, [number, number]>(); let light = 0, shade = 0, dark = 0;
  for (let x = 0; x <= 13; x += 0.02) { const now = new Map(lampsOf(row, [], [x, 1, 0.4], 1).map((g) => [g.pos[0], [g.strength, g.shade ?? 0] as [number, number]])); if (![...now.values()].some((v) => v[1] > 0.05)) dark++;
    if (x > 0) for (const k of new Set([...now.keys(), ...was.keys()])) { const a = was.get(k) ?? [0, 0], b = now.get(k) ?? [0, 0]; light = Math.max(light, Math.abs(a[0] - b[0])); shade = Math.max(shade, Math.abs(a[1] - b[1])); } was.clear(); now.forEach((v, k) => was.set(k, v)); }
  ok(light < 0.1 && shade < 0.2, `the lens flies past eleven lamps: no light jumps (${light.toFixed(3)} a frame), no shadow jumps (${shade.toFixed(3)} a frame)`);
  ok(dark < 100, `and nearly always one of them throws a shadow (${dark} of 651 places without)`);
}
{ // the user: shadows fall away from the lamp, the candle, the fire
  const sc = new THREE.Scene(), lamps = mountLamps(sc); lamps.fit([{ pos: [1, 2, 3], color: "#ffb95a", strength: 1, reach: 6, shade: 1 }], 0);
  const L: THREE.Light[] = []; sc.traverse((o) => { if ((o as THREE.Light).isLight) L.push(o as THREE.Light); });
  ok(L.length === 2 && L.every((l) => l instanceof THREE.PointLight && l.castShadow) && L.some((l) => l.position.distanceTo(new THREE.Vector3(1, 2, 3)) < 0.2), "a lamp throws shadows to every side, from the place of its flame");
  const s = readFileSync("kit/toon/look.ts", "utf8"); ok(LOOKS.EMBER.sunShadow === 0 && s.includes("Ld = normalize(mix((d0") && s.includes("getPointShadow(pointShadowMap[i]"), "by a fire the shadow and the light side of things follow the flame, not the sun");
}
LOOKS.setLook({ ...LOOKS.EMBER, sun: [-0.5, 0.7, 0.4], lit: "#b88a80" });
ok(lightAt([0, 1, 0], [])[0] < 0 && lightAt([0, 1, 0], [{ pos: [1.2, 1, 0.4], color: "#ff9a3c", strength: 1, reach: 5 }])[0] > 0.3, "the crescent on a head turns away from the sun, and from a fire that is nearer");
{ const src = (f: string) => readFileSync(f, "utf8");
  ok(src("kit/drawn/build.ts").includes("vec4(vec3(-1.0), t.a)") && src("kit/toon/lamps.ts").includes("smoothstep(0.0, 0.9, -m.r)") && src("kit/toon/lamps.ts").includes("uD).rgb, 0.0)"), "a person before a lit window marks the glare pass (−1), so the glare does not grey his black ink"); }
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
