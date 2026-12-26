// Jam laut · THE PLACES. Metres, y up. The deck lies still along X (bow +X); the sea rolls round it. Rooms and things: Sculta (tools/props/jam_*.sculta).
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { cloud, skyDome } from "../../kit/toon/world";
import { contact, crate, mat, mesh } from "../../kit/toon/props";
import { halo, shaft } from "../../kit/toon/fx";
import { plant } from "../../kit/toon/plants";
import { lawn } from "../../kit/toon/grass";
import { put } from "../../kit/toon/player";
import { DECK_Z, SEA_Y, pirateDeck } from "../../examples/cannonballs/sets";
import { rain, stormSea, type Sea } from "../minyak_laut/sea";
import { blaze } from "../babi_kastil/things";
import { muka } from "../gelas_api/things";
import { jam, luar, lukisan, saku, salju, thing } from "./things";
export { DECK_Z, SEA_Y };
const PI = Math.PI;

// ---------- the ship ----------
/** the crate that carries the box of the watch */
export const STAND: V3 = [0.6, 0.5, -0.85];
export interface Laut { play: (t: number, s: Sea, o: { roll: number; rain: number; snow: number }) => void; out: THREE.Group }
export const laut = () => {
  const g = new THREE.Group(), out = new THREE.Group(), sea = stormSea(1), sky = skyDome(), wet = rain({ n: 900 }), snow = salju([0.5, 1.6, -0.6], [2.6, 1.9, 2.2]); sea.position.y = SEA_Y; out.add(sea);
  g.add(sky, out, wet, snow, pirateDeck({ merchant: true }), put(crate({ w: 0.62, h: 0.5, d: 0.52 }), [STAND[0], 0, STAND[2]], 0.04), contact(STAND[0], STAND[2], 0.52));
  for (const [x, y, z, k, s] of [[-300, 52, -120, 190, 1], [-360, 96, -10, 230, 2], [-330, 40, 90, 170, 3], [-180, 70, -330, 200, 4], [40, 78, -400, 220, 5], [-70, 130, -360, 240, 1], [230, 70, -330, 200, 2], [400, 58, -60, 210, 3], [330, 66, 240, 220, 4], [60, 56, 410, 220, 5], [-200, 70, 340, 230, 1], [160, 130, 330, 240, 3]] as const) g.add(cloud([x, y, z], k, s));
  return Object.assign(g, { userData: { out, play: (t, s, o) => { out.rotation.set(o.roll * (0.05 * Math.sin(t * 1.3) + 0.018 * Math.sin(t * 2.3 + 1)), 0, o.roll * 0.03 * Math.sin(t * 0.9 + 0.7)); out.position.y = 0.25 * o.roll * Math.sin(t * 1.3 + 0.9); sky.rotation.copy(out.rotation); sea.at(s, t); wet.at(o.rain, t); snow.at(t, o.snow); } } satisfies Laut });
};

// ---------- the committee ----------
export const TABLE: V3 = [0, 0.78, -1.7], PAINT: V3 = [0, 2.1, -3.36], DOOR = 2.9, SCOPE: V3 = [-2.2, 0, -1.75];
export interface Sidang { left: THREE.Object3D; right: THREE.Object3D; night: THREE.Object3D; day: THREE.Object3D; picture: THREE.Mesh; fire: ReturnType<typeof blaze>; candles: THREE.Object3D; scope: THREE.Object3D }
export const sidang = () => {
  const g = new THREE.Group(), left = thing("daun", [DOOR - 0.7, 0, -3.5]), right = thing("daun", [DOOR + 0.7, 0, -3.5]), night = luar(true), day = luar(false), picture = lukisan(), fire = blaze(0.5, 0.3, 0.5, 40, 4), candles = model("chandelier", { px: 2.4 }); right.scale.x = -1;
  for (const p of [night, day]) p.position.set(-2.5, 1.9, -4.5); picture.position.set(PAINT[0], PAINT[1], PAINT[2] + 0.012); fire.position.set(4.72, 0.06, -0.6); candles.position.set(0.2, 3.66, 0.2); candles.scale.setScalar(0.8);
  const scope = thing("teleskop", SCOPE, -1.1, 1.25, 2.8);
  g.add(skyDome(), thing("sidang", [0, 0, 0], 0, 1, 2.2), left, right, thing("koridor", [DOOR, 0, -3.62], 0, 1, 2.2), night, day, thing("bingkai", PAINT, 0, 1, 2.6), picture, thing("meja", [TABLE[0], 0, TABLE[2]], 0, 1, 2.6), contact(TABLE[0], TABLE[2], 1.75, 0.032, 0.32, 0.7), scope, contact(SCOPE[0], SCOPE[2], 0.5, 0.03), fire, candles);
  const c = jam(); c.position.set(-4.4, 2.35, 0.6); c.rotation.y = PI / 2; c.scale.setScalar(1.3); c.set(8.4); const lj = thing("dinding", [4.15, 0, -2.75], -0.55, 1, 2.6), f = jam(); f.position.set(0, 1.62, 0.18); f.scale.setScalar(0.92); f.set(8.4); lj.add(f); g.add(c, lj, contact(4.1, -2.75, 0.4));
  return Object.assign(g, { userData: { left, right, night, day, picture, fire, candles, scope } satisfies Sidang });
};

