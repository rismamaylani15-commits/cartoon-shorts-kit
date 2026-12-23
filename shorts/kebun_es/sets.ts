// Kebun es · THE WORLDS. KEBUN: the farmer's orchard, a fence, the neighbour's cottage and his orchard, hills with more orchards all round. TETES: one blossom, as big as a table, in the dark.
// Things: Sculta (tools/props/kebun_*.sculta). Trees: ProcThreeTree. Grass: threejs-worldgen. Soil under the trees: Material Maker. Hills: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { rgb, toon, type V3 } from "../../kit/toon/look";
import { paint, rng } from "../../kit/toon/tex";
import { lawn } from "../../kit/toon/grass";
import { hills } from "../../kit/toon/terrain";
import { plants } from "../../kit/toon/plants";
import { skyDome } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { contact, mesh } from "../../kit/toon/props";
import { noise } from "../../kit/noise";
import { LIMB, FENCE, FL, deadTwig, heroBough, iceMat, lumpy, orchard, thing, weathered, type Tree } from "./things";

const PI = Math.PI;
/** what everybody stands next to */
export const TAP: V3 = [-1.02, 0, -0.3], LAMP: V3 = [-1.5, 0, -0.55], FLAME: V3 = [-1.2, 1.16, -0.55], TAP2: V3 = [3.75, 0, -1.95], OUTLET2: V3 = [3.75 - 0.095, 0.78, -1.95 + 0.185], N: V3 = [2.8, 0, -1.0], OUTLET: V3 = [TAP[0] + 0.1, 0.78, TAP[2] + 0.185], HOUSE: V3 = [6.1, 0, -4.2], WINDOW: V3 = [6.82, 1.18, -4.2], HERO: Tree = { x: -2.9, z: -2.0, h: 3.0, turn: 0.4 };
const T = (x: number, z: number, h: number, turn: number): Tree => ({ x, z, h, turn });
/** the trees one meets; the rows behind them are drawn lightly */
export const NEAR: Tree[] = [HERO, T(0.35, -3.1, 2.9, 2.1), T(-5.7, -2.6, 3.0, 4.0), T(-2.6, -5.6, 3.1, 1.2), T(-0.2, -6.6, 3.0, 5.1), T(-5.4, -6.4, 3.2, 3.3), T(2.9, -4.1, 2.45, 0.9), T(9.5, -2.7, 3.0, 2.6), T(8.45, -3.3, 2.0, 0.6), T(9.8, -6.2, 3.1, 4.4), T(3.1, -7.4, 3.0, 3.0), T(-4.6, 2.9, 3.0, 1.9), T(5.6, 3.2, 3.0, 5.6)];
const height = hills({ seed: 8, at: [1, -2], flat: 15, rise: 60, h: 11 });
/** an uneven bed of soil under a tree */
const bed = (x: number, z: number, r: number, seed: number) => {
  const g = new THREE.CircleGeometry(r, 48, 0, 2 * PI).rotateX(-PI / 2), P = g.attributes.position, U = g.attributes.uv, n = noise({ seed, freq: 0.9 }), t = paint("soil");
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getZ(i), k = i ? 1 + 0.28 * n(a * 2, b * 2) : 1; P.setXYZ(i, a * k, i ? 0 : 0.05, b * k); U.setXY(i, (x + a * k) / t.size[0], (z + b * k) / t.size[1]); }
  g.computeVertexNormals(); const m = mesh(g, toon({ map: t.map, color: "#c9a890" }), [x, 0.012, z]); weathered(m.material as THREE.Material, 0.45, 0.45); m.castShadow = false; m.userData.noInk = true; return m;
};
/** a moon with a soft ring, and stars; light(k) = how strong they are */
export const heaven = (at: V3) => {
  const g = new THREE.Group(), m = toon({ color: "#fff6d6", glow: 1, fog: 0, opacity: 0.999 }), moon = new THREE.Mesh(new THREE.CircleGeometry(15, 48), m), ring = halo("#a9b8ff", 110, 0.55), r = rng(12), st = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 6), toon({ color: "#dfe6ff", glow: 1, fog: 0, opacity: 0.999 }), 170), q = new THREE.Object3D();
  for (let i = 0; i < 170; i++) { const a = r() * 2 * PI, e = 0.16 + 1.15 * r(); q.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(420); q.lookAt(0, 0, 0); q.scale.setScalar(0.45 + 0.9 * r() ** 3); q.updateMatrix(); st.setMatrixAt(i, q.matrix); }
  for (const o of [moon, ring, st]) { o.userData.noInk = o.userData.noAO = true; o.castShadow = false; o.frustumCulled = false; } moon.position.set(...at); ring.position.set(...at).multiplyScalar(1.05); g.add(ring, moon, st);
  return Object.assign(g, { light: (k: number) => { g.visible = k > 0.01; for (const o of [moon, st]) (o.material as THREE.ShaderMaterial).uniforms.uOpacity.value = k; (ring.material as THREE.ShaderMaterial).uniforms.uA.value = 0.55 * k; } });
};

