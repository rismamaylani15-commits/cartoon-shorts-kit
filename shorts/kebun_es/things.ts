// Kebun es · THE THINGS that change: apple trees in blossom that ice over, thaw and wilt; the jet of the hose. Models: tools/props/kebun_*.sculta. Trees: ProcThreeTree. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { plants, type PlantName } from "../../kit/toon/plants";
import { paint, rng } from "../../kit/toon/tex";
import { noise, roughen } from "../../kit/noise";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("kebun_" + n, { px, line: 1.7, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
export const FENCE = 1.7;
/** ice 0..1 creeps over leaves, then wood, then blossoms on the farmer's side; wilt 0..1 browns the neighbour's side */
export const WEATHER = { uIce: { value: 0 }, uWilt: { value: 0 }, /** hard white light on the ice of the trees */ uGloss: { value: 1 }, uLine: { value: FENCE } };
const GLSL = /* glsl */ `uniform float uIce, uWilt, uLate, uLine, uAmt, uGloss;
float ih(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float in3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
  return mix(mix(mix(ih(i), ih(i + e.yxx), f.x), mix(ih(i + e.xyx), ih(i + e.yyx), f.x), f.y), mix(mix(ih(i + e.xxy), ih(i + e.yxy), f.x), mix(ih(i + e.xyy), ih(i + 1.0), f.x), f.y), f.z); }
`;
const done = new WeakSet<THREE.Material>();
/** a toon material that obeys the weather; late = how far into the frost it is taken (0 leaves, 0.3 wood, 0.55 blossoms) */
export const weathered = (m: THREE.Material, late: number, amount = 0.78) => {
  if (done.has(m)) return m;
  done.add(m);
  const s = m as THREE.ShaderMaterial, swap = (a: string, b: string) => { if (!s.fragmentShader.includes(a)) throw new Error("the toon shader has changed: " + a); s.fragmentShader = s.fragmentShader.replace(a, b); };
  Object.assign(s.uniforms, WEATHER, { uLate: { value: late }, uAmt: { value: amount } });
  swap("void main(){", GLSL + "void main(){");
  swap("N = normalize(vWn);", `N = normalize(vWn); float lum = dot(base, vec3(0.3, 0.6, 0.1)), mine = step(vWp.x, uLine), at0 = uLate + 0.25 * in3(vWp * 3.0), ice = mine * smoothstep(at0, at0 + 0.2, uIce);
  base = mix(base, mix(vec3(0.42, 0.26, 0.15), vec3(0.62, 0.44, 0.26), lum) * (0.8 + 0.4 * in3(vWp * 9.0)), (1.0 - mine) * step(0.6, uAmt) * 0.92 * uWilt);
  base = mix(base, vec3(0.7, 0.9, 1.0) * (0.55 + 0.75 * lum), uAmt * 0.8 * ice);`);
  swap("c = mix(c, base, uGlow);", "c = mix(c, base, max(uGlow, 0.44 * uAmt * ice)); if (uAmt > 0.6) { float edge = pow(1.0 - abs(dot(N, V)), 2.0), hs = abs(dot(N, normalize(normalize(uSun) + V))), run = in3(vWp * vec3(16.0, 3.5, 16.0)); c = mix(c, vec3(0.86, 0.96, 1.0), ice * uGloss * clamp(0.7 * edge + 0.85 * smoothstep(0.62, 0.7, run) * smoothstep(0.35, 0.8, hs) + smoothstep(0.965, 0.985, hs), 0.0, 1.0)); } c += ice * uGloss * 0.55 * smoothstep(0.93, 0.99, in3(vWp * 34.0)) * (0.5 + 0.5 * uLit);");
  return m;
};

export const partsOf = (n: string) => { const l: THREE.Mesh[] = []; model("kebun_" + n).traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.paint) l.push(o as THREE.Mesh); }); return l; };
const quiet = <T extends THREE.Object3D>(m: T, shadow = false) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = shadow; m.frustumCulled = false; return m; };
/** clear ice: nearly nothing where one looks straight through it, white along its edges */
export const iceMat = (a = 0.42, glow = 0.45, cracks = 0) => { const m = toon({ color: "#d3f0ff", opacity: a, spec: 1, glow }), k = "gl_FragColor = vec4(fogged(c, vWp, uFogK), uOpacity);"; if (!m.fragmentShader.includes(k)) throw new Error("the toon shader has changed: " + k); m.depthWrite = false; m.fragmentShader = m.fragmentShader.replace(k, "float rim = pow(1.0 - abs(dot(N, V)), 2.2), hard = 0.0; " + (cracks ? `{ vec3 h1 = normalize(vec3(-0.55, 0.6, 0.6)), h2 = normalize(vec3(0.62, 0.5, 0.6)), h3 = normalize(vec3(-0.75, -0.2, 0.62)); hard = max(max(smoothstep(0.972, 0.98, dot(N, h1)), smoothstep(0.985, 0.99, dot(N, h2))), smoothstep(0.989, 0.993, dot(N, h3))); float a = in3(vWp * 3.1 + 4.0) + 0.25 * in3(vWp * 13.0); hard = max(hard, ${cracks.toFixed(2)} * smoothstep(0.012, 0.004, abs(a - 0.62)) * smoothstep(0.55, 0.62, in3(vWp * 1.9 + 9.0))); rim = max(rim, smoothstep(0.45, 0.75, rim * 1.4)); }` : "") + "gl_FragColor = vec4(fogged(mix(c, vec3(0.95, 0.99, 1.0), max(0.75 * rim, hard)), vWp, uFogK), max(0.9 * hard, mix(uOpacity * 0.55, min(1.0, uOpacity + 0.55), rim)));"); if (cracks) m.fragmentShader = m.fragmentShader.replace("void main(){", GLSL.slice(GLSL.indexOf("float ih")) + "void main(){"); return m; };

