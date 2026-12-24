// Kapal raja · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { board, contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { smoke } from "../../kit/toon/fx";
import { bakeCrowd } from "../../kit/toon/crowd";
import { loadCity } from "../../kit/toon/city";
import { paintTex, rng } from "../../kit/toon/tex";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { onHead } from "../../kit/drawn/actions";
import type { DrawnStyle } from "../../kit/drawn/build";
import { M_PER_D } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, PEOPLE as P } from "./people";
import { AX, BALAI, BENCH, BERTH, DESK, FH, FOTO, FW, GALANGAN, GELADAK, GRAVE, GX, LOW, MUSEUM, PAGI, PAGI61, PORTS, SENJA, TABLE, TOY, TUB, balai, dek, galangan, geladak, museum, teluk, tenda } from "./sets";
import { DECK, beam } from "./things";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 38 };
type Place = "teluk" | "teluk61" | "dek" | "geladak" | "galangan" | "tenda" | "balai" | "museum";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
/** somebody who stands at x, z (m) on ground y */
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.035)));
/** the king's crown on his yellow hair */
export const crownOf = (g: THREE.Group) => { const c = model("crown", PX); c.scale.setScalar(1.05); g.add(c); return (p: Pose3, style: DrawnStyle, cam: V3) => { const h = onHead(p, style, cam, 0.37); c.position.set(...m2(h.p)); c.rotation.set(0, Math.atan2(cam[0] - c.position.x, cam[2] - c.position.z), h.tilt); }; };
/** a sheet of paper: a letter or the plan of the ship with the king's red seal */
const paper = (kind: "surat" | "rencana", w = 0.42) => { const h = kind === "surat" ? w * 1.3 : w * 0.7, t = paintTex(`kapal_${kind}`, 512, kind === "surat" ? 666 : 358, [1, 1], (x) => { const H = kind === "surat" ? 666 : 358; x.fillStyle = "#fbf0d4"; x.fillRect(0, 0, 512, H); x.strokeStyle = "#5a3a2c"; x.lineWidth = 9; if (kind === "surat") for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(60, 90 + 52 * i); for (let k = 1; k < 24; k++) x.lineTo(60 + 16.5 * k * (i === 8 ? 0.4 : 1), 90 + 52 * i + 9 * Math.sin(k * 1.9 + i)); x.stroke(); } else { x.beginPath(); x.moveTo(60, 120); x.lineTo(80, 240); x.quadraticCurveTo(250, 290, 400, 230); x.lineTo(450, 130); x.quadraticCurveTo(250, 210, 60, 120); x.stroke(); for (const q of [150, 250, 340]) { x.beginPath(); x.moveTo(q, 185); x.lineTo(q, 40); x.moveTo(q - 36, 90); x.lineTo(q + 36, 90); x.stroke(); } } x.fillStyle = "#c23a34"; x.beginPath(); x.arc(420, H - 70, 44, 0, 7); x.fill(); x.fillStyle = "#e8b43c"; x.beginPath(); x.arc(420, H - 70, 20, 0, 7); x.fill(); }), m = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, side: THREE.DoubleSide })); inkAll(m, { px: 2.2, edges: false }); return m; };
/** white smoke of the salute at the ports, side = ±1 of the ship */
const salute = (g: THREE.Object3D, side: 1 | -1, n = 8) => { const L = Array.from({ length: n }, (_, i) => { const s = smoke({ R: 1.05, n: 10, seed: 20 + i, dir: [side * 2.4, 0.3, 0], life: 2.4, rise: 0.5, top: "#ffffff", low: "#c9c4d2" }); s.position.set(side * 7.2, 3.8, -14 + 3.6 * i); g.add(s); return s; }); return (f: (i: number) => number) => L.forEach((s, i) => s.at(f(i))); };

/** the model in the tub is 1.5 m long, as long as it is whole */
const SHIP = 0.032;

