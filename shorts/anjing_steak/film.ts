// Anjing Steak · THE FILM: one flying take in one world. A big dog bursts out of the river with a child in its mouth, and eats a steak with a sly look; the newspaper; a child falls in, everybody runs in circles, the dog leaps, pulls, gets a steak; two days later again, and again, and again; the dog gets fat;
// the butcher smells a crook; they hide behind bushes: nobody there but the dog, it looks left, looks right, and pushes; why? a machine: child wet, steak comes; it presses the bell itself; the sign over the hero turns round; no more steaks, but for one child who stands with its back to the water and holds up a steak of its own. The last splash is the first one.
// The seconds are those of the voice (words_id.json).
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { contact, mesh } from "../../kit/toon/props";
import { splash } from "../../kit/toon/fx";
import { rng } from "../../kit/toon/tex";
import { loadCity } from "../../kit/toon/city";
import { loadReal } from "../../kit/toon/real_animals";
import { model } from "../../kit/toon/models";
import { CAST_LAYER } from "../../kit/toon/glide";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { DRAWN_DIM, type DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import { swing, type Key, type Script } from "../../kit/drawn/perform";
import { solvePose, type Face, type Pose3 } from "../../kit/character/skeleton";
import { PEOPLE as P, handuk } from "./people";
import { AIR, LAPAK, MESIN, PODIUM, SIANG, TIANG, TOMBOL, dunia, lereng, tanah } from "./sets";
import { PX, anjing, benda, type Anjing } from "./things";
import { cuesOf, shakesOf } from "./cues";
import WORDS from "./words_id.json";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), sm = (a: number, b: number, v: number) => ease((v - a) / (b - a)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** where each part begins (s of the film), and the moments in it */
export const START = [0, 4.25, 18.95, 24.3, 29.95, 31.9, 45.2, 58.75, 64.5], END = 73.3,
  T = { sungai: 1.32, penjahat: 3.62, koran: 5.44, cebur1: 8.25, panik: 9.9, anjing: 11.4, lompat: 11.96, gigit: 12.62, tepi: 14.6, tangis: 15.72, hadiah: 17.04, steak1: 18.2, hari: 19.02, cebur2: 20.1, lompat2: 22.22, steak2: 23.22, cebur3: 24.64, cebur4: 25.2, setiap: 26.0, basah: 27.54, gendut: 29.5, pasti: 29.98, semak: 33.18, anak: 34.08, sunyi: 35.92, cuma: 38.08, kiri: 40.42, kanan: 41.32, cebur5: 42.42, kenapa: 43.5, pahlawan: 47.4, basahA: 49.7, steakA: 50.52, basahB: 51.32, steakB: 52.1, bel: 53.92, keluar: 54.7, tak: 56.84, menekan: 57.74, hadiahB: 60.38, melatih: 63.3, penjahatB: 63.68, habis: 66.1, satu: 67.44, tepiC: 69.08, steakC: 71.76, cebur6: 72.95 };
export const NOLL: V3 = [0, 0, 0], O: V3[] = START.map(() => NOLL),
  /** its people and things are there from ADA[i][0] to ADA[i][1]: they come and go while the lens is somewhere else */
  ADA: [number, number][] = [[-9, 5.6], [3.2, 19.9], [18.85, 25.3], [23.2, 33.5], [23.2, 33.2], [30.6, 46.2], [44.3, 59.6], [57.2, 65.6], [64.5, 99]];
export const ada = (i: number, s: number) => s >= ADA[i][0] && s < ADA[i][1];
/** through [second, x, z], smooth */
const lewatTitik = (L: [number, number, number][]) => (s: number): [number, number] => {
  const n = L.length; if (s <= L[0][0]) return [L[0][1], L[0][2]]; if (s >= L[n - 1][0]) return [L[n - 1][1], L[n - 1][2]]; const i = L.findIndex((q) => q[0] > s) - 1, h = L[i + 1][0] - L[i][0], u = (s - L[i][0]) / h, m = (j: number, k: 1 | 2) => (j <= 0 || j >= n - 1 ? 0 : (L[j + 1][k] - L[j - 1][k]) / (L[j + 1][0] - L[j - 1][0])), H = (k: 1 | 2) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * L[i][k] + (u3 - 2 * u2 + u) * h * m(i, k) + (3 * u2 - 2 * u3) * L[i + 1][k] + (u3 - u2) * h * m(i + 1, k); }; return [H(1), H(2)]; };
const at = (_i: number) => (t: number, pos: V3, target: V3, fov = 82, roll = 0) => ({ ...st(t, pos, target, fov), roll }), lewat = (t: number, pos: V3, target: V3, fov = 82) => ({ ...st(t, pos, target, fov), roll: 0, via: true }), hop = (...L: [number, number?][]) => L.map(([t, h]) => ({ t, h: h ?? 0.14 }));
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
const who = (i: number, style: DrawnStyle, script: Script, y: Tanah = () => 0, ...fix: Fix[]): Actor => ({ style, script: { ...script, awake: script.awake ?? !!(style.wear as { mustache?: unknown } | undefined)?.mustache }, fix: (p, t, dari) => { if (!ada(i, t)) return { ...p, hips: [0, -400, 0] }; const cam = add(dari, O[i], -1), h = m2(p.hips); p = { ...p, head: { ...p.head, hair: [p.head?.hair?.[0] ?? 0, 0] } }; /* no hair on end: it reads as horns */ return by(genggam(fix.reduce((q, f) => f(q, t, cam), by(p, [0, y(h[0], h[2]) - (1 - (style.size ?? 1)) * h[1] /* a child is drawn smaller round its hips */, 0])), cam), O[i]); } });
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
interface Jejak { p: V3; yaw: number; jalan: number; laju: number }
/** a walk: where it is by the second; the metres it has gone, where it looks and how fast it is follow from that */
const jejak = (pos: (s: number) => [number, number], t0: number, t1: number, yaw0: number, putar = 9) => {
  const n = Math.ceil((t1 - t0) * 60), D: Jejak[] = []; let yaw = yaw0, putaran = 0, jalan = 0, [px, pz] = pos(t0);
  for (let i = 0; i <= n; i++) { const [x, z] = pos(t0 + i / 60), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz), v = d * 60; jalan += d; let e = v > 0.12 ? Math.atan2(dx, dz) - yaw : 0; e = Math.atan2(Math.sin(e), Math.cos(e)); putaran += 0.4 * (e * Math.min(1, putar / 60) - putaran); /* a turn begins and ends softly */ yaw += putaran; D.push({ p: [x, 0, z], yaw, jalan, laju: v }); [px, pz] = [x, z]; }
  return (s: number): Jejak => { const f = clamp((s - t0) * 60, 0, n), i = Math.min(n - 1, Math.floor(f)), k = f - i, a = D[i], b = D[i + 1]; return { p: mix3(a.p, b.p, k), yaw: mix(a.yaw, b.yaw, k), jalan: mix(a.jalan, b.jalan, k), laju: mix(a.laju, b.laju, k) }; };
};
const kedip = (s: number, ph = 0) => { const u = (((s + ph) % 2.7) + 2.7) % 2.7; return u < 0.16 ? Math.sin((PI * u) / 0.16) : 0; };
// ---------- the dog on its ways ----------
interface Gerak extends Jejak { pitch: number }
const RENANG = AIR - 0.6, /** its eyes, a little larger than life: they must be read under black hair */ MATA = 1.35;
/** what carries the dog at x, z: the street, the slope, the water */
const dasar = (x: number, z: number) => (z > 0.3 ? (z < 1.6 ? lereng(z) * sm(2.7, 1.3, Math.abs(x)) : 0) /* over the edge of the slope without a jump */ : mix(RENANG, Math.max(RENANG, lereng(z)), sm(2.7, 1.9, Math.abs(x))));
/** the ways of the dog: [s, x, z] …, and its leaps [from s, to s, how high (m)] */
const jalan = (L: [number, number, number][], yaw0: number, lompat: [number, number, number][] = [], putar = 9) => {
  const j = jejak(lewatTitik(L), L[0][0] - 0.1, L[L.length - 1][0] + 0.1, yaw0, putar), y = (s: number) => {
    const q = j(s).p, e = lompat.find(([a, b]) => s >= a && s < b); let h = dasar(q[0], q[2]); if (e) { const [a, b, t] = e, A = j(a).p, B = j(b).p, u = (s - a) / (b - a); h = mix(dasar(A[0], A[2]), dasar(B[0], B[2]), u) + 4 * t * u * (1 - u); }
    for (const [, b] of lompat) h -= 0.42 * Math.sin(PI * clamp((s - b) / 0.5)) * (s > b ? 1 : 0); return h; };
  return (s: number): Gerak => { const q = j(s), a = j(s - 0.08), b = j(s + 0.08), d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]); return { ...q, laju: [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].reduce((n, d) => n + j(s + d).laju / 7, 0) /* it does not start in one frame */, p: [q.p[0], y(s), q.p[2]], pitch: clamp(0.8 * Math.atan2(y(s + 0.08) - y(s - 0.08), Math.max(0.12, d)), -0.75, 0.6) }; };
};
type Hewan = ReturnType<typeof anjing>;
/** the legs follow the ground: it stands (diam), walks, runs, paddles, and melts from one into the other */
const hidup = (A: Hewan, q: Gerak, s: number, o: { diam?: string; /** the clip it rested in before, and how much of it is left */ dulu?: [string, number]; gemuk?: number; mood?: Anjing["mood"]; yaw?: number; pitch?: number } = {}) => {
  const w = A.speed("walk"), r = A.speed("run"), basah = sm(-0.5, -0.95, q.p[1]), v = q.laju, J = q.jalan, base = { p: q.p, yaw: q.yaw + (o.yaw ?? 0), pitch: q.pitch + 0.14 * basah + (o.pitch ?? 0), gemuk: o.gemuk };
  if (o.dulu && v < 0.05 && !basah) A.at({ ...base, clip: o.diam ?? "watch", f: 30 * s, mood: { eye: MATA, ...o.mood, from: [o.dulu[0], 30 * s, o.dulu[1]] } });
  else if (basah > 0) A.at({ ...base, clip: "walk", f: 40 * s, mood: { eye: MATA, ...o.mood, from: ["run", J / r, 1 - basah] } });
  else if (v < 1.6) A.at({ ...base, clip: "walk", f: J / w, mood: { eye: MATA, ...o.mood, from: [o.diam ?? "watch", 30 * s, 1 - sm(0.05, 0.6, v)] } });
  else A.at({ ...base, clip: "run", f: J / r, mood: { eye: MATA, ...o.mood, from: ["walk", J / w, 1 - sm(1.6, 2.4, v)] } });
};
const kelopak = (s: number, ph = 0) => ({ eye: MATA, lid: kedip(s, ph) });
/** where its teeth are while it runs or swims (m), for whom it carries */
const moncong = (q: Gerak): V3 => { const c = Math.cos(q.pitch), r = 0.86 * c; return [q.p[0] + r * Math.sin(q.yaw), q.p[1] + 0.68 + 0.86 * Math.sin(q.pitch), q.p[2] + r * Math.cos(q.yaw)]; };
const bayangan = (g: THREE.Group, r = 0.62) => { const m = contact(0, 0, r, 0.02, 0.42, 0.75 * r); g.add(m); return (p: V3) => { m.visible = Math.abs(p[1] - tanah(p[0], p[2])) < 0.4 && p[2] > 0; m.position.set(p[0], tanah(p[0], p[2]) + 0.03, p[2]); }; };

