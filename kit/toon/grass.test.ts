// The grass: npm run test:grass   thick near the people, thinner far out, off the paths, the same every time, and still fitting the toon shader
import assert from "node:assert/strict";
import * as THREE from "three";
import { GRASS, blade, blooms, grass, groundGrid, lawn, meadow, type GrassName } from "./grass";

const at = [4, -3] as [number, number],
  roots = (m: THREE.Mesh) => m.geometry.attributes.aO.array as Float32Array;
assert(blade().p.length === 30 && Math.max(...blade().id) === 9, "a blade has ten points");
for (const n of Object.keys(GRASS) as GrassName[]) {
  const o = { preset: n, at, r: 16, bare: (x: number) => Math.abs(x - 4) < 1, height: (x: number) => 0.1 * x },
    m = meadow(o),
    R = roots(m),
    P = m.geometry.attributes.aP.array;
  assert(R.length < 4 * 200e3, `${n}: ${R.length / 4} blades`);
  assert.deepEqual(R, roots(meadow(o)), `${n}: another grass the second time`);
  const per = [0, 0];
  for (let i = 0; i < R.length; i += 4) {
    assert(Math.abs(R[i] - 4) > 0.999, `${n}: grass on the path`);
    assert(Math.abs(R[i + 1] - 0.1 * R[i] + 0.01) < 1e-4, `${n}: not on the ground`);
    assert(P[i] > 0 && P[i] < GRASS[n].h * 1.5, `${n}: a blade of ${P[i]} m`);
    const d = Math.hypot(R[i] - at[0], R[i + 2] - at[1]);
    if (d < 4) per[0]++;
    else if (d > 10 && d < 14) per[1]++;
  }
  assert(per[0] / 16 > (1.5 * per[1]) / 96, `${n}: as thick far out as near the people`);
}
assert(roots(grass(10, 1, () => ({ p: [0, 0, 0], h: 0.3 }), "autumnHaze")).length === 360, "nine blades a tuft");
{ const p = groundGrid(100, 10, (x) => x / 10).attributes.position, X = Array.from({ length: p.count }, (_, i) => p.getX(i)); // no camera sees the ground stop
  assert(Math.max(...X) >= 1300 && Math.min(...X) <= -1300 && Math.abs(p.getY(10) - 5) < 1e-6 && X.filter((x) => Math.abs(x) <= 40).length === 99, "the rim goes out to the horizon at its own height, the rest stays"); }
assert(lawn({ r: 4 }).children.length === 3, "ground, blades, flowers"); // throws when the toon shader no longer fits
const beds = blooms({ at, r: 16, bare: (x) => Math.abs(x - 4) < 1 }).children as THREE.Mesh[];
assert(beds.length === 2, "daisies and spikes");
for (const m of beds) {
  const R = roots(m);
  assert(R.length > 40 && R.length < 4 * 3000, `${R.length / 4} flowers`);
  for (let i = 0; i < R.length; i += 4) assert(Math.abs(R[i] - 4) > 0.999, "a flower on the path");
}
console.log("grass: PASS");
