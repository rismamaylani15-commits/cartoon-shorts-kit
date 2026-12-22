// Minyak laut · THE SEA. A storm sea with real waves: the same sum of waves in the vertex shader and in waveH(), so a boat rides on what the picture shows.
// Oil damps the short waves and the breaking crests inside its patch; the long swell stays (RULES.md).
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, type V3 } from "../../kit/toon/look";
import { mesh } from "../../kit/toon/props";
import { rng } from "../../kit/toon/tex";

/** direction (rad), length (m), height of the crest over the middle (m), steepness of the crest, short = damped by oil */
const WAVES = [
  { a: 0.35, l: 31, h: 0.95, q: 1.9, short: 0 },
  { a: -0.25, l: 19, h: 0.5, q: 1.8, short: 0 },
  { a: 0.9, l: 9.5, h: 0.3, q: 2.2, short: 0.7 },
  { a: 0.1, l: 4.6, h: 0.13, q: 1.8, short: 1 },
  { a: -0.7, l: 2.6, h: 0.06, q: 1.5, short: 1 },
];
export interface Sea { /** 1 = the storm, 0.4 = after it */ storm: number; /** middle and radius of the oil (m, on the sea) */ oil: [number, number, number]; /** one great wave of its own that runs along +z: x, z of its crest, height, length (m); it breaks where there is no oil */ big?: [number, number, number, number] }
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const oiled = (s: Sea, x: number, z: number) => 1 - sm(s.oil[2] * 0.75, s.oil[2] + 0.01, Math.hypot(x - s.oil[0], z - s.oil[1]));
/** next to our own hull the sea is lower: it never comes up through the deck */
const lee = (x: number, z: number, hull: number) => 1 - hull * 0.55 * (1 - sm(0.9, 2.2, Math.hypot((x - 1) / 12, z / 3.4)));
export const waveH = (s: Sea, x: number, z: number, t: number, hull = 1) => {
  const o = oiled(s, x, z); let y = 0;
  for (const w of WAVES) { const k = (2 * Math.PI) / w.l, p = (x * Math.cos(w.a) + z * Math.sin(w.a)) * k - Math.sqrt(9.8 * k) * t, c = 0.5 + 0.5 * Math.sin(p), q = w.q + (1.05 - w.q) * o; y += w.h * (2 * Math.pow(c, q) - 0.8) * (1 - w.short * 0.94 * o) * (w.short ? s.storm : 0.35 + 0.65 * s.storm); }
  const b = s.big; return y * lee(x, z, hull) + (b ? b[2] * ridge((z - b[1]) / b[3]) * Math.exp(-(((x - b[0]) / 7) ** 2)) : 0);
};
/** a wave in section: a long back (u < 0) and a steep face */
function ridge(u: number) { return Math.exp(-((u < 0 ? u * 0.55 : u * 1.25) ** 2)); }
const n = (v: number) => v.toFixed(5);
const WAVE_GLSL = `uniform vec4 uOil; uniform vec4 uBig; uniform float uStorm, uHull;
  float oiled(vec2 p){ return 1.0 - smoothstep(uOil.z * 0.75, uOil.z + 0.01, distance(p, uOil.xy)); }
  float waveH(vec2 p, float t, float d, out float crest){ float o = oiled(p), y = 0.0, c, q, a; crest = 0.0;
  ${WAVES.map((w, i) => { const k = (2 * Math.PI) / w.l; return `c = 0.5 + 0.5 * sin(dot(p, vec2(${n(Math.cos(w.a) * k)}, ${n(Math.sin(w.a) * k)})) - ${n(Math.sqrt(9.8 * k))} * t); q = mix(${n(w.q)}, 1.05, o); a = ${n(w.h)} * (1.0 - ${n(w.short * 0.94)} * o) * ${w.short ? "uStorm" : "(0.35 + 0.65 * uStorm)"} * (1.0 - smoothstep(${n(w.l * 5)}, ${n(w.l * 16)}, d)); y += a * (2.0 * pow(c, q) - 0.8); ${i < 3 ? `crest += ${[0.62, 0.38, 0.3][i]} * pow(c, 3.0);` : ""}`; }).join("\n  ")}
  float bu = (p.y - uBig.y) / uBig.w, bk = exp(-pow(abs(bu < 0.0 ? bu * 0.55 : bu * 1.25), 2.0)) * exp(-pow((p.x - uBig.x) / 7.0, 2.0)); crest += 1.1 * smoothstep(0.55, 1.0, bk) * step(0.4, uBig.z);
  return y * (1.0 - uHull * 0.55 * (1.0 - smoothstep(0.9, 2.2, length(vec2((p.x - 1.0) / 12.0, p.y / 3.4))))) + uBig.z * bk; }`;
