// Cermin matahari · THE WORLDS. LEMBAH: a town on the floor of a deep valley, its square, the slope with the ledge of the mirrors, the cable car. BENGKEL: the workshop with the model of the valley, the old plan and the computer. KELAS: a classroom.
// Things and rooms: Sculta. Town and vehicles: threejs-worldgen. Trees: ProcThreeTree. Ground: Material Maker. Mountains: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { paint, rng } from "../../kit/toon/tex";
import { city } from "../../kit/toon/city";
import { plants } from "../../kit/toon/plants";
import { puff, skyDome } from "../../kit/toon/world";
import { halo } from "../../kit/toon/fx";
import { contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { noise, roughen } from "../../kit/noise";
import { plate } from "../pulpen/sets";
import { snowy } from "../siram_lava/things";
import { SUN, glass, sunny, thing } from "./things";

const PI = Math.PI, mixv = (a: number, b: number, k: number) => a + (b - a) * k, soft = (v: number) => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
// ---------- the valley ----------
export const LEDGE = 19, /** the middles of the three mirrors, and the way they look when they send the sun to the square */ MIRRORS: V3[] = [[7.6, LEDGE + 2.9, -36.8], [13.5, LEDGE + 2.9, -36.8], [19.4, LEDGE + 2.9, -36.8]], WHEEL: V3 = [10.3, LEDGE, -34.6];
export const HOUSE: V3 = [-9.6, 0, 1.6], /** the cable car */ ROPE = { x: -4.4, y0: 3.4, z0: -11.4, y1: 39.2, z1: -57 }, ropeY = (z: number) => ROPE.y0 + ((ROPE.y1 - ROPE.y0) * (ROPE.z0 - z)) / (ROPE.z0 - ROPE.z1);
const ridge = noise({ seed: 21, freq: 0.017, octaves: 4, fractal: "ridged", warp: 10 }), bump = noise({ seed: 22, freq: 0.07, octaves: 4 }), far = noise({ seed: 23, freq: 0.012, octaves: 3 });
/** the height of the land */
export const landY = (x: number, z: number) => {
  const n = Math.max(0, -21 - z - 1.5 * bump(x * 0.7, 5)), s = Math.max(0, z - 23 - 1.5 * bump(x * 0.7, 9)), up = (d: number, H: number, k: number) => H * (1 - Math.exp((-d * k) / H));
  let y = -0.24 + up(n, 64, 1.32) + up(s, 80, 1.36); const d = Math.max(n, s), w = Math.min(1, d / 9), W = Math.min(1, d / 42); y += 1.9 * w * bump(x, z) + 13 * W * ridge(x, z) + 5 * W * far(x, z);
  const end = Math.max(0, Math.abs(x) - 105); if (d <= 0 || end > 0) y += 46 * (1 - Math.exp(-end / 60)) * (0.7 + 0.5 * far(x * 1.4, z));
  // the ledge of the mirrors, and a shelf under the upper station
  const e = Math.max(0, Math.abs(x - 13.5) - 10.5, z > -34 ? (z + 34) * 3.2 : -39.5 - z); y = mixv(LEDGE, y, soft(e / 4));
  const q = Math.max(0, Math.abs(x - ROPE.x) - 3.5, Math.abs(z + 60) - 2.5); return mixv(35.2, y, soft(q / 5));
};
const mountains = () => {
  const line = (l: number[]) => [...new Set(l)].sort((a, b) => a - b), step = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s), xs = line([-1300, ...step(-260, -54, 10), ...step(-45, 45, 1.25), ...step(54, 264, 10), 1300]), zs = line([-1300, ...step(-260, -90, 10), ...step(-80, -20, 1.2), ...step(-10, 20, 5), ...step(22, 80, 2), ...step(90, 260, 10), 1300]);
  const t = paint("cliff"), P: number[] = [], Uv: number[] = [], I: number[] = []; for (const z of zs) for (const x of xs) { const X = Math.max(-260, Math.min(260, x)), Z = Math.max(-260, Math.min(260, z)), y = landY(X, Z); P.push(x, y, z); Uv.push(x / t.size[0] / 2, (z + y) / t.size[1] / 2); }
  const w = xs.length; for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const q = j * w + i; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  const g = new THREE.BufferGeometry().setIndex(I); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(Uv, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, snowy(toon({ color: "#8f8fb4", shade: "#54548a", coat: "stone", coatK: 1.5, relief: 1.5 }))); m.receiveShadow = true; m.castShadow = false; m.userData.noInk = true; m.frustumCulled = false; return m;
};
/** the swept square: flagstones, a bank of shovelled snow all round, open where the street comes in */
export const PLAZA = 8.4;
const square = () => {
  const g = new THREE.Group(), t = paint("flagstone"), c = new THREE.CircleGeometry(PLAZA, 90).rotateX(-PI / 2), P = c.attributes.position, uv = c.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / t.size[0] / 1.15, P.getZ(i) / t.size[1] / 1.15);
  const m = new THREE.Mesh(c, toon({ map: t.map, color: "#d6cfe0" })); m.position.y = 0.0; m.receiveShadow = true; m.userData.noInk = true; g.add(m);
  const r = rng(5), lump = roughen(new THREE.IcosahedronGeometry(1, 4), { seed: 3, freq: 0.9, amp: 0.3, octaves: 3 }), N = 84, im = new THREE.InstancedMesh(lump, toon({ color: "#f3f7ff", shade: "#a9b9ec" }), N), q = new THREE.Object3D();
  for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI, street = Math.abs(Math.sin(a)) < 0.3, s = (0.34 + 0.3 * r()) * (street ? 0.25 : 1); q.position.set(Math.cos(a) * (PLAZA + 0.25 * r()), -0.02, Math.sin(a) * (PLAZA + 0.25 * r())); q.rotation.set(0, r() * 6, 0); q.scale.set(s * 1.5, s * 0.85, s * 1.2); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = im.receiveShadow = true; im.userData.noEdges = true; im.frustumCulled = false; g.add(im); return g;
};
const snowOn = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => { const me = m as THREE.Mesh; for (const k of [me.material].flat() as THREE.Material[]) if (k?.userData?.toon && !/^(glass|cloth|heli|ice)/.test(me.userData.paint ?? "")) snowy(k); }); return o; };
export const GLASS = { big: null as THREE.ShaderMaterial | null };
/** a giant mirror on its stand: `head` turns */
const heliostat = (i: number, gl: THREE.ShaderMaterial) => { const head = thing("mirror", MIRRORS[i], 0, 1, 2.4, { glass_mirror: gl }), foot = thing("stand", [MIRRORS[i][0], LEDGE, MIRRORS[i][2] - 0.34], 0, 1, 2.4); head.rotation.order = "YXZ"; return { head, foot }; };

