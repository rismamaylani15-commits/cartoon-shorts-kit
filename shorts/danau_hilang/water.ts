// Danau hilang · THE WATER of the lake. A calm lake, a whirlpool or a muddy rest: height and picture come from the same numbers, so what floats rides on what is seen.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, type V3 } from "../../kit/toon/look";
import { rng } from "../../kit/toon/tex";

/** level = height of the water (m, 0 = full), whirl = 0..1 how deep the funnel at the origin is, spin = how far it has turned (rad), mud = 0..1, wind = height of the ripples */
export interface Lake { level: number; whirl: number; spin: number; mud: number; wind?: number }
const DEEP = 13, WIDE = 7.5;
/** depth of the funnel r metres from its middle */
const funnel = (r: number) => DEEP / (1 + (r / WIDE) ** 1.7);
export const lakeH = (s: Lake, x: number, z: number, t: number) => {
  const r = Math.hypot(x, z), w = s.wind ?? 1;
  return s.level - s.whirl * funnel(r) + w * (0.05 * Math.sin(x * 0.9 + t * 1.3) + 0.04 * Math.sin(z * 1.3 - t * 1.7 + x * 0.4)) + s.whirl * 0.5 * Math.sin(2 * Math.atan2(z, x) + 5 * Math.log(r + 1) - s.spin * 2) * Math.min(1, r / 9) * Math.exp(-r / 40);
};
/** where something that circles is: `turns` further along on a circle r metres wide */
export const onWhirl = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];

