// KIT · TOY LOOK: the world as a film of painted models, the default of toonFilm. Real light on the same sets: one hard warm sun with dark shadows, blue light from the sky, light thrown back by the ground;
// no ink on the world (the people keep theirs), modelled clouds and smoke, a teal sea that reflects and takes shadows, and a picture that smears when the camera flies fast. Measured on a reference: references/toon_look.md.
import * as THREE from "three";
import { D_, LOOK_GLSL, skin, STYLE, U, VERT, toon } from "./look";
import { rng } from "./tex";

const NOISE = /* glsl */ `float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.0-15.0)+10.0), du = 30.0*f*f*(f*(f-2.0)+1.0); float a = h2(i), b = h2(i+vec2(1,0)), c = h2(i+vec2(0,1)), d = h2(i+vec2(1,1)); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y, du*vec2(b-a+(a-b-c+d)*u.y, c-a+(a-b-c+d)*u.x)); }`;
/** the sky of the look, deeper: h = height 0-1, in real light. Shared by the dome and by the sea that mirrors it */
export const TOY_SKY = /* glsl */ `${NOISE}
vec3 toySky(float h){ vec3 c = uSkyC[0]; for (int i = 1; i < 8; i++) c = mix(c, uSkyC[i], smoothstep(uSkyH[i-1], uSkyH[i], h)); c = pow(c, vec3(2.2)); return c * mix(vec3(0.92, 0.95, 0.98), vec3(0.2, 0.36, 0.74), smoothstep(0.02, 0.5, h)); }
vec3 toyWisps(vec3 c, vec3 d){ vec2 q = d.xz / (d.y + 0.16) * vec2(0.9, 2.3); float f = 0.0, a = 0.5; q += 0.6 * vec2(nd(q * 0.7).x, nd(q * 0.7 + 9.0).x); for (int i = 0; i < 5; i++) { f += a * nd(q + 3.7).x; q = q * 2.03 + 1.7; a *= 0.5; } float m = smoothstep(0.56, 0.86, f) * smoothstep(0.05, 0.25, d.y); return mix(c, pow(uCloudT, vec3(2.2)) * 0.82, 0.55 * m); }`;

