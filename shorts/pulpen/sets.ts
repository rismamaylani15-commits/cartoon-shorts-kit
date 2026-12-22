// Pulpen · THE SETS: a desk top as big as a square, a classroom, a world of squared paper with a pipe and a road, and a hearing room that opens on a factory.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, rng } from "../../kit/toon/tex";
import { board, contact, crate, mesh, wood } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { put } from "../../kit/toon/player";

type Ctx2 = CanvasRenderingContext2D;
const PI = Math.PI;
const still = (g: THREE.Object3D) => g.traverse((o) => { o.castShadow = false; });
const picture = (key: string, w: number, h: number, fn: (x: Ctx2, W: number, H: number) => void) =>
  paintTex("pulpen_" + key, 1024, Math.round((1024 * h) / w), [w, h], (x) => fn(x as unknown as Ctx2, 1024, Math.round((1024 * h) / w)));
/** a flat painted thing: posters, papers, blackboards */
export const plate = (key: string, w: number, h: number, fn: (x: Ctx2, W: number, H: number) => void, glow = 0): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: picture(key, w, h, fn).map, relief: 0, glow, flat: true }));
  m.receiveShadow = true;
  m.userData.noInk = true;
  return m;
};
/** a closed room: x0..x1, z0..z1, h high; doors = holes in its walls: [wall, middle, width, height] */
interface Room { x: [number, number]; z: [number, number]; h: number; y?: number; wall: [string, string]; low?: [string, number]; floor: THREE.Material; doors?: ["back" | "left" | "right", number, number, number][]; ceiling?: string; plinth?: string }
const room = (o: Room) => {
  const g = new THREE.Group(), [x0, x1] = o.x, [z0, z1] = o.z, H = o.h, y0 = o.y ?? 0, pl = paint("plaster"), d = 0.12,
    hi = toon({ color: o.wall[0], shade: o.wall[1], flat: true, coat: "paint" }),
    lo = o.low && toon({ color: o.low[0], shade: o.wall[1], flat: true, coat: "paint" }), trim = wood(o.plinth ?? "#8a5a36"), wt = paint("wood");
  const wall = (side: "back" | "front" | "left" | "right") => {
    const along = side === "back" || side === "front", a = along ? x0 : z0, b = along ? x1 : z1, at = { back: z0 - d / 2, front: z1 + d / 2, left: x0 - d / 2, right: x1 + d / 2 }[side],
      door = o.doors?.find((q) => q[0] === side),
      piece = (p: number, q: number, l: number, u: number, m: THREE.Material, t = pl, e = 0) => { if (q - p > 0.01 && u - l > 0.01) g.add(along ? board(q - p, u - l, d + e, m, t, [(p + q) / 2, y0 + (l + u) / 2, at]) : board(d + e, u - l, q - p, m, t, [at, y0 + (l + u) / 2, (p + q) / 2])); },
      strip = (p: number, q: number, l: number, u: number) => {
        const k = o.low?.[1] ?? 0;
        if (lo) piece(p, q, l, Math.min(u, k), lo);
        piece(p, q, Math.max(l, k), u, hi);
        if (l === 0) { piece(p, q, 0, 0.1 * (H / 3), trim, wt, 0.03); if (lo) piece(p, q, k - 0.03, k + 0.03, trim, wt, 0.02); }
      };
    if (!door) return strip(a, b, 0, H);
    const [, m, w, h] = door;
    strip(a, m - w / 2, 0, H); strip(m + w / 2, b, 0, H); strip(m - w / 2, m + w / 2, h, H);
    piece(m - w / 2 - 0.08, m - w / 2, 0, h + 0.08, trim, wt, 0.08); piece(m + w / 2, m + w / 2 + 0.08, 0, h + 0.08, trim, wt, 0.08); piece(m - w / 2, m + w / 2, h, h + 0.08, trim, wt, 0.08);
  };
  (["back", "front", "left", "right"] as const).forEach(wall);
  const slab = (y: number, m: THREE.Material, t: ReturnType<typeof paint> | null) => board(x1 - x0 + 0.3, 0.1, z1 - z0 + 0.3, m, t, [(x0 + x1) / 2, y, (z0 + z1) / 2]);
  g.add(slab(y0 + H + 0.05, toon({ color: o.ceiling ?? "#f3ede2", shade: "#c9c0c4", flat: true }), null));
  const f = slab(y0 - 0.05, o.floor, paint("painted_floor"));
  f.userData.noInk = true;
  g.add(f);
  inkAll(g, { px: 1.8 });
  still(g);
  return g;
};
/** a window that is only light: its panes are `userData.sky` */
const windowOf = (w: number, h: number, sky: THREE.Material, frame = "#fbf6ea") => {
  const g = new THREE.Group(), m = wood(frame), t = paint("wood"), pane = mesh(new THREE.PlaneGeometry(w, h), sky);
  pane.userData.noInk = pane.userData.noAO = true;
  g.add(pane, board(w + 0.14, 0.08, 0.1, m, t, [0, h / 2 + 0.03, 0.03]), board(w + 0.26, 0.08, 0.2, m, t, [0, -h / 2 - 0.03, 0.08]), board(0.07, h, 0.09, m, t, [-w / 2 - 0.03, 0, 0.03]), board(0.07, h, 0.09, m, t, [w / 2 + 0.03, 0, 0.03]), board(0.045, h, 0.05, m, t, [0, 0, 0.03]), board(w, 0.045, 0.05, m, t, [0, h * 0.12, 0.03]));
  inkAll(g, { px: 1.8 });
  still(g);
  return g;
};
export const skyMat = () => toon({ map: picture("sky", 1, 1.2, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8fcdf6"); g.addColorStop(1, "#e9f6ff"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "#ffffff"; for (const [a, b, r] of [[250, 420, 90], [350, 380, 120], [470, 430, 90], [700, 760, 80], [790, 720, 110], [890, 770, 80]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
}).map, glow: 1, relief: 0, fog: 0 });