// ---------- the children in the water ----------
const geser = (p: Pose3, h: V3): Pose3 => by(p, add(h, m2(p.hips), -1));
/** over the wall into the water: he touches it at the second t, at x, z; under, and up again, arms waving */
const cebur = (t: number, x: number, z: number, muncul = 0.4, /** from then on the dog has him */ sampai = 1e9): Fix => (p, s) => {
  if (s >= sampai) return p;
  const a = m2(p.hips), u = clamp((s - t + 0.45) / 0.45); if (u <= 0) return p;
  const y = u < 1 ? mix(a[1], AIR - 0.1, u * u) + 1.1 * u * (1 - u) : AIR - 0.1 - 1.4 * sm(t, t + 0.18, s) + 1.2 * sm(t + muncul, t + muncul + 0.3, s) + 0.03 * Math.sin(5 * s), k = sm(0, 0.4, u);
  const q = geser({ ...p, lean: [(p.lean?.[0] ?? 0) + 0.12 * Math.sin(6 * s) * k, mix(p.lean?.[1] ?? 0, -0.3 * Math.sin(PI * u), k)] }, [mix(a[0], x, u), y, mix(a[2], z, u)]);
  return { ...q, handR: mix3(q.handR, d2(depan(q, -0.36, 0.66 + 0.13 * Math.sin(12 * s), 0.12)), k), handL: mix3(q.handL, d2(depan(q, 0.36, 0.66 + 0.13 * Math.sin(12 * s + 2), 0.12)), k) };
};
/** in the teeth of the dog, by his collar, from a to b */
const gantung = (dog: (s: number) => Gerak, a: number, b: number): Fix => (p, s) => {
  const k = on(a, b, s, 0.16, 0.3); if (k <= 0) return p; const q = dog(s), m = moncong(q), H: V3 = [m[0] + 0.14 * Math.sin(q.yaw), m[1] - 0.36 + 0.02 * Math.sin(14 * s), m[2] + 0.14 * Math.cos(q.yaw)], r = geser({ ...p, turn: mix(p.turn ?? 0, 0.3, k), lean: [0.05 * Math.sin(7 * s) * k, mix(p.lean?.[1] ?? 0, 0.1, k)] }, mix3(m2(p.hips), H, k));
  const kaki = (f: Pose3["footR"], ph: number) => ({ ...f, p: add(f.p, d2([-0.12 * Math.sin(q.yaw), 0.05 * k, -0.12 * Math.cos(q.yaw) + 0.06 * Math.sin(9 * s + ph)]), k) });
  return { ...r, footR: kaki(r.footR, 0), footL: kaki(r.footL, 2), handR: mix3(r.handR, d2(depan(r, -0.3, 0.12, 0.28)), k), handL: mix3(r.handL, d2(depan(r, 0.3, 0.12, 0.28)), k) };
};
/** he drips: drops that fall from him and a dark wet spot at his feet */
const tetes = (g: THREE.Group, n = 12, seed = 1) => { const r = rng(seed), L = Array.from({ length: n }, () => ({ a: 6.28 * r(), d: 0.08 + 0.16 * r(), h: 0.3 + 0.6 * r(), t: r(), v: 0.55 + 0.3 * r() })), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 10, 8).scale(1, 1.6, 1), toon({ color: "#cfeef2", shade: "#6fb6c8", spec: 0.9, glow: 0.25, bare: true }), n), w = contact(0, 0, 0.34, 0.016, 0.5), M = new THREE.Matrix4(); im.frustumCulled = false; g.add(im, w);
  return (p: V3 | null, s: number) => { im.visible = w.visible = !!p; if (!p) return; w.position.set(p[0], p[1] + 0.02, p[2] + 0.02); L.forEach((q, i) => { const u = (s / q.v + q.t) % 1; im.setMatrixAt(i, M.makeTranslation(p[0] + q.d * Math.cos(q.a), p[1] + Math.max(0.01, q.h - 4 * u * u * 0.6), p[2] + q.d * Math.sin(q.a))); }); im.instanceMatrix.needsUpdate = true; }; };
const muncrat = (g: THREE.Group, x: number, z: number, o: Parameters<typeof splash>[0] = {}) => { const m = splash({ H: 1.15, R: 0.5, n: 130, seed: 5, ...o }); m.position.set(x, AIR, z); g.add(m); return m; };
/** hands that clap */
const tepuk = (a: number, b: number, ph = 0): Fix => (p, s) => { const u = on(a, b, s, 0.25, 0.25); if (u <= 0) return p; const d = 0.05 + 0.15 * Math.abs(Math.sin(9 * s + ph)); return { ...p, handR: mix3(p.handR, d2(depan(p, -d, 0.62, 0.36)), u), handL: mix3(p.handL, d2(depan(p, d, 0.62, 0.36)), u) }; };
/** a steak: k 1 = it is there */
const daging = (g: THREE.Group, k = 1) => { const m = benda("steak", 0.86 * k); m.traverse((q) => q.layers.enable(CAST_LAYER)); g.add(m); return m; };
/** a plate that lies: the model hangs on a wall */
const piring = () => { const g = new THREE.Group(), m = model("china_plate", PX); m.rotation.x = -PI / 2; m.scale.setScalar(1.35); return g.add(m); };
/** in its teeth, crosswise */
const digigit = (m: THREE.Object3D, A: Hewan, yaw: number) => { taruh(m, add(A.mulut(), [0.02 * Math.sin(yaw), -0.03, 0.02 * Math.cos(yaw)]), [0.25, yaw, 0]); };

