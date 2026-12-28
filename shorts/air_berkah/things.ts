// Air Berkah · THE THINGS that move with the story: the spring and its puddle, the glass, the drops with faces, the hose. Everything solid is Sculta (tools/props/air_*.sculta and older ones). Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { wet } from "../../kit/toon/wet";
import { balls } from "../api_dinamit/sets";
import { tetes, type Mood } from "../gelas_api/things";

export const PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const BENING = () => toon({ color: "#7fd4ff", shade: "#5ab8f0", spec: 1, glow: 0.45, opacity: 0.5 });
/** the edge of a glass: thin where one looks through it, a blue line where its wall turns away. The glass never hides what stands behind it (no depth, drawn last) */
const TEPI = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec3 vN, vV; void main(){ float e = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(mix(vec3(0.72, 0.9, 1.0), vec3(0.13, 0.36, 0.55), smoothstep(0.5, 0.8, e)), mix(0.16, 0.9, smoothstep(0.5, 0.85, e))); }" });
/** a glass of clear water: isi(0..1) = how full */
export const gelas = (k = 1) => { const g = model("air_gelas", { px: 2, line: 1.1, angle: 50, mats: { glass: toon({ color: "#d6f1ff", shade: "#b4e0f6", spec: 1, glow: 0.4, opacity: 0.17 }), water: BENING(), rim_white: toon({ color: "#f4fcff", glow: 0.5 }) } }), air: THREE.Object3D[] = []; g.scale.setScalar(k); g.traverse((o) => { if (o.userData.paint === "water") air.push(o); }); g.traverse((o) => { const m = o as THREE.Mesh, p = o.userData.paint; if (p !== "glass" && p !== "water") return; m.castShadow = false; m.renderOrder = p === "glass" ? 61 : 60; if (p === "glass") m.material = TEPI(); else (m.material as THREE.Material).depthWrite = false; }); return Object.assign(g, { isi: (u: number) => air.forEach((o) => { o.visible = u > 0.02; o.scale.y = Math.max(0.01, u); }) }); };
export const benda = (name: string, k = 1) => { const m = model(name, PX); m.scale.setScalar(k); return m; };

/** a round edge that wanders: the outline of the puddle, 1 = its radius */
const tepi = (n: number, seed: number) => { const w = noise({ seed, freq: 0.9 }); return Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [a, 1 + 0.16 * w(Math.cos(a) * 1.6, Math.sin(a) * 1.6)] as [number, number]; }); };
export const GENANG: [number, number] = [1.12, 0.78];
/** the puddle and the spring in it, at the origin. at(t, besar 0..1 = how far the water has spread, deras 0..1 = how high the spring jumps, tenang = no rings) */
export const sumber = () => {
  const g = new THREE.Group(), E = tepi(72, 5), shape = new THREE.Shape(E.map(([a, r]) => new THREE.Vector2(r * GENANG[0] * Math.cos(a), r * GENANG[1] * Math.sin(a)))), geo = new THREE.ShapeGeometry(shape, 1);
  const air = new THREE.Mesh(new THREE.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2), toon({ color: "#69c4ea", shade: "#3a93c9", spec: 0.6, glow: 0.12, opacity: 0.8 })), pinggir = new THREE.Mesh(new THREE.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2), toon({ color: "#6b4630" })), film = wet(geo, 0.071);
  air.position.y = 0.068; pinggir.position.y = 0.056; for (const m of [air, pinggir]) { m.userData.noInk = true; m.castShadow = false; m.renderOrder = 1; }
  // the spring: a dome of water that swells, beads that leap out of it and fall back
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: "#a5e6fb", shade: "#4fb0e2", spec: 1, glow: 0.2, opacity: 0.86 })), N = 70, b = balls(N, toon({ color: "#d9f5ff", shade: "#79c6ea", spec: 1, glow: 0.35 })), r = rng(9), L = Array.from({ length: N }, () => ({ a: 6.283 * r(), v: 0.55 + 0.45 * r(), p: r(), s: 0.6 + 0.7 * r(), w: 0.25 + 0.75 * r() }));
  const cincin = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2), toon({ color: "#e9faff", glow: 0.5, opacity: 0.6 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.renderOrder = 3; g.add(m); return m; });
  kubah.userData.noInk = true; g.add(pinggir, air, film, kubah, b.g);
  return Object.assign(g, { at: (t: number, besar: number, deras: number, mirror = 0.75) => {
    const k = Math.max(0.001, besar); g.visible = besar > 0.004 || deras > 0.01; air.visible = pinggir.visible = besar > 0.004; air.scale.set(k, 1, k); pinggir.scale.set(k + 0.07 * sm(0, 0.2, k), 1, k + 0.09 * sm(0, 0.2, k)); film.scale.set(k, k, 1); film.at(t, mirror * sm(0.15, 0.6, besar), 0, 0.3);
    const h = 0.42 * deras, R = 0.035 + 0.1 * deras; kubah.visible = deras > 0.02; kubah.position.y = 0.06; kubah.scale.set(R * (1 + 0.08 * Math.sin(9 * t)), 0.3 * h * (1 + 0.16 * Math.sin(13 * t) + 0.1 * Math.sin(29 * t)) + 0.012, R * (1 + 0.08 * Math.cos(9 * t)));
    const G = 9.8, V = Math.sqrt(2 * G * Math.max(0.001, h)), T = (2 * V) / G; L.forEach((q, i) => { const u = (((t / T + q.p) % 1) + 1) % 1, a = u * T * q.v, y = q.v * V * a - 0.5 * G * a * a, d = (0.35 + 1.5 * q.w) * a * (0.3 + 0.7 * deras); b.set(i, [Math.cos(q.a) * d, 0.07 + Math.max(0, y), Math.sin(q.a) * d], deras > 0.02 && u < 0.97 ? 0.0135 * q.s * (0.5 + 0.6 * deras) : 0, 1.5, 0); });
    cincin.forEach((m, i) => { const u = (((t * 0.55 + i / 4) % 1) + 1) % 1, R2 = mix(0.1, 0.72, u) * k; m.visible = deras > 0.03 && besar > 0.12; m.position.y = 0.074; m.scale.set(R2, 1, R2 * 0.7); (m.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.6 * (1 - u) * sm(0, 0.15, u) * Math.min(1, deras * 3); }); } });
};

