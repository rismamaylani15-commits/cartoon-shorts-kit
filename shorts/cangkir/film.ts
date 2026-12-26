// Cangkir · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { bakeCrowd } from "../../kit/toon/crowd";
import { loadCity } from "../../kit/toon/city";
import { halo, steam } from "../../kit/toon/fx";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { headAt, type DrawnStyle } from "../../kit/drawn/build";
import { onHead, seated } from "../../kit/drawn/actions";
import { M_PER_D, toD } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { loadHdri } from "../../kit/toon/hdri";
import { APITUNGKU, AULA, BAK, BAR, BARA, HDRIS, JAGA, KABUR, KAKI, KILN, KOTA, LEMPUNG, LILIN, LILINAN, MALAM, MUKA, PABRIK, PAMER, SEL, SOFA, UJI, kastel, kota, lempung, porselen, sel, tungku } from "./sets";
import { brittle, coin, glowCup, ware } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 36 };
type Place = "sel" | "kota" | "porselen" | "tungku" | "lempung" | "kastel";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
/** the same, sitting on a seat (its top y m high); floor = where the feet stand */
const sits = (style: DrawnStyle, x: number, z: number, seat: number, k: Partial<Key>, floor = 0, seed = 3): Actor => ({ ...who(style, x, z, k, 0, seed), fix: (p) => seated(p, { on: [2 * x, 2 * seat, 2 * z], floor: 2 * floor }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.035)));
const thing = (g: THREE.Group, name: string, k = 1) => { const m = model(name, PX); m.scale.setScalar(k); g.add(m); return m; };
/** a thing in a fist: its origin at the hand, moved by off (m), turned */
const inHand = (o: THREE.Object3D, hand: V3, off: V3 = [0, 0, 0], a: V3 = [0, 0, 0]) => { o.position.set(...add(m2(hand), off)); o.rotation.set(...a); };
/** the crown on a wig and, for the king who wins, the crimson mantle round his neck; both turn to the camera with him */
const regalia = (g: THREE.Group, style: DrawnStyle, mantle = true, cloth = "#b3213c") => {
  const c = thing(g, "crown", mantle ? 1.05 : 0.86), m = mantle ? model("royal_mantle", { ...PX, mats: { cloth: toon({ color: cloth, side: THREE.DoubleSide }) } }) : null; if (m) g.add(m);
  return (p: Pose3, cam: V3) => { const h = onHead(p, style, cam, 0.37), l = p.lean ?? [0, 0]; c.position.set(...m2(h.p)); const a = Math.atan2(cam[0] - c.position.x, cam[2] - c.position.z); c.rotation.set(0, a, h.tilt); if (m) { m.position.set(...m2(headAt(p, style, toD(cam)).at(0, 0.56, -0.02))); m.rotation.set(0, a, -0.8 * (l[0] * Math.cos(a) - l[1] * Math.sin(a))); } };
};
/** a picture in the king's room: his two guards always stand left and right of his settee, halberds upright */
const hall = (look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play) => shot("porselen", look, focus, r, pos, target, fov, [...actors, ...JAGA.map(([x, y, z], i) => who(i ? P.pengawal2 : P.pengawal, x, z, { turn: i ? -0.12 : 0.12, handR: i ? [0.3, 0.35, 0.2] : [0.5, 0.72, 0.28], handL: i ? [-0.5, 0.72, 0.28] : [-0.3, 0.35, 0.2], face: F("lid", "line", [i ? -0.1 : 0.1, 0], 0.25, 0.02) }, y, 21 + i))], (g, set) => {
  const n = actors.length, play = build(g, set), H = JAGA.map(() => thing(g, "halberd", 1.05)), C = JAGA.map(() => thing(g, "guard_mitre", 1.12)); feetOf(g, JAGA.map(([x, y, z]) => [x, z, y]));
  return (t, Q, cam) => { JAGA.forEach((_, i) => { const p = Q[n + i], st = i ? P.pengawal2 : P.pengawal, h = onHead(p, st, cam, 0.27); inHand(H[i], i ? p.handL : p.handR); C[i].position.set(...m2(h.p)); C[i].rotation.set(0, Math.atan2(cam[0] - C[i].position.x, cam[2] - C[i].position.z), h.tilt); }); return play(t, Q, cam); };
});
const cupOf = (g: THREE.Group, k = 1.7) => thing(g, "china_cup", k);