/** the balls of a cloud: three to five round heaps, the highest off the middle, each with smaller and smaller billows on its upper side. One wide, the foot at y = 0 */
const billows = (seed: number) => {
  const r = rng(seed * 31 + 5), B: number[][] = [], n = 3 + (seed % 3), top = 0.32 + 0.36 * r();
  const grow = (x: number, y: number, z: number, R: number, depth: number) => { B.push([x, y, z, R]); if (!depth) return; const m = depth === 2 ? 10 : 6; for (let i = 0; i < m; i++) { const a = 2.399963 * i + 6.28 * r(), up = 0.05 + 0.92 * ((i + 0.5) / m), k = Math.sqrt(1 - up * up), q = R * (depth === 2 ? 0.4 + 0.16 * r() : 0.36 + 0.14 * r()), d = R * 0.86; grow(x + d * k * Math.cos(a), y + d * up, z + d * k * Math.sin(a) * 0.8, q, depth - 1); } };
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, h = Math.exp(-(((u - top) / 0.27) ** 2)), R = 0.075 + 0.075 * h; grow(-0.36 + 0.72 * u + 0.03 * (r() - 0.5), 0.02 + 0.1 * h, 0.05 * (r() - 0.5), R, 2); }
  for (let i = 0; i < 7; i++) { const u = i / 6; B.push([-0.375 + 0.75 * u, 0.006, 0.04 * (r() - 0.5), 0.042 + 0.036 * Math.sin(Math.PI * u) + 0.008 * r()]); }
  return B;
};
const lumps = new Map<number, THREE.BufferGeometry>();
/** a cloud as one soft body: the balls melt into each other (smooth union), the foot is nearly flat. A hull is drawn in onto that body, so it has no seams and no creases */
export const puff = (seed: number) => {
  if (lumps.has(seed)) return lumps.get(seed)!;
  const B = billows(seed), K = 0.0095;
  const F = new Float64Array(B.flat()), n = F.length, D = new Float64Array(B.length);
  const dist = (x: number, y: number, z: number, k: number) => { let near = 1e9, sum = 0; for (let i = 0, j = 0; i < n; i += 4, j++) { const a = x - F[i], b = y - F[i + 1], c = z - F[i + 2], d = (D[j] = Math.sqrt(a * a + b * b + c * c) - F[i + 3]); if (d < near) near = d; } for (let j = 0; j < D.length; j++) { const e = (near - D[j]) / k; if (e > -7) sum += Math.exp(e); } const u = near - k * Math.log(sum), f = -y - 0.012, h = Math.max(0, 0.05 - Math.abs(u - f)) / 0.05; return Math.max(u, f) + h * h * 0.05 * 0.25; };
  const NX = 170, NA = 116, P: number[] = [], N: number[] = [], I: number[] = [], e = 0.004;
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) {
    // from outside, towards the long axis of the cloud
    const t = Math.PI * (i / NX), a = (2 * Math.PI * j) / NA, cx = -0.38 * Math.cos(t), dx = -Math.cos(t), dy = Math.sin(t) * Math.cos(a), dz = Math.sin(t) * Math.sin(a), y0 = 0.045; let s = 0.3;
    for (let q = 0; q < 24; q++) { const d = dist(cx + dx * s, y0 + dy * s, dz * s, K); if (d < 0.0006) break; s -= d * 0.9; if (s < 0.002) { s = 0.002; break; } }
    const x = cx + dx * s, y = y0 + dy * s, z = dz * s, q = K * 2.2, o = dist(x, y, z, q), n = new THREE.Vector3(dist(x + e, y, z, q) - o, dist(x, y + e, z, q) - o, dist(x, y, z + e, q) - o).normalize();
    P.push(x, y, z); N.push(n.x, n.y, n.z); if (i < NX && j < NA) { const c = i * (NA + 1) + j, d = c + NA + 1; I.push(c, c + 1, d, c + 1, d + 1, d); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(I); lumps.set(seed, g); return g;
};
let puffPaint: THREE.ShaderMaterial | null = null;
export const toyCloud = (w: number, seed: number) => { const m = new THREE.Mesh(puff(seed), (puffPaint ??= toon({ color: "#f7f9ff", fog: 0.1, glow: 0.52, side: THREE.DoubleSide }))); m.scale.set(w, w, w); m.userData = { noInk: true, noAO: true }; return m; };

/** the waves: rows that roll along uDirW, each crest a little late here and there. x = height over the calm sea (0-1 of uWave), yz = its slope for a wave 1 m high */
const WAVE = /* glsl */ `uniform float uWave; const vec2 uDirW = vec2(0.32, 0.947);
float swell(vec2 q){ vec2 s = vec2(-uDirW.y, uDirW.x); float a = dot(q, uDirW), b = dot(q, s), w = a * 1.75 + 1.1 * (nd(vec2(b * 0.09, a * 0.05)).x + 0.5 * nd(vec2(b * 0.23 + 5.0, a * 0.1)).x) * 2.0 - uTime * 1.9; float k = 0.5 + 0.5 * sin(w); return k * k * (0.55 + 0.75 * nd(q * vec2(0.13, 0.13) + 3.0).x) + 0.16 * nd(q * 0.9 + uTime * 0.4).x; }`;
const nothing = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); nothing.needsUpdate = true;
/** rings round the camera: fine near by, 850 m wide */
const rings = () => { const A = 190, R = 150, p: number[] = [], ix: number[] = []; for (let j = 0; j <= R; j++) for (let i = 0; i < A; i++) { const a = (6.28319 * (i + 0.5 * (j % 2))) / A, r = 0.02 + 850 * Math.pow(j / R, 3.4); p.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (j < R) { const n = (i + 1) % A, c = j * A, d = c + A; ix.push(c + i, c + n, d + i, c + n, d + n, d + i); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(ix); return g; };

/** the sea: teal and deep, broad soft ripples, thin white strokes; it mirrors the sky and takes the shadows of ships and quays */
export const toySea = (y = 0) => {
  const mat = new THREE.ShaderMaterial({ defines: { COAT: 0 }, lights: true, uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.lights), vertexShader: VERT.replace("void main(){", `uniform float uTime; ${NOISE} ${WAVE} void main(){`).replace("#include <begin_vertex>", "#include <begin_vertex>\n  transformed.xz += cameraPosition.xz; transformed.y += uWave * swell(transformed.xz) * (1.0 - smoothstep(60.0, 220.0, length(position.xz)));"), fragmentShader: /* glsl */ `uniform sampler2D uUnder, uRip, uRipN; uniform vec4 uUnderK; uniform vec3 uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSkyC[8]; uniform float uSkyH[8], uTime; uniform vec3 uCloudT; varying vec2 vUv; varying vec3 vWp, vWn, vCol;
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LOOK_GLSL}
${TOY_SKY}
${WAVE}
float curve(vec2 q, float s, float seed){ vec3 n = nd(q * vec2(0.16, 0.5) + seed), m = nd(q * vec2(0.31, 0.42) + seed * 3.0 + uTime * 0.05); float f = n.x + 0.32 * nd(q * vec2(0.5, 1.1) - seed).x; float d = abs(fract(f * 3.0) - 0.5) / max(length(vec2(fwidth(f * 3.0))), 1e-4); return (1.0 - smoothstep(0.55 * s, 1.5 * s, d)) * smoothstep(0.56, 0.74, m.x) * smoothstep(0.5, 0.64, nd(q * vec2(0.42, 1.2) + seed * 5.0).x); }
void main(){
  vec3 E = vWp - cameraPosition; float d = length(E); vec3 V = -E / d; vec2 g = vec2(0.0), q = vWp.xz; float amp = 0.3, fr = 0.24, big = 0.0;
  for (int i = 0; i < 6; i++) { float w = 1.0 - smoothstep(18.0, 90.0, d * fr * 0.32), a = 0.5 * float(i); mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 n = nd(R * q * vec2(1.0, 1.55) * fr + uTime * vec2(0.24, 0.31) * (i % 2 == 0 ? 1.0 : -1.0) * (0.6 + 0.3 * float(i))); if (i < 3) big += (n.x - 0.5) * 0.55; g += (n.yz * R) * amp * w; amp *= 0.6; fr *= 1.95; }
  float hw = swell(q), keep = 1.0 - smoothstep(60.0, 220.0, d); vec2 gw = vec2(swell(q + vec2(0.12, 0.0)) - hw, swell(q + vec2(0.0, 0.12)) - hw) / 0.12 * uWave * keep; g = g * (1.0 - 0.35 * min(uWave, 1.0)) + gw;
  // the paint of tsl-textures: two sheets of ripples that slide over each other, and the net of light where both are bright
  vec2 r1 = q * 0.25 + uTime * vec2(0.021, 0.034), r2 = mat2(0.8, 0.6, -0.6, 0.8) * q * 0.41 - uTime * vec2(0.037, 0.018); g += (texture2D(uRipN, r1).xy + texture2D(uRipN, r2).xy - 1.0) * 0.3 * (1.0 - smoothstep(15.0, 80.0, d)); float net = smoothstep(0.15, 0.8, sqrt(max(0.0, (texture2D(uRip, r1).x * 2.0 - 1.0) * (texture2D(uRip, r2).x * 2.0 - 1.0))));
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, V), 0.02), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F *= mix(0.34, 0.2, smoothstep(10.0, 160.0, d));
  float e = clamp(V.y, 0.0, 1.0); vec3 near = pow(uSeaNear, vec3(2.2)) * vec3(1.2, 1.55, 0.95), mid = pow(uSeaMid, vec3(2.2)) * vec3(1.05, 1.12, 0.6); vec3 c = mix(mid, near, smoothstep(0.05, 0.75, e + big * 0.35)); c *= 0.86 + 0.5 * big + 0.35 * max(0.0, dot(N.xz, normalize(uSun.xz))); c *= 0.86 + 0.5 * net * (1.0 - smoothstep(20.0, 110.0, d));
  c += vec3(0.0, 0.1, 0.09) * pow(uLit, vec3(2.2)) * smoothstep(0.12, 0.42, big + 0.3 * dot(g, -normalize(E.xz)));
  float sh = getShadowMask(); c *= mix(vec3(0.16, 0.3, 0.5), vec3(1.0), sh);
  vec3 R = reflect(-V, N); R.y = abs(R.y); c = mix(c, toySky(clamp(0.22 + 0.8 * R.y, 0.0, 1.0)), F); float s = pow(max(dot(R, uSun), 0.0), 350.0) * 5.0 + 0.22 * pow(max(dot(R, uSun), 0.0), 28.0); c += pow(uLit, vec3(2.2)) * vec3(1.0, 0.86, 0.62) * s * sh;
  float lod = max(0.0, log2(max(d, 1.0) / 7.0)), l0 = floor(lod), lf = fract(lod), st = 0.0; vec2 p = q + 0.7 * g + vec2(uTime * 0.3, uTime * 0.11); for (int i = 0; i < 2; i++) { float k = pow(2.0, l0 + float(i)); st += curve(p / k, 1.0, 7.0 * (l0 + float(i))) * (i == 0 ? 1.0 - lf : lf); } st *= 1.0 - step(0.5, fwidth(l0)); /* where the size of the strokes changes, neighbours differ: that drew a dashed line across the sea */ st *= 1.0 - smoothstep(3.6, 5.2, lod);
  c = mix(c, mix(pow(uSeaStroke, vec3(2.2)), vec3(1.0, 0.88, 0.7), 0.6) * 1.05 * mix(vec3(0.4, 0.55, 0.8), vec3(1.0), sh), min(st, 1.0) * 0.62);
  // foam: on the crests, with threads that hang down the back of the wave, and where the water meets a hull or a wall
  vec2 sd = vec2(-uDirW.y, uDirW.x), fq = vec2(dot(q, sd), dot(q, uDirW)); float up_ = dot(gw, uDirW), lace = 0.5 * nd(fq * vec2(3.4, 1.1)).x + 0.3 * nd(fq * vec2(8.0, 3.0) + 7.0).x + 0.2 * nd(fq * 17.0).x, near_ = 1.0 - smoothstep(30.0, 140.0, d);
  float crest = smoothstep(0.3, 0.9, uWave) * keep * smoothstep(0.74, 0.86, hw + 0.8 * (lace - 0.5) + 0.12 * nd(fq * vec2(0.5, 0.2)).x), trail = smoothstep(0.2, 0.7, uWave) * keep * smoothstep(0.35, 0.8, hw) * smoothstep(0.6, 0.72, nd(vec2(fq.x * 5.0 + 1.5 * nd(fq * 1.3).x, fq.y * 0.8)).x) * step(0.0, up_);
  float edge = 0.0; { vec2 u = gl_FragCoord.xy * uUnderK.xy; float z = texture2D(uUnder, u).x * 2.0 - 1.0, zs = 2.0 * uUnderK.z * uUnderK.w / (uUnderK.w + uUnderK.z - z * (uUnderK.w - uUnderK.z)), zw = 1.0 / gl_FragCoord.w, deep = (zs - zw) * d / zw; float w = 0.09 + 0.2 * lace + 0.06 * sin(uTime * 1.7 + 3.0 * nd(q * 0.7).x); edge = step(0.0, zs - zw) * (1.0 - smoothstep(0.6 * w, w * 1.3, deep * mix(0.55, 1.0, V.y))); edge = max(edge, 0.8 * smoothstep(0.62, 0.7, lace) * (1.0 - smoothstep(0.2, 1.3, deep))) * (1.0 - smoothstep(40.0, 90.0, d)); }
  float foam = clamp(max(max(crest, 0.7 * trail), edge), 0.0, 1.0), specks = 0.0; { vec2 u = q * 5.0 + vec2(0.5 * uTime, 0.0), i = floor(u), f_ = fract(u) - 0.5; float a = h2(i), b = h2(i + 7.0); vec2 o_ = 0.5 * (vec2(a, b) - 0.5); specks = step(0.88, h2(i + 3.0)) * (1.0 - smoothstep(0.6, 1.0, length((f_ - o_) * vec2(1.0, 1.7)) / (0.07 + 0.13 * b))) * smoothstep(0.5, 0.75, nd(q * 0.6).x) * near_; }
  vec3 fc = mix(pow(uSeaStroke, vec3(2.2)), vec3(1.0, 0.86, 0.66), 0.75) * (0.8 + 0.7 * (lace - 0.4)) * mix(vec3(0.5, 0.64, 0.8), vec3(1.0), sh * smoothstep(-0.3, 0.3, dot(N, uSun) - 0.15)); c = mix(c, c * 0.72, smoothstep(0.02, 0.5, foam) * (1.0 - foam)); c = mix(c, fc, max(foam, 0.75 * specks));
  c = mix(c, mix(pow(uSeaFar, vec3(2.2)), toySky(0.12), 0.3), 0.7 * smoothstep(120.0, 800.0, d));
  c = pow(max(c, 0.0), vec3(0.4545)); c += glows(vec3(0.5), vWp, vec3(0.0, 1.0, 0.0)) * 0.8; gl_FragColor = vec4(c, 1.0); }` });
  Object.assign(mat.uniforms, U); const m = new THREE.Mesh(rings(), mat), uK = new THREE.Vector4(); Object.assign(mat.uniforms, { uRip: skin("water").map, uRipN: skin("water").nor, uUnder: { value: nothing }, uUnderK: { value: uK } }); m.frustumCulled = false; m.position.y = y;
  m.onBeforeRender = (gl, _s, cam) => { const D = D_.target, c = cam as THREE.PerspectiveCamera; mat.uniforms.uUnder.value = D?.depthTexture && gl.getRenderTarget() !== D ? D.depthTexture : nothing; gl.getDrawingBufferSize(sz); uK.set(1 / sz.x, 1 / sz.y, c.near, c.far); mat.uniformsNeedUpdate = true; }; m.receiveShadow = true; m.userData.noInk = true; m.renderOrder = -8; return m;
};

// ---------- the finished picture: the smear of a fast camera, a soft glow, contrast, darker corners ----------
export const CARD_LAYER = 4;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), one = new THREE.Scene().add(quad), VS = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }"; quad.frustumCulled = false;
const small = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 0 } }, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float k; void main(){ vec3 s = vec3(0.0); float w = 0.0; for (int i = -7; i <= 7; i++) { float g = exp(-float(i*i) / 18.0); vec3 c = texture2D(t, v + float(i) * d).rgb; if (k > 0.5) c *= smoothstep(0.8, 1.0, dot(c, vec3(0.3, 0.59, 0.11))); s += g * c; w += g; } gl_FragColor = vec4(s / w, 1.0); }" });
const last = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: { t: { value: null }, b: { value: null }, z: { value: null }, uBack: { value: new THREE.Matrix4() }, uRide: { value: new THREE.Matrix4() }, uWld: { value: new THREE.Matrix4() }, uMid: { value: new THREE.Vector4() }, uOn: { value: 0 } }, fragmentShader: `varying vec2 v; uniform sampler2D t, b, z; uniform mat4 uBack, uRide, uWld; uniform vec4 uMid; uniform float uOn;
  vec2 smear(vec2 u){ vec4 n = vec4(vec3(u, texture2D(z, u).x) * 2.0 - 1.0, 1.0), q = uBack * n; if (uMid.w > 0.0) { vec4 w = uWld * n; vec3 p = w.xyz / w.w - uMid.xyz; if (p.y > -0.02 && length(p) < uMid.w) q = uRide * n; } vec2 d = u - (q.xy / q.w * 0.5 + 0.5); float l = length(d); return d * min(1.0, 0.16 / max(l, 1e-5)) * 0.38 * smoothstep(0.004, 0.016, l); }
  void main(){ vec3 c = texture2D(t, v).rgb; if (uOn > 0.5) { vec2 d = smear(v); if (length(d) > 0.0012) { float j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 s = vec3(0.0); for (int i = 0; i < 20; i++) s += texture2D(t, clamp(v + d * ((float(i) + j) / 20.0 - 0.5), 0.001, 0.999)).rgb; c = s / 20.0; } }
    c += 0.3 * texture2D(b, v).rgb * (1.0 - c); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = max(mix(vec3(l), c, 1.1), 0.0); vec3 x = clamp(c, 0.0, 1.0); c = mix(c, x * x * (3.0 - 2.0 * x), 0.32); vec2 q = (v - 0.5) * vec2(0.82, 1.0); c *= 1.0 - 0.2 * smoothstep(0.34, 0.7, length(q)); gl_FragColor = vec4(c, 1.0); }` });
