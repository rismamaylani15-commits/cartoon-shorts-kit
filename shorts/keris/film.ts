// Keris · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { bakeCrowd } from "../../kit/toon/crowd";
import { halo, sparks, steam } from "../../kit/toon/fx";
import { loadVehicles } from "../../kit/toon/models";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import { seated } from "../../kit/drawn/actions";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { API, BESALEN, CANDI, CUNGKUP, DUDUK, HALAMAN, JAGA, KAWAH, LANTAI, LOGAM, MEJA, PANTAI, PARON, PEDATI, PENDOPO, PERAPEN, PETI, SINGGASANA, UNDAK, besalen, candi, keraton, logam, pantai, tanah } from "./sets";
import { keris, lapisan, meteor, nikel } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 36 };
type Place = "candi" | "pantai" | "keraton" | "besalen" | "logam";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
/** someone who stands at x, z, on a floor y m high */
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
/** the same, sitting on a seat (its top y m high); floor = where the feet stand */
const sits = (style: DrawnStyle, x: number, z: number, seat: number, k: Partial<Key>, floor = 0, seed = 3): Actor => ({ ...who(style, x, z, k, 0, seed), fix: (p) => seated(p, { on: [2 * x, 2 * seat, 2 * z], floor: 2 * floor }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.035)));
const thing = (g: THREE.Group, name: string, k = 1, o = PX) => { const m = model(name, o); m.scale.setScalar(k); g.add(m); return m; };
/** a thing in a fist: its origin at the hand, moved by off (m), turned */
const inHand = (o: THREE.Object3D, hand: V3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { o.position.set(...add(m2(hand), off)); o.rotation.set(...a); };
/** a thing between two hands */
const between = (o: THREE.Object3D, p: Pose3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { const [r, l] = [m2(p.handR), m2(p.handL)]; o.position.set((r[0] + l[0]) / 2 + off[0], (r[1] + l[1]) / 2 + off[1], (r[2] + l[2]) / 2 + off[2]); o.rotation.set(...a); };
/** someone in the night field: the ground there gives the height */
const di = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, seed = 3, up = 0) => who(style, x, z, k, tanah(x, z) + up, seed);
const kaki = (g: THREE.Group, L: [number, number][]) => feetOf(g, L.map(([x, z]) => [x, z, tanah(x, z)]));
/** a picture in the open hall: the two guards of the king always stand left and right of his seat, lances upright */
const hall = (focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play) => shot("keraton", PENDOPO, focus, r, pos, target, fov, [...actors, ...JAGA.map(([x, y, z], i) => who(i ? P.pengawal2 : P.pengawal, x, z, { turn: i ? -0.12 : 0.12, handR: i ? [0.3, 0.35, 0.2] : [0.5, 0.72, 0.28], handL: i ? [-0.5, 0.72, 0.28] : [-0.3, 0.35, 0.2], face: F("lid", "line", [i ? -0.1 : 0.1, 0], 0.25, 0.02) }, y, 21 + i))], (g, set) => {
  const n = actors.length, play = build(g, set), H = JAGA.map(() => thing(g, "tombak", 1.0)); feetOf(g, JAGA.map(([x, y, z]) => [x, z, y])); return (t, Q, cam) => { JAGA.forEach((_, i) => { const p = Q[n + i]; inHand(H[i], i ? p.handL : p.handR); }); return play(t, Q, cam); };
});
const TAKHTA = LANTAI + UNDAK, raja = (k: Partial<Key>): Actor => sits(P.raja, SINGGASANA[0], SINGGASANA[2] + DUDUK.king, SINGGASANA[1], k, TAKHTA + DUDUK.h, 5);
const batu = (g: THREE.Group, k = 0.24) => thing(g, "meteorite", k);
const API0: V3 = [0.5, 0.78, -0.2];

// 1 · he made a keris for the king from a stone that fell from the sky
const hook = shot("candi", API, [0, 1, 0], 6, [-0.3, 1.02, 3.05], [0.12, 2.0, -0.4], 64, [di(P.empu, -0.18, 0.35, { turn: 0.15, lean: [-0.03, -0.03], handR: [0.72, 1.62, 0.2], handL: [-0.55, 0.35, 0.3], elbowR: [1, 0, 0], face: F("ring", "laugh", [0.35, 0.5], -0.15, 0.18) })], (g, set) => { kaki(g, [[-0.18, 0.35]]); const k = keris("done", 1.5), h = halo("#cfe0ff", 1.3, 0.6), m = meteor(1.9, 17, API0); g.add(k, h, m); return (t, Q) => { inHand(k, Q[0].handR, [0, 0.04, 0.03], [0, 0.35, -0.16]); h.position.set(...add(m2(Q[0].handR), [0.06, 0.5, -0.1])); m.at(t, [4.6, 11.5, -24]); return set.userData.at(t, { pit: 0 }) as Glow[]; }; });

// 2 · iron has to be bought from ships
const besi = shot("pantai", PANTAI, [0, 1, 0], 7, [0.1, 1.55, 4.4], [0.05, 1.75, -1.5], 64, [
  who(P.empu, -0.62, 0.62, { turn: 0.35, lean: [0.03, 0.02], handR: [0.6, 0.95, 0.42], handL: [-0.35, 0.55, 0.4], face: F("ring", "gnash", [0.5, 0], -0.4, 0.14) }), who(P.pelaut, 0.66, 0.3, { turn: -0.35, lean: [-0.02, 0], handR: [0.4, 0.65, 0.35], handL: [-0.55, 0.85, 0.42], face: F("arc", "laugh", [-0.5, 0], 0.1, 0.1) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.62, 0.62], [0.66, 0.3]]); const bar = thing(g, "iron_plate", 0.9), sack = thing(g, "besi_batang", 0.5), gold = Array.from({ length: 5 }, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 20), toon({ color: "#f2c24a", spec: 0.8 })); g.add(c); return c; }); bar.visible = false; return (t, Q) => { inHand(sack, Q[1].handR, [0.02, -0.02, 0.06], [0, 0.4, 0.25]); gold.forEach((c, i) => inHand(c, Q[0].handR, [0.04 * (i % 3) - 0.03, 0.045 + 0.016 * i, 0.02], [0.1 * i, 0, 0.12 * (i % 2)])); return set.userData.at(t) as Glow[]; }; });

