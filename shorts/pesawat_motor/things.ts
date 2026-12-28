// Pesawat Motor · THE THINGS that move with the story: the home-made plane (threejs-worldgen's mesh builder, tools/vehicles/motor_plane.mjs), its cloth that comes off a car, sarongs in the wind, the wind itself, arrows. Everything else that is solid is Sculta (tools/props/pesawat_*.sculta).
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { drive, model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { paintTex } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { inkAll } from "../../kit/toon/ink";

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const PX = { px: 2.4, line: 1.1, angle: 36 };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("pesawat_" + name, px); m.scale.setScalar(k); return m; };

// ---------- the plane ----------
/** where it is: the place of its wheels, how it is turned (yaw 0 = the nose to +Z), how far it has rolled (m), the turns of its propeller (in seconds at full speed), how fast that spins 0..1 */
export interface Gerak { p: V3; yaw?: number; pitch?: number; roll?: number; m?: number; putar?: number; gas?: number }
const PUTAR_TITIK = 0.75, E3 = new THREE.Euler(), Q4 = new THREE.Quaternion(), satu = new THREE.Vector3(1, 1, 1);
/** the matrix of the plane; it tips and rolls round a point near its middle */
export const letak = (q: Gerak) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(q.p[0], q.p[1] + PUTAR_TITIK, q.p[2]), Q4.setFromEuler(E3.set(-(q.pitch ?? 0), q.yaw ?? 0, q.roll ?? 0, "YXZ")), satu); return M.multiply(new THREE.Matrix4().makeTranslation(0, -PUTAR_TITIK, 0)); };
/** a point of the plane in the world */
export const titik = (q: Gerak, p: V3): V3 => new THREE.Vector3(...p).applyMatrix4(letak(q)).toArray() as V3;
export const KURSI: V3 = [0, 0.755, 0.0], SETANG: [V3, V3] = [[-0.33, 1.16, 0.38], [0.33, 1.16, 0.38]], LANTAI = 0.45, SAYAP = 2.3;
type Bagian = "cloth" | "engine" | "seat" | "prop" | "wheel_l" | "wheel_r" | "wheel_t";
export const pesawat = (px: Parameters<typeof model>[1] = { px: 2, line: 0.9, angle: 38 }) => {
  const g = model("motor_plane", px), part = (n: Bagian) => g.getObjectByName(n + "_mount_0")!, disc = mesh(new THREE.RingGeometry(0.1, 0.71, 48), new THREE.MeshBasicMaterial({ color: "#efd9ae", transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }), [0, 0.78, 1.82]);
  disc.userData.noInk = disc.userData.noAO = true; disc.castShadow = false; g.add(disc); g.matrixAutoUpdate = false;
  return Object.assign(g, { part, at: (q: Gerak) => { g.matrix.copy(letak(q)); g.matrixWorldNeedsUpdate = true; drive(g, q.m ?? 0, 0, q.putar ?? 0); disc.visible = (q.gas ?? 0) > 0.35; (disc.material as THREE.MeshBasicMaterial).opacity = 0.24 * sm(0.35, 1, q.gas ?? 0); } });
};

