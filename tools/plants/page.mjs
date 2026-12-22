// Runs in the browser (bundled by build.mjs): grows a plant with ProcThreeTree and strips it to what the toon look needs: the wood, the leaf cards, and
// the leaf picture as three grey tones with a clean cut-out edge (the colour comes from the set).
import * as THREE from "three";
import { createTree, createMeshLOD } from "threejs-tree-gen";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

const picture = (src) => {
  const W = src.width, H = src.height, a = document.createElement("canvas"), x = a.getContext("2d", { willReadFrequently: true });
  a.width = W; a.height = H;
  if (src.data) x.putImageData(new ImageData(new Uint8ClampedArray(src.data), W, H), 0, 0); else x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, W, H), p = d.data, L = [];
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 127) L.push(0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]);
  L.sort((m, n) => m - n);
  const q = (k) => L[Math.floor(L.length * k)], lo = q(0.3), hi = q(0.8);
  for (let i = 0; i < p.length; i += 4) {
    const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], v = l < lo ? 200 : l > hi ? 255 : 230;
    p[i] = p[i + 1] = p[i + 2] = v;
  }
  x.putImageData(d, 0, 0);
  const S = 512, c = document.createElement("canvas"); c.width = S; c.height = Math.round((S * H) / W);
  c.getContext("2d").drawImage(a, 0, 0, c.width, c.height);
  return c;
};
window.buildPlants = async (list) => {
  const out = [];
  for (const p of list) {
    const tree = createTree({ species: p.species, seed: p.seed, height: p.height, detail: "balanced" }), lod = createMeshLOD(tree, p.lod), g = new THREE.Group();
    let tris = 0;
    lod.children.forEach((m, i) => {
      const s = m.geometry, b = new THREE.BufferGeometry(), src = [m.material].flat()[0], mat = new THREE.MeshBasicMaterial();
      if (!s.attributes.position?.count) return;
      for (const k of i ? ["position", "uv"] : ["position", "normal", "uv"]) if (s.attributes[k]) b.setAttribute(k, new THREE.Float32BufferAttribute(Array.from({ length: s.attributes[k].count * s.attributes[k].itemSize }, (_, j) => s.attributes[k].array[j]), s.attributes[k].itemSize));
      if (s.index) b.setIndex([...s.index.array].slice(0, Number.isFinite(s.drawRange.count) ? s.drawRange.count : undefined));
      if (i === 1 && src.map) { mat.map = new THREE.CanvasTexture(picture(src.map.image)); mat.map.flipY = src.map.flipY; mat.map.wrapS = src.map.wrapS; mat.map.wrapT = src.map.wrapT; mat.map.repeat.copy(src.map.repeat); mat.alphaTest = 0.5; }
      if (i === 1 && p.grow !== 1) { // fewer leaves, each bigger: the crown stays closed (a leaf is a card of 4 corners)
        const a = b.attributes.position.array;
        for (let q = 0; q < a.length; q += 12) for (let k = 0; k < 3; k++) { const m = (a[q + k] + a[q + 3 + k] + a[q + 6 + k] + a[q + 9 + k]) / 4; for (let v = 0; v < 12; v += 3) a[q + v + k] = m + (a[q + v + k] - m) * p.grow; }
      }
      const me = new THREE.Mesh(b, mat); me.name = i ? "leaves" : "wood"; g.add(me); tris += (s.index ? b.index.count : b.attributes.position.count) / 3;
    });
    const b = new Uint8Array(await new GLTFExporter().parseAsync(g, { binary: true })); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    out.push({ name: p.name, tris: Math.round(tris), kids: lod.children.length, b64: btoa(s) });
    tree.dispose?.();
  }
  return out;
};