// 3 · whoosh: a ball of fire comes down near the temple of Prambanan
const bola = shot("candi", API, [0, 1, -6], 14, [1.1, 1.35, 5.2], [-1.6, 4.6, -12], 70, [
  di(P.petani2, -0.35, 1.7, { turn: 2.6, lean: [0, -0.08], handR: [0.5, 1.45, 0.3], handL: [-0.6, 0.9, 0.2], face: F("ring", "o", [0, 0.6], -0.3, 0.2) }), di(P.petani, 1.72, 0.9, { turn: -2.7, lean: [0, -0.08], handR: [0.6, 0.8, 0.2], handL: [-0.55, 1.5, 0.3], face: F("ring", "o", [0, 0.6], -0.3, 0.2) }, 5),
], (g, set) => { kaki(g, [[-0.35, 1.7], [1.72, 0.9]]); const m = meteor(2.5, 24, [0.56, 0.72, -0.25]); g.add(m); return (t) => { m.at(t, [0.4, 8.2, -30]); return set.userData.at(t, { pit: 0 }) as Glow[]; }; });

// 4 · everybody runs
const lari = shot("candi", API, [0, 1, 0], 7, [0.05, 1.05, 4.3], [0, 1.75, -2], 68, [
  di(P.tetangga, 0.02, 1.35, { turn: 0.1, hip: 1.05, lean: [0, 0.3], handR: [0.75, 1.45, 0.3], handL: [-0.75, 1.35, 0.4], face: F("ring", "gnash", [0.1, 0], -0.5, 0.18, { sweat: 0.5 }) }), di(P.petani2, -1.15, 0.2, { turn: 0.3, hip: 1.05, lean: [0.06, 0.3], handR: [0.55, 1.6, 0.2], handL: [-0.55, 1.6, 0.2], face: F("ring", "gnash", [0.3, 0], -0.5, 0.18) }, 5), di(P.petani, 1.25, -0.3, { turn: -0.25, hip: 1.05, lean: [-0.06, 0.32], handR: [0.7, 0.9, 0.5], handL: [-0.4, 1.5, 0.2], face: F("O", "teeth", [-0.2, 0], -0.4, 0.18) }, 7), di(P.petani3, -0.35, -1.9, { turn: 0.1, hip: 1.05, lean: [0, 0.3], handR: [0.7, 1.5, 0.2], handL: [-0.7, 1.5, 0.2], face: F("ring", "gnash", [0.1, 0], -0.5, 0.18) }, 9),
], (g, set) => { kaki(g, [[0.02, 1.35], [-1.15, 0.2], [1.25, -0.3], [-0.35, -1.9]]); const m = meteor(1.7, 15, API0); g.add(m); return (t) => { m.at(t, [2.6, 5.2, -13]); return set.userData.at(t, { pit: 0 }) as Glow[]; }; });

// 5 · but the smith walks towards it
const dekat = shot("candi", CANDI, [1, 0.6, -3], 6, [1.45, 2.35, 0.75], [1.35, 0.15, -3.7], 66, [
  di(P.empu, 1.15, -5.05, { turn: 0.1, lean: [0, 0.12], handR: [0.5, 1.15, 0.4], handL: [-0.55, 0.7, 0.3], face: F("ring", "smile", [0.1, -0.45], -0.15, 0.16) }), di(P.petani2, -1.75, -6.6, { turn: 2.6, hip: 1.05, lean: [0, 0.28], handR: [0.6, 1.5, 0.2], handL: [-0.6, 1.5, 0.2], face: F("ring", "gnash") }, 5), di(P.petani, 3.35, -7.6, { turn: -2.7, hip: 1.05, lean: [0, 0.28], handR: [0.6, 1.4, 0.2], handL: [-0.6, 1.5, 0.2], face: F("ring", "gnash") }, 7),
], (g, set) => { kaki(g, [[1.15, -5.05], [-1.75, -6.6], [3.35, -7.6]]); const s = batu(g, 0.5); s.position.set(KAWAH[0], KAWAH[1] - 0.09, KAWAH[2] + 0.1); s.rotation.y = 0.5; return (t) => set.userData.at(t, { pit: 1 }) as Glow[]; });

