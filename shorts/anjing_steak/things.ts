// Anjing Steak · THE THINGS that move with the story: the big water dog (procedural-animals, drawn hair by hair) with its body, its belly and its mouth; the rest is Sculta (tools/props/anjing_*.sculta). Metres, y up.
import * as THREE from "three";
import { CAST_LAYER } from "../../kit/toon/glide";
import type { V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { realAnimal, type Mood } from "../../kit/toon/real_animals";

export const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("anjing_" + name, px); m.scale.setScalar(k); return m; };

/** metres of one of its metres: 0.84 m high, a head taller than the hips of a child */
export const BESAR = 1.27;
/** at rest: between its teeth, and where a medal lies on its chest (nose to +Z) */
const MULUT = new THREE.Vector3(0, 0.517, 0.615), DADA: V3 = [0, 0.455, 0.457];
export interface Anjing {
  p: V3; /** where it looks: 0 = to +Z (the lens), PI/2 = to +X */ yaw: number; clip: string; f: number; mood?: Mood; /** 0 lean … 1 very fat */ gemuk?: number; /** nose up (rad), over on its side */ pitch?: number; roll?: number;
}
/** warm dark brown, lighter round the muzzle and over the eyes so that the face reads, a small white star on the chest */
const BULU = /* glsl */ `vec4 paint(vec3 p){ float s = abs(p.z), dada = smoothstep(0.05, 0.02, s) * smoothstep(0.30, 0.35, p.x) * smoothstep(0.33, 0.37, p.y) * smoothstep(0.47, 0.43, p.y);
  float moncong = smoothstep(0.545, 0.60, p.x) * smoothstep(0.605, 0.57, p.y), alis = smoothstep(0.017, 0.009, length(vec2(s - 0.038, (p.y - 0.632) * 1.3))) * smoothstep(0.44, 0.48, p.x), hidung = smoothstep(1.12, 0.95, length(vec2(s / 0.027, (p.y - 0.567) / 0.019))) * smoothstep(0.605, 0.615, p.x);
  vec3 c = mix(mix(vec3(0.30, 0.19, 0.15), vec3(0.62, 0.43, 0.30), max(moncong * 0.8, alis)), vec3(0.95, 0.90, 0.82), dada); return vec4(mix(c, vec3(0.09, 0.07, 0.07), hidung), mix(0.6, 0.97, max(hidung, max(dada, max(moncong, alis))))); }`;
/** the belly and the flanks grow, the head and the paws do not */
const PERUT = /* glsl */ `vec3 shape(vec3 p){ float b = smoothstep(-0.42, -0.2, p.x) * smoothstep(0.44, 0.2, p.x), t = smoothstep(0.16, 0.36, p.y); p.z *= 1.0 + uGemuk * b * mix(0.3, 0.95, t); p.y += uGemuk * b * t * mix(-0.075, 0.03, smoothstep(0.36, 0.6, p.y)); return p; }`;
export const anjing = () => {
  const uGemuk = { value: 0 }, a = realAnimal("newfoundland", { size: BESAR, shells: 12, paint: BULU, shape: PERUT, uniforms: { uGemuk } }), g = new THREE.Group(), v = new THREE.Vector3(), medali = benda("medali", 1 / BESAR); g.rotation.order = "YZX"; g.add(a); a.add(medali); medali.visible = false; medali.matrixAutoUpdate = false; a.render.uniforms.uClumpDensity.value = 0.85; a.render.uniforms.uStrandDensity.value = 720; const M = a.render.eyeRig.u; M.uIrisMid.value.setRGB(0.24, 0.12, 0.04); M.uIrisHi.value.setRGB(0.42, 0.24, 0.08); M.uLidColor.value.setRGB(0.03, 0.018, 0.014); // long hair, not the pebbles of a short coat
  const letak = new THREE.Matrix4().compose(new THREE.Vector3(...DADA), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0, 0)), new THREE.Vector3(0.74, 0.74, 0.74)); a.traverse((m) => m.layers.enable(CAST_LAYER));
  return Object.assign(g, {
    hewan: a, medali, speed: a.speed,
    at: (q: Anjing) => { g.position.set(...q.p); g.rotation.set(q.roll ?? 0, q.yaw - PI / 2, q.pitch ?? 0); uGemuk.value = q.gemuk ?? 0; a.at(q.clip, q.f, { pupil: 1.15, ...q.mood }); if (medali.visible) { medali.matrix.multiplyMatrices(a.bone("chest"), letak); medali.matrixWorldNeedsUpdate = true; } g.updateMatrixWorld(true); },
    /** where the medal hangs, in the world (after at) */
    dada: (): V3 => a.localToWorld(v.set(...DADA).applyMatrix4(a.bone("chest"))).toArray() as V3,
    /** between its teeth, in the world (after at) */
    mulut: (): V3 => a.localToWorld(v.copy(MULUT).applyMatrix4(a.bone("head"))).toArray() as V3,
  });
};