// 1 · the king locks him up to make gold, and what comes out is a cup
const hook = shot("sel", SEL, [0, 1, 1.5], 5, [0.16, 1.5, 5.0], [0.1, 1.24, 0.8], 58, [
  who(P.pemuda, -0.3, 0.86, { turn: 0.15, lean: [0, 0.04], handRAt: d2([-0.52, 1.12, 1.52]), handL: [-0.4, 1.35, 0.3], face: F("arc", "smile", [0.2, 0], -0.12, 0.12) }), who(P.raja, 0.86, 1.95, { turn: -0.35, lean: [0, 0.03], handRAt: d2([0.42, 0.92, 1.72]), handL: [-0.55, 1.15, 0.35], face: F("ring", "gnash", [-0.6, 0.05], 0.4, 0.05) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.3, 0.86], [0.86, 1.95]]); const dress = regalia(g, P.raja), cup = cupOf(g, 1.9), key = thing(g, "iron_key", 1.5); return (t, Q, cam) => { dress(Q[1], cam); inHand(cup, Q[0].handR, [0, 0.03, 0.05], [0, 0.5, 0]); inHand(key, Q[1].handR, [-0.05, 0.03, -0.03], [0, PI, 0]); return set.userData.at(t) as Glow[]; }; });

// 2 · he boasts: fifteen silver coins become one of gold
const pamer = shot("kota", KOTA, [0, 1, 0], 7, [0.1, 1.78, 3.0], [0.04, 1.34, -0.6], 66, [
  who(P.pemuda, 0.0, -0.75, { turn: 0, lean: [0, -0.04], handR: [0.8, 1.62, 0.25], handL: [-0.85, 0.95, 0.35], elbowR: [1, 0, 0], face: F("arc", "laugh", [0.2, 0.3], 0.05, 0.12) }), who(P.saksi, -1.28, -1.0, { turn: 0.6, lean: [0, 0.1], handR: [0.4, 1.15, 0.4], handL: [-0.45, 0.6, 0.3], face: F("ring", "o", [0.6, 0.1], -0.2, 0.18) }, 0, 5), who(P.saksi2, 1.18, -1.0, { turn: -0.6, lean: [0, 0.08], handR: [0.4, 1.2, 0.35], handL: [-0.35, 1.2, 0.35], face: F("ring", "laugh", [-0.6, 0.1], -0.15, 0.18) }, 0, 7),
], (g, set) => { feetOf(g, [[0, -0.75], [-1.28, -1.0], [1.18, -1.0]]); for (let i = 0; i < 15; i++) { const c = coin("silver"); c.position.set(-0.72 + 0.155 * (i % 5), PAMER[1] + 0.035, -0.18 + 0.17 * Math.floor(i / 5)); g.add(c); } const one = coin("gold", 2.4), glint = halo("#ffd35a", 0.42, 0.6); one.scale.setScalar(1.7); g.add(one, glint); return (t, Q) => { inHand(one, Q[0].handR, [0, 0.13, 0.03], [PI / 2, 0, 0]); glint.position.set(...add(m2(Q[0].handR), [0, 0.1, 0.1])); return set.userData.at(t, { cheer: 0.5 }); }; });

// 3 · almost surely it was a trick
const sulap = shot("kota", KOTA, [0, 1, 0], 5, [-0.42, 1.42, 1.0], [-0.02, 1.16, -0.75], 60, [who(P.pemuda, 0.0, -0.75, { turn: -0.2, lean: [0.05, 0], handR: [0.55, 0.85, 0.45], handL: [-0.55, 1.05, 0.42], face: F("lid", "smile", [-0.5, 0], 0.15, 0.1) })], (g, set) => { feetOf(g, [[0, -0.75]]); const L = [0, 1, 2, 3].map(() => { const c = coin("gold", 2.2); g.add(c); return c; }); return (t, Q) => { L.forEach((c, i) => inHand(c, Q[0].handR, [[0, 0.07, 0.05], [0.06, -0.05, 0.03], [0.1, -0.18, 0.05], [0.05, -0.3, 0.02]][i] as V3, [PI / 2 + 0.5 * i, 0.4 * i, 0])); return set.userData.at(t); }; });

// 4 · two kings believe him, and race to catch him
const rebut = shot("kota", KOTA, [0, 1, 2], 7, [0.05, 1.45, 6.6], [0.02, 1.36, 1.6], 62, [
  who(P.pemuda, 0.0, 2.3, { turn: 0, hip: 1.0, handR: [0.98, 1.02, 0.1], handL: [-0.98, 1.02, 0.1], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("ring", "gnash", [0, 0.1], -0.4, 0.16) }), who(P.raja, 1.18, 2.35, { turn: -0.5, lean: [0.3, 0], handR: [0.3, 0.95, 0.35], handL: [-0.72, 0.95, 0.2], face: F("line", "gnash", [-0.5, 0], 0.4, 0) }, 0, 5), who(P.raja2, -1.18, 2.35, { turn: 0.5, lean: [-0.3, 0], handR: [0.72, 0.95, 0.2], handL: [-0.3, 0.95, 0.35], face: F("line", "gnash", [0.5, 0], 0.4, 0) }, 0, 7),
], (g, set) => { feetOf(g, [[0, 2.3], [1.18, 2.35], [-1.18, 2.35]]); const a = regalia(g, P.raja), b = regalia(g, P.raja2, false); return (t, Q, cam) => { a(Q[1], cam); b(Q[2], cam); return set.userData.at(t, { cheer: 0.7 }); }; });