// ---------- inside the watch ----------
/** the middle of the earth, its radius, the sun, the big watch of home */
export const EARTH: V3 = [0, 4.4, -1.2], RADIUS = 2, SUN: V3 = [0, 9.25, -1.2], HOME: V3 = [2.0, 8.35, -0.2], HOME_S = 3.1;
export interface Dalam { spin: THREE.Group; slice: THREE.Object3D; lines: THREE.Object3D; arc: THREE.Object3D; watch: ReturnType<typeof saku>; house: ReturnType<typeof jam>; boat: ReturnType<typeof jam>; sun: THREE.Group; face: ReturnType<typeof muka>; cogs: { m: THREE.Object3D; v: number }[]; rays: THREE.Object3D; boatBody: THREE.Object3D }
export const dalam = () => {
  const g = new THREE.Group(), spin = new THREE.Group(), slice = thing("irisan", [0, 0, 0], 0, 1, 2.8, { slice_glow: toon({ color: "#ffd23a", glow: 0.55 }) }), lines = thing("garis", [0, 0, 0], 0, 1, 1), arc = thing("busur", [0, 0, 0.5], 0, 1, 2.8), watch = saku(3), house = jam(), boat = jam(), sun = new THREE.Group(), face = muka(1.15, ["senang"]);
  spin.position.set(...EARTH); const seat = (a: number, o: THREE.Object3D) => { const s = new THREE.Group().add(o); s.position.set(-Math.sin(a) * RADIUS * 0.985, Math.cos(a) * RADIUS * 0.985, 0); s.rotation.z = a; return s; }, boatBody = thing("perahu", [0, 0, 0], 0, 0.88, 2.8), home = thing("rumah", [0, 0.06, 0], 0, 0.95, 2.8);
  boat.position.set(0, 1.42, 0.09); boat.scale.setScalar(1.95); boatBody.add(boat); house.position.set(0, 0.76, 0.44); house.scale.setScalar(0.86); home.add(house); spin.add(thing("bumi", [0, 0, 0], 0, 1, 2.6), slice, lines, arc, seat(0, boatBody), seat(PI / 4, home));
  watch.position.set(...HOME); watch.scale.setScalar(HOME_S); const s = model("cermin_sun", { px: 2.8, mats: { sun_lamp: toon({ color: "#ffd94a", glow: 0.95, fog: 0 }), sun_ray: toon({ color: "#ff9d1e", glow: 0.8, fog: 0 }) } }); s.scale.setScalar(8.4); s.traverse((o) => { if (/slider/.test(o.name)) o.visible = false; }); face.set("senang"); face.position.z = 0.74; const ring = halo("#ffc85a", 5.2, 0.55); sun.add(ring, s, face); sun.position.set(...SUN);
  const rays = shaft([-0.5, 8.7, -1.2], [0.5, 8.7, -1.2], [0, -1, 0.02], 2.3, { strength: 0.34 }), cogs = ([["a", -5.6, 1.6, -6.5, 2.6, 0.35], ["b", 4.9, 3.4, -7.2, 2.9, -0.3], ["c", -4.2, 7.4, -8.4, 2.6, -0.42], ["a", 3.6, 9.6, -9, 3.0, 0.3], ["b", -1.0, 12.6, -10, 3.2, 0.26], ["c", 0.4, 0.2, -8.5, 3.4, 0.3], ["a", 5.4, -1.6, -5.4, 2.2, -0.45], ["b", -5.8, -2.4, -5.8, 2.4, 0.4], ["c", 8.4, 7.6, -9.5, 3, 0.36], ["a", -8.6, 5.0, -9.5, 3.1, -0.33], ["b", 0, -5.4, -4.6, 3.2, -0.3]] as const).map(([n, x, y, z, k, v]) => { const m = model("koin_gear_" + n, { px: 2.2 }); m.position.set(x, y, z); m.scale.setScalar(k); g.add(m); return { m, v }; });
  g.add(skyDome(), thing("panggung", [0, 0, 1.0], 0, 1, 2.6), spin, watch, thing("rantai", [HOME[0], HOME[1] + 0.8, HOME[2]], 0, 1, 2), sun, rays);
  return Object.assign(g, { userData: { spin, slice, lines, arc, watch, house, boat, sun, face, cogs, rays, boatBody } satisfies Dalam });
};