/** hull: 1 = our ship lies in the middle, 0 = open water there */
export const stormSea = (hull = 1) => {
  const R = 230, S = 220, p: number[] = [], ix: number[] = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) { const r = i === 0 ? 0.01 : 0.5 * i ** 0.9 * 1.0333 ** Math.max(0, i - 18), a = (j / S) * Math.PI * 2 + (i % 2) * (Math.PI / S); p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c = a + S, d = b + S; ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({
    uniforms: { uOil: { value: new THREE.Vector4(0, 0, 0, 0) }, uBig: { value: new THREE.Vector4(0, -99, 0, 1) }, uStorm: { value: 1 }, uHull: { value: hull }, uT: { value: 0 }, uFoam: { value: rgb("#f3f8f6") }, uGold: { value: rgb("#f2cf7a") } },
    vertexShader: `varying vec3 vWp; varying vec2 vP; varying vec2 vS; varying float vC; varying float vH; uniform float uT; ${WAVE_GLSL}
      void main(){ vec2 p = position.xz; float d = length(p), c, u; float h = waveH(p, uT, d, c), e = max(0.12, d * 0.012); vS = vec2(waveH(p + vec2(e, 0.0), uT, d, u) - h, waveH(p + vec2(0.0, e), uT, d, u) - h) / e; vC = c; vH = h; vP = p; vec4 w = modelMatrix * vec4(p.x, h, p.y, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; varying vec2 vP; varying vec2 vS; varying float vC; varying float vH; uniform float uT; uniform vec3 uFoam, uGold, uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSeaDark, uSkyC[8]; ${LOOK_GLSL} ${WAVE_GLSL}
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }
      void main(){
        vec3 V = vWp - cameraPosition; float d = length(V); vec3 Vn = -V / d; float near1 = smoothstep(90.0, 10.0, d), o = oiled(vP + (vn(vP * 0.5 + uT * 0.2) - 0.5) * 1.6 * step(0.1, uOil.z));
        // small tilts the grid is too coarse for: none under the oil
        vec2 g2 = vec2(fb(vP * 1.3 + uT * vec2(0.7, 0.2)) - fb(vP * 1.3 + vec2(0.35, 0.0) + uT * vec2(0.7, 0.2)), fb(vP * 1.3 + uT * vec2(0.7, 0.2)) - fb(vP * 1.3 + vec2(0.0, 0.35) + uT * vec2(0.7, 0.2))) * 0.9 * (1.0 - 0.93 * o) * (0.35 + 0.65 * uStorm);
        vec3 N = normalize(vec3(-vS.x - g2.x, 1.0, -vS.y - g2.y)); float up = clamp(0.5 + vH * 0.36, 0.0, 1.0);
        vec3 c = mix(uSeaNear, uSeaMid, smoothstep(0.15, 0.95, up)); c = mix(c, uSeaFar, smoothstep(40.0, 420.0, d) * 0.8);
        float lit = dot(N, uSun); c *= 0.72 + 0.5 * clamp(lit, 0.0, 1.0);
        c += (uSeaStroke - c) * 0.42 * smoothstep(0.62, 1.05, up) * smoothstep(-0.05, 0.4, dot(normalize(vS + 1e-4), normalize(-V.xz)) * length(vS) * 2.0) * near1;   // light through the top of a wave
        float fr = pow(1.0 - max(dot(N, Vn), 0.0), 4.0); vec3 Rr = reflect(-Vn, N); c = mix(c, mix(uSkyC[1], uSkyC[5], clamp(Rr.y * 1.8, 0.0, 1.0)), fr * (0.32 + 0.3 * o));
        // painted strokes along the wave, in the size of the picture
        float lod = max(0.0, log2(max(d, 1.0) / 7.0)), l0 = floor(lod), lf = fract(lod); for (int i = 0; i < 2; i++) { float s = pow(2.0, l0 + float(i)), a = (i == 0 ? 1.0 - lf : lf) * (1.0 - smoothstep(4.0, 5.6, lod)) * (1.0 - 0.96 * o); vec2 q = vec2(vP.x * 0.94 + vP.y * 0.34, vP.y * 0.94 - vP.x * 0.34) / s + vec2(-uT * 0.5 / s, 0.0); q += 0.35 * vec2(vn(q * 1.3), vn(q.yx * 1.3)); float k = fb(q * vec2(2.4, 0.62)); c = mix(c, uSeaDark, smoothstep(0.62, 0.67, k) * 0.5 * a); c = mix(c, uSeaStroke, smoothstep(0.335, 0.3, k) * 0.55 * a); }
        // foam: the crest breaks, and lace runs down its back
        float brk = vC * (0.72 + 0.28 * uStorm) * uStorm * (1.0 - o), lace = fb(vP * 0.9 + vec2(-uT * 0.9, 0.0)), fine = fb(vP * 3.1 + vec2(-uT * 1.3, uT * 0.2));
        float cap = smoothstep(0.80, 0.86, brk + 0.42 * (lace - 0.45)), web = smoothstep(0.05, 0.0, abs(fine - 0.5) - 0.035 * brk) * smoothstep(0.5, 0.8, brk + 0.2 * lace) * near1;
        vec3 fo = uFoam * mix(uShadeC * 1.25, uLit, 0.55 + 0.45 * smoothstep(0.35, 0.65, fine)); c = mix(c, uSeaDark, smoothstep(0.76, 0.81, brk + 0.42 * (lace - 0.45)) * 0.5); c = mix(c, fo, max(cap, web * 0.75));
        // the oil: a smooth face that mirrors the sky, slow golden and rosy bands
        if (o > 0.0) { float b = fb(vP * vec2(0.35, 0.9) + vec2(uT * 0.05, 0.0)) * 9.0; vec3 film = mix(uGold, mix(vec3(0.75, 0.55, 0.62), vec3(0.45, 0.72, 0.68), 0.5 + 0.5 * sin(b * 1.7)), 0.5 + 0.5 * sin(b)); c = mix(c, c * 0.72 + film * uLit * 0.36, o * (0.35 + 0.35 * fr)); float gl = pow(max(dot(normalize(vec3(Rr.x, abs(Rr.y), Rr.z)), uSun), 0.0), 40.0); c += uLit * gl * 0.5 * o; c = mix(c, uFoam * uLit, 0.45 * smoothstep(0.0, 0.25, o) * smoothstep(0.6, 0.3, o)); }
        c += glows(vec3(0.6), vWp, vec3(0.0, 1.0, 0.0)) * 0.8; c = mix(c, uSkyC[0], smoothstep(160.0, 900.0, d) * 0.75); gl_FragColor = vec4(c, 1.0); }`,
  });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true; me.renderOrder = -8;
  return Object.assign(me, { at: (s: Sea, t: number) => { m.uniforms.uOil.value.set(s.oil[0], s.oil[1], Math.max(0.001, s.oil[2]), 0); m.uniforms.uStorm.value = s.storm; m.uniforms.uBig.value.set(...(s.big ?? [0, -99, 0, 1])); m.uniforms.uT.value = t; } });
};