// 1 · the first picture: the proud king, and behind him his ship lies down on the water
const hook = shot("teluk", PAGI, [0, 1, 3], 60, [-1.2, 2.0, 9.9], [1.6, 4.6, -30], 62, [
  who(P.raja, -1.0, 5.6, { turn: 0.2, lean: [0.03, -0.05], handR: [0.95, 0.95, 0.5], handL: [-0.95, 0.95, 0.5], elbowR: [1, 0.1, 0], elbowL: [-1, 0.1, 0], face: F("ring", "o", [0.5, 0], -0.25, 0.16) }), who(P.laksamana, 0.75, 4.5, { turn: -0.3, handR: [0.6, 1.65, 0.2], handL: [-0.6, 1.65, 0.2], face: F("O", "gnash", [-0.2, 0], -0.2, 0.14) }, 0, 5),
], (g, set) => { const crown = crownOf(g); feetOf(g, [[-1.0, 5.6], [0.75, 4.5]]); return (t, Q, c) => { set.userData.at(t, { ship: [11, -60, PI / 2, -0.85, -1.2], wind: 0.7, cheer: 0.4, show: 0 }); crown(Q[0], P.raja, c); }; });

// 2 · he wants 64 guns on one ship
const meriam = shot("teluk", PAGI, [0, 1, 14], 26, [-4.9, 3.15, 27.4], [1.4, 1.3, 8], 64, [
  who(P.raja, -2.9, 23.4, { turn: 0.35, handL: [-0.5, 0.35, 0.2], handR: [0.9, 1.5, -0.3], elbowR: [1, 0.1, 0], face: F("lid", "laugh", [0.3, 0], 0.1, 0.12) }), who(P.tukang, -4.6, 22.6, { turn: 0.4, lean: [0.03, 0.06], handR: [0.4, 0.95, 0.45], handL: [-0.4, 0.95, 0.45], face: F("O", "wavy", [0.4, -0.2], -0.25, 0.1) }, 0, 5),
], (g, set) => { const crown = crownOf(g), pl = paper("rencana", 0.5); g.add(pl); feetOf(g, [[-2.9, 23.4], [-4.6, 22.6]]); return (t, Q, c) => { set.userData.at(t, { rows: true, cheer: 0.1, furled: true }); const h = mix3(m2(Q[1].handR), m2(Q[1].handL), 0.5); pl.position.set(h[0], h[1] + 0.06, h[2] + 0.04); pl.rotation.set(-0.35, 0.3, 0); crown(Q[0], P.raja, c); }; });

// 3 · "too thin below", whispers the captain
const bisik = shot("teluk", PAGI, [0, 1, 6], 12, [-0.1, 1.6, 9.9], [0.1, 1.95, -6], 58, [
  who(P.kapten, -0.62, 6.4, { turn: 0.75, lean: [0.12, 0.06], handL: [-0.35, 0.8, 0.3], handR: [0.42, 1.2, 0.42], elbowR: [1, 0.2, 0], face: F("dot", "o", [0.6, 0], -0.2, 0.08) }), who(P.laksamana, 0.55, 6.2, { turn: -0.15, handR: [0.75, 0.55, 0.1], handL: [-0.75, 0.55, 0.1], elbowR: [1, 0.3, 0], elbowL: [-1, 0.3, 0], face: F("lid", "line", [-0.6, 0], 0.15, 0.06) }, 0, 5),
], (g, set) => { feetOf(g, [[-0.62, 6.4], [0.55, 6.2]]); return (t) => { set.userData.at(t, { furled: true, show: 0 }); }; });

// 4 · the test: thirty men run to one side
const uji = shot("dek", PAGI, [0, 1, 8], 14, [0.3, 2.9, 1.95], [-0.3, 0.75, 9], 68, [
  who(P.laksamana, -0.72, 4.7, { turn: -0.35, handR: [0.6, 1.65, 0.2], handL: [-0.5, 0.35, 0.2], face: F("arc", "laugh", [0.3, 0], 0, 0.1) }, 0, 5),
  ...([[P.pelaut, 0.7, 6.1], [P.pelaut2, 1.75, 7.0], [P.pelaut3, 2.7, 6.0], [P.pelaut4, 0.0, 7.4], [P.pelaut, 3.4, 7.6], [P.pelaut2, 1.0, 8.5]] as const).map(([k, x, z], i) => who(k, x, z, { turn: PI - 1.9, lean: [0.26, 0], handR: [0.45, 1.0 - 0.3 * (i % 2), 0.5], handL: [-0.45, 0.7 + 0.3 * (i % 2), 0.5], feet: { width: 0.7, stagger: 0.5 }, face: F(i % 2 ? "O" : "arc", "laugh", [0.5, 0], 0, 0.1) } as Partial<Key>, 0, 6 + i)),
], (g, set) => { feetOf(g, [[-0.72, 4.7], [0.7, 6.1], [1.75, 7.0], [2.7, 6.0], [0.0, 7.4], [3.4, 7.6], [1.0, 8.5]]); return (t) => { set.userData.at(t, { heel: -0.1, men: 1.6, run: 1 }); }; });