// 5 · "make me gold!", and the door is locked
const perintah = shot("sel", SEL, [0, 1, 1.5], 5, [-0.5, 1.5, 5.0], [0.12, 1.24, 0.9], 58, [
  who(P.raja, 0.55, 2.0, { turn: -0.1, lean: [0, 0.06], handR: [0.4, 0.55, 0.3], handL: [-0.7, 1.35, 0.4], elbowL: [-1, 0, 0], face: F("lid", "laugh", [-0.3, 0.1], 0.4, 0.02) }, 0, 5), who(P.pemuda, -0.42, 0.75, { turn: 0.2, handR: [0.35, 1.05, 0.45], handL: [-0.35, 1.05, 0.45], face: F("ring", "wavy", [0.4, 0], -0.4, 0.14) }),
], (g, set) => { feetOf(g, [[0.55, 2.0], [-0.42, 0.75]]); const dress = regalia(g, P.raja), key = thing(g, "iron_key", 1.5); return (t, Q, cam) => { dress(Q[0], cam); inHand(key, Q[0].handR, [-0.02, 0.02, 0.06], [0, PI, 0]); return set.userData.at(t, { cups: false }) as Glow[]; }; });

// 6 · he mixes, he burns, he starts again
const campur = shot("sel", SEL, [-0.6, 1, -1], 4, [0.05, 1.62, 1.0], [-0.92, 1.1, -1.6], 66, [who(P.pemuda, -0.42, -0.98, { turn: -0.25, lean: [-0.04, 0.06], handR: [0.55, 1.1, 0.4], handLAt: d2([-0.98, 1.02, -1.0]), face: F("O", "smile", [-0.5, -0.3], 0.1, 0.1) })], (g, set) => { feetOf(g, [[-0.42, -0.98]]); const b = model("bottle", { ...PX, mats: { bottle_glass: toon({ color: "#c4564a", spec: 0.9 }), glass: toon({ color: "#c4564a", spec: 0.9 }) } }), c = model("bottle", { ...PX, mats: { bottle_glass: toon({ color: "#4fae7a", spec: 0.9 }), glass: toon({ color: "#4fae7a", spec: 0.9 }) } }), s = steam({ H: 0.5, a: 0.9, seed: 4 }); s.position.set(-1.05, 0.85, -1.45); g.add(b, c, s); return (t, Q) => { inHand(b, Q[0].handR, [0, -0.08, 0.05], [0, 0, 0.5]); inHand(c, Q[0].handL, [0, -0.06, 0.05], [0, 0, -1.9]); s.at(t + 1); return set.userData.at(t, { cups: false }) as Glow[]; }; });

// 7 · "where is the gold?" mocks the guard
const ejek = shot("sel", SEL, [0, 1, 1.5], 5, [-0.75, 1.5, 4.0], [-0.12, 1.28, 0.8], 58, [
  who(P.penjaga, -0.78, 2.0, { turn: 0.35, lean: [0.08, 0], handR: [0.55, 1.25, 0.4], handL: [-0.45, 0.72, 0.3], face: F("arc", "laugh", [0.4, 0], 0.1, 0.1) }, 0, 7), who(P.pemuda, 0.38, 0.5, { turn: -0.15, handR: [0.45, 0.5, 0.35], handL: [-0.35, 0.85, 0.4], face: F("lid", "frown", [-0.4, -0.1], -0.3, 0.04) }),
], (g, set) => { feetOf(g, [[-0.78, 2.0], [0.38, 0.5]]); const h = thing(g, "halberd"), lump = thing(g, "pot_crumbled", 0.7); return (t, Q) => { inHand(h, Q[0].handL); inHand(lump, Q[1].handL, [0, 0.03, 0.05], [0, 0, 0]); return set.userData.at(t, { cups: false }) as Glow[]; }; });

