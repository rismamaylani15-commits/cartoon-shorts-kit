// KIT · TOON PROPS: the things of the references, built in metres from few big clean shapes: painted wood, 3-tone metal, thin ink.
// The shapes with parts (barrel, gun, chest, crate, furnace, ship hull ...) are Sculta models (models.ts); planks, walls, masts, cloth and rigging, whose
// size is asked for, are built here. Hero props (barrels, guns, balls) carry a fatter outline than boards and boxes, as in the reference. Every function returns a ready, inked group.
import * as THREE from "three";
import { Ropes } from "../rope";
import { STYLE, metal, rgb, toon, U, LOOK_GLSL, type V3 } from "./look";
import { inkAll } from "./ink";
import { mat, model } from "./models";
import { paint, rng, signTex, usFlag, pirateFlag, type Tex } from "./tex";

const PI = Math.PI;
export const HERO_INK = 4.2,
  THIN_INK = 2.2;
export { mat };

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
/** wood of any colour for board(..., wood("#8a4a26"), paint("wood"), ...): the grain runs along each board */
export const wood = (color: string) => toon({ color, coat: "wood", repeat: [1, 1], flat: true });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) => {
  const me = new THREE.Mesh(g, m);
  me.position.set(...p);
  me.rotation.set(...rot);
  me.castShadow = me.receiveShadow = true;
  return me;
};
const group = (...c: THREE.Object3D[]) => {
  const g = new THREE.Group();
  if (c.length) g.add(...c);
  return g;
};

/** a small iron pot; hot = glowing pitch inside */
export const kettle = (r = 0.2, hot = true) => {
  const g = model("kettle", { px: 3, line: 1.4, mats: { coal: hot ? toon({ color: "#ff9a3c", glow: 1 }) : mat.dark() } });
  g.scale.setScalar(r / 0.2);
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
      uniforms: { uA: { value: STYLE.toy ? 0.5 * a : a } },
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

/** oak barrel, h m tall; open = no lid, a dark inside; plate = a brass name plate */
export const oakBarrel = (o: { h?: number; r?: number; open?: boolean; plate?: string; seed?: number } = {}) => {
  const h = o.h ?? 0.95,
    r = o.r ?? h * 0.36,
    b = model("barrel", { px: HERO_INK, line: 1.6, hide: [o.open ? "head" : "well"] }),
    g = group(b);
  b.scale.set(r / 0.36, h, r / 0.36);
  if (o.plate) {
    const W = r * 1.35,
      H = h * 0.19,
      s = signTex(o.plate, { w: W, h: H, back: "#d9b048", ink: "#8a5f1c", face: "roman", bevel: true, border: "#a8801f" }),
      q = mesh(
        new THREE.CylinderGeometry(r + 0.02, r + 0.02, H, 24, 1, false, -W / r / 2, W / r),
        toon({ map: s.map, spec: 0.5, side: THREE.DoubleSide }),
        [0, h * 0.5, 0],
      );
    g.add(q);
    inkAll(q, { px: 3, edges: false });
  }
  g.rotation.y = (o.seed ?? 0) * 1.7;
  return g;
};

export const BORE = 0.105;
/** ship cannon on a truck carriage, L m long. The muzzle points to +X, the trunnions are over the origin. userData.barrel can recoil and pitch, its
 * userData.muzzle = the mouth in barrel space */
export const shipCannon = (o: { L?: number; kind?: "steel" | "iron" } = {}) => {
  const c = model("cannon", { px: HERO_INK, line: 1.8, angle: 34, mats: o.kind === "iron" ? { steel: mat.iron() } : {} }),
    g = group(c),
    tube = c.getObjectByName("barrel")!;
  c.scale.setScalar((o.L ?? 2.3) / 2.3);
  tube.userData.muzzle = new THREE.Vector3(1.265, 0, 0);
  g.userData.barrel = tube;
  g.userData.carriage = c.getObjectByName("carriage")!;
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
    splinter = toon({ color: "#c98f4e", coat: "wood", repeat: paint("wood").size.map((m) => 1 / m) as [number, number], side: THREE.DoubleSide }),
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
      splinter,
      [q.x, q.y, 0.02 + 0.004 * i],
      [0.25 * (r() - 0.5), 0.5 * (r() - 0.5), r() > 0.35 ? (r() - 0.5) * 0.9 : Math.atan2(q.y, q.x) + (r() - 0.5)],
    );
    g.add(m);
  }
  inkAll(g, { px: 2.4 });
  hole.userData.noInk = line.userData.noInk = true;
  g.userData.gate = hole; // the camera can fly through it (player.ts: Shot.gate)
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

