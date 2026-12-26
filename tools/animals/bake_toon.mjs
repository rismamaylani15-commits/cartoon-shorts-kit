// THE ANIMALS OF THE TOON LOOK, all from procedural-animals (the default: never modelled by hand). A recipe names the species, its options and its speed; the
// library builds the animal and moves it, and this writes the skinned skin of every frame, so the toon look can paint and ink it and draw any frame by itself.
//   npm run animals [name …]      → public/animals/<name>.bin and index.json; in a film: await loadAnimals(url), animal("ular")   (kit/toon/animals.ts)
// Species: bear boar cat cheetah chicken cow crow deer dog eagle fish fox frog goat horse lion pig rabbit rat shark sheep snake spider wolf.
import fs from "node:fs";
import * as THREE from "three";
import { createAnimal } from "procedural-animals";
import toad from "./toad.mjs";

/** One entry per clip. A `loop` clip stays on the spot and repeats without a seam: "walk" at the animal's own walking speed (`gear` picks another: trot, gallop) or
 *  "idle"; the film moves it with .speed metres a frame. The others travel: speed in m/s, frames of film, pace = seconds of its life in one second of film */
const LOW = { quality: "low", seed: 3 },
  pair = (name, species, opts = {}) => ({ [`${name}_walk`]: { species, opts: { ...LOW, ...opts }, loop: "walk" }, [`${name}_idle`]: { species, opts: { ...LOW, ...opts }, loop: "idle" } });
