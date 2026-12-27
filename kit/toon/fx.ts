// KIT · TOON FX: blasts, smoke, splinters, sparks and light shafts of the reference. Pure functions of the age (s): call at(age) every frame.
import * as THREE from "three";
import { LOOK_GLSL, skin, U, rgb, toon, type V3 } from "./look";
import { inkAll } from "./ink";
import { shine } from "./lamps";
import { rng } from "./tex";
import { puff } from "./world";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  out = (t: number) => 1 - (1 - clamp(t)) ** 3;
export type Fx = THREE.Group & { at: (age: number) => void };
const fx = (g: THREE.Group, at: (a: number) => void): Fx => {
  g.userData.noInk = true;
  at(-1);
  return Object.assign(g, { at });
};

/** the lava-like fire ball: overlapping balls painted yellow to orange with one dark line round the whole blob; it throws a few loose drops */
const fireMat = () => {
  const m = new THREE.ShaderMaterial({
    uniforms: { uHeat: { value: 1 } },
    vertexShader:
      `varying vec3 vN; varying vec3 vWp; varying vec3 vO; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal; #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vO = position; vec4 w = modelMatrix * p; vWp = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w; }`.replace(
        "; #ifdef",
        ";\n#ifdef",
      ),
    fragmentShader: `varying vec3 vN; varying vec3 vWp; varying vec3 vO; uniform float uHeat; void main(){ vec3 V = normalize(cameraPosition - vWp); float f = max(dot(normalize(vN), V), 0.0), up = 0.5 + 0.5 * vN.y; float k = 0.72 * f + 0.28 * up; vec3 c = mix(vec3(0.86, 0.27, 0.07), vec3(0.96, 0.46, 0.12), smoothstep(0.35, 0.6, k)); c = mix(c, vec3(0.99, 0.66, 0.24), smoothstep(0.68, 0.8, k)); c = mix(c, vec3(1.0, 0.83, 0.45), smoothstep(0.88, 0.95, k)); c = mix(vec3(0.27, 0.22, 0.24) * (0.6 + 0.7 * k), c, uHeat); gl_FragColor = vec4(c, 1.0); }`,
  });
  return m;
};
export const blast = (o: { R?: number; seed?: number; dir?: V3; drops?: number } = {}): Fx => {
  const R = o.R ?? 0.6,
    r = rng(o.seed ?? 3),
    n = 26,
    dir = new THREE.Vector3(...(o.dir ?? [0, 1, 0])),
    g = new THREE.Group(),
    m = fireMat(),
    im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), m, n + (o.drops ?? 5)),
    hull = new THREE.InstancedMesh(im.geometry, new THREE.MeshBasicMaterial({ color: "#5a1410", side: THREE.BackSide }), im.count);
  im.frustumCulled = hull.frustumCulled = false;
  g.add(hull, im);
  shine(g, { color: "#ff9a3c", strength: 1.6, reach: 7 * R });
  const B = Array.from({ length: im.count }, (_, i) => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
        drop = i >= n;
      return {
        v: v.multiplyScalar(drop ? 1.2 + 0.9 * r() : 0.2 + 0.72 * r()).addScaledVector(dir, drop ? 1.1 : 0.55 * r()),
        s: drop ? 0.1 + 0.1 * r() : 0.34 + 0.3 * r(),
        w: r() * 6,
      };
    }),
    q = new THREE.Object3D();
  return fx(g, (t) => {
    g.visible = t >= 0 && t < 1.1;
    if (!g.visible) return;
    const e = out(t / 0.28),
      fade = clamp((1.1 - t) / 0.45);
    g.userData.lampK = fade * clamp(t / 0.04);
    m.uniforms.uHeat.value = clamp(1.25 - t * 1.5);
    B.forEach((b, i) => {
      q.position.copy(b.v).multiplyScalar(R * (0.35 + 0.85 * e + 0.25 * t));
      if (i >= n) q.position.y -= 3 * t * t * R;
      const s = R * b.s * (0.35 + 0.75 * e) * (0.4 + 0.6 * fade) * (1 + 0.06 * Math.sin(t * 14 + b.w));
      q.scale.setScalar(Math.max(0.001, s));
      q.updateMatrix();
      im.setMatrixAt(i, q.matrix);
      q.scale.setScalar(Math.max(0.001, s + R * 0.035));
      q.updateMatrix();
      hull.setMatrixAt(i, q.matrix);
    });
    im.instanceMatrix.needsUpdate = hull.instanceMatrix.needsUpdate = true;
  });
};

