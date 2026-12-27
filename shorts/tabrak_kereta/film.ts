// Tabrak kereta · THE FILM: one flying take. A man crashes two trains into each other as a show; the boilers must not burst, and they do. Into the torn boiler to see why, out through
// the tear, and round the field until the crowd has come back and the film begins again. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { bakeCrowd, type crowd } from "../../kit/toon/crowd";
import { blast, flash, halo, smoke, sparks, splinters, steam } from "../../kit/toon/fx";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { puff } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { hold } from "../../kit/drawn/actions";
import { settle, swing, type Key, type Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { cord } from "../kursi_balon/sets";
import { BOOTH, DEPOT, EVENING, KS, NOON, RAIL, SHELL, STEAM, SURFACE, TENT, ground, ketel, padang, train, words } from "./sets";
import WORDS from "./words_id.json";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], tri = (q: V3) => new THREE.Vector3(...q);
const far = (m: number, s: ReturnType<typeof st>) => ({ ...s, target: s.target.map((v, i) => s.pos[i] + (v - s.pos[i]) * m) as V3 });

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 2.9, 32.75, 40.05, 59.95], END = 71.43,
  T = { hit: 0.38, point: 3.42, pay: 4.86, ticket: 5.12, build: 7.6, tower: 8.65, stand: 8.8, tent: 9.72, tap: 11.52, hiss: 11.9, plug: 12.2, crowd: 12.6, meet: 15.7, gloves: 17.6, shake: 18.68, back: 19.75, lever: 22.16, go: 22.5, leap: 23.2, crash: 26.32, swell: 29.3, boom: 30.56,
    boil: 33.2, over: 34.78, press: 36.1, flat: 37.4, tear: 38.8, shakeB: 40.45, pop: 42.02, mug: 42.72, puff: 43.36, bomb: 46.6, run: 47.15, bang: 47.92, land: 50.75, bolt: 54.07, dusk: 54.7, paper: 57.9, fired: 58.1, news: 58.75, rich: 60.3, later: 62.36, hat: 63.88, hand: 64.42, truth: 65.1, sky: 66.3 };
const len = (i: number) => (START[i + 1] ?? END) - START[i];
/** a camera station and the keys of an actor of shot i, in seconds of the film */
const at = (i: number) => (t: number, pos: V3, target: V3, fov: number) => st(t - START[i], pos, target, fov), keys = (i: number, k: Key[]): Key[] => k.map((q) => ({ ...q, t: q.t - START[i] }));
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3, elbowR: [1, -0.4, -0.2] as V3, elbowL: [-1, -0.4, -0.2] as V3 }, UP = { handR: [0.95, 1.75, 0.3] as V3, handL: [-0.95, 1.75, 0.3] as V3, elbowR: [1, -0.3, 0] as V3, elbowL: [-1, -0.3, 0] as V3 };
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));

// ---------- the people ----------
const SUIT: DrawnStyle["body"] = { shape: "bean", base: "#f6ecdc", layers: [{ t: "stripes", color: "#e8a48c" }, { t: "open", color: "#c23a2a", top: 0.34, s: 0.62 }, { t: "bow", color: "#2a4f8a" }] };
/** the showman: the man of the story; bare-headed when his hat is gone; black with soot */
export const SHOWMAN: DrawnStyle = { hats: [HATS.boater], wear: { mustache: { kind: "handlebar", color: "#4a2c20" } }, body: SUIT },
  BARE_MAN: DrawnStyle = { ...SHOWMAN, hats: [{ t: "hair", style: "tuft", color: "#4a2c20" }] },
  SOOTY: DrawnStyle = { ...SHOWMAN, wear: { mustache: { kind: "handlebar", color: "#2a1c1c" }, stubble: true }, skin: "#d3cbc9", hats: [{ t: "hair", style: "tuft", color: "#2a1c1c" }], body: { shape: "bean", base: "#a3958f", layers: [{ t: "stripes", color: "#7d6a68" }, { t: "open", color: "#6a3230", top: 0.34, s: 0.62 }, { t: "bow", color: "#333a50" }] } },
  MECHANIC: DrawnStyle = { hats: [{ t: "flatcap", color: "#4a5a78" }], wear: { mustache: { kind: "walrus", color: "#6a4a3a" } }, body: { shape: "barrel", base: "#e9dcc6", layers: [{ t: "overalls", color: "#4a72a8" }] } },
  DRIVER: DrawnStyle = { hats: [{ t: "flatcap", color: "#3a5f8a" }], body: { shape: "bean", base: "#f0b84a", layers: [{ t: "overalls", color: "#3a6ea5" }] } },
  CHIEF: DrawnStyle = { ...CAST.oldBanker, hats: [HATS.bowler], body: { shape: "bell", base: "#3f4a68", layers: [{ t: "open", color: "#f5f3f6", top: 0.42, s: 0.62 }, { t: "chain" }] } };
const WORKER = (base: string, cap: string, o: { shape?: "bean" | "barrel" | "slim" } = {}): DrawnStyle => ({ hats: [{ t: "flatcap", color: cap }], body: { shape: o.shape ?? "bean", base, layers: [{ t: "suspenders", color: "#5a3a26" }] } });
/** the people on the banks */
const FOLK: DrawnStyle[] = [CAST.gambler, CAST.sharp, CAST.lady, CAST.boy, CAST.photographer, CAST.strawSailor, { ...CAST.lady, hats: [{ t: "turban", color: "#f0b52a", hair: "#4a3026", feather: "#fff4e4" }], body: { shape: "bean", base: "#d8567a", layers: [] } }, { hats: [HATS.farmer], body: { shape: "barrel", base: "#c8502f", layers: [{ t: "suspenders", color: "#f4e6c8" }] } }, { hats: [HATS.bowler], body: { shape: "slim", base: "#4a5f8f", layers: [{ t: "open", color: "#f7efe2", top: 0.36, s: 0.6 }] } }, { hats: [HATS.boater], body: { shape: "bean", base: "#f4ead6", layers: [{ t: "stripes", color: "#5a9ac8" }] } }];

// ---------- moving things ----------
type Train = ReturnType<typeof train>;
type Field = { folk: ReturnType<typeof crowd>; rope: THREE.Object3D[] } & Record<"tent" | "depot" | "booth" | "stand" | "tower", THREE.Object3D>;
const M = { px: 2.5, line: 1.2, angle: 36 }, TIP = 12.05;
/** moves a whole pose by d (m) */
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m); return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
type Fix = (p: Pose3, T: number, cam: V3) => Pose3;
/** an actor of shot i who is on the field from second a to b of the film (outside it the lens never looks at that place); fix gets the second of the film */
const who = (i: number, style: DrawnStyle, script: Script, a = -9, b = 99, fix?: Fix): Actor => ({ style, script, fix: (p, t, cam) => { const s = t + START[i]; return s < a || s >= b ? by(p, [0, -70, 0]) : fix ? fix(p, s, cam) : p; } });
const onto = (p: Pose3, x: number, z: number) => by(p, [0, ground(x, z), 0]);
/** hammer blows: up slowly, down hard */
const blows = (a: number, b: number, every: number, high: Partial<Key>, low: Partial<Key>): Key[] => { const k: Key[] = []; for (let t = a; t < b; t += every) k.push({ t, k: 1.5, ...high }, { t: t + every * 0.55, k: 2.3, ...low }); return k; };
/** from a to b through the air: h m over the straight line, u 0..1 */
const arc = (a: V3, b: V3, h: number, u: number): V3 => { const p = mix3(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };
/** comes up out of the ground: how tall it stands `age` s after its start */
const grow = (o: THREE.Object3D, age: number, low = 0.001, w = 13) => { o.visible = age > 0; o.scale.y = Math.max(low, low + (1 - low) * settle(age, w, 0.5)); };
const STAGES = ["deck|skirt", "posts|frames|walls|trim", "braces|door|panes", "roof|ridge", "chimney|steps|bench|trunks|trunk2|board|hangers"].map((s) => s.split("|"));
/** the town for a day: every building goes up part by part, `age` s after its start; 99 = it stands */
const town = (set: THREE.Group, a: { depot?: number; tower?: number; stand?: number; tent?: number; rope?: number } = {}) => {
  const f = set.userData as Field, d = a.depot ?? 99, tent = a.tent ?? 99; f.depot.visible = d > 0;
  f.depot.children.forEach((c) => { const n = STAGES.findIndex((s) => s.includes(c.name)); grow(c, d - 0.26 * (n < 0 ? 5 : n)); });
  grow(f.tower, a.tower ?? 99); grow(f.stand, a.stand ?? 99); f.tent.visible = tent > -0.55;
  // the pole first, then the roof lies on the ground and is pulled up along it; the walls drop last
  f.tent.children.forEach((c) => grow(c, /pole|flag|pegs/.test(c.name) ? tent + 0.5 : /side|drapes|hole|tabs/.test(c.name) ? tent - 0.42 : tent + 0.3, /roof/.test(c.name) ? 0.06 : 0.001, /roof/.test(c.name) ? 8 : 13));
  if (tent < 0.05) f.tent.children.forEach((c) => { if (/roof|ropes/.test(c.name)) c.scale.y = 0.06; });
  f.rope.forEach((r) => (r.visible = (a.rope ?? 1) > 0 && !(r.userData.side < 0 && Math.abs(r.userData.x - 15.5) < 5))); // open before the ticket booth
  return f;
};
/** an engine that rears up: a = its angle, turned about its last axle (z in metres of the model) */
const rear = (o: THREE.Object3D, a: number, z = -9) => { o.rotation.x = -a; o.position.y = 0.7 - (0.7 * Math.cos(a) + z * Math.sin(a)); o.position.z = z - TIP - (z * Math.cos(a) - 0.7 * Math.sin(a)); };
/** what the crash does to a train, `age` s after it: the engine climbs, the wagons jump the rails and close up */
const smash = (q: Train, age: number, up: number, s: 1 | -1) => {
  const e = age > 0 ? settle(age, 6.5, 0.5) : 0; rear(q.loco, up * e); q.loco.rotation.z = 0.1 * s * e; q.loco.position.x = 0.5 * s * e;
  q.wagons.forEach((w, i) => { const k = age > 0.08 * i ? settle(age - 0.08 * i, 6, 0.45) : 0; w.position.z = -TIP - 10.7 - 9.6 - 18.4 * i + (3.4 + 3 * i) * k; w.rotation.set(i ? 0 : -0.16 * k, (i % 2 ? -1 : 1) * s * 0.3 * k, (i % 2 ? 1 : -1) * 0.13 * s * k); w.position.x = (i % 2 ? -1 : 1) * s * 1.3 * k; w.position.y = i ? 0 : 1.1 * k; });
};
/** a jet of drops or foam: n balls that leave a point again and again */
const jet = (n: number, r: number, color: string, o: { v?: number; g?: number; life?: number; wide?: number; seed?: number; glow?: number } = {}) => {
  const R = rng(o.seed ?? 5), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color, glow: o.glow ?? 0.25 }), n), q = new THREE.Object3D(), life = o.life ?? 0.5, B = Array.from({ length: n }, () => ({ p: R(), v: 0.6 + 0.6 * R(), s: 0.5 + 0.8 * R(), w: tri([R() - 0.5, R() - 0.5, R() - 0.5]).multiplyScalar(o.wide ?? 1) }));
  im.frustumCulled = false; im.castShadow = false; inkAll(im, { px: 1.4, edges: false });
  /** from a, along dir; k = its strength 0..1 */
  return Object.assign(im, { at: (t: number, a: V3, dir: V3, k: number) => { im.visible = k > 0.01; if (!im.visible) return; const V = tri(dir).normalize().multiplyScalar(o.v ?? 3); B.forEach((b, i) => { const s = ((t / life + b.p) % 1) * life; q.position.copy(V).multiplyScalar(b.v * k * s).addScaledVector(b.w, s * (o.v ?? 3) * 0.5).add(tri(a)); q.position.y -= 0.5 * (o.g ?? 6) * s * s; q.scale.setScalar(r * b.s * k * (0.5 + 1.2 * (s / life)) * Math.min(1, (6 * (life - s)) / life) + 1e-5); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
/** a round cloud of steam: R m about c, a = how thick */
const cloudBall = (n = 34, seed = 3, top = "#ffffff", low = "#cfd6ea") => {
  const g = new THREE.Group(), r = rng(seed), P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top, low }), y = 1 - (2 * (i + 0.5)) / n, q = i * 2.4, e = Math.sqrt(1 - y * y); g.add(m); return { m, d: tri([e * Math.cos(q), y, e * Math.sin(q)]).multiplyScalar(0.5 + 0.18 * r()), s: 0.85 + 0.5 * r(), w: 6 * r() }; });
  return Object.assign(g, { at: (t: number, c: V3, R: number, a: number) => { g.visible = a > 0.01 && R > 0.005; if (!g.visible) return; g.position.set(...c); for (const p of P) { p.m.position.copy(p.d).multiplyScalar(R * (1 + 0.06 * Math.sin(t * 3 + p.w))); const s = R * p.s * (1 + 0.05 * Math.sin(t * 4 + p.w)); p.m.scale.set(s, s, 1); (p.m.material as THREE.ShaderMaterial).uniforms.uA.value = a; } } });
};
const RED = () => ({ boiler_paint: toon({ color: "#d2452c", spec: 0.3 }) });
/** the field after the boilers burst: two torn shells, wagons thrown about, one engine wheel; smoke while it is hot */
const WRECK: V3 = [-2.5, 0.34, 0.3], WRECK_RY = -1.12;
const wreck = () => {
  const g = new THREE.Group(), cars = [["boxcar", -8.4, 0.95, -3.2, 1.25, 0, 1.5], ["boxcar_blue", 8.6, 0.1, -2.2, 1.95, 0, 0.16], ["boxcar_brick", 5.6, 3.5, -5.6, 0.35, -0.72, 0.12]] as const, green = put(model("boiler_wreck", M), WRECK, WRECK_RY);
  g.add(green, put(model("boiler_wreck", { ...M, mats: RED() }), [3.3, 0.34, -0.3], PI + 0.45), ...cars.map(([n, x, y, z, ry, rx, rz]) => { const o = model(n, M); o.scale.setScalar(0.62); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, "YXZ"); return o; }), put(model("loco_wheel", M), [0.9, 0.62, 2.0], 0.5));
  const puffs = [-2.2, 2.6].map((x, i) => { const f = smoke({ R: 0.62, n: 10, seed: 4 + i, dir: [0.3, 1, -0.3], life: 900, rise: 0, top: "#e8ded8", low: "#8f8396" }); f.position.set(x, 1.9, -1.8); g.add(f); return f; });
  return Object.assign(g, { green, smoke: (k: number) => puffs.forEach((p, i) => { p.at(1.5 + 0.5 * i); p.scale.setScalar(Math.max(0.01, k)); }) });
};
/** a puff of steam at each funnel, `every` s: the engine breathes */
const breath = (dir: 1 | -1) => { const L = [0, 1, 2, 3].map((i) => smoke({ R: 0.5, n: 7, seed: 11 + i, dir: [-0.8 * dir, 0.75, 0], life: 1.7, rise: 0.7, top: "#ffffff", low: "#cdc8dc" })), g = new THREE.Group().add(...L), X = L.map(() => 0);
  /** x(t) = the tip of the engine at second t; busy = chuffs per second */
  return Object.assign(g, { at: (t: number, x: (t: number) => number, every = 0.42) => { const n = Math.floor(t / every); L.forEach((f, i) => { const k = n - ((n - i) % 4 + 4) % 4, t0 = k * every; X[i] = x(t0) - dir * 2.1; f.position.set(X[i], RAIL + 4.1, 0); f.at(t - t0); }); } }); };

