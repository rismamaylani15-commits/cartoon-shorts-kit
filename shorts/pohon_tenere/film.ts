// Pohon Ténéré · THE FILM: one flying take. A truck hits the only tree of the desert; nothing but sand round it; the tree is the lighthouse of the caravans, no camel bites it; a well is dug, ten floors deep, and in the water there is a root; the small tree is only the tip;
// it stands heat, storm and hungry camels; a truck breaks a limb off it; another comes, has the whole desert to get out of the way, and goes straight on; a museum; and a tree of metal, on which the next truck folds up. The last cloud of dust is the first one.
// The seconds are those of the voice (words_id.json).
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { mixLook, toon } from "../../kit/toon/look";
import { contact, mesh } from "../../kit/toon/props";
import { halo, shaft, splash, splinters } from "../../kit/toon/fx";
import { loadVehicles, model } from "../../kit/toon/models";
import { loadReal } from "../../kit/toon/real_animals";
import { plants } from "../../kit/toon/plants";
import { CAST_LAYER } from "../../kit/toon/glide";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { DRAWN_DIM, type DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import { swing, type Script } from "../../kit/drawn/perform";
import { solvePose, type Face, type Pose3 } from "../../kit/character/skeleton";
import { PEOPLE as P } from "./people";
import { AIR, AKAR_Z, ALAS, BADAI, GEDUNG, LARANG, LINTAS, MUSEUM, POHON_B, SIANG, SUMUR, TANAH, TERIK, XS, akarX, dunia, type Tempat } from "./sets";
import { HIDUNG, HIDUNG_TANGKI, KABIN, PX, badai, benda, jejakDebu, ledakDebu, logam, muka, pohon, tirai, truk, unta, type Pohon, type Rasa, type Unta } from "./things";
import { cuesOf, shakesOf } from "./cues";
import WORDS from "./words_id.json";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), sm = (a: number, b: number, v: number) => ease((v - a) / (b - a)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => mix(v, b[i], k)) as V3,
  D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** where each part begins (s of the film), and the moments in it */
export const START = [0, 4.75, 11.5, 23.85, 26.2, 34.5, 45.55, 50.15, 56.0, 67.3, 69.4], END = 76.6,
  T = { tabrak: 0.42, kosong: 3.68, pasir: 6.68, pohon: 8.74, kecil: 9.38, bengkok: 10.1, sendiri: 10.82, mercu: 12.84, itu: 13.84, unta: 15.88, gigit: 18.08, pantang: 19.66, sekering: 23.08, sumur: 25.36, gali: 26.7, gedung: 29.38, air: 31.74, akar: 33.88, pucuk: 36.2, akarnya: 37.04, sedotan: 39.04, airnya: 40.7, haus: 43.52, minum: 44.42, panas: 46.44, badai: 47.7, lapar: 49.52, truk: 51.2, krak: 52.74, patah: 54.02, tegak: 55.26, lain: 56.78, sopir: 57.38, kiri: 59.6, kanan: 60.62, gurun: 62.38, lurus1: 64.06, lurus2: 64.86, lurus3: 65.46, brak: 66.22, museum: 68.62, logam: 71.42, lagi: 72.5, penyok: 75.2 };
export const NOLL: V3 = [0, 0, 0], O: V3[] = START.map(() => NOLL),
  /** its people and things are there from ADA[i][0] to ADA[i][1]: they come and go while the lens is somewhere else */
  ADA: [number, number][] = [[-9, 6.35], [6.35, 12], [10.2, 26.2], [20.05, 26.2], [26.2, 45.55], [26.2, 45.55], [45.55, 55.2], [45.55, 56.9], [55.6, 67.3], [67.3, 69.4], [69.4, 99]];
export const ada = (i: number, s: number) => s >= ADA[i][0] && s < ADA[i][1];
export const tempat = (s: number): Tempat => (s >= START[4] && s < START[6] ? "irisan" : s >= START[9] && s < START[10] ? "museum" : "gurun");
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

const LEMAS = V([0.4, 0.05, 0.3], [-0.4, 0.05, 0.3]), TUNJUK = V([0.95, 1.15, 0.5], [-0.42, 0.25, 0.2], [1, 0.2, 0]), SETIR = V([0.34, 0.62, 0.62], [-0.34, 0.62, 0.62]), GARUK = V([0.34, 1.62, 0.25], [-0.34, 0.5, 0.55], [1, 0.3, 0]);
/** the camera of the first and the last picture */
export const NOL: [V3, V3] = [[2.242, 1.5, 5.406], [-0.75, 1.5, 0]];

// ---------- the tree, all through the film ----------
const pegas = (t: number, w = 13, z = 0.16) => swing(t, w, z), TEGUK = [44.3, 44.72, 45.14];
/** it falls over the nose of the truck, strikes the sand and comes to rest */
const rebah = (t: number) => (t <= 0 ? 0 : t < 0.5 ? (t / 0.5) ** 1.7 : 1 - 0.07 * Math.abs(Math.sin(9 * (t - 0.5))) * Math.exp(-4 * (t - 0.5)));
const RASA: [number, Rasa][] = [[-9, "kaget"], [2.2, "sedih"], [6.35, "datar"], [T.kecil, "curiga"], [T.bengkok, "tahan"], [10.62, "sedih"], [11.5, "datar"], [12.3, "bangga"], [T.unta + 0.3, "curiga"], [17.35, "kaget"], [18.75, "datar"], [19.2, "bangga"], [20.95, "siul"], [45.5, "bangga"], [47.0, "tahan"], [48.5, "curiga"], [49.85, "bangga"], [50.5, "datar"], [51.3, "curiga"], [51.95, "kaget"], [53.6, "sedih"], [54.55, "tahan"], [55.1, "bangga"], [56.5, "datar"], [63.4, "curiga"], [T.lurus2 - 0.1, "kaget"]];
const kini1 = <X,>(L: [number, X][], s: number) => { let v = L[0][1]; for (const [t, x] of L) if (s >= t) v = x; return v; };
export const pohonA = (s: number): Pohon => {
  const awal = s < ADA[0][1], t = s - (awal ? T.tabrak : T.brak), r = awal || s > 60 ? rebah(t) : 0, angin = on(46.9, 48.5, s, 0.35, 0.3), lurus = on(T.bengkok, T.bengkok + 0.42, s, 0.3, 0.06), goyah = s > T.krak && s < 56 ? pegas(s - T.krak, 11, 0.12) * 0.24 : 0, takut = s > T.lurus2 && s < T.brak ? 0.012 * Math.sin(60 * s) : 0;
  return { lean: [0.02 * Math.sin(1.1 * s) * (1 - r) + 0.2 * angin + 0.03 * angin * Math.sin(17 * s) + goyah - 0.1 * lurus + 0.07 * (s > T.bengkok + 0.4 && s < 12 ? pegas(s - T.bengkok - 0.4) : 0) + takut, 0.015 * Math.sin(0.9 * s + 1) * (1 - r)], puntir: s > T.krak && s < 56 ? 0.3 * pegas(s - T.krak, 9, 0.14) : 0,
    gepeng: 1 - 0.13 * on(T.kecil, T.bengkok, s, 0.2, 0.25) + 0.14 * lurus - 0.1 * (s > T.bengkok + 0.4 && s < 12 ? pegas(s - T.bengkok - 0.4, 14, 0.2) : 0) + 0.06 * on(54.6, 55.9, s, 0.4, 0.5), rebah: r, dahan: awal || s >= T.krak ? (awal ? 99 : s - T.krak) : 0, rasa: kini1(RASA, s), kacamata: s > 40 && s < 48.4 ? 1 - sm(47.15, 47.9, s) ** 2 : 0 };
};
const pohonB = (s: number): Pohon => ({ lean: [0.02 * Math.sin(1.1 * s), 0], gepeng: 1 + TEGUK.reduce((n, t) => n + 0.07 * (s > t ? pegas(s - t, 17, 0.2) : 0), 0), rasa: s < 34.9 ? "siul" : s < 37 ? "bangga" : s < 43.3 ? "datar" : s < 44.2 ? "siul" : "teguk" });