/** the first and the last picture: from the edge of the quay into the same splash */
const S0: [number, number] = [3.0, -1.8];
export const NOL: [V3, V3] = [[2.3, 0.16, -0.28], [2.98, -0.42, -1.85]];
/** at the end the lens still sways 6 cm where it does not yet at 0 s: taken off, so the last picture is the first */
const NOLB: [V3, V3] = [add(NOL[0], [-0.02, 0.018, 0.045]), NOL[1]];
const LIPAT = V([-0.2, 0.62, 0.5], [0.2, 0.5, 0.54], [1, -0.3, 0.1], [-1, -0.3, 0.1]), ANGKAT = V([0.75, 0.75, 0.35], [-0.75, 0.75, 0.35], [0.6, -0.8, 0], [-0.6, -0.8, 0]), LEMAS = V([0.42, 0.0, 0.2], [-0.42, 0.0, 0.2]);

// ---------- 0 · the hero, and his look ----------
const J0 = jalan([[-0.4, 3.0, -1.8], [0.1, 2.95, -1.9], [0.7, 1.9, -2.7], [1.2, 0.6, -2.5], [1.7, 0.1, -1.2], [2.25, 0.05, 0.2], [2.6, 0.05, 0.55]], -2.2, [], 8), Y0 = (s: number) => -0.9 * (1 - sm(0.0, 0.42, s));
const G0 = (s: number): Gerak => { const q = J0(s); return { ...q, p: add(q.p, [0, Y0(s), 0]), pitch: q.pitch + 0.5 * (1 - sm(0.1, 0.6, s)) }; };
const hook = shot(0, SIANG, [0.9, 0, 0], 5, [at(0)(0, ...NOL), at(0)(0.15, [1.75, 0.45, 0.1], [1.95, -0.4, -2.4]), at(0)(0.8, [0.75, 0.9, 1.5], [0.35, -0.35, -2.4]), at(0)(1.8, [0.5, 0.98, 3.0], [-0.05, 0.3, 0.3]), at(0)(2.9, [0.4, 0.78, 2.35], [0.12, 0.62, 0.9])], [
  who(0, P.k4, { seed: 5, keys: [{ t: -9, at: D(-0.62, 0.25), turn: 0.25, ...LEMAS, face: F("ring", "o", [0, 0], -0.4, 0.16) }, { t: 1.9, k: 1.2, face: F("shine", "wavy", [0.6, 0], -0.4, 0.14) }, { t: 2.8, k: 1.2, face: F("shine", "smile", [0.8, 0.1], -0.1, 0.14) }] }, tanah, gantung(G0, -9, 2.25)),
], (g) => { const A = anjing(), b = bayangan(g), z = muncrat(g, ...S0), sh = shadows(g, 1, tanah), tt = tetes(g, 12, 3), d = daging(g); g.add(A); return (s, Q, c) => { sh(s, Q, c); z.at(s + 0.35); const q = G0(s), licik = sm(2.95, 3.3, s);
  hidup(A, q, s, { diam: "watch", mood: { lid: Math.max(kedip(s, 0.4), 0.42 * licik), look: [0.55 * licik * Math.cos(1.6 * (s - 3.2)), 0.05 * licik] } }); b(q.p); tt(s > 2.2 ? [-0.62, lereng(0.25), 0.25] : null, s);
  if (s < 2.72) { const u = clamp((s - 2.3) / 0.42), m = A.mulut(); taruh(d, add(mix3([1.9, 1.25, 2.1], m, u), [0, 1.2 * u * (1 - u), 0]), [6 * u, 0.4, 0]); d.visible = u > 0; } else { d.visible = true; digigit(d, A, q.yaw); } }; });

