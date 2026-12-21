// Norton · PLACE D: the bridge across the bay (row 25: "built decades later"). A long suspension bridge far out: two towers,
// the deck on piers, the main cables as catenaries and vertical hangers; painted silver-grey, with small lights. Metres.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedMetal, flatPaint } from "../../kit/painted_wood";
import { BRIDGE, FAR_SHORE_Z } from "./layout";
import { hillGeo } from "./street";
import { worldMat } from "../../kit/light";

export const buildBridge = (): THREE.Group => {
  const A = new Builder(), steel = paintedMetal("#8a96a4", { rough: 0.5, metal: 0.2 }), dark = flatPaint("#4a5260"), conc = flatPaint("#9a968c");
  const { z, x: [x0, x1], deckY, towerY, towers } = BRIDGE;
  A.box(x1 - x0, 5, 24, steel, (x0 + x1) / 2, deckY, z, 0);   // deck (a truss: the dark band under it)
  A.box(x1 - x0, 6, 22, dark, (x0 + x1) / 2, deckY - 5, z, 0);
  for (let x = x0; x <= x1; x += 100) A.box(14, deckY - 7, 18, conc, x, (deckY - 7) / 2, z, 0);   // piers in the water
  for (const tx of towers) { for (const sz of [-1, 1]) A.box(9, towerY, 9, steel, tx, towerY / 2, z + sz * 11, 0);
    for (const y of [deckY + 25, deckY + 60, towerY - 8]) A.box(9, 8, 30, steel, tx, y, z, 0); }
  // main cables: a catenary between the towers and down to the anchorages at both ends; hangers every 20 m
  const cable = (sz: number) => { const pts: THREE.Vector3[] = [], span = towers[1] - towers[0], sag = (towerY - deckY) * 0.82;
    for (let x = x0; x <= x1; x += 8) { let y;
      if (x < towers[0]) y = deckY + 4 + (towerY - deckY - 4) * ((x - x0) / (towers[0] - x0)) ** 1.6;
      else if (x > towers[1]) y = deckY + 4 + (towerY - deckY - 4) * ((x1 - x) / (x1 - towers[1])) ** 1.6;
      else { const u = (x - towers[0]) / span - 0.5; y = towerY - sag * (1 - 4 * u * u); }
      pts.push(new THREE.Vector3(x, y, z + sz * 11)); }
    return pts; };
  const g = new THREE.Group();
  for (const sz of [-1, 1]) { const p = cable(sz); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 400, 1.6, 6), steel));
    for (const q of p) if (Math.round(q.x) % 24 === 0 && q.y > deckY + 6) A.box(0.6, q.y - deckY, 0.6, steel, q.x, (q.y + deckY) / 2, q.z, 0); }
  // the far shore: long low hills with a haze of houses
  const hill = worldMat("#7f9a7a"), town = worldMat("#c8bca8");
  for (const [x, w, h] of [[-600, 700, 90], [100, 900, 130], [900, 800, 100]] as const) A.put(hillGeo(w / 2, h, 120, x), hill, [x, -h * 0.2, FAR_SHORE_Z]);
  for (let i = 0; i < 40; i++) A.box(14, 10, 10, town, -700 + i * 42, 12 + (i % 5) * 4, FAR_SHORE_Z - 130, 0);
  g.add(A.done(false));
  return g;
};
