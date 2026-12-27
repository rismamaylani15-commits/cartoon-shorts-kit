// Kodok tebu · THE FILM: one flying take. A man hires a hundred toads for the sugar cane; the camera follows the beetles to a leaf and down a hole to the grubs, up again to the dying cane, through a crate to Hawaii
// and back, over the pen, the ban, the flood of toads, the harvest that did not grow, once more under the ground, past the goanna and the rats, through a hole in a leaf into the west, and through the old man's
// photograph to the first picture. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { DAY, NIGHT, mixLook, rgb, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { smoke, splinters } from "../../kit/toon/fx";
import { plants } from "../../kit/toon/plants";
import { loadAnimals, swarm, type Member } from "../../kit/toon/animals";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { hold, onHead } from "../../kit/drawn/actions";
import { settle, swing, type Key, type Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { HATS } from "../../kit/drawn/hats";
import { rng } from "../../kit/toon/tex";
import { roughen } from "../../kit/noise";
import { goanna } from "./goanna";
import { MORNING, PEN, PEN_D, POND, SOIL, WEST, barat, grub, hawaii, kebun, leaf, plain, shavings, sign, tanah, toadCrate } from "./sets";
import WORDS from "./words_id.json";

export { FPS };
export { CAPTIONS } from "./words";
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), sm = (a: number, b: number, v: number) => ease((v - a) / (b - a)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], tri = (q: V3) => new THREE.Vector3(...q);

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 6.85, 8.75, 11.75, 15.55, 39.1, 41.05, 58.55, 66.75], END = 68.4,
  T = { hat: 0.42, stamp: 1.0, cheer: 1.44, swarm: 2.7, land: 4.35, bites: 5.0, wilt: 9.1, die: 10.2, idea: 10.95, grab: 11.85, crates: 13.4, water: 14.45, lid: 15.25, open: 15.8, out: 16.1, mate: 18.4, eggs: 18.75, months: 19.7, many: 20.45, cheers: 22.95, old: 24.4, shout: 26.02, onHat: 27.15, shun: 27.95,
    ban: 29.95, forbid: 30.35, push: 31.55, flood: 31.05, zap: 35.42, zap2: 35.95, harvest: 36.95, flat: 37.35, shrug: 38.12, eye: 39.35, ants: 42.55, lizard: 42.7, snap: 44.95, bite: 46.15, poison: 47.3, dead: 48.72, rats: 49.75, gnaw: 51.7, falls: 52.5, thieves: 54.9, beetle: 56.2, chew: 57.05, photo: 64.75 };
const len = (i: number) => (START[i + 1] ?? END) - START[i];
/** a camera station and the keys of an actor of shot i, in seconds of the film */
const at = (i: number) => (t: number, pos: V3, target: V3, fov: number) => st(t - START[i], pos, target, fov), keys = (i: number, k: Key[]): Key[] => k.map((q) => ({ ...q, t: q.t - START[i] }));
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3, elbowR: [1, -0.4, -0.2] as V3, elbowL: [-1, -0.4, -0.2] as V3 }, UP = { handR: [0.62, 2.05, 0.1] as V3, handL: [-0.62, 2.05, 0.1] as V3, elbowR: [1, 0, 0] as V3, elbowL: [-1, 0, 0] as V3 }, HEAD_ = { handR: [0.62, 1.72, 0.2] as V3, handL: [-0.62, 1.72, 0.2] as V3, elbowR: [1, 0, 0] as V3, elbowL: [-1, 0, 0] as V3 };
const says = (a: number, b: number, i: number): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a - START[i]) * 30), f1: Math.round((w.b - START[i]) * 30) }));

// ---------- the people ----------
/** the insect man of the sugar office: khaki, a tie, round glasses, a pale sun hat */
export const DIA: DrawnStyle = { hats: [{ ...HATS.straw, color: "#efe2bd", band: "#6a4a30", sideburn: "#5a3420" }], wear: { glasses: "round" }, body: { shape: "slim", base: "#d8b878", layers: [{ t: "pocket", side: -1 }, { t: "pocket", side: 1 }, { t: "tie", color: "#a8322c", collar: "#f4e4bc" }, { t: "belt", color: "#5a3420", buckle: "#e8c04a", s: 0.14 }] } },
  /** the planter: a big straw hat, a walrus moustache, braces over a red check */
  TANI: DrawnStyle = { hats: [HATS.farmer], wear: { mustache: { kind: "walrus", color: "#8a4a26" } }, body: { shape: "barrel", base: "#d9483a", layers: [{ t: "check", color: "rgba(90,20,20,0.4)" }, { t: "suspenders", color: "#33496e" }] } },
  TANI2: DrawnStyle = { hats: [{ ...HATS.farmer, color: "#e6c98a", band: "#7a3a2a" }], body: { shape: "bean", base: "#3f7fc0", layers: [{ t: "overalls", color: "#2f4a7a" }] } },
  TANI3: DrawnStyle = { hats: [{ ...HATS.farmer, color: "#d9a94e", band: "#2f7a4e" }], wear: { mustache: { kind: "handlebar", color: "#2a1c18" } }, body: { shape: "bean", base: "#f4ecdc", layers: [{ t: "suspenders", color: "#8a4a2a" }] } },
  /** the old man who said no */
  KAKEK: DrawnStyle = { hats: [HATS.bowler], wear: { beard: "#f4f1f0" }, body: { shape: "slim", base: "#6f7488", layers: [{ t: "open", color: "#f7efe2", top: 0.34, s: 0.6 }, { t: "bow", color: "#7a2a3a" }] } },
  /** the man of the health office, who forbids it */
  PAK: DrawnStyle = { hats: [{ ...HATS.bowler, color: "#2b2934", band: "#a8322c" }], wear: { mustache: { kind: "thin", color: "#2a1c18" } }, body: { shape: "slim", base: "#4a5a86", layers: [{ t: "tie", color: "#2a1c28", collar: "#f7efe2" }, { t: "buttons", color: "#f0c23c", n: 3 }] } };

// ---------- animals in numbers ----------
const M = { px: 2.6, line: 1.2, angle: 36 }, GAIN: [number, number, number] = [1.3, 1.14, 0.95];
/** n copies of one Sculta thing: at(i) = its matrix, or null */
export const many = (name: string, n: number, px = 1.6) => {
  const src = model(name, { px }), g = new THREE.Group(), L: { m: THREE.InstancedMesh; own: THREE.Matrix4 }[] = []; src.updateMatrixWorld(true);
  src.traverse((o) => { const s = o as THREE.Mesh; if (s.isMesh && !s.userData.isInk) { const m = new THREE.InstancedMesh(s.geometry, s.material, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); L.push({ m, own: s.matrixWorld.clone() }); } }); inkAll(g, { px, edges: false });
  const q = new THREE.Matrix4(); return Object.assign(g, { at: (who: (i: number) => THREE.Matrix4 | null) => { for (const { m, own } of L) { m.count = 0; for (let i = 0; i < n; i++) { const w = who(i); if (w) m.setMatrixAt(m.count++, q.multiplyMatrices(w, own)); } m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } } });
};
const HOP = "toad_hop", SITS = "toad_idle";
/** toads by the dozen, some of them with a farmer's hat on: hat(i) = yes or no */
export const toads = (n: number, keep: number, hat?: (i: number) => boolean) => {
  const g = new THREE.Group(), s = swarm([HOP, SITS], n, { keep, eye: 1.2, gain: GAIN, px: keep > 0.5 ? 2.2 : 1.6 }), h = hat && many("straw_hat", n), Q = new THREE.Object3D(), H = new THREE.Object3D(); Q.rotation.order = "YZX"; Q.add(H); g.add(s); if (h) g.add(h);
  return Object.assign(g, { at: (who: (i: number) => Member) => { s.at(who); h?.at((i) => { const w = hat!(i) ? who(i) : null; if (!w) return null; const b = s.brow(w.clip, w.f); Q.position.set(...w.p); Q.rotation.set(0, w.ry ?? 0, w.tip ?? 0); Q.scale.setScalar(w.s ?? 1); H.position.set(b[0] - 0.02, b[1] + 0.012, 0); H.rotation.z = 0.3; H.scale.setScalar(0.078); Q.updateMatrixWorld(true); return H.matrixWorld; }); } });
};


// ---------- moving things ----------
type Place = "kebun" | "tanah" | "barat" | "hawaii";
type Play = (s: number, P: Pose3[], cam: V3) => void;
/** what is only there from second a to b of the film: outside it the lens is somewhere else */
const part = (g: THREE.Group, a: number, b: number, make: (q: THREE.Group) => Play): Play => { const q = new THREE.Group(); g.add(q); const play = make(q); return (s, P, c) => { q.visible = s >= a && s < b; if (q.visible) play(s, P, c); }; };
const FRONT = -PI / 2, r0 = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, ONE = new THREE.Vector3(1, 1, 1), Yaw = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
/** moves a whole pose by m (m) */
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m); return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
type Fix = (p: Pose3, T: number, cam: V3) => Pose3;
/** an actor of shot i who is there from second a to b of the film (outside it the lens never looks at that place) */
const who = (i: number, style: DrawnStyle, script: Script, a = -9, b = 99, fix?: Fix): Actor => ({ style, script, fix: (p, t, cam) => { const s = t + START[i]; return s < a || s >= b ? by(p, [0, -90, 0]) : fix ? fix(p, s, cam) : p; } });
/** a place of the take: everything in seconds of the film */
const shot = (i: number, set: Place, look: Look | ((s: number) => Look), focus: V3 | ((s: number) => V3), r: number, cam: Shot["cam"], actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play, more: Partial<Shot<Place>> = {}): Shot<Place> => ({
  len: len(i), set, look: (t) => (typeof look === "function" ? look(t + START[i]) : look), focus: typeof focus === "function" ? (t) => focus(t + START[i]) : focus, r, cam, actors, build: (g, w) => { const f = build(g, w); return (t, P, c) => { f(t + START[i], P, c); return []; }; }, ...more });