// 6 · in the pit lies a black stone; he knocks on it: ting!
const lubang = shot("candi", CANDI, [KAWAH[0], 0, KAWAH[2]], 4, [KAWAH[0] + 0.3, 1.62, KAWAH[2] + 2.05], [KAWAH[0] - 0.02, 0.12, KAWAH[2] - 0.42], 58, [di(P.empu, KAWAH[0] - 0.32, KAWAH[2] - 0.88, { turn: 0.3, hip: 0.78, lean: [0.05, 0.2], handRAt: d2([KAWAH[0] + 0.05, KAWAH[1] + 0.52, KAWAH[2] - 0.02]), handL: [-0.35, 1.2, 0.15], face: F("ring", "o", [0.35, -0.5], -0.25, 0.2) })], (g, set) => { kaki(g, [[KAWAH[0] - 0.32, KAWAH[2] - 0.88]]); const s = batu(g, 0.42), p = thing(g, "palu", 0.62), z = halo("#dff0ff", 0.7, 0.7); s.position.set(KAWAH[0] + 0.12, KAWAH[1] - 0.1, KAWAH[2] + 0.12); g.add(contact(KAWAH[0] + 0.12, KAWAH[2] + 0.14, 0.3, KAWAH[1] + 0.02, 0.5)); s.rotation.y = 0.5; z.position.set(KAWAH[0] + 0.12, KAWAH[1] + 0.34, KAWAH[2] + 0.2); g.add(z); return (t, Q) => { inHand(p, Q[0].handR, [0, -0.02, 0.02], [0, -0.4, -1.9]); return set.userData.at(t, { pit: 0.8 }) as Glow[]; }; });

// 7 · "you rock a stone like a baby?"
const timang = shot("candi", CANDI, [0, 1, 0], 5, [0.15, 1.38, 3.1], [0.05, 1.28, -0.5], 60, [
  di(P.empu, -0.42, 0.36, { turn: 0.2, lean: [-0.08, 0.03], handR: [0.42, 0.56, 0.5], handL: [-0.42, 0.44, 0.5], face: F("arc", "smile", [0.1, -0.5], -0.1, 0.14) }), di(P.tetangga, 0.66, 0.2, { turn: -0.35, lean: [0.08, -0.08], handR: [0.35, 0.55, 0.42], handL: [-0.72, 1.12, 0.42], elbowL: [-1, 0, 0], face: F("line", "laugh", [-0.5, 0], -0.1, 0.12) }, 5),
], (g, set) => { kaki(g, [[-0.42, 0.36], [0.66, 0.2]]); const s = batu(g, 0.34), wrap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 30, 18, 0, 2 * PI, PI * 0.42, PI * 0.58), toon({ color: "#e0553a", side: THREE.DoubleSide })); wrap.scale.set(1.2, 0.95, 0.9); wrap.castShadow = true; g.add(wrap); return (t, Q) => { between(s, Q[0], [0, -0.02, 0.05], [0, 0.3, 0.2]); between(wrap, Q[0], [0, 0.09, 0.05], [0.12, 0.15, 0.1]); return set.userData.at(t, { pit: 0 }) as Glow[]; }; });

// 8 · a piece as big as a coconut is brought to the palace
const kelapa = hall([0, 1.4, -2.4], 7, [0.1, 2.12, 1.05], [0.0, 1.62, -3.8], 62, [
  raja({ turn: 0, lean: [0, 0.1], handR: [0.35, 0.7, 0.5], handL: [-0.4, 1.35, 0.35], face: F("O", "o", [-0.3, -0.4], 0.0, 0.14) }), who(P.empu, -0.68, -2.2, { turn: 0.4, lean: [0, 0.08], handR: [0.42, 0.42, 0.5], handL: [-0.35, 0.42, 0.5], face: F("arc", "smile", [0.4, 0.2], 0, 0.14) }, LANTAI), who(P.abdi, 0.7, -2.25, { turn: -0.4, lean: [0, 0.06], handR: [0.4, 0.42, 0.5], handL: [-0.4, 0.42, 0.5], face: F("lid", "o", [-0.5, 0], -0.1, 0.1) }, LANTAI, 7),
], (g, set) => { feetOf(g, [[-0.68, -2.2, LANTAI], [0.7, -2.25, LANTAI]]); const s = batu(g, 0.27), c = thing(g, "coconut", 1.15), a = thing(g, "cushion", 0.72), b = thing(g, "cushion", 0.72); return (t, Q) => { between(a, Q[1], [0, -0.02, 0.03]); between(s, Q[1], [0, 0.075, 0.03], [0, 0.4, 0]); between(b, Q[2], [0, -0.02, 0.03]); between(c, Q[2], [0, 0.08, 0.03]); return set.userData.at(t) as Glow[]; }; });