// 8 · he runs away, and is caught again
const kabur = shot("kastel", MALAM, [KAKI[0], 2, KAKI[2]], 7, [KAKI[0] - 0.5, 1.25, KAKI[2] + 5.4], [KAKI[0] + 0.05, 2.15, KAKI[2]], 62, [
  who(P.pemuda, KABUR[0], KABUR[2] + 0.42, { turn: 0.1, handR: [0.12, 1.55, -0.1], handL: [-0.1, 1.15, -0.1], face: F("ring", "gnash", [0.2, -0.6], -0.4, 0.16) }, 1.55), who(P.penjaga, KAKI[0] - 0.95, KAKI[2] + 0.9, { turn: 0.4, handR: [0.6, 1.45, 0.3], handL: [-0.42, 0.72, 0.3], face: F("lid", "smile", [0.4, 0.6], 0.3, 0.04) }, 0, 5), who(P.penjaga2, KAKI[0] + 1.05, KAKI[2] + 0.85, { turn: -0.4, handR: [0.42, 0.72, 0.3], handL: [-0.6, 1.4, 0.3], face: F("arc", "laugh", [-0.4, 0.6], 0.1, 0.08) }, 0, 7),
], (g, set) => { feetOf(g, [[KAKI[0] - 0.95, KAKI[2] + 0.9], [KAKI[0] + 1.05, KAKI[2] + 0.85]]); const a = thing(g, "oil_lantern"), b = thing(g, "halberd"), h = halo("#ffc65a", 1.6, 0.6); g.add(h); a.traverse((m) => { if (m.userData.paint === "lamp_light") (m as THREE.Mesh).material = toon({ color: "#ffd98a", glow: 1 }); }); return (t, Q) => { inHand(a, Q[1].handR); inHand(b, Q[2].handR); const p = add(m2(Q[1].handR), [0, -0.25, 0.1]); h.position.set(...p); return [...(set.userData.at(t, { night: true }) as Glow[]), { pos: add(p, [0, 0, 0.3]), color: "#ffbe5a", strength: 1.5, reach: 4.4 }]; }; });

// 9a · the king on his golden settee, a guard on either side
const duduk = hall(AULA, [0, 1.2, -3], 7, [0.1, 1.55, 1.7], [0.0, 1.5, -3.9], 58, [sits(P.raja, SOFA[0], SOFA[2] - 0.05, SOFA[1], { turn: 0, lean: [0, 0.03], handR: [0.2, 0.85, 0.55], handL: [-0.2, 0.85, 0.55], face: F("arc", "smile", [0, -0.1], -0.05, 0.12) }, 0, 5)], (g, set) => { const dress = regalia(g, P.raja), v = ware("china_vase"); v.scale.setScalar(0.42); g.add(v); return (t, Q, cam) => { dress(Q[0], cam); const [a, b] = [m2(Q[0].handR), m2(Q[0].handL)]; v.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.34, (a[2] + b[2]) / 2 + 0.05); return set.userData.at(t) as Glow[]; }; });

// 9 · luckily this king is also mad about china
const gila = hall(AULA, [0, 1, 0], 7, [0.3, 1.5, 4.6], [-0.02, 1.62, -1.5], 62, [who(P.raja, 0.0, 0.7, { turn: 0.1, lean: [-0.06, 0], handR: [0.35, 0.85, 0.5], handL: [-0.12, 0.62, 0.6], face: F("arc", "smile", [-0.4, 0], -0.1, 0.12) })], (g, set) => { feetOf(g, [[0, 0.7]]); const dress = regalia(g, P.raja), v = ware("china_vase", { px: 2.8 }); v.scale.setScalar(0.92); v.position.set(-0.36, 0.02, 0.98); g.add(v, contact(-0.36, 0.98, 0.32, 0.03)); return (t, Q, cam) => { dress(Q[0], cam); return set.userData.at(t) as Glow[]; }; });

// 10 · one day he gives six hundred soldiers for china
const tukar = shot("porselen", AULA, [0, 0.5, -14], 22, [-0.25, 2.3, -5.75], [0.1, 0.35, -16], 62, [who(P.raja, 0.8, -9.6, { turn: -0.35, lean: [0, 0.02], handR: [0.35, 0.8, 0.45], handL: [-0.85, 1.2, 0.2], elbowL: [-1, 0, 0], face: F("arc", "laugh", [-0.4, 0], 0, 0.12) }, -0.5)], (g, set) => { feetOf(g, [[0.8, -9.6, -0.5]]); const dress = regalia(g, P.raja), v = ware("china_vase"); v.scale.setScalar(0.5); g.add(v); return (t, Q, cam) => { dress(Q[0], cam); inHand(v, Q[0].handR, [-0.04, -0.28, 0.08]); return set.userData.at(t, { army: true }) as Glow[]; }; });