// ---------- 1 · the newspaper; a child falls in, a dog leaps ----------
const X1 = -3.2, J1 = jalan([[10.2, 7.5, 1.25], [10.7, 5.2, 1.25], [11.4, 0.9, 1.2], [11.98, -2.1, 0.75], [12.4, -3.0, -0.95], [12.62, -2.95, -1.5], [13.2, -1.9, -2.7], [13.8, -0.5, -2.75], [14.25, 0.0, -1.2], [14.75, 0.1, 0.7], [15.3, 0.75, 1.75], [15.9, 0.85, 2.05]], -PI / 2, [[11.98, 12.4, 0.35]], 9), YAH: V3 = [-1.0, 0, 2.35];
const HADAP1 = (s: number) => sm(15.4, 16.2, s), kepada = (yaw: number, to: number, k: number) => k * Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw));
const PIRING = track([[16.6, [-1.75, 0.72, 2.55]], [17.05, [-0.75, 1.02, 2.7]], [17.9, [-0.35, 0.72, 2.75]], [18.3, [-0.18, 0.7, 2.7]]]);
const koran = shot(1, SIANG, (s) => (s < 7.4 ? [-5, 0.5, 2.5] : s < 14.2 ? [-2.6, 0, 0.6] : [-0.4, 0.3, 2.0]), 5.5, [
  lewat(4, [-1.9, 1.2, 4.1], [-2.6, 0.95, 2.0]), at(1)(5.05, [-4.8, 1.42, 4.3], [-5.2, 1.33, 2.7]), at(1)(6.15, [-5.2, 1.38, 3.95], [-5.2, 1.3, 2.7]), lewat(6.85, [-3.9, 1.28, 3.5], [-4.1, 0.85, 1.3]), at(1)(7.55, [-2.6, 1.15, 2.7], [-3.15, 0.4, 0.2]), at(1)(8.3, [-2.7, 1.4, 1.25], [-3.12, -0.5, -1.8]), at(1)(9.6, [-2.75, 1.12, 4.75], [-2.85, 0.74, 1.9]), at(1)(10.75, [-1.5, 0.95, 4.2], [-0.2, 0.55, 1.2]), at(1)(11.7, [-1.75, 1.35, 2.3], [-2.7, 0, -0.7]), at(1)(12.4, [-1.85, 1.5, 0.95], [-2.55, -0.4, -1.95]), at(1)(13.3, [-0.35, 1.05, 1.9], [-0.6, -0.35, -2.3]), at(1)(14.3, [0.2, 1.08, 4.6], [-0.05, 0.5, 1.2]),
  at(1)(15.3, [-0.3, 1.1, 4.75], [-0.4, 0.8, 2.3]), at(1)(16.75, [-0.15, 1.05, 4.6], [-0.3, 0.8, 2.4]), at(1)(17.9, [0.05, 0.98, 4.65], [-0.05, 0.72, 2.4])], [
  who(1, P.k2, { seed: 7, keys: [{ t: -9, at: D(X1, 0.62), hip: 0.8, turn: 0.4, lean: [0, 0.2], ...V([0.3, 0.3, 0.6], [-0.3, 0.3, 0.6]), face: F("shine", "smile", [0.2, -0.6], 0, 0.12) }, { t: 7.75, k: 1.8, hip: 1.17, turn: 0.1, lean: [0.12, -0.1], ...ANGKAT, face: F("ring", "o", [0, 0], -0.4, 0.22) }, { t: 9.0, face: F("ring", "laugh", [0, 0.2], -0.5, 0.2) }, { t: 13.0, at: D(-0.5, 2.3), face: F("dot", "o", [0.5, 0], -0.3, 0.18) }, { t: 15.0, k: 1.2, turn: -0.35, ...LEMAS, face: F("shine", "wavy", [-0.7, 0.1], -0.4, 0.14) }, { t: 16.4, k: 1.4, at: D(-1.75, 2.55), turn: 0.4, face: F("shine", "smile", [0.8, -0.1], 0, 0.14) }] }, () => 0, cebur(T.cebur1, X1, -1.9, 0.4, T.gigit + 0.17), gantung(J1, T.gigit, 15.05)),
  who(1, P.nyonya, { seed: 2, keys: [{ t: -9, at: D(-6.25, 3.05), turn: 0.6, ...V([0.3, 0.7, 0.5], [-0.3, 0.7, 0.5]), face: F("shine", "o", [0.8, 0.1], -0.1, 0.16) }, { t: 5.9, k: 1.2, ...DAGU, face: F("shine", "smile", [0.8, 0.1], 0, 0.14) }, { t: 8.7, k: 1.4, at: D(-4.35, 1.95), turn: 0.4, ...KEPALA, face: F("ring", "laugh", [0.5, -0.3], -0.5, 0.2) }, { t: 9.5, k: 1.4, at: D(-3.75, 2.15), turn: -0.5 }, { t: 10.2, k: 1.4, at: D(-4.7, 1.9), turn: 0.5 }, { t: 11.3, k: 1.4, turn: 0.2, face: F("ring", "o", [0.8, 0], -0.4, 0.2) }, { t: 14.8, k: 1.3, turn: 0.7, ...IDLE, face: F("shine", "smile", [0.8, 0], 0, 0.14) }] }, undefined, gemetar(8.7, 11.4)),
  who(1, P.ibu, { seed: 6, keys: [{ t: -9, at: D(0.6, 4.4), turn: -0.2, ...IDLE, face: F("lid", "smile", [0, 0], 0, 0.1) }, { t: 5.2, k: 1.2, at: D(-1.0, 2.7) }, { t: 8.45, k: 1.6, at: D(-2.6, 2.05), turn: -0.3, ...KEPALA, face: F("ring", "o", [0, -0.4], -0.5, 0.22) }, { t: 9.55, k: 1.5, at: D(-3.1, 2.3), turn: 0.4, face: F("ring", "laugh", [0.4, -0.3], -0.5, 0.2) }, { t: 10.3, k: 1.5, at: D(-3.9, 2.2), turn: -0.4 }, { t: 11.4, k: 1.4, turn: 0.2, face: F("ring", "o", [0.5, 0], -0.3, 0.2) }, { t: 14.8, k: 1.3, turn: 0.6, ...IDLE, face: F("shine", "smile", [0.8, 0], 0, 0.14) }] }, undefined, gemetar(8.8, 11.4, 1)),
  who(1, P.ayah, { seed: 4, keys: [{ t: -9, at: D(1.9, 4.2), turn: -0.3, ...IDLE, face: F("lid", "smile", [-0.4, 0], 0, 0.1) }, { t: 5.2, k: 1.2, at: D(0.0, 2.4) }, { t: 8.5, k: 1.6, at: D(-1.65, 2.0), turn: -0.5, ...LEBAR, face: F("ring", "laugh", [-0.4, -0.3], -0.5, 0.22) }, { t: 9.5, k: 1.5, at: D(-2.2, 2.3), turn: 0.3, ...KEPALA }, { t: 10.3, k: 1.5, at: D(-3.1, 1.9), turn: -0.4 }, { t: 13.3, k: 1.5, at: D(YAH[0], YAH[2]), turn: 0.6, ...TAKUT, face: F("ring", "o", [0.8, -0.2], -0.5, 0.2) }, { t: 15.05, k: 1.6, hip: 0.82, at: D(-0.98, 2.28), turn: 0.7, lean: [0.06, 0.1], ...V([0.1, 0.62, 0.95], [-0.45, 0.5, 0.85]), face: F("line", "wavy", [0, 0], -0.7, 0.14) }, { t: 16.55, k: 1.3, hip: 1.17, at: D(YAH[0], YAH[2]), turn: 0.45, lean: [0, 0], ...IDLE, face: F("shine", "wavy", [0.6, 0], -0.5, 0.16) }, { t: 17.1, k: 1.4, face: F("shine", "laugh", [0.8, -0.2], -0.1, 0.18) }] }, undefined, grabs(["handL", (s) => add(PIRING(s), [-0.16, -0.02, 0.04]), (s) => sm(16.45, 16.75, s)])),
], (g) => { const A = anjing(), b = bayangan(g), z = muncrat(g, X1, -1.9), z2 = muncrat(g, -3.0, -0.95, { seed: 8, H: 0.9 }), sh = shadows(g, 4), tt = tetes(g, 12, 4), d = daging(g), pir = piring(), kapal = benda("perahu"), air = Array.from({ length: 8 }, () => mesh(new THREE.SphereGeometry(0.022, 12, 9), toon({ color: "#bfe6f4", shade: "#6fb0d0", spec: 1, glow: 0.3, bare: true }))); g.add(A, pir, kapal, ...air); [pir, ...air].forEach((q) => q.traverse((m) => m.layers.enable(CAST_LAYER)));
  return (s, Q, c) => { sh(s, Q, c); z.at(s - T.cebur1); z2.at(s - 12.4); const q = J1(s), h = HADAP1(s), makan = sm(18.28, 18.5, s); hidup(A, q, s, { diam: s < 16.7 ? "greet" : "watch", dulu: s < 16.7 ? undefined : ["greet", 1 - sm(16.7, 17.2, s)], yaw: kepada(q.yaw, -0.55, h), mood: kelopak(s, 0.9), pitch: 0.16 * on(18.15, 18.42, s, 0.12, 0.12) }); A.visible = s > 9; b(q.p); tt(s > 15.0 ? [-0.5, 0, 2.3] : null, s);
    taruh(kapal, s < 8 ? [X1 + 0.3, 0.02, 0.95] : [X1 + 0.3, 0.02, 0.95], [0, 0.5, 0]); taruh(pir, s < 16.5 ? [-1.75, 0.02, 2.75] : mix3([-1.75, 0.4, 2.75], PIRING(s), sm(16.5, 16.8, s))); pir.visible = d.visible = s > 14; if (s < 18.28) taruh(d, add(pir.position.toArray() as V3, [0, 0.035, 0]), [0, 0.3, 0]); else { const m = d.position.clone().set(...add(PIRING(s), [0, 0.035, 0])); digigit(d, A, q.yaw + 0.55); d.position.lerpVectors(m, d.position.clone(), makan); }
    // tears of joy, two arcs
    const u0 = on(15.5, 17.0, s, 0.1, 0.1), hd = add(m2(Q[3].hips), [0, 0.78, 0]), a = Math.atan2(c[0] - hd[0], c[2] - hd[2]); air.forEach((m, i) => { const sisi = i % 2 ? 1 : -1, u = ((s * 1.6 + i / 8) % 1), r = 0.12 + 0.3 * u, y = 0.02 + 0.25 * u - 0.95 * u * u; m.visible = u0 > 0.5; m.position.set(hd[0] + sisi * r * Math.cos(a) + 0.24 * Math.sin(a), hd[1] + y, hd[2] - sisi * r * Math.sin(a) + 0.24 * Math.cos(a)); }); }; });

