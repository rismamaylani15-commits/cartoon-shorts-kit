// Gembok · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { bakeCrowd } from "../../kit/toon/crowd";
import { loadCity } from "../../kit/toon/city";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { DALAM, DZ, KABUT, KAMAR, KUNCI, LARUT, LOCK, LUBANG, OPP, PINTU, POST, REST, RIG, RIN, RS, SIANG, SIGN, TABLE, Z0, dalam, kamar, makam, pintu, toko } from "./sets";
import { SLOT, lock, plate, prizeSign } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 36 };
type Place = "toko" | "makam" | "kamar" | "dalam" | "pintu";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.035)));
/** his tool bag: leather, a brass lock */
const koper = () => { const g = new THREE.Group(), l = toon({ color: "#9a5a34" }), d = toon({ color: "#5a3222" }), y = toon({ color: "#f2c03a", spec: 0.8 }); g.add(mesh(new THREE.BoxGeometry(0.44, 0.28, 0.18), l, [0, 0.14, 0]), mesh(new THREE.BoxGeometry(0.46, 0.05, 0.2), d, [0, 0.29, 0]), mesh(new THREE.BoxGeometry(0.05, 0.3, 0.2), d, [-0.14, 0.15, 0]), mesh(new THREE.BoxGeometry(0.05, 0.3, 0.2), d, [0.14, 0.15, 0]), mesh(new THREE.TorusGeometry(0.08, 0.016, 10, 24, PI), d, [0, 0.31, 0]), mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), y, [0, 0.25, 0.1])); inkAll(g, { px: 2.2 }); return g; };
/** the true key as big as the inside of the lock: it stands at the origin with its open end towards −Z */
const raksasa = () => { const g = new THREE.Group(), k = model("bramah_key", { px: 2.6, line: 1.3, angle: 34, mats: { steel: toon({ color: "#eab23c", shade: "#a0642a", spec: 0.6 }) } }); k.scale.setScalar(208); k.rotation.x = -PI / 2; k.position.z = 208 * 0.2; g.add(k); return g; };

/** the keyhole of the clamped lock in the room */
const SL: V3 = [RIG[0], TABLE + SLOT * RS, RIG[2] + 0.13];
/** a thing that lies in a fist and points at a place: its own −Y end (three: +Z) goes to `to` */
const aim = (o: THREE.Object3D, tip: V3, hand: V3) => { o.position.set(...tip); o.lookAt(...add(tip, add(tip, hand, -1))); };
const wire = (g: THREE.Group) => { const w = model("lock_needle", PX); g.add(w); return w; };

// 1 · he shows the lock in his window
const hook = shot("toko", SIANG, [-1, 1, 0], 7, [-0.86, 1.6, 3.7], [-0.94, 1.46, -0.5], 60, [who(P.pembuat, -1.45, 0.62, { turn: 0.5, lean: [0.06, 0.03], handR: [0.85, 1.05, 0.25], handL: [-0.5, 0.35, 0.2], elbowR: [1, -0.2, 0], face: F("arc", "laugh", [0.5, 0], 0, 0.12) })], (g, set) => { feetOf(g, [[-1.45, 0.62]]); return (t) => set.userData.at(t) as Glow[]; });

// 2 · two hundred gold coins, and a lock no wider than a hand
const koin = shot("toko", SIANG, [-0.8, 1, -0.5], 3, [-0.52, 1.38, 0.62], [-0.78, 1.33, -0.6], 56, [], (_g, set) => (t) => set.userData.at(t) as Glow[]);