// 11 · but in Europe nobody knows how it is made
const bingung = hall(AULA, [0, 1, 1], 7, [0.1, 1.5, 5.7], [0.02, 1.62, 0], 62, [
  who(P.perajin, 0.0, 1.75, { turn: 0, handR: [0.95, 0.85, 0.3], handL: [-0.95, 0.85, 0.3], elbowR: [1, -0.5, 0], elbowL: [-1, -0.5, 0], face: F("ring", "frown", [0, 0], -0.4, 0.16) }), who(P.perajin2, -0.98, 1.0, { turn: 0.25, lean: [0.06, 0], handR: [0.35, 0.75, 0.42], handL: [-0.55, 1.75, 0.15], face: F("lid", "wavy", [0.3, -0.2], -0.3, 0.1) }, 0, 5), who(P.perajin3, 0.98, 1.0, { turn: -0.25, handR: [0.85, 0.85, 0.3], handL: [-0.35, 0.75, 0.42], face: F("O", "o", [-0.3, 0], -0.3, 0.14) }, 0, 7),
], (g, set) => { feetOf(g, [[0, 1.75], [-0.98, 1.0], [0.98, 1.0]]); const a = thing(g, "pot_cracked", 1.15), b = thing(g, "pot_melted", 1.0); return (t, Q) => { inHand(a, Q[1].handR, [0, 0.02, 0.05]); inHand(b, Q[2].handL, [0, 0.02, 0.05]); return set.userData.at(t) as Glow[]; }; });

// 12 · "then make me white gold!"
const putih = hall(AULA, [0, 1, 1], 7, [-0.35, 1.5, 5.5], [-0.05, 1.6, 0.4], 60, [
  who(P.raja, 0.42, 1.75, { turn: -0.35, lean: [0, 0.05], handR: [0.4, 0.5, 0.25], handL: [-0.62, 1.45, 0.45], elbowL: [-1, 0, 0], face: F("lid", "laugh", [-0.4, 0], 0.35, 0.03) }, 0, 5), who(P.pemuda, -0.75, 1.35, { turn: 0.35, lean: [0, -0.06], handR: [0.35, 1.0, 0.42], handL: [-0.5, 1.25, 0.35], face: F("ring", "o", [0.5, 0.2], -0.3, 0.18) }),
], (g, set) => { feetOf(g, [[0.42, 1.75], [-0.75, 1.35]]); const dress = regalia(g, P.raja), p = ware("china_jar"); g.add(p); p.scale.setScalar(1.1); return (t, Q, cam) => { dress(Q[0], cam); inHand(p, Q[0].handL, [0, -0.02, 0.06]); return set.userData.at(t) as Glow[]; }; });

// 13 · so he goes down into the cellar, before the blazing kiln
const bawah = shot("tungku", BARA, [0.4, 1, -1], 6, [-0.25, 1.75, 4.6], [0.35, 1.2, -1.8], 64, [
  who(P.pemuda, 0.25, 0.2, { turn: 0.15, lean: [0, -0.1], handR: [0.55, 1.35, 0.4], handL: [-0.55, 1.2, 0.4], face: F("ring", "o", [0.3, 0], -0.35, 0.18) }), who(P.penjaga, -0.85, 1.05, { turn: 0.45, lean: [0.06, 0], handR: [0.75, 0.95, 0.2], handL: [-0.42, 0.72, 0.3], face: F("lid", "smile", [0.5, 0], 0.3, 0.02) }, 0, 5),
], (g, set) => { feetOf(g, [[0.25, 0.2], [-0.85, 1.05]]); const h = thing(g, "halberd"); return (t, Q) => { inHand(h, Q[1].handL); return set.userData.at(t, { tubs: false }) as Glow[]; }; });

// 14 · he tries every kind of earth
const tanah = shot("tungku", BARA, [0, 1, 0.5], 5, [0.05, 1.75, 3.6], [0.05, 0.92, 0.1], 62, [
  who(P.pemuda, -0.32, -0.12, { turn: 0.1, lean: [0, 0.12], handR: [0.5, 0.75, 0.5], handL: [-0.55, 0.75, 0.5], face: F("O", "smile", [0, -0.6], 0.1, 0.12) }), who(P.cendekia, 0.72, -0.2, { turn: -0.2, lean: [0, 0.06], handR: [0.55, 0.95, 0.35], handL: [-0.35, 0.85, 0.42], face: F("lid", "o", [-0.4, -0.5], 0, 0.1) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.32, -0.12], [0.72, -0.2]]); const lump = (c: string, k: number) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075 * k, 2), toon({ color: c, coat: "earth" })); m.castShadow = true; g.add(m); return m; }, a = lump("#d9a24a", 1), b = lump("#c25a34", 1.15); return (t, Q) => { inHand(a, Q[0].handR, [0, 0.07, 0.04]); inHand(b, Q[0].handL, [0, 0.07, 0.04]); return set.userData.at(t) as Glow[]; }; });