export const kebun = () => {
  const g = new THREE.Group().add(skyDome()), bare = (x: number, z: number) => NEAR.some((t) => Math.hypot(x - t.x, z - t.z) < 0.72) || (Math.abs(x - HOUSE[0]) < 1.85 && z < HOUSE[2] + 0.4 && z > HOUSE[2] - 3.1);
  const field = lawn({ preset: "toonMeadow", at: [0.4, -1.4], r: 15, h: 0.13, height, bare, flowers: 0.12 }); weathered((field.children[0] as THREE.Mesh).material as THREE.Material, 0.45, 0.4); g.add(field); NEAR.forEach((t, i) => g.add(bed(t.x, t.z, 0.92, i + 3)));
  // rows of trees go on behind; on the hills woods close the horizon
  const rows: Tree[] = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = -15.5 + i * 3.6 + (j % 2), z = -10.4 - j * 3.6; if (Math.hypot(x - 6, z + 9) > 3.4) rows.push({ x, z, h: 2.9 + 0.3 * ((i * 7 + j) % 3), turn: i * 2 + j, y: height(x, z), far: true }); }
  for (const [x, z] of [[-9.5, -3], [-9.8, 1.6], [-8.4, 6.2], [-3.2, 8.4], [2.4, 8.8], [8.4, 7.2], [12.4, 2.4], [12.8, -2.4], [12.6, -7]]) rows.push({ x, z, h: 3, turn: x, y: height(x, z), far: true });
  const trees = orchard([...NEAR, ...rows], { seed: 6 }); g.add(trees);
  g.add(plants(["spruce_far", "oak_far"], 150, 9, (i, r) => { const a = (i / 150) * 2 * PI + r() * 0.05, d = 34 + 40 * r(), x = 1 + Math.sin(a) * d, z = -2 + Math.cos(a) * d; const y = height(x, z); return { p: [x, y > 6.5 ? -30 : y - 1.1, z], h: 5 + 4 * r(), k: 0.2 * r() }; }, { dark: "#2c6a50", light: "#5fa35a", wood: false }));
  for (let i = 0; i < 8; i++) g.add(thing("fence", [FENCE, 0, 3.2 - i * 1.6], PI / 2, 1, 2.2)); g.add(thing("sign", [0.5, 0, -1.6], -0.06, 1));
  g.add(thing("tap", TAP, 0.5), thing("hook", LAMP), contact(TAP[0], TAP[2], 0.16), contact(LAMP[0], LAMP[2], 0.12), thing("tap", TAP2, -0.5), thing("wheel", [TAP2[0] + 0.034, 0.87, TAP2[2] - 0.061]), contact(TAP2[0], TAP2[2], 0.16), thing("basket", [FL[0] + 0.06, 0, FL[2] + 0.22], 0.5, 1.1), contact(FL[0] + 0.06, FL[2] + 0.22, 0.24)); const house = thing("house", HOUSE); g.add(house);
  const door = new THREE.Group(); door.position.set(-1.28, 0, -0.03); house.add(door); house.updateWorldMatrix(true, true); for (const o of house.children.filter((o) => o !== door && (o.name === "door" || o.name === "knob"))) door.attach(o);
  const bough = heroBough(), stub = thing("limb", [LIMB[0], LIMB[1], LIMB[2]], PI / 2, 0.62, 2.4, { bark: weathered(toon({ map: paint("bark").map }), 0.3, 0.6) }); stub.rotation.order = "YXZ"; stub.rotation.z = -0.42; const twig = deadTwig([7.12, 0.86, -3.2]); g.add(bough, stub, twig);
  // the room behind the window
  const room = mesh(new THREE.BoxGeometry(3.3, 2, 2.7), toon({ color: "#ffdba0", glow: 0.25, side: THREE.BackSide, relief: 0 }), [HOUSE[0], 1.1, HOUSE[2] - 1.5]); room.userData.noInk = true; room.castShadow = false; g.add(room, thing("bed", [WINDOW[0] + 0.18, 0.12, HOUSE[2] - 0.75], 0, 1), thing("curtain", [WINDOW[0] - 0.6, 1.66, HOUSE[2] - 0.16]), thing("curtain", [WINDOW[0] + 0.33, 1.66, HOUSE[2] - 0.16]));
  const sash = [0, 1].map((i) => thing("casement", [WINDOW[0] + (i ? 0.53 : -0.53), 1.18, HOUSE[2] + 0.02], i ? PI : 0, 1, 2, { ice: iceMat(0.16, 0.3) })); g.add(...sash);
  return Object.assign(g, { userData: { trees, sash, door, bough, twig } });
};

