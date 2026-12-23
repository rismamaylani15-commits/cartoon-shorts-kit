// Danau hilang · THE FILM. So far: the set stills (one moment of each place), to be approved before anything moves.
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { toon } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { acted, hold } from "../../kit/drawn/actions";
import type { Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { HATS } from "../../kit/drawn/hats";
import { DEEP, LAMPS, LIP, MINE, NOON, RIM, ROOF, STORMY, danau, onCanal, rigSet, tambang } from "./sets";
import { boil, lakeH, lakeWater, onWhirl, runningWater, type Lake } from "./water";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2];
/** a figure h metres up */
const lift = (h: number) => (p: Pose3): Pose3 => {
  const y = (q: V3): V3 => [q[0], q[1] + h * 2, q[2]];
  return { ...p, hips: y(p.hips), handR: y(p.handR), handL: y(p.handL), footR: { ...p.footR, p: y(p.footR.p) }, footL: { ...p.footL, p: y(p.footL.p) } };
};
export const FISHER: DrawnStyle = { hats: [HATS.farmer], wear: { mustache: { kind: "walrus", color: "#8a8088" } }, body: { shape: "barrel", base: "#e2483a", layers: [{ t: "check", color: "#a82a2a" }, { t: "overalls", color: "#3f6fb4" }] } },
  MINER_A: DrawnStyle = { hats: [{ t: "lamp" }], body: { shape: "bean", base: "#f2852a", layers: [{ t: "belt", color: "#3a2c38", buckle: "#f0c23c" }, { t: "collar", color: "#ffa95a", tee: "#fff0dc" }] } },
  MINER_B: DrawnStyle = { hats: [{ t: "lamp" }], wear: { mustache: { kind: "handlebar", color: "#4a3026" } }, body: { shape: "barrel", base: "#3a78c0", layers: [{ t: "suspenders", color: "#ffcf4a" }] } },
  DRILLER: DrawnStyle = { hats: [{ t: "knit", color: "#f0b52a" }], body: { shape: "slim", base: "#35a06a", layers: [{ t: "belt", color: "#2a2430", buckle: "#f0c23c" }] } };
type Water = { water: ReturnType<typeof lakeWater>; run: ReturnType<typeof runningWater>; rush: ReturnType<typeof runningWater>; fall: ReturnType<typeof runningWater>; foam: ReturnType<typeof boil> };
const wet = (set: THREE.Group, s: Lake, t: number, falling = 0) => { const u = set.userData as Water; u.water.at(s, t); u.run.at(t); u.rush.at(t, falling); u.fall.at(t, falling); u.foam.at(t, falling); };
const ship = (n: string, line = 1.1) => model(n, { px: 2.4, line, angle: 32 });
const still = (cam: [V3, V3, number]) => [st(0, ...cam), st(1, ...cam)];