// ---------- 2 · two days later ----------
const papanHari = (g: THREE.Group, L: [number, string][]) => { const M = L.map(([, n]) => { const m = benda("hari_" + n); g.add(m); return m; }); return (s: number) => M.forEach((m, i) => { const masuk = i ? sm(L[i][0] - 0.14, L[i][0] + 0.02, s) : 1, pergi = i < L.length - 1 ? sm(L[i + 1][0] - 0.3, L[i + 1][0] - 0.12, s) : 0, a = 1.55 * (pergi - (1 - masuk)); m.visible = Math.abs(a) < 1.5; m.position.set(TIANG[0], 1.6, TIANG[2]); m.rotation.x = a; }); };
const J2 = jalan([[20.6, 9.5, 1.0], [21.2, 7.4, 0.95], [21.85, 4.9, 0.7], [22.2, 3.95, -1.0], [22.55, 3.1, -2.5], [22.9, 1.5, -2.9], [23.25, 0.45, -1.3], [23.7, 0.4, 0.75], [24.1, 0.5, 1.3]], -PI / 2, [[21.85, 22.2, 0.35]], 10);
const lagi2 = shot(2, SIANG, (s) => (s < 22.6 ? [3.2, 0.2, 0.5] : [1.2, 0, 0.8]), 5, [
  lewat(18.5, [1.3, 1.2, 4.6], [1.5, 1.05, 2.4]), at(2)(19.15, [2.5, 1.58, 4.65], [2.35, 1.5, 3.0]), at(2)(19.6, [3.3, 1.15, 2.35], [3.6, 0.35, -0.2]), at(2)(20.65, [3.15, 1.4, 1.2], [3.62, -0.35, -1.8]), at(2)(21.6, [2.95, 1.0, 2.35], [4.05, 0.05, -0.5]), at(2)(22.6, [1.2, 1.15, 3.7], [0.7, 0.25, -0.4]), at(2)(23.45, [0.15, 1.05, 5.0], [0.08, 0.62, 1.4])], [
  who(2, P.k3, { seed: 8, keys: [{ t: -9, at: D(3.6, 0.55), turn: -0.2, ...PINGGANG2, face: F("shine", "smile", [0.2, 0], 0, 0.14) }, { t: 19.65, k: 1.9, lean: [-0.1, -0.12], ...ANGKAT, face: F("ring", "o", [0, 0], -0.4, 0.22) }, { t: 20.9, face: F("ring", "laugh", [0, 0.2], -0.5, 0.2) }, { t: 22.3, at: D(1.15, 1.2), face: F("dot", "o", [-0.4, 0], -0.3, 0.18) }] }, () => 0, cebur(T.cebur2, 3.65, -1.9, 0.4, 22.6), gantung(J2, 22.42, 23.75)),
  who(2, P.ibu, { seed: 6, keys: [{ t: -9, at: D(-2.4, 1.9), turn: 0.5, ...IDLE, face: F("shine", "smile", [0.7, 0], 0, 0.14) }, { t: 19.6, k: 1.2, at: D(-0.95, 1.7) }, { t: 22.85, k: 1.8, ...V([0.5, 1.5, 0.3], [-0.45, 0.2, 0.3]), face: F("shine", "o", [0.8, -0.1], 0, 0.18) }, { t: 23.15, k: 2, lean: [0, 0.12], ...V([-0.1, 0.8, 0.85], [-0.5, 0.3, 0.2]), face: F("shine", "laugh", [0.8, -0.2], 0, 0.16) }] }),
], (g) => { const A = anjing(), b = bayangan(g), z = muncrat(g, 3.65, -1.9, { seed: 6 }), z2 = muncrat(g, 3.95, -1.0, { seed: 9, H: 0.8 }), hari = papanHari(g, [[-9, "senin"], [19.4, "rabu"]]), sh = shadows(g, 2), tt = tetes(g, 12, 6), d = daging(g); g.add(A);
  return (s, Q, c) => { sh(s, Q, c); hari(Math.min(s, 25)); z.at(s - T.cebur2); z2.at(s - 22.2); const q = J2(s), u = clamp((s - 23.08) / 0.36); hidup(A, q, s, { diam: "watch", gemuk: 0.12, mood: kelopak(s), pitch: 0.2 * on(23.25, 23.55, s, 0.12, 0.12) }); b(q.p); tt(s > 23.75 ? [1.15, 0, 1.2] : null, s);
    const tgn = m2(Q[1].handR); if (u < 1) { taruh(d, u <= 0 ? add(tgn, [0, 0.03, 0.03]) : add(mix3(add(tgn, [0, 0.03, 0.03]), A.mulut(), u), [0, 1.4 * u * (1 - u), 0]), [7 * u, 0.5, 0]); } else digigit(d, A, q.yaw); }; });

// ---------- 3 · and again, and again: wet children in a row, a dog that gets fat ----------
const KURUS = along([[27.9, 0.35], [29.15, 0.35], [29.6, 1.5], [29.85, 1.3]]), J3 = jalan([[26.6, 9.4, 4.5], [28.2, 7.3, 4.5], [29.2, 6.1, 4.55], [29.75, 5.75, 4.6], [30.6, 5.6, 4.65]], -PI / 2, [], 6);
const BARIS = [4.4, 5.05, 5.7, 6.35], basahKuyup = (i: number, style: DrawnStyle, warna: string): Actor => who(3, handuk(style, warna), { seed: 11 + i, keys: [{ t: -9, at: D(BARIS[i], 3.3), turn: 0.1 * (1.5 - i), ...V([0.18, 0.62, 0.48], [-0.18, 0.62, 0.48], [0.8, -0.6, 0], [-0.8, -0.6, 0]), face: F("lid", "wavy", [0, 0], -0.3, 0.06) }, { t: 28.3 + 0.1 * i, k: 1.2, face: F("dot", "wavy", [0.6 - 0.3 * i, -0.3], -0.3, 0.12) }, { t: 29.4, k: 1.2, face: F("dot", "o", [0.4 - 0.35 * i, -0.4], -0.2, 0.18) }] }, () => 0, gemetar(23, 31.5, 1.7 * i));
const setiap = shot(3, SIANG, (s) => (s < 26.6 ? [4.6, 0, 0.5] : [5.4, 0.3, 3.8]), 5, [
  lewat(23.75, [1.9, 1.2, 2.0], [2.5, 0.4, -0.3]), at(3)(24.25, [5.05, 1.5, 2.1], [5.05, 0.05, -0.6]), at(3)(24.85, [4.9, 1.45, 2.0], [5.05, -0.05, -1.0]), lewat(25.25, [3.35, 1.4, 2.75], [3.3, 0.9, 1.2]), at(3)(25.6, [2.75, 1.6, 4.65], [2.4, 1.52, 3.0]), at(3)(26.2, [2.68, 1.58, 4.5], [2.4, 1.5, 3.0]), lewat(26.65, [3.9, 1.35, 5.7], [3.9, 1.1, 3.2]), at(3)(27.3, [5.4, 1.02, 6.4], [5.4, 0.68, 3.3]), at(3)(28, [5.25, 0.98, 6.75], [5.5, 0.64, 3.8]), at(3)(29, [5.45, 0.8, 6.75], [5.75, 0.52, 4.6])], [
  who(3, P.k1, { seed: 9, keys: [{ t: -9, at: D(4.6, 0.55), turn: 0.2, ...LEMAS, face: F("shine", "smile", [0.3, 0], 0, 0.14) }, { t: 24.2, k: 2, lean: [0.1, -0.12], ...ANGKAT, face: F("ring", "o", [0, 0], -0.4, 0.22) }] }, () => 0, cebur(T.cebur3, 4.5, -1.9, 0.5)),
  who(3, P.k4, { seed: 10, keys: [{ t: -9, at: D(5.7, 0.55), turn: -0.2, ...LEMAS, face: F("shine", "smile", [-0.3, 0], 0, 0.14) }, { t: 24.4, k: 1.5, face: F("dot", "o", [-0.8, -0.2], -0.2, 0.2) }, { t: 24.8, k: 2, lean: [-0.1, -0.12], ...ANGKAT, face: F("ring", "o", [0, 0], -0.4, 0.22) }] }, () => 0, cebur(T.cebur4, 5.8, -1.9, 0.5)),
  basahKuyup(0, P.k2, "#fffaf0"), basahKuyup(1, P.k3, "#cfe6ee"), basahKuyup(2, P.k1, "#f8e2c0"), basahKuyup(3, P.k4, "#fffaf0"),
], (g) => { const A = anjing(), b = bayangan(g, 0.75), z = muncrat(g, 4.5, -1.9, { seed: 7 }), z2 = muncrat(g, 5.8, -1.9, { seed: 12 }), hari = papanHari(g, [[-9, "rabu"], [25.85, "kamis"], [26.2, "jumat"], [26.55, "sabtu"]]), sh = shadows(g, 6), T4 = BARIS.map((_, i) => tetes(g, 10, 20 + i)), d = daging(g); g.add(A);
  return (s, Q, c) => { sh(s, Q, c); hari(s < 25.3 ? -99 : s); z.at(s - T.cebur3); z2.at(s - T.cebur4); T4.forEach((t, i) => t([BARIS[i], 0, 3.3], s)); const q = J3(s), k = KURUS(s), tl = sm(29.1, 29.35, s); hidup(A, q, s, { diam: "watch", gemuk: k, yaw: 0.75 * sm(29.2, 30, s), mood: { lid: Math.max(kedip(s), 0.35 * sm(29.4, 29.7, s)) }, pitch: 0.18 * on(28.95, 29.4, s, 0.15, 0.15) }); b(q.p); digigit(d, A, q.yaw + 0.75 * sm(29.2, 30, s)); d.scale.setScalar(Math.max(0.001, 0.86 * (1 - tl))); d.visible = tl < 0.98; }; });