/** a rolling cloud of gun smoke along dir */
export const smoke = (
  o: { R?: number; n?: number; seed?: number; dir?: V3; life?: number; top?: string; low?: string; rise?: number; /** opacity */ a?: number } = {},
): Fx => {
  const R = o.R ?? 0.7,
    n = o.n ?? 12,
    life = o.life ?? 2.6,
    r = rng(o.seed ?? 9),
    d = new THREE.Vector3(...(o.dir ?? [1, 0, 0])),
    g = new THREE.Group(),
    P = Array.from({ length: n }, (_, i) => {
      const m = puff({ seed: 1 + (i % 4), top: o.top, low: o.low });
      g.add(m);
      return { m, k: i / n, v: new THREE.Vector3((r() - 0.5) * 0.7, (r() - 0.35) * 0.6, (r() - 0.5) * 0.7), s: 0.6 + 0.7 * r(), t0: 0.12 * r() };
    });
  return fx(g, (t) => {
    g.visible = t >= 0 && t < life;
    if (!g.visible) return;
    for (const p of P) {
      const a = Math.max(0, t - p.t0),
        e = out(a / 0.9);
      p.m.position
        .copy(d)
        .multiplyScalar(R * (0.2 + 2.6 * p.k) * e)
        .addScaledVector(p.v, R * (0.4 + 1.1 * e));
      p.m.position.y += (o.rise ?? 0.25) * a;
      const s = R * p.s * (0.7 + 1.5 * e + 0.25 * a);
      p.m.scale.set(s, s, 1);
      (p.m.material as THREE.ShaderMaterial).uniforms.uA.value = (o.a ?? 1) * clamp(a * 14) * clamp((life - t) / (life * 0.55));
    }
  });
};

