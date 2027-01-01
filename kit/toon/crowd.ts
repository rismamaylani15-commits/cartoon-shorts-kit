// KIT · TOON CROWD: thousands of spectators for the price of one. Drawn characters (kit/drawn) are painted once, cheering and standing, from the front and from
// behind, into one picture; every spectator is a flat card with a piece of it that turns to the camera, as the real characters do. For people farther than about
// 8 m: nearer ones are actors.
//   in the film's init, after film.init: bakeCrowd(gl, Object.values(PEOPLE));   in a set: const c = crowd(places); g.add(c); every frame: c.at(cheer 0..1)
import * as THREE from "three";
import type { DrawnStyle } from "../drawn/build";
import { buildDrawn, disposeDrawn } from "../drawn/build";
import { perform, type Key } from "../drawn/perform";
import { M_PER_D } from "../drawn/stage";
import { DAY, LOOK_GLSL, U, setLook, type V3 } from "./look";
import { rng } from "./tex";

const SIZE = [200, 280] as const, W = 2.4, H = W * (SIZE[1] / SIZE[0]), LOW = -0.1; // a cell in px and in D; its lower edge
const up = (l: V3, r: V3): Partial<Key> => ({ handL: l, handR: r, elbowL: [-1, 0.2, 0], elbowR: [1, 0.2, 0], face: { eyes: "arc", mouth: "laugh" } as never }),
  POSES: Partial<Key>[] = [up([-0.72, 2.1, 0.2], [0.62, 1.75, 0.3]), up([-0.55, 1.7, 0.3], [0.74, 2.15, 0.2]), { handL: [-0.5, 0.5, 0.15], handR: [0.5, 0.5, 0.15], face: { eyes: "O", mouth: "o" } as never }];
const sheet = { map: { value: null as THREE.Texture | null }, rows: { value: 1 } };

/** paints the people: one row each, three poses from the front and three from behind. poses: two wild ones that take turns and one that waits (they cheer by default; a film of its own mood gives its own); k: a finer picture, for a crowd that comes nearer */
export const bakeCrowd = (gl: THREE.WebGLRenderer, styles: DrawnStyle[], { poses = POSES, k = 1 }: { poses?: Partial<Key>[]; k?: number } = {}) => {
  const CELL = [SIZE[0] * k, SIZE[1] * k] as const, rt = new THREE.WebGLRenderTarget(CELL[0] * 6, CELL[1] * styles.length, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }), cam = new THREE.OrthographicCamera(-W / 2, W / 2, LOW + H, LOW, 1, 80), scene = new THREE.Scene(), old = { c: gl.getClearColor(new THREE.Color()), a: gl.getClearAlpha(), auto: gl.autoClear };
  cam.position.set(0, 0, 40);
  setLook({ ...DAY, fogD: [1e5, 1e6] });
  gl.setRenderTarget(rt); gl.setClearColor("#2b1a20", 0); gl.clear(); gl.autoClear = false;
  styles.forEach((style, row) => {
    for (let c = 0; c < 6; c++) {
      const pose = perform({ seed: row + 1, idle: 0, keys: [{ t: 0, at: [0, 0], turn: (c < 3 ? 0 : Math.PI) + 0.12 * ((row % 3) - 1), ...poses[c % 3] } as Key] }, 1), g = buildDrawn(pose, style, { cam: [0, 1.4, 40], k: 110 * k });
      scene.add(g);
      rt.viewport.set(c * CELL[0], row * CELL[1], ...CELL); rt.scissor.copy(rt.viewport); rt.scissorTest = true;
      gl.setRenderTarget(rt); gl.render(scene, cam);
      scene.remove(g); disposeDrawn(g);
    }
  });
  gl.setRenderTarget(null); gl.setClearColor(old.c, old.a); gl.autoClear = old.auto;
  sheet.map.value = rt.texture; sheet.rows.value = styles.length;
};