// 5 · the third time: everybody holds on, "stop!"
const stop = shot("dek", PAGI, [0, 1, 8], 14, [0.2, 1.55, 2.0], [0.1, 1.5, 9], 64, [
  who(P.laksamana, 0.45, 4.7, { turn: PI, lean: [0, 0.1], handR: [0.85, 1.75, 0.3], handL: [-0.85, 1.75, 0.3], face: F("ring", "laugh", [0, 0], -0.35, 0.16) }, 0, 5),
  ...([[P.pelaut, -0.75, 6.2], [P.pelaut3, -2.0, 7.2], [P.pelaut2, 1.7, 6.6], [P.pelaut4, 0.7, 8.0]] as const).map(([k, x, z], i) => who(k, x, z, { turn: PI, lean: [-0.34, 0], handR: [0.8, 1.5, 0.2], handL: [-0.75, 1.1, 0.3], face: F("ring", "wavy", [0.3, 0], -0.3, 0.14) }, 0, 6 + i)),
], (g, set) => { feetOf(g, [[0.45, 4.7], [-0.75, 6.2], [-2.0, 7.2], [1.7, 6.6], [0.7, 8.0]]); return (t) => { set.userData.at(t, { heel: 0.3, men: -1.9, run: 1 }); }; });

// 6 · the king in his camp has no patience left
const tunggu = shot("tenda", SENJA, [0, 1, -1], 9, [0.35, 1.7, 2.7], [0.12, 1.15, -2.4], 60, [who(P.raja, 0.1, -1.35, { turn: 0.05, handLAt: d2([-0.48, 0.86, -0.72]), handR: [0.75, 1.55, 0.4], elbowR: [1, 0.1, 0], face: F("line", "gnash", [0, 0], 0.4, 0.0) }), who(P.pelaut4, 1.35, -0.75, { turn: -0.6, handR: [0.35, 0.95, 0.4], handL: [-0.35, 0.95, 0.4], face: F("O", "wavy", [-0.5, 0], -0.2, 0.12) }, 0, 5)], (g, set) => { const crown = crownOf(g), L = [paper("surat", 0.3), paper("surat", 0.3), paper("rencana", 0.5)]; L.forEach((l, i) => { l.position.set([-0.62, 0.42, 0.02][i], 0.745 + 0.004 * i, [-0.55, -0.62, -0.42][i]); l.rotation.set(-PI / 2, 0, [0.3, -0.25, 0.1][i]); g.add(l); }); feetOf(g, [[0.1, -1.35], [1.35, -0.75]]); return (t, Q, c) => { crown(Q[0], P.raja, c); return set.userData.at(t) as Glow[]; }; });

// 7 · the town waves, the guns salute
const lambai = shot("teluk", PAGI, [2, 1, -2], 40, [-19, 3.1, 11.5], [9, 5.4, -14], 64, [who(P.warga2, -15.0, 7.7, { turn: PI - 0.9, handR: [0.6, 1.95, 0.2], handL: [-0.4, 0.5, 0.2], face: F("arc", "laugh", [0.3, 0], 0, 0.1) }, 0, 5), who(P.warga4, -16.5, 7.0, { turn: 0.5, handR: [0.55, 1.8, 0.2], handL: [-0.6, 1.9, 0.2], face: F("arc", "laugh", [0.3, 0], 0, 0.1) }, 0, 7)], (g, set) => { const ship = set.userData.ship as THREE.Object3D, s = salute(ship, -1); feetOf(g, [[-15.0, 7.7], [-16.5, 7.0]]); return (t) => { set.userData.at(t, { ship: [10, -22, PI / 2, 0, 0], wind: 0.35, cheer: 0.9 }); s((i) => 0.55 + 0.12 * i); }; });

