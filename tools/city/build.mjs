// The towns of the toon look, from threejs-worldgen (package threejs-city, github.com/AskAlice/threejs-worldgen, Apache-2.0) → public/city/<name>.glb + index.json.
// It plans the streets, lots and buildings; here its walls, roofs and roads get names the kit paints by (kit/toon/city.ts), and what its shader only draws
// (windows, doors, shop fronts, road markings) becomes real geometry that takes ink and shadow.
//   node tools/city/build.mjs [name ...]      no names = all
// The main street runs through the origin along X, the road surface is y = 0, metres.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

/** near: metres around the origin with every detail; far: from there on plain buildings with plain windows (the skyline), nothing beyond. roofs: true = the plain buildings keep their real roofs (otherwise flat caps) */
const TOWNS = {
  /** paved: a town of 300 years ago (shorts/koin): flat stone streets without a kerb, houses of plaster, brick and stone, no shop fronts, markings, lamps or air conditioners */
  old_town: { size: "town", seed: 1, near: 60, far: 170, paved: true },
  /** a mountain town on the floor of a valley: timber houses under steep roofs, only `band` metres to each side of the main street, nothing within `free` metres of the origin */
  alpine: { size: "city", seed: 1, near: 60, far: 170, alpine: true, band: 33, free: 14.5 },
  village: { size: "village", seed: 2, near: 90, far: 260 },
  town: { size: "town", seed: 1, near: 90, far: 330 },
  city: { size: "city", seed: 1, near: 80, far: 380 },
  /** not a town: fourteen of the city's buildings, each on its own with its front on z = 0, in two versions (full and plain), for the instanced city of kit/toon/metropolis.ts */
  metropolis: { size: "city", seed: 1, near: 0, far: 1e9, roofs: true, blocks: true },
  // an old European town (1650): narrow plastered houses wall to wall, steep tiled roofs, no shops, towers or parks. A backdrop: plain windows everywhere
  oldtown: { size: "town", seed: 3, near: 46, far: 135, roofs: true, options: {
    sizes: { town: { maxFloors: 3, mainStreet: 0, districts: { downtown: 0, farmland: 1, industrial: 0, park: 0 }, landmarks: { church: 2, townHall: 0, waterTower: 0 } } }, buildings: { houseFloors: 3, sideGap: 0, floorHeight: { house: 2.7 }, houseWidth: [7.5, 10], houseDepth: [9, 13], chimneys: 0.9 }, districts: { styles: { residential: { blockSize: 62, lotArea: 190, lotWidth: 8.5, setback: 0.4, coverage: 0.97, floors: [2, 3] } } },
    architectures: { temperate: { houseMaterials: { plaster: 9, stone: 1, brick: 0, wood: 0 }, houseRoofs: { gable: 8, hip: 2, skillion: 0 }, roofMaterials: { tile: 7, slate: 1, shingle: 1 }, pitch: [1.5, 2.0], wings: 0.15, balconies: 0, airConditioners: 0 } },
  } },
  // the old town of a king (1700): cobbled streets, half-timbered houses with shutters wall to wall round every block, most with their gable to the street, churches, and a paved market square at the origin.
  // No asphalt, no markings, no lamps, no signs. terrace: width and depth of a house, its storeys; cut: x, z, radius of places without a house (a house front on the square for a film's own shop, the king's road north out of the square, the hill of his castle)
  royaltown: { size: "town", seed: 3, near: 64, far: 190, roofs: true, old: true, square: true, cut: [[-1.8, -35.4, 4.6], [9, -36, 6], [14.5, -37, 6], [15, -50, 11], [19, -66, 12], [23, -82, 13], [33, -140, 58]], terrace: { width: [5.4, 8.2], depth: [9, 11.5], floors: [2, 4] }, options: {
    sizes: { town: { maxFloors: 3, mainStreet: 0, surfaces: { primary: "cobblestone", secondary: "cobblestone", minor: "cobblestone" }, districts: { downtown: 0, farmland: 1, industrial: 0, park: 0 }, landmarks: { church: 4, townHall: 0, waterTower: 0 }, roads: { primary: { width: 6.5, sidewalk: 1.2 }, secondary: { width: 5.5, sidewalk: 1 }, minor: { width: 5, sidewalk: 0.8 } } } },
    buildings: { floorHeight: { house: 2.8 } }, architectures: { temperate: { houseMaterials: { plaster: 1 }, houseRoofs: { gable: 1 }, roofMaterials: { tile: 1 }, overhang: 0.3, wings: 0, balconies: 0, airConditioners: 0 } },
  } },
  // the countryside of old Europe (1780): a dense hamlet with its church on dirt lanes, stone and half-timbered houses with shutters under thatch and tiles, garden walls, hedges, hay, wells, and the patchwork of fields of a worldgen farm round it.
  // No asphalt, no lamps, no signs. crops: seed and radius of the farm whose fields are laid out here; origin: x, z and turn (degrees) of the place that becomes the origin, the lane runs from there along -Z to the church;
  // green: half width and depth of the empty village green there; open: x, z, radius of a meadow without field or tree, room for a film's own plot
  countryside: { size: "hamlet", seed: 11, near: 105, far: 260, roofs: true, rural: true, crops: { seed: 7, radius: 230 }, origin: [-56.5, 68.3, -20.5], green: [22.5, 15.5], open: [-130, -14, 48], options: {
    sizes: { hamlet: { radius: [120, 130], arms: 3, surfaces: { primary: "dirt", secondary: "dirt", minor: "dirt" }, landmarks: { church: 1, townHall: 0, waterTower: 0 }, districts: { downtown: 0, farmland: 0.95, industrial: 0, park: 0 }, roads: { primary: { width: 7, branchSpacing: 34, branchChance: 1 }, secondary: { width: 5.5, branchSpacing: 40, branchChance: 1 } }, styles: { residential: { blockSize: 0, lotArea: 250, lotWidth: 11, setback: 2.6, coverage: 1, floors: [1, 2] } } } },
    roadside: { junctionClearance: 4, margin: 0.6 },
    buildings: { sideGap: 0.6, floorHeight: { house: 2.8 }, houseWidth: [8, 11], houseDepth: [6.5, 8.5], chimneys: 1 },
    architectures: { temperate: { houseMaterials: { plaster: 5, stone: 5, brick: 0, wood: 0.6 }, houseRoofs: { gable: 8, hip: 3, skillion: 0 }, roofMaterials: { thatch: 7, tile: 3, slate: 0, shingle: 0 }, pitch: [1.05, 1.4], overhang: 0.6, wings: 0.25, balconies: 0, airConditioners: 0 } },
  } },
  // a village of Java (1990s): low houses of boards under wide tiled roofs with a hip or a gable, on dirt lanes, bamboo fences and hedges, wells, wet rice fields all round. back: nothing is built farther back than this z, room for a hill of the film. No asphalt, no chimneys, no lamps, no signs
  kampung: { size: "hamlet", seed: 11, near: 64, far: 190, roofs: true, rural: true, java: true, stilts: 1.75, crops: { seed: 7, radius: 190 }, origin: [-51.1, 15.9, -20.5], green: [12.5, 11], back: -72, options: {
    sizes: { hamlet: { radius: [100, 110], arms: 3, surfaces: { primary: "dirt", secondary: "dirt", minor: "dirt" }, landmarks: { church: 0, townHall: 0, waterTower: 0 }, districts: { downtown: 0, farmland: 0.95, industrial: 0, park: 0 }, roads: { primary: { width: 5.5, branchSpacing: 34, branchChance: 1 }, secondary: { width: 4.5, branchSpacing: 40, branchChance: 1 } }, styles: { residential: { blockSize: 0, lotArea: 250, lotWidth: 11.5, setback: 5, coverage: 1, floors: [1, 1] } } } },
    terrain: { roadOffset: 0.05 },
    roadside: { junctionClearance: 4, margin: 0.6 },
    buildings: { sideGap: 1.2, floorHeight: { house: 3 }, houseWidth: [8.5, 11.5], houseDepth: [7.5, 9.5], chimneys: 0 },
    architectures: { temperate: { houseMaterials: { wood: 1, plaster: 0, stone: 0, brick: 0 }, houseRoofs: { gable: 5, hip: 6, skillion: 0 }, roofMaterials: { tile: 1, thatch: 0, slate: 0, shingle: 0 }, pitch: [0.72, 0.95], overhang: 1.1, wings: 0.3, balconies: 0, airConditioners: 0 } },
  } },
};
const COMMIT = "625146f", ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), SRC = path.join(ROOT, "out/worldgen_city"), OUT = path.join(ROOT, "public/city");
const git = (...a) => execFileSync("git", ["-C", SRC, ...a], { stdio: ["ignore", "pipe", "inherit"] }), src = (p) => path.join(SRC, "packages", p, "src");
if (!fs.existsSync(path.join(src("city"), "plan.ts"))) {
  fs.mkdirSync(path.dirname(SRC), { recursive: true });
  execFileSync("git", ["clone", "-q", "--filter=blob:none", "--no-checkout", "https://github.com/AskAlice/threejs-worldgen.git", SRC], { stdio: "inherit" });
  git("sparse-checkout", "set", ...["city", "biomes", "heightfield", "props", "sky", "weathering", "particles"].map((p) => `packages/${p}/src`));
  git("checkout", "-q", COMMIT);
}
await build({
  stdin: { contents: ["plan", "options", "buildings", "building-mesh", "road-mesh", "roads", "architecture", "data"].map((f) => `export * from ${JSON.stringify(path.join(src("city"), f + ".ts"))};`).concat(["catalog", "geometry", "placement"].map((f) => `export { ${{ catalog: "buildProp", geometry: "shapeData", placement: "decorateRoads" }[f]} } from ${JSON.stringify(path.join(src("props"), f + ".ts"))};`)).join("\n"), resolveDir: ROOT, loader: "ts" },
  outfile: path.join(ROOT, "out/worldgen_city.mjs"), bundle: true, format: "esm", platform: "node", logLevel: "error", external: ["three"],
  alias: { ...Object.fromEntries(["biomes", "heightfield", "props", "sky", "weathering", "particles"].map((p) => [`threejs-${p}`, path.join(src(p), "index.ts")])), "three/webgpu": "three" },
  plugins: [{ name: "no-h3", setup: (b) => { b.onResolve({ filter: /^h3-js$/ }, () => ({ path: "h3", namespace: "none" })); b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "module.exports = {}" })); } }], // its hex map of whole planets is not used
});
const C = await import(pathToFileURL(path.join(ROOT, "out/worldgen_city.mjs")));
globalThis.FileReader ??= class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend(); }); } };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), WHITE = [1, 1, 1];
/** clear cartoon colours. Paints with a colour of their own (brick, siding) only get a light tint */
const WALLS = {
  plaster: ["wall", ["#f4e3bd", "#f2c9a0", "#e9a98f", "#a9cfc4", "#b7cfe2", "#f3d47e", "#efe9dc", "#d9b8c0"]], adobe: ["wall", ["#dcae7e", "#e6bd90", "#cf9a6c"]],
  brick: ["brick", ["#ffffff", "#ffe2d2", "#e6c9c0", "#ffd9b8", "#d8b4a8"]], wood: ["cabin_wall", ["#ffffff", "#ffe9d0", "#d9d4e0", "#c9dfe0", "#f0d0c0"]],
  stone: ["stone", ["#c9bfae", "#b5ab9f", "#d6cab2", "#bfb7ad"]], concrete: ["concrete_wall", ["#c4beb4", "#d2cabd", "#b0b3b8", "#cdb9a4"]],
  glass: ["panel", ["#7fa3bd", "#6f98a6", "#90a9c4", "#5f86a0"]], metal: ["panel", ["#a9b4b8", "#8aa0a8", "#c0b49e", "#b06a52"]],
};
const ROOFS = { tile: ["#c8603c", "#b5523a", "#d6783f", "#a8482f"], slate: ["#5f6676", "#6b7080", "#535a6c"], shingle: ["#7a5a4c", "#8a6a54", "#666270"], metal: ["#8fa2a8", "#a8463a", "#4f7560", "#5c6c80"], thatch: ["#c9a660", "#bb964f"], concrete: ["#97918a", "#8a8a8c", "#a49b8e"] };
const PART = { 1: ["cement", "#b8b0a4"], 2: ["glass", "#8fb4c8"], 3: ["brick", "#ffffff"], 4: ["panel", "#a9b2b6"], 5: ["wood", "#a9774a"], 6: ["trim", "#4a4c58"], 7: ["concrete", "#ffffff"] };
const ROAD = { 0: ["asphalt", "flagstone", "dirt_road", "dirt_road"], 1: ["concrete"], 2: ["kerb"], 3: ["cement"] };
/** width of a bay and its window: width, height, sill */
const BAY = { tower: [1.6, 1.42, 2.3, 0.5], block: [3.1, 1.35, 1.65, 0.9], house: [3.4, 1.05, 1.35, 0.95], shed: [7, 4.5, 1.1, 4.6] };
/** the crops of the countryside: height of the stand, width of a row, how deep the furrows between them are, the tones */
const CROPS = { wheat: [0.62, 1.5, 0.16, ["#e6bc52", "#dcae44", "#edc967"]], fallow: [0.05, 1.1, 0.17, ["#a9744c", "#b5825a", "#9c6a48"]], pasture: [0.03, 0, 0, ["#8fbf4f", "#9ccb5a"]], rice: [0.42, 0.75, 0.2, ["#7dbb3c", "#93c94a", "#a9d158"]], mud: [0.02, 1.1, 0.07, ["#8a6a4c", "#7b6250"]] };
const DOORS = ["#a5392e", "#2f6a5c", "#34567f", "#7a4a2c", "#c98a2b"], AWNINGS = ["#cf4438", "#2f7f73", "#e0a32a", "#3f6fa8", "#7d3f62"];
const TILE = 60; // the mesh is cut in squares, so what lies behind the camera is not drawn

