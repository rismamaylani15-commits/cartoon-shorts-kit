// Air mancur · THE PICTURES of the places (the set stills for approval). The film itself comes after the user has approved them.
import * as THREE from "three";
import { toon, type Glow, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { bakeCrowd, crowd } from "../../kit/toon/crowd";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import { headAt } from "../../kit/drawn/build";
import { M_PER_D, toD } from "../../kit/drawn/stage";
import type { Key, Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { PEOPLE } from "./people";
import { LATE, PIT, RES, RW, SUNNY, VAULT, bendX, field, kanal, pipa, sungai, taman } from "./sets";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], m = (p: V3): V3 => [p[0] * M_PER_D, p[1] * M_PER_D, p[2] * M_PER_D];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 38 };

// ---------- the whistle: its mouth between his lips, his hand round its body ----------
/** dir = the side of the picture it points to */
const whistles = (style: DrawnStyle, dir: 1 | -1 = -1): Actor["fix"] => (p, _t, cam) => { const h = headAt(p, style, toD(cam)); return { ...p, handR: h.at(h.mouth[0] + 0.33 * dir, h.mouth[1] - 0.01, 0.26) }; };
const whistle = () => { const o = model("whistle", { px: 2.2, line: 1, angle: 40 }); o.scale.setScalar(1.75); return Object.assign(o, { at: (p: Pose3, style: DrawnStyle, cam: V3, dir: 1 | -1 = -1) => { const h = headAt(p, style, toD(cam)), w = m(h.at(h.mouth[0] + 0.02 * dir, h.mouth[1], 0.34)); o.position.set(...w); o.rotation.set(0, Math.atan2(cam[0] - w[0], cam[2] - w[2]) + (dir < 0 ? PI : 0), 0); } }); };

// ---------- the pictures ----------
type Place = "taman" | "pipa" | "sungai" | "kanal";
const still = (set: Place, look: Shot["look"], focus: V3, r: number, cam: [V3, V3, number], actors: Actor[], build: Shot["build"]): Shot<Place> => ({ len: 2, set, look, focus, r, cam: [st(0, ...cam), st(2, ...cam)], actors, build });
const one = (style: DrawnStyle, key: Partial<Key>, fix?: Actor["fix"], seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -5, ...key }] } as Script, fix });
/** stands on ground that is not at 0 */
const up = (y: number, fix?: Actor["fix"]): Actor["fix"] => (p, t, cam) => { const v = (q: V3): V3 => [q[0], q[1] + 2 * y, q[2]], o = { ...p, hips: v(p.hips), footR: { ...p.footR, p: v(p.footR.p) }, footL: { ...p.footL, p: v(p.footL.p) }, handR: v(p.handR), handL: v(p.handL) }; return fix ? fix(o, t, cam) : o; };
const P = PEOPLE, live = (set: THREE.Group, t: number): Glow[] | void => set.userData.at(t + 4), lampGlass = () => toon({ color: "#ffd98a", glow: 1 });

// 1 · one whistle, and the king's water stands up
const hook = still("taman", () => SUNNY, [-6, 1, 18], 13, [[-6.6, 1.5, 26.9], [-5.05, 2.95, 10], 62], [
  one(P.dia, { at: D(-6.98, 23.6), turn: 0.35, handL: [-0.72, 1.15, 0.1], elbowL: [-1, -0.5, 0], lean: [0, 0.05], face: F("lid", "o", [0.6, -0.1], 0.1, 0.08) }, whistles(P.dia)),
  one(P.raja, { at: D(-4.15, 18.9), turn: 0.1, handR: [0.62, 0.62, 0.3], handL: [-0.55, 0.1, 0.1], face: F("lid", "smirk", [0, 0.1], 0, 0.1) }, undefined, 5),
  one(P.tamu, { at: D(-5.0, 16.6), turn: 0.3, handR: [0.6, 1.7, 0.1], handL: [-0.5, 0.4, 0.2], face: F("O", "laugh", [0.4, 0.5], 0, 0.12) }, undefined, 7),
  one(P.duta, { at: D(-6.05, 15.4), turn: 0.2, handR: [0.55, 0.2, 0.2], handL: [-0.62, 1.6, 0.1], elbowL: [-1, 0, 0], face: F("O", "o", [0.3, 0.6], 0, 0.14) }, undefined, 11),
  one(P.tamu2, { at: D(-2.75, 16.4), turn: -0.3, handR: [0.35, 0.9, 0.3], handL: [-0.35, 0.9, 0.3], face: F("arc", "smile", [0, 0], 0, 0.1) }, undefined, 9),
], (g, set) => { const w = whistle(), stick = model("walking_stick", PX); g.add(w, stick); return (t, Q, c) => { w.at(Q[0], P.dia, c); hold(stick, Q[1].handR, c, [0, -0.86], 0, 0.03); return live(set, t); }; });

// 2 · behind the hedge the men wait at their valve, both hands on its key
/** where the hands go on the key: s = the side of the hatch the man stands on */
const KEY = 1.17, grips = (s: 1 | -1): Actor["fix"] => up(0.15, (p) => { const at = (d: number): V3 => [2 * (PIT[0] + s * d), 2 * KEY, 2 * PIT[2]]; return { ...p, handR: at(s < 0 ? 0.36 : 0.24), handL: at(s < 0 ? 0.24 : 0.36) }; });
const valve = still("taman", () => SUNNY, [26.5, 0.8, 26], 9, [[28.75, 1.6, 31.2], [26.0, 1.36, 24], 62], [
  one(P.keran, { at: D(PIT[0] + 0.7, PIT[2]), turn: -0.5, lean: [-0.16, 0], elbowR: [1, 0, 0], elbowL: [1, -0.4, 0], face: F("lid", "wavy", [-0.4, -0.2], 0.2, 0) }, grips(1)),
  one(P.keran2, { at: D(PIT[0] - 0.7, PIT[2]), turn: 0.5, lean: [0.16, 0], elbowR: [-1, -0.4, 0], elbowL: [-1, 0, 0], head: { tilt: -0.1 }, face: F("O", "line", [-0.7, 0.2], 0, 0.12) }, grips(-1), 6),
], (g, set) => { const key = put(model("valve_key", PX), [PIT[0], PIT[1] + KEY - 1.46, PIT[2]]); g.add(key); return (t) => live(set, t); });

