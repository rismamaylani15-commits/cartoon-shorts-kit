// KIT · TOON CITY. Villages, towns and cities from threejs-worldgen (tools/city/build.mjs → public/city/<name>.glb), painted with the kit's paints: tsl-textures on the
// walls, asphalt, dirt roads, paving, stone and wood; roofs, windows, doors, frames and awnings in plain colour.
//   await loadCity(url, "town");  const t = city("town");  g.add(t);      "village" (27 houses), "town" (shops and houses), "city" (towers), "oldtown" (a European town of 1650, a backdrop),
//                                                             "countryside" (a hamlet of 1780: dirt lanes, thatched houses, a church, barns, fields of wheat and ploughed earth, fenced pastures),
//                                                             "royaltown" (the old town of a king, 1700: cobbled streets, half-timbered houses wall to wall, churches, a paved market square = the origin)
//                                                             "kampung" (a village of Java, 1990s: low houses under wide tiled roofs, dirt lanes, bamboo fences, wet rice fields)
//   t.street(12, 3)  → { p: [x, y, z], turn }: 12 m along the main street from the origin, 3 m to its right; turn = rotation.y of a vehicle that drives there (+Z = front)
// The main street runs through the origin along X, its surface is y = 0; the sidewalks lie t.walk higher, the yards at t.ground. Every detail stands within t.near metres of the origin: act there.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { lawn, type GrassName } from "./grass";
import { inkAll } from "./ink";
import { STYLE, toon, type ToonOpts, type V3 } from "./look";
import { hills, land } from "./terrain";
import { plants, type PlantName } from "./plants";
import { hasPaint, loadPaints, paint, paintTex, tone } from "./tex";

interface Street { width: number; sidewalk: number; pts: [number, number][] }
/** trees: x, z, height */
interface Plan { /** "metropolis" only: single buildings, metres */ blocks?: { w: number; d: number; h: number; style: "tower" | "block" | "house"; material: string }[]; trees: [number, number, number][]; near: number; far: number; ground: number; streets: Street[]; doors: [number, number, number, number][]; fields?: { crop: string; pts: [number, number][] }[]; bushes?: [number, number, number][]; yards?: [number, number, number, number, number][] }
const towns = new Map<string, { g: THREE.Group; plan: Plan }>();
/** how each named part is painted; a name of public/mat = that paint */
const LOOKS: Record<string, ToonOpts> = {
  wall: { coat: "wall", coatK: 1, relief: 0.5, old: 1 }, stone: { coat: "stone", coatK: 1.9 }, concrete_wall: { coat: "cement" }, cement: { coat: "cement" }, kerb: { coat: "cement" }, wood: { coat: "wood" },
  crop: { coat: "earth", coatK: 0.8, relief: 0.6 }, glass: { spec: 0.8, coat: "glass" }, marking: { relief: 0 }, roof: { tiles: 0.24, coat: "cement", coatK: 1.8, relief: 1.4 }, panel: {}, trim: {}, cloth: { side: THREE.DoubleSide }, door: {}, flower: {}, leaf: { shade: "#3f7d4e", coat: "leaf" }, lamp: { glow: 0.7 },
};
/** straw and roof tiles, drawn (no paint of tsl-textures): u along the eaves, v up the slope, metres */
export const COVERS: Record<string, () => ReturnType<typeof paintTex>> = {
  thatch: () => paintTex("city_thatch", 768, 768, [2.6, 2.6], (x, r) => {
    x.fillStyle = "#f1e4c4"; x.fillRect(0, 0, 768, 768); x.lineCap = "round";
    for (let j = 0; j < 4; j++) { for (let i = 0; i < 900; i++) { const X = 768 * r(), Y = 192 * j + 192 * r(), l = 40 + 70 * r(); x.strokeStyle = tone(["#e2cb98", "#fbf3dc", "#c9ae78", "#efdcae"][Math.floor(4 * r())], 0.05 * (r() - 0.5)); x.lineWidth = 2 + 3 * r(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 10 * (r() - 0.5), Y + l); x.stroke(); }
      x.fillStyle = "rgba(110,76,40,.34)"; for (let X = 0; X < 768; X += 12) x.fillRect(X, 192 * j + 178 + 8 * r(), 12, 10 + 8 * r()); }
  }),
  tiles: () => paintTex("city_tiles", 512, 512, [2, 2], (x, r) => {
    x.fillStyle = "#a98f86"; x.fillRect(0, 0, 512, 512);
    for (let j = 7; j >= 0; j--) for (let i = -1; i < 9; i++) { const X = i * 64 + (j % 2) * 32, Y = j * 64; x.fillStyle = tone(["#ffffff", "#f1ded6", "#e2cdc4", "#fff3ec"][Math.floor(4 * r())], 0.06 * (r() - 0.5)); x.strokeStyle = "#7d5f57"; x.lineWidth = 5; x.beginPath(); x.moveTo(X + 3, Y - 8); x.lineTo(X + 3, Y + 38); x.quadraticCurveTo(X + 32, Y + 78, X + 61, Y + 38); x.lineTo(X + 61, Y - 8); x.closePath(); x.fill(); x.stroke(); }
  }),
};
const NO_INK = /^(far_glass|crop|asphalt|dirt_road|flagstone|concrete|marking)_/;

