// Suara Krakatau · SMALL THINGS THAT MOVE: an opening in the clouds, the shock that runs out from the blast, the rings in a goblet, the way over the ocean, a splash.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { mesh } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { puff } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), Z = new THREE.Vector3(0, 0, 1), v3 = (p: V3) => new THREE.Vector3(...p);
const bare = <T extends THREE.Object3D>(m: T) => { m.castShadow = false; m.userData.noInk = m.userData.noAO = true; return m; };
/** a flat round opening; `face` = the way it looks */
export const opening = (r: number, p: V3, face: V3, color: string, glow = 1) => { const m = bare(mesh(new THREE.CircleGeometry(r, 48), toon({ color, glow, side: THREE.DoubleSide }), p)); m.quaternion.setFromUnitVectors(Z, v3(face).normalize()); return m; };

/** a hole in the clouds, r wide, that looks along `face`: `hole` is the opening, puffs lie round it. at(k, open): k 0 = no cloud yet, 1 = all there; the opening shows only when the lens flies in */
export const cloudHole = (r: number, p: V3, face: V3, o: { top?: string; low?: string; n?: number; seed?: number } = {}) => {
  const g = new THREE.Group(), q = rng(o.seed ?? 3), hole = opening(r, [0, 0, 0], [0, 0, 1], o.top ?? "#ffffff", 1), n = o.n ?? 16; g.add(hole);
  hole.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); // the opening itself draws nothing: the next place fades in over the sky behind it, not over a white disc
  g.position.set(...p); g.quaternion.setFromUnitVectors(Z, v3(face).normalize());
  const P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: o.top ?? "#ffffff", low: o.low ?? "#b8c4dc" }), a = (i / n) * 2 * PI + 0.3 * q(), d = r * (1.12 + 0.55 * q() * (i % 2)); m.position.set(Math.cos(a) * d, Math.sin(a) * d, -0.05 * r + 0.12 * r * q()); m.renderOrder = 51; (m.material as THREE.ShaderMaterial).depthTest = false; g.add(m); return { m, s: r * (1.05 + 0.75 * q()) }; });
  return Object.assign(g, { hole, at: (k: number, open: boolean) => { g.visible = k > 0.01; hole.visible = open; for (const p of P) { p.m.scale.set(p.s * k, p.s * k, 1); (p.m.material as THREE.ShaderMaterial).uniforms.uA.value = clamp(k * 1.4); } } });
};

/** the push of air made visible: a shell of light that runs out over the sea from the blast */
export const shock = () => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } },
    vertexShader: `varying vec3 vN, vWp; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uK; varying vec3 vN, vWp; void main(){ float e = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vWp))); float a = uK * (0.1 + 0.9 * pow(e, 3.0)); gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.42), vec3(1.0, 0.97, 0.9), e), a); }` });
  const s = bare(new THREE.Mesh(new THREE.SphereGeometry(1, 72, 40, 0, 2 * PI, 0, PI / 2), m)); s.renderOrder = 7; s.frustumCulled = false;
  return Object.assign(s, { at: (R: number, k: number) => { s.visible = R > 0 && k > 0.01; s.scale.setScalar(Math.max(0.01, R)); m.uniforms.uK.value = k; } });
};

/** the drink in a goblet, r wide: a flat disc (`hole`) with rings that tremble from the rim to the middle; at(s, k) */
export const drink = (r: number, color = "#e8a03c") => {
  const g = new THREE.Group(), hole = bare(mesh(new THREE.CircleGeometry(r, 40).rotateX(-PI / 2), toon({ color, glow: 0.45 }))), R = Array.from({ length: 4 }, () => { const m = bare(mesh(new THREE.TorusGeometry(1, 0.045, 6, 44).rotateX(PI / 2), toon({ color: "#fff3cf", glow: 0.9 }))); m.renderOrder = 60; g.add(m); return m; }); g.add(hole);
  return Object.assign(g, { hole, at: (s: number, k: number) => R.forEach((m, i) => { const u = (((s * 1.9 + i / 4) % 1) + 1) % 1; m.visible = k > 0.02; m.scale.set(r * (0.96 - 0.9 * u), r * 0.9 * k, r * (0.96 - 0.9 * u)); m.position.y = 0.004; }) });
};

/** the way between two places on the globe, drawn dash by dash in a low arc: at(k) shows its first part */
export const wayOver = (a: THREE.Vector3, b: THREE.Vector3, R: number, n = 17) => {
  const g = new THREE.Group(), w = a.angleTo(b), on = (u: number) => a.clone().multiplyScalar(Math.sin((1 - u) * w)).addScaledVector(b, Math.sin(u * w)).divideScalar(Math.sin(w)).normalize().multiplyScalar(R * (1.012 + 0.09 * Math.sin(PI * u))), m = toon({ color: "#ffe27a", glow: 0.9 }), D = Array.from({ length: n }, (_, i) => { const c = new THREE.QuadraticBezierCurve3(on((i + 0.18) / n), on((i + 0.5) / n), on((i + 0.82) / n)), q = mesh(new THREE.TubeGeometry(c, 6, 0.085, 8), m); q.castShadow = false; q.userData.noAO = true; g.add(q); return q; });
  inkAll(g, { px: 1.8, edges: false }); return Object.assign(g, { at: (k: number) => D.forEach((q, i) => (q.visible = k * n > i + 0.4)) });
};

/** something falls into the water: a crown of drops and two rings; at(age) */
export const plop = (r: number, seed = 4) => {
  const g = new THREE.Group(), q = rng(seed), drop = toon({ color: "#e4f8fb", glow: 0.4 }), B = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * PI + 0.3 * q(), m = mesh(new THREE.SphereGeometry(1, 10, 8), drop); m.castShadow = false; g.add(m); return { m, v: [Math.cos(a) * (0.5 + 0.7 * q()), 2.1 + 1.4 * q(), Math.sin(a) * (0.5 + 0.7 * q())] as V3, s: 0.05 + 0.07 * q() }; }), R = [0, 1].map(() => { const m = bare(mesh(new THREE.TorusGeometry(1, 0.05, 6, 48).rotateX(PI / 2), toon({ color: "#f4fdff", glow: 0.7, opacity: 0.99 }))); g.add(m); return m; }); inkAll(g, { px: 1.4, edges: false });
  return Object.assign(g, { at: (t: number) => { g.visible = t > 0 && t < 1.8; if (!g.visible) return; const w = Math.sqrt(r); for (const b of B) { const y = b.v[1] * w * t - 4.9 * t * t; b.m.visible = y > -0.05; b.m.position.set(b.v[0] * r * (0.6 + 1.4 * t), y, b.v[2] * r * (0.6 + 1.4 * t)); b.m.scale.setScalar(Math.max(0.001, b.s * r * 1.5)); } R.forEach((m, i) => { const u = t - 0.22 * i; m.visible = u > 0; const k = r * (0.4 + 1.9 * Math.max(0, u)); m.scale.set(k, r * 0.5, k); (m.material as THREE.ShaderMaterial).uniforms.uOpacity.value = clamp(1 - u / 1.5) * 0.99; }); } });
};