/** from a to b through the air: h m over the straight line, u 0..1 */
const arc = (a: V3, b: V3, h: number, u: number): V3 => { const p = mix3(a, b, u); p[1] += 4 * h * u * (1 - u); return p; };
/** rad about y of a thing that looks along its own +X and goes the way (dx, dz) */
const way = (dx: number, dz: number) => Math.atan2(-dz, dx), nearA = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** frames of the hop a toad of this size needs for a way (m) */
const hops = (d: number, size: number) => d / (0.02021 * size);
const beast = (o: THREE.Object3D, p: V3, ry: number, tip = 0, roll = 0) => { o.position.set(...p); o.rotation.set(roll, ry, tip, "YZX"); };
/** a walk by its marks [second, x, z]: where, which way, how far it has gone, whether it moves; at rest it turns to `end` */
const walk = (k: [number, number, number][], end?: number) => {
  const D_ = [0]; for (let i = 1; i < k.length; i++) D_.push(D_[i - 1] + Math.hypot(k[i][1] - k[i - 1][1], k[i][2] - k[i - 1][2])); const A = k.slice(1).map((q, i) => way(q[1] - k[i][1], q[2] - k[i][2])); for (let i = 1; i < A.length; i++) A[i] = Math.hypot(k[i + 1][1] - k[i][1], k[i + 1][2] - k[i][2]) < 0.01 ? A[i - 1] : nearA(A[i - 1], A[i]);
  return (s: number) => { let i = 0; while (i < k.length - 2 && s >= k[i + 1][0]) i++; const u = clamp((s - k[i][0]) / (k[i + 1][0] - k[i][0])), a = i ? mix(A[i - 1], A[i], ease((s - k[i][0]) / 0.22)) : A[0], last = k[k.length - 1][0], ry = end === undefined ? a : mix(a, nearA(a, end), ease((s - last) / 0.3)), far = D_[i + 1] - D_[i]; return { p: [mix(k[i][1], k[i + 1][1], u), 0.045, mix(k[i][2], k[i + 1][2], u)] as V3, ry, d: D_[i] + far * u, moves: u > 0 && u < 1 && far > 0.01 }; };
};
/** a tongue: from a to b, k of the way out */
const tongue = () => {
  const g = new THREE.Group(), pink = toon({ color: "#ef7f93", spec: 0.6 }), rod = mesh(new THREE.CylinderGeometry(0.016, 0.026, 1, 14).translate(0, 0.5, 0), pink), tip = mesh(new THREE.SphereGeometry(0.036, 16, 12), pink); rod.userData.noEdges = tip.userData.noEdges = true; g.add(rod, tip); inkAll(g, { px: 1.6, edges: false });
  return Object.assign(g, { at: (a: V3, b: V3, k: number) => { g.visible = k > 0.02; if (!g.visible) return; const d = tri(b).sub(tri(a)), l = d.length() * k; g.position.set(...a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); rod.scale.set(1, l, 1); tip.position.set(0, l, 0); } });
};
/** out in two frames, back in four */
const zap = (s: number, t0: number) => (s < t0 - 0.07 ? 0 : s < t0 ? (s - t0 + 0.07) / 0.07 : clamp(1 - (s - t0) / 0.13));
/** drops that leave a point again and again */
const jet = (n: number, r: number, color: string, o: { v?: number; g?: number; life?: number; wide?: number; seed?: number } = {}) => {
  const R = rng(o.seed ?? 5), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color, glow: 0.25 }), n), q = new THREE.Object3D(), life = o.life ?? 0.5, v = o.v ?? 3, B = Array.from({ length: n }, () => ({ p: R(), v: 0.6 + 0.6 * R(), s: 0.5 + 0.8 * R(), w: tri([R() - 0.5, R() - 0.5, R() - 0.5]).multiplyScalar(o.wide ?? 1) }));
  im.frustumCulled = false; im.castShadow = false; inkAll(im, { px: 1.4, edges: false });
  return Object.assign(im, { at: (t: number, a: V3, dir: V3, k: number) => { im.visible = k > 0.01; if (!im.visible) return; const V = tri(dir).normalize().multiplyScalar(v); B.forEach((b, i) => { const s = ((((t / life + b.p) % 1) + 1) % 1) * life; q.position.copy(V).multiplyScalar(b.v * s).addScaledVector(b.w, s * v * 0.5).add(tri(a)); q.position.y -= 0.5 * (o.g ?? 6) * s * s; q.scale.setScalar(r * b.s * k * Math.min(1, (6 * (life - s)) / life) + 1e-5); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
const dust = (R: number, seed: number) => { const L = [0.42, -0.42].map((x, i) => smoke({ R: 0.62 * R, n: 6, seed: seed + 50 * i, dir: [x, 0.1, 0.15], life: 0.85, rise: 0.12, top: "#f0c8a4", low: "#c98a64" })); return Object.assign(new THREE.Group().add(...L), { at: (t: number) => L.forEach((q) => q.at(t)) }); };
/** a cane beetle (1 = about 0.9 m, it looks along +Z): fly 0..1 = its wing cases are open and the wings beat; chew 0..1 */
const bug = (size: number, seed = 1) => {
  const b = model("cane_beetle", M), g = new THREE.Group().add(b), L = b.getObjectByName("wing_l"), R = b.getObjectByName("wing_r"), veil = toon({ color: "#f6e2b4", opacity: 0.55, side: THREE.DoubleSide }), W = [1, -1].map((s) => { const m = mesh(new THREE.CircleGeometry(1, 28).rotateX(-PI / 2).translate(1, 0, 0).scale(0.34, 1, 0.13), veil), h = new THREE.Group().add(m); m.castShadow = false; m.userData.noInk = m.userData.noAO = true; h.position.set(0.05 * s, 0.3, 0.02); if (s < 0) m.scale.x = -1; g.add(h); return h; }); g.scale.setScalar(size);
  return Object.assign(g, { at: (s: number, fly: number, chew = 0) => { if (L) L.rotation.y = 0.9 * fly; if (R) R.rotation.y = -0.9 * fly; W.forEach((h, i) => { h.visible = fly > 0.15; h.scale.setScalar(Math.max(0.05, fly)); h.rotation.z = (i ? -1 : 1) * (0.25 + 0.75 * Math.sin(s * 88 + seed)); }); b.rotation.x = 0.07 * chew * Math.sin(17 * s + seed); b.position.y = 0.012 * chew * Math.sin(17 * s + seed + 1); } });
};
/** a hole a beetle dug: a small heap of red earth with a round dark opening that looks along `face`; the camera flies into it */
const burrow = (p: V3, r: number, face: V3) => {
  const g = new THREE.Group(), n = tri(face).normalize(), R = 1.75 * r, c = add(p, [0, -0.62 * R, 0]), heap = mesh(roughen(new THREE.SphereGeometry(R, 48, 32), { seed: 3, freq: 5, amp: 0.05 * R, octaves: 3 }), toon({ color: "#b8683f", coat: "earth", coatK: 1.2 }), c), rim = mesh(new THREE.TorusGeometry(r, 0.17 * r, 12, 40), toon({ color: "#9a5232", coat: "earth", coatK: 1.2 })), hole = mesh(new THREE.CircleGeometry(r, 44), toon({ color: "#3a1c12" })), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n), o: V3 = add(c, [n.x * R * 1.02, n.y * R * 1.02, n.z * R * 1.02]);
  for (const m of [rim, hole]) { m.position.set(...o); m.quaternion.copy(turn); m.castShadow = false; m.userData.noEdges = true; } hole.userData.noInk = true; g.add(heap, rim, hole); inkAll(g, { px: 2, edges: false }); return Object.assign(g, { hole, o });
};
/** one plant of cane that stands at p (m): lean = over to its left (rad), dry 0..1 */
const stalk = (p: V3, h: number, seed: number) => {
  const g = new THREE.Group(), q = plants(["sugarcane"], 1, seed, () => ({ p: [0, 0, 0], h, k: 0.6 }), { dark: "#4f8f36", light: "#c4e070", cell: 0 }), L = q.children[0] as THREE.InstancedMesh, wet = Float32Array.from(L.instanceColor!.array), dead = rgb("#c2924c").toArray(); g.add(q); g.position.set(...p); g.rotation.order = "YZX";
  return Object.assign(g, { at: (lean: number, dry = 0) => { g.rotation.z = lean; for (let c = 0; c < 3; c++) L.instanceColor!.array[c] = mix(wet[c], dead[c], dry); L.instanceColor!.needsUpdate = true; q.scale.y = 1 - 0.08 * dry; } });
};
/** the way a lid falls open or shut (rad) */
const lidUp = (s: number, t0: number) => 1.95 * Math.max(0, settle(s - t0, 9, 0.45));
/** the same view of a crate here and there: the picture that carries the take over the sea */
const lie = (p: V3, ry: number) => new THREE.Matrix4().compose(tri(p), Yaw(ry), ONE), inside = (m: THREE.Matrix4, q: V3): V3 => { const v = tri(q).applyMatrix4(m); return [v.x, v.y, v.z]; }, view = (m: THREE.Matrix4): [V3, V3, number] => [inside(m, [0, 1.5, 1.95]), inside(m, [0, 0.24, 0.02]), 50];

// ---------- 1 · the hiring table, the beetles, the leaf ----------
const FRAME0: [V3, V3, number] = [[0.75, 1.42, 4.05], [-0.42, 1.0, -3], 59], TX = -0.42, TZ = -1.0, BOSS: V3 = [TX + 0.36, 0.765, TZ + 0.1], BOSS_RY = FRONT + 0.3, STAMP: V3 = [TX - 0.62, 0.765, TZ + 0.12], PAPER: V3 = [TX - 0.42, 0.775, TZ + 0.02];
/** the pose of the first and the last picture */
const OFFER: Omit<Key, "t"> = { at: D(TX, TZ - 0.72), turn: 0.2, handR: [0.6, 0.95, 0.5], handL: [-1.0, 1.5, 0.5], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, 0], lean: [0, 0], head: { tilt: 0.05 }, face: F("lid", "smile", [0.5, -0.35], 0.05, 0.07) };
/** the table at w = seconds after the first picture (negative at the end of the film) */
const hiring = (g: THREE.Group, w: (s: number) => number): Play => {
  const table = put(model("work_table", M), [TX, 0.04, TZ], 0.1), board = put(sign(["LOWONGAN", "KERJA"], { scale: [1, 1] }), [TX - 1.02, 0.04, TZ - 1.0], 0.26), hat = model("straw_hat", { px: 2 }), boss = realAnimal("toad", { size: 4.4 }), stamp = model("rubber_stamp", { px: 2 }), paper = put(mesh(new THREE.BoxGeometry(0.24, 0.006, 0.32), toon({ color: "#fdf6e4" })), PAPER, 0.16), seal = mesh(new THREE.CircleGeometry(0.05, 30).rotateX(-PI / 2), toon({ color: "#c8322c" }), [0.02, 0.0045, 0.06]);
  board.scale.setScalar(0.86); beast(boss, BOSS, BOSS_RY); seal.castShadow = false; seal.userData.noInk = true; paper.add(seal);
  const front = toads(24, 1, () => true), rest = toads(110, 0.3, (i) => i % 3 !== 1); g.add(table, board, hat, boss, stamp, paper, front, rest, contact(TX, TZ, 0.9, 0.06));
  const q0 = new THREE.Quaternion(), onBoss = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, BOSS_RY, 0.3, "YZX")), crown = add(BOSS, [Math.cos(BOSS_RY) * 0.15, 0.345, -Math.sin(BOSS_RY) * 0.15]);
  return (s, P, c) => {
    const t = w(s), hop = (i: number) => (t > T.cheer + 0.25 * r0(i, 12) ? HOP : null), f = 30 * (t + 4);
    front.at((i) => { const k = Math.floor(i / 4), j = i % 4, z = 1.75 - k * 0.8 - 0.2 * r0(i, 2), x = (z > -0.4 ? -0.62 : 0.78) + j * 0.62 + 0.14 * (r0(i, 1) - 0.5); return z < -0.4 && x > 2.2 ? null : { clip: hop(i) ?? SITS, f: i * 13 + f, p: [x, 0.045, z], ry: FRONT + 0.5 * (r0(i, 3) - 0.5), s: 4 + 0.7 * r0(i, 4) }; });
    rest.at((i) => { const k = Math.floor(i / 5), j = i % 5, z = -3.1 - k * 0.72 - 0.25 * r0(i, 6); return { clip: r0(i, 9) < 0.4 ? HOP : (hop(i) ?? SITS), f: i * 7 + f, p: [0.75 * Math.max(0, 1 + (z + 3.1) / 5) + 0.5 * Math.sin(z * 0.12) + (j - 2) * 0.54 + 0.16 * (r0(i, 5) - 0.5), 0.045, z], ry: FRONT + 0.5 * (r0(i, 7) - 0.5), s: 3.8 + 0.8 * r0(i, 8) }; });
    boss.at("idle", 12 + 30 * t, { eye: 1.1, look: [0, t < T.hat ? 0.3 : 0], lid: t > T.hat && t < T.hat + 0.16 ? 1 : 0 });
    // the hat flies from his hand to its head
    hold(hat, P[0].handL, c, [0.1, -0.05], -0.12, 0.05); hat.scale.setScalar(0.36); const u = clamp((t - 0.16) / (T.hat - 0.16)); if (u > 0) { q0.copy(hat.quaternion); const a = hat.position.toArray() as V3; hat.position.set(...arc(a, crown, 0.22, u)); hat.quaternion.copy(q0.slerp(onBoss, ease(u))); hat.position.y += 0.03 * swing(t - T.hat, 20, 0.3); }
    // the stamp: up, down on the contract, and it leaves its mark
    const k = clamp((t - 0.62) / 0.14); stamp.position.set(...STAMP); stamp.rotation.set(0, 0.4, 0); if (k > 0) { const h = add(m2(P[0].handR), [0, -0.15, 0.03]); stamp.position.set(...mix3(STAMP, h, ease(k))); } seal.visible = t > T.stamp;
  };
};
const LEAF: V3 = [4.6, 1.0, -4.0], SHIFT: V3 = [6.0, 0, -1.8], TW = 0.7, B1: V3 = [6.2, 0.03, -3.45], IN1: V3 = [-0.1, 0.6, 0.79], a1 = at(0);
/** the beetles: from where they come, where they sit on the leaf (share of its length, side, way, size), when they land */
const SEATS: [number, number, 1 | -1, number, number][] = [[0.3, 0.02, 1, 0.62, 4.0], [0.6, -0.03, 1, 0.68, 4.35], [0.86, 0.02, -1, 0.5, 4.7]];
const hook: Shot<Place> = shot(0, "kebun", MORNING, (s) => (s < 2.9 ? [0, 0.7, -3] : [5.4, 1, -4]), 8, [
  a1(0, ...FRAME0), a1(0.85, [-0.05, 1.4, 1.75], [-0.42, 1.02, -1.7], 57), a1(1.7, [0.75, 1.75, 1.35], [-0.35, 1.0, -1.6], 57), a1(2.45, [1.0, 1.95, 2.2], [-0.15, 1.2, -2.6], 58), a1(3.6, add([0.55, 2.1, 1.7], SHIFT), add([-0.2, 1.62, -5], SHIFT), 62), a1(4.5, add([0.4, 2.0, 1.2], SHIFT), add([-0.2, 1.66, -4], SHIFT), 60), a1(5.5, [6.0, 1.95, -1.55], [5.35, 1.72, -4.1], 56), a1(5.95, [6.0, 1.8, -1.3], [5.65, 1.02, -4.1], 58), a1(START[1], [6.05, 1.62, -1.35], [5.85, 0.72, -3.95], 59)], [
  who(0, DIA, { seed: 3, idle: 0.6, keys: [{ t: -5, ...OFFER }, { t: 0.12, k: 2.2, handL: [-0.85, 1.25, 0.95], face: F("dot", "smile", [0.4, -0.5], 0, 0.07) }, { t: 0.55, k: 1.7, lean: [0.02, 0.3], handRAt: d2(add(STAMP, [0, 0.2, 0])), handL: [-0.6, 0.6, 0.6], face: F("dot", "line", [-0.4, -0.6], 0.1, 0.03) }, { t: 0.82, k: 2, handRAt: d2(add(PAPER, [0.02, 0.5, 0.03])) }, { t: T.stamp - 0.07, k: 2.6, handRAt: d2(add(PAPER, [0.02, 0.17, 0.06])), face: F("line", "gnash", [0, -0.3], 0.3, 0) }, { t: 1.3, k: 1.5, handRAt: d2(add(PAPER, [0.02, 0.4, 0.03])), lean: [0, 0.05], face: F("arc", "grin", [0.3, 0], 0, 0.09) }, { t: 1.75, k: 1.3, face: F("shine", "laugh", [0, 0], 0, 0.1), handL: [-0.75, 1.15, 0.5] }, { t: 2.55, k: 1.8, face: F("ring", "o", [0.7, 0.6], -0.3, 0.14) }] }, -9, 3.6),
  who(0, TANI, { seed: 5, keys: [{ t: 2, at: D(-0.62 + SHIFT[0], -2.75 + SHIFT[2]), turn: -0.1, ...REST, face: F("lid", "smile", [-0.4, 0.4], 0, 0.06) }, { t: 3.95, k: 1.8, turn: 0.25, face: F("ring", "o", [0.4, 0.5], -0.25, 0.14), handR: [0.6, 1.1, 0.35], handL: [-0.6, 1.1, 0.35] }, { t: 4.6, k: 1.5, ...HEAD_, face: F("ring", "o", [0.3, 0.3], -0.2, 0.12) }, { t: 5.5, k: 1.1, head: { tilt: 0.14 }, face: F("O", "wavy", [0.2, 0.2], -0.4, 0.1) }, { t: 5.95, k: 1.1, head: { tilt: -0.12 } }] }, 2.4),
], (g) => {
  const plays = [part(g, -9, 4.4, (q) => hiring(q, (s) => s)), part(g, 2.3, 9, (q) => {
    const bites: [number, 1 | -1, number][] = [[0.42, 1, 0.09], [0.46, 1, 0.11], [0.44, -1, 0.08], [0.475, -1, 0.07], [0.695, 1, 0.07], [0.733, 1, 0.09], [0.775, 1, 0.08], [0.72, -1, 0.07], [0.755, -1, 0.08]], N = 7, order = [0, 4, 1, 5, 2, 6, 3, 7, 8], stage = (k: number) => leaf(3.1, 0.74, { rise: 1.0, fall: 1.55, twist: TW, bites: bites.map(([b, sd, z], j) => [b, sd, z * clamp((k / N) * 3.2 - order[j] * 0.27)] as [number, 1 | -1, number]).filter((b) => b[2] > 0.012) });
    const top = new THREE.Group(), L = Array.from({ length: N + 1 }, (_, k) => stage(k)), l2 = leaf(2.4, 0.4, { rise: 1.25, fall: 2.3, bites: [[0.5, 1, 0.1], [0.6, -1, 0.12]], color: "#8fae4a" }), hole = burrow(B1, 0.24, IN1), own = stalk([LEAF[0] - 0.04, 0, LEAF[2] - 0.05], 2.5, 3), stool = stalk([8.35, 0, -5.0], 2.5, 8);
    top.position.set(...LEAF); top.rotation.set(0.2, -0.18, 0, "YXZ"); top.add(...L); l2.position.set(8.2, 0.7, -5.0); l2.rotation.set(-0.5, PI - 0.3, 0, "YXZ"); own.at(0.03); stool.at(-0.03); q.add(top, l2, hole, own, stool); g.userData.gate = hole.hole; top.updateMatrixWorld(true);
    const seats = SEATS.map(([s, side, dir, size, t1], i) => { const e = L[0].spot(s), b = new THREE.Object3D(), in_ = new THREE.Object3D(), o = bug(size, i); in_.rotation.y = dir > 0 ? PI / 2 : -PI / 2; b.add(in_); b.position.set(e.p[0] - Math.sin(e.a) * 0.03, e.p[1] + Math.cos(e.a) * 0.03, side); b.rotation.set(TW, 0, e.a, "ZXY"); top.add(b); b.updateWorldMatrix(true, true); const p = new THREE.Vector3(), r = new THREE.Quaternion(); in_.matrixWorld.decompose(p, r, new THREE.Vector3()); q.add(o); return { o, p, r, t1, a: [-3.5 + 1.1 * i, 4.3 + 0.5 * i, -11 + i] as V3 }; });
    // the others: over the field and down into the rows
    const flock = Array.from({ length: 11 }, (_, i) => ({ o: bug(0.42 + 0.16 * r0(i, 51), i + 5), a: [-6 + 9 * r0(i, 52), 3.6 + 2 * r0(i, 53), -13 + 4 * r0(i, 54)] as V3, b: [3.2 + 6.4 * r0(i, 55), 2.35 + 0.35 * r0(i, 56), -5.2 - 2.2 * r0(i, 57)] as V3, t0: 2.35 + 0.9 * r0(i, 58), d: 1.5 + 0.7 * r0(i, 59) })); q.add(...flock.map((b) => b.o));
    const flyTo = (o: ReturnType<typeof bug>, s: number, a: V3, b: V3, t0: number, t1: number, h: number, r?: THREE.Quaternion) => { const u = clamp((s - t0) / (t1 - t0)), p = arc(a, b, h, ease(u) * 0.35 + u * 0.65), k = 1 - ease((u - 0.86) / 0.14); o.position.set(p[0] + 0.12 * k * Math.sin(9 * s + a[0]), p[1] + 0.1 * k * Math.sin(11 * s + a[1]), p[2]); o.quaternion.copy(Yaw(Math.atan2(b[0] - a[0], b[2] - a[2]))); if (r) o.quaternion.slerp(r, 1 - k); return u; };
    return (s) => {
      const k = Math.round(N * ease((s - T.bites) / 1.5)); L.forEach((m, i) => (m.visible = i === k)); top.position.y = LEAF[1] + SEATS.reduce((y, e) => y - 0.05 * swing(s - e[4], 9, 0.25), 0);
      for (const b of seats) { const u = flyTo(b.o, s, b.a, b.p.toArray() as V3, b.t1 - 1.6, b.t1, 0.7, b.r); b.o.position.y += top.position.y - LEAF[1]; b.o.at(s, 1 - ease((s - b.t1) / 0.22), s > T.bites - 0.2 && u >= 1 ? 1 : 0); b.o.visible = s > b.t1 - 1.6; }
      for (const b of flock) { const u = flyTo(b.o, s, b.a, b.b, b.t0, b.t0 + b.d, 0.8); b.o.at(s, 1 - ease((u - 0.97) / 0.03), 0); b.o.visible = s > b.t0; }
    };
  })]; return (s, P, c) => plays.forEach((f) => f(s, P, c));
}, { gate: { at: burrowAt(B1, 0.24, IN1), face: IN1, near: 0.36, fly: 1.2, from: 0.05 } });
/** the middle of the opening of a burrow */
function burrowAt(p: V3, r: number, face: V3): V3 { const n = Math.hypot(...face), R = 1.75 * r; return [p[0] + (face[0] / n) * R * 1.02, p[1] - 0.62 * R + (face[1] / n) * R * 1.02, p[2] + (face[2] / n) * R * 1.02]; }

// ---------- 2 and 6 · under the ground: every grub has a root between its jaws ----------
const UPHOLE: V3 = [1.15, 5.3, 0.9], UPFACE: V3 = [-0.12, -0.85, 0.5];
const roots = (i: number, cam: Shot["cam"], peep: boolean, fly: number): Shot<Place> => shot(i, "tanah", SOIL, [0, -0.5, 0], 10, cam, [], (g, set) => {
  const R = (set.userData.ROOTS as { curve: THREE.CatmullRomCurve3 }[]).map((q) => q.curve), at_: [V3, number][] = [[[0.95, -1.35, 3.0], 1.6], [[-1.1, 0.75, 2.2], 1.25], [[2.0, 0.5, 0.6], 1.2], [[-1.3, -2.0, 1.4], 1.5], [[2.4, -1.9, 0.2], 1.4], [[0.7, 2.3, -0.6], 1.1], [[-3.2, -0.6, -0.6], 1.2]], o = new THREE.Vector3(), best = new THREE.Vector3();
  const G = at_.map(([want, z], j) => { let d = 1e9; for (const c of R) for (let k = 0; k <= 40; k++) { c.getPointAt(k / 40, o); const e = o.distanceTo(tri(want)); if (e < d) { d = e; best.copy(o); } } const q = grub(j + 1), dir = best.x > 0.2 ? 1 : -1; q.scale.setScalar(z); q.rotation.set(0, dir > 0 ? 0.25 : PI - 0.25, 0.25 * (r0(j, 11) - 0.5), "YXZ"); q.position.copy(best).add(new THREE.Vector3(-0.17 * z * dir, 0.04 * z, 0.05)); g.add(q); return q; });
  const gate = mesh(new THREE.CircleGeometry(0.86, 44).rotateX(PI / 2), toon({ color: "#fff6d8", glow: 1, side: THREE.DoubleSide }), UPHOLE); gate.castShadow = false; gate.userData = { noInk: true, noAO: true }; g.add(gate); g.userData.gate = gate;
  // crumbs that the jaws let fall
  const crumbs = G.slice(0, 5).map((_, j) => jet(7, 0.035, "#f3dfae", { v: 0.4, g: 5, life: 0.7, wide: 1.6, seed: 40 + j })); g.add(...crumbs);
  // a toad looks in: an eye as big as the hole, and it cannot get through
  const eye = new THREE.Group(), lid = mesh(new THREE.SphereGeometry(0.8, 40, 20, 0, 2 * PI, 0, PI / 2), toon({ color: "#a8875a", side: THREE.DoubleSide })), low = lid.clone(); if (peep) { const ball = mesh(new THREE.SphereGeometry(0.74, 44, 30), toon({ color: "#e0a43a", spec: 0.6, glow: 0.35 })), slit = mesh(new THREE.SphereGeometry(0.4, 36, 24), toon({ color: "#1a1012", spec: 1 }), [0, 0, 0.42]), shine = mesh(new THREE.SphereGeometry(0.09, 16, 12), toon({ color: "#ffffff", glow: 1 }), [0.2, 0.2, 0.72]); slit.scale.set(1.25, 0.62, 0.9); eye.add(ball, slit, shine, lid, low); inkAll(eye, { px: 2.4, edges: false }); g.add(eye); }
  return (s) => { G.forEach((q) => q.at(s)); crumbs.forEach((q, j) => q.at(s + j, G[j].position.toArray() as V3, [0, -1, 0.2], 1)); if (!peep) return; const u = settle(s - T.eye, 10, 0.6) - ease((s - 40.02) / 0.22), blink = Math.max(0, 1 - Math.abs(s - 39.78) / 0.09); eye.visible = u > 0.02; eye.position.set(UPHOLE[0], UPHOLE[1] + mix(1.5, 0.42, u), UPHOLE[2]); eye.lookAt(0.5, -1.4 + 0.6 * Math.sin(5 * s), 5.4); lid.rotation.x = mix(-0.75, 0.05, blink); low.rotation.x = PI + mix(0.55, -0.05, blink); };
}, { gate: { at: UPHOLE, face: UPFACE, near: 0.62, fly, from: 0.02 } });
const c2 = at(1), under1 = roots(1, [c2(START[1], [0.3, 1.9, 5.5], [0.0, -0.5, 0.2], 67), c2(7.3, [0.7, 0.75, 6.1], [0.1, 0.15, 0], 68), c2(8.0, [0.95, 1.2, 5.2], [0.84, 3.6, 1.0], 68), c2(START[2], [1.05, 2.3, 4.2], [1.12, 4.4, 1.0], 68)], false, 0.95);

// ---------- 3 · the cane withers and dies ----------
const SX = -13.6, K3: V3 = [SX - 0.75, 0.04, -1.55], K3R = 0.18, crate3 = lie(K3, K3R), c3 = at(2);
const CANES = Array.from({ length: 11 }, (_, i) => ({ p: [SX - 2.3 + 0.46 * i + 0.1 * (r0(i, 61) - 0.5), 0.02, -4.45 + 0.35 * (i % 2) + 0.15 * r0(i, 62)] as V3, h: 2.35 + 0.35 * r0(i, 63), side: i < 5 ? 1 : i > 6 ? -1 : i % 2 ? 1 : -1, d: 0.3 * r0(i, 64) }));
const sick: Shot<Place> = shot(2, "kebun", MORNING, [SX, 0.8, -3.4], 7, [
  c3(START[2], [SX + 0.35, 0.42, 1.25], [SX + 0.1, 1.55, -4.4], 60), c3(9.45, [SX + 0.5, 1.35, 1.75], [SX + 0.15, 1.4, -4.4], 60), c3(10.35, [SX + 0.35, 1.5, 1.35], [SX + 0.2, 1.0, -4.0], 58), c3(11.05, inside(crate3, [0.05, 1.75, 1.75]), inside(crate3, [0.02, 0.5, -0.4]), 56), c3(START[3], inside(crate3, [0.0, 1.25, 0.85]), inside(crate3, [0, 0.2, 0]), 56)], [
  who(2, TANI, { seed: 5, keys: keys(2, [{ t: 0, at: D(SX + 1.05, -2.9), turn: -0.25, ...REST, handR: [0.42, 0.9, 0.4], elbowR: [1, -0.5, 0.2], face: F("ring", "wavy", [-0.5, 0.5], -0.4, 0.12) }, { t: 9.35, k: 1.3, handR: [0.55, 1.35, 0.35], handL: [-0.55, 1.35, 0.35], elbowR: [1, -0.2, 0], elbowL: [-1, -0.2, 0], face: F("O", "o", [-0.4, 0.4], -0.4, 0.13) }, { t: 10.3, k: 1.2, ...HEAD_, hip: 0.62, face: F("ring", "o", [-0.3, 0], -0.45, 0.14) }, { t: 10.85, k: 0.9, face: F("arc", "frown", [0, 0], -0.5, 0.06), handR: [0.3, 1.32, 0.42], handL: [-0.3, 1.32, 0.42], lean: [0, 0.2] }]) }),
  who(2, DIA, { seed: 3, keys: keys(2, [{ t: 0, at: D(SX - 1.55, -2.35), turn: 0.45, ...REST, handR: [0.18, 1.12, 0.5], elbowR: [1, -0.7, 0.2], face: F("lid", "line", [0.6, 0.2], 0.1, 0.05) }, { t: 10.3, k: 1.8, face: F("ring", "o", [0.7, -0.2], -0.2, 0.13), turn: 0.6 }, { t: T.idea - 0.08, k: 2.2, turn: 0.25, handR: [0.5, 1.95, 0.25], elbowR: [1, -0.2, 0], face: F("shine", "grin", [0, 0.2], 0, 0.14), head: { dy: 0.03 } }]) }),
], (g) => {
  const C = CANES.map((c, i) => stalk(c.p, c.h, 70 + i)), crate = toadCrate(0.0, 4), puffs = CANES.map((c, i) => { const d = dust(0.22, 20 + i); d.position.set(c.p[0] - c.side * 1.5, 0.1, c.p[2] + 0.2); return d; }), gate = mesh(new THREE.PlaneGeometry(1.0, 0.66).rotateX(-PI / 2), toon({ color: "#5a3a24" }), [0, 0.44, 0]); gate.castShadow = false; gate.userData = { noInk: true, noAO: true };
  put(crate, K3, K3R); crate.add(gate); g.userData.gate = gate; g.add(crate, ...C, ...puffs, contact(K3[0], K3[2], 0.8, 0.05));
  return (s) => {
    C.forEach((q, i) => { const c = CANES[i], dry = ease((s - T.wilt - 0.4 * c.d) / 0.65), t1 = T.die + 0.9 * c.d, u = clamp((s - t1) / 0.42), fall = 1.46 * u * u - 0.05 * Math.abs(swing(s - t1 - 0.42, 14, 0.3)); q.at(c.side * (0.02 + 0.2 * dry * settle(s - T.wilt - 0.3 * c.d, 5, 0.5) + fall * 0.86), dry); puffs[i].at(s - t1 - 0.4); });
    crate.lid.rotation.x = -lidUp(s, T.idea - 0.1);
  };
}, { gate: { at: inside(crate3, [0, 0.45, 0]), face: [Math.sin(K3R) * 0.5, 0.86, Math.cos(K3R) * 0.5], near: 0.2, fly: 0.95, from: 0.03 }, enter: 0.25 });

// ---------- 4 · Hawaii: toads into two crates of wet shavings ----------
const WIDE = 2.75, H1: V3 = [-0.62, 0.0, 0.25], H1R = 0.16, H2: V3 = [0.98, 0.0, -0.1], H2R = -0.2, crateH = lie(H1, H1R), /** lid = how far it is shut: under it they duck */ inCrate = (m: THREE.Matrix4, i: number, k: number, lid = 0): V3 => inside(m, [0.7 * (r0(i, k) - 0.5), 0.27 - 0.13 * lid + 0.06 * r0(i, k + 3), 0.46 * (r0(i, k + 1) - 0.5)]), c4 = at(3), HD: [number, number] = [0.12, -1.0], tub = lie(H2, H2R);
/** the toad in his hands: from the sand on his left, over, and down into a crate; [taken, let go, where to] */
const CARRY: [number, number, V3][] = [[T.grab - 0.4, 12.2, inside(crateH, [0.05, 0.34, 0])], [12.55, 13.15, inside(tub, [0, 0.34, 0])]];
const beach: Shot<Place> = shot(3, "hawaii", DAY, [0.1, 0.5, -0.6], 7, [
  c4(START[3], [-0.35, 0.62, 1.55], [0.05, 1.3, -1.6], 62), c4(12.5, [0.95, 1.65, 3.7], [0.05, 0.95, -2.4], 60), c4(13.35, [0.35, 1.95, 3.1], [0.16, 0.55, -0.5], 58), c4(14.35, [-0.1, 1.75, 2.35], [-0.42, 0.42, 0.0], 56), c4(15.2, ...view(crateH)), c4(START[4], ...view(crateH))], [
  who(3, DIA, { seed: 3, keys: keys(3, [{ t: 0, at: D(HD[0] - 0.35, HD[1]), turn: -0.1, handR: [0.24, 0.86, 0.62], handL: [-0.24, 0.86, 0.62], elbowR: [1, -0.5, 0], elbowL: [-1, -0.5, 0], face: F("arc", "grin", [-0.2, -0.3], 0, 0.1) }, { t: 12.02, k: 1.6, lean: [0, 0.3], handR: [0.22, 0.75, 0.85], handL: [-0.22, 0.75, 0.85], face: F("dot", "smile", [-0.2, -0.7], 0, 0.06) }, { t: 12.32, k: 1.5, at: D(HD[0] + 0.25, HD[1] - 0.15), turn: 0.7, lean: [0, 0.25], hip: 0.85, handR: [0.22, 0.35, 0.7], handL: [-0.22, 0.35, 0.7], face: F("dot", "o", [0.4, -0.6], -0.1, 0.08) },
    { t: 12.6, k: 1.4, at: D(HD[0] + 0.55, HD[1] - 0.05), turn: 0.2, hip: 1.17, lean: [0, 0], handR: [0.24, 0.9, 0.62], handL: [-0.24, 0.9, 0.62], face: F("arc", "grin", [0.1, -0.3], 0, 0.1) }, { t: 12.98, k: 1.7, lean: [0, 0.3], handR: [0.22, 0.85, 0.85], handL: [-0.22, 0.85, 0.85], face: F("dot", "smile", [0.2, -0.7], 0, 0.06) }, { t: T.crates, k: 1.5, at: D(HD[0], HD[1]), turn: 0, lean: [0, 0], handR: [0.95, 0.85, 0.4], handL: [-0.95, 0.85, 0.4], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("lid", "grin", [0, 0], 0.05, 0.1) },
    { t: 14.0, k: 1.5, at: D(HD[0] - 0.3, HD[1] + 0.02), turn: -0.2, lean: [0, 0.16], handR: [0.72, 1.35, 0.5], elbowR: [1, -0.3, 0], handL: [-0.5, 0.75, 0.4], face: F("dot", "smile", [-0.1, -0.7], 0, 0.05) }, { t: 15.02, k: 1.5, lean: [0, 0.05], ...REST, face: F("arc", "smile", [0, -0.3], 0, 0.08) }]) }),
], (g) => {
  const a = put(toadCrate(WIDE, 3), H1, H1R), b = put(toadCrate(WIDE, 5), H2, H2R), A = toads(26, 0.8), wild = toads(16, 0.8), T1 = realAnimal("toad", { size: 3.4 }), can = model("water_jug", { px: 2 }), rain = jet(70, 0.015, "#d8f7f8", { v: 2.1, g: 7, life: 0.56, wide: 0.22, seed: 6 }), wet = shavings(60, 9, (r) => [0.7 * (r() - 0.5), 0.45 * r(), 0.4 * (r() - 0.5)], 1.2);
  g.add(a, b, A, wild, T1, can, rain, wet, contact(H1[0], H1[2], 0.8, 0.02), contact(H2[0], H2[2], 0.8, 0.02));
  return (s, P, c) => {
    A.at((i) => ({ clip: SITS, f: i * 9 + 30 * s, p: inCrate(i % 2 ? crateH : tub, i, 25, ease((s - T.lid + 0.24) / 0.2)), ry: FRONT + 2 * (r0(i, 27) - 0.5), s: 3.1 }));
    // the ones on the sand hop about; two of them come to look
    wild.at((i) => { const side = i % 2 ? 1 : -1, x0 = side * (1.75 + 1.9 * r0(i, 71)), z0 = -3.2 + 3.6 * r0(i, 72), go = i % 3 === 0, d = go ? 0.75 * Math.max(0, s - 11.6 - 2 * r0(i, 73)) : 0, ry = side > 0 ? PI + 0.8 * (r0(i, 74) - 0.5) : 0.8 * (r0(i, 74) - 0.5), k = Math.min(d, 1.1); return { clip: go && d > 0 && d < 1.1 ? HOP : SITS, f: d > 0 && d < 1.1 ? hops(k * 2.2, 3.6) : i * 13 + 30 * s, p: [x0 + Math.cos(ry) * k, 0.02, z0 - Math.sin(ry) * k], ry, s: 3.4 + 0.7 * r0(i, 75) }; });
    const j = s < 12.36 ? 0 : 1, [, t1, to] = CARRY[j], hands = add(m2(mix3(P[0].handR, P[0].handL, 0.5)), [0, -0.13, 0.05]), u = clamp((s - t1) / 0.2); beast(T1, mix3(hands, to, u * u), FRONT + 0.15 * Math.sin(9 * s), u < 1 ? 0.12 * Math.sin(14 * s) : 0); T1.at(u < 1 ? "hop" : "idle", u < 1 ? 40 * s : 30 * s, { eye: 1.15 });
    const pour = sm(T.water - 0.1, T.water + 0.05, s) * (1 - sm(15.0, 15.08, s)), out = s > T.water - 0.45 && s < 15.3; can.visible = out; hold(can, P[0].handR, c, [0.04, -0.15 + 0.05 * pour], 0.15 + 1.75 * pour, 0.06); can.scale.setScalar(1.25); rain.at(s, add(m2(P[0].handR), [-0.24, -0.02, 0.05]), [-0.12, -0.1, 1], pour);
    wet.visible = true; wet.position.set(...inside(crateH, [0, 0.16, 0])); wet.rotation.y = H1R; for (const q of [a, b]) q.lid.rotation.x = -WIDE * (1 - ease((s - T.lid + 0.2) / 0.22) + 0.06 * Math.abs(swing(s - T.lid, 22, 0.3)));
  };
}, { match: true });

// ---------- 5 · the pen, two months, the old man, the ban, the flood, the harvest ----------
const PZ = PEN[2] - PEN_D / 2, C1: V3 = [6.0, 0.04, 12.5], C1R = 0.45, C2: V3 = [5.0, 0.04, 14.6], C2R = 1.1, crateA = lie(C1, C1R), crateB = lie(C2, C2R), clear = (x: number, z: number, L: readonly (readonly [number, number, number])[]) => L.every(([a, b, d]) => Math.hypot(x - a, z - b) > d);
const STAND = [[7.15, 12, 0.42], [9.85, 12.3, 0.42], [8.85, 11.5, 0.42], [C1[0], C1[2], 0.85], [C2[0], C2[2], 0.85]] as const;
/** where the first toads settle, and where the hundreds that follow do */
const FREE: V3[] = [], HEAPS: V3[] = [];
for (let i = 0; FREE.length < 52 && i < 2400; i++) { const x = PEN[0] - 3.6 + 7.2 * r0(i, 21), z = PEN[2] - 2.6 + 5.2 * r0(i, 22); if (clear(x, z, [...STAND, [POND[0], POND[2], 1.98]]) && FREE.every((q) => Math.hypot(q[0] - x, q[2] - z) > 0.42)) FREE.push([x, 0.03, z]); }
for (let i = 0; HEAPS.length < 560 && i < 6000; i++) { const x = PEN[0] - 3.72 + 7.44 * r0(i, 81), z = PEN[2] - 2.75 + 5.5 * r0(i, 82), k = HEAPS.length; if (clear(x, z, [...STAND.slice(0, 3), [C1[0], C1[2], 0.7], [C2[0], C2[2], 0.7]]) && (k > 380 || Math.hypot(x - POND[0], z - POND[2]) > 1.75)) HEAPS.push([x, 0.03 + 0.17 * Math.floor(k / 190), z]); }
/** on the way from a to b, u 0..1: one big leap, then along the ground */
const trip = (a: V3, b: V3, u: number, size: number, i: number, up = 0.55): Member => { const l = Math.min(0.42, 0.9 / Math.max(0.9, Math.hypot(b[0] - a[0], b[2] - a[2]))), v = clamp(u / l), p = mix3(a, b, u); p[1] = mix(a[1], b[1], v) + 4 * up * v * (1 - v); return { clip: HOP, f: hops(u * Math.hypot(b[0] - a[0], b[2] - a[2]), size) + i * 3, p, ry: way(b[0] - a[0], b[2] - a[2]), tip: v < 1 ? 0.5 * (0.5 - v) : 0, s: size }; };
const BANX = 0.0, BANZ = -3.75, HARV: V3 = [-3.0, 0.04, -2.75], B2: V3 = [-1.9, 0.03, -0.75], IN2: V3 = [0.05, 0.6, 0.79], c5 = at(4), grin = F("arc", "laugh", [0, 0], 0, 0.08), hmph = F("lid", "frown", [0.5, 0.1], 0.15, 0.03);
const zone = (s: number): V3 => (s < 29.35 ? [7.8, 0.8, 13] : [-1.6, 0.6, -4]);
/** the stick of the old man: he shakes it at the toads */
const SHAKES = [26.02, 26.34, 26.84, 27.02].flatMap((t): Key[] => [{ t, k: 2.2, handR: [0.5, 1.62, 0.25] }, { t: t + 0.14, k: 2.4, handR: [0.62, 1.3, 0.55] }]);
const yardLook = (s: number) => { const u = clamp((s - T.months) / 1.12); return u <= 0 || u >= 1 ? MORNING : mixLook(MORNING, NIGHT, 0.36 * (1 - Math.cos(4 * PI * u))); };
const strike = (t: number): Key[] => [{ t: t - 0.2, k: 1.7, handL: [-0.5, 1.62, 0.15], elbowL: [-1, 0, 0] }, { t: t - 0.05, k: 2.6, handL: [-0.7, 1.36, 0.52] }];
const yard: Shot<Place> = shot(4, "kebun", yardLook, zone, 10, [
  c5(START[4], ...view(crateA)), c5(15.95, ...view(crateA)), c5(17.45, [8.7, 3.0, 20.9], [7.5, 1.0, 11], 58), c5(18.2, [8.75, 2.75, 20.0], [7.7, 0.9, 11.5], 58), c5(18.95, [8.95, 1.72, 17.45], [8.6, 0.02, 14.2], 50), c5(20.35, [8.9, 1.74, 17.25], [8.6, 0.05, 14.1], 50), c5(21.7, [8.3, 4.6, 20.8], [7.9, 0.35, 12.7], 60), c5(22.55, [8.4, 4.3, 20.2], [8.0, 0.4, 12.6], 59),
  c5(23.35, [9.7, 2.15, 17.0], [9.25, 1.2, 11.9], 52), c5(24.1, [9.6, 2.1, 16.6], [9.2, 1.2, 11.9], 52), c5(25.0, [8.15, 2.2, 14.9], [7.98, 1.2, 9.5], 52), c5(25.95, [8.05, 1.75, 12.7], [7.98, 1.15, 9.5], 50), c5(27.5, [8.02, 1.72, 12.4], [7.98, 1.17, 9.5], 50), c5(28.3, [8.5, 2.35, 15.0], [8.15, 1.05, 9.8], 56), c5(28.75, [8.4, 2.35, 14.8], [8.0, 1.05, 9.6], 56),
  { ...c5(29.1, [5.4, 3.2, 8.8], [1.6, 1.0, -1.6], 60), via: true }, c5(29.5, [1.25, 1.75, 1.2], [0.0, 1.05, -3.9], 57), c5(30.8, [1.1, 1.7, 0.8], [0.05, 1.05, -3.9], 57), c5(31.6, [0.75, 2.15, 1.7], [0.3, 0.8, -3.8], 58), c5(32.9, [0.5, 4.3, 3.3], [0.0, 0.0, -8.6], 62), c5(34.05, [0.35, 3.9, 0.6], [-0.1, 0.0, -10.5], 62), c5(35.0, [0.35, 0.62, -4.55], [0.62, 0.36, -7.4], 50), c5(35.8, [0.45, 0.6, -4.75], [0.72, 0.38, -7.4], 49),
  c5(36.56, [-2.6, 1.6, 3.7], [-3.0, 0.62, -3.0], 58), c5(37.75, [-2.9, 1.7, 4.0], [-2.95, 0.64, -3.0], 57), c5(38.35, [-1.9, 1.62, 2.7], [-1.75, 0.5, -1.9], 56), c5(START[5], [-1.9, 1.3, 1.9], [-1.9, 0.0, -0.9], 58)], [
  /* 0 */ who(4, KAKEK, { seed: 9, words: says(26, 27.6, 4), keys: keys(4, [{ t: 0, at: D(7.95, PZ - 1.0), turn: 0.15, handR: [0.7, 0.7, 0.35], handL: REST.handL, elbowL: REST.elbowL, face: F("lid", "frown", [0, -0.3], 0.2, 0) }, { t: 24.75, k: 1.6, handR: [0.6, 1.5, 0.2], elbowR: [1, 0, 0], handL: [-0.75, 1.15, 0.3], face: F("chevron", "gnash", [0, -0.1], 0.25, 0) }, { t: 25.3, k: 1.3, turn: -0.2, face: F("chevron", "frown", [-0.4, -0.3], 0.3, 0) }, { t: 25.85, k: 1.6, turn: 0.1, lean: [0, 0.1], face: F("chevron", "o", [0, -0.1], 0.3, 0) }, ...SHAKES, { t: 27.24, k: 2, handR: [0.75, 1.1, 0.35], lean: [0, -0.03], face: F("ring", "line", [0, 0.6], -0.1, 0.14) }, { t: 27.9, k: 1.2, face: F("dot", "frown", [0.6, 0], -0.1, 0.05), turn: 0.45 }, { t: 28.4, k: 0.8, turn: 0.0, handR: [0.62, 0.6, 0.35], handL: REST.handL, elbowL: REST.elbowL, hip: 1.08, head: { tilt: 0.1, dy: -0.02 }, face: F("lid", "frown", [-0.2, -0.4], -0.35, 0.05) }]) }, -9, 30),
  /* 1 */ who(4, DIA, { seed: 3, keys: keys(4, [{ t: 0, at: D(7.15, 12.0), turn: -0.35, handR: [0.6, 0.75, 0.45], handL: [-0.6, 0.7, 0.35], face: F("lid", "smile", [-0.5, -0.35], 0, 0.06) }, { t: 17.0, k: 1.3, turn: 0.1, handR: [0.7, 1.2, 0.45], handL: [-0.7, 1.2, 0.45], elbowR: [1, -0.5, 0], elbowL: [-1, -0.5, 0], face: F("arc", "grin", [0, 0], 0, 0.1) }, { t: T.mate, k: 1.6, turn: 0.4, handL: [-0.85, 0.95, 0.7], elbowL: [-1, 0, 0], handR: REST.handR, elbowR: REST.elbowR, face: F("dot", "o", [0.6, -0.5], 0, 0.08) }, { t: 21.2, k: 1.2, handL: [-0.6, 0.9, 0.4], handR: [0.6, 0.9, 0.4], elbowL: [-1, -0.4, 0], elbowR: [1, -0.4, 0], turn: 0.1, face: F("ring", "o", [0, -0.5], -0.1, 0.12) }, { t: 22.95, k: 1.6, ...UP, face: grin }, { t: 24.3, k: 1, ...REST, face: F("lid", "smile", [0, 0], 0, 0.07) }, { t: T.shun, k: 1.3, turn: -0.5, face: hmph, handR: [0.12, 0.95, 0.42], handL: [-0.12, 0.88, 0.45], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0] }]) }, -9, 29.5),
  /* 2 */ who(4, TANI, { seed: 5, jumps: [23.05, 23.5, 23.95].map((t) => ({ t: t - START[4], h: 0.42 })), keys: keys(4, [{ t: 0, at: D(9.85, 12.3), turn: -0.3, ...REST, face: F("dot", "smile", [-0.5, -0.4], 0, 0.06) }, { t: 21.0, k: 1.3, face: F("ring", "o", [0, -0.5], -0.2, 0.13), handR: [0.6, 1.0, 0.4], handL: [-0.6, 1.0, 0.4], turn: 0 }, { t: 22.88, k: 1.7, turn: -0.2, ...UP, face: grin }, { t: 24.5, k: 1.1, turn: -0.4, ...REST, face: F("lid", "line", [-0.6, 0], 0.1, 0.04) }, { t: 26.4, k: 1.4, turn: -1.9, face: F("dot", "o", [0, 0], -0.1, 0.08) }, { t: T.shun, k: 1.2, at: D(10.75, 12.7), turn: 0.35, face: hmph, handR: [0.12, 0.95, 0.42], handL: [-0.12, 0.88, 0.45], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0] }]) }, -9, 29.5),
  /* 3 */ who(4, TANI2, { seed: 7, jumps: [23.2, 23.7].map((t) => ({ t: t - START[4], h: 0.36 })), keys: keys(4, [{ t: 0, at: D(8.85, 11.5), turn: -0.1, ...REST, face: F("dot", "smile", [-0.3, -0.4], 0, 0.06) }, { t: 21.3, k: 1.3, face: F("ring", "o", [0, -0.5], -0.2, 0.13), handR: [0.6, 1.0, 0.4], handL: [-0.6, 1.0, 0.4] }, { t: 22.98, k: 1.7, handR: [0.6, 2.0, 0.1], handL: [-0.62, 1.95, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: grin }, { t: 24.6, k: 1.1, ...REST, turn: 0.4, face: F("lid", "line", [0.6, 0], 0.1, 0.04) }, { t: 26.3, k: 1.4, turn: 2.2, face: F("dot", "o", [0, 0], -0.1, 0.08) }, { t: T.shun + 0.1, k: 1.2, at: D(9.75, 11.75), turn: 0.6, face: hmph, handR: [0.12, 0.95, 0.42], handL: [-0.12, 0.88, 0.45], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0] }]) }, -9, 29.5),
  /* 4 */ who(4, TANI3, { seed: 11, keys: keys(4, [{ t: 0, at: D(12.8, 9.1), turn: -1.4, ...REST, face: F("dot", "line", [-0.4, 0], 0.05, 0.05) }, { t: 24.35, k: 1, at: D(9.35, 9.25), run: true, stepT: 0.2, face: F("dot", "o", [-0.5, 0], 0, 0.08) }, { t: 25.9, k: 1.3, turn: -1.0, face: F("dot", "line", [-0.6, 0], 0, 0.06) }, { t: 26.95, k: 1.5, face: F("ring", "wavy", [-0.6, 0], -0.2, 0.12), lean: [-0.08, 0] }, { t: T.shun, k: 1.2, lean: [0, 0], at: D(11.9, 9.3), face: hmph, stepT: 0.24 }]) }, -9, 29.5),
  /* 5 */ who(4, PAK, { seed: 13, keys: keys(4, [{ t: 0, at: D(-0.98, -3.45), turn: 0.45, ...REST, handL: [-0.6, 1.6, 0.4], face: F("line", "gnash", [0.5, 0], 0.3, 0) }, ...strike(29.65), ...strike(T.ban), ...strike(T.ban + 0.28), { t: T.forbid + 0.1, k: 1.7, turn: 0.2, handL: [-0.62, 0.5, 0.3], elbowL: [-1, -0.4, 0], handR: [0.5, 1.4, 0.75], elbowR: [1, -0.4, 0.3], face: F("chevron", "o", [0.2, 0], 0.3, 0) }, { t: 31.05, k: 1.7, turn: 0.85, handL: [-0.4, 1.35, 0.85], handR: [0.4, 1.35, 0.85], elbowL: [-1, -0.3, 0], face: F("ring", "o", [0.7, 0], -0.2, 0.14) }, { t: T.push + 0.12, k: 2, at: D(-1.55, -3.0), handR: [0.7, 1.7, 0.3], handL: [-0.7, 1.7, 0.3], lean: [0.2, -0.1], face: F("ring", "o", [0.6, -0.3], -0.35, 0.16) }, { t: 32.3, k: 1.2, lean: [0, 0], at: D(-2.1, -2.9), turn: 0.6, ...HEAD_, face: F("O", "wavy", [0.4, -0.5], -0.4, 0.12) }]) }, 29.3, 36.05),
  /* 6 */ who(4, TANI, { seed: 5, jumps: [{ t: 32.6 - START[4], h: 0.4 }, { t: 33.3 - START[4], h: 0.4 }], keys: keys(4, [{ t: 0, at: D(5.2, -1.2), turn: -1.7, ...REST, face: F("chevron", "gnash", [-0.5, 0], 0.3, 0) }, { t: 30.72, k: 1.2, at: D(1.05, -2.95), run: true, stepT: 0.17, handR: [0.35, 1.35, 0.6], handL: [-0.35, 1.35, 0.6] }, { t: T.push - 0.12, k: 2.2, turn: -2.3, lean: [0, 0.35], handR: [0.32, 1.2, 1.05], handL: [-0.32, 1.2, 1.05], elbowR: [1, -0.2, 0], elbowL: [-1, -0.2, 0], face: F("line", "gnash", [-0.4, 0], 0.35, 0) }, { t: 31.95, k: 1.5, at: D(1.75, -2.75), turn: -0.5, lean: [0, 0], ...UP, face: grin }]) }, 29.3, 36.05),
  /* 7 */ who(4, TANI2, { seed: 7, jumps: [{ t: 32.8 - START[4], h: 0.4 }, { t: 33.5 - START[4], h: 0.4 }], keys: keys(4, [{ t: 0, at: D(6.4, -0.6), turn: -1.7, ...REST, face: F("chevron", "o", [-0.5, 0], 0.3, 0) }, { t: 30.8, k: 1.2, at: D(1.95, -2.1), run: true, stepT: 0.17, handR: [0.5, 1.75, 0.4], handL: [-0.5, 1.0, 0.5], face: F("chevron", "laugh", [-0.5, 0], 0.3, 0) }, { t: 32.0, k: 1.5, at: D(2.5, -2.9), turn: -0.6, ...UP, face: grin }]) }, 29.3, 36.05),
  /* 8 */ who(4, TANI, { seed: 5, keys: keys(4, [{ t: 0, at: D(HARV[0] + 1.66, -2.55), turn: -0.75, ...REST, face: F("dot", "smile", [-0.6, -0.3], 0, 0.07) }, { t: 37.42, k: 1.6, face: F("ring", "wavy", [-0.6, -0.1], -0.2, 0.12), handR: [0.55, 1.1, 0.4], handL: [-0.55, 1.1, 0.4] }, { t: T.shrug - 0.06, k: 1.8, turn: 0.0, handR: [1.0, 1.0, 0.35], handL: [-1.0, 1.0, 0.35], elbowR: [1, -0.8, 0], elbowL: [-1, -0.8, 0], head: { tilt: 0.12, dy: 0.05 }, face: F("O", "frown", [0, 0], -0.35, 0.13) }]) }, 36.05, 99),
  /* 9 */ who(4, TANI2, { seed: 7, keys: keys(4, [{ t: 0, at: D(HARV[0] + 0.72, -3.2), turn: 0.5, handR: [0.35, 1.25, 0.62], handL: [-0.35, 1.25, 0.62], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("line", "gnash", [0, -0.4], 0.2, 0.02) }, { t: 36.75, k: 1.7, lean: [0, 0.3], handR: [0.35, 0.95, 0.85], handL: [-0.35, 0.95, 0.85] }, { t: 37.25, k: 1.4, lean: [0, 0], ...REST, turn: 0.1, face: F("dot", "o", [0.3, -0.5], -0.1, 0.08) }, { t: 37.8, k: 1.2, handR: [0.3, 1.75, 0.3], elbowR: [1, 0, 0], head: { tilt: -0.1 }, face: F("lid", "wavy", [0.2, -0.4], -0.1, 0.07) }]) }, 36.05, 99),
  /* 10 */ who(4, DIA, { seed: 3, keys: keys(4, [{ t: 0, at: D(HARV[0] - 1.58, -2.6), turn: 0.7, handR: [0.18, 1.12, 0.5], elbowR: [1, -0.7, 0.2], handL: REST.handL, face: F("lid", "smile", [0.6, -0.3], 0.05, 0.08) }, { t: 37.42, k: 1.7, face: F("ring", "line", [0.6, -0.2], -0.2, 0.14), handR: [0.55, 1.0, 0.35], head: { dy: 0.04 } }, { t: 38.1, k: 1.2, face: F("dot", "wavy", [0.3, 0], -0.2, 0.08) }]) }, 36.05, 99),
], (g) => {
  const plays = [part(g, 0, 29.6, (q) => {
    // the pen: two crates open, a hundred hop out; two of them have eggs; two months later they are everywhere
    const a = put(toadCrate(0, 3), C1, C1R), b = put(toadCrate(0, 5), C2, C2R), stick = model("walking_stick", { px: 2.4 }), A = toads(FREE.length + 12, 0.8), B = toads(HEAPS.length, 0.15), she = realAnimal("toad", { size: 4.8 }), he = realAnimal("toad", { size: 3.7 }), rider = realAnimal("toad", { size: 3.0 });
    q.add(a, b, stick, A, B, she, he, rider, contact(C1[0], C1[2], 0.8, 0.05), contact(C2[0], C2[2], 0.8, 0.05));
    const eggs = [0, 1].map((k) => { const n = 150, pts = Array.from({ length: 40 }, (_, i) => { const u = i / 39, w = 0.35 + 5.6 * u + k * 2.6, R = 0.32 + 0.95 * u; return new THREE.Vector3(POND[0] + 0.05 + R * Math.cos(w), 0.075 + 0.012 * Math.sin(9 * u), POND[2] + 0.15 + 0.82 * R * Math.sin(w)); }), curve = new THREE.CatmullRomCurve3(pts), tube = mesh(new THREE.TubeGeometry(curve, 240, 0.034, 10), toon({ color: "#f2fbff", opacity: 0.32, spec: 0.9 })), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.017, 10, 8), toon({ color: "#1c1418" }), n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const p = curve.getPointAt(i / (n - 1)); beads.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); } tube.castShadow = beads.castShadow = false; tube.userData = { noInk: true, noAO: true }; beads.frustumCulled = false; q.add(tube, beads); return { tube, beads, n, total: tube.geometry.index!.count }; });
    const tads = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color: "#2a1c1c", spec: 0.6 }), 110), o = new THREE.Object3D(); tads.frustumCulled = false; tads.castShadow = false; q.add(tads);
    const birth = HEAPS.map((_, i) => T.many + 2.05 * (i / HEAPS.length) ** 0.75), from = HEAPS.map((h, i) => { const w = Math.atan2(h[2] - POND[2], h[0] - POND[0]) + 0.9 * (r0(i, 92) - 0.5); return [POND[0] + 1.5 * Math.cos(w), 0.02, POND[2] + 1.5 * Math.sin(w)] as V3; });
    return (s, P, c) => {
      a.lid.rotation.x = -lidUp(s, T.open); b.lid.rotation.x = -lidUp(s, T.open + 0.25);
      A.at((i) => { const box = i % 2 ? crateA : crateB, home = inCrate(box, i, 25, 1 - ease((s - T.open - (i % 2 ? 0 : 0.25)) / 0.22)), size = 3.2 + 0.8 * r0(i, 24), t0 = T.out + 0.026 * i; if (i >= FREE.length || s < t0) return { clip: SITS, f: i * 9 + 30 * s, p: home, ry: FRONT + 2 * (r0(i, 27) - 0.5), s: 3.1 }; const to = FREE[i], u = (s - t0) / (0.5 + 0.24 * Math.hypot(to[0] - home[0], to[2] - home[2])); return u < 1 ? trip(home, to, u, size, i, 0.7) : { clip: SITS, f: i * 11 + 30 * s, p: to, ry: way(to[0] - home[0], to[2] - home[2]), s: size }; });
      B.at((i) => { const u = (s - birth[i]) / (0.35 + 0.16 * Math.hypot(HEAPS[i][0] - from[i][0], HEAPS[i][2] - from[i][2])), size = (3.0 + 0.9 * r0(i, 93)) * (0.28 + 0.72 * ease((s - birth[i]) / 1.1)); return u <= 0 ? null : u < 1 ? trip(from[i], HEAPS[i], u, size, i, 0.4) : { clip: SITS, f: i * 11 + 30 * s, p: HEAPS[i], ry: 6.28 * r0(i, 94), s: size }; });
      // the pair in the water, and what comes of it
      const bob = 0.012 * Math.sin(4 * s), pair: V3 = [POND[0] + 0.1, -0.05 + bob, POND[2] + 0.35]; beast(she, pair, FRONT + 0.75); she.at("idle", 30 * s, { eye: 1.1, lid: Math.abs(s - 19.3) < 0.08 ? 1 : 0 }); const up = sm(18.1, 18.45, s); beast(he, arc([POND[0] + 1.3, 0.02, POND[2] - 0.35], add(pair, [-0.09, 0.24, -0.1]), 0.35, up), mix(PI + 0.4, FRONT + 2 * PI + 0.75, up) , 0.08); he.at(up > 0 && up < 1 ? "hop" : "idle", up > 0 && up < 1 ? 30 * s : 30 * s + 40, { eye: 1.1, lid: Math.abs(s - 18.9) < 0.12 ? 1 : 0 });
      const spun = clamp((s - T.eggs) / 0.95), melt = 1 - sm(19.95, 20.4, s); for (const e of eggs) { e.tube.geometry.setDrawRange(0, Math.floor((e.total * spun) / 60) * 60); e.beads.count = Math.floor(e.n * spun); e.tube.visible = e.beads.visible = spun > 0.01 && melt > 0.02; e.tube.position.y = e.beads.position.y = -0.09 * (1 - melt); }
      const grow = sm(19.8, 20.3, s) * (1 - sm(21.0, 21.5, s)); tads.visible = grow > 0.01; for (let i = 0; i < 110; i++) { const w = 6.28 * r0(i, 95) + (i % 2 ? 1 : -1) * (0.8 + r0(i, 96)) * s, R = 0.5 + 1.05 * r0(i, 97); o.position.set(POND[0] + R * Math.cos(w), 0.055, POND[2] + 0.92 * R * Math.sin(w)); o.rotation.set(0, -w + 0.4 * Math.sin(20 * s + i), 0); o.scale.set(0.022, 0.016, 0.055).multiplyScalar(grow * (0.7 + 0.6 * r0(i, 98))); o.updateMatrix(); tads.setMatrixAt(i, o.matrix); } tads.instanceMatrix.needsUpdate = true;
      const up_ = sm(24.65, 24.95, s) - sm(27.25, 27.6, s); hold(stick, P[0].handR, c, [0, mix(-0.72, -0.3, up_)], -0.5 * up_, 0.03);
      // one toad jumps from the fence on his hat, and stays there
      const crown = onHead(P[0], KAKEK, c, 0.62), hat = m2(crown.p), rail: V3 = [8.55, 0.98, PZ], u = clamp((s - T.onHat + 0.34) / 0.34); beast(rider, u < 1 ? arc(rail, hat, 0.4, u) : hat, u < 1 ? way(hat[0] - rail[0], hat[2] - rail[2]) : FRONT + 0.35, u > 0 && u < 1 ? 0.6 * (0.5 - u) : 0); rider.at(u > 0 && u < 1 ? "hop" : "idle", u > 0 && u < 1 ? 6 : 30 * s, { eye: 1.15, lid: Math.abs(s - 27.75) < 0.1 || Math.abs(s - 25.4) < 0.08 ? 1 : 0 });
    };
  }), part(g, 28.6, 99, (q) => {
    // the ban, the push, the flood
    const board = sign(["DILARANG", "LEPAS KODOK"]), mallet = model("mallet", M), cloudy = dust(0.45, 7), N = 430, S = toads(N, 0.26), near_ = toads(70, 0.8), eater = realAnimal("toad", { size: 4.4 }), tng = tongue(), b1 = bug(0.34, 2), b2 = bug(0.34, 6), blade = leaf(1.35, 0.26, { rise: 0.9, fall: 1.7, twist: 0.9 }); cloudy.position.set(BANX, 0.15, BANZ - 1.3);
    blade.position.set(1.62, 0.18, -6.9); blade.rotation.set(0.1, PI - 0.1, 0, "YXZ"); q.add(board, mallet, cloudy, S, near_, eater, tng, b1, b2, blade); blade.updateMatrixWorld(true);
    const perch = blade.localToWorld(tri(blade.spot(0.62).p)).add(new THREE.Vector3(0, 0.03, 0.02)).toArray() as V3, EAT: V3 = [0.32, 0.045, -6.75], mouth = (lunge: number): V3 => [EAT[0] + 0.3 + lunge, 0.335 + 0.1 * lunge, EAT[2] + 0.1];
    /** one of the flood: it comes from the yard, over the lane, and down the path; at the place of the eater it keeps to the other side */
    const one = (i: number, n: number, k0: number, first: number, last: number): Member => { const v = 3.9 + 1.5 * r0(i, k0), t0 = first + (last - first) * (i / n), z = 6.4 - v * (sNow - t0), x0 = 2.5 * (r0(i, k0 + 1) - 0.5); if (sNow < t0 - 0.2 || z < -36) return null; const near1 = sm(-2.6, -5.6, z), x = mix(x0, -0.72 + 0.24 * x0 * 2, near1) + 0.1 * Math.sin(z * 1.3 + i) + 0.5 * Math.sin(z * 0.12) * sm(-6, -20, z) + (z < -9 ? 0.72 * sm(-9, -14, z) : 0), size = 3.5 + 0.9 * r0(i, k0 + 2); return { clip: HOP, f: hops(6.4 - z, size) + 7 * i, p: [x, 0.045 + (z < BANZ + 0.2 && z > BANZ - 1.4 ? 0.09 : 0), z], ry: PI / 2 + 0.35 * (r0(i, k0 + 3) - 0.5), s: size }; };
    let sNow = 0;
    return (s, P, c) => {
      sNow = s; const sink = [29.65, T.ban, T.ban + 0.28].reduce((h, t) => h - 0.05 * clamp((s - t) / 0.05), 0.15), fall = clamp((s - T.push) / 0.42), tip = 1.5 * fall * fall - 0.06 * Math.abs(swing(s - T.push - 0.42, 16, 0.3)) * (fall >= 1 ? 1 : 0); board.position.set(BANX, 0.02 + sink, BANZ); board.rotation.set(-tip, 0.05, 0); cloudy.at(s - T.push - 0.4);
      hold(mallet, P[5].handL, c, [0, -0.02], -0.35 - 1.0 * [29.65, T.ban, T.ban + 0.28].reduce((h, t) => h + sm(t - 0.12, t, s) * (1 - sm(t + 0.02, t + 0.14, s)), 0), 0.05); mallet.visible = s < 31.0; if (s >= 30.45) { mallet.position.y -= 0.12; }
      S.at((i) => one(i, N, 101, T.flood, 34)); near_.at((i) => one(i + 7, 77, 111, T.flood - 0.1, 34.4));
      // it eats a beetle; then one more in the air
      const l1 = zap(s, T.zap), l2 = zap(s, T.zap2), lunge = 0.1 * Math.max(l1, l2), m = mouth(lunge), air: V3 = [1.02 - 0.5 * (s - T.zap2), 0.98 - 0.2 * (s - T.zap2), -6.6], A1 = s < T.zap ? perch : mix3(perch, m, clamp((s - T.zap) / 0.13)), A2 = s < T.zap2 ? air : mix3([1.02, 0.98, -6.6], m, clamp((s - T.zap2) / 0.13));
      beast(eater, add(EAT, [lunge * 0.8, 0, 0]), -0.32, 0.1 + 0.25 * lunge); const gulp = (t: number) => (s > t + 0.14 && s < t + 0.32 ? 1 : 0); eater.at("idle", 30 * s, { eye: 1.15, lid: Math.max(gulp(T.zap), gulp(T.zap2)), look: [0, 0.25] });
      tng.at(m, l1 > 0 ? (s < T.zap ? perch : A1) : A2, l1 > 0 ? (s < T.zap ? l1 : 1) : s < T.zap2 ? l2 : l2 > 0 ? 1 : 0);
      b1.visible = s < T.zap + 0.13; b1.position.set(...A1); b1.rotation.set(0.2, -PI / 2, 0); b1.at(s, 0, 1); b2.visible = s > 34 && s < T.zap2 + 0.13; b2.position.set(...A2); b2.rotation.set(0, -PI / 2, 0); b2.at(s, 1);
    };
  }), part(g, 35.8, 99, (q) => {
    // three harvests side by side: before, and after the toads
    const LAY = [7, 6, 6, 5, 5, 4, 3], per = LAY.reduce((x, y) => x + y, 0), spots: V3[] = []; LAY.forEach((n, r) => { for (let i = 0; i < n; i++) spots.push([0, 0.06 + r * 0.1, (i - (n - 1) / 2) * 0.112]); });
    const canes = many("cane_piece", per * 3, 1.5), Q = new THREE.Object3D(), marks = ["1934", "1935", "1936"].map((y, k) => { const b = sign(y, { ink: "#5a3420", scale: [0.9] }); b.scale.setScalar(0.36); put(b, [HARV[0] + (k - 1) * 0.98, 0.0, HARV[2] + 0.72], 0); return b; }), tape = mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 12).rotateZ(PI / 2).translate(0.5, 0, 0), toon({ color: "#d8342c", glow: 0.3 })), hole = burrow(B2, 0.24, IN2), puff_ = dust(0.2, 12); puff_.position.set(HARV[0] + 0.98, 0.15, HARV[2] + 0.3); inkAll(tape, { px: 1.6, edges: false });
    q.add(canes, ...marks, tape, hole, puff_, ...[-0.98, 0, 0.98].map((x) => contact(HARV[0] + x, HARV[2], 0.5, 0.05))); g.userData.gate = hole.hole;
    return (s) => {
      const land = T.harvest, u = clamp((s - land + 0.24) / 0.24); canes.at((i) => { const k = Math.floor(i / per), j = i % per, w = spots[j], late = k === 2 && j >= 24; if (late && s < land - 0.24) { const h: V3 = [HARV[0] + 0.72, 0.62 + 0.06 * Math.floor((j - 24) / 4), HARV[2] - 0.1 + 0.08 * ((j - 24) % 4)]; Q.position.set(...h); } else { const to: V3 = [HARV[0] + (k - 1) * 0.98, 0.04 + w[1], HARV[2] + w[2]]; Q.position.set(...(late && u < 1 ? mix3([HARV[0] + 0.72, 0.62 + 0.06 * Math.floor((j - 24) / 4), HARV[2] - 0.1 + 0.08 * ((j - 24) % 4)], to, u * u) : to)); } Q.rotation.set(0.4 * r0(i, 121), 0.05 * (r0(i, 122) - 0.5), 0); Q.scale.set(1.36, 1.7, 1.7); Q.updateMatrix(); return Q.matrix; });
      // a red tape from the first heap to the last: it lies level
      const l = ease((s - T.flat) / 0.4); tape.visible = l > 0.01; tape.position.set(HARV[0] - 1.42, 0.8, HARV[2] + 0.22); tape.scale.x = 2.84 * Math.max(0.01, l); puff_.at(s - land);
    };
  })]; return (s, P, c) => plays.forEach((f) => f(s, P, c));
}, { gate: { at: burrowAt(B2, 0.24, IN2), face: IN2, near: 0.32, fly: 0.95, from: 0.05 }, hits: [{ t: T.push + 0.42 - START[4], px: 12 }] });

