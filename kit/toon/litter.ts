// KIT · LITTER: what lies about on a used pavement: scraps of coloured paper, tufts of grass in the joints, dried paint, puddles. Flat things, one draw call for each colour.
import * as THREE from "three";
import { toon } from "./look";
import { rng } from "./tex";

/** x0, x1, z0, z1 in metres; y = the ground; per = scraps for every square metre */
export const litter = (x0: number, x1: number, z0: number, z1: number, y = 0.02, o: { per?: number; seed?: number; paint?: string } = {}) => {
  const g = new THREE.Group(), r = rng(o.seed ?? 7), area = (x1 - x0) * (z1 - z0), n = Math.round(area * (o.per ?? 0.5)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const many = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number, put: (i: number) => [number, number, number, number, number]) => { const I = new THREE.InstancedMesh(geo, mat, count); for (let i = 0; i < count; i++) { const [x, z, a, s, h] = put(i); I.setMatrixAt(i, m.compose(new THREE.Vector3(x, h, z), q.setFromEuler(e.set(0, a, 0)), new THREE.Vector3(s, s, s))); } I.receiveShadow = true; I.castShadow = false; I.userData.noInk = true; I.frustumCulled = false; g.add(I); }, any = (): [number, number] => [x0 + (x1 - x0) * r(), z0 + (z1 - z0) * r()];
  /** a flat patch with a soft lumpy edge */
  const blot = (seed: number, w = 1) => { const s = new THREE.Shape(), k = rng(seed), a = [k(), k(), k()].map((v) => 6.28 * v); for (let i = 0; i <= 40; i++) { const t = (i / 40) * 2 * Math.PI, R = 1 + 0.2 * Math.sin(2 * t + a[0]) + 0.13 * Math.sin(3 * t + a[1]) + 0.08 * Math.sin(5 * t + a[2]); s.lineTo(R * w * Math.cos(t), R * Math.sin(t)); } return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2); };
  ["#e8b93a", "#d9503c", "#3f86c4", "#f3ead2", "#5fa653"].forEach((color) => many(new THREE.PlaneGeometry(0.05, 0.03).rotateX(-Math.PI / 2), toon({ color }), Math.ceil(n / 5), () => [...any(), 6.28 * r(), 0.7 + 0.9 * r(), y + 0.006] as [number, number, number, number, number]));
  const blade = new THREE.BufferGeometry(), P: number[] = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 0.07 + 0.05 * ((i * 7) % 5) / 5, c = Math.cos(a), s = Math.sin(a); P.push(-0.008 * s, 0, 0.008 * c, 0.008 * s, 0, -0.008 * c, 0.05 * c, l, 0.05 * s); } blade.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); blade.computeVertexNormals();
  many(blade, toon({ color: "#6f9a45", side: THREE.DoubleSide }), Math.ceil(n / 3), () => [...any(), 6.28 * r(), 0.7 + 0.8 * r(), y]);
  [0, 1, 2].forEach((k) => many(blot(k + 3), toon({ color: o.paint ?? "#b8402f" }), Math.ceil(area / 90), () => [...any(), 6.28 * r(), 0.03 + 0.09 * r() ** 2, y + 0.003]));
  [0, 1].forEach((k) => many(blot(k + 11, 1.7), toon({ color: "#7f93a6", spec: 0.9 }), Math.ceil(area / 130), () => [...any(), 0.4 * r(), 0.16 + 0.3 * r(), y + 0.004]));
  return g;
};
