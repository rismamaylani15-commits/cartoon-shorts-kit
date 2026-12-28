// Dua Kata · THE PLACES, closed on every side. Metres, y up. jalan: a street of old shop houses along X, his shop at x 0 facing +Z; the other side of the street faces it; both ends are closed by houses. It is seen on six days: a market day, the evening of the
// fire, the storm of the crisis, the morning of ash, the night of the candles, the evening of the lanterns. kampus: the gate of a campus before the city (threejs-worldgen). dalam: inside his shop. kelas: a class while it rains. Solid things: Sculta.
import * as THREE from "three";
import { DAY, DUSK, NIGHT, ROOM, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { fire, halo } from "../../kit/toon/fx";
import { city } from "../../kit/toon/city";
import { litter } from "../../kit/toon/litter";
import { put } from "../../kit/toon/player";
import { skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { wet } from "../../kit/toon/wet";
import { shine } from "../../kit/toon/lamps";
import { grove } from "../beringin/sets";
import { all, at, clouds, floor, run, sheet } from "../krakatau/sets";
import { LILIN, abu, benda, foto, hujan, kertas, lampion, lautLilin, pintu, uang } from "./things";

const PI = Math.PI, M = { px: 2.2, line: 1.1, angle: 36 }, FAR = { px: 1.6, line: 0.7, angle: 40 }, mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---------- the light: from the upper left in every place ----------
export const SIANG: Look = { ...DAY, sun: [-0.5, 0.62, 0.6], lit: "#fff1d2", fogD: [60, 420], fog: "#e6dcc4" };
/** after years: the same street, a clear warm day */
export const KINI: Look = { ...DAY, sun: [-0.48, 0.66, 0.58], lit: "#fff4dc", fogD: [70, 480], fog: "#d9e6e6" };
const LANGIT_API: Look["sky"] = [[0, "#ff8a3c"], [0.05, "#e8582e"], [0.12, "#a8324a"], [0.24, "#5c2358"], [0.45, "#2a1a4c"], [1, "#130f30"]];
/** the evening the city burns: a red low sky, the shaded sides violet */
export const MERAH: Look = { ...NIGHT, hdri: "belfast_sunset_puresky", hdriK: 0.4, sun: [-0.55, 0.5, 0.62], lit: "#d48a86", shade: "#46285e", cast: "#5e3468", sky: LANGIT_API, fog: "#8a3a48", fogD: [14, 120], sunShadow: 0.35, cloud: { top: "#e0603a", low: "#4a2350" } };
/** he paints: darker, the fire does most of the light */
export const GELAP: Look = { ...MERAH, hdriK: 0.3, lit: "#a3607a", shade: "#33204e", cast: "#472a58", fog: "#5e2a44", fogD: [10, 90], sunShadow: 0 };
/** the same red evening, seen over the whole city */
export const KOTA_MERAH: Look = { ...MERAH, fogD: [50, 620], fog: "#8a3a48" };
export const SENJA: Look = { ...DUSK, sun: [-0.6, 0.42, 0.5], lit: "#cf98a4", fogD: [40, 520], sunShadow: 0.25 };
export const BADAI: Look = { ...NIGHT, hdriK: 0.5, sun: [-0.4, 0.8, 0.5], lit: "#6f78b8", shade: "#262a62", cast: "#343a78", fogD: [6, 46], fog: "#2a2e62", sunShadow: 0 };
export const PAGI: Look = { ...DAY, hdriK: 0.75, sun: [-0.62, 0.46, 0.6], lit: "#d6ccca", shade: "#777690", cast: "#84829a", sky: [[0, "#e9d9cc"], [0.1, "#cfc6c8"], [0.3, "#a9a8b6"], [1, "#7f869c"]], fog: "#c9c1c0", fogD: [9, 70], cloud: { top: "#e2dcda", low: "#9a98a8" } };
export const MALAM: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.6, sun: [-0.46, 0.66, 0.58], lit: "#6d78c0", shade: "#1f2a68", cast: "#2c3778", fogD: [14, 110], fog: "#1f2860", sunShadow: 0 };
export const LAMPION: Look = { ...NIGHT, hdri: "dikhololo_night", hdriK: 0.8, sun: [-0.46, 0.66, 0.58], lit: "#a694c8", shade: "#40357c", cast: "#4c4088", fogD: [24, 170], fog: "#3a3578", sunShadow: 0 };
export const DALAM: Look = { ...NIGHT, hdriK: 0.4, sun: [-0.4, 0.8, 0.5], lit: "#6f6aa6", shade: "#26245c", cast: "#36326e", fogD: [9, 40], sunShadow: 0 };
export const SEMBUNYI: Look = { ...DALAM, hdriK: 0.25, lit: "#454680", shade: "#16173e", cast: "#23244e" };
export const KELAS: Look = { ...ROOM, hdri: "small_empty_room_1", hdriK: 0.5, sun: [-0.42, 0.75, 0.5], lit: "#a9b4d0", shade: "#5a6088", cast: "#666c92", fogD: [12, 60], sunShadow: 0 };

// ---------- smoke over a city: one upright card, always turned to the camera ----------
const ASAP_V = /* glsl */ `uniform vec2 uWH; varying vec2 v; void main(){ v = vec2(position.x * 2.0, position.y); vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - c)); gl_Position = projectionMatrix * viewMatrix * vec4(c + r * position.x * uWH.x + vec3(0.0, position.y * uWH.y, 0.0), 1.0); }`;
const ASAP_F = /* glsl */ `uniform float uT, uK, uS; uniform vec3 uHot, uTop; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); } float fb(vec2 p){ return 0.5 * n(p) + 0.27 * n(p * 2.1 + 3.0) + 0.15 * n(p * 4.3 + 7.0) + 0.08 * n(p * 8.7); }
void main(){ float y = v.y; vec2 q = vec2(v.x + 0.35 * y * y + 0.18 * sin(3.0 * y - 0.25 * uT + uS), y * 3.2 - 0.16 * uT); float w = 0.16 + 0.62 * y, b = fb(vec2(q.x * 2.4 / (0.5 + w), q.y) + uS * 7.0), d = 1.0 - abs(v.x + 0.35 * y * y + 0.18 * sin(3.0 * y - 0.25 * uT + uS)) / w; float a = smoothstep(0.02, 0.34, d + 0.75 * (b - 0.5)) * smoothstep(0.0, 0.03, y) * (1.0 - smoothstep(0.55, 1.0, y)) * uK; float s = smoothstep(0.25, 0.75, b + 0.25 * d); vec3 c = mix(uTop * 0.45, uTop, s); c = mix(c, uHot, (1.0 - smoothstep(0.0, 0.42, y)) * (0.35 + 0.6 * s)); if (a < 0.01) discard; gl_FragColor = vec4(c, a * 0.94); }`;
const rgb3 = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
export const asap = (w: number, h: number, o: { seed?: number; hot?: string; top?: string } = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: ASAP_V, fragmentShader: ASAP_F, uniforms: { uT: { value: 0 }, uK: { value: 1 }, uS: { value: o.seed ?? 1 }, uWH: { value: new THREE.Vector2(w, h) }, uHot: { value: rgb3(o.hot ?? "#ff8a3a") }, uTop: { value: rgb3(o.top ?? "#4a3350") } } })); m.frustumCulled = false; m.castShadow = false; m.userData.noInk = m.userData.noAO = true; return Object.assign(m, { at: (t: number, k = 1) => { m.material.uniforms.uT.value = t; m.material.uniforms.uK.value = k; m.visible = k > 0.01; } }); };