// 8 · the first gust: she leans, and comes up again
const satu = shot("teluk", PAGI, [-10, 4, -70], 60, [-58, 6.5, -36], [-11, 9.5, -84], 52, [], (_g, set) => (t) => { set.userData.at(t, { ship: [-10, -84, PI / 2, 0.32, 0], wind: 1 }); });

// 9 · the second gust: she lies down
const dua = shot("teluk", PAGI, [GRAVE[0], 3, GRAVE[1]], 60, [-72, 6.5, -62], [-31, 7, -120], 54, [], (_g, set) => (t) => { set.userData.at(t, { ship: [GRAVE[0], GRAVE[1], GRAVE[2], -1.0, -1.2], wind: 1 }); });

// 10 · the toy that always stands up again
const boneka = shot("galangan", GALANGAN, [0, 1, 0], 6, [-0.62, 1.42, 2.2], [-0.42, 1.06, -1.0], 56, [who(P.tukang, -0.86, -0.78, { turn: 0.25, lean: [0.05, 0.1], handRAt: d2([TOY[0] - 0.03, TABLE + 0.46, TOY[2] - 0.05]), handL: [-0.45, 0.6, 0.3], face: F("lid", "smile", [0.4, -0.4], 0, 0.1) })], (g, set) => { const toy = put(model("roly_poly", { ...PX, line: 1.4 }), TOY, 0.1), s = model("royal_warship_cut", { px: 1.7, line: 0.9, angle: 40 }); toy.scale.setScalar(1.25); toy.rotation.z = -0.42; s.scale.setScalar(SHIP); g.add(toy, s, contact(TOY[0], TOY[2], 0.2, TABLE + 0.01)); feetOf(g, [[-0.86, -0.78]]); return (t) => { s.position.set(TUB[0], set.userData.water, TUB[2] + 0.24); s.rotation.set(0, -0.12, 0.02 * Math.sin(t)); return set.userData.at(t) as Glow[]; }; });

// 11 · the king's ship is the other way round: heavy above, a small belly
const model_ = shot("galangan", GALANGAN, [0.4, 1, 0], 3, [0.36, 1.26, 2.65], [0.34, 1.16, -0.3], 53, [who(P.tukang, -0.34, -0.86, { turn: 0.35, lean: [0.03, 0.1], handRAt: d2([0.16, 1.3, 0.02]), handL: [-0.75, 1.0, 0.3], face: F("O", "o", [0.5, -0.3], -0.2, 0.12) })], (g, set) => { const s = model("royal_warship_cut", { px: 2.2, line: 1.2, angle: 36 }); s.scale.setScalar(SHIP); g.add(s); feetOf(g, [[-0.34, -0.86]]); return (t) => { s.position.set(TUB[0] + 0.02, set.userData.water, TUB[2] + 0.24); s.rotation.set(0, 0.0, -0.3); return set.userData.at(t) as Glow[]; }; });

// 12 · the water shoots in through the open ports
const banjir = shot("geladak", GELADAK, [0, 1, 0], 10, [3.2, 1.65, 4.4], [-2.6, 0.75, -0.6], 68, [who(P.pelaut, 0.75, 1.1, { turn: 0.5, lean: [0.3, 0.1], handR: [0.8, 1.6, 0.3], handL: [-0.8, 1.6, 0.3], feet: { width: 0.7, stagger: 0.5 }, face: F("ring", "wavy", [0.2, 0], -0.3, 0.16) } as Partial<Key>), who(P.pelaut2, 0.9, -1.9, { turn: 0.3, lean: [0.28, 0], handR: [0.7, 1.4, 0.3], handL: [-0.7, 1.5, 0.3], face: F("ring", "o", [-0.6, 0], -0.3, 0.15) }, 0, 5)], (g, set) => { feetOf(g, [[0.75, 1.1], [0.9, -1.9]]); return (t) => set.userData.at(t, { heel: 0.3, water: 0.95, flow: 1 }) as Glow[]; });