// ---------- 4 · the butcher ----------
const jagal = shot(4, SIANG, [7.2, 0.8, 2.9], 4.5, [lewat(29.45, [6.4, 1.1, 5.6], [6.4, 0.85, 3.7]), at(4)(30, [7.3, 1.4, 4.75], [7.12, 1.18, 3.1]), at(4)(31, [7.05, 1.38, 4.6], [7.12, 1.2, 3.1])], [
  who(4, P.jagal, { seed: 9, words: says(29.9, 31.75, 4), keys: [{ t: -9, at: D(7.12, 3.1), turn: -0.1, ...LIPAT, face: F("lid", "frown", [-0.4, -0.2], 0.35, 0.04) }, { t: 29.85, k: 1.9, turn: 0, lean: [0, 0.14], ...V([0.35, 1.25, 0.7], [-0.45, 0.35, 0.3], [1, 0.1, 0.1]), face: F("lid", "o", [0, 0], 0.55, 0.02) }, { t: 30.7, k: 2, lean: [0, 0.2], ...V([0.6, 0.55, 0.85], [-0.6, 0.55, 0.85], [1, -0.2, 0], [-1, -0.2, 0]), face: F("ring", "o", [0, 0], 0.6, 0.02) }, { t: 31.8, k: 1.4, lean: [0, 0], ...PINGGANG, face: F("lid", "frown", [0.7, 0], 0.5, 0.03) }] }),
], (g) => shadows(g, 1));

// ---------- 5 · behind the bushes ----------
const K5: V3 = [11.2, 0, 0.55], J5 = jalan([[37.2, 17.2, 0.95], [38.0, 15.6, 0.95], [39.2, 13.9, 0.95], [39.9, 12.75, 0.95], [40.06, 12.6, 0.95], [41.7, 12.55, 0.95], [42.0, 12.1, 0.9], [42.3, 12.0, 0.92], [43.2, 12.05, 0.95]], -PI / 2, [], 5), DORONG = T.cebur5 - 0.45;
const NGINTIP = (ph: number): Fix => (p, s) => { const u = 0.34 * on(36.9, 38.3, s, 0.3, 0.3) + 0.04 * Math.sin(1.7 * s + ph) + 0.52 * sm(42.35, 42.65, s); return by(p, [0, u * (s > 42.3 ? 1 : 0.55), 0]); };
const sembunyi = (x: number, z: number, style: DrawnStyle, seed: number, ph: number): Actor => who(5, style, { seed, keys: [{ t: -9, at: D(x, z), hip: 0.62, turn: -1.3, lean: [0, 0.12], ...V([0.35, 0.75, 0.5], [-0.35, 0.75, 0.5]), face: F("lid", "line", [0.4, 0.2], 0.3, 0.04) }, { t: 33.6, k: 1.2, ...V([0.05, 0.98, 0.52], [-0.35, 0.75, 0.5]), face: F("dot", "line", [-0.5, 0.1], 0.1, 0.08) }, { t: 36.4, k: 1.2, ...V([0.35, 0.75, 0.5], [-0.35, 0.75, 0.5]), face: F("dot", "o", [0.8 * Math.cos(ph), 0], 0, 0.14) }, { t: 40.2, k: 1.2, face: F("lid", "line", [0.4, 0], 0.2, 0.06) }, { t: 42.45, k: 2, lean: [0, 0], ...LEBAR, face: F("ring", "laugh", [0.2, 0], -0.45, 0.22) }, { t: 44.2, k: 1.4, ...(ph > 1 ? KEPALA : PINGGANG), face: F("dot", "wavy", [0.5, -0.2], -0.35, 0.18) }] }, undefined, NGINTIP(ph));
const intai = shot(5, SIANG, [11.9, 0.3, 1.6], 5, [
  lewat(31.85, [8.05, 1.38, 4.35], [9.7, 1.0, 3.3]), at(5)(32.9, [8.95, 1.22, 2.75], [11.6, 0.78, 2.75]), at(5)(33.45, [9.1, 1.15, 2.6], [11.6, 0.74, 2.45]), at(5)(34.55, [9.25, 1.08, 2.2], [11.3, 0.5, 0.75]), at(5)(35.5, [9.05, 1.2, 2.2], [11.4, 0.55, 0.8]), at(5)(36.65, [9.05, 1.3, 2.5], [11.7, 0.7, 2.0]), at(5)(38.05, [9.7, 0.85, 1.75], [12.4, 0.52, 0.95]), at(5)(39.15, [10.3, 0.8, 1.6], [12.8, 0.55, 0.9]), at(5)(40.1, [10.8, 0.8, 1.6], [12.1, 0.64, 1.1]), at(5)(41, [10.7, 0.8, 1.65], [12.0, 0.64, 0.8]), at(5)(41.85, [9.6, 1.25, 2.65], [11.0, 0.1, -0.1]), at(5)(42.95, [9.15, 1.22, 2.7], [11.9, 0.75, 2.65]), at(5)(44.05, [10.2, 0.95, 2.0], [12.0, 0.6, 1.15])], [
  who(5, P.k1, { seed: 12, keys: [{ t: -9, at: D(K5[0], K5[2]), hip: 0.72, turn: -0.5, lean: [0, 0.25], ...V([0.3, 0.25, 0.65], [-0.2, 0.2, 0.7]), face: F("shine", "smile", [-0.3, -0.7], 0, 0.14) }, { t: 36.2, k: 1.1, turn: -0.3, face: F("line", "smile", [0, 0], 0, 0.1) }, { t: 38.2, k: 1.1, turn: -0.5, face: F("shine", "smile", [-0.3, -0.7], 0, 0.14) }, { t: DORONG - 0.02, k: 2.2, hip: 1.17, lean: [0.15, -0.1], ...ANGKAT, face: F("ring", "o", [0, 0], -0.4, 0.22) }, { t: 43.2, face: F("dot", "wavy", [0.5, 0.4], -0.4, 0.18) }] }, () => 0, cebur(T.cebur5, 10.75, -1.9, 0.35)),
  sembunyi(11.3, 3.5, P.jagal, 9, 0.2), sembunyi(12.05, 3.15, P.ayah, 4, 1.4), sembunyi(13.05, 2.9, P.nyonya, 2, 2.6),
], (g) => { const A = anjing(), b = bayangan(g, 0.7), z = muncrat(g, 10.75, -1.9, { seed: 5 }), sh = shadows(g, 4), kapal = benda("perahu"); g.add(A, kapal);
  return (s, Q, c) => { sh(s, Q, c); z.at(s - T.cebur5); const q = J5(s), kiri = on(T.kiri - 0.1, T.kanan - 0.05, s, 0.22, 0.25), kanan = on(T.kanan - 0.1, 41.95, s, 0.25, 0.2), dor = clamp((s - DORONG + 0.33) / 0.8), senang = sm(43.0, 43.5, s); taruh(kapal, [K5[0] - 0.12, 0.02 + 0.02 * Math.abs(Math.sin(4 * s)), K5[2] + 0.42], [0, 1.1 + 0.2 * Math.sin(1.5 * s), 0]); b(q.p); A.visible = s > 37;
    const m = { ...kelopak(s, 0.7), look: [0.5 * (kanan - kiri), 0] as [number, number] }, y = { yaw: q.yaw + 0.12 * (kiri - kanan) + senang * 1.35, p: q.p, pitch: 0, gemuk: 0.85 };
    if (s < 40.35) hidup(A, q, s, { diam: "watch", gemuk: 0.85, mood: m }); else if (dor > 0 && dor < 1) A.at({ ...y, clip: "lunge", f: 29 * dor, mood: { ...m, from: ["right", 30 * s, 1 - sm(0, 0.2, dor)] } }); else if (s < T.kanan - 0.1) A.at({ ...y, clip: "left", f: 30 * s, mood: { ...m, from: ["watch", 30 * s, 1 - sm(T.kiri - 0.1, T.kiri + 0.12, s)] } }); else if (s < 42.2) A.at({ ...y, clip: "right", f: 30 * s, mood: { ...m, from: ["left", 30 * s, 1 - sm(T.kanan - 0.1, T.kanan + 0.18, s)] } }); else if (s < 43) A.at({ ...y, clip: "watch", f: 30 * s, mood: { ...m, from: ["lunge", 29, 1 - sm(0, 0.35, s - DORONG - 0.47)] } }); else A.at({ ...y, clip: "greet", f: 30 * s, mood: { ...m, lid: Math.max(m.lid, 0.3 * senang), from: ["watch", 30 * s, 1 - senang] } }); }; });

