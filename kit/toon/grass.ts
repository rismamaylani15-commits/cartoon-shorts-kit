// KIT · TOON GRASS: every lawn, meadow and tuft, from threejs-worldgen (packages/grass, Apache-2.0, https://github.com/AskAlice/threejs-worldgen): its folded blade, its tufts,
// its presets, its thinning with distance and its wind. That package draws with WebGPU only; this is the same grass in the toon shader, a pure function of the film's second.
//   lawn({ preset: "lawn", height: (x, z) => … })      a grass ground that reaches the horizon, real blades around `at`
//   meadow({ preset: "toonMeadow", r: 12, bare: (x, z) => onPath(x, z) })      blades alone, on a ground you have
//   grass(n, seed, (i, r) => ({ p: [x, y, z], h: 0.3 }))      single tufts where you want them
import * as THREE from "three";
import { rgb, skin, STYLE, toon, type V3 } from "./look";
import { rng } from "./tex";

/** `lawn` and `toonMeadow` are measured on the reference (the hill with the mirror): smooth plain green, on it separate tufts of thin upright blades, dark roots #276029, tips #aad38f, and small flowers in groups.
 * density = blades per m², h and w = height and width (m), vary = spread of the heights, droop, clump = share of the blades that stand in tufts, size = width of a tuft (m), dry = share of straw blades, patch = light and
 * dark areas, lush = blades in a tuft (default 6). The last three are the package's own */
interface Style { density: number; h: number; w: number; vary: number; droop: number; clump: number; size: number; dry: number; patch: number; root: string; tip: string; lush?: number }
export const GRASS = {
  lawn: { density: 105, h: 0.2, w: 0.017, vary: 0.5, droop: 0.22, clump: 0.97, size: 0.24, dry: 0, patch: 0.1, root: "#2f8a2e", tip: "#b4e092", lush: 13 },
  toonMeadow: { density: 170, h: 0.36, w: 0.028, vary: 0.5, droop: 0.22, clump: 0.97, size: 0.3, dry: 0, patch: 0.12, root: "#2f8a2e", tip: "#b4e092", lush: 14 },
  kentuckyBluegrass: { density: 110, h: 0.4, w: 0.036, vary: 0.45, droop: 0.5, clump: 0.35, size: 0.5, dry: 0.08, patch: 0.45, root: "#2a5a1e", tip: "#78ac4a" },
  goldenSavanna: { density: 60, h: 0.8, w: 0.045, vary: 0.45, droop: 0.5, clump: 0.6, size: 0.6, dry: 0, patch: 0.35, root: "#8a6a30", tip: "#ecd07c" },
  autumnHaze: { density: 80, h: 0.4, w: 0.05, vary: 0.4, droop: 0.45, clump: 0.5, size: 0.5, dry: 0, patch: 0.5, root: "#6a4a20", tip: "#cfa850" },
};
export type GrassName = keyof typeof GRASS;
const styleOf = (n: GrassName): Style => GRASS[n];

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
const GUSTS = `${NOISE}
float gusts(vec2 p, vec2 wd, float t){ return clamp(0.8 * smoothstep(-0.25, 0.7, gn(p * 0.14 - wd * t * 0.8)) + 0.2 * sin(dot(p, wd) * 1.2 - t * 4.0) + 0.1, 0.0, 1.0); }`;
const uniforms = (m: THREE.ShaderMaterial, s: Style) =>
  Object.assign(m.uniforms, { uRoot: { value: rgb(s.root) }, uTip: { value: rgb(s.tip) }, uPatch: { value: s.patch }, uDroop: { value: s.droop }, uDry: { value: s.dry }, uGrow: { value: 1 } });
const swap = (src: string, ...pairs: [string, string][]) =>
  pairs.reduce((t, [a, b]) => {
    if (!t.includes(a)) throw new Error(`grass: the toon shader no longer has "${a}"`);
    return t.replace(a, () => b);
  }, src);