// 15 · cracked, melted, crumbled
const gagal = shot("tungku", BARA, [UJI[0], 1, UJI[2]], 4, [UJI[0] + 0.55, 1.55, UJI[2] + 2.0], [UJI[0] + 0.0, 0.98, UJI[2] - 0.1], 56, [who(P.pemuda, UJI[0] + 0.2, UJI[2] - 0.86, { turn: 0.3, lean: [0, 0.1], handR: [0.28, 1.5, 0.3], handL: [-0.28, 1.5, 0.3], face: F("ring", "frown", [0.1, -0.6], -0.45, 0.12) })], (g, set) => { feetOf(g, [[UJI[0] + 0.2, UJI[2] - 0.86]]); for (const [n, x, z, k] of [["pot_cracked", -0.55, 0.16, 1.2], ["pot_melted", 0.05, 0.12, 1.15], ["pot_crumbled", 0.62, 0.14, 1.15]] as const) { const m = thing(g, n, k); m.position.set(UJI[0] + x, UJI[1] + 0.01, UJI[2] + z - 0.12 * x); m.rotation.y = 0.12; } return (t) => set.userData.at(t, { tubs: false }) as Glow[]; });

// 16 · then a tea pot as hard as stone, but red
const teko = shot("tungku", BARA, [0.2, 1, 1], 5, [0.05, 1.5, 4.4], [0.05, 1.22, 0.4], 56, [
  who(P.pemuda, -0.42, 0.95, { turn: 0.2, handR: [0.55, 0.92, 0.5], handL: [-0.45, 0.6, 0.35], face: F("arc", "laugh", [0.3, 0], 0, 0.12) }), who(P.raja, 0.62, 0.8, { turn: -0.25, handR: [0.4, 0.45, 0.2], handL: [-0.4, 1.0, 0.4], face: F("lid", "frown", [-0.5, 0], 0.35, 0) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.42, 0.95], [0.62, 0.8]]); const dress = regalia(g, P.raja), p = thing(g, "red_teapot", 1.25); return (t, Q, cam) => { dress(Q[1], cam); inHand(p, Q[0].handR, [0.02, 0.02, 0.06], [0, 0.1, 0]); return set.userData.at(t, { tubs: false, fire: 0.7 }) as Glow[]; }; });

// 17 · until there comes a clay as white as flour
const tepung = shot("tungku", BARA, [0, 1, 0.5], 5, [0.35, 1.72, 3.2], [0.03, 0.95, 0.0], 60, [who(P.pemuda, 0.05, -0.12, { turn: 0, lean: [0, 0.06], handR: [0.5, 1.05, 0.45], handL: [-0.5, 1.05, 0.45], face: F("ring", "laugh", [0, -0.4], -0.1, 0.18) })], (g, set) => { feetOf(g, [[0.05, -0.12]]); const L = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095 - 0.01 * i, 2), toon({ color: "#fdfbf6", coat: "earth", coatK: 0.25 })); m.scale.y = 0.75; g.add(m); return m; }); return (t, Q) => { inHand(L[0], Q[0].handR, [0, 0.07, 0.04]); inHand(L[1], Q[0].handL, [0, 0.07, 0.04]); return set.userData.at(t, { white: true }) as Glow[]; }; });

// 18 · mixed with stone powder, burnt for twelve hours
const bakar = shot("tungku", APITUNGKU, [KILN[0], 1, -1.5], 5, [KILN[0] - 0.05, 1.6, 3.2], [KILN[0], 1.16, -2.0], 60, [
  who(P.pemuda, KILN[0] - 0.86, -0.7, { turn: 0.5, lean: [0.05, 0.02], handR: [0.6, 0.75, 0.35], handL: [-0.35, 0.95, 0.35], face: F("lid", "gnash", [0.5, 0], 0.15, 0.06) }), who(P.cendekia, KILN[0] + 0.86, -0.95, { turn: -0.5, lean: [0, -0.08], handR: [0.35, 0.55, 0.35], handL: [-0.35, 1.45, 0.35], face: F("O", "wavy", [-0.5, 0], -0.2, 0.14) }, 0, 5),
], (g, set) => { feetOf(g, [[KILN[0] - 0.86, -0.7], [KILN[0] + 0.86, -0.95]]); const s = thing(g, "shovel"); return (t, Q) => { inHand(s, Q[0].handR, [0.05, -0.55, 0.06], [0, 0.5, -0.25]); return set.userData.at(t, { white: true, fire: 1.15, tubs: false }) as Glow[]; }; });

