// Tong Niagara · THE PEOPLE AND THE FIVE PICTURES of the places (the set stills for approval). The film itself comes after the user has approved them.
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { loadVehicles, model } from "../../kit/toon/models";
import { contact } from "../../kit/toon/props";
import { bakeCrowd } from "../../kit/toon/crowd";
import { FPS, put, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { loadReal, realAnimal } from "../../kit/toon/real_animals";
import { hold } from "../../kit/drawn/actions";
import type { Key, Script } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import type { DrawnStyle } from "../../kit/drawn/build";
import { CAST } from "../../kit/drawn/cast";
import { HATS } from "../../kit/drawn/hats";
import { CAVE, OCTOBER, ROCKS, SCHOOL, SCHOOL_RY, UNDER, dalam, inSchool, land, niagara, tong } from "./sets";
import { DROP, brink, poolH } from "./water";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });

// ---------- the people ----------
const GREY = "#aaa4b0";
/** the teacher, 63: grey hair, round glasses, a blue dress with a lace collar; out of doors with her black hat */
export const ANNIE: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: GREY }], wear: { glasses: "round" }, body: { shape: "bell", base: "#4a5fa8", layers: [{ t: "collar", color: "#fff4e4" }, { t: "buttons", color: "#f4e2b8", n: 3 }, { t: "band", color: "#33447e", s0: -0.1, s1: 0.2 }] } },
  LADY_OUT: DrawnStyle = { ...ANNIE, hats: [{ t: "hair", style: "bob", color: GREY }, { ...HATS.sailor, color: "#2b2934", band: "#c23a4a", sideburn: undefined }] },
  COOPER: DrawnStyle = { hats: [{ t: "flatcap", color: "#5a4a3a" }], wear: { mustache: { kind: "walrus", color: "#6a4a3a" } }, body: { shape: "barrel", base: "#e9dcc6", layers: [{ t: "overalls", color: "#7a5a3c" }] } },
  ENGINEER: DrawnStyle = { hats: [{ t: "kepi", color: "#26324e" }], wear: { mustache: { kind: "handlebar", color: "#3a2a22" } }, body: { shape: "bean", base: "#2f4668", layers: [{ t: "buttons", color: "#f0c23c", n: 4 }] } },
  MANAGER: DrawnStyle = { hats: [HATS.bowler], wear: { mustache: { kind: "thin", color: "#2a1c18" } }, body: { shape: "slim", base: "#8a4a3a", layers: [{ t: "check", color: "rgba(60,20,20,0.5)" }, { t: "open", color: "#f7efe2", top: 0.34, s: 0.6 }, { t: "bow", color: "#2a6a5a" }] } },
  BOATMAN: DrawnStyle = { hats: [HATS.straw], body: { shape: "bean", base: "#d9573a", layers: [{ t: "suspenders", color: "#3a2a22" }] } };
const FOLK: DrawnStyle[] = [CAST.gambler, CAST.sharp, CAST.lady, CAST.boy, CAST.photographer, CAST.strawSailor, { hats: [HATS.bowler], body: { shape: "slim", base: "#4a5f8f", layers: [{ t: "open", color: "#f7efe2", top: 0.36, s: 0.6 }] } }, { hats: [HATS.boater], body: { shape: "bean", base: "#f4ead6", layers: [{ t: "stripes", color: "#5a9ac8" }] } }];

// ---------- in the barrel ----------
/** her body rides in the barrel: a pose given in the barrel's own space (D, its foot at 0) turns and falls with it */
export const inKeg = (keg: THREE.Object3D, p: Pose3): Pose3 => {
  keg.updateMatrixWorld(true);
  const to = (q: V3): V3 => { const v = new THREE.Vector3(q[0] / 2, q[1] / 2, q[2] / 2).applyMatrix4(keg.matrixWorld); return [v.x * 2, v.y * 2, v.z * 2]; }, [ax, az] = p.lean ?? [0, 0], up = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).applyQuaternion(keg.getWorldQuaternion(new THREE.Quaternion())), f = new THREE.Vector3(Math.sin(p.turn), 0, Math.cos(p.turn)).applyQuaternion(keg.getWorldQuaternion(new THREE.Quaternion()));
  return { ...p, hips: to(p.hips), handR: to(p.handR), handL: to(p.handL), footR: { ...p.footR, p: to(p.footR.p) }, footL: { ...p.footL, p: to(p.footL.p) }, lean: [Math.asin(Math.max(-1, Math.min(1, up.x))), Math.atan2(up.z, up.y)], turn: Math.atan2(f.x, f.z) };
};
/** sitting on the cushion over the anvil, knees up, both hands against the staves */
export const SIT: Partial<Key> = { at: [0, 0.12], turn: 0, hip: 0.74, feet: { width: 0.24, stagger: 0, splay: 0.5 }, handR: [0.72, 0.62, 0.25], handL: [-0.72, 0.62, 0.25], elbowR: [1, -0.6, 0.2], elbowL: [-1, -0.6, 0.2] };

