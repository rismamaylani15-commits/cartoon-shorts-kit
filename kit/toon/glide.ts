// KIT · GLIDE: the camera of "Why his wall failed so hard" (the user's second reference), measured frame by frame with tools/camera_ref/glide.py. A shot with `glide: true` has it.
// A very wide lens close to the people; the camera never stops (half of the time over 9 px a frame at 1920 tall) and swells to a flight about every two seconds, rarely over 100 px;
// what runs past the edges is streaked, whom it follows stays sharp; into another place or hour it whips as in every other short (the user; the reference has a curtain of leaves there).
import * as THREE from "three";
import type { Cam, V3 } from "../camera/moves";
import { D_ } from "./look";

export const LENS = 82, SPEAKS = 85; // degrees, upright; it opens to SPEAKS while the camera pushes in on whoever speaks (the user)
const TAN = Math.tan((LENS * Math.PI) / 360), STEP = 1.4; // m: so far it goes nearer at most to keep the framing of a longer lens; a wide view simply shows more
/** the same picture through the wide lens, from nearer by */
export const wideOf = (c: Cam): Cam => {
  const d = c.target.map((v, i) => v - c.pos[i]), far = Math.hypot(...d), go = Math.max(0, Math.min(far * (1 - Math.tan((c.fov * Math.PI) / 360) / TAN), STEP)) / far;
  return { ...c, pos: c.pos.map((v, i) => v + d[i] * go) as V3, fov: LENS };
};
/** how it goes on round what it looks at while no flight carries it: yaw, lift, nearer, roll (for ridden) */
export const swayOf = (t: number, k = 1): [number, number, number, number, number, number] => [k * (0.2 * Math.sin(t * 1.02) + 0.07 * Math.sin(t * 2.3 + 1)), k * 0.05 * Math.sin(t * 0.83 + 2), k * 0.09 * Math.sin(t * 1.31 + 0.7), k * 1.6 * Math.sin(t * 0.9 + 0.4), 0, 0];

const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2)), one = new THREE.Scene().add(quad);
quad.frustumCulled = false;

// ---------- streaks ----------
export const CAST_LAYER = 9;
const half = (): THREE.WebGLRenderTarget => new THREE.WebGLRenderTarget(2, 2, { depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
let shot: THREE.FramebufferTexture | undefined, cast: THREE.WebGLRenderTarget | undefined;
const size = new THREE.Vector2(), was = new THREE.Color(), empty = new THREE.Color(0), old = new THREE.PerspectiveCamera(), solid = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }),
  smear = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VERT, uniforms: { t: { value: null }, uD: { value: null }, uC: { value: null }, uCD: { value: null }, uInv: { value: new THREE.Matrix4() }, uOld: { value: new THREE.Matrix4() }, uRide: { value: 0 } },
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform sampler2D t, uD, uC, uCD; uniform mat4 uInv, uOld; uniform float uRide;
float who(vec2 p){ return texture2D(uC, p).a * step(texture2D(uCD, p).x, texture2D(uD, p).x + 1e-5); }
void main(){ float me = who(vUv), z = me > 0.5 ? texture2D(uCD, vUv).x : texture2D(uD, vUv).x; vec4 w = uInv * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0), q = uOld * vec4(w.xyz / w.w, 1.0);
  vec2 v = q.w > 0.05 ? vUv - (q.xy / q.w * 0.5 + 0.5) : vec2(0.0); v *= 1.0 - uRide * step(0.5, me); float l = length(v); v *= min(1.0, 0.11 / max(l, 1e-5)); vec3 c = vec3(0.0); float n = 0.0;
  if (l < 0.0012) { gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); return; }
  for (int i = -8; i <= 8; i++) { vec2 p = vUv + v * float(i) / 16.0; float k = i == 0 ? 1.0 : max(0.0, 1.0 - 1.6 * abs(who(p) - me)); c += k * texture2D(t, p).rgb; n += k; }   // a face does not bleed into what runs past behind it
  gl_FragColor = vec4(c / n, 1.0); }` });
/** what the camera ran past since `before` (its place 1/60 s ago: a shutter half open at 30 pictures a second) is drawn out along its way */
export const streak = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, people: THREE.Object3D, before: Cam, /** the people, and what is on CAST_LAYER, travel with the camera: they stay sharp */ ride = false) => {
  const D = D_.target; if (!D?.depthTexture) return;
  gl.getDrawingBufferSize(size); if (!shot || shot.image.width !== size.x || shot.image.height !== size.y) { shot?.dispose(); shot = new THREE.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = THREE.LinearFilter; }
  gl.copyFramebufferToTexture(shot); if (!cast) { cast = half(); cast.texture.minFilter = cast.texture.magFilter = THREE.LinearFilter; } if (cast.width !== D.width || cast.height !== D.height) cast.setSize(D.width, D.height);
  // the people alone: their outline from their own paint, their distance from their cards
  people.traverse((o) => o.layers.enable(CAST_LAYER));
  const mask = cam.layers.mask, bg = scene.background, sh = gl.shadowMap.autoUpdate, auto = gl.autoClear, a = gl.getClearAlpha(); gl.getClearColor(was);
  cam.layers.set(CAST_LAYER); scene.background = null; gl.shadowMap.autoUpdate = false; gl.setClearColor(empty, 0); gl.autoClear = false; gl.setRenderTarget(cast); gl.clear(); gl.render(scene, cam);
  gl.clearDepth(); scene.overrideMaterial = solid; gl.render(scene, cam); scene.overrideMaterial = null;
  cam.layers.mask = mask; scene.background = bg; gl.shadowMap.autoUpdate = sh; gl.setClearColor(was, a); gl.setRenderTarget(null);
  old.copy(cam, false); old.fov = before.fov; old.position.set(...before.pos); old.up.set(0, 1, 0); old.lookAt(...before.target); old.rotateZ((-(before.roll ?? 0) * Math.PI) / 180); old.updateProjectionMatrix(); old.updateMatrixWorld();
  const u = smear.uniforms; u.uRide.value = +ride; u.t.value = shot; u.uD.value = D.depthTexture; u.uC.value = cast.texture; u.uCD.value = cast.depthTexture; u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.uOld.value.copy(old.projectionMatrix).multiply(old.matrixWorldInverse);
  quad.material = smear; gl.render(one, flat); gl.autoClear = auto;
};