const rand = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (l, r) => l[Math.floor(r * l.length) % l.length];
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TOWNS)) {
  const T = TOWNS[name], OLD = T?.rural || T?.old;
  if (!T) throw new Error(`no town "${name}", there are: ${Object.keys(TOWNS).join(", ")}`);
  const o = C.resolveCityOptions({ size: T.size, seed: T.seed, architecture: "temperate", ...T.options });
  if (T.paved) o.roadLook.kerbHeight = 0; // people walk all over the street
  if (T.paved) o.architectures.temperate = { ...o.architectures.temperate, houseMaterials: { plaster: 6, brick: 2, stone: 2 }, blockMaterials: { plaster: 6, brick: 1 }, houseRoofs: { gable: 1 }, roofMaterials: { tile: 5, slate: 2 }, pitch: [0.85, 1.2], balconies: 0, airConditioners: 0 };
  if (T.alpine) o.architectures.temperate = { ...o.architectures.temperate, houseMaterials: { wood: 6, plaster: 4 }, blockMaterials: { wood: 3, plaster: 3 }, houseRoofs: { gable: 1 }, roofMaterials: { slate: 4, tile: 3 }, pitch: [0.9, 1.25], balconies: 0, airConditioners: 0 };
  const plan = C.runToEnd(C.planCity(() => ({ height: 0, waterLevel: NaN }), o, null)), G = plan.graph;
  if (T.paved || T.alpine) for (const b of plan.buildings) b.shops = false;
  const RISE = o.terrain.roadOffset; // the road lies this much over the ground: it becomes y = 0

  // the main street: a crossing-free stretch of a big road with the most buildings close to it; it becomes the X axis
  const mids = G.edges.map((e) => { const [a, b] = [G.nodes[e.a], G.nodes[e.b]], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; return { e, x, z, a, b, L: Math.hypot(a.x - b.x, a.z - b.z) }; });
  const score = (m) => T.alpine ? plan.buildings.filter((b) => { const c = Math.atan2(m.b.z - m.a.z, m.b.x - m.a.x), x = b.center[0] - m.x, z = b.center[1] - m.z; return b.style === "house" && Math.abs(x * Math.cos(c) + z * Math.sin(c)) < 120 && Math.abs(z * Math.cos(c) - x * Math.sin(c)) < T.band; }).length : (m.e.type === "minor" ? 0.4 : 1) * Math.min(m.L, 60) * plan.buildings.reduce((s, b) => s + (Math.hypot(b.center[0] - m.x, b.center[1] - m.z) < 45 ? (b.shops ? 3 : 1) : 0), 0.01);
  const M = mids.reduce((p, m) => (score(m) > score(p) ? m : p)), sq = T.square && plan.blocks.map((k) => ({ k, c: k.polygon.reduce((s, q) => [s[0] + q[0] / k.polygon.length, s[1] + q[1] / k.polygon.length], [0, 0]) })).filter(({ k }) => k.area > 1000 && k.area < 3200).reduce((p, q) => (Math.hypot(q.c[0] - M.x, q.c[1] - M.z) < Math.hypot(p.c[0] - M.x, p.c[1] - M.z) ? q : p)), a0 = Math.atan2(M.b.z - M.a.z, M.b.x - M.a.x), spin = (x, z) => [x * Math.cos(a0) + z * Math.sin(a0), z * Math.cos(a0) - x * Math.sin(a0), 0], [OX, OZ, OA] = T.origin ?? (sq ? spin(sq.c[0] - M.x, sq.c[1] - M.z) : [0, 0, 0]), ang = Math.atan2(M.b.z - M.a.z, M.b.x - M.a.x) - (OA * Math.PI) / 180, cs = Math.cos(ang), sn = Math.sin(ang);
  const turn = (x, z) => [x * cs + z * sn, -x * sn + z * cs], cO = Math.cos((OA * Math.PI) / 180), sO = Math.sin((OA * Math.PI) / 180), off = [OX * cO - OZ * sO, OX * sO + OZ * cO], at = (x, z) => { const q = turn(x - M.x, z - M.z); return [q[0] - off[0], q[1] - off[1]]; };
  const onGreen = (x, z, m = 1) => !!T.green && Math.hypot(x / T.green[0], (z + 1.5) / T.green[1]) < m;
  if (T.green) plan.buildings = plan.buildings.filter((b) => !b.parts.some((p) => p.tiers[0].polygon.some((q) => onGreen(...at(...q)))));

  if (T.terrace) { // houses wall to wall round every block, in place of the generator's own (its churches stay)
    const churches = plan.buildings.filter((b) => b.use === "church"), taken = churches.flatMap((b) => b.parts.map((p) => p.tiers[0].polygon)), { width, depth, floors } = T.terrace;
    const span = ([a, b], r) => a + (b - a) * r, hit = (P, Q) => ![P, Q].some((A) => A.some((a, i) => { const b = A[(i + 1) % A.length], n = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...n) || 1, on = (V) => V.map((v) => (v[0] * n[0] + v[1] * n[1]) / l), [p, q] = [on(P), on(Q)]; return Math.max(...p) < Math.min(...q) + 0.06 || Math.max(...q) < Math.min(...p) + 0.06; }));
    const list = plan.blocks.flatMap((k) => (k === sq?.k ? [] : k.polygon.flatMap((a, e) => {
      const b = k.polygon[(e + 1) % k.polygon.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], out = [];
      for (let s = 0, i = 0; s < L - width[0] * 0.8; i++) {
        const r = (j) => rand(k.id * 7.3 + e * 1.7 + i * 0.31, j), left = L - s, w = left < width[1] * 1.3 ? Math.min(left, width[1]) : span(width, r(1)), d = span(depth, r(2)), mid = s + w / 2; s += w;
        const c = [a[0] + u[0] * mid + (n[0] * d) / 2, a[1] + u[1] * mid + (n[1] * d) / 2], corner = (x, y) => [c[0] + (u[0] * w * x + n[0] * d * y) / 2, c[1] + (u[1] * w * x + n[1] * d * y) / 2], foot = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
        if (taken.some((Q) => hit(foot, Q))) continue;
        taken.push(foot);
        const gabled = r(3) < 0.78, fl = Math.round(span(floors, r(4) ** 1.4)), top = fl * o.buildings.floorHeight.house, rect = gabled ? { center: c, axis: n, halfLength: d / 2, halfWidth: w / 2 } : { center: c, axis: u, halfLength: w / 2, halfWidth: d / 2 }, pitch = gabled ? 1.45 + 0.5 * r(5) : 0.85 + 0.25 * r(5), hf = rect.halfWidth;
        const h = C.assembleBuilding({ id: -1, district: "residential", polygon: foot, front: 0 }, null, "house", [{ tiers: [{ polygon: foot, top }], rect, roof: "gable", roofHeight: hf * pitch }], { material: r(6) < 0.96 ? "plaster" : "stone", roofMaterial: r(7) < 0.88 ? "tile" : "slate", floors: fl, floorHeight: o.buildings.floorHeight.house }, r(8));
        const t = (r(9) - 0.5) * rect.halfLength, q = r(10) < 0.5 ? -0.4 : 0.4; h.details.push({ kind: "chimney", x: c[0] + rect.axis[0] * t - rect.axis[1] * q * hf, z: c[1] + rect.axis[1] * t + rect.axis[0] * q * hf, width: 0.8, depth: 0.8, bottom: top - 0.5, top: top + hf * pitch + 0.7, angle: Math.atan2(rect.axis[1], rect.axis[0]) });
        out.push(Object.assign(h, { gabled }));
      }
      return out;
    })));
    plan.buildings = [...churches, ...list];
  }
  if (T.back) plan.buildings = plan.buildings.filter((b) => at(...b.center)[1] > T.back);
  if (T.stilts) for (const b of plan.buildings) { b.base += T.stilts; b.bottom = b.base; } // houses on posts: everything above the floor goes up with it
  if (T.cut) plan.buildings = plan.buildings.filter((b) => !T.cut.some(([x, z, r]) => { const c = at(...b.center); return Math.hypot(c[0] - x, c[1] - z) < r; }));

  const sets = new Map();
  /** the building being made, when each goes to the file on its own */
  let own = null;
  /** a flat piece: corners in order, seen from its front; c = colour, uv in metres */
  const face = (mat, far, P, c, uv) => {
    const mx = P.reduce((s, p) => s + p[0], 0) / P.length, mz = P.reduce((s, p) => s + p[2], 0) / P.length, k = `${far ? "far_" : ""}${mat}|${own ?? `${Math.floor(mx / TILE)},${Math.floor(mz / TILE)}`}`;
    if (!sets.has(k)) sets.set(k, { p: [], c: [], uv: [] });
    const s = sets.get(k);
    for (let i = 1; i + 1 < P.length; i++) for (const j of [0, i, i + 1]) { s.p.push(...P[j]); s.c.push(...c.map((x) => Math.round(255 * Math.min(1, x)))); s.uv.push(...(uv?.[j] ?? [0, 0])); }
  };
  /** the triangles of one of its meshes, turned into our axes */
  const each = (m, x0, z0, fn) => { const A = m.attributes, I = m.index; for (let t = 0; t < I.length; t += 3) fn([I[t], I[t + 1], I[t + 2]].map((i) => { const [x, z] = at(A.position[3 * i] + x0, A.position[3 * i + 2] + z0); return [x, A.position[3 * i + 1] - RISE, z]; }), [I[t], I[t + 1], I[t + 2]].map((i) => [A.uv[2 * i], A.uv[2 * i + 1]]), I[t], A); };
  /** a box: middle of its foot, size along u, up and out n */
  const block = (mat, far, p, u, n, w, h, d, c) => {
    const q = (a, y, b) => [p[0] + (u[0] * a * w) / 2 + n[0] * b * d, p[1] + y * h, p[2] + (u[1] * a * w) / 2 + n[1] * b * d];
    const s = u[0] * n[1] - u[1] * n[0] > 0 ? 1 : -1; // keeps the front out for both turns
    for (const f of [[q(-s, 0, 1), q(s, 0, 1), q(s, 1, 1), q(-s, 1, 1)], [q(s, 0, 1), q(s, 0, 0), q(s, 1, 0), q(s, 1, 1)], [q(-s, 0, 0), q(-s, 0, 1), q(-s, 1, 1), q(-s, 1, 0)], [q(-s, 1, 1), q(s, 1, 1), q(s, 1, 0), q(-s, 1, 0)], [q(-s, 0, 0), q(s, 0, 0), q(s, 0, 1), q(-s, 0, 1)]]) face(mat, far, f, c);
  };

  /** a round tuft of flowers or leaves, a little taller than wide */
  const BALL = new THREE.IcosahedronGeometry(1, 1).attributes.position.array;
  const flower = (p, r, c) => { for (let i = 0; i < BALL.length; i += 9) face("flower", false, [0, 3, 6].map((j) => [p[0] + BALL[i + j] * r, p[1] + BALL[i + j + 1] * r * 1.25, p[2] + BALL[i + j + 2] * r]), c); };

  /** a square beam from a to b, w thick (h high) */
  const beam = (mat, far, a, b, w, c, h = w) => {
    const D = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), S = (Math.abs(D.y) > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-D.z, 0, D.x).normalize()), Y = new THREE.Vector3().crossVectors(S, D), q = (p, i, j) => [0, 1, 2].map((k) => p[k] + (S.getComponent(k) * i * w + Y.getComponent(k) * j * h) / 2), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    R.forEach((m, i) => { const n = R[(i + 1) % 4]; face(mat, far, [q(a, ...n), q(a, ...m), q(b, ...m), q(b, ...n)].reverse(), c); }); face(mat, far, R.map((m) => q(a, ...m)).reverse(), c); face(mat, far, R.map((m) => q(b, ...m)), c);
  };
  /** a wooden house on posts (rumah panggung): posts on flat stones, floor beams, a deck, a terrace with a rail along the front, stairs to the ground. Gives back the ground plan of the stairs */
  const stilts = (b, far, [ex, ez], [nx, nz], timber, plank) => {
    const G0 = -RISE, Y = b.base - RISE, H = b.base, u = [-nz, nx], at3 = (a, y, out) => [ex + u[0] * a + nx * out, y, ez + u[1] * a + nz * out], on = (p) => [(p[0] - ex) * u[0] + (p[1] - ez) * u[1], (p[0] - ex) * nx + (p[1] - ez) * nz], dark = timber.map((v) => v * 0.82), stone = hex("#b5ab9f");
    const post = (a, out, top = Y) => { beam("wood", far, at3(a, G0 + 0.1, out), at3(a, top, out), 0.24, timber); if (!far) block("stone", false, at3(a, G0 - 0.05, out - 0.21), u, [nx, nz], 0.42, 0.24, 0.42, stone); };
    for (const q of b.parts) { // under every wing: beams round its floor, posts under them
      const P = q.tiers[0].polygon.map((p) => on(at(...p))), A = P.map((p) => p[0]), O = P.map((p) => p[1]), a0 = Math.min(...A), a1 = Math.max(...A), o0 = Math.min(...O), o1 = Math.max(...O), n = Math.max(1, Math.round((a1 - a0 - 0.3) / (far ? 4 : 2.5))), m = Math.max(1, Math.round((o1 - o0 - 0.3) / (far ? 4 : 2.5)));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (!far || i % n === 0 || j % m === 0) post(a0 + 0.15 + ((a1 - a0 - 0.3) * i) / n, o0 + 0.15 + ((o1 - o0 - 0.3) * j) / m);
      for (const o of [o0, o1]) beam("wood", far, at3(a0 - 0.18, Y - 0.13, o), at3(a1 + 0.18, Y - 0.13, o), 0.16, dark, 0.3); for (const a of [a0, a1]) beam("wood", far, at3(a, Y - 0.15, o0 - 0.12), at3(a, Y - 0.15, o1 + 0.12), 0.16, dark, 0.3);
      const lid = [at3(a0, Y - 0.02, o0), at3(a1, Y - 0.02, o0), at3(a1, Y - 0.02, o1), at3(a0, Y - 0.02, o1)], S = (lid[1][0] - lid[0][0]) * (lid[2][2] - lid[0][2]) - (lid[1][2] - lid[0][2]) * (lid[2][0] - lid[0][0]); face("wood", far, S > 0 ? lid : [...lid].reverse(), dark); // the floor seen from below
    }
    const F = b.parts.flatMap((q) => q.tiers[0].polygon.map((p) => on(at(...p)))).filter((p) => Math.abs(p[1]) < 0.7).map((p) => p[0]), a0 = Math.min(-0.9, ...F), a1 = Math.max(0.9, ...F), DEEP = 1.6, n = Math.max(2, Math.round((a1 - a0) / 2.4)), step = 0.27, k = Math.round(H / step), run = 0.3;
    // the terrace: planks, a beam, posts up to the eaves, a rail with a gap at the stairs
    block("wood", far, at3((a0 + a1) / 2, Y - 0.1, 0), u, [nx, nz], a1 - a0 + 0.2, 0.12, DEEP, plank); beam("wood", far, at3(a0 - 0.1, Y - 0.22, DEEP - 0.08), at3(a1 + 0.1, Y - 0.22, DEEP - 0.08), 0.14, dark, 0.24);
    const eave = Y + b.parts[0].tiers[0].top - 0.42; for (let i = 0; i <= n; i++) { const a = a0 + 0.1 + ((a1 - a0 - 0.2) * i) / n; if (Math.abs(a) < 0.75 && i % n) { post(a < 0 ? -0.82 : 0.82, DEEP - 0.12, Y); continue; } post(a, DEEP - 0.12, eave); }
    beam("wood", far, at3(a0 - 0.15, eave, DEEP - 0.12), at3(a1 + 0.15, eave, DEEP - 0.12), 0.16, dark, 0.2);
    const rail = (p, q) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]); if (L < 0.35) return; for (const y of [0.42, 0.92]) beam("wood", far, [p[0], p[1] + y, p[2]], [q[0], q[1] + y, q[2]], 0.09, plank); if (!far) for (let i = 1, c = Math.round(L / 0.32); i < c; i++) { const x = p.map((v, j) => v + ((q[j] - v) * i) / c); beam("wood", false, [x[0], x[1] + 0.02, x[2]], [x[0], x[1] + 0.9, x[2]], 0.055, plank); } };
    rail(at3(a0 + 0.05, Y, 0.1), at3(a0 + 0.05, Y, DEEP - 0.12)); rail(at3(a1 - 0.05, Y, 0.1), at3(a1 - 0.05, Y, DEEP - 0.12)); rail(at3(a0 + 0.05, Y, DEEP - 0.12), at3(-0.82, Y, DEEP - 0.12)); rail(at3(0.82, Y, DEEP - 0.12), at3(a1 - 0.05, Y, DEEP - 0.12));
    for (let i = 1; i < k; i++) block("wood", far, at3(0, Y - (H * i) / k - 0.07, DEEP + run * (i - 1) - 0.02), u, [nx, nz], 1.36, 0.08, run + 0.05, plank);
    for (const a of [-0.7, 0.7]) { beam("wood", far, at3(a, Y - 0.12, DEEP - 0.05), at3(a, G0, DEEP + run * (k - 1) + 0.05), 0.09, dark, 0.22); if (!far) { beam("wood", false, at3(a, Y + 0.85, DEEP - 0.1), at3(a, G0 + 0.95, DEEP + run * (k - 1)), 0.08, plank); beam("wood", false, at3(a, G0, DEEP + run * (k - 1)), at3(a, G0 + 1.02, DEEP + run * (k - 1)), 0.12, timber); } }
    return [at3(-1, 0, 0), at3(1, 0, 0), at3(1, 0, DEEP + run * k + 1.2), at3(-1, 0, DEEP + run * k + 1.2)].map((p) => [p[0], p[2]]);
  };

  let shown = 0; const stairs = [];
  const doors = [];
  // every style, material and height once, the tall ones first
  const kit = [];
  if (T.blocks) for (const [style, n] of [["tower", 6], ["block", 6], ["house", 2]]) {
    const L = plan.buildings.filter((b) => b.style === style && b.use !== "church" && b.parts.length < 4 && (b.parts[0].rect ? 2 * Math.max(b.parts[0].rect.halfLength, b.parts[0].rect.halfWidth) : 0) < 48).map((b) => ({ b, h: Math.max(...b.parts.map((q) => q.tiers.at(-1).top)) })).sort((x, y) => y.h - x.h);
    for (let i = 0; i < n; i++) { const want = Math.round((i / n) ** 2 * (L.length - 1)), left = L.slice(want).filter(({ b }) => !kit.includes(b)), used = kit.map((b) => b.material); kit.push((left.slice(0, 12).find(({ b }) => used.filter((m) => m === b.material).length < 4) ?? left[0]).b); }
  }
  for (const [b, solo] of T.blocks ? kit.flatMap((b, i) => [[b, `${i}n`], [b, `${i}f`]]) : plan.buildings.map((b) => [b])) {
    if (solo) own = solo;
    const [bx, bz] = at(...b.center), d = Math.hypot(bx, bz);
    if (d > T.far) continue;
    if (T.band) { const P = b.parts.flatMap((q) => q.tiers[0].polygon.map((v) => at(...v))); if (P.some((v) => Math.abs(v[1]) > T.band || Math.hypot(...v) < T.free)) continue; }
    shown++;
    const far = solo ? solo.endsWith("f") : d > T.near, r = b.seed, [mat, tones0] = WALLS[b.material], tones = T.java ? ["#ffffff", "#ffe2bc", "#d8b89c", "#b9a294", "#a68f86", "#f4d6a8", "#9c8f92"] : T.old && mat === "wall" ? ["#f4e3bd", "#efe9dc", "#f2d596", "#e9bd8f", "#e3a184", "#d9d0ac", "#c6d2bb", "#f0dcc6", "#dfe2dc", "#d8a06c"] : tones0, wall = hex(pick(tones, rand(r, 1))), flat = b.parts[0].roof === "flat", roof = hex(pick(T.rural && b.roofMaterial === "thatch" && !flat ? ["#c9a660", "#b8a07a", "#d0b67e", "#a8957a"] : T.java ? ["#c8603c", "#a45a48", "#8a5348", "#b9765a", "#7d5650", "#c98a62", "#96604a"] : ROOFS[b.parts[0].roof === "sawtooth" ? "metal" : flat ? "concrete" : b.roofMaterial], rand(r, 2)));
    const m = C.buildingGeometry(b, [0, 0], { wall: WHITE, roof: WHITE, overhang: o.architectures[plan.architecture].overhang, parapet: b.style === "house" ? 0 : 0.9 });
    const E = b.entrance, [ex, ez] = at(E.x, E.z), [nx, nz] = turn(E.nx, E.nz), door = b.style === "tower" || b.shops ? 1.9 : 1.05, trim = hex(b.material === "glass" ? "#44586c" : pick(["#fbf4e4", "#fbf4e4", "#5a4032", "#e8dcc4"], rand(r, 3))), glass = hex(pick(["#41607a", "#4b6d84", "#38536e"], rand(r, 4)));
    // the houses of a painted model: thick cream frames of six panes, dark blue glass, a stone over and under every window, shutters, a box of flowers here and there, stones up the corners, a little roof over the door
    const fine = !far && !T.java && ["wall", "stone", "brick"].includes(mat) && b.style !== "tower" && b.style !== "shed", CREAM = hex("#f6e8cf"), NAVY = hex(pick(["#1d4a78", "#1a426c", "#235380"], rand(r, 4))), tan = (k) => hex(pick(["#d3ab72", "#c99f66", "#dcb780", "#c4965c"], k)), leafs = hex(pick(["#6f97ab", "#6f97ab", "#5f8f92", "#a8664c", "#c09a62", "#7d8f66"], rand(r, 10)));
    const timber = hex(pick(["#6b4a35", "#5a3f30", "#7a5a40"], rand(r, 9))), shut = hex(pick(["#6d8fa8", "#7f9a6c", "#a5574a", "#8d7a5e", "#5f7f86", "#c0a878"], rand(r, 10)));
    const flatCap = far && !T.roofs;
    each(flatCap ? m.simpleWalls : m.walls, 0, 0, (P, uv) => face(mat, far, P, wall, uv));
    // the windows of every upright wall: its quads come as four corners with metres along and up the wall in their uv
    const W = flatCap ? m.simpleWalls : m.walls, A = W.attributes, [bay, w0, h0, sill0] = BAY[b.style], fh = b.floorHeight;
    for (let v = 0; v + 3 < W.count; v += 4) {
      const len = A.facade[4 * v + 2], u = [0, 1, 2, 3].map((i) => [A.uv[2 * (v + i)], A.uv[2 * (v + i) + 1]]);
      if (len < bay * 0.9 || u[0][0] || u[1][0] || Math.abs(u[2][0] - len) > 0.01 || Math.abs(u[3][0] - len) > 0.01) continue; // blank, or a gable
      const pos = (i) => at(A.position[3 * (v + i)], A.position[3 * (v + i) + 2]), p0 = pos(0), p1 = pos(3), U = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len], N = turn(A.normal[3 * v], A.normal[3 * v + 2]), low = Math.min(u[0][1], u[1][1]), top = Math.max(u[0][1], u[1][1]);
      const place = (a, y, out) => [p0[0] + U[0] * a + N[0] * out, b.base - RISE + y, p0[1] + U[1] * a + N[1] * out], s = U[0] * N[1] - U[1] * N[0] > 0 ? 1 : -1;
      const pane = (mt, a, y, w, h, out, c) => face(mt, far, [place(a - (s * w) / 2, y, out), place(a + (s * w) / 2, y, out), place(a + (s * w) / 2, y + h, out), place(a - (s * w) / 2, y + h, out)], c);
      const bays = Math.floor(len / bay), side = (len - bays * bay) / 2, street = N[0] * nx + N[1] * nz > 0.9 && Math.abs((ex - p0[0]) * N[0] + (ez - p0[1]) * N[1]) < 0.6, da = (ex - p0[0]) * U[0] + (ez - p0[1]) * U[1];
      const old = OLD && !far && b.style === "house";
      if (old) { // a foot of field stones; on plaster the timber frame: beams, posts, a brace in both corners of every storey
        const B = (x, y, w, h, d = 0.07) => block("wood", false, place(x, y, 0), U, N, w, h, d, timber), lean = (x0, x1, y0, y1) => face("wood", false, [place(x0 - s * 0.09, y0, 0.05), place(x0 + s * 0.09, y0, 0.05), place(x1 + s * 0.09, y1, 0.05), place(x1 - s * 0.09, y1, 0.05)], timber);
        if (low < 0.4 && !T.stilts) block("stone", false, place(len / 2, low - 0.15, 0), U, N, len + 0.1, 0.62, 0.09, hex("#b5ab9f"));
        if (T.java) for (const x of [0.09, len - 0.09]) B(x, T.stilts ? 0 : 0.45, 0.2, top - (T.stilts ? 0 : 0.45)); // corner posts
        else if (mat === "wall" && rand(r, 8) < 0.85) {
          B(len / 2, top - 0.2, len, 0.2);
          for (let k = 0; k * fh < top - 1; k++) {
            const y0 = Math.max(low, k * fh + (k ? 0 : 0.45)), y1 = Math.min(top, (k + 1) * fh);
            if (y1 - y0 < 1.2) continue;
            B(len / 2, y0, len, 0.2, 0.09);
            for (let i = 0; i <= bays; i++) B(Math.min(len - 0.1, Math.max(0.1, i === 0 ? 0 : i === bays ? len : side + i * bay)), y0, 0.2, y1 - y0);
            lean(0.15, Math.min(1.05, side + bay / 2 - w0 / 2 - 0.65), y0 + 0.2, y1 - 0.15); lean(len - 0.15, len - Math.min(1.05, side + bay / 2 - w0 / 2 - 0.65), y0 + 0.2, y1 - 0.15);
          }
        }
      }
      if (fine && !(old && mat === "wall") && len > 2.5) for (const e of [0, 1]) for (let y = low + 0.02, i = 0; y + 0.2 < top; i++) { // stones up the corners, long and short by turns
        const h = Math.min(top - y, 0.34 + 0.05 * rand(r + i, 21 + e)), w = i % 2 ? 0.3 : 0.52; block("cement", false, place(e ? len - w / 2 + 0.03 : w / 2 - 0.03, y, 0), U, N, w, h - 0.025, 0.045, tan(rand(r + i, 23 + e + v))); y += h;
      }
      for (let k = Math.max(0, Math.ceil(low / fh - 0.05)); (k + 1) * fh <= top + 0.2; k++) {
        const shop = b.shops && k === 0, w = shop ? bay * 0.86 : w0, h = shop ? fh * 0.68 : Math.min(h0, fh - 0.75), sill = shop ? 0.35 : b.style === "shed" ? Math.min(sill0, top - h - 0.4) : sill0, y0 = (n) => n * fh + sill;
        if (b.style === "tower" && !shop && y0(k) + h < top - 0.1) { // a band of glass for each storey, cut by the uprights below
          if (!far) pane("trim", len / 2, y0(k) - 0.12, bays * bay + 0.1, h + 0.24, 0.05, trim);
          pane("glass", len / 2, y0(k), bays * bay, h, far ? 0.12 : 0.09, glass);
          continue;
        }
        for (let i = 0; i < bays; i++) {
          const a = side + (i + 0.5) * bay, y = k * fh + sill;
          if (k === 0 && street && Math.abs(a - da) < (w + door) / 2 + 0.15) continue; // the door stands here
          if (y + h > top - 0.1) continue;
          if (far) { pane("glass", a, y, w, h, 0.12, glass); continue; }
          if (fine && !shop) {
            const R3 = (j) => rand(r * 31 + i * 1.7 + k * 5.3 + v * 0.13, j), wide = Math.min(w + 0.75, bay - 0.35), sh = Math.min(w / 2, (bay - w) / 2 - 0.24), box_ = k > 0 && R3(1) < 0.3;
            for (const q of [-1, 1]) block("trim", false, place(a + (q * (w + 0.13)) / 2, y - 0.13, 0), U, N, 0.13, h + 0.26, 0.09, CREAM);
            for (const q of [-0.13, h]) block("trim", false, place(a, y + q, 0), U, N, w + 0.02, 0.13, 0.09, CREAM);
            pane("glass", a, y, w, h, 0.03, NAVY);
            block("trim", false, place(a, y, 0), U, N, 0.06, h, 0.06, CREAM); for (const q of [1, 2]) block("trim", false, place(a, y + (h * q) / 3 - 0.025, 0), U, N, w, 0.05, 0.058, CREAM);
            block("cement", false, place(a, y + h + 0.16, 0), U, N, wide, 0.22, 0.1, tan(R3(2))); block("cement", false, place(a, y - 0.32, 0), U, N, wide, 0.17, 0.17, tan(R3(3)));
            if (b.style === "house" && sh > 0.2) for (const q of [-1, 1]) block("wood", false, place(a + q * (w / 2 + 0.16 + sh / 2), y - 0.1, 0), U, N, sh, h + 0.2, 0.055, leafs);
            if (box_) { block("wood", false, place(a, y - 0.16, 0.1), U, N, w + 0.1, 0.24, 0.24, hex("#8f5a34")); for (let j = 0; j < 6; j++) flower(place(a - w / 2 + ((j + 0.5) * w) / 6, y + 0.13 + 0.03 * R3(j + 5), 0.23), (w / 6) * 0.6, hex(["#4f9a34", "#e8344a", "#f08aa4"][Math.floor(3 * R3(j + 11))])); }
            continue;
          }
          pane("trim", a, y - 0.1, w + 0.2, h + 0.2, 0.05, trim);
          pane("glass", a, y, w, h, 0.09, glass);
          if (shop) continue;
          pane("trim", a, y, 0.07, h, 0.12, trim); pane("trim", a, y + h * 0.55, w, 0.07, 0.12, trim);
          block("cement", far, place(a, y - 0.2, 0), U, N, w + 0.34, 0.1, 0.2, trim);
          if (old) for (const q of [-1, 1]) { const x = a + q * (w / 2 + 0.36); block("wood", false, place(x, y - 0.05, 0), U, N, 0.52, h + 0.1, 0.1, shut); for (const j of [0.18, 0.76]) block("wood", false, place(x, y + h * j, 0), U, N, 0.52, 0.1, 0.14, shut.map((v) => v * 0.8)); }
        }
        if (shop && !far && street) { // a sign board and an awning along the front
          const c = hex(pick(AWNINGS, rand(r, 5))), y = fh * 0.68 + 0.42, n = Math.max(2, Math.round(len / 0.55));
          for (let i = 0; i < n; i++) { const q = (j, dy, out) => place(((s > 0 ? j : n - j) * len) / n, y + dy, out), t = i % 2 ? c : hex("#fbf4e4"); face("cloth", far, [q(i, -0.55, 1.15), q(i + 1, -0.55, 1.15), q(i + 1, 0, 0.1), q(i, 0, 0.1)], t); face("cloth", far, [q(i, -0.78, 1.15), q(i + 1, -0.78, 1.15), q(i + 1, -0.55, 1.15), q(i, -0.55, 1.15)], t); }
          block("trim", far, place(len / 2, y + 0.02, 0), U, N, len, Math.max(0.3, fh - y + 0.1), 0.12, c.map((x) => x * 0.75));
        }
      }
      if (b.style === "tower" && !far) for (let i = 0, y = Math.max(low, b.shops ? fh : 0) + 0.1; i <= bays; i++) if (top - y > 1) pane("trim", side + i * bay, y, 0.16, top - y - 0.05, 0.14, trim);
    }
    if (b.gabled && !far) { // the gable to the street: beams along the roof, two storeys of small windows
      const q = b.parts[0], hw = q.rect.halfWidth, y0 = b.base - RISE + q.tiers[0].top, H = q.roofHeight, N = [nx, nz], U = [-nz, nx], P = (a, y, out) => [ex + U[0] * a + nx * out, y0 + y, ez + U[1] * a + nz * out], s = U[0] * N[1] - U[1] * N[0] > 0 ? 1 : -1, flatOn = (mt, L, c) => face(mt, false, s > 0 ? L : [...L].reverse(), c);
      if (mat === "wall") { const e = 0.22; for (const k of [-1, 1]) { const L = [P(k * hw, 0, 0.06), P(k * (hw - 0.32), 0, 0.06), P(0, H - 0.42, 0.06), P(0, H, 0.06)]; flatOn("wood", k < 0 ? L : [...L].reverse(), timber); } block("wood", false, P(0, 0, 0), U, N, 2 * hw, e, 0.08, timber); if (H > 3.4) block("wood", false, P(0, H * 0.46, 0), U, N, 2 * hw * 0.54, 0.18, 0.08, timber); for (const a of [-hw * 0.42, hw * 0.42]) block("wood", false, P(a, 0, 0), U, N, 0.18, H * 0.55, 0.07, timber); }
      for (const [y, w, h] of H > 3.4 ? [[0.55, 0.95, 1.15], [H * 0.46 + 0.4, 0.6, 0.75]] : [[0.5, 0.8, 0.9]]) { block("trim", false, P(0, y - 0.1, 0), U, N, w + 0.2, h + 0.2, 0.09, trim); block("glass", false, P(0, y, 0), U, N, w, h, 0.12, glass); block("trim", false, P(0, y, 0), U, N, 0.06, h, 0.15, trim); block("trim", false, P(0, y + h * 0.5, 0), U, N, w, 0.06, 0.15, trim); }
    }
    const cover = OLD && !flat ? (b.roofMaterial === "thatch" ? "thatch" : "tiles") : "roof";
    if (OLD) for (const q of b.parts) if (q.roof === "gable" && q.rect) { // a roll of straw or tiles along the ridge
      const u = turn(...q.rect.axis), n = [-u[1], u[0]], [x, z] = at(...q.rect.center), y = b.base - RISE + q.tiers.at(-1).top + q.roofHeight;
      block(cover, far, [x - n[0] * 0.3, y - 0.2, z - n[1] * 0.3], u, n, 2 * q.rect.halfLength + 1.2, 0.36, 0.6, roof.map((v) => v * 0.86));
    }
    each(flatCap ? m.simpleRoofs : m.roofs, 0, 0, (P, uv, i, A2) => { const p = Math.round(A2.facade[4 * i]); if (!p) face(cover, far, P, roof, uv); else face(PART[p][0], far, P, hex(PART[p][1]), uv); });
    if (T.stilts) stairs.push(stilts(b, far, [ex, ez], [nx, nz], timber, wall.map((v, i) => v * [0.8, 0.72, 0.62][i])));
    if (far) continue;
    const u = [-nz, nx], y = b.base - RISE + 0.02, H = Math.min(2.15, b.floorHeight - 0.4), foot = (a, h, out) => [ex + u[0] * a + nx * out, y + h, ez + u[1] * a + nz * out], dc = hex(pick(DOORS, rand(r, 6)));
    block("trim", far, foot(0, 0, 0), u, [nx, nz], door + 0.26, H + 0.13, 0.08, trim);
    block(door > 1.5 ? "glass" : "door", far, foot(0, 0, 0), u, [nx, nz], door, H, 0.13, door > 1.5 ? glass : dc);
    if (door > 1.5) for (const a of [-door / 2 + 0.05, 0, door / 2 - 0.05]) block("trim", far, foot(a, 0, 0), u, [nx, nz], 0.09, H, 0.17, dc);
    else { block("trim", far, foot(door * 0.34, 1, 0), u, [nx, nz], 0.07, 0.07, 0.2, hex("#e0b040")); if (!T.stilts) block("cement", far, foot(0, -0.12, 0), u, [nx, nz], door + 0.6, 0.13, 0.7, hex("#c9c0b2")); }
    if (fine && door < 1.5 && !T.old) { // the little roof over the door on two brackets
      const w = door + 0.95, c = hex("#c8452e"), y0 = H + 0.42, d = 0.85, P = (a, h, out) => foot(a, h, out), s = u[0] * nz - u[1] * nx > 0 ? 1 : -1, f = (L, k = 1) => face("roof", false, s > 0 ? L : [...L].reverse(), c.map((q) => q * k), [[0, 0], [w, 0], [w, 1], [0, 1]]);
      f([P(-w / 2, y0 - 0.3, d), P(w / 2, y0 - 0.3, d), P(w / 2, y0 + 0.14, 0.02), P(-w / 2, y0 + 0.14, 0.02)]); f([P(-w / 2, y0 - 0.39, d), P(w / 2, y0 - 0.39, d), P(w / 2, y0 - 0.3, d), P(-w / 2, y0 - 0.3, d)], 0.8); f([P(-w / 2, y0 + 0.05, 0.02), P(w / 2, y0 + 0.05, 0.02), P(w / 2, y0 - 0.39, d), P(-w / 2, y0 - 0.39, d)], 0.55);
      for (const a of [-1, 1]) { const L = [P((a * w) / 2, y0 - 0.39, d), P((a * w) / 2, y0 - 0.3, d), P((a * w) / 2, y0 + 0.14, 0.02), P((a * w) / 2, y0 + 0.05, 0.02)]; f(a > 0 ? L : [...L].reverse(), 0.8); beam("wood", false, P(a * (w / 2 - 0.12), y0 - 0.95, 0.03), P(a * (w / 2 - 0.12), y0 - 0.36, d - 0.12), 0.08, hex("#8a5230")); }
    }
    doors.push([ex, ez, nx, nz].map((x) => +x.toFixed(3)));
    for (const q of C.detailInstances(b, [0, 0])) {
      const g = C.detailGeometry(C.DETAIL_SHAPES[q.shape]), P = g.attributes.position, c = Math.cos(q.angle), s = Math.sin(q.angle);
      for (let t = 0; t < g.index.length; t += 3) {
        const I = [0, 1, 2].map((j) => g.index[t + j]), p = Math.round(g.attributes.facade[4 * I[0]]);
        face(PART[p]?.[0] ?? "cement", far, I.map((i) => { const X = P[3 * i] * q.width, Z = P[3 * i + 2] * q.depth, [x, z] = at(q.x + X * c - Z * s, q.z + X * s + Z * c); return [x, q.y - RISE + P[3 * i + 1] * q.height, z]; }), hex(PART[p]?.[1] ?? "#c9c0b2"));
      }
    }
  }

  if (T.blocks) own = "rest";
  // roads, and their markings laid 3 cm over them
  const R = C.roadGeometry(G, plan.profiles, [0, 0], () => 0, { kerbHeight: o.roadLook.kerbHeight, offset: RISE, deckThickness: 1.2, pierSpacing: 24 }), road = R.attributes.road;
  const near = (P) => Math.hypot(P[0][0], P[0][2]) < T.far + 20 && P.every((q) => Math.abs(q[2]) < (T.band ?? Infinity));
  each(R, 0, 0, (P, uv, i) => {
    if (!near(P)) return;
    const p = Math.round(road[4 * i + 3]), kind = ROAD[p >= 4 ? 0 : p], m = T.paved && p !== 2 ? "flagstone" : (kind[Math.round(road[4 * i + 2])] ?? kind[0]), own = p === 2 || p === 3;
    face(m, false, P, own ? hex("#cfc8ba") : WHITE, P.map((q) => [q[0], q[2]]));
  });
  const LINE = hex("#f4efe0"), YELLOW = hex("#f0c040");
  if (!T.paved) for (let t = 0; t < R.index.length; t += 6) {
    const I = [...R.index.slice(t, t + 6)], v = I[0], p = Math.round(road[4 * v + 3]);
    if (Math.round(road[4 * v + 2]) !== 0 || ![0, 5, 6, 7].includes(p)) continue;
    const Q = [v, v + 1, v + 2, v + 3].map((i) => { const [x, z] = at(R.attributes.position[3 * i], R.attributes.position[3 * i + 2]); return [x, R.attributes.position[3 * i + 1] - RISE + 0.03, z]; });
    if (!near(Q)) continue;
    const hw = road[4 * v], v0 = R.attributes.uv[2 * v + 1], v1 = R.attributes.uv[2 * (v + 2) + 1], mix = (a, b, k) => a.map((x, j) => x + (b[j] - x) * k);
    /** a stripe across a..b (metres from the middle), along c..d */
    const stripe = (a, b, c, d, col) => { const f = (l, y) => { const k = (l + hw) / (2 * hw), j = (y - v0) / (v1 - v0); return mix(mix(Q[0], Q[1], k), mix(Q[2], Q[3], k), j); }; if (d - c > 0.05) face("marking", false, [f(a, c), f(b, c), f(b, d), f(a, d)], col); };
    if (p === 5) for (let a = -hw + 0.4; a + 0.5 < hw; a += 1) stripe(a, a + 0.5, v0, v1, LINE);
    else if (p === 6) stripe(-hw + 0.2, -0.2, v0, v1, LINE);
    else if (p === 7) stripe(0.2, hw - 0.2, v0, v1, LINE);
    else if (hw > 3.4) for (let a = Math.floor(v0 / 6) * 6; a < v1; a += 6) stripe(-0.08, 0.08, Math.max(v0, a), Math.min(v1, a + 3), hw > 5 ? YELLOW : LINE);
  }
  // street furniture (lamps, hydrants, benches, bins, bus stops) where the detail is
  const PROP = { paint: "prop_trim", steel: "prop_panel", plastic: "prop_trim", cable: "prop_trim", wood: "prop_wood", concrete: "prop_cement", stone: T.rural ? "prop_stone" : "prop_cement", glass: "prop_glass", lamp: "prop_lamp", foliage: "prop_leaf", hay: "prop_trim", adobe: "prop_wall", soil: "prop_trim" };
  const flatWorld = { height: () => 0, sample: (x, z, s) => Object.assign(s, { elevation: 0, waterLevel: NaN }) }, data = C.cityData(plan, o.roads), { enabled, seed: ps, ...deco } = o.props, count = {};
  const furniture = OLD || T.paved || name === "oldtown" ? [] : C.decorateRoads(data.roads, { frame: flatWorld }, { ...deco, streetLights: { ...deco.streetLights, spacing: 28 }, benches: { spacing: 60 }, bins: { spacing: 50 }, seed: ps ?? o.seed }, { frame: flatWorld, lots: data.lots });
  /** a prop of the generator, standing at X, Z (our axes), turned by yaw */
  const stand = (q, X, Z, yaw) => {
    count[q.kind] = (count[q.kind] ?? 0) + 1;
    const here = new THREE.Matrix4().makeRotationY(yaw).setPosition(X, q.y - RISE, Z);
    for (const p of C.buildProp(q).parts) {
      const g = C.shapeData(p.shape), M4 = here.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p.p), new THREE.Quaternion(...p.q), new THREE.Vector3(...p.s))), P = [];
      for (let i = 0; i < g.position.length; i += 3) { const v = new THREE.Vector3().fromArray(g.position, i).applyMatrix4(M4); P.push([v.x, v.y, v.z]); }
      for (let i = 0; i < g.index.length; i += 3) face(PROP[p.material], false, [0, 1, 2].map((j) => P[g.index[i + j]]), p.color);
    }
  };
  for (const q of furniture) { const [x, z] = at(q.x, q.z); if (Math.hypot(x, z) <= T.near && Math.hypot(x, z) >= (T.free ?? 0) && Math.abs(z) <= (T.band ?? Infinity)) stand(q, x, z, q.yaw + ang); }


  // the fields of the countryside: planned by the generator's farm, laid out where no house, garden or lane is
  const fields = [];
  if (T.crops) {
    const fo = C.resolveCityOptions({ size: "farmstead", seed: T.crops.seed, radius: T.crops.radius, architecture: "temperate", climate: { temperature: 11, moisture: 0.5 }, farm: { yard: [20, 20], fieldSize: [34, 78], fieldMinArea: 500, fieldGap: 5, hayBales: [0, 0], crops: { corn: { weight: 0 }, wheat: { weight: 1 }, fallow: { weight: 0.6 }, pasture: { weight: 0.7 } } } });
    const farm = C.runToEnd(C.planCity(() => ({ height: 0, waterLevel: NaN }), fo, null)).farm, taken = [...plan.lots.filter((l) => l.polygon).map((l) => l.polygon.map((q) => at(...q))), ...plan.buildings.map((b) => b.parts[0].tiers[0].polygon.map((q) => at(...q)))], lanes = plan.profiles.flatMap((p) => p.points.map((q) => at(q[0], q[2])));
    const within = (P, x, z) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return (a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !s : s; }, false), gap = (P, x, z) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.min(s, Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z)); }, 99);
    const clip = (P, n, d) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = a[0] * n[0] + a[1] * n[1] - d, v = b[0] * n[0] + b[1] * n[1] - d; if (u <= 0) o.push(a); if (u * v < 0) { const k = u / (u - v); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); return o; };
    for (const F of farm.fields) {
      const P = F.polygon.map((q) => at(q[0] + M.x, q[1] + M.z)), c = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]);
      if (Math.hypot(...c) > T.far) continue;
      if (T.open && (within(P, T.open[0], T.open[1]) || gap(P, T.open[0], T.open[1]) < T.open[2])) continue;
      if (lanes.some((q) => within(P, ...q) || gap(P, ...q) < 4.5) || taken.some((L) => L.some((q) => within(P, ...q)) || P.some((q) => within(L, ...q)))) continue;
      const [tall, row, deep, tones] = CROPS[T.java ? { wheat: "rice", fallow: "mud" }[F.crop] ?? F.crop : F.crop], col = hex(pick(tones, rand(F.id, 3))), y = -RISE + tall, u = turn(...F.rows), n = [-u[1], u[0]], D = P.map((q) => q[0] * n[0] + q[1] * n[1]), d0 = Math.min(...D), d1 = Math.max(...D);
      const up = (Q, h) => { const A = Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), R2 = A > 0 ? [...Q].reverse() : Q; return R2.map((q) => [q[0], h(q), q[1]]); };
      if (!row) face("crop", false, up(P, () => y), col);
      else for (let d = d0, i = 0; d < d1; d += row, i++) for (const s of [0, 1]) { // two slopes make a ridge
        const a = d + (s * row) / 2, b = a + row / 2, Q = clip(clip(P, n, b), [-n[0], -n[1]], -a); if (Q.length < 3) continue;
        face("crop", false, up(Q, (q) => { const k = (q[0] * n[0] + q[1] * n[1] - a) / (row / 2); return y - deep * (s ? k : 1 - k); }), col.map((v) => v * (s ? 0.93 : 1)));
      }
      if (tall > 0.3) P.forEach((a, i) => { const b = P[(i + 1) % P.length], e = [b[0] - a[0], b[1] - a[1]], out = e[1] * (c[0] - a[0]) - e[0] * (c[1] - a[1]) > 0, [p, q] = out ? [b, a] : [a, b]; face("crop", false, [[p[0], -RISE - 0.1, p[1]], [q[0], -RISE - 0.1, q[1]], [q[0], y - deep, q[1]], [p[0], y - deep, p[1]]], col.map((v) => v * 0.8)); });
      fields.push({ crop: F.crop, pts: P.map((q) => q.map((v) => +v.toFixed(2))) });
      if (F.crop === "pasture" && !T.java && Math.hypot(...c) < 130) P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.floor(l / 3); for (let j = 0; j < k; j++) { const t = (j + 0.5) / k; if (i || j !== k >> 1) stand({ kind: "fence", variant: "rail", length: l / k, seed: 100 * F.id + 10 * i + j, y: 0 }, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -Math.atan2(b[1] - a[1], b[0] - a[0])); } });
    }
  }

  // the yards of the countryside: a wall, a fence or a hedge along the lane with a gap at the door, walls between neighbours, hay, two wells
  const bushes = [], yards = [];
  if (T.rural) plan.buildings.forEach((b, i) => {
    const l = plan.lots[b.lot], r = b.seed;
    if (!l?.polygon || l.front === undefined || Math.hypot(...at(...b.center)) > T.near + 15) return;
    const P = l.polygon.map((q) => at(...q)), n = P.length, door = at(b.entrance.x, b.entrance.z), way = (a, c, kind, gate) => {
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], k = Math.max(1, Math.round(L / 2.3));
      for (let j = 0; j < k; j++) {
        const t = ((j + 0.5) * L) / k, x = a[0] + u[0] * t, z = a[1] + u[1] * t;
        if (onGreen(x, z, 1.04)) continue;
        if (gate && Math.abs((door[0] - x) * u[0] + (door[1] - z) * u[1]) < L / k / 2 + 0.8) continue;
        if (kind === "hedge") for (const e of [-0.3, 0.3]) bushes.push([x + u[0] * e * 2, z + u[1] * e * 2, 1.15 + 0.5 * rand(x, e)].map((v) => +v.toFixed(2)));
        else stand({ kind: "fence", variant: kind, length: L / k + 0.05, seed: i * 40 + j, y: 0 }, x, z, -Math.atan2(u[1], u[0]));
      }
    };
    const f = l.front, near = Math.hypot(...door) < 40, kind = T.java ? (rand(r, 11) < 0.5 ? "picket" : "hedge") : rand(r, 11) < 0.45 ? "stone" : rand(r, 12) < 0.45 ? "hedge" : near ? (rand(r, 13) < 0.5 ? "picket" : "rail") : "stone", mid = (q, c, k) => [q[0] + (c[0] - q[0]) * k, q[1] + (c[1] - q[1]) * k];
    way(P[f], P[(f + 1) % n], kind, true);
    if (rand(r, 14) < 0.7) way(P[(f + 1) % n], mid(P[(f + 1) % n], P[(f + 2) % n], 0.96), rand(r, 15) < 0.5 ? (T.java ? "picket" : "stone") : "hedge");
    const back = mid(P[(f + 2) % n], P[(f + 3) % n], 0.5), here = mid(back, at(...b.center), 0.22);
    if (rand(r, 16) < 0.2 && !T.java) for (let j = 0; j < 3; j++) stand({ kind: "hay-bale", variant: "round", seed: i + j, y: 0 }, here[0] + 1.7 * (j - 1), here[1] + 0.4 * j, 0.5 * j);
    else if (rand(r, 16) < 0.26) stand({ kind: "well", variant: "stone", seed: i, y: 0 }, here[0], here[1], r * 6);
    else { // a kitchen garden behind the house: x, z of its middle, its turn, width and depth
      const w = Math.hypot(P[(f + 1) % n][0] - P[f][0], P[(f + 1) % n][1] - P[f][1]) - 2.4, deep = Math.hypot(back[0] - door[0], back[1] - door[1]) - 9.6, m = mid(back, mid(P[f], P[(f + 1) % n], 0.5), (0.8 + deep / 2) / Math.hypot(back[0] - (P[f][0] + P[(f + 1) % n][0]) / 2, back[1] - (P[f][1] + P[(f + 1) % n][1]) / 2));
      if (deep > 2.2 && !onGreen(...m, 1.25)) yards.push([...m, -Math.atan2(P[(f + 1) % n][1] - P[f][1], P[(f + 1) % n][0] - P[f][0]), w, deep].map((v) => +v.toFixed(2)));
    }
  });

  // where trees may stand: the yards, and the kerb of the paved centre. [x, z, height]
  const trees = [], boxes = [...plan.buildings.map((b) => b.parts[0].tiers[0].polygon.map((q) => at(...q))), ...stairs], cross = G.nodes.map((n) => at(n.x, n.z));
  const toWall = (x, z) => boxes.reduce((s, P) => (Math.hypot(P[0][0] - x, P[0][1] - z) > 60 ? s : Math.min(s, ...P.map((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z); }))), 99);
  const inside = (P, x, z) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return (a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !s : s; }, false), paved = new Set(plan.buildings.filter((b) => b.shops || b.style === "tower" || b.style === "shed").map((b) => plan.lots[b.lot]?.block));
  const plant = (x, z, h, gap) => { if (Math.hypot(x, z) < T.far && !onGreen(x, z, 1.1) && !trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 5) && toWall(x, z) > gap && !boxes.some((P) => inside(P, x, z))) trees.push([x, z, h].map((v) => +v.toFixed(2))); };
  plan.blocks.forEach((k) => { // the yards
    if (paved.has(k.id) || k === sq?.k) return;
    const P = k.polygon.map((q) => at(...q)), x = P.map((q) => q[0]), z = P.map((q) => q[1]), x0 = Math.min(...x), z0 = Math.min(...z), w = Math.max(...x) - x0, d = Math.max(...z) - z0;
    for (let i = 0; i < Math.min(T.java ? 160 : 60, (w * d) / (T.java ? 90 : 260)); i++) { const a = x0 + w * rand(k.id, i), b = z0 + d * rand(i, k.id + 0.5); if (Math.hypot(a, b) < T.far && inside(P, a, b)) plant(a, b, 5 + 4.5 * rand(a, b), 3.2); }
  });
  if (!T.old) mids.forEach(({ e, a, b, x, z, L }) => { // the kerb, clear of crossings and lamps
    if (!e.sidewalk || e.sidewalk < 2.4 || Math.hypot(...at(x, z)) > T.near * 1.6) return;
    const u = [(b.x - a.x) / L, (b.z - a.z) / L];
    for (let s = 9; s < L - 9; s += 15) for (const q of [-1, 1]) {
      const off = q * (e.width / 2 + 0.75), [X, Z] = at(a.x + u[0] * s - u[1] * off, a.z + u[1] * s + u[0] * off);
      if (!cross.some((c) => Math.hypot(c[0] - X, c[1] - Z) < 9) && !furniture.some((f) => { const c = at(f.x, f.z); return Math.hypot(c[0] - X, c[1] - Z) < 2.2; })) plant(X, Z, 4.4 + rand(X, Z), 1.7);
    }
  });

  if (name === "village" || T.rural) for (let i = 0; i < (T.java ? 1500 : 260); i++) { // a village has no closed blocks: trees all round, clear of the roads and fields
    const R0 = T.far * Math.sqrt(rand(i, 3)), A0 = 6.283 * rand(i, 8), x = R0 * Math.cos(A0), z = R0 * Math.sin(A0);
    const free = mids.every((m) => { const [a, b] = [at(m.a.x, m.a.z), at(m.b.x, m.b.z)], l = m.L || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z) > m.e.width / 2 + m.e.sidewalk + 2.5; });
    if (free && !(T.open && Math.hypot(x - T.open[0], z - T.open[1]) < T.open[2]) && !fields.some((f) => inside(f.pts, x, z))) plant(x, z, 5 + 5 * rand(i, 1), 3.5);
  }
  // paved ground between the buildings of the centre
  for (const k of plan.blocks) {
    const P = k.polygon.map((q) => at(...q)), c = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]);
    if (Math.hypot(...c) > T.far || !paved.has(k.id)) continue;
    const up = THREE.ShapeUtils.area(P.map((q) => new THREE.Vector2(...q))) < 0 ? P : [...P].reverse();
    for (const t of THREE.ShapeUtils.triangulateShape(up.map((q) => new THREE.Vector2(...q)), [])) face("concrete", false, t.map((i) => [up[i][0], 0.1, up[i][1]]), hex("#efe8dc"), t.map((i) => up[i]));
  }

  if (sq) { // the market square, level with the walks
    const P = sq.k.polygon.map((q) => at(...q)), grow = P.map((q) => { const l = Math.hypot(...q); return [q[0] * (1 + 0.5 / l), q[1] * (1 + 0.5 / l)]; }), up = THREE.ShapeUtils.area(grow.map((q) => new THREE.Vector2(...q))) < 0 ? grow : [...grow].reverse(), y = 0.155;
    for (const t of THREE.ShapeUtils.triangulateShape(up.map((q) => new THREE.Vector2(...q)), [])) { const f = [...t].reverse(); face("flagstone", false, f.map((i) => [up[i][0], y, up[i][1]]), hex("#f3e6d2"), f.map((i) => up[i])); } // earcut always winds the same way
  }

  // the streets as lines, the main one first: joined through the crossings as straight on as it goes
  const used = new Set(), way = (e, from) => { const P = plan.profiles[e.id].points.map((p) => at(p[0], p[2])); return from === e.a ? P : P.reverse(); };
  const follow = (e, from) => {
    let line = way(e, from), node = from === e.a ? e.b : e.a; used.add(e.id);
    for (;;) {
      const [p, q] = line.slice(-2), dir = Math.atan2(q[1] - p[1], q[0] - p[0]), next = G.edges.filter((x) => !used.has(x.id) && (x.a === node || x.b === node)).map((x) => { const w = way(x, node), a = Math.atan2(w[1][1] - w[0][1], w[1][0] - w[0][0]); return { x, w, bend: Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir))) }; }).sort((a, b) => a.bend - b.bend)[0];
      if (!next || next.bend > 0.7 || Math.hypot(...line.at(-1)) > T.far) return line;
      used.add(next.x.id); line = line.concat(next.w.slice(1)); node = next.x.a === node ? next.x.b : next.x.a;
    }
  };
  const away = (m) => { const [a, b] = [at(m.a.x, m.a.z), at(m.b.x, m.b.z)], l = m.L || 1, k = Math.min(1, Math.max(0, -(a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); };
  const first = T.origin ? mids.reduce((p, m) => (away(m) < away(p) ? m : p)) : M, lines = [first, ...mids.filter((m) => Math.hypot(...at(m.x, m.z)) < T.near).sort((a, b) => b.e.width - a.e.width || b.L - a.L)].flatMap(({ e }) => {
    if (used.has(e.id)) return [];
    const back = follow(e, e.b), ahead = follow(e, e.a); // both start with this road: its far half is kept once
    return [{ width: e.width, sidewalk: e.sidewalk, pts: [...back.slice(way(e, e.b).length - 1).reverse(), ...ahead.slice(1)].map((p) => p.map((x) => +x.toFixed(2))) }];
  });

  const g = new THREE.Group(), mats = new Map();
  /** a building's own axes: +Z out of its front door, the middle of its front at the origin */
  const frames = kit.map((b) => { const [nx, nz] = turn(b.entrance.nx, b.entrance.nz), to = ([x, z]) => [x * nz - z * nx, x * nx + z * nz], P = b.parts.flatMap((q) => q.tiers.flatMap((t) => t.polygon.map((v) => to(at(...v))))), X = P.map((q) => q[0]), Z = P.map((q) => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); return { to: (x, z) => { const q = to([x, z]); return [q[0] - (x0 + x1) / 2, q[1] - z1]; }, w: x1 - x0, d: z1 - z0, h: Math.max(...b.parts.map((q) => q.tiers.at(-1).top)), style: b.style, material: b.material }; });
  let tris = 0;
  for (const [k, s] of sets) {
    if (k.endsWith("|rest")) continue;
    if (T.blocks) { const F = frames[parseInt(k.split("|")[1])]; for (let i = 0; i < s.p.length; i += 3) [s.p[i], s.p[i + 2]] = F.to(s.p[i], s.p[i + 2]); }
    const [mat, tile] = k.split("|"), q = new THREE.BufferGeometry(), plain = !/^(far_)?(brick|cabin_wall|asphalt|flagstone|dirt_road|concrete|thatch|tiles)$/.test(mat); tris += s.p.length / 9;
    q.setAttribute("position", new THREE.Float32BufferAttribute(s.p.map((x) => Math.round(x * 1000) / 1000), 3)); q.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(s.c), 3, true));
    if (!plain) q.setAttribute("uv", new THREE.Float32BufferAttribute(s.uv, 2));
    if (!mats.has(mat)) mats.set(mat, Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true }), { name: mat }));
    g.add(Object.assign(new THREE.Mesh(mergeVertices(q), mats.get(mat)), { name: `${mat}_${tile}` }));
  }
  fs.mkdirSync(OUT, { recursive: true });
  const glb = Buffer.from(await new GLTFExporter().parseAsync(g, { binary: true })), file = path.join(OUT, "index.json"), index = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  fs.writeFileSync(path.join(OUT, name + ".glb"), glb);
  if (T.blocks) index[name] = { blocks: frames.map(({ to, ...f }) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === "number" ? +v.toFixed(2) : v]))) };
  else index[name] = { near: T.near, far: T.far, ground: -RISE, streets: lines, doors, trees, ...((T.crops || T.terrace) && { houses: shown }), ...(T.crops && { fields, bushes, yards }), ...(T.stilts && { green: T.green }), ...(sq && { square: sq.k.polygon.map((q) => at(...q).map((v) => +v.toFixed(2))) }) };
  fs.writeFileSync(file, JSON.stringify(index) + "\n");
  console.log(`${name}: ${shown} buildings, ${lines.length} streets (main ${lines[0].width} m wide), ${trees.length} trees, ${JSON.stringify(count)}, ${sets.size} meshes, ${Math.round(tris / 1000)}k triangles, ${(glb.length / 1e6).toFixed(1)} MB, materials ${[...mats.keys()].join(" ")}`);
}
