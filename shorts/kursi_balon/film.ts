// Kursi balon · THE FILM. So far: the set still (one place, one moment), to be approved before anything moves.
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { Ropes } from "../../kit/rope";
import { loadCity } from "../../kit/toon/city";
import { loadVehicles, model } from "../../kit/toon/models";
import { cloud } from "../../kit/toon/world";
import { contact, crate } from "../../kit/toon/props";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { acted, sit } from "../../kit/drawn/actions";
import type { Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CHAIR, HITCH, MATE, NOON, halaman, rig } from "./sets";

export { CAPTIONS } from "./words";
export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2];
/** a figure h metres up */
const lift = (h: number) => (p: Pose3): Pose3 => {
  const y = (q: V3): V3 => [q[0], q[1] + h * 2, q[2]];
  return { ...p, hips: y(p.hips), handR: y(p.handR), handL: y(p.handL), footR: { ...p.footR, p: y(p.footR.p) }, footL: { ...p.footL, p: y(p.footL.p) } };
};
export const LARRY: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#6e3f1f" }], wear: { mustache: { kind: "handlebar", color: "#6e3f1f" } }, body: { shape: "bean", base: "#2f7ae0", layers: [{ t: "band", color: "#e9c88e", s0: -0.1, s1: 0.2 }, { t: "collar", color: "#5fa0f4", tee: "#fff6e8" }, { t: "buttons", color: "#fff0dc", n: 3 }] } },
  NEIGHBOUR: DrawnStyle = { hats: [{ t: "hair", style: "bald", color: "#e3dfe2" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#8a5cc4", layers: [{ t: "suspenders", color: "#ffcf4a" }] } };

const still: Shot<"halaman"> = {
  len: 2,
  set: "halaman",
  look: () => NOON,
  focus: [CHAIR[0], 1.2, CHAIR[2]],
  r: 8,
  cam: [st(0, [1.55, 0.95, -2.15], [0.92, 2.36, -5.9], 93), st(1, [1.55, 0.95, -2.15], [0.92, 2.36, -5.9], 93)],
  actors: [
    acted(LARRY, { seed: 3, keys: [{ t: 0, at: D(CHAIR[0], CHAIR[2] - 0.02), turn: 0, hip: 0.88, feet: { width: 0.2, stagger: 0.05 }, lean: [0, -0.06], handR: [0.54, 0.42, 0.42], handL: [-0.54, 0.42, 0.42], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], face: { eyes: "arc", mouth: "grin", look: [0, 0.2] } }] }, sit(1.0)),
    acted(NEIGHBOUR, { seed: 8, keys: [{ t: 0, at: D(MATE[0], MATE[2]), turn: 0.7, handR: [0.86, 1.42, 0.3], elbowR: [1, -0.5, 0], handL: [-0.2, 0.62, 0.35], face: { eyes: "arc", mouth: "laugh", look: [0.8, 0.3] } as never }] }),
  ],
  build: (g) => {
    const chair = put(rig(), CHAIR), tie = new Ropes(), at = (p: V3) => new THREE.Vector3(...p);
    tie.rope(at([CHAIR[0] + 0.25, 0.05, CHAIR[2] - 0.24]), at(HITCH), { r: 0.014, sag: 0.12 });
    const rope = tie.mesh(toon({ color: "#c99a58" }));
    rope.userData.noInk = true;
    g.add(chair, rope, contact(CHAIR[0], CHAIR[2], 0.5, 0.012, 0.42, 0.45), contact(MATE[0], MATE[2], 0.34, 0.012, 0.3));
const box = put(crate({ w: 0.42, h: 0.24, d: 0.32 }), [CHAIR[0] + 0.78, 0, CHAIR[2] + 0.62], -0.2);
    ([["sandwich", [-0.1, 0.24, -0.05], 0.5], ["photo_camera", [0.11, 0.24, -0.06], -0.3]] as [string, V3, number][]).forEach(([n, p, ry]) => box.add(put(model(n, { px: 2.4, line: 1.1, angle: 40 }), p, ry)));
    const gun = put(model("air_pistol", { px: 2.4, line: 1.1, angle: 40 }), [0.03, 0.262, 0.1], 0);
    gun.rotation.set(0, -1.15, Math.PI / 2, "YXZ");
    box.add(gun);
    g.add(box, contact(CHAIR[0] + 0.78, CHAIR[2] + 0.62, 0.32, 0.012, 0.36));
    return () => {};
  },
};

/** the same chair 60 m up: the house is a matchbox */
const UP: V3 = [14, 48, 1.5];
const high: Shot<"halaman"> = {
  len: 2,
  set: "halaman",
  look: () => NOON,
  focus: [UP[0], UP[1] + 1.5, UP[2]],
  r: 7,
  cam: [st(0, [UP[0] + 4.3, UP[1] + 3.3, UP[2] + 0.7], [UP[0], UP[1] + 1.15, UP[2] - 0.1], 98), st(1, [UP[0] + 4.3, UP[1] + 3.3, UP[2] + 0.7], [UP[0], UP[1] + 1.15, UP[2] - 0.1], 98)],
  actors: [{ ...acted(LARRY, { seed: 3, keys: [{ t: 0, at: D(UP[0], UP[2]), turn: Math.PI / 2, hip: 0.88, feet: { width: 0.2, stagger: 0.05 }, lean: [0.03, 0.1], handR: [0.54, 0.42, 0.42], handL: [-0.54, 0.42, 0.42], elbowR: [1, -0.6, 0], elbowL: [-1, -0.6, 0], face: { eyes: "O", mouth: "gnash", look: [-0.3, 0.8], brows: { ang: 0.4, height: 0.06 } } }] }, sit(1.0)), fix: lift(UP[1]) }],
  build: (g) => {
    g.add(put(rig(), UP, Math.PI / 2), ...([[-26, 6, -17, 15, 1], [-34, 1, 16, 18, 2], [-14, -9, 13, 9, 3]] as const).map(([x, y, z, w, n]) => cloud([UP[0] + x, UP[1] + y, UP[2] + z], w, n)));
    return () => {};
  },
};

export const SHOTS = [still, high],
  film = toonFilm({ halaman }, SHOTS),
  { draw } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await loadVehicles(url, ["pickup"]);
  await film.init(gl, url); // the paints first: the village wears them
  await loadCity(url, "village");
};