export interface Tree { x: number; z: number; h: number; turn: number; y?: number; far?: boolean }
/** only the leaves that a twig holds (the recipe drops the finest twigs), and the undersides of the boughs, where ice hangs */
const HELD = new WeakMap<THREE.BufferGeometry, { leaves: THREE.BufferGeometry; kept: number[]; under: THREE.Vector3[] }>();
const held = (leaves: THREE.BufferGeometry, wood?: THREE.BufferGeometry) => {
  const was = HELD.get(leaves); if (was) return was;
  const P = leaves.attributes.position, near = new Set<string>(), under: THREE.Vector3[] = [], S = 0.2, key = (x: number, y: number, z: number) => Math.floor(x / S) + "," + Math.floor(y / S) + "," + Math.floor(z / S), kept: number[] = [], index: number[] = [];
  if (wood) {
    const w = wood.index ? wood.toNonIndexed() : wood, Q = w.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), top = new THREE.Box3().setFromBufferAttribute(Q as THREE.BufferAttribute).max.y, tri = new THREE.Triangle(), n = new THREE.Vector3();
    for (let i = 0; i < Q.count; i += 3) {
      tri.setFromAttributeAndIndices(Q as THREE.BufferAttribute, i, i + 1, i + 2); tri.getNormal(n);
      for (const [p, q] of [[tri.a, tri.b], [tri.b, tri.c], [tri.c, tri.a]]) { const steps = Math.ceil(p.distanceTo(q) / 0.1); for (let s = 0; s <= steps; s++) { a.lerpVectors(p, q, s / Math.max(1, steps)); for (let d = 0; d < 27; d++) near.add(key(a.x + ((d % 3) - 1) * S * 0.8, a.y + ((Math.floor(d / 3) % 3) - 1) * S * 0.8, a.z + (Math.floor(d / 9) - 1) * S * 0.8)); if (n.y < -0.45 && a.y > 0.28 * top && a.y < 0.75 * top && s) under.push(b.copy(a).clone()); } }
    }
  }
  for (let i = 0; i < P.count; i += 4) if (!wood || near.has(key((P.getX(i) + P.getX(i + 2)) / 2, (P.getY(i) + P.getY(i + 2)) / 2, (P.getZ(i) + P.getZ(i + 2)) / 2))) kept.push(i);
  const keep = new Set(kept), old = leaves.index!; for (let i = 0; i < old.count; i += 3) if (keep.has(old.getX(i) - (old.getX(i) % 4))) index.push(old.getX(i), old.getX(i + 1), old.getX(i + 2));
  const g = leaves.clone().setIndex(index), out = { leaves: g, kept, under }; HELD.set(leaves, out); return out;
};
/** the hose from the tap's outlet over the grass, with a loop, to the back of the nozzle; dir = where the nozzle points */
export const hose = (from: V3) => {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), toon({ color: "#e0702f", spec: 0.5 })), dark = new THREE.Mesh(new THREE.BufferGeometry(), toon({ color: "#0b2a2a", glow: 1, opacity: 0.42 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = dark.frustumCulled = false; (dark.material as THREE.Material).depthWrite = false; dark.userData.noInk = dark.userData.noAO = true; m.add(dark); // dark: its shade on the grass it presses down
  return Object.assign(m, { at: (to: V3, dir: THREE.Vector3) => {
    const [x, , z] = from, bx = (x + to[0]) / 2, bz = Math.max(z, to[2]) + 0.42, back = new THREE.Vector3(...to).addScaledVector(dir, -0.14), p = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(...from), p(x + 0.05, from[1] - 0.12, z + 0.1), p(x + 0.02, 0.2, z + 0.13), p(x - 0.08, 0.014, z + 0.3), p(bx - 0.18, 0.014, bz + 0.1), p(bx + 0.14, 0.014, bz + 0.2), p(bx + 0.26, 0.016, bz - 0.02), p(bx + 0.02, 0.045, bz - 0.14), p(bx - 0.14, 0.014, bz + 0.04), p(bx + 0.02, 0.014, bz + 0.3), p(to[0] + 0.02, 0.05, to[2] + 0.34), p(back.x - 0.12 * dir.x, back.y - 0.3, back.z - 0.1 * dir.z), back, p(...to).addScaledVector(dir, -0.05)], false, "centripetal"), 150, 0.019, 10);
    dark.geometry.dispose(); const f = m.geometry.clone(), P = f.attributes.position, N = f.attributes.normal; for (let i = 0; i < P.count; i++) { const on = P.getY(i) < 0.09 ? 1 : 0; P.setXYZ(i, P.getX(i) + on * 0.035 * N.getX(i) + 0.01, on ? 0.016 : -1, P.getZ(i) + on * 0.035 * N.getZ(i) + 0.012); } dark.geometry = f;
  } });
};
/** an orchard in blossom: grown trees, blossoms on the outside of every crown, icicles under the boughs. frost(t): k = 0..1 how long the icicles are, fall = seconds since they let go */
export const orchard = (list: Tree[], o: { blooms?: number; size?: number; seed?: number; icicles?: number } = {}) => {
  const g = new THREE.Group(), r = rng(o.seed ?? 5), F: THREE.Matrix4[] = [], I: { p: THREE.Vector3; w: number; l: number; f: number; d: number }[] = [];
  for (const far of [false, true]) {
    const l = list.filter((t) => !!t.far === far); if (!l.length) continue;
    const p = plants([(far ? "apple_far" : "apple") as PlantName], l.length, 3, (i) => ({ p: [l[i].x, l[i].y ?? 0, l[i].z], h: l[i].h, turn: l[i].turn, k: 0.45 }), { dark: "#3d8a4a", light: "#8fce62" }); g.add(p);
    const [L, W] = p.children as THREE.InstancedMesh[]; weathered(L.material as THREE.Material, 0); if (W) weathered(W.material as THREE.Material, 0.3);
    const wood = held(L.geometry, W?.geometry); L.geometry = wood.leaves; const P = L.geometry.attributes.position, N = L.geometry.attributes.normal, C = L.geometry.attributes.color, m = new THREE.Matrix4(), out: number[] = [];
    for (const i of wood.kept) if (C.getX(i) > 0.8) out.push(i);
    const v = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    l.forEach((t, j) => {
      L.getMatrixAt(j, m); q.setFromRotationMatrix(new THREE.Matrix4().extractRotation(m));
      for (let k = 0; k < (o.blooms ?? 240) * (far ? 0.3 : 1); k++) {
        const i = out[Math.floor(r() * out.length)]; v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyQuaternion(q); n.x += (r() - 0.5) * 0.7; n.y += 0.15 + (r() - 0.5) * 0.7; n.z += (r() - 0.5) * 0.7; n.normalize();
        const z = (o.size ?? 0.082) * (0.75 + 0.5 * r()) * (far ? 1.9 : 1); F.push(new THREE.Matrix4().compose(v.clone().addScaledVector(n, 0.03), new THREE.Quaternion().setFromUnitVectors(up, n).multiply(new THREE.Quaternion().setFromAxisAngle(up, r() * 6)), s.setScalar(z)));
      }
      if (!far && t.x < FENCE) for (let k = 0; k < (o.icicles ?? 110); k++) { const c = wood.under[Math.floor(r() * wood.under.length)]; I.push({ p: v.copy(c).applyMatrix4(m).clone(), w: 0.2 + 0.14 * r(), l: 0.16 + 0.34 * r() ** 2, f: r(), d: r() * 0.5 }); }
    });
  }
  for (const me of partsOf("flower_low")) { const im = quiet(new THREE.InstancedMesh(me.geometry, weathered(toon({ color: me.userData.paint === "petal" ? "#fff0f4" : "#ffc845" }), 0.55), F.length), true); F.forEach((x, i) => im.setMatrixAt(i, x)); g.add(im); }
  const drip = I.length ? quiet(new THREE.InstancedMesh(partsOf("icicle")[0].geometry, iceMat(0.8, 0.7), I.length)) : null, m = new THREE.Matrix4(); if (drip) g.add(drip);
  const frost = (k: number, fall = -1) => { if (!drip) return; drip.visible = k > 0.01; I.forEach((c, i) => { const a = Math.min(1, Math.max(0, (k * 1.5 - c.f * 0.5))), u = Math.max(0, fall - c.d), y = c.p.y - 4.9 * u * u, z = y > 0.03 ? 1 : 0; drip.setMatrixAt(i, m.makeScale(c.w * a * z, c.l * a * z, c.w * a * z).setPosition(c.p.x, Math.max(0.03, y), c.p.z)); }); drip.instanceMatrix.needsUpdate = true; };
  frost(0);
  return Object.assign(g, { frost });
};

