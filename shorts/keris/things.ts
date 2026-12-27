// Keris · THINGS that change while one looks: the ball of fire, a torch on a pole, the keris in its three dresses, the bar of iron with the stone inside, the pieces it is folded from.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { LOOK_GLSL, toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { board, mesh } from "../../kit/toon/props";
import { fire, halo } from "../../kit/toon/fx";
import { shine } from "../../kit/toon/lamps";
import { put } from "../../kit/toon/player";

const PX = { px: 2.4, line: 1.1, angle: 36 };
/** the ball of fire from the sky: a drawn head of flame, R m wide, with a tail L m long that licks and tears. It lies along `from` (the way it came from) and turns its broad side to the lens. at(t, p, k) */
export const meteor = (R = 1.6, L = 13, from: V3 = [0.62, 0.72, -0.1]) => {
  const g = new THREE.Group(), u = { uT: { value: 0 }, uK: { value: 1 }, uRL: { value: new THREE.Vector2(R, L) }, uDir: { value: new THREE.Vector3(...from).normalize() } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: "uniform vec2 uRL; uniform vec3 uDir; varying vec2 v; void main(){ vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, s = normalize(cross(uDir, cameraPosition - c)); v = vec2(position.x * (uRL.y + 2.0 * uRL.x) - 1.6 * uRL.x, position.y * 5.0 * uRL.x); gl_Position = projectionMatrix * viewMatrix * vec4(c + uDir * v.x + s * v.y, 1.0); }",
    fragmentShader: /* glsl */ `uniform float uT, uK; uniform vec2 uRL; varying vec2 v;
  float h(float n){ return fract(sin(n * 91.7) * 4375.85); } float n1(float x){ float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
  float body(float k, float s){ float R = uRL.x * s, x = v.x, y = v.y; if (x < 0.0) return (R - length(vec2(x, y))) / uRL.x; if (x > uRL.y * k) return -1.0; float q = clamp(x / (uRL.y * k), 0.0, 1.0), side = y > 0.0 ? 1.0 : 7.0;                      // round in front, long tongues behind
    float lick = n1(x * 1.5 / uRL.x - uT * 13.0 + side * 9.0) * 0.75 + 0.35 * n1(x * 3.4 / uRL.x - uT * 21.0 + side * 3.0), w = R * pow(1.0 - q, 0.72) * (1.0 + (lick - 0.45) * 1.5 * smoothstep(0.0, 1.6 * R, x));
    return (w - abs(y + 0.22 * uRL.x * q * sin(x * 1.1 / uRL.x - uT * 8.0)) - 0.05 * uRL.x * q) / uRL.x; }
  void main(){ vec3 c = vec3(0.0); float a = 0.0;
    float f0 = body(1.0, 1.28), f1 = body(0.86, 1.08), f2 = body(0.62, 0.86), f3 = body(0.4, 0.62), f4 = body(0.2, 0.36), e;
    #define LAY(f, col) e = fwidth(f) + 1e-4; { float s = smoothstep(-e, e, f); c = mix(c, col, s); a = max(a, s); }
    LAY(f0, vec3(0.62, 0.17, 0.06)) LAY(f1, vec3(0.98, 0.33, 0.10)) LAY(f2, vec3(1.0, 0.56, 0.13)) LAY(f3, vec3(1.0, 0.81, 0.27)) LAY(f4, vec3(1.0, 0.97, 0.82))
    a *= uK; if (a < 0.01) discard; gl_FragColor = vec4(c, a); }` }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.noInk = m.userData.noAO = true; shine(m, { color: "#ff9a3c", strength: 1.3, reach: 26 }); const h = halo("#ffb055", 9 * R, 0.55); g.add(h, m);
  return Object.assign(g, { at: (t: number, p: V3, k = 1) => { g.visible = k > 0.01; g.position.set(...p); u.uT.value = t; u.uK.value = Math.min(1, k); m.userData.lampK = k; (h.material as THREE.ShaderMaterial).uniforms.uA.value = 0.55 * k; } });
};
/** a torch: bamboo, a cloth soaked in oil, a living flame; its foot at the origin, H m tall */
export const torch = (H = 1.9, seed = 2) => { const g = new THREE.Group(), f = put(fire(0.34, 0.62, { n: 4, seed }), [0, H - 0.03, 0]), b = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.03, 0.036, H, 12), toon({ color: "#c79a52" }), [0, H / 2, 0]), mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.2, 14), toon({ color: "#5a3a2a" }), [0, H - 0.05, 0])); for (const y of [0.45, 0.9, 1.35]) if (y < H - 0.2) b.add(mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 16).rotateX(Math.PI / 2), toon({ color: "#8f6a34" }), [0, y, 0])); inkAll(b, { px: 2 }); g.add(b, f, put(halo("#ffb766", 1.7, 0.45), [0, H + 0.2, 0.05])); return Object.assign(g, { at: (t: number, k = 1) => f.at(t, k) }); };

