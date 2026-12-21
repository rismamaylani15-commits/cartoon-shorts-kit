// kit/noise.ts self-check:  npx esbuild kit/noise.test.ts --bundle --platform=node --outfile=out/noise.test.cjs --log-level=error && node out/noise.test.cjs
import assert from "node:assert";
import { noise, tileable, wobble } from "./noise";
const a = noise({ seed: 5, freq: 0.05, octaves: 3, warp: 8 }), b = noise({ seed: 5, freq: 0.05, octaves: 3, warp: 8 }), c = noise({ seed: 6, freq: 0.05, octaves: 3 });
assert.equal(a(12.3, 4.5), b(12.3, 4.5), "same seed, same value");
assert.notEqual(a(12.3, 4.5), c(12.3, 4.5), "another seed, another field");
const t = tileable(noise({ seed: 2, freq: 0.02 }), 256, 64);
for (const y of [0, 10, 33, 63]) assert.ok(Math.abs(t(0, y) - t(256, y)) < 1e-9, "wraps in x");
for (const x of [0, 50, 200]) assert.ok(Math.abs(t(x, 0) - t(x, 64)) < 1e-9, "wraps in y");
const w = wobble(3); let max = 0; for (let f = 0; f < 600; f++) { const v = w(f); assert.ok(v >= -1 && v <= 1); if (f) max = Math.max(max, Math.abs(v - w(f - 1))); }
assert.ok(max < 0.1, `wobble is smooth frame to frame (${max.toFixed(3)})`);
console.log("noise: PASS");