// ---------- the king ----------
export const THRONE: V3 = [0, 0.23, -3.85], DAIS = 0.23;
export const istana = () => {
  const g = new THREE.Group().add(skyDome(), thing("istana", [0, 0, 0], 0, 1, 2.2)), th = model("throne", { px: 2.8 }), ch = model("chandelier", { px: 2.2 }); th.position.set(...THRONE); th.scale.setScalar(1.12); ch.position.set(0, 5.5, -0.6); ch.scale.setScalar(1.15); g.add(th, ch, contact(0, -3.85, 0.75, DAIS + 0.012));
  for (const x of [-3.55, 3.55]) for (const z of [-3.6, -1.2, 1.2, 3.6]) g.add(thing("pilar", [x, 0, z], 0, 1.09, 2.4), contact(x, z, 0.5));
  for (const z of [-2.6, 0, 2.6]) g.add(shaft([-5, 1.2, z - 0.55], [-5, 4.1, z + 0.55], [1.5, -0.85, 0.1], 5, { strength: 0.12 }));
  for (const [x, z, s] of [[-9, -3, 1], [-10, 2, 2], [9, -2, 3], [10, 3, 4]] as const) g.add(plant(s % 2 ? "oak" : "maple", { at: [x, -1.6, z], h: 6.5, seed: s })); const lw = lawn({ size: 60, cells: 20 } as never); lw.position.y = -1.6; g.add(lw);
  for (const [x, y, z, k, s] of [[-60, 24, -20, 40, 1], [-70, 34, 30, 50, 2], [70, 28, 10, 46, 3], [66, 36, -40, 50, 4]] as const) g.add(cloud([x, y, z], k, s));
  return g;
};

// ---------- the workshop ----------
export const CHEST6: V3 = [-1.35, 0, -0.55], CHAIR: V3 = [0.15, 0, -0.55], SIDE: V3 = [0.98, 0.42, -0.35];
export const bengkel = () => {
  const m = (n: string, p: V3, ry = 0, s = 1) => { const o = model("cermin_" + n, { px: 2.4 }); o.position.set(...p); o.rotation.y = ry; o.scale.setScalar(s); return o; };
  const g = new THREE.Group().add(skyDome(), m("bengkel", [0, 0, 0]), m("meja", [2.25, 0, -1.4]), m("rak", [2.1, 1.62, -1.86]), put(crate({ w: 0.46, h: 0.42, d: 0.42 }), [SIDE[0], 0, SIDE[2]], 0.12), contact(SIDE[0], SIDE[2], 0.42), contact(CHAIR[0], CHAIR[2], 0.42), contact(CHEST6[0], CHEST6[2], 0.55), contact(2.25, -1.4, 1.1, 0.006, 0.3, 0.5));
  const clocks = ([[-0.15, 1.95, 1.0, 3.2], [0.42, 1.62, 0.72, 7.7], [0.5, 2.24, 0.6, 10.1], [-0.35, 1.38, 0.56, 1.4]] as const).map(([x, y, s, h]) => { const c = jam(); c.position.set(x, y, -1.8); c.scale.setScalar(s); c.set(h); g.add(c); return { c, h: h as number }; }), lj = thing("dinding", [-2.72, 0, -1.55], 0.3, 0.98, 2.6), f = jam(); f.position.set(0, 1.62, 0.18); f.scale.setScalar(0.92); lj.add(f); clocks.push({ c: f, h: 4.6 }); g.add(lj, contact(-2.7, -1.55, 0.42));
  // the garden behind the window
  const lw = lawn({ size: 60, cells: 24 } as never); lw.position.set(0, -0.35, -31.9); g.add(lw, plant("apple", { at: [-3.6, -0.35, -6.5], h: 3.6, seed: 2 }), plant("oak", { at: [-0.6, -0.35, -11], h: 6, seed: 5 }), plant("oak", { at: [-7.5, -0.35, -12], h: 7, seed: 7 }), plant("hazel", { at: [-2.2, -0.35, -7.5], h: 1.6, seed: 4 })); for (const [x, y, z, k, s] of [[-30, 14, -80, 30, 1], [10, 20, -90, 36, 2]] as const) g.add(cloud([x, y, z], k, s));
  g.add(shaft([-2.2, 1.1, -1.9], [-0.9, 2.1, -1.9], [0.45, -0.75, 1], 3, { strength: 0.16 }));
  // shavings of wood on the floor
  const curl = toon({ color: "#f3cf94", side: THREE.DoubleSide }); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.35 + 0.05 * i, c = mesh(new THREE.TorusGeometry(0.035 + 0.01 * (i % 3), 0.011, 6, 14, 4.4), curl, [CHAIR[0] + q * Math.cos(a), 0.035, CHAIR[2] + 0.25 + 0.7 * q * Math.sin(a)], [PI / 2 - 0.4 * (i % 2), 0, a]); c.scale.z = 2.4; g.add(c); } void mat;
  return Object.assign(g, { userData: { clocks } });
};