// 3 · the water waits on the hill, high above the garden
const RX = RES[0] + RW + 0.85, RIM = RES[1] + 0.55, tank = still("taman", () => SUNNY, [RX - 2, RES[1], 8], 14, [[RX - 5.2, RES[1] + 5.0, 9.4], [RX + 51, RES[1] - 24, -2.6], 68], [
  one(P.insinyur, { at: D(RX - 0.05, 7.2), turn: -1.1, handR: [0.5, 0.1, 0.2], handL: [-0.95, 0.95, 0.1], elbowL: [-1, -0.4, 0], face: F("lid", "smile", [0.5, -0.1], 0, 0.08) }, up(RIM)),
], (_g, set) => (t) => live(set, t));

// 4 · through pipes as thick as a man, under the garden
const under = still("pipa", () => VAULT, [0, 1, 0], 9, [[1.0, 1.62, 5.4], [-0.25, 1.62, -6], 66], [
  one(P.keran2, { at: D(-0.28, 1.5), turn: 0.25, handR: [0.66, 1.0, 0.25], handL: [-0.55, 0.2, 0.15], elbowR: [1, 0, 0], face: F("O", "o", [-0.5, 0.1], 0, 0.12) }),
  one(P.keran, { at: D(bendX(-3.2) + 0.95, -3.2), turn: -0.5, handR: [0.35, 1.5, 0.35], handL: [-0.4, 1.4, 0.35], face: F("chevron", "wavy", [0, 0], 0.2, 0.02) }, undefined, 8),
], (g, set) => { const lamp = model("oil_lantern", PX), wr = model("wrench", PX); lamp.scale.setScalar(1.15); lamp.traverse((q) => { if (q.userData.paint === "lamp_light") (q as THREE.Mesh).material = lampGlass(); }); g.add(lamp, wr); return (t, Q, c) => { hold(lamp, Q[0].handR!, c, [0, -0.02], 0, 0.03); hold(wr, Q[1].handL!, c, [0, 0], 0.4, 0.03); const L = live(set, t) as Glow[]; return [...L.slice(1, 6), { pos: lamp.position.toArray().map((v, i) => v - (i === 1 ? 0.3 : 0)) as V3, color: "#ffb45a", strength: 0.9, reach: 4.5 }]; }; });

// 5 · fourteen wheels push the river uphill, and the noise is past bearing
const BOAT: V3 = [-37.9, 0.12, 34.8], marly = still("sungai", () => SUNNY, [-26, 4, 20], 44, [[-43.6, 3.1, 39.2], [58, 23, -7], 68], [
  one(P.insinyur, { at: D(BOAT[0], BOAT[2]), turn: -0.9, handR: [0.52, 1.36, 0.12], handL: [-0.52, 1.36, 0.12], elbowR: [1, 0.2, 0], elbowL: [-1, 0.2, 0], face: F("chevron", "wavy", [0, 0], 0.3, 0.02) }, up(BOAT[1] + 0.32)),
], (g, set) => { const b = put(model("dinghy", PX), BOAT, 1.9); g.add(b); return (t) => live(set, t); });

// 6 · eighty kilometres of ditch, and then the war came
const ditch = still("kanal", () => LATE, [0, -3, -4], 20, [[3.6, -2.5, 8.6], [0.7, 0.6, -22], 66], [
  one(P.raja, { at: D(1.95, 3.2), turn: 0.3, handR: [0.7, 0.55, 0.3], handL: [-0.55, 0.0, 0.1], face: F("lid", "frown", [-0.5, 0.3], -0.2, 0.06) }, up(field(1.95, 3.2))),
  one(P.penggali, { at: D(2.1, -4.0), turn: 0.2, handR: [0.6, 0.6, 0.3], handL: [-0.62, 1.5, 0.1], face: F("lid", "line", [0.4, 0.2], 0, 0.06) }, up(field(2.1, -4.0)), 8),
], (g, set) => { const stick = model("walking_stick", PX), sh = model("shovel", PX), men = crowd(Array.from({ length: 42 }, (_, i) => { const z = -5.5 - 1.5 * Math.floor(i / 2) - 0.4 * (i % 2), x = 3.5 + 0.9 * (i % 2) + 0.15 * Math.sin(i * 7) + 0.05 * (z + 5); return { p: [x, field(x, z) + 0.05, z] as V3, to: [0.1, -1] as [number, number] }; }), 4); g.add(stick, sh, men); return (t, Q, c) => { hold(stick, Q[0].handR!, c, [0, -0.86], 0, 0.03); hold(sh, Q[1].handR!, c, [0, -0.75], 0, 0.03); men.at(0); return live(set, t); }; });

export const SHOTS = [hook, valve, tank, under, marly, ditch], film = toonFilm<Place>({ taman, pipa, sungai, kanal }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await film.init(gl, url); bakeCrowd(gl, [P.prajurit, { ...P.prajurit, body: { ...P.prajurit.body, base: "#dcd6cc" } }]); };
