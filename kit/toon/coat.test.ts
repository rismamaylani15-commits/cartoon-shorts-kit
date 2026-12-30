// tsl-textures covers ground, sand, walls, concrete, roads, stone and wood, and nothing else: npm run test:coat
import assert from "node:assert";
import fs from "node:fs";
import * as THREE from "three";
import { COATS, metal, setCoat, toon } from "./look";
import { coatOf, mat, shineOf } from "./models";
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

// tsl-textures covers only ground, sand, walls, concrete, asphalt, dirt roads, stone and wood: a new material must be one of these
const ONLY: Record<string, string> = {
  ground: "earth fields soil desert",
  sand: "sand",
  wall: "wall plaster brick brick_hot",
  concrete: "concrete cement block painted_floor",
  asphalt: "asphalt",
  dirt_road: "dirt_road",
  stone: "andesite marble castle stone flagstone cliff coal granite ballast",
  wood: "wood deck hull_red hull_dark cabin_wall cabin_floor beam crate mast staves bark palm_bark old_wood",
  sculta: "metal cloth paint glass leaf water smoke flame blade", // whatever else is made in Sculta
  by_name_only: "burlap train_paint train_steel roof_tiles", // asked for in one film: sandbags, and the train and station of shorts/batu_rel
};
assert.deepEqual(Object.keys(index).sort(), Object.values(ONLY).join(" ").split(" ").sort(), "public/mat holds only these kinds");

// the names that are easy to mix up
for (const [n, metallic, c] of [
  ["pole", 0, "wood"],
  ["pole_iron", 0, "metal"],
  ["wood", 1, "metal"],
  ["rock_dark", 0, "stone"],
  ["andesite_stone", 0, "andesite"],
  ["marble_white", 0, "marble"],
  ["pavement", 0, "cement"],
  ["house_wall", 0, "wall"],
  ["pillow", 0, "cloth"],
  ["dough", 0, "paint"],
  ["cardboard", 0, "paint"],
  ["leaves", 0, "leaf"],
  ["soil", 0, "earth"],
  ["burlap", 0, "burlap"],
  ["tractor_red", 0, "paint"],
  ["window_glass", 0, "glass"],
  ["leaf_green", 0, "leaf"],
  ["water", 0, "water"],
  ["valve_green", 1, "metal"],
] as const)
  assert.equal(coatOf(n, metallic), c, n);

// gold, silver and china shine; cloth of gold, silver paint and bare pottery do not
for (const [n, s] of [["gold", "metal"], ["coin_silver", "metal"], ["gold_deep", "metal"], ["china", "china"], ["china_blue", "china"], ["ceramic_white", "china"], ["glaze", "china"], ["cloth_gold", undefined], ["rug_gold_cloth", undefined], ["paint_silver", undefined], ["pottery", undefined], ["brass", undefined], ["golden_wheat", undefined], ["tile_teal", "china"], ["tile_navy", "china"], ["tile_roof", undefined], ["roof_tile", undefined], ["tile_dark", undefined]] as const) assert.equal(shineOf(n), s, n);
for (const m of [mat.gold(), mat.silver()]) assert(m.uniforms.uPolish.value === 1 && m.uniforms.uMetal.value === 1, "gold and silver are polished metal");
assert.equal(mat.iron().uniforms.uPolish.value, 0, "iron stays dull");

// the room of a king is modelled in Sculta, never taken from threejs-worldgen
for (const n of ["jam_istana", "throne", "column", "chandelier"]) assert(fs.existsSync(`tools/props/${n}.sculta`), `${n} is a Sculta model`);
assert(!/kit\/toon\/(city|metropolis)/.test(fs.readFileSync("shorts/jam_laut/sets.ts", "utf8")), "the king's hall of Jam Laut has no worldgen building in it");

// the defaults: what is made in Sculta shows its coat plainly, rock wears stone
assert(fs.readFileSync("kit/toon/models.ts", "utf8").includes("car ? 0.8 : 1.9"), "the Sculta models wear a plain coat");
const r = rock([0, 0, 0], [1, 1, 1], 2),
  same = rock([0, 0, 0], [1, 1, 1], 2);
assert.equal(laid(r.material as ReturnType<typeof toon>), 3, "a rock wears a tsl-textures coat");
assert.deepEqual(r.geometry.attributes.position.array, same.geometry.attributes.position.array, "the same seed gives the same rock");
for (const n of ["desert", "cliff"]) assert(index[n] && !index[n].coat, `the ground needs the paint ${n}`);
const flat = hills({ at: [0, 0], flat: 10 });
assert.equal(flat(5, 5), 0, "people act on flat ground");

console.log(`coat: PASS (${COATS.length} coats)`);
