// The head and the body keep the shape measured on the references: npm run test:shape
import assert from "node:assert";
import { SHAPES, widthAt } from "./body";
import { FACE, HEAD, edgeAt } from "./head";

const near = (a: number, b: number, tol: number, what: string) => assert(Math.abs(a - b) <= tol, `${what}: ${a.toFixed(3)}, the reference has ${b}`);
const deg = Math.PI / 180;

// half width of a body in D at heights over the hem (chin at 0.92)
const BODY: [number, number][] = [[0.05, 0.215], [0.1, 0.275], [0.15, 0.305], [0.2, 0.32], [0.3, 0.332], [0.4, 0.335], [0.5, 0.333], [0.6, 0.327], [0.7, 0.313], [0.8, 0.295], [0.93, 0.252]]; // prettier-ignore
for (const [s, w] of BODY) near(widthAt(SHAPES.bean, s), w, 0.015, `body at ${s}`);
for (const [n, o] of Object.entries(SHAPES)) {
  const w = (s: number) => widthAt(o, s);
  assert(w(0.95) < 0.82 * o.low, `${n}: the shoulders draw in under the head`);
  for (let s = o.belly + 0.05; s < 0.9; s += 0.05)
    assert(w(s) >= (w(s - 0.05) + w(s + 0.05)) / 2, `${n}: the side is round at ${s.toFixed(2)}, not a straight cone`);
}

// rays from (-0.017, -0.064) to the outer edge of the ink, 0 = right, 90 = down
const RAYS: [number, number][] = [[-150, 0.451], [-120, 0.432], [-90, 0.418], [-60, 0.413], [-30, 0.456], [0, 0.515], [30, 0.536], [60, 0.543], [90, 0.551], [120, 0.537], [150, 0.494], [180, 0.483]]; // prettier-ignore
const ring = Array.from({ length: 720 }, (_, i) => edgeAt(HEAD, i * 0.5 * deg)).map(([x, y]) => [
  Math.atan2(y + 0.064, x + 0.017) / deg,
  Math.hypot(x + 0.017, y + 0.064),
]);
for (const [a, r] of RAYS) {
  const hit = ring.reduce((b, p) => (Math.abs(((p[0] - a + 540) % 360) - 180) < Math.abs(((b[0] - a + 540) % 360) - 180) ? p : b));
  near(hit[1], r, 0.012, `head at ${a}`);
}
for (let a = 0; a < 360; a += 5) {
  const [x, y] = edgeAt(FACE, a * deg),
    ink = Math.min(...ring.map(([b, r]) => Math.hypot(r * Math.cos(b * deg) - 0.017 - x, r * Math.sin(b * deg) - 0.064 - y)));
  assert(ink > 0.012 && ink < 0.085, `the ink is ${ink.toFixed(3)} D thick at ${a}`);
  if (a > 200 && a < 340) assert.deepEqual(edgeAt(HEAD, a * deg).map((v) => +v.toFixed(2)), edgeAt(HEAD, a * deg, 0, [0, 0], [1, 1]).map((v) => +v.toFixed(2)), "full cheeks leave the crown alone"); // prettier-ignore
}
console.log("shape: PASS");