// ---------- 1 · the desk top: the pen is 9 m long ----------
export const PEN = 9, HOLE = { at: [0, 0.52, 0.0] as V3, r: 0.024 * PEN };
export const desk = () => {
  const g = new THREE.Group(), wd = paint("wood");
  const r = room({ x: [-17, 17], z: [-19, 15], h: 19, y: -0.2, wall: ["#8fc1b8", "#5f8f96"], floor: toon({ color: "#e0a468", coat: "wood", shade: "#a8703f" }), plinth: "#6d452c" });
  g.add(r, put(windowOf(9, 10, skyMat()), [-5.5, 8.5, -18.9]));
  const page = plate("page", 13, 18, (x, W, H) => {
    x.fillStyle = "#fffaf0"; x.fillRect(0, 0, W, H);
    x.lineWidth = 4; x.strokeStyle = "#a9c9ea"; for (let y = 70; y < H; y += 62) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    x.strokeStyle = "#f09a94"; x.lineWidth = 6; x.beginPath(); x.moveTo(120, 0); x.lineTo(120, H); x.stroke();
  });
  page.rotation.x = -PI / 2; page.position.set(0.4, 0.002, -2.5);
  const pad = board(13.1, 0.19, 18.1, toon({ color: "#f3ead8", coat: "paper", shade: "#c9b9a6" }), null, [0.4, -0.1, -2.5]);
  const things = new THREE.Group();
  things.add(
    pad,
    put(new THREE.Group().add(board(3.4, 1.1, 1.7, toon({ color: "#f58fa0", coat: "food" }), null, [0, 0.55, 0]), board(1.5, 1.14, 1.74, toon({ color: "#4f7fd0", coat: "paper" }), null, [-1.0, 0.57, 0])), [-3.6, 0, -4.2], 0.5),
    mesh(new THREE.CylinderGeometry(0.42, 0.42, 11, 6), toon({ color: "#ffc53a", coat: "wood", flat: true }), [4.2, 0.4, -5.4], [PI / 2, 0, -0.35]),
    ...[["#c8463c", 0, 0], ["#2f7f78", 0.12, 1], ["#e3a02e", -0.1, 2]].map(([c, a, i]) => put(new THREE.Group().add(board(6.4, 1.1, 4.6, toon({ color: c as string, coat: "cloth" }), null), board(6.2, 0.86, 4.7, toon({ color: "#fbf3e2", coat: "paper" }), null, [0.16, 0, 0.04])), [8.6, 0.4 + 1.12 * (i as number), -13], a as number)),
    mesh(new THREE.CylinderGeometry(1.5, 1.35, 3.6, 40), toon({ color: "#4a86c5", spec: 0.5 }), [-10.4, 1.6, -12]),
    ...[["#ff7a4a", -0.12, -0.5], ["#5cb56a", 0.1, 0.4], ["#ffc53a", 0.02, 0]].map(([c, a, x]) => mesh(new THREE.CylinderGeometry(0.3, 0.3, 6.5, 6), toon({ color: c as string, coat: "wood", flat: true }), [-10.4 + (x as number), 4.4, -12], [0.06, 0, a as number])),
    board(7, 0.12, 1.1, toon({ color: "#f4d36a", coat: "wood" }), wd, [-6.6, -0.12, 3], [0, 1.2, 0]),
  );
  inkAll(things, { px: 2.6 });
  g.add(page, things);
  const pen = put(new THREE.Group().add(model("pen", { px: 3 }), model("pen_cap", { px: 4 })), [0, 0.52, -0.38 * PEN]);
  pen.scale.setScalar(PEN); pen.rotation.x = PI / 2;
  g.add(pen, contact(0, -1.7, 0.75, 0.01, 0.4, 2.2), contact(0, -6.3, 0.6, 0.01, 0.4, 3));
  return g;
};

