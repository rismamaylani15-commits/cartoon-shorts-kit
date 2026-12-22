// KIT · TOON GRASS: every lawn, meadow and tuft, from threejs-worldgen (packages/grass, Apache-2.0, https://github.com/AskAlice/threejs-worldgen): its folded blade, its tufts,
// its presets, its thinning with distance and its wind. That package draws with WebGPU only; this is the same grass in the toon shader, a pure function of the film's second.
//   lawn({ preset: "lawn", height: (x, z) => … })      a grass ground that reaches the horizon, real blades around `at`
//   meadow({ preset: "toonMeadow", r: 12, bare: (x, z) => onPath(x, z) })      blades alone, on a ground you have
//   grass(n, seed, (i, r) => ({ p: [x, y, z], h: 0.3 }))      single tufts where you want them
import * as THREE from "three";
import { rgb, toon, type V3 } from "./look";
import { rng } from "./tex";

/** density = blades per m², h and w = height and width (m), vary = spread of the heights, droop, clump = share of the blades that stand in tufts, size = width of a tuft (m), dry = share of straw blades, patch = light and
 * dark areas. The last four are the package's own; `lawn` is its toonMeadow, mown */
export const GRASS = {
  lawn: { density: 340, h: 0.17, w: 0.032, vary: 0.35, droop: 0.4, clump: 0.3, size: 0.3, dry: 0, patch: 0.22, root: "#3c8a2c", tip: "#a2dc5a" },
  toonMeadow: { density: 90, h: 0.34, w: 0.05, vary: 0.35, droop: 0.35, clump: 0.4, size: 0.5, dry: 0.02, patch: 0.25, root: "#2f7d2c", tip: "#a6dc62" },
  kentuckyBluegrass: { density: 110, h: 0.4, w: 0.036, vary: 0.45, droop: 0.5, clump: 0.35, size: 0.5, dry: 0.08, patch: 0.45, root: "#2a5a1e", tip: "#78ac4a" },
  goldenSavanna: { density: 60, h: 0.8, w: 0.045, vary: 0.45, droop: 0.5, clump: 0.6, size: 0.6, dry: 0, patch: 0.35, root: "#8a6a30", tip: "#ecd07c" },
  autumnHaze: { density: 80, h: 0.4, w: 0.05, vary: 0.4, droop: 0.45, clump: 0.5, size: 0.5, dry: 0, patch: 0.5, root: "#6a4a20", tip: "#cfa850" },
};
export type GrassName = keyof typeof GRASS;

const ROWS = 3,
  /** thinning with distance: full near the people, a tenth at the edge; the blades that stay grow wider */ thin = (d: number) => 0.08 + 0.92 / (1 + (Math.max(0, d - 3) / 6) ** 2);
/** the package's blade: pinched at the root, widest a quarter up, sharp tip, folded along its middle; x -0.5 to 0.5, y 0 to 1 */
export const blade = () => {
  const p: number[] = [], id: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    const y = r / ROWS, half = 0.5 * (1 - y) ** 0.75 * (0.72 + 0.28 * Math.min(1, y / 0.25)), a = (r - 1) * 3;
    p.push(-half, y, 0, 0, y, 0, half, y, 0);
    if (r) id.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
  }
  const b = (ROWS - 1) * 3;
  p.push(0, 1, 0);
  id.push(b, b + 1, b + 3, b + 1, b + 2, b + 3);
  return { p, id };
};

const NOISE = /* glsl */ `
float gh(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float gn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + 1.0), f.x), f.y) * 2.0 - 1.0; }
vec3 patchy(vec2 p, float k){ float a = 0.6 * gn(p * 0.16) + 0.4 * gn(p * 0.55 + 7.0), b = gn(p * 0.07 + 31.0); return vec3(1.0 + a * k * 0.7) * mix(vec3(1.0), vec3(1.25, 1.1, 0.6), k * smoothstep(0.05, 0.6, b)); }`;
const uniforms = (m: THREE.ShaderMaterial, s: (typeof GRASS)[GrassName]) =>
  Object.assign(m.uniforms, { uRoot: { value: rgb(s.root) }, uTip: { value: rgb(s.tip) }, uPatch: { value: s.patch }, uDroop: { value: s.droop }, uDry: { value: s.dry } });
const swap = (src: string, ...pairs: [string, string][]) =>
  pairs.reduce((t, [a, b]) => {
    if (!t.includes(a)) throw new Error(`grass: the toon shader no longer has "${a}"`);
    return t.replace(a, () => b);
  }, src);

