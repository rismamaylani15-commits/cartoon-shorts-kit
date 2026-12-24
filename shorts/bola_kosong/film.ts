// Bola kosong · THE FILM. First version: one picture of every moment (the set stills), before anything moves.
import * as THREE from "three";
import type { Glow, Look, V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { smoke } from "../../kit/toon/fx";
import { bakeCrowd } from "../../kit/toon/crowd";
import { loadCity } from "../../kit/toon/city";
import { loadReal } from "../../kit/toon/real_animals";
import { rng } from "../../kit/toon/tex";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { hold, onHead } from "../../kit/drawn/actions";
import type { DrawnStyle } from "../../kit/drawn/build";
import { headAt } from "../../kit/drawn/build";
import { M_PER_D, toD } from "../../kit/drawn/stage";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CROWD, MANTLE, PEOPLE as P } from "./people";
import { BALL, FIRST, RB, RING, STEP, airBalls, ball, ropes, team } from "./things";
import { BENGKEL, DOOR, HAY, ISTANA, LUB, SIANG, STAND, TEMBAGA, THRONE, TONG, aula, bengkel, dalam, lapangan } from "./sets";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] * M_PER_D, v[1] * M_PER_D, v[2] * M_PER_D], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix3 = (a: V3, b: V3, k: number) => a.map((v, i) => v + (b[i] - v) * k) as V3;
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 38 };
type Place = "lapangan" | "aula" | "bengkel" | "dalam";
type Play = (t: number, Q: Pose3[], cam: V3) => Glow[] | void;
/** somebody who stands at x, z (m) on ground y */
const who = (style: DrawnStyle, x: number, z: number, k: Partial<Key>, y = 0, seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -9, at: D(x, z), turn: 0, handR: [0.45, 0.1, 0.15], handL: [-0.45, 0.1, 0.15], elbowR: [1, -0.4, -0.2], elbowL: [-1, -0.4, -0.2], ...k }] }, fix: (p) => ({ ...p, hips: add(p.hips, [0, 2 * y, 0]), handR: add(p.handR, [0, k.handRAt ? 0 : 2 * y, 0]), handL: add(p.handL, [0, k.handLAt ? 0 : 2 * y, 0]), footR: { ...p.footR, p: add(p.footR.p, [0, 2 * y, 0]) }, footL: { ...p.footL, p: add(p.footL.p, [0, 2 * y, 0]) } }) });
const shot = (set: Place, look: Look, focus: V3, r: number, pos: V3, target: V3, fov: number, actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => Play): Shot<Place> => ({ len: 1.5, set, look: () => look, focus, r, cam: [st(0, pos, target, fov), st(1.5, pos, target, fov)], actors, build });
const feetOf = (g: THREE.Group, L: [number, number, number?][]) => L.forEach(([x, z, y]) => g.add(contact(x, z + 0.04, 0.42, (y ?? 0) + 0.03)));
/** he hangs on a rope that flies away along +x: his body lies in the air, his legs flap behind him. at(t) = his hips (m) */
const dragged = (a: Actor, at: (t: number) => V3): Actor => ({ ...a, fix: (p, t) => { const h = d2(at(t)), f = (s: number): V3 => add(h, [-1.05, 0.12 + 0.16 * Math.sin(t * 19 + s), 0.12 * s]); return { ...p, hips: h, turn: 0.9, lean: [1.12, 0], head: { tilt: -0.25 }, handR: add(h, [2.05, 0.62, 0.12]), handL: add(h, [2.0, 0.5, -0.1]), footR: { ...p.footR, p: f(-1) }, footL: { ...p.footL, p: f(1) } }; } });
/** what the emperor wears that is a thing: the crown on his hair, the mantle of cloth and fur round his neck. Both turn to the camera with him */
export const crownOf = (g: THREE.Group, cloth = MANTLE) => {
  const c = model("crown", PX), m = model("royal_mantle", { ...PX, mats: { cloth: toon({ color: cloth, side: THREE.DoubleSide }) } }); c.scale.setScalar(1.05); g.add(c, m);
  return (p: Pose3, st_: DrawnStyle, cam: V3) => { const h = onHead(p, st_, cam, 0.37), n = headAt(p, st_, toD(cam)).at(0, 0.56, -0.02), l = p.lean ?? [0, 0]; c.position.set(...m2(h.p)); m.position.set(...m2(n)); const a = Math.atan2(cam[0] - c.position.x, cam[2] - c.position.z); c.rotation.set(0, a, h.tilt); m.rotation.set(0, a, -0.8 * (l[0] * Math.cos(a) - l[1] * Math.sin(a))); };
};
/** the emperor on his throne under the canopy, two guards, two of the court */
const COURT = (face: Face, more: Partial<Key> = {}): Actor[] => [who(P.kaisar, STAND[0], STAND[2] + 0.1, { face, ...more }, STAND[1]), who(P.tamu, -1.75, STAND[2] + 0.5, { turn: 0.3, face: F("O", "smile", [0.3, -0.2], 0, 0.1) }, STAND[1], 5), who(P.tamu2, 1.75, STAND[2] + 0.4, { turn: -0.3, face: F("arc", "laugh", [-0.3, -0.2], 0, 0.08) }, STAND[1], 7)];
/** the two bowls in his hands, their open sides to the camera (open = 1) or to each other (0) */
const inHands = (b: ReturnType<typeof ball>, p: Pose3, open = 1) => { const [l, r] = [m2(p.handR), m2(p.handL)].sort((x, y) => x[0] - y[0]), a = open * 1.15; for (const [h, q, s] of [[b.right, r, 1], [b.left, l, -1]] as const) { h.position.set(q[0] + s * 0.02, q[1], q[2] + 0.1); h.rotation.set(0, s * a, 0); } };
/** the box he stands on, so everybody sees him behind the ball */
const STOOL = 0.26, stool = (g: THREE.Group) => { const c = model("crate", PX), b = new THREE.Box3().setFromObject(c), k = STOOL / (b.max.y - b.min.y); c.scale.set(0.62 / (b.max.x - b.min.x), k, 0.46 / (b.max.z - b.min.z)); g.add(put(c, [0, -b.min.y * k, -0.5]), contact(0, -0.48, 0.42, 0.03)); };
const trestle = (g: THREE.Group) => g.add(put(model("ball_cradle", PX), [0, 0, 0]), contact(0, 0, 0.62, 0.03));
/** clods that fly up behind the hooves */
const dig = (g: THREE.Group, side: 1 | -1, n = 8) => { const r = rng(side + 9), L = Array.from({ length: n }, (_, i) => { const s = smoke({ R: 0.34, n: 8, seed: 20 + i, dir: [-side * 0.9, 0.5, 0.2], life: 1.6, rise: 0.3, top: "#e8c9a0", low: "#b98a62" }); s.position.set(side * (FIRST + STEP * i * 0.95 - 0.5), 0.1, (r() - 0.5) * 1.6); g.add(s); return s; }); return (t: number) => L.forEach((s, i) => s.at(0.25 + ((t * 0.8 + i * 0.37) % 0.9))); };