// 9 · the big one, about a metre, follows only thirteen years later
const besar = shot("keraton", HALAMAN, [0, 1, 23], 9, [-0.9, 1.5, 29.6], [-0.55, 3.1, 17], 68, [
  who(P.raja, -1.95, 25.3, { turn: 0.5, lean: [0, -0.05], handR: [0.55, 0.9, 0.35], handL: [-0.35, 0.6, 0.35], face: F("ring", "o", [0.5, 0], -0.2, 0.2) }, 0, 5), who(P.empu, -1.05, 24.3, { turn: 0.3, lean: [0, -0.02], handR: [0.75, 1.4, 0.2], handL: [-0.75, 1.4, 0.2], face: F("ring", "laugh", [0.4, 0.2], -0.2, 0.2) }),
], (g, set) => { feetOf(g, [[-1.95, 25.3], [-1.05, 24.3]]); const A = 0.62, cart = put(new THREE.Group(), [0.55, 0, 22.1], A), c = model("pedati", PX), s = model("meteorite", PX); s.scale.setScalar(1.3); s.position.set(0, 0.79, -0.5); s.rotation.y = 0.4; cart.add(c, s); g.add(cart, contact(0.35, 21.9, 1.8, 0.03)); const cows = [-0.52, 0.52].map((x) => { const a = realAnimal("cow", { size: 0.7, shells: 10 }), z = 2.15; put(a, [0.55 + x * Math.cos(A) + z * Math.sin(A), 0, 22.1 - x * Math.sin(A) + z * Math.cos(A)], A - PI / 2); g.add(a, contact(a.position.x, a.position.z, 0.7, 0.03)); return a; }); return (t) => { cows.forEach((a, i) => a.at("idle", 30 * t + 40 * i)); return set.userData.at(t, { cheer: 0.45 }) as Glow[]; }; });

// 10 · there the stone is given a title, like a nobleman
const gelar = hall([0, 1.2, -1], 7, [-0.15, 2.0, 4.6], [0.0, 1.85, -2.2], 62, [
  who(P.raja, -0.95, -0.35, { turn: 0.45, lean: [0.02, 0.04], handR: [0.75, 1.15, 0.3], handL: [-0.4, 0.5, 0.35], elbowR: [1, 0, 0], face: F("lid", "o", [0.5, 0], 0.1, 0.1) }, LANTAI, 5), who(P.empu, 1.15, -0.2, { turn: -0.4, lean: [-0.04, 0.24], handR: [0.18, 1.02, 0.5], handL: [-0.18, 1.02, 0.5], face: F("arc", "smile", [-0.4, -0.3], 0, 0.14) }, LANTAI), who(P.abdi2, 1.75, -1.3, { turn: -0.5, lean: [-0.04, 0.22], handR: [0.18, 1.02, 0.5], handL: [-0.18, 1.02, 0.5], face: F("arc", "smile", [-0.4, -0.3], 0, 0.14) }, LANTAI, 7),
], (g, set) => { feetOf(g, [[-0.95, -0.35, LANTAI], [1.15, -0.2, LANTAI], [1.75, -1.3, LANTAI]]); const s = thing(g, "meteorite", 1.0), c = thing(g, "cushion", 2.5), u = thing(g, "payung", 0.78), k = thing(g, "crown", 1.2); c.scale.y = 1.4; c.position.set(0.12, LANTAI, -1.0); s.position.set(0.12, LANTAI + 0.2, -1.0); s.rotation.y = 0.3; u.position.set(0.62, LANTAI, -1.62); k.visible = false; g.add(contact(0.12, -1.0, 0.8, LANTAI + 0.03)); return (t) => set.userData.at(t, { gong: 1 }) as Glow[]; });

// 11 · he cuts off a bit
const potong = shot("besalen", BESALEN, [PARON[0], 0.8, PARON[2]], 4, [PARON[0] + 0.45, 1.42, PARON[2] + 2.15], [PARON[0] + 0.06, 1.0, PARON[2] - 0.35], 60, [who(P.empu, PARON[0] - 0.02, PARON[2] - 0.62, { turn: 0.1, lean: [0.02, 0.1], handR: [0.65, 1.5, 0.35], handLAt: d2([PARON[0] - 0.08, 1.02, PARON[2] + 0.02]), face: F("lid", "gnash", [0.05, -0.55], 0.25, 0.06) })], (g, set) => { feetOf(g, [[PARON[0] - 0.02, PARON[2] - 0.62]]); const s = batu(g, 0.3), p = thing(g, "palu", 0.85), ch = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.2, 10), toon({ color: "#aab2c4", spec: 0.7 })), bit = batu(g, 0.075); s.position.set(PARON[0] - 0.04, PARON[1], PARON[2] + 0.02); s.rotation.y = 0.4; g.add(ch); bit.position.set(PARON[0] + 0.15, PARON[1], PARON[2] + 0.07); return (t, Q) => { inHand(p, Q[0].handR, [0, -0.02, 0.02], [0, -0.3, 0.75]); inHand(ch, Q[0].handL, [0.02, -0.03, 0.03], [0, 0, -0.2]); return set.userData.at(t, { fire: 0.8 }) as Glow[]; }; });

