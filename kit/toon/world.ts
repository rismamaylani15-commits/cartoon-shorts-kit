// KIT · TOON WORLD: the painted outdoors of the reference: gradient sky, puffy clouds, a turquoise sea with little curved strokes, peach and
// lavender sea stacks with green crowns, vines and waterfalls, palms, jungle hills, pale far mountains. Everything takes its colour from setLook.
import * as THREE from "three";
import { LOOK_GLSL, skin, STYLE, U, toon, rgb, type V3 } from "./look";
import { TOY_SKY, toyCloud, toySea } from "./toy";
import { leaves, plant, plants } from "./plants";
import { paint, paintTex, rng } from "./tex";

const shader = (o: {
  v?: string;
  f: string;
  u?: Record<string, { value: unknown }>;
  side?: THREE.Side;
  transparent?: boolean;
  depthWrite?: boolean;
  instanced?: boolean;
}) => {
  const m = new THREE.ShaderMaterial({
    vertexShader:
      o.v ??
      `varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vWp; uniform float uTime;\n${LOOK_GLSL}\n${o.f}`,
    side: o.side ?? THREE.FrontSide,
    transparent: o.transparent ?? false,
    depthWrite: o.depthWrite ?? true,
    uniforms: { ...o.u },
  });
  Object.assign(m.uniforms, U);
  return m;
};

/** the sky: turn it with a sea that rocks around a ship (`sky.rotation.copy(...)`), so the two horizons stay one. It follows the camera (call place(camera) every frame, or just parent it to the camera's position) */
export const skyDome = () => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 24),
    shader({
      side: THREE.BackSide,
      depthWrite: false,
      f: `uniform vec3 uSkyC[8], uCloudT; uniform float uSkyH[8], uHoles, uToy; uniform mat4 modelMatrix; ${TOY_SKY} void main(){ float y = (normalize(vWp - cameraPosition) * mat3(modelMatrix)).y, h = clamp(y, 0.0, 1.0); if (uHoles > 0.5 && -y * 1000.0 > max(cameraPosition.y, 0.0) + 4.0) /* 4 m: a sea may lie lower than y = 0 */ { gl_FragColor = vec4(1.0, 0.0, 1.0, 1.0); return; } vec3 c = uSkyC[0]; for (int i = 1; i < 8; i++) c = mix(c, uSkyC[i], smoothstep(uSkyH[i-1], uSkyH[i], h)); if (uToy > 0.5) c = pow(toyWisps(toySky(h), normalize(vWp - cameraPosition)), vec3(0.4545)); gl_FragColor = vec4(mix(c, uFogC, smoothstep(0.0, -0.03, y)), 1.0); }`, // under the horizon: the haze the ground melts into
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  m.userData.noInk = true;
  m.onBeforeRender = (_r, _s, cam) => {
    m.position.setFromMatrixPosition(cam.matrixWorld);
    m.updateMatrixWorld();
    m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld);
  };
  return m;
};

/** a puffy cloud: overlapping balls, pale on top and lilac below. r = tone (0 low colour, 1 top colour) */
const puffTex = (seed: number, kind: "cloud" | "smoke") =>
  paintTex(
    `puff${kind}${seed}`,
    512,
    512,
    [1, 1],
    (x, r) => {
      const g1 = (v: number) => {
        const q = Math.round(255 * Math.max(0, Math.min(1, v)));
        return `rgb(${q},${q},${q})`;
      };
      const ball = (cx: number, cy: number, R: number, lo: number, hi: number) => {
        const g = x.createRadialGradient(cx - R * 0.25, cy - R * 0.4, R * 0.1, cx, cy, R);
        g.addColorStop(0, g1(hi));
        g.addColorStop(0.6, g1(hi * 0.72 + lo * 0.28));
        g.addColorStop(1, g1(lo));
        x.fillStyle = g;
        x.beginPath();
        x.arc(cx, cy, R, 0, 7);
        x.fill();
      };
      if (kind === "smoke") {
        const B = Array.from({ length: 34 }, () => {
          const a = r() * 6.28,
            d = Math.sqrt(r()) * 150;
          return [256 + Math.cos(a) * d, 256 + Math.sin(a) * d * 0.92, 42 + 44 * r()];
        }).sort((a, b) => a[1] - b[1]);
        for (const [cx, cy, R] of B) ball(cx, cy, R, 0.52, 0.95);
        return;
      }
      // cloud: a flat bottom, three or four heaps, many small curls along the top; pale above, lilac below
      const heaps = Array.from({ length: 4 }, (_, i) => ({
          x: 120 + i * 90 + 30 * (r() - 0.5),
          h: (i === 0 || i === 3 ? 60 : 125) + 55 * r(),
          w: 62 + 26 * r(),
        })),
        B: number[][] = [];
      for (const h of heaps)
        for (let i = 0; i < 26; i++) {
          const u = r() * 2 - 1,
            v = Math.sqrt(r()),
            top = h.h * (1 - u * u * 0.75);
          B.push([h.x + u * h.w, 335 - top * v, 17 + 26 * (1 - v * 0.55) * (0.6 + 0.6 * r())]);
        }
      for (let i = 0; i < 16; i++) B.push([75 + (i / 15) * 362, 338 + 8 * r(), 18 + 12 * r()]);
      B.sort((a, b) => b[1] - a[1]);
      for (const [cx, cy, R] of B) {
        const k = Math.max(0, Math.min(1, (352 - cy) / 130));
        ball(cx, cy, R, 0.12 + 0.66 * k, 0.42 + 0.62 * k);
      }
    },
    seed * 7 + 3,
  );
