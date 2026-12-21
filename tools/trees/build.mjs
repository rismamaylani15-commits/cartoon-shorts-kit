// Builds the Norton trees and shrubs with ProcThreeTree (github.com/SamG-Coder/ProcThreeTree, MIT) in headless Chromium and writes
// GLB files the scene loads with GLTFLoader (same three r187 as the kit).
//   node tools/trees/build.mjs [name,name]      → ../../public/trees/<name>.glb + index.json
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? "playwright");

/** the plants of the set: San Francisco waterfront, 1850s-1880 (coastal trees and scrub); lod = share of the full triangle count */
const PLANTS = [
  { name: "cypress", species: "Monterey Cypress", seed: 7, height: 9, lod: 0.1 },
  { name: "oak", species: "Coast Live Oak", fallback: "Holm Oak", seed: 21, height: 7, lod: 0.1 },
  { name: "coyote_brush", species: "Coyote Brush", seed: 3, height: 1.4, lod: 0.25 },
  { name: "elderberry", species: "Red Elderberry", seed: 5, height: 2.2, lod: 0.2 },
];
const want = (process.argv[2] ?? "").split(",").filter(Boolean), list = PLANTS.filter((p) => !want.length || want.includes(p.name));
const OUT = new URL("../../public/trees/", import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const js = (await build({ entryPoints: [new URL("page.mjs", import.meta.url).pathname], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage(); page.on("pageerror", (e) => console.error("page:", e.message));
await page.setContent("<html><body></body></html>"); await page.addScriptTag({ content: js });
const res = await page.evaluate((p) => window.buildPlants(p), list);
await browser.close();
const index = fs.existsSync(new URL("index.json", OUT)) ? JSON.parse(fs.readFileSync(new URL("index.json", OUT))) : {};
for (const r of res) {
  if (r.error) { console.log(`skip ${r.name}: ${r.error}`); continue; }
  const buf = Buffer.from(r.b64, "base64"); fs.writeFileSync(new URL(`${r.name}.glb`, OUT), buf);
  index[r.name] = { species: r.species, tris: r.tris, file: `trees/${r.name}.glb` };
  console.log(`${r.name}: ${r.species}, ${r.tris} triangles, ${(buf.length / 1e6).toFixed(2)} MB`);
}
fs.writeFileSync(new URL("index.json", OUT), JSON.stringify(index, null, 1));