// ---------- the trucks on their ways ----------
/** the nose against the trunk */
const BERHENTI = -0.3 - HIDUNG, LAJU0 = 15;
const XH = (s: number) => (s < T.tabrak ? BERHENTI - LAJU0 * (T.tabrak - s) : BERHENTI + 0.12 * (1 - Math.exp(-9 * (s - T.tabrak))));
const lurusi = (L: [number, number][]) => { const f = lewatTitik(L.map(([t, x]) => [t, x, 0])); return (s: number) => f(s)[0]; };
export const XT = (s: number) => (s >= T.brak ? XH(s - T.brak + T.tabrak) : lurusiT(s));
const lurusiT = lurusi([[55, -86], [56.2, -75], [59.4, -51], [61.4, -38], [63.5, -27.5], [64.9, -18.6], [65.6, -12.2], [T.brak - 0.2, BERHENTI - 2.9], [T.brak, BERHENTI]]);
/** the red tanker behind the tree */
const Z1 = -2.15, X1 = (s: number) => 0.9 - HIDUNG_TANGKI - 18 * (T.krak - s);
const BERHENTI2 = -3.35, X2 = (s: number) => (s < T.penyok ? BERHENTI2 - 1.05 - 11.5 * (T.penyok - s) : BERHENTI2 - 1.05 * Math.exp(-14 * (s - T.penyok)));
/** the driver in his cab: his head behind the glass */
const dikabin = (x: (s: number) => number, z: (s: number) => number, goyang: (s: number) => number = () => 0, yaw: (s: number) => number = () => PI / 2): Fix => (p, s) => { const a = yaw(s), [kx, ky, kz] = KABIN, c = Math.cos(a), q = Math.sin(a), h: V3 = [x(s) + kx * c + (kz + 0.02) * q, ky - 0.8 + 0.02 * Math.sin(23 * s) * (Math.abs(x(s + 0.02) - x(s - 0.02)) > 0.02 ? 1 : 0), z(s) - kx * q + (kz + 0.02) * c + goyang(s)]; return by(p, add(h, m2(p.hips), -1)); };
/** a walk of a camel: [s, x, z] …, where it looks when it stands, and what it does then */
const jalanU = (L: [number, number, number][], yaw0: number, diam: (s: number) => [string, [string, number]?] = () => ["watch"]) => {
  const j = jejak(lewatTitik(L), L[0][0] - 0.1, L[L.length - 1][0] + 0.1, yaw0, 5);
  return (s: number, laju: number, o: Partial<Unta> & { mundur?: boolean } = {}): Unta => { const q = j(s), v = [-0.2, -0.1, 0, 0.1, 0.2].reduce((n, d) => n + j(s + d).laju / 5, 0), k = 1 - sm(0.08, 0.7, v), [c, dari] = diam(s), m = { lid: kedip(s, L[0][1]), ...o.mood }; return k >= 1 ? { p: q.p, yaw: q.yaw, clip: c, f: 30 * s, ...o, mood: dari ? { ...m, from: [dari[0], 30 * s, dari[1]] } : m } : { p: q.p, yaw: q.yaw, clip: "walk", f: ((o.mundur ? -1 : 1) * q.jalan) / laju, ...o, mood: { ...m, from: [c, 30 * s, k] } }; };
};
const bawah = (g: THREE.Object3D, n: number, r: number, rz = r) => { const L = Array.from({ length: n }, () => contact(0, 0, r, 0.014, 0.4, rz)); g.add(...L); return L; };

// ---------- 0 · he hits the only tree of the desert ----------
const hook = shot(0, SIANG, [-0.6, 0.8, 0], 7, [
  at(0)(0, ...NOL), at(0)(0.45, [2.2, 1.45, 5.3], [-0.8, 1.42, 0]), at(0)(1.3, [2.0, 1.75, 5.5], [-0.35, 1.2, 0]), at(0)(2.45, [0.35, 2.35, 3.0], [-3.1, 1.95, 0]), at(0)(3.15, [0.15, 2.3, 2.5], [-3.1, 2.0, 0.05]), at(0)(3.75, [0.9, 3.0, 5.0], [-2.2, 1.6, 0]), lewat(4.45, [3.2, 8.2, 8.5], [6, 4, -14])], [
  who(0, P.sopir, { seed: 3, keys: [{ t: -9, at: D(-4, 0), hip: 0.5, turn: 0.9, ...SETIR, face: F("ring", "o", [0.6, 0], -0.5, 0.2) }, { t: T.tabrak, k: 2.4, lean: [0.1, 0.35], face: F("line", "gnash", [0, 0], -0.6, 0.06) }, { t: 1.15, k: 1.4, lean: [0, 0], face: F("ring", "o", [0.5, 0.2], -0.4, 0.2) }, { t: 2.45, k: 1.6, ...GARUK, face: F("dot", "wavy", [0.5, 0], -0.4, 0.16) }, { t: 3.1, k: 2, turn: 1.9, head: { turn: 0.5, dx: 0.1 }, face: F("dot", "o", [1, 0], -0.3, 0.18) }, { t: 3.5, k: 2, turn: 0.1, head: { turn: -0.5, dx: -0.1 }, face: F("dot", "o", [-1, 0], -0.3, 0.18) }, { t: 4.1, k: 1.5, turn: 0.9, head: { turn: 0, dx: 0 }, face: F("dot", "wavy", [0.2, 0.3], -0.5, 0.16) }] }, () => 0, dikabin(XH, () => -0.12)),
], (g) => { const t = truk("cargo_truck"), d = ledakDebu(13, 5, 2.2, 1.9), j = jejakDebu(14, 3, 1.5), b = splinters({ n: 46, v: 5, dir: [0.5, 1, 0.35], seed: 4 } as never), k = tirai(...NOL), B = bawah(g, 1, 3.6, 1.5); b.position.set(-0.1, 0.6, 0.1); d.position.set(-0.3, 0, 0.3); g.add(t, d, j, b, k);
  return (s) => { const x = XH(s), h = s - T.tabrak; t.at({ p: [x, 0, -0.12], yaw: PI / 2, jalan: x, pitch: h > 0 ? 0.06 * pegas(h, 14, 0.2) : 0.01 * Math.sin(30 * s) }); B[0].position.set(x, 0.014, -0.12); d.at(h); b.at(h); j.at(s, (q) => [XH(q) - 3.4, 0, -0.1], (q) => (q < T.tabrak ? 1 : 0)); k.at(1 - sm(0.02, 0.36, s), 0); }; });