const BILL = `varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 c = modelMatrix * vec4(0.0,0.0,0.0,1.0); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec4 mv = viewMatrix * c; mv.xy += position.xy * s; vWp = c.xyz; gl_Position = projectionMatrix * mv; }`;
const puffMat = (kind: "cloud" | "smoke", seed: number, o: { top?: string; low?: string; fog?: number } = {}) =>
  shader({
    v: BILL,
    transparent: true,
    depthWrite: false,
    u: {
      uMap: { value: puffTex(seed, kind).map },
      uA: { value: 1 },
      uCurl: skin("smoke").map,
      uCurlN: skin("smoke").nor,
      uSeed: { value: seed * 0.37 },
      uOwn: { value: o.top ? 1 : 0 },
      uTopO: { value: rgb(o.top ?? "#ffffff") },
      uLowO: { value: rgb(o.low ?? "#888888") },
      uFogK: { value: o.fog ?? 0.25 },
    },
    f: `uniform sampler2D uMap, uCurl, uCurlN; uniform vec3 uCloudT, uCloudL, uTopO, uLowO; uniform float uSeed, uA, uOwn, uFogK, uToy; void main(){ vec4 t = texture2D(uMap, vUv); float a = smoothstep(0.25, 0.8, t.a) * uA; if (a < 0.01) discard; if (uToy > 0.5) { vec2 cv = vUv * 0.6 + uSeed + vWp.xy * 0.13 - uTime * vec2(0.0, 0.05); float curl = texture2D(uCurl, cv).r * 2.0 - 1.0; a *= smoothstep(-0.25, 0.3, curl + 1.6 * (t.a - 0.55)); vec2 s = vec2(0.012, 0.0), p = vUv * 2.0 - 1.0; vec3 n = normalize(vec3(p * 1.1 + 2.6 * vec2(texture2D(uMap, vUv - s).r - texture2D(uMap, vUv + s).r, texture2D(uMap, vUv - s.yx).r - texture2D(uMap, vUv + s.yx).r) + 0.9 * (texture2D(uCurlN, cv).xy * 2.0 - 1.0), 0.75)); t.r = 0.12 + 0.95 * smoothstep(-0.35, 0.95, dot(n, normalize(mat3(viewMatrix) * uSun))); t.r *= 0.72 + 0.4 * curl; } vec3 c = mix(mix(uCloudL, uCloudT, t.r), mix(uLowO, uTopO, t.r) * mix(vec3(1.0), uLit, 0.7), uOwn); c += glows(vec3(1.0), vWp, vec3(0.0, 1.0, 0.0)) * 0.5; gl_FragColor = vec4(fogged(c, vWp, uFogK), a); }`,
  });