const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }`;
const HEIGHT = `uniform float uLevel, uWhirl, uSpin, uWind, uT;
  float lakeH(vec2 p){ float r = length(p), a = atan(p.y, p.x); return uLevel - uWhirl * ${DEEP.toFixed(1)} / (1.0 + pow(r / ${WIDE.toFixed(1)}, 1.7)) + uWind * (0.05 * sin(p.x * 0.9 + uT * 1.3) + 0.04 * sin(p.y * 1.3 - uT * 1.7 + p.x * 0.4)) + uWhirl * 0.5 * sin(2.0 * a + 5.0 * log(r + 1.0) - uSpin * 2.0) * min(1.0, r / 9.0) * exp(-r / 40.0); }`;
/** the lake: a disc of radius R; the shore rises through it */
/** the pattern on the water, turned and moved: [cos, sin, x, z]; the last picture of a film lies over the first with it */
export type Move = [number, number, number, number];
export const lakeWater = (R: number) => {
  const N = 150, S = 192, p: number[] = [], ix: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j < S; j++) { const r = 0.02 + R * (i / N) ** 1.8, a = (j / S) * Math.PI * 2; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S); ix.push(a, b, a + S, b, b + S, a + S); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uLevel: { value: 0 }, uWhirl: { value: 0 }, uSpin: { value: 0 }, uWind: { value: 1 }, uMud: { value: 0 }, uT: { value: 0 }, uMove: { value: new THREE.Vector4(1, 0, 0, 0) }, uFoam: { value: rgb("#f6faf6") }, uMudC: { value: rgb("#a98a5e") } },
    vertexShader: `varying vec3 vWp; varying vec2 vS; ${HEIGHT} void main(){ vec2 p = position.xz; float h = lakeH(p), e = max(0.08, length(p) * 0.01); vS = vec2(lakeH(p + vec2(e, 0.0)) - h, lakeH(p + vec2(0.0, e)) - h) / e; vec4 w = modelMatrix * vec4(p.x, h, p.y, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; varying vec2 vS; uniform vec4 uMove; uniform float uMud; uniform vec3 uFoam, uMudC, uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSeaDark, uSkyC[8]; ${LOOK_GLSL} ${HEIGHT} ${NOISE}
      void main(){
        vec2 P = vWp.xz; vec3 V = vWp - cameraPosition; float d = length(V); vec3 Vn = -V / d; vec2 Q = vec2(uMove.x * P.x - uMove.y * P.y, uMove.y * P.x + uMove.x * P.y) + uMove.zw; float r = length(P), a = atan(P.y, P.x), near1 = smoothstep(90.0, 8.0, d);
        vec2 g2 = vec2(fb(Q * 1.1 + uT * vec2(0.4, 0.1)) - fb(Q * 1.1 + vec2(0.35, 0.0) + uT * vec2(0.4, 0.1)), fb(Q * 1.1 + uT * vec2(0.4, 0.1)) - fb(Q * 1.1 + vec2(0.0, 0.35) + uT * vec2(0.4, 0.1))) * 0.32 * near1;
        vec3 N = normalize(vec3(-vS.x - g2.x, 1.0, -vS.y - g2.y));
        float e = clamp(abs(V.y) / d, 0.0, 1.0); vec3 c = mix(uSeaFar, uSeaMid, smoothstep(0.0, 0.16, e)); c = mix(c, uSeaNear, smoothstep(0.16, 0.8, e));
        c = mix(c, uMudC * mix(1.0, 0.72, smoothstep(0.1, 0.8, e)), uMud);
        c = mix(c, c * 0.42, uWhirl * smoothstep(20.0, 2.0, r));
        c *= 0.62 + 0.52 * clamp(dot(N, uSun) + 0.12, 0.0, 1.0);
        float fr = pow(1.0 - max(dot(N, Vn), 0.0), 4.0); vec3 Rr = reflect(-Vn, N); c = mix(c, mix(uSkyC[2], uSkyC[5], clamp(Rr.y * 1.9, 0.0, 1.0)), 0.42 * fr);
        // calm: short curved strokes across the view, in the size of the picture
        float calm = 1.0 - uWhirl * smoothstep(75.0, 40.0, r), lod = max(0.0, log2(max(d, 1.0) / 7.0)), l0 = floor(lod), lf = fract(lod);
        for (int i = 0; i < 2; i++) { float s = pow(2.0, l0 + float(i)), k = (i == 0 ? 1.0 - lf : lf) * (1.0 - smoothstep(3.6, 5.2, lod)) * calm; vec2 q = Q / s + vec2(uT * 0.12 / s, 0.0); q += 0.4 * vec2(vn(q * 1.3), vn(q.yx * 1.3)); float f = fb(q * vec2(0.62, 2.6)); c = mix(c, mix(uSeaDark, uMudC * 0.55, uMud), smoothstep(0.62, 0.66, f) * 0.5 * k); c = mix(c, mix(uSeaStroke, uFoam, uMud * 0.5), smoothstep(0.32, 0.285, f) * 0.62 * k); }
        // the whirl: arms of foam that wind into the hole; laid out so that they close round the circle
        if (uWhirl > 0.001) { float lr = log(r + 1.2), u = a - uSpin + 2.6 * lr, w = uWhirl * smoothstep(78.0, 34.0, r); vec2 q1 = vec2(cos(u), sin(u)) * 2.4; float arm = fb(q1 * 1.6 + vec2(lr * 5.2, -lr * 3.0)), fine = fb(vec2(cos(u), sin(u)) * 7.0 + vec2(lr * 15.0, lr * 9.0)), sw = 0.5 + 0.5 * sin(5.0 * u + 3.0 * arm);
          c = mix(c, c * 0.62, w * smoothstep(0.55, 0.95, 1.0 - sw) * 0.7);
          float grit = fb(vec2(cos(u), sin(u)) * r * 0.5); float lace = smoothstep(0.62, 0.9, sw * 0.62 + arm * 0.62) * smoothstep(0.36, 0.52, fine) * mix(1.0, smoothstep(0.44, 0.56, grit), smoothstep(9.0, 26.0, r)), line = smoothstep(0.045, 0.012, abs(fine - 0.5)) * smoothstep(0.3, 0.7, sw);
          c = mix(c, uFoam * mix(uShadeC * 1.15, uLit, smoothstep(0.35, 0.62, fine) * 0.6 + 0.4), clamp(w * (lace * 0.92 + line * 0.55), 0.0, 1.0));
          c = mix(c, uFoam * uLit * 0.94, uWhirl * smoothstep(4.6, 2.6, r + 1.6 * (fine - 0.5)) * 0.85); }
        // shore: a pale line where the ground comes up is drawn by the bed
        c += glows(vec3(0.6), vWp, vec3(0.0, 1.0, 0.0)) * 0.7; c = fogged(c, vWp, 0.7); gl_FragColor = vec4(c, 1.0); }`,
  });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true; me.renderOrder = -4;
  return Object.assign(me, { at: (s: Lake, t: number, move: Move = [1, 0, 0, 0]) => { const u = m.uniforms; u.uMove.value.set(...move); u.uLevel.value = s.level; u.uWhirl.value = s.whirl; u.uSpin.value = s.spin; u.uMud.value = s.mud; u.uWind.value = s.wind ?? 1; u.uT.value = t; } });
};

/** a body of falling or running water on any surface with uv (u across, v along the flow): white and blue strokes that run along v. speed in m/s, size = its width and length (m) */
export const runningWater = (geo: THREE.BufferGeometry, size: [number, number], o: { speed?: number; foam?: number; blue?: string; pale?: string; edge?: number } = {}) => {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { uT: { value: 0 }, uK: { value: 1 }, uSize: { value: new THREE.Vector2(...size) }, uV: { value: o.speed ?? 6 }, uFo: { value: o.foam ?? 0.5 }, uE: { value: o.edge ?? 0.06 }, uB: { value: rgb(o.blue ?? "#58a9c9") }, uP: { value: rgb(o.pale ?? "#f7fbfb") } },
    vertexShader: `varying vec2 vUv; varying vec3 vWp, vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vWp, vN; uniform float uT, uV, uFo, uE, uK; uniform vec2 uSize; uniform vec3 uB, uP; ${LOOK_GLSL} ${NOISE}
      void main(){ float x = vUv.x * uSize.x, y = vUv.y * uSize.y - uT * uV; float lanes = fb(vec2(x * 1.5, y * 0.16)), thin = fb(vec2(x * 4.2 + 3.0, y * 0.4 + 9.0)); float w = smoothstep(0.62 - 0.42 * uFo, 0.72 - 0.42 * uFo, lanes * 0.65 + thin * 0.42); vec3 c = mix(uB * 0.72, uB * 1.12, smoothstep(0.3, 0.6, thin)); c = mix(c, uP, w); c = mix(c, uB * 0.55, smoothstep(0.04, 0.0, abs(lanes - 0.47)) * 0.35);
        float side = min(vUv.x, 1.0 - vUv.x) * uSize.x, rag = uE * uSize.x * (0.3 + 1.4 * vn(vec2(y * 0.6, step(0.5, vUv.x) * 9.0))); if (side < rag * 0.5 || vUv.y > uK) discard; c = mix(uP * 0.98, c, smoothstep(rag * 0.5, rag * 1.6, side));
        c *= mix(uShadeC * 1.35, uLit, 0.45 + 0.55 * clamp(dot(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), uSun) + 0.45, 0.0, 1.0)); c += glows(c, vWp, normalize(vN)) * 0.6; gl_FragColor = vec4(fogged(c, vWp, 0.8), 1.0); }` });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(geo, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true;
  return Object.assign(me, { /** k = how far down it has come (0..1) */ at: (t: number, k = 1) => { m.uniforms.uT.value = t; m.uniforms.uK.value = k; me.visible = k > 0.001; } });
};
/** boiling foam where water lands: white lobes that swell and sink, in a ring of radius R */
export const boil = (R: number, n = 46, seed = 4, s = 1) => {
  const r = rng(seed), q = new THREE.Object3D(), m = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vN, vWp; void main(){ mat4 M = modelMatrix * instanceMatrix; vN = normalize(mat3(M) * normal); vec4 w = M * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vN, vWp; ${LOOK_GLSL} void main(){ float l = smoothstep(-0.3, 0.45, dot(normalize(vN), uSun)); vec3 c = mix(vec3(0.60, 0.77, 0.86), vec3(0.98, 1.0, 1.0), l) * mix(vec3(1.0), uLit, 0.8); gl_FragColor = vec4(fogged(c + glows(c, vWp, normalize(vN)) * 0.5, vWp, 0.8), 1.0); }` });
  Object.assign(m.uniforms, U);
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), m, n), L = Array.from({ length: n }, () => ({ a: r() * 6.283, d: Math.sqrt(r()), s: 0.14 + 0.2 * r(), p: r() * 6.283, v: 2 + 3 * r() })); im.frustumCulled = false; im.userData.noInk = im.userData.noAO = true;
  return Object.assign(im, { at: (t: number, k = 1) => { im.visible = k > 0.01; L.forEach((b, i) => { const u = 0.5 + 0.5 * Math.sin(t * b.v + b.p); q.position.set(Math.cos(b.a) * b.d * R, R * b.s * (0.7 * u - 0.25) * s, Math.sin(b.a) * b.d * R); q.scale.setScalar(Math.max(1e-4, R * b.s * (0.75 + 0.4 * u) * k * (1.15 - 0.5 * b.d))); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
export type { V3 };
