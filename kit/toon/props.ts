// KIT · TOON PROPS: the things of the references, built in metres from few big clean shapes: painted wood, 3-tone metal, thin ink.
// Hero props (barrels, guns, balls) carry a fatter outline than boards and boxes, as in the reference. Every function returns a ready, inked group.
import * as THREE from "three";
import { Ropes } from "../rope";
import { metal, rgb, toon, U, LOOK_GLSL, type V3 } from "./look";
import { inkAll } from "./ink";
import { beamTex, brickTex, planks, coalTex, crateTex, hullRed, rng, sailTex, signTex, staves, usFlag, pirateFlag, type Tex } from "./tex";

const PI = Math.PI;
const memo = <T>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};
export const HERO_INK = 4.2,
  THIN_INK = 2.2;

/** the materials of the set, made once */
export const mat = {
  steel: memo(() => metal("steel")),
  iron: memo(() => metal("iron")),
  brass: memo(() => metal("brass", { spec: 0.6 })),
  hoop: memo(() => metal("hoop")),
  beam: memo(() => toon({ map: beamTex().map, shade: "#b8a49c", flat: true })),
  rail: memo(() => toon({ map: beamTex().map, color: "#ffffff", flat: true })),
  red: memo(() => toon({ map: hullRed().map, flat: true })),
  crate: memo(() => toon({ map: crateTex().map, flat: true })),
  carriage: memo(() => toon({ color: "#c64f25", flat: true })),
  carriageBed: memo(() => toon({ color: "#c98a44", flat: true })),
  wheel: memo(() => toon({ color: "#d08548" })),
  dark: memo(() => toon({ color: "#2a1c20", glow: 0.6 })),
  hole: memo(() => toon({ color: "#4a2412", glow: 0.7, side: THREE.BackSide })),
  ball: memo(() => toon({ color: "#3a3c4a", spec: 1 })),
  rope: memo(() => toon({ color: "#d9b06a" })),
  tar: memo(() => toon({ color: "#2b1d1f" })),
  gold: memo(() => metal("brass", { spec: 0.9 })),
  brick: memo(() => toon({ map: brickTex().map, flat: true })),
  plaster: memo(() => toon({ color: "#e2703f", flat: true })),
  coal: memo(() => toon({ map: coalTex().map, glow: 0.92 })),
};
/** a board or box whose texture keeps its real size; the grain runs along its longest side */
export const board = (w: number, h: number, d: number, m: THREE.Material, t: Tex | null, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], shift = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  if (t) {
    const P = g.attributes.position,
      N = g.attributes.normal,
      UV = g.attributes.uv,
      L = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
    for (let i = 0; i < P.count; i++) {
      const c = [P.getX(i) + w / 2, P.getY(i) + h / 2, P.getZ(i) + d / 2],
        n = [N.getX(i), N.getY(i), N.getZ(i)],
        ax = n.findIndex((v) => Math.abs(v) > 0.5),
        rest = [0, 1, 2].filter((k) => k !== ax),
        u = t.level ? rest.find((k) => k !== 1)! : rest.includes(L) ? L : rest[0],
        v = rest.find((k) => k !== u)!;
      UV.setXY(i, c[u] / t.size[0] + shift, c[v] / t.size[1] + shift * 0.37);
    }
  }
  const me = new THREE.Mesh(g, m);
  me.position.set(...p);
  me.rotation.set(...rot);
  me.castShadow = me.receiveShadow = true;
  return me;
};
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) => {
  const me = new THREE.Mesh(g, m);
  me.position.set(...p);
  me.rotation.set(...rot);
  me.castShadow = me.receiveShadow = true;
  return me;
};
const lathe = (pts: [number, number][], n = 40) =>
  new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)),
    n,
  );
const group = (...c: THREE.Object3D[]) => {
  const g = new THREE.Group();
  g.add(...c);
  return g;
};

/** a small iron pot; hot = glowing pitch inside */
export const kettle = (r = 0.2, hot = true) => {
  const g = group(
    mesh(
      lathe(
        [
          [r * 0.72, 0],
          [r * 0.95, r * 0.25],
          [r, r * 0.7],
          [r * 0.96, r * 1.15],
          [r * 1.06, r * 1.2],
          [r * 1.06, r * 1.3],
          [r * 0.94, r * 1.3],
          [r * 0.9, r],
        ],
        34,
      ),
      mat.iron(),
    ),
    mesh(
      new THREE.CircleGeometry(r * 0.92, 30),
      hot ? toon({ map: coalTex().map, repeat: [0.4, 0.4], color: "#ffd9a0", glow: 1 }) : mat.dark(),
      [0, r * 1.16, 0],
      [-PI / 2, 0, 0],
    ),
  );
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(r * 0.2, r * 0.05, 8, 16), mat.iron(), [s * r * 1.05, r * 0.95, 0]));
  inkAll(g, { px: 3, edges: false });
  return g;
};
/** a pool of light on the floor (a lamp, a window, a hatch above) */
export const pool = (x: number, z: number, r: number, color = "#fff0dc", a = 0.4) => {
  const m = contact(x, z, r, 0.008, a),
    k = m.material as THREE.ShaderMaterial;
  k.uniforms.uC = { value: rgb(color) };
  k.fragmentShader =
    "varying vec2 v; uniform float uA; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, uA * smoothstep(1.0, 0.25, length(v))); }";
  return m;
};
/** soft round shadow under a thing (the reference puts one under every prop and foot) */
export const contact = (x: number, z: number, r: number, y = 0.006, a = 0.34, ry = r * 0.8) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      uniforms: { uA: { value: a } },
      vertexShader: "varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader:
        "varying vec2 v; uniform float uA; void main(){ float d = length(v); gl_FragColor = vec4(0.27, 0.13, 0.17, uA * smoothstep(1.0, 0.55, d)); }",
    }),
  );
  m.position.set(x, y, z);
  m.scale.set(r, 1, ry);
  m.userData.noInk = true;
  m.renderOrder = -1;
  return m;
};

