// Norton · THE WORLD: lights + sea + the waterfront street (A, C) + the wharf (B) + moored ships + the bridge far out (D). Metres.
//   const W = mountWorld(scene, gl);  await W.load();             (inside delayRender: skies and textures)
//   every frame:  W.update(F, cam, { a: "afternoon" });  W.siteLight(W.chars, e);   W.chars: the characters (in D) at street level
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { buildShip, SLOOP, type ShipOpts } from "./ship";
import { buildStreet } from "./street";
import { buildWharf } from "./wharf";
import { buildBridge } from "./bridge";
import { D_SCALE, SHIPS_AT, STREET_Y } from "./layout";
import { noise, paintPixels } from "../../kit/noise";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { PLANTS } from "./layout";

export type HourMix = { a: Hour; b?: Hour; k?: number };
export type World = ReturnType<typeof mountWorld>;

/** merchant ships: the example's sloop, repainted, no pirate flag */
const MERCHANT: ShipOpts = { ...SLOOP, hull: { tint: "#5a4636" }, stripes: [{ y0: 1.68, y1: 1.86, color: "#e8dcc0" }, { y0: -0.05, y1: 0.32, color: "#2e3a44" }],
  bulwarkIn: "#8a6a4a", sail: "#f4ead2", flag: false };

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L: Lights = mountLights(scene, gl), sea = new Sea(root);
  const street = buildStreet(), wharf = buildWharf(), bridge = buildBridge();
  root.add(street.g, wharf.g, bridge); bridge.visible = false;
  const bridgeMats = new Set<THREE.Material>(); bridge.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) bridgeMats.add(m); });
  const ships = SHIPS_AT.map((s) => { const sh = buildShip(MERCHANT); sh.sides.forEach((m) => { m.castShadow = false; }); root.add(sh.g); return { ...s, sh }; });
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  // clouds: big soft billboards cut from fractal noise (FastNoiseLite), high over the hills and over the bay; they drift slowly
  const cloudTex = (seed: number) => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const n = noise({ seed, freq: 0.012, octaves: 5, warp: 25 });
    paintPixels(c, (x, y) => { const ex = Math.min(1, Math.min(x, 512 - x) / 120) * Math.min(1, Math.min(y, 256 - y) / 70), d = Math.max(0, n(x, y) * 1.4 + 0.35) * ex, a = Math.min(1, d * 1.6);
      const shade = 236 + 19 * Math.min(1, (256 - y) / 256 + 0.2 * n(x + 50, y));   // a little darker underneath
      return [shade, shade, Math.min(255, shade + 6), Math.round(255 * a * a)]; });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const clouds = [[-300, 190, -900, 520], [250, 230, -1000, 620], [-500, 210, 1300, 700], [300, 260, 1400, 800], [900, 200, 1100, 520]].map(([x, y, z, w], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.45), new THREE.MeshBasicMaterial({ map: cloudTex(60 + i), transparent: true, depthWrite: false, fog: false }));
    m.position.set(x, y, z); m.lookAt(0, y, 0); m.renderOrder = -1; root.add(m); return { m, x }; });
  // flags flutter: each vertex rolls on a noise wave that runs along the cloth, more at the free end (the pole edge stays still)
  const flagWind = noise({ seed: 77, freq: 0.9, octaves: 2 }), flagRest = street.flags.map((f) => Float32Array.from(f.geometry.attributes.position.array as Float32Array));
  inkOutline(street.g, { width: 0.025, min: 4, max: 30 }); inkOutline(wharf.g, { width: 0.025, min: 4, max: 30 }); ships.forEach((s) => inkOutline(s.sh.g, { width: 0.02, min: 4, max: 30 }));
  scene.add(root);
  // the characters' group: at street level, 1 unit = 1 D
  const chars = new THREE.Group(); chars.position.set(0, STREET_Y, 0); chars.scale.setScalar(D_SCALE); root.add(chars);
  const nightOf = (h: HourMix) => (h.a === "night" ? 1 - (h.k ?? 0) : 0) + (h.b === "night" ? (h.k ?? 0) : 0);

  /** props of the shot (newspaper, bank note, decree, coffin…): world-space objects, replaced every frame */
  const props = new THREE.Group(); root.add(props);
  return { root, L, sea, street, wharf, bridge, ships, chars, props,
    /** the bridge: 0 = not built, 0-1 = a ghostly plan over the water (row 16), 1 = built (row 25) */
    setBridge: (k: number) => { bridge.visible = k > 0; for (const m of bridgeMats) { m.transparent = k < 1; m.opacity = k; m.depthWrite = k >= 1; } },
    /** move a ship (a ship sailing in) */
    setShip: (i: number, x: number, z: number, ry: number) => { Object.assign(ships[i], { x, z, ry }); },
    load: async () => {
      await L.load(skyUrls(staticFile)); await texturesReady();
      // trees and shrubs: one GLB per kind (ProcThreeTree, tools/trees), shared geometry, a different turn per plant; on the hill slope or the street
      const kinds = [...new Set(PLANTS.map((p) => p[0]))], loader = new GLTFLoader(), proto = new Map<string, THREE.Object3D>();
      await Promise.all(kinds.map(async (k) => { try { proto.set(k, (await loader.loadAsync(staticFile(`trees/${k}.glb`))).scene); } catch (e) { console.warn(`public/trees/${k}.glb missing (node tools/trees/build.mjs)`, e); } }));
      PLANTS.forEach(([k, x, z, s], i) => { const p = proto.get(k); if (!p) return; const o = p.clone(); o.scale.setScalar(s); o.rotation.y = (i * 2.399) % (2 * Math.PI);
        const y = z < -30 ? STREET_Y - 1 + Math.max(0, -z - 30) * 0.32 : STREET_Y;   // on the hills the ground climbs like the houses' rows
        o.position.set(x, y, z); o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { (m as THREE.Mesh).castShadow = true; (m as THREE.Mesh).receiveShadow = true; } }); root.add(o); });
    },
    /** everything that depends on the frame, the camera and the light; returns the light mix (e.character for the characters) */
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix) => {
      const t = 3 + F / 30, e = L.blend(h.a, h.b ?? h.a, h.k ?? 0), kN = nightOf(h);
      for (const s of ships) { const f = sea.floatHull(s.x, s.z, s.ry, MERCHANT.length, MERCHANT.beam, t); s.sh.g.position.set(s.x, f.y - 0.05, s.z); s.sh.g.rotation.set(f.rx, s.ry, f.rz, "YXZ"); }
      street.flags.forEach((fl, k) => { const p = fl.geometry.attributes.position, r = flagRest[k];
        for (let i = 0; i < p.count; i++) { const x = r[3 * i], y = r[3 * i + 1], free = (x + 0.75) / 1.5;
          p.setZ(i, 0.16 * free * flagWind(x * 1.6 - t * 2.2, y * 1.2 + k * 9) + 0.05 * free * Math.sin(x * 5 - t * 7)); p.setY(i, y - 0.06 * free * free); }
        p.needsUpdate = true; fl.geometry.computeVertexNormals(); });
      clouds.forEach((c, i) => { c.m.position.x = c.x + (F / 30) * (1.2 + 0.4 * i); });
      root.updateMatrixWorld(true);
      L.light.fit(cam, 40, 18); scene.userData.camera = cam;
      sea.foam = [];
      sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      ships.forEach((s) => s.sh.update(t, e.sun, e.sunCol, cam)); ropeTime.value = t;
      street.lamps.forEach((l) => l.light(kN)); ships.forEach((s) => s.sh.lanterns.forEach((l) => l.light(kN)));
      INK.color.set("#24120a").lerp(new THREE.Color("#070b1e"), kN);
      return { ...e, night: kN };
    },
    /** site light on a group of characters (scaled by D_SCALE): colours of the lit and shaded sides, and the 2 nearest lit lamps, in D */
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }) => {
      const lamps: Lamp[] = e.night < 0.01 ? [] : street.lamps.map((l) => { const p = group.worldToLocal(l.getWorldPosition(new THREE.Vector3()));
        return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffb050", strength: 1.2 * e.night, reach: 5 / D_SCALE, d: p.length() }; })
        .sort((a, b) => a.d - b.d).slice(0, 2).map(({ d: _d, ...q }) => q);
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
