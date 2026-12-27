// Beringin · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { bakeCrowd } from "../../kit/toon/crowd";
import { halo, sparks } from "../../kit/toon/fx";
import { loadCity } from "../../kit/toon/city";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { FPS, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { BARIS, DALAM, HIJAU, KERAMAT, KERAN, KERING, KOLAM, MALAM, MATA, PAGI, TANDON, akar, bukit, desa, kakiH, lereng, mataair } from "./sets";
import { bibit, keranjang, peti, pikul, sprig, tetes } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 36 };
type Place = "desa" | "bukit" | "akar" | "mataair";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
/** someone who stands at x, z, on a floor y m high */
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
type Tanah = (x: number, z: number) => number;
const feetOf = (g: THREE.Group, L: [number, number][], y: Tanah = () => 0) => L.forEach(([x, z]) => g.add(contact(x, z + 0.04, 0.42, y(x, z) + 0.035)));
/** someone on the slope, someone at the spring */
const naik = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, seed = 3) => who(style, x, z, k, lereng(x, z), seed), tepi = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, seed = 3) => who(style, x, z, k, kakiH(x, z), seed);
const thing = (g: THREE.Group, name: string, k = 1, o: { px: number; line: number; angle: number; hide?: string[] } = PX) => { const m = model(name, o); m.scale.setScalar(k); g.add(m); return m; };
/** a thing in a fist: its origin at the hand, moved by off (m), turned */
const inHand = (o: THREE.Object3D, hand: V3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { o.position.set(...add(m2(hand), off)); o.rotation.set(...a); };
/** a thing between two hands */
const between = (o: THREE.Object3D, p: Pose3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { const [r, l] = [m2(p.handR), m2(p.handL)]; o.position.set((r[0] + l[0]) / 2 + off[0], (r[1] + l[1]) / 2 + off[1], (r[2] + l[2]) / 2 + off[2]); o.rotation.set(...a); };
/** a rope from a to b that hangs through by sag */
const tali = (g: THREE.Group, r = 0.01) => { const m = mesh(new THREE.BufferGeometry(), toon({ color: "#d9b36a" })); m.userData.noInk = true; g.add(m); return (a: V3, b: V3, sag: number) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2 * sag, (a[2] + b[2]) / 2), new THREE.Vector3(...b)), 24, r, 8); }; };
const atOf = (set: THREE.Group, t: number, q: object = {}) => set.userData.at(t, q) as Glow[];
const kambing = (g: THREE.Group, k: number, p: V3, a: number, clip = "idle", f = 20) => { const c = realAnimal("goat", { size: k }) as unknown as THREE.Group & { at: (c: string, f: number) => void }; c.position.set(...p); c.rotation.y = a; g.add(c, contact(p[0], p[2], 0.55 * k, p[1] + 0.03, 0.36)); return (t: number) => c.at(clip, f + 30 * t); };

/** he carries the seedling on his hip like a child (the first picture and the last) */
const GENDONG: Partial<Key> = { turn: 0.12, lean: [0.03, 0.03], handR: [-0.4, 0.66, 0.55], handL: [-0.95, 0.78, 0.42], elbowR: [1, -0.5, 0.3], elbowL: [-1, -0.5, -0.1], face: F("arc", "smile", [0.5, -0.3], 0.05, 0.1) }, dekap = (b: THREE.Object3D, p: Pose3) => between(b, p, [0, -0.09, 0.03], [0.02, 0.3, -0.05]);

// 1 · the people of the village call him mad
const gila = shot("desa", PAGI, [0, 1, 0], 7, [0.1, 1.36, 3.6], [0.06, 1.36, -2], 60, [
  who(P.sadiman, -0.08, 0.72, GENDONG), who(P.juragan, 1.08, -0.7, { turn: -0.3, lean: [0.02, 0], handR: [0.86, 1.5, 0.3], handL: [-0.5, 0.35, 0.3], face: F("ring", "laugh", [-0.5, 0], -0.1, 0.16) }, 0, 5), who(P.budhe, -1.06, -0.75, { turn: 0.35, lean: [0.04, 0.02], handR: [0.5, 0.4, 0.25], handL: [-0.86, 1.5, 0.3], face: F("ring", "o", [0.5, 0], -0.2, 0.18) }, 0, 7),
], (g, set) => { feetOf(g, [[-0.08, 0.72], [1.08, -0.7], [-1.06, -0.75]]); const b = bibit(1.15, { h: 0.46 }); g.add(b); return (t, Q) => { dekap(b, Q[0]); return atOf(set, t, { hijau: 0 }); }; });