/** oak barrel, h m tall; open = a dark inside, plate = a brass name plate */
export const oakBarrel = (o: { h?: number; r?: number; open?: boolean; plate?: string; seed?: number } = {}) => {
  const h = o.h ?? 0.95,
    r = o.r ?? h * 0.36,
    g = new THREE.Group(),
    prof = (t: number) => r * (0.8 + 0.2 * Math.sin(PI * (0.06 + 0.88 * t))),
    n = 14;
  const body = mesh(
    lathe(
      Array.from({ length: n + 1 }, (_, i) => [prof(i / n), (i / n) * h] as [number, number]),
      44,
    ),
    toon({ map: staves(20).map }),
  );
  g.add(body);
  for (const t of [0.045, 0.25, 0.75, 0.955]) {
    const w = 0.032 * h,
      b = lathe(
        [
          [prof(t - w / h) + 0.004, t * h - w],
          [prof(t - w / h) + 0.013, t * h - w],
          [prof(t + w / h) + 0.013, t * h + w],
          [prof(t + w / h) + 0.004, t * h + w],
        ],
        44,
      );
    g.add(mesh(b, mat.hoop()));
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * 2 * PI + t * 3;
      const riv = mesh(new THREE.SphereGeometry(0.012 * h, 8, 6), mat.dark(), [
        Math.cos(a) * (prof(t) + 0.013),
        t * h,
        Math.sin(a) * (prof(t) + 0.013),
      ]);
      riv.userData.noInk = true;
      riv.castShadow = false;
      g.add(riv);
    }
  }
  if (o.open) {
    g.add(
      mesh(
        lathe(
          [
            [prof(1), h],
            [prof(1) - 0.028, h],
            [prof(0.9) - 0.03, h * 0.88],
          ],
          44,
        ),
        toon({ color: "#8a5128", side: THREE.DoubleSide }),
      ),
      mesh(new THREE.CylinderGeometry(prof(1) - 0.03, prof(0.5), h * 0.6, 40, 1, true), mat.hole(), [0, h * 0.69, 0]),
    );
    const f = mesh(new THREE.CircleGeometry(prof(0.45), 30), mat.hole(), [0, h * 0.4, 0], [PI / 2, 0, 0]);
    f.userData.noInk = true;
    g.add(f);
  } else g.add(mesh(new THREE.CylinderGeometry(prof(1) - 0.02, prof(1) - 0.02, 0.02, 40), mat.crate(), [0, h * 0.975, 0]));
  if (o.plate) {
    const W = r * 1.35,
      H = h * 0.19,
      gg = new THREE.CylinderGeometry(r + 0.02, r + 0.02, H, 24, 1, false, -W / r / 2, W / r);
    const s = signTex(o.plate, { w: W, h: H, back: "#d9b048", ink: "#8a5f1c", face: "roman", bevel: true, border: "#a8801f" });
    g.add(mesh(gg, toon({ map: s.map, spec: 0.5, side: THREE.DoubleSide }), [0, h * 0.56, 0]));
  }
  g.rotation.y = (o.seed ?? 0) * 1.7;
  inkAll(g, { px: HERO_INK, edges: false });
  return g;
};

/** wooden wheel with an iron pin, axle along Z */
const truck = (r: number, w: number) =>
  group(
    mesh(new THREE.CylinderGeometry(r, r, w, 26), mat.wheel(), [0, 0, 0], [PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, w * 1.25, 18), mat.wheel(), [0, 0, 0], [PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, w * 1.6, 10), mat.dark(), [0, 0, 0], [PI / 2, 0, 0]),
  );
