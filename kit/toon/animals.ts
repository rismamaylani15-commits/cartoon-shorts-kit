// KIT · PAINTED ANIMALS, only when asked for: the default is kit/toon/real_animals.ts. They come from procedural-animals (npm run animals: tools/animals/bake_toon.mjs → public/animals), painted
// and inked like the rest of the world.
//   await loadAnimals(url, ["dog_walk"]);  const a = animal("dog_walk");  g.add(a);  a.at(frame);  a.position.x = x0 + a.speed * a.scale.x * frame;
// It looks along its own +X; put it, turn it, scale it as a Group. *_walk and *_idle repeat on the spot; the other clips (ular) travel by themselves.
import * as THREE from "three";
import { toon, type Coat } from "./look";
import { inkAll } from "./ink";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

interface Index { n: number; frames: number; index: number; scale: number; /** a clip that repeats on the spot, one stored frame for `every` frames of film, and how many metres a frame it walks */ loop?: boolean; every?: number; speed?: number; eyes: [number, number, number, number][][] }
interface Baked extends Index { skin: Int16Array; idx: Uint16Array; tint: Uint8Array }
const herd = new Map<string, Baked>();
/** only: the clips a film uses; left out = all of them */
export const loadAnimals = async (url: (p: string) => string, only?: string[]) => {
  const res = await fetch(url("animals/index.json"));
  if (!res.ok) throw new Error("public/animals is missing: npm run animals");
  await MeshoptSimplifier.ready;
  await Promise.all(
    Object.entries((await res.json()) as Record<string, Index>).filter(([n]) => !herd.has(n) && (!only || only.includes(n))).map(async ([name, b]) => {
      const bin = await fetch(url(`animals/${name}.bin`));
      if (!bin.ok) throw new Error(`public/animals/${name}.bin is missing: npm run animals`);
      const buf = await bin.arrayBuffer(), a = b.n * 6 * b.frames;
      herd.set(name, { ...b, skin: new Int16Array(buf, 0, a / 2), idx: new Uint16Array(buf, a, b.index), tint: new Uint8Array(buf, a + b.index * 2, b.n * 3) });
    }),
  );
};
/** px: its outline; coat: the Material Maker coat of its skin; eye: how much bigger its eyes are than in nature */
export const animal = (name: string, o: { px?: number; coat?: Coat; eye?: number } = {}) => {
  const b = herd.get(name);
  if (!b) throw new Error(herd.size ? `no animal "${name}" in public/animals, it has: ${[...herd.keys()].join(", ")}` : "loadAnimals() has not run");
  const g = new THREE.Group(), body = new THREE.Group(), geo = new THREE.BufferGeometry(), P = new Float32Array(b.n * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(b.tint, (v) => v / 255), 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(b.n * 2), 2));
  geo.setIndex(new THREE.BufferAttribute(b.idx, 1));
  const eyes = b.eyes[0].map(([, , , r]) => new THREE.Mesh(new THREE.SphereGeometry(r * (o.eye ?? 1), 16, 12), toon({ color: "#1c1214", spec: 1 })));
  const at = (f: number) => {
    const s = f / (b.every ?? 1), k = b.loop ? ((s % b.frames) + b.frames) % b.frames : Math.min(b.frames - 1.001, Math.max(0, s)), i = Math.min(b.frames - 1, Math.floor(k)), u = k - i,
      j1 = (i + 1) % b.frames, A = i * P.length, B = j1 * P.length;
    for (let j = 0; j < P.length; j++) P[j] = (b.skin[A + j] * (1 - u) + b.skin[B + j] * u) / b.scale;
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    eyes.forEach((e, q) => { const x = b.eyes[i][q], y = b.eyes[j1][q]; e.position.set(x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u, x[2] + (y[2] - x[2]) * u); });
  };
  at(0);
  const skin = new THREE.Mesh(geo, toon({ vertexColors: true, coat: o.coat }));
  skin.castShadow = true;
  inkAll(body.add(skin), { px: o.px ?? 3, edges: false });
  body.traverse((m) => void (m.frustumCulled = false));
  g.add(body, ...eyes);
  return Object.assign(g, { at, frames: b.frames * (b.every ?? 1), speed: b.speed ?? 0 });
};