const QUAD = new THREE.PlaneGeometry(1, 1);
export const cloud = (p: V3, w: number, seed = 1): THREE.Mesh => {
  if (STYLE.toy) { const m = toyCloud(w, seed); m.position.set(...p); m.rotation.y = Math.atan2(p[0], p[2]); m.renderOrder = -5; return m; }
  const m = new THREE.Mesh(QUAD, puffMat("cloud", seed));
  m.position.set(...p);
  m.scale.set(w, w, 1);
  m.userData.noInk = true;
  m.renderOrder = -5;
  return m;
};
/** a ball of smoke, dust or steam; set material.uniforms.uA.value for its opacity */
export const puff = (o: { seed?: number; top?: string; low?: string; fog?: number } = {}) => {
  const m = new THREE.Mesh(QUAD, puffMat("smoke", o.seed ?? 1, { top: o.top ?? "#ffffff", low: o.low ?? "#b9b4cc", fog: o.fog ?? 0 }));
  m.userData.noInk = true;
  m.renderOrder = 3;
  return m;
};
/** soft haze (the turquoise mist at the foot of the rocks) */
export const mist = (p: V3, w: number, h: number, color = "#9fdce8", a = 0.7) => {
  const m = new THREE.Mesh(
    QUAD,
    shader({
      v: BILL,
      transparent: true,
      depthWrite: false,
      u: { uC: { value: rgb(color) }, uA: { value: a } },
      f: `uniform vec3 uC; uniform float uA; void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); float a = uA * pow(max(0.0, 1.0 - d), 1.4); if (a < 0.004) discard; gl_FragColor = vec4(mix(uC * mix(vec3(1.0), uLit, 0.9), uFogC, 0.25), a); }`,
    }),
  );
  m.position.set(...p);
  m.scale.set(w, h, 1);
  m.userData.noInk = true;
  m.renderOrder = -2;
  return m;
};

/** the sea at height y: turquoise far, blue near, small curved pale strokes and flat dark dashes that drift and breathe */
export const toonSea = (y = 0): THREE.Mesh => {
  if (STYLE.toy) return toySea(y);
  const g = new THREE.PlaneGeometry(1700, 1700).rotateX(-Math.PI / 2),
    m = new THREE.Mesh(
      g,
      shader({
        f: /* glsl */ `
  uniform vec3 uSeaFar, uSeaMid, uSeaNear, uSeaStroke, uSeaDark, uSkyC[8];
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  // one hand-drawn stroke per cell, across the view: bow = how much it curves
  float marks(vec2 q, vec2 cell, float dens, float bow, float th, float ph){ float m = 0.0; vec2 c = floor(q / cell); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 k = c + vec2(float(i), float(j)); float r = h1(k + ph); if (r > dens) continue;
      float r2 = h1(k * 1.7 + ph + 3.0), r3 = h1(k * 2.3 + ph + 7.0), life = 0.5 + 0.5 * sin(uTime * (0.8 + r2) + r3 * 6.28); vec2 o = (k + vec2(0.2 + 0.6 * r2, 0.2 + 0.6 * r3)) * cell; vec2 d = (q - o) / cell; float L = 0.16 + 0.3 * r3; float x = d.x / L; if (abs(x) > 1.0) continue;
      float y = d.y + bow * (x * x - 0.4) * (r2 > 0.5 ? 1.0 : -0.6) + 0.05 * x * (r3 - 0.5); float w = th * (1.0 - x * x) * (0.6 + 0.8 * r2); m = max(m, life * smoothstep(w, w * 0.35, abs(y))); } return m; }
  void main(){
    vec3 V = vWp - cameraPosition; float d = length(V); vec2 fw = normalize(V.xz + vec2(1e-5)); float e = clamp(abs(V.y) / d, 0.0, 1.0);   // e: 0 at the horizon, 1 straight down
    vec3 c = mix(uSeaFar, uSeaMid, smoothstep(0.0, 0.085, e)); c = mix(c, uSeaNear, smoothstep(0.09, 0.62, e));
    // the surface: three crossing swells tilt it; a tilted face shows more sky, a crest lets light through, the sun breaks up into glitter
    vec2 g1 = vec2(0.0); float near1 = smoothstep(170.0, 8.0, d); for (int i = 0; i < 4; i++) { float fi = float(i), a = 0.7 + fi * 1.1, k = 0.55 * pow(1.85, fi); vec2 dir = vec2(cos(a), sin(a)); float ph = dot(vWp.xz, dir) * k + uTime * (0.9 + 0.35 * fi) + 2.0 * vn(vWp.xz * 0.21 * (1.0 + fi) + fi * 9.0); g1 += dir * cos(ph) * 0.105; }
    vec3 Nw = normalize(vec3(-g1.x * near1, 1.0, -g1.y * near1)), Vn = -V / d; float fr = pow(1.0 - max(dot(Nw, Vn), 0.0), 4.0); vec3 Rr = reflect(-Vn, Nw);
    c = mix(c, mix(uSkyC[2], uSkyC[5], clamp(Rr.y * 2.4, 0.0, 1.0)), 0.3 * fr * smoothstep(0.02, 0.12, e)); c *= 0.94 + 0.55 * dot(Nw.xz, normalize(uSun.xz)) * near1; c += vec3(0.01, 0.055, 0.05) * uLit * smoothstep(0.05, 0.2, dot(g1, fw)) * near1;
    float gl = pow(max(dot(normalize(vec3(Rr.x, abs(Rr.y), Rr.z)), uSun), 0.0), 60.0); c += uLit * gl * 0.5;
    float w = vn(vWp.xz * vec2(0.05, 0.05) + uTime * 0.05) * 0.6 + 0.4 * vn(vWp.xz * 0.19 - uTime * 0.07); c *= 0.94 + 0.13 * w;
    vec2 q = vWp.xz + vec2(uTime * 0.35, uTime * 0.12) + 0.5 * vec2(vn(vWp.xz * 0.5), vn(vWp.zx * 0.5));
    float lod = max(0.0, log2(max(d, 1.0) / 9.0)), l0 = floor(lod), lf = fract(lod);   // bigger strokes further away: the same size on screen
    for (int i = 0; i < 2; i++) { float s = pow(2.0, l0 + float(i)), a = i == 0 ? 1.0 - lf : lf; a *= 1.0 - smoothstep(5.2, 6.6, lod);
      float dk = marks(q / s, vec2(2.1, 1.5), 0.6, 0.02, 0.05, 11.0 * s), lt = marks(q / s + 5.0, vec2(2.6, 2.1), 0.42, 0.11, 0.04, 31.0 * s);
      c = mix(c, uSeaDark, dk * a * 0.62); c = mix(c, uSeaStroke, lt * a * 0.8); }
    c += glows(vec3(0.6), vWp, vec3(0.0, 1.0, 0.0)) * 0.8; c = mix(c, mix(uSeaFar, uSkyC[0], 0.25), smoothstep(140.0, 760.0, d) * 0.6); gl_FragColor = vec4(c, 1.0); }`,
      }),
    );
  m.position.y = y;
  m.userData.noInk = true;
  m.renderOrder = -8;
  return m;
};

