// Every surface of the toon look wears a Material Maker material: npm run test:coat
import assert from "node:assert";
import fs from "node:fs";
import * as THREE from "three";
import { COATS, metal, setCoat, toon } from "./look";
import { coatOf } from "./models";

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
] as const)
  assert.equal(coatOf(n, metallic), c, n);

console.log(`coat: PASS (${COATS.length} coats)`);