// 19 · the king lifts the cup before a candle, and the shadow of his fingers comes through
const cahaya = shot("tungku", LILINAN, [LILIN[0], 1.2, LILIN[2]], 3, [LILIN[0] + 0.36, 1.36, LILIN[2] + 2.9], [LILIN[0] + 0.36, 1.2, LILIN[2] - 0.6], 48, [
  who(P.raja, LILIN[0] + 0.72, LILIN[2] - 0.05, { turn: -0.3, lean: [-0.04, 0.03], handRAt: d2([LILIN[0] + 0.24, 1.06, LILIN[2] + 0.34]), handL: [0.45, 1.15, 0.35], face: F("ring", "o", [-0.6, -0.1], -0.3, 0.2) }, 0, 5),
], (g, set) => { feetOf(g, [[LILIN[0] + 0.72, LILIN[2] - 0.05]]); const dress = regalia(g, P.raja), c = glowCup(), h = halo("#ffe0a0", 0.8, 0.35); c.scale.setScalar(2.6); g.add(c, h); return (t, Q, cam) => { dress(Q[0], cam); inHand(c, Q[0].handR, [-0.05, 0.02, 0.08], [0, 0.1, 0]); h.position.copy(c.position).add(new THREE.Vector3(0, 0.12, -0.2)); c.at(1); return set.userData.at(t, { tubs: false, fire: 0.2, dim: 1 }) as Glow[]; }; });

// 20 · how can earth let light through?
const tanya = shot("lempung", LEMPUNG, [0, 1, 0], 9, [0.35, 1.75, 5.6], [0.05, 1.75, -1], 66, [who(P.pemuda, 0.0, 0.6, { turn: 0.1, lean: [0, -0.06], handR: [0.55, 1.5, 0.3], handL: [-0.85, 0.95, 0.3], face: F("ring", "o", [0.2, 0.5], -0.2, 0.18) })], (g, set) => { feetOf(g, [[0, 0.6, 0.02]]); return (t) => set.userData.at(t) as Glow[]; });

// 21 · the white clay stands the heat: its shape does not fall in
const tahan = shot("lempung", LEMPUNG, [0, 1, 0], 9, [-2.0, 1.5, 4.6], [0.55, 1.5, -1.6], 62, [who(P.pemuda, -0.75, 0.9, { turn: 0.35, handR: [0.85, 1.05, 0.2], handL: [-0.45, 0.35, 0.25], elbowR: [1, 0, 0], face: F("arc", "smile", [0.5, 0.2], 0, 0.12) })], (g, set) => { feetOf(g, [[-0.75, 0.9, 0.02]]); return (t) => [...(set.userData.at(t, { melt: 0.02, cold: 0 }) as Glow[]), { pos: [1.5, -0.8, 1], color: "#ff7a2e", strength: 1.0, reach: 7 }]; });

// 22 · the stone powder melts to glass and fills every gap
const leleh = shot("lempung", LEMPUNG, [0, 1, 0], 9, [1.9, 1.6, 4.9], [-0.35, 1.35, -1.6], 62, [who(P.pemuda, 0.25, 0.8, { turn: -0.35, lean: [0.05, 0.05], handR: [0.5, 1.2, 0.35], handL: [-0.7, 0.85, 0.35], face: F("O", "laugh", [-0.5, -0.2], 0, 0.16) })], (g, set) => { feetOf(g, [[0.25, 0.8, 0.02]]); return (t) => set.userData.at(t, { melt: 1, cold: 0 }) as Glow[]; });

// 23 · like melted sugar that glues the nuts
const kacang = shot("tungku", BARA, [LILIN[0], 0.8, LILIN[2]], 2, [LILIN[0] - 0.2, 1.16, LILIN[2] + 0.62], [LILIN[0] - 0.13, 0.76, LILIN[2] + 0.12], 46, [], (g, set) => { const b = brittle(); b.position.set(LILIN[0] - 0.13, LILIN[1] + 0.022, LILIN[2] + 0.12); b.rotation.y = 0.12; g.add(b); return (t) => { b.at(1); return set.userData.at(t, { tubs: false, fire: 0.6 }) as Glow[]; }; });

// 24 · white, hard, and it rings: ting!
const ting = shot("tungku", BARA, [0, 1, 1], 4, [0.15, 1.45, 2.75], [0.05, 1.22, 0.4], 56, [who(P.pemuda, 0.0, 0.85, { turn: 0, lean: [-0.05, 0], handR: [0.62, 0.85, 0.45], handL: [-0.55, 0.85, 0.5], face: F("arc", "smile", [0.1, -0.2], 0, 0.14) })], (g, set) => { feetOf(g, [[0, 0.85]]); const c = cupOf(g, 2.1), h = halo("#fff6da", 0.55, 0.5), s = thing(g, "mallet", 0.4); g.add(h); return (t, Q) => { inHand(c, Q[0].handL, [0, 0.03, 0.05], [0, 0.6, 0]); h.position.set(...add(m2(Q[0].handL), [0, 0.12, -0.05])); inHand(s, Q[0].handR, [0, 0, 0.05], [0, 0, 0.7]); return set.userData.at(t, { tubs: false, fire: 0.5 }) as Glow[]; }; });

