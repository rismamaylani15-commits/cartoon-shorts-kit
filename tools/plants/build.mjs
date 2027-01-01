// The trees and bushes of the toon look, grown with ProcThreeTree (npm threejs-tree-gen, github.com/SamG-Coder/ProcThreeTree, MIT) in headless Chromium
// → public/plants/<name>.glb (node "wood", node "leaves" with a three-tone cut-out leaf picture) + index.json. kit/toon/plants.ts paints them.
//   node tools/plants/build.mjs [name ...]      env PLAYWRIGHT, CHROMIUM as in tools/trees
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");

/** lod = the share of the triangles kept, far = the same for the light copy <name>_far that fills hills and hedges; height in metres (a set may ask for any other); grow = bigger leaves: near, far */
const PLANTS = [
  { name: "palm", species: "Coconut Palm", seed: 7, height: 8, lod: 0.25, far: 0.06 },
  { name: "fig", species: "Moreton Bay Fig", seed: 5, height: 14, lod: 0.05, far: 0.004, grow: [1.15, 2] },
  { name: "mango", species: "Mango", seed: 11, height: 11, lod: 0.05, far: 0.004, grow: [1.5, 2.6] },
  { name: "banana", species: "Banana", seed: 6, height: 4, lod: 0.3, far: 0.1 },
  { name: "fern", species: "Western Sword Fern", seed: 3, height: 0.9, lod: 0.6 },
  { name: "monstera", species: "Monstera", seed: 4, height: 1.4, lod: 0.3 },
  { name: "oak", species: "English Oak", seed: 21, height: 11, lod: 0.05, far: 0.004, grow: [1.7, 3] },
  { name: "maple", species: "Field Maple", seed: 9, height: 8, lod: 0.06, far: 0.004, grow: [1.6, 3] },
  { name: "hawthorn", species: "Common Hawthorn", seed: 2, height: 3, lod: 0.08, far: 0.006, grow: [1.2, 2.2] },
  { name: "apple", species: "European Crab Apple", seed: 4, height: 4, lod: 0.1, far: 0.008, grow: [1.1, 2.4] },
  { name: "spruce", species: "Blue Spruce", seed: 5, height: 12, lod: 0.05, far: 0.01, grow: [1.2, 1.5] },
  { name: "hazel", species: "Common Hazel", seed: 8, height: 2.6, lod: 0.1, far: 0.012, grow: [1, 1.3] },
  { name: "sugarcane", species: "Sugarcane", seed: 3, height: 3.1, lod: 0.5, far: 0.02 },
  { name: "gum", species: "River Red Gum", seed: 4, height: 9, lod: 0.06, far: 0.004, grow: [1.5, 2.8] },
  { name: "beringin", species: "Indian Banyan", seed: 3412, height: 14, lod: 0.06, far: 0.0012, grow: [1.4, 4.2] },
  { name: "bamboo", species: "Giant Bamboo", seed: 5, height: 11, lod: 0.03, grow: [2.2, 1] },
  // the flat crown of the desert acacia, on a thin crooked stem
  { name: "acacia", species: "Flat-top Acacia", seed: 33, height: 3.6, lod: 0.2, grow: [1.25, 1], opts: { radius: 0.36, bend: 2.3, start: 0.5, branches: 8, spread: 0.6 } },
  // a young banyan as it is planted: one thin stem, a few big leaves (opts = the settings of the species that differ)
  { name: "bibit", species: "Fiddle-leaf Fig", seed: 3, height: 1, lod: 0.2, far: 0.004, grow: [1.5, 6], opts: { radius: 0.011, flare: 0.1, branches: 10, forks: 0, start: 0.2, spread: 0.18, lift: 0.9, leafSize: 0.24, density: 1.4 } },
].flatMap(({ far, grow = [1, 1], ...p }) => [{ ...p, grow: grow[0] }, ...(far ? [{ ...p, name: p.name + "_far", lod: far, grow: grow[1] }] : [])])
  // crops with their real leaves and flowers (tris = how many triangles of each are kept)
  .concat([{ name: "potato", species: "Potato", seed: 5, height: 0.62, tris: { leaves: 3600, flowers: 900 } }, { name: "potato_far", species: "Potato", seed: 5, height: 0.62, tris: { leaves: 420, flowers: 90 } },
    { name: "rice", species: "Rice", seed: 4, height: 0.8, tris: { leaves: 900, flowers: 300 } }, { name: "rice_far", species: "Rice", seed: 4, height: 0.8, tris: { leaves: 110, flowers: 40 } }]);
const want = process.argv.slice(2), list = PLANTS.filter((p) => !want.length || want.includes(p.name.replace("_far", ""))), OUT = new URL("../../public/plants/", import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const js = (await build({ entryPoints: [new URL("page.mjs", import.meta.url).pathname], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const todo = [...list];
const work = async () => {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page:", e.message));
  await page.setContent("<html><body></body></html>");
  await page.addScriptTag({ content: js });
  for (let p; (p = todo.shift()); ) {
    const [r] = await page.evaluate((q) => window.buildPlants([q]), p), buf = Buffer.from(r.b64, "base64");
    fs.writeFileSync(new URL(`${p.name}.glb`, OUT), buf);
    console.log(`${p.name}: ${p.species}, ${r.tris} triangles, ${(buf.length / 1e6).toFixed(2)} MB`);
  }
};
await Promise.all([work(), work(), work()]);
await browser.close();
fs.writeFileSync(new URL("index.json", OUT), JSON.stringify(PLANTS.map((p) => p.name)) + "\n");
