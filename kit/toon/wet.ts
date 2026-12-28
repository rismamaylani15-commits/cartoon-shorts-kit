// KIT · WET GROUND: a thin film of water on a level road. The street stands in it upside down: drawn once more from under the ground (a planar mirror), smeared downwards as on rough asphalt, clear in the puddles, with rings where drops fall.
//   const film = wet(new THREE.PlaneGeometry(100, 7), y); scene.add(film); film.at(t, k, rain);      // k = how wet (0 = dry, costs nothing), rain = rings of drops 0-1, pools = 0 a few puddles .. 0.3 nearly all of it a mirror
// The geometry lies in its own XY and is turned level here. One mirror for each film; put it 1-2 cm over the ground.
import * as THREE from "three";
import { U } from "./look";

const V = /* glsl */ `uniform mat4 uM; varying vec4 vP; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vP = uM * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F = /* glsl */ `uniform sampler2D uR; uniform float uT, uK, uRain, uP; varying vec4 vP; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
// rings of drops: every cell gets one again and again, each time in another spot
vec3 rings(vec2 p, float c, float s){ vec2 i = floor(p / c), o = vec2(0.0); float l = 0.0; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 q = i + vec2(float(a), float(b)); float t = uT * 1.35 + h(q + s), m = floor(t), u = t - m; vec2 d = p - (q + 0.2 + 0.6 * vec2(h(q + m + s), h(q - m + 3.0 * s))) * c; float r = length(d), w = u * 0.8 * c, e = exp(-pow((r - w) / (0.05 * c), 2.0)) * (1.0 - u) * (1.0 - u); o += d / max(r, 1e-3) * e; l += e; } return vec3(o, l); }
void main(){
  float d = distance(cameraPosition, vW), far = smoothstep(22.0, 5.0, d);
  float p = smoothstep(0.5 - uP, 0.62 - uP, 0.62 * n(vW.xz * vec2(0.42, 0.7)) + 0.38 * n(vW.xz * 1.3 + 9.0));                     // puddles
  vec3 r = (rings(vW.xz, 0.5, 1.0) + rings(vW.xz + 7.3, 0.31, 5.0)) * uRain * far;
  vec2 g = vec2(n(vW.xz * 34.0), n(vW.xz * 34.0 + 17.0)) - 0.5, wave = vec2(n(vW.xz * 3.0 + uT * 0.7), n(vW.xz * 3.0 - uT * 0.6)) - 0.5;
  vec2 uv = vP.xy / vP.w + r.xy * 0.03 + wave * 0.012 + g * mix(0.022, 0.0, p) / (1.0 + 0.12 * d);
  float smear = mix(0.085, 0.012, p) * (0.4 + 0.6 * smoothstep(0.0, 7.0, d)); vec3 c = vec3(0.0); float a = 0.0;
  for (int i = 0; i < 9; i++) { float k = float(i) / 8.0 - 0.35, w = 1.0 - 0.75 * abs(k); c += w * texture2D(uR, clamp(uv + vec2(0.0, k * smear), 0.002, 0.998)).rgb; a += w; } c /= a;
  vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0), m = uK * mix(0.3 + 0.38 * fr, 0.58 + 0.37 * fr, p);
  float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c * 0.72, c * 1.12, smoothstep(0.2, 0.7, lum)) + r.z * 0.2 * p + r.z * 0.07;
  gl_FragColor = vec4(c, m); }`;

const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
export const wet = (geo: THREE.BufferGeometry, y = 0) => {
  const uM = new THREE.Matrix4(), mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: V, fragmentShader: F, uniforms: { uR: { value: null as THREE.Texture | null }, uM: { value: uM }, uT: { value: 0 }, uK: { value: 0 }, uRain: { value: 0 }, uP: { value: 0 } } }), m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), mat), cam = new THREE.PerspectiveCamera(), size = new THREE.Vector2(), plane = new THREE.Plane(), P = new THREE.Vector4(), q = new THREE.Vector4(), dir = new THREE.Vector3(), up = new THREE.Vector3();
  let rt: THREE.WebGLRenderTarget | undefined, busy = false;
  m.position.y = y; m.castShadow = false; m.renderOrder = 2; m.userData.noInk = m.userData.noAO = true;
  m.onBeforeRender = (gl, scene, c0) => {
    const c = c0 as THREE.PerspectiveCamera; if (busy || scene.overrideMaterial || !c.layers.test(m.layers) || !c.isPerspectiveCamera) return;
    gl.getDrawingBufferSize(size); const w = Math.ceil(size.x / 2), h = Math.ceil(size.y / 2); if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { samples: 2 }); mat.uniforms.uR.value = rt.texture; }
    // the camera under the ground, looking up at the street
    const Y = m.getWorldPosition(up).y, e = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld); if (e.y < Y) return; c.getWorldDirection(dir); const u = new THREE.Vector3(0, 1, 0).transformDirection(c.matrixWorld);
    cam.position.set(e.x, 2 * Y - e.y, e.z); cam.up.set(u.x, -u.y, u.z); cam.lookAt(e.x + dir.x, 2 * Y - e.y - dir.y, e.z + dir.z); cam.near = c.near; cam.far = c.far; cam.layers.mask = c.layers.mask; cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix); uM.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // nothing below the ground may stand before it: the near plane is the ground itself (Lengyel)
    plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, Y + 0.004, 0)).applyMatrix4(cam.matrixWorldInverse); P.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const E = cam.projectionMatrix.elements; q.set((Math.sign(P.x) + E[8]) / E[0], (Math.sign(P.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); P.multiplyScalar(2 / P.dot(q)); E[2] = P.x; E[6] = P.y; E[10] = P.z + 1; E[14] = P.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const was = gl.getRenderTarget(), sh = gl.shadowMap.autoUpdate, need = gl.shadowMap.needsUpdate, ao = U.uAoK.value; busy = true; m.visible = false; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = false; U.uAoK.value = 0;
    const away: THREE.Object3D[] = []; scene.traverse((o) => { if (o.visible && (o as THREE.Mesh).geometry?.userData.grass) { o.visible = false; away.push(o); } }); // no blades of grass in the mirror: half the work of a frame, not to be seen
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); for (const o of away) o.visible = true;
    gl.setRenderTarget(was); U.uAoK.value = ao; gl.shadowMap.autoUpdate = sh; gl.shadowMap.needsUpdate = need; m.visible = true; busy = false;
  };
  return Object.assign(m, { at: (t: number, k: number, rain = 0, pools = 0) => { m.visible = k > 0.01; mat.uniforms.uT.value = t; mat.uniforms.uK.value = k; mat.uniforms.uRain.value = rain; mat.uniforms.uP.value = pools; } });
};