// ---------- 1 · four hundred kilometres of sand ----------
const sepi = shot(1, SIANG, [0, 1, 0], 6, [
  lewat(5.05, [7.5, 12.5, 2], [34, 7, -60]), at(1)(6.0, [13, 12.5, -7], [44, 3, -72]), at(1)(7.1, [19, 11, 2], [24, 1.5, -80]), lewat(7.7, [15, 8.6, 9], [-16, 2, -45]), at(1)(8.35, [9.5, 5.6, 14.5], [0.2, 1.9, 0]), at(1)(9.45, [1.7, 1.7, 6.2], [0, 1.85, 0]), at(1)(10.3, [0.7, 1.4, 4.1], [0, 1.6, 0.2]), at(1)(11.1, [0.6, 1.9, 7.4], [-0.1, 1.9, 0])], [], () => () => {});

// ---------- 2 · the lighthouse of the caravans ----------
const U1 = jalanU([[10, -12.4, 0.35], [11.5, -9.6, 0.35], [13.2, -6.5, 0.35], [14.3, -5.0, 0.3], [15.0, -4.6, 0.3], [16.7, -4.5, 0.3], [17.7, -3.62, 0.3], [18.1, -3.5, 0.3], [18.9, -3.5, 0.3]], PI / 2, (s) => (s > 17.3 && s < 18.6 ? ["reach", ["watch", 1 - on(17.35, 18.6, s, 0.5, 0.25)]] : ["watch"])),
  U2 = jalanU([[10, -17, -0.9], [13.2, -11, -0.9], [14.9, -8.3, -0.9], [15.6, -8.0, -0.9], [20, -8.0, -0.9]], PI / 2, () => ["idle"]), U3 = jalanU([[10, -21.4, 0.9], [13.2, -15.4, 0.9], [15.3, -12, 0.9], [16, -11.7, 0.9], [20, -11.7, 0.9]], PI / 2, () => ["left"]);
const KT: V3 = [-1.2, 0, 2.05], PERAS = (s: number) => on(21.35, 23.8, s, 0.3, 0.3);
const kafilah = shot(2, SIANG, (s) => (s < 15.5 ? [-3.4, 0.5, 0.4] : [-1.4, 0.5, 0.8]), (s) => (s < 15.5 ? 9 : 6), [
  at(2)(12.15, [3.5, 1.9, 6.0], [-2.3, 2.3, 0]), at(2)(12.95, [3.0, 1.95, 5.9], [-1.7, 2.7, 0]), at(2)(13.9, [-1.6, 1.5, 4.9], [-2.75, 1.32, 1.9]), at(2)(15.2, [-1.9, 1.48, 4.75], [-2.8, 1.35, 1.9]), at(2)(16.3, [-2.3, 1.75, 4.9], [-3.4, 1.55, 0.3]), at(2)(17.6, [-1.5, 1.75, 4.3], [-1.9, 1.95, 0.2]), at(2)(18.45, [-0.8, 1.75, 5.2], [-1.15, 1.85, 0.2]), at(2)(19.55, [1.55, 1.35, 5.0], [0.75, 1.22, 0.8]), at(2)(20.5, [1.2, 1.3, 4.6], [0.6, 1.25, 0.8]), at(2)(21.5, [-0.45, 1.4, 5.0], [-0.72, 1.22, 1.5]), at(2)(23.1, [-0.35, 1.35, 4.75], [-0.66, 1.25, 1.5])], [
  who(2, P.kepala, { seed: 2, words: says(13.8, 15.7, 2), keys: [{ t: -9, at: D(-8.0, 1.95), turn: 1.2, ...IDLE, face: F("lid", "wavy", [0.6, 0], -0.3, 0.1) }, { t: 10.3, k: 1.3, at: D(-2.95, 1.9), stepT: 0.34, face: F("dot", "o", [0.8, 0.3], -0.3, 0.16) }, { t: 13.75, k: 1.8, turn: 0.55, ...TUNJUK, face: F("shine", "laugh", [0.7, 0.2], -0.1, 0.18) }, { t: 14.6, k: 1.7, turn: 0.1, ...CHEER, face: F("shine", "laugh", [0, 0], -0.1, 0.18) }, { t: 15.75, k: 1.2, ...PINGGANG, turn: 0.3, face: F("lid", "smile", [0.5, 0.2], 0, 0.1) }, { t: 17.5, k: 1.8, at: D(-2.35, 1.35), turn: 0.3, ...LEBAR, face: F("ring", "o", [0.3, 0.8], -0.4, 0.2) }, { t: 18.6, k: 1.4, ...PINGGANG, face: F("lid", "frown", [-0.5, 0.4], 0.4, 0.06) }, { t: 20.2, k: 1.2, ...IDLE, face: F("lid", "smile", [0.5, 0], 0, 0.1) }] }),
  who(2, P.pedagang, { seed: 7, keys: [{ t: -9, at: D(-9.6, 2.2), turn: 1.2, ...IDLE, face: F("lid", "wavy", [0.6, 0], -0.3, 0.08) }, { t: 10.5, k: 1.3, at: D(-4.6, 2.3), stepT: 0.36, face: F("dot", "smile", [0.7, 0.2], -0.2, 0.14) }, { t: 18.3, k: 1.4, at: D(KT[0], KT[2]), turn: 0.1, face: F("lid", "wavy", [0, 0], -0.3, 0.08, { sweat: 0.4 }) }, { t: 21.2, k: 1.3, ...V([0.16, 1.12, 0.62], [-0.14, 1.16, 0.62], [1, 0, 0], [-1, 0, 0]), face: F("dot", "o", [0, -0.4], -0.2, 0.16, { sweat: 0.6 }) }, { t: 22.5, k: 1.5, head: { tilt: 0.12 }, face: F("dot", "wavy", [0, -0.6], -0.6, 0.18, { sweat: 0.9 }) }, { t: 23.5, k: 1.3, ...LEMAS, head: { tilt: 0 }, face: F("lid", "wavy", [0.4, 0], -0.6, 0.12, { sweat: 1 }) }] }),
  who(2, P.muda, { seed: 5, keys: [{ t: -9, at: D(-9.5, -2.7), turn: 1.2, ...V([0.4, 0.95, 0.4], [-0.42, 0.1, 0.2]), face: F("dot", "smile", [0.7, 0], -0.1, 0.12) }, { t: 10.6, k: 1.3, at: D(3.1, -2.6), stepT: 0.3 }, { t: 16.9, k: 1.4, at: D(2.2, 1.95), stepT: 0.28, turn: -0.3 }, { t: 19.05, k: 2, ...V([-0.25, 1.25, 0.6], [-0.62, 1.2, 0.5]), turn: -0.35, face: F("line", "gnash", [-0.5, -0.3], 0.5, 0.04) }, { t: 19.32, k: 2.4, hip: 1.0, lean: [0, 0.2], ...V([-0.25, 0.85, 0.7], [-0.62, 0.8, 0.6]) }, { t: 19.8, k: 1.5, hip: 1.17, lean: [0, 0], ...V([0.3, 1.5, 0.45], [-0.42, 0.3, 0.2], [1, 0, 0]), turn: -0.1, face: F("lid", "frown", [0, 0], 0.5, 0.03) }, { t: 21.3, k: 1.2, ...IDLE, face: F("lid", "smile", [-0.5, 0], 0, 0.1) }] }),
], (g) => { const A = unta(), B = unta(), C = unta(), sh = shadows(g, 3), L = bawah(g, 3, 1.15, 0.6), papan = benda("larang"), kantong = benda("kantong", 0.95), lampu = benda("mercu", 0.95), cahaya = new THREE.Group(), tetes = mesh(new THREE.SphereGeometry(0.03, 14, 10), toon({ color: "#8fd8f6", spec: 1, glow: 0.4 })); g.add(A, B, C, papan, kantong, lampu, tetes); lampu.add(cahaya); [papan, kantong].forEach((o) => o.traverse((m) => m.layers.enable(CAST_LAYER)));
  // the beam: a fan of light that widens
  for (const a of [0, PI]) for (const r of [0, PI / 2]) { const m = shaft([0.1, 0.05, 0], [0.1, -0.05, 0], [1, 0, 0], 15, { color: "#ffe9a0", strength: 0.34 }), q = m.geometry.attributes.position; for (const [i, y] of [[2, -1.7], [4, -1.7], [5, 1.7]]) q.setY(i, y); m.rotation.set(r, a, 0, "YXZ"); cahaya.add(m); } cahaya.position.y = 0.4; const h = halo("#fff3b8", 0.9, 1.2); h.position.y = 0.4; lampu.add(h);
  return (s, Q, c) => { sh(s, Q, c); const us = [U1(s, A.speed("walk")), U2(s, A.speed("walk")), U3(s, A.speed("walk"))]; [A, B, C].forEach((u, i) => { u.at(us[i]); L[i].position.set(us[i].p[0], 0.014, us[i].p[2]); });
    const k = pop(12.35, 0.3, s) * (1 - sm(15.55, 15.85, s)); lampu.visible = k > 0.01; lampu.scale.setScalar(0.95 * Math.max(0.01, k)); lampu.position.set(-0.05, 3.3, 0); cahaya.rotation.y = PI + 2.1 * (s - 12.9);
    const t = m2(Q[2].handR), turun = sm(19.2, 19.42, s); taruh(papan, mix3(add(t, [0.02, -0.62, 0.02]), LARANG, sm(19.15, 19.42, s)), [0, -0.15 * turun, 0.12 * (1 - turun)]); void LARANG;
    const u = PERAS(s), m = mid(Q[1], [0, 0.02, 0.06]), pinggul = add(m2(Q[1].hips), [0.2, 0.28, 0.24]), w = mix3(pinggul, m, sm(21.1, 21.4, s) * (1 - sm(23.45, 23.8, s))); taruh(kantong, w, [0, 0.3, PI * sm(21.45, 21.9, s) * (1 - sm(23.45, 23.8, s)) + 0.1 * u * Math.sin(24 * s) * on(21.9, 23.2, s)]); const v = clamp((s - 22.55) / 0.42); tetes.visible = v > 0 && v < 1; tetes.position.set(w[0], w[1] - 0.06 - 1.2 * v * v, w[2] + 0.02); tetes.scale.set(1, 1.3, 1); }; });