/** water thrown up: a sheet that opens like a crown, tears into fingers and threads and falls back, drops that fly off its edge, and a ring of foam left on the water. H = how high it jumps (m), dir = the way it leans (x, z). at(age) */
export const splash = (o: { H?: number; R?: number; n?: number; seed?: number; dir?: V3; y?: number } = {}): Fx => {
  const H = o.H ?? 1.2, R = o.R ?? 0.45 * H, n = o.n ?? 110, seed = o.seed ?? 5, r = rng(seed), g = new THREE.Group(), G = 9.8, V = Math.sqrt(2 * G * H), d = new THREE.Vector3(...(o.dir ?? [0, 0, 0]));
  const N = "float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.0), f.x), f.y); }",
    sheet = (k: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 128, 26, true), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...U, uRip: skin("water").map, uAge: { value: 0 }, uV: { value: V * (k ? 0.72 : 1) }, uR: { value: R * (k ? 0.55 : 1) }, uSd: { value: seed * 1.7 + k * 9 }, uD: { value: d.clone().multiplyScalar(R) } },
      vertexShader: `varying vec2 q; varying vec3 vWp; varying float vY, vF; uniform float uAge, uV, uR, uSd; uniform vec3 uD; ${N}
        void main(){ float a = uv.x * 6.28319, j = uv.y; vec2 c = vec2(cos(a), sin(a)); float f = n(c * 2.6 + uSd), e = n(c * 6.5 + uSd * 2.0); vF = 0.5 + 0.42 * f + 0.22 * e; float v0 = uV * vF * (0.06 + 0.94 * j), t = uAge * (0.92 + 0.16 * e); vec3 p = vec3(c.x, 0.0, c.y) * uR * (0.4 + (0.55 + 0.95 * j * vF) * 1.5 * t) + uD * t * j; p += 0.07 * uR * j * vec3(sin(a * 23.0 + 6.0 * j), 0.0, cos(a * 19.0 + 5.0 * j)); p.y = v0 * t - 4.9 * t * t; vY = p.y; q = vec2(uv.x * 40.0, j); vec4 w = modelMatrix * vec4(p, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 q; varying vec3 vWp; varying float vY, vF; uniform sampler2D uRip; uniform float uAge, uSd; ${LOOK_GLSL} ${N}
        void main(){ if (vY < -0.02) discard; float wr = mod(q.x, 40.0) + 1.6 * (n(vec2(q.x * 0.35, q.y * 4.0 + uSd)) - 0.5), s = 0.6 * n(vec2(wr * 0.9 + uSd, q.y * 3.0)) + 0.4 * n(vec2(wr * 2.3, q.y * 8.0 + uSd)), tear = mix(0.06, 0.72, smoothstep(0.05, 0.95, uAge)) * (0.45 + 0.75 * q.y); if (s < tear * 0.86 || q.y > 0.62 + 0.5 * n(vec2(wr * 1.3 + 9.0, uSd))) discard;
          vec3 N = normalize(vec3(cos(q.x * 0.15708 + 0.5 * sin(wr * 1.7)), 0.25 + 0.6 * q.y, sin(q.x * 0.15708 + 0.5 * sin(wr * 1.7)))); if (dot(N, cameraPosition - vWp) < 0.0) N = -N; float l = 0.5 + 0.5 * dot(N, uSun), rim = 1.0 - smoothstep(0.0, 0.13, s - tear * 0.86), st = smoothstep(0.45, 0.7, n(vec2(wr * 3.4, q.y * 2.0 + uSd)));
          vec3 c = mix(vec3(0.12, 0.5, 0.56), vec3(0.55, 0.82, 0.83), l); c = mix(c, vec3(0.99, 0.96, 0.89) * (0.72 + 0.32 * l), clamp(0.85 * rim + 0.6 * st + 0.75 * smoothstep(0.45, 0.95, q.y), 0.0, 1.0)); c *= 0.7 + 0.42 * texture2D(uRip, vec2(q.x * 0.1, q.y * 0.5 - uAge * 0.4)).r; gl_FragColor = vec4(fogged(c * mix(vec3(1.0), uLit, 0.8), vWp, 1.0), 0.97); }` })); m.frustumCulled = false; return m; };
  const S = [sheet(0), sheet(1)], geo = new THREE.SphereGeometry(1, 9, 7), im = new THREE.InstancedMesh(geo, toon({ color: "#e4f1ef", shade: "#5fb0c2", spec: 0.8, glow: 0.3, bare: true }), n), q = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const L = Array.from({ length: n }, () => ({ a: 6.28 * r(), v0: V * (0.45 + 0.7 * r()), out: (0.5 + 1.5 * r()) * R * 1.5, s: H * (0.005 + 0.015 * r() ** 3), t0: 0.12 * r() }));
  const foam = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uCurl: skin("smoke").map, uA: { value: 0 }, uE: { value: 0 } }, vertexShader: "varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 q; uniform sampler2D uCurl; uniform float uA, uE; uniform vec3 uLit; ${N} void main(){ float d = length(q), w = 0.4 * n(q * 5.0 + 3.0) + 0.35 * n(q * 12.0) + 0.25 * n(q * 26.0); float ring = smoothstep(0.26, 0.04, abs(d - 0.74 + 0.4 * (w - 0.5))), in_ = smoothstep(0.55, 0.6, w) * (1.0 - smoothstep(0.5, 0.8, d)); float m = max(smoothstep(0.42, 0.5, ring * (0.45 + w) * (1.15 - 0.4 * uE)), 0.85 * in_ * (1.0 - uE)) * (1.0 - smoothstep(0.93, 1.0, d)); gl_FragColor = vec4(mix(vec3(0.7, 0.85, 0.85), vec3(0.98, 0.95, 0.88), smoothstep(0.35, 0.6, w)) * (0.72 + 0.32 * texture2D(uCurl, q * 0.6).r) * mix(vec3(1.0), uLit, 0.8), uA * m); }` }));
  im.frustumCulled = false; foam.position.y = (o.y ?? 0) + 0.03; foam.renderOrder = -2; g.add(...S, im, foam); g.userData.noAO = true;
  return fx(g, (t) => {
    g.visible = t >= 0 && t < 2.6; if (!g.visible) return;
    S.forEach((m, i) => { const a = Math.max(0, t - 0.05 * i); m.visible = t < 1.4; (m.material as THREE.ShaderMaterial).uniforms.uAge.value = a; });
    L.forEach((p, i) => { const a = Math.max(0, t - p.t0), y = p.v0 * a - 0.5 * G * a * a, vy = p.v0 - G * a; v.set(Math.cos(p.a) * p.out + d.x * R, vy, Math.sin(p.a) * p.out + d.z * R); const sp = v.length(); q.position.set(v.x * a + Math.cos(p.a) * R * 0.4, y, v.z * a + Math.sin(p.a) * R * 0.4); q.quaternion.setFromUnitVectors(up, v.normalize()); const s = y < -0.03 || a <= 0 ? 0 : p.s * Math.min(1, a * 12); q.scale.set(s, s * (1 + 0.14 * sp), s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); });
    im.instanceMatrix.needsUpdate = true; const e = 1 - Math.pow(1 - Math.min(1, t / 1.6), 2.4), k = R * (0.7 + 2.6 * e); foam.scale.set(k, 1, k); const u = (foam.material as THREE.ShaderMaterial).uniforms; u.uA.value = clamp(t * 12) * clamp((2.6 - t) / 1.3); u.uE.value = e;
  });
};