export interface Spectator { p: V3; /** the way the crowd looks (world x, z) */ to: [number, number]; /** size (1) */ k?: number; /** where this one comes from and goes to (default: 16 m back, on level ground) */ from?: V3 }
export const crowd = (all: Spectator[], seed = 5) => {
  const r = rng(seed), geo = new THREE.InstancedBufferGeometry(), n = all.length, P = new Float32Array(4 * n), Q = new Float32Array(4 * n), S = new Float32Array(3 * n), uCheer = { value: 0 }, uShow = { value: 1 }, uFlee = { value: 0 };
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  all.forEach((s, i) => { const l = Math.hypot(...s.to) || 1; P.set([...s.p, (s.k ?? 1) * (0.88 + 0.22 * r())], 4 * i); Q.set([r(), r(), s.to[0] / l, s.to[1] / l], 4 * i); S.set(s.from ?? [s.p[0] - (16 * s.to[0]) / l, s.p[1], s.p[2] - (16 * s.to[1]) / l], 3 * i); });
  geo.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4)); geo.setAttribute("aQ", new THREE.InstancedBufferAttribute(Q, 4)); geo.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 3)); geo.instanceCount = n;
  const HEAD = /* glsl */ `attribute vec4 aP, aQ; attribute vec3 aS; uniform float uTime, uCheer, uShow, uFlee, uRows; varying vec2 vUv; varying vec3 vWp;
  // each one walks in at its own moment; way = how far it is from its place (0 = there), size = 0 before it sets out
  float way(){ return max(1.0 - clamp((uShow - 0.72 * aQ.y) / 0.28, 0.0, 1.0), uFlee * (0.35 + 0.5 * aQ.x)); }
  vec3 spot(){ return mix(aP.xyz, aS, way()); }
  float size(){ return aP.w * smoothstep(0.0, 0.05, 1.0 - way()); }`,
    people = new THREE.ShaderMaterial({
      alphaToCoverage: true,
      uniforms: { ...U, uMap: sheet.map, uRows: sheet.rows, uCheer, uShow, uFlee },
      vertexShader: `${HEAD} void main(){
  float w = way(), goes = step(0.002, w) * step(w, 0.998); vec3 c = (modelMatrix * vec4(spot(), 1.0)).xyz, F = cameraPosition - c; F.y = 0.0; F = normalize(F); vec3 R = vec3(F.z, 0.0, -F.x);
  float wild = max(step(fract(aQ.x * 7.3 + aQ.y), uCheer), goes * step(0.01, uFlee)), beat = uTime * (2.2 + 1.4 * aQ.y) + aQ.x * 9.0, row = floor(aQ.x * uRows), col = (wild > 0.5 ? step(0.5, fract(beat)) : 2.0) + (dot(F.xz, aQ.zw) > -0.1 ? 0.0 : 3.0), k = size() * ${M_PER_D.toFixed(3)};
  vUv = vec2((col + position.x + 0.5) / 6.0, (row + position.y) / uRows);
  vWp = c + R * position.x * ${W.toFixed(3)} * k + vec3(0.0, (${LOW.toFixed(3)} + position.y * ${H.toFixed(3)}) * k + (wild * 0.16 + goes * 0.07) * abs(sin(beat * (1.0 + 1.6 * goes) * 3.14159)), 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vWp; ${LOOK_GLSL} void main(){ vec4 t = texture2D(uMap, vUv); float a = clamp((t.a - 0.4) / max(fwidth(t.a), 0.001) + 0.5, 0.0, 1.0); if (a < 0.05) discard;
  gl_FragColor = vec4(fogged(t.rgb / max(t.a, 0.4) * uLit + glows(t.rgb, vWp, vec3(0.0, 0.3, 1.0)) * 0.8, vWp, 1.0), a); }`,
    }),
    foot = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: people.uniforms,
      vertexShader: `${HEAD} void main(){ vUv = vec2(position.x * 2.0, position.y * 2.0 - 1.0); vWp = (modelMatrix * vec4(spot() + vec3(position.x * 0.95, 0.03, (position.y - 0.5) * 0.6) * size(), 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWp, 1.0); }`,
      fragmentShader: `varying vec2 vUv; void main(){ gl_FragColor = vec4(0.16, 0.12, 0.2, 0.42 * smoothstep(1.0, 0.45, length(vUv))); }`,
    }),
    g = new THREE.Group().add(new THREE.Mesh(geo, foot), new THREE.Mesh(geo, people));
  for (const m of g.children) { m.frustumCulled = false; Object.assign(m.userData, { noInk: true, noAO: true }); }
  /** cheer = the share that jumps and waves; show = how many have come (0 to 1: they walk in, each at its own moment); flee = all run back (0 to 1) */
  return Object.assign(g, { at: (cheer: number, show = 1, flee = 0) => { uCheer.value = cheer; uShow.value = show; uFlee.value = flee; g.visible = show > 0; } });
};
