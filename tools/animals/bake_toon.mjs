// THE ANIMALS OF THE TOON LOOK, all from procedural-animals (the default: never modelled by hand). A recipe names the species, its options and its speed; the
// library builds the animal and moves it, and this writes the skinned skin of every frame, so the toon look can paint and ink it and draw any frame by itself.
//   npm run animals [name …]      → public/animals/<name>.bin and index.json; in a film: await loadAnimals(url), animal("ular")   (kit/toon/animals.ts)
// Species: bear boar cat cheetah chicken cow crow deer dog eagle fish fox frog goat horse lion pig rabbit rat shark sheep snake spider wolf.
import fs from "node:fs";
import * as THREE from "three";
import { createAnimal } from "procedural-animals";

/** speed: m/s asked of the animal; frames: stored frames, one per frame of film; pace: seconds of the animal's life in one second of film */
const RECIPES = {
  ular: { species: "snake", opts: { variant: "rattlesnake", seed: 3, quality: "low" }, speed: 1.35, frames: 84, pace: 2 }, // the desert snake of shorts/api_dinamit
};
const FPS = 30, DIR = "public/animals", index = fs.existsSync(`${DIR}/index.json`) ? JSON.parse(fs.readFileSync(`${DIR}/index.json`, "utf8")) : {};
fs.mkdirSync(DIR, { recursive: true });
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RECIPES)) {
const { species, opts, speed: SPEED, frames: FRAMES, pace } = RECIPES[name];
let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); // the same crawl every time
const a = await createAnimal("snake", { variant: "rattlesnake", seed: 3, quality: "low", worker: false, heading: Math.PI / 2 });
const base = a.object.getObjectByName("base"), g = base.geometry, A = g.attributes, n = A.position.count, dqs = base.material.uniforms.uDQ.value.image.data;
const v = (k, i) => [0, 1, 2, 3].map((c) => A[k].array[i * A[k].itemSize + c]);
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], dot = (p, q) => p.reduce((t, x, i) => t + x * q[i], 0);
const turn = (q, p) => { const c = cross(q, p), d = cross(q, [c[0] + q[3] * p[0], c[1] + q[3] * p[1], c[2] + q[3] * p[2]]); return p.map((x, i) => x + 2 * d[i]); };
/** the same sum as DQS_GLSL in the library */
const skin = (i) => {
  const id = v("skinIndex", i), w = v("skinWeight", i), p = [...v("position", i).slice(0, 3), 1], ps = [0, 0, 0], r = [0, 0, 0, 0], d = [0, 0, 0, 0], T = (b, k) => dqs.subarray(b * 20 + k * 4, b * 20 + k * 4 + 4), r0 = T(id[0], 0);
  let sum = 0;
  for (let j = 0; j < 4; j++) { if (w[j] <= 0) continue; sum += w[j]; const q = T(id[j], 0), e = T(id[j], 1), k = dot(q, r0) < 0 ? -w[j] : w[j]; for (let c = 0; c < 3; c++) ps[c] += w[j] * dot(T(id[j], 2 + c), p); for (let c = 0; c < 4; c++) { r[c] += k * q[c]; d[c] += k * e[c]; } }
  const L = Math.hypot(...r) || 1, R = r.map((x) => x / L), E = d.map((x) => x / L), c = cross(R, E);
  return turn(R, ps.map((x) => x / Math.max(sum, 1e-5))).map((x, k) => x + 2 * (R[3] * E[k] - E[3] * R[k] + c[k]));
};
a.move({ speed: SPEED, heading: Math.PI / 2 });
for (let i = 0; i < 90; i++) a.update(1 / FPS); // up to speed first
const x0 = a.position.x, z0 = a.position.z, out = new Int16Array(n * 3 * FRAMES), SCALE = 8000, eyes = a.object.children.filter((o) => /^eye/.test(o.name)), look = [];
for (let f = 0; f < FRAMES; f++) {
  a.object.updateMatrixWorld(true);
  for (let i = 0; i < n; i++) skin(i).forEach((x, c) => { const q = Math.round((x - [x0, 0, z0][c]) * SCALE); if (Math.abs(q) > 32700) throw new Error(`${name}: goes over 4 m, store fewer frames`); out[(f * n + i) * 3 + c] = q; });
  look.push(eyes.map((e) => { e.updateWorldMatrix(true, false); e.geometry.computeBoundingSphere(); const q = e.geometry.boundingSphere.clone().applyMatrix4(e.matrixWorld); return [q.center.x - x0, q.center.y, q.center.z - z0, q.radius].map((x) => +x.toFixed(4)); }));
  for (let k = 0; k < pace; k++) a.update(1 / FPS);
}
if (n > 65535) throw new Error(`${name}: over 65535 vertices, use a lower quality`);
const tint = new Uint8Array(n * 3).map((_, k) => Math.round(255 * Math.min(1, Math.max(0, A.aTint.array[Math.floor(k / 3) * 4 + (k % 3)])))), idx = new Uint16Array(g.index.array);
fs.writeFileSync(`${DIR}/${name}.bin`, Buffer.concat([out, idx, tint].map((b) => Buffer.from(b.buffer))));
index[name] = { n, frames: FRAMES, index: idx.length, scale: SCALE, eyes: look };
console.log(name, n, "vertices", (fs.statSync(`${DIR}/${name}.bin`).size / 1e6).toFixed(1), "MB, goes", (a.position.x - x0).toFixed(2), "m, tints", new Set(Array.from({ length: n }, (_, i) => tint.slice(i * 3, i * 3 + 3).join())).size, "eyes", JSON.stringify(look[0]));
a.dispose();
}
fs.writeFileSync(`${DIR}/index.json`, JSON.stringify(index));