export const BORE = 0.105;
/** ship cannon on a truck carriage. The muzzle points to +X; the trunnions are over the origin at `height`. userData.barrel can recoil and pitch, userData.muzzle = the mouth in barrel space */
export const shipCannon = (o: { L?: number; r?: number; height?: number; kind?: "steel" | "iron" } = {}) => {
  const L = o.L ?? 2.3,
    r = o.r ?? 0.215,
    y = o.height ?? 0.66,
    m = o.kind === "iron" ? mat.iron() : mat.steel(),
    g = new THREE.Group(),
    tube = new THREE.Group();
  const s = (u: number) => -L * 0.45 + u * L,
    P: [number, number][] = [
      [0, -0.13],
      [0.035, -0.125],
      [0.052, -0.095],
      [0.045, -0.065],
      [0.028, -0.052],
      [0.07, -0.04],
      [r * 0.95, -0.012],
      [r * 1.08, 0.0],
      [r * 1.1, 0.03],
      [r * 1.05, 0.045],
      [r, 0.05],
      [r * 0.985, 0.26],
      [r * 1.05, 0.265],
      [r * 1.05, 0.29],
      [r * 0.95, 0.295],
      [r * 0.9, 0.5],
      [r * 0.96, 0.505],
      [r * 0.96, 0.525],
      [r * 0.85, 0.53],
      [r * 0.73, 0.86],
      [r * 0.8, 0.865],
      [r * 0.8, 0.88],
      [r * 0.75, 0.885],
      [r * 0.88, 0.955],
      [r * 0.99, 0.98],
      [r * 0.99, 1],
      [BORE * 1.06, 1],
      [BORE, 0.985],
    ];
  const geo = lathe(
    P.map(([a, b]) => [a, b < 0 ? b * 1.4 : b * L] as [number, number]),
    44,
  );
  geo.rotateZ(-PI / 2);
  geo.translate(s(0), 0, 0);
  tube.add(mesh(geo, m));
  const bore = mesh(new THREE.CylinderGeometry(BORE, BORE, L * 0.4, 26, 1, true), mat.hole(), [s(0.8), 0, 0], [0, 0, PI / 2]);
  (bore.material as THREE.Material) = toon({ color: "#15121a", glow: 1, side: THREE.BackSide });
  tube.add(bore, mesh(new THREE.CircleGeometry(BORE, 24), toon({ color: "#0f0d14", glow: 1 }), [s(0.8), 0, 0], [0, PI / 2, 0]));
  tube.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, r * 3, 18), m, [0, -0.03, 0], [PI / 2, 0, 0]));
  tube.position.y = y;
  g.add(tube);
  tube.userData.muzzle = new THREE.Vector3(s(1), 0, 0);
  inkAll(tube, { px: HERO_INK, angle: 30 });
  // carriage: two stepped cheeks, a bed, a quoin and four trucks
  const c = new THREE.Group(),
    sh = new THREE.Shape(),
    k = y - 0.1;
  (
    [
      [-0.88, 0.16],
      [0.5, 0.16],
      [0.52, k * 0.86],
      [0.42, k * 1.0],
      [0.12, k * 1.0],
      [0.1, k * 0.93],
      [-0.1, k * 0.93],
      [-0.12, k * 0.82],
      [-0.34, k * 0.82],
      [-0.36, k * 0.64],
      [-0.58, k * 0.64],
      [-0.6, k * 0.47],
      [-0.86, k * 0.47],
    ] as [number, number][]
  ).forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
  for (const d of [-1, 1]) {
    const e = new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: false });
    c.add(mesh(e, mat.carriage(), [0, 0, d * (r + 0.075) - 0.045]));
    for (const x of [-0.6, 0.3]) c.add(mesh(new THREE.BoxGeometry(0.05, k * 0.7, 0.012), mat.hoop(), [x * 0.9, k * 0.42, d * (r + 0.125)]));
    for (const x of [-0.62, 0.32]) {
      const w = truck(x > 0 ? 0.17 : 0.15, 0.09);
      w.position.set(x, x > 0 ? 0.17 : 0.15, d * (r + 0.19));
      c.add(w);
    }
  }
  c.add(
    mesh(new THREE.BoxGeometry(1.2, 0.07, 2 * r + 0.08), mat.carriageBed(), [-0.2, 0.25, 0]),
    mesh(new THREE.BoxGeometry(0.36, y - r - 0.3, 0.24), mat.carriageBed(), [-0.55, (y - r + 0.27) / 2, 0]),
  );
  for (const x of [-0.62, 0.32]) c.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 2 * r + 0.42), mat.carriage(), [x, 0.16, 0]));
  inkAll(c, { px: 3 });
  g.add(c);
  g.userData.barrel = tube;
  g.userData.carriage = c;
  return g;
};

export const ironBall = (r = 0.1, seam = true) => {
  const g = group(mesh(new THREE.SphereGeometry(r, 26, 18), mat.ball()));
  if (seam) {
    const t = mesh(new THREE.TorusGeometry(r * 1.002, r * 0.016, 5, 40), mat.dark(), [0, 0, 0], [0.5, 0.35, 0]);
    t.userData.noInk = true;
    g.add(t);
  }
  inkAll(g, { px: HERO_INK, edges: false });
  return g;
};
/** a jagged hole broken through a plank wall in the XY plane (facing +Z): what is behind shows as `sky`, splinters stand round the edge */
export const breach = (R = 0.4, seed = 1, sky = "#4fb4dc") => {
  const r = rng(seed),
    n = 11,
    sh = new THREE.Shape(),
    wood = toon({ color: "#c98f4e", side: THREE.DoubleSide }),
    g = new THREE.Group(),
    P: THREE.Vector2[] = [];
  let a = 0;
  while (a < 2 * PI - 0.12) {
    const long = r() > 0.45,
      k = R * (P.length % 2 ? 0.55 + 0.25 * r() : long ? 1.0 + 0.45 * r() : 0.8 + 0.15 * r());
    P.push(new THREE.Vector2(Math.cos(a) * k * 1.25, Math.sin(a) * k * 0.85));
    a += 0.14 + 0.3 * r();
  }
  P.forEach((p, i) => (i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y)));
  const hole = mesh(new THREE.ShapeGeometry(sh), toon({ color: sky, glow: 1 }), [0, 0, 0.012]);
  hole.castShadow = false;
  g.add(hole);
  const line = mesh(new THREE.ShapeGeometry(sh), mat.tar(), [0, 0, 0.006]);
  line.scale.setScalar(1.05);
  line.castShadow = false;
  g.add(line);
  for (let i = 0; i < n; i++) {
    const q = P[Math.floor(r() * P.length)],
      L = R * (0.3 + 0.75 * r() * r()),
      w = R * (0.025 + 0.035 * r()),
      t = new THREE.Shape();
    t.moveTo(-L * 0.5, -w * 0.7);
    t.lineTo(L * 0.2, -w);
    t.lineTo(L * 0.5, 0);
    t.lineTo(0, w);
    t.lineTo(-L * 0.5, w * 0.6);
    const m = mesh(
      new THREE.ExtrudeGeometry(t, { depth: 0.018, bevelEnabled: false }),
      wood,
      [q.x, q.y, 0.02 + 0.004 * i],
      [0.25 * (r() - 0.5), 0.5 * (r() - 0.5), r() > 0.35 ? (r() - 0.5) * 0.9 : Math.atan2(q.y, q.x) + (r() - 0.5)],
    );
    g.add(m);
  }
  inkAll(g, { px: 2.4 });
  hole.userData.noInk = line.userData.noInk = true;
  return g;
};
/** a pyramid of round shot: `n` balls along the base */
export const ballPile = (n = 4, r = 0.1) => {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 18, 12), mat.ball(), (n * (n + 1) * (2 * n + 1)) / 6),
    o = new THREE.Object3D();
  let i = 0;
  for (let k = 0; k < n; k++)
    for (let a = 0; a < n - k; a++)
      for (let b = 0; b < n - k; b++) {
        o.position.set((a - (n - k - 1) / 2) * 2 * r, r + k * r * 1.41, (b - (n - k - 1) / 2) * 2 * r);
        o.updateMatrix();
        im.setMatrixAt(i++, o.matrix);
      }
  im.castShadow = im.receiveShadow = true;
  const g = group(im);
  inkAll(g, { px: 3, edges: false });
  return g;
};