const RECIPES = {
  ular: { species: "snake", opts: { variant: "rattlesnake", seed: 3, quality: "low" }, speed: 1.35, frames: 84, pace: 2, raw: true }, // the desert snake of shorts/api_dinamit
  ...pair("dog", "dog"), ...pair("cat", "cat"), ...pair("horse", "horse"), ...pair("cow", "cow"), ...pair("goat", "goat"), ...pair("chicken", "chicken", { variant: "red", sex: "female", age: "adult" }), ...pair("rooster", "chicken", { variant: "red", sex: "male", age: "adult" }),
};
const TOAD = { quality: "crowd", variant: "bullfrog-pale", sex: "female", age: "adult", seed: 3, overrides: { plump: 1.32, headWidth: 1.16 } };
Object.assign(RECIPES, { toad_hop: { species: toad, opts: TOAD, loop: "walk", gear: "hop" }, toad_idle: { species: toad, opts: TOAD, loop: "idle" } }); // light, for a swarm()
const FPS = 30, DIR = "public/animals", index = fs.existsSync(`${DIR}/index.json`) ? JSON.parse(fs.readFileSync(`${DIR}/index.json`, "utf8")) : {};
fs.mkdirSync(DIR, { recursive: true });
const srgb = (x) => { const c = Math.min(1, Math.max(0, x)); return c < 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RECIPES)) {
const { species, opts, loop, gear, raw, speed: SPEED = 0, frames: FRAMES = loop === "idle" ? 90 : 70, pace = 1 } = RECIPES[name] ?? {};
if (!species) throw new Error(`no recipe "${name}", there are: ${Object.keys(RECIPES).join(", ")}`);
let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); // the same crawl every time
const a = await createAnimal(species, { ...opts, worker: false, heading: Math.PI / 2 });
const base = a.object.getObjectByName("base"), g = base.geometry, A = g.attributes, n = A.position.count, U = base.material.uniforms, dqs = U.uDQ.value.image.data;
const v = (k, i) => [0, 1, 2, 3].map((c) => A[k].array[i * A[k].itemSize + c]);
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], dot = (p, q) => p.reduce((t, x, i) => t + x * q[i], 0);
const turn = (q, p) => { const c = cross(q, p), d = cross(q, [c[0] + q[3] * p[0], c[1] + q[3] * p[1], c[2] + q[3] * p[2]]); return p.map((x, i) => x + 2 * d[i]); };
/** the skin at rest, out to the middle of its coat: the toon look draws no hairs, so the coat is part of the shape. Where two surfaces hand over, one sinks under the other */
const rest = new Float32Array(A.position.array), sink = U.uSeam.value;
if (!raw) for (let i = 0; i < n; i++) {
  const N = v("normal", i), C = v("aComb", i), coat = v("aCoat", i), L = Math.min(coat[2] * U.uFurScale.value, 0.12), t = Math.min(1, Math.max(0, (0.5 - coat[3]) / Math.max(0.5 - sink.y, 1e-3)));
  for (let c = 0; c < 3; c++) rest[i * 3 + c] += N[c] * (0.5 * L - sink.x * t * t) + C[c] * 0.35 * L;
}
/** the same sum as DQS_GLSL in the library */
const skin = (i) => {
  const id = v("skinIndex", i), w = v("skinWeight", i), p = [...rest.subarray(i * 3, i * 3 + 3), 1], ps = [0, 0, 0], r = [0, 0, 0, 0], d = [0, 0, 0, 0], T = (b, k) => dqs.subarray(b * 20 + k * 4, b * 20 + k * 4 + 4), r0 = T(id[0], 0);
  let sum = 0;
  for (let j = 0; j < 4; j++) { if (w[j] <= 0) continue; sum += w[j]; const q = T(id[j], 0), e = T(id[j], 1), k = dot(q, r0) < 0 ? -w[j] : w[j]; for (let c = 0; c < 3; c++) ps[c] += w[j] * dot(T(id[j], 2 + c), p); for (let c = 0; c < 4; c++) { r[c] += k * q[c]; d[c] += k * e[c]; } }
  const L = Math.hypot(...r) || 1, R = r.map((x) => x / L), E = d.map((x) => x / L), c = cross(R, E);
  return turn(R, ps.map((x) => x / Math.max(sum, 1e-5))).map((x, k) => x + 2 * (R[3] * E[k] - E[3] * R[k] + c[k]));
};
const K = loop === "idle" ? 20 : 6, gait = loop === "walk" ? (a.gears[gear ?? "walk"] ?? 1) : SPEED, take = loop ? FRAMES + K : FRAMES;
if (gait) a.move({ speed: gait, heading: Math.PI / 2 });
for (let i = 0; i < 90; i++) a.update(1 / FPS); // up to speed first
const x0 = a.position.x, z0 = a.position.z, all = new Float32Array(n * 3 * take), SCALE = 8000, eyes = a.object.children.filter((o) => /^eye/.test(o.name)), seen = [];
for (let f = 0; f < take; f++) {
  a.object.updateMatrixWorld(true);
  for (let i = 0; i < n; i++) skin(i).forEach((x, c) => { all[(f * n + i) * 3 + c] = x - [x0, 0, z0][c]; });
  seen.push(eyes.map((e) => { e.updateWorldMatrix(true, false); e.geometry.computeBoundingSphere(); const q = e.geometry.boundingSphere.clone().applyMatrix4(e.matrixWorld); return [q.center.x - x0, q.center.y, q.center.z - z0, q.radius]; }));
  for (let k = 0; k < pace; k++) a.update(1 / FPS);
}
const goes = (a.position.x - x0) / take, w3 = n * 3; // metres a frame
let from = 0, len = take, every = 1;
if (loop) {
  // back on the spot, then the length after which it looks most like its start, and the last K frames melt into those before the start
  for (let f = 0; f < take; f++) { for (let i = 0; i < n; i++) all[(f * n + i) * 3] -= goes * f; seen[f].forEach((e) => { e[0] -= goes * f; }); }
  const gap = (L) => { let m = 0; for (const o of [0, 3]) for (let i = 0; i < w3; i += 7) m += Math.abs(all[(K + o) * w3 + i] - all[(K + o + L) * w3 + i]); return m; };
  const best = loop === "idle" ? FRAMES : Array.from({ length: FRAMES - 16 }, (_, i) => i + 12).reduce((p, L) => (gap(L) < gap(p) * 0.97 ? L : p), 12);
  every = loop === "idle" ? 5 : 2; from = K; len = best - (best % every);
  for (let j = Math.max(0, len - K); j < len; j++) {
    const u = (j - (len - K) + 1) / (K + 1), p = K + j, q = p - len;
    for (let i = 0; i < w3; i++) all[p * w3 + i] += (all[q * w3 + i] - all[p * w3 + i]) * u;
    seen[p].forEach((e, k) => e.forEach((_, c) => { e[c] += (seen[q][k][c] - e[c]) * u; }));
  }
}
const kept = Math.ceil(len / every), out = new Int16Array(w3 * kept), look = [];
for (let f = 0; f < kept; f++) {
  for (let i = 0; i < w3; i++) { const q = Math.round(all[(from + f * every) * w3 + i] * SCALE); if (Math.abs(q) > 32700) throw new Error(`${name}: goes over 4 m, store fewer frames`); out[f * w3 + i] = q; }
  look.push(seen[from + f * every].map((e) => e.map((x) => +x.toFixed(4))));
}
if (n > 65535) throw new Error(`${name}: over 65535 vertices, use a lower quality`);
// its colours: the coat, its pattern (spots, patches) and its marks; nose, lids, mouth by their material
const mark = U.uMarkColor.value.toArray(), tint = new Uint8Array(n * 3);
for (let i = 0; i < n; i++) {
  const T = v("aTint", i), P = v("aPat", i), C = v("aCoat", i), id = Math.round(T[3]), spot = C[0] < 0 ? Math.max(0, P[3]) : 0;
  let c = T.slice(0, 3).map((x, k) => x + (P[k] - x) * spot);
  if (C[1] < 0) c = mark;
  if (id === 1) c = [0.05, 0.04, 0.045].map((x, k) => x + (T[k] - x) * Math.max(U.uLeatherTint.value, U.uNoseTint.value)); else if (id === 2) c = [0.02, 0.014, 0.016]; else if (id === 3) c = [0.5, 0.12, 0.12];
  for (let k = 0; k < 3; k++) tint[i * 3 + k] = Math.round(255 * (raw ? Math.min(1, Math.max(0, T[k])) : srgb(c[k])));
}
const tri = []; // the faded half of a seam is not drawn
for (let t = 0; t < g.index.array.length; t += 3) { const q = g.index.array.subarray(t, t + 3); if (raw || q.some((i) => v("aCoat", i)[3] >= sink.y)) tri.push(...q); }
const idx = new Uint16Array(tri);
fs.writeFileSync(`${DIR}/${name}.bin`, Buffer.concat([out, idx, tint].map((b) => Buffer.from(b.buffer))));
index[name] = { n, frames: kept, index: idx.length, scale: SCALE, ...(loop ? { loop: true, every, speed: +goes.toFixed(5) } : {}), eyes: look };
console.log(name, n, "vertices", len, "frames", (fs.statSync(`${DIR}/${name}.bin`).size / 1e6).toFixed(1), "MB,", (goes * FPS).toFixed(2), "m/s, gears", JSON.stringify(a.gears), "eyes", look[0].length);
a.dispose();
}
fs.writeFileSync(`${DIR}/index.json`, JSON.stringify(index));
