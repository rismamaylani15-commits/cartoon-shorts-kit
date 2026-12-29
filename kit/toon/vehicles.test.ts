// The baked vehicles stand on the ground and roll without sliding: npm run test:vehicles
import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "three";
import { drive } from "./models";

type Node = { name?: string; mesh?: number; children?: number[]; matrix?: number[]; extras?: { spin?: { rate: number; by: string }; steer?: number } };
const index = JSON.parse(fs.readFileSync("public/vehicles/index.json", "utf8")) as string[];
assert(index.length, "no vehicle is baked");
const SHIPS = new Set(["warship", "fishing_boat", "tugboat", "speedboat", "barge", "steamer", "gunboat", "mail_ship", "perahu", "sloop", "royal_warship", "royal_warship_old", "royal_warship_wreck", "royal_warship_cut"]);
for (const name of index) {
  const b = fs.readFileSync(`public/vehicles/${name}.glb`), g = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), nodes = g.nodes as Node[];
  if (name === "helicopter") { assert.equal(nodes.filter((n) => n.extras?.spin?.by === "time").length, 2, "a helicopter has two rotors that turn"); continue; }
  if (SHIPS.has(name)) { // floats: part of the hull under the water line, most of it over it
    const box = (k: "min" | "max") => (g.meshes as { primitives: { attributes: { POSITION: number } }[] }[]).map((m) => g.accessors[m.primitives[0].attributes.POSITION][k][1] as number);
    const low = Math.min(...box("min")), high = Math.max(...box("max"));
    assert(low < -0.15 && high > -low, `${name}: does not float (${low.toFixed(2)} to ${high.toFixed(2)} m)`);
    continue;
  }
  if (name === "jetliner") continue; // it is only seen in flight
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
assert(fs.readFileSync("kit/toon/models.ts", "utf8").includes("car ? 0.8 : 1.9"), "vehicles wear a thin tsl-textures coat");
const v = new THREE.Group(), mount = new THREE.Group(), roll = new THREE.Group();
mount.userData.steer = 1; roll.userData.spin = { axis: 0, rate: 2, by: "distance" }; v.add(mount.add(roll));
drive(v, 3, 0.4);
assert.deepEqual([mount.rotation.y, roll.rotation.x], [0.4, 6]);
roll.userData.spin = { axis: 1, rate: 5, by: "time" }; drive(v, 3, 0, 2); assert.equal(roll.rotation.y, 10, "a rotor turns with the seconds");
console.log(`vehicles: PASS (${index.join(", ")})`);
