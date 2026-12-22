// NO POPS: nobody comes or goes while the camera sees the place.
//   npx esbuild shorts/batu_rel/checks.ts --bundle --platform=node --outfile=out/batu_rel/checks.cjs --log-level=error && node out/batu_rel/checks.cjs
import * as THREE from "three";
import { pathAt } from "../../kit/camera/moves";
import { poseOf } from "../../kit/toon/player";
import { CAST } from "./film";
import { CAM, LEN } from "./layout";

const seen = (a: (typeof CAST)[number], f: number) => {
  const c = pathAt(CAM, f), cam = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 2000);
  cam.position.set(...c.pos);
  cam.lookAt(...c.target);
  cam.updateMatrixWorld();
  const h = poseOf(a, f / 30, c.pos).hips.map((v) => v / 2);
  return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsSphere(new THREE.Sphere(new THREE.Vector3(...h), 0.8));
};
let bad = 0;
CAST.forEach((a, i) => {
  const first = Math.ceil(a.from * 30), last = Math.ceil(a.to * 30) - 1,
    pops = [first > 0 && seen(a, first) && `comes at ${first}`, last < LEN * 30 - 1 && seen(a, last) && `goes at ${last}`].filter(Boolean);
  bad += pops.length;
  console.log(pops.length ? "FAIL" : "PASS", `no pop: actor ${i}`, pops.join(", "));
});
process.exit(bad ? 1 : 0);