export const loadCity = async (url: (p: string) => string, name: string) => {
  if (towns.has(name)) return;
  await loadPaints(url);
  const res = await fetch(url("city/index.json"));
  if (!res.ok) throw new Error("public/city is missing: npm run city");
  const plan = ((await res.json()) as Record<string, Plan>)[name];
  if (!plan) throw new Error(`no town "${name}" in public/city`);
  const g = (await new GLTFLoader().loadAsync(url(`city/${name}.glb`))).scene, made = new Map<string, THREE.Material>();
  g.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh) return;
    const kind = (me.material as THREE.Material).name.replace(/^(far|prop)_/, ""), geo = me.geometry.toNonIndexed(), t = COVERS[kind] ? COVERS[kind]() : hasPaint(kind) && !LOOKS[kind] ? paint(kind) : null, n = geo.attributes.position.count;
    geo.computeVertexNormals(); // flat: the file holds none
    if (kind === "flower") { const P = geo.attributes.position, N = geo.attributes.normal, sum = new Map<string, THREE.Vector3>(), key = (i: number) => [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 500)).join(), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) sum.set(key(i), (sum.get(key(i)) ?? new THREE.Vector3()).add(v.fromBufferAttribute(N, i))); for (let i = 0; i < P.count; i++) { v.copy(sum.get(key(i))!).normalize(); N.setXYZ(i, v.x, v.y, v.z); } } // round tufts
    const uv = geo.attributes.uv ?? new THREE.BufferAttribute(new Float32Array(n * 2), 2), own = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { own[2 * i] = uv.getX(i) / (t?.size[0] ?? 1); own[2 * i + 1] = uv.getY(i) / (t?.size[1] ?? 1); } // metres → repeats of the paint
    geo.setAttribute("uv", new THREE.BufferAttribute(own, 2));
    if (!made.has(kind)) made.set(kind, toon({ map: t?.map, flat: kind !== "flower", color: STYLE.toy ? { cabin_wall: "#d9bd94", asphalt: "#efe2cc" }[kind] : undefined, ...LOOKS[kind], vertexColors: true }));
    me.geometry = geo;
    me.material = made.get(kind)!;
    me.castShadow = !/^(asphalt|dirt_road|flagstone|concrete|marking|kerb)_/.test(me.name);
    me.receiveShadow = true;
    me.userData.noInk = NO_INK.test(me.name);
    me.userData.noEdges = /^(far|prop)_/.test(me.name); // far houses and round lamps: an outline, no lines inside it
  });
  towns.set(name, { g, plan });
};

/** what a town file holds, painted (metropolis.ts makes its city from it) */
export const townParts = (name: string) => { const t = towns.get(name); if (!t) throw new Error(`loadCity(url, "${name}") has not run`); return t; };

