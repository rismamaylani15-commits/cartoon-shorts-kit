// Every surface of the toon look wears a Material Maker material: npm run test:coat
import assert from "node:assert";
import fs from "node:fs";
import * as THREE from "three";
import { COATS, metal, setCoat, toon } from "./look";
import { coatOf } from "./models";
import { hills, rock } from "./terrain";

const index = JSON.parse(fs.readFileSync("public/mat/index.json", "utf8")) as Record<string, { coat?: boolean }>,
  laid = (m: THREE.ShaderMaterial) => m.defines.COAT as number,
  map = new THREE.Texture(),
  own = Object.assign(new THREE.Texture(), { userData: {} });
map.userData.nor = new THREE.Texture();

assert.deepEqual(
  Object.keys(index)
    .filter((n) => index[n].coat)
    .sort(),
  [...COATS].sort(),
  "the coats of look.ts are the coats of public/mat",
);
for (const n of Object.keys(index)) for (const f of [n, n + "_n"]) assert(fs.existsSync(`public/mat/${f}.webp`), `public/mat/${f}.webp is missing`);

// a material made before the paints are loaded still gets its coat
const early = toon({ color: "#4060a0" });
for (const n of COATS) setCoat(n, map, [0.5, 0.25]);
assert.equal(early.uniforms.uMap.value, map);
assert.deepEqual(early.uniforms.uRep.value.toArray(), [2, 4]);

assert.equal(laid(toon({ color: "#ffffff" })), 3, "a plain colour: a coat from three sides");
assert.equal(laid(metal("steel")), 3, "metal too");
assert.equal(laid(toon({ coat: "wood", repeat: [1, 1] })), 2, "with repeat: by the UVs");
for (const m of [toon({ map: own }), toon({ glow: 1 }), toon({ coat: false }), toon({ opacity: 0.5 })])
  assert.equal(laid(m), 0, "its own paint, light, false, see-through things: none");

// the names that are easy to mix up
for (const [n, metallic, c] of [
  ["pole", 0, "wood"],
  ["pole_iron", 0, "metal"],
  ["band", 0, "paper"],
  ["band", 1, "metal"],
  ["pillow", 0, "cloth"],
  ["dough", 0, "food"],
  ["china", 0, "paint"],
  ["cardboard", 0, "paper"],
  ["washbowl", 0, "paint"],
  ["sack", 0, "burlap"],
  ["rock_dark", 0, "stone"],
  ["soil", 0, "earth"],
  ["tractor_red", 0, "worn"],
  ["valve_green", 1, "worn"],
] as const)
  assert.equal(coatOf(n, metallic), c, n);

// the defaults: what is made in Sculta shows its coat plainly, rock wears stone
for (const f of fs.readdirSync("tools/props").filter((q) => q.endsWith(".sculta")))
  for (const [, n] of fs.readFileSync(`tools/props/${f}`, "utf8").matchAll(/mat\("([a-z_0-9]+)"/g)) assert(COATS.includes(coatOf(n)), `${f}: ${n} has no coat`);
assert(fs.readFileSync("kit/toon/models.ts", "utf8").includes("coatK: 1.9"), "the Sculta models wear a plain coat");
const r = rock([0, 0, 0], [1, 1, 1], 2), same = rock([0, 0, 0], [1, 1, 1], 2);
assert.equal(laid(r.material as ReturnType<typeof toon>), 3, "a rock wears a Material Maker coat");
assert.deepEqual(r.geometry.attributes.position.array, same.geometry.attributes.position.array, "the same seed gives the same rock");
for (const n of ["desert", "cliff"]) assert(index[n] && !index[n].coat, `the ground needs the paint ${n}`);
const flat = hills({ at: [0, 0], flat: 10 });
assert.equal(flat(5, 5), 0, "people act on flat ground");

console.log(`coat: PASS (${COATS.length} coats)`);
