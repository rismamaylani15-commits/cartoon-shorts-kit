// KIT · LAMPS, on with the HDRI (toonFilm does it all). Every thing that gives light really gives it: a drawn fire, a candle, sparks, a flash, an ember or a lamp glass lights what stands round it,
// shows as a glint in metal and china, spreads a soft glow over the picture, and the two that count most where the shot looks throw the shadows: they move with the thing, sway with a flame, and
// the painter's crescent on a head goes to the side away from the light.
//   shine(o, { color, strength, reach })     // a thing of your own gives light; o.userData.lampK = how much of it now (0 = out). fire(), candles(), sparks(), flash() and small toon({ glow: 1 }) parts do it by themselves
import * as THREE from "three";
import { U, hex, look, rgb, NG, type Glow, type V3 } from "./look";

export type Lamp = { color: string; strength: number; reach: number; /** where the light sits in the thing (its own metres) */ at?: V3; flame?: boolean };
/** the layer of the soft glow: what gives light, and what hides it */
export const LIGHT_LAYER = 3;
export const shine = <T extends THREE.Object3D>(o: T, l: Lamp): T => { o.userData.lamp = l; o.traverse((m) => m.layers.enable(LIGHT_LAYER)); return o; };

const v = new THREE.Vector3(), clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** what a light gives at a point: the falloff of the shader */
const falls = (g: Glow, p: V3) => g.strength * (1 - ss(0, g.reach, dist(g.pos, p))) ** 2;
const seen = new WeakSet<THREE.Object3D>();
/** small glowing parts of a set (lamp glass, embers) become lamps; everything painted takes part in the glow pass */
const mark = (root: THREE.Object3D) => root.traverse((o) => {
  const m = o as THREE.Mesh, k = m.material as THREE.ShaderMaterial | undefined; if (!m.isMesh || !k?.userData?.toon) return;
  o.layers.enable(LIGHT_LAYER); if (o.userData.lamp || (m as THREE.InstancedMesh).isInstancedMesh || k.uniforms.uGlow.value < 0.9 || k.uniforms.uMap.value) return;
  m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere!, r = b.radius * m.getWorldScale(v).x; if (r < 0.3) o.userData.lamp = { color: hex(k.uniforms.uColor.value), strength: 0.45, reach: 1.2 + 6 * r, at: b.center.toArray() as V3 } satisfies Lamp;
});
/** the lights of this frame, the two that throw shadows first (`shade` = how strong). `given` = the lights the set names itself: they win over the lamp in the same place */
export const lampsOf = (scene: THREE.Scene, given: Glow[], focus: V3, t: number): Glow[] => {
  for (const c of scene.children) if (!seen.has(c)) { seen.add(c); c.updateMatrixWorld(true); mark(c); }
  scene.updateMatrixWorld();
  const L: (Glow & { n: number })[] = [];
  scene.traverseVisible((o) => {
    const l = o.userData.lamp as Lamp | undefined, k = l ? ((o.userData.lampK as number | undefined) ?? 1) : 0; if (!l || k < 0.02) return;
    const p = v.set(...(l.at ?? [0, 0, 0])).applyMatrix4(o.matrixWorld).toArray() as V3, s = l.strength * k * (l.flame ? 1 + 0.07 * Math.sin(t * 11 + p[0] * 9) + 0.05 * Math.sin(t * 17.3 + p[2] * 7) : 1);
    if (given.some((g) => dist(g.pos, p) < Math.max(1, 0.3 * g.reach))) return;
    const c = L.find((q) => dist(q.pos, p) < 0.7); if (!c) return void L.push({ pos: p, color: l.color, strength: s, reach: l.reach, n: 1 });
    c.pos = c.pos.map((x, i) => (x * c.n + p[i]) / (c.n + 1)) as V3; c.n++; c.strength = Math.min(1.1, Math.max(c.strength, s) + 0.12 * Math.min(c.strength, s)); c.reach = Math.min(7, Math.max(c.reach, l.reach) * (1 + 0.12 / c.n));
  });
  const rank = (g: Glow) => (g.strength * g.reach) / (1 + dist(g.pos, focus)), all: Glow[] = [...given.filter((g) => g.strength > 0.001), ...L].sort((a, b) => rank(b) - rank(a));
  // the last ones fade out before another takes their place, and so do the shadows: nothing jumps when two lamps change their order
  const cut = all[NG] ? rank(all[NG]) : 0, few = all.slice(0, NG).map((g) => ({ ...g, strength: g.strength * clamp((rank(g) - cut) / (0.2 * rank(g) + 1e-6)) }));
  few.sort((a, b) => falls(b, focus) - falls(a, focus)); const third = few[2] ? falls(few[2], focus) : 0;
  return few.map((g, i) => (i < 2 ? { ...g, shade: clamp((falls(g, focus) - third) / (0.25 * falls(g, focus) + 1e-6)) } : g));
};