// 1 · the first picture: he claps the bowls together, thirty horses wait
const hook = shot("lapangan", SIANG, [0, 1, -1], 13, [-2.2, 1.95, 4.35], [0.62, 0.92, -1.0], 64, [
  who(P.walikota, 0.0, -0.46, { turn: 0.05, handRAt: d2([-0.4, 1.0, -0.14]), handLAt: d2([0.4, 1.0, -0.14]), elbowR: [1, 0.2, 0.2], elbowL: [-1, 0.2, 0.2], face: F("line", "laugh", [0, 0], -0.1, 0.12) }, 0.26), ...COURT(F("O", "o", [0, -0.2], 0, 0.14), { handR: [0.7, 1.5, 0.3] }),
  who(P.penasihat, -1.12, -0.3, { turn: 0.6, handR: [0.3, 1.0, 0.5], handL: [-0.3, 0.95, 0.5], face: F("lid", "wavy", [0.6, 0], 0.1, 0.02) }), who(P.kusir, 2.3, 1.35, { turn: -0.3, handR: [0.6, 1.5, 0.3], face: F("dot", "o", [-0.4, 0], 0, 0.1) }),
], (g, set) => { trestle(g); stool(g); const b = ball(), A = team(1), B = team(-1), crown = crownOf(g); b.position.set(...BALL); g.add(b, A, B); feetOf(g, [[-1.12, -0.3], [2.3, 1.35]]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.25 }); b.at(0.2); A.at({ f: 30 * t, out: () => 0.1 }); B.at({ f: 30 * t, out: () => 0.1 }); crown(Q[1], P.kaisar, c); }; });