export const lembah = () => {
  const g = new THREE.Group().add(skyDome(), mountains(), square()), town = city("alpine", { trees: false, flowers: 0, hills: 0 }), inner = town.children[0] as THREE.Group; inner.remove(...inner.children.slice(1)); town.position.y = -0.13;
  const homes = snowOn(inner.children[0]); homes.traverse((o) => { o.castShadow = false; }); g.add(town);
  // the houses round the square
  const home = (p: V3, ry: number, wall: string, roof: string, s = 1) => { const c = toon({ color: roof }); return snowOn(thing("house", p, ry, s, 2.3, { house: toon({ color: wall }), roof_tile: c })); };
  g.add(home(HOUSE, PI / 2, "#e9dfd0", "#b8503c"), home([-11.6, 0, -6.4], PI / 2 - 0.42, "#c9513f", "#5b6484", 0.86), home([11.4, 0, -4.2], -PI / 2 + 0.3, "#e3b04b", "#7c4a3e", 0.94), home([11.8, 0, 4.4], -PI / 2 - 0.2, "#7fa7a4", "#5b6484", 0.9), home([4.4, 0, -12.6], 0.06, "#b5475a", "#566083", 0.84), home([-10.8, 0, 9.2], PI / 2 + 0.5, "#8fb0cf", "#9a4a3c", 0.82));
  // spruces up to the line of the sun
  const r = rng(17), T: [number, number, number, number][] = []; for (let i = 0; i < 900 && T.length < 250; i++) { const x = -62 + 124 * r(), side = r() < 0.72, z = side ? -21.5 - 20 * r() ** 1.3 : 24 + 26 * r(), y = landY(x, z); if (y > (side ? 16.5 : 30) || Math.abs(x - ROPE.x) < 3.2 || (x > 1 && x < 26 && z < -30) || T.some((t) => Math.hypot(t[0] - x, t[2] - z) < 1.7)) continue; T.push([x, y - 0.2, z, 2.6 + 3.2 * r()]); }
  const firs = plants(["spruce_far"], T.length, 3, (i) => ({ p: [T[i][0], T[i][1], T[i][2]], h: T[i][3], k: 0.3 })); snowOn(firs); g.add(firs);
  // on the square
  g.add(snowOn(thing("fountain", [5.4, 0, -4.9])), contact(5.4, -4.9, 1.5), snowOn(model("platform_bench", { px: 2.4 })));
  g.children[g.children.length - 1].position.set(-6.9, 0, -3.6); g.children[g.children.length - 1].rotation.y = 0.9;
  // the cable car
  const top = snowOn(thing("top", [ROPE.x, 35.4, ROPE.z1 - 1.5], 0, 1, 2.4)), rope = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((k) => new THREE.Vector3(ROPE.x, mixv(ROPE.y0, ROPE.y1, k) - 1.0 * Math.sin(PI * k) * 0, mixv(ROPE.z0, ROPE.z1, k)))), cable = new THREE.Mesh(new THREE.TubeGeometry(rope, 40, 0.035, 8), toon({ color: "#3a3f55" })); cable.userData.noInk = true;
  const cabin = thing("cabin", [ROPE.x, 0, 0], 0, 1, 2.6); g.add(snowOn(thing("station", [ROPE.x, 0, ROPE.z0 + 0.4])), top, cable, cabin, thing("pylon", [ROPE.x, ropeY(-37) - 9.02 * 0.72, -37], 0, 0.72, 2));
  // the ledge of the mirrors
  const gl = glass(); GLASS.big = gl; const M = [0, 1, 2].map((i) => heliostat(i, gl)), post = thing("post", WHEEL, 0, 1, 2.6), wheel = thing("wheel", [WHEEL[0], WHEEL[1] + 0.95, WHEEL[2] + 0.26], 0, 1, 2.8); g.add(...M.flatMap((m) => [m.head, m.foot]), post, wheel);
  // the sun over the southern mountain, clouds that it lights
  const ball = new THREE.Mesh(new THREE.CircleGeometry(17, 48), toon({ color: "#fff4c0", glow: 1, fog: 0 })), ring = halo("#ffcf70", 330, 0.75); for (const o of [ball, ring]) { o.position.copy(SUN).multiplyScalar(520); o.userData.noInk = o.userData.noAO = true; o.castShadow = false; } ball.lookAt(0, 0, 0); ring.renderOrder = -8; ball.renderOrder = -7; g.add(ring, ball);
  [[-70, 92, -190, 46, 1], [40, 104, -230, 60, 2], [-10, 128, -260, 52, 3], [120, 88, -170, 44, 4], [-170, 80, -60, 50, 2], [190, 84, 40, 56, 3], [210, 70, -40, 40, 1]].forEach(([x, y, z, s, k]) => { const c = puff({ seed: k, top: "#fff3df", low: "#d9b6cf" }); c.position.set(x, y, z); c.scale.set(s * 1.5, s, 1); c.renderOrder = -6; g.add(c); });
  sunny(g); return Object.assign(g, { userData: { mirrors: M.map((m) => m.head), feet: M.map((m) => m.foot), cabin, wheel, glass: gl, ring } });
};

