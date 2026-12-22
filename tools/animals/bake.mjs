// Bakes the animals of a short with procedural-animals (github.com/rismamaylani15-commits/threejs-procedural-animals, MIT) into
// .animal files the film loads instantly. Unlike the library's own bake CLI it passes variant and overrides (a water buffalo is a
// cow: black Angus coat, greyed, with wide swept horns).
//   node tools/animals/bake.mjs            → public/toraja/kerbau-<seed>.animal
import fs from "node:fs";
import { buildAnimalData, loadSpecies, writeBake, readBake } from "procedural-animals";

/** kerbau (water buffalo): a slate-grey Angus cow with long crescent horns sweeping out and back */
const KERBAU = (sex) => ({ variant: "angus", sex, quality: "medium", worker: false,
  overrides: { coat: "angus", coatLightness: 0.22, horns: { style: "wide", len: sex === "male" ? 0.5 : 0.58, r: sex === "male" ? 0.06 : 0.048, a0: 2, a1: 62, curlPow: 1.45 } } });
const OUT = "public/toraja"; fs.mkdirSync(OUT, { recursive: true });
const cow = await loadSpecies("cow");
for (const [seed, sex] of [[1, "male"], [2, "female"], [3, "female"]]) {
  const data = await buildAnimalData(cow, { seed, ...KERBAU(sex) });
  const buf = writeBake(data), file = `${OUT}/kerbau-${seed}.animal`;
  fs.writeFileSync(file, new Uint8Array(buf));
  readBake(buf);   // throws if the file does not read back
  console.log(`${file}: ${(buf.byteLength / 1e6).toFixed(2)} MB, ${sex}`);
}
