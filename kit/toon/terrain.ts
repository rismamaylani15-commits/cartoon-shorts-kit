// KIT · TOON TERRAIN: ground and rock, the default way. The SHAPE comes from FastNoiseLite (kit/noise.ts), the SKIN from Material Maker (public/mat).
//   land({ paint: "desert", color: "#f6c98e", height: (x, z) => … })      a ground that reaches the horizon; its y at any place = height(x, z)
//   rock([x, y, z], [w, h, d], 3)      a boulder     mesa([x, y, z], radius, height, 5)      a table of rock, far away
import * as THREE from "three";
import { noise, roughen } from "../noise";
import { toon, type V3 } from "./look";
import { paint } from "./tex";
import { mesh } from "./props";

/** ridged hills that start `flat` metres from `at` and are full grown `rise` metres farther out: people act on flat ground, the horizon is closed */
export const hills = ({ seed = 11, at = [0, 0] as [number, number], flat = 17, rise = 50, h = 7, freq = 0.011 } = {}) => {
  const ridge = noise({ seed, freq, octaves: 4, fractal: "ridged", warp: 14 }), swell = noise({ seed: seed + 1, freq: freq * 3, octaves: 3 });
  return (x: number, z: number) => Math.min(1, Math.max(0, Math.hypot(x - at[0], z - at[1]) - flat) / rise) ** 1.5 * h * (0.85 + ridge(x, z) + 0.3 * swell(x, z));
};
export const land = (o: { paint?: string; color?: string; shade?: string; size?: number; cells?: number; height?: (x: number, z: number) => number } = {}) => {
  const size = o.size ?? 520, n = o.cells ?? 130, tex = paint(o.paint ?? "desert"), geo = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), P = geo.attributes.position, U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i);
    P.setY(i, o.height?.(x, z) ?? 0);
    U.setXY(i, x / tex.size[0], z / tex.size[1]);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, toon({ map: tex.map, color: o.color, shade: o.shade }));
  m.castShadow = false;
  m.userData.noInk = true;
  return m;
};
export const rock = (at: V3, size: V3, seed = 1, o: { color?: string; shade?: string } = {}) => {
  const m = mesh(roughen(new THREE.IcosahedronGeometry(1, 5), { seed, freq: 0.9, amp: 0.42, octaves: 4 }), toon({ color: o.color ?? "#b9aa9c", shade: o.shade, coat: "stone", coatK: 1.4, relief: 1.6 }), at);
  m.scale.set(...size);
  m.userData.noEdges = true;
  return m;
};
export const mesa = (at: V3, w: number, h: number, seed = 1, o: { color?: string; shade?: string } = {}) => {
  const side = [[1.25, 0], [1.06, 0.3], [0.9, 0.42], [0.87, 0.52], [0.86, 0.62], [0.78, 0.66], [0.77, 0.8], [0.76, 0.95], [0.7, 1], [0, 1]],
    cliff = paint("cliff"), m = mesh(roughen(new THREE.LatheGeometry(side.map(([a, b]) => new THREE.Vector2(a * w, b * h)), 72), { seed, freq: 0.045, amp: 0.34, octaves: 5, level: true }), toon({ map: cliff.map, color: o.color ?? "#d8794e", shade: o.shade, repeat: [Math.round((2 * Math.PI * w) / cliff.size[0] / 1.6), h / cliff.size[1]], relief: 0.6, side: THREE.DoubleSide }), at);
  m.scale.x = 1.4;
  return m;
};