// ---------- 6 · the grubs are safe ----------
const c6 = at(5), under2 = roots(5, [c6(START[5], [0.2, 2.2, 5.4], [0.2, -1.3, 0.4], 66), c6(39.72, [0.8, 0.1, 5.7], [0.45, 2.7, 0.9], 70), c6(40.0, [0.8, 0.3, 5.5], [0.7, 3.2, 0.9], 70), c6(START[6], [0.95, 1.8, 4.2], [1.05, 4.0, 0.9], 68)], true, 1.0);

// ---------- 7 · the field: ants, the goanna, the rats, the beetle ----------
const L3 = 3.3, LINE = 0.87 * L3, TRACK = new THREE.CatmullRomCurve3(([[-0.15, -19], [-0.15, -16.5], [-0.5, -14], [-0.85, -11.8], [-0.95, -10.2], [-0.72, -9.1], [-0.2, -8.6], [0.36, -8.42]] as [number, number][]).map(([x, z]) => new THREE.Vector3(x, 0.05, z))), TL = TRACK.getLength();
const onTrack = (d: number) => TRACK.getPointAt(clamp(d / TL)), headingAt = (d: number) => TRACK.getTangentAt(clamp(d / TL));
/** how far the goanna's neck has come: it runs up, slows to snap a beetle, comes on to the toad */
const BITE_D = TL, SNAP_D = TL - 1.05, went = (s: number) => (s < 44.5 ? mix(LINE + 0.2, SNAP_D - 0.12, 1 - (1 - clamp((s - T.lizard) / 1.8)) ** 1.35) : s < 45.12 ? mix(SNAP_D - 0.12, SNAP_D, ease((s - 44.5) / 0.4)) : mix(SNAP_D, BITE_D, ease((s - 45.12) / 0.8)));
const bend = (s: number, d: number, t: number) => { const live = 1 - sm(T.dead, T.dead + 0.4, t); return live * (0.1 * Math.sin(d * 3.1 - s * 7) * sm(0.1, 0.5, s) * (0.4 + s)); };
const goannaPose = (s: number) => {
  const d = went(s), roll = PI * ease((s - T.dead) / 0.42), up: V3 = [0.86 * Math.sin(roll), Math.cos(roll) || 1e-4, -0.5 * Math.sin(roll)], hump = 0.16 * Math.sin(roll), line: V3[] = [], sick = sm(T.poison, T.poison + 0.3, s) * (1 - sm(T.dead + 0.1, T.dead + 0.4, s)), shake = 0.022 * sick * Math.sin(46 * s), n = 24;
  const point = (u: number): V3 => { const q = d - u * LINE, p = onTrack(q), h = headingAt(q), b = bend(u, q, s) + shake * Math.sin(9 * u + 1), live = 0.012 + 0.08 * (1 - clamp((u - 0.3) / 0.35)) + 0.045 * (1 - clamp(u / 0.15)), dead = 0.018 + 0.046 * (1 - clamp((u - 0.32) / 0.4)); return [p.x + h.z * b, 0.05 + L3 * mix(live, dead, roll / PI) + hump * (1 - 0.7 * u), p.z - h.x * b]; };
  for (let i = 0; i <= n; i++) line.push(point(i / n));
  // each foot stands still until its body has passed it, then steps on
  const feet = [0, 1, 2, 3].map((i): V3 => { const front = i < 2, side = i % 2 ? 1 : -1, u = front ? 0.13 : 0.36, S = 0.78, ph = [0, 0.5, 0.5, 0][i], w = (d - u * LINE + 0.1) / S - ph, k = Math.floor(w + 0.5), v = w - k, go = ease((v - 0.05) / 0.45), at_ = (j: number): V3 => { const q = (j + ph) * S, p = onTrack(q), h = headingAt(q), lat = (front ? 0.36 : 0.4) * side; return [p.x - h.z * lat, 0.07, p.z + h.x * lat]; }, p = mix3(at_(k), at_(k + 1), go); p[1] += 0.12 * Math.sin(PI * go);
    if (roll > 0.01) { const c = point(u), h = headingAt(d - u * LINE), lat = 0.2 * side, tw = 0.03 * Math.sin(30 * s + i * 2) * (1 - sm(49.3, 49.9, s)), q: V3 = [c[0] + h.z * lat, c[1] + 0.33 + tw, c[2] - h.x * lat]; return mix3(p, q, ease((roll - 0.4) / 2.2)); } return p; });
  const snap = clamp((s - 44.6) / 0.25) * (1 - clamp((s - T.snap) / 0.06)), gape = clamp((s - 45.75) / 0.25) * (1 - 0.18 * clamp((s - T.bite) / 0.06)), jaw = Math.max(snap, s > 45.75 ? mix(gape * 0.95, 0.75 + 0.2 * Math.sin(20 * s) * sick, clamp((s - T.poison) / 0.3)) : 0), dip = -0.42 * (sm(44.5, T.snap, s) - sm(T.snap + 0.1, 45.3, s)) - 0.2 * (sm(45.7, T.bite, s) - sm(T.bite + 0.05, 46.6, s)), chewing = s > T.snap && s < 45.5 ? 0.25 * Math.abs(Math.sin(18 * (s - T.snap))) : 0;
  return { line, up, feet, head: [0.12 * sm(45.5, 46, s) + 0.16 * sick * Math.sin(38 * s), mix(0.16 * sm(45.3, 46, s) + dip + 0.12 * swing(s - T.bite, 11, 0.2) + 0.25 * sick, -0.15, roll / PI)] as [number, number], jaw: mix(jaw + chewing, 0.55, roll / PI), tongue: roll > 1.5 ? 1 : s < 45.6 && s > 43.4 ? Math.max(0, Math.sin(7 * s)) ** 4 : 0, lid: roll > 2 ? 0.85 : sick > 0.1 ? -0.2 : 0 };
};
const REST_T: V3 = [0.78, 0.045, -7.72], HERO: V3 = [1.28, 0.02, -8.75], LB: V3 = [-1.62, 0.78, -6.75], LBR = 0.12, SPOT = 0.6, c7 = at(6);
/** the leaf of the last beetle: the hole it bites is the way into the west */
const lastLeaf = () => { const l = leaf(1.9, 0.66, { rise: 1.12, fall: 1.35, twist: 1.42, bites: [[0.36, 1, 0.09], [0.2, -1, 0.08]] }); l.position.set(...LB); l.rotation.set(0, LBR, 0, "YXZ"); l.updateMatrixWorld(true); return l; };
/** the opening in it: worked out from the same curve as leaf() */
const HOLE = (() => { const n = 260, L = 1.9; let x = 0, y = 0; for (let i = 0; i < Math.floor(SPOT * n); i++) { const a = 1.12 - 1.35 * (i / n) ** 2; x += (Math.cos(a) * L) / n; y += (Math.sin(a) * L) / n; } return [LB[0] + Math.cos(LBR) * x, LB[1] + y, LB[2] - Math.sin(LBR) * x + 0.1] as V3; })();
const field: Shot<Place> = shot(6, "kebun", MORNING, (s) => (s < 53.5 ? [0, 0.4, -8.4] : [-0.3, 0.6, -8]), 7, [
  c7(START[6], [0.42, 0.34, -4.8], [0.05, 0.2, -6.4], 50), c7(41.75, [0.3, 0.42, -4.95], [0.02, 0.2, -6.45], 50), c7(42.9, [0.4, 0.85, -4.55], [0.02, 0.2, -6.9], 52), c7(44.0, [0.75, 0.98, -5.2], [-0.35, 0.42, -10.2], 58), c7(45.15, [0.95, 0.85, -6.3], [-0.05, 0.36, -9.0], 54), c7(46.2, [1.2, 0.86, -7.0], [0.42, 0.42, -8.7], 52), c7(47.6, [1.12, 0.78, -7.1], [0.5, 0.42, -8.6], 48), c7(48.75, [0.62, 1.35, -5.6], [0.02, 0.22, -8.9], 58),
  c7(50.1, [0.75, 0.9, -5.7], [0.45, 0.25, -8.0], 50), c7(51.15, [0.72, 0.82, -6.0], [0.55, 0.25, -7.9], 48), c7(51.9, [0.55, 0.85, -6.5], [1.12, 0.55, -8.8], 54), c7(52.95, [0.45, 1.0, -6.0], [0.7, 0.6, -8.8], 56), c7(54.2, [0.12, 2.5, -4.5], [0.0, 0.1, -9.0], 60), c7(55.6, [0.05, 2.3, -4.8], [0.0, 0.12, -8.9], 60), c7(56.75, add(HOLE, [0.2, 0.18, 1.75]), add(HOLE, [0.05, 0.02, 0]), 50), c7(57.6, add(HOLE, [0.08, 0.08, 1.35]), add(HOLE, [0.02, 0, 0]), 50), c7(START[7], add(HOLE, [0.05, 0.05, 1.2]), HOLE, 50)], [], (g) => {
  const plays = [part(g, 39, 46.1, (q) => {
    // the ants carry a beetle home; three toads lick them up
    const ants = many("meat_ant", 40, 1.4), Q = new THREE.Object3D(), prey = bug(0.2, 3), EAT: [V3, number][] = [[[-0.86, 0.045, -7.05], -0.5], [[0.2, 0.045, -7.25], FRONT + 0.1], [[0.98, 0.045, -6.85], PI + 0.55]], E = EAT.map(() => realAnimal("toad", { size: 3.7 })), X = EAT.map(() => tongue()); q.add(ants, prey, ...E, ...X);
    const ZAPS: [number, number][] = [[42.3, 0], [T.ants, 1], [42.8, 2], [43.0, 0], [43.2, 1], [43.42, 2]], walkU = (s: number) => 0.34 * (Math.min(s, 42.35) - 41) , spot_ = (u: number, i: number): V3 => [-1.75 + 3.3 * u + 0.09 * Math.sin(i * 2.1), 0.05, -6.05 - 0.5 * Math.sin(u * 3) - 0.13 * r0(i, 33)];
    /** which stretch of the line a lick takes: the one in front of that toad */
    const SLOT = [0, 2, 4, 1, 3, 5];
    /** which lick takes this ant; the last ones run for the rows */
    const fate = (i: number) => (i < 34 ? ZAPS[SLOT.indexOf(Math.floor((i / 34) * 6))] : null);
    return (s) => {
      const lick = X.map(() => 0), aim: V3[] = EAT.map(([p, ry]) => add(p, [Math.cos(ry) * 0.55, 0.05, -Math.sin(ry) * 0.55])), M_ = EAT.map(([p, ry]) => add(p, [Math.cos(ry) * 0.23, 0.205, -Math.sin(ry) * 0.23])); ZAPS.forEach(([t, k], j) => { const z = zap(s, t); if (z > 0) { lick[k] = s < t ? z : 1; const u = 0.3 + (SLOT[j] / 6) * 0.62, p = spot_(u, j); aim[k] = s < t ? p : mix3(p, M_[k], clamp((s - t) / 0.13)); } });
      E.forEach((o, k) => { const [p, ry] = EAT[k], hit = ZAPS.some(([t, w]) => w === k && s > t + 0.13 && s < t + 0.27); beast(o, p, ry, 0.12 * lick[k]); o.at("idle", 30 * s + 40 * k, { eye: 1.12, lid: hit ? 1 : 0, look: [0, -0.2] }); X[k].at(M_[k], aim[k], lick[k]); });
      ants.at((i) => { const f_ = fate(i), j = f_ ? ZAPS.indexOf(f_) : -1, u0 = f_ ? 0.02 + ((SLOT[j] + (i % 6) / 7) / 6) * 0.62 : 0.68 + 0.05 * (i - 34), late = Math.max(0, s - 42.35), u = u0 + walkU(s) * 0.5 + 0.02 * r0(i, 35); let p = spot_(u, i), ry = PI / 2 + 0.35 * Math.cos(u * 3) + 0.3 * (r0(i, 34) - 0.5); if (f_ && s >= f_[0] - 0.0) { const k = clamp((s - f_[0]) / 0.13); if (k >= 1) return null; p = mix3(p, M_[f_[1]], k); } else if (late > 0) { const w = 6.28 * r0(i, 36), l = Math.min(1, late) * (f_ ? 0.16 : 1.4); p = [p[0] + (f_ ? Math.cos(w) * l * Math.sin(8 * late + i) : l), p[1], p[2] + (f_ ? Math.sin(w) * l * Math.sin(7 * late + i) : 0.2 * l)]; ry += f_ ? 5 * late + i : 0; } Q.position.set(...p); Q.position.y += 0.006 * Math.abs(Math.sin(30 * s + i)); Q.rotation.set(0, ry + 0.12 * Math.sin(26 * s + i), 0); Q.scale.setScalar(0.2); Q.updateMatrix(); return Q.matrix; });
      const p = spot_(0.3 + walkU(s) * 0.5, 2), k = clamp((s - T.ants) / 0.13); prey.visible = k < 1; prey.position.set(...mix3([p[0], 0.2, p[2]], M_[1], k)); prey.rotation.set(0.1 * Math.sin(20 * s), PI / 2, PI + 0.08 * Math.sin(23 * s)); prey.at(s, 0);
    };
  }), part(g, 39, 99, (q) => {
    // the goanna: a beetle first, then the toad; the toad is poison; it dies
    const G = goanna(L3), toad = realAnimal("toad", { size: 3.4 }), prey = bug(0.3, 9), milk = jet(46, 0.017, "#fffdf2", { v: 0.75, g: 3.4, life: 0.5, wide: 1.9, seed: 21 }), foam = jet(26, 0.02, "#fbfff6", { v: 0.35, g: 1.6, life: 0.6, wide: 2.2, seed: 22 }), thud = dust(0.5, 15), T_ = toads(10, 0.7), at0: V3 = [0.62, 0.045, -8.08]; thud.position.set(-0.3, 0.1, -9.2); q.add(G, toad, prey, milk, foam, thud, T_);
    const S: [number, number, number][] = [[1.15, -10.4, 3.3], [-1.25, -12.6, 0.2], [0.85, -12.9, 1.9], [0.1, -14.9, 1.2], [1.0, -15.6, 2.2], [-1.1, -16.4, 1.4], [0.5, -17.6, 2.6]], v = new THREE.Vector3(); const bait = onTrack(SNAP_D), dir = headingAt(SNAP_D), BUG: V3 = [bait.x + dir.x * 0.36, 0.05, bait.z + dir.z * 0.36]; G.pose(goannaPose(48.12)); G.updateMatrixWorld(true); const LET_GO = add(G.head.localToWorld(v.set(0.098 * L3, -0.004 * L3, 0)).toArray() as V3, [-0.02, -0.16, 0.05]);
    return (s) => {
      G.pose(goannaPose(s)); G.updateMatrixWorld(true); const mouth = (x: number, y: number): V3 => G.head.localToWorld(v.set(x * L3, y * L3, 0)).toArray() as V3;
      const e = clamp((s - T.snap) / 0.05); prey.visible = s < T.snap + 0.07; prey.position.set(...mix3(BUG, mouth(0.07, 0), e)); prey.rotation.set(0, 1.2, 0); prey.at(s, 0.6 * sm(44.6, 44.8, s));
      // in the jaws from the bite until it lets go
      const held = add(mouth(0.098, -0.004), [-0.02, -0.16, 0.05]), k = clamp((s - T.bite) / 0.1), out = clamp((s - 48.12) / 0.42), wig = k * (1 - out), puff_ = 1 + 0.16 * sm(T.poison - 0.1, T.poison + 0.2, s) * (1 - sm(49.6, 50, s)), p = out > 0 ? arc(LET_GO, REST_T, 0.3, out) : mix3(at0, held, k), ry = mix(FRONT + 0.75, FRONT + 0.35, out); beast(toad, p, ry, 0.15 * wig + 0.1 * wig * Math.sin(21 * s), 0.12 * wig * Math.sin(17 * s)); toad.scale.setScalar(3.4 * puff_); toad.at(wig > 0.5 && s < 47.1 ? "hop" : out > 0 && out < 1 ? "hop" : "idle", wig > 0.5 && s < 47.1 ? 45 * s : 30 * s, { eye: 1.15 + 0.15 * wig, lid: (s > 50.62 && s < 50.78) || Math.abs(s - 45.3) < 0.08 ? 1 : 0, look: [0, 0.25] });
      const gland = add(p, [-0.02, 0.2 * puff_ + 0.04, -0.06]); milk.at(s, gland, [0.1, 1, 0.35], sm(T.poison - 0.12, T.poison, s) * (1 - sm(48.0, 48.2, s))); foam.at(s, mouth(0.09, 0), [0.2, -0.4, 0.4], sm(47.7, 47.9, s) * (1 - sm(49.2, 49.6, s))); thud.at(s - T.dead - 0.36);
      T_.at((i) => (S[i] ? { clip: SITS, f: i * 17 + 30 * s, p: [S[i][0], 0.045, S[i][1]], ry: S[i][2], s: 3.5 + 0.5 * r0(i, 31) } : null));
    };
  }), part(g, 39, 99, (q) => {
    // the rats: one licks the toad and only shakes its head; they gnaw the cane down; then there are ten of them
    const RAT = (size: number, shells?: number) => realAnimal("rat", { size, tint: [1.7, 1.45, 1.25], shells }), A = RAT(3.9), B = RAT(4.2), aw = walk([[T.rats, 1.9, -9.4], [50.25, 0.26, -7.6], [51.35, 0.26, -7.6], [51.85, 0.98, -8.22]], -0.75), bw = walk([[50.9, 2.4, -7.9], [51.55, 1.62, -8.1]], 2.3), hero = stalk(HERO, 2.6, 90), chips = [0, 1, 2, 3].map((i) => { const c = splinters({ n: 9, v: 0.9, seed: 5 + i } as Parameters<typeof splinters>[0]); c.position.set(HERO[0] - 0.05, 0.24, HERO[2] + 0.1); return c; }), thump = dust(0.3, 31), drops_ = jet(16, 0.012, "#fffdf2", { v: 0.5, g: 3, life: 0.35, wide: 2, seed: 41 }); thump.position.set(-0.2, 0.1, HERO[2]);
    const gang = ([[-0.62, -6.25, 0], [0.5, -6.55, 0.12], [-1.0, -6.95, 0.2], [0.1, -7.2, 0.3], [-0.55, -7.75, 0.42], [0.95, -9.4, 0.5], [0.15, -10.3, 0.55], [-0.8, -10.9, 0.62]] as const).map(([x1, z, dt], i) => { const side = i % 2 ? 1 : -1, t0 = T.thieves - 0.45 + dt; return { o: RAT(3.5 + 0.8 * r0(i, 133), 6), w: walk([[t0, side * 2.7, z - 0.3], [t0 + 0.8, x1, z]], side > 0 ? PI + 0.5 : -0.4), t0 }; }), more = [[-1.6, -11.4, 1], [1.6, -12.6, -1], [-1.6, -14.2, 1]].map(([x, z, sd], i) => ({ c: stalk([x, 0.02, z], 2.5, 95 + i), sd, t: 55.35 + 0.22 * i })), bits = many("cane_piece", 8, 1.4), Q = new THREE.Object3D(), head = new THREE.Vector3(); q.add(A, B, hero, ...chips, thump, drops_, bits, ...gang.map((r) => r.o), ...more.map((m) => m.c));
    const run_ = (o: ReturnType<typeof RAT>, w: ReturnType<ReturnType<typeof walk>>, s: number, busy: number) => { beast(o, w.p, w.ry + (w.moves ? 0 : 0.05 * busy * Math.sin(23 * s)), w.moves ? 0 : 0.06 * busy * Math.sin(27 * s)); o.at(w.moves ? "run" : "idle", w.moves ? w.d / o.speed("run") : 60 * s, { eye: 1.15 }); };
    return (s) => {
      const a = aw(s), b = bw(s), licks = s > 50.25 && s < 50.75 ? 1 : 0, shakes = s > 50.8 && s < 51.1 ? 1 : 0; A.visible = s > T.rats; B.visible = s > 50.9; run_(A, a, s, licks || (s > 51.9 && s < T.falls) ? 1 : 0); if (licks || (s > 50.25 && s < 51.2)) A.rotation.y = 0.1 + (licks ? 0.06 * Math.sin(24 * s) : 0) + 0.22 * shakes * Math.sin(48 * s); run_(B, b, s, s > 51.6 && s < T.falls ? 1 : 0); drops_.at(s, add(a.p, [0.38, 0.22, 0.05]), [0, 0.6, 0.6], shakes);
      const u = clamp((s - T.falls) / 0.45), nib = s > T.gnaw && s < T.falls ? 0.012 * Math.sin(40 * s) : 0; hero.at(nib + 0.1 * ease((s - T.gnaw) / 0.8) + 1.36 * u * u - 0.05 * Math.abs(swing(s - T.falls - 0.45, 14, 0.3))); chips.forEach((c, i) => c.at(s - T.gnaw - 0.2 * i)); thump.at(s - T.falls - 0.42);
      for (const r of gang) { r.o.visible = s > r.t0; run_(r.o, r.w(s), s, 1); } more.forEach((m) => { const v = clamp((s - m.t) / 0.45); m.c.at(-m.sd * (0.03 + 1.36 * v * v)); });
      bits.at((i) => { const r = gang[i]; if (!r || s < r.t0) return null; const w = r.w(s); head.set(0.42, 0.13, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), w.ry); Q.position.set(w.p[0] + head.x, w.p[1] + head.y, w.p[2] + head.z); Q.rotation.set(0, w.ry + PI / 2, 0); Q.scale.setScalar(0.8); Q.updateMatrix(); return Q.matrix; });
    };
  }), part(g, 39, 99, (q) => {
    // the beetle is still there: out of the ground, up on a leaf, and a hole through the leaf
    const b = bug(0.42, 4), l = lastLeaf(), own = stalk([LB[0] - 0.03, 0, LB[2] - 0.03], 2.4, 101), hole = mesh(new THREE.CircleGeometry(1, 40), toon({ color: "#f2a765", glow: 0.7 })), rim = mesh(new THREE.TorusGeometry(1, 0.1, 10, 40), toon({ color: "#7a5a2a" })), seat = new THREE.Object3D(), P0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(); for (const m of [hole, rim]) { m.position.set(...HOLE); m.rotation.y = 0.05; m.castShadow = false; m.userData = { noInk: true, noAO: true }; } q.add(b, l, own, hole, rim); g.userData.gate = hole;
    seat.position.set(...add(HOLE, [0.29, 0.17, -0.06])); seat.rotation.set(PI / 2 - 0.1, 0, 0); seat.rotateY(-1.05); seat.updateMatrixWorld(true); seat.matrixWorld.decompose(P0, Q0, new THREE.Vector3());
    const A: V3 = [0.7, 0.1, -5.9]; return (s) => { const u = clamp((s - T.beetle) / 0.62), k = 1 - ease((u - 0.82) / 0.18), p = arc(A, P0.toArray() as V3, 0.35, u); b.visible = s > T.beetle; b.position.set(p[0] + 0.05 * k * Math.sin(21 * s), p[1] + 0.05 * k * Math.sin(17 * s), p[2]); b.quaternion.copy(Yaw(-1.3)).slerp(Q0, 1 - k); b.at(s, 1 - ease((s - T.beetle - 0.62) / 0.18), s > T.chew - 0.15 && s < 57.75 ? 1 : 0); const r = 0.185 * ease((s - T.chew) / 0.62) + 0.006 * Math.sin(30 * s) * sm(T.chew, T.chew + 0.1, s) * (1 - sm(57.6, 57.7, s)); hole.visible = rim.visible = r > 0.01; hole.scale.setScalar(Math.max(r, 1e-3)); rim.scale.setScalar(Math.max(r, 1e-3)); };
  })]; return (s, P, c) => plays.forEach((f) => f(s, P, c));
}, { gate: { at: HOLE, face: [0.05, 0.05, 1], near: 0.2, fly: 0.9, from: 0.02 }, hits: [{ t: T.bite - START[6], px: 10 }, { t: T.dead + 0.4 - START[6], px: 12 }, { t: T.falls + 0.45 - START[6], px: 9 }] });

