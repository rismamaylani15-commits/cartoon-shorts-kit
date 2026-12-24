// Suara Krakatau · THE PICTURES of the places (the set stills for approval). The film itself comes after the user has approved them.
import * as THREE from "three";
import { type Glow, type V3 } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import { headAt } from "../../kit/drawn/build";
import { toD } from "../../kit/drawn/stage";
import type { Key, Script } from "../../kit/drawn/perform";
import type { Face } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { PEOPLE } from "./people";
import { PLACES, loadEarth, shatter } from "./alam";
import { ABU, ANGKASA, BANK, BATAVIA, HUTAN, KEBUN, KINI, LAGUNA, LEDAK, MEI, PAGI, PARIS, SHOW, WALL, batavia, before, benteng, bumi, garden, kolam, paris, pelabuhan, pulau, selat, ship, strand } from "./sets";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
/** every ship and boat of this story comes from threejs-worldgen */
export const SHIPS = ["gunboat", "mail_ship", "perahu", "sloop"];
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const PX = { px: 2.4, line: 1.1, angle: 38 };

type Place = "pelabuhan" | "benteng" | "pulau" | "selat" | "kolam" | "bumi" | "batavia" | "paris";
const still = (set: Place, look: Shot["look"], focus: V3, r: number, cam: [V3, V3, number], actors: Actor[], build: Shot["build"]): Shot<Place> => ({ len: 2, set, look, focus, r, cam: [st(0, ...cam), st(2, ...cam)], actors, build });
const one = (style: DrawnStyle, key: Partial<Key>, fix?: Actor["fix"], seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -5, ...key }] } as Script, fix });
/** stands on ground that is not at 0 */
const up = (y: number, fix?: Actor["fix"]): Actor["fix"] => (p, t, cam) => { const v = (q: V3): V3 => [q[0], q[1] + 2 * y, q[2]], o = { ...p, hips: v(p.hips), footR: { ...p.footR, p: v(p.footR.p) }, footL: { ...p.footL, p: v(p.footL.p) }, handR: v(p.handR), handL: v(p.handL) }; return fix ? fix(o, t, cam) : o; };
/** a hand cupped behind the ear on one side of the picture: that is how somebody listens */
const listens = (style: DrawnStyle, hand: "handR" | "handL"): Actor["fix"] => (p, _t, cam) => { const h = headAt(p, style, toD(cam)); return { ...p, [hand]: h.at(hand === "handR" ? -0.53 : 0.53, 0.04, 0.12) }; };
const P = PEOPLE, live = (set: THREE.Group, t: number, o?: unknown): Glow[] | void => set.userData.at(t + 4, o);

// 1 · he heard gunfire and sends his warship
const hook = still("pelabuhan", () => PAGI, [0, 1, 0], 14, [[-1.5, 1.45, 6.1], [1.9, 2.0, -4], 62], [
  one(P.komandan, { at: D(-0.35, 3.1), turn: 0.3, handR: [0.5, 1.6, 0.2], handL: [-0.62, 0.35, 0.2], face: F("O", "o", [0.5, 0.1], 0.1, 0.12) }, listens(P.komandan, "handR")),
  one(P.pelaut, { at: D(1.25, 1.5), turn: 0.6, handR: [0.95, 1.55, 0.1], elbowR: [1, 0.1, 0], handL: [-0.4, 0.5, 0.2], face: F("O", "laugh", [0.7, 0.1], 0, 0.1) }, undefined, 5),
  one(P.pelaut2, { at: D(-0.98, 1.45), turn: -0.2, handR: [0.4, 1.5, 0.3], handL: [-0.55, 0.3, 0.2], face: F("lid", "wavy", [0.6, 0.1], 0.2, 0.05) }, undefined, 8),
], (_g, set) => (t) => live(set, t));

// 1b · out she steams, to a ship in distress that is not there
const sails = still("pelabuhan", () => PAGI, [0, 0, -20], 40, [[-5.5, 3.6, 6.8], [7.5, 5.2, -44], 60], [
  one(P.komandan, { at: D(-3.5, 1.7), turn: 0.4, handR: [0.6, 0.3, 0.2], handL: [-0.95, 1.5, 0.1], elbowL: [-1, 0, 0], face: F("lid", "smile", [0.6, 0], -0.1, 0.05) }),
], (_g, set) => (t) => live(set, t, { war: [9, -46, 2.25], smoke: 1 }));

