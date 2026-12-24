// Suara Krakatau · THE FORCES. The rings on the pond, the globe with the ring of air that runs round it, the ash column, the great wave. Each is a pure function of its time.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, toon, type V3 } from "../../kit/toon/look";
import { mesh } from "../../kit/toon/props";
import { puff } from "../../kit/toon/world";
import { noise } from "../../kit/noise";
import { rng } from "../../kit/toon/tex";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }`;

// ---------- a stone in the pond ----------
/** still water of a round pond, R m, that runs in rings from the place a stone fell in. at(t, [x, z, age, how hard]) */
export const pondRings = (R: number, o: { speed?: number; wave?: number } = {}) => {
  const c = o.speed ?? 1.15, L = o.wave ?? 0.42, m = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uD: { value: new THREE.Vector4(0, 0, -1, 0) }, uDeep: { value: rgb("#0f6a78") }, uPale: { value: rgb("#5cc3c0") } },
    vertexShader: `uniform float uT; uniform vec4 uD; varying vec3 vWp; varying vec2 vP; varying vec3 vR;
      vec2 ring(float r){ if (uD.z <= 0.0) return vec2(0.0); float f = ${c.toFixed(3)} * uD.z - r, k = 6.2832 / ${L.toFixed(3)}, e = smoothstep(-${(L * 0.4).toFixed(3)}, ${(L * 0.6).toFixed(3)}, f) * exp(-max(f, 0.0) * 0.55) * uD.w / sqrt(1.0 + r * 1.3); return vec2(cos(k * f - 1.2) * e, k * sin(k * f - 1.2) * e); }
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = position.xz; vec2 q = vP - uD.xy; float r = length(q); vec2 h = ring(r); w.y += 0.075 * h.x + 0.006 * (sin(w.x * 2.3 + uT * 1.7) + sin(w.z * 2.9 - uT * 1.4)); vR = vec3(normalize(q + 1e-4), h.y * 0.075); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vWp; varying vec2 vP; varying vec3 vR; uniform float uT; uniform vec3 uDeep, uPale, uSkyC[8]; ${LOOK_GLSL} ${NOISE}
      void main(){ vec3 V = normalize(vWp - cameraPosition), N = normalize(vec3(-vR.xy * vR.z * 1.0, 1.0).xzy); float e = clamp(-V.y, 0.0, 1.0);
        vec3 c = mix(uPale, uDeep, smoothstep(0.1, 0.9, e)); c = mix(c, uPale, 0.3 * smoothstep(0.4, 0.7, fb(vP * 0.8 + uT * 0.05)));
        vec3 Rr = reflect(V, N); float fr = pow(1.0 - max(dot(N, -V), 0.0), 3.0); c = mix(c, mix(uSkyC[2], uSkyC[5], clamp(Rr.y, 0.0, 1.0)), 0.25 + 0.5 * fr);
        float s = dot(vR.xy, normalize(uSun.xz)) * vR.z; c = mix(c, vec3(0.94, 1.0, 1.0), smoothstep(0.16, 0.34, s)); c = mix(c, uDeep * 0.62, smoothstep(0.16, 0.42, -s) * 0.8);
        vec2 q = vP + 0.4 * vec2(vn(vP * 1.7 + uT * 0.2), vn(vP.yx * 1.7)); c = mix(c, vec3(0.9, 1.0, 1.0), smoothstep(0.27, 0.23, fb(q * vec2(2.6, 1.1))) * 0.45);
        gl_FragColor = vec4(fogged(c * mix(vec3(1.0), uLit, 0.9), vWp, 0.7), 1.0); }`,
  });
  Object.assign(m.uniforms, U);
  const g = new THREE.CircleGeometry(R, 8), p: number[] = [0, 0, 0], ix: number[] = [], n = 160, k = Math.round(R / 0.05); g.dispose();
  for (let j = 1; j <= k; j++) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, r = (R * j) / k; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  for (let i = 0; i < n; i++) ix.push(0, 1 + ((i + 1) % n), 1 + i); for (let j = 0; j < k - 1; j++) for (let i = 0; i < n; i++) { const a = 1 + j * n + i, b = 1 + j * n + ((i + 1) % n); ix.push(a, b, a + n, b, b + n, a + n); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix);
  const me = new THREE.Mesh(geo, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true;
  return Object.assign(me, { at: (t: number, d: [number, number, number, number] = [0, 0, -1, 0]) => { m.uniforms.uT.value = t; m.uniforms.uD.value.set(...d); } });
};

// ---------- the globe ----------
/** the way from the middle of the globe to a place on earth, degrees */
export const onEarth = (lat: number, lon: number): THREE.Vector3 => { const f = ((lon + 180) * PI) / 180, h = ((90 - lat) * PI) / 180; return new THREE.Vector3(-Math.cos(f) * Math.sin(h), Math.cos(h), Math.sin(f) * Math.sin(h)); };
export const PLACES = { krakatau: onEarth(-6.1, 105.42), rodrigues: onEarth(-19.71, 63.43), paris: onEarth(48.85, 2.35) };
let skin: THREE.Texture | null = null;
/** the painted skin of the earth (bumi.py) */
export const loadEarth = async (url: (p: string) => string) => { skin = await new THREE.TextureLoader().loadAsync(url("krakatau/bumi.webp")); skin.colorSpace = THREE.NoColorSpace; skin.wrapS = THREE.RepeatWrapping; skin.anisotropy = 8; };
export const earth = (R: number) => {
  const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: skin } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vWp; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vN, vWp; uniform float uTime; ${LOOK_GLSL} ${NOISE}
      void main(){ vec2 uv = vUv; vec4 t = texture2D(uMap, uv, -0.6); float blur = texture2D(uMap, uv, 4.2).a, a = t.a; vec3 N = normalize(vN), V = normalize(cameraPosition - vWp);
        vec2 q = uv * vec2(80.0, 40.0); float w = fb(q + uTime * 0.05);
        vec3 sea = mix(vec3(0.03, 0.2, 0.42), vec3(0.06, 0.38, 0.6), smoothstep(0.3, 0.7, fb(uv * vec2(14.0, 7.0)))); sea = mix(sea, vec3(0.2, 0.62, 0.72), smoothstep(0.04, 0.5, blur)); sea = mix(sea, vec3(0.45, 0.76, 0.86), smoothstep(0.34, 0.3, w) * 0.4);
        vec3 land = t.rgb * t.rgb * (0.9 + 0.22 * smoothstep(0.35, 0.65, fb(uv * vec2(160.0, 80.0))));
        vec3 c = mix(sea, land, smoothstep(0.42, 0.58, a)); float line = smoothstep(0.5, 0.0, abs(a - 0.5)) * step(0.02, a) * step(a, 0.98); c = mix(c, vec3(0.05, 0.06, 0.1), line * 0.8);
        float l = smoothstep(-0.12, 0.3, dot(N, uSun)); c *= mix(vec3(0.34, 0.34, 0.58), vec3(1.06, 1.03, 0.98), l); float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6); c = mix(c, vec3(0.42, 0.74, 1.0) * mix(0.5, 1.0, l), rim * 0.8);
        gl_FragColor = vec4(c, 1.0); }` });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 90), m); me.userData.noInk = me.userData.noAO = true; return me;
};
/** the push of air that runs over the globe from `from`: way = how far its front has come (1 = the far side of the earth, 2 = back again, 3 …), k = how strong it still is */
export const airRing = (R: number, from: THREE.Vector3) => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uF: { value: from }, uS: { value: -1 }, uK: { value: 1 } },
    vertexShader: `uniform vec3 uF; uniform float uS; varying float vB, vA; varying vec3 vN, vWp; float fold(float s){ s = mod(s, 2.0); return (s > 1.0 ? 2.0 - s : s) * 3.14159; }
      void main(){ vec3 n = normalize(position); float a = acos(clamp(dot(n, uF), -1.0, 1.0)), b = 0.0; for (int i = 0; i < 4; i++) { float s = uS - 0.035 * float(i); if (s <= 0.0) continue; float d = (a - fold(s)) / (0.035 + 0.012 * float(i)); b = max(b, exp(-d * d) * (1.0 - 0.24 * float(i))); }
        vB = b; vA = a; vN = normalize(mat3(modelMatrix) * n); vec4 w = modelMatrix * vec4(position * (1.0 + 0.05 * b), 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uK; varying float vB, vA; varying vec3 vN, vWp; void main(){ float e = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vWp))); float a = smoothstep(0.12, 0.75, vB); vec3 c = mix(vec3(1.0, 0.62, 0.24), vec3(1.0, 0.98, 0.9), smoothstep(0.35, 0.85, vB)); a *= uK * (0.72 + 0.28 * e); if (a < 0.01) discard; gl_FragColor = vec4(c, a); }` });
  const me = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 220, 130), m); me.userData.noInk = me.userData.noAO = true; me.renderOrder = 4;
  return Object.assign(me, { at: (way: number, k = 1) => { m.uniforms.uS.value = way; m.uniforms.uK.value = k; me.visible = way > 0 && k > 0.01; } });
};