// 12 · burns it till it glows
const bakar = shot("besalen", BESALEN, [PERAPEN[0], 0.8, PERAPEN[2]], 4, [PERAPEN[0] - 0.7, 1.5, PERAPEN[2] + 3.2], [PERAPEN[0] - 0.55, 1.06, PERAPEN[2] - 0.2], 60, [who(P.empu, PERAPEN[0] - 1.18, PERAPEN[2] + 0.12, { turn: 0.75, lean: [0.06, 0.08], handR: [0.45, 0.78, 0.42], handL: [-0.35, 1.15, 0.4], face: F("ring", "smile", [0.6, -0.3], -0.1, 0.14, { sweat: 0.4 }) }), who(P.petani4, PERAPEN[0] + 0.02, PERAPEN[2] - 1.98, { turn: 0, lean: [0, 0.05], handR: [0.32, 1.05, 0.4], handL: [-0.32, 0.72, 0.4], face: F("line", "gnash", [-0.1, -0.2], -0.2, 0.1, { sweat: 0.5 }) }, 0.3, 5)], (g, set) => { feetOf(g, [[PERAPEN[0] - 1.18, PERAPEN[2] + 0.12]]); const p = thing(g, "supit", 1.05), hot = lapisan(1, 1, 0.15, 0.1, 0.07); g.add(hot); return (t, Q) => { inHand(p, Q[0].handR, [0, 0, 0.03], [0, 0, -1.45]); hot.position.set(...add(m2(Q[0].handR), [0.62, 0.03, 0.03])); return set.userData.at(t, { fire: 1.15, pump: 1 }) as Glow[]; }; });

// 13 · and beats it: teng! teng! teng!
const tempa = shot("besalen", BESALEN, [PARON[0], 0.9, PARON[2]], 4, [PARON[0] + 0.1, 1.3, PARON[2] + 2.55], [PARON[0] + 0.05, 1.22, PARON[2] - 0.4], 62, [who(P.empu, PARON[0] - 0.1, PARON[2] - 0.6, { turn: 0.1, lean: [0.1, -0.05], handR: [0.55, 2.0, 0.2], handL: [-0.32, 0.72, 0.6], elbowR: [1, 0.2, 0], face: F("line", "gnash", [0.1, -0.4], 0.4, 0.04) })], (g, set) => { feetOf(g, [[PARON[0] - 0.1, PARON[2] - 0.6]]); const p = thing(g, "palu", 1.0), tg = thing(g, "supit", 0.8), hot = lapisan(1, 1, 0.34, 0.09, 0.045), z = [0, 1, 2].map((i) => sparks({ n: 34, v: 3.2, life: 0.7, color: "#ffd060", dir: [[-0.7, 0.9, 0.5], [0.8, 0.8, 0.5], [0, 1, 0.9]][i] as V3, seed: 5 + i })); hot.position.set(PARON[0] + 0.04, PARON[1] + 0.005, PARON[2] + 0.03); g.add(hot, ...z); z.forEach((s) => s.position.set(PARON[0] + 0.04, PARON[1] + 0.06, PARON[2] + 0.05)); return (t, Q) => { inHand(p, Q[0].handR, [0, -0.02, 0.02], [0, -0.3, 0.55]); inHand(tg, Q[0].handL, [0, 0, 0.02], [0.1, 0.1, -1.3]); z.forEach((s, i) => s.at(0.16 + 0.03 * i)); return set.userData.at(t, { fire: 1 }) as Glow[]; }; });

// 14 · for days, till it is a keris
const jadi = shot("besalen", BESALEN, [0, 1, 0.6], 4, [-0.1, 1.42, 3.7], [0.02, 1.2, 0], 58, [who(P.empu, -0.05, 0.85, { turn: 0, lean: [0.03, 0], handR: [0.5, 1.0, 0.45], handL: [-0.32, 1.62, 0.25], face: F("arc", "smile", [0.3, 0], -0.1, 0.14, { sweat: 0.6 }) })], (g, set) => { feetOf(g, [[-0.05, 0.85]]); const k = keris("plain", 1.25); g.add(k); return (t, Q) => { inHand(k, Q[0].handR, [0, 0.03, 0.04], [0, 0.2, -0.12]); return set.userData.at(t, { fire: 0.6 }) as Glow[]; }; });

