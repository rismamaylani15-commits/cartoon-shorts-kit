// Kentang · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { bakeCrowd } from "../../kit/toon/crowd";
import { loadCity } from "../../kit/toon/city";
import { loadReal } from "../../kit/toon/real_animals";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import { seated, onHead } from "../../kit/drawn/actions";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { AULA, BOX, CZ, DEEP, DESA, HARTA, KIOS, KURSI, MAKAM, MALAM, MATA, PACEKLIK, PENJARA, POTONG, SIANG, TAKHTA, TANAH, TERIK, TZ, aula, desa, ladang, makam, penjara, spuds, tanah } from "./sets";
import { blossom } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 36 };
type Place = "ladang" | "desa" | "penjara" | "aula" | "tanah" | "makam";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
/** somebody who sits: x, z of the middle of the seat, its height, the floor under the feet (m) */
const sits = (style: DrawnStyle, x: number, z: number, seat: number, k: Partial<Key>, floor = 0, seed = 3): Actor => ({ ...who(style, x, z, k, 0, seed), fix: (p) => seated(p, { on: [2 * x, 2 * seat, 2 * z], floor: 2 * floor }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.035)));
const thing = (g: THREE.Group, name: string, k = 1) => { const m = model(name, PX); m.scale.setScalar(k); g.add(m); return m; };
/** a thing in a fist: its origin at the hand, moved by off (m), turned */
const inHand = (o: THREE.Object3D, hand: V3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { o.position.set(...add(m2(hand), off)); o.rotation.set(...a); };
const crownOf = (g: THREE.Group, style: DrawnStyle) => { const c = thing(g, "crown", 1.05); return (p: Pose3, cam: V3) => { const h = onHead(p, style, cam, 0.37); c.position.set(...m2(h.p)); c.rotation.set(0, Math.atan2(cam[0] - c.position.x, cam[2] - c.position.z), h.tilt); }; };
const spud = (g: THREE.Group, k = 1.25) => thing(g, "potato", k);

// 1 · he lets soldiers guard a field of potatoes
const hook = shot("ladang", SIANG, [0, 1, 0], 9, [0.05, 1.62, 6.7], [0.02, 1.42, 0], 60, [
  who(P.apoteker, 0.0, 3.35, { turn: 0.1, lean: [0, -0.03], handR: [0.95, 1.05, 0.25], handL: [-0.5, 0.35, 0.2], elbowR: [1, -0.2, 0], face: F("arc", "smile", [-0.2, 0], 0.05, 0.1) }), who(P.tentara, -1.22, 2.0, { turn: 0.1, handR: [0.42, 0.62, 0.3], handL: [-0.4, 0.08, 0.05], face: F("lid", "line", [0, 0], 0.3, 0) }, 0, 5), who(P.tentara2, 1.3, 2.05, { turn: -0.1, handR: [0.42, 0.62, 0.3], handL: [-0.4, 0.08, 0.05], face: F("lid", "line", [0, 0], 0.3, 0) }, 0, 7),
], (g, set) => { feetOf(g, [[0, 3.35], [-1.22, 2.0], [1.3, 2.05]]); const a = thing(g, "musket"), b = thing(g, "musket"); return (t, Q) => { inHand(a, Q[1].handR); inHand(b, Q[2].handR); return set.userData.at(t) as Glow[]; }; });

// 2 · food for pigs
const babi = shot("desa", DESA, [-2.6, 0.6, -1.4], 5, [-2.2, 1.5, 4.1], [-2.35, 1.0, -2], 56, [who(P.petani, -1.42, 0.7, { turn: -0.45, handR: [0.85, 0.5, 0.45], handL: [-0.4, 0.3, 0.25], elbowR: [1, -0.2, 0], face: F("arc", "laugh", [-0.4, -0.3], 0, 0.1) })], (g, set) => { feetOf(g, [[-1.42, 0.7]]); return (t) => set.userData.at(t); });

// 3 · some are sure: it gives you leprosy
const kusta = shot("desa", DESA, [0.8, 1, 0], 6, [0.75, 1.5, 4.7], [0.62, 1.3, -1], 58, [
  who(P.topi_merah, 0.45, 0.75, { turn: -0.35, handR: [0.7, 1.0, 0.4], handL: [-0.4, 0.2, 0.15], elbowR: [1, -0.3, 0], face: F("O", "wavy", [-0.5, 0.1], -0.3, 0.12) }), who(P.nenek, -0.55, 0.05, { turn: 0.5, lean: [0, -0.16], handR: [0.55, 1.25, 0.45], handL: [-0.6, 1.2, 0.4], face: F("ring", "o", [0.5, 0.1], -0.35, 0.18) }, 0, 5), who(P.ibu, 1.55, 0.1, { turn: -0.6, lean: [0, -0.14], handR: [0.2, 1.05, 0.4], handL: [-0.35, 1.2, 0.35], face: F("ring", "gnash", [-0.5, 0], -0.3, 0.16) }, 0, 7),
], (g, set) => { feetOf(g, [[0.45, 0.75], [-0.55, 0.05], [1.55, 0.1]]); const p = spud(g, 1.5); return (t, Q) => { inHand(p, Q[0].handR, [0, 0.07, 0.03], [0.2, 0.4, 0.2]); return set.userData.at(t); }; });

// 4 · a prisoner of war: every day potatoes
const sel = shot("penjara", PENJARA, [0, 1, 0], 5, [0.2, 1.6, 2.2], [0.05, 1.12, -1.2], 74, [
  who(P.tawanan, -0.55, 0.0, { turn: 0.35, lean: [0, 0.08], handRAt: d2([-0.45, 0.82, 0.34]), handLAt: d2([-0.2, 0.82, 0.34]), face: F("ring", "frown", [0.1, -0.6], -0.3, 0.1) }), who(P.sipir, 0.72, -1.05, { turn: -0.3, handR: [0.8, 0.95, 0.35], handL: [-0.45, 0.3, 0.2], face: F("lid", "smile", [-0.4, -0.1], 0.35, 0.02) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.55, 0.0], [0.72, -1.05]]); const b = thing(g, "tin_bowl", 1.35); b.position.set(-0.325, 0.78, 0.37); g.add(spuds([{ p: [-0.38, 0.86, 0.36], k: 0.8, a: [0, 0.5, 0] }, { p: [-0.27, 0.86, 0.39], k: 0.75, a: [0.4, 1.6, 0] }, { p: [-0.32, 0.92, 0.35], k: 0.7, a: [0, 2.6, 0.3] }], 2.2)); return (t) => set.userData.at(t) as Glow[]; });

