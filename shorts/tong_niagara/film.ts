// Tong Niagara · THE FILM: one flying take. A woman of 63 goes over the Horseshoe Falls in a barrel; the picture turns into her own chalk drawing, and the story is told: the plan, the paper pattern, the anvil,
// the cat, the lid, the rapids, the fall, under water, behind the falls, out on the rocks, and up the falls again to the first picture. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { bakeCrowd, type crowd } from "../../kit/toon/crowd";
import { smoke } from "../../kit/toon/fx";
import { inkAll } from "../../kit/toon/ink";
import { rng } from "../../kit/toon/tex";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { hold } from "../../kit/drawn/actions";
import { settle, swing, type Key, type Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { cord } from "../kursi_balon/sets";
import { blooms, meadow } from "../../kit/toon/grass";
import { CAVE, JETTY, OCTOBER, ROCKS, SCHOOL, SCHOOL_RY, SURFACE, UNDER, dalam, inSchool, land, niagara, tong } from "./sets";
import { DROP, DRY, brink, poolH, riverH, sheet } from "./water";
import WORDS from "./words_id.json";

export { FPS };
export { CAPTIONS } from "./words";
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], tri = (q: V3) => new THREE.Vector3(...q);

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 2.62, 18.72, 20.12, 23.3, 27.9, 34.0, 46.98, 54.45, 65.85, 68.05], END = 69.3,
  T = { sums: 3.4, coin: 4.35, age: 5.12, note: 7.04, plan: 8.18, dollars: 10.62, ring: 12.86, lift: 14.75, drop: 15.72, clang: 16.02, catIn: 18.0, cat: 19.0, face: 21.6, turn: 23.0, lid: 24.3, bolt: 24.6, pump: 25.36, cork: 27.02, rope: 28.42, go: 28.5, brink: 31.7, splash: 33.72, upright: 37.7, poke: 40.02,
    soft: 41.45, rise: 44.3, cave: 47.35, churn: 49.24, leak: 50.32, out: 54.2, rock: 55.45, wrench: 55.86, open: 56.3, alive: 56.84, hop: 60.52, purse: 61.35, coinC: 65.23, grab: 62.5, runs: 62.85, true: 64.6, grave: 66.4, carved: 67.6 };
const len = (i: number) => (START[i + 1] ?? END) - START[i];
/** a camera station and the keys of an actor of shot i, in seconds of the film */
const at = (i: number) => (t: number, pos: V3, target: V3, fov: number) => st(t - START[i], pos, target, fov), keys = (i: number, k: Key[]): Key[] => k.map((q) => ({ ...q, t: q.t - START[i] }));
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3, elbowR: [1, -0.4, -0.2] as V3, elbowL: [-1, -0.4, -0.2] as V3 }, UP = { handR: [0.95, 1.75, 0.3] as V3, handL: [-0.95, 1.75, 0.3] as V3, elbowR: [1, -0.3, 0] as V3, elbowL: [-1, -0.3, 0] as V3 };
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));

// ---------- the people ----------
const GREY = "#aaa4b0";
/** the teacher, 63: grey hair, round glasses, a blue dress with a lace collar */
export const ANNIE: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: GREY }], wear: { glasses: "round" }, body: { shape: "bell", base: "#4a5fa8", layers: [{ t: "collar", color: "#fff4e4" }, { t: "buttons", color: "#f4e2b8", n: 3 }, { t: "band", color: "#33447e", s0: -0.1, s1: 0.2 }] } },
  COOPER: DrawnStyle = { hats: [{ t: "flatcap", color: "#5a4a3a" }], wear: { mustache: { kind: "walrus", color: "#6a4a3a" } }, body: { shape: "barrel", base: "#e9dcc6", layers: [{ t: "overalls", color: "#7a5a3c" }] } },
  ENGINEER: DrawnStyle = { hats: [{ t: "kepi", color: "#26324e" }], wear: { mustache: { kind: "handlebar", color: "#3a2a22" } }, body: { shape: "bean", base: "#2f4668", layers: [{ t: "buttons", color: "#f0c23c", n: 4 }] } },
  MANAGER: DrawnStyle = { hats: [HATS.bowler], wear: { mustache: { kind: "thin", color: "#2a1c18" } }, body: { shape: "slim", base: "#8a4a3a", layers: [{ t: "check", color: "rgba(60,20,20,0.5)" }, { t: "open", color: "#f7efe2", top: 0.34, s: 0.6 }, { t: "bow", color: "#2a6a5a" }] } },
  BOATMAN: DrawnStyle = { hats: [HATS.straw], body: { shape: "bean", base: "#d9573a", layers: [{ t: "suspenders", color: "#3a2a22" }] } },
  ROWER: DrawnStyle = { hats: [{ t: "flatcap", color: "#3a5f8a" }], wear: { mustache: { kind: "walrus", color: "#c98a4a" } }, body: { shape: "barrel", base: "#f0e4cc", layers: [{ t: "stripes", color: "#3f6ea5" }] } };
const FOLK: DrawnStyle[] = [CAST.gambler, CAST.sharp, CAST.lady, CAST.boy, CAST.photographer, CAST.strawSailor, { hats: [HATS.bowler], body: { shape: "slim", base: "#4a5f8f", layers: [{ t: "open", color: "#f7efe2", top: 0.36, s: 0.6 }] } }, { hats: [HATS.boater], body: { shape: "bean", base: "#f4ead6", layers: [{ t: "stripes", color: "#5a9ac8" }] } }];