// ---------- 6 · the machine in its head ----------
const MX = MESIN[0], MZ = MESIN[2], BAK: [number, number] = [MX - 0.55, MZ + 0.06], CX = MX + 0.62, BASAH = [T.basahA + 0.05, T.basahB + 0.05, 53.98, 57.9], KELUAR = [T.steakA, T.steakB, T.keluar, 58.35];
const J6 = jalan([[48.7, 14.6, 4.75], [49.2, 14.2, 4.7], [50.6, 12.7, 4.0], [51.4, 12.35, 3.35], [52.0, 12.62, 3.1], [53, 12.75, 3.1]], 0.2, [], 7), TEKAN = (s: number) => Math.max(on(53.7, 54.35, s, 0.2, 0.25), on(57.5, 58.15, s, 0.2, 0.25));
const mesin = shot(6, SIANG, (s) => (s < 48.7 ? [14.5, 0.4, 4.3] : [14.4, 0.8, 3.2]), 4.5, [
  at(6)(45.25, [14.35, 0.88, 6.75], [14.6, 0.62, 4.75]), at(6)(46.9, [14.85, 0.75, 6.35], [14.62, 0.55, 4.75]), at(6)(47.9, [14.45, 0.8, 6.6], [14.65, 0.45, 4.8]), at(6)(49.15, [15.05, 1.35, 5.75], [15.1, 1.15, 2.9]), at(6)(50.45, [15.35, 1.15, 5.45], [15.2, 0.98, 2.9]), at(6)(51.85, [15.05, 1.15, 5.7], [15.15, 1.0, 2.9]), at(6)(53.3, [13.75, 0.95, 5.15], [13.6, 0.62, 3.1]), at(6)(54.3, [14.85, 1.1, 5.6], [14.95, 0.95, 2.9]), at(6)(55.75, [14.0, 1.2, 5.75], [14.1, 1.0, 2.9]), at(6)(57.15, [14.05, 0.95, 5.25], [13.85, 0.7, 3.0]), at(6)(57.95, [14.3, 1.05, 5.6], [14.25, 0.85, 2.9])], [], (g) => {
  const A = anjing(), b = bayangan(g, 0.75), boneka = benda("boneka"), tombol = benda("tombol"), S = [0, 1, 2, 3].map(() => daging(g, 0.95)), Z = BASAH.map((_, i) => { const m = splash({ H: 0.42, R: 0.2, n: 60, seed: 3 + i }); m.position.set(BAK[0], 0.95, BAK[1]); g.add(m); return m; }), med = benda("medali", 1.0); g.add(A, boneka, tombol, med); A.medali.visible = true;
  return (s) => { const d = s < 48.7, q = J6(s), t = TEKAN(s), heran = on(46.0, 47.3, s, 0.3, 0.3), cium = on(47.75, 48.68, s, 0.3, 0.3), jatuh = clamp((s - T.pahlawan - 0.1) / 0.3), diam = sm(52.1, 52.7, s), lihat = on(55.4, 57.3, s, 0.4, 0.3); A.medali.visible = jatuh <= 0; b(q.p);
    if (d) A.at({ p: q.p, yaw: q.yaw, clip: s < 47.5 ? "left" : "eat", f: 30 * s, gemuk: 0.85, roll: 0.1 * heran, mood: { ...kelopak(s, 1.2), from: ["watch", 30 * s, s < 47.5 ? 1 - 0.25 * heran : 1 - 0.8 * cium] } });
    else hidup(A, q, s, { diam: "watch", gemuk: 0.85, yaw: kepada(q.yaw, PI / 2, diam), mood: kelopak(s) }); if (s > 52.7) A.at({ p: q.p, yaw: PI / 2, clip: "eat", f: 40, gemuk: 0.85, pitch: 0.1 * lihat, mood: { ...kelopak(s, 0.5), look: [0.3 * lihat, 0.3 * lihat], from: ["watch", 30 * s, 1 - 0.62 * t] } });
    const dada = A.dada(); med.visible = jatuh > 0; med.scale.setScalar(mix(0.74, 1, jatuh)); taruh(med, [mix(dada[0], 14.62, jatuh), mix(dada[1], 0.03, jatuh * jatuh), mix(dada[2], 5.3, jatuh)], [mix(-0.25, -1.5, jatuh), q.yaw * (1 - jatuh), 0.3 * jatuh]);
    // the doll goes down into the tub, waits, comes up again
    let turun = 0; BASAH.forEach((t0) => (turun = Math.max(turun, sm(t0 - 0.22, t0 + 0.02, s) * (1 - sm(t0 + 0.35, t0 + 0.75, s))))); taruh(boneka, [BAK[0], mix(1.94, 1.5, turun), BAK[1]], [0.05 * Math.sin(5 * s) * (1 - turun), 0.15 * Math.sin(1.3 * s), 0]); Z.forEach((z, i) => z.at(s - BASAH[i]));
    taruh(tombol, add(TOMBOL, [0, -0.05 * t, 0])); // a steak slides down the chute; the one before it lands on the heap
    S.forEach((m, i) => { const u = clamp((s - KELUAR[i] + 0.1) / 0.45), n = i < 3 ? clamp((s - KELUAR[i + 1] - 0.05) / 0.3) : 0, jalur = track([[0, [CX, 0.95, MZ]], [0.55, [CX, 0.5, MZ + 0.48]], [1, [CX, 0.45, MZ + 0.68]]])(u), tumpuk: V3 = [CX + 0.05 * Math.cos(3 * i), 0.02 + 0.055 * i, MZ + 1.2 + 0.03 * i]; m.visible = u > 0; taruh(m, n > 0 ? add(mix3(jalur, tumpuk, n), [0, 0.5 * n * (1 - n), 0]) : jalur, [0.75 * (1 - sm(0.5, 1, u)) + 0.1 * (1 - n), 0.3 * i * n, 0]); }); }; });

// ---------- 7 · the sign turns ----------
const [PXX, , PZ] = PODIUM, penonton = (x: number, z: number, style: DrawnStyle, seed: number, ph: number, more: Key[] = [], ...f: Fix[]): Actor => who(7, style, { seed, keys: [{ t: -9, at: D(PXX + x, PZ + z), turn: x < 0 ? 0.5 : -0.5, ...IDLE, face: F("shine", "laugh", [x < 0 ? 0.6 : -0.6, 0.1], 0, 0.16) }, ...more, { t: 63.45, k: 1.8, ...KEPALA, face: F("ring", "o", [x < 0 ? 0.5 : -0.5, 0.6], -0.45, 0.22) }] }, undefined, tepuk(57.5, 62.7, ph), ...f);
const panggung = shot(7, SIANG, [PXX, 0.8, PZ + 0.2], 4.5, [lewat(58.6, [11.9, 1.4, 9.4], [11.9, 1.2, 6.6]), at(7)(59.45, [PXX + 0.75, 1.6, PZ + 4.0], [PXX, 1.5, PZ - 0.2]), at(7)(60.6, [PXX - 0.35, 1.35, PZ + 3.05], [PXX, 1.15, PZ]), at(7)(61.95, [PXX - 0.65, 1.3, PZ + 3.35], [PXX + 0.05, 1.3, PZ]), at(7)(63.3, [PXX - 0.4, 1.55, PZ + 3.5], [PXX + 0.05, 1.68, PZ - 0.4])], [
  penonton(-1.25, 0.95, P.ayah, 4, 0.3, [{ t: 60.0, k: 1.4, face: F("shine", "laugh", [0.8, -0.1], 0, 0.18) }], grabs(["handL", (s) => add(HADIAH(s), [-0.15, -0.02, 0.02]), (s) => on(59.9, 63.35, s, 0.3, 0.2)])), penonton(-2.0, 0.35, P.nyonya, 2, 1.1), penonton(1.55, 0.6, P.ibu, 6, 2.0), penonton(2.2, 0.0, P.jagal, 9, 2.8),
], (g) => { const A = anjing(), sh = shadows(g, 4), papan = benda("tanda"), d = daging(g); g.add(A, papan, contact(PXX, PZ, 0.6, 0.53, 0.4)); A.medali.visible = true;
  return (s, Q, c) => { sh(s, Q, c); const licik = sm(63.75, 64.05, s), u = pop(T.penjahatB - 0.22, 0.34, s), kena = sm(60.95, 61.15, s); A.at({ p: [PXX, 0.51, PZ - 0.1], yaw: 0, clip: "sit", f: 30 * s, gemuk: 0.85, pitch: 0.12 * on(60.75, 61.15, s, 0.15, 0.15), mood: { eye: MATA, lid: Math.max(kedip(s, 0.8), 0.45 * licik), look: [0.5 * licik, 0.1 * licik] } }); taruh(papan, [PXX, 2.62, PZ - 1.0], [0.05 * Math.sin(2.1 * s), PI * u, 0]);
    d.visible = s > 59.8; if (kena <= 0) taruh(d, HADIAH(s), [0.5, 0.2, 0]); else { const m = new THREE.Vector3(...HADIAH(s)); digigit(d, A, 0); d.position.lerpVectors(m, d.position.clone(), kena); } }; });
