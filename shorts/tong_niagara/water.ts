// Tong Niagara · THE WATER. River, falls and plunge pool: what one sees and what the barrel rides on come from the same numbers.
// The picture on the water runs with the time the water has travelled (its `flow`, s), so it is drawn out as the water falls faster, as real water is.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, type V3 } from "../../kit/toon/look";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";

const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** half the width of the brink, the height of the falls, how far downstream the ends of the horseshoe lie (m) */
export const W = 64, DROP = 48, ENDS = 45;
const lobe = noise({ seed: 17, freq: 0.055, octaves: 3 }), step_ = noise({ seed: 23, freq: 0.06, octaves: 2 });
/** the brink: its z at a place across */
export const brink = (x: number) => ENDS * (Math.abs(x) / W) ** 2.2 + 1.7 * lobe(x, 4) * (1 - sm(W - 14, W, Math.abs(x)));
/** how far the river and the gorge swing aside, far away, so that one never looks along them to the end */
export const swing = (z: number) => -230 * sm(-110, -620, z) + 270 * sm(170, 660, z);
/** half the width of the river (above) and of the gorge (below) */
export const half = (z: number) => W + 26 * sm(-70, -260, z) + 16 * sm(ENDS, ENDS + 34, z);
/** the three ledges of the rapids: metres before the brink */
const LEDGES = [15, 29, 46];
/** the still height of the river, s m before the brink */
export const bedH = (s: number, x: number) => 0.012 * s + LEDGES.reduce((h, l) => h + 0.62 * sm(l - 1.6, l + 0.5, s + 5 * step_(x, l)), 0) - 0.34 * sm(3.2, 0, s);
/** foam on the river: at the foot of each ledge, and more towards the brink */
const riverFoam = (s: number, x: number) => Math.min(1, LEDGES.reduce((f, l) => { const d = l - (s + 5 * step_(x, l)); return f + (d > -0.8 && d < 11 ? Math.exp(-Math.max(0, d) / 4.2) : 0); }, 0) + 0.24 * sm(70, 12, s));
const WAVES = [[0.9, 0.55, 2.1, 0.5], [-0.45, 0.9, 2.9, 0.36], [1.7, 0.7, 3.7, 0.2]] as const; // kx, kz, speed, share
/** height of the running waves: `rough` m */
const ripple = (x: number, z: number, t: number, rough: number) => rough * WAVES.reduce((h, [a, b, w, k]) => h + k * Math.sin(x * a + z * b - t * w), 0);
export const riverH = (x: number, z: number, t: number) => { const s = brink(Math.min(W, Math.max(-W, x))) - z; return bedH(Math.max(0, s), x) + ripple(x, z, t, 0.06 + 0.24 * sm(75, 30, s) * sm(0, 4, s)); };
/** the fall: a point of the sheet `T` s after the brink, at x across */
export const FALL_T = 3.05;
export const sheet = (x: number, T: number): V3 => {
  const e = 0.05, k = Math.max(-W, Math.min(W, x)), dz = (brink(Math.min(W, k + e)) - brink(Math.max(-W, k - e))) / (Math.min(W, k + e) - Math.max(-W, k - e)), n = Math.hypot(dz, 1), out = 4.6 * (1 - Math.exp(-0.95 * T)) + 1.5 * lobe(x * 1.7, 40) * Math.min(1, T);
  return [x - (dz / n) * out, -0.34 - 0.9 * T - 4.9 * T * T, brink(k) + out / n];
};
/** the pool below: metres from the foot of the falls */
const FOOT: [number, number][] = Array.from({ length: 65 }, (_, i) => { const p = sheet(-W + 2 * i, 3); return [p[0], p[2]]; });
export const fromFoot = (x: number, z: number) => FOOT.reduce((d, [a, b]) => Math.min(d, Math.hypot(x - a, z - b)), 1e9);
export const poolH = (x: number, z: number, t: number) => -DROP + ripple(x, z, t, 0.1 + 0.75 * Math.exp(-fromFoot(x, z) / 17));