// ---------- 3 · two men dig beside it ----------
const gali = shot(3, SIANG, [3.6, 0.5, -3.6], 7, [at(3)(24.35, [1.9, 1.75, 2.9], [3.4, 1.05, -4.6]), at(3)(25.3, [3.2, 1.75, -0.9], [4.35, 0.85, -5.3]), at(3)(26.1, [3.7, 1.7, -1.9], [4.5, 0.7, -5.4])], [
  who(3, P.penggali, { seed: 4, keys: [{ t: -9, at: D(SUMUR[0] - 0.1, SUMUR[2] + 0.1), hip: 0.9, turn: 0.1, ...V([0.3, 1.2, 0.4], [-0.15, 1.0, 0.5]), face: F("lid", "gnash", [0, -0.5], 0.3, 0.04) }, ...Array.from({ length: 6 }, (_, i) => 21.8 + 0.8 * i).flatMap((t): Script["keys"] => [{ t, k: 2, lean: [0, 0.34], ...V([0.1, 0.35, 0.9], [-0.25, 0.15, 0.85]) }, { t: t + 0.36, k: 1.6, lean: [0, -0.05], ...V([0.35, 1.3, 0.35], [-0.1, 1.05, 0.5]) }])] }, () => -0.5),
  who(3, P.kawan, { seed: 6, keys: [{ t: -9, at: D(SUMUR[0] - 1.55, SUMUR[2] + 0.75), turn: 0.7, ...PINGGANG, face: F("dot", "smile", [0.8, -0.4], 0, 0.12) }, { t: 24.6, k: 1.3, ...GARUK, face: F("dot", "o", [-0.9, 0.2], -0.2, 0.16) }] }),
], (g) => { const r = benda("cincin", 1.1), k = benda("kerek", 1.15), c = model("cangkul", PX), sh = shadows(g, 2), d = jejakDebu(6, 9, 0.8, 0.4), lubang = mesh(new THREE.CircleGeometry(0.86, 40).rotateX(-PI / 2), toon({ color: "#4a2c28", shade: "#35201f" }), [SUMUR[0], 0.02, SUMUR[2]]); lubang.userData.noInk = true; lubang.castShadow = false; put(r, SUMUR); put(k, [SUMUR[0], 0, SUMUR[2] - 0.15], 0.5); c.traverse((m) => m.layers.enable(CAST_LAYER)); g.add(r, k, c, d, lubang, contact(SUMUR[0], SUMUR[2], 1.5, 0.012, 0.3));
  return (s, Q, cam) => { sh(s, [{ ...Q[0], hips: [0, -99, 0] }, Q[1]], cam); d.at(s, () => [SUMUR[0] + 0.3, 0.1, SUMUR[2] + 0.5], () => 0.7); const a = m2(Q[0].handR), b = m2(Q[0].handL); c.position.set(...b); c.quaternion.setFromUnitVectors(UP, new THREE.Vector3(...a).sub(new THREE.Vector3(...b)).normalize().multiplyScalar(-1)); c.visible = true; }; });