// 2 · he sells his goats, only to buy seedlings
const jual = shot("desa", PAGI, [-0.2, 1, -1], 7, [0.0, 1.32, 4.1], [0.0, 1.12, -2], 60, [
  who(P.sadiman, -0.78, 0.3, { turn: 0.3, lean: [0, 0.02], handR: [0.4, 0.05, 0.55], handL: [-0.4, 0.05, 0.55], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: F("arc", "smile", [0.2, -0.4], 0.05, 0.1) }), who(P.pembeli, 1.0, -0.35, { turn: -0.35, lean: [0.06, 0], handR: [0.62, 0.5, 0.4], handL: [-0.5, 0.35, 0.2], face: F("ring", "o", [-0.6, -0.1], -0.2, 0.18) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.78, 0.3], [1.0, -0.35]]); const c = peti(0.62), k1 = kambing(g, 0.72, [0.32, 0, 0.15], -0.75), k2 = kambing(g, 0.62, [0.2, 0, -1.35], -0.4, "idle", 50), r1 = tali(g), r2 = tali(g); g.add(c); return (t, Q) => { between(c, Q[0], [0, -0.12, 0.05], [0, 0.18, 0]); k1(t); k2(t); const h = m2(Q[1].handR); r1(h, [0.1, 0.56, 0.42], 0.13); r2(h, [0.12, 0.5, -1.1], 0.16); return atOf(set, t); }; });

// 3 · Wonogiri, Central Java, the 1990s
const wonogiri = shot("desa", PAGI, [0, 2, -10], 46, [3.4, 10.5, 22], [-3, 7.5, -30], 62, [who(P.sadiman, 0.6, 1.6, { turn: 0.2, handR: [0.4, 0.5, 0.4], handL: [-0.4, 0.4, 0.4], face: F("arc", "smile") }), who(P.warga2, -3.4, -0.5, { turn: 1.0, handR: [0.4, 0.3, 0.4] }, 0, 5)], (g, set) => { feetOf(g, [[0.6, 1.6], [-3.4, -0.5]]); const k = kambing(g, 0.9, [-2.2, 0, 2.2], 0.6); return (t) => { k(t); return atOf(set, t, { hijau: 0 }); }; });

// 4 · the hill over the village is bare since the fire
const gundul = shot("bukit", KERING, [0, 1, -6], 20, [0.5, 1.9, 6.6], [-0.2, 2.9, -12], 64, [naik(P.sadiman, 0.95, 2.2, { turn: 0.5, lean: [0, 0.06], handR: [0.4, 0.1, 0.15], handL: [-0.35, 1.3, 0.35], face: F("O", "frown", [-0.5, 0.2], 0.5, 0.14) })], (g, set) => { feetOf(g, [[0.95, 2.2]], lereng); return (t) => atOf(set, t, { asap: 1 }); });

// 5 · every dry season the spring dries up; even a bucket of water is hard to get
const kering = shot("mataair", KERING, [0, 0.6, -1], 7, [0.2, 1.75, 4.6], [0.1, 0.72, -2.4], 58, [
  tepi(P.budhe, -0.72, 0.45, { turn: 0.35, lean: [0.02, 0.08], handR: [-0.35, 1.0, 0.6], handL: [-1.0, 0.95, 0.45], face: F("ring", "gnash", [0.4, -0.2], 0.5, 0.12) }), tepi(P.anak, 0.52, 0.2, { turn: -0.4, lean: [-0.03, 0.1], handR: [0.45, 0.1, 0.2], handL: [-0.35, 0.5, 0.5], face: F("O", "frown", [-0.5, -0.4], 0.5, 0.14) }, 5), tepi(P.warga, 1.42, -0.35, { turn: -0.5, lean: [0, 0.08], handR: [0.45, -0.1, 0.15], handL: [-0.45, 0.2, 0.2], face: F("lid", "frown", [-0.4, -0.3], 0.4, 0.06) }, 7),
], (g, set) => { feetOf(g, [[-0.72, 0.45], [0.52, 0.2], [1.42, -0.35]], kakiH); const e = thing(g, "ember", 0.95, { ...PX, hide: ["water"] }), j = thing(g, "jeriken", 0.9), q = tetes(0.1), j2 = thing(g, "jeriken", 1.0), e2 = thing(g, "ember", 1.0, { ...PX, hide: ["water"] }); g.add(q); j2.position.set(1.2, kakiH(1.2, 1.2), 1.2); j2.rotation.y = 0.6; e2.position.set(-1.35, kakiH(-1.35, 1.15), 1.15); g.add(contact(1.2, 1.2, 0.24, kakiH(1.2, 1.2) + 0.03), contact(-1.35, 1.15, 0.22, kakiH(-1.35, 1.15) + 0.03)); return (t, Q) => { between(e, Q[0], [0.0, 0.17, 0.06], [0.3, 0, -2.5]); q.position.set(e.position.x + 0.2, e.position.y - 0.42, e.position.z + 0.05); inHand(j, Q[2].handR, [0, -0.33, 0], [0, 0.5, 0]); return atOf(set, t, {}); }; });