export const chest = (o: { w?: number; color?: string } = {}) => {
  const w = o.w ?? 0.8,
    h = w * 0.42,
    d = w * 0.56,
    g = new THREE.Group(),
    red = toon({ map: hullRed().map, color: o.color ?? "#ffffff", flat: true }),
    t = hullRed();
  g.add(board(w, h, d, red, t, [0, h / 2, 0]));
  const lid = new THREE.CylinderGeometry(d / 2, d / 2, w, 22, 1, false, 0, PI);
  lid.rotateZ(PI / 2);
  lid.rotateX(-PI / 2);
  lid.scale(1, 0.8, 1);
  g.add(mesh(lid, toon({ color: "#dd472a" }), [0, h, 0]));
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) {
    const b = new THREE.CylinderGeometry(d / 2 + 0.012, d / 2 + 0.012, 0.05, 22, 1, false, 0, PI);
    b.rotateZ(PI / 2);
    b.rotateX(-PI / 2);
    b.scale(1, 0.82, 1);
    g.add(mesh(b, mat.hoop(), [x, h, 0]), mesh(new THREE.BoxGeometry(0.05, h, d + 0.02), mat.hoop(), [x, h / 2, 0]));
  }
  g.add(
    mesh(new THREE.BoxGeometry(0.13, 0.17, 0.02), mat.hoop(), [0, h * 0.95, d / 2 + 0.01]),
    mesh(new THREE.BoxGeometry(0.09, 0.08, 0.035), mat.gold(), [0, h * 0.72, d / 2 + 0.03]),
    mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 14, PI), mat.hoop(), [0, h * 0.72 + 0.04, d / 2 + 0.03]),
  );
  inkAll(g, { px: 3 });
  return g;
};

/** a stencilled crate with iron corners; straw sticks out of the open top */
export const crate = (o: { w?: number; h?: number; d?: number; text?: string | string[]; straw?: boolean; open?: boolean } = {}) => {
  const w = o.w ?? 0.9,
    h = o.h ?? 0.62,
    d = o.d ?? 0.6,
    t = crateTex(),
    g = new THREE.Group(),
    th = 0.035,
    m = mat.crate();
  for (const s of [-1, 1])
    g.add(
      board(w, h, th, m, t, [0, h / 2, s * (d / 2 - th / 2)], [0, 0, 0], 0.13 * s),
      board(th, h, d - 2 * th, m, t, [s * (w / 2 - th / 2), h / 2, 0], [0, 0, 0], 0.31 * s),
    );
  g.add(board(w - 0.02, 0.03, d - 0.02, o.open ? mat.dark() : m, t, [0, o.open ? h * 0.55 : h - 0.016, 0]));
  if (o.text) {
    const s = signTex(o.text, { w: w * 0.8, h: h * 0.6, back: null, ink: "#4a2413", face: "stencil" });
    const p = mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.6), toon({ map: s.map }), [0, h * 0.5, d / 2 + 0.004]);
    p.castShadow = false;
    p.userData.noInk = true;
    g.add(p);
  }
  const iron = toon({ color: "#4d5268", flat: true });
  for (const x of [-1, 1])
    for (const y of [0, 1])
      for (const z of [-1, 1]) {
        const X = x * (w / 2),
          Y = y ? h : 0,
          Z = z * (d / 2),
          q = y ? -1 : 1,
          L = 0.15;
        g.add(
          mesh(new THREE.BoxGeometry(L, 0.055, 0.012), iron, [X - x * (L / 2 - 0.006), Y + q * 0.028, Z + z * 0.006]),
          mesh(new THREE.BoxGeometry(0.055, L, 0.012), iron, [X - x * 0.022, Y + q * (L / 2), Z + z * 0.006]),
          mesh(new THREE.BoxGeometry(0.012, 0.055, L), iron, [X + x * 0.006, Y + q * 0.028, Z - z * (L / 2)]),
          mesh(new THREE.BoxGeometry(0.012, L, 0.055), iron, [X + x * 0.006, Y + q * (L / 2), Z - z * 0.022]),
        );
        const rv = mesh(new THREE.SphereGeometry(0.011, 8, 6), toon({ color: "#c9c4cf" }), [X - x * 0.1, Y + q * 0.028, Z + z * 0.013]);
        rv.userData.noInk = true;
        g.add(rv);
      }
  inkAll(g, { px: THIN_INK + 0.4 });
  if (o.straw) {
    const r = rng(5),
      s = toon({ color: "#f0c566" });
    for (let i = 0; i < 90; i++) {
      const a = new THREE.Vector3((r() - 0.5) * w * 0.86, h * 0.92, (r() - 0.5) * d * 0.8),
        b = a.clone().add(new THREE.Vector3((r() - 0.5) * 0.14, 0.04 + 0.08 * r(), (r() - 0.5) * 0.14)),
        c = b.clone().add(new THREE.Vector3((r() - 0.5) * 0.16, -0.06 * r(), (r() - 0.5) * 0.16));
      const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 5, 0.0055, 4), s);
      g.add(q);
    }
  }
  return g;
};

