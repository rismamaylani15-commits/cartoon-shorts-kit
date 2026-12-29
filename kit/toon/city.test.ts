// The baked towns: npm run test:city   main street through the origin (or the market square round it), doors on their houses and off the road, trees off the road, only paints and coats that are allowed
import assert from "node:assert/strict";
import fs from "node:fs";
import { BLOCK, layout } from "./metropolis";

interface Plan { blocks?: { w: number; d: number; h: number; style: string }[]; near: number; far: number; streets: { width: number; sidewalk: number; pts: [number, number][] }[]; doors: number[][]; trees: number[][]; square?: [number, number][]; /** a village round a green: the origin lies on the grass */ green?: [number, number] }
const index = JSON.parse(fs.readFileSync("public/city/index.json", "utf8")) as Record<string, Plan>, src = fs.readFileSync("kit/toon/city.ts", "utf8");
const away = (x: number, z: number, pts: [number, number][]) =>
  Math.min(...pts.slice(1).map((b, i) => { const a = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z); }));
const PAINTED = ["asphalt", "dirt_road", "flagstone", "concrete", "brick", "cabin_wall"]; // ground, walls, stone and wood: all else is plain or a coat
for (const [name, p] of Object.entries(index)) {
  if (p.blocks) { // the instanced city: always the same, thousands of houses, none in a street or in its neighbour
    const { houses, cells } = layout(p.blocks, 1400, 1), size = p.blocks, PX = BLOCK.w + BLOCK.street, PZ = BLOCK.d + BLOCK.street, rows = new Map<string, number[][]>();
    assert.deepEqual(houses, layout(p.blocks, 1400, 1).houses); assert(houses.length > 3000 && cells.some((c) => c.park), `${name}: ${houses.length} houses`);
    for (const h of houses) {
      const { w, d } = size[h.kind], i = Math.floor(h.x / PX), j = Math.floor(h.z / PZ), out = h.turn ? -1 : 1, off = h.x - (i + 0.5) * PX, back = (h.z - out * d - (j + 0.5) * PZ) * out, key = `${i},${j},${out}`, row = rows.get(key) ?? [];
      assert(Math.abs(off) + w / 2 <= BLOCK.w / 2 + 0.01, `${name}: a house in the street`); assert(back > -8, `${name}: a house deep in the one behind it (${back.toFixed(1)})`);
      assert(row.every((q) => Math.abs(q[0] - h.x) > (q[1] + w) / 2), `${name}: two houses in one place`); row.push([h.x, w]); rows.set(key, row);
    }
    continue;
  }
  const main = p.streets[0], b = fs.readFileSync(`public/city/${name}.glb`), g = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()) as { materials: { name: string }[]; accessors: { max?: number[] }[]; nodes: { name: string; mesh?: number }[]; meshes: { primitives: { attributes: Record<string, number> }[] }[] };
  assert(b.length < 10e6, `${name}: ${(b.length / 1e6).toFixed(1)} MB`);
  if (p.square) {
    const s = p.square, turn = s.map((a, i) => { const c = s[(i + 1) % s.length]; return Math.sign(a[0] * (c[1] - a[1]) - a[1] * (c[0] - a[0])); });
    assert(turn.every((v) => v === turn[0]), `${name}: the origin is not on the market square`);
    for (const [x, z] of p.doors) assert(Math.hypot(x, z) > 12, `${name}: a door in the middle of the square at ${x}, ${z}`);
  } else if (p.green) { const d = Math.min(...p.streets.map((s) => away(0, 0, s.pts) - s.width / 2)); assert(d > 3 && d < 25, `${name}: the origin is not on the green, ${d.toFixed(1)} from the lane`); }
  else assert(away(0, 0, main.pts) < 0.5, `${name}: the main street misses the origin`);
  for (const [x, z] of p.doors) assert(away(x, z, main.pts) > main.width / 2 + main.sidewalk - 0.3, `${name}: a door on the street at ${x}, ${z}`);
  for (const [x, z] of p.trees) assert(away(x, z, main.pts) > main.width / 2 + 0.4, `${name}: a tree on the road at ${x}, ${z}`);
  for (const { name: m } of g.materials) { const k = m.replace(/^(far|prop)_/, ""); assert(PAINTED.includes(k) || new RegExp(`\\b${k}: [({]`).test(src), `${name}: nothing paints "${m}"`); }
  const paved = g.nodes.some((q) => /^(asphalt|dirt_road)/.test(q.name ?? "")), road = g.nodes.filter((q) => (paved ? /^(asphalt|dirt_road)/ : /^flagstone/).test(q.name ?? "") && q.mesh !== undefined).map((q) => g.accessors[g.meshes[q.mesh!].primitives[0].attributes.POSITION]);
  assert(road.length && (paved ? road.every((a) => Math.abs(a.max![1]) < 0.02) : road.some((a) => Math.abs(a.max![1]) < 0.02) && road.every((a) => a.max![1] < 0.18) /* cobbled streets and pavements of one stone */), `${name}: the road is not at y = 0`);
}
console.log(`city: PASS (${Object.keys(index).join(", ")})`);