// 5 · not ill at all: stronger than before
const sehat = shot("penjara", PENJARA, [0, 1, 0], 5, [0.05, 1.45, 2.2], [-0.02, 1.12, -1.2], 70, [who(P.tawanan, 0.0, 0.05, { turn: 0, lean: [0, -0.06], handR: [0.95, 1.5, 0.15], handL: [-0.95, 1.5, 0.15], elbowR: [1, 0.15, 0], elbowL: [-1, 0.15, 0], face: F("arc", "laugh", [0, 0], 0.05, 0.12) })], (g, set) => { feetOf(g, [[0, 0.05]]); for (let i = 0; i < 6; i++) { const b = thing(g, "tin_bowl", 1.2); b.position.set(0.95 + 0.012 * (i % 3), 0.015 + 0.072 * i, 0.32); } return (t) => set.userData.at(t) as Glow[]; });

// 6 · twenty dishes, all of them potatoes
const NOB = [P.bangsawan, P.bangsawan2, P.bangsawan3, P.bangsawan4], guests = (face: (i: number) => Face, hands: (i: number) => Partial<Key>): Actor[] => KURSI.map(([s, z], i) => sits(NOB[(i + (s > 0 ? 2 : 0)) % 4], s * 1.12, z, 0.47, { turn: -s * PI / 2 + s * 0.35, ...hands(i), face: face(i) }, 0, 3 + i));
const jamuan = shot("aula", AULA, [0, 1, 3], 8, [0.0, 2.5, 9.0], [0, 0.95, 2.4], 60, [...guests((i) => F(i % 2 ? "ring" : "O", i % 3 ? "o" : "smile", [0, -0.3], -0.15, 0.14), (i) => ({ handR: [0.4, 0.85, 0.5], handL: [-0.4, i % 2 ? 0.85 : 1.1, 0.5] })), who(P.apoteker, 0.0, 0.25, { turn: 0, handR: [1.05, 1.1, 0.2], handL: [-1.05, 1.1, 0.2], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.12) }, 0, 20)], (g, set) => { feetOf(g, [[0, 0.25]]); return (t) => set.userData.at(t) as Glow[]; });