// 2 · the hall: he promises to show emptiness, his cushion carries nothing
const janji = shot("aula", ISTANA, [0, 1, -5], 9, [-2.5, 2.5, 2.6], [0.35, 2.35, -8.6], 64, [
  who(P.kaisar, THRONE[0], THRONE[2] + 0.85, { handR: [0.55, 0.9, 0.35], face: F("lid", "line", [-0.1, -0.4], 0.1, 0.1) }, THRONE[1]), who(P.walikota, 0.1, -4.7, { turn: PI - 0.45, lean: [0, 0.22], handR: [0.35, 1.0, 0.75], handL: [-0.35, 1.0, 0.75], face: F("arc", "laugh", [0.2, 0.3], 0, 0.1) }),
  who(P.penasihat, 2.0, -7.6, { turn: -0.7, handR: [0.35, 0.95, 0.45], handL: [-0.5, 1.5, 0.35], face: F("lid", "smirk" as Face["mouth"], [-0.6, -0.1], 0.25, 0.04) }), who(P.pengawal, -2.3, -7.7, { turn: 0.4, handR: [0.6, 1.0, 0.2] }, 0, 6), who(P.pengawal, 3.1, -6.6, { turn: -0.5, handL: [-0.6, 1.0, 0.2] }, 0, 8),
], (g, set) => { const cu = model("cushion", PX), crown = crownOf(g), a = model("halberd", PX), b = model("halberd", PX); a.scale.setScalar(1.15); b.scale.setScalar(1.15); g.add(cu, a, b); feetOf(g, [[0.1, -4.7], [2.0, -7.6], [-2.3, -7.7], [3.1, -6.6]]); return (t, Q, c) => { const m = mix3(m2(Q[1].handR), m2(Q[1].handL), 0.5); cu.position.set(m[0], m[1] + 0.02, m[2]); cu.rotation.y = PI - 0.45; hold(a, Q[3].handR, c); hold(b, Q[4].handL, c); crown(Q[0], P.kaisar, c); return set.userData.at(t) as Glow[]; }; });

// 3 · the whole court laughs
const tawa = shot("aula", ISTANA, [1, 1, -5], 8, [0.5, 1.75, -1.7], [1.05, 1.42, -7.2], 60, [
  who(P.penasihat, 1.0, -4.5, { turn: -0.15, lean: [0.05, -0.14], handR: [0.5, 1.05, 0.45], handL: [-0.75, 1.55, 0.35], elbowL: [-1, 0, 0], face: F("arc", "laugh", [-0.3, 0.1], 0.1, 0.12) }), who(P.tamu, -0.1, -6.2, { turn: 0.3, lean: [0.1, 0.15], handR: [0.2, 0.8, 0.5], handL: [-0.2, 0.8, 0.5], face: F("line", "laugh", [0.3, 0], 0, 0.1) }, 0, 5), who(P.tamu3, 2.1, -6.0, { turn: -0.3, lean: [-0.08, -0.15], handL: [-0.55, 1.4, 0.3], face: F("arc", "laugh", [-0.4, 0], 0, 0.12) }, 0, 6), who(P.tamu2, 0.95, -7.4, { handR: [0.6, 1.5, 0.3], handL: [-0.6, 1.5, 0.3], face: F("arc", "laugh", [0, 0], 0, 0.1) }, 0, 7), who(P.kaisar, 0, THRONE[2] + 0.85, { lean: [0.1, 0], face: F("arc", "laugh", [0.2, -0.2], 0, 0.1) }, THRONE[1], 4),
], (g, set) => { const crown = crownOf(g); feetOf(g, [[1.0, -4.5], [-0.1, -6.2], [2.1, -6.0], [0.95, -7.4]]); return (t, Q, c) => { crown(Q[4], P.kaisar, c); return set.userData.at(t, { cheer: 0.8 }) as Glow[]; }; });