/** where a town already covers the ground (roads, paving, steps, walls): no blade grows there */
const built = (g: THREE.Object3D, [ax, az]: [number, number], r: number, top: number) => {
  const C = 0.12, n = Math.ceil((2 * r) / C), map = new Uint8Array(n * n), v = [0, 1, 2].map(() => new THREE.Vector3());
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || me.name.startsWith("far")) return;
    const p = me.geometry.attributes.position, id = me.geometry.index;
    for (let i = 0; i < (id ? id.count : p.count); i += 3) {
      v.forEach((q, k) => { q.fromBufferAttribute(p, id ? id.getX(i + k) : i + k).applyMatrix4(me.matrixWorld); q.x = (q.x - ax + r) / C; q.z = (q.z - az + r) / C; });
      const [a, b, c] = v;
      if (Math.min(a.y, b.y, c.y) > top) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))), x1 = Math.min(n - 1, Math.floor(Math.max(a.x, b.x, c.x))), z0 = Math.max(0, Math.floor(Math.min(a.z, b.z, c.z))), z1 = Math.min(n - 1, Math.floor(Math.max(a.z, b.z, c.z)));
      const w = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x), e = (p0: THREE.Vector3, p1: THREE.Vector3, x: number, z: number) => ((p1.x - p0.x) * (z - p0.z) - (p1.z - p0.z) * (x - p0.x)) * Math.sign(w);
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (Math.abs(w) < 1e-3 || (e(a, b, x + 0.5, z + 0.5) >= 0 && e(b, c, x + 0.5, z + 0.5) >= 0 && e(c, a, x + 0.5, z + 0.5) >= 0)) map[z * n + x] = 1;
    }
  });
  return (x: number, z: number) => map[Math.floor((z - az + r) / C) * n + Math.floor((x - ax + r) / C)] === 1;
};
/** a town without what stands in some rectangles (metres of the file): whole houses, sheds and fences; the roads stay */
const razed = (g: THREE.Group, R: [number, number, number, number][]) => {
  const out = g.clone(true), c = new THREE.Vector3(), v = new THREE.Vector3();
  out.updateMatrixWorld(true);
  out.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || /^(asphalt|dirt_road|flagstone|concrete|marking|kerb)_/.test(me.name)) return;
    const P = me.geometry.attributes.position, keep: number[] = [];
    for (let i = 0; i < P.count; i += 3) {
      c.set(0, 0, 0);
      for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(P, i + k));
      c.divideScalar(3).applyMatrix4(me.matrixWorld);
      if (!R.some(([x0, z0, x1, z1]) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1)) keep.push(i, i + 1, i + 2);
    }
    if (keep.length === P.count) return;
    const geo = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(me.geometry.attributes)) { const w = a.itemSize, src = a.array, A = new (src.constructor as Float32ArrayConstructor)(keep.length * w); keep.forEach((q, i) => { for (let k = 0; k < w; k++) A[i * w + k] = src[q * w + k]; }); geo.setAttribute(n, new THREE.BufferAttribute(A, w, a.normalized)); }
    me.geometry = geo;
  });
  return out;
};
/** a town with its ground, closed to the horizon. size: 0.7 by default, so its doors suit the kit's people (1.45 m tall; vehicles 0.55, animals 0.7); every number it gives back is
 * already in that size. The open land is grass (grass: a preset of grass.ts, "lawn" by default) unless ground names a paint; hills: how high the land rises behind it (0 = flat); trees: false = none; clear: [x, z, radius] of places without trees, where
 * people act; raze: [x0, z0, x1, z1] of places without houses and fences (take whole houses: what lies half inside is cut); bare(x, z): no blade grows there (a yard or a plot of your own).
 * Needs loadPlants (toonFilm does it) */