// 7 · the nobles are full
const kenyang = shot("aula", AULA, [-1, 1, 3], 5, [1.35, 1.75, 5.9], [-0.95, 0.98, 3.0], 56, guests((i) => F(i % 2 ? "arc" : "lid", i % 2 ? "smile" : "line", [0, 0], 0, 0.06), () => ({ lean: [0, -0.16], handR: [0.28, 0.42, 0.42], handL: [-0.28, 0.42, 0.42] })).filter((_, i) => i < 4), (_g, set) => (t) => set.userData.at(t) as Glow[]);

// 8 · "that is pig food!"
const tolak = shot("desa", DESA, [0.6, 1, 0], 6, [0.65, 1.5, 4.4], [0.6, 1.35, -1], 58, [
  who(P.petani, 0.6, 0.9, { turn: 0, lean: [0, 0.08], handR: [0.55, 1.35, 0.75], handL: [-0.5, 0.35, 0.2], elbowR: [1, -0.2, 0], face: F("line", "gnash", [0, 0], 0.45, -0.02) }), who(P.ibu, -0.42, 0.2, { turn: 0.25, handR: [-0.1, 0.72, 0.42], handL: [0.1, 0.66, 0.46], face: F("lid", "frown", [0.2, 0], 0.4, 0) }, 0, 5), who(P.topi_merah, 1.62, 0.15, { turn: -0.25, handR: [0.6, 1.6, 0.2], handL: [-0.6, 1.5, 0.2], face: F("line", "laugh", [-0.2, 0], 0.4, 0) }, 0, 7), who(P.nenek, 0.12, -0.8, { turn: 0.1, handR: [0.45, 0.4, 0.2], handL: [-0.6, 1.5, 0.3], face: F("lid", "o", [0, 0], 0.4, 0) }, 0, 9),
], (g, set) => { feetOf(g, [[0.6, 0.9], [-0.42, 0.2], [1.62, 0.15], [0.12, -0.8]]); return (t) => set.userData.at(t); });

// 9 · he asks the king for land
const RAJA = (k: Partial<Key>, x = 0): Actor => sits(P.raja, TAKHTA[0] + x, TAKHTA[2] + 0.12, 1.02, { turn: 0, handR: [0.75, 0.62, 0.35], handL: [-0.75, 0.62, 0.35], ...k }, 0.45);
const minta = shot("aula", AULA, [0, 1, -6.5], 6, [-0.55, 1.95, -3.1], [0.2, 1.6, -8.2], 58, [RAJA({ handR: [0.95, 1.25, 0.4], elbowR: [1, -0.2, 0], face: F("lid", "smile", [0.3, -0.3], 0.1, 0.06) }), who(P.apoteker, 0.78, -6.2, { turn: PI + 0.75, lean: [0, 0.2], handR: [0.5, 0.85, 0.4], handL: [-0.6, 0.35, 0.2], face: F("arc", "smile") }, 0, 5)], (g, set) => { feetOf(g, [[0.78, -6.2]]); const crown = crownOf(g, P.raja); return (t, Q, cam) => { crown(Q[0], cam); return set.userData.at(t, { table: false, court: true }) as Glow[]; }; });

// 10 · and gets this: dry, sandy, bare
const tandus = shot("ladang", TERIK, [0, 1, 0], 9, [0.55, 1.75, 6.2], [0.1, 1.15, -1], 60, [who(P.apoteker, 0.25, 2.35, { turn: 0.25, lean: [0, 0.02], handR: [0.55, 0.75, 0.3], handL: [-0.8, 0.95, 0.3], face: F("lid", "wavy", [0.3, -0.3], -0.2, 0.08) })], (g, set) => { feetOf(g, [[0.25, 2.35]]); const h = thing(g, "garden_hoe"); return (t, Q) => { inHand(h, Q[0].handR, [0, -0.62, 0], [0, 0.4, 0.04]); return set.userData.at(t, { bare: true }) as Glow[]; }; });

