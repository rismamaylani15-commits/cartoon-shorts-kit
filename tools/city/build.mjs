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

/** old: a town of 300 years ago: flat stone streets without a kerb, houses of plaster, brick and stone, no shop fronts, markings, lamps or air conditioners.
 * near: metres around the origin with every detail; far: from there on plain buildings with plain windows (the skyline), nothing beyond. roofs: true = the plain buildings keep their real roofs (otherwise flat caps) */
const TOWNS = {
  village: { size: "village", seed: 2, near: 90, far: 260 },
  town: { size: "town", seed: 1, near: 90, far: 330 },
  city: { size: "city", seed: 1, near: 80, far: 380 },
  old_town: { size: "town", seed: 1, near: 60, far: 170, old: true },
  /** a mountain town on the floor of a valley: timber houses under steep roofs, only `band` metres to each side of the main street, nothing within `square` metres of the origin */
  alpine: { size: "city", seed: 1, near: 60, far: 170, alpine: true, band: 33, square: 14.5 },
  // an old European town (1650): narrow plastered houses wall to wall, steep tiled roofs, no shops, towers or parks. A backdrop: plain windows everywhere
  oldtown: { size: "town", seed: 3, near: 1, far: 135, roofs: true, options: {
    sizes: { town: { maxFloors: 3, mainStreet: 0, districts: { downtown: 0, farmland: 1, industrial: 0, park: 0 }, landmarks: { church: 2, townHall: 0, waterTower: 0 } } }, buildings: { houseFloors: 3, sideGap: 0, floorHeight: { house: 2.7 }, houseWidth: [7.5, 10], houseDepth: [9, 13], chimneys: 0.9 }, districts: { styles: { residential: { blockSize: 62, lotArea: 190, lotWidth: 8.5, setback: 0.4, coverage: 0.97, floors: [2, 3] } } },
    architectures: { temperate: { houseMaterials: { plaster: 9, stone: 1, brick: 0, wood: 0 }, houseRoofs: { gable: 8, hip: 2, skillion: 0 }, roofMaterials: { tile: 7, slate: 1, shingle: 1 }, pitch: [1.5, 2.0], wings: 0.15, balconies: 0, airConditioners: 0 } },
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
  stdin: { contents: ["plan", "options", "building-mesh", "road-mesh", "roads", "architecture", "data"].map((f) => `export * from ${JSON.stringify(path.join(src("city"), f + ".ts"))};`).concat(["catalog", "geometry", "placement"].map((f) => `export { ${{ catalog: "buildProp", geometry: "shapeData", placement: "decorateRoads" }[f]} } from ${JSON.stringify(path.join(src("props"), f + ".ts"))};`)).join("\n"), resolveDir: ROOT, loader: "ts" },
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
const DOORS = ["#a5392e", "#2f6a5c", "#34567f", "#7a4a2c", "#c98a2b"], AWNINGS = ["#cf4438", "#2f7f73", "#e0a32a", "#3f6fa8", "#7d3f62"];
const TILE = 60; // the mesh is cut in squares, so what lies behind the camera is not drawn

const rand = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (l, r) => l[Math.floor(r * l.length) % l.length];
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TOWNS)) {
  const T = TOWNS[name];
  if (!T) throw new Error(`no town "${name}", there are: ${Object.keys(TOWNS).join(", ")}`);
  const o = C.resolveCityOptions({ size: T.size, seed: T.seed, architecture: "temperate", ...T.options });
  if (T.old) o.roadLook.kerbHeight = 0; // people walk all over the street
  if (T.old) o.architectures.temperate = { ...o.architectures.temperate, houseMaterials: { plaster: 6, brick: 2, stone: 2 }, blockMaterials: { plaster: 6, brick: 1 }, houseRoofs: { gable: 1 }, roofMaterials: { tile: 5, slate: 2 }, pitch: [0.85, 1.2], balconies: 0, airConditioners: 0 };
  if (T.alpine) o.architectures.temperate = { ...o.architectures.temperate, houseMaterials: { wood: 6, plaster: 4 }, blockMaterials: { wood: 3, plaster: 3 }, houseRoofs: { gable: 1 }, roofMaterials: { slate: 4, tile: 3 }, pitch: [0.9, 1.25], balconies: 0, airConditioners: 0 };
  const plan = C.runToEnd(C.planCity(() => ({ height: 0, waterLevel: NaN }), o, null)), G = plan.graph;
  if (T.old || T.alpine) for (const b of plan.buildings) b.shops = false;
  const RISE = o.terrain.roadOffset; // the road lies this much over the ground: it becomes y = 0

  // the main street: a crossing-free stretch of a big road with the most buildings close to it; it becomes the X axis
  const mids = G.edges.map((e) => { const [a, b] = [G.nodes[e.a], G.nodes[e.b]], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; return { e, x, z, a, b, L: Math.hypot(a.x - b.x, a.z - b.z) }; });
  const score = (m) => T.alpine ? plan.buildings.filter((b) => { const c = Math.atan2(m.b.z - m.a.z, m.b.x - m.a.x), x = b.center[0] - m.x, z = b.center[1] - m.z; return b.style === "house" && Math.abs(x * Math.cos(c) + z * Math.sin(c)) < 120 && Math.abs(z * Math.cos(c) - x * Math.sin(c)) < T.band; }).length : (m.e.type === "minor" ? 0.4 : 1) * Math.min(m.L, 60) * plan.buildings.reduce((s, b) => s + (Math.hypot(b.center[0] - m.x, b.center[1] - m.z) < 45 ? (b.shops ? 3 : 1) : 0), 0.01);
  const M = mids.reduce((p, m) => (score(m) > score(p) ? m : p)), ang = Math.atan2(M.b.z - M.a.z, M.b.x - M.a.x), cs = Math.cos(ang), sn = Math.sin(ang);
  const turn = (x, z) => [x * cs + z * sn, -x * sn + z * cs], at = (x, z) => turn(x - M.x, z - M.z);

  const sets = new Map();
  /** a flat piece: corners in order, seen from its front; c = colour, uv in metres */
  const face = (mat, far, P, c, uv) => {
    const mx = P.reduce((s, p) => s + p[0], 0) / P.length, mz = P.reduce((s, p) => s + p[2], 0) / P.length, k = `${far ? "far_" : ""}${mat}|${Math.floor(mx / TILE)},${Math.floor(mz / TILE)}`;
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

  let shown = 0;
  const doors = [];
  for (const b of plan.buildings) {
    const [bx, bz] = at(...b.center), d = Math.hypot(bx, bz);
    if (d > T.far) continue;
    if (T.band) { const P = b.parts.flatMap((q) => q.tiers[0].polygon.map((v) => at(...v))); if (P.some((v) => Math.abs(v[1]) > T.band || Math.hypot(...v) < T.square)) continue; }
    shown++;
    const far = d > T.near, r = b.seed, [mat, tones] = WALLS[b.material], wall = hex(pick(tones, rand(r, 1))), flat = b.parts[0].roof === "flat", roof = hex(pick(ROOFS[b.parts[0].roof === "sawtooth" ? "metal" : flat ? "concrete" : b.roofMaterial], rand(r, 2)));
    const m = C.buildingGeometry(b, [0, 0], { wall: WHITE, roof: WHITE, overhang: o.architectures[plan.architecture].overhang, parapet: b.style === "house" ? 0 : 0.9 });
    const E = b.entrance, [ex, ez] = at(E.x, E.z), [nx, nz] = turn(E.nx, E.nz), door = b.style === "tower" || b.shops ? 1.9 : 1.05, trim = hex(b.material === "glass" ? "#44586c" : pick(["#fbf4e4", "#fbf4e4", "#5a4032", "#e8dcc4"], rand(r, 3))), glass = hex(pick(["#41607a", "#4b6d84", "#38536e"], rand(r, 4)));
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
          pane("trim", a, y - 0.1, w + 0.2, h + 0.2, 0.05, trim);
          pane("glass", a, y, w, h, 0.09, glass);
          if (shop) continue;
          pane("trim", a, y, 0.07, h, 0.12, trim); pane("trim", a, y + h * 0.55, w, 0.07, 0.12, trim);
          block("cement", far, place(a, y - 0.2, 0), U, N, w + 0.34, 0.1, 0.2, trim);
        }
        if (shop && !far && street) { // a sign board and an awning along the front
          const c = hex(pick(AWNINGS, rand(r, 5))), y = fh * 0.68 + 0.42, n = Math.max(2, Math.round(len / 0.55));
          for (let i = 0; i < n; i++) { const q = (j, dy, out) => place(((s > 0 ? j : n - j) * len) / n, y + dy, out), t = i % 2 ? c : hex("#fbf4e4"); face("cloth", far, [q(i, -0.55, 1.15), q(i + 1, -0.55, 1.15), q(i + 1, 0, 0.1), q(i, 0, 0.1)], t); face("cloth", far, [q(i, -0.78, 1.15), q(i + 1, -0.78, 1.15), q(i + 1, -0.55, 1.15), q(i, -0.55, 1.15)], t); }
          block("trim", far, place(len / 2, y + 0.02, 0), U, N, len, Math.max(0.3, fh - y + 0.1), 0.12, c.map((x) => x * 0.75));
        }
      }
      if (b.style === "tower" && !far) for (let i = 0, y = Math.max(low, b.shops ? fh : 0) + 0.1; i <= bays; i++) if (top - y > 1) pane("trim", side + i * bay, y, 0.16, top - y - 0.05, 0.14, trim);
    }
    each(flatCap ? m.simpleRoofs : m.roofs, 0, 0, (P, uv, i, A2) => { const p = Math.round(A2.facade[4 * i]); if (!p) face("roof", far, P, roof); else face(PART[p][0], far, P, hex(PART[p][1]), uv); });
    if (far) continue;
    const u = [-nz, nx], y = b.base - RISE + 0.02, H = Math.min(2.15, b.floorHeight - 0.4), foot = (a, h, out) => [ex + u[0] * a + nx * out, y + h, ez + u[1] * a + nz * out], dc = hex(pick(DOORS, rand(r, 6)));
    block("trim", far, foot(0, 0, 0), u, [nx, nz], door + 0.26, H + 0.13, 0.08, trim);
    block(door > 1.5 ? "glass" : "door", far, foot(0, 0, 0), u, [nx, nz], door, H, 0.13, door > 1.5 ? glass : dc);
    if (door > 1.5) for (const a of [-door / 2 + 0.05, 0, door / 2 - 0.05]) block("trim", far, foot(a, 0, 0), u, [nx, nz], 0.09, H, 0.17, dc);
    else { block("trim", far, foot(door * 0.34, 1, 0), u, [nx, nz], 0.07, 0.07, 0.2, hex("#e0b040")); block("cement", far, foot(0, -0.12, 0), u, [nx, nz], door + 0.6, 0.13, 0.7, hex("#c9c0b2")); }
    doors.push([ex, ez, nx, nz].map((x) => +x.toFixed(3)));
    for (const q of C.detailInstances(b, [0, 0])) {
      const g = C.detailGeometry(C.DETAIL_SHAPES[q.shape]), P = g.attributes.position, c = Math.cos(q.angle), s = Math.sin(q.angle);
      for (let t = 0; t < g.index.length; t += 3) {
        const I = [0, 1, 2].map((j) => g.index[t + j]), p = Math.round(g.attributes.facade[4 * I[0]]);
        face(PART[p]?.[0] ?? "cement", far, I.map((i) => { const X = P[3 * i] * q.width, Z = P[3 * i + 2] * q.depth, [x, z] = at(q.x + X * c - Z * s, q.z + X * s + Z * c); return [x, q.y - RISE + P[3 * i + 1] * q.height, z]; }), hex(PART[p]?.[1] ?? "#c9c0b2"));
      }
    }
  }

  // roads, and their markings laid 3 cm over them
  const R = C.roadGeometry(G, plan.profiles, [0, 0], () => 0, { kerbHeight: o.roadLook.kerbHeight, offset: RISE, deckThickness: 1.2, pierSpacing: 24 }), road = R.attributes.road;
  const near = (P) => Math.hypot(P[0][0], P[0][2]) < T.far + 20 && P.every((q) => Math.abs(q[2]) < (T.band ?? Infinity));
  each(R, 0, 0, (P, uv, i) => {
    if (!near(P)) return;
    const p = Math.round(road[4 * i + 3]), kind = ROAD[p >= 4 ? 0 : p], m = T.old && p !== 2 ? "flagstone" : (kind[Math.round(road[4 * i + 2])] ?? kind[0]), own = p === 2 || p === 3;
    face(m, false, P, own ? hex("#cfc8ba") : WHITE, P.map((q) => [q[0], q[2]]));
  });
  const LINE = hex("#f4efe0"), YELLOW = hex("#f0c040");
  if (!T.old) for (let t = 0; t < R.index.length; t += 6) {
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
  const PROP = { paint: "prop_trim", steel: "prop_panel", plastic: "prop_trim", cable: "prop_trim", wood: "prop_wood", concrete: "prop_cement", stone: "prop_cement", glass: "prop_glass", lamp: "prop_lamp", foliage: "prop_leaf", hay: "prop_trim", adobe: "prop_wall", soil: "prop_trim" };
  const flatWorld = { height: () => 0, sample: (x, z, s) => Object.assign(s, { elevation: 0, waterLevel: NaN }) }, data = C.cityData(plan, o.roads), { enabled, seed: ps, ...deco } = o.props, count = {};
  const furniture = C.decorateRoads(data.roads, { frame: flatWorld }, { ...deco, streetLights: { ...deco.streetLights, spacing: 28 }, benches: { spacing: 60 }, bins: { spacing: 50 }, seed: ps ?? o.seed }, { frame: flatWorld, lots: data.lots });
  for (const q of T.old ? [] : furniture) {
    const [x, z] = at(q.x, q.z);
    if (Math.hypot(x, z) > T.near || Math.hypot(x, z) < (T.square ?? 0) || Math.abs(z) > (T.band ?? Infinity)) continue;
    count[q.kind] = (count[q.kind] ?? 0) + 1;
    const here = new THREE.Matrix4().makeRotationY(q.yaw).setPosition(q.x, q.y, q.z);
    for (const p of C.buildProp(q).parts) {
      const g = C.shapeData(p.shape), M4 = here.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p.p), new THREE.Quaternion(...p.q), new THREE.Vector3(...p.s))), P = [];
      for (let i = 0; i < g.position.length; i += 3) { const v = new THREE.Vector3().fromArray(g.position, i).applyMatrix4(M4), [X, Z] = at(v.x, v.z); P.push([X, v.y - RISE, Z]); }
      for (let i = 0; i < g.index.length; i += 3) face(PROP[p.material], false, [0, 1, 2].map((j) => P[g.index[i + j]]), p.color);
    }
  }

  // where trees may stand: the yards, and the kerb of the paved centre. [x, z, height]
  const trees = [], boxes = plan.buildings.map((b) => b.parts[0].tiers[0].polygon.map((q) => at(...q))), cross = G.nodes.map((n) => at(n.x, n.z));
  const toWall = (x, z) => boxes.reduce((s, P) => (Math.hypot(P[0][0] - x, P[0][1] - z) > 60 ? s : Math.min(s, ...P.map((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z); }))), 99);
  const inside = (P, x, z) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return (a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !s : s; }, false), paved = new Set(plan.buildings.filter((b) => b.shops || b.style === "tower" || b.style === "shed").map((b) => plan.lots[b.lot]?.block));
  const plant = (x, z, h, gap) => { if (Math.hypot(x, z) < T.far && !trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 5) && toWall(x, z) > gap && !boxes.some((P) => inside(P, x, z))) trees.push([x, z, h].map((v) => +v.toFixed(2))); };
  plan.blocks.forEach((k) => { // the yards
    if (paved.has(k.id)) return;
    const P = k.polygon.map((q) => at(...q)), x = P.map((q) => q[0]), z = P.map((q) => q[1]), x0 = Math.min(...x), z0 = Math.min(...z), w = Math.max(...x) - x0, d = Math.max(...z) - z0;
    for (let i = 0; i < Math.min(60, (w * d) / 260); i++) { const a = x0 + w * rand(k.id, i), b = z0 + d * rand(i, k.id + 0.5); if (Math.hypot(a, b) < T.far && inside(P, a, b)) plant(a, b, 5 + 4.5 * rand(a, b), 3.2); }
  });
  mids.forEach(({ e, a, b, x, z, L }) => { // the kerb, clear of crossings and lamps
    if (!e.sidewalk || e.sidewalk < 2.4 || Math.hypot(...at(x, z)) > T.near * 1.6) return;
    const u = [(b.x - a.x) / L, (b.z - a.z) / L];
    for (let s = 9; s < L - 9; s += 15) for (const q of [-1, 1]) {
      const off = q * (e.width / 2 + 0.75), [X, Z] = at(a.x + u[0] * s - u[1] * off, a.z + u[1] * s + u[0] * off);
      if (!cross.some((c) => Math.hypot(c[0] - X, c[1] - Z) < 9) && !furniture.some((f) => { const c = at(f.x, f.z); return Math.hypot(c[0] - X, c[1] - Z) < 2.2; })) plant(X, Z, 4.4 + rand(X, Z), 1.7);
    }
  });

  if (name === "village") for (let i = 0; i < 260; i++) { // a village has no closed blocks: trees all round, clear of the roads
    const R0 = T.far * Math.sqrt(rand(i, 3)), A0 = 6.283 * rand(i, 8), x = R0 * Math.cos(A0), z = R0 * Math.sin(A0);
    const free = mids.every((m) => { const [a, b] = [at(m.a.x, m.a.z), at(m.b.x, m.b.z)], l = m.L || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z) > m.e.width / 2 + m.e.sidewalk + 2.5; });
    if (free) plant(x, z, 5 + 5 * rand(i, 1), 3.5);
  }
  // paved ground between the buildings of the centre
  for (const k of plan.blocks) {
    const P = k.polygon.map((q) => at(...q)), c = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]);
    if (Math.hypot(...c) > T.far || !paved.has(k.id)) continue;
    const up = THREE.ShapeUtils.area(P.map((q) => new THREE.Vector2(...q))) < 0 ? P : [...P].reverse();
    for (const t of THREE.ShapeUtils.triangulateShape(up.map((q) => new THREE.Vector2(...q)), [])) face("concrete", false, t.map((i) => [up[i][0], 0.1, up[i][1]]), hex("#efe8dc"), t.map((i) => up[i]));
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
  const lines = [M, ...mids.filter((m) => Math.hypot(...at(m.x, m.z)) < T.near).sort((a, b) => b.e.width - a.e.width || b.L - a.L)].flatMap(({ e }) => {
    if (used.has(e.id)) return [];
    const back = follow(e, e.b), ahead = follow(e, e.a); // both start with this road: its far half is kept once
    return [{ width: e.width, sidewalk: e.sidewalk, pts: [...back.slice(way(e, e.b).length - 1).reverse(), ...ahead.slice(1)].map((p) => p.map((x) => +x.toFixed(2))) }];
  });

  const g = new THREE.Group(), mats = new Map();
  let tris = 0;
  for (const [k, s] of sets) {
    const [mat, tile] = k.split("|"), q = new THREE.BufferGeometry(), plain = !/^(far_)?(brick|cabin_wall|asphalt|flagstone|dirt_road|concrete)$/.test(mat); tris += s.p.length / 9;
    q.setAttribute("position", new THREE.Float32BufferAttribute(s.p.map((x) => Math.round(x * 1000) / 1000), 3)); q.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(s.c), 3, true));
    if (!plain) q.setAttribute("uv", new THREE.Float32BufferAttribute(s.uv, 2));
    if (!mats.has(mat)) mats.set(mat, Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true }), { name: mat }));
    g.add(Object.assign(new THREE.Mesh(mergeVertices(q), mats.get(mat)), { name: `${mat}_${tile}` }));
  }
  fs.mkdirSync(OUT, { recursive: true });
  const glb = Buffer.from(await new GLTFExporter().parseAsync(g, { binary: true })), file = path.join(OUT, "index.json"), index = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  fs.writeFileSync(path.join(OUT, name + ".glb"), glb);
  index[name] = { near: T.near, far: T.far, ground: -RISE, streets: lines, doors, trees };
  fs.writeFileSync(file, JSON.stringify(index) + "\n");
  console.log(`${name}: ${shown} buildings, ${lines.length} streets (main ${lines[0].width} m wide), ${trees.length} trees, ${JSON.stringify(count)}, ${sets.size} meshes, ${Math.round(tris / 1000)}k triangles, ${(glb.length / 1e6).toFixed(1)} MB, materials ${[...mats.keys()].join(" ")}`);
}