// 4 · the workshop: air whistles in between the staves
const tong = shot("bengkel", BENGKEL, [0, 0.8, -0.5], 5, [0.2, 1.75, 3.5], [-0.04, 1.05, -1.3], 64, [
  who(P.walikota, -0.86, 0.05, { turn: 0.5, lean: [0.1, 0.12], handR: [0.75, 0.85, 0.6], handL: [-0.4, 1.35, 0.4], face: F("ring", "wavy", [0.6, -0.2], 0.2, 0.12) }),
], (g, set) => {
  const k = put(model("oak_keg", PX), TONG), pump = put(model("guericke_pump", PX), [1.05, 0, -0.75]), lev = put(model("pump_lever", PX), [1.39, 1.2, -0.75]); lev.rotation.z = 0.35; feetOf(g, [[-0.86, 0.05]]); g.add(k, pump, lev, contact(0, -0.6, 0.8, 0.02), contact(1.05, -0.75, 0.6, 0.02));
  const air = airBalls(40, 0.05), R = rng(5), J = Array.from({ length: 40 }, () => [R() * 2 * PI, R(), R()] as const); g.add(air);
  return (t) => { air.at((i) => { const [a, h, q] = J[i], d = 1.45 - ((t * 0.7 + q) % 1) * 0.95; return [[TONG[0] + Math.cos(a) * d, 0.35 + 0.85 * h, TONG[2] + Math.sin(a) * d], 0.6 + 0.6 * q]; }); return set.userData.at(t) as Glow[]; };
});

// 5 · two bowls of copper
const mangkuk = shot("lapangan", SIANG, [0, 1, 0], 8, [0.35, 1.5, 4.3], [-0.15, 1.15, -3], 60, [
  who(P.walikota, -0.05, 1.35, { turn: 0, handR: [1.0, 0.5, 0.4], handL: [-1.0, 0.5, 0.4], elbowR: [1, 0.3, -0.1], elbowL: [-1, 0.3, -0.1], face: F("lid", "smile", [0, 0], -0.1, 0.12) }), ...COURT(F("lid", "wavy", [0, -0.3], 0.15, 0.08)),
], (g, set) => { trestle(g); const b = ball(), crown = crownOf(g); g.add(b); feetOf(g, [[-0.05, 1.35]]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.05 }); inHands(b, Q[0]); crown(Q[1], P.kaisar, c); }; });

// 6 · he pumps the air out
const pompa = shot("lapangan", SIANG, [0.4, 1, 0], 7, [0.05, 1.65, 5.0], [0.44, 0.95, -1.2], 60, [
  who(P.walikota, 1.42, 0.16, { turn: -0.15, lean: [-0.05, 0.16], handRAt: d2([1.27, 1.03, 0.54]), handLAt: d2([1.48, 0.95, 0.54]), face: F("line", "gnash", [-0.5, -0.1], 0.3, 0.02) }), ...COURT(F("O", "o", [0.2, -0.2], 0, 0.12)), who(P.penasihat, -0.75, 0.15, { turn: 0.5, handR: [0.35, 0.95, 0.5], handL: [-0.35, 0.95, 0.5], face: F("lid", "line", [0.6, 0], 0.2, 0.05) }),
], (g, set) => { trestle(g); const b = ball(), crown = crownOf(g), pump = put(model("guericke_pump", PX), [0.62, 0, 0.5]), lev = put(model("pump_lever", PX), [0.94, 1.17, 0.5]), hose = ropes(12, 0.024, "#6a4630"); pump.scale.setScalar(0.94); lev.scale.setScalar(0.6); b.position.set(...BALL); g.add(b, pump, lev, hose, contact(0.62, 0.5, 0.55, 0.03)); feetOf(g, [[1.42, 0.16], [-0.75, 0.15]]); const top = add(BALL, [(RB + 0.19) * Math.sin(0.4), (RB + 0.19) * Math.cos(0.4), 0]), end: V3 = [0.3, 1.08, 0.5], on = (u: number): V3 => { const p = mix3(top, end, u); p[1] += 0.55 * u * (1 - u); return p; }; hose.at((i) => [on(i / 12), on((i + 1) / 12)]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.1 }); b.at(0); lev.rotation.z = -0.35; crown(Q[1], P.kaisar, c); }; });