// ---------- cloth ----------
type Ctx = CanvasRenderingContext2D;
const MOTIF: [string, string, string][] = [["#c62f3c", "#ffd98a", "#7d1a2a"], ["#2467b8", "#e9f3ff", "#143f7a"], ["#e08a1e", "#fff2cf", "#8a4a12"], ["#2f8f5a", "#f3e9b4", "#1a5a3c"], ["#8a3fa6", "#f6d7ff", "#4f2068"]];
/** a sarong: checks with a broad darker panel, as woven cloth */
const kain = (i: number) => paintTex("pesawat_sarung" + i, 512, 640, [1, 1.25], (c) => { const x = c as unknown as Ctx, [a, b, d] = MOTIF[i % MOTIF.length]; x.fillStyle = a; x.fillRect(0, 0, 512, 640); x.fillStyle = d; x.fillRect(180, 0, 150, 640); x.globalAlpha = 0.5; x.fillStyle = d; for (let k = 0; k < 8; k++) { x.fillRect(k * 64 + 8, 0, 14, 640); x.fillRect(0, k * 80 + 10, 512, 14); } x.globalAlpha = 0.95; x.fillStyle = b; for (let k = 0; k < 8; k++) { x.fillRect(k * 64 + 34, 0, 5, 640); x.fillRect(0, k * 80 + 42, 512, 5); } x.fillRect(0, 0, 512, 16); x.fillRect(0, 624, 512, 16); x.globalAlpha = 1; });
const riak = noise({ seed: 17, freq: 0.35, octaves: 2 });
/** a sarong that hangs from its upper edge (the origin is the middle of that edge), w × h metres. at(t, angin 0..1, seret): angin = how hard it blows, seret = how far it is swept back (−Z, radians) */
export const sarung = (i: number, w = 0.95, h = 1.2) => {
  const N = 16, K = 14, geo = new THREE.PlaneGeometry(w, h, N, K).translate(0, -h / 2, 0), P = geo.attributes.position as THREE.BufferAttribute, base = Float32Array.from(P.array), m = mesh(geo, toon({ map: kain(i).map, side: THREE.DoubleSide, coat: "cloth", coatK: 0.8 }));
  m.frustumCulled = false; m.userData.noInk = true;
  return Object.assign(m, { at: (t: number, angin = 0.4, seret = 0) => { for (let v = 0; v < P.count; v++) { const x = base[3 * v], y = -base[3 * v + 1], u = y / h, amp = angin * 0.2 * u, wave = Math.sin(5.2 * y - 8.5 * t + 1.6 * x + i * 1.7) + 0.6 * riak(x * 3 + i * 9, y * 3 - 3 * t), a = seret * (0.35 + 0.65 * u); P.setXYZ(v, x + 0.35 * amp * Math.sin(4 * y - 7 * t + i), -y * Math.cos(a) + amp * wave * Math.sin(a), -y * Math.sin(a) + amp * wave * Math.cos(a) + 0.03 * Math.sin(11 * x + i)); } P.needsUpdate = true; geo.computeVertexNormals(); } });
};
/** the car cover: k 0 = over the car, 1 = on the wing. Both are given as the world matrix of the car and of the plane */
export const selubung = (mobil: THREE.Matrix4, sayap: THREE.Matrix4) => {
  const N = 44, K = 18, geo = new THREE.PlaneGeometry(1, 1, N, K), P = geo.attributes.position as THREE.BufferAttribute, a: THREE.Vector3[] = [], b: THREE.Vector3[] = [], keep = (v: number) => Math.sign(v) * Math.abs(v) ** 0.8;
  for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1, w = (j / K) * 2 - 1, d = Math.max(Math.abs(u) ** 5, Math.abs(w) ** 4), top = 1.35 + 0.8 * sm(0.78, 0.42, Math.abs(u + 0.12));
    a.push(new THREE.Vector3(1.02 * keep(w), Math.max(0.06, top * (1 - d) ** 0.55) + 0.02 * Math.sin(17 * u + 5 * w), 2.35 * keep(u) + 0.03 * Math.sin(13 * w)).applyMatrix4(mobil)); const x = 4.02 * u, z = mix(0.68, -0.76, (w + 1) / 2);
    b.push(new THREE.Vector3(x, 2.17 + 0.022 * Math.abs(x) + 0.15 * Math.max(0, 1 - ((z - 0.18) / (z > 0.18 ? 0.5 : 0.95)) ** 2) + 0.02, z).applyMatrix4(sayap)); }
  const tepi = paintTex("pesawat_selubung", 64, 512, [1, 1], (c) => { const x = c as unknown as Ctx; x.fillStyle = "#cfd6dc"; x.fillRect(0, 0, 64, 512); x.fillStyle = "#2f7fc0"; x.fillRect(0, 0, 64, 46); x.fillRect(0, 466, 64, 46); }), m = mesh(geo, toon({ map: tepi.map, side: THREE.DoubleSide, coat: "cloth", coatK: 0.8 })), q = new THREE.Vector3(); m.frustumCulled = false; m.userData.noInk = true; m.receiveShadow = false;
  return Object.assign(m, { at: (k: number, t: number) => { for (let v = 0; v < P.count; v++) { const i = v % (N + 1), late = 0.35 * (i / N), e = sm(late, late + 0.65, k), up = Math.sin(PI * e); q.lerpVectors(a[v], b[v], e); P.setXYZ(v, q.x + 0.1 * up * Math.sin(9 * t + 0.5 * i), q.y + 1.1 * up + 0.12 * up * Math.sin(13 * t + 0.6 * i), q.z + 0.9 * up); } P.needsUpdate = true; geo.computeVertexNormals(); } });
};

