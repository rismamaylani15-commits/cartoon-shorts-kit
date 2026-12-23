// Siram lava · THE THINGS: lava (crust, cracks, cut face), the volcano, its fountain and its ash, the houses and the boats. Models: tools/props/lava_*.sculta. Metres, y up.
// Skin of the lava: Material Maker (stone for the crust, coal for the glowing cracks). Shape and motion: FastNoiseLite.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { paint, rng } from "../../kit/toon/tex";
import { puff } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { noise, roughen } from "../../kit/noise";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("lava_" + n, { px, line: 1.7, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
/** uHot 1 = the crust glows in its cracks, 0 = black rock; uSnow 0..1 = snow on everything that looks up; uCool = a ball (x, y, z, radius) where water has blackened the lava; uPeak = a ball where it glows most; uFlow = metres the hot lava has flown */
export const STATE = { uHot: { value: 1 }, uSnow: { value: 0 }, uCool: { value: new THREE.Vector4(0, -99, 0, 1) }, uPeak: { value: new THREE.Vector4(0, -99, 0, 1) }, uFlow: { value: 0 } };
const NOISE = /* glsl */ `float ih(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float in3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
  return mix(mix(mix(ih(i), ih(i + e.yxx), f.x), mix(ih(i + e.xyx), ih(i + e.yyx), f.x), f.y), mix(mix(ih(i + e.xxy), ih(i + e.yxy), f.x), mix(ih(i + e.xyy), ih(i + 1.0), f.x), f.y), f.z); }
vec3 fire(float e){ return mix(mix(vec3(0.42, 0.03, 0.04), vec3(0.95, 0.2, 0.04), smoothstep(0.0, 0.4, e)), mix(vec3(1.0, 0.5, 0.08), vec3(1.0, 0.9, 0.45), smoothstep(0.65, 1.0, e)), smoothstep(0.3, 0.75, e)); }
`;
const edit = (m: THREE.Material, l: [string, string][]) => { const s = m as THREE.ShaderMaterial; for (const [a, b] of l) { if (!s.fragmentShader.includes(a)) throw new Error("the toon shader has changed: " + a); s.fragmentShader = s.fragmentShader.replace(a, b); } return s; };
const N0 = "N = normalize(vWn);", GLOW = "c = mix(c, base, uGlow);", SNOW = "float up = normalize(vWn).y; float sn = uSnow * smoothstep(0.34, 0.62, up + 0.3 * (in3(vWp * 1.7) - 0.5)); base = mix(base, mix(vec3(0.96, 0.98, 1.0), vec3(0.72, 0.78, 0.96), 0.75 * smoothstep(0.46, 0.74, in3(vWp * vec3(0.45, 0.6, 1.1) + 3.0))), sn);";
const snowed = new WeakSet<THREE.Material>();
/** any toon material that takes the winter's snow */
export const snowy = <M extends THREE.Material>(m: M): M => { if (snowed.has(m)) return m; snowed.add(m); const s = edit(m, [["void main(){", "uniform float uSnow; " + NOISE + "void main(){"], [N0, N0 + SNOW], ["if (uRelief > 0.0) {", "if (uRelief * (1.0 - sn) > 0.3) {"]]); s.uniforms.uSnow = STATE.uSnow; return m; };
/** lava with a crust: dark rock whose cracks glow. size = metres of one tile of the cracks; streams = glowing rivers that run down (the volcano); heat = how much of it is hot */
export const crust = (o: { size?: number; streams?: boolean; heat?: number; color?: string; /** the foot of the volcano */ at?: V3 } = {}) => {
  const m = toon(o.streams ? { map: paint("cliff").map, repeat: [16, 4], color: "#75647a", shade: "#352b44", relief: 1.4 } : { color: o.color ?? "#574c58", shade: "#2c2436", coat: "stone", coatK: 1.5, relief: 1.7 }), s = edit(m, [
    ["void main(){", "uniform float uHot, uSnow, uSize, uHeat; uniform vec4 uCool, uPeak; uniform vec3 uBase; uniform sampler2D uCoal; " + NOISE + "void main(){"],
    [N0, N0 + SNOW.replace("uSnow *", "uSnow * (1.0 - uHot) *")],
    [GLOW, `{ vec3 w = pow(abs(normalize(vWn)), vec3(4.0)); w /= w.x + w.y + w.z; vec3 q = vWp / uSize; q += 0.07 * vec3(in3(vWp * 2.2 / uSize * 3.0), in3(vWp * 2.2 / uSize * 3.0 + 9.0), 0.0);
      vec3 k = texture2D(uCoal, q.zy).rgb * w.x + texture2D(uCoal, q.xz).rgb * w.y + texture2D(uCoal, q.xy).rgb * w.z; float crack = smoothstep(0.42, 0.95, k.g * 0.75 + k.r * 0.3), broad = in3(vWp * 1.6 / uSize), cool = smoothstep(uCool.w, uCool.w * 0.55, distance(vWp, uCool.xyz) + 0.35 * (broad - 0.5));
      ${o.streams ? `vec3 r = vec3(normalize(vWp.xz - uBase.xz) * 7.0, (vWp.y - uBase.y) * 0.05); float st = 1.0 - smoothstep(0.02, 0.085, abs(in3(r + 0.5 * in3(r * 2.3)) - 0.5)); float e = uHot * uHeat * st * smoothstep(0.02, 0.35, (vWp.y - uBase.y) / uSize) * (0.75 + 0.5 * broad);`
        : "float e = uHot * uHeat * (1.0 - cool) * clamp(crack * (0.45 + 1.1 * broad) + 0.6 * smoothstep(0.68, 0.9, broad) + (0.3 + 0.5 * broad) * smoothstep(uPeak.w, uPeak.w * 0.35, distance(vWp, uPeak.xyz) + 0.9 * (broad - 0.5)), 0.0, 1.0);"}
      c = mix(c, fire(e), smoothstep(0.05, 0.3, e)); c += vec3(0.16, 0.035, 0.0) * uHot * uHeat * (1.0 - cool) * (0.4 + broad); }`],
  ]);
  Object.assign(s.uniforms, { uHot: STATE.uHot, uSnow: STATE.uSnow, uCool: STATE.uCool, uPeak: STATE.uPeak, uBase: { value: new THREE.Vector3(...(o.at ?? [0, 0, 0])) }, uSize: { value: o.size ?? 4.2 }, uHeat: { value: o.heat ?? 1 }, uCoal: { value: paint("coal").map } }); return s;
};
/** hot lava without a crust (the cut face, the drops): it flows along +X; dark skins drift on it */
export const magma = () => {
  const m = toon({ color: "#ff7a1a", glow: 1, relief: 0 }), s = edit(m, [["void main(){", "uniform float uFlow, uCold; " + NOISE + "void main(){"], [N0, N0 + `{ vec3 p = vec3((vWp.x - uFlow) * 1.25, vWp.y * 3.1, vWp.z * 1.25); p += 0.8 * vec3(in3(p * 0.9), in3(p * 0.9 + 5.0), 0.0); float n = 0.6 * in3(p) + 0.4 * in3(p * 2.3 + 3.0), e = 0.36 + 0.85 * n; e = mix(e, 0.1, smoothstep(0.62, 0.7, in3(p * 1.5 + 20.0)) * 0.75); base = fire(clamp(e - uCold, 0.0, 1.0)); }`]]);
  Object.assign(s.uniforms, { uFlow: STATE.uFlow, uCold: { value: 0 } }); return s;
};

const quiet = <T extends THREE.Object3D>(m: T) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.frustumCulled = false; return m; };
/** a lump of lava with a rough, round skin */
export const scoria = (seed: number) => { const g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute("uv"); g.deleteAttribute("normal"); const m = roughen(mergeVertices(g), { seed, freq: 0.9, amp: 0.55, octaves: 4 }); m.computeVertexNormals(); return m; };
/** a sheet of lava: it bulges up over the line `front` (seen from outside: left to right) and lies back to the line `back`, H m high, rising `rise` m per metre behind its toe */
export const lavaFlow = (front: [number, number][], back: [number, number][], o: { H?: number; rise?: number; seed?: number; near?: [number, number]; mat?: THREE.Material; /** loose lumps that roll before the toe */ lumps?: number } = {}) => {
  const H = o.H ?? 1.9, [nx, nz] = o.near ?? [0, 0], v = ([x, z]: [number, number]) => new THREE.Vector3(x, 0, z), A = new THREE.CatmullRomCurve3(front.map(v), false, "centripetal"), n1 = noise({ seed: o.seed ?? 5, freq: 0.32, octaves: 3 }), n2 = noise({ seed: (o.seed ?? 5) + 1, freq: 1.1, octaves: 3 }), P: number[] = [], I: number[] = [], U: number[] = [];
  const us: number[] = []; for (let u = 0; u < 1; ) { us.push(u); const p = A.getPoint(u), q = A.getPoint(Math.min(1, u + 1e-4)), speed = p.distanceTo(q) / 1e-4 || 1; u += clamp(0.022 * Math.hypot(p.x - nx, p.z - nz), 0.11, 2.6) / Math.max(speed, 20); } us.push(1);
  const arc = 11, far = 40, rows = arc + far, p = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  us.forEach((u) => {
    A.getPoint(u, p); const f = u * (back.length - 1), i = Math.min(back.length - 2, Math.floor(f)); b.copy(v(back[i])).lerp(v(back[i + 1]), f - i); d.subVectors(b, p); const L = d.length(); d.normalize();
    for (let r = 0; r < rows; r++) {
      const a = (Math.min(r, arc - 1) / (arc - 1)) * (PI / 2), toe = 0.95 * (1 - Math.cos(a)) - 0.3 * Math.sin(2 * a), w = r < arc ? 0 : (r - arc + 1) / far, s = toe + (L - 0.95) * w ** 2.4, x = p.x + d.x * s, z = p.z + d.z * s, y0 = -0.35 + (H + 0.35) * Math.sin(a) + (o.rise ?? 0.02) * Math.max(0, s - 0.95);
      const big = n1(x, y0 * 1.3, z), small = n2(x, y0, z), k = Math.min(1, r / 3), out = (0.42 * big + 0.13 * small) * k * Math.cos(a) - 0.05; P.push(x - d.x * out, y0 + (0.3 * big + 0.12 * small) * Math.sin(a) * (1 + Math.min(1.2, s * 0.03)), z - d.z * out); U.push(x, z);
    }
  });
  for (let i = 0; i < us.length - 1; i++) for (let r = 0; r < rows - 1; r++) { const q = i * rows + r; I.push(q, q + rows, q + 1, q + 1, q + rows, q + rows + 1); }
  const g = new THREE.BufferGeometry().setIndex(I); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, o.mat ?? crust()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.noInk = true;
  if (o.lumps) { const r = rng(o.seed ?? 5), im = new THREE.InstancedMesh(scoria(9), m.material, o.lumps), L = us.filter((u) => { A.getPoint(u, p); return Math.hypot(p.x - nx, p.z - nz) < 15 && Math.abs(p.x + 3.6) > 1.1; }), e = new THREE.Object3D(), q = new THREE.Vector3(); for (let i = 0; i < o.lumps; i++) { const u = L[Math.floor(r() * L.length)] ?? 0.5; A.getPoint(u, p); A.getPoint(Math.min(1, u + 0.002), q); d.subVectors(q, p).normalize(); const s = 0.1 + 0.3 * r() ** 2, w = 0.05 + 0.6 * r(); e.position.set(p.x - d.z * w, 0.3 * s, p.z + d.x * w); e.rotation.set(r() * 6, r() * 6, r() * 6); e.scale.set(s * 1.3, s, s); e.updateMatrix(); im.setMatrixAt(i, e.matrix); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.userData.noEdges = true; m.add(im); }
  return m;
};

/** the volcano: a cone with a crater, rivers of lava, a fountain and a tall cloud of ash. at(t, k): k = 0..1 how strongly it erupts */
export const volcano = (at: V3, R: number, H: number) => {
  const g = new THREE.Group(), r = rng(3), side: [number, number][] = [[1.25, -0.06], [1, 0.02], [0.82, 0.13], [0.62, 0.3], [0.46, 0.5], [0.33, 0.72], [0.24, 0.9], [0.2, 0.985], [0.175, 1], [0.14, 0.95], [0.05, 0.82], [0, 0.8]], pts = new THREE.SplineCurve(side.map(([a, b]) => new THREE.Vector2(a * R, b * H))).getPoints(46).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), geo = new THREE.LatheGeometry(pts, 110), n = noise({ seed: 8, freq: 0.045, octaves: 5, fractal: "ridged" }), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = n(x, y * 0.4, z), k = 1 + 0.16 * a; P.setXYZ(i, x * k, y + 0.05 * H * a * (y > 0.1 * H ? 1 : 0), z * k); } geo.computeVertexNormals();
  const cone = new THREE.Mesh(geo, crust({ size: H, streams: true, at })); cone.receiveShadow = true; cone.castShadow = false; cone.userData.noEdges = true; g.add(cone); g.position.set(...at);
  const hot = toon({ color: "#ffb347", glow: 1, fog: 0 }), red = toon({ color: "#ff5a1c", glow: 1, fog: 0 }), N = 230, ball = new THREE.IcosahedronGeometry(1, 1), ims = [hot, red].map((m) => quiet(new THREE.InstancedMesh(ball, m, N))), D = Array.from({ length: N }, () => ({ a: r() * 2 * PI, s: r() ** 1.6, v: 0.55 + 0.45 * r(), p: r(), z: 0.35 + r() })), q = new THREE.Object3D(), top = 0.95 * H, glare = halo("#ff7a2a", 1.5 * H, 0.85), core = halo("#ffd27a", 0.55 * H, 0.9); glare.position.set(0, top + 0.12 * H, 0.2 * R); core.position.set(0, top + 0.08 * H, 0.22 * R); g.add(...ims, glare, core);
  const ash = Array.from({ length: 26 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: "#8d7f96", low: "#5a3440" }); m.renderOrder = -4; g.add(m); return { m, u: i / 26, x: (r() - 0.5), z: r(), s: 0.7 + 0.6 * r() }; }), w = noise({ seed: 12, freq: 0.4 });
  return Object.assign(g, { at: (t: number, k = 1) => {
    ims.forEach((im, j) => { im.visible = k > 0.02; D.forEach((c, i) => { const T = 2.9, u = ((c.p + (t + j * 1.3) / T) % 1) * T, v = (0.62 + 0.12 * w(t * 1.7, j * 9)) * H * c.v * Math.sqrt(k), y = v * u - 0.21 * H * u * u, x = c.s * 0.16 * H * u; q.position.set(Math.cos(c.a) * x, top + y, Math.sin(c.a) * x); const s = (0.011 + 0.011 * c.z) * H * (1 - 0.6 * (u / T)) * (y > -0.35 * H ? 1 : 0) * clamp(k * 3); q.scale.set(s * 0.8, s * 1.25, s * 0.8); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; });
    for (const [h, a] of [[glare, 0.85], [core, 0.95]] as const) (h.material as THREE.ShaderMaterial).uniforms.uA.value = a * k * (0.9 + 0.1 * w(t * 5, 3));
    for (const c of ash) { const u = (c.u + t * 0.018) % 1, s = H * (0.32 + 1.15 * u) * c.s; c.m.position.set(H * (0.95 * u ** 1.6 + 0.26 * c.x * (0.3 + u)), top + H * (0.1 + 1.55 * u), -0.1 * R - 0.25 * R * c.z); c.m.scale.set(s, s, 1); const uf = (c.m.material as THREE.ShaderMaterial).uniforms; uf.uA.value = 0.92 * Math.min(1, u * 9) * Math.min(1, (1 - u) * 4) * (0.12 + 0.88 * k); }
  } });
};

/** a fisherman's house in a colour of its own; it wears the snow */
export const house = (p: V3, ry: number, wall: string, roof: string, s = 1) => { const m = thing("house", p, ry, s, 2.2, { house: toon({ color: wall }), roof_sheet: toon({ color: roof, spec: 0.25 }) }); m.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && me.userData.paint) snowy(me.material as THREE.Material); }); return m; };
/** the dipper, held at the end of its handle: put the group on the hand, the cup points to +X */
export const dipper = (s = 1.15) => { const g = new THREE.Group(), c = thing("gayung", [0.29 * s, -0.06 * s, 0], PI, s, 3); g.add(c); return g; };
export const boat = (p: V3, ry: number, color: string, s = 1) => { const m = thing("boat", p, ry, s, 2.2, { boat_paint: toon({ color, spec: 0.4 }), pane_lit: toon({ color: "#ffd98a", glow: 0.55 }) }); return m; };