// 13 · she goes down with her flags still flying
const tenggelam = shot("teluk", PAGI, [GRAVE[0], 3, GRAVE[1]], 50, [-66, 3.4, -82], [-35, 8, -118], 62, [who(P.pelaut2, -56.2, -92.4, { turn: 0.2, handR: [0.7, 1.7, 0.2], handL: [-0.7, 1.7, 0.2], face: F("ring", "o", [0.3, 0.2], -0.3, 0.15) }, LOW + 0.36), who(P.kapten, -57.3, -92.0, { turn: 0.4, lean: [0.1, 0.1], handR: [0.5, 0.8, 0.4], handL: [-0.4, 0.8, 0.4], face: F("O", "wavy", [0.5, 0.1], -0.25, 0.1) }, LOW + 0.36, 5)], (g, set) => { const S = [[-56.7, -92.1, 1.2], [-30, -99, 2.4]].map(([x, z, a]) => { const b = put(model("sloop", { px: 2, line: 1 }), [x, LOW, z], a); b.scale.setScalar(1.25); g.add(b); return b; }), foam = Array.from({ length: 9 }, (_, i) => { const s = smoke({ R: 1.6, n: 9, seed: 50 + i, dir: [0, 0.4, 0.2], life: 2.2, rise: 0.2, top: "#ffffff", low: "#9fd0de" }); s.position.set(GRAVE[0] - 17 + 4.2 * i, LOW, GRAVE[1] + 3.4 + 1.2 * Math.sin(i * 2)); g.add(s); return s; }); return (t) => { set.userData.at(t, { ship: [GRAVE[0], GRAVE[1], GRAVE[2], -0.2, -10.5], pitch: 0.06, wind: 0.25 }); S.forEach((b, i) => (b.position.y = LOW + 0.05 * Math.sin(t * 2 + i))); foam.forEach((s, i) => s.at(0.5 + 0.15 * (i % 4))); }; });

// 14 · "whose fault is it?"
const marah = shot("tenda", SENJA, [0, 1, 0], 7, [0.1, 1.42, 2.55], [0.02, 1.32, -2.4], 58, [who(P.raja, 0, 0.55, { turn: 0, lean: [0, 0.06], handR: [0.85, 1.5, 0.3], handL: [-0.7, 1.45, 0.35], elbowR: [1, 0.2, 0], elbowL: [-1, 0.2, 0], face: F("line", "laugh", [0, 0], 0.5, -0.02, { blush: 1 } as Partial<Face>) })], (g, set) => { const crown = crownOf(g), l = paper("surat", 0.32); g.add(l); feetOf(g, [[0, 0.55]]); return (t, Q, c) => { const h = m2(Q[0].handR); l.position.set(h[0] - 0.02, h[1] + 0.16, h[2] + 0.03); l.rotation.set(0, 0.2, 0.25); crown(Q[0], P.raja, c); return set.userData.at(t) as Glow[]; }; });

// 15 · "the king himself said yes to the size"
const sidang = shot("balai", BALAI, [0, 1, -2], 9, [0, 1.62, 2.1], [0.05, 2.15, -5.2], 63, [
  who(P.tukang, 0.92, -1.75, { turn: -0.5, handRAt: d2([0.56, 0.98, -1.5]), handL: [-0.8, 1.7, -0.1], elbowL: [-1, 0.1, 0], face: F("lid", "smile", [-0.5, 0.3], 0, 0.12) }), who(P.hakim2, -1.35, BENCH[2] - 0.75, { turn: 0.3, handR: [0.4, 1.05, 0.5], handL: [-0.4, 1.05, 0.5], face: F("O", "o", [0.5, 0], -0.2, 0.14) }, 0.24, 5), who(P.hakim, 0, BENCH[2] - 0.75, { turn: 0.1, handR: [0.55, 1.6, 0.2], handL: [-0.4, 1.05, 0.5], face: F("ring", "wavy", [0.3, 0.4], -0.25, 0.15) }, 0.24, 6), who(P.hakim2, 1.35, BENCH[2] - 0.75, { turn: -0.3, handR: [0.4, 1.05, 0.5], handL: [-0.4, 1.05, 0.5], face: F("O", "line", [-0.4, 0.3], -0.2, 0.14) }, 0.24, 7),
  who(P.raja, FOTO[0], FOTO[2] + 0.12, { turn: 0, handR: [0.5, 0.45, 0.2], handL: [-0.5, 0.45, 0.2], elbowR: [1, 0.3, 0], elbowL: [-1, 0.3, 0], calm: true, face: F("lid", "smile", [0, 0], 0, 0.1) } as Partial<Key>, FOTO[1] - 0.92, 8),
], (g, set) => { const crown = crownOf(g), pl = paper("rencana", 0.5); g.add(pl); feetOf(g, [[0.92, -1.75]]); return (t, Q, c) => { const h = m2(Q[0].handR); pl.position.set(h[0] - 0.12, h[1] + 0.12, h[2] + 0.04); pl.rotation.set(0, 0.1, 0.08); crown(Q[4], P.raja, c); return set.userData.at(t) as Glow[]; }; });