// ---------- the street ----------
/** the edge of the pavement, the road, the other side */
export const TROTOAR = 2.5, SEBERANG = 9.6, DEPAN = 12.2, JALAN = -0.13, LEBAR = 4.42, UJUNG = 57;
const N = 12;
/** the candles begin here, near the camera, and go down the street to −X */
export const LILIN_X = 7.6;
type Hari = { naik?: number; tulis?: number; pudar?: number; hangus?: boolean; bakar?: number; jendela?: number; lampion?: number; gantung?: boolean; lilin?: number; abu?: number; bara?: number; basah?: number; genang?: number; hujan?: number; mata?: V3; langit?: "asap" | "tenang"; pasar?: boolean };
export const LAMPU: V3[] = (() => { const L: V3[] = []; for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = -13.5 + 4.4 * k; L.push([x + 0.5 * Math.sin(k * 2.3), 4.35 - 0.75 * Math.sin(PI * u), mix(0.2, DEPAN - 0.2, u)]); } return L.sort((a, b) => a[0] - b[0] || a[2] - b[2]); })();
export const jalan = () => {
  const g = new THREE.Group(), r = rng(8); g.add(skyDome()); const awan = new THREE.Group(); clouds(awan, [[-120, 84, -260, 130, 1], [90, 96, -300, 150, 2], [240, 80, -160, 120, 4], [-260, 90, 60, 150, 5], [60, 92, 300, 160, 3], [-90, 86, 280, 130, 2]]); g.add(awan);
  // the ground: pavements of tiles, the road
  const batu = (z0: number, z1: number) => { const m = mesh(new THREE.BoxGeometry(2 * UJUNG + 8, 0.6, z1 - z0), toon({ color: "#c2b3a2", coat: "stone", coatK: 1.1, cobble: 0.55 }), [0, -0.3, (z0 + z1) / 2]); m.castShadow = false; return m; }, bibir = (z: number) => mesh(new THREE.BoxGeometry(2 * UJUNG + 8, 0.62, 0.2), toon({ color: "#d8d0c4", coat: "cement" }), [0, -0.3, z]);
  g.add(batu(-6, TROTOAR), batu(SEBERANG, DEPAN + 6), bibir(TROTOAR), bibir(SEBERANG), floor(sheet(run(-UJUNG - 4, UJUNG + 4, 1.6), run(TROTOAR - 0.1, SEBERANG + 0.1, 0.8), () => JALAN), "#7b7480", "stone", 0.7));
  const garis: THREE.Matrix4[] = []; for (let x = -UJUNG; x < UJUNG; x += 3.2) garis.push(at([x, 0, 0])); const gm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 0.13).rotateX(-PI / 2).translate(0, JALAN + 0.02, (TROTOAR + SEBERANG) / 2), toon({ color: "#e6dcc0", coat: "paint" }), garis.length); garis.forEach((q, i) => gm.setMatrixAt(i, q)); gm.castShadow = false; gm.userData.noInk = true; g.add(gm);
  // when it rains: the road is a mirror, drops fall
  const air = wet(new THREE.PlaneGeometry(2 * UJUNG, SEBERANG - TROTOAR - 0.1), JALAN + 0.026), tetes = hujan(900, [15, 7, 16], 9); air.position.z = (TROTOAR + SEBERANG) / 2; tetes.position.set(0, JALAN, 5); g.add(air, tetes);
  // the houses: his in the middle, three kinds in turn, the other side, both ends
  const L: { m: THREE.Matrix4; k: number; dekat: boolean; x: number }[] = []; for (let i = -N; i <= N; i++) { if (i) L.push({ m: at([i * LEBAR, 0, 0], 0, [1, 1 + 0.05 * Math.sin(i * 2.7), 1]), k: (i + 30) % 3, dekat: Math.abs(i) <= 2, x: i * LEBAR }); L.push({ m: at([i * LEBAR + 0.7, 0, DEPAN], PI, [1, 1 + 0.05 * Math.sin(i * 1.9 + 1), 1]), k: (i * 2 + 31) % 3, dekat: false, x: 99 }); }
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) L.push({ m: at([s * (N * LEBAR + 3.4), 0, -1.2 + 4.42 * j], -s * PI / 2, [1, 1.08, 1]), k: j % 3, dekat: false, x: 99 });
  const RUKO = ["dua_ruko_a", "dua_ruko_b", "dua_ruko_c"], jauh = new THREE.Group(), utuh = new THREE.Group(), hangus = new THREE.Group();
  RUKO.forEach((n, k) => { jauh.add(all(n, L.filter((q) => q.k === k && !q.dekat).map((q) => q.m), 1.7)); utuh.add(all(n, L.filter((q) => q.k === k && q.dekat).map((q) => q.m), 2)); });
  // his neighbours to the left and right after the fire
  hangus.add(all("dua_hangus_a", [at([-LEBAR, 0, 0]), at([2 * LEBAR, 0, 0])], 2), all("dua_hangus_b", [at([LEBAR, 0, 0]), at([-2 * LEBAR, 0, 0])], 2)); for (const [x, z, a] of [[-4.1, 1.5, 0.3], [4.6, 1.3, 2.6], [-7.6, 1.6, 1.2], [8.8, 1.5, 0.2]] as const) hangus.add(put(benda("puing", 1, M), [x, 0, z], a), contact(x, z, 1.3, 0.02, 0.4, 0.8));
  g.add(jauh, utuh, hangus);
  // his own shop: the counter in the opening, the sign, the door
  const toko = put(benda("ruko_a", 1, M), [0, 0, 0]), papan = put(benda("papan", 1, M), [0, 3.05, 0.2]), P = pintu(); g.add(toko, papan, P);
  const isi = new THREE.Group(); isi.add(put(model("koin_shelf", M), [0, 0, -0.82])); for (const [x, z, a] of [[-1.15, -0.45, 0.2], [1.12, -0.5, -0.3], [-0.72, -0.62, 0.1]] as const) isi.add(put(benda("karung", 0.9, M), [x, 0, z], a)); g.add(isi);
  // windows with light behind: the panes of the houses, the nearest first
  const J: { p: V3; ry: number }[] = []; for (const q of L) { const e = new THREE.Vector3(), o = new THREE.Quaternion(), s = new THREE.Vector3(); q.m.decompose(e, o, s); const a = 2 * Math.atan2(o.y, o.w); for (const x of q.k === 1 ? [-0.95, 0.95] : [-1.25, 0, 1.25]) for (const y of [3.75, 5.95]) if (r() < 0.5) J.push({ p: new THREE.Vector3(x, y * s.y, -0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(e).toArray() as V3, ry: a }); } J.sort((a, b) => Math.hypot(a.p[0], a.p[2] - 6) - Math.hypot(b.p[0], b.p[2] - 6));
  const kaca = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.8, 1.2), toon({ color: "#ffc766", glow: 0.95, bare: true }), J.length); J.forEach((q, i) => kaca.setMatrixAt(i, at(q.p, q.ry))); kaca.castShadow = false; kaca.userData.noInk = true; kaca.frustumCulled = false; g.add(kaca);
  // smoke and glow over the roofs, fire far down the street, ash, embers
  const A = ([[-34, -26, 34, 60, 1], [18, -44, 40, 74, 2], [52, 6, 30, 52, 3], [-58, 10, 34, 58, 4], [30, 46, 34, 60, 5], [-24, 50, 34, 64, 6]] as const).map(([x, z, w, h, s]) => { const m = asap(w, h, { seed: s }); m.position.set(x, 3, z); g.add(m); return m; });
  const API = ([[-24, 0.9, 2.2, 3.4, 5], [27, 1.0, 2.6, 3.8, 6], [36, 11, 2.2, 3.4, 7], [-38, 10.8, 2.6, 4, 8]] as const).map(([x, z, w, h, s]) => { const m = fire(w, h, { n: 7, seed: s }); m.position.set(x, 0, z); g.add(m); const q = halo("#ff7a2c", 9, 0.7); q.position.set(x, 1.8, z); g.add(q); return { m, q }; });
  const debu = abu(420, [16, 6, 12], { size: 0.022, seed: 4, color: "#b8aeb0" }), bara = abu(170, [14, 6, 10], { size: 0.016, color: "#ff8a30", fall: -0.5, seed: 8, glow: 1 }); debu.position.set(0, 0, 4.6); bara.position.set(0, 0, 4.2); g.add(debu, bara);
  const sampah = litter(-9, 9, 0.4, 9, 0.02, { per: 0.8, seed: 5 }); g.add(sampah);
  // lanterns on their lines; candles on the road
  const lam = lampion(LAMPU), tali = new THREE.Group(); for (let k = 0; k < 7; k++) { const x = -13.5 + 4.4 * k + 0.5 * Math.sin(k * 2.3); tali.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(x, 4.37 - 0.75 * Math.sin((PI * i) / 12), mix(0, DEPAN, i / 12)))), 40, 0.013, 6), toon({ color: "#4a2a2a" }))); } g.add(lam, tali);
  const lil = lautLilin(-36, LILIN_X, TROTOAR + 0.35, SEBERANG - 0.35, JALAN, (x, z) => Math.abs(x - 6.1) > 0.45 || Math.abs(Math.abs(z - 6.05) - 0.63) > 0.34); g.add(lil); g.userData.lilin = lil.banyak;
  g.userData.at = (t: number, q: Hari = {}): Glow[] => {
    P.at(q.naik ?? 0, q.tulis ?? 0, q.pudar ?? 0); P.visible = (q.naik ?? 0) < 2.18; isi.visible = (q.naik ?? 0) > 0.02; utuh.visible = !q.hangus; hangus.visible = !!q.hangus; awan.visible = q.langit !== "asap" && q.lilin === undefined && q.langit !== "tenang"; gm.visible = q.lilin === undefined; sampah.visible = q.langit === "asap" && !q.basah;
    air.at(t, q.basah ?? 0, q.hujan ?? 0, q.genang ?? 0); tetes.at(t, q.hujan ?? 0, q.mata);
    A.forEach((m) => m.at(t, q.langit === "asap" ? 1 : 0)); const b = q.bakar ?? 0; API.forEach(({ m, q: h }, i) => { m.at(t, b); m.visible = h.visible = b > 0.02; h.scale.setScalar(Math.max(0.01, b * (1 + 0.08 * Math.sin(8 * t + i)))); });
    debu.at(t, q.abu ?? 0, q.mata); bara.at(t, q.bara ?? 0, q.mata); kaca.count = Math.round(J.length * (q.jendela ?? 0)); kaca.visible = kaca.count > 0;
    lam.visible = tali.visible = !!q.gantung; if (q.gantung) lam.at(t, q.lampion ?? 0); lil.visible = q.lilin !== undefined; if (q.lilin !== undefined) lil.at(t, q.lilin);
    const G: Glow[] = []; if (b > 0.02) for (const [x, z] of [[-9, 6], [10, 7]]) G.push({ pos: [x, 2.2, z], color: "#ff6a28", strength: b * (0.85 + 0.15 * Math.sin(9 * t + x) + 0.08 * Math.sin(23 * t)), reach: 13, shade: 0.5 });
    if (q.lampion) for (const x of [-4.6, 0, 4.6]) G.push({ pos: [x, 3.3, 3.4], color: "#ff5a34", strength: 0.75 * sm(0, 20, q.lampion), reach: 7 });
    return G; };
  return g;
};

