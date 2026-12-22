// KIT · TOON FX: blasts, smoke, splinters, sparks and light shafts of the reference. Pure functions of the age (s): call at(age) every frame.
import * as THREE from "three";
import { LOOK_GLSL, U, rgb, toon, type V3 } from "./look";
import { inkAll } from "./ink";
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
        fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.x * 2.0 - 1.0), y = vUv.y;
  gl_FragColor = vec4(1.0, 1.0, 1.0, uA * smoothstep(0.0, 0.5, e) * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.45, 1.0, y))); }`,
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
  return fx(g, (t) => {
    g.visible = t >= 0 && t < 0.26;
    const k = clamp(1 - t / 0.26);
    a.scale.setScalar(R * 2.2 * (0.6 + 0.5 * out(t / 0.1)));
    b.scale.setScalar(R * (0.7 + 0.4 * out(t / 0.1)));
    (a.material as THREE.ShaderMaterial).uniforms.uA.value = 1.3 * k;
    (b.material as THREE.ShaderMaterial).uniforms.uA.value = 1.8 * k * k;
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
