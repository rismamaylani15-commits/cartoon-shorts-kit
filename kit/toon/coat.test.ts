// Material Maker covers ground, sand, walls, concrete, roads, stone and wood, and nothing else: npm run test:coat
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
const early = toon({ color: "#4060a0", coat: "wood" });
for (const n of COATS) setCoat(n, map, [0.5, 0.25]);
assert.equal(early.uniforms.uMap.value, map);
assert.deepEqual(early.uniforms.uRep.value.toArray(), [2, 4]);

assert.equal(laid(toon({ color: "#ffffff", coat: "earth" })), 3, "a coat lies from three sides");
assert.equal(laid(toon({ coat: "wood", repeat: [1, 1] })), 2, "with repeat: by the UVs");
for (const m of [
  toon({ color: "#ffffff" }),
  metal("steel"),
  toon({ map: own }),
  toon({ glow: 1, coat: "wood" }),
  toon({ opacity: 0.5, coat: "wood" }),
])
  assert.equal(laid(m), 0, "a plain colour, metal, its own paint, light, see-through things: none");

// Material Maker covers only ground, sand, walls, concrete, asphalt, dirt roads, stone and wood: a new material must be one of these
const ONLY: Record<string, string> = {
  ground: "earth lawn fields",
  sand: "sand",
  wall: "wall plaster brick brick_hot",
  concrete: "concrete block painted_floor",
  asphalt: "asphalt",
  dirt_road: "dirt_road",
  stone: "flagstone cliff coal",
  wood: "wood deck hull_red hull_dark cabin_wall cabin_floor beam crate mast staves bark palm_bark",
};
assert.deepEqual(Object.keys(index).sort(), Object.values(ONLY).join(" ").split(" ").sort(), "public/mat holds only these kinds");

// the names that are easy to mix up
for (const [n, metallic, c] of [
  ["pole", 0, "wood"],
  ["pole_iron", 0, undefined],
  ["wood", 1, undefined],
  ["rock", 0, "earth"],
  ["pavement", 0, "concrete"],
  ["house_wall", 0, "wall"],
  ["pillow", 0, undefined],
  ["dough", 0, undefined],
  ["cardboard", 0, undefined],
  ["leaves", 0, undefined],
] as const)
  assert.equal(coatOf(n, metallic), c, n);

console.log(`coat: PASS (${COATS.length} coats)`);