export const ropeCoil = (R = 0.36, turns = 4) => {
  const g = new THREE.Group();
  for (let i = 0; i < turns; i++) {
    const t = mesh(
      new THREE.TorusGeometry(R * (1 - 0.035 * i), 0.034, 8, 44),
      mat.rope(),
      [0.012 * Math.sin(i * 2), 0.034 + i * 0.055, 0.012 * Math.cos(i * 3)],
      [PI / 2 + 0.03 * Math.sin(i * 5), 0, i],
    );
    g.add(t);
  }
  g.add(
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-R * 0.9, 0.25, 0),
          new THREE.Vector3(-R * 0.5, 0.31, 0.05),
          new THREE.Vector3(-R * 0.1, 0.26, -0.05),
          new THREE.Vector3(R * 0.1, 0.3, -0.02),
        ]),
        14,
        0.034,
        8,
      ),
      mat.rope(),
    ),
  );
  inkAll(g, { px: 2.6, edges: false });
  return g;
};
export const bucket = (o: { r?: number; water?: boolean } = {}) => {
  const r = o.r ?? 0.24,
    h = r * 1.45,
    g = new THREE.Group();
  g.add(
    mesh(
      lathe(
        [
          [r * 0.8, 0],
          [r, h],
          [r * 0.93, h],
          [r * 0.9, h * 0.8],
        ],
        30,
      ),
      toon({ map: staves(16).map, color: "#ffe2b4", side: THREE.DoubleSide }),
    ),
  );
  for (const t of [0.2, 0.72])
    g.add(mesh(new THREE.CylinderGeometry(r * (0.8 + 0.2 * t) + 0.01, r * (0.8 + 0.2 * t) + 0.006, 0.03, 30, 1, true), mat.hoop(), [0, h * t, 0]));
  g.add(
    mesh(
      new THREE.CircleGeometry(r * 0.92, 28),
      o.water === false ? mat.dark() : toon({ color: "#4fa3cf", glow: 0.4 }),
      [0, h * 0.84, 0],
      [-PI / 2, 0, 0],
    ),
  );
  inkAll(g, { px: 3, edges: false });
  return g;
};
/** brass tankard */
export const tankard = (r = 0.085) => {
  const h = r * 2.3,
    g = group(
      mesh(
        lathe(
          [
            [0, 0],
            [r * 1.08, 0],
            [r * 1.08, h * 0.08],
            [r * 0.98, h * 0.1],
            [r * 0.98, h * 0.44],
            [r * 1.05, h * 0.46],
            [r * 1.05, h * 0.53],
            [r * 0.98, h * 0.55],
            [r * 0.98, h * 0.92],
            [r * 1.07, h * 0.94],
            [r * 1.07, h],
            [r * 0.95, h],
            [r * 0.93, h * 0.9],
          ],
          30,
        ),
        mat.brass(),
      ),
      mesh(new THREE.TorusGeometry(h * 0.3, r * 0.14, 8, 20, PI * 1.1), mat.brass(), [r * 0.95, h * 0.5, 0], [0, 0, -PI * 0.55]),
      mesh(new THREE.CircleGeometry(r * 0.93, 24), toon({ color: "#fff4dc" }), [0, h * 0.93, 0], [-PI / 2, 0, 0]),
    );
  inkAll(g, { px: 3, edges: false });
  return g;
};
export const bottle = (h = 0.32, color = "#2f9a4c") => {
  const g = group(
    mesh(
      lathe(
        [
          [0, 0],
          [h * 0.14, 0],
          [h * 0.15, h * 0.05],
          [h * 0.15, h * 0.5],
          [h * 0.055, h * 0.7],
          [h * 0.05, h * 0.95],
          [h * 0.065, h * 0.96],
          [h * 0.065, h],
          [0, h],
        ],
        20,
      ),
      toon({ color, spec: 0.8 }),
    ),
  );
  inkAll(g, { px: 2.6, edges: false });
  return g;
};

/** the red bulwark with gunports along +X, L m long, deck at y 0; the outside is −Z. ports = x of each opening */
export const bulwark = (o: { L: number; ports?: number[]; h?: number; portW?: number; tex?: Tex }) => {
  const { L } = o,
    h = o.h ?? 0.95,
    pw = o.portW ?? 0.72,
    y0 = 0.22,
    y1 = h - 0.16,
    t = o.tex ?? hullRed(),
    m = toon({ map: t.map, flat: true }),
    rail = beamTex(),
    rm = toon({ map: rail.map, color: "#ffdba6", flat: true }),
    g = new THREE.Group(),
    th = 0.1,
    ps = [...(o.ports ?? [])].sort((a, b) => a - b);
  g.add(board(L, y0, th, m, t, [L / 2, y0 / 2, 0]), board(L, h - y1, th, m, t, [L / 2, (h + y1) / 2, 0], [0, 0, 0], 0.4));
  let x = 0;
  for (const p of [...ps, L + pw / 2]) {
    const b = Math.min(L, p - pw / 2);
    if (b > x + 0.01) g.add(board(b - x, y1 - y0, th, m, t, [(x + b) / 2, (y0 + y1) / 2, 0], [0, 0, 0], 0.2));
    x = p + pw / 2;
  }
  for (const p of ps)
    for (const s of [-1, 1])
      g.add(board(0.07, y1 - y0 + 0.02, 0.17, toon({ color: "#a8421f", flat: true }), null, [p + s * (pw / 2 + 0.02), (y0 + y1) / 2, 0.02]));
  g.add(board(L + 0.1, 0.09, 0.36, rm, rail, [L / 2, h + 0.045, 0.02]));
  for (let q = 0.5; q < L; q += 1.9)
    if (!ps.some((p) => Math.abs(p - q) < pw / 2 + 0.15))
      g.add(board(0.13, h - 0.02, 0.1, toon({ color: "#b8481f", flat: true }), null, [q, h / 2, 0.08]));
  inkAll(g, { px: THIN_INK });
  return g;
};

