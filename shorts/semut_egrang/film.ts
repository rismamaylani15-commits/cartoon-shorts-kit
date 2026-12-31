// Semut Egrang · THE FILM: one flying take in one world. An ant that stands on six stilts; how an ant of the desert looks for food in loops and goes home in a straight line; the friend who laughs; a bristle from a pig, a drop of glue, six times; it stands, it sways, it struts; ten metres home, and past the door; five metres on it looks for a door that is not there; why?
// it counts nothing, its body keeps the meter like a taxi; two ants, as many steps, longer steps: the meter says THERE and the house is behind it; it leaves again on stilts and stops before the door; the friend tries it himself, blindfolded, and ends in the pigsty; the ant on its stilts looks down at the lens as in the first picture. The seconds are those of the voice (words_id.json).
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { contact, mesh } from "../../kit/toon/props";
import { rng } from "../../kit/toon/tex";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { loadVehicles } from "../../kit/toon/models";
import { CAST_LAYER } from "../../kit/toon/glide";
import { FPS, put, st as station, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { DRAWN_DIM, type DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import { swing, type Key, type Script } from "../../kit/drawn/perform";
import { solvePose, type Face, type Pose3 } from "../../kit/character/skeleton";
import { PEOPLE as P } from "./people";
import { ATAS, KANDANG, LINTASAN, LOMBA, REMAH, TAKSI, TERIK, dunia } from "./sets";
import { K, TUMIT_DUDUK, LANGKAH, LANGKAH_EGRANG, benda, semut, type Semut } from "./things";
import { cuesOf, shakesOf } from "./cues";
import WORDS from "./words_id.json";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), sm = (a: number, b: number, v: number) => ease((v - a) / (b - a)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
/** where each place begins (s of the film), and the moments in it */
export const START = [0, 4.1, 13.05, 15.7, 26.4, 40.05, 47.6, 55.0, 61.45], END = 70.7,
  T = { enam: 2.06, belok: 8.16, bau: 9.92, lurus: 11.54, sarang: 12.75, halah: 13.66, bulu: 18.3, lem: 19.28, tempel: [19.98, 20.45, 20.95, 21.24, 21.5, 21.8], berdiri: 22.4, goyang: 23.4, jalan: 24.5, sepuluh: 26.94, pulang: 28.5, lewat: 31.95, berhenti: 34.55, pintu: 36.74, kenapa: 38.62, satu: 43.88, dua: 44.48, tiga: 44.94, argo: 46.8, taksi: 47.12, sampai: 52.76, lalu: 55.3, depan: 60.55, percaya: 62.5, egrang: 64.8, mata: 65.75, hitung: 66.36, babi: 69.12 };
/** ONE WORLD. The film is one shot of one world; every part is written in the metres of the world (O = 0). Its people and things are there from ADA[i][0] to ADA[i][1]: they come and go while the lens is somewhere else */
export const NOLL: V3 = [0, 0, 0], O: V3[] = START.map(() => NOLL),
  ADA: [number, number][] = [[-9, 7.5], [2.2, 15.6], [9.5, 28.4], [9.5, 28.4], [21, 43.6], [36, 50.4], [43.6, 57.5], [50.4, 99], [50.4, 99]];
export const ada = (i: number, s: number) => s >= ADA[i][0] && s < ADA[i][1];
/** metres of the run home, by the second */
const LAJU: [number, number][] = [[28.3, 0], [28.8, 1.6], [30, 2.8], [32.2, 3.6], [33.4, 2.1], [T.berhenti, 0]], maju = (s: number) => { let x = 0.4; for (let i = 1; i < LAJU.length; i++) { const [a, v] = LAJU[i - 1], [b, w] = LAJU[i], u = clamp((s - a) / (b - a)); x += (b - a) * u * (v + ((w - v) * u) / 2); } return x; }, UJUNG4 = maju(40);
/** through [second, x, z], smooth */
const lewatTitik = (L: [number, number, number][]) => (s: number): [number, number] => {
  const n = L.length; if (s <= L[0][0]) return [L[0][1], L[0][2]]; if (s >= L[n - 1][0]) return [L[n - 1][1], L[n - 1][2]]; const i = L.findIndex((q) => q[0] > s) - 1, h = L[i + 1][0] - L[i][0], u = (s - L[i][0]) / h, m = (j: number, k: 1 | 2) => (j <= 0 || j >= n - 1 ? 0 : (L[j + 1][k] - L[j - 1][k]) / (L[j + 1][0] - L[j - 1][0])), H = (k: 1 | 2) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * L[i][k] + (u3 - 2 * u2 + u) * h * m(i, k) + (3 * u2 - 2 * u3) * L[i + 1][k] + (u3 - u2) * h * m(i + 1, k); }; return [H(1), H(2)]; };
const Xs = lewatTitik([[66.2, 12.6, 1.1], [66.8, 13.1, 1.15], [67.4, 14.3, 1.3], [68.2, 16.7, 1.7], [69.05, 19.25, 2.15], [69.35, 19.6, 2.2]]);
/** the camera goes along with an ant that runs and with the man on stilts: this is added to its stations, which are written as places in the world (st takes it off again) */
export const bawa = (t: number): V3 => { const a = maju(t) - 0.4 /* never taken back: that would fly the camera home over the nest */, b = 0.3 * clamp(t - 40.45, 0, 7) * (1 - sm(46.95, 48.2, t)), c = Xs(Math.max(66.2, t)); return [a + b + c[0] - 12.6, 0, c[1] - 1.1]; };
const st: typeof station = (t, pos, target, fov) => { const d = bawa(t), k = (v: V3): V3 => [v[0] - d[0], v[1], v[2] - d[2]]; return station(t, k(pos), k(target), fov); };
const at = (i: number) => (t: number, pos: V3, target: V3, fov: number, roll = 0) => ({ ...st(t, add(pos, O[i]), add(target, O[i]), fov), roll }), /** a point on the way, in metres of the world: the camera flies through it */ lewat = (t: number, pos: V3, target: V3, fov = 56) => ({ ...st(t, pos, target, fov), roll: 0, via: true }), /** a flight over open land: what fills the picture is d metres away */ lapang = <T extends object>(d: number, q: T) => ({ ...q, deep: d }), /** no flight to here: the camera whips to the side (into the night, into a room and out of it) */ kibas = <T extends object>(sisi: 1 | -1, q: T) => ({ ...q, whip: sisi }), keys = (_i: number, k: Key[]): Key[] => k, hop = (_i: number, ...L: [number, number?][]) => L.map(([t, h]) => ({ t, h: h ?? 0.14 }));
// ang < 0 = worried (inner ends up), > 0 = angry
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang: -ang, height }, ...more }),
  V = (handR: V3, handL: V3, elbowR: V3 = [1, -0.4, -0.2], elbowL: V3 = [-1, -0.4, -0.2]) => ({ handR, handL, elbowR, elbowL }), IDLE = V([0.45, 0.1, 0.15], [-0.45, 0.1, 0.15]), CHEER = V([0.75, 1.65, 0.15], [-0.75, 1.6, 0.15], [1, 0, 0], [-1, 0, 0]);
const says = (a: number, b: number, _i: number, off = 0): Script["words"] => WORDS.filter((w) => w.a >= a - 0.02 && w.a < b).map((w) => ({ t: w.w, f0: Math.round((w.a + off) * 30), f1: Math.round((w.b + off) * 30) }));
const UP = new THREE.Vector3(0, 1, 0);

