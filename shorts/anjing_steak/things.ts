// Anjing Steak · THE THINGS that move with the story: the big water dog (procedural-animals, drawn hair by hair) with its body, its belly and its mouth; the rest is Sculta (tools/props/anjing_*.sculta). Metres, y up.
import * as THREE from "three";
import { CAST_LAYER } from "../../kit/toon/glide";
import type { V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { realAnimal, type Mood } from "../../kit/toon/real_animals";

export const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("anjing_" + name, px); m.scale.setScalar(k); return m; };

/** metres of one of its metres: 0.84 m high, a head taller than the hips of a child */
export const BESAR = 1.2;
/** at rest: between its teeth, and where a medal lies on its chest (nose to +Z) */
const MULUT = new THREE.Vector3(0, 0.583, 0.7), DADA: V3 = [0, 0.54, 0.455];
export interface Anjing {
  p: V3; /** where it looks: 0 = to +Z (the lens), PI/2 = to +X */ yaw: number; clip: string; f: number; mood?: Mood; /** 0 lean … 1 very fat */ gemuk?: number; /** nose up (rad), over on its side */ pitch?: number; roll?: number;
}
const BULU = /* glsl */ `vec4 paint(vec3 p){ float dada = smoothstep(0.075, 0.02, abs(p.z)) * smoothstep(0.24, 0.33, p.x) * smoothstep(0.30, 0.36, p.y) * smoothstep(0.55, 0.47, p.y); vec3 c = mix(vec3(0.27, 0.19, 0.17), vec3(0.95, 0.90, 0.82), dada); return vec4(c, mix(0.62, 0.95, dada)); }`;
export const anjing = () => {
  const a = realAnimal("newfoundland", { size: BESAR, shells: 12, paint: BULU }), g = new THREE.Group(), v = new THREE.Vector3(), medali = benda("medali", 1 / BESAR); g.rotation.order = "YZX"; g.add(a); a.add(medali); medali.visible = false; medali.matrixAutoUpdate = false;
  const letak = new THREE.Matrix4().compose(new THREE.Vector3(...DADA), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, 0, 0)), new THREE.Vector3(0.74, 0.74, 0.74)); a.traverse((m) => m.layers.enable(CAST_LAYER));
  return Object.assign(g, {
    hewan: a, medali, speed: a.speed,
    at: (q: Anjing) => { g.position.set(...q.p); g.rotation.set(q.roll ?? 0, q.yaw - PI / 2, q.pitch ?? 0); const k = q.gemuk ?? 0; a.scale.set(BESAR, BESAR * (1 + 0.06 * k), BESAR * (1 + 0.95 * k)); a.at(q.clip, q.f, q.mood); if (medali.visible) { medali.matrix.multiplyMatrices(a.bone("chest"), letak); medali.matrixWorldNeedsUpdate = true; } g.updateMatrixWorld(true); },
    /** between its teeth, in the world (after at) */
    mulut: (): V3 => a.localToWorld(v.copy(MULUT).applyMatrix4(a.bone("head"))).toArray() as V3,
  });
};
