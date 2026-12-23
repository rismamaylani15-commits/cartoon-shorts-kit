// Kebun es · THE FILM. So far: the worlds, one still each (stop 3 of the kit). The production sheet (production_sheet.md) has what happens on every sentence.
import * as THREE from "three";
import { DAY, NIGHT, mixLook, type Look, type V3 } from "../../kit/toon/look";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { halo } from "../../kit/toon/fx";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Face } from "../../kit/character/skeleton";
import { FENCE, WEATHER, hose, iceMat, jet, orchard, thing } from "./things";
import { BLOOM, FLAME, HOUSE, OUTLET, TAP, WINDOW, heaven, kebun, tetes } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2];
export const PAK: DrawnStyle = { hats: [{ t: "brim", crown: [0.32, 0.3, 1], brim: [0.72, 0.13], color: "#f2c13f", band: "#c8452f", bandH: 0.09, y: -0.3, straw: true }], wear: { mustache: { kind: "walrus", color: "#7a4a2e" } }, body: { shape: "bean", base: "#f1e6cf", layers: [{ t: "check", color: "#d8635a" }, { t: "overalls", color: "#3f74b8" }, { t: "scarf", color: "#d8342c" }] } },
  TETANGGA: DrawnStyle = { hats: [{ t: "knit", color: "#7a5aa8", tail: "pom" }], body: { shape: "barrel", base: "#f4efe6", layers: [{ t: "stripes", color: "#8a6ac0" }, { t: "buttons", color: "#f0c040", n: 3 }] } };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
/** a clear night with a strong moon: blue and bright, never black */
export const MALAM: Look = { ...NIGHT, sun: [0.42, 0.72, 0.55], lit: "#8f9ee0", shade: "#2f3d92", cast: "#5c68b8", fog: "#3a479c", fogD: [12, 95], sky: [[0, "#6f86d8"], [0.12, "#4a5fc0"], [0.4, "#2c3a94"], [1, "#161f62"]], character: { light: "#c9d2ff", shade: "#8f9be0", ink: "#1c1a34" } },
  FAJAR: Look = { ...DAY, sun: [0.5, 0.42, 0.62], lit: "#fff0d6", shade: "#9a86b4", cast: "#b795a8", fog: "#ffd9b0", fogD: [22, 210], sky: [[0, "#ffd590"], [0.05, "#ffc98a"], [0.14, "#ffd9b8"], [0.26, "#bfdcf2"], [0.5, "#79b8ee"], [1, "#3f8fdc"]] };
const MOON: V3 = [8, 172, -380];

