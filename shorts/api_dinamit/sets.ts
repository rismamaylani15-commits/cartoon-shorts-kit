// Api dilawan dinamit · THE WORLDS: an oil field in the desert, closed by dunes and tables of rock, and the inside of a blast. And the big moving things: fire, oil, water.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, rng, signTex } from "../../kit/toon/tex";
import { cloud, puff, skyDome } from "../../kit/toon/world";
import { board, contact, mesh, wood } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { put } from "../../kit/toon/player";
import { hills, land, mesa, rock } from "../../kit/toon/terrain";
import { noise, wobble } from "../../kit/noise";

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), frac = (v: number) => v - Math.floor(v);
export const MOUTH = 1.0; // the pipe of the well ends here (m)

// ---------- fire, oil, water ----------
/** many balls in one draw: at(i) gives place, size and stretch; `hull` = the dark line round the whole heap */
const balls = (n: number, m: THREE.Material, hull?: string) => {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 18, 12), im = new THREE.InstancedMesh(geo, m, n), q = new THREE.Object3D(),
    back = hull ? new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: hull, side: THREE.BackSide }), n) : null;
  im.frustumCulled = false; g.add(im); g.userData.noInk = g.userData.noAO = true;
  if (back) { back.frustumCulled = false; g.add(back); }
  const set = (i: number, p: V3, r: number, sy = 1, line = 0.05) => {
    q.position.set(...p); const s = Math.max(1e-4, r);
    q.scale.set(s, s * sy, s); q.updateMatrix(); im.setMatrixAt(i, q.matrix);
    if (back) { const e = r > 0.01 ? line : 0; q.scale.set(s + e, s * sy + e, s + e); q.updateMatrix(); back.setMatrixAt(i, q.matrix); back.instanceMatrix.needsUpdate = true; }
    im.instanceMatrix.needsUpdate = true;
  };
  return { g, im, set };
};
/** the paint of a flame: white-yellow where it looks at us, orange at the rim, red towards `top` (m) */
const flameMat = (top: number, foot = 0) => new THREE.ShaderMaterial({
  uniforms: { uTop: { value: top }, uFoot: { value: foot } },
  vertexShader: `varying vec3 vN, vW; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vN, vW; uniform float uTop, uFoot; void main(){ float f = max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0), h = clamp((vW.y - uFoot) / (uTop - uFoot), 0.0, 1.0);
  float k = f * (1.12 - 0.62 * h); vec3 c = mix(vec3(0.86, 0.17, 0.05), vec3(0.98, 0.42, 0.07), smoothstep(0.18, 0.24, k)); c = mix(c, vec3(1.0, 0.68, 0.13), smoothstep(0.46, 0.52, k)); c = mix(c, vec3(1.0, 0.92, 0.5), smoothstep(0.78, 0.84, k)); gl_FragColor = vec4(c, 1.0); }`,
});
/** the pillar of fire on the well, as high as a house, with its black smoke. power 0 = out */
export const pillar = (H = 14) => {
  const gust = wobble(3, 0.02), flick = noise({ seed: 21, freq: 0.9, octaves: 2 });
  const g = new THREE.Group(), N = 110, f = balls(N, flameMat(H + 1, 1), "#7a1a10"), r = rng(5), S = Array.from({ length: N }, () => [r(), r() * 2 * PI, r(), 0.75 + 0.5 * r()]),
    P = Array.from({ length: 16 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), top: "#5b4a52", low: "#2c2229" }); g.add(m); return { m, k: i / 16, x: r() - 0.5 }; });
  g.add(f.g); g.userData.noInk = true;
  return Object.assign(g, { at: (t: number, power: number) => {
    g.visible = power > 0.01;
    S.forEach(([a, w, d, s], i) => {
      const k = frac(a + t * (0.62 + 0.16 * d)), wide = 0.16 + 1.75 * Math.sin(PI * Math.min(1, k * 0.86 + 0.02)) ** 0.9 * (0.35 + 0.65 * k) , sway = 1.5 * k * gust(t * 30 - k * 26), lick = 1 + 0.28 * flick(i * 3.1, t * 1.6);
      f.set(i, [Math.cos(w + t * 1.4) * wide * 0.62 * power + sway, MOUTH + 0.15 + H * power * k ** 1.05, Math.sin(w + t * 1.4) * wide * 0.62 * power], s * (0.2 + 1.05 * Math.sin(PI * k ** 0.62)) * power * (1 - 0.35 * k) * lick, 1.55, 0.07);
    });
    P.forEach(({ m, k, x }) => { const u = frac(k + t * 0.16), z = 2.2 + 3.6 * u; m.position.set(6 * u + 1.6 * x + 0.5 * Math.sin(t + k * 9), MOUTH + H * 0.86 + 11 * u, -1.5); m.scale.set(z * 1.5, z * 1.5, 1); (m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.95 * power * clamp(u * 7) * clamp((1 - u) * 3); });
  } });
};
export const OIL = () => toon({ color: "#2b1d1c", shade: "#0f0a10", spec: 0.9, coat: false });
/** oil that shoots out of the well: a column, a crown of falling drops, a pool. h = height over the mouth (m), from = the height of the mouth */
export const gusher = () => {
  const thick = noise({ seed: 31, freq: 0.6, octaves: 2 });
  const g = new THREE.Group(), m = OIL(), C = 46, N = 150, col = balls(C, m), drops = balls(N, m), r = rng(12), S = Array.from({ length: N }, () => [r(), r() * 2 * PI, 0.5 + 0.8 * r(), r()]);
  g.add(col.g, drops.g); g.userData.noInk = true;
  return Object.assign(g, { at: (t: number, h: number, from = MOUTH) => {
    g.visible = h > 0.02;
    for (let i = 0; i < C; i++) { const k = i / C, y = k * h; col.set(i, [0.05 * Math.sin(y * 3 - t * 16) * k, from - 0.1 + y, 0.05 * Math.cos(y * 2.6 - t * 14) * k], (0.17 + 0.16 * k + 0.13 * thick(y - t * 7, 3)) * Math.min(1, 0.4 + h / 3), 1.6); }
    S.forEach(([a, w, v, z], i) => { const T = 0.35 + 0.3 * Math.sqrt(h * 1.2), u = frac(a + t / (T * 2)) * T * 2, vy = Math.sqrt(Math.max(0, h)) * 0.75, y = from + h * (0.86 + 0.14 * z) + vy * u - 4.9 * u * u, d = v * u * (0.35 + 0.17 * h); drops.set(i, [Math.cos(w) * d, Math.max(0.03, y), Math.sin(w) * d], y < 0.03 ? 0 : (0.05 + 0.1 * z) * Math.min(1, 0.3 + h / 2), 1.35); });
  } });
};
/** a jet of water from a to b, top H over the straight line; drops run along it, spray where it lands. on 0..1 = how far it has come */
export const jet = (a: V3, b: V3, H: number, r = 0.05, seed = 1) => {
  const g = new THREE.Group(), N = 54, w = balls(N, toon({ color: "#7fd0f5", shade: "#4b9fd6", glow: 0.45, coat: false })), P = [0, 1, 2, 3].map((i) => { const m = puff({ seed: 1 + ((i + seed) % 4), top: "#ffffff", low: "#cfdbe8" }); g.add(m); return m; }), at = (k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 4 * H * k * (1 - k), a[2] + (b[2] - a[2]) * k];
  g.add(w.g); g.userData.noInk = true;
  return Object.assign(g, { at: (t: number, on: number) => {
    g.visible = on > 0.005;
    for (let i = 0; i < N; i++) { const k = frac(i / N + t * 1.1), p = at(k); w.set(i, [p[0] + 0.05 * k * Math.sin(i * 7), p[1] + 0.05 * k * Math.cos(i * 5), p[2]], k > on ? 0 : r * (0.8 + 1.5 * k + 0.4 * Math.sin(i * 3)), 1); }
    P.forEach((m, i) => { const u = frac(i / 4 + t * 1.3 + seed * 0.3), s = (0.35 + 1.3 * u) * r * 14; m.position.set(b[0] + 0.3 * Math.sin(i * 4 + seed), b[1] + 0.9 * u, b[2] + 0.25); m.scale.set(s, s, 1); (m.material as THREE.ShaderMaterial).uniforms.uA.value = 0.85 * clamp((on - 0.95) * 20) * clamp(u * 6) * clamp((1 - u) * 2); });
  } });
};