export const BLOOM: V3 = [0, 1.0, 0], THERMO: V3 = [0.7, 0.22, 0.2], DROP: V3 = [0.05, 0.2, 0.2];
/** inside the ice: the bough, the blossom with open face to the lens, soft lights of the frozen orchard far away */
export const tetes = () => {
  const g = new THREE.Group().add(skyDome()), r = rng(4), leafM = toon({ color: "#4d9a5a" }); g.add(thing("bough", [0, 0.55, -0.12], 0, 1, 3));
  const fl = thing("flower", BLOOM, 0, 0.42, 3); fl.rotation.set(0.95, 0, 0.12); g.add(fl); const f2 = thing("flower", [-0.98, 0.95, -0.35], 0, 0.27, 2.6); f2.rotation.set(0.6, -0.5, 0.35); g.add(f2);
  for (const [x, y, z, ry, rz, s] of [[0.2, 0.62, -0.3, 0.9, 0.75, 0.5], [-0.3, 0.6, -0.08, 2.7, 0.35, 0.55], [-1.2, 0.62, -0.1, 2.4, 0.6, 0.5]]) { const l = thing("leaf", [x, y, z], ry, s, 2.6, { leaf_green: leafM }); l.rotation.order = "YXZ"; l.rotation.z = rz; g.add(l); }
  // the frozen orchard outside, as high as houses
  const wood = orchard(Array.from({ length: 9 }, (_, i) => { const a = 0.35 + (i / 9) * 2 * PI, d = 17 + 4 * (i % 2); return { x: Math.sin(a) * d - 14, z: -Math.cos(a) * d, y: -11, h: 18, turn: i }; }).concat(Array.from({ length: 10 }, (_, i) => { const a = 0.1 + (i / 10) * 2 * PI, d = 14.5 + 2 * (i % 2); return { x: Math.sin(a) * d - 14, z: -Math.cos(a) * d, y: -13.5, h: 11.5, turn: i * 2 }; })), { seed: 3, size: 0.42, blooms: 150, icicles: 0 }); wood.position.x = 14; g.add(wood);
  for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI, d = 7 + 7 * r(), h = halo(i % 3 ? "#5f86ff" : "#a8d8ff", 1.6 + 2.6 * r(), 0.16 + 0.16 * r()); h.position.set(Math.sin(a) * d, -1.5 + 6.5 * r(), Math.cos(a) * d); g.add(h); }
  const floor = mesh(new THREE.CircleGeometry(1300, 48).rotateX(-PI / 2), toon({ color: "#a8c4e8", relief: 0 }), [0, -11, 0]); floor.userData.noInk = true; g.add(floor);
  const shell = thing("shell", [BLOOM[0], BLOOM[1] - 0.02, BLOOM[2] - 0.03], 0, 0.5, 3, { ice: iceMat(0.34, 0.45, 0.8), bubble: iceMat(0.7, 0.9) }); shell.rotation.copy(fl.rotation); shell.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && o.userData.paint === "ice") me.geometry = lumpy(me.geometry); }); g.add(shell); const thermo = thing("thermo", THERMO, -0.28, 0.9, 3), merc = thing("mercury", [0, 0.2, 0.037], 0, 1, 2); thermo.add(merc); const tip = thing("drop", DROP, 0, 0.1, 3, { ice: iceMat(0.4, 0.5, 0.01) }), cold = thing("thermo", [-0.95, 0.3, 0.12], 0.25, 0.9, 3), low = thing("mercury", [0, 0.2, 0.037], 0, 1, 2); cold.add(low); g.add(thermo, tip, cold);
  return Object.assign(g, { userData: { shell, merc, low, tip, fl } });
};
export { rgb };