// ---------- 4 · ten floors down ----------
const DALAM = along([[26.2, 0.9], [26.7, 1.3], [27.25, 3.4], [27.5, 3.9], [28.1, 7.4], [28.3, 8.0], [29.1, 11.6], [29.35, 12.4], [30.6, 17.2], [31.2, 18.1]]), JATUH = (s: number) => (s < 31.35 ? DALAM(s) : mix(18.1, 19.55, clamp((s - 31.35) / 0.36) ** 2) - 0.12 * (s > 31.71 ? pegas(s - 31.71, 7, 0.3) : 0)), WZ = 0.85, IKUT = (t: number, dx: number, dy: number, z: number, tx: number, ty: number) => at(4)(t, [XS + dx, -JATUH(t + 0.16) + dy, z], [XS + tx, -JATUH(t + 0.16) + ty, 0.5]);
const AYUN = Array.from({ length: 11 }, (_, i) => 26.35 + 0.44 * i);
const sumur = shot(4, TANAH, (s) => [XS + 0.8, -JATUH(s) + 1, 0.5], 9, [
  { ...at(4)(26.2, [XS + 0.2, 1.3, 7.2], [XS + 0.9, -0.1, 0]), whip: -1 }, IKUT(26.75, 0.2, 1.5, 6.4, 0.8, 0.5), IKUT(27.4, 0.3, 1.3, 6.4, 1.0, 0.5), IKUT(28.1, 0.4, 1.6, 6.5, 1.1, 0.6), IKUT(28.9, 0.5, 1.5, 6.6, 1.2, 0.6), IKUT(29.7, 0.6, 1.6, 6.8, 1.3, 0.7), IKUT(30.5, 0.6, 1.9, 7.0, 1.3, 0.9), at(4)(31.3, [XS + 0.2, -16.6, 6.3], [XS + 0.1, -17.9, 0.5]), at(4)(32.2, [XS + 0.1, -17.9, 5.3], [XS - 0.1, -18.6, 0.6]), at(4)(32.85, [XS - 0.5, -18.0, 5.2], [XS - 0.6, -18.7, 0.5]), at(4)(33.6, [2.5, -18.1, 7.2], [2.15, -18.9, 0.3]), at(4)(34.15, [2.3, -18.1, 7.0], [2.0, -18.9, 0.3])], [
  who(4, P.penggali, { seed: 4, keys: [{ t: -9, at: D(XS, WZ), hip: 1.0, turn: 0.1, ...V([0.35, 1.3, 0.35], [-0.1, 1.05, 0.5]), face: F("lid", "gnash", [0, -0.4], 0.35, 0.04) }, ...AYUN.flatMap((t, i): Script["keys"] => [{ t, k: 2.2, lean: [0, 0.34], ...V([0.1, 0.35, 0.9], [-0.25, 0.15, 0.85]) }, { t: t + 0.22, k: 2, lean: [0, -0.05], ...V([0.35, 1.3, 0.35], [-0.1, 1.05, 0.5]), ...(i === 6 ? { face: F("line", "gnash", [0, 0], 0.4, 0.04, { sweat: 0.6 }) } : {}) }]), { t: 31.3, k: 2.2, hip: 1.17, lean: [0, 0], ...SORAK, face: F("ring", "o", [0, -0.6], -0.5, 0.22) }, { t: 32.0, k: 1.6, ...V([0.75, 1.2, 0.4], [-0.75, 1.2, 0.4]), face: F("shine", "laugh", [0, 0], -0.1, 0.18) }, { t: 33.05, k: 1.5, turn: -0.6, ...DAGU, face: F("dot", "o", [-1, -0.1], -0.3, 0.18) }, { t: 33.9, k: 2, lean: [0.12, -0.1], ...KEPALA, face: F("ring", "o", [-1, 0], -0.5, 0.24) }] }, () => 0, (p, s) => by(p, [0, -JATUH(s), 0])),
], (g, set) => { const c = model("cangkul", PX), d = jejakDebu(7, 4, 0.5, 0.3), z = splash({ H: 1.1, R: 0.5, n: 90, seed: 4 }), tanahGumpal = Array.from({ length: 12 }, (_, i) => { const m = mesh(new THREE.IcosahedronGeometry(0.07 + 0.03 * (i % 3), 1), toon({ color: "#b9784e", shade: "#70453a", coat: "earth" })); g.add(m); return m; }); z.position.set(XS, AIR, WZ); c.traverse((m) => m.layers.enable(CAST_LAYER)); g.add(c, d, z);
  return (s, Q) => { const y = -JATUH(s); (set.userData.gali as (s: number, d: number) => void)(s, Math.min(18.2, JATUH(s) + 0.2)); z.at(s - 31.68); d.at(s, (q) => [XS, -JATUH(s) + 0.02 + 0 * q, WZ - 0.25], (q) => (q < 31.3 && q > 26 ? 0.75 : 0));
    const a = m2(Q[0].handR), b = m2(Q[0].handL), lepas = sm(31.3, 31.9, s); c.position.set(b[0] + 0.9 * lepas, b[1] + 0.5 * Math.sin(PI * lepas) - 1.6 * lepas ** 2, b[2]); c.quaternion.setFromUnitVectors(UP, new THREE.Vector3(...a).sub(new THREE.Vector3(...b)).normalize().multiplyScalar(-1)); c.rotation.z += 4 * lepas; c.visible = s < 32.1;
    tanahGumpal.forEach((m, i) => { const n = AYUN[i % AYUN.length] + 0.14, u = (s - n) / 0.55; m.visible = u > 0 && u < 1 && i < AYUN.length; m.position.set(XS + 0.15 + (i % 2 ? 0.5 : -0.5) * u, y + 0.3 + 2.6 * u - 2.4 * u * u, WZ + 0.3 + 0.2 * u); }); }; });

// ---------- 5 · only the tip ----------
const haus = (x: number, z: number, style: DrawnStyle, seed: number, kiri: number): Actor => who(5, style, { seed, keys: [{ t: -9, at: D(x, z), turn: kiri * 0.3, ...IDLE, face: F("dot", "o", [-kiri * 0.5, 0.2], -0.2, 0.16) }, { t: 36.4, k: 1.2, hip: 0.95, lean: [0.08 * kiri, 0.24], ...LEMAS, face: F("lid", "wavy", [0, -0.3], -0.6, 0.06, { sweat: 0.7 }) }, { t: 43.5 + 0.1 * seed, k: 1.4, lean: [0.1 * kiri, 0.3], ...V([0.12, 1.05, 0.5], [-0.4, 0.0, 0.3]), face: F("dot", "o", [0, 0.3], -0.7, 0.16, { sweat: 1 }) }, { t: 44.5, k: 1.2, face: F("lid", "frown", [-kiri * 0.9, 0.1], 0.4, 0.05, { sweat: 1 }) }] });
const akar = shot(5, TANAH, (s) => (s < 42.3 && s > 37.2 ? [0, mix(0, -18, sm(37.2, 41, s)), 0.5] : [0.5, 0.8, -0.8]), 11, [
  lewat(34.9, [2.4, -8, 10], [0.6, -7.5, 0]), at(5)(35.75, [1.1, 2.0, 7.0], [0.1, 1.4, -0.6]), at(5)(36.35, [1.3, 1.4, 9.5], [0.3, 0.3, -0.5]), at(5)(37.05, [2.4, -7.6, 26], [2.1, -9.2, 0]), at(5)(38.1, [-0.9, -3.6, 11], [0.3, -4.9, 0]), at(5)(39.2, [-0.7, -8.3, 8.6], [0.2, -9.6, 0]), at(5)(40.3, [-0.2, -14, 8.4], [0.3, -15.4, 0]), at(5)(41.15, [0.5, -17.6, 8.6], [0.8, -19.2, 0]), at(5)(41.9, [0.9, -18.1, 8.0], [0.9, -19.4, 0]), lewat(42.75, [1.5, -8, 9.6], [0.8, -6.5, 0]), at(5)(43.65, [1.1, 1.65, 6.6], [0.65, 1.1, -0.9]), at(5)(44.4, [0.2, 1.5, 4.2], [0, 1.45, -0.2]), at(5)(45.4, [0.1, 1.45, 3.9], [0, 1.5, -0.2])], [
  haus(1.65, -1.0, P.kepala, 2, 1), haus(-1.7, -1.1, P.pedagang, 7, -1), haus(2.75, -1.7, P.muda, 5, 1),
], (g) => { const sh = shadows(g, 3), t = pohon(), B = bawah(g, 1, 0.95), N = 17, A = Array.from({ length: N }, () => { const m = mesh(new THREE.SphereGeometry(0.3, 24, 18), toon({ color: "#63c6f4", shade: "#3a9be0", glow: 0.55, spec: 1, bare: true })); g.add(m); return m; }), gel = Array.from({ length: 22 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.05 + 0.03 * (i % 3), 12, 9), toon({ color: "#d8f5ff", glow: 0.7, bare: true })); g.add(m); return m; }); put(t, POHON_B); B[0].position.set(POHON_B[0], 0.014, POHON_B[2]); g.add(t);
  return (s, Q, c) => { sh(s, Q, c); t.at(pohonB(s)); // the water climbs in gulps, like through a straw
    A.forEach((m, i) => { const u = ((s * 0.16 + i / N) % 1 + 1) % 1, y = mix(-18.6, 0.1, u), k = sm(37.6 + 1.6 * u, 38.2 + 1.6 * u, s) * sm(0, 0.03, u) * (1 - sm(0.97, 1, u)) * (0.85 + 0.15 * Math.sin(8 * s + i)); m.visible = k > 0.02; m.position.set(akarX(y), y, AKAR_Z + 0.26); m.scale.set(0.95 * k, 1.35 * k, 0.55 * k); });
    gel.forEach((m, i) => { const u = ((s * 0.33 + i * 0.37) % 1 + 1) % 1; m.position.set(-3.6 + 9.4 * ((i * 0.618) % 1) + 0.1 * Math.sin(3 * s + i), mix(-23.2, AIR - 0.1, u), 0.5 + 0.6 * ((i * 0.37) % 1)); m.scale.setScalar(sm(0, 0.1, u) * (1 - sm(0.93, 1, u)) + 0.001); }); }; });