// ---------- 2 · the classroom ----------
export const COL = [-1.75, 0, 1.75], ROW = [0, -1.55, -3.1], EXIT = { x: 2.72, z: -5.2, w: 0.98, h: 2.1 };
const chalk = (key: string, lines: [string, number, number, number][], extra?: (x: Ctx2) => void) => plate("chalk_" + key, 3.5, 1.35, (x, W, H) => {
  x.fillStyle = "#2f6b57"; x.fillRect(0, 0, W, H);
  x.globalAlpha = 0.1; x.fillStyle = "#ffffff"; for (let i = 0; i < 7; i++) { x.save(); x.translate(80 + 145 * i, 120 + 50 * (i % 3)); x.rotate(-0.3); x.fillRect(-120, -22, 240, 44); x.restore(); } x.globalAlpha = 1;
  x.fillStyle = x.strokeStyle = "#f6f7ee"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 6;
  for (const [s, a, b, f] of lines) { x.font = `800 ${f}px "Libre Franklin", "Arial", sans-serif`; x.fillText(s, a, b); }
  extra?.(x);
});
export const kelas = () => {
  const g = new THREE.Group(), sky = skyMat(), wd = paint("wood");
  g.add(room({ x: [-3.7, 3.7], z: [-5.2, 4.2], h: 3.2, wall: ["#fbeccb", "#c9b3b4"], low: ["#6fb3b0", 1.0], floor: toon({ color: "#e3b98e", shade: "#a98078", flat: true, coat: "wood" }), doors: [["back", EXIT.x, EXIT.w, EXIT.h]], plinth: "#8a5a36" }));
  for (const z of [1.6, -0.9, -3.4]) g.add(put(windowOf(1.5, 1.45, sky), [-3.68, 1.95, z], PI / 2));
  const frame = new THREE.Group(), fr = wood("#b57a44");
  frame.add(board(3.72, 0.1, 0.09, fr, wd, [0, 0.72, 0]), board(3.72, 0.1, 0.16, fr, wd, [0, -0.72, 0.03]), board(0.1, 1.5, 0.09, fr, wd, [-1.81, 0, 0]), board(0.1, 1.5, 0.09, fr, wd, [1.81, 0, 0]));
  inkAll(frame, { px: 2.2 });
  g.add(put(frame, [-0.35, 1.95, -5.14]));
  const boards = {
    exam: chalk("exam", [["UJIAN MATEMATIKA", 512, 95, 86], ["7 × 8 = ?", 250, 230, 76], ["√144 + 3² = ?", 700, 230, 76], ["WAKTU: 60 MENIT", 512, 335, 46]]),
    years: chalk("years", [["1970 – 1984", 512, 200, 150]]),
    rule: chalk("rule", [["PULPEN UNTUK MENULIS,", 512, 130, 74], ["BUKAN UNTUK DIGIGIT!", 512, 255, 74]]),
  };
  for (const b of Object.values(boards)) g.add(put(b, [-0.35, 1.95, -5.13]));
  // the clock, posters, a cupboard, a pot
  const deco = new THREE.Group(), clock = plate("clock", 0.5, 0.5, (x) => { x.fillStyle = "#8a5a36"; x.fillRect(0, 0, 1024, 1024); x.fillStyle = "#fffaf0"; x.beginPath(); x.arc(512, 512, 440, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = "#2b1a20"; x.lineWidth = 40; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; x.beginPath(); x.moveTo(512 + 370 * Math.sin(a), 512 - 370 * Math.cos(a)); x.lineTo(512 + 420 * Math.sin(a), 512 - 420 * Math.cos(a)); x.stroke(); } x.lineWidth = 50; x.beginPath(); x.moveTo(512, 220); x.lineTo(512, 512); x.lineTo(700, 620); x.stroke(); });
  clock.geometry.dispose(); clock.geometry = new THREE.CircleGeometry(0.21, 40);
  deco.add(mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 40), wood("#8a5a36"), [2.72, 2.72, -5.17], [PI / 2, 0, 0]), board(1.2, 1.15, 0.4, wood("#c98a4e"), wd, [-3.0, 0.575, -4.95]), board(0.55, 1.0, 0.03, wood("#e0a468"), wd, [-3.28, 0.6, -4.74]), board(0.55, 1.0, 0.03, wood("#e0a468"), wd, [-2.71, 0.6, -4.74]));
  ["#c8463c", "#2f7f78", "#e3a02e", "#4a6fb5", "#8f5aa8"].forEach((c, i) => deco.add(board(0.07 + 0.015 * (i % 3), 0.3 + 0.03 * (i % 2), 0.22, toon({ color: c, coat: "cloth" }), null, [-3.35 + 0.11 * i, 1.32, -4.95])));
  inkAll(deco, { px: 2 });
  g.add(deco, put(clock, [2.72, 2.72, -5.13]));
  const poster = (key: string, w: number, h: number, p: V3, ry: number, fn: Parameters<typeof plate>[3]) => { const m = plate(key, w, h, fn); g.add(put(m, p, ry)); };
  poster("abc", 0.9, 1.2, [3.68, 1.95, -2.4], -PI / 2, (x, W, H) => { x.fillStyle = "#ffd45e"; x.fillRect(0, 0, W, H); x.fillStyle = "#d9432f"; x.textAlign = "center"; x.font = "900 420px Arial"; x.fillText("A B", W / 2, 520); x.fillStyle = "#2f6fc4"; x.fillText("C D", W / 2, 1050); });
  poster("shapes", 1.2, 0.9, [3.68, 1.95, -0.2], -PI / 2, (x, W, H) => { x.fillStyle = "#e9f3fb"; x.fillRect(0, 0, W, H); x.fillStyle = "#ef6a4a"; x.beginPath(); x.arc(230, 250, 140, 0, 7); x.fill(); x.fillStyle = "#3f9a63"; x.fillRect(430, 110, 270, 270); x.fillStyle = "#7a58c0"; x.beginPath(); x.moveTo(860, 110); x.lineTo(1000, 390); x.lineTo(720, 390); x.fill(); x.fillStyle = "#2b1a20"; x.font = "800 110px Arial"; x.textAlign = "center"; x.fillText("BANGUN DATAR", W / 2, 620); });
  poster("front", 3, 1.2, [0, 1.95, 4.18], PI, (x, W, H) => { x.fillStyle = "#2f6b57"; x.fillRect(0, 0, W, H); });
  const seats = new THREE.Group();
  for (const x of COL) for (const z of ROW) {
    seats.add(put(model("school_desk", { px: 2.4 }), [x, 0, z]), put(model("school_chair", { px: 2.2 }), [x, 0, z - 0.56]), contact(x, z, 0.55, 0.006, 0.3, 0.3), contact(x, z - 0.56, 0.3, 0.006, 0.3));
  }
  g.add(seats);
  // the door: shut in the lessons, gone when the light stands in its place
  const door = new THREE.Group().add(board(EXIT.w, EXIT.h, 0.06, wood("#c98a4e"), wd, [0, EXIT.h / 2, 0]), board(0.62, 0.75, 0.03, wood("#e0a468"), wd, [0, 1.5, 0.035]), board(0.62, 0.75, 0.03, wood("#e0a468"), wd, [0, 0.55, 0.035]), mesh(new THREE.SphereGeometry(0.045, 16, 12), toon({ color: "#e8b83a", spec: 0.6 }), [-0.38, 1.02, 0.06]));
  inkAll(door, { px: 2.2 });
  g.add(put(door, [EXIT.x, 0, EXIT.z - 0.05]));
  g.userData = { sky, boards, door };
  return g;
};
export const examPaper = (i: number) => {
  const p = plate("exam_paper", 0.26, 0.34, (x, W, H) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H); x.fillStyle = "#2b1a20"; x.font = "800 110px Arial"; x.fillText("UJIAN", 90, 160); x.fillStyle = "#8f97a8"; for (let y = 270; y < H - 60; y += 120) x.fillRect(90, y, 560 + 90 * ((y / 120) % 3), 26); });
  p.rotation.set(-PI / 2, 0, 0.12 * Math.sin(i * 3)); p.position.set(COL[i % 3] - 0.12, 0.523, ROW[Math.floor(i / 3)] - 0.02);
  return p;
};