/** rain round a point: slanted strokes, thinner far away. k = how much of it falls */
export const rain = (o: { n?: number; R?: number; H?: number; seed?: number } = {}) => {
  const N = o.n ?? 700, R = o.R ?? 9, H = o.H ?? 7, r = rng(o.seed ?? 5), at: number[] = [];
  for (let i = 0; i < N; i++) at.push(r(), r(), r(), r());
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aR", new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.instanceCount = N;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 1 }, uC: { value: rgb("#dcebf2") }, uT: { value: 0 } },
    vertexShader: `attribute vec4 aR; uniform float uT, uK; varying float vA; varying float vY; void main(){ vec3 b = vec3(aR.x * 2.0 - 1.0, aR.y, aR.z * 2.0 - 1.0) * vec3(${n(R)}, ${n(H)}, ${n(R)}); vec3 c = cameraPosition; float fall = (9.0 + 4.0 * aR.w) * uT; vec3 dir = normalize(vec3(-0.42, -1.0, 0.08)); vec3 w = b + dir * fall / 1.09; w = mod(w - c + vec3(${n(R)}, ${n(H / 2)}, ${n(R)}), vec3(${n(2 * R)}, ${n(H)}, ${n(2 * R)})) - vec3(${n(R)}, ${n(H / 2)}, ${n(R)}) + c; float d = distance(w, c); vec3 side = normalize(cross(dir, c - w)); w += side * position.x * (0.0016 + 0.0009 * d) - dir * position.y * (0.32 + 0.25 * aR.w); vY = position.y; vA = step(aR.w, uK) * smoothstep(0.7, 1.8, d); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying float vA; varying float vY; uniform vec3 uC; void main(){ float a = vA * 0.5 * smoothstep(0.0, 0.3, vY) * smoothstep(1.0, 0.7, vY); if (a < 0.01) discard; gl_FragColor = vec4(uC, a); }` });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true; me.renderOrder = 6;
  return Object.assign(me, { at: (k: number, t: number) => { m.uniforms.uK.value = k; m.uniforms.uT.value = t; me.visible = k > 0.01; } });
};