// 25 · the king opens a factory inside a castle
const pabrik = shot("kastel", PABRIK, [0, 1, -3], 16, [-1.6, 1.9, 9.8], [0.4, 5.4, -8], 68, [
  who(P.raja, -0.85, 5.0, { turn: 0.15, handR: [0.85, 1.35, 0.2], handL: [-0.85, 1.2, 0.25], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.12) }, 0, 5), who(P.pekerja, 0.62, 3.7, { turn: -0.5, handR: [0.3, 1.55, 0.2], handL: [-0.3, 0.5, 0.2], face: F("arc", "smile") }, 0, 7), who(P.pekerja2, -2.5, 3.7, { turn: 0.5, handR: [0.3, 1.55, 0.2], handL: [-0.3, 0.5, 0.2], face: F("lid", "smile") }, 0, 9),
], (g, set) => { feetOf(g, [[-0.85, 5.0], [0.62, 3.7], [-2.5, 3.7]]); const dress = regalia(g, P.raja), B = [0, 1].map(() => thing(g, "ware_board", 0.95)); return (t, Q, cam) => { dress(Q[0], cam); B.forEach((b, i) => inHand(b, Q[1 + i].handR, [0, 0.04, 0], [0, 0.1, 0])); return set.userData.at(t); }; });

// 26 · so in the end he does make gold
const emas = shot("kastel", PABRIK, [1, 1, -5], 7, [0.3, 1.6, 0.6], [1.15, 1.12, -5.2], 60, [
  who(P.pemuda, 0.72, -3.3, { turn: 0.1, handR: [0.62, 1.25, 0.4], handL: [-0.62, 1.1, 0.4], face: F("ring", "laugh", [0.3, -0.1], -0.1, 0.18) }), who(P.pekerja2, 2.35, -4.2, { turn: -0.4, handR: [0.3, 0.75, 0.45], handL: [-0.35, 0.75, 0.45], face: F("arc", "smile", [-0.4, 0], 0, 0.1) }, 0, 5),
], (g, set) => { feetOf(g, [[0.72, -3.3], [2.35, -4.2]]); for (const [x, z, k] of [[-0.35, -3.0, 1.15], [1.65, -3.0, 1.0], [-0.15, -4.4, 1.2]] as const) { const s = put(thing(g, "gold_sack", k), [x, 0.02, z], x * 2); g.add(s, contact(x, z, 0.42, 0.03)); } const c = cupOf(g, 1.9), o = coin("gold", 2.2); o.scale.setScalar(1.3); g.add(o); return (t, Q) => { inHand(c, Q[0].handL, [0, 0.03, 0.04], [0, 2.6, 0]); inHand(o, Q[0].handR, [0, 0.09, 0.03], [PI / 2, 0, 0]); return set.userData.at(t); }; });

// 27 · is he set free?
const bebas = shot("sel", SEL, [0, 1, 1.5], 5, [0.1, 1.5, 5.2], [0.1, 1.22, 0.8], 58, [
  who(P.pemuda, -0.2, 1.0, { turn: 0.1, lean: [0, 0.04], handR: [0.42, 0.75, 0.4], handL: [-0.5, 1.35, 0.35], face: F("arc", "smile", [0.4, 0], -0.1, 0.16) }), who(P.raja, 0.74, 1.95, { turn: -0.4, handR: [0.4, 0.55, 0.3], handL: [-0.55, 1.3, 0.42], face: F("lid", "o", [-0.5, 0], 0.3, 0.04) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.2, 1.0], [0.74, 1.95]]); const dress = regalia(g, P.raja), key = thing(g, "iron_key", 1.5), c = cupOf(g); return (t, Q, cam) => { dress(Q[1], cam); inHand(key, Q[1].handR, [0, 0.02, 0.05], [0, 0, 0]); inHand(c, Q[0].handR, [0, 0.03, 0.04], [0, 0.4, 0]); return set.userData.at(t, { gate: 1.95 }) as Glow[]; }; });

export const SHOTS: Shot<Place>[] = [hook, pamer, sulap, rebut, perintah, campur, ejek, kabur, duduk, gila, tukar, bingung, putih, bawah, tanah, gagal, teko, tepung, bakar, cahaya, tanya, tahan, leleh, kacang, ting, pabrik, emas, bebas];
export const film = toonFilm<Place>({ sel, kota, porselen, tungku, lempung, kastel }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await film.init(gl, url); /* the paints first: the towns wear them */ await loadCity(url, "royaltown"); await loadHdri(url, HDRIS); bakeCrowd(gl, CROWD); };
void [BAK, BAR, MUKA];