/** the two lights that throw the shadows of lamps. fit() every frame, after setLook */
export const mountLamps = (scene: THREE.Scene) => {
  const S = [0, 1].map(() => { const l = new THREE.SpotLight("#ffffff", 0, 8, 1.12, 1, 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 3; l.shadow.bias = -0.003; l.shadow.normalBias = 0.06; l.shadow.camera.near = 0.3; scene.add(l, l.target); return l; });
  return { fit: (glows: Glow[], focus: V3, t: number) => S.forEach((l, i) => {
    const g = glows[i]; l.intensity = g ? 1.6 * g.strength : 0; if (!g) return; // the light itself is for the realistic animals; what is painted takes its light and shadow in look.ts
    const w = 0.014 * Math.min(1, g.strength); l.color.set(g.color); l.distance = Math.max(2, 1.6 * g.reach); l.position.set(g.pos[0] + w * Math.sin(t * 9.1 + i), g.pos[1] + w * Math.sin(t * 12.7 + 2 * i), g.pos[2] + w * Math.sin(t * 7.3)); // a flame sways, its shadows too
    const d = v.set(...focus).sub(l.position); if (d.length() < 0.5) d.set(0, -0.6, 0.8); d.normalize(); d.y = clamp(d.y, -0.75, 0.2); l.target.position.copy(l.position).add(d.normalize().multiplyScalar(2)); l.updateMatrixWorld(); l.target.updateMatrixWorld();
  }) };
};

/** from where the light comes at a point: the sun of the look and every lamp, weighed */
export const lightAt = (p: V3, glows: Glow[]): V3 => {
  const lum = rgb(look.lit).dot(new THREE.Vector3(0.21, 0.72, 0.07)), s = new THREE.Vector3(...look.sun).normalize().multiplyScalar(0.9 * lum * lum);
  for (const g of glows) { const d = new THREE.Vector3(...g.pos).sub(v.set(...p)); s.addScaledVector(d.normalize(), 1.5 * falls(g, p)); }
  return s.normalize().toArray() as V3;
};

// ---------- the soft glow round everything that gives light ----------
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), one = new THREE.Scene().add(quad), VS = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }"; quad.frustumCulled = false;
const soft = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: { value: null }, uD: { value: new THREE.Vector2() } }, vertexShader: VS,
  fragmentShader: "varying vec2 v; uniform sampler2D uT; uniform vec2 uD; void main(){ vec3 s = vec3(0.0); float w = 0.0; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.0); s += k * max(texture2D(uT, v + float(i) * uD).rgb, 0.0); w += k; } gl_FragColor = vec4(s / w, 1.0); }" });
const lay = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uA: { value: null }, uB: { value: null }, uC: { value: null }, uM: { value: null }, uK: { value: 1 } }, vertexShader: VS,
  fragmentShader: "varying vec2 v; uniform sampler2D uA, uB, uC, uM; uniform float uK; void main(){ vec3 m = texture2D(uM, v).rgb; gl_FragColor = vec4(uK * (0.35 * texture2D(uA, v).rgb + 0.55 * texture2D(uB, v).rgb + 0.8 * texture2D(uC, v).rgb) * (1.0 - 0.9 * smoothstep(0.0, 0.5, max(m.r, max(m.g, m.b)))) * (1.0 - 0.75 * smoothstep(0.0, 0.9, -m.r)), 1.0); }" });
let R: THREE.WebGLRenderTarget[] = [];
const size = new THREE.Vector2(), black = new THREE.Color("#000000"), was = new THREE.Color();
/** draws what gives light once more, small, hidden by what stands before it, blurs it at three widths and lays it over the picture, not over the light itself: a drawn fire keeps its drawing. A person before a light (−1 in the mask) keeps his black ink. After renderToon */
export const bloom = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, k = 1) => {
  gl.getDrawingBufferSize(size); const w = Math.ceil(size.x / 4), h = Math.ceil(size.y / 4);
  if (R[0]?.width !== w || R[0]?.height !== h) { R.forEach((r) => r.dispose()); R = [1, 1, 1, 2, 2, 6, 6].map((q, i) => new THREE.WebGLRenderTarget(Math.ceil(w / q), Math.ceil(h / q), { type: THREE.HalfFloatType, depthBuffer: !i })); }
  const mask = cam.layers.mask, bg = scene.background, sh = gl.shadowMap.autoUpdate, a = gl.getClearAlpha(); gl.getClearColor(was);
  cam.layers.set(LIGHT_LAYER); scene.background = null; gl.shadowMap.autoUpdate = false; gl.setClearColor(black, 1); U.uMask.value = 1; gl.setRenderTarget(R[0]); gl.clear(); gl.render(scene, cam);
  U.uMask.value = 0; cam.layers.mask = mask; scene.background = bg; gl.shadowMap.autoUpdate = sh; gl.setClearColor(was, a);
  const blur = (from: number, via: number, to: number, r: number) => { quad.material = soft; for (const [s, d, x, y] of [[from, via, r / R[via].width, 0], [via, to, 0, r / R[to].height]]) { soft.uniforms.uT.value = R[s].texture; soft.uniforms.uD.value.set(x, y); gl.setRenderTarget(R[d]); gl.render(one, flat); } };
  blur(0, 1, 2, 1); blur(2, 3, 4, 1.4); blur(4, 5, 6, 1.6); gl.setRenderTarget(null);
  lay.uniforms.uA.value = R[2].texture; lay.uniforms.uB.value = R[4].texture; lay.uniforms.uC.value = R[6].texture; lay.uniforms.uM.value = R[0].texture; lay.uniforms.uK.value = k; quad.material = lay; const auto = gl.autoClear; gl.autoClear = false; gl.render(one, flat); gl.autoClear = auto;
};