// ---------- the five pictures ----------
type Place = "niagara" | "dalam";
const world = (set: THREE.Group, t: number, cheer = 0.4) => { set.userData.at(t); set.userData.people?.at(cheer); };
const still = (set: Place, look: Shot["look"], focus: V3, r: number, cam: [V3, V3, number], actors: Actor[], build: (g: THREE.Group, set: THREE.Group) => (t: number, P: Pose3[], cam: V3) => void): Shot<Place> => ({ len: 2, set, look, focus, r, cam: [st(0, ...cam), st(2, ...cam)], actors, build: (g, s) => { const f = build(g, s); return (t, P, c) => { world(s, t + 5); f(t, P, c); return []; }; } });
const one = (style: DrawnStyle, key: Partial<Key>, fix?: Actor["fix"], seed = 3): Actor => ({ style, script: { seed, idle: 0.6, keys: [{ t: -5, ...key }] } as Script, fix });
const lift = (y: number): NonNullable<Actor["fix"]> => (p) => { const d: V3 = [0, 2 * y, 0]; return { ...p, hips: add(p.hips, d), handR: add(p.handR, d), handL: add(p.handL, d), footR: { ...p.footR, p: add(p.footR.p, d) }, footL: { ...p.footL, p: add(p.footL.p, d) } }; };
const M = { px: 2.6, line: 1.2, angle: 36 };
/** a barrel in a still: made once, before its passenger is posed */
const kegs = new Map<string, ReturnType<typeof tong>>(), keg = (k: string) => { let g = kegs.get(k); if (!g) kegs.set(k, (g = tong())); return g; };
const place = (g: THREE.Object3D, p: V3, rx: number, ry: number, rz: number) => { g.position.set(...p); g.rotation.set(rx, ry, rz, "YXZ"); };

