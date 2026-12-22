// Minyak laut · THE SKIN OF THE SEA, from very near: a block of water cut open at z = 0, ripples as high as a knee, the film of oil on top. The same height in the shader and in skinH().
import * as THREE from "three";
import { LOOK_GLSL, U, rgb } from "../../kit/toon/look";

/** rip: height of the ripples (m), rough: how broken they are 0..1, hump: the wave the wind builds [x, height, length], film: half its width round x0 */
export interface Skin { rip: number; rough: number; swell: number; hump: [number, number, number]; film: [number, number]; tiles: number }
const L = 0.95, n = (v: number) => v.toFixed(5);
/** where the top of ripple i is at t: the wind takes hold there */
export const crest = (i: number, t: number) => i * L + 0.35 * t;
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const filmAt = (s: Skin, x: number) => 1 - sm(s.film[1] - 0.55, s.film[1] + 0.05, Math.abs(x - s.film[0]));
export const skinH = (s: Skin, x: number, z: number, t: number) => {
  const p = (2 * Math.PI * (x - 0.35 * t)) / L + 0.5 * Math.sin(z * 1.1), c = 0.5 + 0.5 * Math.cos(p), o = filmAt(s, x) * sm(0, 0.3, s.film[1]);
  const y = s.rip * (c ** 1.9 - 0.36) * (1 + 0.5 * s.rough * Math.sin(x * 2.3 + t * 2.1)) + s.rip * s.rough * 0.3 * Math.sin(x * 14.5 - t * 6 + z * 3);
  const u = (x - s.hump[0]) / s.hump[2];
  return y * (1 - 0.97 * o) + s.swell * Math.sin(x * 0.55 - t * 1.25 + z * 0.12) + s.hump[1] * Math.exp(-((u < 0 ? u * 0.6 : u * 1.2) ** 2)) * (1 - 0.35 * sm(-2, -14, z));
};
const GLSL = `uniform float uT, uRip, uRough, uSwell, uTiles; uniform vec3 uHump; uniform vec2 uFilm;
  float film(float x){ return (1.0 - smoothstep(uFilm.y - 0.55, uFilm.y + 0.05, abs(x - uFilm.x))) * smoothstep(0.0, 0.3, uFilm.y); }
  float skinH(vec2 q, float far){ float p = ${n((2 * Math.PI) / L)} * (q.x - 0.35 * uT) + 0.5 * sin(q.y * 1.1), c = 0.5 + 0.5 * cos(p), o = film(q.x);
    float y = uRip * (pow(c, 1.9) - 0.36) * (1.0 + 0.5 * uRough * sin(q.x * 2.3 + uT * 2.1)) + uRip * uRough * 0.3 * sin(q.x * 14.5 - uT * 6.0 + q.y * 3.0);
    float u = (q.x - uHump.x) / uHump.z; return (y * (1.0 - 0.97 * o)) * far + uSwell * sin(q.x * 0.55 - uT * 1.25 + q.y * 0.12) + uHump.y * exp(-pow(u < 0.0 ? -u * 0.6 : u * 1.2, 2.0)) * (1.0 - 0.35 * smoothstep(-2.0, -14.0, q.y)); }`;