// ---------- the gate of the campus ----------
export const KURSI: V3[] = [[-0.98, 0, 1.75], [-0.33, 0, 1.68], [0.33, 0, 1.68], [0.98, 0, 1.75]];
export const kampus = () => {
  const g = new THREE.Group(), r = rng(5); g.add(skyDome()); clouds(g, [[-130, 78, -330, 130, 1], [150, 90, -360, 150, 2], [-260, 84, 60, 130, 3], [240, 80, 80, 130, 4], [40, 86, 320, 150, 5]]);
  const kota = city("city", { size: 0.62, thick: 0, flowers: 0, trees: false, hills: 0 }); kota.position.set(0, -0.6, -430); g.add(kota);
  g.add(floor(sheet(run(-60, 60, 1.6), run(-26, 44, 1.6), () => 0), "#a79c98", "stone", 0.8, 0.7), put(benda("gerbang", 1, M), [0, 0, 0]));
  // the ground runs on under the trees until the city begins
  const taman = floor(sheet(run(-900, 900, 30), run(-900, 900, 30), () => -0.12), "#8a9a6c", "earth", 0.5); g.add(taman);
  const T: { p: V3; h: number; k?: number }[] = []; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; T.push({ p: [s * (7.2 + 13 * r()), 0, -1.5 - 20 * r()], h: 4.4 + 2.8 * r(), k: r() }); } for (let i = 0; i < 46; i++) { const a = -0.15 + ((PI + 0.3) * i) / 45, d = 26 + 9 * r(); T.push({ p: [d * Math.cos(a), 0, 12 + d * Math.sin(a) * 0.95], h: 5 + 3 * r(), k: r() }); } g.add(grove(["mango", "fig"], T.slice(0, 26), 12), grove(["mango_far", "fig_far", "palm_far"], T.slice(26), 13));
  for (const p of KURSI) { const c = put(model("school_chair", M), p, 0), j = put(benda("jaket", 1, M), [p[0], 0.02, p[2] - 0.17]), b = put(benda("bunga", 0.95, M), [p[0] + 0.02, 0.37, p[2] + 0.06], 0.35); g.add(c, j, b, contact(p[0], p[2], 0.42, 0.015, 0.4, 0.4)); }
  const A = ([[-22, -120, 40, 88, 1], [26, -150, 52, 116, 2], [62, -130, 46, 92, 3], [-70, -145, 50, 104, 4], [2, -200, 66, 160, 6]] as const).map(([x, z, w, h, s]) => { const m = asap(w, h, { seed: s }); m.position.set(x, 2, z); g.add(m); const q = halo("#ff6a2a", 50, 0.8); q.position.set(x, 11, z + 1); g.add(q); return { m, q }; });
  const L = [-1.3, -0.65, 0, 0.65, 1.3].map((x, i) => { const c = shine(put(model("ngepet_lilin", M), [x, 0, 2.55 + 0.1 * Math.abs(x)]), { color: "#ffb35a", strength: 0.55, reach: 2.2, at: [0, 0.2, 0], flame: true }), f = fire(0.07, 0.16, { n: 1, seed: i }); f.position.set(x, 0.16, 2.55 + 0.1 * Math.abs(x)); g.add(c, f); return { c, f }; });
  g.userData.at = (t: number, q: { asap?: number } = {}): Glow[] => { const k = q.asap ?? 0; A.forEach(({ m, q: h }, i) => { const u = sm(0.12 * i, 0.4 + 0.12 * i, k); m.at(t, u); h.visible = u > 0.02; h.scale.setScalar(Math.max(0.01, 34 * u * (1 + 0.06 * Math.sin(7 * t + i)) / 34)); }); L.forEach(({ c, f }, i) => { f.at(t + i, 1); c.userData.lampK = 0.9 + 0.1 * Math.sin(9 * t + 2 * i); }); return k > 0.02 ? [{ pos: [0, 7, -16], color: "#ff7a34", strength: 0.75 * k * (1 + 0.08 * Math.sin(8 * t)), reach: 34 }, { pos: [0, 3.4, 5], color: "#ff8a48", strength: 0.5 * k, reach: 12 }] : []; };
  return g;
};

