// Minyak laut · THE PLACES. Metres, y up. The Martha Cobb lies still along X (bow +X); the sea with everything on it rolls round her instead, so her crew stands on a level deck.
import * as THREE from "three";
import { DAY, NIGHT, ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { model } from "../../kit/toon/models";
import { cloud, skyDome } from "../../kit/toon/world";
import { paint, paintTex } from "../../kit/toon/tex";
import { board, contact, crate, farShip, mat, mesh, oakBarrel, pool, ropeCoil, wood } from "../../kit/toon/props";
import { bunk } from "../../kit/toon/places";
import { shaft } from "../../kit/toon/fx";
import { skin } from "./skin";
import { put } from "../../kit/toon/player";
import { DECK_Z, SEA_Y, hold, pirateDeck } from "../../examples/cannonballs/sets";
import { rain, stormSea, waveH, type Sea } from "./sea";
export { DECK_Z, SEA_Y };

const PI = Math.PI;
export const STORM: Look = {
  ...DAY,
  sun: [0.62, 0.72, -0.5],
  lit: "#eef0e6",
  shade: "#70789a",
  cast: "#8f9ab4",
  sky: [[0, "#dfe3cf"], [0.045, "#c3d0c8"], [0.1, "#93aab2"], [0.17, "#6b8698"], [0.27, "#50697f"], [0.42, "#3f556c"], [0.68, "#34475d"], [1, "#2b3b50"]],
  fog: "#a9bcbd",
  fogD: [22, 230],
  sea: { far: "#8fb0b0", mid: "#2f7f8c", near: "#0f4a60", stroke: "#8fd0c8", dark: "#0c4055" },
  cloud: { top: "#a9b6bf", low: "#4c5f74" },
};
/** the same sea two hours on: the cloud has a hole, warm light comes through */
export const CLEARING: Look = { ...STORM, lit: "#fff3d6", shade: "#8488a2", sky: [[0, "#ffe9b8"], [0.05, "#fbe0b4"], [0.11, "#d3d5c4"], [0.18, "#a3c0cb"], [0.28, "#7da6c0"], [0.44, "#5f8dae"], [0.7, "#4c789c"], [1, "#3e678b"]], fog: "#c9d0c0", sea: { far: "#a4c6bf", mid: "#3796a0", near: "#12607a", stroke: "#b4e2d2", dark: "#125a70" }, cloud: { top: "#f0e6d4", low: "#8c9bb0" } };

/** the small keg the oil is in: 19 l, an open bung in its head. Its own +Y runs to the open end; the middle at the origin */
export const keg = () => {
  const g = new THREE.Group().add(put(oakBarrel({ h: 0.44, r: 0.165, open: true, plate: "MINYAK IKAN" }), [0, -0.22, 0])), oil = mesh(new THREE.CircleGeometry(0.135, 28).rotateX(-PI / 2), toon({ color: "#dba02a", spec: 1 }), [0, 0.17, 0]);
  oil.userData.noInk = true;
  return g.add(oil);
};
/** where a thing that floats at x, z (of the sea) lies: height and tilt taken from the waves under its length and width */
export const afloat = (s: Sea, t: number, x: number, z: number, ry: number, L: number, W: number, hull = 1) => {
  const h = (a: number, b: number) => waveH(s, x + Math.cos(ry) * a + Math.sin(ry) * b, z - Math.sin(ry) * a + Math.cos(ry) * b, t, hull), f = h(L * 0.38, 0), b = h(-L * 0.38, 0), r = h(0, W / 2), l = h(0, -W / 2);
  return { y: (f + b + r + l) / 4, pitch: Math.atan2(f - b, L * 0.76), roll: Math.atan2(l - r, W) };
};
const float = (o: THREE.Object3D, a: ReturnType<typeof afloat>, x: number, z: number, ry: number, damp = 1, heel = 0, trim = 0) => { o.rotation.order = "YZX"; o.position.set(x, a.y, z); o.rotation.set(a.roll * damp + heel, ry, a.pitch * damp + trim); };

export const WRECK: V3 = [-33, 0, -11.4], WRECK_RY = 0.95, DAVIT = { x: -9.6, y: 1.75, z: -DECK_Z - 0.95 };
/** the ship in the storm. userData.play(t, sea, o) moves everything outside her rails */
export const kapal = () => {
  const g = new THREE.Group(), out = new THREE.Group(), sea = stormSea(1), sky = skyDome(), wet = rain({ n: 900 }), wreck = farShip({ L: 25, stripe: "#c9b48c", hull: "#40302c", furled: true, flag: "none" }), boat = model("dinghy", { px: 3.4, line: 1.6 }), oars = [0, 1].map(() => model("oar", { px: 2.4 }));
  sea.position.y = SEA_Y;
  const w = new THREE.Group().add(wreck); w.position.y = SEA_Y;
  oars.forEach((o, i) => { o.position.set(0.1, 0.5, i ? 0.22 : -0.22); boat.add(o); });
  out.add(sea, w);
  g.add(sky, out, wet, pirateDeck({ merchant: true }), boat);
  for (const [x, y, z, k, s] of [[-300, 52, -120, 190, 1], [-360, 96, -10, 230, 2], [-330, 40, 90, 170, 3], [-180, 70, -330, 200, 4], [40, 58, -400, 220, 5], [-70, 120, -360, 240, 1], [230, 60, -330, 200, 2], [400, 58, -60, 210, 3], [330, 66, 240, 220, 4], [60, 56, 410, 220, 5], [-200, 70, 340, 230, 1], [160, 130, 330, 240, 3]] as const) g.add(cloud([x, y, z], k, s));
  // davits: two bent iron arms that carry the boat outside the rail
  const iron = mat.iron(), arms = new THREE.Group(), falls = [-1.75, 1.75].map((q) => { const x = DAVIT.x + q, c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 1.5, -DECK_Z - 0.12), new THREE.Vector3(x, 2.7, -DECK_Z - 0.12), new THREE.Vector3(x, 3.3, -DECK_Z - 0.25), new THREE.Vector3(x, 3.5, -DECK_Z - 0.6), new THREE.Vector3(x, 3.42, DAVIT.z)]); arms.add(mesh(new THREE.TubeGeometry(c, 30, 0.045, 10), iron)); const r = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), toon({ color: "#d8bd86" })); r.userData.x = q; g.add(r); return r; });
  inkAll(arms, { px: 2.6, edges: false }); g.add(arms);
  const buoy = model("lifebuoy", { px: 3 }); g.add(put(buoy, [-8 + 0.24, 1.42, -0.98], PI / 2));
  // boat: where the dinghy is; null = in her davits
  g.userData.play = (t: number, s: Sea, o: { roll?: number; rain?: number; boat?: { x: number; z: number; ry: number } | null; lower?: number } = {}) => {
    const k = o.roll ?? 1, roll = k * (0.05 * Math.sin(t * 0.83) + 0.018 * Math.sin(t * 1.9 + 1)), pitch = k * 0.03 * Math.sin(t * 0.61 + 0.7);
    out.rotation.set(roll, 0, pitch); out.position.y = 0.25 * k * Math.sin(t * 0.83 + 0.9); out.updateMatrixWorld(); sky.rotation.copy(out.rotation);
    sea.at(s, t); wet.at(o.rain ?? 0, t);
    float(w, afloat(s, t, WRECK[0], WRECK[2], WRECK_RY, 25, 5), WRECK[0], WRECK[2], WRECK_RY, 0.8, 0.36, 0.17); w.position.y += SEA_Y - 0.7;
    const low = o.lower ?? 0, hang: V3 = [DAVIT.x, DAVIT.y - low, DAVIT.z];
    if (o.boat) { const b = o.boat; float(boat, afloat(s, t, b.x, b.z, b.ry, 5, 1.7), b.x, b.z, b.ry); boat.position.y += SEA_Y - 0.2; boat.position.applyMatrix4(out.matrixWorld); }
    else { boat.rotation.set(0.05 * k * Math.sin(t * 1.5), 0, 0.012 * Math.sin(t * 1.1)); boat.position.set(hang[0], hang[1], hang[2] + 0.04 * k * Math.sin(t * 1.5)); }
    falls.forEach((r) => { const a = 3.4, b = hang[1] + 0.6; r.visible = !o.boat; r.position.set(DAVIT.x + r.userData.x, (a + b) / 2, DAVIT.z); r.scale.y = a - b; });
    g.updateMatrixWorld(true);
  };
  Object.assign(g.userData, { out, wreck: w, boat, sea, oars });
  return g;
};