const FULL: Lake = { level: 0, whirl: 0, spin: 0, mud: 0 }, BOAT: V3 = [2.2, 0, 20.5], BOAT_RY = Math.PI + 0.95, K = 0.62;
/** a place in the boat: x to its left, z towards the bow (m) */
const aboard = (x: number, z: number): [number, number] => [BOAT[0] + x * Math.cos(BOAT_RY) + z * Math.sin(BOAT_RY), BOAT[2] - x * Math.sin(BOAT_RY) + z * Math.cos(BOAT_RY)];
const SEAT = aboard(0, -0.66);
const a: Shot<"danau" | "tambang"> = {
  len: 2, set: "danau", look: () => NOON, focus: [BOAT[0], 1, BOAT[2]], r: 14,
  cam: still([[SEAT[0] + 1.35, 1.75, SEAT[1] + 2.15], [SEAT[0] - 0.75, 2.75, SEAT[1] - 3], 86]),
  actors: [{ ...acted(FISHER, { seed: 3, keys: [{ t: 0, at: D(...SEAT), turn: 0.3, handR: [0.62, 0.95, 0.6], handL: [-0.75, 1.5, 0.35], elbowR: [1, -0.5, 0], elbowL: [-1, -0.6, 0], face: { eyes: "arc", mouth: "laugh", look: [-0.5, 0.3] } }] }), fix: lift(0.44) }],
  build: (g, set) => {
    const boat = put(ship("speedboat"), BOAT, BOAT_RY), rig = rigSet(), rod = model("fishing_rod", { px: 1.8, line: 0.8, angle: 50 }), line = new THREE.Mesh(new THREE.BufferGeometry(), toon({ color: "#f4f1ea" })), cork = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), toon({ color: "#e8402c", spec: 0.6 })); boat.scale.setScalar(K);
    line.userData.noInk = true; line.frustumCulled = false; rod.scale.setScalar(0.8);
    g.add(boat, rig, rod, line, cork, ...([["barge", -19, -6, 0.5], ["barge", 15, -24, -0.7], ["tugboat", 21, -10, -2.2], ["barge", -8, -27, 1.4]] as const).map(([n, x, z, ry]) => put(ship(n), [x, 0, z], ry)));
    const float: V3 = [SEAT[0] + 1.25, 0.02, SEAT[1] - 2.2];
    return (t, [p], cam) => {
      wet(set, FULL, t); hold(rod, p.handR, cam, [0, 0], -0.55); rod.updateMatrixWorld(true);
      const tip = rod.localToWorld(new THREE.Vector3(0, 2.1, 0.2)), end = new THREE.Vector3(...float), mid = tip.clone().lerp(end, 0.55).add(new THREE.Vector3(0, -0.18, 0));
      line.geometry.dispose(); line.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(tip, mid, end), 24, 0.004, 5); cork.position.copy(end).setY(0.03 + lakeH(FULL, end.x, end.z, t));
    };
  },
};
const b: Shot<"danau" | "tambang"> = {
  len: 2, set: "tambang", look: () => MINE, focus: [0, 2, 0], r: 13,
  cam: still([[0.35, 1.1, 6.9], [0.05, 3.5, -1.5], 88]),
  actors: [
    acted(MINER_A, { seed: 5, keys: [{ t: 0, at: D(-1.2, 2.7), turn: 0.7, handR: [0.75, 1.9, 0.4], elbowR: [1, -0.4, 0], handL: [-0.45, 0.9, 0.3], face: { eyes: "O", mouth: "gasp", look: [0.6, 0.9] } as never }] }),
    acted(MINER_B, { seed: 9, keys: [{ t: 0, at: D(1.3, 2.4), turn: -0.7, handR: [0.5, 1.3, 0.35], handL: [-0.8, 1.7, 0.4], face: { eyes: "O", mouth: "gnash", look: [-0.5, 0.9] } }] }),
  ],
  build: (g) => {
    const bit = put(model("drill_bit", { px: 2.4, line: 1.2, angle: 40 }), [0, ROOF - 2.3, 0]), pool = put(lakeWater(4.4), [0, -0.07, 0]), foam = put(boil(1.15, 40, 6, 0.8), [0, -0.08, 0]);
    // the water comes in round the steel: five ropes of it, so the bit stays in sight
    const jets = [0.7, 2.45, 3.6, 4.7, 5.8].map((q, i) => { const out = 0.5 + 0.14 * (i % 3), T = Array.from({ length: 16 }, (_, k) => { const u = k / 15, r = 0.24 + out * Math.sqrt(u); return new THREE.Vector3(Math.cos(q) * r, ROOF + 0.25 - (ROOF + 0.25) * u ** 1.25, Math.sin(q) * r); }), geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(T), 60, 0.12 + 0.05 * (i % 2), 16), uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getY(k), uv.getX(k)); return runningWater(geo, [0.9, ROOF], { speed: 9, foam: 0.6, edge: 0 }); });
    const tractor = put(model("tractor", { px: 2.4, line: 1.2, angle: 32 }), [-2.2, 0, -7], 0.6); tractor.scale.setScalar(0.62);
    g.add(bit, pool, ...jets, foam, tractor, put(model("mine_cage", { px: 2.4, line: 1.2, angle: 40 }), [1.9, 0, -11]), contact(-1.2, 2.7, 0.36), contact(1.3, 2.4, 0.36));
    return (t) => { pool.at({ level: 0, whirl: 0, spin: 0, mud: 0, wind: 0.35 }, t); jets.forEach((j) => j.at(t)); foam.at(t); return LAMPS.map((pos) => ({ pos, color: "#ffc46a", strength: 0.8, reach: 9 })); };
  },
};
const WHIRL: Lake = { level: -0.5, whirl: 1, spin: 2.2, mud: 0.28, wind: 1.6 };
const c: Shot<"danau" | "tambang"> = {
  len: 2, set: "danau", look: () => STORMY, focus: [0, -2, 0], r: 34,
  cam: still([[9, 21, 38], [-0.5, -3.5, 0], 72]),
  actors: [],
  build: (g, set) => {
    const rig = rigSet(), fleet = ([["barge", 13, 2.3, 0.5], ["barge", 20, 0.7, 0.32], ["tugboat", 18, 5.75, 0.42], ["barge", 25, 4.7, 0.22], ["barge", 27, 1.75, 0.2], ["barge", 32, 3.1, 0.12]] as const).map(([n, r, a0, tip]) => { const o = new THREE.Group().add(ship(n)); g.add(o); return { o, r, a0, tip }; }), oak = new THREE.Group();
    g.add(rig, oak);
    return (t) => {
      wet(set, WHIRL, t);
      rig.position.set(-2.2, -13.5, -1.5); rig.rotation.set(0.12, 0.3, 0.42);
      const N = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      fleet.forEach(({ o, r, a0, tip }) => { const [x, z] = onWhirl(r, a0 + (t * 6) / r), y = lakeH(WHIRL, x, z, t), e = 1.5; N.set(lakeH(WHIRL, x - e, z, t) - lakeH(WHIRL, x + e, z, t), 2 * e, lakeH(WHIRL, x, z - e, t) - lakeH(WHIRL, x, z + e, t)).normalize(); o.position.set(x, y - 0.1, z); o.quaternion.setFromUnitVectors(Y, N).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, -Math.atan2(z, x), 0, "YXZ"))); });
    };
  },
};
const EMPTY: Lake = { level: -DEEP + 0.5, whirl: 0, spin: 0, mud: 0.75, wind: 0.6 };
/** past the man on the rim to the fall: k metres behind him, `off` to his side */
const TO = onCanal(LIP - 4), AWAY = new THREE.Vector2(RIM[0] - TO[0], RIM[2] - TO[2]).normalize(), past = (k: number, off: number, y: number): V3 => [RIM[0] + AWAY.x * k - AWAY.y * off, RIM[1] + y, RIM[2] + AWAY.y * k + AWAY.x * off];
const d: Shot<"danau" | "tambang"> = {
  len: 2, set: "danau", look: () => NOON, focus: [RIM[0], 0, RIM[2]], r: 30,
  cam: still([past(4.0, 0.75, 3.1), [TO[0], -18, TO[2]], 68]),
  actors: [acted(FISHER, { seed: 3, keys: [{ t: 0, at: D(RIM[0], RIM[2]), turn: 0.5, handR: [0.7, 1.75, 0.3], handL: [-0.75, 1.7, 0.3], elbowR: [1, -0.4, 0], elbowL: [-1, -0.4, 0], face: { eyes: "O", mouth: "gasp", look: [-0.6, 0.1] } as never }] })].map((q) => ({ ...q, fix: lift(RIM[1]) })),
  build: (g, set) => { g.add(contact(RIM[0], RIM[2], 0.4, RIM[1] + 0.03)); return (t) => { wet(set, EMPTY, t, 1); }; },
};
export const SHOTS = [a, b, c, d],
  film = toonFilm({ danau, tambang }, SHOTS),
  { draw } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => {
  await loadVehicles(url, ["speedboat", "barge", "tugboat", "tractor"]);
  await film.init(gl, url);
};