/** the standing rigging of a mast: black shrouds from a rail to the top, with rungs */
export const shrouds = (o: { from: V3; to: V3; w?: number; n?: number; rung?: number }) => {
  const n = o.n ?? 5,
    w = o.w ?? 1,
    A = new THREE.Vector3(...o.from),
    B = new THREE.Vector3(...o.to),
    R = new Ropes(),
    top = (i: number) => B.clone().add(new THREE.Vector3((i / (n - 1) - 0.5) * w * 0.08, 0, 0)),
    low = (i: number) => A.clone().add(new THREE.Vector3((i / (n - 1) - 0.5) * w, 0, 0));
  for (let i = 0; i < n; i++) R.rope(low(i), top(i), { r: 0.014, sag: 0 });
  const L = A.distanceTo(B);
  for (let s = 0.45; s < L * 0.92; s += o.rung ?? 0.42)
    R.rope(low(0).lerp(top(0), s / L), low(n - 1).lerp(top(n - 1), s / L), { r: 0.008, sag: 0.015 });
  const g = group(R.mesh(mat.tar()));
  for (let i = 0; i < n; i++) g.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), mat.tar(), [low(i).x, low(i).y, low(i).z]));
  return g;
};
const mastTex = memo(() => planks({ base: "#c9985c", line: "#8a5a2c", plank: 0.16, joints: false, streak: 2.2, vary: 0.02, seed: 31, lineW: 0.006 }));
/** a mast (or a spar with rot) of light wood, the grain runs up */
export const spar = (h: number, r: number, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], top = 0.75) => {
  const geo = new THREE.CylinderGeometry(r * top, r, h, 26),
    uv = geo.attributes.uv,
    t = mastTex(),
    n = Math.max(1, Math.round((6.283 * r) / t.size[1]));
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getY(i) * h) / t.size[0], uv.getX(i) * n);
  const g = group(mesh(geo, toon({ map: t.map }), [0, h / 2, 0]));
  g.position.set(...p);
  g.rotation.set(...rot);
  inkAll(g, { px: 2.6, edges: false });
  return g;
};

const WIND = `uniform float uTime; varying vec2 vUv; varying vec3 vWp; varying vec3 vN; uniform float uBelly, uWave; void main(){ vUv = uv; vec3 p = position; float u = uv.x, v = uv.y;`;
/** cloth: a sail with a belly, or a waving flag. corners in the XY plane: bottom left, bottom right, top right, top left */
export const sail = (c: [number, number][], o: { belly?: number; tex?: Tex; wave?: number; color?: string } = {}) => {
  const n = 18,
    g = new THREE.PlaneGeometry(1, 1, n, n),
    P = g.attributes.position,
    UV = g.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    const u = UV.getX(i),
      v = UV.getY(i),
      l = (a: number, b: number, t: number) => a + (b - a) * t;
    P.setXYZ(i, l(l(c[0][0], c[1][0], u), l(c[3][0], c[2][0], u), v), l(l(c[0][1], c[1][1], u), l(c[3][1], c[2][1], u), v), 0);
  }
  const t = o.tex ?? sailTex();
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: t.map }, uBelly: { value: o.belly ?? 0.3 }, uWave: { value: o.wave ?? 0 }, uC: { value: rgb(o.color ?? "#ffffff") } },
    vertexShader: `${WIND} p.z += uBelly * sin(3.1416 * u) * sin(3.1416 * v) * (1.0 + 0.06 * sin(uTime * 1.3)); p.z += uWave * u * sin(u * 7.0 - uTime * 6.0 + v * 0.8); p.y += uWave * 0.25 * u * sin(u * 5.0 - uTime * 5.0); vec4 w = modelMatrix * vec4(p, 1.0); vWp = w.xyz; vN = normalize(mat3(modelMatrix) * normalize(vec3(-uBelly * 3.0 * cos(3.1416 * u) * sin(3.1416 * v) - uWave * 6.0 * cos(u * 7.0 - uTime * 6.0 + v * 0.8), 0.0, 1.0))); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uC; varying vec2 vUv; varying vec3 vWp; varying vec3 vN; ${LOOK_GLSL} void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.5) discard; float l = abs(dot(normalize(vN), uSun)); vec3 b = t.rgb * uC, c = b * mix(mix(uShadeC, uLit, 0.62), uLit, smoothstep(0.0, 0.7, l)); vec2 e = min(vUv, 1.0 - vUv) / fwidth(vUv); float k = smoothstep(2.2, 1.0, min(e.x, e.y)); c = mix(c, vec3(0.17, 0.1, 0.1), k * 0.85); c += glows(b, vWp, normalize(vN)); gl_FragColor = vec4(fogged(c, vWp, 1.0), 1.0); }`,
  });
  Object.assign(m.uniforms, U);
  const me = new THREE.Mesh(g, m);
  me.castShadow = true;
  me.userData.noInk = true;
  me.frustumCulled = false;
  return me;
};
/** a flag on a pole; the pole stands at the origin */
export const flag = (kind: "us" | "pirate", w = 0.95, pole = 2.6) => {
  const h = w * 0.64,
    f = sail(
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
      { belly: 0, wave: 0.07, tex: kind === "us" ? usFlag() : pirateFlag() },
    );
  f.position.y = pole - h - 0.03;
  const p = mesh(new THREE.CylinderGeometry(0.018, 0.022, pole, 10), toon({ color: "#8a7a66" }), [0, pole / 2, 0]);
  const g = group(p, mesh(new THREE.SphereGeometry(0.035, 12, 8), mat.gold(), [0, pole, 0]));
  inkAll(g, { px: 2.2, edges: false });
  g.add(f);
  return g;
};

