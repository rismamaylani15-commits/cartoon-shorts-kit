// Big city example · THE FILM: a city of thousands of buildings, drawn by instancing (kit/toon/metropolis.ts). The camera leaves the traffic of an avenue and climbs backwards until the whole city lies in front of it.
import * as THREE from "three";
import { loadCity } from "../../kit/toon/city";
import { DAY, type Look, type V3 } from "../../kit/toon/look";
import { metropolis } from "../../kit/toon/metropolis";
import { loadVehicles } from "../../kit/toon/models";
import { FPS, st, toonFilm, type Shot } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const S = 0.3, m = (x: number, y: number, z: number): V3 => [x * S, y * S, z * S],
  AIR: Look = { ...DAY, sun: [0.55, 0.62, 0.5], fogD: [90, 900] },
  CAM = [st(0, m(5, 7, 150), m(0, 22, -60), 62), st(1.6, m(3, 13, 210), m(0, 34, -40), 62), st(4.4, m(10, 190, 470), m(0, 70, -40), 58), st(6.6, m(190, 330, 760), m(-10, 40, -60), 56), st(8, m(215, 345, 800), m(-10, 40, -60), 56)];
const kota = () => {
  const g = new THREE.Group(), c = metropolis({ size: S, path: CAM.slice(0, 3).map((q) => q.pos as V3) });
  g.add(c, skyDome()); g.userData.city = c; console.log("CITY " + JSON.stringify(c.count));
  return g;
};
const flight: Shot<"kota"> = {
  len: 8, set: "kota", look: () => AIR, cam: CAM, sway: false, actors: [],
  focus: (t) => m(0, 0, 60 + 30 * t), r: (t) => 45 + 22 * t,
  build: (_g, set) => (t) => (set.userData.city as ReturnType<typeof metropolis>).live(t),
};
export const SHOTS = [flight], film = toonFilm({ kota }, SHOTS), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await Promise.all([loadVehicles(url, ["sedan", "pickup", "bus"]), loadCity(url, "metropolis")]); await film.init(gl, url); };
