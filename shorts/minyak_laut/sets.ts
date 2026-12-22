// Minyak laut · THE PLACES. Metres, y up. The Martha Cobb lies still along X (bow +X); the sea with everything on it rolls round her instead, so her crew stands on a level deck.
import * as THREE from "three";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { model } from "../../kit/toon/models";
import { cloud, skyDome } from "../../kit/toon/world";
import { contact, farShip, mat, mesh, oakBarrel } from "../../kit/toon/props";
import { put } from "../../kit/toon/player";
import { DECK_Z, SEA_Y, pirateDeck } from "../../examples/cannonballs/sets";
import { rain, stormSea, waveH, type Sea } from "./sea";
export { DECK_Z, SEA_Y };

const PI = Math.PI;
export const STORM: Look = {
  ...DAY,
  sun: [0.62, 0.72, -0.5],
  lit: "#eef0e6",
  shade: "#70789a",
  cast: "#8f9ab4",
  sky: [[0, "#dfe3cf"], [0.045, "#c3d0c8"], [0.1, "#93aab2"], [0.17, "#6b8698"], [0.27, "#50697f"], [0.42, "#3f556c"], [0.68, "#34475d"], [1, "#2b3b50"]],
  fog: "#a9bcbd",
  fogD: [22, 230],
  sea: { far: "#8fb0b0", mid: "#2f7f8c", near: "#0f4a60", stroke: "#8fd0c8", dark: "#0c4055" },
  cloud: { top: "#a9b6bf", low: "#4c5f74" },
};
/** the same sea two hours on: the cloud has a hole, warm light comes through */
export const CLEARING: Look = { ...STORM, lit: "#fff3d6", shade: "#8488a2", sky: [[0, "#ffe9b8"], [0.05, "#fbe0b4"], [0.11, "#d3d5c4"], [0.18, "#a3c0cb"], [0.28, "#7da6c0"], [0.44, "#5f8dae"], [0.7, "#4c789c"], [1, "#3e678b"]], fog: "#c9d0c0", sea: { far: "#a4c6bf", mid: "#3796a0", near: "#12607a", stroke: "#b4e2d2", dark: "#125a70" }, cloud: { top: "#f0e6d4", low: "#8c9bb0" } };

/** the small keg the oil is in: 19 l, an open bung in its head. Its own +Y runs to the open end; the middle at the origin */
export const keg = () => {
  const g = new THREE.Group().add(put(oakBarrel({ h: 0.44, r: 0.165, open: true, plate: "MINYAK IKAN" }), [0, -0.22, 0])), oil = mesh(new THREE.CircleGeometry(0.135, 28).rotateX(-PI / 2), toon({ color: "#dba02a", spec: 1 }), [0, 0.17, 0]);
  oil.userData.noInk = true;
  return g.add(oil);
};
/** where a thing that floats at x, z (of the sea) lies: height and tilt taken from the waves under its length and width */
export const afloat = (s: Sea, t: number, x: number, z: number, ry: number, L: number, W: number, hull = 1) => {
  const h = (a: number, b: number) => waveH(s, x + Math.cos(ry) * a + Math.sin(ry) * b, z - Math.sin(ry) * a + Math.cos(ry) * b, t, hull), f = h(L * 0.38, 0), b = h(-L * 0.38, 0), r = h(0, W / 2), l = h(0, -W / 2);
  return { y: (f + b + r + l) / 4, pitch: Math.atan2(f - b, L * 0.76), roll: Math.atan2(l - r, W) };
};
const float = (o: THREE.Object3D, a: ReturnType<typeof afloat>, x: number, z: number, ry: number, damp = 1, heel = 0, trim = 0) => { o.rotation.order = "YZX"; o.position.set(x, a.y, z); o.rotation.set(a.roll * damp + heel, ry, a.pitch * damp + trim); };

