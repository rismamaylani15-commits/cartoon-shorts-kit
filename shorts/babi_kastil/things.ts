// Babi kastil · THE THINGS that move: the fire of the props, the smoke of the mine, the smell of bacon, the stones that fall, the toy tower.
// Models: tools/props/babi_*.sculta. Motion of nature: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { rng } from "../../kit/toon/tex";
import { puff } from "../../kit/toon/world";
import { noise } from "../../kit/noise";
import { balls, flameMat } from "../api_dinamit/sets";
import { quiet } from "../merpati_bom/things";

export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("babi_" + n, { px, line: 1.6, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, win = (t: number, a: number, b: number) => ease((t - a) / (b - a)), lerp = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const TAU = 2 * Math.PI, frac = (v: number) => v - Math.floor(v), alpha = (m: THREE.Mesh, a: number) => { (m.material as THREE.ShaderMaterial).uniforms.uA.value = a; };

/** a bed of flames w wide (x), d deep (z), h high; at(t, power 0..1) */
export const blaze = (w: number, d: number, h: number, n = 90, seed = 5) => {
  const f = balls(n, flameMat(h * 1.05), "#7a1a10"), r = rng(seed), S = Array.from({ length: n }, () => [r(), r() - 0.5, r() - 0.5, 0.7 + 0.6 * r(), r()]), P = f.im.geometry.attributes.position, gust = noise({ seed, freq: 0.7 }), flick = noise({ seed: seed + 1, freq: 0.9 }), g = f.g;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = y > 0 ? 1 - 0.62 * y ** 0.8 : 1; P.setXYZ(i, P.getX(i) * k, y > 0 ? y * 1.75 : y * 0.8, P.getZ(i) * k); } // a ball drawn out to a tongue of flame
  return Object.assign(g, { at: (t: number, power: number) => { g.visible = power > 0.01; S.forEach(([a, x, z, s, q], i) => {
    const k = frac(a + t * (0.95 + 0.4 * q)), H = h * power * (0.55 + 0.45 * Math.cos(x * 2.6)), sway = 0.16 * k * gust(x * 3 + t * 1.8, i * 0.3);
    f.set(i, [x * w * (1 - 0.5 * k) + sway, H * k, z * d * (1 - 0.4 * k)], s * 0.17 * Math.sqrt(w * h) * 0.55 * Math.sin(Math.PI * k ** 0.6) * power * (1 - 0.55 * k) * (1 + 0.3 * flick(i * 3.1, t * 2)), 1.5, 0.018); }); } });
};
/** smoke that rolls out of `from` and climbs along `dir` (m); at(t, power) */
export const fume = (from: V3, dir: V3, s = 0.5, n = 14, o: { top?: string; low?: string; rate?: number; seed?: number } = {}) => {
  const g = new THREE.Group(), r = rng(o.seed ?? 4), w = noise({ seed: o.seed ?? 4, freq: 0.5 }), P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: o.top ?? "#e9e2de", low: o.low ?? "#a59aa6" }); g.add(m); return { m, k: i / n, x: r() - 0.5, z: r() - 0.5 }; }); g.userData.noInk = true;
  return Object.assign(g, { at: (t: number, power: number, since = 99) => { g.visible = power > 0.01; P.forEach(({ m, k, x, z }) => { const life = frac(k + t * (o.rate ?? 0.4)), born = since - life / (o.rate ?? 0.4) > 0, e = s * (0.5 + 1.7 * life); m.position.set(from[0] + dir[0] * life + (x + 0.7 * w(k * 9, t)) * s * (0.5 + 2 * life), from[1] + dir[1] * life ** 1.2, from[2] + dir[2] * life + z * s); m.scale.set(e * 1.4, e * 1.4, 1); alpha(m, born ? 0.95 * power * clamp(life * 8) * clamp((1 - life) * 2.6) : 0); }); } });
};
/** a burst of dust at a place: at(age) */
export const dust = (at: V3, R: number, n = 12, o: { up?: number; color?: string; low?: string; life?: number; seed?: number } = {}) => {
  const g = new THREE.Group(), r = rng(o.seed ?? 7), life = o.life ?? 1.6, P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: o.color ?? "#fff0d8", low: o.low ?? "#d9b894" }), a = r() * TAU, u = 0.35 + 0.65 * r(); g.add(m); return { m, d: [Math.cos(a) * u, (0.1 + 0.9 * r()) * (o.up ?? 0.5), Math.sin(a) * u * 0.7], s: 0.5 + 0.6 * r(), l: 0.75 + 0.25 * r() }; }); g.userData.noInk = true;
  return Object.assign(g, { at: (t: number) => { g.visible = t > 0 && t < life; if (!g.visible) return; const e = 1 - (1 - clamp(t / (life * 0.55))) ** 3; P.forEach(({ m, d, s, l }) => { m.position.set(at[0] + d[0] * R * e, at[1] + d[1] * R * e, at[2] + d[2] * R * e); const q = R * s * (0.35 + 0.75 * e); m.scale.set(q, q, 1); alpha(m, clamp(t * 16) * clamp((life * l - t) / (life * 0.5))); }); } });
};
/** the smell of bacon: a soft ribbon along a path, its head at k (0..1), its tail len behind */
export const smell = (path: V3[], width = 0.3, len = 0.5) => {
  const c = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), N = 90, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx: number[] = [];
  for (let i = 0; i <= N; i++) { uv.set([i / N, 0, i / N, 1], i * 4); if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 1 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; uniform float uA; void main(){ float e = abs(v.y * 2.0 - 1.0), a = smoothstep(1.0, 0.86, e) * smoothstep(0.0, 0.35, v.x); vec3 c = mix(vec3(1.0, 0.95, 0.72), vec3(1.0, 0.76, 0.38), smoothstep(0.55, 0.8, e)); gl_FragColor = vec4(c, a * uA * 0.88); }" });
  const g = quiet(new THREE.Mesh(geo, m)), w = noise({ seed: 12, freq: 1 }), p = new THREE.Vector3(); g.renderOrder = 5;
  return Object.assign(g, { at: (t: number, k: number, a = 1) => { g.visible = a > 0.01 && k > 0.01; m.uniforms.uA.value = a; for (let i = 0; i <= N; i++) { const u = clamp(k - len * (1 - i / N)), q = i / N, W = width * (0.35 + 0.65 * Math.sin(Math.PI * clamp(q * 0.94 + 0.02)) ** 0.6) * (0.7 + 0.5 * u); c.getPoint(u, p); const s = 0.22 * w(u * 5 - t * 1.1, 2) + 0.16 * Math.sin(u * 22 - t * 5); pos.set([p.x + s - W / 2, p.y + 0.1 * Math.sin(u * 15 - t * 4), p.z, p.x + s + W / 2, p.y + 0.1 * Math.sin(u * 15 - t * 4) + 0.1, p.z], i * 6); } geo.attributes.position.needsUpdate = true; } });
};

