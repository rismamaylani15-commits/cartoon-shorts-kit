// Tong Niagara · THE PLACES. Metres, y up. One world: the upper river runs to +Z over the Horseshoe Falls (its brink at y = 0, the middle of it at the origin) into the gorge, whose water lies at
// y = -48. On the left bank stand the school and the landing stage; on the right, down by the water, the flat rocks where she is found. Under water is a place of its own (floor at y = 0).
import * as THREE from "three";
import { DAY, rgb, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { blooms, meadow, turf } from "../../kit/toon/grass";
import { plants } from "../../kit/toon/plants";
import { rock } from "../../kit/toon/terrain";
import { put } from "../../kit/toon/player";
import { cloud, mist, puff, skyDome } from "../../kit/toon/world";
import { crowd, type Spectator } from "../../kit/toon/crowd";
import { shaft } from "../../kit/toon/fx";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { DROP, ENDS, W, bedH, brink, gorgeWater, half, lumps, riverAndFalls, sheet, swing } from "./water";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** a clear afternoon in October */
export const OCTOBER: Look = { ...DAY, sun: [-0.5, 0.62, 0.6], sea: { far: "#8fd0c8", mid: "#37a59c", near: "#12787c", stroke: "#cdeee4", dark: "#1a7f80" }, fogD: [60, 620] };
/** behind the curtain of water: cool and dim */
export const CAVE: Look = { ...OCTOBER, sun: [0.1, 0.55, 0.83], lit: "#b9dfe6", shade: "#48607e", cast: "#7f9cb4", fog: "#5d93a6", fogD: [14, 90], character: { light: "#d5ecf0", shade: "#a9c0d6", ink: "#1c1f2c" } };
export const UNDER: Look = { ...DAY, sun: [-0.2, 0.93, 0.3], lit: "#c4f2ec", shade: "#3f7f94", cast: "#6fb4bc", fog: "#1f8f9a", fogD: [9, 58], sky: DAY.sky.map(([h]) => [h, "#1f8f9a"]) as Look["sky"], character: { light: "#dff6f2", shade: "#a8cfd8", ink: "#152430" } };

// ---------- 1 · the ground ----------
const swell = noise({ seed: 14, freq: 0.028, octaves: 4 }), rag = noise({ seed: 4, freq: 0.3, octaves: 3 }), crag = noise({ seed: 9, freq: 0.085, octaves: 5 }), chip = noise({ seed: 12, freq: 0.42, octaves: 3 });
/** the flat rocks by the water: where along the gorge (z), how far they reach out */
export const SHORE = 104;
/** level ground: x, z, radius, height over the river there */
const PADS: [number, number, number, number][] = [[-90, -48, 15, 2.1]];
/** the land above: d = metres outside the edge of the river or the gorge */
export const edge = (x: number, z: number) => Math.abs(x - swing(z)) - half(z);
export const land = (x: number, z: number) => {
  const d = edge(x, z), below = sm(ENDS - 2, ENDS + 14, z), base = bedH(Math.max(0, ENDS - z), 60), y = base + mix(-1.7 + 3.1 * sm(-4, 4.5, d), 1.35, below) + 1.5 * (swell(x, z) + 0.35) * sm(4, 22, d) + 40 * sm(170, 1000, Math.hypot(x - swing(z), z * 0.7)) * sm(30, 160, d);
  return PADS.reduce((h, [px, pz, r, up]) => { const k = 1 - sm(r, r + 10, Math.hypot(x - px, z - pz)); return h * (1 - k) + k * (base + up); }, y);
};
const line = (a: number, b: number, d: number) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
const skin = (rows: V3[][], tile = 5) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = rows[0].length;
  rows.forEach((r) => r.forEach((q) => { p.push(...q); uv.push(q[0] / tile, q[2] / tile); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const k = i * n + j; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const ALONG = [-1400, -1100, -850, -680, -540, -430, -350, -290, -240, -200, -170, -148, ...line(-132, 150, 3), 158, 170, 185, 205, 230, 262, 300, 345, 400, 470, 560, 680, 840, 1080, 1400], OUT = [-4.6, -3.2, -2, -1, 0, 0.8, 1.7, 2.8, 4.2, 6, 8.5, 12, 16, 21, 27, 35, 46, 60, 80, 108, 150, 210, 290, 400, 560, 800, 1200];
const bank = (s: 1 | -1) => { const rows = OUT.map((d) => ALONG.map((z): V3 => { const q = d < 0 ? d * (1 - sm(ENDS - 6, ENDS - 1, z)) : d, x = swing(z) + s * (half(z) + q); return [x, land(x, z), z]; })); return skin(s > 0 ? rows.map((r) => [...r].reverse()) : rows); };
/** the rock: one wall from far down the left side of the gorge, round behind the falls, to far down the right side. Each row lies lower */
const cliff = () => {
  type P = { x: number; z: number; nx: number; nz: number; fall: number; s: number };
  const L: P[] = [], down = [...line(ENDS, 170, 2.4), 180, 195, 215, 240, 270, 310, 360, 420, 500, 600, 720, 860, 1020, 1200];
  for (const z of [...down].reverse()) L.push({ x: swing(z) - half(z), z, nx: 1, nz: 0, fall: 1 - sm(ENDS, ENDS + 12, z), s: -1 });
  for (let x = -W + 1.6; x < W - 1; x += 1.6) { const e = 0.6, m = (brink(Math.min(W, x + e)) - brink(Math.max(-W, x - e))) / (2 * e), n = Math.hypot(m, 1); L.push({ x, z: brink(x), nx: -m / n, nz: 1 / n, fall: 1, s: 0 }); }
  for (const z of down) L.push({ x: swing(z) + half(z), z, nx: -1, nz: 0, fall: 1 - sm(ENDS, ENDS + 12, z), s: 1 });
  // y, how far out into the gorge: an open wall (a sheer face, then broken rock down to the water) and the hollow behind the falls
  const wall: [number, number][] = [[0, 0], [-1, 0.2], [-3, 0.3], [-5, 1.0], [-7, 1.1], [-9, 1.2], [-11, 2.0], [-13, 2.1], [-15, 2.3], [-17.5, 3.2], [-20, 3.4], [-22.5, 4.2], [-25, 6], [-27.5, 8.6], [-30, 11], [-32.5, 13.4], [-35, 15.6], [-37.5, 17.6], [-40, 19.4], [-42.5, 21.2], [-44.5, 23], [-46, 24.6], [-47, 26.4], [-47.8, 28.6], [-49.4, 32]],
    hollow: [number, number][] = wall.map(([y]) => [y, y > -1.2 ? 0.1 * y : -1 - 5.2 * sm(-2, -20, y) - 2.4 * sm(-24, -46, y) + 3.5 * sm(-45.5, -50, y)]);
  const rows = wall.map(([y, o], i) => L.map((p): V3 => {
    const flat = p.s > 0 ? Math.exp(-(((p.z - SHORE) / 26) ** 2)) : 0, k = i / (wall.length - 1), open = o + flat * 15 * sm(-34, -46.6, y), out = mix(open, hollow[i][1], p.fall), rough = i === 0 ? 0 : (1.5 * crag(p.x + p.z, y * 1.6 + p.s * 40) + 0.5 * chip(p.x + p.z, y)) * (1 - 0.55 * p.fall) * (1 - 0.5 * flat * sm(-40, -46, y)), top = i === 0 ? (p.fall > 0.5 && p.s === 0 ? -0.5 : land(p.x + (p.s > 0 ? 0.01 : -0.01), p.z)) : y;
    return [p.x + p.nx * (out + rough), i === 0 ? top : y + (k > 0.45 ? 0.6 * chip(p.x * 0.6, p.z * 0.6 + y) * (1 - p.fall) : 0), p.z + p.nz * (out + rough)];
  }));
  const g = skin(rows), P = g.attributes.position, C = new Float32Array(P.count * 3), T = ([[2, "#c9b592"], [-3, "#bda582"], [-9, "#a98f74"], [-14, "#8f7a6c"], [-20, "#a8745a"], [-25, "#9a6f5c"], [-34, "#a88e74"], [-44, "#8e8578"], [-60, "#6f6f6c"]] as [number, string][]).map(([y, c]) => ({ y, c: rgb(c) }));
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 1.6 * rag(P.getX(i) * 0.3, P.getZ(i) * 0.3), k = Math.max(1, T.findIndex((q) => q.y < y)), a = T[k - 1], b = T[k], c = a.c.clone().lerp(b.c, sm(0.4, 1, (a.y - y) / (a.y - b.y))); C.set([c.x, c.y, c.z], 3 * i); }
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
  const tex = paint("cliff"), uv = g.attributes.uv; let far = 0; L.forEach((q, j) => { if (j) far += Math.hypot(q.x - L[j - 1].x, q.z - L[j - 1].z); wall.forEach(([y], i) => uv.setXY(i * L.length + j, far / tex.size[0] / 1.5, y / tex.size[1] / 1.5)); });
  const m = mesh(g, toon({ map: tex.map, color: "#ffffff", relief: 0.8, vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; m.userData.noInk = true; m.receiveShadow = true;
  /** a point of the wall: j along L is nearest to (x, z), y as asked */
  const spots = rows.flatMap((r, i) => (wall[i][0] < -26 && wall[i][0] > -45 ? r.filter((_, j) => L[j].fall < 0.05) : []));
  return { m, spots };
};

// ---------- 2 · places in the world ----------
/** the school: where it stands and the way its open side looks (away from the falls: they are seen through its back windows) */
export const SCHOOL: V3 = [-86, land(-86, -46) - 0.02, -46], SCHOOL_RY = Math.atan2(-0.86, -0.51);
/** a point of the school in the world: right, up, out of its open side (m) */
export const inSchool = (x: number, y: number, z: number): V3 => { const c = Math.cos(SCHOOL_RY), s = Math.sin(SCHOOL_RY); return [SCHOOL[0] + x * c + z * s, SCHOOL[1] + y, SCHOOL[2] - x * s + z * c]; };
/** the landing stage: its deck lies over the water, along +X */
export const JETTY: V3 = [-65.2, bedH(ENDS + 40, 60) + 0.15, -40];
export const ROCKS: V3 = [36, -DROP + 0.75, SHORE];
/** the barrel, 1.5 m: a closed one, or one that is open on one side (+Z) with everything that is in it: the anvil in its foot, cushions, the strap */
export const tong = (open = true) => {
  const M = { px: 2.6, line: 1.2, angle: 34 }, g = new THREE.Group(), keg = model(open ? "oak_keg_cut" : "oak_keg", M), lid = put(model("keg_lid", M), [0, 1.47, 0]), anvil = put(model("keg_anvil", M), [0, 0.07, 0]); g.add(keg, lid);
  if (open) { const seat = put(model("cushion", M), [0, 0.27, 0.02], 0.2), back = model("cushion", { ...M, mats: { cushion: toon({ color: "#3f7fb8" }) } }); back.position.set(0, 0.62, -0.32); back.rotation.set(PI / 2, 0, 0); back.scale.setScalar(0.92); seat.scale.set(1.05, 0.55, 1.05); g.add(anvil, seat, back); }
  return Object.assign(g, { keg, lid, anvil });
};
/** what is on the two sides of the board */
const chalk = (key: string, fn: (x: CanvasRenderingContext2D) => void) => { const t = paintTex(key, 1024, 584, [1.98, 1.13], (x) => { x.clearRect(0, 0, 1024, 584); x.lineCap = x.lineJoin = "round"; x.strokeStyle = x.fillStyle = "#f6f3e6"; fn(x as unknown as CanvasRenderingContext2D); }); return toon({ map: t.map, glow: 0.75 }); };
const curve = (x: CanvasRenderingContext2D, p: [number, number][], w = 6) => { x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
const kegShape = (x: CanvasRenderingContext2D, cx: number, cy: number, h: number, a = 0) => { x.save(); x.translate(cx, cy); x.rotate(a); const w = h * 0.33; x.lineWidth = 6; x.beginPath(); x.moveTo(-w * 0.62, -h / 2); x.quadraticCurveTo(-w * 1.35, 0, -w * 0.56, h / 2); x.lineTo(w * 0.56, h / 2); x.quadraticCurveTo(w * 1.35, 0, w * 0.62, -h / 2); x.closePath(); x.stroke(); for (const k of [-0.3, -0.1, 0.1, 0.3]) { const q = w * (0.98 - 1.3 * k * k); x.beginPath(); x.moveTo(-q, k * h); x.quadraticCurveTo(0, k * h + 9, q, k * h); x.stroke(); } x.restore(); };
/** side 0: her sums (the money runs out); side 1: the plan (over the falls in a barrel) */
const SUMS = (x: CanvasRenderingContext2D) => { x.font = "700 84px Georgia, serif"; x.textAlign = "right"; ["$ 12", "- 7", "- 4"].forEach((s, i) => x.fillText(s, 400, 130 + 100 * i)); curve(x, [[180, 352], [420, 352]], 8); x.fillText("$ 1", 400, 450); x.lineWidth = 7; x.beginPath(); x.ellipse(345, 420, 112, 66, 0, 0, 7); x.stroke(); x.textAlign = "center"; ["1 + 1 = 2", "2 + 2 = 4", "3 + 3 = 6"].forEach((s, i) => x.fillText(s, 735, 150 + 130 * i)); },
  PLAN = (x: CanvasRenderingContext2D) => { curve(x, [[40, 190], [120, 182], [210, 192], [300, 184], [372, 190]], 8); for (let i = 0; i < 6; i++) curve(x, Array.from({ length: 12 }, (_, k): [number, number] => [376 + 20 * i + 5 * Math.sin(k * 1.2 + i), 192 + 6 * i + k * 28]), 5); curve(x, [[372, 190], [368, 330], [380, 500]], 8); curve(x, [[330, 520], [400, 500], [470, 524], [560, 504], [650, 520], [740, 506], [980, 520]], 7); kegShape(x, 545, 190, 150, 0.6); x.setLineDash([20, 18]); curve(x, [[452, 120], [540, 60], [640, 150], [690, 330], [712, 440]], 6); x.setLineDash([]); curve(x, [[684, 408], [713, 446], [736, 402]], 7); },
  MONEY = (x: CanvasRenderingContext2D) => { x.font = "700 150px Georgia, serif"; x.textAlign = "center"; x.fillText("$ $ $", 850, 330); },
  AGE = (x: CanvasRenderingContext2D) => { x.font = "700 92px Georgia, serif"; x.textAlign = "center"; x.fillText("UMUR", 330, 118); x.font = "700 290px Georgia, serif"; x.fillText("63", 330, 430); curve(x, [[640, 480], [640, 330], [940, 330], [940, 480], [600, 480], [980, 480]], 8); for (let i = 0; i < 5; i++) { curve(x, [[680 + 55 * i, 330], [680 + 55 * i, 240]], 9); curve(x, [[680 + 55 * i, 222], [686 + 55 * i, 205], [680 + 55 * i, 186]], 6); } curve(x, Array.from({ length: 16 }, (_, k): [number, number] => [640 + 20 * k, 386 + 12 * Math.sin(k * 1.4)]), 6); },
  NOTE = (x: CanvasRenderingContext2D) => { x.fillStyle = "#fff6df"; x.fillRect(0, 0, 420, 420); x.fillStyle = "#c8372c"; x.font = "700 300px Georgia, serif"; x.textAlign = "center"; x.fillText("46", 210, 318); };
export const niagara = () => {
  const g = new THREE.Group(), r = rng(3), M = { px: 2.2, line: 1.1, angle: 34 };
  // ground, rock, water
  const falls = riverAndFalls(), pool = gorgeWater(), wall = cliff(), lawns = [bank(-1), bank(1)].map((b) => turf(b, "lawn", [-90, -50], 26));
  g.add(...lawns, wall.m, falls, pool, skyDome());
  // far away the gorge bends out of sight: a wooded hill stands across its end, so the water never stops at nothing
  const across = mesh(skin([-DROP - 3, -14, 6, 9].map((y, k) => Array.from({ length: 41 }, (_, j): V3 => { const u = j / 40, x = -330 + 1200 * u; return [x, y + (k > 1 ? 7 * Math.sin(u * 9) + 5 * Math.sin(u * 23) : 0), 1010 - 90 * Math.sin(PI * u) + 26 * k]; }))), toon({ color: "#7f9a6a", side: THREE.DoubleSide })); across.castShadow = false; across.userData.noInk = true; g.add(across);
  // boulders: in the rapids, along the brink, at the foot of the falls, on the shore
  const stones: THREE.Object3D[] = [], stone = (p: V3, s: V3, i: number, color?: string) => { const o = rock(p, s, i, { color }); o.rotation.y = i * 1.7; stones.push(o); };
  for (let i = 0; i < 13; i++) { const x = (i % 2 ? 1 : -1) * (24 + 36 * r()), z = brink(x) - [15, 29, 46][i % 3] - 1 - 5 * r(), h = 0.7 + 1.1 * r(); stone([x, bedH(brink(x) - z, x) + 0.05 * h, z], [h * (1.3 + r()), h, h * (1.1 + 0.6 * r())], 20 + i, "#9a8f88"); }
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (W - 1 - 26 * r()), p = sheet(x, 3), h = 1.6 + 2.6 * r(); stone([p[0] - s * (1 + 5 * r()), -DROP + 0.1 * h, p[2] + 2 + 5 * r()], [h * 1.4, h, h * 1.2], 40 + i, "#8f8781"); }
  for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, z = ENDS + 12 + 190 * r(), h = 0.9 + 2.2 * r() ** 2, x = swing(z) + s * (half(z) - 25 - 5 * r()); if (s > 0 && Math.abs(z - SHORE) < 30) continue; stone([x, -DROP + 0.4 * r(), z], [h * 1.5, h, h * 1.3], 80 + i, "#a49a90"); }
  // the flat rocks: low slabs one can stand on
  for (const [x, z, a, b, h, i] of [[0, 0, 5.4, 4.4, 0.9, 1], [-6.5, 5, 3.4, 2.8, 0.7, 2], [7, -4.5, 4.4, 3.6, 1.1, 3], [6, 7, 5, 3.6, 1.0, 4], [-4.5, -8, 3.2, 2.6, 0.8, 5], [13, 3, 4.6, 4, 1.5, 6], [1, 15, 4, 3, 0.9, 7], [3, -16, 4.4, 3.2, 1.0, 8]] as const) { const o = rock([ROCKS[0] + x, ROCKS[1] - h * 0.62, ROCKS[2] + z], [a, h, b], 200 + i, { color: "#b3a698" }), P = o.geometry.attributes.position; for (let k = 0; k < P.count; k++) if (P.getY(k) > 0.55) P.setY(k, 0.55 + 0.12 * (P.getY(k) - 0.55)); o.geometry.computeVertexNormals(); stones.push(o); }
  g.add(...stones);
  // foam: lumps along the foot of the falls and round the boulders of the rapids; spray that climbs out of the gorge
  const foot = lumps(420, 6, (q) => { const x = (2 * q() - 1) * (W - 3), p = sheet(x, 3), n = sheet(x, 1), size = 0.7 + 1.5 * q(), k = size + 0.5 + 5 * q() ** 1.4, dx = p[0] - n[0], dz = p[2] - n[2], l = Math.hypot(dx, dz) || 1; return { p: [p[0] + (dx / l) * k, -DROP - 0.2, p[2] + (dz / l) * k], s: size * (1.1 - k / 12) }; });
  const SPRAY = Array.from({ length: 64 }, (_, i) => { const x = (2 * r() - 1) * (W - 8), p = sheet(x, 3), high = i % 4 === 0, soft = high || i % 3 === 0, m = soft ? mist([0, 0, 0], 1, 1, "#ffffff") : puff({ seed: 1 + (i % 4), top: "#ffffff", low: "#d3e6ee", fog: 0.3 }); m.renderOrder = 2; g.add(m); return { m, x: p[0] * (high ? 0.7 : 1), z: p[2] + 3 + (high ? 14 : 9) * r(), size: high ? 44 + 22 * r() : soft ? 26 + 10 * r() : 9 + 7 * r(), up: high ? 62 + 22 * r() : 17 + 10 * r(), T: high ? 9 + 5 * r() : 4 + 3 * r(), k: r(), a: high ? 0.42 : soft ? 0.8 : 0.85, drift: (high ? 10 : 3) * (0.4 + r()) }; });
  const spray = (t: number, thick = 1) => SPRAY.forEach((s) => { const u = (t / s.T + s.k) % 1, z = s.size * (0.55 + 0.75 * u); s.m.position.set(s.x + s.drift * u, -DROP + 1 + s.up * (1 - (1 - u) ** 1.6), s.z + 0.6 * s.drift * u); s.m.scale.set(z, z, 1); (s.m.material as THREE.ShaderMaterial).uniforms.uA.value = thick * s.a * sm(0, 0.14, u) * (1 - sm(0.45, 1, u)); });
  // the bow that stands in the spray on a clear afternoon
  const bow = new THREE.Mesh(new THREE.RingGeometry(33, 40, 90, 1, 0.12, PI - 0.24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0.4 } }, vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `varying vec2 vP; uniform float uA; void main(){ float k = clamp((length(vP) - 33.0) / 7.0, 0.0, 1.0), a = atan(vP.y, vP.x); vec3 c = clamp(vec3(abs(k * 6.0 * 0.86 + 1.4 - 3.0) - 1.0, 2.0 - abs(k * 5.2 - 2.6), 2.2 - abs(k * 5.2 - 0.9)), 0.0, 1.0); c = mix(vec3(0.55, 0.4, 1.0), c, smoothstep(0.0, 0.12, k)); gl_FragColor = vec4(mix(c, vec3(1.0), 0.25), uA * smoothstep(0.0, 0.22, k) * smoothstep(1.0, 0.78, k) * smoothstep(0.1, 0.7, a) * smoothstep(3.04, 2.4, a)); }` }));
  bow.position.set(6, -DROP - 6, 34); bow.renderOrder = 1; bow.userData.noInk = bow.userData.noAO = true; g.add(bow);
  // trees in their October colours; bushes on the broken rock
  const free = (x: number, z: number, w: number) => edge(x, z) > w && Math.hypot(x - SCHOOL[0], z - SCHOOL[2]) > 13 && Math.hypot(x + 97, z + 52) > 15 && !(z > -50 && z < -28 && x < -60 && x > -96) && !(x > 96 && x < 170 && z > 20 && z < 96);
  const wood = (n: number, w: number, deep: number, z0: number, z1: number, h: number, side = 0) => { const L: { p: V3; h: number; k: number }[] = []; while (L.length < n) { const s = side || (r() < 0.5 ? -1 : 1), z = z0 + (z1 - z0) * r(), x = swing(z) + s * (half(z) + w + deep * r() ** 1.4); if (free(x, z, w)) L.push({ p: [x, land(x, z) - 0.1, z], h: h * (0.72 + 0.56 * r()), k: 0.2 + 0.6 * r() }); } return (i: number) => L[i]; };
  const TINTS = [{ dark: "#c4401f", light: "#ff9a35" }, { dark: "#d8871c", light: "#ffdb4a" }, { dark: "#5c8f3a", light: "#c2d64a" }];
  TINTS.forEach((c, i) => g.add(plants(["maple", "oak"], 26, 5 + i, wood(26, 7, 34, -120, 170, 8.6), c), plants(["maple_far", "oak_far"], 190, 15 + i, wood(190, 26, 120, -330, 380, 10), c), plants(["oak_far", "maple_far"], 170, 25 + i, wood(170, 90, 330, -700, 760, 14), c)));
  const ledge = (_: number, q: () => number) => { const p = wall.spots[Math.floor(q() * wall.spots.length)]; return { p: [p[0], p[1] - 0.2, p[2]] as V3, h: 1.6 + 2.4 * q(), k: q() }; };
  g.add(plants(["hazel_far", "hawthorn_far"], 170, 31, ledge, TINTS[2]), plants(["hazel_far", "hawthorn_far"], 90, 32, ledge, TINTS[1]), plants(["hazel_far"], 60, 33, ledge, TINTS[0]));
  const lawnAt = (at: [number, number], q: number, seed: number) => { const o = { preset: "lawn" as const, at, r: q, h: 0.2, seed, height: land, bare: (x: number, z: number) => { const a = x - SCHOOL[0], b = z - SCHOOL[2], c = Math.cos(SCHOOL_RY), s = Math.sin(SCHOOL_RY); return edge(x, z) < 2.4 || (Math.abs(a * c - b * s) < 4.1 && Math.abs(a * s + b * c) < 3.1); } }; return [meadow(o), blooms(o)]; };
  g.add(...lawnAt([-94, -51], 19, 7), ...lawnAt([-72, -42], 13, 8));
  // the school, its board and desks; the table with the pattern; the landing stage
  const school = put(model("schoolhouse", { ...M, angle: 40, mats: { cream_board: toon({ color: "#ffe9bd", coat: "wood", coatK: 0.8 }) } }), SCHOOL, SCHOOL_RY), room = put(new THREE.Group(), SCHOOL, SCHOOL_RY), frame = put(model("chalk_frame", M), [0, 0.35, 0.9]), board = model("chalk_board", M); board.position.set(0, 1.8, 0.9);
  /** what is written on it: two sides, two pictures each; the money is drawn from left to right */
  const written = Object.fromEntries(([["sums", 1, SUMS], ["plan", -1, PLAN], ["age", -1, AGE], ["plan2", 1, PLAN], ["money", 1, MONEY]] as const).map(([n, k, fn], i) => { const f = mesh(new THREE.PlaneGeometry(1.98, 1.13, 60, 1), chalk("tong_" + n.replace("2", ""), fn), [0, 0, k * (0.0165 + 0.0004 * i)]); if (k < 0) f.rotation.x = PI; f.castShadow = false; f.userData.noInk = true; board.add(f); return [n, f]; })) as Record<"sums" | "plan" | "age" | "plan2" | "money", THREE.Mesh>;
  // the sheet of paper with the age she gives
  const note = mesh(new THREE.PlaneGeometry(0.62, 0.62), toon({ map: paintTex("tong_note", 420, 420, [0.62, 0.62], (x) => NOTE(x as unknown as CanvasRenderingContext2D)).map, side: THREE.DoubleSide, glow: 0.45 })); note.userData.noInk = false; room.add(note);
  const desks = ([[-2.5, 1.75, 0.35], [2.5, 1.75, -0.35]] as const).flatMap(([x, z, a]) => [put(model("school_desk", M), [x, 0.35, z], a + PI), put(model("school_chair", M), [x + 0.1, 0.35, z + 0.55], a + PI)]);
  room.add(frame, board, ...desks); g.add(school, room);
  const jetty = put(model("jetty", M), JETTY, PI / 2); g.add(jetty);
  // a few houses of the town on the other side
  for (const [n, x, z, a] of [["lake_house", 112, 60, -2.2], ["lake_house", 132, 34, -2.0], ["depot", 118, 86, -2.5], ["water_tower", 146, 70, 0]] as const) g.add(put(model(n, M), [x, land(x, z) - 0.15, z], a));
  // the people along the edge of the gorge and by the water
  const folk: Spectator[] = [];
  for (const s of [-1, 1]) for (let i = 0; i < 130; i++) { const z = ENDS + 3 + 62 * r(), x = swing(z) + s * (half(z) + 1.2 + 6 * r() ** 1.3); folk.push({ p: [x, land(x, z), z], to: [-s, -0.7], from: [x + s * 14, land(x + s * 14, z), z] }); }
  const people = crowd(folk); g.add(people, foot);
  for (const [x, y, z, w, n] of [[-150, 105, -330, 120, 1], [70, 130, -380, 150, 2], [260, 95, -200, 110, 3], [-300, 105, 60, 120, 4], [180, 110, 260, 130, 5], [-80, 125, 330, 140, 6]] as const) g.add(cloud([x, y, z], w, n));
  return Object.assign(g, { userData: { people, board, written, note, school, room, jetty, at: (t: number, thick = 1) => { falls.at(t); pool.at(t); foot.at(t); spray(t, thick); } } });
};


// ---------- 3 · under water ----------
export const SURFACE = 24;
export const dalam = () => {
  const g = new THREE.Group(), r = rng(12), bed = noise({ seed: 41, freq: 0.09, octaves: 4 }), H = (x: number, z: number) => 1.1 * bed(x, z) + 9 * sm(16, 60, Math.hypot(x, z)) + 18 * sm(70, 116, Math.hypot(x, z)) + 0.2 * chip(x, z);
  const S = 96, N = 46, p: V3[][] = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: S + 1 }, (_, j): V3 => { const q = 0.05 + 120 * (i / N) ** 1.8, a = (j / S) * 2 * PI, x = Math.cos(a) * q, z = Math.sin(a) * q; return [x, H(x, z), z]; }));
  const floor = mesh(skin(p.map((q) => [...q].reverse())), toon({ color: "#c9b68f", coat: "earth", coatK: 0.8, relief: 0.6, side: THREE.DoubleSide })); floor.castShadow = false; floor.userData.noInk = true; g.add(floor);
  for (let i = 0; i < 46; i++) { const a = r() * 2 * PI, d = 4.5 + 26 * r() ** 0.8, h = 0.7 + 2.6 * r() ** 1.6 * Math.min(1, d / 10), x = Math.cos(a) * d, z = Math.sin(a) * d; const o = rock([x, H(x, z) + 0.15 * h, z], [h * (1.2 + 0.7 * r()), h, h * (1.1 + 0.5 * r())], 300 + i, { color: ["#a89a86", "#938c84", "#b3a184"][i % 3] }); o.rotation.y = 6 * r(); g.add(o); }
  // the skin of the water from below: bright, in moving nets of light
  const top = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: { value: 0 } }, vertexShader: `varying vec3 vWp; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vWp; uniform float uT; float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 q = vWp.xz * 0.34; q += 0.8 * vec2(vn(q * 0.8 + uT * 0.4), vn(q.yx * 0.8 - uT * 0.35)); float a = abs(vn(q + uT * 0.25) - 0.5) + 0.5 * abs(vn(q * 2.1 - uT * 0.3) - 0.5), d = length(vWp.xz - cameraPosition.xz); vec3 c = mix(vec3(0.86, 1.0, 0.97), vec3(0.35, 0.78, 0.80), smoothstep(0.02, 0.22, a)); gl_FragColor = vec4(mix(c, vec3(0.122, 0.561, 0.604), smoothstep(10.0, 58.0, d)), 1.0); }` });
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(PI / 2), top); roof.position.y = SURFACE; roof.userData.noInk = roof.userData.noAO = true; g.add(roof, skyDome());
  // light that falls through it
  Array.from({ length: 9 }, (_, i) => { const x = -13 + 3.4 * i + 2 * r(), z = -13 + 9 * r(), w = 0.7 + 1.1 * r(), s = shaft([x - w, SURFACE, z], [x + w, SURFACE, z], [0.16, -1, 0.1], 23, { color: "#c8fff2", strength: 0.3 }); g.add(s); return s; });
  // where the falls strike: a column of white bubbles from above, and single ones that climb everywhere
  const B = Array.from({ length: 900 }, () => ({ a: 6.283 * r(), q: Math.sqrt(r()), k: r(), v: 0.6 + 0.8 * r(), s: 0.1 + 0.34 * r() ** 2 })), F = Array.from({ length: 260 }, () => ({ x: 26 * (r() - 0.5), z: -16 + 22 * r(), k: r(), v: 1.2 + 1.2 * r(), s: 0.025 + 0.075 * r() ** 2, w: 6 * r() }));
  const white = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), toon({ color: "#f2fffc", shade: "#8fd0d6", glow: 0.35 }), B.length), small = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), toon({ color: "#dcfbf8", spec: 0.9, glow: 0.4 }), F.length), o = new THREE.Object3D();
  for (const m of [white, small]) { m.frustumCulled = false; m.castShadow = false; m.userData.noAO = true; g.add(m); } white.userData.noInk = true; inkAll(small, { px: 1.4, edges: false });
  const JET: V3 = [-7.5, SURFACE, -9.5];
  const at = (t: number, jet = 1) => {
    top.uniforms.uT.value = t;
    // down in the middle, up again round it
    B.forEach((b, i) => { const u = (t * b.v * 0.34 + b.k) % 1, down = u < 0.5, h = down ? 1 - 2 * u : 2 * u - 1, y = 5 + (SURFACE - 5) * h, R = down ? 0.6 + 2.4 * (1 - h) : 3 + 2.6 * (1 - h) + 2.2 * h; o.position.set(JET[0] + Math.cos(b.a + 0.6 * u) * R * b.q, y, JET[2] + Math.sin(b.a + 0.6 * u) * R * b.q); o.scale.setScalar(jet * b.s * (0.5 + 1.1 * Math.min(1, (1 - h) * 2 + 0.2)) * Math.min(1, 8 * Math.abs(u - 0.5) + 0.25) + 1e-4); o.updateMatrix(); white.setMatrixAt(i, o.matrix); });
    F.forEach((b, i) => { const y = ((t * b.v) / SURFACE + b.k) % 1; o.position.set(b.x + 0.18 * Math.sin(3 * t + b.w), y * SURFACE, b.z + 0.18 * Math.cos(2.6 * t + b.w)); o.scale.setScalar(b.s * (0.6 + 0.7 * y) * sm(0, 0.05, y) * (1 - sm(0.97, 1, y)) + 1e-4); o.updateMatrix(); small.setMatrixAt(i, o.matrix); });
    white.instanceMatrix.needsUpdate = small.instanceMatrix.needsUpdate = true;
  };
  return Object.assign(g, { userData: { at, H } });
};