// ---------- 6 · heat, storm, a hungry camel ----------
const U6 = jalanU([[47, -6, 0.55], [47.6, -4.2, 0.5], [48.25, -2.95, 0.45], [48.6, -2.75, 0.45], [52, -2.75, 0.45]], PI / 2), MUNDUR = (s: number) => 1.9 * sm(49.55, 51.0, s);
const kuat = shot(6, (s) => (s < 46.9 ? TERIK : s < 48.45 ? BADAI : SIANG), [-0.6, 0.8, 0.2], 6, [
  { ...at(6)(45.55, [0.5, 1.35, 4.2], [0, 1.65, 0.2]), whip: 1 }, at(6)(46.5, [-0.25, 1.3, 3.5], [0, 1.5, 0.3]), at(6)(47.25, [-1.7, 1.45, 5.0], [0, 1.65, 0.1]), at(6)(48.1, [-1.0, 1.4, 4.4], [0, 1.55, 0.3]), at(6)(48.85, [-1.2, 1.6, 4.9], [-1.15, 1.6, 0.4]), at(6)(49.75, [-1.0, 1.55, 4.5], [-1.05, 1.6, 0.4])], [], (g) => {
  const b = badai(), A = unta(false), L = bawah(g, 1, 1.15, 0.6), M = new THREE.Group(), h1 = halo("#fff2b0", 3.2, 1), h2 = halo("#ffd970", 1.5, 1.4); M.add(h1, h2); M.position.set(-2.7, 6.6, -7); g.add(b, A, M);
  return (s) => { M.visible = s < 47.4; const d = 1 + 0.08 * Math.sin(7 * s); h1.scale.setScalar(d); h2.scale.setScalar(2 - d); b.at(s, on(46.85, 48.75, s, 0.35, 0.45), 47.62); const q = U6(s, A.speed("walk")), m = MUNDUR(s), v = MUNDUR(s + 0.05) - MUNDUR(s - 0.05); A.visible = s > 47.3; const lirik = on(48.7, 49.5, s, 0.25, 0.2); A.at(m > 0.01 && v > 0.01 ? { ...q, p: add(q.p, [-m, 0, 0]), clip: "walk", f: -m / A.speed("walk") + 30, mood: { from: ["watch", 30 * s, 1 - sm(0.01, 0.06, v)] } } : { ...q, p: add(q.p, [-m, 0, 0]), pitch: -0.1 * lirik, mood: { ...q.mood, lid: Math.max(q.mood?.lid ?? 0, 0.45 * lirik) } }); L[0].position.set(q.p[0] - m, 0.014, q.p[2]); L[0].visible = A.visible; }; });

// ---------- 7 · the first truck ----------
const truk1 = shot(7, SIANG, (s) => (s < 51.8 ? [-2, 0.8, 0] : [0.6, 0.8, -0.3]), (s) => (s < 51.8 ? 8 : 7), [
  at(7)(50.75, [2.9, 1.75, 3.6], [-3.4, 1.7, -0.5]), at(7)(51.5, [2.7, 1.65, 3.9], [-3.2, 1.75, -0.6]), at(7)(52.3, [1.6, 1.4, 5.6], [-0.35, 1.75, 0]), at(7)(52.95, [1.3, 1.4, 5.5], [0.3, 1.7, 0]), at(7)(53.85, [1.95, 1.6, 4.9], [0.85, 0.95, 0.5]), at(7)(54.65, [0.5, 1.3, 4.3], [0.05, 1.5, 0.3]), at(7)(55.25, [0.2, 1.25, 3.7], [0, 1.5, 0.3])], [], (g) => {
  const t = truk("tank_truck"), j = jejakDebu(26, 6, 2.2, 1.3), b = splinters({ n: 40, v: 4.5, dir: [1, 0.7, 0.4], seed: 9 } as never), d = ledakDebu(6, 3, 0.45, 0.7), B = bawah(g, 1, 7, 1.5); b.position.set(0.3, 1.7, -0.1); d.position.set(1.9, -0.25, 0.7); g.add(t, j, b, d);
  return (s) => { const x = X1(s); t.visible = s > 49.5; t.at({ p: [x, 0, Z1], yaw: PI / 2, jalan: x, pitch: 0.008 * Math.sin(31 * s), roll: 0.012 * Math.sin(19 * s) }); B[0].position.set(x - 4.2, 0.014, Z1); B[0].visible = t.visible; j.at(s, (q) => [X1(q) - 11, 0, Z1], (q) => (q > 49.6 ? 1 : 0)); b.at(s - T.krak); d.at(s - T.krak - 0.62); }; });