const night = (ice: number): Shot => ({
  len: 3, set: "kebun", look: () => MALAM, focus: [-0.6, 0.8, -1.6], r: 6, cut: true, cam: [], actors: [],
  build: (g, set) => {
    const sky = heaven(MOON), lamp = put(thing("lantern", [0, 0, 0]), [FLAME[0], FLAME[1] - 0.13, FLAME[2]]), glow = halo("#ffb347", 1.3, 0.7), noz = thing("nozzle", [0, 0, 0], 0, 1.15, 3), water = jet(), pipe = hose(OUTLET), wheel = thing("wheel", [TAP[0] - 0.034, 0.87, TAP[2] - 0.061]); glow.position.set(FLAME[0], FLAME[1], FLAME[2] + 0.12); g.add(sky, lamp, glow, noz, water, pipe, wheel);
    const dir = new THREE.Vector3(0.62, 0.34, 1.0).normalize();
    return (t, [pak]) => {
      WEATHER.uGloss.value = 1; WEATHER.uLine.value = FENCE; WEATHER.uIce.value = ice; WEATHER.uWilt.value = 0; (set.userData.trees as ReturnType<typeof orchard>).frost(ice);
      const h = m2(pak.handR); noz.position.set(...h); noz.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); pipe.at(h, dir); const a = new THREE.Vector3(...h).addScaledVector(dir, 0.28); water.at(t + 3, [a.x, a.y, a.z], [dir.x * 5.2, dir.y * 5.2, dir.z * 5.2]);
      return [{ pos: FLAME, color: "#ffae4a", strength: 0.75, reach: 2.6 }, { pos: [WINDOW[0], 1.3, HOUSE[2] - 0.6], color: "#ffc070", strength: 0.9, reach: 2.4 }];
    };
  },
});
const spray = { at: D(-0.35, -0.35), turn: 0.35, handRAt: d2([-0.42, 0.62, 0.08]), handLAt: d2([-0.3, 0.55, 0.0]) };
const s1: Shot = { ...night(0), cam: [st(0, [0.1, 1.15, 2.8], [-0.33, 1.0, -1.0], 70)], actors: [{ style: PAK, script: { seed: 3, keys: [{ t: 0, ...spray, face: F("dot", "gnash", [0.4, 0], -0.3, 0.06) }] } }, { style: TETANGGA, script: { seed: 5, keys: [{ t: 0, at: D(2.15, -0.7), turn: -0.5, handR: [0.3, 0.75, 0.4], handL: [-0.55, 0.9, 0.3], face: F("arc", "laugh", [-0.7, 0], 0, 0.1) }] } }] },
  s2: Shot = { ...night(1), cam: [st(0, [0.5, 1.6, 3.5], [-0.75, 1.25, -1.6], 68)], actors: [{ style: PAK, script: { seed: 3, keys: [{ t: 0, ...spray, face: F("O", "o", [-0.5, -0.5], -0.2, 0.12) }] } }] },
  s3: Shot = { len: 3, set: "tetes", look: () => ({ ...MALAM, fog: "#2c3a90", fogD: [5, 27] }), focus: [0, 1, 0], r: 3, cut: true, cam: [st(0, [0.35, 1.25, 2.9], [0.27, 0.98, 0], 58)], actors: [],
    build: (g, set) => {
      (set.userData.merc as THREE.Object3D).scale.y = 0.55; const drop = thing("drop", [-0.1, 1.72, 0.2], 0, 0.1, 3, { ice: iceMat(0.75, 0.8) }), warm = halo("#ffb15a", 2.1, 0.55); warm.position.set(...BLOOM); g.add(drop, warm);
      return () => { WEATHER.uIce.value = 1; WEATHER.uWilt.value = 0; WEATHER.uGloss.value = 0.22; WEATHER.uLine.value = 1e3; return [{ pos: [BLOOM[0], BLOOM[1] + 0.1, BLOOM[2] + 0.35], color: "#ffa24a", strength: 0.8, reach: 1.3 }]; };
    } },
  s4: Shot = { len: 3, set: "kebun", look: () => FAJAR, focus: [2.6, 0.8, -2], r: 8, cam: [st(0, [2.0, 1.95, 4.1], [2.85, 1.3, -2.6], 88)], actors: [{ style: PAK, script: { seed: 3, keys: [{ t: 0, at: D(1.4, -1.0), turn: 0.1, handR: [0.62, 1.3, 0.2], handL: [-0.62, 1.3, 0.2], face: F("arc", "grin", [0, 0.4], 0, 0.1) }] } }, { style: TETANGGA, script: { seed: 5, keys: [{ t: 0, at: D(4.3, -1.0), turn: -0.2, handR: [0.3, 1.35, 0.35], handL: [-0.3, 1.35, 0.35], face: F("O", "wavy", [-0.4, 0.5], -0.35, 0.14, { sweat: 0.6 }) }] } }],
    build: (_g, set) => () => { WEATHER.uLine.value = FENCE; WEATHER.uIce.value = 0; WEATHER.uWilt.value = 1; (set.userData.trees as ReturnType<typeof orchard>).frost(0); } };
void mixLook;
export const SHOTS = [s1, s2, s3, s4], film = toonFilm({ kebun, tetes } as Record<string, () => THREE.Group>, SHOTS), { init, draw, drawShot } = film, FRAMES = film.frames;
