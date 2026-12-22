// Sapi bermata · THE BEASTS: a cow with two eyes painted on its rump (and a tail that can be drawn aside), a lion, and the seat of a pair of trousers.
import * as THREE from "three";
import { toon } from "../../kit/toon/look";
import { realAnimal } from "../../kit/toon/real_animals";
import { inkAll } from "../../kit/toon/ink";
import { mesh } from "../../kit/toon/props";

type M = THREE.ShaderMaterial;
/** two painted eyes on whatever wears `aRest` (x = depth, y = up, z = across). R = radius, c = [half the way between them, height], at = they lie only where x is under this */
const PAINT = /* glsl */ `varying vec3 vRest; uniform vec2 uShow, uEyeC, uPeep; uniform float uEyeR, uEyeX, uWet;
vec4 eyePaint(vec3 p){
  vec4 o = vec4(0.0); if (p.x > uEyeX) return o;
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1.0 : 1.0, show = i == 0 ? uShow.x : uShow.y; vec2 q = (vec2(p.z, p.y) - vec2(s * uEyeC.x, uEyeC.y)) / uEyeR;
    float rough = 0.10 * sin(q.x * 17.0 + q.y * 5.0) + 0.06 * sin(q.x * 41.0), wipe = -q.y * 0.9 + q.x * s * 0.3 + rough;   // the brush goes from the top down
    if (wipe > mix(-1.8, 1.8, show)) continue;
    float d = length(q * vec2(1.0, 0.92)), aa = fwidth(d) + 0.004;
    vec3 c = mix(vec3(0.09, 0.06, 0.08), vec3(1.0, 0.985, 0.95), 1.0 - smoothstep(0.83 - aa, 0.83, d));
    vec2 e = q - uPeep; float pd = length(e * vec2(1.0, 0.86)); c = mix(c, vec3(0.09, 0.06, 0.08), 1.0 - smoothstep(0.47 - aa, 0.47, pd)); c = mix(c, vec3(1.0), 1.0 - smoothstep(0.15 - aa, 0.15, length(e - vec2(-0.16, 0.2))));
    float a = 1.0 - smoothstep(1.0 - aa, 1.0, d);
    float an = atan(q.x, q.y), lash = step(abs(an), 1.15) * smoothstep(0.10, 0.05, abs(fract(an / 0.46 + 0.5) - 0.5) * 0.46 * d) * (1.0 - smoothstep(1.2, 1.24, d)); // lashes
    if (a < lash) { a = lash; c = vec3(0.09, 0.06, 0.08); }
    o = mix(o, vec4(c, 1.0), a);
  }
  return o;
}`;
export const paintable = (m: M, o: { c: [number, number]; r: number; x: number }) => {
  const u = { uShow: { value: new THREE.Vector2(0, 0) }, uPeep: { value: new THREE.Vector2(0, 0) }, uEyeC: { value: new THREE.Vector2(...o.c) }, uEyeR: { value: o.r }, uEyeX: { value: o.x } };
  Object.assign(m.uniforms, u);
  const V = m.vertexShader.replace("void main(){", "attribute vec3 aRest; varying vec3 vRest; void main(){ vRest = aRest;"), key = "vec3 base = uColor * tx.rgb * vCol,", F = m.fragmentShader.replace("void main(){", `${PAINT}\nvoid main(){`).replace(key, "vec4 ey = eyePaint(vRest); vec3 base = mix(uColor * tx.rgb * vCol, ey.rgb, ey.a),");
  if (!m.fragmentShader.includes(key)) throw new Error("the toon shader changed: no base colour to paint on");
  m.vertexShader = V; m.fragmentShader = F;
  return u;
};

