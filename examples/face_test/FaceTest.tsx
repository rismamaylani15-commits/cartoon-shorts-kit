// Facial test scene · one character on a plain stage, three camera distances, a label per test item.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { CAPTAIN } from "../pirate_ship/cast";
import { setFaceMeshDebug } from "../../kit/face/deform";
import type { FaceRig } from "../../kit/face/rig";
import { POSE, segmentAt, WIDTH, HEIGHT, type Dist } from "./timeline";

const CAMS: Record<Dist, { pos: [number, number, number]; target: [number, number, number]; fov: number }> = {
  close: { pos: [0.15, 2.95, 4.8], target: [0, 2.82, 0], fov: 30 },
  medium: { pos: [0.4, 2.5, 7.5], target: [0, 2.2, 0], fov: 34 },
  wide: { pos: [0.8, 2.2, 13], target: [0, 1.6, 0], fov: 38 },
};

const Inner: React.FC<{ dist?: Dist; mesh?: boolean; rig?: FaceRig }> = ({ dist, mesh, rig }) => {
  setFaceMeshDebug(!!mesh);
  const f = useCurrentFrame(), { camera, scene, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const stage = useMemo(() => {
    scene.background = new THREE.Color("#cfe0ec");
    const g = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: "#c9b590", roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; g.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), new THREE.MeshStandardMaterial({ color: "#9fb9cc", roughness: 1 }));
    back.position.set(0, 15, -14); g.add(back);
    g.add(new THREE.HemisphereLight("#eef6ff", "#8a7a60", 1.4));
    const sun = new THREE.DirectionalLight("#fff3e0", 1.6); sun.position.set(5, 9, 8); g.add(sun);
    const chars = new THREE.Group(); g.add(chars); scene.add(g);
    return { g, chars };
  }, [scene]);
  const c = CAMS[dist ?? segmentAt(f).dist];
  cam.position.set(...c.pos); cam.lookAt(...c.target); cam.fov = c.fov; cam.near = 0.05; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const env: Env = { cam: c.pos, light: [0.45, 0.75, 0.5] };
  useLayoutEffect(() => {
    const p = POSE(f); if (rig) p.face = { ...p.face, rig };   // rig prop: a fixed face (e.g. a retargeted MediaPipe frame)
    const ch = buildCharacter(p, CAPTAIN.style, env); stage.chars.add(ch); invalidate();
    return () => { stage.chars.remove(ch); disposeCharacter(ch); };
  });
  return null;
};

export const FaceTest: React.FC<{ dist?: Dist; labels?: boolean; mesh?: boolean; rig?: FaceRig }> = ({ dist, labels = true, mesh, rig }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={WIDTH} height={HEIGHT} gl={{ antialias: true, stencil: false }} camera={{ fov: 30, near: 0.05, far: 200 }}>
        <Inner dist={dist} mesh={mesh} rig={rig} />
      </ThreeCanvas>
      {labels && <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 54, color: "#1d2630" }}>{segmentAt(f).label}</div>}
    </AbsoluteFill>
  );
};