/** aO = root and yaw, aP = height, width, seed, how far (0 near, 1 = already the colour of the ground) */
const blades = (O: number[], P: number[], s: (typeof GRASS)[GrassName]) => {
  const g = new THREE.InstancedBufferGeometry(), b = blade(), m = toon({ side: THREE.DoubleSide, vertexColors: true });
  g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
  g.setIndex(b.id);
  g.setAttribute("aO", new THREE.InstancedBufferAttribute(new Float32Array(O), 4));
  g.setAttribute("aP", new THREE.InstancedBufferAttribute(new Float32Array(P), 4));
  g.instanceCount = O.length / 4;
  uniforms(m, s);
  m.vertexShader = swap(
    m.vertexShader,
    ["void main(){", `attribute vec4 aO, aP; uniform vec3 uRoot, uTip; uniform float uTime, uPatch, uDroop, uDry;${NOISE}\nvoid main(){`],
    [
      "#include <beginnormal_vertex>",
      /* glsl */ `float t = position.y, sd = aP.z, turn = aO.w + (fract(sd * 3.7) - 0.5) * 1.6 * t; vec2 root = (modelMatrix * vec4(aO.xyz, 1.0)).xz, wd = normalize(vec2(1.0, 0.35)), face = vec2(sin(aO.w), cos(aO.w)),
    faceT = vec2(sin(turn), cos(turn)), side = vec2(cos(turn), -sin(turn));
  float gust = clamp(0.8 * smoothstep(-0.25, 0.7, gn(root * 0.14 - wd * uTime * 0.8)) + 0.2 * sin(dot(root, wd) * 1.2 - uTime * 4.0) + 0.1, 0.0, 1.0), r = fract(sd * 7.1), fl = sin(uTime * (2.5 + 2.5 * fract(sd * 13.1)) + sd * 40.0) * (0.05 + 0.1 * gust);
  vec2 bend = normalize(mix(face, wd, 0.5) + 1e-4) * uDroop * (0.25 + 1.5 * r * r) + (wd * (gust + 0.15 + fl) + face * fl * 0.5) * 0.4;
  float am = min(length(bend), 0.9); bend = normalize(bend + 1e-5) * am;
  vec3 objectNormal = normalize(mix(vec3(faceT.x, 0.3, faceT.y) + vec3(side.x, 0.0, side.y) * position.x, vec3(wd.x * gust * 0.4, 1.0, wd.y * gust * 0.4), mix(0.72, 1.0, aP.w)));
  vec3 cb = mix(mix(uRoot, uTip, pow(t, 1.2)) * (1.0 + 0.24 * (fract(sd * 91.7) - 0.5)) * mix(0.8, 1.0, smoothstep(0.0, 0.6, t)), mix(uRoot, uTip, 0.55), aP.w);
  vCol = mix(cb, vec3(0.62, 0.5, 0.2) * (0.55 + 0.75 * t), step(1.0 - uDry, fract(sd * 53.17)) * (1.0 - aP.w)) * patchy(root, uPatch) * (1.0 + 0.22 * gust * t);`,
    ],
    [
      "#include <begin_vertex>",
      `vec2 off = side * position.x * aP.y - faceT * (1.0 - abs(position.x * 2.0)) * aP.y * 0.18 + bend * t * t * aP.x; vec3 transformed = aO.xyz + vec3(off.x, t * aP.x * sqrt(1.0 - am * am), off.y);`,
    ],
  );
  const me = new THREE.Mesh(g, m);
  me.frustumCulled = false;
  me.receiveShadow = true;
  Object.assign(me.userData, { noInk: true, noAO: true }); // the outline and the contact shade draw a mesh without its shader: they would see one blade
  return me;
};