function HADIAH(s: number): V3 { return mix3([PXX - 0.95, 0.75, PZ + 1.0], [PXX - 0.2, 1.28, PZ + 0.72], sm(60.1, 60.85, s)); }

// ---------- 8 · no more steaks, but one ----------
const DUDUK8: [number, number] = [4.6, 2.3], J8 = jalan([[69.7, ...DUDUK8], [70.4, 4.75, 1.75], [71.3, 4.6, 0.85], [71.9, 4.25, 0.72], [72.25, 4.1, 0.72], [72.55, 3.85, 0.72], [73.3, 3.85, 0.72]], 0, [], 4.5), DORONG8 = T.cebur6 - 0.5, KENA: V3 = [0.4, 0, 0];
const STEAK8 = (s: number, tangan: V3): V3 => add(tangan, [0, 0.05 + 0.0 * s, 0.05]);
const akhir = shot(8, SIANG, [3.6, 0.2, 1.0], 4.5, [
  lewat(64.1, [5.2, 1.45, 9.4], [5.6, 1.1, 6.0]), at(8)(64.95, [4.4, 1.08, 4.95], [4.6, 0.5, 2.5]), at(8)(65.9, [4.75, 0.98, 4.7], [4.6, 0.46, 2.6]), at(8)(67.15, [3.3, 1.12, 2.65], [3.05, 0.78, 0.5]), at(8)(68.45, [3.05, 1.02, 2.35], [3.02, 0.72, 0.4]), at(8)(69.75, [2.75, 1.15, 2.7], [3.4, 0.62, 0.45]), at(8)(71.15, [2.35, 0.95, 2.2], [3.35, 0.7, 0.5]), at(8)(71.85, [2.2, 0.85, 1.7], [3.1, 0.45, 0.0]), at(8)(72.55, ...NOLB), at(8)(END, ...NOLB)], [
  who(8, P.k5, { seed: 13, keys: [{ t: -9, at: D(S0[0], 0.45), turn: 0.1, ...V([0.45, 0.35, 0.4], [-0.3, 0.5, 0.45]), face: F("lid", "smile", [0.7, 0], 0.1, 0.1) }, { t: 67.35, k: 1.3, face: F("shine", "grin", [0, 0], 0, 0.14) }, { t: 69.8, k: 1.2, turn: 0, face: F("lid", "smirk", [0.8, 0], 0.15, 0.1) }, { t: 70.9, k: 1.4, lean: [0, -0.06], ...V([1.05, 1.0, 0.3], [-0.45, 0.15, 0.2], [1, 0.1, 0]), face: F("line", "smile", [0, 0], 0, 0.14) }, { t: DORONG8, k: 2.2, lean: [0.1, -0.15], ...ANGKAT, face: F("line", "laugh", [0, 0], 0, 0.2) }] }, () => 0, cebur(T.cebur6, ...S0)),
], (g) => { const A = anjing(), b = bayangan(g, 0.7), z = muncrat(g, ...S0), sh = shadows(g, 1), d = daging(g, 0.85), hari = papanHari(g, [[-9, "sabtu"]]), pir = piring(); g.add(A, pir, contact(DUDUK8[0], 3.35, 0.3, 0.012)); pir.position.set(DUDUK8[0], 0.02, 3.35); A.medali.visible = false;
  return (s, Q, c) => { sh(s, Q, c); z.at(s - T.cebur6); hari(s); const q = J8(s), sedih = on(65.0, 67.2, s, 0.3, 0.4), dor = clamp((s - DORONG8 + 0.3) / 0.75), bangun = sm(69.1, 69.62, s); b(q.p);
    if (s < 69.64) A.at({ p: q.p, yaw: q.yaw, clip: "sit", f: 30 * s, gemuk: 0.8 * 1, pitch: -0.05 * sedih, mood: { ...kelopak(s, 0.3), look: [0.5 * (1 - sedih) * -1, -0.35 * sedih], from: bangun > 0 ? ["watch", 30 * s, bangun] : ["eat", 40, 0.32 * sedih] } }); else if (dor <= 0) hidup(A, q, s, { diam: "watch", gemuk: 0.8, mood: kelopak(s) }); else A.at({ p: q.p, yaw: q.yaw, clip: "lunge", f: 29 * dor, gemuk: 0.8, mood: { eye: MATA, from: ["walk", q.jalan / A.speed("walk"), 1 - sm(0, 0.2, dor)] } });
    const jatuh = clamp((s - DORONG8) / 0.3), m = STEAK8(s, m2(KECIL8(Q[0]).handR)); if (jatuh <= 0) taruh(d, m, [0.9, 0.2, 0]); else { const k = A.mulut(); taruh(d, add(mix3(m, k, sm(0, 1, jatuh)), [0, 0.6 * jatuh * (1 - jatuh), 0]), [0.9 + 5 * jatuh, 0.2, 0]); if (jatuh >= 1) digigit(d, A, q.yaw); } }; });
/** where the hands of a child really are: he is drawn smaller round his hips */
function KECIL8(p: Pose3, k = 0.72): Pose3 { const f = (v: V3): V3 => mix3(p.hips, v, k); return { ...p, handR: f(p.handR), handL: f(p.handL) }; }
void LAPAK; void KENA;

// ---------- the take ----------
export const BAGIAN = [hook, koran, lagi2, setiap, jagal, intai, mesin, panggung, akhir],
  /** one place, one hour: the camera never whips */ KIBAS: number[] = [],
  /** from when the shadows are those of a part: in the middle of the flight, or they vanish before the camera has left */ MULAI = BAGIAN.map((b) => (b.i === 0 ? -9 : START[b.i] + (b.i === 7 ? 0.5 : 0.2))),
  kini = (s: number) => { let n = 0; while (n < BAGIAN.length - 1 && s >= MULAI[n + 1]) n++; return n; };
/** the flight from the stage to the last place shows both: one shadow area over the two, or the tree's shade before the stage goes out in one frame */
const dua = (s: number) => s >= MULAI[8] && s < 65.35;
/** seconds at which the camera whips into another scene */
export const PINDAH: number[] = KIBAS.map((i) => START[i]);
/** the first actor of part i in the one list of actors */
const ORANG = (i: number) => BAGIAN.slice(0, i).reduce((n, b) => n + b.actors.length, 0);
const take1: Shot<"dunia"> = {
  len: END, set: "dunia", glide: true, look: (s) => BAGIAN[kini(s)].look(s), focus: (s) => (dua(s) ? [(PXX + 3.6) / 2, 0.5, (PZ + 1.2) / 2] : BAGIAN[kini(s)].focus(s)), r: (s) => (dua(s) ? 9 : BAGIAN[kini(s)].r(s)), cam: BAGIAN.flatMap((b) => b.cam), actors: BAGIAN.flatMap((b) => b.actors), talks: [{ who: ORANG(4), a: T.pasti, b: 31.72 }],
  build: (g, set) => {
    let dari = 0; const L = BAGIAN.map((b) => { const own = new THREE.Group(), n = dari; dari += b.actors.length; g.add(own); return { b, own, n, play: b.build(own, set) }; });
    return (s, Q, cam) => { const glows: Glow[] = []; for (const { b, own, n, play } of L) { own.visible = ada(b.i, s); if (own.visible) glows.push(...((play(s, Q.slice(n, n + b.actors.length), cam) || []) as Glow[])); } return glows; };
  },
};
export const SHOTS: Shot<"dunia">[] = [take1];
export const film = toonFilm<"dunia">({ dunia }, SHOTS, { shakes: shakesOf(cuesOf(T, START, END).CUES) }), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await Promise.all([loadCity(url, "old_town"), loadReal(url, ["newfoundland"]), film.init(gl, url)]); };