// ---------- inside his shop: the door wall at z 0, the back wall at z −5 ----------
export const FOTO: V3 = [0.15, 1.62, -4.93], CELAH = 0.13;
/** the light that falls in under the door, with the shadows of feet. at(k, X): how bright, where the feet stand (x, m; up to six) */
const cahayaCelah = () => { const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 }, uX: { value: new Float32Array(6).fill(99) } }, vertexShader: `varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `uniform float uK, uX[6]; varying vec2 p; void main(){ float d = -p.y, s = 0.0; for (int i = 0; i < 6; i++) s = max(s, 1.0 - smoothstep(0.1 + 0.03 * d, 0.13 + 0.15 * d, abs(p.x - uX[i] * (1.0 + 0.1 * d)))); float e = 1.0 - smoothstep(1.3 + 0.1 * d, 1.5 + 0.3 * d, abs(p.x)); float a = uK * e * (1.25 * exp(-1.25 * d) + 0.15 * exp(-0.6 * d)) * (1.0 - 0.96 * s) * (1.0 - smoothstep(2.2, 3.2, d)); gl_FragColor = vec4(vec3(1.0, 0.5, 0.2) * a, a); }` }), m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2).rotateX(-PI / 2).translate(0, 0, -1.6), mat); m.position.set(0, 0.012, -0.1); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.renderOrder = 3; return Object.assign(m, { at: (k: number, X: number[]) => { mat.uniforms.uK.value = k; const a = mat.uniforms.uX.value as Float32Array; a.fill(99); X.slice(0, 6).forEach((x, i) => (a[i] = x)); } }); };
export const dalam = () => {
  const g = new THREE.Group(); g.add(skyDome(), put(benda("dalam", 1, M), [0, 0, 0]));
  const P = benda("pintu", 1, M); P.rotation.y = PI; P.position.set(0, CELAH, -0.16); g.add(P);
  // outside the gap: a glowing floor, the soles that stand on it
  const luar = mesh(new THREE.BoxGeometry(3.6, 0.7, 0.02), toon({ color: "#ff9a48", glow: 1, bare: true }), [0, 0.3, 0.55]); luar.castShadow = false; luar.userData.noInk = true; const kaki = Array.from({ length: 6 }, () => { const m = mesh(new THREE.BoxGeometry(0.13, 0.4, 0.26), toon({ color: "#170d1c", bare: true }), [0, 0.2, 0.1]); m.userData.noInk = true; g.add(m); return m; }), C = cahayaCelah(); g.add(luar, C);
  const meja = put(model("koin_counter", M), [-1.2, 0, -4.15], 0);
  // the shop: shelves along the walls, the counter, sacks, tins
  g.add(put(model("koin_shelf", M), [-2.15, 0, -2.2], PI / 2), put(model("koin_shelf", M), [2.15, 0, -2.6], -PI / 2), meja); for (const [x, z, a, k] of [[1.75, -4.45, -0.4, 1], [1.3, -4.62, 0.2, 0.9], [1.95, -0.9, -1.2, 1], [-1.95, -0.75, 1.1, 1]] as const) g.add(put(benda("karung", k, M), [x, 0, z], a), contact(x, z, 0.4, 0.014, 0.45, 0.32));
  g.add(put(benda("bingkai", 1, M), FOTO), put(foto(), [FOTO[0], FOTO[1], FOTO[2] + 0.012]));
  const L = shine(put(model("ngepet_lampu", M), [0.15, 2.42, -3.3]), { color: "#ffc070", strength: 1, reach: 5.2, at: [0, -0.16, 0] }), H = halo("#ffb85c", 1, 0.55); H.position.set(0.15, 2.28, -3.24); L.traverse((o) => (o.castShadow = false)); g.add(L, H);
  g.userData.at = (t: number, q: { lampu?: number; celah?: number; kaki?: number[] } = {}): Glow[] => { const k = (q.lampu ?? 0) * (0.95 + 0.05 * Math.sin(9 * t + Math.sin(23 * t))), c = (q.celah ?? 0) * (0.92 + 0.08 * Math.sin(11 * t) + 0.05 * Math.sin(27 * t)), X = q.kaki ?? []; L.userData.lampK = k; H.visible = meja.visible = k > 0.02; H.scale.setScalar(Math.max(0.01, k)); C.at(c, X); C.visible = luar.visible = c > 0.01; kaki.forEach((m, i) => { m.visible = i < X.length; if (m.visible) m.position.x = X[i]; }); return c > 0.01 ? [{ pos: [0, 0.35, -0.7], color: "#ff7a34", strength: 0.62 * c, reach: 4.6 }] : []; };
  return g;
};

// ---------- the class while it rains ----------
export const JENDELA: V3 = [-2.2, 1.75, -2.6];
export const kelas = () => {
  const g = new THREE.Group(); g.add(skyDome(), model("cermin_kelas", M)); const H = hujan(260, [5, 4.4, 2.4]); H.position.set(-2.2, 0, -4.2); g.add(H);
  const langit = mesh(new THREE.PlaneGeometry(6, 5), toon({ color: "#5d6c96", glow: 0.9, bare: true }), [-2.2, 1.8, -6]); langit.castShadow = false; langit.userData.noInk = true; g.add(langit);
  g.userData.kilat = langit; g.userData.at = (t: number, q: { kilat?: number } = {}): Glow[] => { H.at(t, 1); const k = q.kilat ?? 0; ((langit.material as THREE.ShaderMaterial).uniforms.uColor.value as THREE.Vector3).set(mix(0.33, 1, k), mix(0.4, 1, k), mix(0.6, 1, k)); return [{ pos: [-1.7, 1.8, -1.9], color: "#b9ccff", strength: 0.35 + 1.1 * k, reach: 4 + 3 * k }]; };
  return g;
};
export { LILIN, benda, kertas, uang };
/** a thin grey smoke that still rises from what burnt */
export const asapTipis = (w: number, h: number, seed: number) => asap(w, h, { seed, hot: "#8d8790", top: "#a29ca4" });