// ---------- 1 · the hook: they crash ----------
/** the first and the last picture of the film */
const FRAME0: [V3, V3, number] = [[-2.1, 3.3, 15.6], [0.15, 3.0, -1], 72], TADA: V3 = [-1.55, 0, 10.4];
/** the showman as the trains come: arms up, his back to the danger. t = seconds before the crash (−) */
const proud = (t: number): Key => ({ t, at: D(TADA[0], TADA[2]), turn: -0.2, ...UP, face: F("arc", "laugh", [0.2, 0], 0, 0.09) });
const RUSH = 8, tipAt = (toCrash: number) => -Math.max(0, RUSH * toCrash) - 0.2;
const a1 = at(0);
const hook: Shot<"padang" | "ketel"> = {
  len: len(0), set: "padang", look: () => NOON, focus: [0, 1, 0], r: 26,
  hits: [{ t: T.hit, px: 34 }, { t: T.hit + 0.3, px: 14 }],
  cam: [a1(0, ...FRAME0), a1(0.95, [-1.5, 3.1, 14.9], [0.2, 3.2, -1], 72), a1(2.05, [-1.35, 1.75, 13.9], [-1.45, 1.55, 10.2], 56)],
  actors: [who(0, SHOWMAN, { seed: 3, hits: [{ t: T.hit + 0.04, dir: [0, 0.7], k: 1 }], keys: [proud(0), { t: 0.62, k: 1.8, lean: [0.05, 0.12], hip: 1.0, handR: [0.75, 1.0, 0.3], handL: [-0.75, 1.0, 0.3], face: F("chevron", "gnash", [0, 0], 0.2, 0) },
    { t: 1.2, k: 1.5, turn: 0, hip: 1.17, lean: [0, -0.05], ...UP, face: F("shine", "grin", [0, 0], 0.05, 0.1) }, { t: 1.72, k: 1.5, handL: [-0.42, 0.62, 0.25], elbowL: [-1, -0.3, -0.2], handR: [0.85, 1.05, 0.45], elbowR: [1, -0.8, 0], lean: [0.06, 0.06], head: { tilt: 0.09 }, face: F("lid", "grin", [0, 0], 0.18, 0.07) }, { t: 2.2, k: 1.6, handR: [0.98, 0.85, 0.5], head: { tilt: -0.08 }, lean: [-0.05, 0.02], face: F("arc", "grin", [0, 0], 0, 0.1) }] })],
  build: (g, set) => {
    const L = train("green", 1), R = train("red", -1), sp = splinters({ n: 90, v: 9, dir: [0, 1, 0.35], seed: 5, floor: 0.05, size: 0.3, clear: 3, colors: ["#c98a52", "#8a5a38", "#d2452c", "#2f9a62"] }), spark = sparks({ n: 60, v: 8, dir: [0, 1, 0.4], life: 0.7 }), cl = [-1, 0, 1].map((s) => smoke({ R: 1.2, n: 12, seed: 6 + s, dir: [0.8 * s, 0.8, 0.1], life: 7, rise: 0.4, top: "#ffffff", low: "#c9c2d6" })), bl = blast({ R: 1.6, seed: 4 }), wheel = model("loco_wheel", M), pl = breath(1), pr = breath(-1);
    sp.position.set(0, 1.6, 0.6); spark.position.set(0, 1.8, 1); bl.position.set(0, 2.4, 0.4); cl.forEach((c, i) => c.position.set(1.6 * (i - 1), 1.2, 0.5));
    g.add(L, R, sp, spark, bl, ...cl, wheel, pl, pr, contact(TADA[0], TADA[2], 0.4)); town(set);
    return (t) => {
      const age = t - T.hit, x = (s: number) => tipAt(T.hit - s); town(set).folk.at(0.65 + 0.3 * ease((t - 1.4) / 0.6)); L.at(x(t) + 0.6 * settle(age, 9, 0.7)); R.at(-x(t) - 0.6 * settle(age, 9, 0.7)); smash(L, age, 0.17, 1); smash(R, age, 0.42, -1);
      pl.at(t + 2, (s) => x(s - 2)); pr.at(t + 2, (s) => -x(s - 2)); pl.visible = pr.visible = age < 0.35;
      sp.at(age); spark.at(age); bl.at(age); cl.forEach((c, i) => c.at(age - 0.05 * i));
      const w = Math.max(0, age - 0.1), roll = 7 * (1 - Math.exp(-0.75 * w)); wheel.visible = age > 0.1; wheel.position.set(1.2 + 0.52 * roll, 0.66 + 1.5 * Math.abs(Math.sin(2.6 * w)) * Math.exp(-1.6 * w), 1.6 + 0.35 * roll); wheel.rotation.set(0, -0.6, -roll / 0.65, "YXZ");
    };
  },
};

// ---------- 2 · tickets, a town, two boxers, the crash ----------
const RY = 0.45, booth = (r: number, f: number, y = 0): V3 => [BOOTH[0] + r * Math.cos(RY) + f * Math.sin(RY), y, BOOTH[2] - r * Math.sin(RY) + f * Math.cos(RY)], bD = (r: number, f: number) => { const p = booth(r, f); return D(p[0], p[2]); };
const PARK = -6, NOSE = -0.95, FAR = -15.2;
/** the tip of the green engine at second s; the red one is its mirror */
const greenAt = (s: number) => {
  if (s < 10.4) return mix(-95, PARK, 1 - (1 - clamp((s - 6.9) / 3.5)) ** 2); if (s < T.meet - 0.8) return PARK; if (s < T.back) return mix(PARK, NOSE, ease((s - T.meet + 0.8) / 3.1)) + 0.12 * swing(s - T.shake, 9, 0.3) * -1;
  if (s < T.go) return mix(NOSE, FAR, ease((s - T.back) / 1.95)); const u = clamp((s - T.go) / (T.crash - T.go)); return mix(FAR, -0.2, u * u);
};
/** the red one comes later, from the other end */
const redAt = (s: number) => (s < T.meet - 0.8 ? mix(95, -PARK, 1 - (1 - clamp((s - 11) / 3.6)) ** 2) : -greenAt(s));
/** a place in the cab of the green engine: z of the model (+ = to the front) */
const cab = (s: number, z: number): number => greenAt(s) + (z - TIP) * KS, FLOOR = RAIL + 1.57 * KS, BOARD = RAIL + 1.67 * KS;
const boilerX = PARK + (4.6 - TIP) * KS, RIVET: V3 = [boilerX + 0.62, 2.5, 0.66];
const REF: V3 = [0, 0, 2.7], BOW: V3 = [-0.75, 0, 7.1];
const NAIL = { handR: [0.55, 1.5, 0.45] as V3, elbowR: [1, 0.1, 0] as V3, lean: [-0.04, -0.04] as [number, number] }, HIT = { handR: [0.5, 0.75, 0.62] as V3, elbowR: [1, -0.4, 0] as V3, lean: [0.04, 0.14] as [number, number] };
const WORK = F("line", "gnash", [0, 0], 0.25, 0.01);
const worker = (seed: number, from: [number, number], x: number, z: number, t0: number, t1: number, turn: number): Script => ({ seed, keys: keys(1, [{ t: START[1], at: D(...from), turn, ...REST, face: F("dot", "line") }, { t: t0 - 1.3, k: 1.3, at: D(x, z), run: true, stepT: 0.15, face: F("dot", "o", [0, 0], 0, 0.08) }, { t: t0 - 0.05, hip: 1.05, face: WORK, handL: [-0.4, 0.8, 0.5], feet: { width: 0.3 } }, ...blows(t0, t1, 0.36, NAIL, HIT), { t: t1 + 0.1, ...REST, hip: 1.17, lean: [0, 0], face: F("arc", "grin", [0, 0], 0, 0.08) }]) });
const pull = (seed: number, x: number, z: number): Script => ({ seed, keys: keys(1, [{ t: START[1], at: D(x, z), turn: 0.25, ...REST, face: F("dot", "line") }, { t: 9.0, hip: 1.0, face: F("line", "gnash", [0, 0], 0.3, 0), feet: { width: 0.28, stagger: 0.4 }, handR: [0.22, 1.25, -0.35], handL: [-0.12, 1.0, -0.3], lean: [0, 0.05] },
  ...[9.4, 9.7, 10.0].flatMap((t): Key[] => [{ t, k: 2, hip: 0.82, lean: [0, 0.42], handR: [0.25, 0.75, 0.25], handL: [-0.12, 0.6, 0.35] }, { t: t + 0.17, k: 2, hip: 1.02, lean: [0, 0.12], handR: [0.22, 1.3, -0.3], handL: [-0.12, 1.05, -0.25] }]), { t: 10.32, k: 1, hip: 0.9, lean: [0, 0.3], handR: [0.25, 0.75, 0.2], handL: [-0.12, 0.6, 0.3], face: F("arc", "laugh", [0, 0], 0, 0.08) }]) });