// 11 · soldiers all day long
const jaga = shot("ladang", SIANG, [0, 1, 0], 9, [-1.6, 1.45, 5.7], [0.35, 1.3, -1], 60, [
  who(P.tentara, -1.15, 2.95, { turn: 0.22, handR: [0.62, 0.62, 0.15], handL: [-0.4, 0.08, 0.05], face: F("lid", "line", [0.4, 0], 0.3, 0) }), who(P.tentara3, 0.12, 2.35, { turn: 0.22, handR: [0.62, 0.62, 0.15], handL: [-0.4, 0.08, 0.05], face: F("lid", "line", [0.4, 0], 0.3, 0) }, 0, 5), who(P.tentara2, 1.4, 1.95, { turn: 0.22, handR: [0.62, 0.62, 0.15], handL: [-0.4, 0.08, 0.05], face: F("lid", "line", [0.4, 0], 0.3, 0) }, 0, 7),
], (g, set) => { feetOf(g, [[-1.15, 2.95], [0.12, 2.35], [1.4, 1.95]]); const G = [0, 1, 2].map(() => thing(g, "musket")); return (t, Q) => { G.forEach((m, i) => inHand(m, Q[i].handR)); return set.userData.at(t) as Glow[]; }; });

// 12 · "that must be something dear", they whisper
const bisik = shot("ladang", SIANG, [0, 1, 2], 9, [0.1, 1.45, 8.0], [0.05, 1.32, 0], 56, [
  who(P.ibu, -0.42, 5.35, { turn: 0.55, lean: [-0.06, 0.02], handR: [0.4, 0.3, 0.2], handL: [-0.5, 1.12, 0.3], face: F("lid", "o", [0.6, 0], 0.1, 0.1) }), who(P.topi_merah, 0.5, 5.3, { turn: -0.4, lean: [0.06, 0.02], handR: [0.4, 0.3, 0.2], handL: [-0.4, 0.3, 0.2], face: F("O", "smile", [-0.4, 0.05], -0.1, 0.14) }, 0, 5), who(P.tentara, -1.35, 2.35, { turn: 0.1, handR: [0.42, 0.62, 0.3], face: F("lid", "line", [0, 0], 0.3, 0) }, 0, 7), who(P.tentara2, 1.4, 2.35, { turn: -0.1, handR: [0.42, 0.62, 0.3], face: F("lid", "line", [0, 0], 0.3, 0) }, 0, 9),
], (g, set) => { feetOf(g, [[-0.42, 5.35], [0.5, 5.3], [-1.35, 2.35], [1.4, 2.35]]); const G = [2, 3].map(() => thing(g, "musket")); return (t, Q) => { G.forEach((m, i) => inHand(m, Q[i + 2].handR)); return set.userData.at(t) as Glow[]; }; });

// 13 · at night every guard is sent home
const pulang = shot("ladang", MALAM, [0, 1, 0], 9, [0.35, 1.75, 7.2], [-0.1, 1.55, -2], 62, [
  who(P.apoteker, 0.85, 3.7, { turn: -0.35, handR: [0.95, 1.05, 0.3], handL: [-0.45, 0.3, 0.2], elbowR: [1, -0.2, 0], face: F("arc", "smile", [-0.4, 0], 0, 0.1) }), who(P.tentara, -0.95, 3.0, { turn: -PI / 2 - 0.35, handR: [0.35, 0.95, 0.3], face: F("lid", "o", [-0.4, 0], -0.1, 0.06) }, 0, 5), who(P.tentara2, -0.05, 2.2, { turn: -PI / 2 - 0.3, handR: [0.35, 0.95, 0.3], face: F("lid", "line") }, 0, 7),
], (g, set) => { feetOf(g, [[0.85, 3.7], [-0.95, 3.0], [-0.05, 2.2]]); const G = [0, 1].map(() => thing(g, "musket")); return (t, Q) => { G.forEach((m, i) => inHand(m, Q[i + 1].handR, [0, 0, 0], [0, 0, -0.5])); return set.userData.at(t, { night: true }) as Glow[]; }; });