export const COW = 0.75, EYE = { c: [0.2, 1.1] as [number, number], r: 0.185 };
type From = [string, number, number];
type Clip = "idle" | "walk" | "run" | "far";
/** the same two eyes, dyed into the hair */
const DYE = PAINT.replace("varying vec3 vRest; ", "").replace("eyePaint(vec3 p){", "paint(vec3 p){");
/** show = how much of the left and right eye is painted. pose(clip, frame, tail): tail = rad, drawn to the side */
export const cow = (o: { far?: boolean; tint?: [number, number, number]; size?: number; shells?: number } = {}) => {
  const u = { uShow: { value: new THREE.Vector2() }, uPeep: { value: new THREE.Vector2() }, uEyeC: { value: new THREE.Vector2(...EYE.c) }, uEyeR: { value: EYE.r }, uEyeX: { value: -0.6 } };
  const a = realAnimal(o.far ? "cow_far" : "cow", { size: o.size ?? COW, shells: o.shells ?? 16, paint: DYE, uniforms: u, tint: o.tint });
  return Object.assign(a, { pose: (c: Clip, f: number, tail = 0, from?: From) => a.at(c === "far" ? "idle" : c, f, { tail, pupil: 0.5, from }), show: (l: number, r: number) => u.uShow.value.set(l, r), peep: (x: number, y: number) => u.uPeep.value.set(x, y) });
};

export const LION = 0.75;
/** look = [across, up] of its eyes; small = its pupils, 1 = wide open; wide = how far it stares */
export const lion = () => {
  const a = realAnimal("lion", { size: LION, shells: 18 });
  return Object.assign(a, { pose: (c: string, f: number, o: { wide?: number; look?: [number, number]; small?: number; from?: From } = {}) => a.at(c, f, { from: o.from, look: [0.4 * (o.look?.[0] ?? 0), 0.3 * (o.look?.[1] ?? 0)], pupil: o.small ?? 0.6, eye: 1 + 0.22 * (o.wide ?? 0) }) });
};

/** the seat of a man who bends over, towards +z: two round halves, two legs, a belt */
export const seat = (color = "#7a4fb0") => {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 64, 48), P = geo.attributes.position, R = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), groove = z > 0 ? 0.09 * Math.exp(-((x / 0.09) ** 2)) * Math.max(0, 0.75 - y * 0.5) : 0;
    P.setXYZ(i, x * 0.37, y * 0.31, z * 0.27 * (1 - groove));
    R.set([-P.getZ(i), P.getY(i), P.getX(i)], i * 3);
  }
  geo.computeVertexNormals(); geo.setAttribute("aRest", new THREE.BufferAttribute(R, 3));
  const m = toon({ color }), eyes = paintable(m, { c: [0.163, 0.03], r: 0.135, x: 0 }), body = mesh(geo, m, [0, 0.58, 0]);
  g.add(body);
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.46, 24), toon({ color }), [s * 0.18, 0.27, -0.02]), mesh(new THREE.SphereGeometry(0.11, 20, 12).scale(1, 0.55, 1.5), toon({ color: "#4a2c22" }), [s * 0.19, 0.05, -0.03]));
  inkAll(g, { px: 3.4, edges: false });
  return Object.assign(g, { show: (l: number, r: number) => eyes.uShow.value.set(l, r), body });
};

/** the big paint brush: from the hand to the tip */
export const brush = (L = 0.46) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.017, 0.024, L * 0.6, 16), toon({ color: "#c98a4a" }), [0, L * 0.25, 0]), mesh(new THREE.CylinderGeometry(0.036, 0.03, L * 0.16, 18), toon({ color: "#c9ccd2", spec: 0.6 }), [0, L * 0.62, 0]), mesh(new THREE.CylinderGeometry(0.022, 0.044, L * 0.3, 18), toon({ color: "#1f1820" }), [0, L * 0.85, 0]));
  inkAll(g, { px: 2.6, edges: false });
  const up = new THREE.Vector3(0, 1, 0);
  return Object.assign(g, { from: (hand: [number, number, number], tip: [number, number, number]) => { g.position.set(...hand); g.quaternion.setFromUnitVectors(up, new THREE.Vector3(...tip).sub(g.position).normalize()); } });
};