const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0); }`;
const n5 = (v: number) => v.toFixed(5), RIPPLE = `float ripple(vec2 p, float t){ return ${WAVES.map(([a, b, w, k]) => `${n5(k)} * sin(p.x * ${n5(a)} + p.y * ${n5(b)} - t * ${n5(w)})`).join(" + ")}; }`;
const VERT = `attribute vec4 aW; varying vec4 vW; varying vec2 vUv; varying vec3 vWp, vN; uniform float uT; ${RIPPLE}
  void main(){ vUv = uv; vW = aW; vec3 p = position; float e = 0.3, h = ripple(p.xz, uT); p.y += aW.z * h; vec2 g = aW.z * vec2(ripple(p.xz + vec2(e, 0.0), uT) - h, ripple(p.xz + vec2(0.0, e), uT) - h) / e; vN = normalize(mat3(modelMatrix) * normalize(normal + vec3(-g.x, 0.0, -g.y))); vec4 w = modelMatrix * vec4(p, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const HEAD = `varying vec4 vW; varying vec2 vUv; varying vec3 vWp, vN; uniform float uT; uniform vec3 uFoam, uGreen, uDeep, uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSeaDark, uSkyC[8]; ${LOOK_GLSL} ${NOISE}
  vec3 river(vec3 N, float foam, vec2 q, float k){   // the open water: green, lit, with painted strokes and lace where it breaks. q = metres across, seconds along × 6
    vec3 V = vWp - cameraPosition; float d = length(V), e = clamp(abs(V.y) / d, 0.0, 1.0); vec3 c = mix(uSeaFar, uSeaMid, smoothstep(0.0, 0.14, e)); c = mix(c, uSeaNear, smoothstep(0.14, 0.75, e));
    c *= 0.66 + 0.46 * clamp(dot(N, uSun) + 0.12, 0.0, 1.0); float fr = pow(1.0 - max(dot(N, -V / d), 0.0), 4.0); c = mix(c, uSkyC[2], 0.3 * fr);
    float lod = max(-2.0, log2(max(d, 1.0) / 9.0)), l0 = floor(lod), lf = fract(lod);
    for (int i = 0; i < 2; i++) { float s = pow(2.0, l0 + float(i)), a = (i == 0 ? 1.0 - lf : lf) * (1.0 - smoothstep(4.0, 5.6, lod)); vec2 p = q / s; p += 0.35 * vec2(vn(p * 1.3), vn(p.yx * 1.3)); float f = fb(p * vec2(1.7, 0.5)); c = mix(c, uSeaDark, smoothstep(0.6, 0.65, f) * 0.45 * a); c = mix(c, uSeaStroke, smoothstep(0.34, 0.3, f) * 0.6 * a); }
    float lanes = fb(q * vec2(0.42, 0.12)), lace = fb(q * vec2(1.5, 0.5) + 5.0), near = smoothstep(24.0, 4.0, d), fine = near > 0.0 ? fb(q * vec2(5.5, 2.0) + 9.0) - 0.5 : 0.0, w = smoothstep(1.02 - 0.86 * foam, 1.12 - 0.07 * near - 0.86 * foam, lanes * 0.62 + lace * 0.62 + 0.34 * near * fine);   // close by the foam breaks into sharp lace
    float net = near > 0.0 ? fb(q * vec2(2.4, 0.9) + 3.0) : 0.5, shade = mix(smoothstep(0.35, 0.65, lace), smoothstep(0.44, 0.5, net), near); w *= 1.0 - near * smoothstep(0.36, 0.31, fb(q * vec2(1.5, 0.6) + 21.0));   // right under the lens foam is a net, with the green through its holes
    return mix(c, uFoam * mix(vec3(0.76, 0.90, 0.94), vec3(1.0), shade) * mix(vec3(1.0), uLit, 0.9), w * k); }`;
/** no water inside the barrel: x, z, radius of the round piece that is left out (radius < 0 = none) */
export const DRY = { value: new THREE.Vector3(0, 0, -1) };
export const mat = (body: string, o: { back?: boolean } = {}) => {
  const m = new THREE.ShaderMaterial({ side: o.back === false ? THREE.FrontSide : THREE.DoubleSide, uniforms: { uT: { value: 0 }, uDry: DRY, uFoam: { value: rgb("#fbfefd") }, uGreen: { value: rgb("#46b8a0") }, uDeep: { value: rgb("#1c7f86") } }, vertexShader: VERT, fragmentShader: `uniform vec3 uDry; ${HEAD}\nvoid main(){ if (distance(vWp.xz, uDry.xy) < uDry.z) discard; ${body} }` });
  Object.assign(m.uniforms, U); return m;
};
export const grid = (rows: V3[][], w: (i: number, j: number) => [number, number, number, number], uv: (i: number, j: number) => [number, number]) => {
  const p: number[] = [], a: number[] = [], u: number[] = [], ix: number[] = [], n = rows[0].length;
  rows.forEach((r, i) => r.forEach((q, j) => { p.push(...q); a.push(...w(i, j)); u.push(...uv(i, j)); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const k = i * n + j; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aW", new THREE.Float32BufferAttribute(a, 4)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
export const body = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial) => { const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData.noInk = me.userData.noAO = true; me.renderOrder = -3; return Object.assign(me, { at: (t: number) => { m.uniforms.uT.value = t; } }); };
export const line = (a: number, b: number, d: number) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);

/** the river from the horizon to the brink and down the falls: one skin. aW = [flow (s), foam, waves (m), how far down 0..1] */
export const riverAndFalls = () => {
  const X = [...line(-W - 1.2, W + 1.2, 0.8)], S = [1150, 900, 700, 540, 420, 330, 260, 210, 170, 140, 118, 100, 86, 75, 66, ...line(1, 60, 1.05).reverse(), 0.5, 0], TT = line(0.06, FALL_T, 0.068);
  const up = S.map((s) => X.map((x): V3 => { const k = Math.max(-W, Math.min(W, x)), z = brink(k) - s; return [(x * half(z < ENDS ? Math.min(z, ENDS) : ENDS)) / W + swing(z), bedH(s, x), z]; })), down = TT.map((T) => X.map((x) => sheet(x, T)));
  const flow = S.map((s) => -s / (4.5 + 6 * Math.exp(-s / 30)));
  const g = grid([...up, ...down], (i, j) => (i < S.length ? [flow[i], riverFoam(S[i], X[j]), 0.06 + 0.24 * sm(75, 30, S[i]) * sm(0, 4, S[i]), 0] : [TT[i - S.length], 0, 0, Math.min(1, -down[i - S.length][j][1] / DROP)]), (i, j) => [X[j], (i < S.length ? -S[i] : TT[i - S.length] * 9)]);
  return body(g, mat(`float T = vW.x - uT, y = vW.w; vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), c;
    vec3 r = river(N, vW.y, vec2(vUv.x, T * 6.0), 1.0); float over = smoothstep(-0.55, 0.03, vW.x);   // the river turns to green glass as it bends over the brink
    c = r; if (over > 0.0) { float ax = vUv.x + 0.5 * (vn(vec2(vUv.x * 0.6, T * 0.8)) - 0.5), lanes = fb(vec2(ax * 0.55, T * 0.9)), thin = fb(vec2(ax * 2.3 + 3.0, T * 2.0 + 9.0)), hair = fb(vec2(ax * 6.0, T * 3.4)), fall = smoothstep(0.0, 0.5, y);
      float w = smoothstep(0.66 - 0.42 * fall, 0.80 - 0.40 * fall, lanes * 0.62 + thin * 0.44); vec3 glass = mix(uDeep, uGreen, smoothstep(0.35, 0.62, thin)) * (1.05 - 0.1 * y); glass = mix(glass, vec3(0.60, 0.82, 0.88), smoothstep(0.05, 0.6, y));
      c = mix(glass, uFoam, w); c = mix(c, vec3(0.64, 0.80, 0.88), smoothstep(0.52, 0.40, hair) * 0.5 * smoothstep(0.03, 0.3, y)); c = mix(c, uFoam, smoothstep(0.62, 0.68, hair) * 0.6 * smoothstep(0.05, 0.4, y));
      float dv = distance(vWp, cameraPosition), close_ = smoothstep(34.0, 9.0, dv), f1 = fb(vec2(ax * 13.0, T * 6.0)), f2 = fb(vec2(ax * 31.0, T * 11.0));   // threads that only show from near by
      c = mix(c, uFoam, smoothstep(0.54, 0.62, f1) * 0.6 * close_ * (0.25 + 0.75 * smoothstep(0.0, 0.12, y))); c = mix(c, c * vec3(0.72, 0.86, 0.90), smoothstep(0.44, 0.36, f1) * 0.6 * close_); c = mix(c, uFoam, smoothstep(0.60, 0.68, f2) * 0.5 * smoothstep(14.0, 5.0, dv));
      float crease = smoothstep(0.05, 0.0, abs(lanes - 0.45)); c = mix(c, c * vec3(0.66, 0.80, 0.86), crease * 0.55);
      if (gl_FrontFacing) c *= mix(uShadeC * 1.3, uLit, 0.38 + 0.62 * clamp(dot(N, uSun) * 1.1 + 0.42, 0.0, 1.0));
      else { float b = clamp(0.06 + 0.62 * w * (0.55 + 0.45 * lanes) + 0.34 * smoothstep(0.48, 0.64, hair) + 0.3 * smoothstep(0.5, 0.66, f1) * close_ - 0.3 * smoothstep(0.5, 0.36, thin), 0.0, 1.0); c = mix(vec3(0.10, 0.40, 0.50), vec3(0.42, 0.82, 0.86), smoothstep(0.0, 0.45, b)); c = mix(c, vec3(0.95, 1.0, 0.99), smoothstep(0.4, 0.95, b)); }   // from behind: the daylight comes through
      c = mix(c, uFoam * uLit, smoothstep(0.80, 1.0, y + 0.16 * (thin - 0.5)) * 0.8); c = mix(r, c, over); }
    c += glows(c, vWp, N) * 0.6; gl_FragColor = vec4(fogged(c, vWp, 0.7), 1.0);`));
};
/** the pool and the river in the gorge. aW = [flow, foam, waves, 0] */
export const gorgeWater = () => {
  const Z = [-15, -13, -11, -9, -7, -5, -3, -1, 1, 3, 5, 7.5, 10, ...line(13, 170, 2.6), 180, 195, 215, 240, 270, 310, 360, 420, 500, 600, 720, 860, 1020, 1200], N = 72, wide = (z: number) => (z < ENDS ? Math.min(W + 6, W * (Math.max(z + 13, 0.01) / (ENDS + 13)) ** (1 / 2.2) + 9) : half(z) + 4);
  const rows = Z.map((z) => Array.from({ length: N + 1 }, (_, j): V3 => [((2 * j) / N - 1) * wide(z) + swing(z), -DROP, z])), near = rows.map((r) => r.map(([x, , z]) => fromFoot(x, z)));
  return body(grid(rows, (i, j) => [Z[i] / 4, Math.min(1, 1.15 * Math.exp(-near[i][j] / 21) + 0.13) * (rows[i][j][2] < brink(Math.min(W, Math.max(-W, rows[i][j][0]))) + 2 ? 0.62 : 1), 0.1 + 0.75 * Math.exp(-near[i][j] / 17), near[i][j]], (i, j) => [rows[i][j][0], Z[i]]), mat(`vec3 N = normalize(vN); float d = vW.w; vec2 q = vWp.xz + 1.6 * vec2(vn(vWp.xz * 0.12 + uT * 0.15), vn(vWp.zx * 0.12 - uT * 0.12)); q.y -= uT * 3.4;
    vec3 c = river(N, vW.y, vec2(q.x, q.y * 1.6), 1.0); float cell = abs(fb(q * 0.42) - 0.5) + 0.35 * abs(fb(q * 1.3 + 4.0) - 0.5);   // foam lines: the net that drifts away from a waterfall
    c = mix(c, uFoam * uLit * 0.97, smoothstep(0.075, 0.03, cell) * smoothstep(120.0, 8.0, d) * 0.8); c += glows(c, vWp, N) * 0.6; gl_FragColor = vec4(fogged(c, vWp, 0.7), 1.0);`));
};
/** round white lumps that swell and sink: water that boils. place(r) = where one lies and how big it is (m) */
export const lumps = (n: number, seed: number, place: (r: () => number, i: number) => { p: V3; s: number }) => {
  const r = rng(seed), q = new THREE.Object3D(), m = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vN, vWp; void main(){ mat4 M = modelMatrix * instanceMatrix; vN = normalize(mat3(M) * normal); vec4 w = M * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vN, vWp; ${LOOK_GLSL} void main(){ float l = smoothstep(-0.3, 0.45, dot(normalize(vN), uSun)); vec3 c = mix(vec3(0.62, 0.79, 0.87), vec3(0.98, 1.0, 1.0), l) * mix(vec3(1.0), uLit, 0.8); gl_FragColor = vec4(fogged(c + glows(c, vWp, normalize(vN)) * 0.5, vWp, 0.7), 1.0); }` });
  Object.assign(m.uniforms, U);
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), m, n), L = Array.from({ length: n }, (_, i) => ({ ...place(r, i), a: r() * 6.283, v: 2 + 3 * r() })); im.frustumCulled = false; im.userData.noInk = im.userData.noAO = true;
  return Object.assign(im, { at: (t: number, k = 1) => { im.visible = k > 0.01; L.forEach((b, i) => { const u = 0.5 + 0.5 * Math.sin(t * b.v + b.a); q.position.set(b.p[0], b.p[1] + b.s * (0.8 * u - 0.45) * k, b.p[2]); q.scale.setScalar(Math.max(1e-4, b.s * (0.72 + 0.4 * u) * k)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