// 3 · for years they come and try: nobody wins
const coba = shot("toko", SIANG, [0, 1, 1.5], 8, [-0.05, 1.8, 6.7], [0.0, 1.35, 0], 58, [
  who(P.pencoba, -0.62, 1.55, { turn: 0.45, lean: [0.1, 0.12], handRAt: d2([-0.2, 1.0, 1.95]), handLAt: d2([-0.3, 0.92, 1.95]), face: F("line", "gnash", [0.3, -0.4], 0.35, 0) }), who(P.pencoba3, 0.55, 1.35, { turn: -0.4, handR: [0.5, 1.2, 0.35], handL: [-0.5, 0.9, 0.4], face: F("ring", "o", [-0.4, -0.2], -0.2, 0.12) }, 0, 5), who(P.pencoba4, 1.22, 0.9, { turn: -0.5, handR: [0.35, 0.9, 0.4], handL: [-0.35, 0.9, 0.4], face: F("lid", "frown", [-0.4, 0], 0.2, 0.02) }, 0, 7), who(P.pencoba5, -1.4, 0.95, { turn: 0.5, lean: [-0.04, 0], handR: [0.25, 1.55, 0.3], handL: [-0.55, 0.4, 0.2], face: F("O", "wavy", [0.4, 0], -0.2, 0.1) }, 0, 9),
], (g, set) => { feetOf(g, [[-0.62, 1.55], [0.55, 1.35], [1.22, 0.9], [-1.4, 0.95]]); const l = put(lock({ px: 2.4 }), [-0.02, 0.86, 1.98], -0.2), w = wire(g); l.scale.setScalar(1.4); const b = put(model("barrel", PX), [0.0, 0, 1.95]); b.scale.setScalar(0.93); g.add(b, l, contact(0, 1.95, 0.55, 0.03)); return (t, Q) => { aim(w, [-0.04, 1.01, 2.1], m2(Q[0].handR)); return set.userData.at(t, { bare: true }) as Glow[]; }; });

// 4 · he dies, and his lock is still shut
const mati = shot("makam", KABUT, [0, 0.8, 0], 8, [-0.85, 1.05, 3.35], [0.1, 1.12, 0], 58, [], (_g, set) => () => { set.userData.at(); });

// 5 · "go on, try!", laughs the heir
const tawa = shot("toko", SIANG, [1.8, 1, 0.8], 7, [1.75, 1.5, 3.7], [1.65, 1.5, 0], 58, [who(P.penerus, 1.9, 0.95, { turn: -0.15, lean: [0, -0.1], handR: [0.85, 1.35, 0.25], handL: [-0.95, 1.05, 0.25], elbowR: [1, 0.1, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.14) })], (g, set) => { feetOf(g, [[1.9, 0.95]]); return (t) => set.userData.at(t) as Glow[]; });

// 6 · the locksmith from America does not laugh
const datang = shot("toko", SIANG, [0, 1, 2.6], 9, [0.35, 1.5, 6.1], [0.25, 1.42, 0], 57, [who(P.hobbs, -0.18, 3.0, { turn: 0.2, handR: [0.42, 0.1, 0.1], handL: [-0.5, 0.2, 0.15], face: F("lid", "line", [0, 0], 0.3, 0.02) }), who(P.penerus, 1.02, 1.0, { turn: -0.35, lean: [0.03, -0.06], handR: [0.55, 0.9, 0.35], handL: [-0.55, 0.9, 0.35], face: F("O", "smile", [-0.4, 0], 0.05, 0.12) }, 0, 5)], (g, set) => { feetOf(g, [[-0.18, 3.0], [1.02, 1.0]]); const bag = koper(); g.add(bag); return (t, Q) => { const h = m2(Q[0].handR); bag.position.set(h[0], h[1] - 0.42, h[2] + 0.03); return set.userData.at(t) as Glow[]; }; });