// ---------- 8 · two hundred million of them walk into the west ----------
const KW: [number, number] = [1.35, 1.2], PHOTO: V3 = [0.8, 1.06, 1.32], c8 = at(7), MARCH = 1.5, Xw = (z: number) => -1.7 - 0.06 * (z - 2);
const west: Shot<Place> = shot(7, "barat", WEST, (s) => (s < 60.8 || s > 62.4 ? [0, 0.6, 0] : [-1.5, 0.3, -6]), 11, [
  c8(START[7], [0.35, 0.55, 3.4], [-1.3, 0.42, -4], 58), c8(59.9, [0.55, 0.95, 4.6], [-1.4, 0.6, -6], 58), c8(61.75, [0.1, 6.2, 11.5], [-2.2, 0.0, -20], 60), c8(62.4, [0.1, 6.4, 11.0], [-2.2, 0.0, -21], 60), c8(63.35, [1.05, 1.62, 4.55], [1.12, 1.15, 0.6], 50), c8(64.2, [1.05, 1.6, 4.3], [1.12, 1.14, 0.6], 50), c8(65.1, [1.0, 1.52, 4.0], [1.05, 1.12, 1.2], 50), c8(START[8], [0.94, 1.4, 3.8], [0.95, 1.1, 1.4], 50)], [
  who(7, KAKEK, { seed: 9, keys: keys(7, [{ t: 0, at: D(...KW), turn: 0.35, handR: [0.62, 0.62, 0.35], handL: [-0.95, 1.1, 0.1], elbowL: [-1, -0.6, 0], head: { tilt: -0.05 }, face: F("lid", "line", [-0.6, -0.3], -0.05, 0.08) }, { t: 62.9, k: 1.2, turn: 0.0, handL: REST.handL, elbowL: REST.elbowL, face: F("lid", "line", [0, 0], 0.1, 0.05), head: { tilt: 0 } }, { t: 63.3, k: 2, head: { dy: -0.06 }, face: F("line", "smirk", [0, -0.2], 0.05, 0.05) }, { t: 63.5, k: 2, head: { dy: 0.02 } }, { t: 63.72, k: 2, head: { dy: -0.05 } }, { t: 63.95, k: 1.6, head: { dy: 0 }, face: F("lid", "smirk", [0, 0], 0.05, 0.09) }, { t: 64.25, k: 1.3, handL: [-0.12, 0.85, 0.32], elbowL: [-1, -0.4, 0.2], face: F("dot", "line", [-0.3, -0.6], 0, 0.05) }, { t: T.photo, k: 1.2, handLAt: d2(add(PHOTO, [0.14, -0.27, -0.03])), elbowL: [-1, -0.3, 0.2], face: F("lid", "smirk", [-0.4, -0.5], -0.1, 0.08), head: { tilt: 0.08 } }]) }),
], (g) => {
  const stick = model("walking_stick", { px: 2.4 }), A = toads(170, 0.6), B = toads(1500, 0.07), rider = realAnimal("toad", { size: 3.0 }), photo = new THREE.Group(), card = mesh(new THREE.BoxGeometry(0.36, 0.56, 0.012), toon({ color: "#f7ecd2" })), pic = mesh(new THREE.PlaneGeometry(0.31, 0.5), toon({ color: "#c9a878" }), [0, 0.0, 0.0075]); pic.castShadow = false; pic.userData = { noInk: true, noAO: true }; photo.add(card, pic); inkAll(photo, { px: 2.2, edges: false }); g.userData.gate = pic; g.add(stick, A, B, rider, photo);
  const out = PI / 2;
  return (s, P, c) => {
    const d = MARCH * (s - 58.55);
    // the near ones keep their rows round the old man
    A.at((i) => { const k = Math.floor(i / 5), j = i % 5, z = 17 - k * 0.8 - 0.3 * r0(i, 41) - d, side = Math.max(0, 1 - Math.abs(z - KW[1]) / 1.6), x = Xw(clamp(z, -40, 6)) + (j - 2) * 0.62 + 0.25 * (r0(i, 42) - 0.5) - 0.25 * side, size = 3.8 + 0.8 * r0(i, 44); return { clip: HOP, f: hops(d, size) + i * 7, p: [x, plain(x, z), z], ry: out + 0.3 * (r0(i, 43) - 0.5), s: size }; });
    B.at((i) => { const u = (i / 1500) ** 1.45, z = -10.4 - 122 * u - d, w = 3.4 + 62 * u ** 0.75, x = Xw(Math.max(z, -40)) + (r0(i, 45) + r0(i, 48) - 1) * w * (0.75 + 0.5 * r0(Math.floor(i / 60), 49)), size = 4 + 1.2 * r0(i, 47); return { clip: HOP, f: hops(d, size) + i * 5, p: [x, plain(x, z), z], ry: out + 0.4 * (r0(i, 46) - 0.5), s: size }; });
    hold(stick, P[0].handR, c, [0, -0.86], 0, 0.03); const crown = onHead(P[0], KAKEK, c, 0.62); beast(rider, m2(crown.p), FRONT + 0.4 + 0.5 * ease((s - 64.8) / 0.3)); rider.at("idle", 30 * s, { eye: 1.15, lid: Math.abs(s - 63.6) < 0.08 || Math.abs(s - 65.0) < 0.08 ? 1 : 0 });
    // the photograph comes out of his coat, its back to us, and turns round
    const hand = m2(P[0].handL), u = ease((s - T.photo + 0.05) / 0.55), turn = PI * (1 - ease((s - 65.15) / 0.42)); photo.visible = s > 64.35; photo.position.set(...mix3(add(hand, [0, 0.12, 0.06]), PHOTO, u)); photo.rotation.set(0, 0.02 + turn, 0); photo.scale.setScalar(mix(0.55, 1, u));
  };
}, { gate: { at: PHOTO, face: [0.03, 0.06, 1], near: 0.32, fly: 1.1, from: 0.0 } });