// 14 · one thief, two thieves, a village of thieves
const pencuri = shot("ladang", MALAM, [0, 1, -1], 9, [-0.3, 1.6, 4.6], [-0.25, 0.95, -2], 60, [
  who(P.topi_merah, -0.82, 1.45, { turn: 0.5, hip: 0.85, lean: [0, 0.2], handR: [0.4, 1.0, 0.45], handL: [-0.35, 0.75, 0.45], face: F("O", "gnash", [0.5, 0], 0.05, 0.12) }), who(P.ibu, 0.32, 1.35, { turn: -0.3, hip: 0.9, lean: [0, 0.18], handR: [0.4, 0.9, 0.45], handL: [-0.4, 0.9, 0.45], face: F("ring", "smile", [-0.5, 0], 0, 0.12) }, 0, 5), who(P.petani, -1.3, -0.46, { turn: 0.3, hip: 0.95, lean: [0, 0.14], handR: [0.4, 1.1, 0.4], handL: [-0.4, 0.8, 0.4], face: F("O", "o", [0.4, 0], 0, 0.12) }, 0.05, 7), who(P.nenek, 1.38, -0.92, { turn: -0.4, hip: 0.95, lean: [0, 0.14], handR: [0.45, 0.8, 0.4], handL: [-0.4, 1.2, 0.4], face: F("arc", "smile", [-0.4, 0], 0, 0.1) }, 0.05, 9), who(P.tukang_roti, 0.02, -1.85, { turn: 0, hip: 1.0, handR: [0.45, 1.2, 0.35], handL: [-0.45, 1.2, 0.35], face: F("O", "smile", [0, 0], 0, 0.12) }, 0.05, 11),
], (g, set) => { feetOf(g, [[-0.82, 1.45], [0.32, 1.35]]); const p = [0, 1, 2, 3, 4].map((i) => spud(g, 1.15 + 0.1 * (i % 3))), k = put(model("potato_sack", PX), [-0.2, 0.02, 1.95], 0.4); g.add(k, contact(-0.2, 1.95, 0.4, 0.03)); return (t, Q) => { p.forEach((m, i) => inHand(m, i === 3 ? Q[i].handL : Q[i].handR, [0, 0.06, 0.03], [0.2, i, 0.3])); return set.userData.at(t, { night: true, fire: 0.35 }) as Glow[]; }; });

// 15 · and he? he looks on, and smiles
const intip = shot("ladang", MALAM, [BOX[1][0], 1, 2], 5, [1.05, 1.5, 4.5], [1.9, 1.38, 1.2], 56, [who(P.apoteker, 1.52, 2.15, { turn: 0.0, lean: [0.14, 0.02], handR: [0.35, 0.5, 0.3], handL: [-0.4, 1.0, 0.25], face: F("arc", "smile", [-0.3, 0], 0.05, 0.12) })], (g, set) => { feetOf(g, [[1.52, 2.15]]); return (t) => set.userData.at(t, { night: true, fire: 0.6 }) as Glow[]; });

// 16 · a potato has eyes, and every eye can grow
const mata = shot("tanah", TANAH, [MATA[0], MATA[1], 0], 9, [MATA[0] + 1.6, MATA[1] + 0.9, 9.4], [MATA[0] + 0.15, MATA[1] - 0.45, -1], 58, [who(P.apoteker, MATA[0] + 1.35, 3.2, { turn: -0.45, handR: [0.85, 1.4, 0.25], handL: [-0.4, 0.35, 0.2], elbowR: [1, -0.1, 0], face: F("O", "laugh", [-0.4, 0.4], 0, 0.14) }, DEEP + 0.05)], (g, set) => { feetOf(g, [[MATA[0] + 1.35, 3.2, DEEP + 0.05]]); return (t) => set.userData.at(t) as Glow[]; });

