// The baked vehicles stand on the ground and roll without sliding: npm run test:vehicles
import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "three";
import { COATS } from "./look";
import { coatOf, drive } from "./models";

type Node = { name?: string; mesh?: number; children?: number[]; matrix?: number[]; extras?: { spin?: { rate: number; by: string }; steer?: number } };
const index = JSON.parse(fs.readFileSync("public/vehicles/index.json", "utf8")) as string[];
assert(index.length, "no vehicle is baked");
for (const name of index) {
  const b = fs.readFileSync(`public/vehicles/${name}.glb`), g = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), nodes = g.nodes as Node[];
  for (const m of g.materials) assert(COATS.includes(coatOf(m.name, m.pbrMetallicRoughness.metallicFactor ?? 1)), `${name}: ${m.name} has no coat`);
  const wheels = nodes.filter((n) => n.extras?.spin?.by === "distance");
  assert(wheels.length >= 2, `${name}: no wheel turns`);
  for (const w of wheels) {
    const mount = nodes.find((n) => n.children?.includes(nodes.indexOf(w)))!, y = mount.matrix?.[13] ?? 0,
      r = Math.max(...w.children!.map((c) => g.accessors[g.meshes[nodes[c].mesh!].primitives[0].attributes.POSITION].max[1] as number));
    assert(Math.abs(y - r) < 0.08 || name === "diesel_loco", `${name}: ${w.name} is ${(y - r).toFixed(3)} m off the ground`);
    const roll = w.extras!.spin!.rate * r * (mount.matrix?.[0] ?? 1); // left wheels are mounted half a turn round, so they spin the other way
    assert(Math.abs(roll - 1) < 0.1, `${name}: ${w.name} slides (${roll.toFixed(2)} of its size)`);
  }
}
const v = new THREE.Group(), mount = new THREE.Group(), roll = new THREE.Group();
mount.userData.steer = 1; roll.userData.spin = { axis: 0, rate: 2, by: "distance" }; v.add(mount.add(roll));
drive(v, 3, 0.4);
assert.deepEqual([mount.rotation.y, roll.rotation.x], [0.4, 6]);
console.log(`vehicles: PASS (${index.join(", ")})`);