// 7 · one room, thirty days
const kamar_ = shot("kamar", KAMAR, [0, 1, 0], 6, [0.1, 1.72, 2.72], [0.1, 1.3, -0.6], 72, [who(P.hobbs, -0.5, 0.7, { turn: 0.45, handR: [0.55, 0.5, 0.25], handL: [-0.5, 0.35, 0.15], face: F("lid", "line", [0.4, -0.1], 0.2, 0.04) }), who(P.penerus, 0.95, -0.85, { turn: -0.4, handR: [0.4, 0.95, 0.4], handL: [-0.65, 1.3, 0.3], face: F("arc", "smile", [-0.4, 0], 0, 0.12) }, 0, 5)], (g, set) => { feetOf(g, [[-0.5, 0.7], [0.95, -0.85]]); return (t) => set.userData.at(t, { day: 1 }) as Glow[]; });

// 8 · the true key is sealed
const segel = shot("kamar", KAMAR, [-1.6, 1.4, -2.4], 3, [-1.75, 1.82, -1.72], [-1.93, 1.86, -2.9], 58, [], (_g, set) => (t) => set.userData.at(t, { day: 1 }) as Glow[]);

// 9 · only the keyhole can be seen: a needle goes in
const jarum = shot("kamar", KAMAR, [0, 1, 0], 4, [0.1, 1.5, 2.7], [-0.2, 1.2, -0.1], 54, [who(P.hobbs, -0.62, 0.62, { turn: 0.75, lean: [0.12, 0.08], handRAt: d2([SL[0] - 0.02, SL[1] + 0.05, SL[2] + 0.3]), handLAt: d2([-0.3, 0.96, 0.42]), face: F("lid", "line", [0.1, -0.5], 0.3, 0.0) })], (g, set) => { const n = wire(g); return (t, Q) => { aim(n, [SL[0] + 0.02, SL[1] + 0.02, SL[2] - 0.03], m2(Q[0].handR)); return set.userData.at(t, { day: 3 }) as Glow[]; }; });

// 10 · crack: the inside begins to turn
const krek = shot("kamar", LARUT, [0, 1, 0], 4, [0.15, 1.45, 2.5], [-0.2, 1.22, -0.1], 53, [who(P.hobbs, -0.56, 0.52, { turn: 0.6, lean: [-0.02, -0.04], handRAt: d2([0.06, SL[1] - 0.05, SL[2] + 0.3]), handL: [-0.7, 1.25, 0.35], elbowR: [1, -0.1, 0], elbowL: [-1, -0.1, 0], face: F("ring", "o", [0.5, -0.3], -0.3, 0.16) })], (g, set) => { const n = model("lock_hook", PX); g.add(n); return (t, Q) => { aim(n, [SL[0], SL[1] - 0.02, SL[2] - 0.02], m2(Q[0].handR)); return set.userData.at(t, { day: 12, turn: 0.35, night: true }) as Glow[]; }; });

// 11 · inside: eighteen iron slides in a ring
const isi = shot("dalam", DALAM, [0, 0, 0], 11, [2.6, 2.6, 12.2], [-0.35, -0.1, -1.5], 70, [], (_g, set) => (t) => set.userData.at(t) as Glow[]);

// 12 · like eighteen doors that open at once
const pintu_ = shot("pintu", PINTU, [0, 1, -3], 10, [0.15, 1.75, 4.6], [0, 1.45, -8], 62, [who(P.hobbs, 0.0, 0.4, { turn: PI, handR: [0.8, 1.5, 0.2], handL: [-0.8, 1.5, 0.2], face: F("arc", "laugh") })], (g, set) => { feetOf(g, [[0, 0.4]]); return (t) => set.userData.at(t, () => 0.85) as Glow[]; });

// 13 · the true key pushes all of them at once
const kunci = shot("dalam", DALAM, [0, 0, 2], 12, [9.6, 2.2, 7.6], [-0.6, -0.1, 4.3], 64, [], (g, set) => { const k = raksasa(); g.add(k); return (t) => { k.position.z = 6.7; return set.userData.at(t, { off: () => 0, cut: true }) as Glow[]; }; });