// 17 · cut one in four, and four plants grow
const empat = shot("tanah", TANAH, [1.5, -1, 0], 14, [1.6, 0.4, 14.2], [1.5, -0.55, -1], 60, [], (_g, set) => (t) => set.userData.at(t) as Glow[]);

// 18 · under them the new ones hide like a treasure
const harta = shot("tanah", TANAH, [HARTA[0], HARTA[1], 0], 9, [HARTA[0] - 1.3, HARTA[1] + 1.0, 8.6], [HARTA[0], HARTA[1] + 0.15, -1], 58, [who(P.apoteker, HARTA[0] - 1.35, 3.3, { turn: 0.5, handR: [0.6, 1.35, 0.3], handL: [-0.95, 1.35, 0.3], elbowL: [-1, -0.1, 0], face: F("ring", "laugh", [0.5, 0.3], -0.1, 0.16) }, DEEP + 0.05)], (g, set) => { feetOf(g, [[HARTA[0] - 1.35, 3.3, DEEP + 0.05]]); return (t) => set.userData.at(t) as Glow[]; });

// 19 · the more they steal, the more gardens there are
const kebun = shot("desa", DESA, [0, 1, -10], 30, [3.2, 7.6, 9.6], [0.6, 0.2, -14], 62, [who(P.petani, 2.6, 1.7, { turn: 0.3, lean: [0, 0.12], handR: [0.45, 0.8, 0.45], handL: [-0.4, 0.6, 0.45], face: F("arc", "smile", [0.4, -0.3], 0, 0.1) }), who(P.nenek, 0.5, -3.2, { turn: 0.3, handR: [0.4, 0.95, 0.4], handL: [-0.4, 0.95, 0.4], face: F("arc", "laugh", [0, 0], 0, 0.1) }, 0, 5)], (g, set) => { feetOf(g, [[2.6, 1.7], [0.5, -3.2]]); const h = thing(g, "garden_hoe"), p = spud(g, 1.5); return (t, Q) => { inHand(h, Q[0].handR, [0, -0.6, 0.02], [0, 0.4, 0.06]); inHand(p, Q[1].handR, [0.06, 0.05, 0.04]); return set.userData.at(t, { gardens: true }); }; });

// 20 · the thieves work for him, for nothing
const gratis = shot("desa", DESA, [0.6, 1, 0], 7, [0.45, 1.6, 5.2], [0.55, 1.35, -1], 58, [
  who(P.apoteker, 0.55, 1.7, { turn: 0, lean: [0, -0.06], handR: [0.32, 0.62, 0.36], handL: [-0.32, 0.62, 0.36], face: F("arc", "laugh", [0, 0], 0.05, 0.12) }), who(P.topi_merah, -0.5, 0.35, { turn: -0.7, lean: [0, 0.14], handR: [0.55, 0.62, 0.35], handL: [-0.35, 0.8, 0.4], face: F("arc", "smile", [-0.3, 0], 0, 0.08) }, 0, 5), who(P.ibu, 1.62, 0.2, { turn: 0.7, lean: [0, 0.1], handR: [0.35, 0.5, 0.45], handL: [-0.35, 0.5, 0.45], face: F("arc", "smile", [0.3, 0], 0, 0.08) }, 0, 7),
], (g, set) => { feetOf(g, [[0.55, 1.7], [-0.5, 0.35], [1.62, 0.2]]); const s = thing(g, "potato_sack", 0.7), h = thing(g, "garden_hoe"); return (t, Q) => { const a = m2(Q[2].handR), b = m2(Q[2].handL); s.position.set((a[0] + b[0]) / 2 + 0.03, a[1] - 0.3, (a[2] + b[2]) / 2 + 0.02); inHand(h, Q[1].handR, [0, -0.75, 0.04], [0.1, 0, 0.16]); return set.userData.at(t, { gardens: true }); }; });