/** the clock on the mast of the ship: turn(minutes) */
export const clock = (r = 0.3) => {
  const g = model("ship_clock", { px: 3, line: 1.4 }), m = g.getObjectByName("minute")!, h = g.getObjectByName("hour")!; g.scale.setScalar(r / 0.24);
  return Object.assign(g, { turn: (min: number) => { m.rotation.z = (-min / 60) * 2 * PI; h.rotation.z = (-(min / 60 + 3) / 12) * 2 * PI; } });
};

// ---------- the skin of the sea ----------
export const MACRO: Look = { ...CLEARING, sun: [-0.4, 0.8, 0.5], fogD: [18, 160], sea: { far: "#a4c6bf", mid: "#2f9aa8", near: "#0f6580", stroke: "#b4ead8", dark: "#0d5068" } };
export const kulit = () => {
  const g = new THREE.Group(), w = skin(); g.add(skyDome(), w); g.userData.skin = w;
  for (const [x, y, z, k, s] of [[-60, 34, -200, 90, 1], [40, 26, -210, 80, 2], [6, 64, -230, 110, 3], [120, 44, -190, 100, 4], [-150, 40, -170, 110, 5], [-210, 60, -60, 120, 2], [210, 50, -60, 120, 3]] as const) g.add(cloud([x, y, z], k, s));
  return g;
};