// ---------- rock ----------
let M: { rock: THREE.Material; ledge: THREE.Material; vine: THREE.Material } | null = null;
const mats = () =>
  (M ??= {
    rock: toon({ map: paint("cliff").map, color: "#fbd2a6", shade: "#84789f", flat: true, fog: 0.5 }),
    ledge: toon({ color: "#4f9d4c", shade: "#2c6a55", side: THREE.DoubleSide }),
    vine: toon({ color: "#3f7f45", shade: "#2c5f50" }),
  });

/** a pillar of stacked blocks: uneven corners, a notch between two blocks, flat faces */
const stack = (r: () => number, H: number, R: number, o: { sides?: number; top?: number; flat?: number } = {}) => {
  const S = o.sides ?? 7,
    N = Math.max(4, Math.round(H / (R * 1.35))),
    ang = Array.from({ length: S }, (_, i) => ((i + 0.5 * (r() - 0.5)) / S) * Math.PI * 2),
    base = ang.map(() => 0.84 + 0.3 * r()),
    rows: THREE.Vector3[][] = [],
    cuts = [0];
  for (let j = 1; j < N; j++) cuts.push((j + 0.55 * (r() - 0.5)) / N);
  cuts.push(1);
  const ring = (t: number, w: number, tilt: number) =>
    ang.map((a, i) => {
      const q = R * base[i] * w * (0.96 + 0.08 * r());
      return new THREE.Vector3(Math.cos(a) * q, t * H + tilt * Math.cos(a) * R * 0.12, Math.sin(a) * q * (o.flat ?? 0.8));
    });
  for (let j = 0; j < N; j++) {
    const a = cuts[j],
      b = cuts[j + 1],
      foot = 1 + 0.3 * Math.max(0, 1 - a * 6),
      w = (1 + ((o.top ?? 1) - 1) * a) * (0.86 + 0.24 * r()) * foot,
      tl = (r() - 0.5) * 1.4,
      e = 0.012;
    rows.push(
      ring(a + (j ? e : 0), w * 0.93, j ? tl : 0),
      ring(a + (b - a) * 0.12, w, tl),
      ring(a + (b - a) * 0.62, w * (0.94 + 0.1 * r()), 0),
      ring(b - e, w * (0.86 + 0.1 * r()), j < N - 1 ? tl : 0),
    );
  }
  // every face is cut finer and weathered: strata push in and out, corners chip; facets this small catch the light like real stone
  const pos: number[] = [],
    uv: number[] = [],
    per = 2 * Math.PI * R,
    NN = 4,
    h3 = (x: number, y: number, z: number) => {
      const q = Math.sin(x * 12.99 + y * 78.23 + z * 37.72) * 43758.55;
      return q - Math.floor(q);
    };
  const worn = (p: THREE.Vector3) => {
    const e = R / 4.2,
      k = (n: number) => Math.round(n / e / 0.02),
      c = h3(k(p.x), k(p.y), k(p.z)) - 0.5,
      st = Math.sin((p.y / R) * 9 + Math.sin(((p.x + p.z) / R) * 2.5) * 0.8),
      l = Math.hypot(p.x, p.z) || 1,
      d = R * (0.045 * c + 0.022 * st);
    return new THREE.Vector3(p.x + (p.x / l) * d, p.y + R * 0.05 * (h3(k(p.z), k(p.x), k(p.y)) - 0.5), p.z + (p.z / l) * d);
  };
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < S; i++) {
      const k = (i + 1) % S,
        a = rows[j][i],
        b = rows[j][k],
        c = rows[j + 1][k],
        d = rows[j + 1][i],
        M = Math.max(1, Math.min(8, Math.round((d.y - a.y) / R / 0.24))),
        P = (u: number, v: number) => worn(a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v));
      for (let y = 0; y < M; y++)
        for (let x = 0; x < NN; x++) {
          const q = [P(x / NN, y / M), P((x + 1) / NN, y / M), P((x + 1) / NN, (y + 1) / M), P(x / NN, (y + 1) / M)],
            U0 = (((i + x / NN) / S) * per) / 10,
            U1 = (((i + (x + 1) / NN) / S) * per) / 10;
          for (const [p, u] of ((x + y) % 2
            ? [
                [q[0], U0],
                [q[3], U0],
                [q[1], U1],
                [q[1], U1],
                [q[3], U0],
                [q[2], U1],
              ]
            : [
                [q[0], U0],
                [q[3], U0],
                [q[2], U1],
                [q[0], U0],
                [q[2], U1],
                [q[1], U1],
              ]) as [THREE.Vector3, number][]) {
            pos.push(p.x, p.y, p.z);
            uv.push(u, p.y / 20);
          }
        }
    }
  const top = rows[rows.length - 1];
  for (let i = 0; i < S; i++) {
    const a = top[i],
      b = top[(i + 1) % S];
    for (const p of [new THREE.Vector3(0, H, 0), b, a]) {
      pos.push(p.x, p.y, p.z);
      uv.push(p.x / 10, p.z / 20);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return { g, cuts };
};
/** a green ledge with dripping points around the rock */
const ledge = (R: number, y: number, h: number, r: () => number, flat: number, span = 1) => {
  const n = 26,
    a0 = r() * 6.28,
    pos: number[] = [],
    drop = Array.from({ length: n + 1 }, (_, i) => h * (0.25 + (i % 3 === 1 ? 1.4 : 0.5) * r()));
  for (let i = 0; i < n; i++) {
    const A = a0 + (i / n) * 6.283 * span,
      B = a0 + ((i + 1) / n) * 6.283 * span,
      P = (a: number, k: number, yy: number) => [Math.cos(a) * R * k, yy, Math.sin(a) * R * k * flat];
    const a = P(A, 1.0, y),
      b = P(B, 1.0, y),
      c = P(B, 1.05, y - drop[i + 1]),
      d = P(A, 1.05, y - drop[i]),
      e = P(A, 0.85, y + h * 0.12),
      f = P(B, 0.85, y + h * 0.12);
    pos.push(...a, ...d, ...b, ...b, ...d, ...c, ...e, ...a, ...f, ...f, ...a, ...b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
};
const vines = (R: number, y: number, n: number, L: number, r: () => number, flat: number) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28,
      l = L * (0.3 + 0.7 * r()),
      x = Math.cos(a) * R * 1.04,
      z = Math.sin(a) * R * 1.04 * flat,
      c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.96, y, z * 0.96),
        new THREE.Vector3(x, y - l * 0.3, z),
        new THREE.Vector3(x + (r() - 0.5) * l * 0.1, y - l, z),
      ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 6, R * 0.012, 4), mats().vine));
  }
  return g;
};

