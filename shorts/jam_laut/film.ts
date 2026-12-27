// Jam laut · THE FILM: one flying take on the seconds of the voice (words_id.json). The production sheet (production_sheet.md) has what happens on every sentence.
import * as THREE from "three";
import { mixLook, toon, type V3 } from "../../kit/toon/look";
import { FPS, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { model } from "../../kit/toon/models";
import { breach, farShip, mesh } from "../../kit/toon/props";
import { puff, seaStack, jungle, palm, island } from "../../kit/toon/world";
import { paint } from "../../kit/toon/tex";
import { flash, splinters } from "../../kit/toon/fx";
import { noise } from "../../kit/noise";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { clamp, dust, ease, fume, mix, onHead, win } from "../babi_kastil/things";
import { quiet, spill } from "../merpati_bom/things";
import { splash, type Sea } from "../minyak_laut/sea";
import { CHAIR, CHEST6, DAIS, DOOR, EARTH, HOME, PAINT, SCOPE, SEA_Y, SIDE, STAND, TABLE, bengkel, dalam, istana, laut, sidang, type Dalam, type Laut, type Sidang } from "./sets";
import { jam, peta, peti, saku, thing, tick } from "./things";
import { AHLI, BENGKEL, DALAM, DINGIN, ISTANA, KABUT, KAPTEN, MALAM, PAGI, PANAS, PELAUT, RAJA, SIANG, STORM, TUKANG } from "./cast";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.05, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const w1 = noise({ seed: 4, freq: 1 }), bump = (t: number, a: number, d = 0.4) => (t < a || t > a + d ? 0 : Math.sin((PI * (t - a)) / d));

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 9.1, 21.4, 36.6, 53.5, 59.3, 64.6], END = 70.6;
export const T = {
  wave: 1.7, chart: 5.05, krak: 7.7,
  scope: 10.9, door: 13.25, laugh: 16.85, home: 17.96, chair: 18.75, take: 19.55,
  box: 22.35, crash: 23.5, hot: 24.62, cold: 25.5, tik: [26.48, 27.2, 27.9], calm: 28.0, point: 28.7, shout: 30.2, glance: 32.4, land: 33.6,
  noon: [39.85, 40.95], day: [46.55, 48.8], arc: 49.6, slice: 50.95, lines: 51.45,
  near: 53.6, sour: 56.45, luck: 57.4, open: 58.05,
  ear: 60.75, grin: 62.05, pay: 62.3, lid: 63.0, nail: [66.1, 66.6, 67.1], sit: 67.75, count: 68.85, lift: 69.55,
};
const len = (i: number) => (START[i + 1] ?? END) - START[i];
const early = (l: ReturnType<typeof st>[]) => l.map((c, i) => (i ? { ...c, f: Math.max(l[i - 1].f - 0.42 * FPS + 4, c.f - 0.42 * FPS) } : c));
const at = (i: number, t: number, p: V3, q: V3, fov = 60) => st(t - START[i], p, q, fov);
/** a bend of a long flight */ const by = (...a: Parameters<typeof at>) => ({ ...at(...a), via: true });
/** a script on the clock of the film, for a place that begins later */
const on = (i: number, keys: Key[]): Key[] => keys.map((k) => ({ ...k, t: k.t - START[i] }));

// ---------- people ----------
const REST = { handLAt: null, handRAt: null, handR: [0.45, 0.2, 0.12] as V3, handL: [-0.45, 0.2, 0.12] as V3 }, BELLY = { handLAt: null, handRAt: null, handR: [0.2, 0.45, 0.5] as V3, handL: [-0.2, 0.45, 0.5] as V3 }, CROSS = { handLAt: null, handRAt: null, handR: [-0.2, 0.58, 0.44] as V3, handL: [0.2, 0.5, 0.48] as V3 }, HOLD = { handLAt: null, handRAt: null, handR: [0.3, 0.62, 0.5] as V3, handL: [-0.3, 0.62, 0.5] as V3 }, HIPS = { handLAt: null, handRAt: null, handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 };
const move = (p: Pose3, d: V3): Pose3 => ({ ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } });
/** the pose with its feet at a point of the world (m) */
const stand = (p: Pose3, to: V3) => move(p, [to[0] * 2 - p.hips[0], to[1] * 2, to[2] * 2 - p.hips[2]]);
const shake = (p: Pose3, t: number, k: number, f = 15): Pose3 => { if (k < 0.01) return p; const a = 0.05 * k * Math.abs(Math.sin(t * f)), q = (v: V3): V3 => [v[0], v[1] + a, v[2]]; return { ...p, hips: q(p.hips), handL: q(p.handL), handR: q(p.handR), head: { ...p.head, tilt: (p.head?.tilt ?? 0) + 0.05 * k * Math.sin(t * f * 0.5) } }; };
/** a shiver from side to side */
const shiver = (p: Pose3, t: number, k: number): Pose3 => { if (k < 0.01) return p; const a = 0.022 * k * Math.sin(t * 52), q = (v: V3): V3 => [v[0] + a, v[1], v[2]]; return { ...p, hips: q(p.hips), handL: q(p.handL), handR: q(p.handR) }; };
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** both hands on the rim of the watch at c (m), k = how firmly; only = one hand: 1 the left of the picture, 2 the right */
const grip = (p: Pose3, c: V3, k = 1, only = 0): Pose3 => (k < 0.01 ? p : { ...p, handR: only === 2 ? p.handR : mix3(p.handR, d2(add(c, [-0.158, -0.03, 0.01])), k), handL: only === 1 ? p.handL : mix3(p.handL, d2(add(c, [0.158, -0.03, 0.01])), k) });
/** somebody sits: the feet lie in front of the body */
const sit = (p: Pose3, k: number, front = 0.62): Pose3 => { if (k < 0.01) return p; const f = (s: 1 | -1, q: Pose3["footR"]): Pose3["footR"] => ({ ...q, p: mix3(q.p, [p.hips[0] - s * 0.2, 0.034, p.hips[2] + front], k) }); return { ...p, footR: f(1, p.footR), footL: f(-1, p.footL) }; };
/** where a pose holds something before its breast (m) */
const breast = (p: Pose3, dy = 0.24, dz = 0.27): V3 => [p.hips[0] / 2, p.hips[1] / 2 + dy, p.hips[2] / 2 + dz];
const gateMesh = (g: THREE.Group, geo: THREE.BufferGeometry, p: V3) => { const m = quiet(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }))); m.position.set(...p); g.add(m); g.userData.gate = m; return m; };
const DIAL = () => new THREE.CircleGeometry(0.134, 48);