// 6 · Mbah Sadiman, a farmer, climbs the hill with a hoe and banyan seedlings
const mendaki = shot("bukit", KERING, [0, 1, 0], 7, [-0.35, 0.62, 3.9], [0.06, 1.5, -3], 60, [naik(P.sadimanCaping, 0.02, 0.55, { turn: 0.25, lean: [0.02, 0.14], handR: [0.5, 1.02, 0.28], handL: [-0.42, 0.35, 0.72], face: F("lid", "smile", [0.2, 0.2], -0.2, 0.08, { sweat: 0.5 }) })], (g, set) => { feetOf(g, [[0.02, 0.55]], lereng); const p = pikul(0.88), c = thing(g, "cangkul", 1.0); g.add(p); return (t, Q) => { const h = Q[0].hips; p.position.set(h[0] / 2, h[1] / 2 + 0.5, h[2] / 2 - 0.06); p.rotation.set(0, 0.12, -0.03); p.swing(t); inHand(c, Q[0].handL, [0, 0.06, 0.03], [0.05, 0.9, 0.1]); return atOf(set, t, { asap: 0.35 }); }; });

// 7 · why banyan?
const kenapa = shot("bukit", KERING, [0, 1, 0], 5, [0.0, 1.16, 2.75], [-0.02, 1.22, -1], 54, [naik(P.sadimanCaping, 0.16, 0.35, { turn: -0.05, lean: [0, 0.06], handR: [0.62, 0.72, 0.8], handL: [-0.5, 0.35, 0.3], elbowR: [1, -0.4, 0], face: F("ring", "o", [-0.4, -0.15], -0.25, 0.22) })], (g, set) => { feetOf(g, [[0.16, 0.35]], lereng); const b = bibit(1.05); g.add(b); return (t, Q) => { inHand(b, Q[0].handR, [-0.03, -0.04, 0.05], [0.05, 0.6, 0.04]); return atOf(set, t); }; });

// 8 · because its roots keep the water in the ground
const menyimpan = shot("akar", DALAM, [0, -2, 0], 8, [0.1, -2.1, 9.2], [0.0, -1.9, -1], 60, [who(P.sadiman, 0.95, -0.55, { turn: -0.35, lean: [0, 0.12], handR: [0.55, 0.2, 0.55], handL: [-0.55, 0.3, 0.25], face: F("ring", "laugh", [-0.4, -0.5], -0.15, 0.16) }, 0.02)], (g, set) => { feetOf(g, [[0.95, -0.55]]); return (t) => atOf(set, t, { air: 1 }); });

// 9 · but a banyan bears no fruit one could sell
const tidakBerbuah = shot("desa", PAGI, [0, 1, 0], 6, [0.0, 1.36, 3.7], [0.0, 1.16, -2], 58, [
  who(P.sadiman, -0.72, 0.25, { turn: 0.3, lean: [0.02, 0], handR: [0.45, 0.3, 0.3], handL: [-0.72, 0.7, 0.55], face: F("ring", "line", [0.5, -0.1], -0.15, 0.16) }), who(P.juragan, 0.74, 0.2, { turn: -0.3, lean: [-0.02, 0.02], handR: [0.5, 0.05, 0.55], handL: [-0.6, 0.55, 0.3], face: F("lid", "laugh", [-0.5, -0.1], 0.3, 0.05) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.72, 0.25], [0.74, 0.2]]); const b = bibit(1.0), k = keranjang(0.9); g.add(b, k); return (t, Q) => { inHand(b, Q[0].handL, [0.02, -0.04, 0.05], [0, 0.5, -0.05]); inHand(k, Q[1].handR, [-0.02, -0.32, 0.08], [0, 0.3, 0]); return atOf(set, t); }; });

