// KIT · TOON MODELS. The things of the sets, modelled in Sculta (tools/props/*.sculta → public/props/*.glb) and painted here with the kit's paints.
// Vehicles and heavy machines come from threejs-worldgen instead (tools/vehicles/build.mjs → public/vehicles/*.glb) and wear no coat: loadVehicles(url, ["tractor"]), then
// model("tractor") and drive(v, metres, steer).
//   const b = model("barrel", { px: HERO_INK, hide: ["well"] });      a ready, inked copy; its parts keep their Sculta names: b.getObjectByName("head")
// The name of its Sculta material says what a part is: steel, iron, brass, hoop, gold (metals), dark; the name of a paint in public/mat (its colour then
// tints the paint); any other name = its own plain colour, and on wood, stone, earth, concrete and walls the Material Maker coat (coatOf: "easel" → wood,
// "rock" → earth, "pillow" → none). roughness under 0.5 = a round highlight.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { metal, toon, type Coat } from "./look";
import { inkAll } from "./ink";
import { hasPaint, paint, rng, type Tex } from "./tex";

const memo = <T>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};
/** the materials of the sets, made once */
export const mat = {
  steel: memo(() => metal("steel")),
  iron: memo(() => metal("iron")),
  brass: memo(() => metal("brass", { spec: 0.6 })),
  hoop: memo(() => metal("hoop")),
  gold: memo(() => metal("brass", { spec: 0.9 })),
  beam: memo(() => toon({ map: paint("beam").map, shade: "#b8a49c", flat: true })),
  dark: memo(() => toon({ color: "#2a1c20", glow: 0.6 })),
  ball: memo(() => toon({ color: "#3a3c4a", spec: 1 })),
  tar: memo(() => toon({ color: "#2b1d1f" })),
  coal: memo(() => toon({ map: paint("coal").map, glow: 0.92 })),
};
const STOCK: Record<string, () => THREE.Material> = {
  steel: mat.steel,
  iron: mat.iron,
  brass: mat.brass,
  hoop: mat.hoop,
  gold: mat.gold,
  dark: mat.dark,
};

const KINDS: [string, Coat?][] = [
  ["iron|steel|brass|gold|gilt|silver|copper|tin|metal|chain|blade|bead|bright|forge"], // before wood: a pole_iron is no wood
  ["wood|wooden|easel|pole|spar|stick|rail|hull|stripe|plank|board|cork|handle", "wood"],
  ["stone|rock|boulder|cliff|granite|marble|slab", "stone"],
  ["earth|dirt|soil|clay|ash|mud|sand|gravel", "earth"],
  ["concrete|cement|pavement|sidewalk|kerb", "cement"],
  ["burlap|sandbag|jute", "burlap"],
  ["wall|plaster|stucco", "wall"],
];
/** the coat of a Sculta material that is no paint, by a word of its name; none on metal, cloth, china, food … */
export const coatOf = (name: string, metallic = 0): Coat | undefined =>
  metallic > 0.5 ? undefined : KINDS.find(([k]) => new RegExp(`(^|_)(${k})s?(_|$)`).test(name))?.[1];

/** UVs in repeats of a paint. Boards: each separate piece has the grain along its longest side, its own stretch of the paint and its own row, so no two
 * look alike and the seams of the paint fall between the pieces. Level paints (brick, wicker): one upright pattern over the whole model. */
