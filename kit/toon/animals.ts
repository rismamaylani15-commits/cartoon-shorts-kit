// KIT · PAINTED ANIMALS, only when asked for: the default is kit/toon/real_animals.ts. They come from procedural-animals (npm run animals: tools/animals/bake_toon.mjs → public/animals), painted
// and inked like the rest of the world.
//   await loadAnimals(url, ["dog_walk"]);  const a = animal("dog_walk");  g.add(a);  a.at(frame);  a.position.x = x0 + a.speed * a.scale.x * frame;
// It looks along its own +X; put it, turn it, scale it as a Group. *_walk and *_idle repeat on the spot; the other clips (ular) travel by themselves.
import * as THREE from "three";
import { toon, type Coat } from "./look";
import { inkAll } from "./ink";

interface Index { n: number; frames: number; index: number; scale: number; /** a clip that repeats on the spot, one stored frame for `every` frames of film, and how many metres a frame it walks */ loop?: boolean; every?: number; speed?: number; eyes: [number, number, number, number][][] }
interface Baked extends Index { skin: Int16Array; idx: Uint16Array; tint: Uint8Array }
const herd = new Map<string, Baked>();
/** only: the clips a film uses; left out = all of them */
export const loadAnimals = async (url: (p: string) => string, only?: string[]) => {
  const res = await fetch(url("animals/index.json"));
  if (!res.ok) throw new Error("public/animals is missing: npm run animals");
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
