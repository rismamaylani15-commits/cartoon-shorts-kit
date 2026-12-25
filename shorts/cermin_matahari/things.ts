// Cermin matahari · THE THINGS: the light that falls into the shaded valley (one line of sunshine on the mountain, three beams, one round of light), the mirror glass, the glare on the lens.
// Models: tools/props/cermin_*.sculta. Shape and motion of nature: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";

export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("cermin_" + n, { px, line: 1.6, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
const quiet = <T extends THREE.Object3D>(m: T) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.frustumCulled = false; return m; };
const vec = (v: V3) => new THREE.Vector3(...v);

/** where the real sun stands: low over the southern mountain. The valley floor never sees it, the slope above `sunline` does */
export const SUN = vec([0.47, 0.25, 0.845]).normalize(), RISE = 0.2585;
export const sunline = (x: number, z: number) => 13 + RISE * (0.486 * x + 0.874 * (z + 31));
/** uSunY: 0 = the sunshine lies on the mountain, 999 = no such place; the beam: from uA along uD, uR m wide, uK = 0..1 */
export const LIGHT = { uSunY: { value: 0 }, uA: { value: new THREE.Vector3(0, 99, 0) }, uD: { value: new THREE.Vector3(0, -1, 0) }, uR: { value: 2.3 }, uK: { value: 0 }, uTrueSun: { value: SUN } };
const N3 = /* glsl */ `float lh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ln3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
  return mix(mix(mix(lh(i), lh(i + e.yxx), f.x), mix(lh(i + e.xyx), lh(i + e.yyx), f.x), f.y), mix(mix(lh(i + e.xxy), lh(i + e.yxy), f.x), mix(lh(i + e.xyy), lh(i + 1.0), f.x), f.y), f.z); }
`, AT = "c += glows(base, vWp, N);", done = new WeakSet<THREE.Material>();
/** every toon material under `root` takes the sunshine of the mountain and the round of light of the mirrors */
export const sunny = (root: THREE.Object3D) => root.traverse((o) => {
  for (const m of [(o as THREE.Mesh).material].flat() as THREE.ShaderMaterial[]) {
    if (!m?.userData?.toon || done.has(m)) continue; done.add(m);
    if (!m.fragmentShader.includes(AT)) throw new Error("the toon shader has changed: " + AT);
    m.fragmentShader = m.fragmentShader.replace("void main(){", "uniform float uSunY, uR, uK; uniform vec3 uA, uD, uTrueSun; " + N3 + "void main(){").replace(AT, AT + `
  { float line = uSunY + 13.0 + ${RISE} * (0.486 * vWp.x + 0.874 * (vWp.z + 31.0)) + 3.4 * (ln3(vec3(vWp.x * 0.11, vWp.z * 0.05, 3.0)) - 0.5), s = smoothstep(-0.35, 0.55, vWp.y - line);
    c = mix(c, base * mix(vec3(0.76, 0.54, 0.68), vec3(1.12, 0.86, 0.50), smoothstep(-0.2, 0.5, dot(N, uTrueSun))) + vec3(0.04, 0.02, 0.0), s);
    vec3 q = vWp - uA; float al = dot(q, uD), d = length(q - al * uD) / uR, face = smoothstep(0.02, 0.2, dot(N, -uD)), b = uK * step(0.0, al) * face;
    c = mix(c, base * vec3(1.26, 1.05, 0.66) + vec3(0.13, 0.085, 0.0), b * smoothstep(1.0, 0.95, d)); c += vec3(0.16, 0.11, 0.03) * b * smoothstep(1.45, 1.0, d) * step(0.97, d); }`);
    Object.assign(m.uniforms, { uSunY: LIGHT.uSunY, uA: LIGHT.uA, uD: LIGHT.uD, uR: LIGHT.uR, uK: LIGHT.uK, uTrueSun: LIGHT.uTrueSun });
  }
});

/** the glass of a mirror: it shows the sky, the snowy mountains and the sun behind the viewer; `flash` 0..1 = the sun itself is in it. inside = it hangs in a room */
export const glass = (inside = false) => {
  const m = new THREE.ShaderMaterial({ uniforms: { uFlash: { value: 0 }, uIn: { value: inside ? 1 : 0 } }, vertexShader: "varying vec3 vWp, vN, vP; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vWp, vN, vP; uniform float uFlash, uIn; uniform vec3 uTrueSun; ${LOOK_GLSL} ${N3}
void main(){ vec3 V = normalize(cameraPosition - vWp), N = normalize(vN), R = reflect(-V, N); float az = atan(R.x, R.z), h = R.y;
  vec3 sky = mix(vec3(1.0, 0.86, 0.66), mix(vec3(0.72, 0.86, 0.97), vec3(0.36, 0.60, 0.90), smoothstep(0.25, 0.8, h)), smoothstep(0.08, 0.34, h));
  float r1 = 0.10 + 0.13 * ln3(vec3(az * 3.1, 1.0, 0.0)) + 0.05 * ln3(vec3(az * 11.0, 4.0, 0.0)), r2 = r1 - 0.07 - 0.06 * ln3(vec3(az * 6.0, 9.0, 0.0));
  vec3 c = mix(sky, vec3(0.56, 0.66, 0.90), step(h, r1)); c = mix(c, vec3(0.42, 0.52, 0.80), step(h, r2)); c = mix(c, vec3(0.70, 0.78, 0.96), step(h, -0.10 + 0.05 * ln3(vec3(az * 8.0, 2.0, 0.0))));
  c = mix(c, mix(vec3(0.62, 0.78, 0.86), vec3(0.93, 0.98, 1.0), smoothstep(-0.12, 0.12, vP.y)), uIn);
  float st = vP.x * 0.8 + vP.y * (uIn > 0.5 ? 1.0 : 0.62) - 1.2 * R.x, k = uIn > 0.5 ? 9.0 : 0.62; float band = smoothstep(0.62, 0.64, fract(st * k)) * smoothstep(0.86, 0.84, fract(st * k)) + smoothstep(0.90, 0.91, fract(st * k)) * smoothstep(0.96, 0.95, fract(st * k));
  c = mix(c, vec3(1.0), 0.38 * band); float sd = max(dot(R, uTrueSun), 0.0) * (1.0 - uIn); c += vec3(1.0, 0.82, 0.45) * (0.9 * pow(sd, 60.0) + 2.0 * pow(sd, 700.0));
  c = mix(c, vec3(1.0, 0.95, 0.74), uFlash * (0.65 + 0.35 * band)); gl_FragColor = vec4(c, 1.0); }` });
  Object.assign(m.uniforms, U, { uTrueSun: LIGHT.uTrueSun }); return m;
};

const Y = new THREE.Vector3(0, 1, 0);
/** a beam of light from a to b, soft at its edges: at(a, b, r0, r1, k) */
export const beam = (color = "#ffdc7c") => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uC: { value: new THREE.Vector3(...rgb(color)) }, uK: { value: 0 } },
    vertexShader: "attribute float end; uniform float uR0, uR1; varying vec3 vN, vWp; varying float vE; void main(){ vE = end; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "varying vec3 vN, vWp; varying float vE; uniform vec3 uC; uniform float uK; void main(){ float f = abs(dot(normalize(vN), normalize(cameraPosition - vWp))); float a = uK * mix(0.3, 1.0, pow(f, 1.3)) * mix(1.0, 0.7, vE); gl_FragColor = vec4(uC * a, 0.62 * a); }" });
  const N = 40, P = new Float32Array((N + 1) * 6), E = new Float32Array((N + 1) * 2), Q = new Float32Array((N + 1) * 6), I: number[] = []; for (let i = 0; i < N; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
  const g = new THREE.BufferGeometry().setIndex(I); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(Q, 3)); g.setAttribute("end", new THREE.BufferAttribute(E, 1));
  const o = quiet(new THREE.Mesh(g, m)); o.renderOrder = 6;
  return Object.assign(o, { at: (a: V3, b: V3, r0: number, r1: number, k: number) => {
    o.visible = k > 0.005; if (!o.visible) return; m.uniforms.uK.value = k; const A = vec(a), B = vec(b), d = B.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(Y, d), v = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { const s = (i / N) * 2 * Math.PI; v.set(Math.cos(s), 0, Math.sin(s)).applyQuaternion(q); for (const e of [0, 1]) { const j = 6 * i + 3 * e, c = e ? B : A, r = e ? r1 : r0; P[j] = c.x + v.x * r; P[j + 1] = c.y + v.y * r; P[j + 2] = c.z + v.z * r; v.toArray(Q, j); E[2 * i + e] = e; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.end.needsUpdate = true;
  } });
};
/** the glare of the sun on the lens, the same full picture at the end and on the first frame. k = 1 covers everything, 0 = gone; c = its middle on the screen (-1..1) */
export const glare = () => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Vector2() } }, vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 vP; uniform float uK; uniform vec2 uC; void main(){ vec2 p = vec2((vP.x - uC.x) * 0.5625, vP.y - uC.y); float d = length(p), a = atan(p.y, p.x), ray = 0.5 + 0.28 * sin(a * 8.0) + 0.22 * sin(a * 13.0 + 1.3), R = uK * uK * 4.6 * (0.55 + 0.45 * ray) + 0.10 * uK, k = clamp((R - d) / (0.16 + 0.5 * uK), 0.0, 1.0);
      float full = smoothstep(0.86, 1.0, uK); vec3 c = mix(mix(vec3(1.0, 0.80, 0.32), vec3(1.0, 0.96, 0.80), smoothstep(0.15, 0.7, k)), vec3(1.0, 0.95, 0.76), full); gl_FragColor = vec4(c, max(k * k * (3.0 - 2.0 * k), full)); }` }), g = quiet(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  g.renderOrder = 99; return Object.assign(g, { at: (k: number, c: [number, number] = [0, 0]) => { g.visible = k > 0.002; m.uniforms.uK.value = k; m.uniforms.uC.value.set(...c); } });
};
/** a round spot of light on a wall or a ceiling (rooms) */
export const spot = (r: number) => { const g = quiet(new THREE.Mesh(new THREE.CircleGeometry(r, 44), toon({ color: "#fff3b8", glow: 1, fog: 0 }))), h = quiet(new THREE.Mesh(new THREE.CircleGeometry(r * 1.9, 44), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; void main(){ float d = length(v); gl_FragColor = vec4(vec3(1.0, 0.78, 0.32) * 0.75 * pow(max(0.0, 1.0 - d), 1.4), 1.0); }" }))); h.position.z = -0.004; const o = new THREE.Group().add(h, g); return Object.assign(o, { disc: g }); };