// ---------- the laboratory ----------
export const LAB: Look = { ...ROOM, sun: [-0.62, 0.7, 0.42], lit: "#fffaf0", shade: "#b8b2cc", cast: "#c2bcd0", fogD: [30, 90] };
export const WALL = -2.3, PHOTO: V3 = [-0.95, 1.62, WALL + 0.07], PH = 0.9, BOARD4: V3 = [0.42, 1.55, WALL + 0.05], TANK: V3 = [1.3, 0.72, -0.75];
const chalk = () => paintTex("minyak_papan", 1024, 768, [1, 0.75], (x, r) => {
  x.fillStyle = "#2c5a4c"; x.fillRect(0, 0, 1024, 768); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(220,240,230,${0.02 + 0.03 * r()})`; x.beginPath(); x.ellipse(r() * 1024, r() * 768, 60 + 120 * r(), 14 + 20 * r(), r() * 3, 0, 7); x.fill(); }
  const line = (c: string, w: number, f: () => void) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); f(); x.stroke(); };
  // left: rough sea and the wind; right: the film and the smooth sea
  line("#f4f1e6", 9, () => { for (let i = 0; i <= 440; i += 4) { const y = 300 - 46 * Math.pow(0.5 + 0.5 * Math.sin(i / 21), 2) - 12 * Math.sin(i / 6); if (i) x.lineTo(40 + i, y); else x.moveTo(40, y); } });
  line("#f7cf52", 13, () => { for (let i = 0; i <= 440; i += 6) { const y = 280 - 26 * Math.sin(i / 70); if (i) x.lineTo(545 + i, y); else x.moveTo(545, y); } });
  line("#9fd8ea", 8, () => { for (const y of [110, 150, 190]) { x.moveTo(60, y); x.bezierCurveTo(160, y - 34, 240, y + 30, 340, y); x.moveTo(340, y); x.lineTo(312, y - 16); x.moveTo(340, y); x.lineTo(314, y + 18); } });
  line("#f4f1e6", 7, () => { x.moveTo(512, 40); x.lineTo(512, 380); });
  x.fillStyle = "#f4f1e6"; x.font = '700 62px "Libre Franklin", Arial, sans-serif'; x.fillText("tau = rho Cd U\u00b2", 60, 480); x.fillText("riak \u2193", 560, 480); x.fillText("E = \u00bd rho g a\u00b2", 60, 600); x.fillStyle = "#f7cf52"; x.fillText("lapisan tipis", 560, 600); x.fillStyle = "#f4f1e6"; x.fillText("\u0394t = 20 menit", 60, 710); x.fillText("19 liter", 560, 710);
});
const digit = (d: number) => paintTex("minyak_angka" + d, 160, 220, [0.16, 0.22], (x) => { x.fillStyle = "#26262f"; x.fillRect(0, 0, 160, 220); x.fillStyle = "#fff3d8"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '900 190px "Libre Franklin", "Arial Black", Arial, sans-serif'; x.fillText(String(d), 80, 118); x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(0, 107, 160, 6); });
/** a flap counter of four digits: show(year) */
export const years = () => {
  const g = new THREE.Group(), box = board(1.12, 0.42, 0.14, wood("#8a4a26"), paint("wood")); inkAll(box, { px: 3 }); g.add(box);
  const at = [0, 1, 2, 3].map((i) => Array.from({ length: 10 }, (_, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.225, 0.31), toon({ map: digit(d).map, glow: 0.35, relief: 0 })); m.position.set(-0.375 + i * 0.25, 0, 0.075); m.userData.noInk = m.userData.noAO = true; g.add(m); return m; }));
  return Object.assign(g, { show: (y: number) => { const q = String(Math.round(y)); at.forEach((l, i) => l.forEach((m, d) => { m.visible = d === +q[i]; })); } });
};
/** the wave tank: glass, water that chops on the left and only heaves under the oil on the right, a toy ship. play(t) */
export const tank = () => {
  const g = new THREE.Group(), W = 1.7, H = 0.62, Dp = 0.56, NX = 90, NZ = 8, glass = new THREE.MeshBasicMaterial({ color: "#d8f2f6", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), rim = mat.iron();
  const h = (x: number, z: number, t: number) => { const o = sm01((x + 0.1) / 0.25); return 0.36 + 0.022 * Math.sin(x * 4.2 - t * 3) + (1 - o) * (0.035 * Math.pow(0.5 + 0.5 * Math.sin(x * 26 - t * 8 + z * 3), 1.8) + 0.012 * Math.sin(x * 61 + t * 13)); };
  const P = new Float32Array((NX + 1) * (NZ + 1) * 3), ix: number[] = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const C = new Float32Array(P.length), top = new THREE.BufferGeometry(); top.setAttribute("position", new THREE.BufferAttribute(P, 3)); top.setAttribute("color", new THREE.BufferAttribute(C, 3)); top.setIndex(ix);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = (j * (NX + 1) + i) * 3, o = sm01(((i / NX - 0.5) * W + 0.1) / 0.12); C[k] = 0.22 + 0.72 * o; C[k + 1] = 0.62 + 0.14 * o; C[k + 2] = 0.74 - 0.42 * o; }
  const Q = new Float32Array((NX + 1) * 6), iy: number[] = []; for (let i = 0; i < NX; i++) { const a = i * 2; iy.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const cut = new THREE.BufferGeometry(); cut.setAttribute("position", new THREE.BufferAttribute(Q, 3)); cut.setIndex(iy);
  const m1 = mesh(top, toon({ vertexColors: true, spec: 0.4, side: THREE.DoubleSide })), m2 = mesh(cut, toon({ color: "#2f8fa6", glow: 0.35, side: THREE.DoubleSide })); for (const m of [m1, m2]) { m.frustumCulled = false; m.userData.noInk = true; m.castShadow = false; }
  const toy = farShip({ L: 0.62, stripe: "#e0b04a", hull: "#7a3226", flag: "none" });
  const frame = new THREE.Group(); for (const x of [-W / 2, W / 2]) for (const z of [-Dp / 2, Dp / 2]) frame.add(mesh(new THREE.BoxGeometry(0.035, H, 0.035), rim, [x, H / 2, z])); for (const y of [0.015, H]) { for (const z of [-Dp / 2, Dp / 2]) frame.add(mesh(new THREE.BoxGeometry(W + 0.035, 0.035, 0.035), rim, [0, y, z])); for (const x of [-W / 2, W / 2]) frame.add(mesh(new THREE.BoxGeometry(0.035, 0.035, Dp), rim, [x, y, 0])); } inkAll(frame, { px: 2.6 });
  const paddle = board(0.05, 0.5, Dp - 0.06, wood("#c08a50"), paint("wood")); inkAll(paddle, { px: 2.4 });
  const panes = [Dp / 2, -Dp / 2].map((z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glass); m.position.set(0, H / 2, z); m.renderOrder = 5; m.userData.noInk = m.userData.noAO = true; return m; });
  g.add(m1, m2, toy, frame, paddle, ...panes, mesh(new THREE.BoxGeometry(W, 0.03, Dp), toon({ color: "#1e5566" }), [0, 0.02, 0]));
  return Object.assign(g, { toy, play: (t: number) => {
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = (j * (NX + 1) + i) * 3, x = (i / NX - 0.5) * W, z = (j / NZ - 0.5) * (Dp - 0.02); P[k] = x; P[k + 1] = h(x, z, t); P[k + 2] = z; if (j === NZ) { const q = i * 6; Q[q] = Q[q + 3] = x; Q[q + 1] = P[k + 1]; Q[q + 4] = 0.03; Q[q + 2] = Q[q + 5] = Dp / 2 - 0.012; } }
    for (const b of [top, cut]) { b.attributes.position.needsUpdate = true; b.computeVertexNormals(); }
    const x = 0.42; toy.position.set(x, h(x, 0, t) - 0.012, 0.02); toy.rotation.set(0.05 * Math.sin(t * 2.2), -0.35, Math.atan((h(x + 0.2, 0, t) - h(x - 0.2, 0, t)) / 0.4)); paddle.position.set(-W / 2 + 0.12 + 0.045 * Math.sin(t * 8), 0.34, 0); paddle.rotation.z = -0.16 * Math.sin(t * 8);
  } });
};
const sm01 = (v: number) => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
export const foto = { map: null as THREE.Texture | null };
export const lab = () => {
  const g = new THREE.Group(), ft = paint("cabin_floor"), W = 7.2, H = 3.5, Z1 = 4.2, wall = toon({ color: "#f3e6c8", coat: "wall", coatK: 0.45 }), low = toon({ color: "#8fc0b0", coat: "wall", coatK: 0.45 }), trim = wood("#8a5a34"), tw = paint("wood"), LZ = Z1 - WALL, cz = (Z1 + WALL) / 2, win = { z: -0.2, y0: 1.05, y1: 2.6, w: 1.5 };
  g.add(board(W, 0.1, LZ, toon({ map: ft.map, flat: true }), ft, [0, -0.05, cz]), board(W, 0.1, LZ, toon({ color: "#efe6d4", coat: "wall" }), null, [0, H + 0.05, cz]));
  const w = (a: number, h: number, d: number, p: V3, m = wall) => g.add(board(a, h, d, m, null, p));
  w(W, H - 1, 0.12, [0, 1 + (H - 1) / 2, WALL - 0.06]); w(W, 1, 0.12, [0, 0.5, WALL - 0.06], low); w(W, H, 0.12, [0, H / 2, Z1 + 0.06]); w(0.12, H, LZ, [W / 2 + 0.06, H / 2, cz]);
  // the window wall on the left: hard sun comes in, the sea outside
  const x = -W / 2 - 0.06; w(0.12, win.y0, LZ, [x, win.y0 / 2, cz], low); w(0.12, H - win.y1, LZ, [x, (H + win.y1) / 2, cz]); const za = win.z - win.w / 2, zb = win.z + win.w / 2; w(0.12, win.y1 - win.y0, za - WALL, [x, (win.y0 + win.y1) / 2, (WALL + za) / 2]); w(0.12, win.y1 - win.y0, Z1 - zb, [x, (win.y0 + win.y1) / 2, (Z1 + zb) / 2]);
  const view = new THREE.Group().add(mesh(new THREE.PlaneGeometry(9, 5), toon({ color: "#9fd4ee", glow: 1 }), [0, 0, 0]), mesh(new THREE.PlaneGeometry(9, 2), toon({ color: "#3d98b4", glow: 1 }), [0, -1.6, 0.01])); view.children.forEach((m) => { m.castShadow = false; m.userData.noInk = m.userData.noAO = true; }); g.add(put(view, [-W / 2 - 1.2, 1.9, win.z], PI / 2));
  for (const q of [za, win.z, zb]) g.add(board(0.16, win.y1 - win.y0, 0.07, trim, tw, [x, (win.y0 + win.y1) / 2, q])); for (const y of [win.y0, (win.y0 + win.y1) / 2, win.y1]) g.add(board(0.2, 0.07, win.w + 0.1, trim, tw, [x, y, win.z]));
  g.add(board(W, 0.08, 0.05, trim, tw, [0, 1.0, WALL + 0.02]), board(W, 0.14, 0.05, trim, tw, [0, 0.07, WALL + 0.02]));
  // the board in its frame, with a ledge and chalk
  const bw = 1.55, bh = 1.12, sheet = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), toon({ map: chalk().map, relief: 0 })); sheet.position.set(...BOARD4); sheet.position.z += 0.03; sheet.receiveShadow = true; sheet.userData.noInk = true;
  g.add(sheet, board(bw + 0.14, 0.08, 0.08, trim, tw, [BOARD4[0], BOARD4[1] + bh / 2 + 0.03, BOARD4[2]]), board(bw + 0.14, 0.06, 0.16, trim, tw, [BOARD4[0], BOARD4[1] - bh / 2 - 0.03, BOARD4[2] + 0.04])); for (const q of [-1, 1]) g.add(board(0.08, bh + 0.1, 0.08, trim, tw, [BOARD4[0] + q * (bw / 2 + 0.03), BOARD4[1], BOARD4[2]]));
  // the photograph of the rescue, in a gilded frame
  const fw = (PH * 9) / 16, ph = new THREE.Mesh(new THREE.PlaneGeometry(fw, PH), toon({ map: foto.map ?? chalk().map, glow: 0.8, relief: 0 })); ph.position.set(...PHOTO); ph.userData.noInk = ph.userData.noAO = true; g.add(ph);
  const gold = toon({ color: "#c9952e", spec: 0.6 }); for (const q of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.06, PH + 0.12, 0.06), gold, [PHOTO[0] + q * (fw / 2 + 0.03), PHOTO[1], PHOTO[2]]), mesh(new THREE.BoxGeometry(fw + 0.12, 0.06, 0.06), gold, [PHOTO[0], PHOTO[1] + q * (PH / 2 + 0.03), PHOTO[2]]));
  // a shelf of books on the right, a table for the tank, heaps of paper that hold the sums
  const cols = ["#b9402e", "#2f6fb0", "#e2a53a", "#3f8a5c", "#7a4fb0", "#d9cdb4", "#3a4a66"]; for (let r = 0; r < 4; r++) { const y = 0.5 + r * 0.62; g.add(board(1.5, 0.05, 0.34, trim, tw, [2.75, y, WALL + 0.2])); let q = 2.04, i = r * 3; while (q < 3.4) { const t = 0.05 + 0.035 * ((i * 7) % 3), hh = 0.3 + 0.05 * ((i * 5) % 4); g.add(mesh(new THREE.BoxGeometry(t, hh, 0.24), toon({ color: cols[i % 7] }), [q + t / 2, y + 0.025 + hh / 2, WALL + 0.2])); q += t + 0.008; i++; } } for (const q of [1.98, 3.52]) g.add(board(0.06, 2.6, 0.36, trim, tw, [q, 1.3, WALL + 0.2]));
  g.add(board(2.1, 0.07, 0.86, trim, tw, [TANK[0], TANK[1] - 0.035, TANK[2]])); for (const a of [-0.95, 0.95]) for (const b of [-0.34, 0.34]) g.add(board(0.08, TANK[1] - 0.07, 0.08, trim, tw, [TANK[0] + a, (TANK[1] - 0.07) / 2, TANK[2] + b]));
  const paper = toon({ color: "#fffaf0" }); for (const [px, pz, n] of [[-1.75, -1.6, 16], [-2.2, -1.85, 24], [-1.4, -1.95, 9], [-2.55, -1.2, 12]] as const) for (let i = 0; i < n; i++) g.add(mesh(new THREE.BoxGeometry(0.3, 0.045, 0.4), paper, [px + 0.02 * Math.sin(i * 5), 0.0225 + i * 0.046, pz + 0.02 * Math.sin(i * 3)], [0, 0.18 * Math.sin(i * 2.3), 0]));
  inkAll(g, { px: 2.2 });
  g.add(contact(TANK[0], TANK[2], 1.2, 0.006, 0.3, 0.6), contact(-1.9, -1.7, 0.75), shaft([-W / 2, win.y0, za], [-W / 2, win.y1, zb], [1.6, -1.25, -0.9], 3.4, { strength: 0.16 }));
  return g;
};

// ---------- the crew's quarters ----------
export const BUNK: Look = { ...NIGHT, lit: "#6a6fa6", shade: "#222c78", fogD: [10, 60] };
export const kamar = () => {
  const g = hold(), night = toon({ color: "#2f3f9c", glow: 1 }), moon = mesh(new THREE.CircleGeometry(0.1, 32), toon({ color: "#fff3c8", glow: 1 }), [1.07, 1.42, -3.235]);
  for (const x of [-2.6, 1.0, 3.6]) { const m = mesh(new THREE.PlaneGeometry(0.5, 0.57), night, [x, 1.335, -3.242]); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; g.add(m); }
  moon.userData.noInk = moon.userData.noAO = true; moon.castShadow = false; g.add(moon, put(bunk({ L: 1.9 }), [-1.75, 0, -2.6], PI / 2), contact(-1.75, -2.6, 1.05, 0.006, 0.34, 0.5), put(crate({ w: 0.7, h: 0.5 }), [2.0, 0, -2.6], 0.1), put(ropeCoil(0.3), [2.05, 0.5, -2.6]));
  void pool; return g;
};
