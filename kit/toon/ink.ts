// KIT · TOON INK. The thin dark line of the reference on every solid thing: the silhouette (kit/ink.ts, an inverted hull) and the hard
// edges inside it (box corners, rims), both with one constant width on screen, near and far (2.6 px on a 1080 × 1920 frame).
//   inkAll(group);     px = the outline, line = the edges inside it (default the same); once, after building; userData.noInk on an object keeps it (and its children) clean
import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { inkOutline, INK } from "../ink";
import { STYLE, look, rgb } from "./look";

const edgeCache = new WeakMap<THREE.BufferGeometry, LineSegmentsGeometry | null>();
const edgeMats: { m: LineMaterial; px: number }[] = [];
const size = new THREE.Vector2();
const edges = (g: THREE.BufferGeometry, angle: number) => {
  if (edgeCache.has(g)) return edgeCache.get(g)!;
  const e = new THREE.EdgesGeometry(g, angle),
    p = e.attributes.position;
  const l = p.count ? new LineSegmentsGeometry().setPositions(p.array as Float32Array) : null;
  edgeCache.set(g, l);
  return l;
};

export const inkAll = (root: THREE.Object3D, o: { px?: number; line?: number; angle?: number; edges?: boolean } = {}) => {
  if (STYLE.toy) return; // the model world has no drawn lines, only its people
  const px = o.px ?? 2.6,
    line = o.line ?? px,
    list: THREE.Mesh[] = [];
  const mat = new LineMaterial({
    color: 0x2a1812,
    linewidth: line,
    worldUnits: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  mat.toneMapped = false;
  edgeMats.push({ m: mat, px: line });
  const walk = (n: THREE.Object3D) => {
    if (n.userData.noInk || n.userData.isInk) return;
    if ((n as THREE.Mesh).isMesh) list.push(n as THREE.Mesh);
    n.children.forEach(walk);
  };
  walk(root);
  for (const me of list) {
    const mt = me.material as THREE.Material;
    if (!mt.userData?.toon || mt.transparent) continue;
    if (o.edges !== false && !(me as THREE.InstancedMesh).isInstancedMesh && !me.userData.noEdges) {
      const g = edges(me.geometry, o.angle ?? 38);
      if (g) {
        const l = new LineSegments2(g, mat);
        l.userData.isInk = true;
        l.frustumCulled = false;
        l.onBeforeRender = (r) => {
          r.getDrawingBufferSize(size);
          mat.resolution.copy(size);
          mat.linewidth = (line * size.y) / 1920;
        };
        me.add(l);
      }
    }
    // the hull skips shader materials: hand it the mesh through a plain stand-in
    const keep = me.material;
    (me as THREE.Mesh).material = new THREE.MeshLambertMaterial();
    inkOutline(me, { width: 1, min: px * 0.5, max: px * 0.5, filter: (m) => m === me });
    me.material = keep;
  }
};
/** the ink takes the colour of the hour (call it after setLook) */
export const inkHour = () => {
  const c = rgb(look.ink);
  INK.color.setRGB(c.x, c.y, c.z, THREE.SRGBColorSpace);
  edgeMats.forEach((e) => e.m.color.copy(INK.color));
};