/** out of the cab, through the air, down on the grass, two stumbling steps, sits */
const LEAP = 0.62, LANDX = cab(T.leap, -0.95) + 1.2, LANDZ = 4.4;
const jump: Fix = (p, s) => { if (s < T.leap) return by(p, [cab(s, -0.95), FLOOR, 0.35]); const u = clamp((s - T.leap) / LEAP), slide = 1 - Math.exp(-3 * Math.max(0, s - T.leap - LEAP)); const q = arc([cab(T.leap, -0.95), FLOOR, 0.35], [LANDX, ground(LANDX, LANDZ), LANDZ], 0.85, u); return by(p, [q[0] + 0.9 * slide, q[1], q[2] + 0.5 * slide]); };
const LEVER = (s: number): V3 => [cab(s, -0.12), FLOOR, 0.42], leverA = (s: number) => -0.5 + 0.95 * settle(s - T.lever, 13, 0.6), knob = (s: number): V3 => { const l = LEVER(s), a = leverA(s); return [l[0] - Math.sin(a) * 0.82, l[1] + 0.1 + Math.cos(a) * 0.82, l[2]]; };
const PASS = cab(25.3, -0.95);
const LADY: DrawnStyle = { ...CAST.lady };
const c2 = at(1);
const show: Shot<"padang" | "ketel"> = {
  len: len(1), set: "padang", look: () => NOON, focus: [0, 1, 0], r: 26,
  hits: [{ t: T.shake - START[1], px: 8 }, { t: T.crash - START[1], px: 40 }, { t: T.crash + 0.3 - START[1], px: 16 }, { t: T.boom - START[1], px: 60 }, { t: T.boom + 0.25 - START[1], px: 26 }],
  gate: { at: [WRECK[0] + 2.1 * Math.cos(WRECK_RY), 1.29, WRECK[2] - 2.1 * Math.sin(WRECK_RY)], face: [Math.cos(WRECK_RY), 0, -Math.sin(WRECK_RY)], near: 0.5, fly: 1.55 },
  cam: [
    c2(2.9, booth(-0.35, 5.6, 1.75), booth(-0.2, 1.6, 1.25), 52), c2(4.3, booth(-0.1, 6.5, 1.65), booth(0.02, 2.0, 1.1), 50), c2(5.5, booth(0.5, 4.7, 1.55), booth(0.5, 2.0, 1.15), 46),
    c2(6.4, [20.6, 8.0, 11.5], [18, 1.0, -14], 74), c2(7.95, [24.4, 3.6, 5.6], [26.0, 2.2, -10], 70), c2(9.12, [6.2, 5.0, -2.0], [6.2, 4.7, -37], 67),
    { ...c2(10.15, [-2.5, 5.0, 7.0], [-5.5, 3.0, -10], 66), via: true }, c2(10.5, [boilerX + 1.3, 3.05, 6.2], [boilerX + 0.4, 2.45, 0.6], 54), c2(12.3, [boilerX + 0.3, 2.95, 3.9], [boilerX + 0.05, 2.45, 0.6], 46),
    c2(13.5, [-6.5, 8.6, 18], [0, 1.5, -14], 78), c2(15.3, [-1.5, 8.4, 21], [1, 1.5, -10], 74), c2(16.7, [0.2, 2.5, 10.6], [0, 2.1, 0], 66), c2(18.4, [0.1, 2.15, 7.9], [0, 1.9, 0], 62), c2(19.3, [-2.4, 3.0, 11.5], [-1.9, 2.4, 0], 70),
    { ...c2(20.3, [cab(21.75, -0.95) + 6.5, 4.6, 13], [cab(21.75, -0.95) + 3.5, 2.6, 0], 76), via: true }, c2(20.8, [cab(21.75, -0.95) + 1.9, 2.8, 7.4], [cab(21.75, -0.95) + 0.4, 2.3, 0.3], 62), c2(22.45, [cab(22.75, -0.95) + 1.0, 2.55, 5.4], [cab(22.75, -0.95) + 0.25, 2.2, 0.3], 56), c2(23.4, [LANDX + 1.3, 1.9, 9.0], [LANDX + 0.35, 1.35, 3.6], 62),
    c2(24.5, [PASS + 2.2, 2.8, 7.0], [PASS - 0.1, 2.3, 0.2], 68), c2(25.45, [PASS + 10.2, 4.0, 11.6], [1.9, 2.9, 0], 70), c2(27.1, [-0.7, 1.8, 12.6], [-0.4, 1.2, 0], 66), c2(29.0, [-0.4, 1.7, 11.2], [-0.4, 1.25, 2], 60), c2(29.75, [0.1, 2.8, 15.2], [0, 2.3, 0], 76), c2(31.15, [-2.0, 1.7, 9.0], [-0.95, 1.3, 7.1], 60),
  ],
  actors: [
    who(1, SHOWMAN, { seed: 3, words: undefined, keys: keys(1, [
      { t: 2.9, at: bD(0.68, 2.0), turn: 0.2, handR: [0.55, 1.1, 0.4], handL: [-0.42, 0.6, 0.25], elbowL: [-1, -0.3, -0.2], face: F("arc", "grin", [0, 0], 0, 0.09) }, { t: T.point, k: 1.7, turn: -0.35, handR: [1.12, 0.95, 0.4], elbowR: [1, -0.4, 0], lean: [0.12, 0.04], face: F("O", "o", [-0.7, -0.1], -0.1, 0.1), head: { tilt: 0.06 } }, { t: 3.95, k: 1.5, handR: [1.05, 0.72, 0.45] }, { t: 4.15, k: 1.5, handR: [1.12, 0.95, 0.4], face: F("arc", "laugh", [0, 0], 0, 0.1) },
      { t: 4.5, k: 1.6, turn: -0.55, handR: [0.62, 0.82, 0.55], handL: [-0.35, 0.75, 0.45], lean: [0.1, 0.14], face: F("lid", "smirk", [-0.5, 0], 0.25, 0.05), head: { tilt: -0.06 } }, { t: T.pay + 0.42, k: 1.6, turn: 0.1, lean: [-0.05, -0.05], handL: [-0.62, 0.95, 0.5], elbowL: [-1, -0.6, 0], handR: [0.42, 0.55, 0.25], face: F("shine", "grin", [0, 0], 0.15, 0.09), head: { tilt: 0.09 } }, { t: 5.6, k: 1.7, handL: [-0.7, 1.12, 0.5] }, { t: 5.78, k: 1.7, handL: [-0.6, 0.93, 0.5] }, { t: 5.95, k: 1.7, handL: [-0.7, 1.12, 0.5] } ]) }, 0, 7.4),
    who(1, LADY, { seed: 5, keys: keys(1, [{ t: 2.9, at: bD(-3.6, 4.4), turn: 0.6, ...REST, handR: [0.3, 0.85, 0.45], face: F("dot", "smile", [0.4, 0]) }, { t: 2.95, at: bD(-0.68, 2.55), stepT: 0.17 }, { t: 4.5, turn: 0.5, face: F("O", "smile", [0.6, 0], 0, 0.09), handL: [-0.72, 0.85, 0.5], elbowL: [-1, -0.4, 0] }, { t: T.ticket + 0.15, k: 1.4, handL: [-0.45, 1.3, 0.45], face: F("shine", "laugh", [0, 0], 0, 0.1), turn: 0.1, head: { tilt: -0.08 } }]) }, 0, 7.6),
    // the boss of the building site: a rolled plan in his hand
    who(1, SHOWMAN, { seed: 9, keys: keys(1, [{ t: 2.9, at: D(24.3, -2.7), turn: 0.4, ...REST, handR: [0.8, 1.35, 0.4], face: F("lid", "grin", [0.5, 0], 0.1, 0.06) }, ...[7.55, 7.95, 8.35].flatMap((t): Key[] => [{ t, k: 1.9, handR: [0.55, 1.75, 0.35], elbowR: [1, -0.2, 0], handL: [-0.8, 0.95, 0.35], face: F("chevron", "laugh", [0, 0], 0, 0.1), lean: [0, -0.08] }, { t: t + 0.2, k: 1.9, handR: [0.95, 1.1, 0.5], lean: [0.08, 0.1] }]), { t: 8.8, k: 1.4, ...UP, face: F("arc", "laugh", [0, 0], 0, 0.1), lean: [0, -0.05] }]) }, 5.8, 9.9),
    who(1, WORKER("#e8a23a", "#8a4a2a"), worker(21, [19.6, -5.2], 24.6, -5.7, 7.75, 9.2, -0.3), 0, 10.4), who(1, WORKER("#4f9ad0", "#3a4a68", { shape: "barrel" }), worker(22, [21.6, -3.8], 27.6, -5.3, 7.85, 9.3, 0.3), 0, 10.4), who(1, WORKER("#d8564a", "#5a4030", { shape: "slim" }), worker(23, [16.5, -4.4], 22.4, -6.3, 7.95, 9.4, -0.1), 0, 10.4),
    who(1, WORKER("#3aa67a", "#6a3a28"), pull(24, 4.2, -15.2), 0, 11.4, (p) => onto(p, 4.2, -15.2)), who(1, WORKER("#e27a34", "#40506a", { shape: "barrel" }), pull(25, 4.95, -13.9), 0, 11.4, (p) => onto(p, 4.95, -13.9)),
    who(1, MECHANIC, { seed: 12, words: says(12.2, 13.1, 1), hits: [{ t: T.hiss + 0.1 - START[1], dir: [-0.5, 0], k: 1.1 }], keys: keys(1, [
      { t: 2.9, at: D(boilerX, 0.92), turn: 0.35, ...REST, handL: [-0.55, 1.15, 0.05], face: F("lid", "smirk", [0.6, 0.1], 0.1, 0.05) }, { t: T.tap - 0.25, k: 1.6, handL: [-0.55, 1.65, 0.05], elbowL: [-1, 0, 0] }, { t: T.tap - 0.06, k: 2.4, handL: [-0.72, 1.12, -0.1] }, { t: T.tap + 0.12, k: 1.8, handL: [-0.55, 1.6, 0.05] }, { t: T.tap + 0.28, k: 2.4, handL: [-0.72, 1.12, -0.1], face: F("arc", "smile", [0, 0], 0, 0.08) },
      { t: T.hiss, k: 2, handL: [-0.4, 0.4, 0.25], lean: [0.2, -0.1], face: F("ring", "o", [0.7, 0.2], -0.4, 0.15), head: { tilt: 0.08 } }, { t: T.plug - 0.14, k: 2, turn: 0.15, handLAt: d2(add(RIVET, [0, -BOARD, 0.06])), elbowL: [-1, -0.5, 0.2], lean: [-0.08, 0], face: F("ring", "wavy", [0.2, 0], -0.4, 0.12, { sweat: 0.7 }) }, { t: 12.22, k: 1.5, turn: 0, handR: [0.62, 1.45, 0.45], elbowR: [1, -0.8, 0], face: F("arc", "grin", [0, 0], -0.1, 0.09, { sweat: 0.6 }), head: { tilt: -0.07 } }, { t: 12.95, face: F("dot", "grin", [0.8, 0.1], -0.25, 0.06, { sweat: 0.9 }) }]) }, 8, 15.4, (p) => by(p, [0, BOARD, 0])),
    // between the two boxers
    who(1, SHOWMAN, { seed: 31, keys: keys(1, [{ t: 2.9, at: D(REF[0], REF[2]), turn: 0, handR: [1.25, 1.0, 0.2], handL: [-1.25, 1.0, 0.2], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], feet: { width: 0.32 }, face: F("lid", "line", [0, 0], 0.2, 0.04) }, { t: 16.0, k: 1.5, face: F("lid", "o", [-0.7, 0], 0.2, 0.05), head: { turn: -0.3 } }, { t: 16.7, k: 1.5, face: F("lid", "o", [0.7, 0], 0.2, 0.05), head: { turn: 0.3 } },
      { t: 17.35, k: 1.4, head: { turn: 0 }, handR: [1.2, 1.3, 0.3], handL: [-1.2, 1.3, 0.3], face: F("O", "o", [0, 0], 0, 0.1) }, { t: T.shake - 0.42, k: 1.5, handR: [0.16, 1.2, 0.55], handL: [-0.16, 1.2, 0.55], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], lean: [0, 0.1], face: F("arc", "smile", [0, 0], 0, 0.09) }, { t: T.shake + 0.08, k: 2, hip: 1.05, lean: [0, -0.05], face: F("shine", "grin", [0, 0], 0, 0.12) }, { t: 19.25, k: 1.6, hip: 1.17, handR: [1.2, 1.0, 0.2], handL: [-1.2, 1.0, 0.2], face: F("chevron", "laugh", [0, 0], 0.2, 0.06) }, { t: 19.7, k: 1.5, ...UP, lean: [0, -0.06] }]) }, 14, 20.9),
    who(1, DRIVER, { seed: 14, hits: [{ t: T.leap + LEAP - START[1], dir: [0.5, 0.3], k: 1.5 }], keys: keys(1, [{ t: 2.9, at: [0, 0], turn: 0.9, ...REST, face: F("lid", "line", [0.5, 0], 0.15, 0.04) }, { t: 21.55, k: 1.2, turn: 0.25, face: F("dot", "wavy", [0, 0], -0.3, 0.07, { sweat: 0.4 }) }, { t: 21.85, k: 1.4, turn: 0.8, handL: [-0.6, 1.0, 0.5], elbowL: [-1, -0.2, 0], face: F("line", "gnash", [0, 0], 0.3, 0.01) }, { t: T.lever - 0.05, k: 1.9, handL: [-0.1, 0.85, 0.5], lean: [0.22, -0.12], hip: 1.0 }, { t: 22.62, k: 1.6, turn: -0.1, lean: [0, 0.05], hip: 1.08, ...REST, face: F("ring", "o", [-0.6, 0], -0.4, 0.14, { sweat: 0.6 }) },
      { t: T.leap - 0.3, k: 1.7, turn: 0.1, hip: 0.78, lean: [0, 0.25], handR: [0.5, 0.4, -0.3], handL: [-0.5, 0.4, -0.3], face: F("line", "gnash", [0, 0], -0.2, 0.04) }, { t: T.leap, k: 2.2, hip: 1.15, lean: [0, -0.12], ...UP, feet: { width: 0.42, stagger: 0.3 }, face: F("ring", "laugh", [0, 0], -0.5, 0.16, { sweat: 0.8 }) }, { t: T.leap + LEAP - 0.04, k: 2.2, hip: 0.62, lean: [0.1, 0.5], handR: [0.75, 0.3, 0.4], handL: [-0.75, 0.3, 0.4], feet: { width: 0.24, stagger: 0 }, face: F("chevron", "gnash", [0, 0], 0.2, 0) },
      { t: T.leap + LEAP + 0.32, k: 1.5, hip: 0.34, lean: [-0.14, -0.2], handR: [0.6, -0.1, -0.2], handL: [-0.6, -0.1, -0.2], feet: { width: 0.36, stagger: 0.1, splay: 0.6 }, face: F("ring", "wavy", [0.4, 0.3], -0.4, 0.1) }, { t: 24.4, k: 1.4, handR: [0.75, 1.3, 0.3], lean: [0, 0], face: F("arc", "grin", [0, 0], 0, 0.08) }]) }, 19, 26.6, jump),
    who(1, SHOWMAN, { seed: 33, hits: [{ t: T.crash + 0.08 - START[1], dir: [0, 0.7], k: 1.1 }, { t: T.boom + 0.03 - START[1], dir: [0.2, 1], k: 2.6 }], keys: keys(1, [{ t: 2.9, at: D(BOW[0], BOW[2]), turn: 0.1, ...REST, handL: [-0.42, 0.62, 0.25], elbowL: [-1, -0.3, -0.2], face: F("shine", "grin", [0, 0], 0, 0.1) }, { t: 25.6, k: 1.5, ...UP, face: F("arc", "laugh", [0, 0], 0, 0.1) }, { t: T.crash + 0.12, k: 2, hip: 0.98, lean: [0, 0.16], handR: [0.8, 0.9, 0.3], handL: [-0.8, 0.9, 0.3], face: F("chevron", "gnash", [0, 0], 0.2, 0) }, { t: 26.95, k: 1.5, hip: 1.17, lean: [0, -0.06], ...UP, face: F("shine", "laugh", [0, 0], 0, 0.12) },
      { t: 27.6, k: 1.3, handR: [-0.05, 0.75, 0.5], elbowR: [1, -0.5, 0], handL: [-0.95, 0.9, -0.1], elbowL: [-1, 0, -0.3], lean: [0.05, 0.62], hip: 1.0, feet: { width: 0.2, stagger: -0.35 }, face: F("arc", "smile", [0, 0], 0, 0.08), head: { dy: 0.02 } }, { t: 28.35, k: 1.3, lean: [0, -0.05], hip: 1.17, feet: { width: 0.2, stagger: 0 }, handR: [0.6, 1.35, 0.45], elbowR: [1, -0.8, 0], handL: [-0.42, 0.62, 0.25], elbowL: [-1, -0.3, -0.2], face: F("lid", "grin", [0, 0], 0.2, 0.07), head: { tilt: 0.09 } }, { t: 28.95, k: 1.4, handR: [0.45, 1.3, 0.5], head: { tilt: -0.05 }, face: F("arc", "grin", [0, 0], 0, 0.09) },
      { t: 29.5, k: 1.2, face: F("O", "line", [0.8, 0.2], -0.1, 0.09), head: { tilt: 0.1, turn: 0.2 }, handR: [0.5, 0.9, 0.4] }, { t: 29.95, k: 1.5, turn: 0.7, face: F("ring", "wavy", [0.8, 0.3], -0.4, 0.14, { sweat: 0.6 }), lean: [-0.08, -0.08], ...REST }, { t: 30.3, k: 1.6, turn: 0.2, handR: [0.7, 1.2, 0.4], handL: [-0.7, 1.2, 0.4], hip: 1.0, face: F("ring", "o", [0, 0], -0.5, 0.17, { sweat: 0.9 }) }]) }, 21.5, T.boom + 0.05),
    // black with soot, he looks at the lens
    who(1, SOOTY, { seed: 34, words: says(31.3, 32.3, 1), hits: [{ t: T.boom + 0.03 - START[1], dir: [0.2, 1], k: 2.6 }], keys: keys(1, [{ t: 2.9, at: D(BOW[0], BOW[2]), turn: 0.2, handR: [0.7, 1.2, 0.4], handL: [-0.7, 1.2, 0.4], hip: 1.0, face: F("chevron", "gnash", [0, 0], 0.2, 0) }, { t: T.boom + 0.15, k: 1.8, hip: 0.85, lean: [0, 0.35] }, { t: 31.0, k: 1.1, hip: 1.14, lean: [0, 0], ...REST, turn: 0, face: F("blank", "line", [0, 0], -0.2, 0.08) }, { t: 31.32, k: 1.5, handR: [0.75, 0.85, 0.45], handL: [-0.75, 0.85, 0.45], elbowR: [1, -0.8, 0], elbowL: [-1, -0.8, 0], face: F("ring", "o", [0, 0], -0.35, 0.13), head: { tilt: 0.12 } }]) }, T.boom + 0.05, 99),
  ],
  build: (g, set) => {
    const L = train("green", 1), R = train("red", -1), pl = breath(1), pr = breath(-1), W = wreck(), sign = mesh(new THREE.BoxGeometry(0.94, 1.12, 0.05), toon({ color: "#8a5a38" })), sheet = words(["NONTON", "GRATIS!"], 0.84, 1.0, { back: "#ffe08a", ink: "#b02a1a", border: "#b02a1a" }), leg = [-0.36, 0.36].map((x) => mesh(new THREE.BoxGeometry(0.06, 1.5, 0.05), toon({ color: "#8a5a38" }), [x, -0.18, -0.05], [0.12, 0, 0]));
    inkAll(sign, M); leg.forEach((l) => { inkAll(l, M); sign.add(l); }); sheet.position.z = 0.03; sign.add(sheet); put(sign, booth(-0.72, 1.45, 0.94), RY + 0.1);
    // the money and the ticket change hands
    const money = model("cash", { px: 1.8, line: 0.8, angle: 40 }), ticket = mesh(new THREE.BoxGeometry(0.36, 0.2, 0.012), toon({ color: "#f7b84a" })), face = words(["TIKET", "KERETA"], 0.33, 0.17, { back: "#ffd76a", ink: "#7a2a18", border: "#7a2a18" }); money.scale.setScalar(1.7); face.position.z = 0.008; inkAll(ticket, { px: 1.8 }); ticket.add(face);
    const plan = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 24), toon({ color: "#f4ead6" })), hammers = [0, 1, 2].map(() => model("gold_hammer", { ...M, mats: { gold: toon({ color: "#6a6f80", spec: 0.4 }), ruby: toon({ color: "#6a6f80" }) } })), wrench = model("wrench", M), rope = cord("#e8d6b0", 0.03), dust = [0, 1, 2, 3, 4].map((i) => smoke({ R: 0.7, n: 8, seed: 40 + i, dir: [i % 2 ? 1 : -1, 0.25, 0.4], life: 1.0, top: "#f4e2c6", low: "#d8b890", a: 0.8 })), DUST: [V3, number][] = [[[24, 0.3, -6.5], T.build], [[30, 0.3, -6.6], T.build + 0.26], [[27, 0.4, -6.2], T.build + 0.8], [[17, 0.8, -18], T.tower], [[-7, 0.5, -10], T.stand]];
    inkAll(plan, { px: 1.8 }); dust.forEach((d, i) => d.position.set(...DUST[i][0]));
    // a rivet lets go
    const hiss = jet(46, 0.035, "#ffffff", { v: 3.2, g: -1.5, life: 0.4, wide: 0.5, glow: 0.7 }), rivet = mesh(new THREE.SphereGeometry(0.05, 18, 12), toon({ color: "#e8a83a", spec: 0.6 }), RIVET);
    // the gloves that come out of the engines' noses
    const gloves = ([1, -1] as const).map((s) => { const o = model("glove_fist", { ...M, mats: { glove_white: toon({ color: s > 0 ? "#2f7fd8" : "#f0b52a", spec: 0.4 }), cuff: toon({ color: "#fff4e4" }) } }), q = new THREE.Group().add(o); if (s > 0) o.rotation.set(0, PI, PI / 2, "ZYX"); else o.rotation.z = PI / 2; o.scale.setScalar(2.1); q.rotation.y = s > 0 ? 0 : PI; g.add(q); return q; }), bump = sparks({ n: 24, v: 3, dir: [0, 1, 0.4], life: 0.5, color: "#fff2b0" });
    bump.position.set(0, 2.3, 0.7);
    const lever = model("brake_lever", M), thud = smoke({ R: 0.4, n: 8, seed: 50, dir: [0.5, 0.3, 0.3], life: 1, top: "#f0e2c8", low: "#cdb48e", a: 0.8 });
    // the crash
    const sp = splinters({ n: 90, v: 9, dir: [0, 1, 0.35], seed: 5, floor: 0.05, size: 0.3, clear: 3, colors: ["#c98a52", "#8a5a38", "#d2452c", "#2f9a62"] }), spark = sparks({ n: 60, v: 8, dir: [0, 1, 0.4], life: 0.7 }), cl = [-1, 0, 1].map((s) => smoke({ R: 1.2, n: 12, seed: 6 + s, dir: [0.8 * s, 0.8, 0.1], life: 3.3, rise: 0.4, top: "#ffffff", low: "#c9c2d6" })), bl = blast({ R: 1.6, seed: 4 });
    sp.position.set(0, 1.6, 0.6); spark.position.set(0, 1.8, 1); bl.position.set(0, 2.4, 0.4); cl.forEach((c, i) => c.position.set(1.6 * (i - 1), 1.2, 0.5));
    // the boilers: they swell, leak and burst
    const leaks = ([[-4.6, 3.2, 0.9], [-7.4, 3.0, 0.9], [4.3, 3.8, 0.9], [7.2, 3.1, 0.9]] as V3[]).map((p, i) => ({ p, j: jet(40, 0.09, "#ffffff", { v: 5, g: -1, life: 0.5, wide: 0.5, seed: 60 + i, glow: 0.7 }) })), big = [-6, 0, 6].map((x, i) => { const b = blast({ R: 3.6, seed: 7 + i, drops: 0 }); b.position.set(x, 2.6, 0.2); return b; }), ball = [-7, -2.4, 2.4, 7].map((x, i) => { const s = smoke({ R: 2.5, n: 14, seed: 70 + i, dir: [0.25 * Math.sign(x), 1, 0.1], life: 3.4, rise: 1.1, top: "#ffffff", low: "#cfc6d6" }); s.position.set(x, 1.6, 0.4); return s; }), white = flash({ R: 13, color: "#fff6da" }), sp2 = splinters({ n: 130, v: 15, dir: [0, 1, 0.1], seed: 15, floor: 0.05, size: 0.36, clear: 4, colors: ["#d2452c", "#2f9a62", "#6a6f80", "#c98a52"] });
    white.position.set(0, 2.6, 1.6); sp2.position.set(0, 2, 0.3);
    const PL = Array.from({ length: 12 }, (_, i) => { const o = model(i % 4 ? "iron_plate" : "loco_wheel", i % 4 && i % 2 ? { ...M, mats: { boiler_paint: toon({ color: "#2f9a62", spec: 0.3 }) } } : M), q = (i / 12) * 2 * PI + 0.3; return { o, to: [Math.cos(q) * (13 + 3 * (i % 3)), 0.3, Math.sin(q) * (6 + (i % 3))] as V3, h: 8 + 2 * (i % 4), w: 1.5 + (i % 3) }; });
    const hat = model("boater_hat", M), soot = smoke({ R: 0.35, n: 8, seed: 90, dir: [0.2, 1, 0.1], life: 2.2, rise: 0.5, top: "#a49a9c", low: "#6d6268", a: 0.8 }); soot.position.set(BOW[0], 1.3, BOW[2] - 0.2);
    // the mouth of the torn boiler
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.86, 40).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: "#1c1416" })); mouth.position.set(1.75, 0.95, 0); mouth.userData.noInk = true; W.green.add(mouth); g.userData.gate = mouth;
    g.add(L, R, pl, pr, W, sign, money, ticket, plan, ...hammers, wrench, rope, ...dust, hiss, rivet, bump, lever, thud, sp, spark, bl, ...cl, ...leaks.map((l) => l.j), ...big, ...ball, white, sp2, ...PL.map((p) => p.o), hat, soot, contact(REF[0], REF[2], 0.42), contact(BOW[0], BOW[2], 0.42));
    const pay0: V3 = [0, 0, 0];
    return (t, P, cam) => {
      const s = t + START[1], [seller, lady, boss, w1, w2, w3, h1, h2, mech, , driver] = P, age = s - T.crash, boom = s - T.boom, h = (p: Pose3, k: "handR" | "handL") => p[k];
      const f = town(set, { depot: s - T.build, tower: s - T.tower, stand: s - T.stand, tent: s - T.tent, rope: s - 9.4 });
      f.folk.at(s < T.meet ? 0.3 * ease((s - 14.4) / 0.8) : s < T.crash ? 0.35 + 0.35 * ease((s - 24.5) / 1.2) : s < 29.8 ? 0.92 : 0.92 * (1 - ease((s - 29.8) / 0.4)), clamp((s - T.crowd) / 2.75));
      // booth
      sign.visible = s < 7.5; const swap = ease((s - T.pay) / 0.22), give = ease((s - T.ticket) / 0.2), pose = (o: THREE.Object3D, a: V3, b: V3, k: number, up: V3) => { const q = mix3(a, b, k), at2: [number, number] = [mix(up[0], up[1], k), up[2]]; hold(o, q, cam, at2, 0, 0.05); };
      money.visible = ticket.visible = s < 7.5; pose(money, lady.handL, seller.handL, swap, [0, 0, 0.02]); pose(ticket, seller.handR, lady.handL, give, [0, 0, 0.08]); void pay0;
      hold(plan, h(boss, "handR"), cam, [0, 0], 0.5 + 0.8 * swing((s - 7.55) % 0.4, 9, 0.4)); [w1, w2, w3].forEach((p, i) => hold(hammers[i], h(p, "handR"), cam, [0, 0], 0.35 - 0.5 * clamp(1.45 - (h(p, "handR")[1] - p.hips[1])) - 0.4)); plan.visible = s < 10; hammers.forEach((o) => (o.visible = s < 10.5));
      dust.forEach((d, i) => d.at(s - DUST[i][1]));
      rope.visible = s > 8.5 && s < 11.3; if (rope.visible) { const top: V3 = [TENT[0], TENT[1] + mix(1.6, 8.4, clamp((s - T.tent + 0.3) / 0.75)), TENT[2]], a = m2(h(h1, "handR")), b = m2(h(h2, "handR")); rope.lay([top, mix3(top, a, 0.5).map((v, i) => (i === 1 ? v - 0.5 : v)) as V3, a, b, add(b, [0.3, -0.8, 0.9])]); }
      // trains
      const lift = age > 0 ? settle(age, 9, 0.7) * 0.6 : 0, alive = boom < 0.09; L.at(greenAt(s) + lift); R.at(redAt(s) - lift); smash(L, age, 0.17, 1); smash(R, age, 0.42, -1); L.visible = R.visible = alive; pl.at(s, greenAt, s > 24 ? 0.25 : 0.5); pr.at(s, redAt, s > 24 ? 0.25 : 0.5); pl.visible = s > 7 && age < 0.3; pr.visible = s > 11 && age < 0.3;
      const fat = 1 + 0.13 * ease((s - T.swell) / 1.1) + 0.012 * Math.sin(s * 60) * ease((s - T.swell) / 0.4); for (const q of [L, R]) q.loco.scale.set(fat, fat, 1);
      // the rivet
      const jetK = s < T.hiss ? 0 : s < T.plug ? 1 : 0.5 * (1 - ease((s - T.plug) / 0.15)); hiss.at(s, RIVET, [0.35, 0.25, 1], s > 13.4 ? 0 : jetK); rivet.visible = s < 15; hold(wrench, h(mech, "handL"), cam, [0, 0], -0.55 + 0.4 * clamp((h(mech, "handL")[1] - mech.hips[1] - 1.1) * 2), 0.03); wrench.visible = s > 8 && s < T.hiss + 0.05;
      // the gloves
      gloves.forEach((q, i) => { const sg = i ? -1 : 1, k = ease((s - T.gloves) / 0.9) * (1 - ease((s - 19.25) / 0.4)), x = greenAt(s) - 2.0 + (k * (Math.abs(greenAt(s)) + 2.0 - 0.44)); q.visible = s > 16 && s < 20; q.position.set(sg * mix(x, x - 0.35, ease((T.shake - s) / 0.35) * k) - sg * 0.12 * swing(s - T.shake, 9, 0.3), 2.32, 0.12); }); bump.at(s - T.shake);
      // the cab
      lever.position.set(...LEVER(s)); lever.rotation.z = leverA(s); lever.visible = s > 18 && s < T.crash; if (s > 21.9 && s < 22.6) driver.handL = d2(knob(s)); thud.position.set(LANDX, 0.15, LANDZ); thud.at(s - T.leap - LEAP);
      // the crash, then the boilers
      sp.at(boom < 0.1 ? age : -1); spark.at(age); bl.at(age); cl.forEach((c, i) => c.at(age - 0.05 * i)); leaks.forEach((l, i) => l.j.at(s, l.p, [i % 2 ? 0.3 : -0.3, 0.7, 1], boom < 0.05 ? ease((s - T.swell - 0.25 * i) / 0.3) : 0));
      W.visible = boom > 0.08; W.smoke(ease((boom - 1) / 1.5)); big.forEach((b, i) => b.at(1.4 * (boom - 0.05 * Math.abs(i - 1)))); ball.forEach((b, i) => b.at(boom - 0.04 * i)); white.at(boom); sp2.at(boom);
      PL.forEach((q) => { const u = clamp(boom / 1.7); q.o.visible = boom > 0; q.o.position.set(...arc([q.to[0] * 0.15, 2.4, q.to[2] * 0.12], q.to, q.h, u)); q.o.rotation.set(q.w * 5 * u, q.w * 3 * u, (1 - u) * 6); });
      const u = clamp(boom / 1.5); hat.visible = boom > 0.05; hat.position.set(...arc([BOW[0], 1.35, BOW[2]], [BOW[0] - 1.05, ground(-1.8, 8.4) + 0.02, 8.2], 2.6, u)); hat.rotation.set((1 - u) * 9, 0, (1 - u) * 5 + 0.12); soot.at(boom - 0.5);
      return [...(s > T.swell && boom < 0.1 ? [{ pos: [-5, 2.4, 1.6] as V3, color: "#ff6a2a", strength: 0.9 * ease((s - T.swell) / 1), reach: 6 }, { pos: [5, 3.2, 1.6] as V3, color: "#ff6a2a", strength: 0.9 * ease((s - T.swell) / 1), reach: 6 }] : []), ...(boom > 0 && boom < 0.8 ? [{ pos: [0, 3, 3] as V3, color: "#ffb35a", strength: 1.6 * (1 - boom / 0.8), reach: 24 }] : [])];
    };
  },
};