const layPaint = (g: THREE.BufferGeometry, t: Tex, seed: number) => {
  const P = g.attributes.position,
    n = P.count,
    uv = new Float32Array(n * 2),
    p = new THREE.Vector3(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    N: THREE.Vector3[] = [];
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(P, i);
    b.fromBufferAttribute(P, i + 1);
    c.fromBufferAttribute(P, i + 2);
    N.push(b.sub(a).cross(c.sub(a)).normalize().clone());
  }
  if (t.level) {
    for (let i = 0; i < n; i++) {
      const f = N[(i / 3) | 0];
      uv[2 * i] = (Math.abs(f.x) > 0.7 ? P.getZ(i) : P.getX(i)) / t.size[0];
      uv[2 * i + 1] = (Math.abs(f.y) > 0.7 ? P.getZ(i) : P.getY(i)) / t.size[1];
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return;
  }
  // the separate pieces: corners that share a place belong together
  const at = new Map<string, number>(),
    up = Array.from({ length: n }, (_, i) => i),
    root = (i: number): number => (up[i] === i ? i : (up[i] = root(up[i])));
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(P.getX(i) * 5000)},${Math.round(P.getY(i) * 5000)},${Math.round(P.getZ(i) * 5000)}`,
      j = at.get(k);
    if (j === undefined) at.set(k, i);
    else up[root(i)] = root(j);
    if (i % 3) up[root(i)] = root(i - 1);
  }
  const pieces = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const r = root(i);
    if (!pieces.has(r)) pieces.set(r, []);
    pieces.get(r)!.push(i);
  }
  const r = rng(seed),
    row = t.row ?? t.size[1];
  for (const ids of pieces.values()) {
    const box = new THREE.Box3(),
      m = new THREE.Vector3(),
      C = [0, 0, 0, 0, 0, 0];
    ids.forEach((i) => box.expandByPoint(p.fromBufferAttribute(P, i)));
    box.getCenter(m);
    ids.forEach((i) => {
      p.fromBufferAttribute(P, i).sub(m);
      [p.x * p.x, p.y * p.y, p.z * p.z, p.x * p.y, p.x * p.z, p.y * p.z].forEach((v, k) => (C[k] += v / ids.length));
    });
    // its long direction (the main axis of its corners)
    const L = new THREE.Vector3(C[0] + 1e-9, C[1], C[2]).normalize();
    for (let k = 0; k < 40; k++)
      L.set(C[0] * L.x + C[3] * L.y + C[4] * L.z, C[3] * L.x + C[1] * L.y + C[5] * L.z, C[4] * L.x + C[5] * L.y + C[2] * L.z).normalize();
    const e1 = new THREE.Vector3(Math.abs(L.y) > 0.9 ? 1 : 0, Math.abs(L.y) > 0.9 ? 0 : 1, 0).cross(L).normalize(),
      e2 = L.clone().cross(e1),
      long = ids.reduce((s, i) => s + p.fromBufferAttribute(P, i).sub(m).dot(L) ** 2, 0) / ids.length,
      dirs = new Set(
        ids
          .map((i) => N[(i / 3) | 0])
          .filter((f) => Math.abs(f.dot(L)) < 0.5)
          .map((f) => Math.round((Math.atan2(f.dot(e2), f.dot(e1)) / Math.PI) * 12)),
      ),
      round = dirs.size > 9 && long > 0.8 * (C[0] + C[1] + C[2]), // a turned pole: the paint is wrapped round it
      R = round ? ids.reduce((s, i) => s + Math.hypot(p.fromBufferAttribute(P, i).sub(m).dot(e1), p.dot(e2)), 0) / ids.length : 0,
      V = new THREE.Vector3(),
      q: [number, number][] = ids.map((i) => {
        const f = N[(i / 3) | 0],
          end = Math.abs(f.dot(L)) > 0.9;
        p.fromBufferAttribute(P, i).sub(m);
        if (end) return [p.dot(e1), p.dot(e2)];
        if (!round) return [p.dot(L), p.dot(V.copy(f).cross(L).normalize())];
        const mid = Math.atan2(f.dot(e2), f.dot(e1)); // measured from the middle of its face, so the paint never folds at the back
        let w = Math.atan2(p.dot(e2), p.dot(e1)) - mid;
        w -= 2 * Math.PI * Math.round(w / (2 * Math.PI));
        return [p.dot(L), (mid + w) * R];
      }),
      wide = 2 * q.reduce((s, v) => Math.max(s, Math.abs(v[1])), 0),
      du = r() * t.size[0],
      dv = row * Math.floor(r() * 64) + (wide <= row ? row / 2 : wide / 2);
    ids.forEach((i, k) => {
      uv[2 * i] = (q[k][0] + du) / t.size[0];
      uv[2 * i + 1] = (q[k][1] + dv) / t.size[1];
    });
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
};

const models = new Map<string, THREE.Group>();
const loadAll = async (url: (p: string) => string, dir: string, how: string, only?: string[]) => {
  const res = await fetch(url(`${dir}/index.json`));
  if (!res.ok) throw new Error(`public/${dir} is missing: ${how}`);
  const ld = new GLTFLoader();
  await Promise.all(
    (only ?? ((await res.json()) as string[]))
      .filter((n) => !models.has(n))
      .map(async (n) => {
        const g = (await ld.loadAsync(url(`${dir}/${n}.glb`))).scene;
        g.updateMatrixWorld(true);
        const made = new Map<THREE.Material, THREE.Material>();
        let seed = 1;
        g.traverse((o) => {
          const me = o as THREE.Mesh;
          if (!me.isMesh) return;
          const src = me.material as THREE.MeshStandardMaterial,
            geo = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry,
            bare = dir === "vehicles", // vehicles keep their own clean paint: no Material Maker
            own = !bare && hasPaint(src.name) && !STOCK[src.name],
            coat = bare || own || STOCK[src.name] ? undefined : coatOf(src.name, src.metalness),
            t = own ? paint(src.name) : coat === "wood" ? paint(coat) : null; // wood lies along each piece; the other coats need no UVs
          me.geometry = geo;
          if (t) layPaint(geo, t, seed++);
          else if (!geo.attributes.uv)
            geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
          if (!made.has(src)) {
            // boards and boxes take one even tone a face, round things a soft one: read from the normals
            const P = geo.attributes.position,
              Q = geo.attributes.normal,
              v = [0, 1, 2].map(() => new THREE.Vector3());
            let even = 0;
            for (let i = 0; i < P.count; i += 3) {
              v.forEach((w, k) => w.fromBufferAttribute(P, i + k));
              even += Number(v[1].sub(v[0]).cross(v[2].sub(v[0])).normalize().dot(v[0].fromBufferAttribute(Q, i)) > 0.999);
            }
            const m =
              STOCK[src.name]?.() ??
              toon({
                map: own ? t!.map : undefined,
                coat,
                coatK: 1.9, // modelled things show their Material Maker coat plainly: the default for everything made in Sculta
                relief: own ? 1 : 1.8,
                repeat: coat === "wood" ? [1, 1] : undefined,
                color: "#" + src.color.getHexString(),
                flat: even * 3 > P.count * 0.5,
                spec: src.roughness < 0.5 ? 1.2 - 2 * src.roughness : 0,
              });
            made.set(src, m);
          }
          me.material = made.get(src)!;
          me.userData.paint = src.name;
          me.userData.noInk = src.name === "dark"; // bolts and gaps are black already
          me.castShadow = me.receiveShadow = true;
        });
        models.set(n, g);
      }),
  );
};
/** loads every model of public/props. toonFilm does it in init, after loadPaints */
export const loadModels = (url: (p: string) => string) => loadAll(url, "props", "npm run props");
/** loads vehicles and heavy machines of threejs-worldgen (tools/vehicles, public/vehicles); a film names the ones it uses, before film.init. Then model("tractor") */
export const loadVehicles = (url: (p: string) => string, names: string[]) => loadAll(url, "vehicles", "npm run vehicles", names);
/** a vehicle after `metres` of road (+ = forwards), its front wheels turned by `steer` radians: every wheel rolls by its own size; rotors turn with the `seconds` */
export const drive = (v: THREE.Object3D, metres: number, steer = 0, seconds = 0) =>
  v.traverse((o) => {
    if (o.userData.steer) o.rotation.y = steer * o.userData.steer;
    const s = o.userData.spin as { axis: 0 | 1 | 2; rate: number; by: string } | undefined;
    if (s) o.rotation[(["x", "y", "z"] as const)[s.axis]] = (s.by === "distance" ? metres : seconds) * s.rate;
  });
/** a copy of a model. hide: parts left out; mats: other materials for some names; px and line: width of the outline and of the lines inside it */
export const model = (
  name: string,
  o: { px?: number; line?: number; angle?: number; hide?: string[]; mats?: Record<string, THREE.Material> } = {},
) => {
  const src = models.get(name);
  if (!src)
    throw new Error(
      models.size
        ? `no model "${name}" is loaded (a vehicle? loadVehicles), there are: ${[...models.keys()].join(", ")}`
        : "loadModels() has not run",
    );
  const g = src.clone(true);
  o.hide?.forEach((n) => g.getObjectByName(n)!.removeFromParent());
  g.traverse((q) => {
    const m = o.mats?.[q.userData.paint];
    if (m) (q as THREE.Mesh).material = m;
  });
  inkAll(g, { px: o.px ?? 2.6, line: o.line, angle: o.angle });
  return g;
};

/** n copies of one thing in one go (instanced, an outline but no inner lines): m.at((i) => its matrix, or null for none) */
export const many = (name: string, n: number, px = 1.6) => {
  const src = model(name, { px }), g = new THREE.Group(), L: { m: THREE.InstancedMesh; own: THREE.Matrix4 }[] = [], q = new THREE.Matrix4();
  src.updateMatrixWorld(true);
  src.traverse((k) => {
    const s = k as THREE.Mesh;
    if (!s.isMesh || s.userData.isInk) return;
    const m = new THREE.InstancedMesh(s.geometry, s.material, n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    L.push({ m, own: s.matrixWorld.clone() });
  });
  inkAll(g, { px, edges: false });
  return Object.assign(g, {
    at: (who: (i: number) => THREE.Matrix4 | null) => {
      for (const { m, own } of L) {
        m.count = 0;
        for (let i = 0; i < n; i++) {
          const w = who(i);
          if (w) m.setMatrixAt(m.count++, q.multiplyMatrices(w, own));
        }
        m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
      }
      return g;
    },
  });
};