export interface Meadow {
  preset?: GrassName;
  /** x, z of the people: thick here, thinner farther out */ at?: [number, number];
  /** how far blades stand (m) */ r?: number;
  /** m, instead of the preset's */ h?: number;
  height?: (x: number, z: number) => number;
  /** no grass here: paths, floors */ bare?: (x: number, z: number) => boolean;
  seed?: number;
  /** more or fewer blades (1 = the preset) */ thick?: number;
}
export const meadow = (o: Meadow = {}) => {
  const s = GRASS[o.preset ?? "toonMeadow"], r = rng(o.seed ?? 7), [ax, az] = o.at ?? [0, 0], R = o.r ?? 20, H = o.h ?? s.h, D = s.density * (o.thick ?? 1), O: number[] = [], P: number[] = [];
  // tuft by tuft, ring by ring: the number of blades in a ring follows its area and its distance
  for (let d = 0; d < R; d += 0.5) {
    const k = thin(d), n = Math.round(Math.PI * ((d + 0.5) ** 2 - d ** 2) * D * k), wide = Math.min(2.8, 1 / Math.sqrt(k)), far = Math.min(1, d / (R * 0.8)) ** 1.5, low = 1 - Math.max(0, (d / R - 0.7) / 0.3) * 0.85;
    for (let i = 0; i < n; ) {
      const a = r() * 2 * Math.PI, q = Math.sqrt(d * d + r() * (d + 0.25)), cx = ax + Math.cos(a) * q, cz = az + Math.sin(a) * q, tuft = r() < s.clump ? 6 : 1, tall = r();
      for (let j = 0; j < tuft; j++, i++) {
        const b = r() * 2 * Math.PI, c = tuft > 1 ? Math.sqrt(r()) * s.size * 0.5 : 0, x = cx + Math.sin(b) * c, z = cz + Math.cos(b) * c, hr = tuft > 1 ? tall * 0.65 + r() * 0.35 : r();
        if (o.bare?.(x, z)) continue;
        O.push(x, (o.height?.(x, z) ?? 0) - 0.01, z, b);
        P.push(H * (1 + (hr * 2 - 1) * s.vary) * low, (s.w * H * wide * (0.8 + 0.4 * r())) / s.h, r(), far);
      }
    }
  }
  return blades(O, P, s);
};
/** a grass ground to the horizon: plain green in the colour of the blades (no Material Maker on grass), blades around `at` */
export const lawn = (o: Meadow & { size?: number; cells?: number } = {}) => {
  const s = { ...GRASS[o.preset ?? "lawn"] }, size = o.size ?? 520, n = o.cells ?? 130, geo = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), g = new THREE.Group();
  if (o.height) for (let i = 0, p = geo.attributes.position; i < p.count; i++) p.setY(i, o.height(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  g.add(turf(geo, s, o.at, o.r), meadow({ ...o, preset: o.preset ?? "lawn" }));
  return g;
};
/** any mesh of ground in the colour of the grass that stands on it */
export const turf = (geo: THREE.BufferGeometry, preset: GrassName | (typeof GRASS)[GrassName] = "lawn", at: [number, number] = [0, 0], r = 20) => {
  const s = typeof preset === "string" ? GRASS[preset] : preset, m = toon({ relief: 0 }), me = new THREE.Mesh(geo, m);
  uniforms(m, s);
  Object.assign(m.uniforms, { uAt: { value: new THREE.Vector3(at[0], at[1], r) } });
  // the depth of the roots: darker where the blades stand thick
  m.vertexShader = swap(m.vertexShader, ["void main(){", "uniform vec3 uAt; varying float vThin; void main(){ vThin = smoothstep(0.0, 0.8, distance(position.xz, uAt.xy) / uAt.z);"]);
  m.fragmentShader = swap(
    m.fragmentShader,
    ["void main(){", `uniform vec3 uRoot, uTip; uniform float uPatch; varying float vThin;${NOISE}\nvoid main(){`],
    ["vec3 base = uColor * tx.rgb * vCol,", "vec3 base = mix(uRoot, uTip, mix(0.3, 0.55, vThin)) * patchy(vWp.xz, uPatch) * (1.0 + 0.09 * gn(vWp.xz * vec2(3.0, 7.0))),"],
  );
  me.receiveShadow = true;
  me.userData.noInk = true;
  return me;
};
/** single tufts of nine blades. place(i, r) = where, and how tall (m) */
export const grass = (n: number, seed: number, place: (i: number, r: () => number) => { p: V3; h: number }, preset: GrassName = "toonMeadow") => {
  const r = rng(seed), s = GRASS[preset], O: number[] = [], P: number[] = [];
  for (let i = 0; i < n; i++) {
    const { p, h } = place(i, r);
    for (let j = 0; j < 9; j++) {
      const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 0.35 * h;
      O.push(p[0] + Math.sin(a) * d, p[1], p[2] + Math.cos(a) * d, a);
      P.push(h * (0.55 + 0.45 * r()), (s.w / s.h) * h * (0.8 + 0.4 * r()), r(), 0);
    }
  }
  return blades(O, P, s);
};