// 2 · in Aceh they thought that a fort was under attack
const fortCam: [V3, V3, number] = [[2.5, 3.15, 13.1], [-1.1, 2.25, 4], 62], onWall = up(BANK), fortress = still("benteng", () => HUTAN, [0, 1, 7], 12, fortCam, [
  one(P.kapten, { at: D(0.72, WALL - 1.0), turn: 0.2, handR: [0.75, 1.72, 0.3], elbowR: [1, 0, 0], handL: [-0.4, 1.3, 0.3], face: F("O", "o", [0.6, 0], -0.2, 0.08) }, onWall),
  one(P.prajurit, { at: D(0.1, WALL - 4.8), turn: 0.4, handR: [0.4, 0.9, 0.3], handL: [-0.4, 1.4, 0.3], face: F("O", "wavy", [0.6, 0.1], 0.2, 0.1) }, undefined, 6),
  one(P.prajurit2, { at: D(1.92, WALL - 1.35), turn: 0.3, handR: [0.5, 0.8, 0.3], handL: [-0.35, 0.9, 0.3], face: F("lid", "line", [0.6, 0], -0.2, 0.05) }, onWall, 9),
], (g, set) => { const glass = model("spyglass", PX); g.add(glass); return (t, Q, c) => { hold(glass, Q[0].handR!, c, [0, 0], 0.25, 0.04); return live(set, t); }; });

// 3 · on an island on the far side of the ocean the policeman hears it too
const PX3: [number, number] = [1.5, 5.6], police = still("pulau", () => LAGUNA, [2, 1, 9], 13, [[0.7, 1.7, 2.3], [3.9, 2.0, 13], 62], [
  one(P.polisi, { at: D(...PX3), turn: PI + 0.2, handR: [0.6, 1.6, 0.2], handL: [-0.6, 0.3, 0.2], face: F("O", "o", [-0.5, 0.1], 0.1, 0.12) }, up(strand(...PX3), listens(P.polisi, "handR"))),
], (g, set) => { g.add(contact(PX3[0], PX3[1], 0.42, strand(...PX3) + 0.04)); return (t) => live(set, t); });

// 4 · three months before, people picnic on the volcano
const E = (x: number, z: number) => before(x, z), G4: [number, number][] = [[-0.95, 0.5], [0.45, -0.55], [1.75, 0.35], [-1.9, -1.2]], rimY = E(0, 0), picnic = still("selat", () => MEI, [0, rimY, -2], 12, [[0.4, rimY + 3.3, 6.0], [-0.1, rimY - 0.9, -9], 62], [
  one(P.tuan, { at: D(...G4[0]), turn: 0.2, handR: [0.55, 0.3, 0.2], handL: [-0.72, 1.7, 0.1], elbowL: [-1, 0, 0], face: F("arc", "laugh", [0, 0], 0, 0.12) }, up(E(...G4[0]))),
  one(P.nyonya, { at: D(...G4[1]), turn: -0.1, handR: [0.42, 1.0, 0.25], handL: [-0.45, 0.4, 0.2], face: F("lid", "smile", [0, 0], 0, 0.08) }, up(E(...G4[1])), 6),
  one(P.nakhoda, { at: D(...G4[2]), turn: -0.35, handR: [0.55, 0.3, 0.2], handL: [-0.45, 1.2, 0.3], face: F("lid", "smirk", [-0.6, 0], 0.1, 0.05) }, up(E(...G4[2])), 9),
  one(P.tamu, { at: D(...G4[3]), turn: 0.5, handR: [0.7, 1.4, 0.2], handL: [-0.5, 0.3, 0.2], face: F("O", "o", [0.7, -0.1], 0, 0.12) }, up(E(...G4[3])), 11),
], (g, set) => { const sun = model("parasol", PX), food = put(model("basket", PX), [0.98, E(0.98, 1.5), 1.5], 0.4); food.scale.setScalar(1.3); g.add(sun, food, contact(0.98, 1.5, 0.4, E(0.98, 1.5) + 0.04), ...G4.map(([x, z]) => contact(x, z, 0.42, E(x, z) + 0.05))); return (t, Q, c) => { hold(sun, Q[1].handR!, c, [0, -0.2], -0.12, -0.05); return live(set, t, { when: "mei" }); }; });

// 4b · the island in May, and the ship that brought them
const visit = still("selat", () => MEI, [30, 10, 60], 120, [[60, 9, 134], [6, 34, -60], 60], [], (_g, set) => (t) => live(set, t, { when: "mei", ship: [36, 82, -2.2] }));