// ---------- the desert ----------
export const BAGS = 9.55;
/** an oil derrick of timber, H m high */
const derrick = (H: number) => {
  const g = new THREE.Group(), m = wood("#8a5a3c"), bar = (a: V3, b: V3, r: number) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), q = mesh(new THREE.BoxGeometry(r, A.distanceTo(B), r), m); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(q); },
    c = (i: number, k: number): V3 => [(i === 0 || i === 3 ? -1 : 1) * H * (0.17 - 0.13 * k), H * k, (i < 2 ? 1 : -1) * H * (0.17 - 0.13 * k)];
  for (let i = 0; i < 4; i++) { bar(c(i, 0), c(i, 1), 0.2); for (let k = 0; k < 5; k++) { bar(c(i, k / 5), c((i + 1) % 4, k / 5), 0.13); bar(c(i, k / 5), c((i + 1) % 4, (k + 1) / 5), 0.1); } }
  g.add(mesh(new THREE.BoxGeometry(H * 0.11, 0.3, H * 0.11), m, [0, H, 0]));
  return g;
};
const cactus = (h: number) => {
  const g = new THREE.Group(), m = toon({ color: "#5d9a4a", shade: "#2f6650", coat: "leaf" }), arm = (s: number, y: number, up: number) => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, y, 0], [s * h * 0.2, y, 0], [s * h * 0.25, y + 0.1 * h, 0], [s * h * 0.25, y + up, 0]].map((p) => new THREE.Vector3(...(p as V3)))), 20, h * 0.055, 12), m), mesh(new THREE.SphereGeometry(h * 0.055, 14, 10), m, [s * h * 0.25, y + up, 0]));
  g.add(mesh(new THREE.CapsuleGeometry(h * 0.08, h * 0.86, 8, 16), m, [0, h * 0.5, 0])); arm(1, h * 0.42, h * 0.3); arm(-1, h * 0.55, h * 0.22);
  return g;
};
const RED = { color: "#d98a5a", shade: "#94504a" };
export const gurun = () => {
  const g = new THREE.Group(), sky = skyDome(), sand = land({ paint: "desert", color: "#ffdba8", shade: "#b57a62", height: hills({ at: [0, 4] }) });
  g.add(sky, sand, cloud([-90, 62, -190], 60, 2), cloud([70, 78, -210], 74, 1), cloud([20, 46, -230], 44, 3));
  const far = new THREE.Group().add(mesa([-62, -1, -120], 26, 34, 1, RED), mesa([38, -1, -150], 30, 27, 4, RED), mesa([96, -1, -100], 24, 38, 7, RED), mesa([-120, -1, -60], 24, 30, 9, RED), mesa([0, -1, -190], 40, 22, 3, RED), put(derrick(13), [-15, 0.2, -26]), put(derrick(11), [17, 0.3, -34], 0.4), put(derrick(12), [-34, 1, -48], 0.7));
  inkAll(far, { px: 1.8, edges: false });
  const near = new THREE.Group().add(rock([-4.6, 0.1, -3.4], [1.0, 0.7, 0.8], 3, RED), rock([5.4, 0.15, -4.6], [1.5, 1.1, 1.1], 5, RED), rock([-6.6, 0.1, 2.4], [0.8, 0.55, 0.7], 8, RED), rock([7.3, 0, 8.6], [0.8, 0.6, 0.7], 6, RED), rock([-4.4, 0, 9.0], [0.5, 0.35, 0.4], 2, RED),
    put(cactus(2.6), [-6.4, 0, -5.5], 0.3), put(cactus(1.9), [8.0, 0, -2.0], -0.4), put(cactus(2.2), [-5.6, 0, 7.4], 0.2));
  // the ruins of the first derrick round the well
  const burnt = toon({ color: "#4a3a3c", coat: "wood", flat: true });
  for (const [p, r, L] of [[[-1.5, 0.5, -0.6], [0.2, 0.3, 1.0], 2.8], [[1.7, 0.55, -0.9], [0.1, 0.5, -0.95], 3.0], [[1.35, 0.14, 0.5], [0, 0.7, 1.5], 1.8], [[-1.55, 0.12, 0.7], [0, -0.5, 1.52], 1.6], [[0.4, 0.8, -1.6], [0.5, 0, 0.3], 2.6]] as [V3, V3, number][]) near.add(mesh(new THREE.BoxGeometry(0.17, L, 0.17), burnt, p, r));
  inkAll(near, { px: 2.4, edges: true });
  g.add(far, near, model("wellhead", { px: 2.8 }), contact(0, 0, 1.5, 0.01, 0.5, 1.4));
  // the trucks of the field, parked behind (threejs-worldgen)
  for (const [n, p, turn, k] of [["tank_truck", [-1.9, 0, -8.2], -1.45, 0.55], ["machine_truck", [4.6, 0, -11], 1.5, 0.55], ["pickup", [-3.9, 0, -4.4], 0.75, 0.55]] as [string, V3, number, number][]) { const v = model(n, { px: 1.9, line: 1.2 }); v.scale.setScalar(k); g.add(put(v, p, turn)); }
  // a wall of sand bags, every one filled a little differently
  const bags = new THREE.Group(), lump = noise({ seed: 6, freq: 1.3 });
  for (let y = 0; y < 2; y++) for (let i = 0; i < 6 - y; i++) { const b = model("sandbag", { px: 2.4, angle: 60 }), k = lump(i * 3.7, y * 5.1), q = lump(y * 4.3 + 9, i * 2.9); b.position.set(-1.45 + 0.58 * (i + 0.5 * y), 0.205 * y, BAGS + 0.05 * k); b.rotation.set(0.05 * q, 0.16 * k, 0.06 * q * y); b.scale.set(1 + 0.04 * q, 0.98 + 0.1 * k, 1.08); bags.add(b); }
  g.add(bags, contact(0, BAGS + 0.05, 1.8, 0.012, 0.35, 0.35));
  // the board of the field
  const sg = signTex("SUMUR 13", { w: 1.5, h: 0.5, back: "#fbeccb", ink: "#7a2a20", face: "roman", border: "#7a2a20" }), sign = new THREE.Group().add(board(1.6, 0.6, 0.06, wood("#a5643a"), paint("wood"), [0, 1.35, 0]), board(0.09, 1.6, 0.09, wood("#8a5a36"), paint("wood"), [-0.55, 0.7, -0.05]), board(0.09, 1.6, 0.09, wood("#8a5a36"), paint("wood"), [0.55, 0.7, -0.05]));
  inkAll(sign, { px: 2.2 });
  const face = mesh(new THREE.PlaneGeometry(1.5, 0.5), toon({ map: sg.map }), [0, 1.35, 0.034]); face.userData.noInk = true; sign.add(face);
  g.add(put(sign, [-3.0, 0, 7.0], 0.25));
  return g;
};
/** the hose from a nozzle back over the sand, out of the picture */
export const hose = (n: V3, side: number) => {
  const c = new THREE.CatmullRomCurve3([[n[0], n[1], n[2]], [n[0] + side * 0.35, n[1] - 0.35, n[2] + 0.35], [n[0] + side * 0.6, 0.07, n[2] + 0.8], [n[0] + side * 1.6, 0.07, n[2] + 0.5], [n[0] + side * 3, 0.07, n[2] + 1.6], [n[0] + side * 7, 0.07, n[2] + 1.0]].map((p) => new THREE.Vector3(...(p as V3)))), g = new THREE.Group().add(mesh(new THREE.TubeGeometry(c, 60, 0.055, 12), toon({ color: "#c9493a", coat: "cloth" })));
  inkAll(g, { px: 2.2, edges: false });
  return g;
};

