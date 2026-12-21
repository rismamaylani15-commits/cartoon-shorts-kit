// Norton · THE VIDEO: 1080x1920. For now (stop 3) it shows the set from one of the stills in layout.ts SET_STILLS;
// the characters, the shot list, captions and sound come with steps 4-8.
//   npx remotion still shorts/norton/index.ts NortonSet out/norton_street.png --props='{"still":"street"}' --scale=0.5
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { LINEUP } from "./acting";
import { SET_STILLS, FPS, WIDTH, HEIGHT } from "./layout";
import type { Hour } from "./lights";

/** the performance is written in 30 fps frames (FPS); a 60 fps composition plays it at half-frame steps */
export const useActingFrame = () => (useCurrentFrame() * FPS) / useVideoConfig().fps;
export type NortonSetProps = { still: keyof typeof SET_STILLS; hour?: Hour; bridge?: boolean; /** step 4 check: the cast line-up on the road */ lineup?: boolean };

const SetInner: React.FC<Required<NortonSetProps>> = ({ still, hour, bridge, lineup }) => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const s = SET_STILLS[still];
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.bridge.visible = bridge;
  const e = W.update(F, cam, { a: hour });
  // the characters: camera and key light in the group's space (D), one build per frame (pure function of the frame)
  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = lineup ? LINEUP.map((c) => buildCharacter(c.pose, c.m.style, env)) : [];
    gs.forEach((g) => W.chars.add(g)); W.siteLight(W.chars, e); invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

export const NortonSet: React.FC<NortonSetProps> = ({ still, hour = "afternoon", bridge = false, lineup = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 3000 }}>
      <SetInner still={still} hour={hour} bridge={bridge} lineup={lineup} />
    </ThreeCanvas>
  </AbsoluteFill>
);
