// Tabrak kereta · THE FILM. So far: the set stills (one moment of each place), to be approved before anything moves.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { bakeCrowd, type crowd } from "../../kit/toon/crowd";
import { smoke, steam } from "../../kit/toon/fx";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { acted } from "../../kit/drawn/actions";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { EVENING, NOON, RAIL, STEAM, SURFACE, ketel, padang, train, words } from "./sets";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2];
/** the showman: the man of the story */
export const SHOWMAN: DrawnStyle = { hats: [HATS.boater], wear: { mustache: { kind: "handlebar", color: "#4a2c20" } }, body: { shape: "bean", base: "#f6ecdc", layers: [{ t: "stripes", color: "#e8a48c" }, { t: "open", color: "#c23a2a", top: 0.34, s: 0.62 }, { t: "bow", color: "#2a4f8a" }] } },
  MECHANIC: DrawnStyle = { hats: [{ t: "flatcap", color: "#4a5a78" }], wear: { mustache: { kind: "walrus", color: "#6a4a3a" } }, body: { shape: "barrel", base: "#e9dcc6", layers: [{ t: "overalls", color: "#4a72a8" }] } },
  CHIEF: DrawnStyle = { ...CAST.oldBanker, hats: [HATS.bowler], body: { shape: "bell", base: "#3f4a68", layers: [{ t: "open", color: "#f5f3f6", top: 0.42, s: 0.62 }, { t: "chain" }] } };
/** the people on the banks */
const FOLK: DrawnStyle[] = [CAST.gambler, CAST.sharp, CAST.lady, CAST.boy, CAST.photographer, CAST.strawSailor, { ...CAST.lady, hats: [{ t: "turban", color: "#f0b52a", hair: "#4a3026", feather: "#fff4e4" }], body: { shape: "bean", base: "#d8567a", layers: [] } }, { hats: [HATS.farmer], body: { shape: "barrel", base: "#c8502f", layers: [{ t: "suspenders", color: "#f4e6c8" }] } }, { hats: [HATS.bowler], body: { shape: "slim", base: "#4a5f8f", layers: [{ t: "open", color: "#f7efe2", top: 0.36, s: 0.6 }] } }, { hats: [HATS.boater], body: { shape: "bean", base: "#f4ead6", layers: [{ t: "stripes", color: "#5a9ac8" }] } }];
type Field = { folk: ReturnType<typeof crowd>; town: THREE.Group; rope: THREE.Object3D[] };
const still = (cam: [V3, V3, number]) => [st(0, ...cam), st(1, ...cam)];
type S = "padang" | "ketel";
const cheer = { eyes: "arc", mouth: "laugh" } as const;