// ---------- the turret that falls ----------
/** 13 layers of four lumps, 1.5 x 1.5 x 1 m; `foot` = the middle of the turret on the grass. rest: they lie; at(age, lean): it leans, breaks at 0, and comes down */
export const FALL = { g: 15, layers: 13 };
export const stones = (foot: V3, out: [number, number]) => {
  const g = new THREE.Group(), r = rng(31), n = FALL.layers * 4, L = Math.hypot(...out), o: [number, number] = [out[0] / L, out[1] / L], B = Array.from({ length: n }, (_, i) => {
    const l = Math.floor(i / 4), q = i % 4, p: V3 = [(q % 2 ? 0.75 : -0.75), l + 0.5, q < 2 ? 0.75 : -0.75], u = l / FALL.layers, far = 0.7 + 3.9 * u + 1.2 * (r() - 0.5), side = 2.6 * (r() - 0.5) * (0.6 + 0.6 * u), s = 0.62 + 0.36 * r(), m = new THREE.Group().add(thing("batu", [0, 0, 0], 0, 1, 2.4)); if (l === FALL.layers - 1) for (const [a, b] of [[0.45, 0.45], [-0.45, 0.45], [0.45, -0.45]]) m.add(thing("merlon", [Math.sign(p[0]) * a, 0.5, Math.sign(p[2]) * b], 0, 1, 2.4)); else if (q === 0 && (l === 4 || l === 9)) m.add(thing("merlon_gelap", [0, 0, 0.62], 0, 1, 2.4)); g.add(m);
    return { m, p, s, end: [o[0] * far + o[1] * side + p[0] * 0.4, 0.3 * s + 0.95 * Math.max(0, 1 - far / 4.2) * (0.35 + 0.65 * r()), o[1] * far - o[0] * side + p[2] * 0.4] as V3, rot: [r() * 5 - 2.5, r() * 5, r() * 5 - 2.5] as V3, late: 0.05 * r() };
  }), axis = new THREE.Vector3(o[1], 0, -o[0]);
  g.position.set(...foot);
  return Object.assign(g, { at: (age: number, lean = 0) => { const Q = new THREE.Quaternion().setFromAxisAngle(axis, lean), v = new THREE.Vector3(); B.forEach((b) => {
    const t = Math.max(0, age - b.late); v.set(...b.p).applyQuaternion(Q); const drop = v.y - 0.5 * FALL.g * t * t, y = Math.max(b.end[1], drop), T = Math.sqrt((2 * Math.max(0.01, v.y - b.end[1])) / FALL.g), k = clamp(t / T), e = ease(k * 0.5) * 2 * (k < 1 ? 1 : 1), hop = t > T ? 0.22 * Math.abs(Math.sin((t - T) * 9)) * Math.exp(-(t - T) * 5) : 0;
    b.m.position.set(mix(v.x, b.end[0], Math.min(1, e)), y + hop, mix(v.z, b.end[2], Math.min(1, e))); b.m.quaternion.copy(Q).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(...b.rot)), k); b.m.scale.setScalar(mix(1, b.s, k)); }); } });
};

