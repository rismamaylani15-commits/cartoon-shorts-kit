// KIT · ROOFS that show their cover: real rows of clay tiles (or straw) laid over the plain roof of a thing of Sculta. Each row lies on the one below it, so the eaves have steps, a light edge and a shadow; rolls of tiles close the hips.
//   g.add(cover([rect(3.3, 12.2), rect(5.06, 6.4), rect(11.2, 2, 0.12)]));      rings from the eaves up, each with the same number of corners
import * as THREE from "three";
import { COVERS } from "./city";
import { toon, type V3 } from "./look";

/** the corners of one ring of a roof, y m high: a rectangle (half its width, half its depth), or n corners on a circle */
export const rect = (y: number, x: number, z = x): V3[] => [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]];
export const round = (y: number, r: number, n: number, turn = 0): V3[] => Array.from({ length: n }, (_, i) => { const a = turn - (i / n) * 2 * Math.PI; return [r * Math.cos(a), y, r * Math.sin(a)]; });
/** how high one row is, how thick its edge (m), what one repeat of the paint covers */
const ROW = { tiles: [0.25, 0.05, 2], thatch: [0.65, 0.09, 2.6] } as const;
/** the slopes of a cover, row by row */
export const coverGeometry = (rings: V3[][], o: { kind?: keyof typeof ROW; /** 0.3 = the thing is drawn at 0.3 of its size: the tiles keep theirs */ scale?: number; /** m between the plain roof and the cover */ lift?: number } = {}) => {
  const [row0, thick0, size0] = ROW[o.kind ?? "tiles"], k = 1 / (o.scale ?? 1), row = row0 * k, thick = thick0 * k, size = size0 * k, lift = o.lift ?? 0.03, P: number[] = [], U: number[] = [], I: number[] = [], v = () => new THREE.Vector3(), n = v(), e = v(), up = v();
  for (let j = 0; j < rings.length - 1; j++) rings[j].forEach((_, c) => {
    const d = (c + 1) % rings[j].length, [p0, p1, q0, q1] = [rings[j][c], rings[j][d], rings[j + 1][c], rings[j + 1][d]].map((a) => v().fromArray(a)), pm = p0.clone().add(p1).multiplyScalar(0.5), qm = q0.clone().add(q1).multiplyScalar(0.5);
    e.copy(p1).sub(p0); up.copy(qm).sub(pm); const len = up.length(), rows = Math.max(1, Math.round(len / row)); if (e.length() < 1e-4 || len < 1e-4) return; n.copy(e).cross(up).normalize(); e.normalize();
    for (let i = 0; i < rows; i++) {
      const at = (s: number, a: THREE.Vector3, b: THREE.Vector3, h: number) => a.clone().lerp(b, s).addScaledVector(n, h), s0 = i / rows, s1 = (i + 1) / rows, L: [number, number, number][] = [[s0, lift - thick * 0.2, 0.02], [s0, lift + thick, 0.06], [s1, lift, 1]], b = P.length / 3; // the edge of the row, then its face up to the row above
      for (const [s, h, w] of L) for (const [a, z] of [[p0, q0], [p1, q1]]) { const p = at(s, a, z, h); P.push(p.x, p.y, p.z); U.push(p.clone().sub(pm).dot(e) / size, ((i + w) * row0 * k) / size); }
      for (const f of [0, 2]) I.push(b + f, b + f + 1, b + f + 3, b + f, b + f + 3, b + f + 2);
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const flat = g.toNonIndexed(); flat.computeVertexNormals(); return flat;
};
/** the cover of a roof with its rolls along the hips */
export const cover = (rings: V3[][], o: { kind?: keyof typeof ROW; color?: string; ridge?: string; scale?: number; lift?: number } = {}) => {
  const g = new THREE.Group(), kind = o.kind ?? "tiles", k = 1 / (o.scale ?? 1), color = o.color ?? (kind === "tiles" ? "#d0694a" : "#d8b06a"), skin = new THREE.Mesh(coverGeometry(rings, o), toon({ map: COVERS[kind]().map, color, side: THREE.DoubleSide })), roll = toon({ color: o.ridge ?? "#" + new THREE.Color().setStyle(color, THREE.LinearSRGBColorSpace).multiplyScalar(0.84).getHexString(THREE.LinearSRGBColorSpace) });
  skin.castShadow = skin.receiveShadow = true; skin.userData.noInk = true; g.add(skin); const r = (kind === "tiles" ? 0.1 : 0.16) * k, y = new THREE.Vector3(0, 1, 0);
  for (let j = 0; j < rings.length - 1; j++) rings[j].forEach((a, c) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...rings[j + 1][c]), l = p.distanceTo(q); if (l < 1e-3) return; const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), roll); m.position.copy(p).add(q).multiplyScalar(0.5); m.position.y += 0.4 * r; m.quaternion.setFromUnitVectors(y, q.sub(p).normalize()); m.castShadow = true; g.add(m); });
  return g;
};
