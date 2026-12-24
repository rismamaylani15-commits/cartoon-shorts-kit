// Air mancur · THE WATER. A jet is water that left its nozzle at some moment: drops and column ask only how old they are and how hard the valve was open when they were born,
// so a jet that is opened climbs, and one that is shut falls back down from the foot upwards. Ponds, the river and the reservoir are one painted water.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, type V3 } from "../../kit/toon/look";
import { rng } from "../../kit/toon/tex";

const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }`;
/** a time the valve is open: from, to (s), and how far (1 = all the way: the share of its height the jet reaches) */
export type Win = [number, number, number?];
export const OPEN: Win[] = [[-100, 1e6]];
/** where the water is that was born at uT - a; turning a valve takes RAMP s */
const RAMP = 0.45, MAXW = 8, BORN = `uniform float uT, uV, uG; uniform vec3 uDir, uW[${MAXW}];
  float force(float tb){ float p = 0.0; for (int i = 0; i < ${MAXW}; i++) p = max(p, uW[i].z * smoothstep(uW[i].x, uW[i].x + ${RAMP}, tb) * (1.0 - smoothstep(uW[i].y, uW[i].y + ${RAMP}, tb))); return p; }
  vec3 fly(float a, float p){ return uDir * uV * sqrt(p) * a - vec3(0.0, 0.5 * uG * a * a, 0.0); }`;
export interface JetOpts { /** the mouth of the nozzle */ at: V3; /** how high it climbs over the nozzle (m) */ H: number; /** the way it leaves (default straight up) */ dir?: V3; /** radius of the water at the nozzle */ r?: number; /** how many drops */ n?: number; /** where it lands: y of the water below */ pool?: number; /** how far the drops scatter (1) */ wide?: number; seed?: number; /** far away: plain drops */ far?: boolean }
const DROP: [THREE.BufferGeometry, THREE.BufferGeometry] = [new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 0)];
export const jet = (o: JetOpts) => {
  const d = new THREE.Vector3(...(o.dir ?? [0, 1, 0])).normalize(), G = 9.8 * Math.max(1, o.H / 10) /* a high jet is quicker than in the world, so that one sees it rise and fall */, V = Math.sqrt(2 * G * o.H) / d.y, r = o.r ?? 0.05 + 0.007 * o.H, n = o.n ?? 500, low = (o.pool ?? 0) - o.at[1], up = (V * d.y) / G, span = up + Math.sqrt(Math.max(0.01, 2 * (o.H - low) / G)), R = rng(o.seed ?? 3), S = new Float32Array(4 * n), g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = R() * 6.283, q = Math.sqrt(R()); S.set([(i + R()) / n, Math.cos(a) * q, Math.sin(a) * q, R()], 4 * i); }
  const uniforms = { uT: { value: 0 }, uV: { value: V }, uG: { value: G }, uW: { value: Array.from({ length: MAXW }, () => new THREE.Vector3(1e7, 1e7, 0)) }, uDir: { value: d }, uUp: { value: up }, uSpan: { value: span }, uLow: { value: low }, uR: { value: r }, uWide: { value: o.wide ?? 1 }, uFar: { value: o.far ? 1.7 : 1 } },
    tone = `vec3 wet(float k, vec3 wp){ vec3 c = mix(vec3(0.52, 0.76, 0.88), vec3(0.97, 0.995, 1.0), k) * mix(vec3(1.0), uLit, 0.85); return fogged(c + glows(c, wp, vec3(0.0, 1.0, 0.0)) * 0.6, wp, 0.7); }`,
    make = (vertexShader: string, fragmentShader: string) => { const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader, fragmentShader }); Object.assign(m.uniforms, U, uniforms); return m; },
    geo = new THREE.InstancedBufferGeometry(); geo.setAttribute("position", DROP[o.far ? 1 : 0].attributes.position); geo.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 4)); geo.instanceCount = n;
  const drops = new THREE.Mesh(geo, make(`attribute vec4 aS; varying vec3 vN, vWp; varying float vK; uniform float uUp, uSpan, uLow, uR, uWide, uFar; ${BORN}
    void main(){
      float a = mod(uT + aS.x * uSpan, uSpan), p = force(uT - a), k = a / uUp, thin = mix(0.42, 1.0, smoothstep(0.0, 0.05, k)), big = uR * uFar * thin * (0.15 + 0.34 * aS.w * aS.w) * (0.6 + 0.9 * min(k, 1.5)) * smoothstep(0.03, 0.09, a);
      vec3 side = normalize(cross(uDir, vec3(0.13, 0.0, 1.0))), side2 = cross(side, uDir), c = fly(a, p) + (side * aS.y + side2 * aS.z) * uR * thin * (0.7 + uWide * (1.7 * k * k + 0.4 * pow(k, 4.0))) + vec3(0.05, 0.0, 0.02) * uWide * k * k;
      vec3 v = uDir * uV * sqrt(p) - vec3(0.0, uG * a, 0.0); float sp = length(v); vec3 T = v / max(sp, 0.001), A = normalize(cross(T, vec3(0.31, 0.2, 0.93))), B = cross(T, A);
      if (p < 0.03 || c.y < uLow) big = 0.0;
      vec3 q = position; float len = 1.0 + 0.2 * min(sp, 20.0); vec3 l = c + big * (A * q.x + B * q.z + T * q.y * len);
      vN = normalize(A * q.x + B * q.z + T * q.y / len); vK = aS.w; vec4 w = modelMatrix * vec4(l, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vN, vWp; varying float vK; ${LOOK_GLSL} ${tone} void main(){ float l = dot(normalize(vN), uSun); gl_FragColor = vec4(wet(smoothstep(-0.55, 0.25, l + 0.5 * (vK - 0.5)), vWp), 1.0); }`));
  // the column: rings of water, each as old as it is high
  const column = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, o.far ? 7 : 14, o.far ? 10 : 40, true), make(`varying vec2 vQ; varying vec3 vWp, vN; varying float vP; uniform float uUp, uR, uFar; ${BORN}
    void main(){ float k = uv.y, a = k * uUp * 0.84, p = force(uT - a), tb = uT - a, an = uv.x * 6.2832; vec3 side = normalize(cross(uDir, vec3(0.13, 0.0, 1.0))), side2 = cross(side, uDir);
      float r = uR * mix(1.0, uFar, 0.6) * mix(0.42, 1.0, smoothstep(0.0, 0.05, k)) * (1.0 + 1.1 * k * k) * (1.0 - smoothstep(0.7, 1.0, k)) * (1.0 + 0.3 * k * sin(tb * 26.0 + an * 2.0) + 0.16 * sin(tb * 61.0 - an * 3.0)); if (p < 0.03) r = 0.0;
      vec3 c = fly(a, p); if (k > 0.08) r *= smoothstep(0.0, 0.06 * uV * uV * uDir.y * uDir.y / uG, c.y); c.y = max(c.y, 0.0); // water that left with little force falls back: its rings close before they wrap the nozzle
      vec3 out_ = side * cos(an) + side2 * sin(an), l = c + out_ * r; vN = out_; vP = p; vQ = vec2(uv.x * 3.0, tb * 7.0); vec4 w = modelMatrix * vec4(l, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec2 vQ; varying vec3 vWp, vN; varying float vP; ${LOOK_GLSL} ${NOISE} ${tone} void main(){ if (vP < 0.05) discard; float f = fb(vec2(abs(vQ.x - 1.5) * 3.0, vQ.y)); gl_FragColor = vec4(wet(clamp(0.25 + 0.4 * dot(normalize(vN), uSun) + 1.5 * (f - 0.36), 0.0, 1.0), vWp), 1.0); }`));
  for (const m of [drops, column]) { m.frustumCulled = false; m.userData.noInk = m.userData.noAO = true; g.add(m); }
  g.position.set(...o.at);
  /** t = second, w = when its valve is open */
  return Object.assign(g, { span, land: new THREE.Vector3(d.x * V * span, low, d.z * V * span), at: (t: number, w: Win[] = OPEN) => { uniforms.uT.value = t; uniforms.uW.value.forEach((v, i) => (w[i] ? v.set(w[i][0], w[i][1], w[i][2] ?? 1) : v.set(1e7, 1e7, 0))); g.visible = w.some(([on, off]) => t > on && t < off + RAMP + span); },
    /** how much of it arrives below on second t, 0..1 */ wet: (t: number, w: Win[] = OPEN) => Math.max(0, ...w.map(([on, off, k = 1]) => k * THREE.MathUtils.smoothstep(t, on + 0.5 * span, on + 0.75 * span) * (1 - THREE.MathUtils.smoothstep(t, off + 0.5 * span, off + span + 0.6)))) });
};
export type Jet = ReturnType<typeof jet>;

/** painted water on any flat piece: strokes that drift (or run with `flow`, m/s), foam where jets land (x, z, radius of up to 12 places) and where the attribute aF says so */
export const pond = (geo: THREE.BufferGeometry, o: { flow?: [number, number]; land?: [number, number, number][]; rough?: number; deep?: string; pale?: string } = {}) => {
  const L = o.land ?? [], uJ = Array.from({ length: 12 }, (_, i) => new THREE.Vector4(...(L[i] ?? [0, 0, 0.001]), 0));
  if (!geo.attributes.aF) geo.setAttribute("aF", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uJ: { value: uJ }, uFlow: { value: new THREE.Vector2(...(o.flow ?? [0.12, 0.05])) }, uRough: { value: o.rough ?? 0.03 }, uDeep: { value: rgb(o.deep ?? "#1f8f9f") }, uPale: { value: rgb(o.pale ?? "#6fd0cf") } },
    vertexShader: `attribute float aF; varying float vF; varying vec3 vWp, vL; uniform float uT, uRough; void main(){ vF = aF; vec4 w = modelMatrix * vec4(position, 1.0); w.y += uRough * (sin(w.x * 1.9 + uT * 2.1) + 0.7 * sin(w.z * 2.6 - uT * 2.7 + w.x)); vWp = w.xyz; vL = position; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying float vF; varying vec3 vWp, vL; uniform float uT; uniform vec2 uFlow; uniform vec4 uJ[12]; uniform vec3 uDeep, uPale, uSkyC[8]; ${LOOK_GLSL} ${NOISE}
      void main(){ vec2 P = vWp.xz - uFlow * uT; vec3 V = vWp - cameraPosition; float d = length(V), e = clamp(abs(V.y) / d, 0.0, 1.0), run = smoothstep(0.5, 2.0, length(uFlow)); vec2 dir = normalize(uFlow + 1e-4), q0 = vec2(dot(P, vec2(-dir.y, dir.x)), dot(P, dir) * mix(1.0, 0.42, run));
        vec3 c = mix(uSkyC[3], uPale, smoothstep(0.0, 0.2, e)); c = mix(c, uDeep, smoothstep(0.12, 0.85, e)); c = mix(c, uPale, 0.35 * smoothstep(0.35, 0.65, fb(q0 * 0.35)));
        float lod = max(-1.0, log2(max(d, 1.0) / 9.0)), l0 = floor(lod), lf = fract(lod);
        for (int i = 0; i < 2; i++) { float s = pow(2.0, l0 + float(i)), k = (i == 0 ? 1.0 - lf : lf) * (1.0 - smoothstep(4.0, 5.5, lod)); vec2 q = q0 / s; q += 0.4 * vec2(vn(q * 1.3), vn(q.yx * 1.3)); float f = fb(q * vec2(1.6, 0.7)); c = mix(c, uDeep * 0.72, smoothstep(0.6, 0.65, f) * 0.45 * k); c = mix(c, vec3(0.93, 0.99, 1.0), smoothstep(0.33, 0.29, f) * 0.65 * k); }
        float foam = vF, lace = fb(q0 * 1.7 + 5.0);
        for (int i = 0; i < 12; i++) { vec4 J = uJ[i]; if (J.w <= 0.0) continue; vec2 q = vL.xz - J.xy; float r = length(q), n = fb(vec2(atan(q.y, q.x) * 2.0 + 9.0, r * 1.4 - uT * 1.6)); foam = max(foam, J.w * smoothstep(J.z * 1.7, J.z * 0.25, r + J.z * (n - 0.4))); c = mix(c, vec3(0.93, 0.99, 1.0), 0.55 * J.w * smoothstep(0.75, 0.95, sin(r * 5.2 - uT * 6.5 + 3.0 * n)) * smoothstep(J.z * 4.0, J.z, r)); }
        float w = smoothstep(0.95 - 0.8 * foam, 1.05 - 0.8 * foam, lace * 1.25 + 0.14); c = mix(c, mix(vec3(0.72, 0.89, 0.95), vec3(0.98, 1.0, 1.0), smoothstep(0.4, 0.6, fb(q0 * 3.1))), w * step(0.02, foam));
        c *= mix(vec3(1.0), uLit, 0.9) * 0.98; c += glows(c, vWp, vec3(0.0, 1.0, 0.0)) * 0.7; gl_FragColor = vec4(fogged(c, vWp, 0.8), 1.0); }` });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(geo, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true;
  /** k = how strongly each jet lands (0..1), one for all or one each */
  return Object.assign(me, { at: (t: number, k: number | number[] = 0) => { m.uniforms.uT.value = t; uJ.forEach((v, i) => (v.w = i < L.length ? (Array.isArray(k) ? k[i] ?? 0 : k) : 0)); } });
};