// ---------- the inside of the blast: a round world of rays, a flame with a face, and a candle ----------
export const CANDLE: V3 = [3.7, 0, 0.55];
export const inti = () => {
  const g = new THREE.Group(), rays = paintTex("api_rays", 2048, 1024, [1, 1], (x) => {
    const c = x as unknown as CanvasRenderingContext2D; c.fillStyle = "#ffe2a6"; c.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 64; i += 2) { c.fillStyle = "#ffd088"; c.fillRect(i * 32, 0, 32, 1024); }
    const f = c.createLinearGradient(0, 0, 0, 1024); f.addColorStop(0, "rgba(255,150,70,0.75)"); f.addColorStop(0.42, "rgba(255,190,110,0.1)"); f.addColorStop(0.55, "rgba(255,240,200,0.55)"); c.fillStyle = f; c.fillRect(0, 0, 2048, 1024);
  }), dome = new THREE.Mesh(new THREE.SphereGeometry(16, 64, 32), toon({ map: rays.map, glow: 1, relief: 0, fog: 0, side: THREE.BackSide }));
  dome.userData.noInk = dome.userData.noAO = true;
  const floor = mesh(new THREE.CircleGeometry(16, 64), toon({ color: "#ffd9a0", shade: "#e0a070", coat: "paper", flat: true }), [0, 0, 0], [-PI / 2, 0, 0]); floor.userData.noInk = true; floor.castShadow = false;
  const well = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.0, 36), toon({ color: "#5a566a", coat: "metal" }), [0, 0.5, 0]), mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 36), toon({ color: "#6d6980", coat: "metal" }), [0, 1.0, 0]));
  const t = new THREE.Group().add(board(1.7, 0.1, 0.8, wood("#c98a4e"), paint("wood"), [CANDLE[0], 0.8, CANDLE[2]]), ...[-0.72, 0.72].map((x) => board(0.1, 0.76, 0.6, wood("#a5643a"), paint("wood"), [CANDLE[0] + x, 0.38, CANDLE[2]])), mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.05, 32), toon({ color: "#e8b83a", coat: "metal" }), [CANDLE[0], 0.875, CANDLE[2]]), mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.34, 28), toon({ color: "#fdf6e6", coat: "food" }), [CANDLE[0], 1.06, CANDLE[2]]), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 8), toon({ color: "#2b1d1c" }), [CANDLE[0], 1.25, CANDLE[2]]));
  inkAll(well, { px: 3 }); inkAll(t, { px: 2.6 });
  g.add(dome, floor, well, t, contact(0, 0, 0.5, 0.01, 0.4), contact(CANDLE[0], CANDLE[2], 1.0, 0.01, 0.3, 0.5));
  return g;
};
/** a flame like a drop, foot at the origin, 1 m high; at(t, size) */
export const tongue = (seed = 1, line = 3) => {
  const L = (k: number, c: string, e: number) => mesh(new THREE.LatheGeometry([[0, 0], [0.2, 0.03], [0.32, 0.16], [0.33, 0.32], [0.25, 0.54], [0.13, 0.76], [0.05, 0.92], [0, 1]].map(([a, b]) => new THREE.Vector2(a * k, b * k)), 40), toon({ color: c, glow: 1, coat: false }), [0, 0, e]), g = new THREE.Group(), out = new THREE.Group().add(L(1, "#ff7a1f", 0));
  inkAll(out, { px: line, edges: false });
  const mid = L(0.72, "#ffb52e", 0.13), hot = L(0.4, "#fff0a0", 0.24); mid.userData.noInk = hot.userData.noInk = true;
  g.add(out, mid, hot);
  return Object.assign(g, { at: (t: number, k: number, bend = 0) => { g.visible = k > 0.01; g.scale.set(k * (1 + 0.05 * Math.sin(t * 13 + seed)), k * (1 + 0.08 * Math.sin(t * 17 + seed * 2)), k); g.rotation.z = 0.05 * Math.sin(t * 9 + seed) + bend; } });
};