// ---------- 9 · the idea ----------
const c9 = at(8), again: Shot<Place> = shot(8, "kebun", MORNING, [0, 0.7, -3], 8, [c9(START[8], [-0.12, 1.5, 1.35], [-0.4, 1.12, -1.8], 52), c9(67.3, [-0.1, 1.5, 1.15], [-0.4, 1.14, -1.8], 52), c9(68.15, ...FRAME0), c9(END, ...FRAME0)], [
  who(8, DIA, { seed: 3, idle: 0.6, keys: keys(8, [{ t: 0, ...OFFER, handR: [0.18, 1.12, 0.5], elbowR: [1, -0.7, 0.2], handL: [-0.5, 0.8, 0.45], face: F("lid", "line", [0.3, 0.6], 0.1, 0.05) }, { t: 67.18, k: 2.2, handR: [0.5, 1.95, 0.25], elbowR: [1, -0.2, 0], face: F("shine", "grin", [0, 0.1], 0, 0.15), head: { dy: 0.04, tilt: 0 } }, { t: 67.72, k: 1.6, ...OFFER }]) }),
], (g) => hiring(g, (s) => s - END), { enter: 0.3 });

export const SHOTS = [hook, under1, sick, beach, yard, under2, field, west, again], film = toonFilm<Place>({ kebun, tanah, barat, hawaii }, SHOTS, { hdri: false, look: "ink" }), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await Promise.all([loadReal(url, ["toad", "rat"]), loadAnimals(url, ["toad_hop", "toad_idle"])]); await film.init(gl, url); };