// 7 · the adviser pulls with all his might
const tarik = shot("lapangan", SIANG, [0.4, 1, 0], 7, [0.5, 1.35, 4.5], [0.28, 0.95, -2.5], 58, [
  who(P.penasihat, 1.22, 0.05, { turn: -1.1, lean: [0.42, -0.1], hip: 0.95, feet: { width: 0.5 }, handRAt: d2(add(BALL, [0.56, 0.05, 0.05])), handLAt: d2(add(BALL, [0.58, -0.05, -0.03])), face: F("line", "gnash", [-0.5, 0], 0.4, 0.0, { blush: 1 } as Partial<Face>) }), ...COURT(F("arc", "laugh", [0.1, -0.2], 0, 0.1)), who(P.walikota, -0.62, 0.2, { turn: 0.35, handR: [0.5, 0.35, 0.25], handL: [-0.5, 0.35, 0.25], elbowR: [1, 0, 0], elbowL: [-1, 0, 0], face: F("lid", "smile", [0.5, 0], -0.1, 0.12) }),
], (g, set) => { trestle(g); const b = ball(), crown = crownOf(g); b.position.set(...BALL); g.add(b); feetOf(g, [[1.32, 0.05], [-0.62, 0.2]]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.3 }); b.at(0); crown(Q[1], P.kaisar, c); }; });

// 8 · two horses
const dua = shot("lapangan", SIANG, [0, 1, 0], 9, [-4.9, 2.2, 6.6], [0.75, 0.85, -0.5], 62, [
  who(P.walikota, 0.0, -0.46, { turn: 0.1, handR: [0.5, 0.4, 0.3], handL: [-0.5, 0.4, 0.3], face: F("lid", "smile", [0.4, 0], 0, 0.1) }), ...COURT(F("line", "laugh", [0, -0.2], 0.2, 0.06), { handR: [0.9, 1.45, 0.4], handL: [-0.9, 1.45, 0.4] }), who(P.kusir2, 2.1, 1.25, { turn: -0.2, handR: [0.55, 1.6, 0.3], face: F("O", "laugh", [-0.4, 0], 0, 0.1) }),
], (g, set) => { trestle(g); const b = ball(), A = team(1, 1), B = team(-1, 1), crown = crownOf(g), a = dig(g, 1, 1), c1 = dig(g, -1, 1); b.position.set(...BALL); g.add(b, A, B); feetOf(g, [[2.1, 1.25]]); stool(g); return (t, Q, c) => { set.userData.at(t, { cheer: 0.4 }); b.at(0); A.at({ f: 30 * t, clip: "walk", pull: 1, n: 1, two: 0 }); B.at({ f: 30 * t + 9, clip: "walk", pull: 1, n: 1, two: 0 }); a(t); c1(t); crown(Q[1], P.kaisar, c); }; });

// 9 · thirty horses, fifteen a side
const tigapuluh = shot("lapangan", SIANG, [0, 1, 0], 22, [-13.5, 7.6, 12.5], [1.6, 0.4, -1.2], 60, [
  who(P.walikota, -0.4, 1.5, { turn: -0.2, handR: [0.5, 0.4, 0.3], handL: [-0.5, 0.4, 0.3], face: F("lid", "smile", [0, 0], 0, 0.1) }), ...COURT(F("ring", "o", [0, -0.2], -0.2, 0.14), { handR: [0.6, 1.62, 0.2], handL: [-0.6, 1.62, 0.2] }),
], (g, set) => { trestle(g); const b = ball(), A = team(1), B = team(-1, 8), crown = crownOf(g), a = dig(g, 1), c1 = dig(g, -1); b.position.set(...BALL); g.add(b, A, B); feetOf(g, [[-0.4, 1.5]]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.7 }); b.at(0); A.at({ f: 30 * t, clip: "walk", pull: 1 }); B.at({ f: 30 * t, clip: "walk", pull: 1 }); a(t); c1(t); crown(Q[1], P.kaisar, c); }; });

