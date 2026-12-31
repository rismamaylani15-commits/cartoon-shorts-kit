// KIT · DRAWN STAGE: puts the drawn characters of one frame into a scene in metres, at the drawing size the shot needs, and clears the frame before.
//   const actors = stageActors(scene);  actors.show(camera, canvasHeight, [{ pose, style: CAST.captain }]);   // every frame, before the render
import * as THREE from "three";
import type { Pose3, V3 } from "../character/skeleton";
import { buildDrawn, disposeDrawn, type DrawnStyle } from "./build";

/** metres per D (a character is about 1.35 m tall) */
export const M_PER_D = 0.5;
export const toD = (p: V3): V3 => [p[0] / M_PER_D, p[1] / M_PER_D, p[2] / M_PER_D];
export const stageActors = (scene: THREE.Object3D) => {
  const g = new THREE.Group();
  g.scale.setScalar(M_PER_D);
  scene.add(g);
  const clear = () => {
    for (const c of [...g.children]) {
      g.remove(c);
      disposeDrawn(c as THREE.Group);
    }
  };
  return {
    group: g,
    clear,
    show: (cam: THREE.PerspectiveCamera, H: number, cast: { pose: Pose3; style: DrawnStyle }[], /** from where the light comes at a point (m) */ light?: (p: V3) => V3, layer?: number) => {
      clear();
      const c = cam.position,
        f = H / (2 * Math.tan((cam.fov * Math.PI) / 360));
      for (const a of cast) {
        if (a.pose.hips[1] < -100) continue; // sent away under the ground: not on stage now
        const h = a.pose.hips,
          d = Math.max(0.3, Math.hypot(c.x - h[0] * M_PER_D, c.y - h[1] * M_PER_D - 0.4, c.z - h[2] * M_PER_D));
        const z = a.style.size ?? 1, eye = toD([c.x, c.y, c.z]).map((v, i) => h[i] + (v - h[i]) / z) as V3; // a child: the same drawing, smaller round its hips, seen from as much further away
        const m = buildDrawn(a.pose, a.style, { cam: eye, k: Math.min(620, Math.max(90, (f / d) * M_PER_D * 1.3 * z)), light: light?.([h[0] * M_PER_D, h[1] * M_PER_D + 0.7, h[2] * M_PER_D]) });
        if (layer !== undefined) m.traverse((o) => o.layers.enable(layer));
        if (z !== 1) m.scale.setScalar(z), m.position.set(h[0] * (1 - z), h[1] * (1 - z), h[2] * (1 - z));
        g.add(m);
      }
    },
  };
};