/** a sailing ship seen from far away, L m long, bow at +X. stripe = colour of the gun band */
export const farShip = (o: { L?: number; stripe?: string; hull?: string; flag?: "us" | "pirate"; furled?: boolean } = {}) => {
  const L = o.L ?? 26,
    g = new THREE.Group(),
    H = L * 0.1,
    sh = new THREE.Shape();
  sh.moveTo(-L * 0.5, H * 1.35);
  sh.lineTo(-L * 0.47, 0);
  sh.lineTo(L * 0.4, 0);
  sh.quadraticCurveTo(L * 0.47, H * 0.5, L * 0.5, H * 1.15);
  sh.lineTo(L * 0.3, H * 0.95);
  sh.lineTo(-L * 0.28, H * 0.95);
  sh.lineTo(-L * 0.3, H * 1.35);
  sh.closePath();
  const W = L * 0.16,
    hull = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false });
  g.add(mesh(hull, toon({ color: o.hull ?? "#3a2420", flat: true }), [0, 0, -W / 2]));
  for (const s of [-1, 1]) {
    g.add(
      mesh(new THREE.BoxGeometry(L * 0.86, H * 0.26, 0.05), toon({ color: o.stripe ?? "#a83f22", flat: true }), [
        -L * 0.03,
        H * 0.62,
        s * (W / 2 + 0.03),
      ]),
    );
    for (let i = 0; i < 11; i++) {
      const p = mesh(new THREE.BoxGeometry(L * 0.022, H * 0.17, 0.05), mat.dark(), [-L * 0.4 + i * L * 0.075, H * 0.62, s * (W / 2 + 0.07)]);
      p.userData.noInk = true;
      g.add(p);
    }
  }
  const wood = toon({ color: "#8a5a34" }),
    cl = toon({ color: "#e9dcc6", side: THREE.DoubleSide });
  g.add(mesh(new THREE.CylinderGeometry(L * 0.004, L * 0.008, L * 0.24, 8), wood, [L * 0.59, H * 1.75, 0], [0, 0, -PI / 2 + 0.32]));
  [
    [-0.27, 0.42],
    [0.0, 0.56],
    [0.24, 0.48],
  ].forEach(([x, h], k) => {
    g.add(mesh(new THREE.CylinderGeometry(L * 0.003, L * 0.009, L * h, 8), wood, [L * x, H + (L * h) / 2, 0]));
    for (let i = 0; i < 3; i++) {
      const w = L * (0.2 - 0.035 * i) * (k === 1 ? 1.08 : 0.94),
        hh = L * h * (0.31 - 0.045 * i),
        y = H * 1.25 + L * h * [0.03, 0.37, 0.66][i];
      if (o.furled) {
        g.add(mesh(new THREE.CylinderGeometry(L * 0.01, L * 0.013, w, 8), cl, [L * x, y + hh, 0], [PI / 2, 0, 0.0]));
        continue;
      }
      const s = sail(
        [
          [-w * 0.52, 0],
          [w * 0.52, 0],
          [w * 0.45, hh],
          [-w * 0.45, hh],
        ],
        { belly: w * 0.16 },
      );
      s.position.set(L * x + 0.02 * L, y, 0);
      s.rotation.y = 0.45;
      g.add(s, mesh(new THREE.CylinderGeometry(L * 0.0035, L * 0.0035, w, 6), wood, [L * x + 0.02 * L, y + hh, 0], [PI / 2, 0, PI / 2 - 0.45]));
    }
  });
  const f = sail(
    [
      [0, 0],
      [L * 0.075, 0],
      [L * 0.075, L * 0.048],
      [0, L * 0.048],
    ],
    { belly: 0, wave: L * 0.006, tex: o.flag === "us" ? usFlag() : pirateFlag() },
  );
  f.position.set(0, H + L * 0.56, 0);
  g.add(f);
  inkAll(g, { px: 1.9 });
  return g;
};