// 10 · his neighbours laugh
const tertawa = shot("desa", PAGI, [0, 1, 0], 6, [0.05, 1.06, 3.7], [0.0, 1.32, -2], 60, [
  who(P.juragan, 0.0, 0.2, { turn: 0.1, lean: [0.03, -0.1], handR: [0.35, 0.25, 0.42], handL: [-0.35, 0.25, 0.42], elbowR: [1, -0.3, 0], elbowL: [-1, -0.3, 0], face: F("arc", "laugh", [0, 0.1], 0, 0.14) }), who(P.pemuda, -1.0, -0.35, { turn: 0.4, lean: [0.1, 0.14], handR: [0.55, 0.82, 0.55], handL: [-0.35, 0.2, 0.35], face: F("arc", "laugh", [0.4, 0], 0, 0.12) }, 0, 5), who(P.budhe, 1.05, -0.4, { turn: -0.35, lean: [-0.06, -0.04], handR: [0.4, 0.35, 0.3], handL: [-0.22, 1.12, 0.52], face: F("arc", "laugh", [-0.4, 0], 0, 0.12) }, 0, 7),
], (g, set) => { feetOf(g, [[0, 0.2], [-1.0, -0.35], [1.05, -0.4]]); return (t) => atOf(set, t); });

// 11 · some are afraid: a spirit lives in that tree, they say
const penunggu = shot("desa", MALAM, [KERAMAT[0], 1, KERAMAT[2] + 3], 8, [KERAMAT[0] + 0.25, 1.25, KERAMAT[2] + 6.6], [KERAMAT[0], 2.1, KERAMAT[2]], 64, [
  who(P.pemuda, KERAMAT[0] - 0.42, KERAMAT[2] + 3.7, { turn: 0.3, hip: 1.05, lean: [0.12, 0.05], handR: [0.55, 0.8, 0.35], handL: [-0.25, 0.9, 0.4], face: F("ring", "gnash", [0.5, 0.3], -0.55, 0.2, { sweat: 0.6 }) }), who(P.warga, KERAMAT[0] + 0.5, KERAMAT[2] + 3.6, { turn: -0.3, hip: 1.05, lean: [-0.12, 0.05], handR: [0.4, 1.3, 0.35], handL: [-0.5, 0.8, 0.3], face: F("ring", "gnash", [-0.5, 0.3], -0.55, 0.2) }, 0, 5),
], (g, set) => { feetOf(g, [[KERAMAT[0] - 0.42, KERAMAT[2] + 3.7], [KERAMAT[0] + 0.5, KERAMAT[2] + 3.6]]); const l = thing(g, "oil_lantern", 1.0), z = halo("#ffb64a", 0.9, 0.7); g.add(z); return (t, Q) => { inHand(l, Q[1].handR, [0, -0.36, 0.04]); z.position.copy(l.position).add(new THREE.Vector3(0, 0.16, 0.08)); return [...atOf(set, t, { malam: 1, papan: false, kandang: false }), { pos: [l.position.x, l.position.y + 0.15, l.position.z + 0.15], color: "#ffb64a", strength: 1.0, reach: 4.5 }]; }; });