/** beads of water flung from a point: at(age): n beads, each with its own way. dir = the middle of the way, v = m/s, lebar = how wide */
export const cipratan = (n: number, dir: V3, v: number, lebar: number, seed = 3, size = 0.016) => { const r = rng(seed), b = balls(n, toon({ color: "#cdefff", shade: "#6fc0ea", spec: 1, glow: 0.3 })), L = Array.from({ length: n }, () => ({ d: dir.map((q) => q + lebar * (r() - 0.5) * 2) as V3, v: v * (0.6 + 0.6 * r()), s: size * (0.6 + 0.9 * r()) })); b.g.frustumCulled = false; return Object.assign(b.g, { at: (p: V3, age: number, lantai = 0.07) => { b.g.visible = age > 0 && age < 1.6; if (b.g.visible) L.forEach((q, i) => { const y = p[1] + q.d[1] * q.v * age - 4.9 * age * age; b.set(i, [p[0] + q.d[0] * q.v * age, y, p[2] + q.d[2] * q.v * age], y > lantai ? q.s : 0, 1.3, 0); }); } }); };
/** a stream of beads from a nozzle that never stops: dir (its length = m/s), k = how strong. Falls under its weight; ends at the ground or after `jauh` metres */
export const pancaran = (n: number, size: number, seed = 5) => { const r = rng(seed), b = balls(n, toon({ color: "#bfeaff", shade: "#5cb4e6", spec: 1, glow: 0.3 })), L = Array.from({ length: n }, (_, i) => ({ p: (i + r()) / n, e: [r() - 0.5, r() - 0.5, r() - 0.5], s: 0.7 + 0.6 * r() })); return Object.assign(b.g, { at: (t: number, p: V3, dir: V3, k: number, o: { lama?: number; lebar?: number; lantai?: number } = {}) => { const T = o.lama ?? 0.7, w = o.lebar ?? 0.05; b.g.visible = k > 0.01; if (!b.g.visible) return; L.forEach((q, i) => { const a = (((t / T + q.p) % 1) + 1) % 1 * T, P = dir.map((d, j) => p[j] + (d + w * q.e[j] * 2 * Math.hypot(...dir)) * a - (j === 1 ? 4.9 * a * a : 0)) as V3; b.set(i, P, P[1] > (o.lantai ?? 0.02) ? size * q.s * k * sm(0, 0.03, a) : 0, 2.1, 0); }); } }); };

// ---------- the drops with faces: the crew of the water of gelas_api, smaller ----------
export const TETES = 0.158;
export const barisan = (n: number, moods: Mood[]) => { const g = new THREE.Group(), L = Array.from({ length: n }, () => { const d = tetes(moods); d.scale.setScalar(TETES); g.add(d); return d; }); return Object.assign(g, { L }); };