// ---------- the ash ----------
const col = (h: string) => new THREE.Vector3(...rgb(h).toArray());
/** a column of ash over a crater: balls of smoke that climb, swell and spread. at(t, o): H = its height now, R = its width at the foot, fire = how far up it still glows, wide = how far the top spreads, a = how thick */
export const ash = (n: number, seed = 3, o: { top?: string; low?: string; far?: number; fogK?: number } = {}) => {
  const g = new THREE.Group(), r = rng(seed), hot = col("#ffb23e"), hotL = col("#d8401a"), top = col(o.top ?? "#a99a9c"), low = col(o.low ?? "#4a3f4c"), P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: "#ffffff", low: "#000000", fog: o.fogK ?? 0.12 }); m.renderOrder = 2; g.add(m); return { m, u: (i + 0.6 * r()) / n, a: r() * 2 * PI, d: Math.sqrt(r()), s: 0.75 + 0.6 * r(), v: 0.9 + 0.2 * r() }; });
  g.userData.noInk = true;
  return Object.assign(g, { at: (t: number, q: { H: number; R: number; fire?: number; wide?: number; a?: number; speed?: number; lean?: [number, number] }) => {
    g.visible = q.H > 0.1 && (q.a ?? 1) > 0.01; if (!g.visible) return; const fire = q.fire ?? 0, wide = q.wide ?? 3, sp = q.speed ?? 0.06;
    for (const p of P) { const u = (((p.u + t * sp * p.v) % 1) + 1) % 1, y = u ** 0.85, w = q.R * (0.55 + 0.5 * u + wide * sm(0.55, 1, u) ** 1.5), a = p.a + 0.25 * t * (1 - u) * 0.3, s = q.R * p.s * (0.9 + 1.3 * u + wide * 0.55 * sm(0.5, 1, u)), un = (p.m.material as THREE.ShaderMaterial).uniforms;
      p.m.position.set(Math.cos(a) * w * p.d + (q.lean?.[0] ?? 0) * u * u * q.H, y * q.H + s * 0.2 - 0.32 * wide * q.R * sm(0.6, 1, p.d) * sm(0.6, 1, u), Math.sin(a) * w * p.d + (q.lean?.[1] ?? 0) * u * u * q.H); p.m.scale.set(s * 1.7, s * 1.7, 1);
      const f = fire > 0 ? 1 - sm(fire * 0.25, fire, u + 0.25 * (p.s - 1)) : 0; un.uTopO.value.set(mix(top.x, hot.x, f), mix(top.y, hot.y, f), mix(top.z, hot.z, f)); un.uLowO.value.set(mix(low.x, hotL.x, f), mix(low.y, hotL.y, f), mix(low.z, hotL.z, f)); un.uA.value = (q.a ?? 1) * sm(0, 0.05, u) * (1 - sm(0.86, 1, u)); }
  } });
};
/** glowing lumps thrown out of the crater, each with a tail of smoke; age = s since the burst */
export const bombs = (n: number, V: number, G: number, seed = 7) => {
  const g = new THREE.Group(), r = rng(seed), rock = toon({ color: "#4a2a24", glow: 0.2 }), hot = toon({ color: "#ff8a2a", glow: 1 }), B = Array.from({ length: n }, (_, i) => { const a = r() * 2 * PI, up = 0.75 + 0.5 * r(), out = 0.28 + 0.5 * r(), m = mesh(new THREE.IcosahedronGeometry(1, 1), i % 3 ? hot : rock), T = Array.from({ length: 5 }, (_, k) => { const p = puff({ seed: 1 + (k % 4), top: k < 2 ? "#ffa648" : "#8d8088", low: k < 2 ? "#b8401c" : "#4a4250" }); g.add(p); return p; }); m.castShadow = false; m.scale.setScalar(1.4 + 2 * r()); g.add(m); return { m, T, v: [Math.cos(a) * out * V, up * V, Math.sin(a) * out * V] as V3, w: 3 * r() }; });
  g.userData.noInk = true;
  const at = (v: V3, a: number): V3 => [v[0] * a, v[1] * a - 0.5 * G * a * a, v[2] * a];
  return Object.assign(g, { at: (age: number) => { g.visible = age > 0; if (!g.visible) return; for (const b of B) { const p = at(b.v, age), on = p[1] > -30; b.m.visible = on; b.m.position.set(...p); b.m.rotation.set(age * b.w, age * 2, 0); b.T.forEach((s, k) => { const q = Math.max(0, age - 0.09 * (k + 1)); s.position.set(...at(b.v, q)); s.scale.setScalar(b.m.scale.x * (2.6 + 0.8 * k)); s.visible = on && q > 0; (s.material as THREE.ShaderMaterial).uniforms.uA.value = 0.85 - 0.15 * k; }); } } });
};
/** a jagged bolt between two points, thin and white with a violet hem */
export const bolt = (a: V3, b: V3, w: number, seed = 1) => {
  const r = rng(seed), g = new THREE.Group(), n = 11, line = (p: THREE.Vector3[], k: number) => { for (const [c, d] of [["#b9a4ff", 2.4], ["#ffffff", 1]] as const) { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, "catmullrom", 0), p.length * 3, w * k * d, 5), new THREE.MeshBasicMaterial({ color: c, transparent: d > 1, opacity: d > 1 ? 0.5 : 1, depthWrite: d <= 1 })); t.renderOrder = d > 1 ? 5 : 6; g.add(t); } };
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(), pts = Array.from({ length: n }, (_, i) => A.clone().addScaledVector(D, i / (n - 1)).add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(i && i < n - 1 ? L * 0.14 : 0)));
  line(pts, 1); for (const i of [3, 6]) { const q = [pts[i]]; for (let k = 1; k < 4; k++) q.push(q[k - 1].clone().add(new THREE.Vector3((r() - 0.5) * L * 0.2, D.y < 0 ? -L * 0.07 : L * 0.07, (r() - 0.5) * L * 0.2))); line(q, 0.55); } g.userData.noInk = g.userData.noAO = true; return g;
};