export const WRECK: V3 = [-33, 0, -11.4], WRECK_RY = 0.95, DAVIT = { x: -9.6, y: 1.75, z: -DECK_Z - 0.95 };
/** the ship in the storm. userData.play(t, sea, o) moves everything outside her rails */
export const kapal = () => {
  const g = new THREE.Group(), out = new THREE.Group(), sea = stormSea(1), sky = skyDome(), wet = rain({ n: 900 }), wreck = farShip({ L: 25, stripe: "#c9b48c", hull: "#40302c", furled: true, flag: "none" }), boat = model("dinghy", { px: 3.4, line: 1.6 }), oars = [0, 1].map(() => model("oar", { px: 2.4 }));
  sea.position.y = SEA_Y;
  const w = new THREE.Group().add(wreck); w.position.y = SEA_Y;
  oars.forEach((o, i) => { o.position.set(0.1, 0.5, i ? 0.22 : -0.22); boat.add(o); });
  out.add(sea, w);
  g.add(sky, out, wet, pirateDeck({ merchant: true }), boat);
  for (const [x, y, z, k, s] of [[-300, 52, -120, 190, 1], [-360, 96, -10, 230, 2], [-330, 40, 90, 170, 3], [-180, 70, -330, 200, 4], [40, 58, -400, 220, 5], [-70, 120, -360, 240, 1], [230, 60, -330, 200, 2], [400, 58, -60, 210, 3], [330, 66, 240, 220, 4], [60, 56, 410, 220, 5], [-200, 70, 340, 230, 1], [160, 130, 330, 240, 3]] as const) g.add(cloud([x, y, z], k, s));
  // davits: two bent iron arms that carry the boat outside the rail
  const iron = mat.iron(), arms = new THREE.Group(), falls = [-1.75, 1.75].map((q) => { const x = DAVIT.x + q, c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 1.5, -DECK_Z - 0.12), new THREE.Vector3(x, 2.7, -DECK_Z - 0.12), new THREE.Vector3(x, 3.3, -DECK_Z - 0.25), new THREE.Vector3(x, 3.5, -DECK_Z - 0.6), new THREE.Vector3(x, 3.42, DAVIT.z)]); arms.add(mesh(new THREE.TubeGeometry(c, 30, 0.045, 10), iron)); const r = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), toon({ color: "#d8bd86" })); r.userData.x = q; g.add(r); return r; });
  inkAll(arms, { px: 2.6, edges: false }); g.add(arms);
  const buoy = model("lifebuoy", { px: 3 }); g.add(put(buoy, [-8 + 0.24, 1.42, -0.98], PI / 2));
  // boat: where the dinghy is; null = in her davits
  g.userData.play = (t: number, s: Sea, o: { roll?: number; rain?: number; boat?: { x: number; z: number; ry: number } | null; lower?: number } = {}) => {
    const k = o.roll ?? 1, roll = k * (0.05 * Math.sin(t * 0.83) + 0.018 * Math.sin(t * 1.9 + 1)), pitch = k * 0.03 * Math.sin(t * 0.61 + 0.7);
    out.rotation.set(roll, 0, pitch); out.position.y = 0.25 * k * Math.sin(t * 0.83 + 0.9); out.updateMatrixWorld();
    sea.at(s, t); wet.at(o.rain ?? 0, t);
    float(w, afloat(s, t, WRECK[0], WRECK[2], WRECK_RY, 25, 5), WRECK[0], WRECK[2], WRECK_RY, 0.8, 0.36, 0.17); w.position.y += SEA_Y - 0.7;
    const low = o.lower ?? 0, hang: V3 = [DAVIT.x, DAVIT.y - low, DAVIT.z];
    if (o.boat) { const b = o.boat; float(boat, afloat(s, t, b.x, b.z, b.ry, 5, 1.7), b.x, b.z, b.ry); boat.position.y += SEA_Y - 0.2; boat.position.applyMatrix4(out.matrixWorld); }
    else { boat.rotation.set(0.05 * k * Math.sin(t * 1.5), 0, 0.012 * Math.sin(t * 1.1)); boat.position.set(hang[0], hang[1], hang[2] + 0.04 * k * Math.sin(t * 1.5)); }
    falls.forEach((r) => { const a = 3.4, b = hang[1] + 0.6; r.visible = !o.boat; r.position.set(DAVIT.x + r.userData.x, (a + b) / 2, DAVIT.z); r.scale.y = a - b; });
    g.updateMatrixWorld(true);
  };
  Object.assign(g.userData, { out, wreck: w, boat, sea, oars });
  void contact;
  return g;
};