/** the greens on top of the rocks: far away, so paler than a bush at the beach */
const CROWN = { dark: "#a4e6b0", light: "#efffc4" };
/** a sea stack like the reference: H tall, R wide; crown = green top, fall = a waterfall on the side facing `face` */
export const seaStack = (o: {
  at: V3;
  H: number;
  R: number;
  seed?: number;
  crown?: number;
  ledges?: number;
  fall?: number | null;
  flat?: number;
  top?: number;
}) => {
  const r = rng(o.seed ?? 1),
    g = new THREE.Group(),
    fl = o.flat ?? 0.8,
    s = stack(r, o.H, o.R, { top: o.top ?? 0.92, flat: fl });
  const m = new THREE.Mesh(s.g, mats().rock);
  m.receiveShadow = false;
  g.add(m);
  const nl = o.ledges ?? 3;
  for (let i = 0; i < nl; i++) {
    const y = o.H * s.cuts[Math.min(s.cuts.length - 2, 1 + Math.round(((i + r() * 0.6) / nl) * (s.cuts.length - 2)))],
      rr = o.R * (1 + ((o.top ?? 0.92) - 1) * (y / o.H)) * 1.0;
    g.add(new THREE.Mesh(ledge(rr, y, o.R * 0.17, r, fl, 0.45 + 0.3 * r()), mats().ledge));
    g.add(vines(rr, y, 4, o.R * 0.7, r, fl));
  }
  const cr = o.crown ?? 1;
  if (cr > 0) {
    const rt = o.R * (o.top ?? 0.92);
    g.add(new THREE.Mesh(ledge(rt * 1.04, o.H, o.R * 0.3, r, fl), mats().ledge), vines(rt, o.H, 10, o.R * 1.1, r, fl));
    g.add(
      leaves(
        Math.round(46 * cr),
        (o.seed ?? 1) + 50,
        (_i, q) => {
          const a = q() * 6.28,
            d = Math.sqrt(q()) * rt * 1.18,
            h = (1 - (d / rt / 1.2) ** 2) * o.R * 0.5 * q();
          return { p: [Math.cos(a) * d, o.H + h + o.R * 0.02, Math.sin(a) * d * fl], s: o.R * (0.12 + 0.13 * q()), k: 0.3 + h / o.R };
        },
        CROWN,
      ),
    );
  }
  if (o.fall !== undefined && o.fall !== null)
    g.add(waterfall([Math.cos(o.fall) * o.R * 1.05, o.H, Math.sin(o.fall) * o.R * 1.05 * fl], o.H, o.R * 0.34));
  g.position.set(...o.at);
  g.userData.noInk = true;
  return g;
};
export const waterfall = (p: V3, H: number, w: number) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    shader({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      v: `varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 c = modelMatrix * vec4(0.0,0.0,0.0,1.0); float w = length(modelMatrix[0].xyz), h = length(modelMatrix[1].xyz); vec3 R = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vWp = c.xyz + R * position.x * w + vec3(0.0, position.y * h, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }`,
      u: { uRip: skin("water").map },
      f: `uniform sampler2D uRip; float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  void main(){ float x = vUv.x * 2.0 - 1.0, y = 1.0 - vUv.y; float sp = 0.62 + 0.38 * y; float s = vn(vec2(vUv.x * 26.0, y * 7.0 - uTime * 2.2)) * 0.6 + 0.4 * vn(vec2(vUv.x * 60.0, y * 14.0 - uTime * 3.4)); float a = smoothstep(sp, sp * 0.55, abs(x) + 0.2 * (s - 0.5)); a *= 0.96 - 0.35 * y; vec3 c = mix(vec3(0.62, 0.83, 0.95), vec3(1.0), smoothstep(0.35, 0.7, s)); c *= 0.6 + 0.5 * texture2D(uRip, vec2(vUv.x * 2.0, y * 0.8 - uTime * 0.5)).r; gl_FragColor = vec4(fogged(c * uLit, vWp, 0.6), a); }`,
    }),
  );
  m.position.set(p[0], p[1] - H / 2, p[2]);
  m.scale.set(w, H, 1);
  m.userData.noInk = true;
  m.renderOrder = -1;
  return m;
};
/** a natural bridge between two stacks */
export const rockArch = (a: V3, b: V3, H: number, thick: number, depth: number, seed = 3) => {
  const r = rng(seed),
    g = new THREE.Group(),
    n = 9,
    L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    sh = new THREE.Shape();
  sh.moveTo(0, H);
  for (let i = 1; i <= n; i++) sh.lineTo((L * i) / n, H + (r() - 0.5) * thick * 0.14);
  for (let i = n; i >= 0; i--) {
    const u = i / n,
      k = Math.pow(Math.abs(u * 2 - 1), 2.6);
    sh.lineTo(L * u, H - thick * (1 + 1.5 * k) + (r() - 0.5) * thick * 0.12);
  }
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 10, uv.getY(i) / 20);
  g.add(new THREE.Mesh(geo, mats().rock));
  g.add(leaves(54, seed + 9, (i, q) => ({ p: [L * q(), H + thick * 0.16, depth * q()], s: thick * (0.16 + 0.14 * q()), k: 0.3 + 0.4 * q() }), CROWN));
  for (let i = 0; i < 12; i++) {
    const x = L * (0.12 + 0.76 * r()),
      l = thick * (0.4 + 1.1 * r());
    const k = Math.pow(Math.abs((x / L) * 2 - 1), 2.6),
      y = H - thick * (1 + 1.5 * k);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(thick * 0.01, thick * 0.006, l, 4), mats().vine);
    v.position.set(x, y - l / 2, depth);
    g.add(v);
  }
  g.position.set(...a);
  g.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  g.userData.noInk = true;
  return g;
};
/** pale mountains on the horizon */
export const farRange = (z: number, w: number, h: number, seed = 1, color = "#a7b2c6") => {
  const r = rng(seed),
    sh = new THREE.Shape();
  sh.moveTo(-w / 2, -2);
  let x = -w / 2;
  while (x < w / 2) {
    const p = w * (0.05 + 0.06 * r()),
      H = h * (0.4 + 0.6 * r());
    sh.lineTo(x + p * 0.4, H * 0.55);
    sh.lineTo(x + p, H);
    sh.lineTo(x + p * 1.5, H * 0.5);
    x += p * 2;
    sh.lineTo(x, H * 0.18);
  }
  sh.lineTo(w / 2, -2);
  const m = new THREE.Mesh(
    new THREE.ShapeGeometry(sh),
    shader({
      u: { uC: { value: rgb(color) }, uHt: { value: h } },
      f: `uniform vec3 uC, uSkyC[8]; uniform float uHt; void main(){ float k = smoothstep(uHt * 0.9, 0.0, vWp.y); gl_FragColor = vec4(mix(mix(uC * uLit, uFogC, 0.25), mix(uSkyC[2], uFogC, 0.5), k * 0.75), 1.0); }`,
    }),
  );
  m.position.z = z;
  m.userData.noInk = true;
  m.renderOrder = -6;
  return m;
};

