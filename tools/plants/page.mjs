// Runs in the browser (bundled by build.mjs): grows a plant with ProcThreeTree and strips it to what the toon look needs: the wood, the leaf cards, and
// the leaf picture as three grey tones with a clean cut-out edge (the colour comes from the set).
import * as THREE from "three";
import { createTree, createMeshLOD } from "threejs-tree-gen";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptSimplifier } from "meshoptimizer/simplifier";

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
/** a field crop (Potato …) grown with its real leaves and flowers, made light: "leaves" in three flat tones (one per face, by how it lies to the light) and "flowers" in their own colours */
const crop = async (p, g) => {
  await MeshoptSimplifier.ready;
  const tree = createTree({ species: p.species, seed: p.seed, height: p.height, detail: "closeup" }), src = tree.children.find((m) => m.geometry.attributes.position.count).geometry, P = src.attributes.position.array, C = src.attributes.color.array, all = [...src.index.array];
  const isFlower = (i) => C[3 * i] > 0.24 && C[3 * i] > 0.9 * C[3 * i + 1], parts = { leaves: [], flowers: [] };
  for (let i = 0; i < all.length; i += 3) parts[all.slice(i, i + 3).some(isFlower) ? "flowers" : "leaves"].push(all[i], all[i + 1], all[i + 2]);
  const tones = document.createElement("canvas"); tones.width = 3; tones.height = 1;
  [170, 222, 255].forEach((v, i) => { const x = tones.getContext("2d"); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 1); });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize();
  for (const [name, idx] of Object.entries(parts)) {
    const [few] = MeshoptSimplifier.simplify(new Uint32Array(idx), new Float32Array(P), 3, 3 * p.tris[name], 1);
    const geo = new THREE.BufferGeometry(), pos = [], uv = [], col = [];
    for (let i = 0; i < few.length; i += 3) {
      const k = [few[i], few[i + 1], few[i + 2]]; [a, b, c].forEach((v, j) => v.fromArray(P, 3 * k[j]));
      const l = Math.abs(n.copy(b).sub(a).cross(c.clone().sub(a)).normalize().dot(sun)), tone = l < 0.42 ? 0 : l < 0.74 ? 1 : 2;
      for (const v of [a, b, c]) pos.push(...v.toArray()), uv.push((tone + 0.5) / 3, 0.5);
      for (const q of k) col.push(...[0, 1, 2].map((h) => Math.min(1, C[3 * q + h] ** 0.62))); // brighter: the look paints in display colours
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); if (name === "flowers") geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const mat = new THREE.MeshBasicMaterial(); if (name === "leaves") { mat.map = new THREE.CanvasTexture(tones); mat.map.minFilter = mat.map.magFilter = THREE.NearestFilter; mat.map.generateMipmaps = false; mat.alphaTest = 0.5; }
    const me = new THREE.Mesh(geo, mat); me.name = name; g.add(me);
  }
  return g.children.reduce((t, m) => t + m.geometry.attributes.position.count / 3, 0);
};
const glb = async (g) => { const b = new Uint8Array(await new GLTFExporter().parseAsync(g, { binary: true })); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
window.buildPlants = async (list) => {
  const out = [];
  for (const p of list) {
    if (p.tris) { const g = new THREE.Group(), tris = await crop(p, g); out.push({ name: p.name, tris, kids: g.children.length, b64: await glb(g) }); continue; }
    const tree = createTree({ species: p.species, seed: p.seed, height: p.height, detail: "balanced", ...p.opts }), lod = createMeshLOD(tree, p.lod), g = new THREE.Group();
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
    out.push({ name: p.name, tris: Math.round(tris), kids: lod.children.length, b64: await glb(g) });
    tree.dispose?.();
  }
  return out;
};
