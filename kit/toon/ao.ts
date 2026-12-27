// KIT · TOON AO: soft dark corners where things meet (ambient occlusion), the part of real light the painted look keeps.
// The solid world is drawn once more as depth at half size, occlusion is read from it and blurred, and every toon material looks its value up.
// Characters are drawings: they neither get nor give occlusion (their soft contact shadow is a prop: contact()).
//   renderToon(gl, scene, camera)      // instead of gl.render
import * as THREE from "three";
import { D_, STYLE, U } from "./look";

const LAYER = 2,
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
  flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  fsScene = new THREE.Scene().add(quad),
  VS = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
quad.frustumCulled = false;
const HEAD = `varying vec2 v; uniform sampler2D uD; uniform vec2 uPx; uniform mat4 uInv; uniform float uNear, uFar;
float lin(vec2 u){ float z = texture2D(uD, u).x * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }`;
const aoMat = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    uD: { value: null },
    uPx: { value: new THREE.Vector2() },
    uInv: { value: new THREE.Matrix4() },
    uNear: { value: 0.1 },
    uFar: { value: 100 },
    uR: { value: 0.42 },
    uP: { value: new THREE.Vector2() },
  },
  vertexShader: VS,
  fragmentShader: `${HEAD}
  uniform float uR; uniform vec2 uP; vec3 at(vec2 u){ float d = lin(u); return vec3((u * 2.0 - 1.0) * uP * d, -d); }
  void main(){ vec3 p = at(v); if (-p.z > 30.0) { gl_FragColor = vec4(1.0); return; }
    vec3 l = p - at(v - vec2(uPx.x, 0.0)), r = at(v + vec2(uPx.x, 0.0)) - p, b = p - at(v - vec2(0.0, uPx.y)), t = at(v + vec2(0.0, uPx.y)) - p; vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
    float a = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.283, o = 0.0; vec2 k = uR / (-p.z) / uP * 0.5;
    for (int i = 0; i < 20; i++) { float R = uR * (i % 2 == 0 ? 1.0 : 0.32), q = (float(i) + 0.5) / 20.0, g = a + float(i) * 2.39996; vec3 d = at(v + vec2(cos(g), sin(g)) * k * (R / uR) * sqrt(q) ) - p; float m = length(d); o += max(0.0, dot(n, d / max(m, 1e-4)) - 0.09) * smoothstep(R * 1.25, R * 0.2, m); }
    gl_FragColor = vec4(vec3(clamp(1.0 - o / 20.0 * 2.9, 0.0, 1.0)), 1.0); }`,
});
const blurMat = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    uD: aoMat.uniforms.uD,
    uPx: aoMat.uniforms.uPx,
    uInv: aoMat.uniforms.uInv,
    uNear: aoMat.uniforms.uNear,
    uFar: aoMat.uniforms.uFar,
    uA: { value: null },
  },
  vertexShader: VS,
  fragmentShader: `${HEAD} uniform sampler2D uA; void main(){ float d0 = lin(v), s = 0.0, w = 0.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 u = v + vec2(float(i), float(j)) * uPx * 1.3; float k = exp(-abs(lin(u) - d0) * 14.0 / max(0.4, d0 * 0.4)); s += texture2D(uA, u).x * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.0); }`,
});
const depthMat = new THREE.MeshBasicMaterial({ color: "#000000", side: THREE.DoubleSide, colorWrite: false });
let D: THREE.WebGLRenderTarget | null = null,
  A: THREE.WebGLRenderTarget,
  B: THREE.WebGLRenderTarget;
const size = new THREE.Vector2(),
  seen = new WeakSet<THREE.Object3D>();

/** marks the solid parts of a set; run it again when things are added (renderToon does it for every new child of the scene) */
export const solids = (root: THREE.Object3D) =>
  root.traverse((o) => {
    const m = o as THREE.Mesh,
      k = m.material as THREE.ShaderMaterial | undefined;
    if (m.isMesh && k?.userData?.toon && !k.transparent && !o.userData.noAO) o.layers.enable(LAYER);
  });
export const renderToon = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, o: { ao?: boolean; radius?: number } = {}) => {
  gl.getDrawingBufferSize(size);
  U.uAoS.value.set(1 / size.x, 1 / size.y);
  if (o.ao === false) {
    U.uAoK.value = 0;
    gl.render(scene, cam);
    return;
  }
  const w = Math.ceil(size.x / 2),
    h = Math.ceil(size.y / 2);
  if (!D || D.width !== w || D.height !== h) {
    D?.dispose();
    A?.dispose();
    B?.dispose();
    D = new THREE.WebGLRenderTarget(w, h, {
      depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    A = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    B = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
  }
  for (const c of scene.children)
    if (!seen.has(c)) {
      seen.add(c);
      solids(c);
    }
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const mask = cam.layers.mask,
    bg = scene.background,
    sh = gl.shadowMap.autoUpdate;
  cam.layers.set(LAYER);
  scene.overrideMaterial = depthMat;
  scene.background = null;
  gl.shadowMap.autoUpdate = false;
  gl.setRenderTarget(D);
  gl.clear();
  gl.render(scene, cam);
  scene.overrideMaterial = null;
  scene.background = bg;
  cam.layers.mask = mask;
  gl.shadowMap.autoUpdate = sh;
  gl.shadowMap.needsUpdate = true;
  D_.target = D;
  const u = aoMat.uniforms,
    t = Math.tan((cam.fov * Math.PI) / 360) / cam.zoom;
  u.uD.value = D.depthTexture;
  u.uPx.value.set(1 / w, 1 / h);
  u.uNear.value = cam.near;
  u.uFar.value = cam.far;
  u.uR.value = o.radius ?? (STYLE.toy ? 0.7 : 0.42);
  u.uP.value.set(t * cam.aspect, t);
  quad.material = aoMat;
  gl.setRenderTarget(A);
  gl.render(fsScene, flatCam);
  blurMat.uniforms.uA.value = A.texture;
  quad.material = blurMat;
  gl.setRenderTarget(B);
  gl.render(fsScene, flatCam);
  gl.setRenderTarget(null);
  U.uAo.value = B.texture;
  U.uAoK.value = 1;
  gl.render(scene, cam);
};