// ---------- land ----------
/** an island of sand, flat on top and sloping into the sea all round: no edge, wherever the camera looks. shore = the radius in each direction */
export const island = (o: { shore: (a: number) => number; sea: number; tex: THREE.Texture; size?: number; color?: string }) => {
  const nA = 120,
    nR = 46,
    pos: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    S = o.size ?? 4;
  for (let j = 0; j <= nR; j++)
    for (let i = 0; i <= nA; i++) {
      const a = (i / nA) * Math.PI * 2,
        t = j / nR,
        R = o.shore(a % (Math.PI * 2)),
        q = t < 0.6 ? (t / 0.6) * 0.72 : 0.72 + ((t - 0.6) / 0.4) * 0.6,
        r = R * q,
        slope = Math.max(0, (q - 0.74) / 0.26),
        y = o.sea * slope ** 1.35 * 1.0 - (q > 1 ? (q - 1) * R * 0.25 : 0),
        wet = Math.min(1, Math.max(0, 1 - (y - o.sea) / 0.16));
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uv.push((Math.cos(a) * r) / S, (Math.sin(a) * r) / S);
      const w = 1 - 0.34 * wet;
      col.push(w, w * 0.98, w * (1 + 0.03 * wet));
      if (j < nR && i < nA) {
        const k = j * (nA + 1) + i;
        idx.push(k, k + 1, k + nA + 1, k + 1, k + nA + 2, k + nA + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon({ map: o.tex, color: o.color ?? "#ffffff", vertexColors: true }));
  m.receiveShadow = true;
  m.userData.noInk = true;
  // the wash: a pale line of foam that breathes on the shore
  const fp: number[] = [],
    fu: number[] = [],
    fi: number[] = [];
  for (let i = 0; i <= nA; i++) {
    const a = (i / nA) * Math.PI * 2,
      R = o.shore(a % (Math.PI * 2));
    for (const k of [0, 1]) {
      const r = R * (0.985 + 0.05 * k);
      fp.push(Math.cos(a) * r, o.sea + 0.03, Math.sin(a) * r);
      fu.push((i / nA) * R * 0.9, k);
    }
    if (i < nA) {
      const k = i * 2;
      fi.push(k, k + 2, k + 1, k + 2, k + 3, k + 1);
    }
  }
  const f = new THREE.BufferGeometry();
  f.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3));
  f.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2));
  f.setIndex(fi);
  const w = new THREE.Mesh(
    f,
    shader({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      f: `float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); } void main(){ float y = 0.42 + 0.2 * sin(uTime * 0.9 + vUv.x * 0.3) + 0.22 * (vn(vec2(vUv.x * 1.4, uTime * 0.25)) - 0.5); float d = vUv.y - y; float a = smoothstep(0.12, 0.0, abs(d)) + 0.35 * smoothstep(0.0, -0.3, d) * step(d, 0.0) * smoothstep(0.35, 0.65, vn(vUv * vec2(3.0, 9.0) + uTime * 0.2)); gl_FragColor = vec4(vec3(0.97, 0.99, 1.0) * uLit, clamp(a, 0.0, 1.0) * 0.85); }`,
    }),
  );
  w.userData.noInk = true;
  const g2 = new THREE.Group();
  g2.add(m, w);
  return g2;
};