// ---------- 0 · the storm ----------
/** the watch at the lens: the first frame of the film and its last */
const W0: V3 = [0.0, 0.84, -0.72], NEAR = 0.29, LENS = 52;
/** the lost ship: where a point of it (its own metres) is in the world */
const DECK_B = 2.62, HOLE: V3 = [4.22, 1.25, 2.16], XB = -5;
export const shipB = (t: number) => { const calm = 1 - win(t, 7.7, 8.0), age = Math.max(0, t - T.krak); return { x: XB - 0.9 * (T.krak - Math.min(t, T.krak)), y: SEA_Y - 0.1 + 0.16 * Math.sin(t * 1.5) * calm, z: -24, rz: 0.03 * Math.sin(t * 1.1) * calm + 0.045 * (1 - Math.exp(-age * 9) * Math.cos(age * 16)) * (age > 0 ? 1 : 0) }; };
const onB = (t: number, v: V3): V3 => { const s = shipB(t), c = Math.cos(s.rz), n = Math.sin(s.rz); return [s.x + v[0] * c - v[1] * n, s.y + v[0] * n + v[1] * c, s.z + v[2]]; };
const SEA0 = (t: number): Sea => { const u = (t - T.wave) / 0.8; return { storm: 1, oil: [0, 0, 0], big: [0.6, -5.6 + 6 * Math.min(u, 0.35), 1.7 * ease(2 - Math.abs(u)), 1.7] }; };
const B0 = (t: number, dx: number) => shipB(t).x + dx;
const badai: Shot = {
  len: len(0), set: "laut", look: (t) => mixLook(STORM, { ...STORM, fogD: [10, 150] }, win(t, 3.2, 4.4)), focus: [0, 0.8, -0.9], r: 6, swoop: true, enter: 0, gate: { at: [XB + HOLE[0], SEA_Y - 0.1 + HOLE[1] + 0.2, -24 + HOLE[2] + 0.05], face: [0, 0, 1], near: 0.35, fly: 1.2, from: 0.45 },
  hits: [{ t: T.wave + 0.55, px: 12 }, { t: T.krak, px: 34 }],
  cam: early([
    at(0, 0, add(W0, [0, 0, NEAR]), W0, LENS), at(0, 1.15, [0.42, 1.3, 1.35], [0.05, 0.98, -0.9], 58), at(0, 2.45, [0.62, 1.6, 2.1], [0.02, 1.08, -1.2], 60), by(0, 3.5, [-0.7, 2.9, -4.2], [-5.2, 1.4, -24], 58),
    at(0, 4.95, [B0(4.95, 3.4), 2.35, -17.4], [B0(4.95, 2.4), 1.0, -23.4], 55), at(0, 5.95, [B0(5.95, 1.2), 1.7, -19.5], [B0(5.95, 2.05), 0.95, -23.4], 54), at(0, 7.1, [0.1, 1.5, -11.2], [-0.05, -0.35, -22.5], 58), at(0, 8.75, [-0.5, -0.5, -17.6], [-0.6, -0.95, -22], 56),
  ]),
  actors: [
    { style: TUKANG, fix: (p, t) => grip(p, add(W0, [0.012 * Math.sin(t * 1.3) * win(t, 0.6, 1.2), 0.01 * Math.sin(t * 2.1) * win(t, 0.6, 1.2), 0])), script: { seed: 3, hits: [{ t: T.wave + 0.6, dir: [0.2, 1], k: 1.1 }], keys: [
      { t: 0, at: D(0, -1.02), turn: 0, ...HOLD, feet: { width: 0.34 }, lean: [0, 0.03], face: F("O", "gnash", [0, 0], -0.25, 0.12) }, { t: 1.35, lean: [0.12, 0.02], face: F("O", "gnash", [-0.6, 0], -0.25, 0.13) }, { t: T.wave + 0.55, lean: [-0.1, 0.16], hip: 1.0, face: F("line", "gnash", [0, 0], -0.2, 0.08), k: 1.6 }, { t: 2.75, lean: [0, 0], hip: 1.17, face: F("dot", "smirk", [0, 0.7], 0.05, 0.08) },
    ] } },
    ...[0, 1].map((i): Actor => ({ style: PELAUT[i], fix: (p, t) => stand(p, onB(t, [i ? 2.72 : 1.38, DECK_B, 0.75])), script: { seed: 11 + i, hits: [{ t: T.krak, dir: [1, 0.2], k: 1.8 }], keys: [
      { t: 0, at: [0, 0], turn: i ? -0.25 : 0.25, handR: i ? [0.42, 0.68, 0.5] : [0.3, 1.15, 0.35], handL: i ? [-0.3, 1.15, 0.35] : [-0.42, 0.68, 0.5], lean: [0, 0.08], face: F("dot", "wavy", [i ? -0.6 : 0.6, 0.6], -0.2, 0.08) }, { t: T.chart, handL: i ? [-0.25, 1.32, 0.35] : [-0.42, 0.68, 0.5], face: F("O", i ? "frown" : "wavy", [i ? -0.7 : 0.7, 0.4], i ? 0.2 : -0.25, 0.1) }, { t: 6.1, handR: i ? [0.42, 0.68, 0.5] : [0.72, 0.9, 0.3], face: F("lid", "o", [i ? 0.8 : -0.8, 0], -0.1, 0.12), k: 1.4 }, { t: 6.95, face: F("ring", "o", [0.9, 0], -0.3, 0.16), handR: [0.6, 1.2, 0.3], handL: [-0.6, 1.2, 0.3], k: 1.8 }, { t: T.krak + 0.03, face: F("ring", "gnash", [0, 0], -0.4, 0.15), handR: [0.72, 1.5, 0.2], handL: [-0.72, 1.5, 0.2], lean: [0.3, 0], k: 2 },
    ] } })),
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Laut, w = saku(3.2), far = new THREE.Group(), B = new THREE.Group().add(farShip({ L: 26, stripe: "#c98a3c", hull: "#4a2f28", furled: true, flag: "none" })), hole = breach(0.72, 4, "#ffd98a"), chart = peta(), bits = splinters({ n: 26, seed: 3 } as never), foam = splash({ at: [0.8, 0.85, -2.9], dir: [0.05, 1, 0.3], R: 1.0, n: 120, seed: 4, life: 1.0 }), foam2 = splash({ at: [0.75, SEA_Y + 0.5, -20.6], dir: [0.3, 1, 0.1], R: 1.15, n: 110, seed: 7, life: 1.0 }), dirt = dust([-0.3, -0.9, -21.4], 0.8, 7, { life: 0.7, color: "#f3e3cc", low: "#b98d68", seed: 5 });
    hole.position.set(HOLE[0], HOLE[1], HOLE[2]); B.add(hole); g.userData.gate = hole.userData.gate; bits.position.set(-0.6, -1.1, -21.7); bits.scale.setScalar(1.7);
    far.add(B, seaStack({ at: [9.2, SEA_Y - 2, -25.4], H: 12, R: 2.6, seed: 5, crown: 0, ledges: 0 }), seaStack({ at: [13.6, SEA_Y - 2, -28], H: 18, R: 3.4, seed: 8, crown: 0, ledges: 0 }), seaStack({ at: [0.98, SEA_Y - 1.6, -21.15], H: 3.35, R: 1.05, seed: 3, crown: 0, ledges: 0, top: 0.6 }), seaStack({ at: [3.3, SEA_Y - 1.6, -20.9], H: 5.6, R: 1.5, seed: 6, crown: 0, ledges: 0, top: 0.5 }), seaStack({ at: [-2.9, SEA_Y - 1.7, -20.2], H: 2.4, R: 0.9, seed: 8, crown: 0, ledges: 0, top: 0.5 }), seaStack({ at: [17.5, SEA_Y - 2, -22], H: 8, R: 2.4, seed: 9, crown: 0, ledges: 0 })); g.add(w, far, chart, bits, foam, foam2, dirt);
    return (t, p) => {
      const roll = 1 - win(t, 3.0, 3.7); u.play(t, SEA0(t), { roll, rain: 0.9 * (1 - 0.6 * win(t, 3.2, 4)), snow: 0 }); far.position.copy(u.out.position); far.rotation.copy(u.out.rotation);
      const s = shipB(t); B.position.set(s.x, s.y, s.z); B.rotation.z = s.rz; hole.visible = t >= T.krak - 0.02; bits.at(t - T.krak); foam.at(t - T.wave - 0.38); foam2.at(t - T.krak); dirt.at(t - T.krak + 0.02);
      const a = p[1], b = p[2], h1 = m2(a.handL), h2 = m2(b.handR), fly = Math.max(0, t - T.krak), c: V3 = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2 + 0.02, Math.max(h1[2], h2[2]) + 0.05]; const q = m2(add(a.hips, b.hips)), mid: V3 = [q[0] - 0.0, a.hips[1] / 2 + 0.34, a.hips[2] / 2 + 0.36];
      const loose = win(t, 6.95, 7.2); chart.position.set(mix(c[0], mid[0] + 1.2 * fly, loose), mix(c[1], mid[1] - 0.25 * loose + 1.6 * fly, loose), mix(c[2], mid[2], loose)); chart.rotation.set(-0.18 - 1.2 * loose, 0, PI * win(t, T.chart, T.chart + 0.4) + 1.4 * fly);
      const m = breast(p[0]); void m; const k = win(t, 0.6, 1.2); w.position.set(W0[0] + 0.012 * Math.sin(t * 1.3) * k, W0[1] + 0.01 * Math.sin(t * 2.1) * k, W0[2]); w.rotation.set(0, 0, 0.05 * Math.sin(t * 1.3) * k); w.set(10.15, tick(t));
      return [];
    };
  },
};