// ---------- the player's helpers ----------
type Play = (s: number, Q: Pose3[], cam: V3) => void;
const by = (p: Pose3, m: V3): Pose3 => { const d = d2(m), a = (v: V3) => add(v, d); return { ...p, hips: a(p.hips), handR: a(p.handR), handL: a(p.handL), footR: { ...p.footR, p: a(p.footR.p) }, footL: { ...p.footL, p: a(p.footL.p) } }; };
type Fix = (p: Pose3, s: number, cam: V3) => Pose3;
type Tanah = (x: number, z: number) => number;
const sendi = (p: Pose3, cam: V3) => solvePose(p, new THREE.Vector3(cam[0] * 2 - p.hips[0], 0, cam[2] * 2 - p.hips[2]).normalize(), DRAWN_DIM);
/** the hands of a pose are where the drawn fists are, also when an arm is too short: what he holds never floats beside the fist */
const genggam = (p: Pose3, cam: V3): Pose3 => { const J = sendi(p, cam); return { ...p, handR: p.rubber?.R ? p.handR : (J.handR.toArray() as V3), handL: p.rubber?.L ? p.handL : (J.handL.toArray() as V3) }; };
/** an actor of shot i, on the ground y(x, z) (m) */
const who = (i: number, style: DrawnStyle, script: Script, y: Tanah = () => 0, ...fix: Fix[]): Actor => ({ style, script: { ...script, awake: script.awake ?? !!(style.wear as { mustache?: unknown } | undefined)?.mustache }, fix: (p, t, dari) => { if (!ada(i, t)) return { ...p, hips: [0, -400, 0] }; const cam = add(dari, O[i], -1), h = m2(p.hips); p = { ...p, head: { ...p.head, hair: [p.head?.hair?.[0] ?? 0, 0] } }; /* no hair on end: it reads as horns */ return by(genggam(fix.reduce((q, f) => f(q, t, cam), by(p, [0, y(h[0], h[2]), 0])), cam), O[i]); } });
/** for checks.ts: [second, cm that a hand stayed away from the thing it holds] */
export const KURANG: [number, number][] = [];
/** a hand that holds or touches a thing: [hand, where (m), how much 0..1] by the second of the film. An arm that is too short for a thing that stays where it is
 *  brings the body along: he bends and squats down to it, on planted feet */
const grabs = (...L: ["handR" | "handL", (s: number, p: Pose3) => V3, (s: number) => number][]): Fix => (p, s, cam) => { const q = { ...p }, own: ["handR" | "handL", number][] = []; for (const [h, f, k] of L) { const u = k(s); if (u > 0) { q[h] = mix3(q[h], d2(f(s, p)), u); if (f.length < 2) own.push([h, u]); } }
  for (let n = 0; own.length && n < 14; n++) { const J = sendi(q, cam); let m: V3 = [0, 0, 0]; for (const [h, u] of own) m = m.map((v, i) => v + (0.8 * u * (q[h][i] - J[h].getComponent(i))) / own.length) as V3;
    const low = p.hips[1] - p.footR.p[1] - 0.36, [r, l] = q.lean ?? [0, 0]; q.hips = [q.hips[0] + 0.5 * m[0], Math.max(p.hips[1] - Math.max(0, low), q.hips[1] + 0.6 * m[1]), q.hips[2] + 0.35 * m[2]]; q.lean = [r, Math.min(0.75, l + 0.5 * Math.max(0, m[2] - m[1]))]; }
  if (own.length) { const J = sendi(q, cam); for (const [h, u] of own) if (u > 0.98) KURANG.push([s, 100 * M_PER_D * J[h].distanceTo(new THREE.Vector3(...q[h]))]); }
  return q; };