let shot: THREE.FramebufferTexture | null = null, B: THREE.WebGLRenderTarget[] = []; const sz = new THREE.Vector2(), M = new THREE.Matrix4();
/** before = the camera as it stood a frame earlier (null = no smear). ride = what the camera flies along with: where it is, how far it went since that frame, how large it is; it stays sharp and only the world rushes by */
export const finish = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, before: THREE.PerspectiveCamera | null, ride?: { mid: number[]; move: number[]; r: number }) => {
  gl.getDrawingBufferSize(sz); if (!shot || shot.image.width !== sz.x || shot.image.height !== sz.y) { shot?.dispose(); shot = new THREE.FramebufferTexture(sz.x, sz.y); shot.minFilter = shot.magFilter = THREE.LinearFilter; B.forEach((q) => q.dispose()); B = [0, 1].map(() => new THREE.WebGLRenderTarget(sz.x >> 2, sz.y >> 2, { depthBuffer: false })); }
  gl.copyFramebufferToTexture(shot);
  const auto = gl.autoClear, D = D_.target; last.uniforms.uOn.value = before && D ? 1 : 0;
  if (before && D) { // the people into the same depth as the world: they smear with it
    const mask = cam.layers.mask, bg = scene.background, sh = gl.shadowMap.autoUpdate; cam.layers.set(CARD_LAYER); scene.background = null; gl.shadowMap.autoUpdate = false; gl.autoClear = false; gl.setRenderTarget(D); gl.render(scene, cam); cam.layers.mask = mask; scene.background = bg; gl.shadowMap.autoUpdate = sh;
    last.uniforms.z.value = D.depthTexture; M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); last.uniforms.uBack.value.multiplyMatrices(before.projectionMatrix, before.matrixWorldInverse).multiply(M);
    last.uniforms.uMid.value.set(ride?.mid[0] ?? 0, ride?.mid[1] ?? 0, ride?.mid[2] ?? 0, ride?.r ?? 0); if (ride) { last.uniforms.uWld.value.copy(M); last.uniforms.uRide.value.multiplyMatrices(before.projectionMatrix, before.matrixWorldInverse).multiply(new THREE.Matrix4().makeTranslation(-ride.move[0], -ride.move[1], -ride.move[2])).multiply(M); }
  }
  const pass = (t: THREE.Texture, to: THREE.WebGLRenderTarget, x: number, y: number, k: number) => { quad.material = small; small.uniforms.t.value = t; small.uniforms.d.value.set(x, y); small.uniforms.k.value = k; gl.setRenderTarget(to); gl.render(one, flat); }, w = sz.x >> 2, h = sz.y >> 2;
  gl.autoClear = true; pass(shot, B[0], 1.5 / w, 0, 1); pass(B[0].texture, B[1], 0, 1.5 / h, 0); gl.setRenderTarget(null); last.uniforms.t.value = shot; last.uniforms.b.value = B[1].texture; quad.material = last; gl.render(one, flat); gl.autoClear = auto;
};
export { STYLE };