// 10 · the inside: nothing at all
const kosong = shot("dalam", TEMBAGA, [0, -3, 0], 9, [-5.7, -1.6, 0.9], [1.0, 1.3, -0.1], 84, [], (_g, set) => (t) => set.userData.at(t, { eye: 1, lid: 0.3, look: [-0.5, -0.4] }) as Glow[]);

// 11 · balls of air press from every side, nobody inside presses back
const udara = shot("lapangan", SIANG, [0, 1, 0], 6, [-0.05, 1.3, 3.1], [-0.16, 1.0, -1.5], 58, [who(P.walikota, -1.02, -0.35, { turn: 0.5, handR: [0.85, 1.35, 0.4], elbowR: [1, 0, 0], handL: [-0.45, 0.3, 0.2], face: F("O", "o", [0.6, 0], 0, 0.12) }), ...COURT(F("O", "line", [0, -0.2], 0, 0.1))], (g, set) => {
  trestle(g); const b = ball({ cut: true }), crown = crownOf(g), air = airBalls(150, 0.042), R = rng(8), J = Array.from({ length: 150 }, () => { const z = 2 * R() - 1, a = R() * 2 * PI, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), z, q * Math.sin(a), R()] as const; }); b.position.set(...BALL); g.add(b, air); feetOf(g, [[-1.02, -0.35]]);
  return (t, Q, c) => { set.userData.at(t, {}); b.at(0); air.at((i) => { const [x, y, z, q] = J[i]; if (z > 0.35) return null; const d = 0.4 + 0.42 * ((q + t * 0.5) % 1) ** 1.6; return [[BALL[0] + x * d, BALL[1] + y * d, BALL[2] + z * d], 1.1 - 0.3 * q]; }); crown(Q[1], P.kaisar, c); };
});

// 12 · as if an elephant sat on each side
const gajah = shot("lapangan", SIANG, [0, 1, 0], 8, [-0.9, 1.5, 6.6], [0.0, 1.15, -1.5], 62, [who(P.penasihat, 0.62, 2.0, { turn: -0.4, lean: [0.05, -0.16], handR: [0.7, 1.5, 0.3], handL: [-0.7, 1.5, 0.3], face: F("ring", "o", [-0.4, 0.3], -0.2, 0.15) }), ...COURT(F("ring", "o", [0, -0.2], -0.2, 0.14))], (g, set) => {
  trestle(g); const b = ball(), crown = crownOf(g); b.position.set(...BALL); g.add(b); for (const s of [-1, 1]) { const e = model("elephant_sit", { px: 3, line: 1.3, angle: 40 }); e.scale.setScalar(0.72); g.add(put(e, [s * (0.36 + 0.55), 0, 0], s > 0 ? PI / 2 : -PI / 2), contact(s * 1.0, 0, 0.9, 0.03)); } feetOf(g, [[0.62, 2.0]]);
  return (t, Q, c) => { set.userData.at(t, { cheer: 0.5 }); b.at(0); crown(Q[1], P.kaisar, c); };
});

// 13 · one small tap
const keran = shot("lapangan", SIANG, [0, 1.3, 0], 4, [0.55, 1.35, 1.95], [-0.02, 1.12, -1.0], 54, [who(P.walikota, -0.3, -0.42, { turn: 0.3, lean: [0.05, 0.12], handRAt: d2(add(BALL, [0.14, 0.42, 0.05])), face: F("lid", "smile", [0.5, -0.3], 0, 0.12) }), ...COURT(F("O", "o", [0, -0.2], 0, 0.12))], (g, set) => {
  trestle(g); const b = ball(), crown = crownOf(g), A = team(1, 2), B = team(-1, 2); b.position.set(...BALL); g.add(b, A, B); const air = airBalls(26, 0.022), R = rng(3), J = Array.from({ length: 26 }, () => [R() - 0.5, R() - 0.5, R()] as const), m = add(BALL, [(RB + 0.2) * Math.sin(0.4), (RB + 0.2) * Math.cos(0.4), 0]); g.add(air);
  return (t, Q, c) => { set.userData.at(t, {}); b.at(0.012, 1.2); A.at({ f: 30 * t, clip: "walk", pull: 1 }); B.at({ f: 30 * t, clip: "walk", pull: 1 }); air.at((i) => { const [x, z, q] = J[i], u = 1 - ((q + t) % 1); return [[m[0] + 0.1 * u + x * 0.5 * u, m[1] + 0.42 * u, m[2] + z * 0.5 * u], 0.5 + u]; }); crown(Q[1], P.kaisar, c); };
});

