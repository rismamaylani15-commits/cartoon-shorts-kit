// Toraja · THE VIDEO: 1080x1920. For now (stop 3) it shows the set from one of the stills in layout.ts SET_STILLS.
//   npx remotion still shorts/toraja/index.ts TorajaSet out/toraja_village.png --props='{"still":"village"}' --scale=0.5
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountWorld } from "./world";
import { SET_STILLS, FPS, WIDTH, HEIGHT } from "./layout";
import type { Hour } from "./lights";

/** the performance is written in 30 fps frames (FPS); a 60 fps composition plays it at half-frame steps */
export const useActingFrame = () => (useCurrentFrame() * FPS) / useVideoConfig().fps;
export type TorajaSetProps = { still: keyof typeof SET_STILLS; hour?: Hour };

const SetInner: React.FC<Required<TorajaSetProps>> = ({ still, hour }) => {
  const F = useActingFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies, textures and trees"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const s = SET_STILLS[still];
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target); cam.fov = s.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam, { a: hour }); invalidate();
  return null;
};

export const TorajaSet: React.FC<TorajaSetProps> = ({ still, hour = "afternoon" }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 4000 }}>
      <SetInner still={still} hour={hour} />
    </ThreeCanvas>
  </AbsoluteFill>
);