// ---------- the toy tower ----------
export const CUBE = 0.17, TOYS = ["#ffc935", "#3f8fe0", "#f28a2e", "#58b36a", "#e2564a"];
/** five blocks and a battlement on the point `foot`. at(t, pull, hand): the lowest block leaves with the hand at `pull` (s), the rest comes down */
/** where each block comes to rest from the foot: on the table, in the picture */ const REST_AT: [number, number][] = [[0, 0], [-0.03, 0.02], [0.13, 0.08], [-0.27, 0.12], [-0.08, 0.25], [0.12, 0.29]];
export const toyTower = (foot: V3) => {
  const g = new THREE.Group(), l = TOYS.map((c, i) => { const m = thing("kubus", [0, 0, 0], 0, 1, 3, { toy: toon({ color: c, spec: 0.5 }) }); g.add(m); return { m, i, }; }), top = thing("mainan_atas", [0, 0, 0], 0, 1, 3); g.add(top); l.push({ m: top, i: 5 });
  return Object.assign(g, { at: (t: number, pull: number, hand: V3 | null) => l.forEach(({ m, i }) => {
    const y0 = foot[1] + CUBE * (i + 0.5); if (i === 0) { if (hand) m.position.set(...hand); else m.position.set(foot[0], y0, foot[2]); m.rotation.set(0, 0.12, 0); return; }
    const a = Math.max(0, t - pull), d = Math.min(CUBE, 4.9 * a * a), T = Math.max(0, a - 0.16 - 0.02 * i), base = foot[1] + CUBE / 2, fall = Math.sqrt((y0 - CUBE - base + 0.02) / 4.9) + 0.06, k = clamp(T / fall), hop = 0.07 * Math.abs(Math.sin(clamp((T - fall) / 0.3) * Math.PI)), y = mix(y0 - d, base, k * k);
    m.position.set(foot[0] + REST_AT[i][0] * k, y + hop, foot[2] + REST_AT[i][1] * k); m.rotation.set(0, 0.1 * i + 0.5 * k * (i % 2 ? 1 : -1), (i % 2 ? -1 : 1) * (Math.PI / 2) * (i === 5 ? 1 : i > 2 ? 2 : 1) * k); }) });
};
/** the middle of the table under the toy */ export const TABLE_X = -0.9;
/** a thing worn on the head of person p; dy = how high its brow sits */
export const onHead = (m: THREE.Object3D, p: { hips: V3; head?: { tilt?: number } }, dy = 0.84) => { const a = p.head?.tilt ?? 0, h = dy - 0.42; m.position.set(p.hips[0] / 2 - Math.sin(a) * h, p.hips[1] / 2 + 0.42 + Math.cos(a) * h, p.hips[2] / 2 + 0.02); m.rotation.z = a; };
