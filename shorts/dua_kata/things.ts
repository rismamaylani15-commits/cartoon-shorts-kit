// Dua Kata · THE THINGS that move with the story: the two words, painted stroke by stroke on the rolling door; the door; papers of the crisis; big hands; more than a thousand candles; ash and rain; lanterns. Everything solid is Sculta (tools/props/dua_*.sculta).
import * as THREE from "three";
import { rgb, toon, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { paintTex, rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { lembar } from "../pesawat_motor/things";

export const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const PX = { px: 2.4, line: 1.1, angle: 36 };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("dua_" + name, px); m.scale.setScalar(k); return m; };
type Ctx = CanvasRenderingContext2D;

// ---------- the two words ----------
type P2 = [number, number];
const busur = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
/** letters as the strokes of a brush, 1 high; [width, strokes] */
const HURUF: Record<string, [number, P2[][]]> = {
  M: [0.86, [[[0.04, 0], [0.08, 1]], [[0.08, 1], [0.43, 0.3], [0.78, 1]], [[0.78, 1], [0.82, 0]]]], I: [0.12, [[[0.06, 1], [0.06, 0]]]], L: [0.55, [[[0.06, 1], [0.05, 0.02], [0.52, 0.04]]]], K: [0.62, [[[0.06, 1], [0.06, 0]], [[0.56, 0.98], [0.1, 0.45]], [[0.2, 0.56], [0.6, 0]]]],
  P: [0.6, [[[0.06, 0], [0.06, 1]], [[0.04, 0.98], [0.3, 0.98], ...busur(0.3, 0.72, 0.26, 0.26, PI / 2, -PI / 2), [0.06, 0.46]]]], R: [0.64, [[[0.06, 0], [0.06, 1]], [[0.04, 0.98], [0.3, 0.98], ...busur(0.3, 0.73, 0.25, 0.25, PI / 2, -PI / 2), [0.07, 0.48]], [[0.26, 0.48], [0.62, 0]]]],
  B: [0.64, [[[0.06, 0], [0.06, 1]], [[0.04, 0.98], [0.28, 0.98], ...busur(0.28, 0.75, 0.24, 0.23, PI / 2, -PI / 2), [0.07, 0.52]], [[0.07, 0.52], [0.3, 0.52], ...busur(0.3, 0.27, 0.28, 0.25, PI / 2, -PI / 2), [0.05, 0.02]]]], U: [0.68, [[[0.05, 1], [0.05, 0.34], ...busur(0.33, 0.33, 0.28, 0.32, PI, 2 * PI), [0.61, 1]]]],
};
export const TINGGI = 0.36, BARIS: { kata: string; x: number; y: number }[] = [{ kata: "MILIK", x: -0.86, y: 1.2 }, { kata: "PRIBUMI", x: -1.24, y: 0.7 }];
/** every stroke on the door (metres on its front), how long it is, where on the whole way it begins */
const GORES = (() => { const L: { p: P2[]; a: number; l: number; huruf: number }[] = []; let a = 0, n = 0; for (const b of BARIS) { let x = b.x; for (const c of b.kata) { const [w, S] = HURUF[c]; for (const s of S) { const p = s.map(([u, v]) => [x + u * TINGGI * 0.95, b.y + v * TINGGI + 0.012 * Math.sin(9 * u + n)] as P2); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); L.push({ p, a, l, huruf: n }); a += l + 0.13; } x += (w + 0.24) * TINGGI * 0.95; n++; } } L.forEach((q) => { q.a /= a; q.l /= a; }); return L; })();
/** how much of the way is done when the first word stands there */
export const SATU = GORES.find((g) => g.huruf === 5)!.a - 0.004;
const diGores = (g: (typeof GORES)[number], u: number): P2 => { let l = 0; const L = g.p.map((p, i) => (i ? (l += Math.hypot(p[0] - g.p[i - 1][0], p[1] - g.p[i - 1][1])) : 0)), s = clamp(u) * l; for (let i = 1; i < L.length; i++) if (s <= L[i] || i === L.length - 1) { const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mix(g.p[i - 1][0], g.p[i][0], k), mix(g.p[i - 1][1], g.p[i][1], k)]; } return g.p[0]; };
/** where the brush is when k (0..1) of the words is painted: x, y on the door, and how far it is lifted off */
export const ujungKuas = (k: number): [number, number, number] => { for (let i = 0; i < GORES.length; i++) { const g = GORES[i], n = GORES[i + 1]; if (k < g.a + g.l) return [...diGores(g, (k - g.a) / g.l), 0]; if (!n) break; if (k < n.a) { const u = (k - g.a - g.l) / (n.a - g.a - g.l), a = diGores(g, 1), b = diGores(n, 0); return [mix(a[0], b[0], u), mix(a[1], b[1], u), 0.05 * Math.sin(PI * u)]; } } return [...diGores(GORES.at(-1)!, 1), 0]; };
const kasar = noise({ seed: 23, freq: 1.7, octaves: 3 });
/** the words as ribbons of paint just before the slats, with drips. at(k, pudar): k = how much is painted, pudar = 0 fresh white, 1 = scraped to a pale ghost */
export const kata = () => {
  const P: number[] = [], S: number[] = [], I: number[] = [], W = 0.062, N = 26;
  const lajur = (f: (u: number) => P2, w: (u: number) => number, a: number, l: number, id: number) => { const b = P.length / 3; for (let i = 0; i <= N; i++) { const u = i / N, p = f(u), q = f(Math.min(1, u + 0.02)), o = f(Math.max(0, u - 0.02)), d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = -(q[1] - o[1]) / d, ny = (q[0] - o[0]) / d; for (const sd of [-1, -0.33, 0.33, 1]) { const e = 0.5 * w(u) * sd * (Math.abs(sd) > 0.9 ? 1 + 0.35 * kasar(9 * u + 5 * id, sd * 3) : 1); P.push(p[0] + nx * e, p[1] + ny * e, 0.004 + 0.003 * (1 - sd * sd)); S.push(a + l * u, id, sd); } if (i) for (let j = 0; j < 3; j++) { const x = b + (i - 1) * 4 + j, y = b + i * 4 + j; I.push(x, y, x + 1, x + 1, y, y + 1); } } };
  GORES.forEach((g, i) => lajur((u) => diGores(g, u), (u) => W * (0.86 + 0.3 * Math.sin(PI * Math.min(1, u * 1.15)) + 0.1 * kasar(4 * u, i)), g.a, g.l, i));
  // paint that ran down
  const r = rng(12); GORES.forEach((g, i) => { if (r() < 0.62) { const [x, y] = diGores(g, 0.2 + 0.7 * r()), L = 0.05 + 0.15 * r(); lajur((u) => [x + 0.004 * Math.sin(8 * u + i), y - 0.02 - L * u], (u) => (u > 0.86 ? 0.02 : 0.011), g.a + g.l + 0.01, 0.1, 100 + i); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from({ length: P.length / 3 }, (_, i) => [P[3 * i], P[3 * i + 1]]).flat(), 2)); geo.setIndex(I);
  const mat = toon({ color: "#f7f3e8", side: THREE.DoubleSide, relief: 0, bare: true, glow: 0.3 }), m = mesh(geo, mat), urut = I.slice(), tris = Array.from({ length: urut.length / 3 }, (_, t) => Math.max(S[3 * urut[3 * t]], S[3 * urut[3 * t + 1]], S[3 * urut[3 * t + 2]])), order = tris.map((_, i) => i).sort((a, b) => tris[a] - tris[b]); geo.setIndex(order.flatMap((t) => [urut[3 * t], urut[3 * t + 1], urut[3 * t + 2]]));
  m.castShadow = false; m.userData.noInk = m.userData.noAO = true; m.frustumCulled = false; const putih = rgb("#f7f3e8"), hantu = rgb("#b4c0c2"), c = mat.uniforms.uColor.value as THREE.Vector3;
  return Object.assign(m, { at: (k: number, pudar = 0) => { let n = order.findIndex((t) => tris[t] > k); if (n < 0) n = order.length; geo.setDrawRange(0, 3 * n); m.visible = n > 0; c.copy(putih).lerp(hantu, pudar); } });
};
/** the rolling door with the words on it; naik = how far it is rolled up (m) */
export const PINTU_Z = -0.17;
export const pintu = () => { const g = new THREE.Group(), d = benda("pintu", 1, { px: 1.6, line: 0.7, angle: 60 }), k = kata(); k.position.z = 0.012; g.add(d, k); g.position.z = PINTU_Z; return Object.assign(g, { at: (naik: number, tulis = 0, pudar = 0) => { g.position.y = naik; k.at(tulis, pudar); } }); };

// ---------- paper ----------
const huruf = (x: Ctx, s: string, cx: number, cy: number, h: number, color: string, w = 900) => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${w} ${h}px LibreFranklin, Montserrat, sans-serif`; x.fillText(s, cx, cy); };
/** paper stays readable in the dark */
const terang = <T extends THREE.Object3D>(o: T): T => { o.traverse((q) => { const u = ((q as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uGlow; if (u) u.value = 0.45; }); return o; };
export const kertas = (s: string, w = 0.6, h = 0.42, bg = "#f6eccf", fg = "#b3221e") => terang(lembar("dua_" + s, w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = fg; x.lineWidth = 0.022 * W; x.strokeRect(0.05 * W, 0.07 * H, 0.9 * W, 0.86 * H); const L = s.split("|"), t = Math.min((0.66 * H) / L.length, (1.35 * 0.84 * W) / Math.max(...L.map((q) => q.length))); L.forEach((q, i) => huruf(x, q, W / 2, H / 2 + (i - (L.length - 1) / 2) * t * 1.06, t, fg)); }, 0, 0.006));
export const kalender = () => lembar("dua_kalender", 0.5, 0.66, (x, W, H) => { x.fillStyle = "#fbf7ea"; x.fillRect(0, 0, W, H); x.fillStyle = "#b3221e"; x.fillRect(0, 0, W, 0.42 * H); huruf(x, "MEI", W / 2, 0.14 * H, 0.15 * H, "#fff6dc"); huruf(x, "1998", W / 2, 0.31 * H, 0.17 * H, "#fff6dc"); for (let i = 0; i < 31; i++) { const c = (i + 5) % 7, r = Math.floor((i + 5) / 7); huruf(x, String(i + 1), W * (0.11 + 0.13 * c), H * (0.49 + 0.085 * r), 0.055 * H, c === 0 ? "#b3221e" : "#2a2430", 700); } }, 0, 0.008);
/** a banknote without a bank and without a face */
export const uang = () => lembar("dua_uang", 0.62, 0.3, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#8fc7a4"); g.addColorStop(0.5, "#e9e2b0"); g.addColorStop(1, "#e59a82"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = "#2f6a55"; x.lineWidth = 16; x.strokeRect(24, 24, W - 48, H - 48); x.lineWidth = 4; for (let i = 0; i < 16; i++) { x.beginPath(); x.ellipse(W * 0.27, H / 2, 150 - 9 * i, 150 - 4 * i, 0.2 * i, 0, 7); x.stroke(); } huruf(x, "RUPIAH", W * 0.68, H * 0.5, H * 0.24, "#24503f"); }, 0, 0.004);
/** the old photograph: a young man before the same shop, in brown and cream */
export const foto = () => lembar("dua_foto", 0.62, 0.8, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#e9d6ae"); g.addColorStop(1, "#c7a878"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "#a98455"; x.fillRect(0.1 * W, 0.12 * H, 0.8 * W, 0.68 * H); x.fillStyle = "#8a6840"; for (const u of [0.18, 0.44, 0.7]) x.fillRect(u * W, 0.18 * H, 0.13 * W, 0.14 * H); x.fillStyle = "#5a4028"; x.fillRect(0.19 * W, 0.47 * H, 0.62 * W, 0.33 * H); x.fillStyle = "#4a3320"; x.fillRect(0.16 * W, 0.37 * H, 0.68 * W, 0.075 * H); huruf(x, "TOKO CAHAYA", W / 2, 0.408 * H, 0.05 * H, "#f1dfb6"); x.fillStyle = "#b79663"; x.fillRect(0, 0.8 * H, W, 0.2 * H);
  // he stands before it
  const cx = 0.5 * W, y = 0.6 * H, R = 0.115 * W; x.strokeStyle = "#2e2016"; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - 34, y + 3.1 * R); x.lineTo(cx - 38, y + 4.5 * R); x.moveTo(cx + 34, y + 3.1 * R); x.lineTo(cx + 38, y + 4.5 * R); x.moveTo(cx - 70, y + 1.5 * R); x.lineTo(cx - 118, y + 2.7 * R); x.moveTo(cx + 70, y + 1.5 * R); x.lineTo(cx + 112, y + 2.1 * R); x.lineTo(cx + 66, y + 2.6 * R); x.stroke();
  x.fillStyle = "#f3e6c6"; x.beginPath(); x.roundRect(cx - 78, y + 0.9 * R, 156, 2.4 * R, 60); x.fill(); x.stroke(); x.beginPath(); x.arc(cx, y, R, 0, 7); x.fill(); x.stroke(); x.fillStyle = "#2e2016"; x.beginPath(); x.arc(cx, y - 0.12 * R, R * 1.02, PI * 1.02, PI * 1.98); x.quadraticCurveTo(cx + 0.2 * R, y - 0.75 * R, cx - 1.0 * R, y - 0.18 * R); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 0.36 * R, y + 0.12 * R, 8, 13, 0, 0, 7); x.fill(); } x.lineWidth = 8; x.beginPath(); x.arc(cx, y + 0.3 * R, 0.38 * R, 0.25 * PI, 0.75 * PI); x.stroke();
  x.strokeStyle = "#f7edd2"; x.lineWidth = 46; x.strokeRect(0, 0, W, H); x.globalAlpha = 0.25; x.strokeStyle = "#7a5a36"; x.lineWidth = 3; x.beginPath(); x.moveTo(0.72 * W, 0); x.lineTo(0.64 * W, 0.3 * H); x.lineTo(0.7 * W, 0.42 * H); x.stroke(); x.globalAlpha = 1;
}, 0, 0.006);

// ---------- many small things ----------
const O = new THREE.Object3D();
/** ash or paper dust that sinks and drifts through a box round a point; at(t, k) k = how much of it */
export const abu = (n: number, box: V3, o: { size?: number; color?: string; fall?: number; seed?: number; glow?: number } = {}) => {
  const r = rng(o.seed ?? 5), im = new THREE.InstancedMesh(new THREE.CircleGeometry(o.size ?? 0.018, 5), toon({ color: o.color ?? "#cfc6c0", side: THREE.DoubleSide, glow: o.glow ?? 0.35, bare: true }), n), L = Array.from({ length: n }, () => [r(), r(), r(), 0.6 + 0.8 * r(), 6.28 * r()]);
  im.frustumCulled = false; im.castShadow = false; im.userData.noInk = im.userData.noAO = true;
  return Object.assign(im, { at: (t: number, k = 1) => { im.visible = k > 0.01; if (!im.visible) return; L.forEach(([a, b, c, v, ph], i) => { const y = ((b - (t * (o.fall ?? 0.35) * v) / box[1]) % 1 + 1) % 1; O.position.set((((a + 0.03 * t * v + 0.05 * Math.sin(0.9 * t * v + ph)) % 1) - 0.5) * box[0], y * box[1], (c - 0.5) * box[2]); O.rotation.set(2 * t * v + ph, 1.4 * t + ph, 0); O.scale.setScalar(i / n < k ? v * Math.min(1, 8 * y, 8 * (1 - y)) : 0.0001); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};
export const hujan = (n: number, box: V3, seed = 3) => { const r = rng(seed), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.42, 0.008), toon({ color: "#d3e6ff", glow: 0.7, opacity: 0.6, bare: true }), n), L = Array.from({ length: n }, () => [r(), r(), r(), 0.8 + 0.4 * r()]); im.frustumCulled = false; im.castShadow = false; im.userData.noInk = im.userData.noAO = true; return Object.assign(im, { at: (t: number, k = 1, mata?: V3) => { im.visible = k > 0.01; if (!im.visible) return; L.forEach(([a, b, c, v], i) => { O.position.set((a - 0.5) * box[0], ((((b - (t * 7.5 * v) / box[1]) % 1) + 1) % 1) * box[1], (c - 0.5) * box[2]); O.rotation.set(0, 0, 0.06); O.scale.setScalar(i / n < k && !(mata && Math.hypot(O.position.x + im.position.x - mata[0], O.position.z + im.position.z - mata[2]) < 1.7) ? 1 : 0.0001); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.instanceMatrix.needsUpdate = true; } }); };
/** one candle for each of the dead that the volunteers counted, on the road; at(t, k): k = how many burn, from the near ones to the far ones */
export const LILIN = 1217;
export const lautLilin = (x0: number, x1: number, z0: number, z1: number, y: number, bebas: (x: number, z: number) => boolean) => {
  const r = rng(31), L: V3[] = []; for (let i = 0; i < 90000 && L.length < LILIN; i++) { const x = mix(x0, x1, r()), z = mix(z0, z1, r()); if (bebas(x, z) && L.every((p) => Math.abs(p[0] - x) > 0.3 || Math.abs(p[2] - z) > 0.3 || Math.hypot(p[0] - x, p[2] - z) > 0.3)) L.push([x, y, z]); }
  L.sort((a, b) => b[0] - a[0]); const n = L.length, H = L.map(() => 0.09 + 0.13 * r()), badan = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.034, 1, 10).translate(0, 0.5, 0), toon({ color: "#f6ead2", glow: 0.25, bare: true }), n), api = new THREE.InstancedMesh(new THREE.SphereGeometry(0.027, 8, 8).scale(1, 2.3, 1).translate(0, 0.055, 0), toon({ color: "#ffd27a", glow: 1, bare: true, fog: 0 }), n);
  const cahaya = new THREE.InstancedMesh(new THREE.CircleGeometry(0.34, 18).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: paintTex("dua_cahaya", 64, 64, [1, 1], (c) => { const x = c as unknown as Ctx, g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(255,170,70,0.85)"); g.addColorStop(1, "rgba(255,150,50,0)"); x.clearRect(0, 0, 64, 64); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }).map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.34 }), n), g = new THREE.Group().add(badan, cahaya, api);
  L.forEach((p, i) => { O.rotation.set(0, 0, 0); O.position.set(...p); O.scale.set(1, H[i], 1); O.updateMatrix(); badan.setMatrixAt(i, O.matrix); }); for (const m of [badan, api, cahaya]) { m.frustumCulled = false; m.castShadow = false; m.userData.noInk = m.userData.noAO = true; }
  return Object.assign(g, { banyak: n, at: (t: number, k: number) => { L.forEach((p, i) => { const u = clamp((k * 1.06 * n - i) / (0.06 * n)), f = 1 + 0.16 * Math.sin(11 * t + i * 1.7) + 0.08 * Math.sin(19 * t + i); O.rotation.set(0, 0, 0.12 * Math.sin(5 * t + i)); O.position.set(p[0], p[1] + H[i], p[2]); O.scale.set(Math.max(1e-4, u), Math.max(1e-4, u * f), Math.max(1e-4, u)); O.updateMatrix(); api.setMatrixAt(i, O.matrix); O.rotation.set(0, 0, 0); O.position.set(p[0], p[1] + 0.012, p[2]); O.scale.setScalar(Math.max(1e-4, u * (0.9 + 0.12 * f))); O.updateMatrix(); cahaya.setMatrixAt(i, O.matrix); }); api.instanceMatrix.needsUpdate = cahaya.instanceMatrix.needsUpdate = true; } });
};
/** lanterns on lines over the street, [x, y, z]; at(t, k): k 0..n = how many are lit, one after another */
export const lampion = (L: V3[]) => { const g = new THREE.Group(), A = L.map((p) => { const m = benda("lampion", 1.15, { px: 1.8, line: 0.6, angle: 60 }); m.position.set(...p); const kulit = toon({ color: "#e0231a", glow: 0, bare: true }); m.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh && /light_red/.test(q.name + (q.userData.paint ?? "") + (q.parent?.name ?? ""))) q.material = kulit; }); g.add(m); return { m, kulit }; }); return Object.assign(g, { at: (t: number, k: number) => A.forEach(({ m, kulit }, i) => { const u = sm(i, i + 1, k); kulit.uniforms.uGlow.value = 0.78 * u; (kulit.uniforms.uColor.value as THREE.Vector3).copy(rgb("#9a1a16")).lerp(rgb("#ff4a26"), u); m.rotation.z = 0.05 * Math.sin(1.7 * t + i * 1.3); }) }); };
/** fingers that point: each at a, turned to look at b */
export const tangan = (n: number) => { const g = new THREE.Group(), H = Array.from({ length: n }, () => { const m = benda("tangan", 1.5); m.rotation.order = "YXZ"; g.add(m); return m; }); return Object.assign(g, { at: (i: number, a: V3, b: V3, k = 1.5) => { const m = H[i]; m.position.set(...a); m.up.set(0, 1, 0); m.lookAt(...b); m.scale.setScalar(k); } }); };
export { lembar, many, mesh, model };