// 14 · without it he must feel them one by one
const raba = shot("dalam", DALAM, [0, 2, 1], 9, [1.5, 3.2, 6.9], [-0.05, 3.1, 0], 60, [who(P.hobbs, 0.0, 2.2, { turn: 0.35, lean: [0.02, -0.06], handR: [0.5, 2.15, 0.2], handL: [-0.55, 1.9, 0.25], elbowR: [1, 0.2, 0], face: F("lid", "line", [0.2, 0.6], 0.2, 0.05) }, POST)], (g, set) => { feetOf(g, [[0, 2.2, POST]]); return (t) => set.userData.at(t, { off: (i) => (i < 5 ? 0 : REST[i]) }) as Glow[]; });

// 15 · the false notches: they feel right, and are a trap
const palsu = shot("dalam", DALAM, [0, 4, 0], 6, [1.35, 2.95, 4.3], [-0.1, 3.75, -0.5], 60, [who(P.hobbs, -0.35, 1.0, { turn: 0.7, lean: [0.04, -0.05], handR: [0.55, 1.75, 0.3], handL: [-0.7, 1.4, 0.3], face: F("ring", "wavy", [0.3, 0.6], -0.3, 0.14) }, POST - 0.03)], (_g, set) => (t) => set.userData.at(t, { off: (i) => (i === 0 ? 1.5 : i < 3 ? 0 : REST[i]) }) as Glow[]);

// 16 · every measure scratched on a brass plate
const ukur = shot("kamar", LARUT, [0, 1, 0.3], 4, [0.2, 1.5, 2.6], [-0.08, 1.18, -0.1], 52, [who(P.hobbs, -0.36, 0.6, { turn: 0.35, lean: [0.05, 0.12], handRAt: d2([0.12, 1.12, 0.92]), handLAt: d2([-0.26, 0.98, 0.95]), face: F("lid", "smile", [0, -0.6], 0.15, 0.05) })], (g, set) => { const p = plate(0.44), n = wire(g); g.add(p); return (t, Q) => { const h = m2(Q[0].handL); p.position.set(h[0] + 0.24, h[1] + 0.05, h[2] + 0.07); p.rotation.set(-0.5, 0, 0.05); p.at(11); aim(n, [p.position.x + 0.06, p.position.y + 0.02, p.position.z + 0.03], m2(Q[0].handR)); return set.userData.at(t, { day: 15, night: true }) as Glow[]; }; });

// 17 · click! the judges see it: open, and not a scratch
const klik = shot("kamar", KAMAR, [0, 1, 0], 6, [0.05, 1.6, 2.35], [0.02, 1.34, -0.6], 62, [who(P.hobbs, -0.4, -0.7, { turn: 0.25, lean: [0, -0.03], handR: [0.55, 0.75, 0.35], handL: [-0.55, 0.35, 0.2], face: F("lid", "smile", [0, 0], 0.05, 0.1) }), who(P.juri, 0.36, -0.72, { turn: -0.25, lean: [-0.05, 0.1], handR: [0.4, 1.1, 0.4], handL: [-0.4, 1.1, 0.4], face: F("ring", "o", [-0.4, 0.2], -0.2, 0.16) }, 0, 5), who(P.juri2, 0.98, -0.95, { turn: -0.5, lean: [-0.08, 0.08], handR: [0.4, 1.35, 0.35], handL: [-0.5, 0.5, 0.2], face: F("O", "laugh", [-0.5, 0], -0.1, 0.12) }, 0, 7), who(P.juri3, -0.98, -0.95, { turn: 0.5, lean: [0.06, 0.06], handR: [0.55, 1.45, 0.3], handL: [-0.55, 1.45, 0.3], face: F("arc", "laugh", [0.5, 0], 0, 0.12) }, 0, 9)], (g, set) => { feetOf(g, [[-0.4, -0.7], [0.36, -0.72], [0.98, -0.95], [-0.98, -0.95]]); const l = lock({ px: 2.6, line: 1.3 }); l.scale.setScalar(1.7); put(l, [0.08, TABLE, 0.06], -0.15); g.add(l); return (t) => { const G = set.userData.at(t, { day: 16 }) as Glow[]; set.userData.rig.visible = set.userData.arm.visible = false; l.at({ open: 1, turn: 1 }); return G; }; });