/** a sea chest with iron bands and a brass lock, w m wide; color tints its red boards */
export const chest = (o: { w?: number; color?: string } = {}) => {
  const g = model("chest", { px: 3, line: 1.8, mats: o.color ? { hull_red: toon({ map: paint("hull_red").map, color: o.color, flat: true }) } : {} });
  g.scale.setScalar((o.w ?? 0.8) / 0.8);
  return group(g);
};

/** a stencilled crate with iron corners and rope handles; straw sticks out of the open top */
export const crate = (o: { w?: number; h?: number; d?: number; text?: string | string[]; straw?: boolean; open?: boolean } = {}) => {
  const w = o.w ?? 0.9,
    h = o.h ?? 0.62,
    d = o.d ?? 0.6,
    b = model("crate", { px: THIN_INK + 0.4, line: 1.8, hide: [o.open || o.straw ? "lid" : "well"] }),
    g = group(b);
  b.scale.set(w / 0.8, h / 0.55, d / 0.6);
  if (o.text) {
    const s = signTex(o.text, { w: w * 0.8, h: h * 0.6, back: null, ink: "#4a2413", face: "stencil" });
    const p = mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.6), toon({ map: s.map }), [0, h * 0.5, d / 2 + 0.004]);
    p.castShadow = false;
    p.userData.noInk = true;
    g.add(p);
  }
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

/** four turns of three-strand rope, the end over the top and the tail on the floor */
export const ropeCoil = (R = 0.36) => {
  const g = model("rope_coil", { px: 2.6, line: 0, angle: 180 });
  g.scale.setScalar(R / 0.36);
  return group(g);
};
/** a wooden bucket of water (water: false = empty) */
export const bucket = (o: { r?: number; water?: boolean } = {}) => {
  const g = model("bucket", { px: 3, line: 1.6, hide: o.water === false ? ["water"] : [] });
  g.scale.setScalar((o.r ?? 0.24) / 0.24);
  return group(g);
};
/** brass tankard with foam at the brim, the handle to +X */
export const tankard = (r = 0.085) => {
  const g = model("tankard", { px: HERO_INK, line: 1.6, mats: { brass: metal("brass", { color: "#f7b52a", spec: 0.9, glow: 0.4 }) } });
  g.scale.setScalar(r / 0.1);
  return group(g);
};
/** a corked bottle with a label, h m tall */
export const bottle = (h = 0.34, color = "#2f9a4c") => {
  const g = model("bottle", { px: 2.6, line: 1.2, mats: { bottle: toon({ color, spec: 0.8 }) } });
  g.scale.setScalar(h / 0.34);
  return group(g);
};

// ---------- things for a hand (kit/drawn/actions.ts: stuff, eat, drink) ----------
/** a bundle of banknotes, 0.17 m wide */
export const cash = () => group(model("cash", { px: 3, line: 1.1, angle: 40 }));
/** a cup of instant noodles, 0.07 m at the brim, 0.135 m tall, the foot at the origin */
export const noodleCup = () => group(model("noodle_cup", { px: 3, line: 1.3, angle: 50 }));
/** two chopsticks held at the origin, the tips 0.155 m to +X */
export const chopsticks = () => group(model("chopsticks", { px: 2.2 }));
/** a glazed doughnut on its edge, 0.17 m across; bites = 0, 1 or 2 pieces gone at the upper left and the top */
export const donut = (bites: 0 | 1 | 2 = 0) => group(model(`donut_${bites}`, { px: 3, line: 1.2, angle: 60 }));
/** a china mug of coffee, 0.055 m radius, 0.105 m tall, the handle to +X, the foot at the origin */
export const mug = () => group(model("mug", { px: 3, line: 1.2, angle: 60 }));