/** steam over a cup: two thin wavy threads that wander up and fade, H m tall, the foot at the origin */
export const steam = (o: { H?: number; a?: number; seed?: number } = {}): Fx => {
  const H = o.H ?? 0.3,
    g = new THREE.Group(),
    time = { value: 0 },
    fade = { value: 0 };
  for (const i of [0, 1]) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 1, 28),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uCurl: skin("smoke").map,
          uT: time,
          uA: fade,
          uP: { value: (o.seed ?? 1) * 1.7 + i * 2.6 },
          uH: { value: H * (1 - 0.18 * i) },
          uX: { value: (i - 0.5) * 0.11 * H },
        },
        vertexShader: `uniform float uT, uP, uH, uX; varying vec2 vUv; void main(){ vUv = uv; float y = uv.y;
  vec3 o = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  float x = uX * (1.0 + 1.6 * y) + uH * 0.075 * (0.3 + y) * sin(y * 8.0 - uT * 4.2 + uP), w = uH * 0.05 * (0.55 + 0.6 * sin(3.14 * y));
  gl_Position = projectionMatrix * viewMatrix * vec4(o + r * (x + position.x * w) + vec3(0.0, y * uH, 0.0), 1.0); }`,
        fragmentShader: `uniform sampler2D uCurl; uniform float uA, uT; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.x * 2.0 - 1.0), y = vUv.y;
  gl_FragColor = vec4(1.0, 1.0, 1.0, (texture2D(uCurl, vec2(vUv.x * 0.15, vUv.y * 0.6 - uT * 0.15)).r * 2.0 - 0.7) * uA * smoothstep(0.0, 0.5, e) * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.45, 1.0, y))); }`,
      }),
    );
    m.frustumCulled = false;
    g.add(m);
  }
  return fx(g, (t) => {
    g.visible = t >= 0;
    time.value = t;
    fade.value = (o.a ?? 0.5) * clamp(t * 4);
  });
};