// ---------- 8 · another truck, and a whole desert to get out of the way ----------
const ZT = (s: number) => LINTAS(XT(s)), YT = (s: number) => PI / 2 - clamp(Math.atan2(LINTAS(XT(s) + 0.5) - LINTAS(XT(s) - 0.5), 1), -0.5, 0.5), C8 = (t: number, dx: number, y: number, dz: number, tx: number, ty: number, tz: number) => at(8)(t, [XT(t) + dx, y, 0.35 * ZT(t) + dz], [XT(t) + tx, ty, ZT(t) + tz]);
/** the shadows go from the tree to the truck while the lens sees neither */
export const FOKUS = 56.9;
const truk2 = shot(8, SIANG, /* the shadows: the tree, then the truck, then both at once */ (s) => (s < FOKUS ? [-0.8, 0.8, 0] : s < 61.3 ? [XT(s) + 1, 0.8, 0] : [XT(s) / 2, 0.8, 0]), (s) => (s < 61.3 ? 7 : 8 - XT(s) / 2), [
  lewat(56.35, [-32, 8, 7], [-62, 2.5, 0]), C8(57.3, 14, 3.2, 3.2, 1.8, 2.1, 0), C8(57.9, 8.6, 2.5, 1.7, 1.6, 2.25, 0), C8(58.6, 8.3, 2.5, 1.0, 1.6, 2.25, 0), C8(59.2, 8.4, 2.6, 0.5, 1.6, 2.3, 0), at(8)(59.9, [XT(60) + 11, 3.3, -0.4], [XT(60) - 27, 2.4, -32]), lewat(60.35, [XT(60.4) + 11, 3.5, 0], [XT(60.4) - 24, 2.4, 0]), at(8)(60.85, [XT(60.9) + 11, 3.3, 0.4], [XT(60.9) - 27, 2.4, 32]), at(8)(62.2, [13, 15, -10], [-18, 0, 0]), at(8)(62.8, [11, 13.5, -8.5], [-18, 0, 0]), C8(63.7, 13, 1.1, 2.6, 2.6, 1.7, 0), C8(64.35, 12.5, 1.1, 1.9, 2.6, 1.75, 0), at(8)(65.0, [2.9, 1.55, 2.5], [-2.2, 1.55, 0.1]), at(8)(65.6, [2.6, 1.5, 3.3], [-2.0, 1.55, 0]), at(8)(66.15, [2.35, 1.5, 5.3], [-0.8, 1.48, 0]), at(8)(67.1, [2.6, 1.7, 6.2], [-0.2, 1.25, 0])], [
  who(8, P.sopir, { seed: 3, keys: [{ t: -9, at: D(-60, 0), hip: 0.5, turn: 0.9, ...SETIR, face: F("lid", "wavy", [0.5, 0], -0.2, 0.05) }, { t: 57.3, k: 0.9, head: { tilt: 0.28, dx: 0.12 }, face: F("moon", "smile", [0, 0], -0.1, 0.06) }, { t: 58.1, k: 0.9, head: { tilt: -0.28, dx: -0.12 }, face: F("lid", "wavy", [-0.6, 0], -0.1, 0.04) }, { t: 58.8, k: 1.0, head: { tilt: 0.24, dx: 0.1 }, face: F("moon", "o", [0.5, 0], -0.2, 0.08) }, { t: 59.5, k: 1.2, head: { tilt: 0, dx: 0 } }, { t: 63.6, k: 1.1, head: { tilt: 0.15 }, face: F("moon", "smile", [0, 0], 0, 0.06) }, { t: 65.9, k: 2.2, head: { tilt: 0 }, face: F("ring", "o", [0.6, 0], -0.5, 0.22) }, { t: T.brak, k: 2.4, lean: [0.1, 0.35], face: F("line", "gnash", [0, 0], -0.6, 0.06) }, { t: 67.0, k: 1.4, lean: [0, 0], face: F("ring", "o", [0.5, 0.2], -0.4, 0.2) }] }, () => 0, dikabin(XT, ZT, undefined, YT)),
], (g) => { const t = truk("cargo_truck"), j = jejakDebu(26, 12, 2.4, 1.25), d = ledakDebu(13, 5, 2.2, 1.9), b = splinters({ n: 46, v: 5, dir: [0.5, 1, 0.35], seed: 4 } as never), B = bawah(g, 1, 3.6, 1.5); b.position.set(-0.1, 0.6, 0.1); d.position.set(-0.3, 0, 0.3); g.add(t, j, d, b);
  // its tracks: two ribbons that grow behind it
  const X0 = -88, N = 420, V2: number[] = [], I: number[] = []; for (const q of [-0.95, 0.95]) for (let i = 0; i <= N; i++) { const x = mix(X0, -7.4, i / N), a = Math.atan2(LINTAS(x + 0.4) - LINTAS(x - 0.4), 0.8), z = LINTAS(x) + q * Math.cos(a); V2.push(x, 0.05, z - 0.24, x, 0.05, z + 0.24); } for (let i = 0; i < N; i++) for (const o of [0, 2 * (N + 1)]) { const a = o + 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(V2, 3)); geo.setIndex(I); geo.computeVertexNormals(); const r = mesh(geo, toon({ color: "#a5683f", shade: "#7a4a3a", side: THREE.DoubleSide })); r.castShadow = false; r.userData.noInk = true; r.frustumCulled = false; g.add(r);
  return (s) => { const x = XT(s), h = s - T.brak; t.at({ p: [x, 0, ZT(s)], yaw: YT(s), jalan: x, steer: clamp(2.4 * (YT(s + 0.15) - YT(s - 0.15)), -0.4, 0.4), pitch: h > 0 ? 0.06 * pegas(h, 14, 0.2) : 0.01 * Math.sin(30 * s), roll: 0.03 * Math.sin(3.4 * s) * sm(-20, -40, x) }); B[0].position.set(x, 0.016, ZT(s)); j.at(s, (q) => [XT(q) - 4.2, 0, ZT(q)], (q) => (q < T.brak ? 1 : 0)); d.at(h); b.at(h); geo.setDrawRange(0, 12 * Math.round(clamp((x - 3 - X0) / (-7.4 - X0)) * N)); }; });

// ---------- 9 · the museum ----------
const museum = shot(9, MUSEUM, [0, 1, 0.5], 6, [{ ...at(9)(67.3, [2.1, 1.75, 6.4], [0.2, 1.75, 0]), whip: -1 }, at(9)(68.2, [0.9, 1.6, 5.9], [0, 1.8, 0]), at(9)(69.35, [-0.2, 1.55, 5.3], [0, 1.85, 0])], [
  who(9, P.nona, { seed: 3, keys: [{ t: -9, at: D(-1.3, 2.75), turn: 0.7, ...DAGU, face: F("shine", "o", [0.7, 0.5], -0.3, 0.14) }, { t: 68.5, k: 1.3, ...TAKUT, face: F("shine", "wavy", [0.7, 0.5], -0.6, 0.14) }] }),
  who(9, P.penjaga, { seed: 8, keys: [{ t: -9, at: D(2.25, 2.1), turn: -0.5, ...PINGGANG, face: F("lid", "smirk", [-0.6, 0.2], 0, 0.06) }, { t: 68.3, k: 1.3, ...V([0.42, 0.3, 0.2], [-0.95, 1.15, 0.4], [1, 0.1, -0.2], [-1, 0.2, 0]), face: F("lid", "smile", [0, 0], 0, 0.08) }] }),
  who(9, P.tamu, { seed: 5, keys: [{ t: -9, at: D(-2.75, 1.2), turn: 0.6, ...IDLE, face: F("dot", "o", [0.8, 0.4], -0.2, 0.14) }] }),
], (g) => { const sh = shadows(g, 3), b = new THREE.Group(), f = muka(0.66, ["tidur"]); f.set("tidur"); f.position.set(0, 1.08, 0.58); b.add(plants(["acacia"], 1, 3, () => ({ p: [0, 0, 0], h: 3.1, k: 0.5, turn: PI / 2 }), { leaves: false }), f); b.position.y = ALAS * 1.06; g.add(b); return sh; });