// 15 · but it is plain grey
const polos = hall([0, 1.4, -2], 7, [0.2, 2.02, 0.35], [0.12, 1.74, -3.6], 58, [
  raja({ turn: 0, lean: [0, 0.02], handR: [0.5, 1.35, 0.45], handL: [-0.4, 0.75, 0.5], face: F("lid", "frown", [0.5, 0.1], 0.1, 0.04) }), who(P.empu, 0.84, -2.55, { turn: -0.55, lean: [0, 0.04], handR: [0.25, 1.05, 0.45], handL: [-0.25, 1.05, 0.45], face: F("ring", "wavy", [-0.5, 0.2], -0.4, 0.14) }, LANTAI),
], (g, set) => { feetOf(g, [[0.84, -2.55, LANTAI]]); const k = keris("plain", 1.15); g.add(k); return (t, Q) => { inHand(k, Q[0].handR, [0, 0.03, 0.04], [0, 0.15, 0.12]); return set.userData.at(t) as Glow[]; }; });

// 16 · the king looks at the keris, then at the smith: where is the sky?
const tatap = hall([0, 1.6, -3.4], 5, [-0.35, 1.98, -1.55], [0.04, 1.93, -4.1], 50, [raja({ turn: -0.1, lean: [0.03, 0.06], handR: [0.55, 1.15, 0.45], handL: [-0.55, 1.1, 0.42], elbowL: [-1, -0.3, 0], face: F("lid", "o", [-0.55, -0.1], 0.3, 0.05) })], (g, set) => { const k = keris("plain", 1.15); g.add(k); return (t, Q) => { inHand(k, Q[0].handR, [0, 0.03, 0.04], [0, 0.15, -0.25]); return set.userData.at(t) as Glow[]; }; });

// 17 · the stone from the sky is iron mixed with nickel
const nikelnya = shot("logam", LOGAM, [0, 1, 0], 8, [-0.5, 1.5, 4.5], [0.25, 1.85, -2.5], 66, [who(P.empu, -0.35, 1.0, { turn: 0.3, lean: [0, -0.05], handR: [0.85, 1.5, 0.2], handL: [-0.5, 0.4, 0.3], elbowR: [1, 0, 0], face: F("ring", "laugh", [0.5, 0.4], -0.15, 0.18) })], (g, set) => { feetOf(g, [[-0.35, 1.0]]); return (t) => set.userData.at(t, { black: 0, vein: 0, flash: 0.25 }) as Glow[]; });

// 18 · he lays it between two pieces of common iron
const jepit = shot("besalen", BESALEN, [PARON[0], 0.8, PARON[2]], 3, [PARON[0] + 0.36, 1.3, PARON[2] + 1.75], [PARON[0] + 0.05, 1.0, PARON[2] - 0.2], 56, [who(P.empu, PARON[0] - 0.12, PARON[2] - 0.66, { turn: 0.15, lean: [0, 0.1], handR: [0.5, 1.15, 0.45], handLAt: d2([PARON[0] - 0.46, 0.86, PARON[2] + 0.1]), face: F("O", "smile", [0.15, -0.6], 0, 0.12) })], (g, set) => { feetOf(g, [[PARON[0] - 0.12, PARON[2] - 0.66]]); const a = lapisan(3, 0.0, 0.36, 0.15, 0.12), tg = thing(g, "supit", 0.62), p = thing(g, "palu", 0.8); a.position.set(PARON[0] + 0.05, PARON[1] + 0.005, PARON[2] + 0.05); g.add(a); return (t, Q) => { inHand(tg, Q[0].handL, [0, 0, 0.03], [0, 0, -1.55]); inHand(p, Q[0].handR, [0, -0.02, 0.02], [0, -0.3, 0.5]); return set.userData.at(t, { fire: 0.9 }) as Glow[]; }; });

// 19 · folds it and beats it again, leaf upon leaf, like a layered cake
const lapis = shot("besalen", BESALEN, [MEJA[0], 0.8, MEJA[2] + 0.6], 2, [MEJA[0] + 0.03, 1.2, MEJA[2] + 2.3], [MEJA[0] + 0.03, 0.84, MEJA[2] + 0.62], 46, [], (g, set) => { const k = thing(g, "kue_lapis", 1.15), a = lapisan(13, 0.0, 0.27, 0.17, 0.17); k.position.set(MEJA[0] - 0.17, MEJA[1], MEJA[2] + 0.72); k.rotation.y = 0.16; a.position.set(MEJA[0] + 0.24, MEJA[1] + 0.005, MEJA[2] + 0.72); a.rotation.y = -0.16; g.add(a, contact(MEJA[0] + 0.24, MEJA[2] + 0.72, 0.2, MEJA[1] + 0.01), contact(MEJA[0] - 0.17, MEJA[2] + 0.72, 0.24, MEJA[1] + 0.01)); return (t) => set.userData.at(t, { fire: 0.5 }) as Glow[]; });