// 12 · he goes on planting
const menanam = shot("bukit", KERING, [0, 0.6, 0], 5, [0.4, 1.4, 3.3], [0.02, 0.5, -0.8], 58, [naik(P.sadimanCaping, -0.42, -0.1, { turn: 0.45, hip: 0.6, lean: [0.02, 0.3], handR: [-0.35, -0.42, 0.95], handL: [-1.35, -0.38, 0.75], elbowR: [1, 0.1, 0.2], elbowL: [-1, 0.2, 0], face: F("arc", "smile", [0.5, -0.5], 0.05, 0.1) })], (g, set) => { feetOf(g, [[-0.42, -0.1]], lereng); const s = sprig(0.55), c = thing(g, "cangkul", 1.05), y = lereng(0.08, 0.32), gd = mesh(new THREE.SphereGeometry(0.2, 26, 12, 0, 6.3, 0, 1.3), toon({ color: "#8a5a38", coat: "earth" }), [0.08, y - 0.06, 0.32]); gd.scale.y = 0.62; g.add(s, gd, contact(0.08, 0.32, 0.34, y + 0.03)); [[1.15, -0.9], [-1.4, -1.6], [0.2, -2.0], [1.9, -2.6], [-0.7, -3.4]].forEach(([x, z], i) => { const q = sprig(0.55, { seed: 4 + i }); q.position.set(x, lereng(x, z), z); g.add(q, contact(x, z, 0.24, lereng(x, z) + 0.03)); }); c.position.set(0.3, lereng(0.3, 0.95) + 0.07, 0.95); c.rotation.set(0.1, 0.25, 1.52); return (t) => { s.position.set(0.08, y + 0.03, 0.32); return atOf(set, t); }; });

// 13 · one tree, then a hundred, then thousands
const ribuan = shot("bukit", KERING, [0, 0, -4], 24, [0.3, 5.4, 10.5], [0, 0.9, -9.5], 62, [naik(P.sadimanCaping, 0.75, 2.6, { turn: -0.2, handR: [0.62, 1.62, 0.1], handL: [-0.5, 0.35, 0.2], face: F("arc", "laugh") })], (g, set) => { feetOf(g, [[0.75, 2.6]], lereng); return (t) => atOf(set, t, { tanam: BARIS.length * 1.1 }); });

// 14 · the seedlings that die he replaces
const ganti = shot("bukit", KERING, [0, 0.6, 0], 5, [0.0, 1.2, 3.2], [0.0, 0.82, -1.2], 58, [naik(P.sadiman, 0.0, -0.05, { turn: 0.15, hip: 0.86, lean: [0, 0.2], handR: [0.75, 0.55, 0.55], handL: [-0.85, 0.25, 0.6], face: F("lid", "frown", [0.5, -0.4], 0.45, 0.06) })], (g, set) => { feetOf(g, [[0.0, -0.05]], lereng); const mati = sprig(0.42, { dead: true }), baru = bibit(1.0); g.add(mati, baru); const L = [[-1.15, -0.8, 1], [1.35, -1.5, 0], [-0.5, -1.9, 1], [-1.75, -2.6, 0], [0.7, -3.0, 1]].map(([x, z, d], i) => { const q = sprig(0.55, { dead: !!d, seed: 4 + i }); q.position.set(x, lereng(x, z), z); if (d) q.rotation.z = -0.4; g.add(q, contact(x, z, 0.22, lereng(x, z) + 0.03)); return q; }); void L; return (t, Q) => { inHand(baru, Q[0].handR, [0, -0.04, 0.05], [0, 0.5, 0]); inHand(mati, Q[0].handL, [0, -0.1, 0.04], [0.1, 0, 0.75]); return atOf(set, t, {}); }; });

// 15 · year after year goes by, and slowly the hill turns green
const tahun = shot("bukit", HIJAU, [0, 1, -4], 18, [0.15, 1.5, 4.0], [0.0, 2.2, -7], 66, [naik(P.sadimanAbu, 0.0, 1.0, { turn: 0.1, lean: [0, 0.02], handR: [0.5, 0.55, 0.32], handL: [-0.55, 0.3, 0.2], face: F("arc", "smile", [0.2, 0.2], 0.05, 0.1) })], (g, set) => { feetOf(g, [[0, 1.0]], lereng); const c = thing(g, "cangkul", 1.05); return (t, Q) => { inHand(c, Q[0].handR, [0, 0.02, 0.03], [0, -0.3, 0]); return atOf(set, t, { hijau: 0.46, tanam: 1400 }); }; });

// 16 · then one day, at the foot of the hill, water comes out of the ground
const keluar = shot("mataair", HIJAU, [0, 0.6, -1.5], 7, [0.0, 1.25, 3.9], [0.0, 0.8, -3.2], 58, [tepi(P.sadimanAbu, -0.76, 0.5, { turn: 0.6, hip: 0.92, lean: [0, 0.2], handR: [0.7, 0.55, 0.45], handL: [-0.5, 1.0, 0.3], face: F("ring", "o", [0.6, -0.2], -0.35, 0.24) })], (g, set) => { feetOf(g, [[-0.76, 0.5]], kakiH); return (t) => atOf(set, t, { hijau: 0.8, air: [0.5, 0, 0] }); });