// ---------- 10 · the tree of metal ----------
const besi = shot(10, SIANG, (s) => (s < 72 ? [0, 0.8, 0] : [-0.9, 0.8, 0]), 7, [
  { ...at(10)(69.4, [-2.7, 1.3, 5.2], [0, 1.65, 0]), whip: 1 }, at(10)(70.5, [-0.5, 0.95, 4.6], [0, 1.6, 0]), at(10)(71.45, [0.35, 1.05, 3.3], [-0.05, 1.35, 0.1]), at(10)(72.35, [2.9, 1.7, 2.9], [-3.4, 1.6, 0]), at(10)(73.5, [2.7, 1.6, 3.9], [-2.6, 1.55, 0]), at(10)(74.5, [2.4, 1.52, 5.3], [-0.9, 1.5, 0]), at(10)(75.25, [2.3, 1.48, 5.4], [-0.8, 1.48, 0]), at(10)(76.15, [2.35, 1.5, 5.6], NOL[1]), at(10)(END, [2.35, 1.5, 5.6], NOL[1])], [
  who(10, P.sopir2, { seed: 9, keys: [{ t: -9, at: D(-50, 0), hip: 0.5, turn: 0.9, ...SETIR, face: F("lid", "smile", [0.6, 0], 0, 0.08) }, { t: 74.5, k: 2, face: F("ring", "o", [0.6, 0], -0.5, 0.22) }, { t: T.penyok, k: 2.4, lean: [0.1, 0.35], face: F("line", "gnash", [0, 0], -0.6, 0.06) }, { t: 75.55, k: 1.5, lean: [0, 0], head: { tilt: 0.25 }, face: F("moon", "wavy", [0, 0], -0.3, 0.12) }] }, () => 0, dikabin((s) => X2(s) - 0.3 * sm(T.penyok, T.penyok + 0.14, s), () => -0.95)),
], (g) => { const L = logam(), t = truk("yellow_truck", true), j = jejakDebu(24, 8, 2.2, 1.2), d = ledakDebu(8, 7, 1.7, 1.5), B = bawah(g, 2, 3.6, 1.5), k = tirai(...NOL), G = [0, 1].map((i) => benda("gigi", 1.1 - 0.2 * i)), h = halo("#ffffff", 0.5, 1.3); h.position.set(0.16, 1.44, 0.45); g.add(L, t, j, d, k, h, ...G); d.position.set(-0.7, -0.35, 0.2);
  return (s) => { const x = X2(s), u = s - T.penyok; L.rasa(s < 72 ? "bangga" : s < 73.2 ? "curiga" : s < T.penyok ? "bangga" : "senang"); L.goyang(u > 0 ? 0.05 * pegas(u, 22, 0.1) * -1 : 0); const kilau = on(71.3, 71.95, s, 0.2, 0.35); h.visible = kilau > 0.02; h.scale.setScalar(0.2 + kilau); h.rotation.z = 2 * s;
    t.at({ p: [x, 0, -0.95], yaw: PI / 2, jalan: x, pitch: u > 0 ? 0.11 * sm(0, 0.12, u) * (1 - sm(0.16, 0.6, u)) + 0.02 * pegas(u - 0.5, 14, 0.2) : 0.008 * Math.sin(30 * s), penyok: sm(0, 0.13, u) }); B[0].position.set(x, 0.014, -0.95); B[1].position.set(0, 0.014, 0); B[1].scale.set(0.24, 1, 0.5); j.at(s, (q) => [X2(q) - 4.2, 0, -0.95], (q) => (q < T.penyok ? 1 : 0)); d.at(u);
    G.forEach((m, i) => { m.visible = u > 0; const w = Math.max(0, u); m.position.set(-0.6 + (2.3 - 1.6 * i) * w, Math.max(0.05, 0.9 + (4.2 + i) * w - 5.4 * w * w), 1.1 + (1.0 + 0.7 * i) * w); m.rotation.set(5 * w, 0.6, 9 * w + i); }); k.at(sm(75.8, 76.5, s), 0); }; });

// ---------- the take ----------
export const BAGIAN = [hook, sepi, kafilah, gali, sumur, akar, kuat, truk1, truk2, museum, besi],
  /** the camera whips to another place: into the ground, back up, into the museum, back to the desert years later */ KIBAS: number[] = [4, 6, 9, 10],
  /** from when the shadows are those of a part */ MULAI = BAGIAN.map((b) => (b.i === 0 ? -9 : ({ 1: 6.35, 5: 35.5 } as Record<number, number>)[b.i] ?? START[b.i] + (KIBAS.includes(b.i) ? 0 : 0.25))),
  kini = (s: number) => { let n = 0; while (n < BAGIAN.length - 1 && s >= MULAI[n + 1]) n++; return n; };
/** seconds at which the camera whips into another scene */
export const PINDAH: number[] = KIBAS.map((i) => START[i]);
/** the first actor of part i in the one list of actors */
const ORANG = (i: number) => BAGIAN.slice(0, i).reduce((n, b) => n + b.actors.length, 0);
/** the light of the storm comes and goes softly */
const cahaya = (s: number): Look => (s > 46.5 && s < 49 ? mixLook(s < 47.6 ? TERIK : SIANG, BADAI, s < 47.6 ? sm(46.75, 47.15, s) : 1 - sm(48.2, 48.6, s)) : BAGIAN[kini(s)].look(s));
const take1: Shot<"dunia"> = {
  len: END, set: "dunia", glide: true, along: (s) => (s > 26.9 && s < 31) || (s > 57 && s < 59.4) || (s > 63.6 && s < 64.5), look: cahaya, focus: (s) => BAGIAN[kini(s)].focus(s), r: (s) => BAGIAN[kini(s)].r(s), cam: BAGIAN.flatMap((b) => b.cam), actors: BAGIAN.flatMap((b) => b.actors), talks: [{ who: ORANG(2), a: T.itu, b: 15.6 }],
  build: (g, set) => {
    let dari = 0; const A = pohon(), S = contact(0, 0, 0.95, 0.014), L = BAGIAN.map((b) => { const own = new THREE.Group(), n = dari; dari += b.actors.length; g.add(own); return { b, own, n, play: b.build(own, set) }; }); g.add(A, S);
    return (s, Q, cam) => { const di = tempat(s); (set.userData.tempat as (t: Tempat) => void)(di); A.visible = di === "gurun" && s < START[10]; S.visible = di === "gurun"; if (A.visible) A.at(pohonA(s)); const glows: Glow[] = []; for (const { b, own, n, play } of L) { own.visible = ada(b.i, s); if (own.visible) glows.push(...((play(s, Q.slice(n, n + b.actors.length), cam) || []) as Glow[])); } return glows; };
  },
};
export const SHOTS: Shot<"dunia">[] = [take1];
export const film = toonFilm<"dunia">({ dunia }, SHOTS, { shakes: shakesOf(cuesOf(T, START, END).CUES) }), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await Promise.all([loadVehicles(url, ["cargo_truck", "tank_truck", "yellow_truck"]), loadReal(url, ["camel"]), film.init(gl, url)]); };
void GEDUNG; void grabs; void depan; void track; void thrown; void inHand; void take; void ketawa; void gemetar; void lari; void hop; void PINGGANG2;