// 5 · the 27th of August 1883
const blast = still("selat", () => LEDAK, [0, 40, -90], 260, [[-34, 12, 372], [-4, 92, -110], 58], [], (_g, set) => (t) => live(set, t, { when: "ledak", boom: 3.4, flash: 1 }));
// 6 · the wave, as high as a house of ten floors, before an empty coast
const surge = still("selat", () => LEDAK, [-6, 6, 460], 60, [[2.4, 4.3, 462], [-2, 18, 380], 66], [], (_g, set) => (t) => live(set, t, { when: "ledak", boom: 9, wave: [386, 33, 1], flash: 1 }));
// 7 · grey sea, pumice, an empty boat
const quiet = still("selat", () => ABU, [0, 0, 330], 40, [[3.2, 2.3, 341.5], [-13, 5.5, 300], 62], [], (_g, set) => (t) => live(set, t, { when: "abu" }));

// 8 · a stone in a pond
const BOY: [number, number] = [-0.45, -3.75], pond = still("kolam", () => KEBUN, [0, 0, -1], 7, [[0.75, 2.35, 4.3], [-0.15, 0.62, -1.7], 62], [
  one(P.anak, { at: D(...BOY), turn: 0.1, lean: [0.05, 0.12], handR: [0.62, 1.05, 0.5], elbowR: [1, 0, 0], handL: [-0.6, 0.7, 0.2], face: F("O", "smile", [0.1, 0.6], 0, 0.12) }, up(garden(...BOY))),
], (g, set) => { g.add(contact(BOY[0], BOY[1], 0.4, garden(...BOY) + 0.05)); return (t) => live(set, t, [0.05, -0.9, 1.9, 1]); });

// 9 · the push of air runs over the earth
const k = PLACES.krakatau, globe = still("bumi", () => ANGKASA, [0, 0, 0], 16, [[k.x * 35 - 9, k.y * 35 + 9, k.z * 35], [0, 1.2, 0], 56], [], (_g, set) => (t) => live(set, t, { way: 0.3 }));

// 10 · the shop windows of Batavia burst
const shop = still("batavia", () => BATAVIA, [-1, 1, 1], 9, [[0.1, 1.6, 8.0], [-1.0, 2.1, 0], 62], [
  one(P.juragan, { at: D(-2.3, 2.3), turn: 0.2, lean: [-0.12, 0.05], handR: [0.5, 1.75, 0.3], handL: [-0.6, 1.75, 0.2], elbowL: [-1, 0, 0], face: F("O", "wavy", [0.6, 0], 0.3, 0.14) }),
  one(P.ibu, { at: D(0.72, 2.0), turn: -0.4, lean: [0.14, 0.05], handR: [0.6, 1.5, 0.2], elbowR: [1, 0, 0], handL: [-0.45, 1.6, 0.3], face: F("O", "o", [-0.7, 0], 0.2, 0.14) }, undefined, 7),
], (g, set) => { const bits = shatter(3.26, 1.96); bits.position.set(...SHOW); g.add(bits, contact(-2.3, 2.3, 0.42, 0.04), contact(0.72, 2.0, 0.42, 0.04)); return (t) => { bits.at(0.26, 0.07 - SHOW[1]); return live(set, t, { broken: true }); }; });

// 11 · in Paris a needle jumps, and nobody knows why
const needle = still("paris", () => PARIS, [0, 1, 0], 5, [[0.42, 1.62, 2.65], [-0.14, 1.3, -1.6], 62], [
  one(P.juruUkur, { at: D(-0.74, -0.85), turn: 0.3, lean: [0.12, 0.1], handR: [0.55, 1.2, 0.35], handL: [-0.4, 1.9, 0.2], elbowL: [-1, 0, 0], face: F("O", "wavy", [0.7, 0.5], 0.2, 0.1) }),
], (_g, set) => (t) => live(set, t, { turn: 0.5, line: (u: number) => 0.04 * Math.sin(u * 47) + 0.75 * Math.exp(-(((u - 0.5) / 0.028) ** 2)) - 0.55 * Math.exp(-(((u - 0.45) / 0.02) ** 2)) }));

// 12 · today a new mountain grows in the hole
const today = still("selat", () => KINI, [0, 20, -120], 170, [[46, 13, 40], [-3, 25, -190], 60], [], (g, set) => { const b = ship("perahu"); g.add(b); return (t) => { b.sail(t, 37.5, 10, -1.9, 0, 1.5); return live(set, t, { when: "kini" }); }; });

export const SHOTS = [hook, sails, fortress, police, visit, picnic, blast, surge, quiet, pond, globe, shop, needle, today], film = toonFilm<Place>({ pelabuhan, benteng, pulau, selat, kolam, bumi, batavia, paris }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init = async (gl: THREE.WebGLRenderer, url: (p: string) => string) => { await loadVehicles(url, SHIPS); await loadEarth(url); await film.init(gl, url); };