// 17 · a spring
const mata = shot("mataair", HIJAU, [0, 0.6, -1.5], 7, [0.05, 1.5, 4.5], [0.05, 1.05, -3.4], 60, [
  tepi(P.sadimanAbu, -0.85, 0.75, { turn: 0.25, lean: [-0.03, -0.06], handR: [0.75, 1.6, 0.15], handL: [-0.75, 1.55, 0.15], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0.2, 0.3], 0, 0.16) }), tepi(P.anak, 0.95, 0.65, { turn: -0.3, lean: [0.02, -0.02], handR: [0.7, 1.35, 0.2], handL: [-0.65, 1.5, 0.2], face: F("arc", "laugh", [-0.3, 0], 0, 0.14) }, 5),
], (g, set) => { feetOf(g, [[-0.85, 0.75], [0.95, 0.65]], kakiH); return (t) => atOf(set, t, { hijau: 1, air: 1, sawah: 1 }); });

// 18 · then more of them, in other places
const lain = shot("mataair", HIJAU, [0, 1, -2], 14, [-2.2, 2.9, 4.8], [0.1, 0.55, -2.6], 60, [tepi(P.sadimanAbu, -1.55, 1.2, { turn: 0.5, lean: [0, 0.05], handR: [0.75, 1.0, 0.45], handL: [-0.45, 0.3, 0.2], face: F("ring", "laugh", [0.6, 0], -0.2, 0.2) })], (g, set) => { feetOf(g, [[-1.55, 1.2]], kakiH); return (t) => atOf(set, t, { hijau: 1, air: 1, sawah: 1 }); });

// 19 · now the water runs through pipes to the houses
const pipa = shot("desa", HIJAU, [TANDON[0], 1, TANDON[2]], 7, [TANDON[0] - 0.55, 1.5, TANDON[2] + 5.4], [TANDON[0] + 0.06, 1.0, TANDON[2] - 1.4], 58, [
  who(P.budhe, TANDON[0] - 0.72, TANDON[2] + 1.25, { turn: 0.55, lean: [0.02, 0.08], handR: [0.62, 0.02, 0.42], handL: [-0.4, 0.45, 0.35], face: F("arc", "laugh", [0.4, -0.3], 0, 0.12) }), who(P.anak, TANDON[0] + 0.86, TANDON[2] + 1.35, { turn: -0.5, lean: [0, 0.04], handR: [0.4, 0.4, 0.3], handL: [-0.4, 0.7, 0.45], face: F("arc", "smile", [-0.5, -0.2], 0, 0.12) }, 0, 5),
], (g, set) => { feetOf(g, [[TANDON[0] - 0.72, TANDON[2] + 1.25], [TANDON[0] + 0.86, TANDON[2] + 1.35]]); const e = thing(g, "ember", 1.05), j = thing(g, "jeriken", 1.0); j.position.set(TANDON[0] + 0.42, 0, TANDON[2] + 1.85); j.rotation.y = -0.4; g.add(contact(TANDON[0] + 0.42, TANDON[2] + 1.85, 0.22, 0.03)); return (t) => { e.position.set(KERAN[0], 0.16, KERAN[2] + 0.07); return atOf(set, t, { hijau: 1, tandon: true, air: 1, papan: false }); }; });

// 19b · and waters their rice fields
const sawah = shot("mataair", HIJAU, [1, -1, 12], 26, [-0.9, 2.5, 3.6], [1.6, -2.6, 24], 62, [tepi(P.warga, 0.35, 6.9, { turn: 2.7, lean: [0, 0.05], handR: [0.5, 0.4, 0.3], handL: [-0.6, 1.4, 0.2], face: F("arc", "smile") }), tepi(P.warga2, -0.4, 13.4, { turn: 0.5, hip: 0.95, lean: [0, 0.3], handR: [0.4, -0.2, 0.5], handL: [-0.4, -0.2, 0.5], face: F("arc", "smile") }, 5), tepi(P.pembeli, 3.6, 14.4, { turn: -0.5, hip: 0.95, lean: [0, 0.3], handR: [0.4, -0.2, 0.5], handL: [-0.4, -0.2, 0.5], face: F("arc", "smile") }, 9)], (g, set) => { feetOf(g, [[0.35, 6.9]], kakiH); return (t) => atOf(set, t, { hijau: 1, air: 1, sawah: 1 }); });