// ---------- the wind ----------
/** air along lines: each is a list of points (m); little arrows run along them. at(t, k, laju): k 0..1 = how much of it is there, laju = how fast it runs */
export const arus = (L: V3[][], n = 7, color = "#ffffff") => {
  const g = new THREE.Group(), C = L.map((p) => new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(...v)), false, "centripetal")), panjang = C.map((c) => c.getLength()), garis = toon({ color, glow: 0.85, flat: true, fog: 0 }), kepala = new THREE.InstancedMesh(new THREE.ConeGeometry(0.085, 0.24, 14).rotateX(PI / 2), garis, L.length * n), T = C.map((c) => { const m = mesh(new THREE.TubeGeometry(c, 70, 0.017, 6), garis); m.castShadow = false; m.userData.noInk = m.userData.noAO = true; g.add(m); return m; }), o = new THREE.Object3D(), v = new THREE.Vector3();
  kepala.frustumCulled = false; kepala.castShadow = false; kepala.userData.noInk = kepala.userData.noAO = true; g.add(kepala);
  return Object.assign(g, { at: (t: number, k: number, laju = 1) => { g.visible = k > 0.01; if (!g.visible) return; T.forEach((m) => { const idx = m.geometry.index!.count; m.geometry.setDrawRange(0, 6 * Math.floor((idx / 6) * clamp(k * 1.0))); }); C.forEach((c, i) => { for (let j = 0; j < n; j++) { const u = (((j / n + (t * laju * 1.5) / panjang[i] + 0.13 * i) % 1) + 1) % 1, s = Math.min(1, u * 9, (1 - u) * 9) * (u < k ? 1 : 0); c.getPointAt(u, o.position); c.getTangentAt(u, v); o.lookAt(v.add(o.position)); o.scale.setScalar(Math.max(0.0001, s)); o.updateMatrix(); kepala.setMatrixAt(i * n + j, o.matrix); } }); kepala.instanceMatrix.needsUpdate = true; } });
};
/** a big flat arrow that points up, its foot at the origin, h m high at k = 1; with a word on it */
export const panah = (kata: string, color: string, h = 1.5) => {
  const W = 0.92, s = new THREE.Shape([[-0.6, 0], [0.6, 0], [0.6, 0.56], [W, 0.56], [0, 1], [-W, 0.56], [-0.6, 0.56]].map(([x, y]) => new THREE.Vector2(x * 0.95, y * h))), g = new THREE.Group(), b = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), toon({ color, glow: 0.35, fog: 0 }), [0, 0, -0.05]); inkAll(g.add(b), { px: 2.6, edges: false });
  const t = paintTex("pesawat_" + kata, 1024, 256, [1.1, 0.275], (c) => { const x = c as unknown as Ctx; x.fillStyle = color; x.fillRect(0, 0, 1024, 256); x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 150px LibreFranklin, Montserrat, sans-serif"; x.fillText(kata, 512, 138); }), p = mesh(new THREE.PlaneGeometry(1.1, 0.275), toon({ map: t.map, glow: 0.7, fog: 0 }), [0, 0.3 * h, 0.085]); p.castShadow = b.castShadow = false; p.userData.noInk = true; p.rotation.z = 0; g.add(p); g.userData.kata = p; g.userData.noAO = true; return g;
};

// ---------- cards ----------
const huruf = (x: Ctx, s: string, cx: number, cy: number, h: number, color: string, w = 900) => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${w} ${h}px LibreFranklin, Montserrat, sans-serif`; x.fillText(s, cx, cy); }, kotak = (x: Ctx, a: number, b: number, w: number, h: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
export const lembar = (key: string, w: number, h: number, fn: (x: Ctx, W: number, H: number) => void, glow = 0, tebal = 0.01) => { const W = 1024, H = Math.round((W * h) / w), t = paintTex("pesawat_" + key, W, H, [w, h], (x) => fn(x as unknown as Ctx, W, H)), g = new THREE.Group(), f = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow }), [0, 0, tebal / 2 + 0.001]), b = mesh(new THREE.BoxGeometry(w, h, tebal), toon({ color: glow ? "#dfeaff" : "#e8dcc0", flat: true, glow }), [0, 0, 0]); f.userData.noInk = b.userData.noInk = true; g.add(b, f); if (glow) f.castShadow = b.castShadow = false; return g; };
/** a small plane from the side, r px long to each side */
const gambarPesawat = (x: Ctx, cx: number, cy: number, r: number, c: string, sayap: string) => { x.save(); x.translate(cx, cy); x.rotate(-0.16); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 0.13 * r; x.beginPath(); x.moveTo(0.62 * r, 0.12 * r); x.lineTo(-0.9 * r, -0.05 * r); x.lineTo(-0.98 * r, -0.4 * r); x.moveTo(0.3 * r, 0.1 * r); x.lineTo(0.2 * r, -0.36 * r); x.stroke(); x.strokeStyle = sayap; x.lineWidth = 0.18 * r; x.beginPath(); x.moveTo(-0.42 * r, -0.36 * r); x.lineTo(0.62 * r, -0.44 * r); x.stroke(); x.strokeStyle = "#a8672f"; x.lineWidth = 0.08 * r; x.beginPath(); x.moveTo(0.8 * r, -0.3 * r); x.lineTo(0.8 * r, 0.5 * r); x.stroke(); x.fillStyle = "#2a2228"; x.beginPath(); x.arc(0.25 * r, 0.42 * r, 0.16 * r, 0, 7); x.fill(); x.restore(); };
/** what the phone teaches: a film about planes, a play button, the bar that runs. No logo */
export const video = () => { const g = lembar("video", 0.92, 0.66, (x, W, H) => { kotak(x, 0, 0, W, H, 60, "#1f2436"); kotak(x, W * 0.04, H * 0.06, W * 0.92, H * 0.7, 30, "#8fd6f5"); x.fillStyle = "#e8d29a"; x.fillRect(W * 0.04, H * 0.62, W * 0.92, H * 0.14); gambarPesawat(x, W * 0.5, H * 0.38, W * 0.27, "#e8622a", "#ffffff"); huruf(x, "CARA MEMBUAT PESAWAT", W / 2, H * 0.89, H * 0.088, "#ffffff"); }, 0.72, 0.014), s = new THREE.Shape([[-0.05, -0.065], [0.075, 0], [-0.05, 0.065]].map(([a, b]) => new THREE.Vector2(a, b))), tombol = new THREE.Group().add(mesh(new THREE.CircleGeometry(0.115, 40), toon({ color: "#ef3b34", glow: 0.75, flat: true })), mesh(new THREE.ShapeGeometry(s), toon({ color: "#ffffff", glow: 0.9, flat: true }), [0, 0, 0.004])), garis = mesh(new THREE.PlaneGeometry(0.84, 0.022).translate(0.42, 0, 0), toon({ color: "#ef3b34", glow: 0.85, flat: true }), [-0.42, -0.165, 0.012]); tombol.position.set(0, 0.06, 0.012); tombol.traverse((o) => (o.userData.noInk = true)); garis.userData.noInk = true; g.add(tombol, garis);
  /** main: the button is pressed, u = how far the film has run */
  return Object.assign(g, { at: (main: number, u: number) => { tombol.scale.setScalar(Math.max(0.001, 1 - main)); garis.scale.x = Math.max(0.002, u); } }); };
/** the drawing of the university */
export const denah = () => lembar("denah", 0.78, 0.54, (x, W, H) => { x.fillStyle = "#2560b0"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 3; for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo((W * i) / 14, 0); x.lineTo((W * i) / 14, H); x.moveTo(0, (H * i) / 10); x.lineTo(W, (H * i) / 10); x.stroke(); } gambarPesawat(x, W * 0.5, H * 0.52, W * 0.33, "#ffffff", "#ffffff"); x.strokeStyle = "#ffe08a"; x.lineWidth = 8; x.beginPath(); x.moveTo(W * 0.17, H * 0.86); x.lineTo(W * 0.83, H * 0.86); x.stroke(); });
/** the screen of the phone lights his face */
export const ponsel = () => { const g = model("ngepet_ponsel", PX), s = lembar("layar", 0.074, 0.155, (x, W, H) => { x.fillStyle = "#cfe9ff"; x.fillRect(0, 0, W, H); gambarPesawat(x, W / 2, H * 0.4, W * 0.36, "#e8622a", "#7a8aa8"); kotak(x, W * 0.12, H * 0.7, W * 0.76, H * 0.05, 20, "#ef3b34"); }, 1, 0.0005); s.position.z = 0.0053; g.add(s); g.scale.setScalar(1.4); return g; };
export { PI, clamp, mix, sm };