// 18 · the shop complains, and pays all of it
const bayar = shot("toko", SIANG, [1.4, 1, 1.4], 7, [1.35, 1.6, 4.6], [1.3, 1.32, 0], 57, [who(P.penerus, 2.0, 1.15, { turn: -0.55, lean: [0, 0.08], handRAt: d2([1.52, 0.98, 1.66]), handLAt: d2([1.75, 0.98, 1.72]), face: F("line", "gnash", [-0.4, 0], 0.45, 0) }), who(P.hobbs, 0.72, 1.3, { turn: 0.45, handRAt: d2([1.0, 0.95, 1.75]), handLAt: d2([1.2, 0.92, 1.8]), face: F("lid", "smile", [0.4, 0], 0.05, 0.1) }, 0, 5)], (g, set) => { feetOf(g, [[2.0, 1.15], [0.72, 1.3]]); const s = put(model("gold_sack", PX), [1.36, 0.78, 1.74], 0.2); s.scale.setScalar(0.72); g.add(s); return (t) => set.userData.at(t, { bare: true }) as Glow[]; });

// 19 · somebody signs up: the challenge is pulled out of the window
const cabut = shot("toko", SIANG, [-0.8, 1, 0], 7, [-0.8, 1.62, 3.6], [-0.85, 1.5, -0.4], 58, [who(P.penerus, -1.5, -1.3, { turn: 0.2, lean: [0.05, 0.08], handRAt: d2([SIGN[0] + 0.0, 1.86, -0.98]), handL: [-0.6, 1.5, 0.3], face: F("ring", "gnash", [-0.3, 0], -0.35, 0.14) }, 0.72), who(P.pencoba2, -0.22, 0.75, { turn: -0.45, handR: [0.75, 1.75, 0.2], handL: [-0.5, 0.4, 0.2], face: F("arc", "laugh", [-0.5, 0], 0, 0.12) }, 0, 5)], (g, set) => { feetOf(g, [[-0.22, 0.75]]); /* he stands on a crate */ const c = put(model("crate", PX), [-1.5, 0.16, -1.3], 0.2); c.scale.set(1, 0.56 / 0.55, 1); g.add(c); return (t) => set.userData.at(t, { sign: 0.3 }) as Glow[]; });

// 5b · the street from the air: London
const jalan = shot("toko", SIANG, [0, 1, 6], 40, [-15.5, 6.8, 8.6], [4, 2.2, 1.5], 66, [who(P.hobbs, -7.4, 5.4, { turn: 1.2, handR: [0.42, 0.1, 0.1], handL: [-0.5, 0.3, 0.3], feet: { width: 0.4, stagger: 0.6 }, face: F("lid", "line", [0.4, 0], 0.3, 0.02) }, -0.1)], (g, set) => { feetOf(g, [[-7.4, 5.4, -0.09]]); const bag = koper(); g.add(bag); return (t, Q) => { const h = m2(Q[0].handR); bag.position.set(h[0], h[1] - 0.42, h[2] + 0.03); return set.userData.at(t) as Glow[]; }; });

export const SHOTS = [hook, koin, coba, mati, tawa, jalan, datang, kamar_, segel, jarum, krek, isi, pintu_, kunci, raba, palsu, ukur, klik, bayar, cabut];
export const film = toonFilm<Place>({ toko, makam, kamar, dalam, pintu }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await film.init(gl, url); /* the paints first: the town wears them */ await loadCity(url, "oldtown"); bakeCrowd(gl, CROWD); };
void [DZ, KUNCI, LOCK, LUBANG, OPP, RIN, Z0, prizeSign];