/** a sheet of water that hits something: white lobes and drops flung along dir, falling back */
export const splash = (o: { at: V3; dir?: V3; R?: number; n?: number; seed?: number; life?: number }) => {
  const N = o.n ?? 90, r = rng(o.seed ?? 9), R = o.R ?? 1, d = new THREE.Vector3(...(o.dir ?? [0, 1, 0])), life = o.life ?? 1.25, g = new THREE.Group(), q = new THREE.Object3D(),
    geo = new THREE.IcosahedronGeometry(1, 2), m = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vN; void main(){ vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`, fragmentShader: `varying vec3 vN; uniform vec3 uLit, uShadeC; void main(){ float l = smoothstep(-0.25, 0.35, vN.y + 0.35 * vN.x); gl_FragColor = vec4(mix(vec3(0.42, 0.62, 0.7), vec3(0.95, 0.98, 0.98), l) * mix(vec3(1.0), uLit, 0.6), 1.0); }` });
  Object.assign(m.uniforms, U);
  const im = new THREE.InstancedMesh(geo, m, N), hull = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#21485c", side: THREE.BackSide }), N); im.frustumCulled = hull.frustumCulled = false; for (const x of [im, hull]) x.userData.noInk = x.userData.noAO = true;
  g.add(hull, im); g.position.set(...o.at);
  const B = Array.from({ length: N }, () => { const drop = r() > 0.55, v = new THREE.Vector3(r() - 0.5, (r() - 0.3) * 0.8, r() - 0.5).multiplyScalar(drop ? 3.4 : 2.0).addScaledVector(d, (drop ? 3.8 : 3.0) * (0.45 + 0.75 * r())); return { v: v.multiplyScalar(Math.sqrt(R)), s: R * (drop ? 0.025 + 0.05 * r() : 0.1 + 0.2 * r()), t0: 0.12 * r() }; });
  return Object.assign(g, { at: (t: number) => { g.visible = t > 0 && t < life + 0.15; if (!g.visible) return; B.forEach((b, i) => { const a = Math.max(0, t - b.t0), k = Math.min(1, a / 0.1) * Math.min(1, Math.max(0, (life - a) / 0.5)); q.position.set(b.v.x * a, b.v.y * a - 4.9 * a * a, b.v.z * a); q.scale.setScalar(Math.max(1e-4, b.s * k)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); q.scale.setScalar(Math.max(1e-4, (b.s + 0.012) * k)); q.updateMatrix(); hull.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = hull.instanceMatrix.needsUpdate = true; } });
};

/** a thick stream of oil from a bung to the sea: a tube along a falling arc with lumps that run down it. from() may move; k 0..1 = how far it has come */
export const pour = (color = "#e2a52c") => {
  const SEG = 90, RAD = 12, g = new THREE.BufferGeometry(), P = new Float32Array((SEG + 1) * RAD * 3), ix: number[] = [];
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + ((j + 1) % RAD); ix.push(a, a + RAD, b, b, a + RAD, b + RAD); }
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: { uC: { value: rgb(color) } }, vertexShader: `varying vec3 vN; varying vec3 vWp; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vWp; uniform vec3 uC, uLit; void main(){ vec3 V = normalize(cameraPosition - vWp), N = normalize(vN); float f = max(dot(N, V), 0.0), sp = smoothstep(0.86, 0.93, dot(reflect(-V, N), normalize(vec3(-0.3, 0.8, 0.5)))); vec3 c = uC * mix(0.62, 1.12, smoothstep(0.15, 0.75, f)); c = mix(vec3(0.2, 0.1, 0.05), c, smoothstep(0.2, 0.34, f)); c = c * mix(vec3(1.0), uLit, 0.55) + vec3(0.75, 0.68, 0.45) * sp; gl_FragColor = vec4(c, 1.0); }` });
  Object.assign(m.uniforms, U);
  const me = mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true; me.castShadow = me.receiveShadow = false;
  return Object.assign(me, { /** v = its speed at the mouth (m/s), low = where it ends */ from: (p: V3, v: V3, low: number, t: number, o: { r?: number; head?: number; tail?: number } = {}) => {
    const r = o.r ?? 0.05, T = (v[1] + Math.sqrt(v[1] * v[1] + 2 * 9.8 * Math.max(0.01, p[1] - low))) / 9.8, a0 = Math.min(T, o.tail ?? 0), a1 = Math.min(T, o.head ?? T); me.visible = a1 > a0 + 0.02; if (!me.visible) return;
    for (let i = 0; i <= SEG; i++) { const a = a0 + ((a1 - a0) * i) / SEG, vy = v[1] - 9.8 * a, vh = Math.hypot(v[0], v[2]), l = Math.hypot(vh, vy) || 1, lump = 1 + 0.2 * Math.sin(a * 34 - t * 26) + 0.12 * Math.sin(a * 61 - t * 41), end = Math.min(1, (i + 0.4) / 5, (SEG - i + 0.4) / 5), w = r * lump * end * (1 - 0.3 * (a / T)), x = p[0] + v[0] * a + 0.015 * Math.sin(a * 9 - t * 7), y = p[1] + v[1] * a - 4.9 * a * a, z = p[2] + v[2] * a, sx = vh > 0.01 ? -v[2] / vh : 1, sz = vh > 0.01 ? v[0] / vh : 0, ux = (-vy / l) * (vh > 0.01 ? v[0] / vh : 0), uy = vh / l, uz = vh > 0.01 ? (-vy / l) * (v[2] / vh) : 1;
      for (let j = 0; j < RAD; j++) { const q = (j / RAD) * Math.PI * 2, c = Math.cos(q) * w, s = Math.sin(q) * w, k = (i * RAD + j) * 3; P[k] = x + sx * c + ux * s; P[k + 1] = y + uy * s; P[k + 2] = z + sz * c + uz * s; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } });
};