// ---------- 3 · inside the boiler ----------
const TUB: V3 = [2.2, SURFACE - 0.12, 0.25], RIP: V3 = [-2.6, 2.28, -3.42], RIP_N: V3 = [0, -0.55, 0.835];
const c3 = at(2), tub = (s: number): V3 => { const go = ease((s - T.tear - 0.15) / 0.7); return [mix(TUB[0], 0.1, go) + 0.05 * Math.sin(s * 1.3), TUB[1] + 0.045 * Math.sin(s * 2.6) * (1 - ease((s - T.press) / 0.8)) + 0.3 * go, mix(TUB[2], -1.5, go)]; };
const mercury = (s: number) => 0.28 + 0.22 * ease((s - T.boil) / (T.over - T.boil)) + 0.5 * settle(s - T.over, 9, 0.7) + 0.012 * Math.sin(s * 40) * ease(s - T.boil);
const inside: Shot<"padang" | "ketel"> = {
  len: len(2), set: "ketel", look: () => STEAM, focus: [0, 0, 0], r: 12, enter: 0.4,
  hits: [{ t: T.tear - START[2], px: 26 }, { t: T.tear + 0.25 - START[2], px: 16 }],
  gate: { at: RIP, face: RIP_N, near: 0.35, fly: 1.2, from: 0.05 },
  cam: [c3(32.75, [9.6, 2.1, 0.9], [-3, 0.2, -0.4], 80), c3(33.3, [5.7, 1.75, 0.9], [2.2, 1.3, 0.1], 58), c3(34.5, [4.75, 1.95, 0.75], [2.25, 1.75, 0.0], 56), c3(36.1, [6.1, 1.65, 1.2], [1.6, 1.5, -0.65], 64), c3(37.3, [6.0, 1.6, 0.7], [1.5, 1.5, -0.8], 61), c3(38.65, [3.4, 1.7, 1.9], [-1.5, 1.95, -2.4], 72)],
  actors: [who(2, SOOTY, { seed: 41, hits: [{ t: T.tear - START[2], dir: [-0.5, -0.3], k: 1.4 }], keys: keys(2, [
    { t: 32.3, at: [0, 0], turn: PI / 2, handL: [-0.72, 0.95, 0.35], elbowL: [-1, -0.6, 0], handR: [0.55, 0.35, 0.3], elbowR: [1, 0, 0], face: F("O", "o", [0.4, 0.3], -0.2, 0.1) }, { t: T.boil, k: 1.3, face: F("dot", "wavy", [0.7, 0.2], -0.2, 0.06, { sweat: 0.4 }), head: { tilt: 0.08 } }, { t: 33.9, k: 1.3, handR: [0.62, 1.35, 0.3], elbowR: [1, -0.8, 0], face: F("lid", "wavy", [0, 0], -0.35, 0.05, { sweat: 0.7 }), head: { tilt: -0.06 } },
    { t: T.over - 0.08, k: 1.9, lean: [0.1, -0.08], hip: 1.17, face: F("ring", "o", [0.7, -0.5], -0.45, 0.16, { sweat: 0.8 }), handR: [0.7, 1.0, 0.35], head: { tilt: 0.04 } }, { t: 35.5, k: 1.4, lean: [0, 0], face: F("ring", "gnash", [0, 0], -0.4, 0.14, { sweat: 0.9 }) },
    { t: T.press, k: 1.6, hip: 0.95, lean: [0, 0.08], handR: [0.5, 1.75, 0.2], elbowR: [1, -0.1, 0], face: F("ring", "o", [0, -0.9], -0.4, 0.14, { sweat: 0.6 }), head: { dy: -0.03 } }, { t: 36.75, k: 1.4, hip: 0.72, lean: [0.03, 0.12], handR: [0.55, 1.6, 0.2], face: F("chevron", "gnash", [0, 0], 0.25, 0), head: { dy: 0.07 } }, { t: 37.6, k: 1.2, hip: 0.66, face: F("line", "wavy", [0, 0], -0.1, 0.02), head: { dy: 0.09, tilt: 0.05 } },
    { t: 38.35, k: 1.5, face: F("O", "line", [-0.7, -0.4], -0.1, 0.1), head: { tilt: 0.1, dy: 0.02 }, hip: 0.85 }, { t: T.tear + 0.02, k: 2, hip: 1.1, ...UP, handL: [-0.72, 1.0, 0.35], lean: [-0.25, 0], face: F("ring", "laugh", [-0.6, -0.4], -0.5, 0.17) }]) }, -9, 99, (p, s) => by(p, tub(s)))],
  build: (g, set) => {
    const u = set.userData as { at: (t: number, boil?: number, few?: number) => void }, gauge = model("pressure_gauge", { px: 2.6, line: 1.2, angle: 40 }), needle = gauge.getObjectByName("needle")!, vat = model("bucket", { ...M, hide: ["water"] }), glass = model("thermometer", M), red = glass.getObjectByName("mercury")!, mark = words("100°", 0.3, 0.15, { back: "#fff3d6", ink: "#a02a1c", border: "#a02a1c" });
    put(gauge, [1.0, SURFACE + 0.3, -2.3], 1.2); gauge.scale.setScalar(2.5); vat.scale.setScalar(1.95); glass.scale.setScalar(1.25); mark.position.set(0.26, 0.47, 0.02); glass.add(mark);
    const wisps = [[-4, -1.4], [-1, 1.2], [2.9, -1.4], [-8, 0.6]].map(([x, z], i) => { const f = steam({ H: 2.4, a: 0.5, seed: i + 1 }); f.position.set(x, SURFACE, z); return f; });
    // the steam that has nowhere to go: a cushion that comes down on the water
    const r = rng(12), lid = Array.from({ length: 40 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: "#fff6ec", low: "#c9b6ac" }), p: V3 = [-7.5 + 11 * ((i * 0.618) % 1), 0.5 * r(), -2.6 + 4.6 * r()]; return { m, p, s: 1.5 + 0.9 * r(), w: 6 * r(), d: 0.3 * r() }; });
    // the tear: a crack first, then a hole with torn edges; daylight behind it
    const star = (k: number, seed: number) => { const q = rng(seed), s = new THREE.Shape(), n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, d = k * (i % 2 ? 0.62 + 0.12 * q() : 0.95 + 0.25 * q()); s[i ? "lineTo" : "moveTo"](d * Math.cos(a) * 1.15, d * Math.sin(a) * 0.85); } s.closePath(); return new THREE.ShapeGeometry(s); };
    const day = new THREE.Mesh(star(0.92, 3), new THREE.MeshBasicMaterial({ color: "#d8efff", side: THREE.DoubleSide })), rim = new THREE.Mesh(star(1.1, 3), new THREE.MeshBasicMaterial({ color: "#2a1a18", side: THREE.DoubleSide })), rip = new THREE.Group().add(rim, day); day.position.z = 0.02; for (const m of [day, rim]) m.userData.noInk = m.userData.noAO = true;
    rip.position.set(...RIP); rip.lookAt(tri(RIP).add(tri(RIP_N))); g.userData.gate = day;
    const chips = splinters({ n: 26, v: 4, dir: [0.2, 0, 1], seed: 8, floor: SURFACE - 3, size: 0.12, colors: ["#6a5a54", "#9a8a80"] }); chips.position.set(...RIP); const burst = jet(70, 0.09, "#ffffff", { v: 7, g: 0, life: 0.45, wide: 0.7, seed: 9, glow: 0.7 }), steamy = jet(50, 0.05, "#ffffff", { v: 2.6, g: -2, life: 0.5, wide: 0.6, seed: 4, glow: 0.7 });
    g.add(gauge, vat, glass, ...wisps, ...lid.map((l) => l.m), rip, chips, burst, steamy);
    return (t, [man], cam) => {
      const s = t + START[2], press = settle(s - T.press, 4.2, 0.62), open = s - T.tear, wild = ease((open - 0.05) / 0.3), calm = ease((s - T.press - 0.25) / 1.1) * (1 - wild), heat = ease((s - 32.6) / 1.5);
      u.at(s, mix(0.7 + 0.5 * heat, 0.04, calm) + 1.6 * wild, (0.7 + 0.5 * heat) * (1 - calm) + 1.4 * wild);
      const a = mix(1.7, -1.75, ease((s - 33.4) / 4)) - 0.35 * settle(s - T.press - 0.5, 8, 0.35) + 0.05 * Math.sin(s * 34) * ease((s - 35) / 1.5) + 2.8 * settle(open, 7, 0.4); needle.rotation.z = a; needle.position.set(0.42 * Math.sin(a), 0.42 - 0.42 * Math.cos(a), needle.position.z);
      vat.position.set(...tub(s)); vat.position.y -= 0.06; vat.rotation.set(0.04 * Math.sin(s * 2.1), 0.6, 0.05 * Math.sin(s * 1.7)); hold(glass, man.handL, cam, [0, 0], -0.06); const k = mercury(s); red.scale.y = k; red.position.y = 0.12 * (1 - k);
      steamy.at(s, add(m2(man.handL), [0, 1.22, 0]), [0.1, 1, 0.2], s > T.over + 0.3 && s < T.press + 0.2 ? 1 : 0);
      wisps.forEach((w) => { w.at(t + 2); w.visible = calm < 0.5 && open < 0; });
      for (const l of lid) { const y = mix(4.6, 2.45, press) + l.p[1] * (1 - 0.55 * press), out = ease((open - 0.05 - l.d) / 0.55), p = mix3([l.p[0], y + 0.04 * Math.sin(s * 3 + l.w), l.p[2]], add(RIP, [0, 0.3, -0.5]), out); l.m.position.set(...p); const q = l.s * (0.7 + 0.35 * press) * (1 - 0.85 * out); l.m.scale.set(q * 1.25, q * mix(1, 0.72, press), 1); (l.m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.92 * ease((s - T.press + 0.35) / 0.5) * (1 - ease((out - 0.25) / 0.45)); l.m.visible = s > T.press - 0.4; }
      const crack = ease((s - 38.3) / 0.35), wide = settle(open, 12, 0.55); rip.visible = s > 38.25; rip.scale.set(0.35 * crack + 1.15 * wide, Math.max(0.02, 0.05 * crack + 1.45 * wide), 1); chips.at(open); burst.at(s, [2, 0.9, 0], [RIP[0] - 2, RIP[1] - 0.9, RIP[2]], open > 0.05 ? 1 : 0);
      return [{ pos: [-11, -0.5, 0], color: "#ff8a3a", strength: 1.0, reach: 15 }, { pos: [6, 3, 0], color: "#ffd9a0", strength: 0.5, reach: 9 }, { pos: [RIP[0], RIP[1] - 0.2, RIP[2] + 0.6], color: "#dff2ff", strength: 0.25 * crack + 1.5 * clamp(wide), reach: 7 }];
    };
  },
};

