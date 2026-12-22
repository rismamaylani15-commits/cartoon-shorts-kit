// Town example · THE FILM: the default living world. A farmer among his animals in a village, then through the door of a house into the main street of a town:
// houses, roads and vehicles from threejs-worldgen, animals with real fur from procedural-animals, Material Maker on walls, roads, stone and wood.
import * as THREE from "three";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { city, loadCity } from "../../kit/toon/city";
import { contact } from "../../kit/toon/props";
import { drive, loadVehicles, model } from "../../kit/toon/models";
import { skyDome } from "../../kit/toon/world";
import { FPS, put, st, toonFilm, type Shot as AnyShot, type Sound } from "../../kit/toon/player";
import { CAST } from "../../kit/drawn/cast";
import type { DrawnStyle } from "../../kit/drawn/build";

export { FPS };
export const WIDTH = 1080,
  HEIGHT = 1920;
type Shot = AnyShot<"village" | "town">;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2],
  CAR = 0.55, // vehicles and animals next to people of 1.45 m
  PET = 0.7,
  MORNING: Look = { ...DAY, sun: [0.45, 0.75, 0.5] };
/** a town whose people stand on y = 0: on the grass of the village, on the sidewalk of the town */
const place = (name: "village" | "town") => () => {
  const g = new THREE.Group(),
    t = city(name, { clear: [[0.4, -5, 4.2]] }); // no tree between the lens and the people
  t.position.y = name === "village" ? -t.ground : -t.walk;
  g.add(t, skyDome());
  g.userData.town = t;
  return g;
};
type Town = ReturnType<typeof city>;
/** a vehicle on the main street: from metre a, v metres a second (minus = the other way, on its own side) */
const traffic = (town: Town, name: string, a: number, v: number, off = town.width / 4) => {
  const car = model(name, { px: 2.4, line: 1.4 });
  car.scale.setScalar(CAR);
  return Object.assign(car, {
    at: (t: number) => {
      const s = a + v * t,
        q = town.street(s, v > 0 ? off : -off);
      car.position.set(q.p[0], q.p[1] + town.position.y, q.p[2]);
      car.rotation.y = q.turn + (v > 0 ? 0 : Math.PI);
      drive(car, (Math.abs(v) * t) / CAR);
    },
  });
};
/** an animal that walks or stands: x, z at second 0, the way it looks (0 = +X) */
const beast = (name: string, clip: string, x: number, z: number, turn: number, size = PET) => {
  const b = realAnimal(name, { size });
  return Object.assign(put(b, [x, 0, z], turn), {
    live: (t: number) => {
      const d = b.speed(clip) * FPS * t;
      b.position.set(x + Math.cos(turn) * d, 0, z - Math.sin(turn) * d);
      b.at(clip, t * FPS);
    },
  });
};
const FARMER: DrawnStyle = CAST.boy;

const DOOR: V3 = [-1.4, 0.8, -8.94];
const yard: Shot = {
  len: 5.6,
  set: "village",
  look: () => MORNING,
  focus: [0, 0.6, -5],
  r: 9,
  gate: { at: DOOR, near: 0.35, fly: 1.25 }, // in through the front door, and it opens on the town
  cam: [
    st(0, [3.9, 1.4, -0.4], [-2.6, 0.9, -3.6], 62),
    st(1.4, [1.5, 1.1, -3.1], [0.45, 0.9, -5.5], 58),
    st(2.8, [-0.6, 0.8, -3.1], [-0.6, 0.65, -6.2], 60),
    st(4.1, [0.3, 1.2, -2.7], [-0.5, 0.95, -6.6], 60),
  ],
  actors: [
    {
      style: FARMER,
      script: {
        seed: 4,
        keys: [
          { t: 0, at: D(0.5, -5.5), turn: 0.3, weight: -0.5, face: { eyes: "O", mouth: "smile", look: [0.5, 0] } },
          { t: 0.8, turn: 0.1, handR: [0.62, 1.3, 0.2], elbowR: [1, -0.3, 0], weight: 0.5, k: 1.5, face: { eyes: "arc", mouth: "grin" }, head: { tilt: 0.08 } },
          { t: 1.15, handR: [0.82, 1.24, 0.2], elbowR: [1, -0.3, 0] },
          { t: 1.5, handR: [0.6, 1.32, 0.2], elbowR: [1, -0.3, 0] },
          { t: 2.1, turn: -0.5, handR: [0.36, 0.12, 0.05], weight: -0.5, face: { eyes: "O", mouth: "smile", look: [-0.7, 0.3] }, head: { turn: -0.35, tilt: -0.05 } },
          { t: 3.2, turn: -0.7, face: { eyes: "O", mouth: "o", look: [-0.6, 0.1] }, weight: 0.3 },
        ],
      },
    },
  ],
  build: (g, set) => {
    const t0 = set.userData.town as Town,
      tractor = traffic(t0, "tractor", -0.9, -3.2),
      herd = [
        beast("cow", "walk", -3.6, -7.0, 0),
        beast("horse", "idle", 3.1, -7.4, 2.6),
        beast("chicken", "idle", -0.75, -4.9, -0.7),
        beast("rooster", "walk", -2.2, -5.4, 0.3),
        beast("goat", "idle", -2.9, -5.9, -0.5),
      ],
      leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.5), toon({ color: "#2f6a5c" }));
    put(leaf, [DOOR[0], 0.76, DOOR[2]]);
    g.add(tractor, leaf, contact(0.5, -5.5, 0.34, 0.01, 0.28), ...herd);
    g.userData.gate = leaf;
    return (t) => {
      tractor.at(t);
      herd.forEach((b) => b.live(t));
    };
  },
};