/** the red bulwark with gunports along +X, L m long, deck at y 0; the outside is −Z. ports = x of each opening */
export const bulwark = (o: { L: number; ports?: number[]; h?: number; portW?: number; tex?: Tex }) => {
  const { L } = o,
    h = o.h ?? 0.95,
    pw = o.portW ?? 0.72,
    y0 = 0.22,
    y1 = h - 0.16,
    t = o.tex ?? paint("hull_red"),
    m = toon({ map: t.map, flat: true }),
    rail = paint("beam"),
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
    for (const s of [-1, 1]) g.add(board(0.07, y1 - y0 + 0.02, 0.17, wood("#a8421f"), paint("wood"), [p + s * (pw / 2 + 0.02), (y0 + y1) / 2, 0.02]));
  g.add(board(L + 0.1, 0.09, 0.36, rm, rail, [L / 2, h + 0.045, 0.02]));
  for (let q = 0.5; q < L; q += 1.9)
    if (!ps.some((p) => Math.abs(p - q) < pw / 2 + 0.15)) g.add(board(0.13, h - 0.02, 0.1, wood("#b8481f"), paint("wood"), [q, h / 2, 0.08]));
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
/** a mast (or a spar with rot) of light wood, the grain runs up */
export const spar = (h: number, r: number, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], top = 0.75) => {
  const geo = new THREE.CylinderGeometry(r * top, r, h, 26),
    uv = geo.attributes.uv,
    t = paint("mast"),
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
  const t = o.tex ?? paint("sail");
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
  const p = mesh(new THREE.CylinderGeometry(0.018, 0.022, pole, 10), toon({ color: "#8a7a66", coat: "wood" }), [0, pole / 2, 0]);
  const g = group(p, mesh(new THREE.SphereGeometry(0.035, 12, 8), mat.gold(), [0, pole, 0]));
  inkAll(g, { px: 2.2, edges: false });
  g.add(f);
  return g;
};

/** a sailing ship seen from far away, L m long, bow at +X. stripe = colour of the gun band */
export const farShip = (o: { L?: number; stripe?: string; hull?: string; flag?: "us" | "pirate" | "none"; furled?: boolean } = {}) => {
  const L = o.L ?? 26,
    H = L * 0.1,
    b = model("ship", {
      px: 1.9,
      line: 1,
      mats: { hull: wood(o.hull ?? "#3a2420"), stripe: wood(o.stripe ?? "#a83f22") },
    }),
    g = new THREE.Group();
  b.scale.setScalar(L / 26);
  const yard = toon({ color: "#8a5a34", coat: "wood" }),
    cl = toon({ color: "#e9dcc6", side: THREE.DoubleSide });
  [
    [-0.27, 0.42],
    [0.0, 0.56],
    [0.24, 0.48],
  ].forEach(([x, h], k) => {
    g.add(mesh(new THREE.CylinderGeometry(L * 0.003, L * 0.009, L * h, 8), yard, [L * x, H + (L * h) / 2, 0]));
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
      g.add(s, mesh(new THREE.CylinderGeometry(L * 0.0035, L * 0.0035, w, 6), yard, [L * x + 0.02 * L, y + hh, 0], [PI / 2, 0, PI / 2 - 0.45]));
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
  if (o.flag !== "none") g.add(f);
  inkAll(g, { px: 1.9 });
  g.add(b);
  return g;
};

/** brick shot furnace, 3.2 m wide: a fire door that stands open, a glowing inside with coals and balls on rails, a plastered vault, a chimney. Front = +Z */
export const furnace = (o: { sign?: string } = {}) => {
  const h = 2.2,
    d = 4.2,
    dw = 1.25,
    y0 = 0.55,
    z = d / 2,
    hot = toon({ map: paint("brick_hot").map, glow: 0.72 }),
    b = model("furnace", { px: THIN_INK, line: 1.8, mats: { brick_hot: hot, fire_roof: toon({ color: "#3f1a0b", glow: 0.85 }) } }),
    g = group();
  g.userData.door = b.getObjectByName("door")!;
  g.userData.door.rotation.y = 0.35;
  const coal = mesh(
    new THREE.PlaneGeometry(dw, d - 0.3),
    toon({ map: paint("coal").map, repeat: [dw / 1.6, d / 1.6], glow: 1 }),
    [0, y0 + 0.02, 0],
    [-PI / 2, 0, 0],
  );
  coal.userData.noInk = true;
  g.add(coal);
  {
    const r = rng(12),
      n = 300,
      im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), toon({ color: "#ffffff", coat: "earth", glow: 0.35, flat: true }), n),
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
    g.add(board(1.54, 0.4, 0.07, wood("#c9bb9c"), paint("wood"), [0, h - 0.36, z + 0.04]));
    const q = mesh(new THREE.PlaneGeometry(1.5, 0.36), toon({ map: s.map }), [0, h - 0.36, z + 0.08]);
    q.userData.noInk = true;
    q.castShadow = false;
    g.add(q);
  }
  inkAll(g, { px: THIN_INK });
  g.add(b);
  return g;
};