// 21 · the king wears the flower
const bunga = shot("aula", AULA, [0, 1, -7], 5, [0.1, 2.0, -4.2], [0.3, 1.62, -8.2], 54, [RAJA({ handR: [0.3, 0.66, 0.46], face: F("arc", "laugh", [0, 0], 0, 0.12) }), who(P.apoteker, 0.92, -7.0, { turn: -0.6, handR: [0.5, 0.95, 0.35], handL: [-0.5, 0.6, 0.3], face: F("arc", "smile", [-0.5, 0.1], 0, 0.1) }, 0.2, 5)], (g, set) => { const crown = crownOf(g, P.raja), f = blossom(1.35), f2 = blossom(1.1); g.add(f, f2); return (t, Q, cam) => { crown(Q[0], cam); inHand(f, Q[0].handR, [0, 0.0, 0.05], [0.1, 0, 0.12]); inHand(f2, Q[1].handR, [0, 0, 0.05], [0.1, 0, -0.1]); return set.userData.at(t, { table: false, court: true }) as Glow[]; }; });

// 22 · then the wheat fails, bread is gone, potatoes fill the bellies
const paceklik = shot("desa", PACEKLIK, [2.2, 1, -1], 6, [1.35, 1.6, 3.2], [2.25, 1.28, -2.4], 60, [
  who(P.tukang_roti, KIOS[0] - 1.35, -1.55, { turn: 0.15, handR: [0.75, 0.95, 0.3], handL: [-0.75, 0.95, 0.3], elbowR: [1, -0.3, 0], elbowL: [-1, -0.3, 0], face: F("ring", "frown", [0, 0], -0.35, 0.1) }), who(P.ibu, 2.62, -0.75, { turn: -0.35, handR: [0.3, 1.18, 0.4], handL: [-0.4, 0.75, 0.4], face: F("arc", "smile", [-0.2, -0.2], 0, 0.1) }, 0, 5),
], (g, set) => { feetOf(g, [[KIOS[0] - 1.35, -1.55], [2.62, -0.75]]); const p = spud(g, 1.4); return (t, Q) => { inHand(p, Q[1].handR, [0, 0.05, 0.05], [0.2, 0.3, 0.6]); return set.userData.at(t, { empty: true, gardens: true }); }; });

// 23 · were there really soldiers? historians still argue
const debat = shot("makam", MAKAM, [0, 1, 2], 6, [0.1, 1.5, 6.3], [0.02, 1.32, 0], 58, [
  who(P.sejarawan, -0.68, 3.35, { turn: 0.5, lean: [0, 0.06], handR: [0.6, 1.5, 0.35], handL: [-0.3, 0.75, 0.42], elbowR: [1, -0.1, 0], face: F("line", "gnash", [0.5, 0], 0.35, 0.02) }), who(P.sejarawan2, 0.7, 3.35, { turn: -0.5, lean: [0, 0.05], handR: [0.32, 0.75, 0.42], handL: [-0.7, 1.45, 0.3], elbowL: [-1, -0.1, 0], face: F("ring", "o", [-0.5, 0], 0.3, 0.1) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.68, 3.35], [0.7, 3.35]]); return (t) => set.userData.at(t); });

// 24 · people still leave potatoes on his grave, and nobody guards them
const nisan = shot("makam", MAKAM, [0, 1, 0], 5, [-0.8, 1.6, 5.0], [0.12, 1.05, 0], 56, [who(P.turis, 0.72, 1.45, { turn: PI + 0.75, hip: 0.95, lean: [0, 0.16], handR: [0.4, 0.4, 0.3], handL: [-0.3, 0.7, 0.55], face: F("arc", "smile", [0, 0], 0, 0.1) })], (g, set) => { feetOf(g, [[0.72, 1.45]]); const p = spud(g, 1.3); return (t, Q) => { inHand(p, Q[0].handL, [0, 0.05, 0]); return set.userData.at(t); }; });

const SHOTS: Shot<Place>[] = [hook, babi, kusta, sel, sehat, jamuan, kenyang, tolak, minta, tandus, jaga, bisik, pulang, pencuri, intip, mata, empat, harta, kebun, gratis, bunga, paceklik, debat, nisan];
export const film = toonFilm<Place>({ ladang, desa, penjara, aula, tanah, makam }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await loadReal(url, ["pig"]); await film.init(gl, url); await Promise.all([loadCity(url, "countryside"), loadCity(url, "oldtown")]); bakeCrowd(gl, CROWD); };
void [CZ, POTONG, TZ];