/** the jet of a hose: a smooth cord that breaks up into drops, thrown from `a` with speed v (m/s). at(t, a, v) */
export const jet = (n = 900, seed = 2) => {
  const r = rng(seed), g = new THREE.Group(), w = noise({ seed, freq: 0.9 }), geo = new THREE.SphereGeometry(1, 8, 6), blue = toon({ color: "#bfe6ff", glow: 0.5, spec: 1 }), im = quiet(new THREE.InstancedMesh(geo, blue, n)), cord = quiet(new THREE.Mesh(new THREE.BufferGeometry(), blue)); g.add(cord); const CORD = 0.62, D = Array.from({ length: n }, (_, i) => ({ u: i / n, a: r() * 6.283, s: Math.sqrt(r()), k: 0.5 + r() })),
    q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), p = new THREE.Vector3(), d = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(); g.add(im);
  return Object.assign(g, { at: (t: number, a: V3, v: V3, life = 1.15, floor = 0.03) => {
    const thick = (u: number) => 0.017 * (1 - 0.9 * (u / CORD) ** 3) * (1 + 0.3 * w(u * 14 - t * 9, 5)); // the smooth part: it ripples, thins and tears
    cord.geometry.dispose(); const line = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * CORD; return new THREE.Vector3(a[0] + v[0] * u, a[1] + v[1] * u - 4.9 * u * u + 0.05 * u * w(t * 1.5, u * 3), a[2] + v[2] * u); })), tube = new THREE.TubeGeometry(line, 42, 1, 9), P = tube.attributes.position, c0 = new THREE.Vector3();
    for (let i = 0; i <= 42; i++) { line.getPointAt(i / 42, c0); const R = Math.max(0.0005, thick((i / 42) * CORD)); for (let j = 0; j <= 9; j++) { const k = i * 10 + j; P.setXYZ(k, c0.x + (P.getX(k) - c0.x) * R, c0.y + (P.getY(k) - c0.y) * R, c0.z + (P.getZ(k) - c0.z) * R); } } cord.geometry = tube;
    const side = new THREE.Vector3(...v).cross(new THREE.Vector3(0, 1, 0)).normalize(), up = side.clone().cross(new THREE.Vector3(...v)).normalize();
    D.forEach((c, i) => {
      const u = ((c.u + t / life) % 1) * life, out = 0.012 + 0.32 * u * u + 0.06 * u; d.set(v[0], v[1] - 9.8 * u, v[2]);
      p.set(a[0] + v[0] * u, a[1] + v[1] * u - 4.9 * u * u, a[2] + v[2] * u).addScaledVector(side, out * c.s * Math.cos(c.a) + 0.05 * u * w(t * 1.5, u * 3)).addScaledVector(up, out * c.s * Math.sin(c.a));
      const R = (0.002 + 0.0045 * c.k ** 2) * Math.min(1, Math.max(0, (u - 0.16) * 4)), long = R * (4.2 - 2.2 * Math.min(1, u)), on = p.y > floor && R > 0 ? 1 : 0; q.setFromUnitVectors(X, d.normalize()); im.setMatrixAt(i, M.compose(p, q, S.set(long * on, R * on, R * on)));
    }); im.instanceMatrix.needsUpdate = true;
  } });
};