/** aO = root and yaw, aP = height, width, seed, how far (0 near, 1 = already the colour of the ground) */
const blades = (O: number[], P: number[], s: Style) => {
  const g = new THREE.InstancedBufferGeometry(), b = blade(), m = toon({ side: THREE.DoubleSide, vertexColors: true });
  g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
  g.setIndex(b.id);
  g.setAttribute("aO", new THREE.InstancedBufferAttribute(new Float32Array(O), 4));
  g.setAttribute("aP", new THREE.InstancedBufferAttribute(new Float32Array(P), 4));
  g.instanceCount = O.length / 4;
  g.userData.grass = true; // the mirror of wet.ts leaves it out
  uniforms(m, s);
  if (STYLE.toy) {
    m.uniforms.uBlade = skin("blade").map;
    m.fragmentShader = swap(m.fragmentShader, ["void main(){", "uniform sampler2D uBlade;\nvoid main(){"], ["vec3 base = uColor * tx.rgb * vCol,", "vec3 base = uColor * vCol * (1.0 + 1.3 * (texture2D(uBlade, vUv).r - 0.68)),"]);
  }
  m.vertexShader = swap(
    m.vertexShader,
    ["void main(){", `attribute vec4 aO, aP; uniform vec3 uRoot, uTip; uniform float uTime, uPatch, uDroop, uDry, uGrow;${GUSTS}\nvoid main(){`],
    [
      "#include <beginnormal_vertex>",
      /* glsl */ `float t = position.y, sd = aP.z, turn = aO.w + (fract(sd * 3.7) - 0.5) * 1.6 * t; vec2 root = (modelMatrix * vec4(aO.xyz, 1.0)).xz, wd = normalize(vec2(1.0, 0.35)), face = vec2(sin(aO.w), cos(aO.w)),
    faceT = vec2(sin(turn), cos(turn)), side = vec2(cos(turn), -sin(turn));
  float gust = gusts(root, wd, uTime), r = fract(sd * 7.1), fl = sin(uTime * (2.5 + 2.5 * fract(sd * 13.1)) + sd * 40.0) * (0.05 + 0.1 * gust);
  vec2 bend = normalize(mix(face, wd, 0.5) + 1e-4) * uDroop * (0.25 + 1.5 * r * r) + (wd * (gust + 0.15 + fl) + face * fl * 0.5) * 0.22;
  float am = min(length(bend), 0.9); bend = normalize(bend + 1e-5) * am;
  vec3 objectNormal = normalize(mix(vec3(faceT.x, 0.3, faceT.y) + vec3(side.x, 0.0, side.y) * position.x, vec3(wd.x * gust * 0.4, 1.0, wd.y * gust * 0.4), mix(0.72, 1.0, aP.w)));
  vec3 cb = mix(mix(uRoot, uTip, pow(t, 1.2)) * (1.0 + 0.5 * (fract(sd * 91.7) - 0.6)) * mix(0.8, 1.0, smoothstep(0.0, 0.6, t)), mix(uRoot, uTip, 0.24), aP.w);
  vCol = mix(cb, vec3(0.62, 0.5, 0.2) * (0.55 + 0.75 * t), step(1.0 - uDry, fract(sd * 53.17)) * (1.0 - aP.w)) * patchy(root, uPatch) * (1.0 + 0.22 * gust * t);`,
    ],
    [
      "#include <begin_vertex>",
      `float tall = aP.x * smoothstep(0.55 * fract(sd * 31.7), 0.55 * fract(sd * 31.7) + 0.45, uGrow); vec2 off = side * position.x * aP.y * smoothstep(0.0, 0.3, uGrow) - faceT * (1.0 - abs(position.x * 2.0)) * aP.y * 0.18 + bend * t * t * tall; vec3 transformed = aO.xyz + vec3(off.x, t * tall * sqrt(1.0 - am * am), off.y); vUv = vec2(position.x + 0.5, t + sd);`,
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
  /** groups of small flowers per m² near the people (default 0.45, 0 = none; meadow() itself has none: add blooms()) */ flowers?: number;
  seed?: number;
  /** more or fewer blades (1 = the preset) */ thick?: number;
}
export const meadow = (o: Meadow = {}) => {
  const s = styleOf(o.preset ?? "toonMeadow"), r = rng(o.seed ?? 7), [ax, az] = o.at ?? [0, 0], R = o.r ?? 20, H = o.h ?? s.h, D = s.density * (o.thick ?? 1), O: number[] = [], P: number[] = [];
  // tuft by tuft, ring by ring: the number of blades in a ring follows its area and its distance
  for (let d = 0; d < R; d += 0.5) {
    const k = thin(d), n = Math.round(Math.PI * ((d + 0.5) ** 2 - d ** 2) * D * k), wide = Math.min(2.8, 1 / Math.sqrt(k)), far = Math.min(1, d / (R * 0.8)) ** 1.5, low = 1 - Math.max(0, (d / R - 0.7) / 0.3) * 0.85;
    for (let i = 0; i < n; ) {
      const a = r() * 2 * Math.PI, q = Math.sqrt(d * d + r() * (d + 0.25)), cx = ax + Math.cos(a) * q, cz = az + Math.sin(a) * q, tuft = r() < s.clump ? (s.lush ?? 6) : 1, tall = r();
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
/** the shape of every ground: a square of `size` metres with its hills, and its rim drawn out flat to the end of the picture (`FAR` m), so no camera, however high, sees the ground stop */
const FAR = 1300;
export const groundGrid = (size: number, n: number, height?: (x: number, z: number) => number) => {
  const geo = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), p = geo.attributes.position, edge = size / 2 - 1e-3, out = (v: number) => (Math.abs(v) > edge ? Math.sign(v) * Math.max(FAR, size / 2) : v);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, out(p.getX(i)), height?.(p.getX(i), p.getZ(i)) ?? 0, out(p.getZ(i)));
  return geo;
};
/** a grass ground to the horizon: plain green in the colour of the blades (no tsl-textures on grass), blades around `at` */
export const lawn = (o: Meadow & { size?: number; cells?: number } = {}) => {
  const s = styleOf(o.preset ?? "lawn"), size = o.size ?? 520, n = o.cells ?? 130, geo = groundGrid(size, n, o.height), g = new THREE.Group();
  geo.computeVertexNormals();
  g.add(turf(geo, s, o.at, o.r), meadow({ ...o, preset: o.preset ?? "lawn" }));
  if (o.flowers !== 0) g.add(blooms({ ...o, h: o.h ?? s.h }));
  return g;
};
/** any mesh of ground in the colour of the grass that stands on it */
export const turf = (geo: THREE.BufferGeometry, preset: GrassName | Style = "lawn", at: [number, number] = [0, 0], r = 20) => {
  const s = typeof preset === "string" ? styleOf(preset) : preset, m = toon(STYLE.toy ? { coat: "earth", coatK: 0.7, relief: 0.5 } : { relief: 0 }), me = new THREE.Mesh(geo, m);
  uniforms(m, s);
  Object.assign(m.uniforms, { uAt: { value: new THREE.Vector3(at[0], at[1], r) } });
  // the depth of the roots: darker where the blades stand thick
  m.vertexShader = swap(m.vertexShader, ["void main(){", "uniform vec3 uAt; varying float vThin; void main(){ vThin = smoothstep(0.0, 0.8, distance(position.xz, uAt.xy) / uAt.z);"]);
  m.fragmentShader = swap(
    m.fragmentShader,
    ["void main(){", `uniform vec3 uRoot, uTip; uniform float uPatch; varying float vThin;${NOISE}\nvoid main(){`],
    ["vec3 base = uColor * tx.rgb * vCol,", "vec3 base = mix(uRoot, uTip, mix(0.16, 0.24, vThin)) * tx.rgb * patchy(vWp.xz, uPatch) * (1.0 + 0.04 * gn(vWp.xz * vec2(2.0, 5.0))),"],
  );
  me.receiveShadow = true;
  me.userData.noInk = true;
  return me;
};
/** single tufts. place(i, r) = where, and how tall (m) */
export const grass = (n: number, seed: number, place: (i: number, r: () => number) => { p: V3; h: number }, preset: GrassName = "toonMeadow") => {
  const r = rng(seed), s = styleOf(preset), O: number[] = [], P: number[] = [];
  for (let i = 0; i < n; i++) {
    const { p, h } = place(i, r);
    for (let j = 0; j < (s.lush ?? 9); j++) {
      const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 0.42 * h;
      O.push(p[0] + Math.sin(a) * d, p[1], p[2] + Math.cos(a) * d, a);
      P.push(h * (0.45 + 0.55 * r()), (s.w / s.h) * h * (0.8 + 0.4 * r()), r(), 0);
    }
  }
  return blades(O, P, s);
};

// ---------- flowers ----------
/** the flowers of the reference: petals and heart; a spike carries many small ones along its stalk */
const FLOWERS: [petal: string, heart: string, spike?: boolean][] = [
  ["#fbf8f0", "#f2b41e"], ["#f08cc8", "#8e2f62"], ["#fbf8f0", "#f2b41e"], ["#f7bd2e", "#6b3a14"], ["#f2913a", "#7a3412"], ["#8f78dc", "#6a50b8", true], ["#ee5a34", "#b83418", true],
];
const flower = (spike: boolean) => {
  // x, y on the head (in head widths), z = 0 petal, 1 heart, 2 stalk; aH = how high up the stalk its head sits, and how big
  const p: number[] = [], h: number[] = [], id: number[] = [];
  const disc = (x: number, y: number, rx: number, ry: number, turn: number, z: number, at: number, k: number) => {
    const c = p.length / 3;
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * 2 * Math.PI, u = i ? Math.cos(a) * rx : 0, v = i ? Math.sin(a) * ry : 0;
      p.push(x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn), z);
      h.push(at, k);
      if (i) id.push(c, c + i, c + (i % 10) + 1);
    }
  };
  for (const [x, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(x, t, 2); h.push(t, 1); }
  id.push(0, 1, 2, 1, 3, 2);
  for (let q = 0, heads = spike ? 9 : 1; q < heads; q++) {
    const at = spike ? 1 - q * 0.062 : 1, k = spike ? 0.3 + 0.035 * q : 1, x0 = spike ? (q % 2 ? 0.7 : -0.7) * Math.min(1, q) : 0;
    for (let i = 0; i < (spike ? 4 : 6); i++) { const a = (i / (spike ? 4 : 6)) * 2 * Math.PI + q; disc(x0 + Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0.21, 0.15, a, 0, at, k); }
    disc(x0, 0, 0.15, 0.15, 0, 1, at, k);
  }
  return { p, h, id };
};
/** flowers one by one: they face the lens like the drawings of the reference and sway with the grass. place(i, r) = the foot of the stalk; or with a height and a kind (0-6) */
export const flowers = (n: number, seed: number, place: (i: number, r: () => number) => V3 | { p: V3; h?: number; kind?: number }) => {
  const r = rng(seed), g = new THREE.Group(), all = Array.from({ length: n }, (_, i) => { const q = place(i, r), o = Array.isArray(q) ? { p: q } : q; return { h: 0.16 + 0.2 * r(), kind: Math.floor(r() * FLOWERS.length), size: 0.055 + 0.025 * r(), seed: r(), ...o }; });
  for (const spike of [false, true]) {
    const l = all.filter((q) => !!FLOWERS[q.kind % FLOWERS.length][2] === spike), b = flower(spike), geo = new THREE.InstancedBufferGeometry(), m = toon({ side: THREE.DoubleSide, vertexColors: true });
    if (!l.length) continue;
    const put = (name: string, k: number, f: (q: (typeof all)[number]) => number[]) => geo.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(f)), k)), col = (q: (typeof all)[number], k: 0 | 1) => rgb(FLOWERS[q.kind % FLOWERS.length][k]).toArray();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
    geo.setAttribute("aH", new THREE.Float32BufferAttribute(b.h, 2));
    geo.setIndex(b.id);
    put("aO", 4, (q) => [...q.p, q.seed]);
    put("aP", 2, (q) => [q.h * (spike ? 1.25 : 1), q.size]);
    put("aC", 3, (q) => col(q, 0));
    put("aM", 3, (q) => col(q, 1));
    geo.instanceCount = l.length;
    m.vertexShader = swap(
      m.vertexShader,
      ["void main(){", `attribute vec4 aO; attribute vec2 aP, aH; attribute vec3 aC, aM; uniform float uTime;${GUSTS}\nvoid main(){`],
      [
        "#include <beginnormal_vertex>",
        /* glsl */ `vec3 objectNormal = vec3(0.0, 1.0, 0.0); vec2 wd = normalize(vec2(1.0, 0.35)); vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float sd = aO.w, lean = (sd - 0.5) * 0.5; vec2 sway = wd * (gusts((modelMatrix * vec4(aO.xyz, 1.0)).xz, wd, uTime) * 0.22 + 0.03 * sin(uTime * (2.0 + sd) + sd * 40.0)) + vec2(cos(sd * 40.0), sin(sd * 40.0)) * 0.12;
  vCol = position.z > 1.5 ? vec3(0.16, 0.36, 0.1) * (0.7 + 0.5 * aH.x) : position.z > 0.5 ? aM : aC * (0.86 + 0.14 * smoothstep(0.1, 0.45, length(position.xy)));`,
      ],
      [
        "#include <begin_vertex>",
        `vec3 transformed = aO.xyz + vec3(sway.x * aH.x * aH.x * aP.x, aH.x * aP.x, sway.y * aH.x * aH.x * aP.x), hd = vec3(position.xy, 0.0);
  if (position.z > 1.5) transformed += rt * position.x * 0.0045; else { float cs = cos(lean + sd * 6.0), sn = sin(lean + sd * 6.0); hd.xy = ${spike ? "hd.xy" : "vec2(hd.x * cs - hd.y * sn, (hd.x * sn + hd.y * cs) * 0.92)"}; transformed += (rt * hd.x + up * hd.y) * aP.y * aH.y + cross(rt, up) * (0.004 + 0.003 * position.z); }`,
      ],
    );
    const me = new THREE.Mesh(geo, m);
    me.frustumCulled = false;
    me.receiveShadow = true;
    Object.assign(me.userData, { noInk: true, noAO: true });
    g.add(me);
  }
  return g;
};
/** groups of three to seven flowers of one kind, a little higher than the grass (o.h) they stand in */
export const blooms = (o: Meadow = {}) => {
  const r = rng((o.seed ?? 7) + 91), [ax, az] = o.at ?? [0, 0], R = Math.min(o.r ?? 20, 16), H = o.h ?? 0.36, L: { p: V3; h: number; kind: number }[] = [];
  for (let i = 0, n = Math.round((o.flowers ?? 0.45) * Math.PI * R * 5); i < n; i++) {
    const a = r() * 2 * Math.PI, d = R * r(), kind = Math.floor(r() * FLOWERS.length); // as many in every ring: thick near the people
    for (let j = 3 + Math.floor(r() * 5); j; j--) {
      const x = ax + Math.cos(a) * d + (r() - 0.5) * 0.6, z = az + Math.sin(a) * d + (r() - 0.5) * 0.6;
      if (!o.bare?.(x, z)) L.push({ p: [x, o.height?.(x, z) ?? 0, z], h: H * (0.75 + 0.75 * r()), kind });
    }
  }
  return flowers(L.length, 5, (i) => L[i]);
};