export const skin = () => {
  const NX = 420, NZ = 70, p: number[] = [], ix: number[] = [], X = (i: number) => { const u = (i / NX) * 2 - 1; return Math.abs(u) === 1 ? 1300 * u : 7 * u + 60 * u ** 7; }, Z = (j: number) => (j === NZ ? -1300 : -(0.09 * j + 170 * (j / NZ) ** 5)); // its rim reaches the horizon
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.push(X(i), 0, Z(j));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const top = new THREE.BufferGeometry(); top.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); top.setIndex(ix);
  const q: number[] = [], iy: number[] = []; for (let i = 0; i <= NX; i++) q.push(X(i), 1, 0, X(i), 0, 0); for (let i = 0; i < NX; i++) { const a = i * 2; iy.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const cut = new THREE.BufferGeometry(); cut.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); cut.setIndex(iy);
  const u = { uT: { value: 0 }, uRip: { value: 0 }, uRough: { value: 0 }, uSwell: { value: 0 }, uTiles: { value: 0 }, uHump: { value: new THREE.Vector3(0, 0, 1) }, uFilm: { value: new THREE.Vector2(0, 0) }, uFoam: { value: rgb("#f3f8f6") }, uGold: { value: rgb("#f7c84a") } };
  const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }`;
  const mTop = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u,
    vertexShader: `varying vec3 vWp; varying vec2 vP; varying vec2 vS; varying float vH; ${GLSL} void main(){ vec2 q = position.xz; float far = 1.0 - smoothstep(-6.0, -34.0, q.y), h = skinH(q, far); vS = vec2(skinH(q + vec2(0.04, 0.0), far) - h, skinH(q + vec2(0.0, 0.04), far) - h) / 0.04; vH = h; vP = q; vec4 w = modelMatrix * vec4(q.x, h, q.y, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; varying vec2 vP; varying vec2 vS; varying float vH; uniform vec3 uFoam, uGold, uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSeaDark, uSkyC[8]; ${LOOK_GLSL} ${GLSL} ${NOISE}
      void main(){ vec3 V = vWp - cameraPosition; float d = length(V), o = film(vP.x + (vn(vP * 2.0) - 0.5) * 0.35); vec3 Vn = -V / d, N = normalize(vec3(-vS.x, 1.0, -vS.y));
        float up = clamp(0.45 + vH * 0.9, 0.0, 1.0); vec3 c = mix(uSeaNear, uSeaMid, smoothstep(0.1, 0.8, up)); c = mix(c, uSeaFar, smoothstep(12.0, 70.0, d) * 0.7); c *= 0.74 + 0.5 * clamp(dot(N, uSun), 0.0, 1.0);
        c = mix(c, uSeaStroke, 0.5 * smoothstep(0.55, 1.0, up) * (1.0 - o));
        float k = fb(vec2(vP.x * 1.1 - uT * 0.35, vP.y * 2.6)), a = (1.0 - o) * smoothstep(24.0, 5.0, d); c = mix(c, uSeaDark, smoothstep(0.62, 0.67, k) * 0.45 * a); c = mix(c, uSeaStroke, smoothstep(0.34, 0.3, k) * 0.5 * a);
        float top1 = smoothstep(0.62, 0.7, pow(0.5 + 0.5 * cos(${n((2 * Math.PI) / L)} * (vP.x - 0.35 * uT) + 0.5 * sin(vP.y * 1.1)), 1.9) + 0.3 * (fb(vP * 3.0) - 0.5)) * uRough * (1.0 - o) * smoothstep(0.12, 0.3, uRip); c = mix(c, uFoam, top1 * 0.85);
        float hu = (vP.x - uHump.x) / uHump.z, hk = uHump.y * exp(-pow(hu < 0.0 ? -hu * 0.6 : hu * 1.2, 2.0)); c = mix(c, uFoam, smoothstep(0.62, 0.7, hk + 0.35 * (fb(vP * 2.2 - vec2(uT, 0.0)) - 0.5)) * (1.0 - o));
        float fr = pow(1.0 - max(dot(N, Vn), 0.0), 3.0); vec3 Rr = reflect(-Vn, N); c = mix(c, mix(uSkyC[1], uSkyC[5], clamp(Rr.y * 1.6, 0.0, 1.0)), fr * (0.3 + 0.35 * o));
        if (o > 0.0) { float b = fb(vP * vec2(0.5, 1.4) + vec2(uT * 0.06, 0.0)) * 10.0; vec3 f = mix(uGold, mix(vec3(0.95, 0.55, 0.66), vec3(0.4, 0.82, 0.76), 0.5 + 0.5 * sin(b * 1.6)), 0.45 + 0.45 * sin(b)); c = mix(c, c * 0.55 + f * uLit * 0.55, o * 0.75); c = mix(c, uGold * 1.1, smoothstep(0.0, 0.3, o) * smoothstep(0.75, 0.35, o)); }
        if (uTiles > 0.0) { vec2 g = vP / 0.55, q = floor(g), e = abs(fract(g) - 0.5); float ch = mod(q.x + q.y, 2.0), ln = smoothstep(0.485, 0.47, max(e.x, e.y)); vec3 tl = mix(vec3(0.35, 0.24, 0.24), mix(vec3(0.93, 0.95, 0.93), vec3(0.42, 0.72, 0.8), ch), ln) * uLit; float gl = smoothstep(0.55, 0.62, fb(vec2(vP.x * 0.9 + vP.y * 0.9, vP.y * 0.4) + uT * 0.05)); tl = mix(tl, vec3(1.0), 0.42 * gl * (0.4 + fr)); float on = smoothstep(0.0, 0.08, uTiles * 1.3 - 0.3 * vn(q * 3.7) - 0.02 * length(vP)); c = mix(c, tl, on * smoothstep(14.0, 9.0, d)); }
        c = mix(c, uSkyC[0], smoothstep(60.0, 200.0, d) * 0.8); gl_FragColor = vec4(c, 1.0); }` });
  const mCut = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...u, uInk: { value: rgb("#0b2f40") } },
    vertexShader: `varying vec3 vWp; varying float vD; varying float vX; ${GLSL} void main(){ float h = skinH(vec2(position.x, 0.0), 1.0), y = position.y > 0.5 ? h : -9.0; vD = h - y; vX = position.x; vec4 w = modelMatrix * vec4(position.x, y, 0.0, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; varying float vD; varying float vX; uniform vec3 uGold, uInk, uSeaMid, uSeaNear, uSeaStroke, uSeaDark; ${LOOK_GLSL} ${GLSL} ${NOISE}
      void main(){ float o = film(vX), dd = max(0.0, skinH(vec2(vX, 0.0), 1.0) - vWp.y), px = length(vWp - cameraPosition) * 0.0011; vec3 c = mix(uSeaMid * 1.12, uSeaNear, smoothstep(0.0, 1.1, dd)); c = mix(c, uSeaDark * 0.7, smoothstep(0.9, 4.0, dd));
        float ray = smoothstep(0.56, 0.7, vn(vec2(vX * 1.4 + dd * 0.7 + uT * 0.1, 3.0))) * exp(-dd * 0.9); c += uSeaStroke * 0.28 * ray; float k = fb(vec2(vX * 1.3 - uT * 0.2, vWp.y * 4.0)); c = mix(c, uSeaStroke, smoothstep(0.32, 0.29, k) * 0.35 * exp(-dd * 1.2));
        float th = 0.045 * o; c = mix(c, uGold * (0.85 + 0.3 * smoothstep(th, 0.0, dd)), smoothstep(th + px, th - px, dd) * step(0.01, o)); float line = smoothstep(px * 3.4, px * 2.2, dd) + smoothstep(px * 2.4, px * 1.2, abs(dd - th - px)) * step(0.3, o); c = mix(c, uInk, clamp(line, 0.0, 1.0) * 0.85); gl_FragColor = vec4(c * mix(vec3(1.0), uLit, 0.6), 1.0); }` });
  Object.assign(mTop.uniforms, U); Object.assign(mCut.uniforms, U);
  const g = new THREE.Group(); for (const m of [new THREE.Mesh(top, mTop), new THREE.Mesh(cut, mCut)]) { m.frustumCulled = false; m.userData.noInk = m.userData.noAO = true; m.renderOrder = -7; g.add(m); }
  return Object.assign(g, { at: (s: Skin, t: number) => { u.uT.value = t; u.uRip.value = s.rip; u.uRough.value = s.rough; u.uSwell.value = s.swell; u.uTiles.value = s.tiles; u.uHump.value.set(...s.hump); u.uFilm.value.set(...s.film); } });
};