/** small things that drift through a box for ever (snow dust, dry petals, glitter): they fade in and out at its ends. at(t, k): k = 0..1 how many */
export const drift = (o: { n: number; at: V3; box: V3; v: V3; s: number; geo?: THREE.BufferGeometry; color: string; glow?: number; seed?: number }) => {
  const r = rng(o.seed ?? 3), w = noise({ seed: o.seed ?? 3, freq: 0.5 }), im = quiet(new THREE.InstancedMesh(o.geo ?? new THREE.SphereGeometry(1, 6, 5), toon({ color: o.color, glow: o.glow ?? 0.8 }), o.n)), P = Array.from({ length: o.n }, () => ({ p: [r(), r(), r()], s: 0.5 + r(), a: r() * 6, f: r() })), q = new THREE.Object3D(), axis = o.v.reduce((b, v, i) => (Math.abs(v) / o.box[i] > Math.abs(o.v[b]) / o.box[b] ? i : b), 0);
  return Object.assign(im, { at: (t: number, k = 1) => {
    im.visible = k > 0; P.forEach((c, i) => {
      const u = c.p.map((x, j) => (((x + (o.v[j] * t * (0.7 + 0.6 * c.f)) / o.box[j]) % 1) + 1) % 1), e = Math.sin(Math.PI * u[axis]) ** 0.4;
      q.position.set(o.at[0] + (u[0] - 0.5) * o.box[0] + 0.12 * w(i * 3.1, t), o.at[1] + (u[1] - 0.5) * o.box[1], o.at[2] + (u[2] - 0.5) * o.box[2] + 0.12 * w(i * 3.1 + 50, t)); q.rotation.set(c.a + t * 1.7, c.a * 2 + t, c.a + t * 1.1); q.scale.setScalar(o.s * c.s * e * Math.min(1, Math.max(0, k * 1.3 - c.f * 0.3))); q.updateMatrix(); im.setMatrixAt(i, q.matrix);
    }); im.instanceMatrix.needsUpdate = true;
  } });
};
/** all the ice of a crown comes down: n splinters over the trees, each lets go on its own moment, and bounces once. at(seconds since the first) */
export const iceRain = (list: Tree[], n = 760, over = 1.1) => {
  const r = rng(31), im = quiet(new THREE.InstancedMesh(partsOf("icicle")[0].geometry, toon({ color: "#dff5ff", glow: 0.6, spec: 1 }), n)), q = new THREE.Object3D(),
    P = Array.from({ length: n }, (_, i) => { const t = list[i % list.length], a = r() * 6.283, d = Math.sqrt(r()) * 0.42 * t.h; return { x: t.x + Math.cos(a) * d, z: t.z + Math.sin(a) * d, y: t.h * (0.45 + 0.42 * r()), t0: over * r() ** 1.3, s: 0.07 + 0.15 * r() ** 1.6, a: r() * 6, v: (r() - 0.5) * 9 }; });
  return Object.assign(im, { at: (t: number) => {
    im.visible = t > 0; P.forEach((c, i) => { const u = t - c.t0, T = Math.sqrt(c.y / 4.9), b = u - T, y = u < 0 ? -9 : b < 0 ? c.y - 4.9 * u * u : Math.max(0, 1.5 * b - 4.9 * b * b) + 0.012, k = b < 0.3 ? 1 : Math.max(0, 1 - (b - 0.3) / 0.9); q.position.set(c.x + (b > 0 ? 0.12 * c.v * Math.min(b, 0.3) : 0), y, c.z); q.rotation.set(c.a + c.v * Math.min(u, T + 0.3), 0, c.a * 2 + c.v * Math.min(u, T + 0.3)); q.scale.set(c.s * 0.8 * k, c.s * k, c.s * 0.8 * k); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true;
  } });
};
const bark = () => weathered(toon({ map: paint("bark").map }), 0.3), leafy = () => weathered(toon({ color: "#5fae52" }), 0), white = () => ({ petal: weathered(toon({ color: "#fff0f4" }), 0.55, 0.3), petal_pink: weathered(toon({ color: "#f9b2c6" }), 0.55, 0.3) });
/** the bough one goes near to: three blossoms, leaves, and the ice round each blossom. ice(k, fall): how far it has grown, seconds since it slid off */
export const HB: V3 = [-2.35, 1.12, -1.0], FL: V3 = [-2.342, 1.225, -0.97];
export const heroBough = () => {
  const g = new THREE.Group().add(thing("bough", HB, 0, 0.4, 2.4, { bark: bark() })), lm = leafy();
  const shells = ([[FL, 0.1, 0.95, 0, 0.12], [[HB[0] - 0.344, HB[1] + 0.14, HB[2] + 0.05], 0.085, 0.7, -0.45, 0.3], [[HB[0] + 0.408, HB[1] + 0.2, HB[2] + 0.03], 0.08, 0.8, 0.3, -0.2]] as [V3, number, number, number, number][]).map(([p, s, x, y, z]) => {
    const f = thing("flower", p, 0, s, 2.4, white()), i = thing("shell", [p[0], p[1] - 0.004, p[2] - 0.006], 0, s * 1.19, 2, { ice: iceMat(0.34, 0.45, 0.8), bubble: iceMat(0.7, 0.9) }); f.rotation.set(x, y, z); i.rotation.copy(f.rotation); i.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && o.userData.paint === "ice") me.geometry = lumpy(me.geometry); }); g.add(f, i); return { i, s: s * 1.19, y: i.position.y };
  });
  for (const [x, y, z, ry, rz, s] of [[0.12, 0.03, 0.02, -0.5, 0.5, 0.17], [-0.1, 0.03, 0.02, 2.7, 0.4, 0.16], [0.3, 0.06, -0.02, 0.5, 0.7, 0.15], [-0.26, 0.05, 0.03, 3.6, 0.3, 0.17], [-0.5, 0, 0.02, 2.9, 0.6, 0.16], [0.52, 0.09, 0.02, 0.3, 0.2, 0.16]]) { const l = thing("leaf", [HB[0] + x, HB[1] + y, HB[2] + z], ry, s, 2.2, { leaf_green: lm }); l.rotation.order = "YXZ"; l.rotation.z = rz; g.add(l); }
  const drops = Array.from({ length: 7 }, (_, i) => { const x = -0.6 + 0.19 * i, d = thing("icicle", [HB[0] + x, HB[1] - 0.035 + 0.05 * Math.sin(i * 2), HB[2] + 0.01], 0, 1, 1.6, { ice: iceMat(0.7, 0.6) }); g.add(d); return { d, l: 0.09 + 0.05 * ((i * 5) % 3), y: d.position.y }; });
  return Object.assign(g, { gate: shells[0].i.getObjectByProperty("isMesh", true) as THREE.Mesh, ice: (k: number, fall = -1) => {
    shells.forEach((c, i) => { const u = Math.max(0, fall - 0.12 * i), q = Math.min(1, Math.max(0, (k - 0.72) / 0.28)); c.i.visible = q > 0.01 && u < 0.6; c.i.scale.setScalar(c.s * (0.55 + 0.45 * q)); c.i.position.y = c.y - 4.9 * u * u; c.i.rotation.z = 0.12 + 4 * u; });
    drops.forEach((c, i) => { const u = Math.max(0, fall - 0.07 * ((i * 3) % 7)), q = Math.min(1, Math.max(0, k * 1.6 - 0.6)); c.d.visible = q > 0.01 && u < 0.5; c.d.scale.set(c.l * 0.8 * q, c.l * q, c.l * 0.8 * q); c.d.position.y = c.y - 4.9 * u * u; });
  } });
};
export const lumpy = (g: THREE.BufferGeometry) => roughen(mergeVertices(g.clone().deleteAttribute("normal").deleteAttribute("uv"), 1e-3), { seed: 11, freq: 1.15, amp: 0.3, octaves: 2 });
/** a twig of the neighbour's garden: three blossoms before his window, they wilt with the garden */
export const deadTwig = (p: V3) => {
  const g = new THREE.Group().add(thing("bough", [0, 0, 0], Math.PI, 0.4, 2.4, { bark: bark() })), m = { petal: weathered(toon({ color: "#fff0f4" }), 0.55), petal_pink: weathered(toon({ color: "#f9b2c6" }), 0.55) }, lm = leafy();
  for (const [x, y, z, s, rx, rz] of [[-0.42, -0.07, 0.07, 0.1, 2.1, 0.2], [-0.12, -0.09, 0.08, 0.11, 1.9, -0.25], [0.16, -0.06, 0.07, 0.1, 2.2, 0.15]]) { const f = thing("flower", [x, y, z], 0, s, 2.4, m); f.rotation.set(rx, 0, rz); f.scale.set(s * 0.8, s, s * 0.72); g.add(f); }
  for (const [x, ry, rz] of [[-0.28, 0.4, -1.2], [0.02, 2.6, -1.1], [0.32, 0.6, -1.3]]) { const l = thing("leaf", [x, -0.02, 0.02], ry, 0.13, 2.2, { leaf_green: lm }); l.rotation.order = "YXZ"; l.rotation.z = rz; g.add(l); }
  g.position.set(...p); return g;
};
/** the limb that breaks: it hangs lower and lower, snaps on `snap`, lands on the grass before the sign */
export const LIMB: V3 = [0.35, 1.86, -2.35], FALLEN: V3 = [-0.02, 0.09, -1.16];
export const limb = () => {
  const g = new THREE.Group().add(thing("limb", [0, 0, 0], 0, 1, 3.4, { bark: weathered(toon({ map: paint("bark").map }), 0.3, 0.55) })), r = rng(8), lm = weathered(toon({ color: "#5fae52" }), 0, 0.7), fm = weathered(toon({ color: "#ffe6ee" }), 0.55, 0.5), im = iceMat(0.8, 0.7);
  for (let i = 0; i < 15; i++) { const u = 0.35 + 1.15 * r(), l = thing("leaf", [u, 0.03 + 0.28 * r(), (r() - 0.5) * 0.36], r() * 6, 0.13 + 0.05 * r(), 2, { leaf_green: lm }); l.rotation.z = 0.5 * r(); g.add(l); }
  for (let i = 0; i < 9; i++) { const f = thing("flower_low", [0.4 + 1.1 * r(), 0.12 + 0.3 * r(), (r() - 0.5) * 0.4], 0, 0.075, 2, { petal: fm }); f.rotation.set(0.9 * r(), 0, 0.8 * (r() - 0.5)); g.add(f); }
  const tips = Array.from({ length: 9 }, (_, i) => { const d = thing("icicle", [0.2 + 0.15 * i, 0.0, 0.01], 0, 1, 1.6, { ice: im }); g.add(d); return { d, l: 0.24 + 0.09 * ((i * 4) % 3) }; });
  g.rotation.order = "YXZ"; g.position.set(...LIMB);
  return Object.assign(g, { at: (t: number, snap: number, ice: number) => {
    const load = Math.min(1, Math.max(0, (t - snap + 1.5) / 1.5)) ** 2, u = t - snap, T = 0.46, b = u - T;
    g.rotation.z = u < 0 ? 0.26 - 0.62 * load - 0.03 * load * Math.sin(t * 21) : b < 0 ? -0.36 + 0.42 * (u / T) : 0.06 * Math.exp(-7 * b) * Math.cos(20 * b); g.rotation.x = u < 0 ? 0 : 0.35 * Math.min(1, u / T);
    const out = 1 - (1 - Math.min(1, Math.max(0, u / T))) ** 2; g.rotation.y = -0.98 + 1.1 * out;
    g.position.y = u < 0 ? LIMB[1] : b < 0 ? LIMB[1] - (LIMB[1] - 0.09) * (u / T) ** 2 : 0.09 + Math.abs(0.09 * Math.exp(-6 * b) * Math.sin(13 * b)); g.position.z = LIMB[2] + (FALLEN[2] - LIMB[2]) * out; g.position.x = LIMB[0] + (FALLEN[0] - LIMB[0]) * out;
    tips.forEach((c) => { const q = Math.min(1, Math.max(0, ice * 1.6 - 0.6)); c.d.visible = q > 0.01 && b < 0; c.d.scale.set(c.l * 0.8 * q, c.l * q, c.l * 0.8 * q); });
  } });
};