const street: Shot = {
  len: 6.4,
  set: "town",
  look: () => MORNING,
  focus: [0, 0.8, -4],
  r: 11,
  cam: [
    st(0, [-4.6, 2, 1.6], [3.2, 1.1, -4.2], 62),
    st(1.6, [0.5, 1.1, -3.1], [0.35, 0.95, -5.5], 60),
    st(3.0, [-0.5, 0.8, -3.2], [0.1, 0.72, -5.3], 62),
    st(4.3, [0.6, 1.2, -2.9], [0.1, 1.05, -5.4], 58),
    st(5.7, [4.3, 2.0, 2.5], [-1.5, 0.9, -4.4], 62),
  ],
  actors: [
    {
      style: FARMER,
      script: {
        seed: 9,
        keys: [
          { t: 0, at: D(0.45, -5.5), turn: 0.2, weight: 0.5, face: { eyes: "O", mouth: "o", look: [-0.5, 0.6] }, head: { turn: -0.2, tilt: -0.04 } },
          { t: 1.0, turn: -0.3, hip: 1.12, handR: [0.5, 1.02, 0.25], handL: [-0.5, 1.02, 0.25], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], k: 1.6, face: { eyes: "O", mouth: "o", brows: { ang: -0.1, height: 0.08 } } },
          { t: 2.2, turn: -0.4, handR: [0.36, 0.12, 0.05], handL: [-0.36, 0.12, 0.05], lean: [-0.05, 0.12], face: { eyes: "O", mouth: "smile", look: [-0.6, -0.7] }, head: { turn: -0.25, tilt: -0.08 } },
          { t: 3.4, turn: 0.1, lean: [0, 0], weight: -0.5, k: 1.4, face: { eyes: "arc", mouth: "grin" }, head: { tilt: 0.06 } },
          { t: 4.2, turn: 0.4, handR: [0.7, 1.28, 0.2], elbowR: [1, -0.3, 0] },
          { t: 4.6, handR: [0.86, 1.2, 0.2], elbowR: [1, -0.3, 0] },
          { t: 5.0, handR: [0.68, 1.3, 0.2], elbowR: [1, -0.3, 0] },
        ],
      },
    },
  ],
  build: (g, set) => {
    const t0 = set.userData.town as Town,
      cars = [traffic(t0, "car", -0.2, -4.2), traffic(t0, "bus", 10, -2.7), traffic(t0, "van", 19, -2.4), traffic(t0, "pickup", 4, 4.4)],
      pets = [beast("dog", "walk", -2.3, -4.75, 0, 0.62), beast("cat", "idle", 1.35, -5.75, -2.2)];
    g.add(...cars, ...pets, contact(0.45, -5.5, 0.34, 0.01, 0.28));
    return (t) => {
      cars.forEach((c) => c.at(t));
      pets.forEach((p) => p.live(t));
    };
  },
};

export const SHOTS = [yard, street],
  film = toonFilm({ village: place("village"), town: place("town") }, SHOTS),
  { draw, drawShot, say } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await Promise.all([loadVehicles(url, ["tractor", "car", "bus", "van", "pickup"]), loadReal(url, ["cow", "horse", "chicken", "rooster", "goat", "dog", "cat"])]);
  await film.init(gl, url); // the paints first: the towns wear them
  await Promise.all([loadCity(url, "village"), loadCity(url, "town")]);
};
export const CAPTIONS = [
  ...say(0, [["He had", 0.1, 0.7], ["a cow,", 0.7, 1.4], ["a horse", 1.4, 2.1], ["and a door", 2.3, 3.2], ["to the city.", 3.2, 4.3]]),
  ...say(1, [["Nobody there", 0.2, 1.1], ["had ever", 1.1, 1.7], ["seen a cow,", 1.7, 2.6], ["but everyone", 2.8, 3.6], ["had a bus.", 3.6, 4.8]]),
];
export const SOUND: Sound = {
  beds: [[0, "forest/morning", -9], [1, "city/street", -10]],
  cues: [[0, 0.8, "cloth/rustle", -13, 0.1], [1, 1.0, "cloth/rustle", -13, 0.1]],
};