// ---------- 3 · squared paper: the pipe, and a road to the hospital ----------
export const PIPE = { r: 0.335, y0: 1.25, y1: 5.1, cap: 5.6, at: 1.75 }, HOSPITAL = { x: 15.6, z: -0.2, w: 1.5, h: 2.3 };
export const pipa = () => {
  const g = new THREE.Group();
  const grid = (w: number, h: number, floor = false) => {
    const t = picture("grid", 2, 2, (x, W, H) => { x.fillStyle = "#fbf5e6"; x.fillRect(0, 0, W, H); for (let i = 0; i <= 10; i++) { x.strokeStyle = i % 5 ? "#cfe0ea" : "#a5c8de"; x.lineWidth = i % 5 ? 4 : 7; const q = (i / 10) * W; x.beginPath(); x.moveTo(q, 0); x.lineTo(q, H); x.moveTo(0, q); x.lineTo(W, q); x.stroke(); } });
    t.map.wrapS = t.map.wrapT = THREE.RepeatWrapping;
    const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 2, (uv.getY(i) * h) / 2);
    const m = new THREE.Mesh(geo, toon({ map: t.map, relief: 0, flat: true, shade: floor ? "#c9bfc6" : "#f0e6d8" }));
    m.receiveShadow = true; m.userData.noInk = true;
    return m;
  };
  const X0 = -8, X1 = 15.8, Z0 = -4, Z1 = 10, H = 11, w = X1 - X0, d = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  const f = grid(w, d, true); f.rotation.x = -PI / 2; f.position.set(cx, 0, cz);
  const c = grid(w, d); c.rotation.x = PI / 2; c.position.set(cx, H, cz);
  g.add(f, c, put(grid(w, H), [cx, H / 2, Z0]), put(grid(w, H), [cx, H / 2, Z1], PI), put(grid(d, H), [X0, H / 2, cz], PI / 2), put(grid(d, H), [X1, H / 2, cz], -PI / 2));
  // the pipe: cut open towards us
  const { r, y0, y1 } = PIPE, a0 = PI * 0.42, aL = PI * 1.16, T = 0.12, pink = toon({ color: "#f2907f", shade: "#c0605f", side: THREE.DoubleSide, spec: 0.25 }), inner = toon({ color: "#ffc4b2", shade: "#e08f86", side: THREE.DoubleSide }),
    prof: [number, number][] = [[r, y0], [r, y1], [r + 0.08, y1 + 0.2], [r + 0.3, y1 + 0.42]], V = (p: [number, number][]) => p.map((q) => new THREE.Vector2(...q)), pipe = new THREE.Group();
  pipe.add(mesh(new THREE.LatheGeometry(V(prof), 40, a0, aL), inner), mesh(new THREE.LatheGeometry(V(prof.map(([q, y]) => [q + T, y])), 40, a0, aL), pink), mesh(new THREE.LatheGeometry(V([[r + 0.3, y1 + 0.42], [r + 0.3 + T, y1 + 0.42]]), 40, a0, aL), pink));
  for (const a of [a0, a0 + aL]) { // the cut faces
    const s = new THREE.Shape([...V(prof), ...V(prof.map(([q, y]) => [q + T, y] as [number, number]).reverse())]), m = mesh(new THREE.ShapeGeometry(s), toon({ color: "#ffd9cc", side: THREE.DoubleSide, flat: true }));
    m.rotation.y = a - PI / 2; pipe.add(m);
  }
  for (const y of [y0 + 0.1, 3.0, y1 - 0.12]) pipe.add(mesh(new THREE.LatheGeometry(V([[r + T, y - 0.07], [r + T + 0.06, y - 0.07], [r + T + 0.06, y + 0.07], [r + T, y + 0.07]]), 40, a0, aL), toon({ color: "#d8655c", side: THREE.DoubleSide })));
  for (const s of [-1, 1]) pipe.add(mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.12, y0 + 0.12, -0.02), new THREE.Vector3(s * 0.2, y0 - 0.25, 0), new THREE.Vector3(s * 0.62, y0 - 0.22, 0)), 20, 0.19, 18), pink));
  pipe.children[0].userData.noInk = true; // the ink of the open inside would show as a spot on its back
  inkAll(pipe, { px: 3 });
  still(pipe);
  // the bottle with its cork, the household picture of the same thing
  const stand = new THREE.Group().add(board(0.8, 3.1, 0.7, wood("#c98a4e"), paint("wood"), [0, 1.55, 0]), board(0.95, 0.1, 0.85, wood("#e0a468"), paint("wood"), [0, 3.1, 0]));
  inkAll(stand, { px: 2.4 });
  const glass = mesh(new THREE.LatheGeometry(V([[0, 0], [0.27, 0], [0.3, 0.05], [0.3, 0.72], [0.13, 1.0], [0.12, 1.28], [0.15, 1.29], [0.15, 1.36], [0.1, 1.36]]), 40), toon({ color: "#3f9a63", spec: 0.7 })), bottle = new THREE.Group().add(glass);
  bottle.add(mesh(new THREE.CylinderGeometry(0.303, 0.303, 0.34, 40, 1, true), toon({ color: "#fbf0d8", coat: "paper" }), [0, 0.4, 0]));
  inkAll(bottle, { px: 3, edges: false });
  g.add(pipe, put(stand, [-1.42, 0, -0.7]), put(bottle, [-1.42, 3.15, -0.6]), contact(-1.42, -0.7, 0.6, 0.01, 0.35));
  // the road and a paper town
  const road = plate("road", 16, 2.4, (x, W, H) => { x.fillStyle = "#6f7488"; x.fillRect(0, 0, W, H); x.fillStyle = "#f7f1e2"; x.fillRect(0, 0, W, 9); x.fillRect(0, H - 9, W, 9); for (let i = 0; i < 12; i++) x.fillRect(20 + i * 86, H / 2 - 5, 50, 10); });
  road.rotation.x = -PI / 2; road.position.set(10.4, 0.012, 2.2);
  const town = new THREE.Group(), q = rng(8);
  [3.4, 5.2, 6.9, 8.8, 10.6, 12.4, 14.2].forEach((x, i) => {
    const h = 1.6 + 1.6 * q(), W = 1.2 + 0.4 * q(), col = ["#f4a261", "#7fb7be", "#e9c46a", "#e07a5f", "#8fb573", "#9d8ec7", "#f2b5a7"][i];
    town.add(board(W, h, 1.1, toon({ color: col, coat: "paper" }), null, [x, h / 2, -2.4]), mesh(new THREE.ConeGeometry(W * 0.85, 0.7, 4), toon({ color: "#b5483a", coat: "paper", flat: true }), [x, h + 0.35, -2.4], [0, PI / 4, 0]));
    for (let k = 0; k < 4; k++) town.add(board(0.22, 0.3, 0.04, toon({ color: "#fff3c4", coat: "paper" }), null, [x + (k % 2 ? 0.27 : -0.27), 0.65 + 0.6 * Math.floor(k / 2), -1.84]));
  });
  for (const x of [4.3, 7.9, 11.5]) town.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 10), wood("#8a5a36"), [x, 0.35, -1.0]), mesh(new THREE.SphereGeometry(0.42, 18, 12), toon({ color: "#5fae5a", coat: "leaf" }), [x, 1.0, -1.0]));
  // the hospital across the end of the road, its door open
  const { x: hx, z: hz, w: dw, h: dh } = HOSPITAL, white = toon({ color: "#fbf8f1", coat: "paper", shade: "#c8cbdc" });
  town.add(board(0.5, 5.4, hz - dw / 2 + 3.6, white, null, [hx, 2.7, (hz - dw / 2 - 3.6) / 2]), board(0.5, 5.4, 5.4 - hz - dw / 2, white, null, [hx, 2.7, (5.4 + hz + dw / 2) / 2]), board(0.5, 5.4 - dh, dw, white, null, [hx, (5.4 + dh) / 2, hz]),
    board(0.7, 0.16, dw + 0.4, toon({ color: "#d8412f" }), null, [hx - 0.35, dh + 0.12, hz]), board(0.1, 0.34, 1.1, toon({ color: "#d8412f" }), null, [hx - 0.3, 4.45, hz]), board(0.1, 1.1, 0.34, toon({ color: "#d8412f" }), null, [hx - 0.3, 4.45, hz]));
  inkAll(town, { px: 2.2 });
  const sign = plate("rs", 2.6, 0.5, (x, W, H) => { x.fillStyle = "#2f6fc4"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.font = "900 130px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("RUMAH SAKIT", W / 2, H / 2 + 6); });
  g.add(road, town, put(sign, [hx - 0.27, 3.25, hz], -PI / 2));
  return g;
};

// ---------- 4 · England: the hearing room and the factory behind its door ----------
export const BELT = { y: 0.82, z: -0.6, step: 0.8, drill: 8.6 };
export const inggris = () => {
  const g = new THREE.Group(), wd = paint("wood"), carpet = toon({ color: "#3f7a5e", coat: "cloth" });
  g.add(room({ x: [-3.2, 3.2], z: [-3.2, 4.4], h: 3.3, wall: ["#e7cfa4", "#a98a80"], low: ["#9a5f3a", 1.25], floor: carpet, doors: [["right", 0.7, 1.5, 2.3]], plinth: "#6d3f26" }));
  g.add(room({ x: [3.44, 17], z: [-3.6, 5], h: 4.4, wall: ["#cfdde4", "#8f9ab4"], low: ["#5f8fb0", 1.2], floor: toon({ map: paint("concrete").map, color: "#e6e2dc", flat: true, relief: 0.3 }), doors: [["left", 0.7, 1.5, 2.3]], plinth: "#46576c" }));
  const jack = plate("jack", 1.9, 1.0, (x, W, H) => {
    x.fillStyle = "#1f3f8f"; x.fillRect(0, 0, W, H);
    const L = (a: number, b: number, c: number, d: number, w: number, s: string) => { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    L(0, 0, W, H, 110, "#fff"); L(W, 0, 0, H, 110, "#fff"); L(0, 0, W, H, 40, "#cf2b30"); L(W, 0, 0, H, 40, "#cf2b30");
    L(W / 2, 0, W / 2, H, 180, "#fff"); L(0, H / 2, W, H / 2, 180, "#fff"); L(W / 2, 0, W / 2, H, 108, "#cf2b30"); L(0, H / 2, W, H / 2, 108, "#cf2b30");
  });
  const rule = plate("rule", 1.75, 0.3, (x, W, H) => { x.fillStyle = "#fdf3da"; x.fillRect(0, 0, W, H); x.strokeStyle = "#8a5a36"; x.lineWidth = 14; x.strokeRect(12, 12, W - 24, H - 24); x.fillStyle = "#7a2a20"; x.font = "900 62px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TUTUP PULPEN HARUS AMAN", W / 2, H / 2 + 4); });
  g.add(put(jack, [0, 2.55, -3.18]), put(rule, [0, 0.27, -0.83]));
  const furn = new THREE.Group(), dark = wood("#7a4527"), mid = wood("#a5643a");
  furn.add(board(3.7, 0.07, 0.75, mid, wd, [0, 0.86, -1.25]), board(3.5, 0.82, 0.08, dark, wd, [0, 0.42, -0.9]), board(0.08, 0.82, 0.6, dark, wd, [-1.72, 0.42, -1.25]), board(0.08, 0.82, 0.6, dark, wd, [1.72, 0.42, -1.25]), board(2.1, 0.07, 0.05, mid, wd, [0, 3.09, -3.17]), board(2.1, 0.07, 0.05, mid, wd, [0, 2.01, -3.17]),
    mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.05, 28), dark, [-0.68, 0.92, -1.05]),
    ...[-1.3, 1.3].map((x) => board(0.3, 0.05, 0.38, toon({ color: "#fdf8ec", coat: "paper" }), null, [x, 0.92, -1.15], [0, x * 0.2, 0])));
  for (const x of [-2.6, 2.4]) { furn.add(board(0.75, 2.1, 0.35, dark, wd, [x, 1.05, -3.0])); for (let k = 0; k < 12; k++) furn.add(board(0.085, 0.38, 0.05, toon({ color: ["#a8322b", "#2f5f8f", "#c79a3a", "#3d7a58"][(k * 7) % 4], coat: "cloth" }), null, [x - 0.27 + 0.11 * (k % 6), 0.6 + 0.65 * Math.floor(k / 6) + 0.3, -2.81])); }
  inkAll(furn, { px: 2.4 });
  g.add(furn);
  // the belt, boxes for the whole world, pipes on the wall
  const fac = new THREE.Group(), iron = toon({ color: "#47506a", coat: "metal" });
  fac.add(board(11.6, 0.06, 0.62, toon({ color: "#39404f", coat: "cloth" }), null, [10.3, BELT.y - 0.03, BELT.z]), board(11.7, 0.14, 0.06, toon({ color: "#f0b429" }), null, [10.3, BELT.y - 0.1, BELT.z + 0.35]), board(11.7, 0.14, 0.06, toon({ color: "#f0b429" }), null, [10.3, BELT.y - 0.1, BELT.z - 0.35]));
  for (let x = 4.9; x < 16; x += 1.3) fac.add(board(0.09, BELT.y - 0.1, 0.5, iron, null, [x, (BELT.y - 0.1) / 2, BELT.z]));
  fac.add(board(0.75, 1.2, 0.95, toon({ color: "#f0b429", coat: "metal" }), null, [4.65, 1.2, BELT.z]), board(0.75, 1.2, 0.95, toon({ color: "#f0b429", coat: "metal" }), null, [16.1, 1.2, BELT.z]));
  for (const [y, c] of [[3.6, "#d8655c"], [3.95, "#4a86c5"]] as const) fac.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 13.4, 18), toon({ color: c, coat: "metal" }), [10.2, y, -3.35], [0, 0, PI / 2]));
  inkAll(fac, { px: 2.4 });
  g.add(fac);
  ([["PARIS", 10.0, 0, -2.7], ["TOKYO", 11.1, 0, -2.8], ["JAKARTA", 10.5, 0.75, -2.75], ["KAIRO", 12.3, 0, -2.7], ["LONDON", 11.7, 0.75, -2.75], ["NEW YORK", 13.5, 0, -2.8], ["RIO", 12.9, 0.75, -2.75]] as const).forEach(([t, x, y, z], i) => g.add(put(crate({ w: 1.0, h: 0.72, d: 0.7, text: t }), [x, y, z], 0.05 * Math.sin(i * 4))));
  for (const x of [5.4, 7.6]) g.add(put(windowOf(1.4, 1.3, skyMat()), [x, 2.45, -3.58]));
  return g;
};