/** broken planks thrown out of a hit: inked splinters on ballistic paths that land and stay */
export const splinters = (
  o: {
    n?: number;
    v?: number;
    dir?: V3;
    seed?: number;
    floor?: number;
    size?: number;
    /** other colours: dirt, stone */ colors?: string[];
    /** lumps instead of splinters */ lumps?: boolean;
    /** nothing lands nearer than this (a hole) */ clear?: number;
  } = {},
): Fx => {
  const n = o.n ?? 60,
    r = rng(o.seed ?? 21),
    g = new THREE.Group(),
    geo = new THREE.BufferGeometry(),
    L = o.size ?? 0.16;
  const pts = [
      [-1, 0, 0],
      [-0.25, 0.15, 0.05],
      [0.4, 0.1, 0.05],
      [1, 0.02, 0],
      [0.15, -0.14, 0.05],
      [-0.5, -0.09, 0.05],
    ],
    idx = [0, 5, 1, 1, 5, 4, 1, 4, 2, 2, 4, 3];
  const pos: number[] = [];
  for (const s of [1, -1]) for (const i of s > 0 ? idx : [...idx].reverse()) pos.push(pts[i][0] * L, pts[i][1] * L, (pts[i][2] + 0.03) * s * L);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(
      o.lumps ? new THREE.DodecahedronGeometry(L * 0.5, 0) : geo,
      toon({ color: "#ffffff", coat: o.lumps ? "earth" : "wood" }),
      n,
    ),
    c = new THREE.Color(),
    cols = (o.colors ?? ["#e6bd80", "#c08a4c", "#a3703a", "#f0d6a6"]).map(rgb),
    hold = new THREE.Group();
  im.castShadow = true;
  im.frustumCulled = false;
  hold.add(im);
  g.add(hold);
  const d = new THREE.Vector3(...(o.dir ?? [0, 0.6, 0]));
  const S = Array.from({ length: n }, (_, i) => {
      const q = cols[Math.floor(r() * cols.length)];
      im.setColorAt(i, c.setRGB(q.x, q.y, q.z));
      return {
        v: new THREE.Vector3(r() - 0.5, r() * 0.9, r() - 0.5).multiplyScalar((o.v ?? 4) * (0.5 + 0.8 * r())).addScaledVector(d, o.v ?? 4),
        rot: new THREE.Vector3(r() * 6, r() * 6, r() * 6),
        w: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(22),
        s: 0.45 + 1.5 * r() * r() + 0.3 * r(),
      };
    }),
    q = new THREE.Object3D(),
    fl = o.floor ?? -0.6;
  if (o.clear)
    for (const p of S) {
      const T = (p.v.y + Math.sqrt(Math.max(0, p.v.y ** 2 - 19.6 * fl))) / 9.8,
        far = (Math.hypot(p.v.x, p.v.z) * (1 - Math.exp(-1.1 * T))) / 1.1,
        k = Math.max(1, (o.clear * (1 + 0.5 * r())) / Math.max(far, 0.01));
      p.v.x *= k;
      p.v.z *= k;
    }
  inkAll(hold, { px: 2.2, edges: false });
  return fx(g, (t) => {
    g.visible = t >= 0;
    if (!g.visible) return;
    S.forEach((p, i) => {
      const land = (p.v.y + Math.sqrt(Math.max(0, p.v.y ** 2 - 2 * 9.8 * fl))) / 9.8,
        a = Math.min(t, land),
        drag = (1 - Math.exp(-1.1 * a)) / 1.1;
      q.position.set(p.v.x * drag, p.v.y * a - 4.9 * a * a, p.v.z * drag);
      q.rotation.set(p.rot.x + p.w.x * a, p.rot.y + p.w.y * a, p.rot.z + p.w.z * a);
      if (t >= land) {
        q.position.y = fl + 0.01;
        q.rotation.set(PI2, 0, p.rot.z + p.w.z * land);
      }
      q.scale.setScalar(p.s * clamp(t * 30));
      q.updateMatrix();
      im.setMatrixAt(i, q.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.children.forEach((k) => {
      ((k as THREE.InstancedMesh).instanceMatrix ?? im.instanceMatrix).needsUpdate = true;
    });
  });
};
const PI2 = Math.PI / 2;

const flat = (f: string, u: Record<string, { value: unknown }>, add = true) => {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: u,
    vertexShader:
      "varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec2 vUv; varying vec3 vWp; uniform float uTime; ${LOOK_GLSL} ${f}`,
  });
  Object.assign(m.uniforms, U);
  return m;
};
/** a drawn fire, w x h m, its foot at the origin: tongues that lick and sway, in layers (dark rim, red, orange, yellow, pale heart), bits of flame that tear off and rise. It always turns its face to the
 * camera, upright. n = tongues (1 = a candle). at(t, k): k = how high it burns, 0 = out */
export const fire = (w = 1, h = 1, o: { n?: number; seed?: number } = {}) => {
  const n = Math.max(1, Math.min(9, o.n ?? 5)), m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, defines: { N: n },
      uniforms: { uPlasma: skin("flame").map, uToy: U.uToy, uT: { value: 0 }, uK: { value: 1 }, uS: { value: o.seed ?? 1 }, uWH: { value: new THREE.Vector2(w, h) } },
      vertexShader: /* glsl */ `uniform vec2 uWH; varying vec2 v; void main(){ v = vec2(position.x * 1.5, position.y * 1.35 - 0.06); vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float s = length(modelMatrix[0].xyz); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - c)); vec3 p = c + s * (r * v.x * uWH.x + vec3(0.0, v.y * uWH.y, 0.0)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: /* glsl */ `uniform sampler2D uPlasma; uniform float uT, uK, uS, uToy; uniform vec2 uWH; varying vec2 v;
  float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1.0, 0.0)), f.x), mix(fh(i + vec2(0.0, 1.0)), fh(i + 1.0), f.x), f.y); }
  float h1(float x){ return fract(sin(x * 91.7 + uS * 13.1) * 4375.85); }
  float smx(float a, float b, float k){ float q = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0); return mix(b, a, q) + k * q * (1.0 - q); }
  // one tongue: foot at x0, wide low belly, a tip that whips; > 0 inside, 1 in its middle, and less towards the tip so that the pale heart stays low
  float lick(vec2 p, float x0, float w, float h, float ph, float sp){ float y = p.y / h; if (y > 1.0 || y < -0.12) return -1.0; float a = max(y, 0.0); float c = x0 + w * (0.42 * a * sin(4.2 * a - uT * sp + ph) + 0.34 * a * a * sin(8.0 * a - uT * sp * 1.7 + 2.0 * ph)); float hw = w * 0.86 * pow(y + 0.13, 0.42) * pow(1.0 - a, 0.92); return 1.0 - abs(p.x - c) / max(hw, 1e-4) - 0.62 * a; }
  void main(){
    float r = uWH.x / uWH.y, f = -1.0; vec2 p = vec2(v.x * r, v.y / max(uK, 0.02));                      // in heights of the fire
    for (int i = 0; i < N; i++) { float fi = float(i), u = N > 1 ? fi / float(N - 1) - 0.5 : 0.0, a = h1(fi + 1.0), b = h1(fi + 7.0); float tall = N > 1 ? (1.0 - 1.15 * u * u - 0.34 * a * step(0.5, mod(fi, 2.0))) : 1.0, beat = 0.88 + 0.12 * sin(uT * (6.5 + 3.0 * b) + 6.28 * a);
      f = smx(f, lick(p, u * r * 0.78, N > 1 ? r * (0.30 + 0.16 * b) * (1.0 + 1.6 / float(N)) : r * 0.62, tall * beat, 6.28 * b, 6.5 + 3.5 * a), 0.1); }
    if (N > 1) { f = smx(f, 1.0 - length(vec2(p.x / (0.56 * r), (p.y - 0.03) / 0.2)), 0.16);
      for (int i = 0; i < 4; i++) { float fi = float(i), u = fract(uT * (0.75 + 0.3 * h1(fi + 20.0)) + h1(fi + 30.0)), x = r * (0.62 * (h1(fi + 40.0) - 0.5) + 0.12 * sin(uT * 5.0 + fi * 2.0)); f = max(f, lick(p - vec2(x, 0.62 + 0.62 * u), 0.0, r * 0.13 * (1.0 - u) * step(0.12, u), 0.17 * (1.0 - 0.6 * u), fi, 8.0) * 0.6); } }
    float e = fwidth(f) + 1e-4; float sp = 0.0; if (uToy > 0.5 && N > 2) for (int i = 0; i < 9; i++) { float fi = float(i), u = fract(uT * (0.5 + 0.35 * h1(fi + 50.0)) + h1(fi + 60.0)); vec2 q = vec2(r * (0.9 * (h1(fi + 70.0) - 0.5) * (0.5 + u) + 0.1 * sin(uT * 6.0 + fi * 2.3)), 0.35 + 0.88 * u); sp = max(sp, (1.0 - smoothstep(0.5, 1.0, length((p - q) * vec2(1.0, 0.6)) / (0.013 * (1.2 - u)))) * smoothstep(1.0, 0.7, u)); }
    if ((f < -e - 0.05 && sp < 0.01) || uK < 0.02) discard;
    if (uToy > 0.5) { // the toy look: glowing paint. Dark red at the edge, streaks that climb, a pale heart low down, blue at the foot, sparks
      vec2 s = vec2(p.x * 7.0 / r, p.y * 3.2 - uT * 2.6); vec2 fu = s * vec2(0.16, 0.3) + 0.05 * fn(s * 1.7) + uS * 0.31; float n = clamp(texture2D(uPlasma, fu).r * 2.2 - 1.05, 0.0, 1.0), n2 = clamp(texture2D(uPlasma, fu * vec2(2.3, 1.7) + 0.4).r * 2.2 - 1.05, 0.0, 1.0), g = clamp(f + 0.34 * (n - 0.5) + 0.16 * (n2 - 0.5), 0.0, 1.0);
      vec3 c = mix(vec3(0.55, 0.07, 0.02), vec3(0.93, 0.2, 0.03), smoothstep(0.0, 0.14, g)); c = mix(c, vec3(1.0, 0.44, 0.04), smoothstep(0.1, 0.3, g)); c = mix(c, vec3(1.0, 0.72, 0.13), smoothstep(0.28, 0.5, g)); c = mix(c, vec3(1.0, 0.93, 0.56), smoothstep(0.5, 0.74, g)); c = mix(c, vec3(1.0, 0.99, 0.9), smoothstep(0.76, 0.98, g));
      c = mix(c, c * vec3(1.0, 0.66, 0.42), 0.5 * smoothstep(0.62, 0.75, n2) * (1.0 - smoothstep(0.5, 0.8, g))); c = mix(c, vec3(0.3, 0.42, 0.95), 0.55 * (1.0 - smoothstep(-0.02, 0.09, p.y)) * (1.0 - smoothstep(0.15, 0.5, g)));
      float al = smoothstep(-e, e + 0.05, f + 0.1 * (n - 0.5) * smoothstep(0.2, 0.9, p.y)); gl_FragColor = vec4(max(c, vec3(1.0, 0.75, 0.3) * sp), max(al, sp)); return; }
    vec3 c = vec3(0.62, 0.17, 0.06); c = mix(c, vec3(0.98, 0.33, 0.10), smoothstep(0.075 - e, 0.075 + e, f)); c = mix(c, vec3(1.0, 0.56, 0.13), smoothstep(0.27 - e, 0.27 + e, f)); c = mix(c, vec3(1.0, 0.81, 0.27), smoothstep(0.5 - e, 0.5 + e, f)); c = mix(c, vec3(1.0, 0.965, 0.77), smoothstep(0.76 - e, 0.76 + e, f));
    gl_FragColor = vec4(c, smoothstep(-e, e, f)); }`,
    }),
  );
  m.frustumCulled = false; m.renderOrder = 3; m.userData.noInk = m.userData.noAO = true;
  shine(m, { color: "#ff9a3c", strength: Math.min(1.1, 0.28 + 0.8 * h), reach: Math.min(5.5, 0.9 + 4.2 * h), at: [0, 0.45 * h, 0], flame: true });
  return Object.assign(m, { at: (t: number, k = 1) => { m.visible = k > 0.02; m.userData.lampK = Math.min(1.3, k); (m.material as THREE.ShaderMaterial).uniforms.uT.value = t + 10 * (o.seed ?? 1); (m.material as THREE.ShaderMaterial).uniforms.uK.value = k; } });
};
/** drawn fire on every candle of a model of Sculta (its parts painted "flame"): the modelled flames go, a living one stands on each wick */
export const candles = <T extends THREE.Object3D>(o: T, k = 1.7) => {
  const L: ReturnType<typeof fire>[] = [];
  o.updateMatrixWorld(true);
  const inv = o.matrixWorld.clone().invert();
  o.traverse((q) => {
    const me = q as THREE.Mesh;
    if (!me.isMesh || me.userData.paint !== "flame") return;
    me.visible = false;
    const P = me.geometry.attributes.position, M = inv.clone().multiply(me.matrixWorld), v = new THREE.Vector3(), B: THREE.Box3[] = [];
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); const b = B.find((x) => Math.hypot((x.min.x + x.max.x) / 2 - v.x, (x.min.z + x.max.z) / 2 - v.z) < 0.05); if (b) b.expandByPoint(v); else B.push(new THREE.Box3(v.clone(), v.clone())); }
    B.forEach((b, i) => { const h = (b.max.y - b.min.y) * k, f = fire(h * 0.5, h, { n: 1, seed: i + 1 }); f.position.set((b.min.x + b.max.x) / 2, b.min.y - 0.004, (b.min.z + b.max.z) / 2); L.push(f); });
  });
  if (L.length) o.add(...L);
  return Object.assign(o, { burn: (t: number, on = 1) => L.forEach((f) => f.at(t, on)) });
};
/** a warm soft glow that faces the camera (lamp, match, open fire) */
export const halo = (color = "#ffb347", size = 1, strength = 0.8) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uC: { value: rgb(color) }, uA: { value: strength }, uRay: { value: 0 } },
      vertexShader:
        "varying vec2 v; void main(){ v = uv * 2.0 - 1.0; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader:
        "varying vec2 v; uniform vec3 uC; uniform float uA, uRay; void main(){ float d = length(v), a = atan(v.y, v.x); float k = pow(max(0.0, 1.0 - d), 2.2); k *= 1.0 + uRay * (0.5 * sin(a * 9.0) + 0.35 * sin(a * 23.0 + 1.0)); gl_FragColor = vec4(uC * k * uA, 1.0); }",
    }),
  );
  m.scale.setScalar(size);
  m.userData.noInk = true;
  m.renderOrder = 4;
  return m;
};
/** a flash: a white-hot star with rays, gone in 0.2 s */
export const flash = (o: { R?: number; color?: string } = {}): Fx => {
  const g = new THREE.Group(),
    a = halo(o.color ?? "#ffb347", 1, 1),
    b = halo("#fff3c8", 1, 1.4);
  (a.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.9;
  (b.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.6;
  g.add(a, b);
  const R = o.R ?? 1.4;
  shine(g, { color: o.color ?? "#ffb347", strength: 1.5, reach: 3.2 * R });
  return fx(g, (t) => {
    g.visible = t >= 0 && t < 0.26;
    const k = clamp(1 - t / 0.26);
    a.scale.setScalar(R * 2.2 * (0.6 + 0.5 * out(t / 0.1)));
    b.scale.setScalar(R * (0.7 + 0.4 * out(t / 0.1)));
    (a.material as THREE.ShaderMaterial).uniforms.uA.value = 1.3 * k;
    (b.material as THREE.ShaderMaterial).uniforms.uA.value = 1.8 * k * k;
    g.userData.lampK = k;
  });
};
/** burning sparks: short bright streaks */
export const sparks = (o: { n?: number; v?: number; dir?: V3; seed?: number; life?: number; color?: string; loop?: boolean } = {}): Fx => {
  const n = o.n ?? 26,
    r = rng(o.seed ?? 33),
    life = o.life ?? 0.7,
    d = new THREE.Vector3(...(o.dir ?? [0, 1, 0])),
    im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.05, 0.008, 0.008),
      new THREE.MeshBasicMaterial({ color: o.color ?? "#ffc04a", toneMapped: false }),
      n,
    ),
    g = new THREE.Group();
  im.frustumCulled = false;
  g.add(im);
  shine(g, { color: o.color ?? "#ffc04a", strength: 0.7, reach: 2.4 });
  const S = Array.from({ length: n }, () => ({
      v: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(o.v ?? 2.4).addScaledVector(d, (o.v ?? 2.4) * (0.4 + 0.7 * r())),
      L: life * (0.4 + 0.6 * r()),
      p: r(),
    })),
    q = new THREE.Object3D(),
    X = new THREE.Vector3(1, 0, 0);
  return fx(g, (t) => {
    g.visible = t >= 0 && (o.loop || t < life);
    if (!g.visible) return;
    g.userData.lampK = o.loop ? 0.6 : clamp(1 - t / life);
    S.forEach((s, i) => {
      const a = o.loop ? (t + s.p * s.L) % s.L : t,
        vy = s.v.y - 6 * a;
      q.position.set(s.v.x * a, s.v.y * a - 3 * a * a, s.v.z * a);
      q.quaternion.setFromUnitVectors(X, new THREE.Vector3(s.v.x, vy, s.v.z).normalize());
      const k = clamp(1 - a / s.L);
      q.scale.set(0.5 + 1.3 * k, 1.6 * k, 1.6 * k);
      q.updateMatrix();
      im.setMatrixAt(i, q.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
};
/** a visible beam of light: from a window corner pair (a, b) along dir, L m long */
export const shaft = (a: V3, b: V3, dir: V3, L: number, o: { color?: string; strength?: number } = {}) => {
  const A = new THREE.Vector3(...a),
    B = new THREE.Vector3(...b),
    D = new THREE.Vector3(...dir).normalize().multiplyScalar(L),
    g = new THREE.BufferGeometry(),
    C = B.clone().add(D),
    E = A.clone().add(D);
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([...A.toArray(), ...B.toArray(), ...C.toArray(), ...A.toArray(), ...C.toArray(), ...E.toArray()], 3),
  );
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  const m = new THREE.Mesh(
    g,
    flat(
      `uniform vec3 uC; uniform float uA; void main(){ float e = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x); float s = 0.75 + 0.25 * sin(vUv.x * 21.0 + 0.4 * sin(uTime)); gl_FragColor = vec4(uC * uA * e * s * (1.0 - 0.75 * vUv.y), 1.0); }`,
      { uC: { value: rgb(o.color ?? "#fff2d6") }, uA: { value: o.strength ?? 0.28 } },
    ),
  );
  m.userData.noInk = true;
  m.renderOrder = 4;
  m.frustumCulled = false;
  return m;
};
