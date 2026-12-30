// KIT · GLIDE: the camera of "Why his wall failed so hard" (the user's second reference), measured frame by frame with tools/camera_ref/glide.py. A shot with `glide: true` has it.
// A very wide lens close to the people; the camera never stops (half of the time over 9 px a frame at 1920 tall) and swells to a flight about every two seconds, rarely over 100 px;
// what runs past the edges is streaked, whom it follows stays sharp; into another place or hour a curtain of leaves sweeps by, about 13 frames of it.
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

/** seconds before and after the change of place in which leaves are in the picture; between ±SHUT nothing else is */
export const CURTAIN = 0.25, SHUT = 0.11;
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2)), one = new THREE.Scene().add(quad);
quad.frustumCulled = false;
const leaves = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: VERT, uniforms: { uX: { value: 0 }, uA: { value: 9 / 16 }, uLeaf: { value: new THREE.Color("#4a7a37") }, uSeed: { value: 0 } },
  fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uX, uA, uSeed; uniform vec3 uLeaf;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21) + uSeed * 0.17); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){   // x along the sweep, in widths of the picture; the leaves lie in the curtain, which runs by
  vec2 p = vec2(vUv.x - 0.5 - uX, (vUv.y - 0.5) / uA); float in_ = smoothstep(1.98, 1.72, abs(p.x)); vec3 dark = uLeaf * vec3(0.62, 0.58, 0.7), c = dark * (0.86 + 0.3 * h(floor(vec2(p.x * 2.0, p.y * 90.0)))); float a = in_;
  for (int l = 0; l < 5; l++) { float fl = float(l), up = fl / 4.0; vec2 cell = vec2(0.44, 0.19), g = p / cell + vec2(fl * 0.37, fl * 0.61), id = floor(g);
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 k = id + vec2(float(i), float(j)); float r = h(k + fl * 7.3); if (r < 0.34) continue;
      vec2 o = (k + 0.5 + 0.7 * (vec2(h(k + 3.1 + fl), h(k + 8.7 + fl)) - 0.5) - vec2(fl * 0.37, fl * 0.61)) * cell; if (abs(o.x) > 2.16) continue;
      float t = (h(k + 5.9 + fl) - 0.5) * 0.95; vec2 q = p - o; q = vec2(q.x * cos(t) + q.y * sin(t), q.y * cos(t) - q.x * sin(t)) / (0.2 + 0.08 * r);
      float s = 1.0 - q.x * q.x, w = 0.46 * max(s, 0.0) * (1.0 - 0.25 * q.x), m = smoothstep(0.0, 0.14, w - abs(q.y)) * smoothstep(0.0, 0.75, s) * step(abs(q.x), 1.0); /* its tips are drawn out by the speed */ if (m <= 0.0) continue;
      vec3 own = uLeaf * (0.7 + 0.65 * h(k + 1.7 + fl)) * mix(0.78, 1.22, smoothstep(-0.32, 0.34, q.y)); own = mix(own, own * 1.3 + 0.03, 0.3 * smoothstep(0.06, 0.0, abs(q.y)) * smoothstep(0.0, 0.4, s)); c = mix(c, mix(dark, own, 0.45 + 0.55 * up), m); a = max(a, m); } }
  gl_FragColor = vec4(c, a); }` });
/** the curtain of leaves dt seconds after the change of place; side 1 = it runs to the left; tall = it falls instead */
export const curtain = (gl: THREE.WebGLRenderer, dt: number, side: number, seed = 0, leaf = "#4a7a37") => {
  const u = leaves.uniforms; u.uX.value = -side * dt * 12; u.uA.value = gl.domElement.width / gl.domElement.height; u.uSeed.value = seed; u.uLeaf.value.set(leaf).convertLinearToSRGB();
  quad.material = leaves; const auto = gl.autoClear; gl.autoClear = false; gl.render(one, flat); gl.autoClear = auto;
};

// ---------- streaks ----------
export const CAST_LAYER = 9;
const half = (): THREE.WebGLRenderTarget => new THREE.WebGLRenderTarget(2, 2, { depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
let shot: THREE.FramebufferTexture | undefined, cast: THREE.WebGLRenderTarget | undefined;
const size = new THREE.Vector2(), was = new THREE.Color(), empty = new THREE.Color(0), old = new THREE.PerspectiveCamera(), solid = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }),
  smear = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VERT, uniforms: { t: { value: null }, uD: { value: null }, uC: { value: null }, uCD: { value: null }, uInv: { value: new THREE.Matrix4() }, uOld: { value: new THREE.Matrix4() } },
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform sampler2D t, uD, uC, uCD; uniform mat4 uInv, uOld;
float who(vec2 p){ return texture2D(uC, p).a * step(texture2D(uCD, p).x, texture2D(uD, p).x + 1e-5); }
void main(){ float me = who(vUv), z = me > 0.5 ? texture2D(uCD, vUv).x : texture2D(uD, vUv).x; vec4 w = uInv * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0), q = uOld * vec4(w.xyz / w.w, 1.0);
  vec2 v = q.w > 0.05 ? vUv - (q.xy / q.w * 0.5 + 0.5) : vec2(0.0); float l = length(v); v *= min(1.0, 0.11 / max(l, 1e-5)); vec3 c = vec3(0.0); float n = 0.0;
  if (l < 0.0012) { gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); return; }
  for (int i = -8; i <= 8; i++) { vec2 p = vUv + v * float(i) / 16.0; float k = i == 0 ? 1.0 : max(0.0, 1.0 - 1.6 * abs(who(p) - me)); c += k * texture2D(t, p).rgb; n += k; }   // a face does not bleed into what runs past behind it
  gl_FragColor = vec4(c / n, 1.0); }` });
/** what the camera ran past since `before` (its place 1/60 s ago: a shutter half open at 30 pictures a second) is drawn out along its way */
export const streak = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, people: THREE.Object3D, before: Cam) => {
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
  const u = smear.uniforms; u.t.value = shot; u.uD.value = D.depthTexture; u.uC.value = cast.texture; u.uCD.value = cast.depthTexture; u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); u.uOld.value.copy(old.projectionMatrix).multiply(old.matrixWorldInverse);
  quad.material = smear; gl.render(one, flat); gl.autoClear = auto;
};