// 16 · 1961: she comes up again
const angkat = shot("teluk61", PAGI61, [GRAVE[0], 3, GRAVE[1]], 60, [-86, 17, -92], [-31, 3.2, -118], 62, [], (g, set) => {
  const B = [-1, 1].map((s) => { const b = model("barge", { px: 2, line: 0.9 }); b.scale.setScalar(2.1); g.add(b); return [b, s] as const; }), tug = model("tugboat", { px: 2, line: 0.9 }); g.add(tug); const rope = toon({ color: "#4a4452" }), lines_ = Array.from({ length: 10 }, (_, i) => { const m = mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8), rope); g.add(m); void i; return m; }), drip = Array.from({ length: 12 }, (_, i) => { const s = smoke({ R: 0.9, n: 7, seed: 70 + i, dir: [0, 0.2, 0.2], life: 1.8, rise: 0.1, top: "#ffffff", low: "#a9d4e0" }); s.position.set(GRAVE[0] - 20 + 3.4 * i, LOW, GRAVE[1] + 6 + 0.6 * Math.sin(3 * i)); g.add(s); return s; });
  return (t) => { set.userData.at(t, { ship: [GRAVE[0], GRAVE[1], GRAVE[2], 0.03, -2.2] }); for (const [b, s] of B) { b.position.set(GRAVE[0] - 2, LOW + 0.05 * Math.sin(t + s), GRAVE[1] + s * 13.5); b.rotation.y = PI / 2; } tug.position.set(GRAVE[0] + 38, LOW, GRAVE[1] + 7); tug.rotation.y = PI / 2; lines_.forEach((m, i) => { const s = i % 2 ? 1 : -1, x = GRAVE[0] - 12 + 5.4 * Math.floor(i / 2), a = new THREE.Vector3(x, LOW + 2.6, GRAVE[1] + s * 9.4), b = new THREE.Vector3(x, LOW - 1.5, GRAVE[1] + s * 5.0); m.position.copy(a).lerp(b, 0.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.sub(b).normalize()); }); drip.forEach((s, i) => s.at(0.4 + 0.1 * (i % 5))); };
});

// 17 · today: millions look at her
const kini = shot("museum", MUSEUM, [0, 6, 14], 34, [17.2, 11.7, 36.6], [-2.5, 7.4, 6], 64, [who(P.anak, 14.6, 32.2, { turn: 0.2, handR: [0.55, 1.75, 0.2], handL: [-0.5, 0.9, 0.3], face: F("arc", "laugh", [-0.4, 0], 0, 0.12) }, 9.2), who(P.turis, 15.6, 31.0, { turn: -0.1, handR: [0.4, 0.5, 0.2], handL: [-0.75, 1.5, 0.3], face: F("O", "smile", [-0.4, 0], 0, 0.12) }, 9.2, 5)], (g, set) => { feetOf(g, [[14.6, 32.2, 9.2], [15.6, 31.0, 9.2]]); return (t) => set.userData.at(t, { cheer: 0.12 }) as Glow[]; });

export const SHOTS = [hook, meriam, bisik, uji, stop, tunggu, lambai, satu, dua, boneka, model_, banjir, tenggelam, marah, sidang, angkat, kini];
export const film = toonFilm<Place>({ teluk: () => teluk(), teluk61: () => teluk({ year: 1961 }), dek, geladak, galangan, tenda, balai, museum }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await loadVehicles(url, ["royal_warship", "royal_warship_old", "royal_warship_wreck", "royal_warship_cut", "sloop", "fishing_boat", "barge", "tugboat"]); await film.init(gl, url); /* the paints first: the town wears them */ await loadCity(url, "oldtown"); bakeCrowd(gl, CROWD); };
void [AX, BERTH, DECK, DESK, FH, FW, GX, PORTS, beam, board, rng];