// ---------- palms and hills ----------
export const palm = (o: { at: V3; h?: number; lean?: number; seed?: number; turn?: number }) =>
  plant("palm", { ...o, h: o.h ?? 5, lean: -(o.lean ?? 0) });
/** a jungle hill: half a dome of bushes with tall trees and palms standing out of it; its full side looks along +Z, `turn` turns it to the lens */
export const jungle = (o: { at: V3; w: number; h: number; d: number; n?: number; seed?: number; turn?: number }) => {
  const n = o.n ?? 1100,
    on = (r: () => number) => {
      const a = Math.PI * r(),
        k = Math.sqrt(r()),
        up = Math.sqrt(1 - k * k);
      return { p: [Math.cos(a) * k * o.w * 0.5, up * o.h, Math.sin(a) * o.d * k * 0.5] as V3, up };
    },
    s = 1.75 * Math.sqrt((o.w * o.h) / n);
  const g = new THREE.Group().add(
    leaves(n, o.seed ?? 4, (i, r) => {
      const { p, up } = on(r),
        a = (Math.PI * 6 * (i + 0.5)) / n;
      if (i < n / 6) return { p: [Math.cos(a) * o.w * 0.5, s * 0.5, Math.sin(a) * o.d * 0.5], s: s * (0.9 + 0.4 * r()), k: 0.1 + 0.25 * r() }; // a closed foot: no sky under the hill
      return { p, s: s * (0.65 + 0.7 * r()), k: 0.15 + 0.5 * up * r() + 0.2 * r() };
    }),
    plants(["fig_far", "mango_far", "palm_far"], Math.round(n / 24), (o.seed ?? 4) + 1, (i, r) => ({
      p: on(r).p,
      h: s * (3 + r()) * (i % 3 === 2 ? 1.3 : 1),
      k: 0.35 + 0.4 * r(),
    })),
  );
  g.rotation.y = o.turn ?? 0;
  g.position.set(...o.at);
  return g;
};
