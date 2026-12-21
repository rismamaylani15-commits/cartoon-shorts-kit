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
    load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    /** everything that depends on the frame, the camera and the light; returns the light mix (e.character for the characters) */
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix) => {
      const t = 3 + F / 30, e = L.blend(h.a, h.b ?? h.a, h.k ?? 0), kN = nightOf(h);
      for (const s of ships) { const f = sea.floatHull(s.x, s.z, s.ry, MERCHANT.length, MERCHANT.beam, t); s.sh.g.position.set(s.x, f.y - 0.05, s.z); s.sh.g.rotation.set(f.rx, s.ry, f.rz, "YXZ"); }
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