// 14 · the bowls fall apart, the horses still pull, the adviser holds the rope
const lepas = shot("lapangan", SIANG, [17, 1, 1], 12, [13.2, 1.7, 5.9], [16.9, 1.15, 0.1], 62, [dragged(who(P.penasihat, 15.2, 0.35, { face: F("ring", "o", [0.6, 0], -0.3, 0.16) }), () => [15.2, 0.75, 0.35]), who(P.kusir2, 22.6, 4.0, { turn: -0.6, handR: [0.6, 1.7, 0.2], handL: [-0.6, 1.7, 0.2], face: F("ring", "o", [-0.6, 0], -0.2, 0.15) }, 0, 5)], (g, set) => {
  const A = team(1, 6), b = ball(), rope = ropes(8, 0.026), dust = new THREE.Group(), a = dig(dust, 1, 8), end: V3 = [14.6 + FIRST - 1.15, 0.86, 0], far = contact(15.2, 0.4, 0.6, 0.03); dust.position.set(13.4, 0, -0.5); g.add(A, b, rope, far, dust); A.position.x = 14.6; b.left.visible = false; b.right.position.set(17.1, 0.33, 1.15); b.right.rotation.set(0.4, 0.5, -0.5); feetOf(g, [[22.6, 4.0]]);
  return (t, Q) => { set.userData.at(t, { cheer: 0.8 }); a(t); A.at({ f: 30 * t, clip: "run", pull: 0.6, n: 15 }); const h = mix3(m2(Q[0].handR), m2(Q[0].handL), 0.5); rope.at((i) => [mix3(h, end, i / 8), mix3(h, end, (i + 1) / 8)]); };
});

// 15 · once more!
const lagi = shot("lapangan", SIANG, [0, 1, -6], 9, [-0.7, 1.55, -2.7], [0.12, 1.5, -9.5], 62, [who(P.kaisar, 0.1, -6.6, { lean: [0, 0.05], handR: [1.0, 0.75, 0.4], elbowR: [1, 0.2, 0], handL: [-1.0, 0.75, 0.4], elbowL: [-1, 0.2, 0], face: F("arc", "laugh", [0, 0], 0, 0.14) }), who(P.tamu, -1.5, STAND[2] + 0.9, { turn: 0.3, handR: [0.3, 1.1, 0.4], handL: [-0.3, 1.1, 0.4], face: F("arc", "laugh", [0.3, 0], 0, 0.1) }, STAND[1], 5), who(P.tamu2, 1.75, STAND[2] + 0.8, { turn: -0.3, handR: [0.6, 1.6, 0.3], handL: [-0.6, 1.6, 0.3], face: F("arc", "laugh", [-0.3, 0], 0, 0.1) }, STAND[1], 7), who(P.pengawal, -1.75, -6.75, { turn: 0.2, handR: [0.6, 1.0, 0.2] }, 0, 6)], (g, set) => { const crown = crownOf(g), b = ball(), a = model("halberd", PX); a.scale.setScalar(1.15); g.add(b, a); feetOf(g, [[0.1, -6.6], [-1.75, -6.75]]); return (t, Q, c) => { set.userData.at(t, { cheer: 0.9 }); crown(Q[0], P.kaisar, c); hold(a, Q[3].handR, c); inHands(b, Q[0]); }; });

export const SHOTS = [hook, janji, tawa, tong, mangkuk, pompa, tarik, dua, tigapuluh, kosong, udara, gajah, keran, lepas, lagi], film = toonFilm<Place>({ lapangan, aula, bengkel, dalam }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await loadReal(url, ["horse", "horse_far"]); await film.init(gl, url); /* the paints first: the town wears them */ await loadCity(url, "oldtown"); bakeCrowd(gl, CROWD); };
void [DOOR, HAY, LUB, RING, toon, mesh, inkAll];
