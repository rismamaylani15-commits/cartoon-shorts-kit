// NO POPS: nobody comes or goes while the camera sees the place. A QUICK CAMERA like the references, one take, never inside a train.
//   npx esbuild shorts/batu_rel/checks.ts --bundle --platform=node --outfile=out/batu_rel/checks.cjs --log-level=error && node out/batu_rel/checks.cjs
import * as THREE from "three";
import { FLY_TOP, dash, pathAt } from "../../kit/camera/moves";
import { poseOf, takeStats } from "../../kit/toon/player";
import { CAST, SHOTS } from "./film";
import { CAM, LEN, RUNS, TRAIN, filmAt, machineX, voiceAt } from "./layout";

const seen = (a: (typeof CAST)[number], f: number) => {
  const c = pathAt(CAM, dash(CAM, f)), cam = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 2000);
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
const ok = (c: boolean, m: string) => { if (!c) bad++; console.log(c ? "PASS" : "FAIL", m); };
const s = takeStats(SHOTS);
ok(s.cuts === 0 && s.top.px <= 1.15 * FLY_TOP && s.mean >= 11 && s.mean <= 32 && s.fast >= 0.2, `quick camera, one take: ${s.cuts} cuts, mean ${s.mean.toFixed(1)} px per frame (11 to 32), over 16 px in ${(100 * s.fast).toFixed(0)} % (at least 20), top ${s.top.px.toFixed(0)} (130)`);
ok(s.moves >= 20 && s.moves <= 30 && s.move >= 0.6 && s.rest >= 0.7, `the take of the pirate reference: ${s.moves.toFixed(0)} moves per minute (20 to 30), a move ${s.move.toFixed(2)} s (at least 0.6), a rest ${s.rest.toFixed(2)} s (at least 0.7)`);
const inside = Array.from({ length: LEN * 30 }, (_, f) => f).filter((f) => {
  const t = f / 30, [x, y, z] = pathAt(CAM, dash(CAM, f)).pos;
  return y > 0.3 && y < 3.3 && Math.abs(z) < 1.15 && (Math.abs(x - machineX(t)) < 4 || RUNS.some((r) => t >= r.t0 && t < r.t1 && x > r.front(t) - TRAIN - 0.3 && x < r.front(t) + 0.3));
});
ok(!inside.length, `the camera is never inside a train (${inside.length} frames)`);
const drift = Math.max(...Array.from({ length: LEN * 10 }, (_, i) => Math.abs(filmAt(voiceAt(i / 10)) - i / 10)));
ok(drift < 1e-6 && Math.abs(voiceAt(7.64) - 8.12) < 0.02, `the film follows the recording: the snap falls on "hilangkan" (${voiceAt(7.64).toFixed(2)} s)`);
process.exit(bad ? 1 : 0);