// 20 · then lime juice and arsenic over the blade
const jeruk = shot("besalen", BESALEN, [MEJA[0], 0.9, MEJA[2]], 3, [MEJA[0] + 1.75, 1.92, MEJA[2] + 0.3], [MEJA[0] - 0.1, 0.92, MEJA[2]], 56, [who(P.empu, MEJA[0] - 0.72, MEJA[2] + 0.02, { turn: PI / 2, lean: [0, 0.12], handR: [0.4, 1.15, 0.62], handL: [-0.42, 0.95, 0.6], face: F("lid", "smile", [0, -0.6], 0, 0.12) })], (g, set) => { feetOf(g, [[MEJA[0] - 0.72, MEJA[2] + 0.02]]); const tr = thing(g, "warangan", 1.0), k = keris("plain", 1.1), l = thing(g, "jeruk_nipis", 1.0), half = thing(g, "jeruk_nipis", 0.75), jar = thing(g, "bottle", 1.3), drops = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), toon({ color: "#d9ee7a", spec: 1 })); m.scale.y = 1.5; g.add(m); return m; }); tr.position.set(MEJA[0] + 0.08, MEJA[1], MEJA[2]); tr.rotation.y = PI / 2; k.rotation.set(PI / 2, 0, PI / 2 * 0, "YXZ"); k.position.set(MEJA[0] + 0.08, MEJA[1] + 0.165, MEJA[2] - 0.34); g.add(k); l.position.set(MEJA[0] + 0.34, MEJA[1], MEJA[2] - 0.42); l.rotation.y = PI / 2; jar.position.set(MEJA[0] + 0.3, MEJA[1], MEJA[2] + 0.62); return (t, Q) => { const h = m2(Q[0].handR); inHand(half, Q[0].handR, [0.03, -0.05, 0], [0, PI / 2, 0]); drops.forEach((d, i) => d.position.set(h[0] + 0.05 + 0.012 * (i % 2), h[1] - 0.07 - 0.055 * i, h[2] + 0.008 * i)); return set.userData.at(t, { fire: 0.5 }) as Glow[]; }; });

// 21 · common iron turns black, but the nickel will not change
const hitam = shot("logam", LOGAM, [0, 1, 0], 8, [0.7, 1.55, 4.6], [-0.2, 1.75, -2.5], 66, [who(P.empu, 0.35, 1.0, { turn: -0.25, lean: [0.03, 0], handR: [0.4, 0.9, 0.45], handL: [-0.75, 1.15, 0.3], elbowL: [-1, 0, 0], face: F("ring", "o", [-0.5, 0], -0.2, 0.18) })], (g, set) => { feetOf(g, [[0.35, 1.0]]); return (t) => set.userData.at(t, { black: 1, vein: 0.55, flash: 0 }) as Glow[]; });