// ---------- moving things ----------
type Place = "niagara" | "dalam";
type World = { people: ReturnType<typeof crowd>; board: THREE.Object3D; written: Record<"sums" | "plan" | "age" | "plan2" | "money", THREE.Mesh>; note: THREE.Mesh; at: (t: number, thick?: number) => void };
const M = { px: 2.6, line: 1.2, angle: 36 }, ONE = new THREE.Vector3(1, 1, 1);
/** moves a whole pose by m (m) */
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m); return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
type Fix = (p: Pose3, T: number, cam: V3) => Pose3;
/** an actor of shot i who is there from second a to b of the film (outside it the lens never looks at that place); fix gets the second of the film */
const who = (i: number, style: DrawnStyle, script: Script, a = -9, b = 99, fix?: Fix): Actor => ({ style, script, fix: (p, t, cam) => { const s = t + START[i]; return s < a || s >= b ? by(p, [0, -90, 0]) : fix ? fix(p, s, cam) : p; } });
/** from a to b through the air: h m over the straight line, u 0..1 */
const arc = (a: V3, b: V3, h: number, u: number): V3 => { const p = mix3(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };

/** where the barrel is at a second: its foot, and how it lies (turned about y, then tipped) */
type Ride = (s: number) => THREE.Matrix4;
const lie = (p: V3, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(tri(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), ONE);
const UP_ = new THREE.Vector3(0, 0.75, 0);
/** turned about its middle, not about its foot: c = where the middle of the barrel is */
const lieMid = (c: V3, rx: number, ry: number, rz: number) => { const m = lie([0, 0, 0], rx, ry, rz), o = UP_.clone().applyMatrix4(m); m.setPosition(c[0] - o.x, c[1] - o.y, c[2] - o.z); return m; };
const inside = (m: THREE.Matrix4, q: V3): V3 => { const v = tri(q).applyMatrix4(m); return [v.x, v.y, v.z]; };
const lay = (o: THREE.Object3D, m: THREE.Matrix4) => m.decompose(o.position, o.quaternion, o.scale);
/** no water inside the barrel: a round piece of the surface is left out where the surface crosses it (h m over its foot), narrower near the foot and when it leans */
const dry = (m: THREE.Matrix4, on: boolean, h = 0.44) => { const c = inside(m, [0, h, -0.05]); DRY.value.set(c[0], c[2], on && h > 0.06 ? ((0.28 + 0.09 * sm(0, 0.44, h)) * m.elements[5] ** 2 - 0.06) * sm(0.06, 0.26, h) : -1); }; // hardly in the water: hardly a gap
/** her body rides in the barrel: a pose given in the barrel's own space (D, its foot at 0) turns and falls with it */
export const inKeg = (m: THREE.Matrix4, p: Pose3): Pose3 => {
  const q = new THREE.Quaternion().setFromRotationMatrix(m), to = (v: V3): V3 => d2(inside(m, m2(v))), way = (v: V3) => tri(v).applyQuaternion(q), dir = (v?: V3): V3 | undefined => (v ? (way(v).toArray() as V3) : v), [ax, az] = p.lean ?? [0, 0];
  const up = way([Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)]), f = way([Math.sin(p.turn), 0, Math.cos(p.turn)]), turn = Math.atan2(f.x, f.z), side = way([-Math.cos(p.turn), 0, Math.sin(p.turn)]), over = side.x * -Math.cos(turn) + side.z * Math.sin(turn) < 0; // upside down her right side lies where the left one was
  const R = { hand: to(p.handR), foot: { ...p.footR, p: to(p.footR.p) }, e: dir(p.elbowPoleR), k: dir(p.kneePoleR) }, L = { hand: to(p.handL), foot: { ...p.footL, p: to(p.footL.p) }, e: dir(p.elbowPoleL), k: dir(p.kneePoleL) }, [r, l] = over ? [L, R] : [R, L];
  return { ...p, hips: to(p.hips), handR: r.hand, handL: l.hand, footR: r.foot, footL: l.foot, elbowPoleR: r.e, elbowPoleL: l.e, kneePoleR: r.k, kneePoleL: l.k, lean: [Math.asin(clamp(up.x, -1, 1)), Math.atan2(up.z, up.y)], turn };
};
/** sitting on the cushion over the anvil, knees up, both hands against the staves */
const SIT: Partial<Key> = { at: [0, 0.12], turn: 0, hip: 0.74, feet: { width: 0.24, stagger: 0, splay: 0.5 }, handR: [0.7, 0.75, 0.25], handL: [-0.7, 0.75, 0.25], elbowR: [1, -0.6, 0.2], elbowL: [-1, -0.6, 0.2] };
/** Annie in the barrel, from second a to b */
const rider = (i: number, ride: Ride, k: Key[], a = -9, b = 99, seed = 3): Actor => who(i, ANNIE, { seed, idle: 0.6, keys: keys(i, k.map((q, j) => (j ? q : { ...SIT, ...q }))) }, a, b, (p, s) => inKeg(ride(s), p));
/** the open barrel with the toy in it */
const kegToy = (o: { toy?: boolean; wet?: boolean } = {}) => {
  const k = tong(), toy = put(model("roly_poly", { ...M, px: 2 }), [0.25, 0.35, 0.17]); toy.scale.setScalar(0.62); if (o.toy !== false) k.add(toy);
  if (o.wet) k.traverse((q) => { const m = (q as THREE.Mesh).material as THREE.Material & { color?: THREE.Color }; if (m?.color && /oak|stave/.test(String(q.userData.paint ?? ""))) m.color.multiplyScalar(0.7); });
  return Object.assign(k, { toy });
};
/** a jet of drops: n balls that leave a point again and again */
const jet = (n: number, r: number, color: string, o: { v?: number; g?: number; life?: number; wide?: number; seed?: number; glow?: number } = {}) => {
  const R = rng(o.seed ?? 5), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color, glow: o.glow ?? 0.25 }), n), q = new THREE.Object3D(), life = o.life ?? 0.5, B = Array.from({ length: n }, () => ({ p: R(), v: 0.6 + 0.6 * R(), s: 0.5 + 0.8 * R(), w: tri([R() - 0.5, R() - 0.5, R() - 0.5]).multiplyScalar(o.wide ?? 1) }));
  im.frustumCulled = false; im.castShadow = false; inkAll(im, { px: 1.4, edges: false });
  /** from a, along dir; k = its strength 0..1 */
  return Object.assign(im, { at: (t: number, a: V3, dir: V3, k: number) => { im.visible = k > 0.01; if (!im.visible) return; const V = tri(dir).normalize().multiplyScalar(o.v ?? 3); B.forEach((b, i) => { const s = ((((t / life + b.p) % 1) + 1) % 1) * life; q.position.copy(V).multiplyScalar(b.v * k * s).addScaledVector(b.w, s * (o.v ?? 3) * 0.5).add(tri(a)); q.position.y -= 0.5 * (o.g ?? 6) * s * s; q.scale.setScalar(r * b.s * k * (0.5 + 1.2 * (s / life)) * Math.min(1, (6 * (life - s)) / life) + 1e-5); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
/** drops thrown out once: round, each on its own path */
const drops_ = (n: number, r: number, v: number, o: { up?: number; seed?: number; color?: string; g?: number } = {}) => {
  const R = rng(o.seed ?? 3), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color: o.color ?? "#f2ffff", glow: 0.35 }), n), q = new THREE.Object3D(), B = Array.from({ length: n }, () => { const a = 2 * PI * R(), w = 0.35 + 0.65 * R(); return { v: tri([Math.cos(a) * w, (o.up ?? 1.3) * (0.45 + 0.8 * R()), Math.sin(a) * w]).multiplyScalar(v * (0.6 + 0.6 * R())), s: r * (0.45 + 0.9 * R()) }; });
  im.frustumCulled = false; im.castShadow = false; inkAll(im, { px: 1.4, edges: false });
  return Object.assign(im, { at: (t: number) => { im.visible = t > 0 && t < 2.2; if (!im.visible) return; B.forEach((b, i) => { q.position.copy(b.v).multiplyScalar(t); q.position.y -= 0.5 * (o.g ?? 9.8) * t * t; q.scale.setScalar(b.s * Math.min(1, t * 12) * clamp((2.2 - t) * 2) + 1e-5); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
/** a splash: a crown of drops and a white cloud; age = s since the hit */
const splash = (R: number, seed: number) => {
  const g = new THREE.Group(), drops = drops_(90, 0.055 * R, 3.6 * Math.sqrt(R), { seed }), white = smoke({ R: 0.5 * R, n: 12, seed: seed + 1, dir: [0, 1, 0], life: 0.9, rise: 0.5 * R, top: "#ffffff", low: "#cfe6ee" });
  g.add(drops, white); return Object.assign(g, { at: (age: number) => { g.visible = age > 0 && age < 2.4; drops.at(age); white.at(age); } });
};
/** air that hisses out */
const steam_ = () => jet(22, 0.02, "#ffffff", { v: 1.6, g: -1, life: 0.35, wide: 0.5, seed: 14, glow: 0.4 });
const puddle = (r: number) => { const m = mesh(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), toon({ color: "#3f8f9c", spec: 0.9, opacity: 0.75 })); m.scale.set(r, 1, 0.8 * r); m.castShadow = false; m.userData.noInk = m.userData.noAO = true; return m; };
const CATS = { size: 1.35 };
/** a cat that stands at p and looks the way `ry` (0 = towards +Z) */
const seat = (c: THREE.Object3D, p: V3, ry: number) => { c.position.set(...p); c.rotation.set(0, ry - PI / 2, 0); };

/** the board, the crowd and the water at second s; w = the clock of the water; every shot of the river sets all of it, so nothing is left over from another frame */
const PLAN_UP = PI;
const boardA = (s: number) => PLAN_UP + PI * (settle(s - T.sums, 9, 0.5) + settle(s - T.age, 9, 0.5) + settle(s - T.plan, 9, 0.5));
const world = (set: THREE.Group, s: number, w: number, cheer = 0.35, thick = 1) => {
  const u = set.userData as World; u.at(w, thick); u.people.at(cheer); DRY.value.z = -1;
  u.board.rotation.x = boardA(s); const v = u.written; v.plan.visible = s < T.sums + 0.3; v.age.visible = !v.plan.visible; v.sums.visible = s < T.age + 0.3; v.plan2.visible = v.money.visible = !v.sums.visible; v.money.geometry.setDrawRange(0, 6 * Math.round(60 * (0.55 + 0.45 * clamp((s - T.dollars) / 0.62)) * (s > T.dollars ? 1 : 0)));
  // the paper hangs on the board until its nail gives way: it swings on one corner, then sails to the floor
  const n = u.note, m = new THREE.Matrix4().makeRotationX(u.board.rotation.x).setPosition(0, 1.8, 0.9), age = s - T.note, NX = -0.36, NY = -0.09; n.visible = s > T.sums + 0.3 && s < 11.6; n.matrixAutoUpdate = true;
  if (age < 0) { m.multiply(new THREE.Matrix4().compose(tri([NX, -NY, -0.03]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI), ONE)); m.decompose(n.position, n.quaternion, n.scale); }
  else { const a = -1.15 * settle(age, 11, 0.35), f = clamp((age - 0.42) / 0.75), o = tri([-0.31, 0.31, 0]).applyAxisAngle(new THREE.Vector3(0, 0, 1), a); n.rotation.set(-1.52 * ease(f), 0, a + 1.3 * f); n.position.set(NX - 0.31 - o.x + 0.12 * Math.sin(6 * f), mix(1.8 + NY + 0.31 - o.y, 0.39, f * f), 0.94 + 0.55 * ease(f)); }
};

// ---------- 1 · the hook: over the brink ----------
const X1 = 7, Z1 = brink(X1), C1: V3 = [X1 + 0.15, -1.3, Z1 + 2.75];
/** the clock of the water: real speed at the brink, then slower and slower as she hangs in the air */
const slow = (t: number) => 0.28 * t + 0.72 * (1 - Math.exp(-2.4 * t)) / 2.4;
/** the barrel at the first and last picture of the film (t = 0), before it on the river, after it in the air */
const over: Ride = (t) => {
  if (t >= 0) { const u = slow(t), k = ease(t / 2.0); return lieMid([C1[0], C1[1] - 2.9 * u - 1.2 * u * u, C1[2] + 1.5 * u], mix(-0.5, 0, k), PI - 0.22 + (PI / 2 + 0.22) * k, mix(0.3, -0.6, k)); }
  const k = ease((t + 0.55) / 0.55), z = C1[2] + 6.4 * t, y = z < Z1 ? riverH(X1, z, t + 100) + 0.15 : 0; // rides on the river, tips over the edge
  const fly = clamp((z - Z1) / 2.75); return lieMid([C1[0], z < Z1 ? y : mix(riverH(X1, Z1, t + 100) + 0.15, C1[1], fly * fly), z], mix(0.12 * Math.sin(5 * t), -0.5, k), PI - 0.22 + 0.5 * Math.sin(1.7 * t) * (1 - k), mix(0.16 * Math.sin(4.1 * t + 1), 0.3, k));
};
const FRAME0: [V3, V3, number] = [[X1 + 1.0, 1.95, Z1 - 1.3], [X1 - 0.1, -1.75, Z1 + 3.8], 77];
/** the chalk barrel on the board, and the same view of the real one */
const PLAN_AT = 5.75;
const midAt = (t: number) => inside(over(t), [0, 0.75, 0]), MATCH = midAt(START[1]);
const a1 = at(0), SCREAM = F("ring", "o", [0, -0.35], -0.3, 0.14);
/** the barrel over the brink: w = seconds after the first picture (negative on the river, before the end of the film) */
const brinkScene = (w: (t: number) => number) => (g: THREE.Group, set: THREE.Group) => {
  const k = kegToy(), boat = put(model("steamer", M), [-27, -DROP, Z1 + 62], PI - 0.9); g.add(k, boat);
  return (t: number) => { const u = w(t), m = over(u); world(set, 2.7, 100 + (u < 0 ? u : slow(u))); lay(k, m); dry(m, u < -0.42); };
};
const hook: Shot<Place> = {
  len: len(0), set: "niagara", look: () => OCTOBER, focus: [X1, -3, Z1 + 3], r: 12, match: true,
  cam: [a1(0, ...FRAME0), { ...a1(0.75, [X1 - 3.4, 1.5, Z1 + 0.6], [X1 + 0.1, -2.0, Z1 + 3.4], 70), via: true }, a1(1.6, [MATCH[0] - PLAN_AT, MATCH[1] - 0.74, MATCH[2] + 0.02], [MATCH[0], MATCH[1] - 0.74, MATCH[2] + 0.02], 62)],
  actors: [rider(0, over, [{ t: -1, face: SCREAM, handR: [0.62, 1.1, 0.3], handL: [-0.62, 1.1, 0.3] }, { t: 0.5, k: 1.5, face: F("big", "o", [0.2, -0.2], -0.3, 0.16), handR: [0.72, 0.95, 0.3], handL: [-0.72, 1.35, 0.3] }, { t: 1.2, k: 1.3, face: F("chevron", "gnash", [0, 0], 0.2, 0.02), handR: [0.7, 1.3, 0.3], handL: [-0.7, 0.8, 0.3] }])],
  build: brinkScene((t) => t),
};

// ---------- 2 · the school: money, age, plan; the paper, the anvil, the cat ----------
const L = inSchool, LD = (x: number, z: number): [number, number] => { const p = L(x, 0, z); return D(p[0], p[2]); }, yard = (x: number, z: number, y = 0): V3 => { const p = L(x, 0, z); return [p[0], land(p[0], p[2]) + y, p[2]]; };
/** how high the floor is at a place of the yard: the boards of the school, its steps, the lawn */
const floorAt = (x: number, z: number) => { const c = Math.cos(SCHOOL_RY), q = Math.sin(SCHOOL_RY), a = x - SCHOOL[0], b = z - SCHOOL[2], front = a * q + b * c; return mix(SCHOOL[1] + 0.35, land(x, z), ease((front - 2.55) / 0.75)); };
const stands: Fix = (p) => by(p, [0, floorAt(p.hips[0] / 2, p.hips[2] / 2), 0]);
const R0 = SCHOOL_RY; // the way to the lens
const CB: V3 = [0.064, 1.85, 0.92], PAPER = [0.75, 4.75] as const, KEG = [3.3, 5.3] as const, STUMP = [4.75, 5.75] as const, CAT0 = [2.35, 6.35] as const;
const kegYard = lie(yard(KEG[0], KEG[1]), 0, R0 + 0.06), kY = (q: V3) => inside(kegYard, q);
/** the match of the barrel: the same view of it here and there */
const VIEW: [V3, V3, number] = [[0, 1.05, 3.1], [0, 0.72, 0], 48], view = (m: THREE.Matrix4): [V3, V3, number] => [inside(m, VIEW[0]), inside(m, VIEW[1]), VIEW[2]];
/** the paper barrel: how far it is pulled up */
const paperK = (s: number) => 0.03 + 0.64 * settle(s - T.ring, 5.2, 0.62) - 0.64 * settle(s - 14.35, 11, 0.8);
const paperRim = (s: number, side: 1 | -1): V3 => { const c = L(PAPER[0] + side * 0.31, 0, PAPER[1] + 0.05); return [c[0], land(c[0], c[2]) + 1.5 * paperK(s), c[2]]; };
/** the anvil: on the stump, in his hands over his head, down through the barrel */
const STUMP_H = 0.42;
const anvilAt = (s: number, P: Pose3): { p: V3; r: number } => {
  const home = yard(STUMP[0], STUMP[1], STUMP_H), hands = add(m2(mix3(P.handR, P.handL, 0.5)), [0, -0.04, 0]), top = kY([0, 1.62, 0]), foot = kY([0, 0.07, 0]);
  if (s < T.lift) return { p: home, r: 0 }; if (s < T.drop) return { p: mix3(home, hands, ease((s - T.lift) / 0.12)), r: 0.06 * Math.sin(s * 34) * clamp((s - T.lift) * 3) };
  const u = clamp((s - T.drop) / 0.14); if (u < 1) return { p: arc(hands, top, 0.1, u), r: 0 }; const v = clamp((s - T.drop - 0.14) / (T.clang - T.drop - 0.14)); return { p: mix3(top, foot, v * v), r: 0 };
};
const heavy = F("chevron", "gnash", [0, 0], 0.35, -0.01);
const cooper = (i: number): Actor => who(i, COOPER, { seed: 5, keys: keys(i, [
  { t: 2, at: LD(4.1, 5.45), turn: R0 - 0.9, ...REST, handL: [-0.35, 0.7, 0.45], face: F("line", "line", [-0.4, -0.2], 0.12, 0) },
  ...[12.2, 12.62, 13.04, 13.46].flatMap((t): Key[] => [{ t, k: 1.5, handR: [0.5, 1.5, 0.35], elbowR: [1, 0.1, 0], lean: [0, -0.05] }, { t: t + 0.22, k: 2.3, handR: [0.18, 0.95, 0.72], elbowR: [1, -0.4, 0], lean: [0, 0.12] }]),
  { t: 13.85, k: 1.2, at: LD(4.72, 5.2), turn: R0 + 0.02, ...REST, lean: [0, 0], face: F("dot", "line", [0.1, -0.6], 0.1, 0.02) },
  { t: 14.4, k: 1.3, hip: 0.78, lean: [0, 0.3], handR: [0.28, 0.42, 0.62], handL: [-0.28, 0.42, 0.62], face: F("line", "gnash", [0, -0.4], 0.3, 0) },
  { t: T.lift + 0.05, k: 0.75, hip: 1.05, lean: [0, -0.06], handR: [0.3, 0.95, 0.42], handL: [-0.3, 0.95, 0.42], face: heavy },
  { t: 15.12, k: 1.0, at: LD(4.0, 5.2), turn: R0 - 0.35, hip: 1.12, handR: [0.33, 1.98, 0.22], handL: [-0.33, 1.98, 0.22], elbowR: [1, 0.2, 0], elbowL: [-1, 0.2, 0], face: heavy },
  { t: T.drop - 0.1, k: 2.0, lean: [-0.22, 0.12], handR: [-0.35, 1.9, 0.35], handL: [-0.85, 1.75, 0.35], face: F("O", "o", [-0.6, 0], 0, 0.1) },
  { t: 16.12, k: 1.4, at: LD(4.25, 5.35), lean: [0.05, 0.05], hip: 1.0, handR: [0.35, 0.62, 0.5], handL: [-0.35, 0.62, 0.5], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], turn: R0 - 0.15, face: F("line", "wavy", [0, -0.2], -0.2, 0.05) },
  { t: 17.0, k: 0.9, hip: 1.17, lean: [0, 0], ...REST, handR: [0.3, 1.5, 0.45], elbowR: [1, 0.1, 0], face: F("lid", "o", [0, 0], -0.15, 0.06) }, { t: 17.9, k: 1.1, handR: [0.42, 0.05, 0.1], elbowR: [1, -0.4, -0.2], face: F("dot", "line", [-0.6, -0.2], 0.05, 0.05), turn: R0 - 0.5 },
  { t: 20.3, face: F("shine", "grin", [-0.5, 0], 0, 0.1) }, { t: 22.75, k: 1.4, turn: R0 - 0.7, handL: [-0.2, 1.0, 0.85], elbowL: [-1, -0.2, 0.2], face: F("arc", "grin", [-0.6, 0], 0, 0.09) },
]) }, -9, 24.05, stands);
/** the cat in the yard: walks up, looks from her to the barrel, and in it goes */
const catPath = (s: number): { p: V3; ry: number; clip: string; f: number } => {
  const A = [-0.6, 7.3] as const, u = clamp((s - 13.9) / 2.5), x = mix(A[0], CAT0[0], u), z = mix(A[1], CAT0[1], u), way = Math.atan2(CAT0[0] - A[0], CAT0[1] - A[1]);
  if (s < T.catIn) return { p: yard(x, z), ry: R0 + mix(way, 0.55, ease((s - 16.3) / 0.4)), clip: s < 16.4 ? "walk" : "idle", f: s < 16.4 ? s * 34 : s * 30 };
  const v = clamp((s - T.catIn) / 0.34); return { p: arc(yard(CAT0[0], CAT0[1]), kY([0, 0.36, 0.05]), 0.55, v), ry: R0 + mix(0.55, 0.05, ease(v)), clip: v < 1 ? "run" : "idle", f: v < 1 ? 8 + 20 * v : s * 30 };
};
const teacher = (i: number): Actor => who(i, ANNIE, { seed: 3, keys: keys(i, [
  { t: 2, at: LD(-1.6, 1.75), turn: R0 + 0.2, ...REST, face: F("lid", "smile", [0.2, 0], 0.05, 0.06) },
  // the money: she flips the board, turns her purse over, one coin
  { t: 3.18, k: 1.6, handL: [-0.92, 1.05, 0.05], elbowL: [-1, -0.5, 0], face: F("dot", "line", [0.6, 0], 0.05, 0.06) }, { t: 3.4, k: 2.2, handL: [-0.85, 1.75, 0.1] },
  { t: 3.72, k: 1.4, handL: [-0.42, 0.35, 0.3], handR: [0.5, 1.02, 0.5], elbowR: [1, -0.5, 0], face: F("lid", "frown", [-0.4, -0.3], -0.3, 0.05), head: { tilt: 0.06 } },
  { t: 4.02, k: 2, handR: [0.5, 1.2, 0.5] }, { t: 4.16, k: 2.2, handR: [0.5, 0.98, 0.5] }, { t: 4.4, k: 1.2, head: { tilt: 0.12, dy: 0.02 }, face: F("O", "wavy", [-0.4, -0.7], -0.35, 0.09) },
  // her age: proud beside the paper, until it falls
  { t: 4.92, k: 1.7, handR: [0.42, 0.05, 0.1], elbowR: [1, -0.4, -0.2], handL: [-0.92, 1.05, 0.05], head: { tilt: 0, dy: 0 }, face: F("dot", "line", [0.6, 0], 0.05, 0.05) }, { t: 5.12, k: 2.2, handL: [-0.85, 1.75, 0.1] },
  { t: 5.5, k: 1.2, handL: [-0.95, 1.12, 0.12], elbowL: [-1, -0.7, 0], handR: [0.42, 0.62, 0.02], elbowR: [1, 0, -0.3], turn: R0 + 0.05, weight: 0.5, head: { tilt: -0.1 }, face: F("lid", "smirk", [0, 0], 0.12, 0.1) },
  { t: T.note + 0.08, k: 2, turn: R0 + 0.3, head: { tilt: 0.05 }, face: F("ring", "o", [0.7, 0], -0.3, 0.16), handL: [-0.8, 1.3, 0.3], lean: [-0.08, 0] },
  { t: 7.62, k: 1.4, turn: R0, lean: [0, 0.02], weight: 0, handR: [0.75, 0.95, 0.3], handL: [-0.75, 0.95, 0.3], elbowR: [1, -0.8, 0], elbowL: [-1, -0.8, 0], face: F("arc", "grin", [0, 0], -0.25, 0.09) },
  // the plan: flips it, walks across, draws the money
  { t: 7.98, k: 1.8, handL: [-0.92, 1.05, 0.05], elbowL: [-1, -0.5, 0], handR: REST.handR, elbowR: REST.elbowR, face: F("dot", "smile", [0.6, 0], 0.05, 0.05) }, { t: 8.18, k: 2.2, handL: [-0.85, 1.75, 0.1] },
  { t: 8.45, k: 1.2, at: LD(1.4, 1.75), run: true, stepT: 0.19, handL: REST.handL, elbowL: REST.elbowL, face: F("arc", "laugh", [0, 0], 0, 0.08) },
  { t: 9.42, k: 1.4, turn: R0 - 0.35, handR: [1.0, 1.42, 0.15], elbowR: [1, -0.5, 0], face: F("arc", "laugh", [-0.4, 0], 0, 0.1) }, { t: 9.9, k: 1.4, handR: [1.05, 1.2, 0.15] },
  { t: T.dollars - 0.12, k: 1.6, face: F("shine", "grin", [-0.6, 0], 0, 0.12), handR: [1.0, 1.12, 0.12] }, { t: 10.85, k: 1.6, handR: [0.75, 1.3, 0.12] }, { t: 11.05, k: 1.6, handR: [0.55, 1.12, 0.12] },
  // out on the lawn: into the ring of paper, and up with it
  { t: 11.24, k: 1.2, at: LD(PAPER[0], PAPER[1]), run: true, stepT: 0.17, turn: R0, ...REST, face: F("arc", "smile", [0, 0], 0, 0.06) },
  { t: 12.45, k: 1.4, hip: 0.66, lean: [0, 0.2], face: F("dot", "line", [0, -0.6], 0.1, 0.03), handR: [0.62, 0.15, 0.2], handL: [-0.62, 0.15, 0.2] },
  { t: T.ring, k: 0.9, hip: 1.17, lean: [0, 0], face: F("line", "gnash", [0, 0], 0.15, 0.02) }, { t: 13.45, k: 1.3, turn: R0 + 0.25, head: { tilt: 0.1 }, face: F("arc", "grin", [0, 0], 0, 0.1) }, { t: 13.9, k: 1.3, turn: R0 - 0.25, head: { tilt: -0.1 } },
  { t: 14.35, k: 1.3, turn: R0 - 0.3, head: { tilt: 0 }, ...REST, face: F("dot", "smile", [-0.6, 0], 0, 0.06) }, { t: 14.6, k: 1.2, at: LD(2.05, 5.0), face: F("dot", "o", [-0.6, 0.1], -0.1, 0.09) },
  { t: T.clang + 0.03, k: 2, hip: 1.1, handR: [0.6, 1.1, 0.35], handL: [-0.6, 1.1, 0.35], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], face: F("ring", "o", [-0.6, 0], -0.2, 0.14) }, { t: 16.5, k: 1.2, hip: 1.17, ...REST, handR: [0.12, 0.95, 0.5], handL: [-0.08, 0.95, 0.5], face: F("arc", "grin", [-0.4, 0], 0, 0.09), turn: R0 },
  { t: 17.45, k: 1.6, turn: R0 + 0.1, ...REST, handR: [0.25, 0.6, 0.85], elbowR: [1, -0.2, 0.2], lean: [0, 0.12], face: F("lid", "smile", [0, -0.7], 0.05, 0.05) }, { t: 17.75, k: 1.8, turn: R0 - 0.1, handR: REST.handR, elbowR: REST.elbowR, handL: [-1.0, 0.95, 0.35], elbowL: [-1, -0.3, 0], lean: [-0.06, 0.03], face: F("lid", "grin", [-0.6, 0], 0.1, 0.08) },
  // the cat lives: she claps. Then everybody looks at her
  { t: 20, k: 1.4, turn: R0 - 0.2, lean: [0, 0], ...REST, handR: [0.35, 1.3, 0.45], handL: [-0.35, 1.3, 0.45], elbowR: [1, -0.5, 0], elbowL: [-1, -0.5, 0], face: F("arc", "laugh", [-0.4, -0.2], 0, 0.1) },
  ...[20.5, 20.85, 21.2, 21.55, 21.9].flatMap((t): Key[] => [{ t, k: 2.2, handR: [0.05, 1.25, 0.5], handL: [-0.05, 1.25, 0.5] }, { t: t + 0.16, k: 1.8, handR: [0.35, 1.32, 0.45], handL: [-0.35, 1.32, 0.45] }]),
  { t: 22.5, k: 0.9, handR: [0.12, 1.12, 0.5], handL: [-0.12, 1.12, 0.5], face: F("dot", "smile", [-0.6, -0.1], 0, 0.06) }, { t: T.turn - 0.12, k: 1.7, turn: R0 + 0.05, ...REST, handR: [0.1, 0.9, 0.35], elbowR: [1, -0.4, 0.2], face: F("ring", "wavy", [0, 0], -0.4, 0.14), hip: 1.1, head: { tilt: 0.05, dy: 0.03 } },
]) }, -9, 24.05, (p, s) => {
  const q = stands(p, s, [0, 0, 0]), k = ease((s - 12.6) / 0.24) * (1 - ease((s - 14.3) / 0.15)); if (k <= 0) return q; // both hands on the rim of the paper
  return { ...q, handR: mix3(q.handR, d2(paperRim(s, -1)), k), handL: mix3(q.handL, d2(paperRim(s, 1)), k) };
});
const b2 = at(1);
const school: Shot<Place> = {
  len: len(1), set: "niagara", look: () => OCTOBER, focus: L(0.8, 1, 3.4), r: 9, match: true, hits: [{ t: T.clang - START[1], px: 16 }],
  cam: [b2(2.62, L(CB[0], CB[1], CB[2] + 1.4), L(...CB), 50), b2(2.9, L(CB[0] - 0.02, CB[1], CB[2] + 1.45), L(...CB), 50), b2(3.62, L(-1.15, 1.75, 5.5), L(-1.15, 1.55, 1), 52), b2(4.7, L(-1.2, 1.7, 4.6), L(-1.2, 1.5, 1), 50), b2(5.8, L(-1.04, 1.75, 5.2), L(-1.06, 1.6, 1), 50), b2(7.7, L(-1.04, 1.72, 4.9), L(-1.06, 1.6, 1), 50),
    b2(9.1, L(0.98, 1.85, 5.5), L(0.95, 1.55, 1), 52), b2(10.8, L(0.98, 1.8, 4.3), L(0.95, 1.62, 1), 50), b2(11.75, L(0.75, 2.0, 8.6), L(0.95, 1.1, 3.6), 52), b2(12.2, L(0.5, 1.75, 9.0), L(0.95, 0.95, 4.7), 50), b2(13.6, L(0.55, 1.35, 7.9), L(0.72, 1.0, 4.7), 46),
    b2(14.7, L(3.85, 1.65, 10.2), L(3.95, 1.0, 5.3), 52), b2(15.7, L(3.6, 1.5, 9.6), L(3.62, 1.0, 5.3), 50), b2(16.8, L(3.15, 1.5, 10.6), L(3.15, 0.95, 5.3), 52), b2(17.5, L(2.45, 1.1, 9.5), L(2.68, 0.75, 5.6), 50), b2(18.3, ...view(kegYard)), b2(18.72, ...view(kegYard))],
  actors: [teacher(1), cooper(1)],
  build: (g, set) => {
    const wood = kegToy({ toy: false }), paper = put(model("paper_keg", M), yard(PAPER[0], PAPER[1]), R0), table = put(model("work_table", M), yard(-1.5, 5.0), R0 + 0.12), stump = put(model("anvil", { ...M, hide: ["anvil", "horn"] }), yard(STUMP[0], STUMP[1]), R0 + 0.5), cat = realAnimal("cat", CATS), mallet = model("mallet", M), purse = model("purse", M), coin = model("coin_big", M), chalkBit = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 10), toon({ color: "#fdfaf0" })), dust = smoke({ R: 0.2, n: 10, seed: 6, dir: [0, 1, 0.2], life: 1.0, rise: 0.3, top: "#f4ecd8", low: "#cdbf9c" }), lid = put(model("keg_lid", M), yard(2.75, 5.75, 0.02), 0.4);
    const toy = put(model("roly_poly", M), [0.8, 0.72, 0.25], 0.3); table.add(put(model("paper_strips", M), [0, 0.725, 0]), toy); wood.remove(wood.anvil); g.add(wood, wood.anvil, paper, table, stump, cat, mallet, purse, coin, chalkBit, dust, lid); lay(wood, kegYard); dust.position.set(...kY([0, 0.05, 0.4]));
    g.add(...[[KEG, 0.5], [STUMP, 0.36], [PAPER, 0.4]].map(([q, r]) => { const p = yard((q as readonly number[])[0], (q as readonly number[])[1], 0.02); return contact(p[0], p[2], r as number, p[1]); }));
    return (t, P, cam) => {
      const s = t + START[1], [ann, coo] = P; world(set, s, 60 + s);
      paper.scale.y = Math.max(0.03, paperK(s)); const an = anvilAt(s, coo); wood.anvil.position.set(...an.p); wood.anvil.rotation.set(0, R0 + 0.2, an.r);
      const hit = s - T.clang; wood.scale.set(1 + 0.05 * swing(hit, 22, 0.25), 1 - 0.07 * swing(hit, 22, 0.25), 1 + 0.05 * swing(hit, 22, 0.25)); wood.position.y = kY([0, 0, 0])[1] + (hit > 0 ? 0.09 * Math.abs(Math.sin(9 * hit)) * Math.exp(-6 * hit) : 0); dust.at(hit);
      const c = catPath(s); seat(cat, c.p, c.ry); cat.at(c.clip, c.f, { look: [s > 17.4 && s < 18 ? -0.35 : 0, s > 16.6 ? 0.35 : 0], pupil: 0.4 + 1.5 * ease((s - 17.5) / 0.3), eye: 1 + 0.25 * ease((s - 17.6) / 0.3), tail: 0.4 * Math.sin(2.2 * s) });
      hold(mallet, coo.handR, cam, [0, -0.03], -0.5, 0.04); mallet.visible = s < 13.95;
      const turned = settle(s - 3.98, 12, 0.6); purse.visible = s > 3.62 && s < 4.95; hold(purse, ann.handR, cam, [0, -0.01], PI * turned, 0.05); const q = m2(ann.handR), u = s - T.coin; coin.visible = u > 0 && s < 8.2;
      const fall = Math.sqrt((2 * (q[1] - SCHOOL[1] - 0.41)) / 9.8), bounce = u - fall, drop = COIN0; coin.position.set(drop[0], u < fall ? q[1] - 0.12 - 4.9 * u * u : SCHOOL[1] + 0.41 + 0.16 * Math.abs(Math.sin(8 * bounce)) * Math.exp(-3.5 * bounce), drop[2]); coin.rotation.set(0, R0 + 9 * Math.min(1.2, u), 0);
      hold(chalkBit, ann.handR, cam, [-0.03, 0.03], 0.7, 0.05); chalkBit.visible = s > 9.3 && s < 11.25;
    };
  },
};
/** where the coin drops on the boards */
const COIN0 = L(-1.86, 0, 2.05);

// ---------- 3 · the cat goes first ----------
const sm = (a: number, b: number, v: number) => ease((v - a) / (b - a)), from = (r: Ride, s0: number) => (i: number) => (t: number): V3 => { const p = inside(r(t + START[i]), [0, 0, 0]), q = inside(r(s0), [0, 0, 0]); return [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; };
const XC = -10, catRide: Ride = (s) => {
  const u = s - START[2]; if (u < 0) { const z = brink(XC) + 2.6 * u; return lie([XC, riverH(XC, z, 60 + s) - 0.3, z], 0, 0, 0); }
  const p = sheet(XC, 0.86 * u), k = ease(u / 0.35), w = sm(0.12, 0.4, u) * (1 - sm(0.8, 1.0, u)); return lie([p[0], p[1] - 0.05 - 0.3 * (1 - k) + 0.05, p[2] + 0.8 * k], 0.16 * w * Math.sin(7 * u), 0.12 * w * Math.sin(5 * u), 0.2 * w * Math.sin(8 * u + 1));
};
const cam3 = (m: THREE.Matrix4) => (p: V3): V3 => inside(m, p), cR = cam3(catRide(START[2])), a3 = at(2);
const catFalls: Shot<Place> = {
  len: len(2), set: "niagara", look: () => OCTOBER, focus: [XC, -3, 4], r: 10, match: true, carry: from(catRide, START[2])(2),
  cam: [a3(START[2], ...view(catRide(START[2]))), a3(19.18, cR([0.25, 0.95, 2.0]), cR([0, 0.72, 0.05]), 48), a3(19.72, ...view(catRide(START[2]))), a3(START[3], ...view(catRide(START[2])))],
  actors: [],
  build: (g, set) => { const k = kegToy({ toy: false }), cat = realAnimal("cat", CATS), drops = jet(44, 0.017, "#ffffff", { v: 3, g: -3, life: 0.5, wide: 1.9, seed: 9 }); k.lid.visible = false; k.add(cat); g.add(k, drops); return (t) => {
    const s = t + START[2]; world(set, s, 60 + s); lay(k, catRide(s)); dry(catRide(s), s < START[2]);
    const up = settle(t - 0.02, 7, 0.6) * (1 - sm(0.82, 1.02, t)), wild = t > 0.06 && t < 0.98; seat(cat, [0, 0.36 + 0.26 * up, 0.05], 0.05 + 0.35 * up * Math.sin(9 * t)); cat.rotation.x = 0.25 * up * Math.sin(12 * t);
    cat.at(wild ? "run" : "idle", wild ? 60 * t : 30 * s, { look: [0, 0.35], pupil: 1.9, eye: 1.25 + 0.35 * up, tail: 0.9 * Math.sin(9 * t) * up }); drops.at(s, inside(catRide(s), [0, -0.1, 0.1]), [0, 1, 0.3], sm(0.1, 0.4, t));
  }; },
};

// ---------- 4 · the cat is back ----------
const WETCAT = { size: 1.35, shells: 7, tint: [0.46, 0.41, 0.42] as [number, number, number] }, b4 = at(3);
const back: Shot<Place> = {
  len: len(3), set: "niagara", look: () => OCTOBER, focus: L(2.8, 0.8, 5.4), r: 5, match: true,
  cam: [b4(20.12, ...view(kegYard)), b4(20.75, L(3.15, 1.45, 10.6), L(3.15, 0.92, 5.3), 52), b4(21.5, kY([0.1, 0.8, 1.12]), kY([0.01, 0.64, 0.05]), 38), b4(22.15, kY([0.06, 0.79, 1.02]), kY([0.01, 0.65, 0.05]), 38), b4(22.8, ...view(kegYard)), b4(START[4], ...view(kegYard))],
  actors: [teacher(3), cooper(3)],
  build: (g, set) => {
    const k = kegToy({ toy: false, wet: true }), cat = realAnimal("cat", WETCAT), drip = jet(9, 0.01, "#c9f1f2", { v: 0.25, g: 5, life: 0.55, wide: 3.4, seed: 4 }), spill = jet(12, 0.02, "#c9f1f2", { v: 0.3, g: 6, life: 0.4, wide: 2.2, seed: 8 }), shakeOff = drops_(70, 0.02, 2.3, { seed: 3, up: 0.9, color: "#d8f7f8" }), pool = puddle(0.62), paper = put(model("paper_keg", M), yard(PAPER[0], PAPER[1]), R0), stump = put(model("anvil", { ...M, hide: ["anvil", "horn"] }), yard(STUMP[0], STUMP[1]), R0 + 0.5), lid = put(model("keg_lid", M), yard(2.75, 5.75, 0.02), 0.4), table = put(model("work_table", M), yard(-1.5, 5.0), R0 + 0.12);
    k.lid.visible = false; lay(k, kegYard); pool.position.set(...kY([0.05, 0.05, 0.62])); shakeOff.position.set(...kY([0, 0.62, 0.1])); paper.scale.y = 0.03; g.add(k, cat, drip, spill, shakeOff, pool, paper, stump, lid, table, ...[[KEG, 0.5], [STUMP, 0.36]].map(([q, r]) => { const p = yard((q as readonly number[])[0], (q as readonly number[])[1], 0.02); return contact(p[0], p[2], r as number, p[1]); }));
    return (t) => {
      const s = t + START[3], q = s - 20.42, sh = Math.sin(46 * q) * sm(0, 0.12, q) * (1 - sm(0.42, 0.6, q)); world(set, s, 60 + s); seat(cat, kY([0, 0.36, 0.05]), R0 + 0.11); cat.rotation.x = 0.3 * sh;
      const cross = sm(21.1, 21.4, s), her = sm(22.35, 22.5, s); cat.at("idle", 30 * s, { look: [mix(0.25 * sh, -0.5, her), 0.12 * cross], pupil: mix(1.3, 0.35, cross), lid: 0.42 * cross, eye: mix(1.1, 1, cross), tail: 0.8 * cross * Math.sin(8 * s) });
      drip.at(s, kY([0, 0.62, 0.18]), [0, -1, 0.1], 1); spill.at(s, kY([0, 0.12, 0.42]), [0, -1, 0.5], 1); shakeOff.at(q - 0.08); shakeOff.visible = q > 0.08 && q < 1.1; pool.scale.set(0.35 + 0.2 * t, 1, 0.28 + 0.16 * t);
    };
  },
};

// ---------- 5 · her turn: the lid, the air, the cork ----------
const RJ = Math.atan2(-0.53, -0.85), kegJ = lie([-60.4, JETTY[1] + 0.5, -40], 0, RJ), kJ = (q: V3) => inside(kegJ, q), JD = (x: number, z: number): [number, number] => { const p = kJ([x, 0, z]); return D(p[0], p[2]); }, onDeck: Fix = (p) => by(p, [0, JETTY[1] + 0.5, 0]);
/** the lid in his hands, over his head and down on the barrel; the wrench goes round on it */
const lidAt = (s: number): { p: V3; tip: number } => { const u = ease((s - 23.75) / (T.lid - 23.75)); return { p: arc([-0.6, 1.0, 0.22], [0, 1.47, 0], 0.32, u), tip: 1.15 * (1 - u) }; };
const turnA = (s: number) => [0, 1, 2].reduce((a, i) => a + 0.85 * sm(T.bolt + 0.16 * i, T.bolt + 0.16 * i + 0.11, s), 0) - 0.85 * ([0, 1].reduce((a, i) => a + sm(T.bolt + 0.16 * i + 0.11, T.bolt + 0.16 * i + 0.16, s), 0)), wrenchHand = (s: number): V3 => { const a = 0.35 + turnA(s); return kJ([-0.4 * Math.cos(a), 1.62, 0.4 * Math.sin(a)]); };
const PUMP: V3 = [0.62, 0, 0.4], STROKES = [T.pump, T.pump + 0.3, T.pump + 0.6], down_ = (s: number) => STROKES.reduce((h, t) => h + sm(t - 0.05, t + 0.08, s) * (1 - sm(t + 0.1, t + 0.24, s)), 0), gripY = (s: number) => 0.86 - 0.24 * down_(s);
/** the barrel swells a little with every push of air */
const swell = (s: number) => STROKES.reduce((h, t) => h + 0.016 * settle(s - t - 0.04, 16, 0.3), 0) * (1 - sm(27.2, 27.5, s));
const corkAt = (s: number): V3 => { const u = ease((s - 26.7) / (T.cork - 26.7)); return arc([-0.42, 1.35, 0.25], [0, mix(1.6, 1.53, sm(T.cork, T.cork + 0.05, s) * 0.5 + 0.5 * sm(27.3, 27.34, s)), 0], 0.18, u); };
const grab = (p: Pose3, side: "R" | "L", to: V3, k: number): Pose3 => (k <= 0 ? p : { ...p, [side === "R" ? "handR" : "handL"]: mix3(side === "R" ? p.handR : p.handL, d2(to), k) });
const b5 = at(4);
const jettyShot: Shot<Place> = {
  len: len(4), set: "niagara", look: () => OCTOBER, focus: kJ([0, 0.8, 0]), r: 5, match: true, hits: [{ t: 27.33 - START[4], px: 7 }],
  cam: [b5(START[4], ...view(kegJ)), b5(23.95, kJ([0.15, 1.75, 4.9]), kJ([0.05, 1.0, 0]), 56), b5(24.75, kJ([0.05, 2.0, 3.0]), kJ([-0.18, 1.32, 0]), 52), b5(25.45, kJ([-0.45, 1.5, 4.1]), kJ([0.36, 0.86, 0]), 54), b5(26.2, kJ([-0.45, 1.45, 3.85]), kJ([0.34, 0.86, 0]), 54), b5(26.95, kJ([0.02, 2.15, 2.5]), kJ([-0.08, 1.38, 0]), 50), b5(27.38, ...view(kegJ)), b5(START[5], ...view(kegJ))],
  actors: [
    rider(4, () => kegJ, [{ t: 20, face: F("ring", "wavy", [0, 0.1], -0.4, 0.14), handR: [0.3, 0.9, 0.42], handL: [-0.3, 0.9, 0.42] }, { t: 23.9, k: 1.2, face: F("O", "wavy", [-0.2, 0.7], -0.35, 0.1) }, { t: T.lid + 0.02, k: 2, hip: 0.66, face: F("line", "gnash", [0, 0], -0.2, 0.02), handR: [0.35, 1.35, 0.2], handL: [-0.35, 1.35, 0.2] }, { t: 24.75, k: 1.2, hip: 0.74, face: F("O", "line", [0, 0.8], -0.2, 0.1), handR: [0.6, 0.8, 0.3], handL: [-0.6, 0.8, 0.3] },
      ...STROKES.map((t, i): Key => ({ t: t + 0.03, k: 1.8, face: F(i < 2 ? "ring" : "chevron", "line", [0, 0], -0.1, 0.1 + 0.03 * i), handR: [0.62 + 0.05 * i, 0.9, 0.3], handL: [-0.62 - 0.05 * i, 0.9, 0.3], head: { dy: 0.03 * i } })), { t: 26.45, k: 1.2, head: { dy: 0 }, face: F("O", "o", [0, 0.8], -0.2, 0.1), handR: [0.4, 0.85, 0.35], handL: [-0.4, 0.85, 0.35] }, { t: 27.33, k: 2, hip: 0.68, face: F("line", "gnash", [0, 0], -0.2, 0.02) }, { t: 27.6, k: 1.2, hip: 0.74, face: F("ring", "wavy", [0, 0], -0.4, 0.14), handR: [0.7, 0.75, 0.25], handL: [-0.7, 0.75, 0.25] }]),
    who(4, BOATMAN, { seed: 6, keys: keys(4, [{ t: 20, at: JD(-0.84, -0.06), turn: RJ + 0.7, ...REST, face: F("lid", "smile", [0.6, 0], 0.1, 0.05) }, { t: 24.0, k: 1.2, lean: [0, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("line", "line", [0.5, 0], 0.15, 0) }, { t: T.lid, k: 2, hip: 1.1, face: F("line", "gnash", [0.5, 0], 0.25, 0) }, { t: 24.55, k: 1.4, hip: 1.17, face: F("line", "gnash", [0.6, 0], 0.3, 0) }, { t: 25.15, k: 1.2, ...REST, lean: [0, 0], turn: RJ + 0.5, face: F("dot", "smile", [0.7, -0.1], 0, 0.05) }, { t: 26.55, k: 1.3, turn: RJ + 0.8, face: F("dot", "line", [0.6, 0], 0.1, 0.04) }, { t: 27.1, k: 1.8, handR: [0.35, 2.15, 0.3], face: F("line", "line", [0.6, 0], 0.2, 0) }, { t: 27.33, k: 2.6, handR: [0.3, 1.7, 0.6], lean: [0, 0.12], face: F("line", "gnash", [0.6, 0], 0.3, 0) }, { t: 27.6, k: 1.3, ...REST, lean: [0, 0], face: F("arc", "grin", [0.4, 0], 0, 0.08) }]) }, -9, 99, (p, s) => {
      const q = onDeck(p, s, [0, 0, 0]), l = lidAt(s), h = (dz: number): V3 => kJ([l.p[0] - 0.2, l.p[1] + 0.04 + 0.22 * Math.sin(l.tip) * (dz > 0 ? -1 : 1) * 0, l.p[2] + dz]), a = 1 - sm(T.lid + 0.02, T.lid + 0.16, s), w = sm(T.lid + 0.1, T.lid + 0.25, s) * (1 - sm(25.05, 25.2, s)), c = sm(26.6, 26.72, s) * (1 - sm(27.06, 27.14, s)), b = sm(27.24, 27.32, s) * (1 - sm(27.4, 27.55, s));
      return grab(grab(grab(grab(grab(q, "R", h(0.2), a), "L", h(-0.2), a), "R", wrenchHand(s), w), "R", add(kJ(corkAt(s)), [0, 0.06, 0]), c), "R", kJ([0, 1.66, 0]), b);
    }),
    who(4, ROWER, { seed: 8, keys: keys(4, [{ t: 20, at: JD(1.04, 0.6), turn: RJ - 0.55, ...REST, lean: [0, 0.12], hip: 1.08, face: F("dot", "line", [-0.5, 0.2], 0, 0.04) }, ...STROKES.flatMap((t): Key[] => [{ t: t - 0.06, k: 2.2, hip: 0.9, lean: [0, 0.34], face: F("line", "gnash", [-0.3, -0.2], 0.3, 0) }, { t: t + 0.12, k: 2, hip: 1.1, lean: [0, 0.14] }]), { t: 26.35, k: 1.2, hip: 1.17, lean: [0, 0], face: F("lid", "o", [-0.3, 0], -0.1, 0.06) }, { t: 27.4, k: 1.2, face: F("arc", "grin", [-0.5, 0], 0, 0.08) }]) }, -9, 99, (p, s) => { const q = onDeck(p, s, [0, 0, 0]), y = gripY(s), k = 1 - sm(26.3, 26.5, s); return grab(grab(q, "R", kJ([PUMP[0] - 0.1, y, PUMP[2]]), k), "L", kJ([PUMP[0] + 0.1, y, PUMP[2]]), k); }),
    who(4, MANAGER, { seed: 11, keys: keys(4, [{ t: 20, at: JD(0.8, -0.24), turn: RJ - 0.15, ...REST, handR: [0.18, 0.62, 0.5], handL: [-0.22, 0.6, 0.5], face: F("arc", "smile", [0, -0.5], 0, 0.06) }, { t: 24.4, k: 1.3, face: F("shine", "grin", [-0.4, 0], 0, 0.1) }, { t: 26.4, k: 1.3, face: F("lid", "smirk", [-0.5, 0], 0.1, 0.06) }]) }, -9, 99, onDeck),
  ],
  build: (g, set) => {
    const k = kegToy(), wrench = model("wrench", M), pump = put(model("air_pump", M), kJ(PUMP), RJ), rod = pump.getObjectByName("rod")!, grip = pump.getObjectByName("grip")!, y0 = rod.position.y, y1 = grip.position.y, hose = cord("#8a3a2c", 0.016), cork = model("cork", M), cash = model("cash", M), puff_ = steam_(), kJq = new THREE.Quaternion().setFromRotationMatrix(kegJ); g.add(k, wrench, pump, hose, cork, cash, puff_, contact(-60.4, -40, 0.5, JETTY[1] + 0.515));
    return (t, P, cam) => {
      const s = t + START[4]; world(set, s, 60 + s); lay(k, kegJ); const w = swell(s), hit = swing(s - 27.33, 26, 0.3); k.scale.set(1 + w + 0.02 * hit, 1 + 0.4 * w - 0.03 * hit, 1 + w + 0.02 * hit);
      const l = lidAt(s); k.lid.position.set(...l.p); k.lid.rotation.set(0, 0, l.tip);
      const h = wrenchHand(s), c = kJ([0, 1.62, 0]), on = s > T.lid + 0.12 && s < 25.12; wrench.visible = on; wrench.position.set(...h); wrench.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tri(c).sub(tri(h)).normalize());
      const dy = gripY(s) - 0.62; rod.position.y = y0 + dy; grip.position.y = y1 + dy; // the bar of the pump under his hands
      const plug = ease((s - 25.05) / 0.2) * (1 - ease((s - 26.4) / 0.2)), lie_: V3[] = [[0.62, 0.1, 0.5], [0.5, 0.03, 0.62], [0.36, 0.03, 0.72], [0.2, 0.03, 0.78], [0.1, 0.03, 0.8], [0.02, 0.03, 0.8]], up_: V3[] = [[0.62, 0.1, 0.5], [0.66, 0.55, 0.42], [0.58, 1.2, 0.34], [0.38, 1.72, 0.2], [0.12, 1.78, 0.06], [0.02, 1.56, 0]]; hose.lay(lie_.map((q, i) => kJ(add(mix3(q, up_[i], plug), [0.03 * down_(s) * (i % 5 ? 1 : 0), 0.35 * plug * (1 - plug), 0]))));
      cork.visible = s > 26.62; cork.position.set(...kJ(corkAt(s))); cork.quaternion.copy(kJq); hold(cash, mix3(P[3].handR, P[3].handL, 0.5), cam, [0, 0.03], 0.1, 0.05); puff_.at(s, kJ([0.03, 1.6, 0]), [0, 1, 0], sm(26.45, 26.52, s) * (1 - sm(26.8, 26.98, s)));
    };
  },
};

// ---------- 6 · the river ----------
const X5 = -18, Z5 = brink(X5), run5 = (s: number) => { const q = s - T.go; return q < 0 ? Z5 - 20.8 + 0.9 * q : Math.min(Z5, Z5 - 20.8 + 0.9 * q + 1.75 * q * q); }, rough = (s: number) => 0.05 + 0.3 * sm(29.1, 31, s);
/** how long she has been falling at a second of the film: 3.05 s of fall in the 2 s that the sentence leaves */
const fallen = (s: number) => { const q = clamp((s - T.brink) / (T.splash - T.brink)); return 3.05 * (0.34 * q + 0.66 * q * q); };
const riverRide: Ride = (s) => {
  const z = run5(s), A = rough(s) * sm(START[5], START[5] + 0.3, s), sway: V3 = [A * Math.sin(3.1 * s), 0.9 * A * Math.sin(1.3 * s + 1), A * Math.sin(3.9 * s + 2)];
  if (s < T.brink) { const y = (riverH(X5, z - 0.4, 60 + s) + riverH(X5, z + 0.4, 60 + s)) / 2; return lie([X5, y - 0.42 + 0.1 * A * Math.sin(5 * s), z], sway[0] + 0.35 * sm(31.35, T.brink, s), sway[1], sway[2]); }
  const u = fallen(s), p = sheet(X5, u), k = ease((s - T.brink) / 0.4); return lieMid([p[0], p[1] + mix(0.75 - 0.42 + 0.34, 0.2, k), p[2] + 0.95 * k], sway[0] + 0.35 + 2.5 * sm(T.brink, T.splash, s), sway[1], sway[2]);
};
const boatAt = (s: number): { p: V3; ry: number; rz: number } => { const z = run5(Math.min(s, T.rope)) - 4.4 - 0.5 * Math.max(0, s - T.rope), y = riverH(X5, z, 60 + s) - 0.22; return { p: [X5 + 0.95, y, z], ry: -PI / 2 + 0.05 * Math.sin(1.1 * s), rz: 0.04 * Math.sin(2.3 * s) }; }, boatM = (s: number) => { const b = boatAt(s); return lie(b.p, 0, b.ry, b.rz); }, inBoat = (s: number, q: V3) => inside(boatM(s), q);
const row = (s: number) => Math.sin(3.4 * s), HITCH: V3 = [2.35, 0.82, 0], knifeAt = (s: number): V3 => { const a = inBoat(s, [2.05, 0.98, 0.12 + 0.13 * Math.sin(30 * s) * sm(27.9, 28.05, s) * (1 - sm(T.rope, T.rope + 0.04, s))]); return s < T.rope ? a : add(a, [0, 0.35 * ease((s - T.rope) / 0.25), 0]); };
/** the people in the boat go up and down with it */
const aboard = (x: number, z: number, y = 0.22): Fix => (p, s) => { const q = inBoat(s, [x, y, z]), h = p.hips; return by(p, [q[0] - h[0] / 2, q[1], q[2] - h[2] / 2]); };
/** the camera rides along to the brink, and slows down over the edge: from there on it stands in the open air */
const along = (s: number) => run5(Math.min(s, T.brink)) + (s > T.brink ? 2.6 * (1 - Math.exp(-(s - T.brink) / 0.22)) : 0),
  /** it falls with her, and comes to rest well over the water */
  dive = (s: number) => { if (s < T.brink) return 0; const y = inside(riverRide(s), [0, 0.75, 0])[1] - inside(riverRide(T.brink), [0, 0.75, 0])[1], F = -DROP + 15, k = 4; return (F + k * Math.log1p(Math.exp((y - F) / k))) * ease((s - T.brink) / 0.35); },
  carry5 = (t: number): V3 => { const s = t + START[5], w = (q: number) => riverH(X5, run5(q), 60 + q); return [0, s < T.brink ? 0.5 * (w(s) - w(START[5])) : 0.5 * (w(T.brink) - w(START[5])) + dive(s), along(s) - along(START[5])]; };
const FOOT5 = sheet(X5, 3.05), HIT: V3 = [FOOT5[0], -DROP + 0.3, FOOT5[2] + 0.95], kR = cam3(riverRide(START[5])), off = (s: number, p: V3): V3 => { const c = carry5(s - START[5]); return [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; }, mid5 = (s: number) => inside(riverRide(s), [0, 0.75, 0]), a6 = at(5), w6 = (s: number, p: V3, q: V3, fov: number) => a6(s, off(s, p), off(s, q), fov);
const river: Shot<Place> = {
  len: len(5), set: "niagara", look: () => OCTOBER, focus: [X5, 0, Z5 - 10], r: 14, match: true, carry: carry5,
  hits: [{ t: 30.35 - START[5], px: 10 }, { t: 30.95 - START[5], px: 12 }, { t: T.splash - START[5], px: 26 }],
  cam: [a6(START[5], ...view(riverRide(START[5]))), a6(28.2, kR([1.15, 2.0, 2.7]), kR([0.42, 1.08, -1.4]), 58), a6(28.75, kR([1.2, 1.9, 3.0]), kR([0.38, 1.05, -1.4]), 58), a6(29.75, kR([-1.9, 1.5, 3.9]), kR([0.1, 0.9, 0]), 60), a6(30.6, kR([-1.2, 1.15, 3.2]), kR([0, 0.95, 0]), 62), a6(31.35, kR([0.5, 1.5, 4.6]), kR([0, 0.7, 0]), 62),
    w6(31.95, [X5 + 2.5, 0.2, Z5 + 11], [X5 + 0.3, -2.4, Z5 + 1.5], 70), w6(32.75, add(mid5(32.75), [2.5, 3.2, 13.5]), add(mid5(32.75), [0, -0.8, 0]), 76), w6(33.62, [HIT[0] + 3, HIT[1] + 17, HIT[2] + 24], [HIT[0], HIT[1] + 14, HIT[2]], 80), w6(START[6], [HIT[0] + 3, HIT[1] + 17, HIT[2] + 24], [HIT[0], HIT[1] + 14, HIT[2]], 80)],
  actors: [
    rider(5, riverRide, [{ t: 20, face: F("ring", "wavy", [0, 0], -0.4, 0.14) }, { t: T.rope + 0.12, k: 2, face: F("O", "o", [0.2, 0.2], -0.3, 0.14), handR: [0.72, 0.95, 0.2], handL: [-0.72, 0.95, 0.2] }, { t: 29.4, k: 1.2, face: F("dot", "wavy", [-0.6, 0], -0.3, 0.1) }, { t: 30.0, k: 1.4, face: F("dot", "wavy", [0.6, 0], -0.3, 0.1) }, { t: 30.4, k: 1.8, face: F("chevron", "gnash", [0, 0], 0.2, 0), handR: [0.72, 1.25, 0.2], handL: [-0.72, 0.6, 0.2] }, { t: 30.95, k: 1.8, handR: [0.72, 0.6, 0.2], handL: [-0.72, 1.25, 0.2] }, { t: 31.5, k: 1.8, face: F("ring", "o", [0, -0.5], -0.4, 0.16), handR: [0.72, 1.2, 0.3], handL: [-0.72, 1.2, 0.3] }]),
    who(5, BOATMAN, { seed: 6, keys: keys(5, [{ t: 20, at: [0, 0], turn: 0.15, hip: 0.72, feet: { width: 0.3, stagger: 0.3, splay: 0.3 }, ...REST, handL: [-0.4, 0.3, 0.5], face: F("line", "line", [0.2, -0.4], 0.2, 0), lean: [0, 0.2] }, { t: T.rope + 0.08, k: 1.8, lean: [0, -0.05], face: F("O", "o", [0, 0.1], -0.1, 0.1) }, { t: 29.0, k: 1.2, hip: 0.95, handR: [0.7, 1.9, 0.2], handL: [-0.3, 0.6, 0.45], face: F("arc", "smile", [0, 0], -0.2, 0.08) }, ...[29.3, 29.6, 29.9, 30.2].map((t, i): Key => ({ t, k: 1.6, handR: [i % 2 ? 0.72 : 0.42, 1.9, 0.2] }))]) }, -9, 99, (p, s) => { const q = aboard(1.42, 0.08)(p, s, [0, 0, 0]); return grab(q, "R", knifeAt(s), 1 - sm(28.6, 28.95, s)); }),
    who(5, ROWER, { seed: 8, keys: keys(5, [{ t: 20, at: [0, 0], turn: 0.1, hip: 0.55, feet: { width: 0.4, stagger: 0, splay: 0.4 }, ...REST, face: F("line", "gnash", [0, 0], 0.2, 0) }, { t: 29, k: 1.2, face: F("dot", "wavy", [0, 0], -0.2, 0.06) }]) }, -9, 99, (p, s) => { const q = aboard(-0.35, 0, 0.3)(p, s, [0, 0, 0]), f = 0.22 * row(s); return grab(grab({ ...q, lean: [0, 0.2 * row(s)] }, "R", inBoat(s, [0.12 + f, 0.98, 0.34]), 1), "L", inBoat(s, [0.12 + f, 0.98, -0.34]), 1); }),
  ],
  build: (g, set) => {
    const k = kegToy(), boat = model("dinghy", M), oars = [1, -1].map(() => model("oar", M)), knife = model("rope_knife", M), rope = cord("#d9b777", 0.022), rope2 = cord("#d9b777", 0.022), cork = put(model("cork", M), [0, 1.53, 0]), wake = jet(70, 0.028, "#ffffff", { v: 1.7, g: 5, life: 0.5, wide: 3.2, seed: 12 }), ring = mesh(new THREE.RingGeometry(0.4, 0.62, 40).rotateX(-PI / 2), toon({ color: "#ffffff", glow: 0.4, opacity: 0.75 })), hit = splash(4.2, 5), white = smoke({ R: 5.6, n: 18, seed: 7, dir: [0.12, 0.42, 1], life: 1.6, rise: 4, top: "#ffffff", low: "#d6ecf2" }), boatB = put(model("steamer", M), [-27, -DROP, Z1 + 62], PI - 0.9);
    ring.castShadow = false; ring.userData.noInk = ring.userData.noAO = true; k.add(cork); g.add(k, boat, ...oars, knife, rope, rope2, wake, ring, hit, white, boatB); hit.position.set(...HIT); white.position.set(HIT[0], HIT[1], HIT[2] + 0.5);
    return (t, P, cam) => {
      const s = t + START[5], m = riverRide(s), foot = inside(m, [0, 0, 0]), top = inside(m, [0, 1.36, -0.36]), afloat = s < T.brink; world(set, s, 60 + s, 0.35 + 0.65 * sm(31.6, 32.4, s), 1 - 0.75 * sm(31.8, 32.4, s)); lay(k, m); dry(m, afloat);
      lay(boat, boatM(s)); oars.forEach((o, i) => { const e = i ? -1 : 1, hand = inBoat(s, [0.12 + 0.22 * row(s), 0.98, 0.42 * e]), tip = inBoat(s, [-0.2 - 0.9 * row(s), -0.05 + 0.3 * Math.max(0, Math.cos(3.4 * s)), 2.7 * e]), v = tri(tip).sub(tri(hand)); o.position.set(...mix3(hand, tip, 0.5)); o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.normalize()); });
      const a = inBoat(s, HITCH), q = s - T.rope;
      if (q < 0) { rope.hang(a, top, 0.12 + 0.03 * Math.sin(3 * s)); rope2.lay(null); }
      else { const f = ease(q / 0.35), w = riverH(X5, a[2] + 0.6, 60 + s); rope.lay([a, add(a, [0.03, mix(0.05, -0.25, f), 0.25]), [a[0] + 0.05, mix(a[1], w, f), a[2] + 0.55]]); const L_ = mix(3.4, 1.0, ease(q / 0.4)); rope2.lay([top, add(top, [0.04, mix(-0.05, -0.45, f), -0.3 * L_]), add(top, [0.06, mix(-0.1, foot[1] + 0.42 - top[1], f), -0.75 * L_]), add(top, [0.1 * Math.sin(5 * s), mix(-0.1, foot[1] + 0.42 - top[1], f), -L_])]); rope2.visible = afloat; }
      hold(knife, P[1].handR, cam, [0, 0], 0.5, 0.03); knife.visible = s < 29.4;
      const v = sm(28.6, 30.6, s), y = foot[1] + 0.44; ring.visible = s < 31.5; { const w = (dx: number, dz: number) => riverH(X5 + dx, foot[2] + dz, 60 + s), c = inside(m, [0, 0.44, 0]); ring.rotation.set(-Math.atan((w(0, 0.5) - w(0, -0.5)) / 1), 0, Math.atan((w(0.5, 0) - w(-0.5, 0)) / 1)); ring.position.set(c[0], (w(0, 0.5) + w(0, -0.5) + w(0.5, 0) + w(-0.5, 0)) / 4 + 0.05, c[2]); } ring.scale.setScalar((1 + 0.12 * Math.sin(6 * s) + 0.35 * v) * (1 - 0.35 * sm(31.0, 31.5, s))); wake.at(s, [foot[0], y, foot[2] + 0.35], [0, 0.9, -0.5], afloat ? 0.25 + 0.75 * v : 0); hit.at(s - T.splash); white.at(s - T.splash);
    };
  },
};

// ---------- 7 · under water ----------
/** the middle of the barrel under water: it goes down fast, slower and slower, hangs over the stones, and climbs */
const REST7 = 3.1, sink = (s: number) => { const e = (q: number) => REST7 + 14.2 * Math.exp(-(q - START[6]) / 3.0), q = Math.max(0, s - T.rise); return e(Math.min(s, T.rise + 0.4)) + 0.05 * Math.sin(1.6 * s) + (q > 0 ? 6 * q * q : 0); };
const poke = (s: number) => swing(s - T.poke, 5.2, 0.13), upR = (s: number) => settle(s - T.upright, 4.2, 0.46), underRide: Ride = (s) => lieMid([0.35 + 0.25 * Math.sin(0.5 * s), sink(s), 1.0], 0.07 * Math.sin(0.9 * s), 0.12 * Math.sin(0.6 * s + 1), PI * (1 - upR(s)) + 1.1 * Math.exp(-(s - START[6]) * 2.2) + 0.09 * Math.sin(1.2 * s) + 0.34 * poke(s));
const c7 = at(6), mid7 = inside(underRide(START[6]), [0, 0.75, 0]), m7 = (q: V3): V3 => add(mid7, q), carry7 = (t: number): V3 => [0.25 * (Math.sin(0.5 * (t + START[6])) - Math.sin(0.5 * START[6])), sink(t + START[6]) - sink(START[6]), 0], SKY7: V3 = [0.9, SURFACE, 2.2];
const toyA = (s: number) => 0.75 * swing(s - T.poke, 6.4, 0.11) + 0.5 * swing(s - T.poke - 0.62, 6.4, 0.11);
const underShot: Shot<Place> = {
  len: len(6), set: "dalam", look: () => UNDER, focus: [0, 6, 0], r: 12, carry: (t) => { const s = t + START[6], c = carry7(t), a = carry7(T.rise - START[6]), up = (q: number) => 0.94 * (sink(q) - sink(T.rise)), L1 = 45.85, v = (up(L1) - up(L1 - 0.01)) * 100; return s < T.rise ? c : [c[0], a[1] + (s < L1 ? up(s) : up(L1) + v * 0.16 * (1 - Math.exp(-(s - L1) / 0.16))), 0]; },
  cam: [c7(START[6], m7([0.7, -0.5, 6.4]), m7([0, 0, 0]), 60), c7(35.35, m7([3.2, 1.0, 9.6]), m7([-0.3, 1.0, 0]), 62), c7(36.45, m7([0.28, -0.42, 2.55]), m7([0, -0.44, 0]), 54), c7(37.2, m7([0.1, -0.4, 2.4]), m7([0, -0.42, 0]), 54), c7(37.95, m7([-1.0, 0.35, 4.3]), m7([0, 0, 0]), 52), c7(39.1, m7([0.9, 0.05, 3.5]), m7([0, -0.05, 0]), 52), c7(39.75, m7([0.42, -0.02, 2.25]), m7([0.07, -0.1, 0.05]), 48), c7(40.95, m7([0.36, 0, 2.05]), m7([0.08, -0.12, 0.05]), 48),
    c7(41.95, m7([2.7, -0.6, 5.0]), m7([0, -0.85, 0]), 58), c7(43.2, m7([1.6, -0.75, 4.1]), m7([0, -0.75, 0]), 58), c7(44.3, m7([0.5, -0.1, 3.1]), m7([0, 0, 0]), 54), c7(45.1, m7([1.3, -2.0, 3.2]), m7([0, 0.75, 0]), 66), c7(START[7], m7([1.3, -1.6, 3.0]), m7([0, 0.9, 0]), 66)],
  gate: { at: SKY7, face: [0.12, -1, 0.2], near: 1.1, fly: 1.15, from: 0.45 },
  actors: [rider(6, underRide, [
    { t: 30, face: F("line", "wavy", [0, 0], -0.3, 0.02), handR: [0.7, 1.05, 0.2], handL: [-0.7, 1.05, 0.2] }, { t: 35.0, k: 0.9, face: F("O", "line", [0.2, 0.2], -0.2, 0.08) }, { t: 35.8, k: 0.8, face: F("dot", "line", [-0.6, 0.3], -0.15, 0.1) },
    { t: 36.36, k: 1.1, head: { tilt: 0.14 }, face: F("O", "o", [0.3, 0.2], -0.2, 0.12), handR: [0.62, 1.0, 0.35], elbowR: [1, -0.5, 0] }, { t: 36.9, k: 1.1, head: { tilt: -0.1 }, face: F("dot", "wavy", [-0.3, 0.3], -0.1, 0.12) },
    { t: T.upright + 0.1, k: 1.8, head: { tilt: 0 }, face: F("ring", "o", [0, 0], -0.3, 0.16), handR: [0.72, 1.0, 0.2], elbowR: [1, -0.6, 0.2], handL: [-0.72, 1.0, 0.2] }, { t: 39.0, k: 1.1, face: F("arc", "smile", [0, 0], 0, 0.08), handR: [0.55, 0.8, 0.35], handL: [-0.55, 0.8, 0.35] },
    { t: 39.62, k: 1.2, lean: [-0.06, 0.1], face: F("dot", "smile", [-0.6, -0.6], 0, 0.06), handL: [-0.45, 0.72, 0.4] }, { t: T.poke - 0.12, k: 1.8, handL: [-0.4, 0.66, 0.5] }, { t: T.poke, k: 2.6, handL: [-0.52, 0.62, 0.42] }, { t: 40.25, k: 1.4, handL: [-0.42, 0.95, 0.4], face: F("arc", "grin", [-0.5, -0.4], 0, 0.09) },
    { t: 41.3, k: 1.2, lean: [0, 0], face: F("ring", "o", [0, -0.7], -0.3, 0.12), handR: [0.7, 0.8, 0.25], handL: [-0.7, 0.8, 0.25] }, { t: 41.95, k: 1.6, face: F("chevron", "gnash", [0, 0], 0.1, 0), handR: [0.72, 1.2, 0.2], handL: [-0.72, 1.2, 0.2], head: { dy: -0.04 } }, { t: 43.1, k: 0.9, face: F("lid", "wavy", [0.5, -0.4], -0.2, 0.08), head: { dy: 0, tilt: 0.06 } }, { t: 43.75, k: 1.2, head: { tilt: 0 }, face: F("dot", "o", [0, -0.3], -0.1, 0.1), handR: [0.6, 0.8, 0.3], handL: [-0.6, 0.8, 0.3] },
    { t: 44.5, k: 1.3, face: F("O", "smile", [0, 0.8], -0.1, 0.12) }, { t: 45.2, k: 1.2, face: F("arc", "laugh", [0, 0.4], 0, 0.12), handR: [0.72, 1.2, 0.2], handL: [-0.72, 1.2, 0.2] }])],
  build: (g, set) => {
    const k = kegToy(), cork = put(model("cork", M), [0, 1.53, 0]), air = jet(26, 0.045, "#e4fffb", { v: 1.0, g: -2.4, life: 1.5, wide: 0.35, seed: 6, glow: 0.45 }), tail = jet(60, 0.07, "#eafffc", { v: 2.6, g: -1, life: 1.1, wide: 0.5, seed: 16, glow: 0.45 }), foam = jet(190, 0.2, "#eafffc", { v: 3.4, g: -5, life: 1.1, wide: 3.2, seed: 26, glow: 0.45 }), hole = mesh(new THREE.CircleGeometry(4.2, 48).rotateX(PI / 2), toon({ color: "#e2fff8", glow: 0.8, side: THREE.DoubleSide }));
    hole.position.set(SKY7[0], SURFACE - 0.05, SKY7[2]); hole.castShadow = false; hole.userData.noInk = hole.userData.noAO = true; k.add(cork); g.add(k, air, tail, foam, hole); g.userData.gate = hole;
    return (t) => {
      const s = t + START[6], u = set.userData as { at: (t: number, jet: number) => void }, m = underRide(s); u.at(s, 1); DRY.value.z = -1; lay(k, m); foam.at(s, inside(m, [0, 0.75, 0.9]), [0, 0.3, 1], 1 - sm(34.1, 35.0, s));
      // the toy stands on its head end while the barrel does, and swings when it is pushed
      const q = clamp(upR(s)); k.toy.position.set(0.25, mix(1.42, 0.35, ease(q * 1.2)), 0.17); k.toy.rotation.z = PI * (1 - Math.min(1, q * 1.1)) - toyA(s);
      air.at(s, inside(m, [0.05, s < T.upright + 0.5 ? 0.1 : 1.58, 0]), [0, 1, 0], 0.55 + 0.2 * Math.sin(2 * s)); tail.at(s, inside(m, [0, 0.05, 0]), [0, -1, 0], sm(T.rise + 0.1, T.rise + 0.7, s)); hole.visible = s > 44.9;
    };
  },
};

// ---------- 8 · behind the curtain ----------
const X8 = 2, churnK = (s: number) => sm(T.churn - 0.1, T.churn + 0.25, s) * (1 - 0.45 * sm(50.4, 51.2, s)), P8 = (s: number): V3 => { const c = churnK(s), a = 5.6 * (s - T.churn), pull = ease((s - 53.45) / 0.8); return [X8 - 1.7 + 0.5 * c * Math.sin(a), 0, mix(-1.6 + 0.45 * c * Math.cos(a), 6.2, pull * pull)]; };
const caveRide: Ride = (s) => {
  const p = P8(s), c = churnK(s), pop = settle(s - T.cave + 0.25, 7.5, 0.3), a = 8.4 * (s - T.churn); return lie([p[0], poolH(p[0], p[2], s) - 0.4 - 3.2 * (1 - pop) + 0.26 * c * Math.abs(Math.sin(a)) + 0.36 * sm(50.35, 50.9, s) * (1 - sm(52.95, 53.35, s)), p[2]], 0.08 + 0.3 * c * Math.sin(a), mix(-1.95, -0.95, ease((s - 47.95) / 0.7)) + 2 * PI * ease((s - T.churn) / 0.75) + 0.25 * c * Math.sin(0.7 * a), 0.14 * Math.sin(2.3 * s) * (1 - c) + 0.36 * c * Math.cos(a) - 0.5 * ease((s - 53.5) / 0.6));
};
const c8 = at(7), EYE: [V3, V3] = [[X8 - 5.3, -DROP + 2.9, -3.5], [X8 - 1.3, -DROP + 0.8, -1.2]], CURTAIN: V3 = [X8 - 1.4, -DROP + 1.5, 4.3], leakK = (s: number) => sm(T.leak, T.leak + 0.15, s), levelAt = (s: number) => 0.06 + 0.5 * sm(T.leak + 0.1, 53.3, s);
const FACE8: V3 = [Math.sin(-0.95), 0, Math.cos(-0.95)], near8 = (d: number, h: number, x = 0): V3 => [X8 - 1.7 + FACE8[0] * d + FACE8[2] * x, -DROP + h, -1.6 + FACE8[2] * d - FACE8[0] * x];
const caveShot: Shot<Place> = {
  len: len(7), set: "niagara", look: () => CAVE, focus: [X8, -DROP + 1, 0], r: 9, enter: 0.3,
  cam: [c8(START[7], [X8 - 5.6, -DROP + 3.2, -3.2], [X8 - 1.5, -DROP + 1.0, -1.4], 80), c8(47.9, ...EYE, 78), c8(48.7, near8(3.1, 1.75, 0.15), near8(0, 0.85), 58), c8(49.35, near8(4.1, 2.2, -0.3), near8(0, 0.85), 66), c8(50.2, near8(3.7, 1.9, 0.2), near8(0, 0.8), 64), c8(51.1, near8(2.8, 1.25, 0.3), near8(0, 0.66), 56), c8(52.5, near8(2.55, 1.2, 0.1), near8(0, 0.84), 56), c8(53.35, [X8 - 5.0, -DROP + 2.2, -3.0], [X8 - 1.4, -DROP + 1.1, 0.8], 72), c8(START[8], [X8 - 4.4, -DROP + 2.2, -2.6], [X8 - 1.4, -DROP + 1.2, 3], 74)],
  gate: { at: CURTAIN, face: [-0.45, 0.12, -1], near: 0.7, fly: 1.1, from: 0.45 },
  actors: [rider(7, caveRide, [
    { t: 40, face: F("arc", "laugh", [0, 0.3], 0, 0.12), handR: [0.72, 1.2, 0.2], handL: [-0.72, 1.2, 0.2] }, { t: 48.05, k: 1.4, face: F("O", "o", [-0.6, 0.2], -0.1, 0.12), handR: [0.6, 0.8, 0.3], handL: [-0.6, 0.8, 0.3] }, { t: 48.6, k: 1.3, face: F("dot", "wavy", [0.6, 0.1], -0.3, 0.12) },
    { t: T.churn + 0.05, k: 2, face: F("chevron", "gnash", [0, 0], 0.2, 0), handR: [0.72, 1.2, 0.2], handL: [-0.72, 0.5, 0.2] }, { t: 49.7, k: 2, handR: [0.72, 0.5, 0.2], handL: [-0.72, 1.2, 0.2] }, { t: 50.1, k: 2, handR: [0.72, 1.1, 0.2], handL: [-0.72, 0.7, 0.2] },
    { t: T.leak + 0.15, k: 2, hip: 0.8, face: F("ring", "o", [0, -0.8], -0.3, 0.16), handR: [0.62, 1.2, 0.35], handL: [-0.62, 1.2, 0.35] }, { t: 51.3, k: 1.4, face: F("ring", "wavy", [-0.2, -0.8], -0.4, 0.14), handR: [0.35, 0.55, 0.5], handL: [-0.35, 0.55, 0.5], lean: [0, 0.12] }, { t: 51.8, k: 1.8, handR: [0.62, 1.1, 0.4] }, { t: 52.1, k: 1.8, handR: [0.35, 0.55, 0.5], handL: [-0.62, 1.1, 0.4] }, { t: 52.4, k: 1.8, handR: [0.62, 1.1, 0.4], handL: [-0.35, 0.55, 0.5] }, { t: 52.8, k: 1.4, hip: 0.95, lean: [0, 0], face: F("O", "gnash", [0, -0.5], -0.35, 0.12), handR: [0.7, 1.3, 0.2], handL: [-0.7, 1.3, 0.2] },
    { t: 53.6, k: 1.8, face: F("ring", "o", [0.6, 0], -0.4, 0.16) }])],
  build: (g, set) => {
    const k = kegToy(), cork = put(model("cork", M), [0, 1.53, 0]), up = splash(1.5, 11), out = splash(1.8, 13), foam = jet(80, 0.03, "#ffffff", { v: 1.8, g: 5, life: 0.5, wide: 3.4, seed: 22 }), leaks = [[-0.26, 0.05], [0.24, 0.02], [0.02, 0.2]].map(([x, z], i) => ({ o: [x, 0.1, z] as V3, d: [-0.6 * x, 1, 0.5] as V3, j: jet(34, 0.022, "#eafdff", { v: 2.3, g: 7, life: 0.42, wide: 0.35, seed: 30 + i, glow: 0.4 }) })), pool = mesh(new THREE.CylinderGeometry(0.345, 0.3, 1, 40), toon({ color: "#4fb6bd", spec: 0.6, glow: 0.25, opacity: 0.62 })), skin_ = mesh(new THREE.CircleGeometry(0.345, 40).rotateX(-PI / 2), toon({ color: "#bdeef0", glow: 0.4, opacity: 0.85 })), hole = mesh(new THREE.CircleGeometry(2.6, 48), toon({ color: "#e9fbff", glow: 0.75, opacity: 0.0001, side: THREE.DoubleSide }));
    for (const m of [pool, skin_, hole]) { m.castShadow = false; m.userData.noInk = m.userData.noAO = true; } hole.position.set(...CURTAIN); hole.lookAt(...add(CURTAIN, [-0.45, 0.12, -1])); k.add(cork, pool, skin_); g.add(k, up, out, foam, ...leaks.map((l) => l.j), hole); g.userData.gate = hole; up.position.set(X8 - 0.7, -DROP + 0.2, -0.5); out.position.set(X8 - 1.5, -DROP + 0.4, 3.9);
    return (t) => {
      const s = t + START[7], m = caveRide(s), f = inside(m, [0, 0, 0]); world(set, s, s, 0.35, 0.5); lay(k, m); dry(m, s > T.cave - 0.1 && s < 53.9, (poolH(f[0], f[2], s) - f[1]) / m.elements[5]); up.at(s - T.cave + 0.12); out.at(s - 53.95);
      const h = levelAt(s); pool.visible = skin_.visible = h > 0.07; pool.scale.y = h; pool.position.y = 0.06 + h / 2; skin_.position.y = 0.065 + h; skin_.rotation.set(0.1 * Math.sin(9 * s), 0, 0.1 * Math.cos(8 * s)); leaks.forEach((l) => l.j.at(s, inside(m, l.o), [l.d[0], l.d[1], l.d[2]], leakK(s) * (1 - 0.6 * sm(52.6, 53.3, s)))); foam.at(s, [f[0], -DROP + 0.15, f[2]], [0, 1, 0], 0.3 + 0.7 * churnK(s));
    };
  },
};

// ---------- 9 · on the rocks, and up to the brink again ----------
const RK = (x: number, z: number, y = 0): V3 => [ROCKS[0] + x, ROCKS[1] + y, ROCKS[2] + z], RD = (x: number, z: number) => D(ROCKS[0] + x, ROCKS[2] + z), onRock: Fix = (p) => by(p, [0, ROCKS[1], 0]), LAND = T.rock - 0.3;
const rockRide: Ride = (s) => {
  if (s < LAND) { const u = clamp((s - 54.2) / (LAND - 54.2)), p = arc(RK(-7.5, -12.5, -1.6), RK(0, 0), 3.4, u); return lieMid([p[0], p[1] + 0.75, p[2]], 2 * PI * (u - 1) + 0.0, 0.05 + 1.5 * (1 - u), 0.5 * (1 - u)); }
  const q = s - LAND; return lie(RK(0, 0, 0.12 * Math.abs(Math.sin(8 * q)) * Math.exp(-4 * q)), 0.1 * swing(q, 7.5, 0.16), 0.05, 0.3 * swing(q, 7.5, 0.12));
};
const lidOff = (s: number): { p: V3; rx: number; ry: number } => { const a = RK(0, 0, 1.47), b = RK(1.02, 1.25, 0.05), u = clamp((s - T.open) / 0.42); return { p: arc(a, b, 0.75, u), rx: 2 * PI * u, ry: 0.05 + 0.5 * u }; };
const wrenchA = (s: number) => 0.9 * settle(s - T.wrench, 14, 0.6) - 0.9 * sm(56.02, 56.1, s) + 0.95 * settle(s - 56.12, 14, 0.6), wrenchAt = (s: number): V3 => { const a = 0.5 + wrenchA(s); return RK(-0.42 * Math.cos(a), 0.42 * Math.sin(a), 1.63); };
/** the manager runs with the barrel over his head */
const holdUp = (P: Pose3): V3 => add(m2(mix3(P.handR, P.handL, 0.5)), [0, 0.3, 0]);
/** the one coin: where it stands on the rock, and by the stone; both are looked at in the same way */
const coinView = (m: THREE.Matrix4): [V3, V3, number] => [inside(m, [0.1, 0.3, 1.75]), inside(m, [0, 0.05, 0]), 34], COIN8 = coinView(lie(RK(-0.13, 1.45, 0.06), 0, 0));
const HS: V3 = [67.6, land(67.6, 43) - 0.03, 43], HSRY = Math.atan2(0.62, -0.75), hsM = lie(HS, 0, HSRY), hs = (q: V3) => inside(hsM, q), onLawn = (x: number, z: number, y = 0): V3 => { const p = hs([x, 0, z]); return [p[0], land(p[0], p[2]) + y, p[2]]; }, COIN9 = onLawn(-0.24, 0.42, 0.075);
const c9 = at(8), shout = says(56.8, 58.2, 8), warn = says(58.95, 60.6, 8);
const rocks: Shot<Place> = {
  len: len(8), set: "niagara", look: () => OCTOBER, focus: RK(0, 0.5), r: 12, enter: 0.4, match: true, hits: [{ t: LAND - START[8], px: 16 }],
  cam: [c9(START[8], RK(1.6, 6.9, 1.6), RK(-1.2, -3, 1.9), 66), c9(55.25, RK(0.7, 5.6, 1.5), RK(-0.1, -0.5, 1.0), 62), c9(56.1, RK(0.15, 4.1, 1.9), RK(-0.2, 0, 1.15), 56), c9(56.75, RK(-0.45, 4.6, 1.35), RK(-0.35, 0, 1.25), 58), c9(57.75, RK(-0.3, 4.2, 1.45), RK(-0.3, 0, 1.2), 56), c9(58.75, RK(0.3, 3.1, 1.75), RK(0.02, 0, 1.5), 50), c9(60.2, RK(0.2, 2.75, 1.75), RK(0.02, 0, 1.5), 50), c9(61.05, RK(-0.35, 4.0, 1.25), RK(-0.38, 1.2, 0.95), 50), c9(61.9, RK(-0.35, 3.7, 1.2), RK(-0.38, 1.2, 0.95), 50),
    c9(62.6, RK(0.9, 5.6, 1.5), RK(0.75, 0, 1.0), 56), c9(63.5, RK(1.2, 6.2, 1.6), RK(1.6, 0, 1.0), 58), c9(64.35, RK(-0.3, 3.1, 1.3), RK(-0.38, 1.2, 1.12), 48), c9(T.coinC, ...COIN8), c9(START[9], ...COIN8)],
  actors: [
    rider(8, rockRide, [{ t: 40, face: F("chevron", "gnash", [0, 0], 0.2, 0), handR: [0.72, 1.0, 0.2], handL: [-0.72, 1.0, 0.2] }, { t: LAND + 0.04, k: 2.2, hip: 0.6, head: { dy: -0.05 }, face: F("line", "wavy", [0, 0], -0.2, 0.02) }, { t: 55.6, k: 1.2, hip: 0.74, head: { dy: 0, tilt: 0.12 }, face: F("O", "wavy", [0.4, 0.3], -0.2, 0.06), handR: [0.5, 0.7, 0.35], handL: [-0.5, 0.7, 0.35] }, { t: 56.0, k: 1.2, head: { tilt: -0.05 }, face: F("O", "o", [0, 0.8], -0.2, 0.1) }], -9, 56.5),
    // she stands up in the barrel, says it, climbs out, and turns her purse over
    who(8, ANNIE, { seed: 3, words: warn, keys: keys(8, [{ t: 40, at: RD(0, 0.06), turn: 0.05, hip: 0.74, feet: { width: 0.24, stagger: 0, splay: 0.5 }, handR: [0.5, 0.7, 0.35], handL: [-0.5, 0.7, 0.35], head: { tilt: -0.05 }, face: F("O", "o", [0, 0.8], -0.2, 0.1) }, { t: 56.62, k: 1.1, hip: 1.17, handR: [0.62, 0.95, 0.2], handL: [-0.62, 0.95, 0.2], head: { tilt: -0.12 }, face: F("lid", "o", [0, 0.1], -0.2, 0.06) }, { t: 57.4, k: 1.2, head: { tilt: 0.1 }, face: F("lid", "wavy", [0.4, 0], -0.1, 0.06) },
      { t: 58.3, k: 1.3, head: { tilt: 0 }, face: F("lid", "line", [0, 0], 0.15, 0.04), handR: [0.5, 1.42, 0.42], elbowR: [1, -0.5, 0] }, ...[59.0, 59.3, 59.6, 59.9, 60.2].map((t, i): Key => ({ t, k: 1.7, handR: [i % 2 ? 0.34 : 0.66, 1.45, 0.42], head: { tilt: i % 2 ? 0.07 : -0.07 }, face: F(i > 2 ? "chevron" : "dot", "talk", [0, 0], 0.25, 0) })),
      { t: 60.55, k: 1.2, at: RD(-0.38, 1.2), turn: 0.02, ...REST, head: { tilt: 0 }, face: F("dot", "line", [0, -0.3], 0, 0.04) }, { t: 60.98, k: 1.4, handR: [0.5, 1.02, 0.5], elbowR: [1, -0.5, 0], face: F("lid", "frown", [0.4, -0.3], -0.3, 0.05), head: { tilt: -0.06 } }, { t: 61.18, k: 2, handR: [0.5, 1.2, 0.5] }, { t: 61.3, k: 2.2, handR: [0.5, 0.98, 0.5] }, { t: 61.55, k: 1.2, face: F("O", "wavy", [0.4, -0.7], -0.35, 0.09), head: { tilt: -0.1 } },
      { t: 62.5, k: 1.8, ...REST, turn: -0.35, head: { tilt: 0 }, face: F("ring", "o", [-0.7, 0], -0.3, 0.14) }, { t: 62.9, k: 1.6, turn: -0.5, handL: [-0.95, 1.2, 0.45], elbowL: [-1, -0.4, 0], lean: [-0.08, 0.06], face: F("O", "teeth", [-0.7, 0], 0.3, 0.06) }, { t: 63.8, k: 1.1, ...REST, turn: 0, lean: [0, 0], face: F("lid", "frown", [-0.4, -0.2], -0.2, 0.04) }, { t: 64.62, k: 1.3, face: F("lid", "line", [0, 0], 0, 0.06), handR: [0.62, 0.75, 0.35], handL: [-0.62, 0.75, 0.35], elbowR: [1, -0.8, 0], elbowL: [-1, -0.8, 0], hip: 1.14 }, { t: 65.0, k: 1.3, ...REST, hip: 1.17, face: F("arc", "smirk", [0, 0], 0, 0.09), head: { tilt: 0.09 } }]) }, 56.5, 99, (p, s) => { const up = 0.42 * sm(56.6, 57.0, s), h = p.hips[2] / 2 - ROCKS[2]; return by(p, [0, ROCKS[1] + mix(0.02, 0, 1) + up * (1 - sm(0.3, 0.85, h)), 0]); }),
    who(8, ENGINEER, { seed: 5, words: shout, keys: keys(8, [{ t: 40, at: RD(-3.4, 1.1), turn: 0.6, ...REST, face: F("O", "o", [0.5, 0.2], -0.1, 0.1) }, { t: 54.75, k: 1.2, at: RD(-1.0, 0.36), run: true, stepT: 0.17, turn: 0.75, face: F("dot", "line", [0.5, 0], 0.1, 0.05) }, { t: 55.75, k: 1.5, face: F("line", "gnash", [0.5, 0], 0.3, 0) }, { t: 56.35, k: 1.8, ...REST, handR: [0.6, 1.2, 0.3], lean: [0, -0.05], face: F("O", "o", [0.6, 0], -0.1, 0.12) }, { t: 56.8, k: 1.8, turn: 0.15, ...UP, handL: [-0.75, 1.7, 0.3], face: F("ring", "talk", [0, 0], -0.1, 0.14) }, { t: 57.2, k: 1.7, handR: [0.8, 1.5, 0.3], handL: [-0.95, 1.85, 0.3], hip: 1.05 }, { t: 57.55, k: 1.7, ...UP, hip: 1.17, face: F("arc", "talk", [0, 0], 0, 0.12) }, { t: 58.3, k: 1.2, ...REST, turn: 0.6, face: F("dot", "smile", [0.6, 0.1], 0, 0.06) }, { t: 62.6, k: 1.6, turn: 0.9, face: F("ring", "o", [0.6, 0], -0.2, 0.12) }]) }, -9, 99, (p, s) => { const q = onRock(p, s, [0, 0, 0]); return grab(q, "R", wrenchAt(s), sm(55.62, 55.8, s) * (1 - sm(56.28, 56.36, s))); }),
    who(8, MANAGER, { seed: 11, keys: keys(8, [{ t: 40, at: RD(2.6, 0.2), turn: -0.6, ...REST, handR: [0.3, 0.7, 0.4], handL: [-0.3, 0.7, 0.4], face: F("dot", "wavy", [-0.5, 0.1], -0.2, 0.08) }, { t: 56.9, k: 1.5, face: F("shine", "grin", [-0.5, 0], 0, 0.12), handR: [0.15, 0.95, 0.5], handL: [-0.12, 0.95, 0.5] }, { t: 58.4, k: 1.2, at: RD(1.55, 0.05), face: F("lid", "smirk", [-0.6, 0], 0.12, 0.05) }, { t: 61.75, k: 1.2, at: RD(0.62, -0.25), turn: -0.2, hip: 1.05, face: F("dot", "smirk", [0.6, 0], 0.15, 0.02) }, { t: T.grab, k: 1.8, hip: 0.95, handR: [0.75, 1.0, 0.35], handL: [-0.75, 1.0, 0.35], elbowR: [1, 0.1, 0], elbowL: [-1, 0.1, 0], face: F("line", "gnash", [0, 0], 0.25, 0) }, { t: T.grab + 0.2, k: 1.5, hip: 1.15, handR: [0.45, 1.95, 0.15], handL: [-0.45, 1.95, 0.15] }, { t: T.runs, k: 1.6, at: RD(7.6, 0.6), run: true, stepT: 0.13, face: F("ring", "grin", [0.4, 0], 0.1, 0.1) }]) }, -9, 64.5, onRock),
  ],
  build: (g, set) => {
    const k = kegToy(), cork = put(model("cork", M), [0, 0.05, 0]), wrench = model("wrench", M), purse = model("purse", M), coin = model("coin_big", M), hit = splash(1.6, 17), drip = jet(26, 0.02, "#d9fbff", { v: 0.7, g: 6, life: 0.4, wide: 2.4, seed: 41 }), pool = puddle(0.8), boat = put(model("steamer", M), [7, -DROP, 62], -2.2);
    cork.position.set(0, 0.09, 0); k.lid.add(cork); 
    g.add(k, k.lid, wrench, purse, coin, hit, drip, pool, boat, contact(ROCKS[0], ROCKS[2], 0.6, ROCKS[1] + 0.012)); hit.position.set(...RK(-7.5, -12.5, -1)); pool.position.set(...RK(0.05, 0.45, 0.03));
    return (t, P, cam) => {
      const s = t + START[8], man = P[3], away = s > T.grab + 0.02; world(set, 2.7, 100 + s - END, 0.35 + 0.65 * sm(56.9, 57.3, s) * (1 - sm(63.5, 65, s)), 1);
      // the barrel: in the air, on the rock, over the manager's head, and again on the river for the first picture
      if (!away) lay(k, rockRide(s)); else { const u = ease((s - T.grab) / 0.2), h = holdUp(man), a = RK(0, 0), run_ = clamp((s - T.runs) * 3), m = lieMid(mix3(add(a, [0, 0.75, 0]), h, u), 0.1 * Math.sin(20 * s) * run_, 0.05 + 0.4 * u, (PI / 2) * u); lay(k, m); }
      const l = lidOff(s); if (s < T.open) lay(k.lid, rockRide(s).multiply(new THREE.Matrix4().makeTranslation(0, 1.47, 0))); else { k.lid.position.set(...l.p); k.lid.rotation.set(l.rx, l.ry, 0); }
      const eng = P[2], turns = s > 55.7 && s < 56.34, h = wrenchAt(s); wrench.visible = true; if (turns) { wrench.position.set(...h); wrench.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tri(RK(0, 0, 1.63)).sub(tri(h)).normalize()); } else hold(wrench, eng.handR, cam, [0, 0.12], 0.4, 0.04);
      const ann = P[1], turned = settle(s - 61.1, 12, 0.6); purse.visible = s > 60.85 && s < 62.45; hold(purse, ann.handR, cam, [0, -0.01], PI * turned, 0.05); const u = s - T.purse, from_ = RK(-0.13, 1.45), fall = Math.sqrt((2 * 0.8) / 9.8), b = u - fall; coin.visible = u > 0; coin.position.set(from_[0], ROCKS[1] + 0.06 + (u < fall ? 0.8 - 4.9 * u * u : 0.16 * Math.abs(Math.sin(8 * b)) * Math.exp(-3.5 * b)), from_[2]); coin.rotation.set(0, 4 * PI * ease(u / 1.1), 0);
      hit.at(s - 54.3); drip.at(s, inside(rockRide(Math.min(s, 60)), [0, 0.2, 0.3]), [0, -1, 0.4], sm(LAND, LAND + 0.1, s) * (1 - sm(57, 60, s))); pool.visible = s > LAND; pool.scale.set(0.5 + 0.4 * sm(LAND, 58, s), 1, 0.4 + 0.3 * sm(LAND, 58, s));
    };
  },
};

// ---------- 10 · the stone: a coin, a cat, a barrel carved into it ----------
const c10 = at(9), CARVED: [V3, V3, number] = [hs([0.07, 0.72, 0.78]), hs([0, 0.565, 0.09]), 48];
const grave: Shot<Place> = {
  len: len(9), set: "niagara", look: () => OCTOBER, focus: [HS[0], HS[1], HS[2]], r: 6, match: true,
  cam: [c10(START[9], ...coinView(lie(COIN9, 0, HSRY))), c10(66.42, hs([0.2, 1.15, 3.1]), hs([-0.06, 0.55, 0]), 54), c10(67.6, ...CARVED), c10(START[10], ...CARVED)],
  actors: [],
  build: (g, set) => {
    const stone = put(model("headstone", M), HS, HSRY), toy = put(model("roly_poly", { ...M, px: 2 }), onLawn(0.55, 0.42), HSRY - 0.2), cat = realAnimal("cat", { size: 1.15 }), coin = put(model("coin_big", M), COIN9, HSRY);
    // flowers all round, but a trodden way to the coin and the cat
    const own = (x: number, z: number): [number, number] => { const a = x - HS[0], b = z - HS[2], c = Math.cos(HSRY), q = Math.sin(HSRY); return [a * c - b * q, a * q + b * c]; }, trod = (u: number, w: number) => (Math.abs(u) < 0.5 && Math.abs(w) < 0.28) || (u > -0.85 && u < 0.1 && w > 0.2 && w < 1.8);
    const posies = blooms({ at: [HS[0], HS[2]], r: 1.5, h: 0.2, seed: 5, flowers: 2.2, height: land, bare: (x, z) => { const [u, w] = own(x, z); return trod(u, w) || w < -0.4; } }), turf_ = meadow({ preset: "lawn", at: [HS[0], HS[2]], r: 7, h: 0.18, seed: 15, height: land, bare: (x, z) => trod(...own(x, z)) || x < 65.2 });
    g.add(stone, toy, cat, coin, posies, turf_, contact(HS[0], HS[2], 0.55, HS[1] + 0.05)); seat(cat, onLawn(-0.56, 0.42), HSRY + 0.35);
    return (t) => {
      const s = t + START[9]; world(set, 2.7, 100 + s - END);
      cat.at("idle", 30 * s, { look: [0, 0.1], lid: 0.15, tail: 0.6 * Math.sin(2.4 * s) }); toy.rotation.z = 0.2 * Math.sin(3.4 * s);
    };
  },
};

// ---------- 11 · the carved barrel is the real one: down the river with it to the first picture ----------
const c11 = at(10), W0 = START[10] - END, LAST = 6.4;
/** the camera rides with the barrel and stops at the brink, where the film began */
const alongZ = (w: number) => { if (w < -0.95) return LAST * w; const h = 0.85, u = clamp((w + 0.95) / h); return -0.95 * LAST * (2 * u ** 3 - 3 * u * u + 1) + h * LAST * (u ** 3 - 2 * u * u + u); };
const ridden = (q: V3): V3 => { const m = midAt(W0); return [m[0] + q[0], m[1] + q[1], m[2] - alongZ(W0) + q[2]]; };
const again: Shot<Place> = {
  len: len(10), set: "niagara", look: () => OCTOBER, focus: [X1, -3, Z1 + 3], r: 12, carry: (t) => [0, 0, alongZ(t + W0)],
  cam: [c11(START[10], ridden([-0.3, 0.8, -3.0]), ridden([0, 0.1, 0]), 48), c11(68.85, ...FRAME0), c11(END, ...FRAME0)],
  actors: [rider(10, (s) => over(s - END), [{ t: 40, face: SCREAM, handR: [0.62, 1.1, 0.3], handL: [-0.62, 1.1, 0.3] }])],
  build: brinkScene((t) => t + W0),
};

export const SHOTS = [hook, school, catFalls, back, jettyShot, river, underShot, caveShot, rocks, grave, again],
  film = toonFilm<Place>({ niagara, dalam }, SHOTS, { hdri: false, look: "ink" }),
  { draw, drawShot } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await Promise.all([loadVehicles(url, ["steamer"]), loadReal(url, ["cat"])]); await film.init(gl, url); bakeCrowd(gl, FOLK); };
