// KIT · NOISE: FastNoiseLite (MIT, npm fastnoise-lite) behind a few small helpers. Deterministic: the same seed and the same
// coordinates always give the same value, so textures, terrain and "living" motion are the same on every render.
//   const n = noise({ seed: 3, freq: 0.02, octaves: 4 });  n(x, y) → -1..1      n(x, y, z) for 3D
//   const t = tileable(n, W, H);  t(x, y) repeats seamlessly every W × H (for textures that wrap)
//   const w = wobble(7, 0.03);  w(frame) → -1..1, a slow smooth wander (flags, idle sway)
//   roughen(geometry, { seed: 4, freq: 2, amp: 0.15 })   pushes the skin of a rock, a mesa, a lump in and out along its own normals
import FastNoiseLite from "fastnoise-lite";
import type { BufferGeometry } from "three";

export type NoiseOpts = { seed?: number; freq?: number; type?: "simplex" | "perlin" | "cellular" | "value";
  octaves?: number; fractal?: "fbm" | "ridged"; gain?: number; lacunarity?: number;
  /** cellular only: what each cell returns */ cell?: "value" | "distance"; /** domain warp amplitude (0 = none) */ warp?: number };

export function noise(o: NoiseOpts = {}): (x: number, y: number, z?: number) => number {
  const n = new FastNoiseLite(o.seed ?? 1337);
  n.SetFrequency(o.freq ?? 0.01);
  n.SetNoiseType({ simplex: FastNoiseLite.NoiseType.OpenSimplex2, perlin: FastNoiseLite.NoiseType.Perlin, cellular: FastNoiseLite.NoiseType.Cellular, value: FastNoiseLite.NoiseType.ValueCubic }[o.type ?? "simplex"]);
  if ((o.octaves ?? 1) > 1) {
    n.SetFractalType(o.fractal === "ridged" ? FastNoiseLite.FractalType.Ridged : FastNoiseLite.FractalType.FBm);
    n.SetFractalOctaves(o.octaves!); n.SetFractalGain(o.gain ?? 0.5); n.SetFractalLacunarity(o.lacunarity ?? 2);
  }
  if (o.type === "cellular") n.SetCellularReturnType(o.cell === "distance" ? FastNoiseLite.CellularReturnType.Distance : FastNoiseLite.CellularReturnType.CellValue);
  const warp = o.warp ? (() => { const w = new FastNoiseLite((o.seed ?? 1337) + 1); w.SetDomainWarpType(FastNoiseLite.DomainWarpType.OpenSimplex2); w.SetDomainWarpAmp(o.warp!); w.SetFrequency(o.freq ?? 0.01); return w; })() : null;
  return (x, y, z) => {
    if (warp) { const c = z === undefined ? { x, y } : { x, y, z }; warp.DomainWrap(c); x = c.x; y = c.y; if (z !== undefined) z = (c as { z: number }).z; }
    return z === undefined ? n.GetNoise(x, y) : n.GetNoise(x, y, z);
  };
}

/** a 2D field that repeats every W × H: the four shifted copies blended by distance to the edges (no seam where a texture wraps) */
export const tileable = (f: (x: number, y: number) => number, W: number, H: number) => (x: number, y: number) => {
  const u = x / W, v = y / H;
  return (f(x, y) * (1 - u) * (1 - v) + f(x - W, y) * u * (1 - v) + f(x, y - H) * (1 - u) * v + f(x - W, y - H) * u * v) /
    Math.max(1e-6, (1 - u) * (1 - v) + u * (1 - v) + (1 - u) * v + u * v);
};

/** a smooth wander in time (frames): -1..1, a different path per seed; at the default freq it changes at most ~0.07 per frame (a swing ≈ 1 s) */
export const wobble = (seed: number, freq = 0.01) => { const n = noise({ seed, freq }); return (t: number) => n(t, seed * 17.3); };

/** fills a canvas pixel by pixel (browser): fn(x, y) → [r, g, b, a] in 0-255 */
export function paintPixels(c: HTMLCanvasElement, fn: (x: number, y: number) => [number, number, number, number]) {
  const g = c.getContext("2d")!, img = g.createImageData(c.width, c.height), d = img.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const [r, gg, b, a] = fn(x, y), i = 4 * (y * c.width + x); d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a; }
  g.putImageData(img, 0, 0);
}

/** a natural skin for modelled ground and rock: every vertex moves along its direction from the middle axis or point, by amp × its size */
export function roughen<G extends BufferGeometry>(g: G, o: NoiseOpts & { amp?: number; /** keep the heights (cliffs, trunks) */ level?: boolean } = {}): G {
  const n = noise({ octaves: 4, freq: 1, ...o }), P = g.attributes.position, amp = o.amp ?? 0.15;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + amp * n(x, y, z); P.setXYZ(i, x * k, o.level ? y : y * k, z * k); }
  g.computeVertexNormals();
  return g;
}