// ---------- 4 · why, and what it cost ----------
const PALE = "#fffaf0", BOY: V3 = [-2.1, 0, 10.0], MAN: V3 = [-1.0, 0, 9.85], BOMB: V3 = [0.4, 0, 9.35], FUSE: V3 = [0, 1.72, 0], TRIPOD: V3 = [-0.9, 0, -7.7], CAPS: V3 = [0.75, 0, -7.35];
const c4 = at(3), SHAKES = 7.5;
/** the paper of the next days: a headline over a photograph (the next place opens in it) */
const newspaper = () => {
  const g = new THREE.Group(), page = mesh(new THREE.BoxGeometry(0.66, 0.88, 0.012), toon({ color: "#f6efe0" })), top = words(["KABAR BARU"], 0.6, 0.1, { back: "#f6efe0", ink: "#3a2c2a" }), head = words(["TABRAKAN", "KERETA!"], 0.6, 0.23, { back: "#f6efe0", ink: "#1f1816" }), photo = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38), toon({ map: crashPhoto })), frame = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), toon({ color: "#2a1f1e" }));
  inkAll(page, { px: 2 }); top.position.set(0, 0.375, 0.008); head.position.set(0, 0.2, 0.008); photo.position.set(0, -0.12, 0.012); frame.position.set(0, -0.12, 0.009); for (const m of [photo, frame]) m.userData.noInk = true;
  g.add(page, top, head, frame, photo, ...[0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56 - 0.12 * i, 0.012), toon({ color: "#8a7c78" })); m.position.set(-0.06 * i, -0.355 - 0.035 * i, 0.009); m.userData.noInk = true; return m; }));
  return { g, photo };
};
let crashPhoto: THREE.Texture;
const NEWS: V3 = [-1.48, 1.42, 12.1], PHOTO: V3 = [NEWS[0], NEWS[1] - 0.12, NEWS[2] + 0.02];
const IRON = Array.from({ length: 11 }, (_, i) => { const x = -3.6 + 0.78 * i + (i % 2 ? 0.25 : -0.2), z = -9.6 - 1.35 * (i % 3) - (i % 2 ? 0.5 : 0); return { to: [x, ground(x, z) + (i % 4 ? 0.16 : 0.45), z] as V3, at: T.land - 0.6 + 0.075 * i, h: 7.4 + 0.7 * (i % 4), spin: 3 + (i % 3), wheel: i % 4 === 0 }; });
const why: Shot<"padang" | "ketel"> = {
  len: len(3), set: "padang", look: (t) => mixLook(NOON, EVENING, ease((t + START[3] - T.dusk) / 2.0)), focus: [0, 1, 2], r: 26, enter: 0.3,
  hits: [{ t: T.pop - START[3], px: 10 }, { t: T.bang - START[3], px: 54 }, { t: T.bang + 0.25 - START[3], px: 22 }, ...[0, 4, 8].map((i) => ({ t: IRON[i].at - START[3], px: 16 })), { t: T.bolt - START[3], px: 24 }],
  gate: { at: PHOTO, face: [0, 0, 1], near: 0.22, fly: 0.95, from: 0.15 },
  cam: [
    c4(40.05, [-1.5, 1.6, 14.0], [-1.6, 1.15, 10], 52), c4(41.2, [-1.6, 1.5, 13.2], [-1.62, 1.12, 10], 50), c4(42.75, [-1.15, 1.6, 13.0], [-1.1, 1.2, 9.9], 50), c4(44.1, [-0.9, 2.1, 15.6], [-0.7, 1.45, 10], 60), c4(45.6, [-0.4, 2.3, 17.0], [-0.2, 1.6, 10], 60), c4(46.65, [-0.45, 1.9, 15.4], [-0.35, 1.2, 9.6], 56),
    { ...c4(48.15, [-3.6, 5.2, 13.0], [-1.4, 7.5, -6], 72), via: true }, c4(48.75, [-3.4, 7.8, 3.5], [-0.6, 4.6, -12], 74), c4(50.2, [-1.6, 4.4, -2.6], [0.1, 1.7, -12], 70), c4(51.5, [-0.35, 1.75, -4.0], [-0.85, 1.25, -7.7], 54), c4(53.2, [-0.7, 1.6, -5.35], [-0.88, 1.38, -7.6], 44), c4(54.95, [0.85, 0.75, -5.0], [0.76, 0.16, -7.35], 46),
    { ...c4(56.25, [-0.3, 6.4, 3.6], [-0.4, 2.0, -9], 62), via: true }, c4(56.7, [-1.55, 1.95, 14.6], [-1.6, 1.45, 10], 58), c4(58.45, [-1.5, 1.8, 14.9], [-1.5, 1.4, 10.4], 52),
  ],
  actors: [
    who(3, CAST.boy, { seed: 6, keys: keys(3, [{ t: 39.9, at: D(BOY[0], BOY[2]), turn: 0.35, handL: [-0.3, 0.95, 0.5], elbowL: [-1, -0.7, 0], ...{ handR: [0.42, 0.05, 0.1] as V3 }, face: F("shine", "smile", [0.2, 0], 0, 0.08) }, { t: T.shakeB - 0.1, k: 1.7, handR: [-0.02, 0.8, 0.5], elbowR: [1, -0.6, 0], hip: 1.08, face: F("line", "grin", [0, 0], 0.15, 0.03) }, { t: T.pop - 0.3, k: 1.7, hip: 1.15, handL: [-0.42, 1.05, 0.5], handR: [0.1, 1.42, 0.5], face: F("lid", "smirk", [0.6, 0], 0.2, 0.05), lean: [-0.06, -0.06] }, { t: T.pop, k: 2.2, handR: [0.55, 1.7, 0.3], lean: [0.08, -0.14], face: F("arc", "laugh", [0, 0], 0, 0.1) },
      { t: 43.3, k: 1.4, handR: [0.42, 0.05, 0.1], handL: [-0.35, 0.6, 0.35], face: F("O", "o", [0.7, 0.1], -0.2, 0.12), lean: [0, 0] }, { t: 44.0, k: 1.7, ...UP, at: D(-2.7, 10.3), face: F("ring", "o", [0.7, 0], -0.4, 0.15) }, { t: 44.75, at: D(-9.5, 12.2), run: true, stepT: 0.13, handR: [0.6, 1.4, 0.2], handL: [-0.6, 1.4, 0.2] }]) }, -9, 47.5),
    who(3, SOOTY, { seed: 41, keys: keys(3, [{ t: 39.9, at: D(MAN[0], MAN[2]), turn: -0.5, ...REST, face: F("O", "line", [-0.7, 0], -0.1, 0.09), lean: [0.06, 0.06] }, { t: 40.9, k: 1.2, lean: [0.24, 0.18], hip: 1.05, face: F("ring", "o", [-0.7, 0.1], -0.2, 0.12), head: { tilt: 0.1 } }, { t: T.pop + 0.04, k: 2.3, lean: [-0.2, -0.16], hip: 1.12, handR: [0.75, 1.3, 0.4], handL: [-0.7, 0.9, 0.2], face: F("chevron", "gnash", [0, 0], 0.2, 0) }]) }, -9, T.pop + 0.3),
    // washed clean by the soda; his hat is still gone
    who(3, BARE_MAN, { seed: 41, keys: keys(3, [{ t: 39.9, at: D(MAN[0], MAN[2]), turn: -0.5, ...REST, face: F("chevron", "gnash", [0, 0], 0.2, 0), lean: [0.24, 0.18], hip: 1.05 }, { t: T.pop + 0.04, k: 2.3, lean: [-0.2, -0.16], hip: 1.12, handR: [0.75, 1.3, 0.4], handL: [-0.7, 0.9, 0.2] }, { t: T.pop + 0.5, k: 1.5, turn: 0, lean: [0, 0], ...REST, handL: [-0.52, 1.1, 0.5], elbowL: [-1, -0.6, 0], hip: 1.17, face: F("lid", "line", [0, 0], -0.1, 0.05) },
      { t: T.mug, k: 1.5, handL: [-0.62, 1.02, 0.55], face: F("dot", "smile", [0.6, 0.3], 0, 0.06), head: { tilt: 0.05 } }, { t: T.puff + 0.1, k: 1.9, lean: [0.08, -0.14], face: F("ring", "o", [0.6, 0.1], -0.45, 0.16), handR: [0.7, 1.1, 0.3] }, { t: 44.3, k: 1.3, face: F("ring", "wavy", [0.5, -0.4], -0.45, 0.14, { sweat: 0.5 }), lean: [0.12, -0.1] },
      { t: 45.9, k: 1.2, at: D(-1.35, 10.1), turn: 0.3, ...REST, lean: [0, 0], face: F("lid", "line", [0, 0], -0.1, 0.05) }, { t: T.bomb + 0.12, k: 1.6, turn: 0.8, face: F("O", "line", [0.8, 0.1], -0.1, 0.11), head: { tilt: -0.06 } }, { t: 47.0, k: 1.9, face: F("ring", "gnash", [0.8, -0.1], -0.45, 0.17, { sweat: 0.9 }), lean: [0.14, -0.1], handR: [0.7, 1.3, 0.3], handL: [-0.6, 1.3, 0.3] }, { t: T.run, k: 1.6, at: D(-8.5, 13), run: true, stepT: 0.12, turn: -1.2, handR: [0.6, 1.5, 0.2], handL: [-0.6, 1.5, 0.2] }]) }, T.pop + 0.3, 49.2),
    // the photographer: his head under the black cloth
    who(3, CAST.photographer, { seed: 17, keys: keys(3, [{ t: 39.9, at: D(TRIPOD[0] + 0.05, TRIPOD[2] - 0.62), turn: 0, handR: [0.45, 0.8, 0.5], handL: [-0.45, 0.8, 0.5], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("line", "line") }, ...[51.7, 52.15, 52.6].flatMap((t): Key[] => [{ t, k: 1.7, handL: [-0.95, 1.5, 0.3], elbowL: [-1, -0.2, 0] }, { t: t + 0.22, k: 1.7, handL: [-0.8, 1.85, 0.3] }]), { t: 53.1, k: 1.3, handL: [-0.45, 0.8, 0.5], elbowL: [-1, -0.4, 0] }]), jumps: [{ t: T.bolt + 0.05 - START[3], h: 0.4 }] }, 46, 55.2, (p) => by(p, [0, ground(TRIPOD[0], TRIPOD[2]) + 0.31, 0])),
    // dismissed before dark
    who(3, BARE_MAN, { seed: 44, keys: keys(3, [{ t: 39.9, at: D(-2.35, 10.1), turn: 0.5, hip: 1.1, handR: [0.35, 0.55, 0.35], handL: [-0.35, 0.55, 0.35], head: { tilt: 0.1, dy: 0.03 }, face: F("lid", "frown", [0.3, -0.4], -0.35, 0.05) }, { t: 57.45, k: 1.3, turn: 0.7, face: F("O", "wavy", [0.7, 0.1], -0.35, 0.1) }, { t: T.fired, k: 1.8, lean: [-0.16, -0.1], face: F("ring", "o", [0.6, -0.2], -0.45, 0.15), handR: [0.55, 0.9, 0.3], handL: [-0.5, 0.95, 0.4] }, { t: 58.65, k: 1.1, lean: [0, 0.14], hip: 1.02, ...REST, turn: 0.1, face: F("lid", "frown", [0, -0.6], -0.4, 0.03), head: { tilt: 0.14, dy: 0.05 } }]) }, 55.6),
    who(3, CHIEF, { seed: 4, keys: keys(3, [{ t: 39.9, at: D(2.6, 9.6), turn: -1.0, ...REST, face: F("lid", "frown", [-0.6, 0], 0.4, 0) }, { t: 56.55, at: D(-0.8, 9.95), stepT: 0.15 }, { t: 57.5, k: 1.5, turn: -0.6, handL: [-0.72, 0.62, 0.2], elbowL: [-1, 0, -0.3], handR: [0.35, 0.85, 0.4], face: F("lid", "gnash", [-0.6, 0], 0.45, 0) }, { t: T.fired - 0.08, k: 2, handR: [0.95, 1.42, 0.5], elbowR: [1, -0.4, 0], lean: [0.14, 0.1], face: F("chevron", "laugh", [0, 0], 0.4, 0) }, { t: 58.75, k: 1.3, lean: [0, 0], face: F("lid", "o", [-0.3, 0], 0.1, 0.07) }]) }, 55.6),
    // the newsboy
    who(3, { ...CAST.boy, hats: [{ t: "flatcap", color: "#8a5a3a" }], body: { shape: "slim", base: "#e2a03a", layers: [{ t: "suspenders", color: "#5a3a2a" }] } }, { seed: 47, keys: keys(3, [{ t: 39.9, at: D(3.1, 12.6), turn: -0.8, handR: [0.35, 1.55, 0.5], handL: [-0.35, 1.55, 0.5], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("arc", "laugh", [0, 0], 0, 0.1) }, { t: T.news - 0.55, at: D(NEWS[0], NEWS[2] - 0.25), run: true, stepT: 0.13 }, { t: T.news + 0.35, k: 1.6, turn: 0 }]) }, 57),
  ],
  build: (g, set) => {
    const W = wreck(), bottle = model("soda_bottle", M), cap = bottle.getObjectByName("cap")!, lid = cap.clone(true), foam = jet(130, 0.075, PALE, { v: 5.6, g: 5, life: 0.34, wide: 0.55, seed: 4 }), froth = cloudBall(18, 5, "#ffffff", "#f2e6d2"), mug = model("mug", { ...M, mats: { coffee: toon({ color: "#58b8e0", spec: 0.6 }) } }), ball = cloudBall(46, 8), wisp = steam({ H: 0.5, a: 0.8, seed: 3 });
    bottle.scale.setScalar(1.9); lid.scale.setScalar(1.9); mug.scale.setScalar(2.3);
    const bomb = model("boiler_bomb", { ...M, mats: RED() }), fuse = cord("#e8d6b0", 0.03), spark = sparks({ n: 26, v: 1.5, dir: [0, 1, 0.2], life: 0.35, loop: true }), glow = halo("#ffc24a", 0.7, 0.9); put(bomb, BOMB, -0.25);
    const bl = blast({ R: 1.7, seed: 12, drops: 0 }), fl = flash({ R: 7, color: "#fff6da" }), sm = [-1, 1].map((s) => smoke({ R: 0.85, n: 14, seed: 80 + s, dir: [0.5 * s, 1, -0.5], life: 2.4, rise: 0.8, top: "#ffffff", low: "#cfc6d6" })), bits = splinters({ n: 80, v: 12, dir: [0, 1, -0.6], seed: 18, floor: 0.05, size: 0.24, colors: ["#d2452c", "#6a6f80", "#c9973f"] }); for (const e of [bl, fl, ...sm]) e.position.set(BOMB[0], 1.2, BOMB[2]); bits.position.set(BOMB[0], 1.2, BOMB[2]);
    const iron = IRON.map((q, i) => { const o = model(q.wheel ? "loco_wheel" : "iron_plate", i % 2 && !q.wheel ? { ...M, mats: { boiler_paint: toon({ color: "#2f9a62", spec: 0.3 }) } } : M), dust = smoke({ R: 0.5, n: 9, seed: 100 + i, dir: [i % 2 ? 0.4 : -0.4, 0.5, 0.4], life: 1.1, top: "#e8d6b0", low: "#a8885e", a: 0.85 }), dirt = splinters({ n: 14, v: 3.4, dir: [0, 1, 0.2], seed: 30 + i, floor: 0, size: 0.055, lumps: true, colors: ["#7a5236", "#5a3d2a"] }); o.scale.setScalar(q.wheel ? 0.9 : 1.15); dust.position.set(...q.to); dirt.position.set(...q.to); g.add(o, dust, dirt); return { o, dust, dirt }; });
    const box = model("plate_camera", { ...M, hide: ["cloth"], mats: { brass: toon({ color: "#e2ab45", spec: 0.3 }) } }), crack = box.getObjectByName("crack")!, y0 = ground(TRIPOD[0], TRIPOD[2]), bolt = model("hex_bolt", M), glass = splinters({ n: 26, v: 2.6, dir: [0, 0.3, 1], seed: 44, floor: -1.3, size: 0.045, colors: ["#d8f0fa", "#9fd0e4"] }), lens: V3 = [TRIPOD[0], y0 + 1.36, TRIPOD[2] + 0.4]; glass.position.set(...lens); const dark = toon({ color: "#3d3650", side: THREE.DoubleSide }), hood = [mesh(new THREE.SphereGeometry(1, 32, 18, 0, 7, 0, PI / 2).scale(0.37, 0.34, 0.36), dark, [0, 1.42, -0.42]), mesh(new THREE.CylinderGeometry(0.37, 0.44, 0.4, 32, 1, true).scale(1, 1, 0.97), dark, [0, 1.22, -0.42])], stool = put(model("crate", M), [TRIPOD[0] + 0.05, y0 - 0.24, TRIPOD[2] - 0.62]); hood.forEach((m) => { inkAll(m, M); box.add(m); }); box.position.set(TRIPOD[0], y0, TRIPOD[2]); bolt.scale.setScalar(0.55);
    const caps = [["bowler_hat", 0, 0.12, 0.1], ["cowboy_hat", 0.55, -0.14, -0.3]] as const, hats = caps.map(([n, dx, rz, dz]) => { const o = model(n, M), x = CAPS[0] + dx - 0.28, z = CAPS[2] + dz; o.position.set(x, ground(x, z) + 0.015, z); o.rotation.set(0.05, dx, rz); if (n === "cowboy_hat") o.scale.setScalar(0.72); return o; });
    const note = mesh(new THREE.BoxGeometry(0.5, 0.34, 0.012), toon({ color: "#fff8ea" })), text = words(["DIPECAT!"], 0.46, 0.3, { back: "#fff8ea", ink: "#c02a1c", border: "#c02a1c" }); text.position.z = 0.008; inkAll(note, { px: 1.8 }); note.add(text);
    const paper = newspaper(); g.userData.gate = paper.photo;
    g.add(W, stool, bottle, lid, foam, froth, mug, ball, wisp, bomb, fuse, spark, glow, bl, fl, ...sm, bits, box, bolt, glass, ...hats, note, paper.g, contact(BOY[0], BOY[2], 0.36), contact(TRIPOD[0], TRIPOD[2], 0.4, y0 + 0.02));
    return (t, P, cam) => {
      const s = t + START[3], [boy, sooty, clean, , fired, chief, , ] = P, news = P[P.length - 1], man = s < T.pop + 0.3 ? sooty : clean, f = town(set);
      f.folk.at(s < T.bang ? 0.1 : 0, 1 - ease((s - 50.9) / 3.4), ease((s - T.bang - 0.9) / 1.9)); W.smoke(s < 48 ? 1 : 0.8);
      // soda
      const shake = ease((s - T.shakeB) / 0.15) * (1 - ease((s - 41.62) / 0.15)), jig = 0.32 * shake * Math.sin(s * SHAKES * 2 * PI); if (s < T.pop + 0.2) { boy.handL = add(boy.handL, [0, jig, 0]); boy.handR = add(boy.handR, [0, jig, 0]); boy.hips = add(boy.hips, [0, 0.05 * shake * Math.sin(s * SHAKES * 2 * PI + 0.6), 0]); }
      hold(bottle, boy.handL, cam, [0, -0.2], -0.2 * ease((s - T.pop + 0.35) / 0.2) + 0.14 * shake * Math.sin(s * SHAKES * 2 * PI + 1), 0.06); bottle.updateMatrixWorld(true); const neck = bottle.localToWorld(new THREE.Vector3(0, 0.25, 0)).toArray() as V3, up = tri([0, 1, 0]).applyQuaternion(bottle.quaternion);
      const age = s - T.pop; cap.visible = age < 0; lid.visible = age >= 0 && age < 1.2; lid.position.set(neck[0] - 0.6 * age, neck[1] + 5 * age - 4.9 * age * age, neck[2] + 1.0 * age); lid.rotation.set(age * 20, 0, age * 14);
      const face = add(m2(man.hips), [0.02, 0.75, 0.1]), k = age < 0 ? 0 : ease(age / 0.08) * (1 - 0.65 * ease((age - 0.65) / 0.5)) * (1 - ease((age - 1.3) / 0.4)); foam.at(s, neck, age < 0.75 ? [face[0] - neck[0] + 0.25, face[1] - neck[1] + 0.55, face[2] - neck[2]] : [up.x, 1, 0.3], k); froth.at(s, face, 0.34 * settle(age - 0.05, 16, 0.6), s > T.pop ? 1 - ease((age - 0.42) / 0.3) : 0);
      bottle.visible = s < 47.5;
      // water into steam: one mug, a ball twelve times as wide
      hold(mug, man.handL, cam, [-0.1, -0.12], 0, 0.05); mug.visible = s < 49; const water = mug.getObjectByName("coffee"); if (water) water.visible = s < T.puff; mug.updateMatrixWorld(true); const cup = mug.localToWorld(new THREE.Vector3(0, 0.1, 0)).toArray() as V3, u = clamp((s - T.puff) / 2.3), R = 0.1 + 1.65 * u ** 1.5, off = ease((s - 46.15) / 0.55); ball.at(s, mix3(add(cup, [0.02, 0.6 * R, 0.1]), [-0.1, 1.75 + 2.4 * off, 10.7], ease((u - 0.35) / 0.65)), R * (1 + 0.25 * off), s < T.puff ? 0 : 1 - off); wisp.position.set(...cup); wisp.at(s < T.puff ? s - T.mug : -1);
      // the boiler as a bomb
      const lit = clamp((s - 45.9) / (T.bang - 45.9)), fat = 1 + 0.1 * ease((s - 47.35) / 0.5) * (1 + 0.3 * Math.sin(s * 60)); bomb.scale.set(fat, fat, fat); bomb.updateMatrixWorld(true); const top = bomb.localToWorld(tri(FUSE)).toArray() as V3; bomb.visible = fuse.visible = s > 45.4 && s < T.bang + 0.04; const F0: V3[] = [top, add(top, [0.02, 0.2, 0.02]), add(top, [0.14, 0.38, 0.05]), add(top, [0.36, 0.42, 0.08]), add(top, [0.5, 0.28, 0.1])], n = Math.max(0.12, 1 - lit) * 4, pts = F0.slice(0, Math.floor(n) + 1), e = Math.floor(n) < 4 ? mix3(F0[Math.floor(n)], F0[Math.floor(n) + 1], n % 1) : F0[4]; if (fuse.visible) fuse.lay([...pts, ...(n % 1 > 0.02 ? [e] : [])].length > 1 ? [...pts, ...(n % 1 > 0.02 ? [e] : [])] : [top, e]);
      spark.position.set(...e); spark.at(bomb.visible ? s : -1); glow.visible = bomb.visible; glow.position.set(...e);
      const b = s - T.bang; bl.at(1.6 * b); fl.at(b); sm.forEach((q) => q.at(b)); bits.at(b);
      iron.forEach(({ o, dust, dirt }, i) => { const q = IRON[i], v = clamp(b / (q.at - T.bang)); o.visible = b > 0; o.position.set(...arc([BOMB[0], 1.4, BOMB[2]], q.to, q.h, v)); const w = (1 - v) * q.spin * 3; o.rotation.set(w + (q.wheel ? 0.35 : 0.9 + 0.1 * i), i * 1.3 + 0.4 * w, w * 0.6 + 0.3 * (i % 2 ? 1 : -1), "YXZ"); dust.at(s - q.at); dirt.at(s - q.at); });
      // the eye of the camera
      const hit = s - T.bolt, rock = 0.16 * swing(hit, 9, 0.22), v = clamp((s - T.bolt + 0.55) / 0.55); box.rotation.x = -Math.abs(rock) * (hit > 0 ? 1 : 0); crack.visible = hit > 0; glass.at(hit); bolt.visible = s > T.bolt - 0.55 && s < 57; const fall = clamp(hit / 0.45); bolt.position.set(...(hit < 0 ? arc([1.4, y0 + 4.4, -1.4], lens, 0.35, v) : arc(lens, [TRIPOD[0] + 0.35, y0 + 0.04, TRIPOD[2] + 0.95], 0.25, fall))); bolt.rotation.set(9 * v + 5 * fall, 0.6, 7 * v + 3 * fall);
      hats.forEach((h) => (h.visible = s > 51.2));
      note.visible = s > 56.4; note.scale.setScalar(1.25); hold(note, chief.handR, cam, [0, -0.1], 0.08 * swing(s - T.fired, 12, 0.25), 0.07); void fired;
      const nh = mix3(m2(news.handR), m2(news.handL), 0.5), still = ease((s - T.news - 0.25) / 0.35); paper.g.visible = s > 57; paper.g.position.set(...mix3(add(nh, [0, -0.36, 0.12]), NEWS, still)); paper.g.rotation.set(0, 0.12 * Math.sin(s * 9) * (1 - still), 0.09 * Math.sin(s * 11) * (1 - still));
      return bomb.visible ? [{ pos: e, color: "#ffc24a", strength: 0.6, reach: 1.6 }] : b > 0 && b < 0.7 ? [{ pos: [BOMB[0], 2, BOMB[2]] as V3, color: "#ffb35a", strength: 1.6 * (1 - b / 0.7), reach: 16 }] : [];
    };
  },
};