// 20 · those who laughed at him now drink from his trees
const minum = shot("desa", HIJAU, [TANDON[0], 1, TANDON[2] + 1], 6, [TANDON[0] - 0.25, 1.38, TANDON[2] + 4.9], [TANDON[0] - 0.2, 1.1, TANDON[2] - 1], 56, [
  who(P.juraganTua, TANDON[0] + 0.5, TANDON[2] + 1.75, { turn: -0.25, lean: [0, -0.06], handR: [0.18, 1.24, 0.55], handL: [-0.4, 0.3, 0.35], face: F("lid", "o", [-0.5, -0.05], 0.4, 0.1) }), who(P.sadimanPutih, TANDON[0] - 0.88, TANDON[2] + 1.55, { turn: 0.4, lean: [0.02, 0], handR: [0.55, 0.62, 0.35], handL: [-0.5, 0.35, 0.2], face: F("arc", "smile", [0.5, 0], 0.05, 0.12) }, 0, 5),
], (g, set) => { feetOf(g, [[TANDON[0] + 0.5, TANDON[2] + 1.75], [TANDON[0] - 0.88, TANDON[2] + 1.55]]); const m = thing(g, "mug", 1.25), c = thing(g, "cangkul", 1.05); return (t, Q) => { inHand(m, Q[0].handR, [-0.02, -0.03, 0.05], [-0.35, 0.4, 0.45]); inHand(c, Q[1].handR, [0, 0.02, 0.03], [0, -0.3, 0]); return atOf(set, t, { hijau: 1, tandon: true, air: 1, papan: false }); }; });

// 21 · more than twenty years
const lama = shot("bukit", HIJAU, [0, 1, 0], 6, [-0.2, 1.3, 3.2], [0.06, 1.28, -2], 58, [naik(P.sadimanPutih, 0.05, 0.4, { turn: 0.12, lean: [0, 0.03], handR: [0.52, 0.62, 0.42], handL: [0.1, 0.72, 0.55], face: F("arc", "smile", [0.05, 0], 0.08, 0.12) })], (g, set) => { feetOf(g, [[0.05, 0.4]], lereng); const c = thing(g, "cangkul", 1.05); return (t, Q) => { inHand(c, Q[0].handR, [0, 0.02, 0.03], [0, -0.4, 0]); return atOf(set, t, { hijau: 1 }); }; });

// 22 · more than eleven thousand trees
const sebelasribu = shot("bukit", HIJAU, [0, 2, -20], 60, [3, 27, 30], [-2, 4, -34], 64, [naik(P.sadimanPutih, 0.1, 0.5, { turn: 0.1, handR: [0.6, 1.5, 0.2], handL: [-0.6, 1.5, 0.2], face: F("arc", "laugh") })], (g, set) => { feetOf(g, [[0.1, 0.5]], lereng); return (t) => atOf(set, t, { hijau: 1 }); });

// 23 · one man
const seorang = shot("bukit", HIJAU, [0, 1, -3], 16, [0.1, 1.2, 5.4], [0.0, 2.6, -7], 64, [naik(P.sadimanPutih, -0.08, 1.9, GENDONG)], (g, set) => { feetOf(g, [[-0.08, 1.9]], lereng); const b = bibit(1.15, { h: 0.46 }); g.add(b); return (t, Q) => { dekap(b, Q[0]); return atOf(set, t, { hijau: 1 }); }; });

export const SHOTS: Shot<Place>[] = [gila, jual, wonogiri, gundul, kering, mendaki, kenapa, menyimpan, tidakBerbuah, tertawa, penunggu, menanam, ribuan, ganti, tahun, keluar, mata, lain, pipa, sawah, minum, lama, sebelasribu, seorang];
export const film = toonFilm<Place>({ desa, bukit, akar, mataair }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await loadReal(url, ["goat"]); await film.init(gl, url); /* the paints first: the village wears them */ await loadCity(url, "kampung"); bakeCrowd(gl, CROWD); };
void [d2, sparks, KOLAM, MATA];
