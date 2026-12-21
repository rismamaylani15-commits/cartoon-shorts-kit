// Pirate ship example · THE SHOT: 10 s on the deck of a sloop at sea. Two characters, one continuous camera, word-by-word captions.
//   npx remotion studio examples/pirate_ship/index.ts                       (preview)
//   npx remotion still examples/pirate_ship/index.ts PirateShip out/test.png --frame=120 --scale=0.5 --gl=angle
// Order inside every frame: the ship floats → the camera rides on it → light, sea and sails with that camera → the characters.
// World in metres; the characters (in D) hang from the deck in a group scaled to D_SCALE (world.ts `chars`).
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { POSES } from "./acting";
import { shipCam, WIDTH, HEIGHT, FPS, CAPTAIN_WORDS, DECKHAND_WORDS } from "./layout";
import type { Hour } from "./lights";

/** The performance is written in 30 fps frames (FPS); a 60 fps composition plays it at half-frame steps (fractional frames). */
const useActingFrame = () => (useCurrentFrame() * FPS) / useVideoConfig().fps;

export type PirateShipProps = { hour?: Hour; skeleton?: boolean; /** false = no captions (for checkers/flaw_scan.py: every word change would count as a pop) */ captions?: boolean };

const Inner: React.FC<{ hour: Hour; skeleton: boolean }> = ({ hour, skeleton }) => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  // hold the render until the skies (HDRI) and the textures are loaded
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  // 1) the ship rides the waves; 2) the camera is placed in deck space, so it bobs with the ship (the horizon stays level: world up + a small roll)
  W.float(F);
  const s = shipCam(F), M = W.ship.deck.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M), tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // 3) light, sea, sails and lanterns with this camera
  const e = W.update(F, cam, { a: hour });

  // 4) the characters: camera and key light expressed in the group's space (D), then one build per frame (pure function of the frame)
  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = POSES.map((c) => { const g = buildCharacter(c.pose(F), c.style, env); if (skeleton) addSkeletonOverlay(g); return g; });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);   // the site light tints the characters: lit side the colour of the sun, shaded side blue, lanterns at night
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

/** captions, one or two words at a time: white bold, thin dark outline and a soft shadow, as spoken (no capitals, no highlight),
 *  a hard swap on each chunk, centred at 70 % of the height (references/sound_and_subtitles.md §5). A short word (≤ 4 letters, no punctuation) takes the next one with it. */
type Chunk = { t: string; f0: number; f1: number };
export function chunkWords(words: { t: string; f0: number; f1: number }[]): Chunk[] {
  const out: Chunk[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i], n = words[i + 1];
    if (n && w.t.replace(/[^A-Za-z']/g, "").length <= 4 && !/[,.!?;:]$/.test(w.t)) { out.push({ t: `${w.t} ${n.t}`, f0: w.f0, f1: n.f1 }); i++; }
    else out.push({ ...w });
  }
  return out;
}
const CHUNKS = [CAPTAIN_WORDS, DECKHAND_WORDS].flatMap(chunkWords);
// Montserrat ExtraBold (OFL), references/sound_and_subtitles.md §5: a local file from `npm run fetch-assets`, so renders need no network
const Captions: React.FC = () => {
  // hold the render until the font is in, so no frame shows the fallback font (if it cannot load, the system font is used and a warning is logged)
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => {
    const font = new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat.ttf")})`, { weight: "100 900" });
    font.load().then((f) => { document.fonts.add(f); continueRender(handle); },
      () => { console.warn("public/fonts/Montserrat.ttf missing (run npm run fetch-assets): captions use the system font"); continueRender(handle); });
  }, [handle]);
  const F = useActingFrame(), c = CHUNKS.find((k, i) => F >= k.f0 && F < Math.min(k.f1 + 6, CHUNKS[i + 1]?.f0 ?? Infinity));
  if (!c) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 526, pointerEvents: "none" }}>   {/* centre of the text at y = 1344 (70 % of 1920) */}
      <div style={{ fontFamily: '"Montserrat", Arial, sans-serif', fontWeight: 800, fontSize: 92, lineHeight: 1.1, color: "#ffffff", textAlign: "center",
        WebkitTextStroke: "7px #141010", paintOrder: "stroke", textShadow: "0 6px 10px rgba(0,0,0,0.55)", letterSpacing: -1 }}>{c.t}</div>
    </AbsoluteFill>
  );
};

export const PirateShip: React.FC<PirateShipProps> = ({ hour = "afternoon", skeleton, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 2500 }}>
      <Inner hour={hour} skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    {/* a soft dark vignette pulls the eye to the centre */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.28) 100%)", pointerEvents: "none" }} />
    {captions && <Captions />}
  </AbsoluteFill>
);