// ---------- the great wave ----------
const crest = noise({ seed: 8, freq: 0.012, octaves: 3 }), chop = noise({ seed: 18, freq: 0.05, octaves: 3 });
/** a wall of water across the picture, W m wide, that runs to +Z; its own height 1, scaled by at(): z of its foot, height H, how far it curls over (0..1) */
export const tsunami = (W: number) => {
  const CURL: [number, number][] = [[-5, 0], [-3.4, 0.12], [-2.2, 0.36], [-1.2, 0.68], [-0.5, 0.92], [-0.05, 1], [0.24, 0.95], [0.42, 0.82], [0.46, 0.68], [0.36, 0.6], [0.2, 0.5], [0.12, 0.34], [0.2, 0.16], [0.42, 0.05], [0.8, -0.04]], WALL: [number, number][] = [[-5, 0], [-3.4, 0.16], [-2.2, 0.44], [-1.2, 0.76], [-0.55, 0.95], [-0.1, 1], [0.1, 0.94], [0.2, 0.82], [0.26, 0.68], [0.3, 0.56], [0.34, 0.44], [0.4, 0.3], [0.48, 0.16], [0.6, 0.05], [0.8, -0.04]];
  const curve = (c: [number, number][]) => new THREE.CatmullRomCurve3(c.map(([z, y]) => new THREE.Vector3(0, y, z))).getSpacedPoints(56), A = curve(WALL), B = curve(CURL), n = Math.round(W / 5), p: number[] = [], q: number[] = [], uv: number[] = [], ix: number[] = [], K = A.length;
  for (let i = 0; i <= n; i++) { const x = W * (i / n - 0.5); for (let j = 0; j < K; j++) { p.push(x, A[j].y, A[j].z); q.push(x, B[j].y, B[j].z); uv.push(x, j / (K - 1)); if (i < n && j < K - 1) { const a = i * K + j; ix.push(a, a + 1, a + K, a + 1, a + K + 1, a + K); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aCurl", new THREE.Float32BufferAttribute(q, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const aH = new Float32Array((n + 1) * K * 2); for (let i = 0; i <= n; i++) for (let j = 0; j < K; j++) { const x = p[3 * (i * K + j)]; aH[2 * (i * K + j)] = 1 + 0.22 * crest(x, 0) + 0.05 * chop(x, 3); aH[2 * (i * K + j) + 1] = 14 * crest(x, 50) + 3 * chop(x, 9); } g.setAttribute("aH", new THREE.BufferAttribute(aH, 2));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uH: { value: 1 }, uCurl: { value: 0 }, uFoot: { value: new THREE.Vector2() }, uDeep: { value: rgb("#16424c") }, uMidC: { value: rgb("#2f7f7e") }, uTopC: { value: rgb("#8fc9b4") }, uFoam: { value: rgb("#f4efe2") } },
    vertexShader: `attribute vec3 aCurl; attribute vec2 aH; uniform float uT, uH, uCurl; uniform vec2 uFoot; varying vec2 vS; varying float vY; varying vec3 vWp, vN;
      void main(){ float c = clamp(uCurl + 0.35 * (aH.x - 1.0) * 3.0, 0.0, 1.0); vec3 p = mix(position, aCurl, c); float h = uH * aH.x; vY = p.y; vS = vec2(uv.x / 10.0, uv.y); vec3 w = vec3(p.x, uFoot.y + p.y * h, uFoot.x + p.z * h + aH.y + 0.5 * sin(p.x * 0.2 + uT * 3.0) * p.y); vWp = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec2 vS; varying float vY; varying vec3 vWp; uniform float uT, uH; uniform vec3 uDeep, uMidC, uTopC, uFoam, uSkyC[8]; ${LOOK_GLSL} ${NOISE}
      void main(){ vec3 N = normalize(cross(dFdx(vWp), dFdy(vWp))), V = normalize(cameraPosition - vWp); if (dot(N, V) < 0.0) N = -N; float y = clamp(vY, 0.0, 1.0);
        vec3 c = mix(uDeep, uMidC, smoothstep(0.05, 0.62, y)); c = mix(c, uTopC, smoothstep(0.55, 1.0, y) * 0.75); c *= 0.78 + 0.34 * smoothstep(-0.2, 0.7, dot(N, uSun));
        // the face is drawn up: strokes that run from the foot to the lip and climb
        vec2 q = vec2(vS.x * 4.2 + 0.7 * vn(vec2(vS.x * 3.0, y * 4.0)), y * 2.6 - uT * 0.9); float f = fb(q * vec2(2.0, 0.55)); c = mix(c, uDeep * 0.75, smoothstep(0.58, 0.64, f) * 0.6); c = mix(c, uTopC, smoothstep(0.37, 0.32, f) * 0.6);
        float lace = fb(vec2(vS.x * 3.0, y * 5.0 + uT * 0.7)), fine = fb(vec2(vS.x * 11.0, y * 15.0 + uT * 1.6)), lip = smoothstep(0.7, 0.98, y + 0.34 * (lace - 0.5)), foot = smoothstep(0.2, 0.02, y + 0.2 * (lace - 0.5)), web = smoothstep(0.05, 0.02, abs(lace - 0.5)) * smoothstep(0.3, 0.9, y);
        float k = max(max(lip, foot), web * 0.7); vec3 fo = uFoam * mix(uShadeC * 1.3, uLit, 0.35 + 0.65 * smoothstep(0.34, 0.62, fine)); c = mix(c, uDeep * 0.8, smoothstep(0.45, 0.6, y + 0.34 * (lace - 0.5)) * (1.0 - lip) * 0.25); c = mix(c * mix(vec3(1.0), uLit, 0.8), fo, k);
        gl_FragColor = vec4(fogged(c + glows(c, vWp, N) * 0.6, vWp, 0.6), 1.0); }` });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true;
  return Object.assign(me, { at: (t: number, z: number, H: number, curl = 1, y = 0) => { me.visible = H > 0.05; Object.assign(m.uniforms.uT, { value: t }); m.uniforms.uH.value = H; m.uniforms.uCurl.value = curl; m.uniforms.uFoot.value.set(z, y); } });
};

// ---------- the shop window ----------
/** a pane of glass, w × h m in the plane z = 0 round the origin, that bursts towards +Z; at(age, floor): s since the blow, the height of the pavement under the middle */
export const shatter = (w: number, h: number, seed = 5) => {
  const r = rng(seed), nx = 9, ny = 6, P: [number, number][][] = [], j = (i: number, k: number): [number, number] => [(i / nx - 0.5) * w + (i > 0 && i < nx ? (r() - 0.5) * 0.7 * (w / nx) : 0), (k / ny - 0.5) * h + (k > 0 && k < ny ? (r() - 0.5) * 0.7 * (h / ny) : 0)], G = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: ny + 1 }, (_, k) => j(i, k)));
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { const a = G[i][k], b = G[i + 1][k], c = G[i + 1][k + 1], d = G[i][k + 1]; if ((i + k) % 2) P.push([a, b, c], [a, c, d]); else P.push([a, b, d], [b, c, d]); }
  const g = new THREE.Group(), face = toon({ color: "#e4fbff", opacity: 0.62, side: THREE.DoubleSide, glow: 0.25 }), rim = new THREE.LineBasicMaterial({ color: "#5f8f9c" }), S = P.map((t) => { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3, v = t.map(([x, y]) => new THREE.Vector3(x - cx, y - cy, 0)), geo = new THREE.BufferGeometry().setFromPoints(v); geo.setIndex([0, 1, 2]); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, face); m.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(v), rim)); m.userData.noInk = true; m.renderOrder = 3; g.add(m); return { m, cx, cy, v: [cx * (0.5 + 0.8 * r()) + 0.5 * (r() - 0.5), 0.7 + 1.5 * r() + 0.4 * cy, 1.3 + 2.3 * r()] as V3, w: [(r() - 0.5) * 16, (r() - 0.5) * 16, (r() - 0.5) * 9] as V3, wait: 0.05 * Math.hypot(cx, cy) }; });
  return Object.assign(g, { at: (age: number, foot = -1.7) => { g.visible = age > 0; if (g.visible) for (const s of S) { const a = Math.max(0, age - s.wait), land = foot + 0.02 - s.cy, G0 = 9.8, hit = (s.v[1] + Math.sqrt(s.v[1] ** 2 - 2 * G0 * land)) / G0, u = Math.min(a, hit), e = a >= hit ? 1 : 0, sl = Math.min(0.18, (a - hit) * 0.4) * e; s.m.position.set(s.cx + s.v[0] * (u + sl), s.cy + s.v[1] * u - 0.5 * G0 * u * u, s.v[2] * (u + sl)); if (e) s.m.rotation.set(PI / 2, 0, s.w[2]); else s.m.rotation.set(s.w[0] * u, s.w[1] * u, s.w[2] * u); } } });
};