// 1 · over the brink
const X1 = 7, Z1 = brink(X1), hook = still("niagara", () => OCTOBER, [X1, -3, Z1 + 3], 12, [[X1 + 1.0, 1.95, Z1 - 1.3], [X1 - 0.1, -1.75, Z1 + 3.8], 77], [one(ANNIE, { ...SIT, handR: [0.62, 1.1, 0.3], handL: [-0.62, 1.1, 0.3], face: F("ring", "o", [0, -0.3], -0.2, 0.12) }, (p) => { place(keg("hook"), [X1 + 0.15, -2.05, Z1 + 2.75], -0.5, PI - 0.22, 0.3); return inKeg(keg("hook"), p); })], (g) => { const boat = put(model("steamer", M), [-27, -DROP, Z1 + 62], PI - 0.9); g.add(keg("hook"), boat); return () => {}; });
// 2 · the school by the river
const S2 = (x: number, z: number): [number, number] => { const p = inSchool(x, 0, z); return D(p[0], p[2]); }, onLawn = (x: number, z: number): V3 => { const p = inSchool(x, 0, z); return [p[0], land(p[0], p[2]), p[2]]; };
const school = still("niagara", () => OCTOBER, inSchool(0.5, 1, 3), 12, [inSchool(3.5, 2.35, 10.9), inSchool(0.5, 1.45, 0.5), 62], [
  one(ANNIE, { at: S2(-1.55, 1.75), turn: SCHOOL_RY + 0.25, handR: [0.5, 0.05, 0.1], handL: [-0.75, 1.0, 0.1], elbowL: [-1, -0.5, 0], head: { tilt: 0.06 }, face: F("lid", "smile", [0.2, 0], 0.1, 0.06) }, lift(SCHOOL[1] + 0.35)),
  one(COOPER, { at: S2(3.5, 4.6), turn: SCHOOL_RY - 0.6, handR: [0.55, 0.62, 0.4], handL: [-0.3, 0.55, 0.45], hip: 1.12, face: F("line", "line", [-0.4, -0.2], 0.12, 0) }, (p) => lift(onLawn(3.5, 4.6)[1])(p, 0, [0, 0, 0]), 5),
], (g) => {
  const open = put(new THREE.Group().add(model("paper_keg", M)), onLawn(1.75, 4.3), 0.3), wood = put(model("oak_keg", M), onLawn(4.45, 5.4), 0.5), table = put(model("work_table", M), onLawn(-1.2, 4.9), SCHOOL_RY + 0.12), anvil = put(model("anvil", M), onLawn(3.3, 7.1), SCHOOL_RY + 0.7), cat = realAnimal("cat", { size: 1.7 });
  const strips = put(model("paper_strips", M), [0, 0.725, 0]), toy = put(model("roly_poly", M), [0.8, 0.72, 0.25], 0.3); table.add(strips, toy);
  cat.position.set(...onLawn(1.15, 6.7)); cat.rotation.y = SCHOOL_RY - PI / 2 + 0.75; cat.at("idle", 12, { look: [0, 0.1] });
  g.add(open, wood, table, anvil, cat, ...[[1.75, 4.3], [4.45, 5.4], [3.3, 7.1]].map(([x, z]) => { const p = onLawn(x, z); return contact(p[0], p[2], 0.5, p[1] + 0.02); }));
  return () => {};
});
// 3 · under water: it stands up again
const under = still("dalam", () => UNDER, [0, 6, 0], 11, [[1.3, 6.3, 6.6], [-0.35, 7.5, -1], 62], [one(ANNIE, { ...SIT, handR: [0.35, 0.95, 0.42], handL: [-0.35, 0.95, 0.42], face: F("ring", "line", [0.1, 0.3], -0.15, 0.09) }, (p) => { place(keg("under"), [0.2, 6.0, 1.6], 0.05, 0.1, -0.16); return inKeg(keg("under"), p); })], (g) => { const toy = put(model("roly_poly", { ...M, px: 2 }), [0.32, 0.32, 0.22]); toy.scale.setScalar(0.62); keg("under").add(toy); g.add(keg("under")); return () => {}; });
// 4 · behind the curtain
const X4 = 2, cave = still("niagara", () => CAVE, [X4, -DROP + 1, 0], 9, [[X4 - 5.1, -DROP + 2.9, -3.9], [X4 - 0.4, -DROP + 1.55, -0.9], 80], [one(ANNIE, { ...SIT, handR: [0.7, 1.05, 0.2], handL: [-0.7, 0.4, 0.3], face: F("chevron", "gnash", [0, 0], 0.2, 0) }, (p) => { place(keg("cave"), [X4 - 1.7, poolH(X4 - 1.7, -1.6, 5) - 0.35, -1.6], 0.1, -1.15, 0.42); return inKeg(keg("cave"), p); })], (g) => { g.add(keg("cave")); return () => {}; });
// 5 · found
const R = (x: number, z: number, y = 0): V3 => [ROCKS[0] + x, ROCKS[1] + y, ROCKS[2] + z];
const shore = still("niagara", () => OCTOBER, R(0, 0), 14, [R(1.3, 6.3, 1.55), R(-1.05, -3, 2.6), 64], [
  one(ANNIE, { at: D(R(0, 0)[0], R(0, 0)[2]), turn: 0.1, hip: 1.17, handR: [0.62, 0.95, 0.2], handL: [-0.5, 0.35, 0.25], head: { tilt: -0.08 }, face: F("lid", "o", [0, 0], -0.1, 0.05) }, lift(ROCKS[1] + 0.42)),
  one(ENGINEER, { at: D(R(-1.35, 0.35)[0], R(-1.35, 0.35)[2]), turn: 0.7, handR: [0.75, 1.5, 0.2], handL: [-0.45, 0.2, 0.2], face: F("dot", "laugh", [0.4, 0], 0, 0.1) }, lift(ROCKS[1]), 5),
  one(MANAGER, { at: D(R(1.3, 0.15)[0], R(1.3, 0.15)[2]), turn: -0.5, handR: [0.3, 0.7, 0.4], handL: [-0.3, 0.7, 0.4], face: F("arc", "grin", [-0.3, 0], 0, 0.08) }, lift(ROCKS[1]), 8),
], (g) => {
  const k = put(tong(), R(0, 0, -0.02), 0.0), lid = k.lid, wrench = model("wrench", M), boat = put(model("steamer", M), [7, -DROP, 62], -2.2); lid.position.set(0.66, 0.05, 1.05); lid.rotation.set(0, 0.4, 0);
  g.add(k, boat, wrench, contact(ROCKS[0], ROCKS[2], 0.6, ROCKS[1] + 0.01));
  return (_t, P, cam) => { hold(wrench, P[1].handR, cam, [0, 0.12], 0.5); };
});

export const SHOTS = [hook, school, under, cave, shore],
  film = toonFilm<Place>({ niagara, dalam }, SHOTS),
  { draw, drawShot } = film,
  FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await Promise.all([loadVehicles(url, ["steamer"]), loadReal(url, ["cat"])]); await film.init(gl, url); bakeCrowd(gl, FOLK); };
/** the five places as pictures */
export const drawStill = (gl: THREE.WebGLRenderer, i: number) => drawShot(gl, SHOTS[i], 1);