/** where one of a swarm is: its clip, the frame of it, its place, the way it looks (rad about y, 0 = +X), its size; null = not there */
export type Member = { clip: string; f: number; p: [number, number, number]; ry?: number; tip?: number; s?: number } | null;
/** hundreds or thousands of one animal, each at its own frame: one instanced mesh per stored frame, and every member stands in the mesh of the frame it is at. keep = the share of the triangles
 *  that stay (0.06 for a far swarm); eye = the size of its eyes; tint = (i) → colour factor.   const s = swarm(["toad_hop", "toad_idle"], 800, { keep: 0.1 }); g.add(s); s.at((i) => ({ clip: "toad_hop", f: frame + 7 * i, p, ry })); */
export const swarm = (clips: string[], n: number, o: { keep?: number; px?: number; eye?: number; ink?: boolean; /** r, g, b factors of its painted colours */ gain?: [number, number, number] } = {}) => {
  const g = new THREE.Group(), gain = o.gain ?? [1, 1, 1], skin = toon({ vertexColors: true }), M: Record<string, { b: Baked; meshes: THREE.InstancedMesh[] }> = {};
  for (const name of clips) {
    const b = herd.get(name);
    if (!b) throw new Error(herd.size ? `no animal "${name}" in public/animals, it has: ${[...herd.keys()].join(", ")}` : "loadAnimals() has not run");
    const place = (k: number) => { const P = new Float32Array(b.n * 3); for (let j = 0; j < P.length; j++) P[j] = b.skin[k * P.length + j] / b.scale; return P; }, full = Uint32Array.from(b.idx),
      idx = (o.keep ?? 1) < 1 ? MeshoptSimplifier.simplify(full, place(0), 3, Math.max(60, Math.floor((full.length * o.keep!) / 3)) * 3, 1, [])[0] : full;
    const meshes = Array.from({ length: b.frames }, (_, k) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(place(k), 3)); geo.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(b.tint, (v, i) => Math.min(1, (v / 255) * gain[i % 3])), 3)); geo.setIndex(new THREE.BufferAttribute(full, 1)); geo.computeVertexNormals(); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      const mid = b.eyes[k].reduce((s, e) => s + e[2] / b.eyes[k].length, 0), balls = b.eyes[k].map(([x, y, z, r]) => { const e = new THREE.SphereGeometry(r * (o.eye ?? 1.05), 10, 8), N = e.attributes.normal, C = new Float32Array(N.count * 3), side = Math.sign(z - mid); for (let i = 0; i < N.count; i++) C.set(N.getZ(i) * side + 0.35 * N.getX(i) > 0.8 ? [0.07, 0.05, 0.05] : [0.82, 0.62, 0.22], i * 3); e.setAttribute("color", new THREE.BufferAttribute(C, 3)); e.deleteAttribute("uv"); return e.translate(x, y, z); });
      const all = mergeGeometries([geo, ...balls]); all.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(all.attributes.position.count * 2), 2));
      const m = new THREE.InstancedMesh(all, skin, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (o.ink !== false) inkAll(m, { px: o.px ?? 2, edges: false }); g.add(m); return m;
    });
    M[name] = { b, meshes };
  }
  const q = new THREE.Object3D(); q.rotation.order = "YZX";
  return Object.assign(g, {
    speed: (clip: string) => M[clip].b.speed ?? 0,
    /** the point between its eyes in its own space (before size and turn): for a hat */
    brow: (clip: string, f: number): [number, number, number] => { const { b } = M[clip], k = Math.floor(f / (b.every ?? 1)), e = b.eyes[((k % b.frames) + b.frames) % b.frames]; return [0, 1, 2].map((c) => e.reduce((s, q) => s + q[c] / e.length, 0)) as [number, number, number]; },
    at: (who: (i: number) => Member) => {
      for (const c of Object.values(M)) for (const m of c.meshes) m.count = 0;
      for (let i = 0; i < n; i++) {
        const w = who(i); if (!w) continue;
        const { b, meshes } = M[w.clip], k = Math.floor(w.f / (b.every ?? 1)), m = meshes[b.loop ? ((k % b.frames) + b.frames) % b.frames : Math.min(b.frames - 1, Math.max(0, k))];
        q.position.set(...w.p); q.rotation.set(0, w.ry ?? 0, w.tip ?? 0); q.scale.setScalar(w.s ?? 1); q.updateMatrix(); m.setMatrixAt(m.count++, q.matrix);
      }
      for (const c of Object.values(M)) for (const m of c.meshes) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
    },
  });
};