// ---------- 1 · the committee ----------
const CHAIR0: V3 = [0.42, 0.03, -0.82], HB: V3 = [1.36, 0, -0.42];
const chairAt = (t: number, e: Pose3, h: Pose3): { p: V3; tilt: number } => {
  const k = win(t, T.chair + 0.15, T.chair + 0.5), q = win(t, T.take, T.take + 0.3), a = m2(e.handL), b = m2(h.handR); // by its back: first the expert's hand, then the carpenter's
  const hand = mix3(a, b, q), p: V3 = [hand[0], hand[1] - 0.9, hand[2] + 0.1]; return { p: mix3(CHAIR0, p, k), tilt: 0.12 * k };
};
/** the telescope is pulled to and fro (m), and a point s (m) along its tube */
const tugAt = (t: number) => 0.26 * win(t, 12.2, 12.42) - 0.36 * win(t, 12.62, 12.82) + 0.3 * win(t, 13.0, 13.2) - 0.2 * win(t, 13.3, 13.6), tubeAt = (t: number, s: number): V3 => [SCOPE[0] + tugAt(t) + 0.814 * s, 1.44 + 0.407 * s, SCOPE[2] - 0.414 * s];
const komite: Shot = {
  len: len(1), set: "sidang", look: () => MALAM, focus: [0, 0.9, -1], r: 5, swoop: true, enter: 0.4, gate: { at: [PAINT[0], PAINT[1], PAINT[2] + 0.03], face: [0, 0, 1], near: 0.62, fly: 1.2, from: 0.35 }, hits: [{ t: T.door + 0.1, px: 9 }],
  cam: early([
    at(1, 9.1, [0.1, 1.85, 1.6], [0, 1.12, -1.9], 58), at(1, 10.0, [0.12, 1.5, 0.75], [0, 1.08, -2.0], 58), at(1, 11.45, [-1.95, 1.5, 1.3], [-2.28, 1.22, -1.6], 57), at(1, 13.9, [1.4, 1.45, 0.6], [2.72, 1.05, -2.8], 58), at(1, 15.8, [1.18, 1.18, 1.05], [1.34, 0.98, -0.5], 54), at(1, 16.65, [0.44, 1.5, 3.1], [0.42, 1.04, -0.9], 60), at(1, 20.35, [1.3, 1.36, 1.0], [1.33, 1.16, -0.45], 52),
  ]),
  actors: [
    { style: AHLI[0], fix: (p, t) => shake(p, t + START[1], win(t + START[1], T.laugh, T.laugh + 0.2) * (1 - win(t + START[1], 19.9, 20.3))), script: { seed: 5, keys: on(1, [
      { t: 9.1, at: D(0.78, -2.62), turn: -0.2, ...BELLY, lean: [-0.08, 0.14], face: F("shine", "grin", [-0.6, 0.6], 0, 0.1) }, { t: 10.2, handR: [0.72, 0.72, 0.42], face: F("shine", "o", [-0.6, 0.7], -0.1, 0.13) }, { t: 11.2, ...REST, lean: [0, 0], face: F("lid", "smirk", [-0.7, 0], 0.1, 0.06) }, { t: T.door + 0.15, turn: 0.4, face: F("O", "line", [0.9, 0], 0, 0.13), k: 1.5 }, { t: 15.8, ...HIPS, turn: 0.2, face: F("lid", "frown", [0.8, 0.2], 0.15, 0.04) }, { t: T.laugh, turn: 0, handR: [0.35, 0.42, 0.55], handL: [-0.35, 0.42, 0.55], lean: [0, 0.12], face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.7 }, { t: T.home, handL: [-0.9, 0.95, 0.42], lean: [0.05, 0], face: F("arc", "laugh", [0.6, 0], 0, 0.11), k: 1.5 }, { t: 19.0, handL: [-0.35, 0.42, 0.55], face: F("arc", "teeth", [0, 0], 0, 0.12) },
    ]) } },
    { style: AHLI[1], fix: (p0, t0) => { const t = t0 + START[1], k = win(t, 11.75, 12.0) * (1 - win(t, 13.35, 13.55)), p = { ...p0, handR: mix3(p0.handR, d2(add(tubeAt(t, 0.32), [0, 0, 0.09])), k) }; return shake(p, t, win(t, T.laugh, T.laugh + 0.2) * (1 - win(t, T.home - 0.1, T.home))); }, script: { seed: 6, keys: on(1, [
      { t: 9.1, at: D(-0.82, -2.62), turn: 0.2, ...BELLY, lean: [0.08, 0.14], face: F("shine", "grin", [0.6, 0.6], 0, 0.1) }, { t: 10.2, at: D(-1.8, -2.5), stepT: 0.18, turn: -0.4, ...REST, lean: [0, 0], face: F("dot", "grin", [-0.8, 0], 0.1, 0.06) }, { t: T.scope, at: D(-1.62, -1.5), stepT: 0.18, turn: -0.4, face: F("dot", "gnash", [-0.8, -0.2], 0.25, 0.04) }, { t: 12.15, lean: [0.14, 0.04], face: F("dot", "gnash", [-0.8, 0.1], 0.3, 0.03), k: 1.6 }, { t: 12.6, lean: [-0.14, 0.06], k: 1.6 }, { t: 12.98, lean: [0.16, 0.04], k: 1.6 },
      { t: T.door + 0.15, ...REST, turn: 0.8, lean: [0, 0], at: D(-1.62, -0.98), stepT: 0.2, face: F("ring", "o", [0.9, 0], 0, 0.14), k: 1.6 },
      { t: 14.9, at: D(0.06, -0.76), stepT: 0.22, turn: 0.5, face: F("lid", "line", [0.8, 0.2], 0.1, 0.05) }, { t: T.laugh, handR: [0.15, 0.4, 0.45], handL: [-0.75, 0.85, 0.4], lean: [-0.05, -0.12], turn: 0.2, face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.7 }, { t: T.home, handL: [-0.85, 1.15, 0.35], handR: [0.4, 0.3, 0.2], lean: [0, 0.05], turn: 0.4, face: F("lid", "laugh", [0.7, 0], 0.15, 0.08), k: 1.5 }, { t: T.chair - 0.25, handR: [0.4, 0.3, 0.2], handLAt: d2([CHAIR0[0], 0.93, CHAIR0[2] - 0.1]), lean: [-0.05, 0.08], face: F("lid", "grin", [0.5, 0.4], 0.1, 0.08), k: 1.5 }, { t: T.chair + 0.15, handLAt: d2([1.06, 1.05, -0.5]), lean: [-0.12, 0.05], face: F("arc", "laugh", [0.4, 0], 0, 0.12), k: 1.2 }, { t: T.take + 0.32, ...HIPS, lean: [0, -0.08], face: F("lid", "grin", [0.6, 0], 0, 0.1), k: 1.4 },
    ]) } },
    { style: AHLI[2], fix: (p0, t0) => { const t = t0 + START[1], k = 1 - win(t, 13.4, 13.6), p = { ...p0, handL: mix3(p0.handL, d2(add(tubeAt(t, -0.28), [0, -0.05, 0.08])), k) }; return shake(p, t, win(t, T.laugh + 0.1, T.laugh + 0.3) * (1 - win(t, 19.9, 20.3))); }, script: { seed: 7, keys: on(1, [
      { t: 9.1, at: D(-2.98, -1.62), hip: 0.94, turn: 0.4, handR: [0.35, 0.3, 0.3], lean: [0, 0.04], face: F("line", "smile", [0, 0], 0, 0.08) }, { t: 11.95, face: F("O", "gnash", [0.8, -0.1], 0.25, 0.05), k: 1.5 }, { t: 12.2, lean: [0.18, 0.05], k: 1.6 }, { t: 12.6, lean: [-0.16, 0.05], k: 1.6 }, { t: 13.0, lean: [0.14, 0.05], k: 1.6 }, { t: T.door + 0.2, hip: 1.17, ...REST, lean: [0, 0], turn: 0.9, face: F("ring", "o", [0.9, 0], 0, 0.14), k: 1.6 }, { t: 14.95, at: D(-0.66, -0.85), stepT: 0.22, turn: 0.5, face: F("lid", "line", [0.8, 0.2], 0.1, 0.05) }, { t: T.laugh + 0.1, ...BELLY, lean: [0.06, -0.14], turn: 0.1, face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.7 }, { t: 18.6, handL: [-0.8, 0.8, 0.4], face: F("arc", "teeth", [0.5, 0], 0, 0.12) },
    ]) } },
    { style: TUKANG, fix: (p, t) => { const s = t + START[1], q = win(s, T.take - 0.15, T.take + 0.1); return grip(p, breast(p), 1, q > 0.02 ? 2 : 0); }, script: { seed: 3, keys: on(1, [
      { t: 9.1, at: D(3.05, -4.35), turn: 0, ...HOLD, face: F("dot", "smile", [0, 0], 0, 0.09) }, { t: T.door + 0.15, at: D(2.72, -2.7), stepT: 0.21, turn: -0.2, face: F("dot", "smile", [-0.3, 0], 0, 0.1) }, { t: 14.45, at: D(HB[0], HB[2]), stepT: 0.2, turn: 0, face: F("dot", "smile", [-0.5, 0], 0, 0.1) }, { t: 15.75, lean: [0, 0.03], face: F("arc", "smile", [0, 0], 0, 0.1) }, { t: T.laugh + 0.2, turn: -0.3, face: F("O", "o", [-0.8, 0], -0.2, 0.12), k: 1.3 }, { t: T.home, lean: [-0.02, -0.08], face: F("dot", "frown", [-0.7, 0], -0.2, 0.08) }, { t: T.take - 0.2, handR: [0.5, 0.95, 0.38], face: F("dot", "frown", [-0.8, 0.5], -0.2, 0.08), k: 1.5 }, { t: 20.1, turn: 0, lean: [0, 0], handR: [0.52, 0.72, 0.35], face: F("lid", "line", [0, 0], 0.12, 0.03) }, { t: 20.7, face: F("lid", "smirk", [-0.4, -0.5], 0.05, 0.06) },
    ]) } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Sidang, w = saku(3), box = peti(), broken = thing("kursi_rusak", CHAIR0, 0, 1, 2.8), curls = spill(26, { from: [2.9, 1.0, -2.9], spread: 0.35, v: [1.0, 1.4], size: 0.03, color: "#f3cf94", floor: 0.03, seed: 5, time: 0.5 }), star = thing("lup", [0, 0, 0]); star.visible = false;
    box.position.set(TABLE[0], TABLE[1], TABLE[2]); box.open(1); g.add(w, box, broken, curls); gateMesh(g, new THREE.PlaneGeometry(1.46, 1.06), [PAINT[0], PAINT[1], PAINT[2] + 0.03]);
    return (t0, p) => {
      const t = t0 + START[1], o = win(t, T.door, T.door + 0.32); u.night.visible = true; u.day.visible = false; u.left.rotation.y = -1.95 * o; u.right.rotation.y = 1.95 * o; u.scope.position.x = SCOPE[0] + tugAt(t); u.scope.rotation.z = -0.25 * tugAt(t) + 0; u.fire.at(t, 1); curls.at(t - T.door - 0.15); 
      const c = breast(p[3]); w.position.set(...c); w.rotation.set(0, 0, -0.06 * (p[3].head?.tilt ?? 0)); w.set(8.4, tick(t)); const q = chairAt(t, p[1], p[3]); broken.position.set(...q.p); broken.rotation.z = q.tilt;
      return [{ pos: [4.3, 0.7, -0.6], color: "#ff9440", strength: 0.75 + 0.06 * w1(t * 3, 0), reach: 3.2 }, { pos: [0.2, 2.5, 0.2], color: "#ffca7a", strength: 0.5, reach: 5.5 }, { pos: [0, 1.4, -1.5], color: "#ffd25a", strength: 0.45, reach: 1.7 }];
    };
  },
};

// ---------- 2 · the voyage ----------
/** the watch in its box, and the way its dial looks */
const LIE = 1.03, W2: V3 = [STAND[0], STAND[1] + 0.21, STAND[2] + 0.045], N2: V3 = [0, Math.sin(LIE), Math.cos(LIE)], out2 = (d: number): V3 => add(W2, [N2[0] * d, N2[1] * d, N2[2] * d]);
const MAN2: V3 = [-0.42, 0, -1.02], CAP2: V3 = [1.5, 0, -1.2], ISLE: V3 = [6, SEA_Y, -64];
const weather = (t: number) => ({ storm: win(t, 22.8, 23.3) * (1 - win(t, 24.3, 24.6)), hot: win(t, 24.35, 24.65) * (1 - win(t, 25.3, 25.55)), cold: win(t, 25.3, 25.6) * (1 - win(t, 27.0, 28.1)), grey: win(t, 27.0, 28.1) * (1 - win(t, 33.4, 34.3)) });
const SEA2 = (t: number): Sea => { const u = (t - T.crash) / 0.7, w = weather(t); return { storm: 0.22 + 0.78 * w.storm, oil: [0, 0, 0], big: [0.6, -5.4 + 6 * Math.min(u, 0.35), 1.9 * ease(2 - Math.abs(u)), 1.7] }; };
const layar: Shot = {
  len: len(2), set: "laut", look: (t0) => { const t = t0 + START[2], w = weather(t); let l = PAGI; l = mixLook(l, STORM, w.storm); l = mixLook(l, PANAS, w.hot); l = mixLook(l, DINGIN, w.cold); return mixLook(l, KABUT, w.grey); }, focus: [0.6, 0.8, -0.9], r: 6, swoop: true, enter: 0.3, gate: { at: out2(0.025), face: N2, near: 0.18, fly: 1.7, from: 0.7 },
  hits: [{ t: T.crash + 0.5 - START[2], px: 26 }],
  cam: early([
    at(2, 21.4, [1.9, 2.15, 2.4], [0.4, 1.02, -1.2], 60), at(2, 22.55, [0.95, 1.55, 1.25], [0.25, 0.92, -0.95], 57), at(2, 23.95, [-0.35, 1.42, 1.6], [0.25, 0.94, -1.0], 60), at(2, 25.05, [1.3, 1.45, 0.95], [0.08, 0.96, -0.95], 57), at(2, 26.5, add(out2(0.7), [0, 0, 0.02]), add(W2, [0, 0.02, 0]), 50), at(2, 28.75, [0.95, 1.72, 2.1], [1.12, 1.18, -1.5], 58), at(2, 30.95, [0.5, 1.5, 2.8], [0.52, 1.02, -1.05], 60), at(2, 31.7, [0.7, 2.9, 5.9], [0.72, 1.5, -3], 60), at(2, 32.65, [0.0, 1.42, 1.05], [-0.06, 0.96, -0.95], 57), at(2, 33.75, [0.4, 2.05, 3.3], [1.35, 1.75, -12], 60), 
  ]),
  actors: [
    { style: TUKANG, fix: (p, t0) => { const t = t0 + START[2], k = 1 - win(t, T.box + 0.45, T.box + 0.75), c = inBox(t, breast(p)); return shiver(grip(p, c, k), t, win(t, T.cold + 0.1, T.cold + 0.3) * (1 - win(t, 27.9, 28.3))); }, script: { seed: 3, hits: [{ t: T.crash + 0.5 - START[2], dir: [0.3, 1], k: 1.1 }], keys: on(2, [
      { t: 21.4, at: D(MAN2[0], MAN2[2]), turn: 0.3, ...HOLD, face: F("dot", "smile", [0.6, 0.4], 0, 0.09) }, { t: 21.7, at: D(-0.02, -1.0), stepT: 0.22 }, { t: T.box, turn: 0.75, lean: [-0.1, 0.16], face: F("dot", "smile", [0.7, 0.7], 0, 0.08) }, { t: 23.05, at: D(MAN2[0], MAN2[2]), stepT: 0.2, ...REST, lean: [0, 0], turn: 0.3, face: F("O", "o", [0.4, -0.7], -0.2, 0.13) }, { t: T.crash + 0.1, handLAt: d2([0.36, 0.78, -0.72]), handRAt: d2([0.32, 0.6, -0.68]), lean: [-0.22, 0.2], hip: 0.98, turn: 0.5, face: F("line", "gnash", [0, 0], -0.2, 0.08), k: 1.7 },
      { t: T.hot, handLAt: null, handRAt: null, hip: 1.17, turn: 0.1, lean: [0.06, -0.06], handR: [0.18, 1.32, 0.42], handL: [-0.55, 0.32, 0.3], face: F("lid", "wavy", [0.2, 0.3], -0.25, 0.08, { sweat: 0.9 } as never), k: 1.6 }, { t: 25.05, handR: [0.34, 1.28, 0.42], face: F("line", "o", [0, 0], -0.25, 0.08, { sweat: 0.9 } as never) }, { t: T.cold, handR: [-0.12, 0.62, 0.45], handL: [0.12, 0.52, 0.48], lean: [0, 0.08], face: F("O", "gnash", [0.5, 0.3], -0.25, 0.12), k: 1.7 }, { t: 27.1, face: F("dot", "gnash", [0.7, 0.6], -0.15, 0.1) }, { t: 28.2, ...REST, lean: [0, 0], turn: 0.4, face: F("lid", "smile", [0.7, 0.5], 0, 0.08) }, { t: T.point + 0.15, turn: 0.8, face: F("dot", "line", [0.9, -0.2], 0, 0.1) },
      { t: T.shout + 0.1, lean: [0.12, -0.1], turn: 0.3, handR: [0.4, 0.8, 0.42], handL: [-0.4, 0.8, 0.42], face: F("O", "wavy", [0.9, 0], -0.3, 0.13), k: 1.6 }, { t: 31.4, ...REST, lean: [0, 0], face: F("lid", "line", [0.9, -0.1], -0.1, 0.08) }, { t: T.glance, turn: 0.6, lean: [-0.12, 0.12], handL: [-0.62, 0.55, 0.42], face: F("dot", "smirk", [0.8, 0.8], 0, 0.08), k: 1.3 }, { t: 33.25, lean: [0, 0], turn: 0.2, handL: [-0.72, 1.25, 0.2], face: F("lid", "smirk", [0.4, -0.3], 0.05, 0.1), k: 1.4 }, { t: 34.7, ...HIPS, turn: 0.1, face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: 35.45, handL: [-0.75, 0.62, 0.45], face: F("lid", "grin", [0.7, 0.6], 0, 0.1) },
    ]) } },
    { style: KAPTEN, fix: (p, t0) => { const t = t0 + START[2]; return shiver(p, t, win(t, T.cold + 0.1, T.cold + 0.3) * (1 - win(t, 28.2, 28.5))); }, script: { seed: 9, hits: [{ t: T.crash + 0.52 - START[2], dir: [-0.2, 1], k: 1.0 }], keys: on(2, [
      { t: 21.4, at: D(CAP2[0], CAP2[2]), turn: -0.35, ...HIPS, face: F("lid", "frown", [-0.7, 0.3], 0.15, 0.04) }, { t: T.crash, handR: [0.6, 1.2, 0.3], handL: [-0.6, 1.2, 0.3], elbowR: [1, -0.1, -0.5], elbowL: [-1, -0.1, -0.5], lean: [0, 0.1], face: F("ring", "gnash", [0, 0], -0.3, 0.13), k: 1.6 }, { t: T.hot, handR: [0.3, 0.42, 0.35], handL: [-0.72, 0.9, 0.42], lean: [-0.05, -0.08], face: F("lid", "o", [0, 0.3], -0.2, 0.08, { sweat: 0.9 } as never), k: 1.5 }, { t: 25.0, handL: [-0.5, 1.1, 0.42] }, { t: T.cold, ...CROSS, lean: [0, 0.08], face: F("line", "gnash", [0, 0], -0.2, 0.1), k: 1.7 }, { t: 27.35, face: F("lid", "gnash", [-0.8, 0.4], 0.2, 0.04) },
      { t: T.point - 0.2, handR: [0.72, 1.42, -0.12], elbowR: [0.6, -0.6, 0], handL: [-0.52, 0.42, 0.05], turn: 0.2, lean: [0, 0], face: F("dot", "frown", [-0.7, -0.3], 0.38, 0.02), k: 1.4 }, { t: T.shout - 0.1, turn: -0.75, handR: [0.55, 0.95, 0.5], elbowR: [1, -0.1, -0.5], handL: [-0.55, 0.5, 0.2], lean: [0.12, 0.16], face: F("O", "teeth", [-0.7, 0], 0.35, 0.05), k: 1.7 }, { t: 30.8, handR: [0.62, 1.15, 0.42], face: F("dot", "gnash", [-0.8, 0], 0.35, 0.03), k: 1.4 }, { t: 31.7, ...CROSS, turn: -0.4, lean: [0, 0], face: F("lid", "frown", [-0.8, 0], 0.25, 0.03) }, { t: T.land, turn: -0.2, handR: [0.55, 1.15, 0.35], handL: [-0.55, 1.15, 0.35], lean: [0, -0.12], face: F("ring", "o", [0.4, -0.3], -0.35, 0.18), k: 1.9 }, { t: 34.75, turn: -0.4, handR: [0.3, 1.2, 0.4], handL: [-0.4, 0.4, 0.2], lean: [0.06, 0.06], face: F("ring", "o", [-0.8, 0.6], -0.3, 0.17), k: 1.4 },
    ]) } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Laut, w = saku(3), box = thing("kotak", STAND, 0.0, 1, 2.8), foam = splash({ at: [0.7, 0.85, -2.9], dir: [0, 1, 0.42], R: 1.05, n: 130, seed: 6, life: 1.0 }), land = new THREE.Group(), tx = paint("sand"), veil = Array.from({ length: 26 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: "#f6f7f2", low: "#cdd6da" }); g.add(m); return { m, x: -46 + 4.4 * i + 5 * Math.sin(i * 7), y: SEA_Y + 3 + 6 * ((i * 5) % 4) / 3, z: -46 - 4 * ((i * 3) % 3), s: 21 + 7 * Math.sin(i * 3) }; }), breath = [0, 1].map((i) => fume([0, 0, 0], [0.16, 0.1, 0.25], 0.08, 4, { top: "#ffffff", low: "#c9d8f0", rate: 0.9, seed: 7 + i })), cap = mesh(new THREE.SphereGeometry(0.2, 20, 10, 0, 7, 0, 1.2), toon({ color: "#ffffff", glow: 0.2 })), sweep = puff({ seed: 2, top: "#ffe9a8", low: "#ffd070" });
    land.add(island({ shore: (a) => 17 + 2.5 * Math.sin(a * 3) + 1.5 * Math.sin(a * 5 + 1), sea: -2.2, tex: tx.map, size: 4 }), jungle({ at: [0, -0.7, -3], w: 24, h: 9, d: 9, n: 900, seed: 4 }), jungle({ at: [7, -0.7, -6], w: 14, h: 13, d: 8, n: 600, seed: 8 }), ...[[-9, 6, 6], [-6.5, 8, 7], [8.5, 7, 6.5], [11, 5, 5.5], [3, 10, 6]].map(([x, z, h], i) => palm({ at: [x, -0.2, z], h, lean: 0.15 * (i % 2 ? 1 : -1), seed: i + 2 }))); land.position.set(ISLE[0], SEA_Y + 1.5, ISLE[2]); land.scale.setScalar(1.15);
    void sweep; g.add(w, box, foam, land, ...breath, cap); gateMesh(g, DIAL(), out2(0.03)).lookAt(...add(out2(0.03), N2));
    return (t0, p) => {
      const t = t0 + START[2], q = weather(t); u.play(t, SEA2(t), { roll: 0.35 + 0.8 * q.storm - 0.2 * q.grey, rain: q.storm, snow: q.cold }); foam.at(t - T.crash - 0.3);
      const k = win(t, T.box, T.box + 0.45); w.position.set(...inBox(t, breast(p[0]))); w.rotation.set(-LIE * k, 0, 0); w.set(3 + 4 * win(t, 23, 28) + 5 * win(t, 28, 33), tick(t));
      const bank = win(t, 27.2, 28.2), off = win(t, 32.7, 34.4); const come = 1 - win(t, 30.6, 32.4); land.visible = t > 32.4; veil.forEach(({ m, x, y, z, s }, i) => { const side = x < 6 ? -1 : 1; m.visible = bank > 0 && off < 1; m.position.set(x * (1 + 1.4 * come) + side * 26 * off + 1.5 * w1(i, t * 0.3), y - 3 * off - 1.5 * come, z - 70 * come); m.scale.set(s * (1.3 + 1.2 * come), s, 1); (m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.97 * bank * (1 - off); });
      p.slice(0, 2).forEach((o, i) => { breath[i].position.set(o.hips[0] / 2 + 0.06, o.hips[1] / 2 + 0.58, o.hips[2] / 2 + 0.34); breath[i].at(t, 0.8 * q.cold, t - T.cold); });
      cap.visible = q.cold > 0.05; cap.position.set(STAND[0], STAND[1] + 0.545, STAND[2] - 0.225); cap.scale.set(1.15 * q.cold, 0.32 * q.cold, 0.22 * q.cold);
      return [];
    };
  },
};
function inBox(t: number, from: V3): V3 { const k = win(t, T.box, T.box + 0.45), a = mix3(from, W2, k); return [a[0], a[1] + 0.14 * Math.sin(PI * k), a[2]]; }

// ---------- 3 · inside the watch ----------
const MAN3: V3 = [-0.62, 0, 1.75], CAP3: V3 = [0.68, 0, 1.6], W3: V3 = [MAN3[0] + 0.02, 0.84, MAN3[2] + 0.3];
/** how far the earth has turned: at -45 degrees the house stands under the sun, at 0 the ship */
export const spinAt = (t: number) => -PI / 4 + (PI / 4) * win(t, ...(T.noon as [number, number])) + 2 * PI * win(t, ...(T.day as [number, number]));
/** the hour at home */
export const homeHour = (t: number) => 12 + ((spinAt(t) + PI / 4) / (2 * PI)) * 24;
const bumi: Shot = {
  len: len(3), set: "dalam", look: () => DALAM, focus: [0, 4, -0.5], r: 9, swoop: true, enter: 0.5, gate: { at: add(W3, [0, 0, 0.026]), face: [0, 0, 1], near: 0.13, fly: 1.2, from: 0.5 },
  cam: early([
    at(3, 36.6, [0, 2.3, 8.2], [0, 2.7, 0.4], 60), at(3, 37.45, [-0.35, 1.5, 4.4], [-0.42, 1.12, 1.7], 56), at(3, 38.0, [0.75, 6.9, 5.2], [0.72, 6.65, -1], 56), at(3, 40.4, [0.1, 7.7, 6.6], [0, 7.95, -1.2], 58), at(3, 42.4, [0.05, 7.9, 2.35], [0, 7.62, -1.1], 54), at(3, 44.15, [HOME[0] - 0.1, HOME[1] + 0.05, 2.3], [HOME[0], HOME[1], HOME[2]], 52), at(3, 45.42, [-1.2, 6.75, 3.5], [-1.7, 6.35, -1.1], 54), at(3, 46.9, [0, 4.6, 10.3], [0, 4.7, -1.2], 60), at(3, 49.95, [0.12, 6.2, 7.2], [0.08, 6.0, -1], 60), at(3, 52.3, [0.0, 1.5, 5.2], [0.12, 1.12, 1.65], 57),
  ]),
  actors: [
    { style: TUKANG, fix: (p) => grip(p, W3, 1, 2), script: { seed: 3, keys: on(3, [
      { t: 36.6, at: D(MAN3[0], MAN3[2]), turn: 0, ...HOLD, face: F("arc", "smile", [0, 0], 0, 0.1) }, { t: 36.9, handR: [0.82, 1.2, 0.35], face: F("arc", "grin", [0, 0], 0, 0.11), k: 1.5 }, { t: 37.6, handR: [0.7, 1.55, 0.2], face: F("dot", "smile", [0.2, -0.9], 0, 0.11) }, { t: 46.5, handR: [0.9, 1.3, 0.3], face: F("dot", "grin", [0.2, -0.9], 0, 0.12) }, { t: 47.4, handR: [0.6, 1.6, 0.2] }, { t: 48.2, handR: [0.95, 1.1, 0.3] }, { t: 51.9, handR: [0.34, 0.6, 0.5], face: F("arc", "grin", [0, 0], 0, 0.11), k: 1.4 },
    ]) } },
    { style: KAPTEN, script: { seed: 9, keys: on(3, [
      { t: 36.6, at: D(CAP3[0], CAP3[2]), turn: -0.2, handR: [0.12, 1.05, 0.45], handL: [-0.4, 0.3, 0.2], face: F("O", "wavy", [-0.6, 0.2], -0.2, 0.12) }, { t: 38, face: F("O", "o", [-0.1, -0.9], -0.2, 0.14) }, { t: 46.5, handR: [0.5, 0.4, 0.3], lean: [0, -0.1], face: F("ring", "o", [0, -0.8], -0.3, 0.16) }, { t: 51.75, handR: [0.5, 1.35, 0.25], handL: [-0.5, 1.35, 0.25], face: F("shine", "o", [0, 0], -0.2, 0.17), lean: [0, -0.05], k: 1.7 }, { t: 52.5, face: F("arc", "teeth", [0, 0], 0, 0.13) },
    ]) } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Dalam, w = saku(3), pop = flash({ R: 0.5, color: "#ffe08a" }), smoke = fume([0, 0, 0], [0.05, 0.5, 0], 0.13, 7, { top: "#ffffff", low: "#d9cbe4", rate: 0.5, seed: 3 }); g.add(w, pop, smoke); w.position.set(...W3); gateMesh(g, DIAL(), add(W3, [0, 0, 0.032])); pop.position.set(-0.7, 6.0, 1.0);
    return (t0) => {
      const t = t0 + START[3], a = spinAt(t), h = homeHour(t), k = win(t, T.slice, T.slice + 0.4), ka = win(t, T.arc, T.arc + 0.3); u.spin.rotation.z = a; u.watch.set(h, tick(t)); w.set(h, tick(t)); u.house.set(h); u.boat.set(h - 3); u.house.rotation.z = -PI / 4 - a; u.boat.rotation.z = -a;
      u.boatBody.rotation.z = 0.05 * Math.sin(t * 2.2); u.boatBody.position.y = 0.03 * Math.sin(t * 2.9); u.watch.rotation.z = 0.04 * Math.sin(t * 1.4); u.cogs.forEach(({ m, v }) => (m.rotation.z = v * t * (1 + 0 * v))); u.sun.children[1].rotation.z = 0.25 * t; u.sun.scale.setScalar(1 + 0.05 * Math.sin(t * 5) + 0.12 * bump(t, 40.9, 0.5));
      u.slice.visible = k > 0; { const q = Math.max(0.01, k + 0.05 * bump(t, T.slice + 0.35, 0.3)); u.slice.scale.set(q, q, 1.01); } u.lines.visible = t > T.lines; u.lines.scale.setScalar(0.96 + 0.04 * win(t, T.lines, T.lines + 0.3)); u.arc.visible = ka > 0; u.arc.scale.setScalar(0.72 + 0.28 * ka); pop.at(t - T.slice);
      const q = Math.PI / 4 + a, r = 3.55, z = EARTH[2] - 0.1; smoke.position.set(EARTH[0] - Math.sin(q) * r + 0.33 * Math.cos(q), EARTH[1] + Math.cos(q) * r + 0.33 * Math.sin(q), z); smoke.at(t, 0.85 * (1 - win(t, 49.2, 49.5)));
      return [{ pos: [0, 8.2, 0.4], color: "#ffd070", strength: 0.55, reach: 5 }];
    };
  },
};

// ---------- 4 · five seconds ----------
const W4: V3 = [-0.36, TABLE[1] + 0.2, TABLE[2] + 0.36], MAN4: V3 = [1.62, 0, -0.75], CAP4: V3 = [-1.62, 0, -0.95];
const lup = (t: number, p: Pose3): V3 => { const h = m2(p.handL); return [h[0] + 0.02, h[1] + 0.2, h[2] + 0.03 + 0 * t]; };
const beruntung: Shot = {
  len: len(4), set: "sidang", look: () => SIANG, focus: [0, 0.9, -1.2], r: 5, swoop: true, enter: 0.1, gate: { at: [DOOR, 1.3, -3.52], face: [0, 0, 1], near: 0.6, fly: 1.2, from: 0.55 },
  cam: early([
    at(4, 53.5, add(W4, [0.05, 0.12, 0.85]), add(W4, [0.05, 0.02, 0]), 54), at(4, 54.5, [0.1, 1.85, 0.95], [0.1, 1.12, -1.95], 58), at(4, 56.75, [0.24, 1.72, 0.5], [0.3, 1.2, -2.5], 57),
  ]),
  actors: [
    { style: AHLI[0], script: { seed: 5, keys: on(4, [{ t: 53.5, at: D(-0.92, -2.5), turn: 0.35, handR: [0.35, 0.42, 0.55], handL: [-0.62, 0.72, 0.72], lean: [-0.16, 0.16], face: F("O", "o", [0.6, 0.6], -0.1, 0.1) }, { t: 54.9, face: F("ring", "o", [0.6, 0.6], -0.3, 0.16), k: 1.5 }, { t: T.sour, ...CROSS, lean: [0, 0], turn: 0, face: F("lid", "frown", [0.2, 0], 0.25, 0.03), k: 1.5 }, { t: T.luck, handR: [0.72, 1.0, 0.42], head: { tilt: 0.08 }, face: F("lid", "laugh", [0.6, 0], 0.15, 0.06), k: 1.4 }, { t: 58.1, ...CROSS, head: { tilt: 0 }, face: F("line", "frown", [0, 0], 0.15, 0.05) }]) } },
    { style: AHLI[1], script: { seed: 6, keys: on(4, [{ t: 53.5, at: D(0.18, -2.62), turn: 0, ...BELLY, lean: [0, 0.16], face: F("O", "line", [0, 0.8], 0, 0.1) }, { t: 55.0, handR: [0.3, 1.05, 0.42], face: F("ring", "wavy", [0.1, 0.8], -0.3, 0.16), k: 1.5 }, { t: T.sour + 0.1, ...CROSS, lean: [0, 0], face: F("lid", "frown", [0.4, 0], 0.3, 0.03), k: 1.5 }, { t: T.luck + 0.1, face: F("lid", "smirk", [0.7, 0], 0.2, 0.04) }]) } },
    { style: AHLI[2], script: { seed: 7, keys: on(4, [{ t: 53.5, at: D(0.92, -2.5), turn: -0.2, ...REST, lean: [0.05, 0.12], face: F("dot", "line", [-0.6, 0.7], 0, 0.08) }, { t: 55.05, handR: [0.55, 1.1, 0.3], handL: [-0.55, 1.1, 0.3], face: F("ring", "o", [-0.6, 0.6], -0.3, 0.16), k: 1.5 }, { t: T.sour + 0.2, ...CROSS, lean: [0, -0.04], face: F("line", "frown", [0, 0], 0.25, 0.04), k: 1.5 }, { t: T.luck + 0.1, handL: [-0.75, 0.9, 0.4], face: F("lid", "frown", [0.7, 0], 0.25, 0.04) }]) } },
    { style: TUKANG, script: { seed: 3, keys: on(4, [{ t: 53.5, at: D(1.7, -1.9), turn: -0.4, ...REST, face: F("dot", "smile", [-0.7, 0], 0, 0.1) }, { t: 55.1, ...HIPS, face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: T.luck + 0.15, ...REST, lean: [0, 0.1], face: F("O", "frown", [-0.7, 0], -0.25, 0.1), k: 1.4 }, { t: 58.0, turn: 0.3, handL: [-0.62, 1.15, 0.3], handR: [0.4, 0.42, 0.2], lean: [0, 0], face: F("dot", "gnash", [0.6, -0.3], 0.3, 0.03), k: 1.6 }, { t: 58.35, at: D(1.95, -2.25), stepT: 0.17, turn: 0.5, face: F("dot", "gnash", [0.4, 0], 0.3, 0.03) }]) } },
    { style: KAPTEN, script: { seed: 9, keys: on(4, [{ t: 53.5, at: D(CAP4[0], CAP4[2]), turn: 0.4, handR: [0.4, 0.3, 0.2], handL: [-0.72, 0.85, 0.42], face: F("arc", "teeth", [0, 0], 0, 0.11) }, { t: 55.4, ...HIPS, face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: T.luck + 0.2, face: F("O", "o", [0.7, 0], -0.2, 0.13) }]) } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Sidang, w = saku(3), card = thing("tik", [0.3, TABLE[1], TABLE[2] + 0.3], -0.22, 1, 2.8), glass = thing("lup", [0, 0, 0], 0, 1, 2.8), box = peti(), box2 = thing("kotak", [W4[0], TABLE[1] - 0.02, TABLE[2] + 0.02], 0, 1, 2.6);
    box.position.set(1.22, TABLE[1], TABLE[2] - 0.1); box.scale.setScalar(0.9); box.rotation.y = -0.2; box2.scale.setScalar(0.9); g.add(w, card, glass, box, box2); gateMesh(g, new THREE.PlaneGeometry(1.38, 2.44), [DOOR, 1.23, -3.52]);
    return (t0, p) => {
      const t = t0 + START[4], o = win(t, T.open, T.open + 0.35); u.night.visible = false; u.day.visible = true; u.left.rotation.y = -1.95 * o; u.right.rotation.y = 1.95 * o; u.fire.at(t, 0.8);
      w.position.set(...W4); w.rotation.set(-0.16, 0, 0); w.set(10.2, tick(t) + 5); const q = lup(t, p[0]); glass.position.set(...q); glass.rotation.set(-0.1, 0.1, -0.35); glass.visible = t < T.sour + 0.1; if (t > T.sour - 0.1) { const d = win(t, T.sour - 0.1, T.sour + 0.1); glass.position.set(mix(q[0], -1.0, d), mix(q[1], TABLE[1] + 0.03, d), mix(q[2], TABLE[2] + 0.3, d)); glass.rotation.x = mix(-0.1, -PI / 2, d); glass.visible = true; } box.open(0);
      return [{ pos: [4.3, 0.7, -0.6], color: "#ff9440", strength: 0.45, reach: 2.6 }];
    };
  },
};

// ---------- 5 · the king ----------
const KING: V3 = [0.22, DAIS, -2.95], MAN5: V3 = [-0.78, 0, -1.7], PAY: V3 = [0.72, 0, -1.0];
const earAt = (t: number, p: Pose3): V3 => { const k = win(t, T.ear, T.ear + 0.35) * (1 - win(t, T.grin, T.grin + 0.3)), c = breast(p); return [mix(c[0], p.hips[0] / 2 + 0.36, k), mix(c[1], p.hips[1] / 2 + 0.74, k), mix(c[2], p.hips[2] / 2 + 0.16, k)]; };
const raja: Shot = {
  len: len(5), set: "istana", look: () => ISTANA, focus: [0, 1, -2], r: 6, swoop: true, enter: 0.4, gate: { at: [PAY[0], 0.44, PAY[2]], face: [0, 0.8, 0.6], near: 0.3, fly: 1.2, from: 0.5 }, hits: [{ t: T.lid - START[5], px: 8 }],
  cam: early([
    at(5, 59.3, [-0.1, 2.3, 4.0], [0, 1.6, -2.6], 60), at(5, 60.15, [-0.25, 1.65, 0.75], [-0.25, 1.28, -2.4], 57), at(5, 61.2, [0.35, 1.72, -0.9], [0.3, 1.5, -2.95], 53), at(5, 62.75, [0.5, 1.85, 1.75], [0.55, 0.92, -1.6], 60),
  ]),
  actors: [
    { style: RAJA, fix: (p, t0) => { const t = t0 + START[5], q = move(p, [0, DAIS * 2, 0]), c = earAt(t, q), k = 1, e = win(t, T.ear, T.ear + 0.3) * (1 - win(t, T.grin, T.grin + 0.3)), a = grip(q, c, k); return { ...a, handR: mix3(a.handR, q.handR, e) }; }, script: { seed: 4, keys: on(5, [{ t: 59.3, at: D(KING[0], KING[2]), turn: -0.2, ...HOLD, elbowR: [1, -0.1, -0.5], elbowL: [-1, -0.1, -0.5], face: F("lid", "line", [-0.6, 0.4], 0.1, 0.06) }, { t: 60.25, ...HOLD, elbowR: [1, -0.1, -0.5], elbowL: [-1, -0.1, -0.5], face: F("O", "o", [0, 0.7], -0.1, 0.12), k: 1.4 }, { t: T.ear, head: { tilt: -0.16 }, lean: [-0.05, 0], handR: [0.42, 0.35, 0.3], face: F("line", "line", [0, 0], 0, 0.1) }, { t: 61.55, face: F("lid", "o", [0.8, -0.4], -0.1, 0.13) }, { t: T.grin, handR: [0.3, 0.62, 0.5], head: { tilt: 0 }, lean: [0, 0], face: F("shine", "grin", [0, 0], 0, 0.14), k: 1.6 }, { t: 62.9, face: F("arc", "teeth", [0, 0], 0, 0.13) }]) } },
    { style: TUKANG, script: { seed: 3, keys: on(5, [{ t: 59.3, at: D(MAN5[0] - 0.15, MAN5[2] + 0.75), turn: 0.4, ...REST, face: F("dot", "gnash", [0.6, -0.3], 0.2, 0.05) }, { t: 59.4, at: D(MAN5[0], MAN5[2]), stepT: 0.2, turn: 0.4, handL: [-0.88, 0.85, 0.35], handR: [0.4, 0.75, 0.42], face: F("dot", "gnash", [0.7, 0], 0.3, 0.04) }, { t: 60.1, handL: [-0.72, 0.9, 0.42], handR: [0.4, 0.3, 0.2], face: F("O", "o", [0.7, -0.4], -0.25, 0.12) }, { t: 60.8, ...REST, face: F("O", "wavy", [0.8, -0.3], -0.3, 0.12) }, { t: T.grin + 0.1, handR: [0.6, 1.3, 0.25], handL: [-0.6, 1.3, 0.25], face: F("shine", "grin", [0.6, -0.2], -0.1, 0.15), k: 1.7 }, { t: T.lid + 0.05, handR: [0.35, 1.05, 0.42], handL: [-0.35, 1.05, 0.42], face: F("shine", "teeth", [0.7, 0.6], -0.1, 0.16), k: 1.5 }]) } },
    ...[0, 1].map((i): Actor => ({ style: AHLI[i], script: { seed: 5 + i, keys: on(5, [{ t: 59.3, at: D(2.35 + 0.42 * i, -1.5 + 0.75 * i), turn: -0.4, ...CROSS, face: F("lid", "frown", [-0.7, 0], 0.25, 0.03) }, { t: T.ear, face: F("lid", "smirk", [-0.7, 0], 0.15, 0.05) }, { t: T.grin + 0.05, handR: [0.55, 1.05, 0.35], handL: [-0.55, 1.05, 0.35], face: F("ring", "gnash", [-0.5, 0], -0.3, 0.16), k: 1.7 }, { t: T.pay, at: D(1.4 + 0.24 * i, -1.3 + 0.62 * i), stepT: 0.2, turn: -1.1, handR: [0.3, 0.05, 0.62], handL: [-0.3, 0.05, 0.62], hip: 0.95, lean: [0, 0.22], face: F("line", "gnash", [0, 0], -0.2, 0.08) }, { t: T.lid + 0.1, ...REST, hip: 1.17, turn: -0.4, lean: [0, 0.05], face: F("lid", "frown", [-0.6, 0.5], -0.2, 0.06) }]) } })),
  ],
  build: (g) => {
    const w = saku(3), kr = model("crown", { px: 3, line: 1.6 }), box = peti(), dog = realAnimal("dog", { size: 1, shells: 10 }), dirt = dust([PAY[0], 0.06, PAY[2]], 0.5, 8, { life: 0.7, seed: 6 }); dog.position.set(1.5, 0, -2.75); dog.rotation.y = -PI / 2 + 0.6; box.rotation.y = -0.12; g.add(w, kr, box, dog, dirt); const m = gateMesh(g, new THREE.PlaneGeometry(0.7, 0.4), [PAY[0], 0.43, PAY[2]]); m.rotation.set(-0.93, 0, 0);
    return (t0, p) => {
      const t = t0 + START[5], c = earAt(t, p[0]); onHead(kr, p[0], 0.88); kr.rotation.x = 0.32; w.position.set(...c); w.rotation.set(0, -0.9 * win(t, T.ear, T.ear + 0.35) * (1 - win(t, T.grin, T.grin + 0.3)), 0); w.set(9.1, tick(t));
      const k = win(t, T.pay + 0.05, T.lid - 0.02); box.position.set(mix(2.3, PAY[0], k), 0, mix(-0.75, PAY[2], k)); box.open(win(t, T.lid, T.lid + 0.28)); dirt.at(t - T.lid + 0.05); dog.at("idle", t * FPS);
      return [{ pos: [PAY[0], 0.8, PAY[2] + 0.1], color: "#ffd25a", strength: 0.55 * win(t, T.lid, T.lid + 0.2), reach: 1.5 }];
    };
  },
};

// ---------- 6 · one chair ----------
/** a hand-held breath of the camera at a second of the film: taken away at the end, so the last frame is the first */
const breathAt = (s: number): V3 => [0.008 * Math.sin(s * 1.7), 0.006 * Math.sin(s * 2.3 + 1), 0];
const W6: V3 = [CHAIR[0] + 0.02, 0.76, CHAIR[2] + 0.42], fixB = add(breathAt(0), breathAt(END).map((v) => -v) as V3), LAP: V3 = [SIDE[0] - 0.15, SIDE[1] + 0.165, SIDE[2] + 0.17];
const raise = (t: number) => win(t, T.lift, T.lift + 0.45);
const pulang: Shot = {
  len: len(6), set: "bengkel", look: (t) => mixLook(BENGKEL, STORM, win(t + START[6], END - 0.55, END - 0.04)), focus: [0.2, 0.7, -0.4], r: 4, swoop: true, enter: 0.05,
  cam: early([
    at(6, 64.6, [CHEST6[0] + 0.15, 0.95, 0.35], [CHEST6[0] + 0.1, 0.42, -0.5], 56), at(6, 65.85, [0.35, 1.42, 2.35], [0.4, 0.92, -0.5], 59), at(6, 66.55, [-0.35, 0.95, 1.2], [0.32, 0.58, -0.4], 56), at(6, 68.15, [0.35, 1.25, 2.0], [0.28, 0.82, -0.5], 58), at(6, 68.95, [0.62, 1.25, 1.95], [0.58, 0.76, -0.45], 57), at(6, END - 0.15, add(add(W6, [0, 0, NEAR]), fixB), W6, LENS),
  ]),
  actors: [
    { style: TUKANG, fix: (p, t0) => { const t = t0 + START[6], q = sit(p, win(t, T.sit + 0.1, T.sit + 0.4)), k = raise(t); const m = win(t, T.lift - 0.32, T.lift - 0.06); return m > 0.01 ? grip(grip(q, mix3(LAP, W6, k), m, 2), mix3(LAP, W6, k), k, 1) : q; }, script: { seed: 3, keys: on(6, [
      { t: 64.6, at: D(1.75, 0.1), turn: -0.5, ...REST, handL: [-0.5, 0.42, 0.3], face: F("arc", "grin", [0, 0], 0, 0.1) }, { t: 64.75, at: D(0.64, -0.36), stepT: 0.19, turn: -0.5, face: F("dot", "smile", [-0.5, 0.5], 0, 0.1) }, { t: 65.65, hip: 0.72, lean: [0.06, 0.12], handRAt: d2([0.5, 0.68, -0.08]), handL: [-0.42, 0.4, 0.35], face: F("dot", "line", [-0.7, 0.7], 0.05, 0.06), k: 1.4 }, ...T.nail.flatMap((n): Key[] => [{ t: n - 0.3, handRAt: d2([0.5, 0.7, -0.08]), k: 1.6 }, { t: n - 0.1, handRAt: d2([0.76, 0.42, -0.14]), k: 2.4, calm: true }]), { t: 67.3, handL: [-0.55, 0.42, 0.3], face: F("arc", "grin", [0, 0], 0, 0.11) },
      { t: 67.42, at: D(CHAIR[0] + 0.02, CHAIR[2] + 0.02), stepT: 0.13, hip: 1.12, turn: 0, lean: [0, 0], ...REST, face: F("dot", "smile", [0, 0], 0, 0.1) }, { t: T.sit, hip: 0.9, lean: [0, -0.04], handR: [0.3, 0.25, 0.42], handL: [-0.3, 0.25, 0.42], face: F("arc", "smile", [0, 0], 0, 0.1), k: 1.5 }, { t: T.count - 0.45, handL: [-0.86, 0.42, 0.42], face: F("dot", "smile", [0.8, 0.6], 0, 0.08), k: 1.5 }, { t: T.count, handL: [-0.4, 0.72, 0.5], face: F("shine", "grin", [0.4, 0.3], 0, 0.12), k: 1.6 }, { t: 69.18, handL: [-0.86, 0.42, 0.42], face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.5 }, { t: T.lift, ...HOLD, face: F("lid", "smirk", [0, 0], 0.05, 0.1), k: 1.5 },
    ]) } },
    { style: AHLI[0], script: { seed: 5, keys: on(6, [{ t: 64.6, at: D(-1.55, -2.42), turn: 0.2, handR: [0.35, 0.98, 0.4], handL: [-0.35, 0.98, 0.4], lean: [0, 0.1], face: F("lid", "frown", [0.6, 0.4], 0.25, 0.03) }, { t: 66.7, face: F("O", "gnash", [0.6, 0.4], 0.25, 0.05) }, { t: 68.4, face: F("lid", "frown", [0.8, 0.4], -0.2, 0.05) }]) } },
  ],
  build: (g, set) => {
    const { clocks } = set.userData as { clocks: { c: ReturnType<typeof jam>; h: number }[] }, w = saku(3.2), box = peti(), chair = thing("kursi", CHAIR, 0, 1, 2.8), leg = thing("kaki", [CHAIR[0] + 0.2, 0, CHAIR[2] + 0.19], 0, 1, 2.8), stack = thing("tumpuk", [SIDE[0] + 0.12, SIDE[1], SIDE[2] + 0.02], 0.12, 0.8, 2.4), coin = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.013, 24), toon({ color: "#ffcf3a", spec: 0.8 })), ham = model("babi_palu", { px: 2.8, line: 1.5 }), hit = T.nail.map((_, i) => { const f = flash({ R: 0.16, color: "#fff2b0" }); f.position.set(CHAIR[0] + 0.26, 0.34, CHAIR[2] + 0.26); g.add(f); void i; return f; }), cat = realAnimal("cat", { size: 1.35, shells: 10, tint: [0.42, 0.44, 0.56] });
    ham.scale.setScalar(0.62); box.position.set(...CHEST6); box.rotation.y = 0.25; box.open(1); cat.position.set(-0.45, 0, -0.42); cat.rotation.y = -PI / 2 + 0.35; g.add(w, box, chair, leg, stack, coin, ham, cat);
    return (t0, p) => {
      const t = t0 + START[6], h = p[0], hl = m2(h.handL), hr = m2(h.handR), k = raise(t); w.position.set(...mix3(LAP, W6, k)); w.rotation.set(-0.2 * (1 - k), -0.25 * (1 - k), 0); w.set(10.15, tick(t - END + 60)); clocks.forEach(({ c, h: q }) => c.set(q + t / 3600));
      hit.forEach((f, i) => f.at(t - T.nail[i])); const off = win(t, 67.3, 67.65), near = T.nail.reduce((m, n) => Math.max(m, win(t, n - 0.12, n) * (1 - win(t, n + 0.08, n + 0.3))), 0); ham.position.set(mix(hr[0], 0.95, off), mix(hr[1], 0.05, off), mix(hr[2] + 0.02, 0.35, off)); ham.rotation.set(-PI / 2 * off, 0, mix(mix(0.75 * win(t, 65.55, 65.85), 1.95, near), 0.9, off));
      const fixed = T.nail.reduce((m, n, i) => m + [0.6, 0.25, 0.15][i] * win(t, n - 0.02, n + 0.05), 0); leg.rotation.z = 0.42 * (1 - fixed); leg.position.set(CHAIR[0] + 0.2 + 0.15 * (1 - fixed), 0, CHAIR[2] + 0.19); coin.visible = t > T.count - 0.12 && t < T.lift + 0.1; coin.position.set(hl[0], hl[1] + 0.05, hl[2] + 0.03); coin.rotation.set(PI / 2, 0, 0); cat.at("idle", t * FPS);
      return [{ pos: [CHEST6[0], 0.7, CHEST6[2]], color: "#ffd25a", strength: 0.4 * (1 - win(t, END - 0.5, END - 0.1)), reach: 1.2 }];
    };
  },
};

export const SHOTS = [badai, komite, layar, bumi, beruntung, raja, pulang] as Shot[];
const film = toonFilm({ laut, sidang, dalam, istana, bengkel } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" });
export const { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await loadReal(url, ["cat", "dog"]); await film.init(gl, url); };
export { ISLE, KING, W0, W2, W4, W6, HB };