/** brick shot furnace: an arched fire door, a glowing inside with coals and balls on rails, a brick chimney. Front = +Z */
export const furnace = (o: { sign?: string; w?: number } = {}) => {
  const w = o.w ?? 3.2,
    h = 2.2,
    d = 4.2,
    t = brickTex(),
    m = mat.brick(),
    g = new THREE.Group(),
    dw = 1.25,
    dh = 0.95,
    y0 = 0.55,
    z = d / 2;
  const B = (a: number, b: number, c: number, p: V3, s = 0) => {
    const q = board(a, b, c, m, t, p);
    q.userData.noEdges = true;
    if (s) q.userData.noInk = true;
    g.add(q);
    const uv = q.geometry.attributes.uv,
      P = q.geometry.attributes.position,
      N = q.geometry.attributes.normal;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (Math.abs(N.getX(i)) > 0.5 ? P.getZ(i) + p[2] : P.getX(i) + p[0]) / t.size[0],
        (Math.abs(N.getY(i)) > 0.5 ? P.getZ(i) + p[2] : P.getY(i) + p[1]) / t.size[1],
      );
  }; // one brick pattern runs over all the parts
  B((w - dw) / 2, h, 0.3, [-(w + dw) / 4, h / 2, z - 0.15]);
  B((w - dw) / 2, h, 0.3, [(w + dw) / 4, h / 2, z - 0.15], 0.3);
  B(dw, y0, 0.3, [0, y0 / 2, z - 0.15], 0.1);
  B(dw, h - y0 - dh, 0.3, [0, (h + y0 + dh) / 2, z - 0.15], 0.5);
  for (const s of [-1, 1]) B(0.2, h, d - 0.3, [s * (w / 2 - 0.1), h / 2, -0.15], 0.2);
  const vault = new THREE.CylinderGeometry(w / 2 + 0.06, w / 2 + 0.06, d + 0.1, 30, 1, false, -PI / 2, PI);
  vault.rotateX(-PI / 2);
  vault.rotateZ(0);
  vault.scale(1, 0.5, 1);
  g.add(mesh(vault, mat.plaster(), [0, h - 0.035, 0])); // a little over the wall, so no gap shows at the eave
  B(0.62, 2.6, 0.62, [0, h + 1.9, -0.4], 0.4);
  g.add(board(0.76, 0.22, 0.76, toon({ color: "#6d3a28", flat: true }), null, [0, h + 3.25, -0.4]));
  const iron = toon({ color: "#3d4152", flat: true });
  for (const s of [-1, 1]) g.add(board(0.08, dh + 0.16, 0.08, iron, null, [s * (dw / 2 + 0.03), y0 + dh / 2, z + 0.02]));
  g.add(board(dw + 0.24, 0.09, 0.16, iron, null, [0, y0 - 0.03, z + 0.05]));
  const door = new THREE.Group();
  door.add(
    board(dw * 0.96, dh, 0.06, toon({ color: "#9a5a3a", flat: true }), null, [-dw * 0.48, dh / 2, 0]),
    board(dw * 0.86, 0.09, 0.075, iron, null, [-dw * 0.44, dh * 0.2, 0]),
    board(dw * 0.86, 0.09, 0.075, iron, null, [-dw * 0.44, dh * 0.8, 0]),
  );
  door.position.set(-dw / 2 - 0.04, y0, z + 0.05);
  door.rotation.y = 0.35;
  g.add(door);
  g.userData.door = door;
  const hot: Tex = { ...brickTex({ base: "#f7a050", joint: "#a5491c" }), size: [1.15, 1.15] },
    glowBrick = toon({ map: hot.map, glow: 0.72 });
  for (const s of [-1, 1]) g.add(board(0.02, dh, d - 0.5, glowBrick, hot, [s * (dw / 2 + 0.01), y0 + dh / 2, -0.1]));
  g.add(
    board(dw, dh, 0.02, glowBrick, hot, [0, y0 + dh / 2, -d / 2 + 0.3]),
    board(dw, 0.02, d - 0.5, toon({ color: "#3f1a0b", glow: 0.85 }), null, [0, y0 + dh, -0.1]),
  );
  const coal = mesh(
    new THREE.PlaneGeometry(dw, d - 0.3),
    toon({ map: coalTex().map, repeat: [dw / 1.6, d / 1.6], glow: 1 }),
    [0, y0 + 0.02, 0],
    [-PI / 2, 0, 0],
  );
  coal.userData.noInk = true;
  g.add(coal);
  {
    const r = rng(12),
      n = 300,
      im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), toon({ color: "#ffffff", glow: 0.35, flat: true }), n),
      q = new THREE.Object3D(),
      c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const s = 0.03 + 0.05 * r() * r() + 0.02 * r();
      q.position.set((r() - 0.5) * (dw - 0.08), y0 + 0.02 + 0.2 * s, z - 0.3 - r() ** 1.5 * (d - 0.9));
      q.rotation.set(r() * 6, r() * 6, r() * 6);
      q.scale.set(s * (1 + 0.5 * r()), s * 0.42, s);
      q.updateMatrix();
      im.setMatrixAt(i, q.matrix);
      const k = r();
      c.setRGB(0.42 + 0.3 * k, 0.19 + 0.16 * k, 0.07);
      im.setColorAt(i, c);
    }
    im.castShadow = false;
    g.add(im);
  }
  for (const s of [-1, 1]) g.add(board(0.018, 0.018, d - 0.5, mat.dark(), null, [s * 0.16, y0 + 0.14, 0]));
  for (let i = 0; i < 6; i++) g.add(board(0.42, 0.016, 0.018, mat.dark(), null, [0, y0 + 0.13, z - 0.6 - i * 0.62]));
  g.userData.balls = [];
  for (let i = 0; i < 6; i++) {
    const b = mesh(
      new THREE.SphereGeometry(0.11, 18, 12),
      toon({ color: ["#cf6f34", "#c06a3a", "#a85f3c", "#94593f", "#8a5a44", "#8a6248"][i], spec: 0.7, glow: 0.35 - 0.05 * i }),
      [0, y0 + 0.27, z - 0.6 - i * 0.52],
    );
    (g.userData.balls as THREE.Object3D[]).push(b);
    g.add(b);
  }
  if (o.sign) {
    const s = signTex(o.sign, {
      w: 1.5,
      h: 0.36,
      back: "#dccfb2",
      ink: "#d9a52e",
      face: "roman",
      bevel: true,
      border: "#9a8a6a",
      wide: 1.35,
      nails: "#b8923a",
    });
    g.add(board(1.54, 0.4, 0.07, toon({ color: "#c9bb9c", flat: true }), null, [0, h - 0.36, z + 0.04]));
    const q = mesh(new THREE.PlaneGeometry(1.5, 0.36), toon({ map: s.map }), [0, h - 0.36, z + 0.08]);
    q.userData.noInk = true;
    q.castShadow = false;
    g.add(q);
  }
  inkAll(g, { px: THIN_INK });
  return g;
};