/** a point before his body, in metres from his hips: to the left of the picture (his right) −, up, to the front */
const depan = (p: Pose3, x: number, y: number, z: number): V3 => { const a = p.turn ?? 0; return add(m2(p.hips), [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]); };
/** a part of the take: everything in seconds of the film and in metres of its own place */
interface Bagian { i: number; look: (s: number) => Look; focus: (s: number) => V3; r: (s: number) => number; cam: Shot["cam"]; actors: Actor[]; build: (g: THREE.Group, set: THREE.Group) => (s: number, Q: Pose3[], cam: V3) => Glow[] | void }
const shot = (i: number, look: Look | ((s: number) => Look), focus: V3 | ((s: number) => V3), r: number | ((s: number) => number), cam: Shot["cam"], actors: Actor[], build: Bagian["build"]): Bagian => ({ i, look: typeof look === "function" ? look : () => look, focus: typeof focus === "function" ? focus : () => focus, r: typeof r === "function" ? r : () => r, cam, actors, build });
/** a smooth line through [second, value]; a thing carried along [second, place (m)] */
const along = (L: [number, number][]) => (s: number) => { let v = L[0][1]; for (let i = 1; i < L.length; i++) v = mix(v, L[i][1], sm(L[i - 1][0], L[i][0], s)); return v; }, track = (L: [number, V3][]) => (s: number): V3 => { let v = L[0][1]; for (let i = 1; i < L.length; i++) v = mix3(v, L[i][1], sm(L[i - 1][0], L[i][0], s)); return v; };
const on = (a: number, b: number, s: number, up = 0.2, down = 0.2) => sm(a, a + up, s) * (1 - sm(b - down, b, s));
/** 0 → 1 with a spring at the end */
const pop = (a: number, d: number, s: number) => (s <= a ? 0 : sm(a, a + d, s) + 0.14 * swing(s - a - 0.7 * d, 15, 0.22));
/** soft shadows under everybody's feet */
const shadows = (g: THREE.Group, n: number, y: Tanah = () => 0): Play => { const L = Array.from({ length: n }, () => contact(0, 0, 0.42, 0.03)); g.add(...L); return (_s, Q) => L.forEach((m, i) => { const [x, h, z] = m2(Q[i].hips), f = y(x, z); m.visible = h - f > 0.15 && h - f < 1; m.position.set(x, f + 0.035, z + 0.04); }); };
/** a throw from a to b between two seconds, h metres high */
const thrown = (a: V3, b: V3, t0: number, t1: number, h: number) => (s: number): V3 => { const u = clamp((s - t0) / (t1 - t0)); return add(mix3(a, b, u), [0, 4 * h * u * (1 - u), 0]); };
/** a thing in a fist: its origin at the hand, moved by off (m), turned */
const inHand = (o: THREE.Object3D, hand: V3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { o.position.set(...add(m2(hand), off)); o.rotation.set(...a); };
/** nothing appears in a hand: it lies at its place (k 0) and is picked up (k 1), or is put down again */
const take = (o: THREE.Object3D, from: V3, lie: V3, hand: V3, off: V3, a: V3, k: number) => { o.position.set(...mix3(from, add(m2(hand), off), k)); o.rotation.set(...mix3(lie, a, k)); };
const mid = (p: Pose3, off: V3 = [0, 0, 0]): V3 => add(mix3(m2(p.handR), m2(p.handL), 0.5), off);
/** a belly that shakes with laughter, knees that shake with fear */
const ketawa = (a: number, b: number, k = 1, ph = 0): Fix => (p, s) => { const u = k * on(a, b, s, 0.25, 0.25), y = u * 0.055 * Math.abs(Math.sin(10.5 * s + ph)), q = (v: V3): V3 => add(v, [0, y, 0]); return u > 0 ? { ...p, hips: q(p.hips), handR: q(p.handR), handL: q(p.handL), lean: [(p.lean?.[0] ?? 0), (p.lean?.[1] ?? 0) + u * 0.035 * Math.sin(10.5 * s + ph)] } : p; }, gemetar = (a: number, b: number, ph = 0): Fix => (p, s) => { const u = on(a, b, s, 0.2, 0.2) * 0.016 * Math.sin(47 * s + ph), q = (v: V3, m = 1): V3 => add(v, [u * m, 0.4 * u, 0]); return { ...p, hips: q(p.hips), handR: q(p.handR, 1.8), handL: q(p.handL, -1.6) }; };
/** people who only watch: [x, z] in a ring of places */
const KEPALA = V([0.42, 1.52, 0.35], [-0.42, 1.52, 0.35], [1, 0.1, 0], [-1, 0.1, 0]), PINGGANG = V([0.42, 0.3, 0.2], [-0.42, 0.3, 0.2], [1, 0.1, -0.2], [-1, 0.1, -0.2]), LEBAR = V([1.0, 1.05, 0.45], [-1.0, 1.05, 0.45], [1, 0.1, 0], [-1, 0.1, 0]), DAGU = V([0.45, 0.1, 0.2], [-0.12, 1.12, 0.52]), TAKUT = V([0.2, 1.05, 0.5], [-0.2, 1.05, 0.5], [0.8, -0.8, 0], [-0.8, -0.8, 0]);

const lari = (p: Pose3, f: number, k = 1, tinggi = 0.3, jauh = 0.75): Pose3 => { if (k <= 0) return p; const a = p.turn ?? 0, kaki = (q: Pose3["footR"], ph: number): Pose3["footR"] => { const z = jauh * Math.cos(ph) * k, y = tinggi * Math.max(0, -Math.sin(ph)) * k; return { ...q, p: add(q.p, [z * Math.sin(a), y, z * Math.cos(a)]) }; }, y = 0.1 * k * Math.abs(Math.sin(f)); return { ...p, hips: add(p.hips, [0, y, 0]), handR: add(p.handR, [0, y, 0]), handL: add(p.handL, [0, y, 0]), footR: kaki(p.footR, f), footL: kaki(p.footL, f + PI) }; };
const PINGGANG2 = V([0.45, 0.12, 0.2], [-0.45, 0.12, 0.2]), SORAK = V([0.62, 1.6, 0.25], [-0.62, 1.6, 0.25], [1, 0.1, 0], [-1, 0.1, 0]);
export const taruh = (o: THREE.Object3D, p: V3, a: V3 = [0, 0, 0]) => { o.position.set(...p); o.rotation.set(...a); return o; };

// ---------- the ants ----------
interface Jejak { p: V3; yaw: number; jalan: number; laju: number }
/** a walk: where it is by the second; the metres it has gone, where it looks and how fast it is follow from that */
const jejak = (pos: (s: number) => [number, number], t0: number, t1: number, yaw0: number, putar = 9) => {
  const n = Math.ceil((t1 - t0) * 60), D: Jejak[] = []; let yaw = yaw0, jalan = 0, [px, pz] = pos(t0);
  for (let i = 0; i <= n; i++) { const [x, z] = pos(t0 + i / 60), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz), v = d * 60; jalan += d; if (v > 0.12) { let e = Math.atan2(dx, dz) - yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); yaw += e * Math.min(1, putar / 60); } D.push({ p: [x, 0, z], yaw, jalan, laju: v }); [px, pz] = [x, z]; }
  return (s: number): Jejak => { const f = clamp((s - t0) * 60, 0, n), i = Math.min(n - 1, Math.floor(f)), k = f - i, a = D[i], b = D[i + 1]; return { p: mix3(a.p, b.p, k), yaw: mix(a.yaw, b.yaw, k), jalan: mix(a.jalan, b.jalan, k), laju: mix(a.laju, b.laju, k) }; };
};
const kedip = (s: number, ph = 0) => { const u = (((s + ph) % 2.7) + 2.7) % 2.7; return u < 0.16 ? Math.sin((PI * u) / 0.16) : 0; };
const lagi = (j: Jejak, q: Partial<Semut> = {}): Semut => ({ p: j.p, yaw: j.yaw, jalan: j.jalan, langkah: clamp(j.laju / 0.35), ...q });
/** soft shade under an ant */
const bayang = (g: THREE.Group, r = 0.34) => { const m = contact(0, 0, r, 0.012, 0.35); g.add(m); return (p: V3) => m.position.set(p[0], p[1] + 0.014, p[2]); };
/** round marks on the sand, laid one after the other: at(i) = [x, z, size 0..1] or null */
const tanda = (g: THREE.Group, n: number, warna: string, r = 0.05, glow = 0.25) => { const m = new THREE.InstancedMesh(new THREE.CircleGeometry(r, 18).rotateX(-PI / 2), toon({ color: warna, flat: true, glow }), n), M = new THREE.Matrix4(); m.frustumCulled = false; m.userData.noInk = true; m.userData.noAO = true; g.add(m); return (f: (i: number) => [number, number, number] | null) => { for (let i = 0; i < n; i++) { const q = f(i); M.makeScale(q ? q[2] : 0, 1, q ? q[2] : 0).setPosition(q ? q[0] : 0, q ? 0.024 + 0.0004 * (i % 5) : -50, q ? q[1] : 0); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; }; };

/** the first and the last picture: under the ant on its stilts, nothing but sky behind it; p = the ground under it */
export const NOL = (p: V3): [V3, V3] => [add(p, [0.03, 0.045, 0.31]), add(p, [0.0, 0.5, 0.05])];
export const AWAL: V3 = [3.95, ATAS, 5.08], AKHIR: V3 = [18.3, 0, 4.75];
const MENUNDUK = (s: number): Partial<Semut> => ({ egrang: 6, kepala: [0.08 * Math.sin(1.3 * s), -0.62, 0.05 * Math.sin(1.7 * s)], mata: [0.1, -0.55], lid: 0.12, alis: 0.1, oleng: [0.02 * Math.sin(1.6 * s), 0] });
const LIPAT = V([-0.2, 0.62, 0.5], [0.2, 0.5, 0.54], [1, -0.3, 0.1], [-1, -0.3, 0.1]), GARUK = V([0.4, 1.5, 0.2], [-0.45, 0.12, 0.2], [1, 0.2, 0]), ANGKAT = V([0.75, 0.75, 0.35], [-0.75, 0.75, 0.35], [0.6, -0.8, 0], [-0.6, -0.8, 0]);

// ---------- 0 · an ant on stilts ----------
const a0 = at(0), hook = shot(0, TERIK, [4, 0.7, 4.9], 4, [a0(0, ...NOL(AWAL), 82), a0(0.45, add(AWAL, [0.1, 0.1, 0.55]), add(AWAL, [0.0, 0.45, 0]), 82), a0(1.3, [3.7, 1.42, 6.45], [3.6, 1.12, 4.6], 82), a0(2.3, [3.8, 1.02, 6.1], [3.88, 0.98, 4.9], 82), a0(3.4, [3.85, 1.25, 6.15], [3.65, 1.1, 4.6], 82)], [
  who(0, P.ilmuwan, { seed: 4, keys: keys(0, [{ t: -9, at: D(3.05, 4.1), hip: 0.5, turn: 0.35, lean: [0, 0.3], ...V([0.6, 0.2, 0.5], [-0.6, 0.3, 0.6]), face: F("shine", "o", [0.8, 0], 0, 0.1) }, { t: 0.45, k: 1.5, hip: 1.17, lean: [0, 0.12], ...V([0.6, 0.5, 0.75], [-0.42, 0.55, 0.85]), face: F("shine", "grin", [0.7, -0.4], 0, 0.14) }, { t: 1.9, k: 1.3, lean: [0, 0], turn: 0.1, ...ANGKAT, face: F("shine", "laugh", [0.4, -0.2], 0, 0.16) }, { t: 3.0, k: 1.2, ...PINGGANG, face: F("lid", "smile", [0.6, -0.4], 0.1, 0.08) }]) }),
], (g) => { const sh = shadows(g, 1), A = semut(), b = bayang(g); g.add(A); return (s, Q, c) => { sh(s, Q, c); const u = sm(0.5, 1.1, s), h = on(2.0, 3.7, s, 0.15, 0.3), q = MENUNDUK(s); b(AWAL); A.at({ p: AWAL, yaw: 0.35 * u, ...q, jalan: 0.6 * h * (s - 2), langkah: 0.7 * h, kepala: [mix(q.kepala![0], -0.35 * Math.sin(2.2 * s), u), mix(-0.62, 0.12, u), 0.12 * Math.sin(2.6 * s) * u], mata: [0.1, mix(-0.55, 0.1, u)], lid: Math.max(0.12, kedip(s, 0.6)) }); }; });

// ---------- 1 · how it looks for food, and how it goes home ----------
const X1 = (u: number) => 10 + 1.35 * Math.sin(u * 10.4) * (1 - 0.55 * u) + 0.1 * u, BELOK = (s: number): [number, number] => { const u = clamp((s - 4.3) / 4.35), v = u < 0.86 ? u * 1.08 : mix(0.9288, 1, sm(0.86, 1, u)); return [X1(v), 0.15 + 5.95 * v]; }, S1 = BELOK(20),
  PULANG = (s: number): [number, number] => { const u = clamp((s - 11.15) / 1.7), k = u < 0.12 ? 4.2 * u * u : 0.0605 + (u - 0.12) * 1.0676; return [mix(S1[0], 10, k), mix(S1[1], -0.98, k)]; };
const j1 = jejak((s) => (s < 10.9 ? BELOK(s) : PULANG(s)), 4, 14, 0, 14);
const a1 = at(1), jalan = shot(1, TERIK, [10, 0.2, 3.6], 5.5, [a1(4.95, [10.6, 1.45, 5.3], [10.5, 0.15, 1.4], 82), a1(6.4, [9.9, 1.25, 6.4], [9.75, 0.15, 3.0], 82), a1(8.1, [9.75, 0.62, 7.75], [9.75, 0.28, 6.0], 82), a1(9.7, [10.3, 0.95, 7.7], [9.8, 0.15, 5.4], 82), a1(11.3, [10.0, 1.35, 7.6], [9.85, 0.15, 3.0], 82), a1(12.45, [10.35, 0.75, 2.5], [10.0, 0.4, -0.6], 82)], [], (g) => {
  const A = semut(), b = bayang(g), titik = tanda(g, 90, "#f2562a", 0.055), garis = tanda(g, 46, "#1f9a7a", 0.055), remah = benda("biskuit", 0.12); g.add(A, remah);
  return (s) => { const j = j1(s), cium = on(8.8, 10.7, s, 0.2, 0.3), balik = sm(10.75, 11.15, s), hadap = sm(8.45, 8.85, s) * Math.atan2(Math.sin(0.4 - j.yaw), Math.cos(0.4 - j.yaw)); b(j.p);
    A.at(lagi(j, { yaw: s < 10.75 ? j.yaw + hadap : s < 11.25 ? mix(0.4, PI + 0.02, balik) : j.yaw, kepala: [(s < 8.7 ? 0.45 * Math.sin(5 * s) : 0.5 * Math.sin(3.4 * s)) * (1 - balik), -0.35 * cium, 0], mata: [0.6 * Math.sin(3.4 * s) * (1 - balik), -0.4 * cium], lid: kedip(s), alis: -0.2 * cium + 0.3 * balik, langkah: Math.max(clamp(j.laju / 0.35), 0.8 * on(10.7, 11.25, s)) , jalan: j.jalan + 0.5 * balik }));
    remah.visible = s > 9.0; const h = A.localToWorld(new THREE.Vector3(0, 0.075, 0.37)); remah.position.copy(h); remah.rotation.y = A.rotation.y; remah.traverse((m) => m.layers.enable(CAST_LAYER));
    // the way it came: one mark after the other; the wind takes them away, nothing is left to smell
    titik((i) => { const u = i / 89, [x, z] = [X1(u), 0.15 + 5.95 * u], t = 4.3 + (u < 0.93 ? (u / 1.08) * 4.35 : 3.75 + 0.6 * ((u - 0.93) / 0.07)), v = T.bau - 0.9 + 0.95 * u; return s < t + 0.05 ? null : [x + 0.5 * sm(v, v + 0.4, s), z, Math.max(0, 1 - sm(v, v + 0.35, s))]; });
    garis((i) => { const u = i / 45, t = 11.2 + 0.55 * u; return s < t ? null : [mix(S1[0], 10, u), mix(S1[1] - 0.1, -0.35, u), 1]; }); }; });

// ---------- 2 · the friend ----------
const a2 = at(2), halah = shot(2, TERIK, [5.4, 0.9, 4.6], 4, [a2(13.6, [5.75, 1.45, 6.0], [5.45, 1.2, 4.6], 82), a2(15.2, [5.55, 1.4, 5.7], [5.45, 1.22, 4.6], 82)], [
  who(2, P.teman, { seed: 9, words: says(13.6, 15.75, 2), keys: keys(2, [{ t: -9, at: D(5.45, 4.55), turn: -0.15, ...LIPAT, face: F("lid", "frown", [-0.5, 0], 0.2, 0.05) }, { t: 13.6, k: 1.5, lean: [0, 0.08], ...V([0.95, 1.05, 0.4], [0.1, 0.5, 0.54], [1, -0.3, 0], [-1, -0.3, 0.1]), face: F("lid", "laugh", [0, 0], 0.15, 0.1) }, { t: 15.3, k: 1.3, lean: [0, -0.06], ...PINGGANG, face: F("lid", "smirk", [-0.7, 0], 0.15, 0.08) }, { t: 22.4, k: 1.4, turn: -0.5, face: F("dot", "line", [-0.9, 0], -0.1, 0.16) }, { t: 24.6, k: 1.4, ...V([0.5, 0.3, 0.3], [-0.5, 0.3, 0.3]), face: F("dot", "o", [-0.9, -0.2], -0.2, 0.2) }]) }),
], (g) => shadows(g, 1));

// ---------- 3 · a bristle, a drop of glue, six times ----------
const DUDUK: V3 = [3.75, ATAS, 4.95], TUMIT = TUMIT_DUDUK(DUDUK, 0.5, 0.36), TOPLES: V3 = [3.22, ATAS, 5.12], POT: V3 = [3.3, ATAS, 4.72], CABUT: V3 = [2.56, 0.62, 4.66], EG = 0.42 * K;
const j3 = jejak((s) => [mix(3.75, 4.72, sm(T.jalan - 0.5, 26.6, s) * 0.55 + 0.45 * clamp((s - T.jalan) / 2.0)), 4.95], 24, 28, 0.5, 5);
const a3 = at(3), tempel = shot(3, TERIK, [3.7, 0.7, 4.8], 4, [a3(16.35, [3.2, 1.42, 6.0], [2.95, 1.2, 4.3], 82), a3(17.2, [3.0, 1.38, 5.8], [2.92, 1.18, 4.3], 82), a3(18.1, [2.95, 1.2, 6.7], [2.68, 0.85, 4.7], 82), a3(19.05, [3.2, 1.2, 5.95], [3.35, 0.95, 4.7], 82), a3(19.95, [3.95, 1.05, 6.0], [3.65, 0.92, 4.85], 82), a3(21.5, [3.4, 0.92, 5.75], [3.72, 0.92, 4.85], 82), a3(22.55, [4.0, 1.25, 6.2], [3.8, 1.05, 4.6], 82), a3(23.55, [4.2, 0.95, 5.85], [3.8, 0.98, 4.9], 82), a3(24.95, [4.75, 0.98, 6.0], [4.1, 1.0, 4.85], 82), a3(26.0, [5.1, 0.85, 5.95], [4.55, 0.98, 4.9], 82)], [
  who(3, P.ilmuwan, { seed: 4, keys: keys(3, [{ t: -9, at: D(2.95, 4.1), turn: 0.2, ...V([0.5, 0.4, 0.6], [-0.5, 0.4, 0.6]), face: F("lid", "smile", [0.4, -0.3], 0, 0.1) }, { t: 15.9, k: 1.3, turn: 0, face: F("lid", "line", [0.9, 0], 0.1, 0.06) }, { t: 17.1, k: 1.3, turn: -0.5, lean: [0, 0.1], face: F("shine", "smirk", [-0.7, -0.5], 0, 0.14) }, { t: T.bulu + 0.05, k: 2, lean: [0, -0.05], face: F("shine", "grin", [-0.4, 0.2], 0, 0.18) }, { t: 18.6, k: 1.5, at: D(3.42, 4.1), turn: 0.1, lean: [0, 0.12], face: F("lid", "line", [0.3, -0.7], 0, 0.1) }, { t: 19.7, k: 1.4, at: D(3.36, 4.15), turn: 0.1, lean: [0, 0.2], face: F("lid", "o", [0.2, -0.7], 0, 0.1) }, { t: 21.95, k: 1.5, at: D(3.08, 4.15), lean: [0, -0.02], ...V([0.55, 0.7, 0.5], [-0.55, 0.7, 0.5]), face: F("shine", "o", [0.3, -0.5], -0.1, 0.18) }, { t: 23.4, k: 1.8, ...V([0.7, 0.8, 0.6], [-0.7, 0.8, 0.6]), face: F("dot", "wavy", [0.3, -0.5], -0.35, 0.18) }, { t: 24.7, k: 1.6, ...SORAK, face: F("shine", "laugh", [0.8, -0.3], 0, 0.18) }]) }, undefined, grabs(["handR", (s) => rambut(s), (s) => on(17.6, 21.95, s, 0.45, 0.3)])),
], (g) => {
  const sh = shadows(g, 1), A = semut(), b = bayang(g), balok = put(benda("balok"), DUDUK), pot = put(benda("lem"), POT, 0.2), toples = put(benda("toples"), TOPLES), babi = realAnimal("sow", { size: 0.8, shells: 10, tint: [0.8, 0.54, 0.52] }), helai = benda("bulu", K), E = T.tempel.map(() => benda("egrang", K)); g.add(A, balok, pot, toples, babi, helai, ...E, contact(2.4, 4.95, 0.72, 0.012, 0.4)); babi.position.set(2.3, 0, 4.85); babi.rotation.y = -1.05; [helai, ...E].forEach((m) => m.traverse((q) => q.layers.enable(CAST_LAYER)));
  return (s, Q, c) => { sh(s, Q, c); babi.at("watch", 30 * s, { from: ["eat", 30 * s, 1 - sm(T.bulu, T.bulu + 0.25, s) * (1 - sm(T.bulu + 1.6, T.bulu + 2.1, s))] }); babi.position.y = 0.1 * Math.max(0, Math.sin(PI * clamp((s - T.bulu) / 0.28)));
    const n = T.tempel.filter((t) => s >= t).length, tegak = s >= T.berdiri, w = on(T.goyang - 0.05, 24.35, s, 0.15, 0.3), j = j3(s);
    if (!tegak) A.at(PADA_BALOK(s, n)); else { const lagiJalan = s > 24.05; A.at({ ...lagi(j, { egrang: 6 }), p: add(lagiJalan ? j.p : DUDUK, [0, lagiJalan ? ATAS : 0, 0]), yaw: lagiJalan ? j.yaw : 0.5, naik: -0.06 * (1 - pop(T.berdiri, 0.3, s)), oleng: [w * 0.17 * Math.sin(8.5 * (s - T.goyang)), w * 0.07 * Math.sin(6.1 * s) + 0.1 * sm(24.4, 24.9, s)], kepala: [w * 0.4 * Math.sin(5 * s) - 0.5 * sm(24.3, 24.8, s), mix(-0.25 * (1 - sm(22.7, 23.1, s)), 0.2, sm(24.3, 24.8, s)), -w * 0.2 * Math.sin(8.5 * (s - T.goyang))], mata: [0.3 * w * Math.sin(9 * s), mix(-0.5, 0.15, sm(22.7, 23.1, s))], lid: Math.max(kedip(s, 1.1), 0.3 * sm(24.5, 24.9, s)), alis: mix(-0.7 * w, 0.35, sm(24.3, 24.8, s)) }); }
    b(tegak && s > 24.05 ? add(j.p, [0, ATAS, 0]) : DUDUK); helai.visible = s < T.lem; taruh(helai, helaiDi(s), [0, 0, s < T.bulu ? 0.5 : mix(0.5, 0.05, sm(T.bulu, T.bulu + 0.3, s))]);
    E.forEach((m, i) => { m.visible = i === 0 ? s >= T.lem && s < T.tempel[0] : s < T.tempel[i]; if (m.visible) { const [p, k] = egrangDi(i, s); taruh(m, p, [0.12 * (1 - k) * Math.sin(2 * i), 0, 0.16 * (1 - k) * Math.cos(2.4 * i)]); } }); }; });
function PADA_BALOK(s: number, n: number): Semut { const kiri = 1 - 2 * sm(T.tempel[2], T.tempel[2] + 0.2, s), u = sm(19.6, 19.9, s) * (1 - sm(21.9, 22.2, s)); return { p: DUDUK, yaw: 0.5, naik: 0.36, duduk: 1, egrang: n, jalan: s, kepala: [mix(-0.5 + 0.1 * Math.sin(2 * s), kiri * 0.5, u), mix(0, -0.35, u), 0.06 * Math.sin(3 * s)], mata: [kiri * 0.5 * u - 0.5 * (1 - u), -0.6 * u], lid: Math.max(kedip(s, 0.3), 0.75 * on(19.75, 20.0, s, 0.05, 0.1)), alis: -0.35 }; }
/** the hair: in the pig, in his fist, in the glue */
function helaiDi(s: number): V3 { return s < T.bulu ? add(CABUT, [0, -0.14, 0]) : mix3(mix3(add(CABUT, [0, -0.14, 0]), [3.0, 1.12, 4.72], pop(T.bulu, 0.3, s)), add(POT, [0.0, 0.2, 0]), sm(18.8, 19.2, s)); }
/** stilt i: its foot, and 1 when it is at the leg */
function egrangDi(i: number, s: number): [V3, number] { const t = T.tempel[i], dari: V3 = i ? add(TOPLES, [0.035 * Math.cos(2.4 * i), 0.03, 0.035 * Math.sin(2.4 * i)]) : add(POT, [0, 0.2, 0]), ke = add(TUMIT[i], [0, -EG, 0]), a = i ? T.tempel[i - 1] + 0.42 * (t - T.tempel[i - 1]) : T.lem + 0.08, u = sm(a, t, s); return [add(mix3(dari, ke, u), [0, 0.16 * 4 * u * (1 - u) * 0.6, 0]), u]; }
/** what his right hand holds at the second s */
function rambut(s: number): V3 { if (s < T.lem) return add(helaiDi(s), [0, 0.13, 0]); const n = T.tempel.findIndex((t) => s < t); if (n < 0) return add(TUMIT[5], [0, -0.1, 0]); const t0 = n ? T.tempel[n - 1] : T.lem, a = n ? t0 + 0.42 * (T.tempel[n] - t0) : t0, p = add(egrangDi(n, s)[0], [0, 0.14, 0]); return n && s < a ? mix3(add(TUMIT[n - 1], [0, -EG + 0.14, 0]), p, sm(t0, a, s)) : p; }

// ---------- 4 · ten metres home, five too many ----------
const j4 = jejak((s) => { if (s < 35.2) return [maju(s), LINTASAN]; const u = clamp((s - 35.2) / 2.1), r = 0.46 * Math.sin(PI * clamp(u * 1.0)) ** 0.7, a = 11.5 * (u * u * (3 - 2 * u)) * 0.5 + 5.75 * u; return [UJUNG4 + r * Math.sin(a), LINTASAN + 0.1 * u + r * (1 - Math.cos(a)) * 0.62]; }, 28, 41, PI / 2, 12);
const X4 = (s: number) => maju(s), a4 = at(4), ikut = (t: number, dx: number, y: number, z: number, tx = 0, ty = 0.32, tz = 0.15) => a4(t, [X4(t) + dx, y, z], [X4(t) + tx, ty, tz], 82), pulang = shot(4, TERIK, (s) => [X4(s) + 0.4, 0.3, 0], 5, [a4(27.05, [-1.35, 1.0, 1.75], [2.4, 0.2, 0.0], 82), ikut(28.3, 0.35, 0.62, 1.95, 0.35), ikut(29.3, 0.75, 0.5, 1.5, 0.1), ikut(30.45, 1.15, 0.62, 1.55, 0.05), ikut(31.4, -0.35, 0.95, 2.15, 0.45), ikut(32.3, 0.35, 0.8, 2.1, 0.05), ikut(33.4, 1.05, 0.5, 1.6, 0.1), a4(34.6, [15.55, 0.5, 1.7], [15.0, 0.32, 0.2], 82), a4(35.9, [14.55, 0.85, 1.95], [15.0, 0.25, 0.4], 82), a4(37.3, [15.3, 0.55, 1.75], [15.0, 0.32, 0.4], 82), a4(38.65, [15.3, 1.5, 1.3], [15.0, 1.15, -1.1], 82), a4(39.4, [15.0, 1.42, 1.0], [15.0, 1.15, -1.1], 82)], [
  who(4, P.ilmuwan, { seed: 4, keys: keys(4, [{ t: -9, at: D(14.45, -1.0), turn: -0.4, lean: [0, 0.1], ...V([0.5, 0.4, 0.5], [-0.5, 0.4, 0.5]), face: F("shine", "smile", [-0.9, -0.3], 0, 0.14) }, { t: 32.1, k: 1.8, turn: 0, ...ANGKAT, face: F("dot", "o", [0, -0.5], -0.2, 0.2) }, { t: 34.8, k: 1.2, lean: [0, 0.2], turn: 0.2, ...V([0.45, 0.2, 0.4], [-0.45, 0.2, 0.4]), face: F("dot", "line", [0.4, -0.7], -0.2, 0.16) }, { t: 37.7, k: 1.4, turn: 0.45, lean: [0, 0], ...GARUK, face: F("lid", "line", [0.8, 0], -0.15, 0.14) }, { t: 38.7, k: 1.5, turn: 0.2, ...ANGKAT, face: F("dot", "wavy", [0.5, 0.2], -0.3, 0.2) }]) }),
  who(4, P.teman, { seed: 9, keys: keys(4, [{ t: -9, at: D(15.65, -1.05), turn: -0.5, ...LIPAT, face: F("lid", "frown", [-0.9, -0.2], 0.1, 0.06) }, { t: 32.2, k: 1.4, turn: -0.1, face: F("lid", "smirk", [-0.4, -0.5], 0.1, 0.1) }, { t: 35.0, k: 1.2, lean: [0, 0.14], face: F("dot", "line", [-0.4, -0.7], -0.1, 0.16) }, { t: 37.9, k: 1.4, turn: -0.45, lean: [0, 0], face: F("lid", "line", [-0.8, 0], 0, 0.14) }, { t: 38.9, k: 1.5, turn: -0.15, ...ANGKAT, face: F("dot", "o", [-0.3, 0.1], -0.2, 0.2) }]) }),
], (g) => { const sh = shadows(g, 2), A = semut(), b = bayang(g); g.add(A); return (s, Q, c) => { sh(s, Q, c); const j = j4(s), cari = on(34.6, 37.4, s, 0.2, 0.3), diam = sm(37.2, 37.6, s); b(j.p); A.at(lagi(j, { egrang: 6, yaw: mix(s < 28.2 ? PI / 2 - 0.5 * (1 - sm(27.6, 28.2, s)) : j.yaw, 13.0, 0) + diam * Math.atan2(Math.sin(0.25 - j.yaw), Math.cos(0.25 - j.yaw)), kepala: [s < 34.5 ? -0.55 * (1 - sm(31.2, 31.5, s) * (1 - sm(32.6, 32.9, s))) : 0.65 * cari * Math.sin(6.2 * s), 0.05 - 0.3 * cari + 0.1 * diam, 0.3 * diam], mata: [0.55 * cari * Math.sin(9 * s), -0.3 * cari + 0.2 * diam], lid: kedip(s, 0.8), alis: s < 34.5 ? 0.25 : -0.6, oleng: [0, 0.08 * on(29, 34, s, 0.5, 0.5)] })); }; });

// ---------- 5 · the meter in its body ----------
const Z5 = -2.75, j5 = jejak((s) => [18.55 + 0.3 * (s - 40), Z5], 34, 51, PI / 2), a5 = at(5), X5 = (s: number) => 18.55 + 0.3 * (s - 40), argo = shot(5, TERIK, [19.6, 0.4, -3.2], 5, [a5(40.45, [19.15, 0.6, -1.25], [18.95, 0.32, Z5], 82), a5(42.0, [19.75, 0.5, -1.45], [19.35, 0.28, Z5], 82), a5(43.4, [19.95, 0.75, -1.15], [19.7, 0.4, Z5 - 0.2], 82), a5(44.8, [20.45, 0.7, -1.3], [20.1, 0.4, Z5 - 0.1], 82), a5(45.9, [20.2, 0.68, -1.75], [20.35, 0.5, Z5], 82), a5(46.95, [20.4, 0.85, -0.95], [20.45, 0.8, -4.0], 82)], [], (g) => {
  const A = semut({ argo: -PI / 2 }), b = bayang(g), N = [1, 2, 3].map((n) => { const m = put(benda(`angka_${n}`, 0.95), [19.05 + 0.62 * (n - 1), 0, Z5 - 0.75]); g.add(m, contact(19.05 + 0.62 * (n - 1), Z5 - 0.75, 0.24, 0.012)); return m; }), kaki = tanda(g, 60, "#8f5338", 0.03, 0); g.add(A);
  return (s) => { const j = j5(s), geleng = on(43.0, 45.1, s, 0.2, 0.3); b(j.p); A.at(lagi(j, { langkah: 1, kepala: [-0.75 + 0.35 * geleng * Math.sin(9 * s), 0.05 - 0.2 * on(41.3, 42.8, s), 0], mata: [-0.2, -0.5 * on(41.2, 42.8, s)], lid: Math.max(kedip(s), 0.3 * geleng), alis: 0.15 })); A.argo!.tulis(100 + Math.floor((j.jalan / LANGKAH) * 2)); N.forEach((m, i) => { const t = [T.satu, T.dua, T.tiga][i]; m.rotation.x = -1.5 * pop(t, 0.22, s); }); kaki((i) => { const d = (i - 12) * LANGKAH * 0.25, x = X5(34) + d; return x > j.p[0] - 0.15 || x < 16 ? null : [x, Z5 + (i % 2 ? 0.2 : -0.2), 1]; }); }; });

// ---------- 6 · as many steps, longer steps ----------
const [XA, XB] = LOMBA.x, W6 = (s: number) => clamp((s - 48.0) / 4.6), J6A = jejak((s) => [XA, mix(LOMBA.z0, LOMBA.rumah, W6(s))], 43, 58, 0), J6B = jejak((s) => [XB, mix(LOMBA.z0, LOMBA.lewat, W6(s))], 43, 58, 0), a6 = at(6), banding = shot(6, TERIK, [16.3, 0.3, -1.3], 5, [a6(48.2, [16.5, 1.4, -1.9], [16.3, 0.2, -4.3], 82), a6(49.4, [16.05, 1.0, -0.7], [16.35, 0.3, -3.1], 82), a6(50.7, [16.75, 0.6, 1.1], [16.5, 0.3, -1.3], 82), a6(51.9, [16.3, 1.1, 2.85], [16.6, 0.3, 0.1], 82), a6(52.95, [16.65, 0.8, 2.6], [16.8, 0.47, 1.2], 82), a6(54.1, [17.0, 1.05, 2.95], [16.15, 0.45, -0.1], 82)], [], (g) => {
  const A = semut({ argo: 0 }), B = semut({ argo: 0 }), ba = bayang(g), bb = bayang(g), ta = tanda(g, 40, "#2f6fb0", 0.045, 0), tb = tanda(g, 40, "#e2502a", 0.045, 0); g.add(A, B);
  return (s) => { const a = J6A(s), b = J6B(s), n = Math.round(20 * W6(s) - 0.35), tiba = s >= T.sampai; ba(a.p); bb(b.p);
    A.at(lagi(a, { kepala: [0.12 * Math.sin(2 * s), 0, 0], lid: Math.max(kedip(s, 0.4), 0.45 * sm(52.8, 53.0, s)), alis: 0.1, naik: 0.05 * Math.abs(Math.sin(9 * s)) * on(52.8, 54.2, s) })); B.at(lagi(b, { egrang: 6, kepala: [0.5 * on(53.1, 53.6, s) - 0.75 * sm(53.6, 53.9, s) + 0.06 * Math.sin(2.3 * s), 0.02, 0.12 * sm(53.6, 54, s)], mata: [-0.6 * sm(53.7, 54, s), 0], lid: kedip(s, 1.4), alis: mix(0.2, -0.65, sm(53.2, 53.6, s)) }));
    for (const [q, m] of [[a, A], [b, B]] as const) { void q; m.argo!.tulis(n, tiba); }
    const jejakKaki = (x: number, S: number) => (i: number): [number, number, number] | null => { const k = Math.floor(i / 2); return k <= n && k <= 20 ? [x + (i % 2 ? 0.2 : -0.2), LOMBA.z0 + (k * S) / 2, 1] : null; }; ta(jejakKaki(XA, LANGKAH)); tb(jejakKaki(XB, LANGKAH_EGRANG)); }; });

// ---------- 7 · out of the door on stilts, and back to the door ----------
const j7 = jejak(lewatTitik([[54.2, 10, -0.98], [55.0, 10, -0.7], [55.8, 9.95, 0.1], [56.5, 9.0, 0.5], [57.6, 7.3, 0.5], [58.3, 6.75, 0.95], [58.9, 7.3, 1.35], [59.9, 9.35, 0.95], [T.depan, 10.0, 0.05]]), 54.2, 65, 0, 8), a7 = at(7), depan7 = shot(7, TERIK, [9.4, 0.3, 0.2], 5, [a7(55.3, [10.35, 0.8, 2.5], [9.85, 0.36, -0.3], 82), a7(56.75, [8.1, 0.8, 2.85], [7.6, 0.32, 0.4], 82), a7(58.4, [7.6, 0.72, 3.1], [7.2, 0.32, 0.9], 82), a7(59.35, [8.95, 0.72, 3.0], [8.5, 0.32, 0.9], 82), a7(60.3, [10.75, 0.85, 2.1], [10.15, 0.42, -0.4], 82), a7(61.1, [10.6, 0.95, 1.95], [10.5, 0.6, -0.4], 82)], [
  who(7, P.ilmuwan, { seed: 4, jumps: hop(7, [60.65, 0.3], [61.15, 0.2]), keys: keys(7, [{ t: -9, at: D(11.45, -0.35), turn: -0.6, lean: [0, 0.12], ...V([0.4, 0.7, 0.5], [-0.4, 0.7, 0.5]), face: F("shine", "o", [-0.8, -0.4], -0.1, 0.16) }, { t: 60.6, k: 1.8, turn: -0.2, lean: [0, 0], ...SORAK, face: F("shine", "laugh", [-0.5, -0.3], 0, 0.18) }]) }),
], (g) => { const sh = shadows(g, 1), A = semut(), b = bayang(g); g.add(A); return (s, Q, c) => { sh(s, Q, c); const j = j7(s), u = sm(60.5, 60.9, s); b(j.p); A.at(lagi(j, { egrang: 6, yaw: j.yaw + u * Math.atan2(Math.sin(0.55 - j.yaw), Math.cos(0.55 - j.yaw)), kepala: [0.25 * Math.sin(3 * s) * (1 - u), 0.1 * u, 0], lid: Math.max(kedip(s, 0.2), 0.4 * u), alis: 0.25, naik: 0.07 * u * Math.abs(Math.sin(8 * s)) })); }; });

// ---------- 8 · the friend tries it himself ----------
const NAIK = 0.62, F8 = (s: number) => ((Xs(s)[0] - 12.6) / 1.0) * 2 * PI, tinggi8 = (s: number) => NAIK * sm(64.5, 64.8, s) + 0.18 * Math.sin(PI * clamp((s - 64.45) / 0.45)) - (NAIK + 0.33) * sm(69.0, 69.32, s) ** 1.5, jatuh = (s: number) => sm(69.0, 69.32, s);
const diEgrang: Fix = (p, s) => { const u = sm(64.5, 64.8, s) * (1 - jatuh(s)), [x, z] = Xs(s), h = m2(p.hips), q = by(p, [x - h[0], tinggi8(s) - 0.05 * sm(66.2, 66.5, s) * (1 - jatuh(s)), z - h[2]]), w = sm(66.2, 66.5, s) * (1 - jatuh(s)), f = F8(s), k = jatuh(s);
  const kaki = (sisi: 1 | -1, ph: number, F0: Pose3["footR"]): Pose3["footR"] => { const zc = 0.19 * Math.cos(f + ph) * w, y = 0.14 * Math.max(0, -Math.sin(f + ph)) * w, a = p.turn ?? 0; return { ...F0, p: mix3(F0.p, d2(add([x, tinggi8(s) + 0.02 + y, z], [sisi * 0.17 * Math.cos(a) + zc * Math.sin(a), 0, -sisi * 0.17 * Math.sin(a) + zc * Math.cos(a)])), Math.max(u, 0)) }; };
  let r = { ...q, footR: kaki(-1, 0, q.footR), footL: kaki(1, PI, q.footL) };
  if (k > 0) r = { ...r, footR: { ...r.footR, p: mix3(r.footR.p, d2([x - 0.3, 0.12, z + 0.5]), k) }, footL: { ...r.footL, p: mix3(r.footL.p, d2([x + 0.3, 0.16, z + 0.48]), k) } };
  return r; };
/** the foot of a pole: under the shoe, on the sand */
const TANCAP: [V3, V3] = [[12.28, 0, 1.28], [12.92, 0, 1.28]], tiang = (sisi: 0 | 1, s: number, p: Pose3): V3 => { const F1 = m2((sisi ? p.footL : p.footR).p), k = sm(64.35, 64.75, s); return mix3(TANCAP[sisi], [F1[0] + (sisi ? 0.06 : -0.06), Math.max(0, F1[1] - NAIK), F1[2] + 0.02], k); };
const pegang = (sisi: 0 | 1) => (s: number, p: Pose3): V3 => add(tiang(sisi, s, p), [0, mix(1.05, 1.42, sm(64.4, 64.8, s)), 0.03]);
const a8 = at(8), LUMPUR = rng(8), PERCIK = Array.from({ length: 90 }, () => { const a = 6.28 * LUMPUR(), v = 1.0 + 2.4 * LUMPUR(); return { v: [v * Math.cos(a) * 0.75, 2.2 + 3.0 * LUMPUR(), v * Math.sin(a) * 0.75] as V3, r: 0.012 + 0.032 * LUMPUR(), t: 0.05 * LUMPUR() }; });
const coba = shot(8, TERIK, (s) => [Xs(s)[0], 0.7, Xs(s)[1]], 5, [a8(62.0, [12.95, 1.5, 2.5], [12.6, 1.2, 1.1], 82), a8(63.6, [12.35, 1.45, 2.35], [12.6, 1.22, 1.1], 82), a8(64.85, [13.0, 1.55, 3.3], [12.65, 1.3, 1.1], 82), a8(65.75, [12.5, 1.95, 2.3], [12.62, 1.88, 1.1], 82), a8(66.55, [13.4, 1.25, 3.8], [12.9, 1.12, 1.2], 82), a8(67.8, [Xs(67.8)[0] + 0.6, 1.25, 4.6], [Xs(67.8)[0] + 0.1, 1.15, 1.6], 82), a8(68.8, [Xs(68.8)[0] + 0.4, 1.35, 4.8], [Xs(68.8)[0] + 0.1, 1.1, 2.1], 82), a8(69.5, [19.4, 0.98, 4.15], [19.55, 0.62, 2.2], 82), a8(70.35, ...NOL(AKHIR), 82), a8(END, ...NOL(AKHIR), 82)], [
  who(8, P.teman, { seed: 9, keys: keys(8, [{ t: -9, at: D(12.6, 1.1), turn: -0.2, ...LIPAT, face: F("lid", "frown", [-0.5, 0], 0.25, 0.05) }, { t: 62.4, k: 1.4, head: { turn: 0, tilt: 0.12 }, face: F("lid", "frown", [0, 0], 0.3, 0.05) }, { t: 63.4, k: 1.5, turn: 0, head: { tilt: 0 }, ...V([0.62, 0.9, 0.35], [-0.62, 0.9, 0.35]), face: F("lid", "grin", [0, 0], 0.2, 0.1) }, { t: 66.2, k: 1.4, turn: 0.95, face: F("line", "o", [0, 0], 0, 0.1) }, { t: 67.0, k: 1, face: F("line", "smile", [0, 0], 0, 0.1) }, { t: 68.95, k: 2.4, turn: 0.15, face: F("line", "wavy", [0, 0], -0.4, 0.2) }, { t: 69.3, k: 1.8, hip: 1.17, ...V([0.75, 0.05, 0.35], [-0.75, 0.05, 0.35]), face: F("dot", "wavy", [0, 0.2], -0.45, 0.2) }]) }, undefined, diEgrang, grabs(["handR", pegang(0), (s) => sm(63.5, 63.9, s) * (1 - on(65.35, 65.95, s, 0.15, 0.2)) * (1 - sm(68.95, 69.05, s))], ["handL", pegang(1), (s) => sm(63.6, 64.0, s) * (1 - sm(68.95, 69.05, s))]), (p, s) => { const u = on(65.35, 65.95, s, 0.15, 0.2); if (u <= 0) return p; const h = m2(p.hips); return { ...p, handR: mix3(p.handR, d2([h[0] - 0.24, h[1] + mix(0.88, 0.72, sm(65.6, 65.78, s)), h[2] + 0.22]), u) }; }),
], (g) => {
  const sh = shadows(g, 1), tg = [0, 1].map(() => { const m = benda("jangkungan"); g.add(m); return m; }), ikat = benda("ikat", 0.98), A = semut(), b = bayang(g), babi = realAnimal("sow", { size: 0.85, shells: 10, tint: [0.8, 0.54, 0.52] }), anak = [0, 1].map(() => realAnimal("pig_far", { size: 0.5, tint: [0.8, 0.54, 0.52] })), cat = toon({ color: "#7a4a34", shade: "#4e2c2a", spec: 0.6 }), butir = PERCIK.map((q) => { const m = mesh(new THREE.SphereGeometry(q.r, 12, 9), cat); g.add(m); return m; }); ikat.traverse((m) => m.layers.enable(CAST_LAYER)); g.add(ikat, A, babi, ...anak);
  babi.position.set(KANDANG[0] + 1.15, 0, KANDANG[2] - 0.15); babi.rotation.y = PI + 0.35; anak[0].position.set(KANDANG[0] - 0.9, 0, KANDANG[2] - 1.0); anak[0].rotation.y = -0.5; anak[1].position.set(KANDANG[0] + 1.3, 0, KANDANG[2] + 0.95); anak[1].rotation.y = 2.4; [[babi, 0.85], ...anak.map((a) => [a, 0.5] as const)].forEach(([a, k]) => g.add(contact((a as THREE.Object3D).position.x, (a as THREE.Object3D).position.z, 0.75 * (k as number), 0.03, 0.4)));
  const jA = jejak(lewatTitik([[68.3, 16.2, 4.9], [69.4, 17.5, 4.8], [70.05, AKHIR[0], AKHIR[2]]]), 68, 72, PI / 2, 8);
  return (s, Q, c) => { sh(s, Q, c); const p = Q[0], k = jatuh(s);
    tg.forEach((m, i) => { const f = tiang(i as 0 | 1, s, p), r = sm(69.0, 69.4, s); if (s < 69.0) taruh(m, f, [0, 0, 0]); else { const f0 = [19.05, 19.55][i]; taruh(m, [f0 + (i ? 0.5 : -0.35) * r, 0.05 * r, 2.2 + (i ? -0.5 : 0.2) * r], [(i ? -1.1 : 0.2) * r, 0, (i ? -1.5 : 1.52) * r]); } });
    // the cloth: on his brow, over his eyes from "mata" on, pushed up again in the mud
    const h = m2(p.hips), [lr, lf] = p.lean ?? [0, 0], up: V3 = [Math.sin(lr), Math.cos(lr) * Math.cos(lf), Math.cos(lr) * Math.sin(lf)], e = add(h, up, 0.78), a = Math.atan2(c[0] - e[0], c[2] - e[2]), t = mix(0.045, -0.1, sm(65.6, 65.78, s)) + 0.145 * sm(69.32, 69.5, s), d = 0.13; taruh(ikat, add(e, [d * Math.sin(a), t, d * Math.cos(a)]), [0, a, -(p.head?.tilt ?? 0)]);
    babi.at("watch", 30 * s, { from: ["eat", 30 * s, 1 - sm(69.0, 69.3, s)] }); anak.forEach((m, i) => m.at("idle", 30 * s + 40 * i));
    butir.forEach((m, i) => { const q = PERCIK[i], w = s - 69.2 - q.t, y = 0.05 + q.v[1] * w - 4.9 * w * w; m.visible = w > 0 && y > 0; if (m.visible) m.position.set(19.58 + q.v[0] * w, y, 2.2 + q.v[2] * w); }); void k;
    const j = jA(s), u = sm(69.95, 70.3, s), q = MENUNDUK(s - END); b(j.p); A.at({ ...lagi(j, { egrang: 6 }), ...q, yaw: j.yaw * (1 - u), kepala: q.kepala!.map((v) => v * u) as V3, lid: 0.12 }); }; });
void TAKSI; void REMAH;

// ---------- the take ----------
export const BAGIAN = [hook, jalan, halah, tempel, pulang, argo, banding, depan7, coba],
  /** no part has another hour or another place: the camera never whips */ KIBAS: number[] = [],
  /** from when the shadows are those of a part: in the middle of the flight, or they vanish before the camera has left */ MULAI = BAGIAN.map((b) => (b.i === 0 ? -9 : START[b.i] + (b.i === 4 ? 0.5 : 0.2))),
  kini = (s: number) => { let n = 0; while (n < BAGIAN.length - 1 && s >= MULAI[n + 1]) n++; return n; };
/** seconds at which the camera whips into another scene */
export const PINDAH: number[] = KIBAS.map((i) => START[i]);
/** the first actor of part i in the one list of actors */
const ORANG = (i: number) => BAGIAN.slice(0, BAGIAN.findIndex((b) => b.i === i)).reduce((n, b) => n + b.actors.length, 0);
const take1: Shot<"dunia"> = {
  len: END, set: "dunia", glide: true, carry: bawa, along: (s) => (s > 28.9 && s < 34.2) || (s > 66.8 && s < 69), look: (s) => BAGIAN[kini(s)].look(s), focus: (s) => BAGIAN[kini(s)].focus(s), r: (s) => BAGIAN[kini(s)].r(s), cam: BAGIAN.flatMap((b) => b.cam), actors: BAGIAN.flatMap((b) => b.actors), talks: [{ who: ORANG(2), a: T.halah, b: 15.35 }],
  build: (g, set) => {
    let dari = 0; const L = BAGIAN.map((b) => { const own = new THREE.Group(), n = dari; dari += b.actors.length; g.add(own); return { b, own, n, play: b.build(own, set) }; });
    return (s, Q, cam) => { const glows: Glow[] = []; for (const { b, own, n, play } of L) { own.visible = ada(b.i, s); if (own.visible) glows.push(...((play(s, Q.slice(n, n + b.actors.length), cam) || []) as Glow[])); } return glows; };
  },
};
export const SHOTS: Shot<"dunia">[] = [take1];
export const film = toonFilm<"dunia">({ dunia }, SHOTS, { shakes: shakesOf(cuesOf(T, START, END).CUES) }), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await Promise.all([loadVehicles(url, ["sedan"]), loadReal(url, ["sow", "pig_far"]), film.init(gl, url)]); };
