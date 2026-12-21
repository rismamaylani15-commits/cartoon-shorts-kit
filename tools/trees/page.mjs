// Runs in the browser (bundled by build.mjs): grows each plant with ProcThreeTree, keeps a light LOD, exports a binary GLB.
import { createTree, createMeshLOD, presets } from "threejs-tree-gen";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
window.buildPlants = async (plants) => {
  const out = [];
  for (const p of plants) {
    const species = Object.hasOwn(presets, p.species) ? p.species : p.fallback;
    if (!species || !Object.hasOwn(presets, species)) { out.push({ name: p.name, error: `no preset "${p.species}"` }); continue; }
    const tree = createTree({ species, seed: p.seed, height: p.height, detail: "balanced" }), model = createMeshLOD(tree, p.lod ?? 0.12);
    let tris = 0; model.traverse((o) => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
    // the textures come as raw pixel arrays; the exporter can only encode canvases and images, so copy each into a canvas
    const seen = new Map();
    model.traverse((o) => { if (!o.isMesh) return; for (const m of [o.material].flat()) for (const k of Object.keys(m)) { const t = m[k]; if (!t || !t.isTexture) continue;
      if (!seen.has(t)) { const img = t.image; let c = img;
        if (!(img instanceof HTMLCanvasElement || img instanceof HTMLImageElement || img instanceof ImageBitmap || img instanceof OffscreenCanvas)) {
          c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const d = img.data, px = new Uint8ClampedArray(img.width * img.height * 4), n = d.length / (img.width * img.height);
          for (let i = 0; i < img.width * img.height; i++) for (let j = 0; j < 4; j++) { const v = j < n ? d[i * n + j] : 255; px[i * 4 + j] = d instanceof Float32Array || d instanceof Uint16Array ? (d instanceof Float32Array ? v * 255 : v / 257) : v; }
          c.getContext("2d").putImageData(new ImageData(px, img.width, img.height), 0, 0); }
        const t2 = t.clone(); t2.image = c; t2.needsUpdate = true; seen.set(t, t2); }
      m[k] = seen.get(t); } });
    const glb = await new GLTFExporter().parseAsync(model, { binary: true, maxTextureSize: 1024 });
    const b = new Uint8Array(glb); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
    out.push({ name: p.name, species, tris: Math.round(tris), b64: btoa(s) });
    model.dispose?.(); tree.dispose?.();
  }
  return out;
};