// ---------- 5 · famous, hired again, and again ----------
const c5 = at(4), PILE = booth(1.5, 1.55), QUEUE: DrawnStyle[] = [CAST.gambler, FOLK[6], FOLK[7], CAST.strawSailor, CAST.lady, FOLK[9]];
/** a buyer: moves up one place at a time, pays, leaves to the left */
const buyer = (i: number): Actor => {
  const spot = (n: number): [number, number] => (n <= 0 ? bD(-0.15, 2.5) : bD(-0.45 - 0.62 * n, 2.75 + 0.42 * n)), step = 0.52, k: Key[] = [{ t: START[4], at: spot(i), turn: 0.6, ...REST, handR: [0.35, 1.0 + 0.1 * (i % 3), 0.45], elbowR: [1, -0.6, 0], face: F(i % 2 ? "shine" : "O", i % 3 ? "laugh" : "smile", [0.5, 0], 0, 0.09) }];
  for (let n = 1; n <= 6; n++) { const t = 60.15 + step * n; if (i - n >= 0) k.push({ t, k: 1.3, at: spot(i - n), stepT: 0.15 }); else if (i - n === -1) k.push({ t, k: 1.4, at: bD(-5.5, 5.5 + 0.4 * i), stepT: 0.14, turn: -0.6, face: F("arc", "laugh", [0, 0], 0, 0.1) }); }
  return who(4, QUEUE[i], { seed: 60 + i, keys: keys(4, k) }, -9, 66.6);
};
const COUNT = 42;
const again: Shot<"padang" | "ketel"> = {
  len: len(4), set: "padang", focus: [6, 1, 0], r: 34, enter: 0.3,
  // a night goes by between the two days, and many years in the sky
  look: (t) => { const s = t + START[4], night = clamp(1 - Math.abs((s - 62.55) / 0.45)), years = s > 66.7 && s < 68.7 ? 0.5 - 0.5 * Math.cos(((s - 66.7) / 2) * 6 * PI) : 0; return mixLook(NOON, EVENING, Math.max(ease(night), years)); },
  cam: [
    c5(59.95, booth(-0.6, 7.6, 2.1), booth(0.0, 1.8, 1.25), 56), c5(61.0, booth(0.75, 6.2, 1.75), booth(0.75, 1.8, 1.3), 52), c5(62.6, booth(1.2, 7.7, 1.85), booth(1.2, 2.4, 1.15), 54), c5(64.0, booth(1.1, 6.7, 1.6), booth(1.12, 2.4, 1.15), 48), c5(65.1, booth(1.4, 5.5, 1.45), booth(1.5, 2.85, 1.2), 44),
    c5(66.8, [15, 5.4, 0.5], [11, 20, -46], 70), c5(68.2, [-0.6, 11.5, 36], [0.1, 3.4, -1], 73), c5(70.45, ...FRAME0), c5(END, ...FRAME0),
  ],
  actors: [
    ...QUEUE.map((_, i) => buyer(i)),
    who(4, CHIEF, { seed: 4, keys: keys(4, [{ t: START[4], at: bD(0.72, 2.0), turn: -0.4, handR: [0.7, 0.95, 0.5], handL: [-0.55, 0.9, 0.35], face: F("arc", "grin", [0, 0], 0, 0.1) }, ...Array.from({ length: 5 }, (_, i): Key[] => [{ t: 60.3 + 0.4 * i, k: 1.9, turn: -0.45, handR: [0.85, 0.95, 0.5], handL: [-0.3, 1.0, 0.5], face: F("arc", "laugh", [0, 0], 0, 0.1) }, { t: 60.5 + 0.4 * i, k: 1.9, turn: 0.35, handR: [0.3, 1.05, 0.5], handL: [-0.95, 1.25, 0.35], face: F("shine", "grin", [0.4, 0], 0, 0.1) }]).flat(),
      { t: 62.35, k: 1.2, turn: 0, handR: [0.42, 0.62, 0.25], handL: [-0.42, 0.62, 0.25], face: F("lid", "smirk", [0, 0], 0.1, 0.06) }, { t: 63.1, k: 1.4, turn: 0.5, face: F("O", "o", [0.6, 0], 0, 0.1) }, { t: T.hat - 0.42, k: 1.4, handL: [-0.55, 1.5, 0.45], elbowL: [-1, -0.4, 0], face: F("arc", "smile", [0, 0], 0, 0.09) }, { t: T.hat - 0.1, k: 1.8, handL: [-0.82, 1.62, 0.5], lean: [-0.14, 0.05] }, { t: T.hand - 0.18, k: 1.6, lean: [-0.03, 0.03], handL: [-0.62, 0.72, 0.55], elbowL: [-1, -0.4, 0], face: F("arc", "grin", [0, 0], 0, 0.1) }, { t: 65.05, k: 1.2, ...REST, turn: 0.2 }]) }, -9, 67.6),
    ...[BARE_MAN, SHOWMAN].map((style, n) => who(4, style, { seed: 71, words: says(65.1, 66.2, 4), keys: keys(4, [{ t: START[4], at: bD(3.7, 5.6), turn: -0.8, ...REST, hip: 1.08, lean: [0, 0.16], head: { tilt: 0.1, dy: 0.05 }, face: F("lid", "frown", [-0.3, -0.5], -0.35, 0.03) }, { t: 61.7, at: bD(1.52, 2.85), stepT: 0.17 }, { t: 63.2, k: 1.3, turn: -0.5, face: F("O", "line", [-0.6, 0], -0.35, 0.09), hip: 1.12, lean: [0, 0.03], head: { tilt: 0, dy: 0 } }, { t: T.hat + 0.02, k: 1.9, hip: 1.0, face: F("ring", "o", [0, 0], -0.1, 0.13) }, { t: T.hat + 0.22, k: 1.6, hip: 1.17, face: F("shine", "grin", [-0.3, 0], 0, 0.11) }, { t: T.hand - 0.14, k: 1.7, turn: -0.6, handR: [0.62, 0.72, 0.55], elbowR: [1, -0.4, 0], face: F("arc", "laugh", [0, 0], 0, 0.1) },
      { t: T.truth - 0.06, k: 1.5, turn: 0, ...REST, handL: [-0.1, 0.82, 0.5], elbowL: [-1, -0.5, 0], face: F("dot", "smile", [0, 0], 0, 0.08), head: { tilt: 0.06 } }, { t: 65.62, k: 1.5, head: { tilt: -0.05, dy: 0.04 }, lean: [0, 0.07] }, { t: 65.95, k: 1.4, head: { tilt: 0.03, dy: 0 }, lean: [0, 0], face: F("lid", "smirk", [0, 0], 0.18, 0.06) }]) }, n ? T.hat : -9, n ? 67.6 : T.hat)),
    // many years later: the same show
    who(4, SHOWMAN, { seed: 3, keys: [proud(0)] }, 66.8),
  ],
  build: (g, set) => {
    const notes = Array.from({ length: COUNT }, (_, i) => { const o = model("cash", { px: 1.7, line: 0.8, angle: 40 }), r = rng(200 + i); o.scale.setScalar(2.3); return { o, x: ((i % 3) - 1) * 0.42 + 0.05 * (r() - 0.5), z: 0.1 * (r() - 0.5), y: 0.112 * Math.floor(i / 3), ry: 0.35 * (r() - 0.5), t: 60.25 + 0.045 * i }; }), fly = [0, 1].map(() => { const o = model("cash", { px: 1.7, line: 0.8, angle: 40 }); o.scale.setScalar(1.7); return o; }), hat = model("boater_hat", M), L = train("green", 1), R = train("red", -1), pl = breath(1), pr = breath(-1);
    hat.scale.setScalar(0.92); g.add(...notes.map((n) => n.o), ...fly, hat, L, R, pl, pr, contact(TADA[0], TADA[2], 0.4), contact(PILE[0], PILE[2], 0.7));
    // they stand far apart, get up steam, and are at full speed on the first picture of the film
    const RUN = 2.9, x = (s: number) => { const q = Math.min(RUN, END - s); return tipAt(T.hit) - RUSH * q * (1 - q / (2 * RUN)); };
    return (t, P, cam) => {
      const s = t + START[4], chief = P[QUEUE.length], f = town(set); f.folk.at(s < 67 ? 0.35 : 0.65, s < 66.4 ? 0.3 : 0.3 + 0.7 * ease((s - 66.4) / 2.2));
      notes.forEach((n) => { const u = clamp((s - n.t) / 0.3), a = m2(chief.handL), to = add(PILE, [n.x * Math.cos(RY) + n.z * Math.sin(RY), n.y, -n.x * Math.sin(RY) + n.z * Math.cos(RY)]); n.o.visible = s > n.t; n.o.position.set(...(u < 1 ? arc(a, to, 0.35, u) : to)); n.o.rotation.set((1 - u) * 4, RY + n.ry, (1 - u) * 3); });
      fly.forEach((o, i) => { const u = (((s - 60.25) / 0.4 + i * 0.5) % 1 + 1) % 1; o.visible = s > 60.2 && s < 62.3; const from = m2(P[Math.min(QUEUE.length - 1, Math.max(0, Math.floor((s - 60.15) / 0.52)))].handR); o.position.set(...arc(from, m2(chief.handR), 0.2, clamp(u * 1.6))); o.rotation.set(0.4, RY, 2 * u); });
      hold(hat, chief.handL, cam, [0, -0.02], 0.2 * (1 - ease((s - T.hat + 0.3) / 0.25)), 0.08); hat.visible = s > 63.2 && s < T.hat;
      L.at(x(s)); R.at(-x(s)); L.visible = R.visible = pl.visible = pr.visible = s > 66.6; pl.at(s - END + 2, (q) => x(q + END - 2)); pr.at(s - END + 2, (q) => -x(q + END - 2));
    };
  },
};

export const SHOTS = [hook, show, inside, why, again],
  film = toonFilm<"padang" | "ketel">({ padang, ketel }, SHOTS, { hdri: false, look: "ink" }),
  { draw, drawShot } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  crashPhoto = await new THREE.TextureLoader().loadAsync(url("tabrak_kereta/crash.jpg"));
  await loadVehicles(url, ["steam_green", "steam_red", "boxcar", "boxcar_blue", "boxcar_brick"]);
  await film.init(gl, url);
  bakeCrowd(gl, FOLK);
};