const a: Shot<S> = {
  len: 2, set: "padang", look: () => NOON, focus: [0, 1, 0], r: 26,
  cam: still([[-3.9, 4.0, 13.4], [0.7, 3.1, -1], 64]),
  actors: [acted(SHOWMAN, { seed: 3, keys: [{ t: 0, at: D(-2.0, 7.2), turn: -0.2, handR: [0.95, 1.75, 0.3], handL: [-0.95, 1.75, 0.3], elbowR: [1, -0.3, 0], elbowL: [-1, -0.3, 0], face: { ...cheer, look: [0.2, 0] } as never }] })],
  build: (g, set) => {
    const L = train("green", 1), R = train("red", -1), puffs = [-1, 1].flatMap((s) => [0, 1].map((i) => { const f = smoke({ R: 0.75, n: 9, seed: 3 + i + 5 * s, dir: [-0.35 * s, 0.9, 0], life: 60, rise: 0, top: "#ffffff", low: "#d4cfe0" }); f.position.set(s * 2.35, RAIL + 4.55 + 0.9 * i, 0); g.add(f); return f; }));
    g.add(L, R, contact(-2, 7.2, 0.4));
    return (t) => { L.at(-0.25); R.at(0.25); (set.userData as Field).folk.at(0.65); puffs.forEach((p, i) => p.at(1.2 + t + 0.4 * i)); };
  },
};
const b: Shot<S> = {
  len: 2, set: "padang", look: () => NOON, focus: [30, 1, -12], r: 34,
  cam: still([[46, 3.9, -3.6], [27, 2.6, -13.8], 70]),
  actors: [acted(SHOWMAN, { seed: 3, keys: [{ t: 0, at: D(41.0, -5.7), turn: 1.2, handR: [0.6, 1.95, 0.3], handL: [-0.75, 1.0, 0.35], face: { ...cheer, look: [0, 0.2] } as never }] }), acted(CAST.lady, { seed: 5, keys: [{ t: 0, at: D(38.4, -8.3), turn: 0.6, handR: [0.5, 1.2, 0.4], face: { eyes: "O", mouth: "smile" } as never }] }), acted(CAST.boy, { seed: 6, keys: [{ t: 0, at: D(37.4, -9.4), turn: 0.9, handL: [-0.6, 1.9, 0.3], face: cheer as never }] })],
  build: (g, set) => { const poster = mesh(new THREE.BoxGeometry(1.44, 1.84, 0.07), toon({ color: "#8a5a38" })), sheet = words(["TABRAKAN", "KERETA!", "GRATIS"], 1.3, 1.7, { back: "#ffe9a8", ink: "#b02a1a", border: "#b02a1a" }), R = train("red", -1); poster.position.set(41.0, 0.95, -7.9); poster.rotation.y = 0.95; sheet.position.z = 0.04; inkAll(poster); poster.add(sheet); g.add(poster, R, contact(41, -5.7, 0.4), contact(38.4, -8.3, 0.4), contact(37.4, -9.4, 0.32)); return () => { R.at(12); (set.userData as Field).folk.at(0.3, 0.55); }; },
};
const c: Shot<S> = {
  len: 2, set: "ketel", look: () => STEAM, focus: [0, 0, 0], r: 12,
  cam: still([[9.4, 2.05, 0.9], [-4, -0.1, -0.5], 80]),
  actors: [],
  build: (g, set) => {
    const gauge = put(model("pressure_gauge", { px: 2.6, line: 1.2, angle: 40 }), [1.2, SURFACE + 0.35, -2.35], 1.2); gauge.scale.setScalar(2.5);
    const wisps = [[-4, -1.4], [-1, 1.2], [2.5, -0.4], [-8, 0.6]].map(([x, z], i) => { const f = steam({ H: 2.4, a: 0.5, seed: i + 1 }); f.position.set(x, SURFACE, z); g.add(f); return f; });
    g.add(gauge);
    return (t) => { (set.userData as { at: (t: number) => void }).at(t + 3); wisps.forEach((w) => w.at(t + 2)); return [{ pos: [-11, -0.5, 0], color: "#ff8a3a", strength: 1.0, reach: 15 }, { pos: [6, 3, 0], color: "#ffd9a0", strength: 0.5, reach: 9 }]; };
  },
};
const d: Shot<S> = {
  len: 2, set: "padang", look: () => EVENING, focus: [0, 1, 0], r: 26,
  cam: still([[-0.8, 2.5, 11.5], [0.5, 1.9, -2], 72]),
  actors: [acted(SHOWMAN, { seed: 3, keys: [{ t: 0, at: D(-0.95, 6.8), turn: 0.7, hip: 1.1, handR: [0.35, 0.55, 0.35], handL: [-0.4, 0.55, 0.3], head: { tilt: 0.1, dy: 0.03 }, face: { eyes: "sad", mouth: "flat", look: [0.4, -0.4] } as never }] }), acted(CHIEF, { seed: 4, keys: [{ t: 0, at: D(0.75, 6.6), turn: -0.8, handR: [0.55, 0.95, 0.3], handL: [-0.85, 1.55, 0.5], elbowL: [-1, -0.3, 0], face: { eyes: "angry", mouth: "gnash", look: [-0.6, 0] } as never }] })],
  build: (g, set) => {
    const M = { px: 2.5, line: 1.2, angle: 36 }, red = { boiler_paint: toon({ color: "#d2452c", spec: 0.3 }) };
    // rolled on its side, off the rails, and thrown up on end behind the engines
    const cars = [["boxcar", -8.4, 0.95, -3.2, 1.25, 0, 1.5], ["boxcar_blue", 8.6, 0.1, -2.2, 1.95, 0, 0.16], ["boxcar_brick", 0.9, 3.5, -5.4, 0.5, -0.72, 0.12]] as const;
    g.add(put(model("boiler_wreck", M), [-2.7, 0.34, -0.5], 0.25), put(model("boiler_wreck", { ...M, mats: red }), [3.3, 0.34, 0.2], PI + 0.45), ...cars.map(([n, x, y, z, ry, rx, rz]) => { const o = model(n, M); o.scale.setScalar(0.62); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, "YXZ"); return o; }));
    const puffs = [-2.2, 2.6].map((x, i) => { const f = smoke({ R: 0.62, n: 10, seed: 4 + i, dir: [0.3, 1, -0.3], life: 60, rise: 0, top: "#e8c8bc", low: "#8f7396" }); f.position.set(x, 1.9, -1.8); g.add(f); return f; });
    g.add(contact(-0.95, 6.8, 0.4), contact(0.75, 6.6, 0.42));
    return (t) => { (set.userData as Field).folk.at(0, 0.12); (set.userData as Field).rope.forEach((r) => (r.visible = r.userData.side < 0)); puffs.forEach((p, i) => p.at(1.5 + t + 0.5 * i)); };
  },
};
export const SHOTS = [a, b, c, d],
  film = toonFilm<S>({ padang, ketel }, SHOTS),
  { draw, drawShot } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await loadVehicles(url, ["steam_green", "steam_red", "boxcar", "boxcar_blue", "boxcar_brick"]);
  await film.init(gl, url);
  bakeCrowd(gl, FOLK);
};
