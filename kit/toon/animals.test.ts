// The baked animals are whole and move: npm run test:animals
import assert from "node:assert/strict";
import fs from "node:fs";
import type { InstancedMesh } from "three";
import { loadAnimals, swarm } from "./animals";

const index = JSON.parse(fs.readFileSync("public/animals/index.json", "utf8")) as Record<string, { n: number; frames: number; index: number; scale: number; eyes: number[][][]; loop?: boolean; every?: number }>;
assert(Object.keys(index).length, "no animal is baked");
for (const [name, b] of Object.entries(index)) {
  const buf = fs.readFileSync(`public/animals/${name}.bin`), at = b.n * 6 * b.frames, bin = new Uint8Array(buf).buffer;
  assert.equal(buf.length, at + b.index * 2 + b.n * 3, `${name}: the file is cut short`);
  assert(new Uint16Array(bin, at, b.index).every((i) => i < b.n), `${name}: a triangle points outside the mesh`);
  assert.equal(b.eyes.length, b.frames, `${name}: eyes for every frame`);
  const P = new Int16Array(bin, 0, at / 2), size = b.n * 3, step = (f: number) => { let m = 0; for (let i = 0; i < size; i++) m = Math.max(m, Math.abs(P[(f + 1) * size + i] - P[f * size + i])); return m / b.scale; };
  if (b.loop) { const L = b.frames - 1; let seam = 0; for (let i = 0; i < size; i++) seam = Math.max(seam, Math.abs(P[i] - P[L * size + i])); assert(seam / b.scale < 0.2 * b.every!, `${name}: the loop jumps ${(seam / b.scale).toFixed(3)} m at its seam`); }
  const steps = Array.from({ length: b.frames - 1 }, (_, f) => step(f));
  assert(Math.min(...steps) > 0.0001 && Math.max(...steps) < 0.2 * (b.every ?? 1), `${name}: it stands still or jumps (${Math.min(...steps)} to ${Math.max(...steps)} m a frame)`);
}
// a swarm: every member stands once, in the mesh of the frame it is at; null stands nowhere
globalThis.fetch = (async (p: string) => new Response(fs.readFileSync(p))) as unknown as typeof fetch;
const main = async () => {
  await loadAnimals((p) => `public/${p}`, ["toad_hop", "toad_idle"]);
  const s = swarm(["toad_hop", "toad_idle"], 40, { keep: 0.1 }), { frames, every = 1 } = index.toad_hop, meshes = s.children as InstancedMesh[], count = () => meshes.map((m) => m.count);
  s.at((i) => (i % 4 === 3 ? null : { clip: i % 2 ? "toad_idle" : "toad_hop", f: i * 3, p: [i, 0, 0] }));
  assert.equal(count().reduce((a, b) => a + b, 0), 30, "swarm: a member is missing or stands twice");
  s.at((i) => (i ? null : { clip: "toad_hop", f: every * (frames + 1), p: [0, 0, 0] }));
  assert.deepEqual(count().map((c, k) => (c ? k : -1)).filter((k) => k >= 0), [1], "swarm: the hop does not start again after its last frame");
  console.log(`animals: PASS (${Object.keys(index).join(", ")})`);
};
void main().catch((e) => { console.error(e); process.exit(1); });