// 22 · and slowly silver lines come out in the black blade, like lightning in the night
const kilat = shot("logam", LOGAM, [0, 1, 0], 8, [0.0, 2.5, 5.1], [0.0, 1.05, -1.8], 68, [who(P.empu, 0.0, 0.2, { turn: 0, lean: [0, -0.1], handR: [0.95, 1.45, 0.1], handL: [-0.95, 1.45, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("ring", "laugh", [0, 0.5], -0.25, 0.2) })], (g, set) => { feetOf(g, [[0, 0.2]]); return (t) => set.userData.at(t, { black: 1, vein: 1, flash: 1 }) as Glow[]; });

// 23 · the king forgets to blink
const lupa = hall([0, 1.6, -3.4], 5, [0.12, 1.95, -1.6], [0.0, 1.95, -4.1], 50, [raja({ turn: 0, lean: [0, 0.08], handR: [0.72, 1.12, 0.45], handL: [-0.5, 1.3, 0.35], face: F("ring", "o", [0.5, 0.1], -0.15, 0.24) })], (g, set) => { const k = keris("done", 1.2), h = halo("#dce8ff", 0.75, 0.5); g.add(k, h); return (t, Q) => { inHand(k, Q[0].handR, [0, 0.03, 0.04], [0, 0.1, 0.12]); h.position.set(...add(m2(Q[0].handR), [-0.03, 0.4, -0.06])); return set.userData.at(t) as Glow[]; }; });

// 24 · later comes factory nickel, much cheaper: the stone may rest
const pabrik = shot("besalen", BESALEN, [0.3, 1, 1.0], 5, [0.2, 1.52, 4.5], [0.15, 1.08, 0], 60, [
  who(P.pedagang, 0.98, 0.72, { turn: -0.3, handR: [0.55, 0.95, 0.4], handL: [-0.45, 0.45, 0.35], face: F("arc", "smile", [-0.4, 0], 0, 0.12) }, 0, 5), who(P.empu, -0.74, 0.62, { turn: 0.25, lean: [0.0, 0.08], handR: [0.32, 1.25, 0.45], handL: [-0.4, 0.45, 0.3], face: F("lid", "o", [0.3, -0.4], -0.1, 0.12) }),
], (g, set) => { feetOf(g, [[0.98, 0.72], [-0.74, 0.62]]); const c = thing(g, "crate", 1.05, { ...PX, hide: ["lid"] } as typeof PX), n = nikel(11), s = batu(g, 0.44), cu = thing(g, "cushion", 1.6), st_ = thing(g, "work_stool", 1.0), one = nikel(1), z = halo("#eef4ff", 0.6, 0.5), sel = new THREE.Mesh(new THREE.SphereGeometry(0.27, 30, 16, 0, 2 * PI, 0, PI / 2), toon({ color: "#e0553a", side: THREE.DoubleSide })); c.position.set(0.95, 0, 1.4); n.position.set(0.95, 0.46, 1.4); n.scale.setScalar(1.05); st_.position.set(-0.1, 0, 1.35); cu.position.set(-0.1, 0.5, 1.35); s.position.set(-0.1, 0.7, 1.35); s.rotation.y = 0.4; sel.visible = false; g.add(sel, n, one, z, contact(0.95, 1.4, 0.55, 0.03), contact(-0.1, 1.35, 0.36, 0.03)); return (t, Q) => { inHand(one, Q[0].handR, [0.1, 0.03, 0.05], [0, 0.3, 0]); z.position.copy(one.position); return set.userData.at(t, { fire: 0.6 }) as Glow[]; }; });

// 25 · the palace builds it a house of its own, and there it is to this day
const rumahnya = shot("keraton", HALAMAN, [CUNGKUP[0], 1, CUNGKUP[2]], 7, [CUNGKUP[0] - 0.25, 1.5, CUNGKUP[2] + 6.6], [CUNGKUP[0] - 0.05, 2.05, CUNGKUP[2] - 1], 60, [
  who(P.tamu, CUNGKUP[0] - 1.08, CUNGKUP[2] + 2.75, { turn: 0.6, lean: [0, 0.02], handR: [0.5, 1.0, 0.4], handL: [-0.35, 0.6, 0.3], face: F("ring", "o", [0.5, 0], -0.2, 0.18) }, 0, 7), who(P.abdi2, CUNGKUP[0] + 1.12, CUNGKUP[2] + 2.6, { turn: -0.55, lean: [0, 0.04], handR: [0.25, 0.55, 0.45], handL: [-0.6, 0.95, 0.4], face: F("arc", "smile", [-0.4, 0], 0, 0.12) }, 0, 5),
], (g, set) => { feetOf(g, [[CUNGKUP[0] - 1.08, CUNGKUP[2] + 2.75], [CUNGKUP[0] + 1.12, CUNGKUP[2] + 2.6]]); const s = thing(g, "meteorite", 1.2), c = thing(g, "cushion", 2.6); c.position.set(CUNGKUP[0], 0.37, CUNGKUP[2] + 0.1); s.position.set(CUNGKUP[0], 0.62, CUNGKUP[2] + 0.1); s.rotation.y = 0.3; return (t) => set.userData.at(t, { crowd: false }) as Glow[]; });

// 26 · if the sky lets another stone fall, everybody will run, all but the smith
const ulang = shot("candi", API, [0, 1, 0], 7, [0.0, 1.05, 4.2], [0, 1.95, -1.5], 68, [
  di(P.empu, 0.05, -0.6, { turn: 2.7, hip: 1.1, lean: [0, 0.12], handR: [0.85, 1.65, 0.3], handL: [-0.85, 1.65, 0.3], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0.4], 0, 0.16) }), di(P.tetangga, -0.78, 0.95, { turn: -0.1, hip: 1.05, lean: [0, 0.3], handR: [0.7, 1.4, 0.3], handL: [-0.7, 1.3, 0.4], face: F("ring", "gnash", [-0.1, 0], -0.5, 0.18) }, 5), di(P.petani2, 0.86, 0.75, { turn: 0.15, hip: 1.05, lean: [0, 0.3], handR: [0.6, 1.55, 0.2], handL: [-0.6, 1.55, 0.2], face: F("ring", "gnash", [0.1, 0], -0.5, 0.18) }, 7),
], (g, set) => { kaki(g, [[0.05, -0.6], [-0.78, 0.95], [0.86, 0.75]]); const m = meteor(1.9, 17, API0); g.add(m); return (t) => { m.at(t, [3.0, 9.8, -21]); return set.userData.at(t, { pit: 0 }) as Glow[]; }; });

export const SHOTS: Shot<Place>[] = [hook, besi, bola, lari, dekat, lubang, timang, kelapa, besar, gelar, potong, bakar, tempa, jadi, polos, tatap, nikelnya, jepit, lapis, jeruk, hitam, kilat, lupa, pabrik, rumahnya, ulang];
export const film = toonFilm<Place>({ candi, pantai, keraton, besalen, logam }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await Promise.all([loadReal(url, ["cow"]), loadVehicles(url, ["royal_warship", "perahu"])]); await film.init(gl, url); bakeCrowd(gl, CROWD); };
void [steam, PETI];