export const city = (name: string, o: { size?: number; ground?: string; grass?: GrassName; /** more or fewer blades (1), and how far they stand (30 m) */ thick?: number; reach?: number; flowers?: number; color?: string; hills?: number; trees?: boolean; /** the trees that stand there, near and far (oak and maple by default) */ kinds?: [PlantName[], PlantName[]]; clear?: [number, number, number][]; raze?: [number, number, number, number][]; bare?: (x: number, z: number) => boolean; px?: number; line?: number } = {}) => {
  const t = towns.get(name);
  if (!t) throw new Error(`loadCity(url, "${name}") has not run`);
  const { plan } = t, S = o.size ?? 0.7, g = new THREE.Group(), main = plan.streets[0];
  const base = o.raze ? razed(t.g, o.raze.map((q) => q.map((v) => v / S) as [number, number, number, number])) : t.g, houses = base.clone(true), rise = hills({ flat: plan.far * 0.95, rise: 160, h: o.hills ?? 26, freq: 0.006 });
  inkAll(houses, { px: o.px ?? 2.4, line: o.line ?? 1.3, angle: 30 });
  const height = (x: number, z: number) => plan.ground - 0.02 + rise(x, z), size = plan.far * 4, c0 = o.clear?.[0], at: [number, number] = c0 ? [c0[0] / S, c0[1] / S] : [0, 0], r = o.reach ? o.reach / S : 30, roads = built(base, at, r, plan.ground + 0.35);
  const ground = o.ground ? land({ paint: o.ground, color: o.color, size, height }) : lawn({ preset: o.grass, thick: o.thick, flowers: o.flowers, size, height, at, r, bare: (x, z) => roads(x, z) || !!o.bare?.(x * S, z * S) });
  const wood = plan.trees.filter((q) => !o.clear?.some((c) => Math.hypot(q[0] * S - c[0], q[1] * S - c[1]) < c[2])), near = wood.filter((q) => Math.hypot(q[0], q[1]) < 45), far = wood.filter((q) => !near.includes(q)), foot = (l: Plan["trees"]) => (i: number, r: () => number) => ({ p: [l[i][0], plan.ground, l[i][1]] as V3, h: l[i][2], k: 0.3 + 0.4 * r() });
  g.add(houses, ground);
  if (o.trees !== false) g.add(plants(o.kinds?.[0] ?? ["oak", "maple"], near.length, 5, foot(near)), plants(o.kinds?.[1] ?? ["oak_far", "maple_far"], far.length, 6, foot(far)));
  if (plan.bushes) { const L = plan.bushes.filter((q) => !o.clear?.some((c) => Math.hypot(q[0] * S - c[0], q[1] * S - c[1]) < c[2] - 3)); g.add(plants(["hazel_far", "hawthorn_far"], L.length, 8, foot(L))); }
  g.scale.setScalar(S);
  const out = new THREE.Group().add(g), m = (v: number) => +(v * S).toFixed(3);
  // metres along the main street, 0 where it comes nearest the origin
  const L = [0];
  main.pts.slice(1).forEach((p, i) => L.push(L[i] + Math.hypot(p[0] - main.pts[i][0], p[1] - main.pts[i][1])));
  const on = (s: number): [number, number, number, number] => { // x, z and direction
    let i = L.findIndex((l) => l >= s);
    i = i < 0 ? L.length - 1 : Math.max(1, i);
    const [a, b] = [main.pts[i - 1], main.pts[i]], d = L[i] - L[i - 1] || 1, k = (s - L[i - 1]) / d;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  let zero = 0;
  for (let s = 0; s < L[L.length - 1]; s += 0.5) if (Math.hypot(...(on(s).slice(0, 2) as [number, number])) < Math.hypot(...(on(zero).slice(0, 2) as [number, number]))) zero = s;
  const street = (metres: number, right = 0): { p: V3; turn: number } => {
    const [x, z, dx, dz] = on(zero + metres / S), off = right / S, side = Math.abs(off) - main.width / 2, y = side < 0 ? 0 : side < main.sidewalk ? 0.15 : plan.ground;
    return { p: [(x - dz * off) * S, y * S, (z + dx * off) * S], turn: Math.atan2(dx, dz) };
  };
  let all: ReturnType<typeof built> | undefined;
  return Object.assign(out, {
    /** a road, a fence or a house (its roof counts) lies at x, z: plant nothing there. Within r of clear[0] */ taken: (x: number, z: number) => (all ??= built(base, at, r, 1e9))(x / S, z / S),
    street, width: m(main.width), sidewalk: m(main.sidewalk), walk: m(0.15), ground: m(plan.ground), near: m(plan.near),
    /** countryside: the kitchen gardens behind the houses, bare grass until a film plants them: x, z, rotation.y, width, depth */ yards: (plan.yards ?? []).map(([x, z, a, w, d]) => [m(x), m(z), a, m(w), m(d)] as const),
    /** x, z of every front door and the way it faces */ doors: plan.doors.map(([x, z, nx, nz]) => [m(x), m(z), nx, nz] as const),
  });
};
