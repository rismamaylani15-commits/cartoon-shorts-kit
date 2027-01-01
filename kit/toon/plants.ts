// KIT · TOON PLANTS: trees and bushes grown with ProcThreeTree (tools/plants → public/plants/*.glb) in the look of the reference: painted bark, real leaf
// shapes in three flat tones, the whole crown lit as one round mass, dark inside and light at the top.
//   g.add(plant("palm", { at: [x, 0, z], h: 6, turn: 1 }));
//   g.add(plants(["oak", "maple"], 200, seed, (i, r) => ({ p: [x, y, z], h: 9, k: 0.5 })));      many at once (instanced); k = 0 dark, 1 light green
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { rgb, toon, type V3 } from "./look";
import { paint, rng } from "./tex";

type Kind = "palm" | "fig" | "mango" | "banana" | "oak" | "maple" | "hawthorn" | "apple" | "hazel" | "spruce" | "sugarcane" | "gum" | "potato" | "beringin" | "bibit" | "rice" | "acacia";
/** the light copies (_far, about 1000 triangles) fill hills and hedges */
export type PlantName = Kind | `${Kind}_far` | "fern" | "monstera" | "bamboo";
type Plant = { wood?: THREE.BufferGeometry; leaves: THREE.BufferGeometry; /** in their own colours (the crops) */ flowers?: THREE.BufferGeometry; h: number; woodM: THREE.Material; leafM: THREE.Material; flowerM: THREE.Material };
const all = new Map<string, Plant>();
/** the crown is shaded as one round mass: every leaf takes the direction from the middle of the crown, and is darker the deeper it lies */
const crown = (g: THREE.BufferGeometry) => {
  g.computeBoundingBox();
  const b = g.boundingBox!,
    c = b.getCenter(new THREE.Vector3()),
    s = b.getSize(new THREE.Vector3()).multiplyScalar(0.5),
    P = g.attributes.position,
    N = new Float32Array(P.count * 3),
    C = new Float32Array(P.count * 3),
    p = new THREE.Vector3();
  c.y -= s.y * 0.35;
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i).sub(c);
    const deep = Math.min(1, Math.hypot(p.x / s.x, p.y / (1.35 * s.y), p.z / s.z)),
      k = 0.58 + 0.38 * deep * deep + 0.2 * Math.max(0, p.y / (1.35 * s.y));
    p.divide(s)
      .normalize()
      .toArray(N, i * 3);
    C.fill(k, i * 3, i * 3 + 3);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
};
/** loads every plant of public/plants. toonFilm does it in init, after loadPaints */
export const loadPlants = async (url: (p: string) => string) => {
  if (all.size) return;
  const res = await fetch(url("plants/index.json"));
  if (!res.ok) throw new Error("public/plants is missing: npm run plants");
  const ld = new GLTFLoader();
  await Promise.all(
    ((await res.json()) as string[]).map(async (n) => {
      const g = (await ld.loadAsync(url(`plants/${n}.glb`))).scene,
        of = (k: string) => g.getObjectByName(k) as THREE.Mesh | undefined,
        leaf = of("leaves")!,
        map = (leaf.material as THREE.MeshBasicMaterial).map!,
        bark = paint(n.startsWith("palm") || n.startsWith("banana") ? "palm_bark" : "bark");
      map.colorSpace = THREE.NoColorSpace; // the look works in display colours
      map.anisotropy = 4;
      crown(leaf.geometry);
      all.set(n, {
        wood: of("wood")?.geometry,
        leaves: leaf.geometry,
        flowers: of("flowers")?.geometry,
        h: new THREE.Box3().setFromObject(g).max.y,
        woodM: toon({ map: bark.map, relief: 1.6 }),
        flowerM: toon({ color: "#ffffff", shade: "#c9b2e0", side: THREE.DoubleSide, vertexColors: true }),
        leafM: Object.assign(toon({ leaf: true, map, shade: "#6fa392", side: THREE.DoubleSide, vertexColors: true }), { map, alphaTest: 0.5 }), // map, alphaTest: the shadow has the shape of the leaves
      });
    }),
  );
};
/** many plants in one go. place(i, r) = foot, height (m), tone k (0 dark, 1 light), lean. Kinds take turns */
export const plants = (
  kinds: PlantName[],
  n: number,
  seed: number,
  place: (i: number, r: () => number) => { p: V3; h: number; k?: number; turn?: number; lean?: number },
  o: { dark?: string; light?: string; wood?: boolean; /** false = bare branches (a dead or burnt tree) */ leaves?: boolean; /** the colour laid over its bark, e.g. "#4a3a36" for a tree after a fire */ bark?: string; /** false = not in bloom */ flowers?: boolean; /** the patches it is drawn in (m); 0 = all in one mesh, for a film that moves them itself */ cell?: number } = {},
) => {
  const g = new THREE.Group(),
    r = rng(seed),
    dark = rgb(o.dark ?? "#2f7f4c"),
    light = rgb(o.light ?? "#9fe05c"),
    q = new THREE.Object3D(),
    c = new THREE.Color(),
    bark = o.bark ? rgb(o.bark) : null;
  kinds.forEach((kind, j) => {
    const t = all.get(kind);
    if (!t) throw new Error(all.size ? `no plant "${kind}" in public/plants` : "loadPlants() has not run");
    const m = Math.ceil((n - j) / kinds.length);
    if (m < 1) return;
    // one mesh per patch of ground, so that what the lens (or the sun's shadow) does not see is not drawn
    const cell = o.cell ?? (m > 40 ? 14 : 0), patches = new Map<string, { at: THREE.Matrix4; tone: THREE.Vector3 }[]>();
    for (let i = 0; i < m; i++) {
      const v = place(i * kinds.length + j, r);
      q.position.set(...v.p);
      q.rotation.set(0, v.turn ?? r() * 6.283, v.lean ?? 0);
      q.scale.setScalar(v.h / t.h);
      q.updateMatrix();
      const key = cell ? `${Math.floor(v.p[0] / cell)},${Math.floor(v.p[2] / cell)}` : "all", list = patches.get(key) ?? [];
      patches.set(key, list);
      list.push({ at: q.matrix.clone(), tone: dark.clone().lerp(light, Math.min(1, Math.max(0, (v.k ?? 0.5) + (r() - 0.5) * 0.3))) });
    }
    for (const list of patches.values()) {
      const L = o.leaves === false ? null : new THREE.InstancedMesh(t.leaves, t.leafM, list.length),
        W = o.wood === false || !t.wood ? null : new THREE.InstancedMesh(t.wood, t.woodM, list.length),
        F = o.leaves === false || o.flowers === false || !t.flowers ? null : new THREE.InstancedMesh(t.flowers, t.flowerM, list.length);
      list.forEach(({ at, tone }, i) => { L?.setMatrixAt(i, at); W?.setMatrixAt(i, at); F?.setMatrixAt(i, at); L?.setColorAt(i, c.setRGB(tone.x, tone.y, tone.z)); if (bark) W?.setColorAt(i, c.setRGB(bark.x, bark.y, bark.z)); });
      for (const me of [L, W, F]) {
        if (!me) continue;
        me.castShadow = true;
        me.receiveShadow = me === W;
        me.frustumCulled = cell > 0;
        me.userData.noInk = me.userData.noAO = true;
        g.add(me);
      }
    }
  });
  return g;
};
export const plant = (kind: PlantName, o: { at: V3; h: number; k?: number; turn?: number; lean?: number; seed?: number }) =>
  plants([kind], 1, o.seed ?? 1, () => ({ p: o.at, ...o }));
/** a leafy mass: bushes grown into each other over a shape given by place(i, r) → middle and radius of each (crowns of a rock, a hedge, a hill) */
export const leaves = (
  n: number,
  seed: number,
  place: (i: number, r: () => number) => { p: V3; s: number; k?: number },
  tone: { dark?: string; light?: string } = {},
) =>
  plants(
    ["hazel_far"],
    n,
    seed,
    (i, r) => {
      const q = place(i, r);
      return { p: [q.p[0], q.p[1] - q.s, q.p[2]], h: 2 * q.s, k: q.k };
    },
    { ...tone, wood: false },
  );