// ---------- the workshop ----------
/** the table with the model; the small mirror's axle, the square of the model, the rail's radius */
export const TABLE: V3 = [0.15, 0.75, -0.35], AXLE: V3 = [-0.57, 1.59, -0.35], MINI: V3 = [0.2, 0.85, -0.35], RAIL = 1.0, PLAN: V3 = [1.85, 1.72, -1.9], PC: V3 = [-2.15, 0, -1.4], SCREEN: V3 = [PC[0], 1.16, PC[2] + 0.318];
export const bengkel = () => {
  const g = new THREE.Group().add(skyDome(), thing("bengkel", [0, 0, 0], 0, 1, 2.2), thing("meja", [TABLE[0], 0, TABLE[2]]), thing("diorama", TABLE, 0, 1, 2.8), thing("garpu", AXLE, 0, 1, 2.4)), arc = thing("arc", AXLE, 0, RAIL / 1.25, 2.4), kaca = thing("kaca", AXLE, 0, 1, 2.8, { glass_mirror: glass(true) }), sun = thing("sun", [0, 0, 0], 0, 1, 2.8, { sun_lamp: toon({ color: "#fff0a0", glow: 0.9 }), sun_ray: toon({ color: "#ffa826", glow: 0.55 }) });
  g.add(arc, kaca, sun, contact(TABLE[0], TABLE[2], 1.3, 0.006, 0.3, 0.6));
  const walls = ["#f2c9a0", "#e9736a", "#a9cfc4", "#f3d47e", "#b7cfe2", "#e9dfd0", "#c98ab0"]; [[-0.19, 0.2], [-0.1, -0.24], [0.13, 0.27], [0.3, -0.2], [0.33, 0.14], [-0.2, -0.04], [0.1, -0.3]].forEach(([x, z], i) => g.add(thing("mini", [MINI[0] - 0.05 + x * 1.05, 0.842, TABLE[2] + z], [0.3, -0.2, 2.9, -0.5, 0.2, 0.5, 0.1][i], 1.05, 2.2, { mini_wall: toon({ color: walls[i] }) })));
  // the old plan, the tools, the computer
  const plan = plate("cermin_rencana", 1.34, 0.94, (x, W, H) => {
    x.fillStyle = "#e9cf9a"; x.fillRect(0, 0, W, H); const r = rng(8); for (let i = 0; i < 22; i++) { x.globalAlpha = 0.1; x.fillStyle = "#8a5a2a"; x.beginPath(); x.arc(W * r(), H * r(), 20 + 90 * r(), 0, 7); x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = x.fillStyle = "#4a2f22"; x.lineWidth = 9; x.lineJoin = x.lineCap = "round"; x.beginPath(); x.moveTo(40, 560); x.lineTo(130, 330); x.lineTo(215, 270); x.lineTo(300, 350); x.lineTo(420, 560); x.lineTo(610, 560); x.lineTo(740, 330); x.lineTo(830, 200); x.lineTo(910, 330); x.lineTo(985, 560); x.stroke();
    x.lineWidth = 5; x.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(770 + 26 * i, 330 + 20 * Math.abs(i - 3)); x.lineTo(700 + 46 * i, 540); x.stroke(); } x.globalAlpha = 1;
    x.lineWidth = 12; x.beginPath(); x.moveTo(236, 296); x.lineTo(292, 232); x.stroke(); // the mirror
    x.lineWidth = 6; x.fillStyle = "#d8862a"; x.beginPath(); x.arc(890, 96, 48, 0, 7); x.fill(); x.stroke(); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; x.beginPath(); x.moveTo(890 + 60 * Math.cos(a), 96 + 60 * Math.sin(a)); x.lineTo(890 + 82 * Math.cos(a), 96 + 82 * Math.sin(a)); x.stroke(); }
    x.strokeStyle = "#c0622a"; x.lineWidth = 7; x.setLineDash([22, 14]); x.beginPath(); x.moveTo(836, 112); x.lineTo(268, 262); x.lineTo(515, 548); x.stroke(); x.setLineDash([]); x.strokeStyle = "#4a2f22"; x.fillStyle = "#4a2f22";
    for (let i = 0; i < 4; i++) { const a = 440 + 44 * i; x.lineWidth = 5; x.strokeRect(a, 526, 28, 34); x.beginPath(); x.moveTo(a - 5, 526); x.lineTo(a + 14, 505); x.lineTo(a + 33, 526); x.stroke(); }
    x.font = '900 64px "Libre Franklin", Arial, sans-serif'; x.textAlign = "center"; x.fillText("CERMIN KOTA, 1913", W / 2, 655);
  }); plan.position.set(PLAN[0], PLAN[1], PLAN[2] + 0.035);
  const web = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#fbf6ea" })), wp: number[] = []; for (let i = 0; i < 6; i++) { const a = (-i * PI) / 10; wp.push(0, 0, 0, 0.42 * Math.cos(a), 0.42 * Math.sin(a), 0); for (let k = 1; k < 5 && i < 5; k++) { const b = a - PI / 10, d = 0.09 * k; wp.push(d * Math.cos(a), d * Math.sin(a), 0, d * Math.cos(b), d * Math.sin(b), 0); } } web.geometry.setAttribute("position", new THREE.Float32BufferAttribute(wp, 3)); web.position.set(PLAN[0] - 0.7, PLAN[1] + 0.5, PLAN[2] + 0.09); web.userData.noInk = true;
  g.add(thing("bingkai", PLAN, 0, 1, 2.6), plan, web, thing("rak", [3.39, 1.6, 0.4], -PI / 2, 1, 2.2), thing("komputer", PC, 0, 1, 2.6), contact(PC[0], PC[2], 0.8, 0.006, 0.3, 0.5));
  const app = (key: string, on: boolean) => plate("cermin_layar_" + key, 0.53, 0.41, (x, W, H) => {
    x.fillStyle = on ? "#103a5c" : "#16222e"; x.fillRect(0, 0, W, H); x.font = '800 84px "Libre Franklin", Arial, sans-serif'; x.textAlign = "center"; if (!on) { x.fillStyle = "#5af08a"; x.fillText("MEMUAT ...", W / 2, H / 2); x.strokeStyle = "#5af08a"; x.lineWidth = 10; x.strokeRect(190, 470, 644, 70); x.fillRect(206, 486, 400, 38); return; }
    x.strokeStyle = "#ffd75a"; x.lineWidth = 12; x.setLineDash([30, 22]); x.beginPath(); x.arc(W / 2, 640, 440, PI * 1.12, PI * 1.88); x.stroke(); x.setLineDash([]); x.fillStyle = "#ffcf3a"; x.beginPath(); x.arc(W / 2 + 160, 232, 62, 0, 7); x.fill();
    x.strokeStyle = "#bfe6ff"; x.lineWidth = 22; for (let i = -1; i < 2; i++) { const a = W / 2 + 230 * i; x.beginPath(); x.moveTo(a - 62, 560); x.lineTo(a + 62, 452); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(a, 510); x.lineTo(a, 610); x.stroke(); x.lineWidth = 22; } x.fillStyle = "#5af08a"; x.font = '900 78px "Libre Franklin", Arial, sans-serif'; x.fillText("IKUTI MATAHARI", W / 2, 720);
  }, 0.85), off = app("mati", false), live = app("nyala", true); for (const s of [off, live]) { s.position.set(...SCREEN); g.add(s); }
  // outside the window: the shaded valley
  const slope = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), toon({ color: "#b9c6ee", glow: 0.9, fog: 0 })); slope.position.set(-6, 5.6, -26); slope.userData.noInk = true; const snow = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-PI / 2), toon({ color: "#dbe4ff" })); snow.position.y = -0.4; snow.userData.noInk = true;
  const row = new THREE.Group(); [[-5.2, -9, 0.2, "#c9513f"], [-1.6, -10.5, -0.2, "#e3b04b"], [-9, -11, 0.4, "#8fb0cf"]].forEach(([x, z, a, c]) => row.add(thing("house", [x as number, -0.4, z as number], a as number, 0.7, 2, { house: toon({ color: c as string }) }))); g.add(slope, snow, row);
  return Object.assign(g, { userData: { kaca, sun, plan, web, off, live } });
};

// ---------- the classroom ----------
export const KELAS = { h: 3.1, desk: [0, 0.55] as [number, number], spot: [0.35, 3.085, -0.6] as V3 };
export const kelas = () => {
  const g = new THREE.Group().add(skyDome(), thing("kelas", [0, 0, 0], 0, 1, 2.2)), bright = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), toon({ color: "#ffeec2", glow: 1, fog: 0 })); bright.position.set(-2.2, 2, -3.6); bright.userData.noInk = true; g.add(bright);
  for (const [x, z] of [KELAS.desk, [-1.75, 0.1], [1.8, 0.0], [-1.0, -1.35], [1.0, -1.45]]) { const d = model("school_desk", { px: 2.4 }), c = model("school_chair", { px: 2.2 }); d.position.set(x, 0, z); c.position.set(x, 0, z - 0.56); g.add(d, c, contact(x, z, 0.55, 0.006, 0.3, 0.3)); }
  return g;
};