/** the keris: "hot" = fresh from the fire, "plain" = grey all over, "done" = black and silver. veins(k) = how bright they shine */
export const keris = (dress: "hot" | "plain" | "done" = "done", k = 1) => {
  const vein = toon({ color: "#eef3ff", spec: 1.1 }) as THREE.ShaderMaterial, g = model("keris", { px: 2.2, line: 1, angle: 40, hide: dress === "done" ? [] : ["pamor", "pamor_back"], mats: { blade_grey: dress === "hot" ? toon({ color: "#ff7a26", glow: 0.9 }) : toon({ color: dress === "plain" ? "#9aa1b4" : "#2b2c3c", spec: dress === "plain" ? 0.35 : 0.7 }), pamor: vein } }); if (dress === "hot") shine(g, { color: "#ff8a35", strength: 0.7, reach: 2.4, at: [0, 0.35, 0] });
  g.scale.setScalar(k); vein.uniforms.uGlow.value = 0.55; return Object.assign(g, { /** 0 = no veins yet, 1 = silver, more = they flash */ veins: (q: number) => { g.traverse((m) => { if (m.userData.paint === "pamor") m.visible = q > 0.02; }); vein.uniforms.uGlow.value = Math.min(1, 0.55 * q); } });
};
/** the bar on the anvil: n leaves one on the other, iron and the metal of the stone by turns (first = 1: the star metal lies below), L x W x H m; hot 0..1 */
export const lapisan = (n = 3, hot = 0, L = 0.46, W = 0.15, H = 0.12, first = 0) => {
  const g = new THREE.Group(), mixC = (a: string, b: string, q: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), q).getHexString()}`, iron = toon({ color: mixC("#4a4e60", "#ff6a1e", hot), glow: 0.88 * hot, spec: 0.5 }), star = toon({ color: mixC("#eef2fb", "#ffe08a", hot), glow: 0.88 * hot, spec: 0.9 });
  const h = H / n; for (let i = 0; i < n; i++) { const s = (i + first) % 2, q = n > 6 ? 0.25 : 1, d = 0.006 * q * Math.sin(i * 2.1), geo = new THREE.BoxGeometry(L + (s ? 0.014 * q : 0) + 0.02 * q * Math.sin(i * 1.7), h * 0.99, W + (s ? 0.012 : 0), 18, 1, 1), P = geo.attributes.position; for (let j = 0; j < P.count; j++) P.setY(j, P.getY(j) + 0.12 * h * n * 0.09 * Math.sin(P.getX(j) * 11 + 0.5)); geo.computeVertexNormals(); g.add(mesh(geo, s ? star : iron, [d, h * (i + 0.5), 0])); }
  inkAll(g, { px: n > 6 ? 1.6 : 2.2, line: n > 6 ? 0.8 : 1 }); if (hot > 0.3) shine(g, { color: "#ff8a35", strength: 0.75 * hot, reach: 2.4, at: [0, H, 0] }); return g;
};
/** makes a cold thing glow: bara(thing)(k), 0 = cold, 1 = as bright as the fire (dark iron turns orange, the star metal yellow); it is a lamp while it glows */
export const bara = (o: THREE.Object3D, reach = 2.4) => {
  // the paint of a model is shared by every copy of it: this one gets paint of its own, or every stone in the film would glow
  const L = new Map<THREE.ShaderMaterial, { mine: THREE.ShaderMaterial; c: THREE.Color; hot: THREE.Color; g: number }>(); o.traverse((m) => { const q = m as THREE.Mesh, a = q.material as THREE.ShaderMaterial; if (!q.isMesh || q.userData.isInk || !a?.uniforms?.uColor || !a.uniforms.uGlow) return; let e = L.get(a); if (!e) { const v = a.uniforms.uColor.value, c = new THREE.Color(v.r ?? v.x, v.g ?? v.y, v.b ?? v.z), g = a.uniforms.uGlow.value as number, mine = new THREE.ShaderMaterial({ defines: { ...a.defines }, vertexShader: a.vertexShader, fragmentShader: a.fragmentShader, lights: true, side: a.side, transparent: a.transparent, vertexColors: a.vertexColors }); mine.uniforms = { ...a.uniforms, uColor: { value: v.clone() }, uGlow: { value: g } }; mine.userData.toon = true; L.set(a, (e = { mine, c, hot: new THREE.Color().setStyle(c.r + c.g + c.b > 1.9 ? "#ffd873" : "#ff6a1e", THREE.LinearSRGBColorSpace), g })); } q.material = e.mine; });
  shine(o, { color: "#ff8a35", strength: 0.75, reach }); return (k: number) => { o.userData.lampK = k; L.forEach(({ mine: a, c, hot, g }) => { const v = a.uniforms.uColor.value, [r, q, b] = [c.r + (hot.r - c.r) * k, c.g + (hot.g - c.g) * k, c.b + (hot.b - c.b) * k]; if (v.isColor) v.setRGB(r, q, b, THREE.LinearSRGBColorSpace); else v.set(r, q, b); a.uniforms.uGlow.value = g + (0.9 - g) * k; }); };
};
/** the cap of a nobleman, black with ribs of gold: the stone gets one with its title */
export const topi = () => { const g = new THREE.Group(), n = 14, black = toon({ color: "#231f30", spec: 0.3 }), gold = toon({ color: "#f2c24a", spec: 0.8 }); g.add(mesh(new THREE.CylinderGeometry(0.135, 0.165, 0.2, 36), black, [0, 0.1, 0]), mesh(new THREE.TorusGeometry(0.166, 0.014, 8, 40).rotateX(Math.PI / 2), gold, [0, 0.012, 0]), mesh(new THREE.TorusGeometry(0.136, 0.012, 8, 40).rotateX(Math.PI / 2), gold, [0, 0.198, 0]), mesh(new THREE.SphereGeometry(0.026, 16, 12).scale(1, 1.3, 0.6), toon({ color: "#d8263c", spec: 1 }), [0, 0.085, 0.158])); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, m = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.196, 6), gold, [0.153 * Math.sin(a), 0.105, 0.153 * Math.cos(a)]); m.rotation.set(-0.15 * Math.cos(a), 0, 0.15 * Math.sin(a)); m.userData.noInk = true; g.add(m); } inkAll(g, { px: 2, line: 0.9 }); return g; };
/** a stick of bamboo with a notch for every year */
export const tongkat = (n = 13) => { const g = new THREE.Group(), dark = toon({ color: "#5a3a22" }); g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.78, 14), toon({ color: "#e2bd6a" }), [0, 0.36, 0])); for (let i = 0; i < n; i++) g.add(mesh(new THREE.TorusGeometry(0.0265, 0.0052, 6, 18).rotateX(Math.PI / 2), dark, [0, 0.13 + 0.046 * i, 0])); inkAll(g, { px: 2, edges: false }); return g; };
/** ingots of factory nickel, white and all alike, in a crate */
export const nikel = (n = 9) => { const g = new THREE.Group(), m = toon({ color: "#e9eef6", spec: 0.9 }), geo = new THREE.CylinderGeometry(0.075, 0.1, 0.3, 4, 1).rotateY(Math.PI / 4).rotateZ(Math.PI / 2).scale(1, 0.62, 0.9); for (let i = 0; i < n; i++) g.add(mesh(geo, m, [-0.17 + 0.34 * (i % 2), 0.05 + 0.075 * Math.floor(i / 6), -0.17 + 0.165 * (Math.floor(i / 2) % 3)])); inkAll(g, { px: 1.9 }); return g; };
export const PXT = PX; void LOOK_GLSL; void board;
/** a bolt of lightning from a to b, jagged, with two side arms; it glows by itself and is a lamp: at(k), 0 = gone, 1 = full */
export const petir = (a: V3, b: V3, seed = 3, w = 0.16) => {
  let q = seed; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647), g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#f6f9ff", side: THREE.DoubleSide, toneMapped: false }), line = (p: V3, e: V3, n: number, k: number) => { const P: V3[] = [], d = [e[0] - p[0], e[1] - p[1]], l = Math.hypot(d[0], d[1]), s = [-d[1] / l, d[0] / l]; for (let i = 0; i <= n; i++) { const u = i / n, o = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (0.05 + 0.06 * r()) * l; P.push([p[0] + (e[0] - p[0]) * u + s[0] * o, p[1] + (e[1] - p[1]) * u + s[1] * o, p[2] + (e[2] - p[2]) * u]); } const v: number[] = [], ix: number[] = []; P.forEach((c, i) => { const t = k * (1 - 0.92 * (i / n)); v.push(c[0] - t, c[1] + 0.4 * t, c[2], c[0] + t, c[1] - 0.4 * t, c[2]); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }); const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(ix); const o = new THREE.Mesh(geo, m); o.userData.noInk = o.userData.noAO = true; o.castShadow = false; g.add(o); return P; };
  const P = line(a, b, 9, w); for (const [i, x] of [[3, 2.6], [5, -2.2]] as const) line(P[i], [P[i][0] + x, P[i][1] - 2.4, P[i][2]], 5, 0.6 * w); const h = halo("#cfdcff", 1, 0.8); h.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.2); h.scale.setScalar(1.3 * Math.hypot(b[0] - a[0], b[1] - a[1])); g.add(h); return Object.assign(g, { at: (k: number) => { g.visible = k > 0.12; h.visible = k > 0.12; } });
};
