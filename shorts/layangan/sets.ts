// Layangan · ONE WORLD: the gorge of a great river, 1848, closed on every side. Metres, y up. The gorge runs along X, 100 m wide, 40 m deep: the near bank is z > -3, the far bank z < -103. Snow lies on it in winter; the last scene has the same place in summer, with the bridge.
// Water after tong_niagara (river shader), the hamlet from threejs-worldgen, trees and bushes ProcThreeTree, grass of the kit, everything else Sculta (tools/props/lay_*.sculta). Rock and ground wear Material Maker paints.
import * as THREE from "three";
import { DAY, NIGHT, rgb, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { grass, meadow, turf, flowers } from "../../kit/toon/grass";
import { city } from "../../kit/toon/city";
import { many, model } from "../../kit/toon/models";
import { plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { contact, mesh } from "../../kit/toon/props";
import { rock } from "../../kit/toon/terrain";
import { paint, rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { noise } from "../../kit/noise";
import { body, grid, line, lumps, mat } from "../tong_niagara/water";
import { STATE, snowy } from "../siram_lava/things";
import { benda, clamp, mix, sm, tali } from "./things";

const PI = Math.PI;
const LAUT = { far: "#a9d3dc", mid: "#4f9fb0", near: "#1f6f8a", stroke: "#e2f4f6", dark: "#2a7a92" };
/** the sun and the sky are the same in winter and in summer: the last picture is the first one */
export const PANAS: Look = { ...DAY, sun: [-0.5, 0.66, 0.56], sea: { ...LAUT, mid: "#37a59c", near: "#12787c", dark: "#1a7f80" }, fogD: [70, 640] },
  SALJU: Look = { ...PANAS, lit: "#fffaf4", shade: "#8088b4", cast: "#a3aedb", sea: LAUT, fog: "#c3d9ea", fogD: [60, 520] },
  KELABU: Look = { ...SALJU, sun: [-0.4, 0.75, 0.5], lit: "#dfe6f4", shade: "#7a84b2", cast: "#9aa6d2", sky: [[0, "#dfe6f0"], [0.08, "#cfd9ea"], [0.2, "#b4c4de"], [0.45, "#92a8cc"], [1, "#6f8abb"]], cloud: { top: "#eef2fa", low: "#a3aed0" }, fog: "#c5d0e4", fogD: [40, 330] },
  MALAM: Look = { ...NIGHT, hdriK: 0.7, sun: [-0.4, 0.62, 0.62], lit: "#98a4e0", shade: "#2c3886", cast: "#3d4a9c", fogD: [50, 420], fog: "#36439a", sunShadow: 0.35, sea: { far: "#5a68b4", mid: "#2f3d8c", near: "#182463", stroke: "#a9b6ee", dark: "#1d2a6c" } };

export const GAP = 100, AIR = -40, /** where the first cable and then the bridge stand */ XK = 58, KIRIM: V3 = [XK, 2.9, -1.4], TERIMA: V3 = [XK, 2.9, -104.8];
const swell = noise({ seed: 21, freq: 0.022, octaves: 3 }), crag = noise({ seed: 5, freq: 0.11, octaves: 4, type: "ridged" } as never), chip = noise({ seed: 9, freq: 0.33, octaves: 2 });
/** far off to both sides the gorge turns away: a view along it ends on its wall */
const bend = (x: number) => -300 * sm(170, 760, Math.abs(x)), wob = (x: number, s: number) => (0.7 * Math.sin(0.31 * x + s) + 0.45 * Math.sin(0.83 * x + 2.1 * s)) * (0.25 + 0.75 * sm(3, 9, Math.abs(x - XK)));
/** z of the near and of the far rim */
export const tepi = (x: number) => bend(x) - 3 + 0.8 * wob(x, 1), seberang = (x: number) => bend(x) - 3 - GAP + 0.8 * wob(x, 4);
/** metres from the rim, on land (> 0) */
const dalam = (x: number, z: number) => Math.max(z - tepi(x), seberang(x) - z);
export const tanah = (x: number, z: number) => { const d = dalam(x, z), jauh = z < seberang(x); return -0.35 * (1 - sm(0, 1.3, d)) + 0.05 * swell(x * 6, z * 6) * sm(1, 3, d) + 1.1 * (swell(x, z) + 0.25) * sm(9, 30, d) + (jauh ? 34 * sm(26, 260, d) : 22 * sm(190, 420, d)) + 24 * sm(150, 420, Math.abs(x)) * sm(8, 120, d); };
const skin = (rows: V3[][], tile: number, hadap: (n: THREE.Vector3) => number) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = rows[0].length; rows.forEach((r) => r.forEach((q) => { p.push(...q); uv.push(q[0] / tile, q[2] / tile); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const k = i * n + j; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal, w = new THREE.Vector3(); let s = 0; for (let i = 0; i < N.count; i++) s += hadap(w.fromBufferAttribute(N, i)); if (s < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return g;
};
const ALONG = [-1400, -1050, -800, -640, -520, -430, -360, -300, -250, -210, -178, -152, -130, ...line(-114, 126, 2), 140, 160, 184, 214, 252, 300, 360, 430, 520, 640, 800, 1050, 1400], OUT = [0, 0.35, 0.8, 1.4, 2.2, 3.2, 4.6, 6.4, 8.6, 11.5, 15, 20, 26, 34, 44, 58, 76, 100, 135, 180, 240, 320, 430, 600, 900];
const tebing = (sisi: 1 | -1) => {
  const wall: [number, number][] = [[0, 0], [-0.9, 0.25], [-2.2, 0.35], [-4, 0.9], [-6, 1.1], [-8, 1.3], [-10, 2.1], [-12.5, 2.3], [-15, 3.2], [-17.5, 3.5], [-20, 4.6], [-22.5, 6.2], [-25, 8.4], [-27.5, 10.8], [-30, 13.2], [-32.5, 15.6], [-35, 18], [-37.2, 20.4], [-39, 23.2], [-41.5, 27]];
  const zOf = sisi > 0 ? tepi : seberang, rows = wall.map(([y, o], i) => ALONG.map((x): V3 => { const r = i ? 1.35 * crag(x, y * 1.6 + sisi * 40) + 0.5 * chip(x, y * 2 + sisi * 9) : 0, z = zOf(x); return [x, i ? y + (y < -22 ? 0.7 * chip(x * 0.6, y + 30 * sisi) : 0) : tanah(x, z + 0.001 * sisi), z - sisi * (o + r)]; }));
  const g = skin(rows, 5, (n) => -sisi * n.z), P = g.attributes.position, C = new Float32Array(P.count * 3), T = ([[2, "#bfae9a"], [-3, "#b09c88"], [-8, "#99867a"], [-13, "#86757a"], [-19, "#9d7768"], [-25, "#8f7468"], [-33, "#988778"], [-45, "#7c7a80"]] as [number, string][]).map(([y, c]) => ({ y, c: rgb(c) }));
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 1.2 * chip(P.getX(i) * 0.4, P.getZ(i) * 0.4), k = Math.max(1, T.findIndex((q) => q.y < y)), a = T[k - 1], b = T[k], c = a.c.clone().lerp(b.c, sm(0.35, 1, (a.y - y) / (a.y - b.y))); C.set([c.x, c.y, c.z], 3 * i); }
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
  const tex = paint("cliff"), uv = g.attributes.uv; wall.forEach(([y], i) => ALONG.forEach((x, j) => uv.setXY(i * ALONG.length + j, x / tex.size[0] / 1.4, y / tex.size[1] / 1.4)));
  const m = mesh(g, snowy(toon({ map: tex.map, relief: 0.9, vertexColors: true, side: THREE.DoubleSide }))); m.castShadow = false; m.receiveShadow = true; m.userData.noInk = true; return { m, spots: rows.slice(11, 17).flatMap((r) => r.filter(([x]) => Math.abs(x) < 130)) };
};
const daratan = (sisi: 1 | -1) => skin(OUT.map((d) => ALONG.map((x): V3 => { const z = sisi > 0 ? tepi(x) + d : seberang(x) - d; return [x, tanah(x, z + 0.001 * sisi), z]; })), 5, (n) => n.y);
/** the river: rapids down the middle, along +X */
const sungai = () => {
  const X = ALONG, N = 44, rows = X.map((x) => Array.from({ length: N + 1 }, (_, j): V3 => [x, AIR, mix(tepi(x) - 20, seberang(x) + 20, j / N)])), deras = (j: number) => 1 - Math.abs((2 * j) / N - 1) ** 2;
  return body(grid(rows, (i, j) => [X[i] / 4, 0.2 + 0.42 * deras(j), 0.08 + 0.42 * deras(j), 0], (i, j) => [X[i], rows[i][j][2]]), mat(`vec3 N = normalize(vN); vec2 q = vWp.zx + 1.6 * vec2(vn(vWp.xz * 0.14 + uT * 0.2), vn(vWp.zx * 0.14 - uT * 0.15)); q.y -= uT * 7.0;
    vec3 c = river(N, vW.y, vec2(q.x, q.y * 0.75), 1.0); float crest = smoothstep(0.58, 0.7, fb(q * vec2(0.34, 0.12) + 11.0)) * smoothstep(0.35, 0.62, vW.y); c = mix(c, uFoam * uLit * 0.98, crest * 0.75); c += glows(c, vWp, N) * 0.6; gl_FragColor = vec4(fogged(c, vWp, 0.7), 1.0);`));
};
const snowOn = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => { const me = m as THREE.Mesh; for (const k of [me.material].flat() as THREE.Material[]) if (k?.userData?.toon && !/^(glass|lamp|ice|paper|chalk)/.test(me.userData.paint ?? "")) snowy(k); }); return o; };
/** nothing is planted here: x, z, radius */
const LEGA: [number, number, number][] = [[0, 0, 9], [-16, 0, 9], [12, 0, 9], [26, 0, 9], [40, 0, 9], [-22, 1, 8], [XK, 2, 15], [XK, 14, 8], [74, 0, 9], [-6, -106, 9], [2, -106, 9], [XK, -108, 13], [XK, -120, 6]];
export const luang = (x: number, z: number) => dalam(x, z) > 1.2 && !LEGA.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
export const GUBUK: V3 = [-20.6, 0, 1.6];

/** the hanging bridge of the summer; it runs along Z at XK */
const jembatan = () => {
  const g = new THREE.Group(), a = 2.2, b = -108.2, L = a - b, y = (z: number) => 0.3 + 1.1 * Math.sin((PI * (a - z)) / L), kabel = (z: number) => 2.6 + 9.6 * ((2 * (a - z)) / L - 1) ** 2, M = new THREE.Matrix4(), besi = toon({ color: "#4a4d5c", spec: 0.4 });
  const batu = toon({ color: "#c4bbb4", shade: "#7d7690", coat: "stone", coatK: 0.75, relief: 0.6 }), pucat = toon({ color: "#e6dfd2", coat: "stone", coatK: 0.6, relief: 0.5 }), menara = () => model("lay_menara", { px: 2.4, line: 1.1, angle: 36, mats: { stone: batu, stone_pale: pucat } });
  g.add(put(menara(), [XK, -0.3, a]), put(menara(), [XK, -0.3, b]));
  const n = 28, dek = many("lay_dek", n, 2); dek.at((i) => { const z = a + 1.8 - 4 * (i + 0.5); return M.makeRotationX(Math.atan((y(z - 1) - y(z + 1)) / 2)).setPosition(XK, y(z), z).clone(); }); g.add(dek);
  for (const s of [-1.45, 1.45]) {
    const t = tali("#5a5d6e", 0.075, 90, 0); t.lay([[XK + s, 0, a + 17], ...line(0, 40, 1).map((i): V3 => { const z = a - (L * i) / 40; return [XK + s, kabel(z), z]; }), [XK + s, 0, b - 17]]); g.add(t);
    const Z = line(1, 53, 1).map((i) => a - (L * i) / 54), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 7), besi, Z.length); Z.forEach((z, i) => { const h = kabel(z) - y(z) - 0.9; im.setMatrixAt(i, M.makeScale(1, Math.max(0.05, h), 1).setPosition(XK + s, y(z) + 0.9 + h / 2, z)); }); im.frustumCulled = false; im.userData.noInk = true; g.add(im);
  }
  return Object.assign(g, { y });
};
/** the first cable: how high it hangs at z when a load stands at zb (0 = no load) */
export const kabelY = (z: number, zb = -53, berat = 1) => { const u = clamp((KIRIM[2] - z) / (KIRIM[2] - TERIMA[2])), w = clamp((KIRIM[2] - zb) / (KIRIM[2] - TERIMA[2])); return KIRIM[1] - 9 * u * (1 - u) - berat * 3.4 * Math.sqrt(Math.max(0, w * (1 - w))) * (u < w ? u / Math.max(w, 0.01) : (1 - u) / Math.max(1 - w, 0.01)); };

export interface Keadaan { salju?: number; es?: number; /** the summer's bridge stands */ jembatan?: boolean; /** the first cable hangs, with its load at z */ kabel?: number | null; mata?: V3 }
export const dunia = () => {
  const g = new THREE.Group(), r = rng(31), air = sungai(), kiri = tebing(1), kanan = tebing(-1), rumput = [daratan(1), daratan(-1)].map((d, i) => { const m = turf(d, "lawn", i ? [20, -110] : [20, 6], 30); snowy(m.material as THREE.Material); return m; });
  g.add(skyDome(), air, kiri.m, kanan.m, ...rumput);
  ([[-150, 74, -330, 62], [40, 96, -420, 88], [210, 70, -300, 60], [-300, 90, -120, 76], [320, 84, -60, 70], [-90, 88, 330, 74], [150, 78, 340, 66]] as [number, number, number, number][]).forEach(([x, y, z, w], i) => g.add(cloud([x, y, z], w, i + 2)));
  // the rapids and the ice
  const buih = lumps(70, 12, (q) => { const x = mix(-100, 120, q()); return { p: [x, AIR + 0.1, bend(x) - 53 + 15 * (q() + q() - 1)], s: 0.5 + 1.1 * q() }; }), N = 660, es = [0, 1, 2].map((k) => many(`lay_es${k}`, N / 3, 1.6)), E = Array.from({ length: N }, (_, i) => ({ x: -130 + (260 * ((i * 0.618034) % 1)), z: -53 + 27 * (2 * ((i * 0.7548777) % 1) - 1), a: r() * 6.28, s: 0.9 + 1.0 * r(), k: r(), p: r() * 6 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
  es.forEach((m) => snowOn(m)); g.add(buih, ...es);
  // the woods: firs on both banks, bare trees between them (in leaf in summer), bushes on the ledges of the rock
  const titik = (n: number, box: [number, number, number, number], ok: (x: number, z: number) => boolean = () => true) => { const L: V3[] = []; for (let i = 0; L.length < n && i < 40 * n; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (luang(x, z) && ok(x, z)) L.push([x, tanah(x, z) - 0.15, z]); } return L; }, desa = (x: number, z: number) => !(Math.abs(x) < 78 && z > 44 && z < 176);
  const cemara = [...titik(150, [-135, 160, -150, -106]), ...titik(110, [-240, 260, -230, -140]), ...titik(120, [-150, 170, 9, 44]), ...titik(70, [-220, 230, 30, 200], desa)], dekat = [...titik(26, [-60, 80, -124, -107]), ...titik(20, [-62, 84, 6, 16])], gundul = [...titik(46, [-90, 110, -140, -107]), ...titik(40, [-90, 110, 8, 42])], semak = [...titik(120, [-70, 90, -122, -105]), ...titik(120, [-70, 90, 2, 18])];
  const kaki = (L: V3[], a: number, b: number) => (i: number, q: () => number) => ({ p: L[i], h: a + (b - a) * q(), k: 0.3 + 0.5 * q() });
  g.add(snowOn(plants(["spruce_far"], cemara.length, 3, kaki(cemara, 8, 16), { dark: "#1f5a48", light: "#5f9f6a" })), snowOn(plants(["spruce"], dekat.length, 4, kaki(dekat, 5, 9), { dark: "#1f5a48", light: "#5f9f6a" })));
  const musimDingin = new THREE.Group(), musimPanas = new THREE.Group(); g.add(musimDingin, musimPanas);
  musimDingin.add(snowOn(plants(["oak_far", "maple_far"], gundul.length, 6, kaki(gundul, 7, 11), { leaves: false })), snowOn(plants(["hazel_far", "hawthorn_far"], semak.length, 8, kaki(semak, 0.7, 1.5), { leaves: false })));
  musimPanas.add(plants(["oak_far", "maple_far"], gundul.length, 6, kaki(gundul, 7, 11)), plants(["hazel_far", "hawthorn_far"], semak.length, 8, kaki(semak, 0.8, 1.7)));
  const lis = [...kiri.spots, ...kanan.spots]; g.add(snowOn(plants(["hazel_far", "hawthorn_far"], 90, 9, (_, q) => { const p = lis[Math.floor(q() * lis.length)]; return { p: [p[0], p[1] - 0.2, p[2]], h: 1.4 + 2.2 * q(), k: q() }; }, { dark: "#3a6f4a" })));
  // dry stalks that look out of the snow; a green lawn with flowers in summer
  const tegak = (z0: number, z1: number) => (_: number, q: () => number) => { let x = 0, z = 0; for (let i = 0; i < 20; i++) { x = mix(-52, 76, q()); z = mix(z0, z1, q()); if (dalam(x, z) > 0.25) break; } return { p: [x, tanah(x, z) - 0.02, z] as V3, h: 0.2 + 0.3 * q() }; };
  musimDingin.add(grass(1500, 14, tegak(-4, 9), "goldenSavanna"), grass(900, 15, tegak(-112, -102), "goldenSavanna"));
  musimPanas.add(meadow({ preset: "toonMeadow", at: [XK - 2, 4], r: 24, height: tanah, bare: (x, z) => dalam(x, z) < 0.15 || (Math.abs(x - XK) < 1.7 && z < 26) }), flowers(260, 5, (_, q) => { const x = XK + 26 * (q() - 0.5), z = mix(-2, 14, q()); return [x, tanah(x, z), z]; }));
  // stones along both rims
  for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, x = mix(-70, 90, r()); if (Math.abs(x - XK) < 4) continue; const k = 0.18 + 0.42 * r() * r(), z = s > 0 ? tepi(x) + 0.35 : seberang(x) - 0.35; g.add(snowOn(rock([x, tanah(x, z) + 0.2 * k, z], [1.3 * k, 0.8 * k, k], i + 2, { color: "#a9a2a6" }))); }
  // the hamlet behind the near bank
  const t = city("countryside", { trees: false, size: 0.8, hills: 0, flowers: 0, px: 1.7, line: 0.8, raze: [[-2000, -2000, 2000, -84], [-2000, 90, 2000, 2000]] }), rumah = t.children[0].children[0]; rumah.traverse((q) => { if (/^(asphalt|kerb|concrete|marking|dirt_road|flagstone|crop|soil)/.test(q.name)) q.visible = false; }); const kota = put(new THREE.Group().add(rumah), [0, 0.1, 110], 0); kota.scale.setScalar(0.8); snowOn(kota); g.add(kota);
  g.add(snowOn(put(benda("lay_gubuk"), GUBUK, 0.5)), contact(GUBUK[0], GUBUK[2], 3.2));
  // the first cable with its frames, or the bridge
  const kabel = new THREE.Group(), kawat = tali("#4d5163", 0.045, 80, 0), titi = jembatan(); kabel.add(snowOn(put(benda("lay_rangka"), [XK, 0, KIRIM[2] + 0.4])), snowOn(put(benda("lay_rangka"), [XK, 0, TERIMA[2] - 0.6])), kawat); g.add(kabel, titi);
  return Object.assign(g, { userData: { titi, at: (s: number, q: Keadaan = {}): Glow[] => {
    const dingin = (q.salju ?? 1) > 0.5, k = q.es ?? 0.3; STATE.uSnow.value = q.salju ?? 1; air.at(s); buih.at(s, 1 - 0.8 * sm(0.6, 1, k)); musimDingin.visible = dingin; musimPanas.visible = !dingin;
    es.forEach((m, j) => m.at((i) => { const e = E[3 * i + j]; if (!dingin || e.k > k * 1.02) return null; const x = -130 + ((((e.x + 130 + (k > 0.9 ? 0.05 : 3.2) * s) % 260) + 260) % 260), y = AIR + 0.34 + (k > 0.9 ? 0.02 : 0.14) * Math.sin(1.7 * s + e.p); EU.set(0.03 * Math.sin(1.3 * s + e.p), e.a, 0.03 * Math.cos(1.1 * s + e.p)); return M.compose(new THREE.Vector3(x, y, e.z + bend(x)), Q.setFromEuler(EU), new THREE.Vector3(e.s, 1, e.s)).clone(); }));
    titi.visible = !!q.jembatan; kabel.visible = q.kabel !== undefined && q.kabel !== null; if (kabel.visible) { const zb = q.kabel as number; kawat.lay([[XK, 0.1, 9], ...line(0, 40, 1).map((i): V3 => { const z = mix(KIRIM[2], TERIMA[2], i / 40); return [XK, kabelY(z, zb), z]; }), [XK, 0.1, -115]]); }
    return [];
  } } });
};
