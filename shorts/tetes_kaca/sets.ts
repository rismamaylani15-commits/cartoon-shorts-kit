// Tetes kaca · THE SETS, closed on every side: the throne hall, the glass workshop, and the bottom of the bucket where the drop is as big as a house. Metres, y up.
import * as THREE from "three";
import { metal, toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { model } from "../../kit/toon/models";
import { paint, paintTex, rng, signTex, tone } from "../../kit/toon/tex";
import { board, bottle, bucket, contact, crate, furnace, mesh, oakBarrel, pool, ropeCoil, wood } from "../../kit/toon/props";
import { halo, shaft } from "../../kit/toon/fx";
import { put } from "../../kit/toon/player";
import { glass } from "./glass";
import { LINE, disc, patch, poly, type P2 } from "../../kit/drawn/pen";

const PI = Math.PI,
  G = () => new THREE.Group();
export const gold = () => metal("brass", { spec: 0.9, color: "#ffffff" });
const still = <T extends THREE.Object3D>(g: T) => {
  g.traverse((m) => (m.castShadow = false));
  return g;
};
const flatSign = (text: string | string[], w: number, h: number, o: { back?: string; ink?: string; face?: "stencil" | "roman" } = {}) => {
  const s = signTex(text, {
      w,
      h,
      back: o.back ?? "#e9d9b4",
      ink: o.ink ?? "#3a2018",
      face: o.face ?? "stencil",
      border: "#8a5a30",
      nails: "#6b4a2c",
    }),
    g = G().add(
      board(w + 0.05, h + 0.05, 0.05, wood("#9a6234"), paint("wood")),
      mesh(new THREE.PlaneGeometry(w, h), toon({ map: s.map }), [0, 0, 0.028]),
    );
  g.children[1].userData.noInk = true;
  g.children[1].castShadow = false;
  inkAll(g, { px: 2.4 });
  return g;
};

// ---------- the hall ----------
const HX = 3.7,
  HZ = 4.4,
  HH = 5.3;
/** stained glass: a gold goblet on blue, or a sun over red, in leaded pieces; it shines */
const stained = (kind: 0 | 1) =>
  paintTex(`stained${kind}`, 512, 1400, [1, 1], (x, r) => {
    const W = 512,
      H = 1400,
      cols = kind ? ["#f0b63a", "#f7d36a", "#e86a3a", "#d8413c", "#f39a3e"] : ["#5cc0e6", "#8adcf0", "#3f9ad8", "#a6e6ea", "#58c8c0"];
    const cell = 86;
    for (let j = -1; j < H / cell + 1; j++)
      for (let i = -1; i < W / cell + 1; i++) {
        const X = i * cell + (j % 2 ? cell / 2 : 0),
          Y = j * cell;
        x.fillStyle = tone(cols[Math.floor(r() * cols.length)], 0.12 * (r() - 0.4));
        x.beginPath();
        x.moveTo(X + cell / 2, Y - cell * 0.16);
        x.lineTo(X + cell, Y + cell / 2);
        x.lineTo(X + cell / 2, Y + cell * 1.16);
        x.lineTo(X, Y + cell / 2);
        x.closePath();
        x.fill();
        x.strokeStyle = "#3a2a38";
        x.lineWidth = 6;
        x.stroke();
      }
    x.save();
    x.translate(W / 2, 620);
    x.scale(230, 230);
    const lead = 0.035;
    patch(x, () => disc(x, 0, 0, 0.92), kind ? "#fbe3a0" : "#fdf3cf", lead);
    if (kind) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 2 * PI;
        patch(
          x,
          () =>
            poly(
              x,
              [
                [0.42, -0.12],
                [0.86, 0],
                [0.42, 0.12],
              ].map(([u, v]): P2 => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]),
            ),
          i % 2 ? "#ee7a2e" : "#f5a92e",
          lead,
        );
      }
      patch(x, () => disc(x, 0, 0, 0.4), "#f7c93c", lead);
    } else {
      patch(
        x,
        () =>
          poly(x, [
            [-0.45, -0.6],
            [0.45, -0.6],
            [0.32, -0.02],
            [0.08, 0.14],
            [0.08, 0.42],
            [0.34, 0.6],
            [-0.34, 0.6],
            [-0.08, 0.42],
            [-0.08, 0.14],
            [-0.32, -0.02],
          ]),
        "#f2b22e",
        lead,
      );
      patch(
        x,
        () =>
          poly(x, [
            [-0.38, -0.5],
            [-0.1, -0.5],
            [-0.08, 0.02],
            [-0.26, -0.08],
          ]),
        "#fbdc7a",
        lead * 0.7,
      );
    }
    x.restore();
  });
const bigWindow = (kind: 0 | 1) => {
  const g = G(),
    s = new THREE.Shape();
  s.moveTo(-0.62, 0.06);
  s.lineTo(0.62, 0.06);
  s.lineTo(0.62, 2.1);
  s.absarc(-0.58, 2.1, 1.2, 0, PI / 3, false);
  s.absarc(0.58, 2.1, 1.2, (2 * PI) / 3, PI, false);
  s.closePath();
  const geo = new THREE.ShapeGeometry(s, 20),
    P = geo.attributes.position,
    U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + 0.62) / 1.24, P.getY(i) / 3.2);
  const pane = mesh(geo, toon({ map: stained(kind).map, glow: 1, fog: 0 }), [0, 0, 0.005]);
  pane.castShadow = false;
  pane.userData.noInk = true;
  g.add(pane, model("arch_window", { px: 2.6, line: 1.8 }));
  return g;
};
/** a hanging cloth with the king's goblet, w m wide */
const banner = (color: string, w = 0.7, h = 1.9) => {
  const t = paintTex("banner" + color, 360, 980, [1, 1], (x) => {
    x.fillStyle = color;
    x.fillRect(0, 0, 360, 980);
    x.strokeStyle = "#f2c23c";
    x.lineWidth = 16;
    x.strokeRect(22, -20, 316, 1100);
    x.translate(180, 390);
    x.scale(150, 150);
    patch(
      x,
      () =>
        poly(x, [
          [-0.5, -0.7],
          [0.5, -0.7],
          [0.36, -0.05],
          [0.09, 0.12],
          [0.09, 0.45],
          [0.38, 0.64],
          [-0.38, 0.64],
          [-0.09, 0.45],
          [-0.09, 0.12],
          [-0.36, -0.05],
        ]),
      "#f2c23c",
      0.03,
    );
    patch(
      x,
      () =>
        poly(x, [
          [-0.42, -1.25],
          [-0.2, -0.98],
          [0, -1.32],
          [0.2, -0.98],
          [0.42, -1.25],
          [0.34, -0.84],
          [-0.34, -0.84],
        ]),
      "#f2c23c",
      0.03,
    );
  });
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, -h);
  s.lineTo(0, -h + 0.28);
  s.lineTo(-w / 2, -h);
  s.closePath();
  const geo = new THREE.ShapeGeometry(s),
    P = geo.attributes.position,
    U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, 1 + P.getY(i) / h);
  const g = G().add(
    mesh(geo, toon({ map: t.map, side: THREE.DoubleSide })),
    mesh(new THREE.CylinderGeometry(0.025, 0.025, w + 0.2, 12), gold(), [0, 0.01, 0.01], [0, 0, PI / 2]),
  );
  for (const k of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.045, 14, 10), gold(), [k * (w / 2 + 0.1), 0.01, 0.01]));
  inkAll(g, { px: 2.2, edges: false });
  const edge = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(s.getPoints().map((p) => new THREE.Vector3(p.x, p.y, 0.004))),
    new THREE.LineBasicMaterial({ color: LINE }),
  );
  g.add(edge);
  return g;
};
const tiles = () =>
  paintTex("hall_floor", 1024, 1024, [2.4, 2.4], (x, r) => {
    const n = 4,
      s = 1024 / n;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const c = (i + j) % 2 ? "#efdcb4" : "#c0764e";
        x.fillStyle = tone(c, 0.07 * (r() - 0.5));
        x.fillRect(i * s, j * s, s, s);
        x.globalAlpha = 0.1;
        x.fillStyle = r() > 0.5 ? "#fff6de" : "#7a4028";
        for (let k = 0; k < 3; k++) {
          x.beginPath();
          x.ellipse(i * s + r() * s, j * s + r() * s, 20 + 60 * r(), 12 + 30 * r(), r() * 3, 0, 7);
          x.fill();
        }
        x.globalAlpha = 1;
        x.strokeStyle = "#6d4030";
        x.lineWidth = 7;
        x.strokeRect(i * s, j * s, s, s);
        x.strokeStyle = "rgba(255,246,222,0.55)";
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(i * s + 9, (j + 1) * s - 10);
        x.lineTo(i * s + 9, j * s + 9);
        x.lineTo((i + 1) * s - 10, j * s + 9);
        x.stroke();
      }
  });

/** the throne hall: x ±3.7, z ±4.4, 5.3 m high. The anvil stands at 0,0; the throne at z −3.1 */
export const hall = () => {
  const g = G(),
    st = paint("flagstone"),
    fl = tiles(),
    ct = paint("cabin_floor"),
    stone = toon({ map: st.map, color: "#fff2dc", shade: "#a88c86", flat: true, relief: 0.6 }),
    trim = toon({ color: "#e2cdaa", coat: "earth", flat: true }),
    beamM = toon({ map: paint("beam").map, color: "#e0b088", flat: true });
  g.add(
    board(2 * HX + 0.4, 0.1, 2 * HZ + 0.4, toon({ map: fl.map, flat: true }), { ...fl, level: true }, [0, -0.05, 0]),
    board(2 * HX + 0.4, 0.1, 2 * HZ + 0.4, toon({ map: ct.map, color: "#b98a68", flat: true }), ct, [0, HH + 0.05, 0]),
    board(2 * HX, HH, 0.3, stone, st, [0, HH / 2, -HZ - 0.15]),
    board(2 * HX, HH, 0.3, stone, st, [0, HH / 2, HZ + 0.15]),
    board(0.3, HH, 2 * HZ + 0.6, stone, st, [-HX - 0.15, HH / 2, 0]),
    board(0.3, HH, 2 * HZ + 0.6, stone, st, [HX + 0.15, HH / 2, 0]),
  );
  for (const z of [-3.4, -1.7, 0, 1.7, 3.4]) g.add(board(2 * HX, 0.26, 0.24, beamM, paint("beam"), [0, HH - 0.13, z]));
  for (const x of [-1.5, 1.5]) g.add(board(0.2, 0.2, 2 * HZ, beamM, paint("beam"), [x, HH - 0.32, 0]));
  for (const [w, d, x, z] of [
    [2 * HX, 0.1, 0, -HZ + 0.05],
    [2 * HX, 0.1, 0, HZ - 0.05],
    [0.1, 2 * HZ, -HX + 0.05, 0],
    [0.1, 2 * HZ, HX - 0.05, 0],
  ] as const)
    g.add(board(w, 0.26, d, trim, null, [x, 0.13, z]), board(w * 1, 0.12, d + 0.04, trim, null, [x, 4.72, z]));
  inkAll(g, { px: 2 });
  still(g); // light comes in through the windows: the room itself throws no shadow
  // windows: two behind the throne, two on each side; coloured light on the floor
  for (const [x, z, ry, k] of [
    [-2.35, -HZ + 0.03, 0, 0],
    [2.35, -HZ + 0.03, 0, 0],
    [-HX + 0.03, -0.75, PI / 2, 1],
    [-HX + 0.03, 1.85, PI / 2, 0],
    [HX - 0.03, -0.75, -PI / 2, 1],
    [HX - 0.03, 1.85, -PI / 2, 0],
  ] as const)
    g.add(still(put(bigWindow(k), [x, 1.05, z], ry)));
  g.add(pool(-1.9, -0.5, 1.1, "#ffd98a", 0.4), pool(1.7, 1.4, 1.1, "#bfeaf2", 0.3));
  for (const z of [-2.1, 0.55, 3.2])
    for (const s of [-1, 1]) g.add(put(model("column", { px: 2.4, line: 1.4, angle: 60 }), [s * 3.2, 0, z]), contact(s * 3.2, z, 0.75));
  // the throne on two steps, a red wall cloth behind it, the carpet
  const red = toon({ color: "#c22b3a", coat: "cloth", flat: true }),
    edge = gold();
  const seat = G();
  for (const [w, d, y] of [
    [2.5, 1.9, 0.09],
    [1.9, 1.5, 0.27],
  ] as const)
    seat.add(board(w, 0.18, d, trim, null, [0, y, -3.35]), board(w * 0.5, 0.02, d + 0.02, red, null, [0, y + 0.1, -3.34]));
  seat.add(board(1.7, 3.1, 0.05, red, null, [0, 2.1, -HZ + 0.06]), board(1.95, 0.12, 0.12, edge, null, [0, 3.7, -HZ + 0.1]));
  for (const s of [-1, 1]) seat.add(board(0.06, 3.1, 0.06, edge, null, [s * 0.8, 2.1, -HZ + 0.07]));
  seat.add(board(1.25, 0.02, 6.2, red, null, [0, 0.012, 0.75]));
  for (const s of [-1, 1]) seat.add(board(0.07, 0.024, 6.2, toon({ color: "#eab53a", coat: "cloth", flat: true }), null, [s * 0.55, 0.013, 0.75]));
  inkAll(seat, { px: 2.2 });
  g.add(seat);
  const throne = put(model("throne", { px: 3, line: 1.4, angle: 45 }), [0, 0.36, -3.4]);
  g.add(throne);
  g.add(put(banner("#2f6fb0"), [-1.42, 4.5, -HZ + 0.08]), put(banner("#2f6fb0"), [1.42, 4.5, -HZ + 0.08]));
  for (const z of [-2.1, 0.55, 3.2])
    for (const s of [-1, 1]) g.add(put(banner(z === 0.55 ? "#c22b3a" : "#2f6fb0", 0.55, 1.5), [s * 2.85, 4.1, z], -s * (PI / 2)));
  // the great door behind the camera, and the door the king talks about
  const door = G();
  for (let i = 0; i < 8; i++)
    door.add(board(0.25, 2.7, 0.09, toon({ map: paint("crate").map, color: "#c9966a", flat: true }), paint("crate"), [-0.875 + 0.25 * i, 1.35, 0]));
  for (const y of [0.5, 1.35, 2.2]) door.add(board(2.05, 0.12, 0.13, metal("iron"), null, [0, y, 0]));
  inkAll(door, { px: 2.2 });
  g.add(put(door, [0, 0, HZ - 0.06], PI), put(flatSign("THRONE HALL", 1.5, 0.3), [0, 3.05, HZ - 0.06], PI));
  const jail = G().add(board(0.95, 1.75, 0.06, toon({ color: "#2b2430", flat: true, coat: false }), null, [0, 0.875, 0]));
  for (let i = 0; i < 6; i++) jail.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 10), metal("iron"), [-0.4 + 0.16 * i, 0.875, 0.06]));
  jail.add(board(1.1, 0.1, 0.14, trim, null, [0, 1.8, 0.03]), board(0.95, 0.06, 0.08, metal("iron"), null, [0, 0.95, 0.06]));
  inkAll(jail, { px: 2.2 });
  g.add(put(jail, [-HX + 0.06, 0, -3.62], PI / 2), put(flatSign("DUNGEON", 1.2, 0.32), [-HX + 0.06, 2.14, -3.62], PI / 2));
  // the contest: anvil, board, prize
  g.add(put(model("anvil", { px: 3.2, line: 1.8 }), [0, 0, 0]), contact(0, 0, 0.42));
  const easel = G().add(put(flatSign(["ROYAL CONTEST", "GLASS THAT", "NEVER BREAKS"], 0.95, 0.72, { face: "roman" }), [0, 1.12, 0]));
  for (const s of [-1, 1]) easel.add(board(0.05, 1.6, 0.05, wood("#8a5530"), paint("wood"), [s * 0.36, 0.78, -0.05], [0, 0, -s * 0.1]));
  easel.add(board(0.05, 1.5, 0.05, wood("#8a5530"), paint("wood"), [0, 0.72, -0.3], [0.35, 0, 0]));
  inkAll(easel, { px: 2.4 });
  g.add(put(easel, [2.0, 0, -1.7], -0.5), contact(2.0, -1.75, 0.45));
  const sack = put(model("gold_sack", { px: 3, line: 1.4, angle: 50 }), [1.2, 0, -1.45], -0.3);
  g.add(sack, contact(1.2, -1.45, 0.52), put(flatSign("PRIZE", 0.4, 0.17), [1.2, 0.3, -1.07], -0.1));
  g.userData.sack = sack;
  // chandeliers
  g.userData.flames = [];
  for (const z of [-1.7, 1.7]) {
    const c = put(model("chandelier", { px: 2.4, line: 1.4, mats: { flame: toon({ color: "#ffd35a", glow: 1 }) } }), [0, HH - 0.26, z], 0.2);
    still(c);
    for (let i = 0; i < 8; i++) {
      const h = halo("#ffb84a", 0.5, 0.5);
      h.position.set(0.8 * Math.cos((i * PI) / 4), -1.15, 0.8 * Math.sin((i * PI) / 4));
      c.add(h);
      (g.userData.flames as THREE.Object3D[]).push(h);
    }
    g.add(c);
    ((g.userData.lamps ??= []) as THREE.Object3D[]).push(c);
  }
  return g;
};

// ---------- the workshop ----------
const WX = 2.1,
  WZ0 = -1.9,
  WZ1 = 3.6,
  WH = 3.3;
/** bottles, bowls and vases in every colour, on a shelf w m wide */
const glassware = (w: number, seed: number, big = 1) => {
  const g = G(),
    r = rng(seed),
    C = ["#3fae9a", "#e2632f", "#f2b22e", "#4d86d8", "#c8443c", "#7fc25a", "#8a6ad0", "#46b6d6"];
  for (let x = -w / 2 + 0.1; x < w / 2 - 0.05; ) {
    const s = (0.75 + 0.5 * r()) * big,
      col = toon({ color: C[Math.floor(r() * C.length)], spec: 0.9, coat: false }),
      k = r();
    if (k < 0.4) g.add(put(bottle(0.3 * s, C[Math.floor(r() * C.length)]), [x, 0, 0], r() * 6));
    else {
      const p: P2[] =
        k < 0.7
          ? [
              [0, 0],
              [0.05, 0],
              [0.085, 0.05],
              [0.095, 0.11],
              [0.06, 0.18],
              [0.035, 0.22],
              [0.055, 0.27],
              [0.045, 0.27],
              [0.025, 0.22],
            ]
          : [
              [0, 0],
              [0.05, 0],
              [0.03, 0.02],
              [0.014, 0.05],
              [0.014, 0.09],
              [0.05, 0.12],
              [0.075, 0.18],
              [0.08, 0.24],
              [0.07, 0.24],
              [0.05, 0.15],
              [0, 0.12],
            ];
      const m = mesh(
        new THREE.LatheGeometry(
          p.map(([a, b]) => new THREE.Vector2(a * s, b * s)),
          22,
        ),
        col,
        [x, 0, 0],
      );
      const v = G().add(m);
      inkAll(v, { px: 2.4, line: 1.2, angle: 60 });
      g.add(v);
    }
    x += (0.15 + 0.07 * r()) * big;
  }
  return g;
};
/** the glass workshop: x ±2.1, z −1.9…3.6, 3.3 m high; the furnace in the back wall, the bucket of cold water at 0, 0.75 */
export const workshop = () => {
  const g = G(),
    bt = paint("brick"),
    pt = paint("plaster"),
    ft = paint("deck"),
    bm = toon({ map: paint("beam").map, color: "#d6a27c", flat: true }),
    pl = toon({ map: pt.map, color: "#ffd9a8", shade: "#b06a4c", flat: true, relief: 0.5 }),
    br = toon({ map: bt.map, color: "#f2ddcc", flat: true });
  const wallX = (s: number) => {
    const L = WZ1 - WZ0,
      cz = (WZ0 + WZ1) / 2;
    g.add(board(0.2, 1.0, L, br, bt, [s * (WX + 0.1), 0.5, cz]), board(0.2, WH - 1, L, pl, pt, [s * (WX + 0.1), 1 + (WH - 1) / 2, cz]));
    g.add(board(0.12, 0.14, L, bm, paint("beam"), [s * (WX - 0.02), 1.02, cz]));
    for (const z of [WZ0 + 0.1, 0.4, 2.2, WZ1 - 0.1]) g.add(board(0.12, WH, 0.17, bm, paint("beam"), [s * (WX - 0.02), WH / 2, z]));
  };
  wallX(-1);
  wallX(1);
  // back wall, open where the furnace stands
  for (const s of [-1, 1]) g.add(board(WX - 1.6, WH, 0.2, br, bt, [s * (WX + 1.6) * 0.5, WH / 2, WZ0 - 0.1]));
  g.add(board(2 * WX, WH, 0.2, br, bt, [0, WH / 2, WZ1 + 0.1]));
  g.add(
    board(2 * WX + 0.4, 0.1, WZ1 - WZ0 + 0.6, toon({ map: ft.map, color: "#e8cfae", flat: true }), ft, [0, -0.05, (WZ0 + WZ1) / 2]),
    board(2 * WX + 0.4, 0.1, WZ1 - WZ0 + 0.6, toon({ map: paint("cabin_floor").map, color: "#b98a68", flat: true }), paint("cabin_floor"), [
      0,
      WH + 0.05,
      (WZ0 + WZ1) / 2,
    ]),
  );
  for (const z of [-1.2, 0.4, 2.0, 3.4]) g.add(board(2 * WX, 0.22, 0.2, bm, paint("beam"), [0, WH - 0.11, z]));
  g.add(board(3.6, 0.9, 0.2, br, bt, [0, WH - 0.3, WZ0 - 0.1]));
  inkAll(g, { px: 2 });
  still(g);
  const f = put(furnace({ sign: "GLASS HOUSE" }), [0, 0, WZ0 - 1.55]);
  g.add(f, contact(0, WZ0 + 0.6, 1.9, 0.008, 0.3, 0.22));
  g.userData.furnace = f;
  (f.userData.balls as THREE.Object3D[]).forEach((q) => (q.visible = false)); // it melts glass here
  const mantel = G().add(board(2.5, 0.06, 0.3, wood("#a9713f"), paint("wood")), put(glassware(2.4, 12, 1.15), [0, 0.03, 0]));
  for (const k of [-1, 0, 1]) mantel.add(board(0.06, 0.2, 0.22, wood("#7a4a28"), paint("wood"), [k * 1.05, -0.12, -0.02]));
  inkAll(mantel, { px: 2.2 });
  g.add(put(mantel, [0, 2.24, WZ0 + 0.68]));
  // shelves of glass on both walls, a window with day behind it
  for (const [s, z, w, ys] of [
    [-1, -0.75, 1.7, [1.35, 1.85, 2.35]],
    [1, -0.75, 1.7, [1.35, 1.85, 2.35]],
    [-1, 1.3, 1.5, [1.55, 2.1]],
  ] as const)
    ys.forEach((y, i) => {
      const q = G().add(
        board(w, 0.045, 0.26, wood("#a9713f"), paint("wood")),
        put(glassware(w - 0.1, 30 + i * 7 + (s > 0 ? 3 : 0) + z * 10), [0, 0.022, 0.01]),
      );
      for (const k of [-1, 1]) q.add(board(0.04, 0.16, 0.2, wood("#7a4a28"), paint("wood"), [k * (w / 2 - 0.12), -0.1, -0.02]));
      inkAll(q, { px: 2.2 });
      g.add(put(q, [s * (WX - 0.17), y, z], -s * (PI / 2)));
    });
  const win = G(),
    pane = mesh(new THREE.PlaneGeometry(1.0, 1.1), toon({ color: "#c9ecfb", glow: 1, fog: 0 }), [0, 0, 0.01]);
  win.add(pane);
  for (const s of [-1, 1])
    win.add(
      board(0.09, 1.3, 0.12, wood("#8a5530"), paint("wood"), [s * 0.54, 0, 0.03]),
      board(1.17, 0.09, 0.12, wood("#8a5530"), paint("wood"), [0, s * 0.6, 0.03]),
    );
  win.add(
    board(0.05, 1.1, 0.07, wood("#8a5530"), paint("wood"), [0, 0, 0.03]),
    board(1.0, 0.05, 0.07, wood("#8a5530"), paint("wood"), [0, 0.1, 0.03]),
  );
  inkAll(win, { px: 2.2 });
  g.add(still(put(win, [WX - 0.02, 1.95, 1.3], -PI / 2)));
  // the bench with moulds and glass, on the right
  const bench = G();
  bench.add(board(0.7, 0.08, 1.7, wood("#b57a45"), paint("wood"), [0, 0.72, 0]));
  for (const [x, z] of [
    [-0.28, -0.75],
    [0.28, -0.75],
    [-0.28, 0.75],
    [0.28, 0.75],
  ])
    bench.add(board(0.09, 0.7, 0.09, wood("#8a5530"), paint("wood"), [x, 0.35, z]));
  bench.add(board(0.06, 0.08, 1.5, wood("#8a5530"), paint("wood"), [-0.28, 0.25, 0]));
  inkAll(bench, { px: 2.4 });
  bench.add(put(glassware(1.2, 77, 1.25), [0.1, 0.76, 0], PI / 2));
  g.add(put(bench, [1.68, 0, 1.6]), contact(1.68, 1.6, 0.5, 0.006, 0.36, 0.95));
  // the bucket and its sign, sand, wood, a barrel
  const b = bucket({ r: 0.34, water: false }); // the film pours its own clear water in
  g.add(put(b, [0, 0, 0.75]), contact(0, 0.75, 0.42), put(flatSign("COLD", 0.34, 0.13), [0, 0.24, 1.075]));
  g.userData.bucket = b;
  g.add(put(crate({ w: 0.62, h: 0.5, d: 0.5, text: "SAND" }), [-1.66, 0, 1.75], 0.4), contact(-1.66, 1.75, 0.5));
  g.add(put(oakBarrel({ h: 0.9, r: 0.32 }), [-1.7, 0, 0.75]), contact(-1.7, 0.75, 0.44));
  g.add(put(oakBarrel({ h: 0.9, r: 0.32 }), [1.72, 0, -0.55]), contact(1.72, -0.55, 0.44));
  g.add(put(ropeCoil(0.22), [1.72, 0.9, -0.55]));
  const logs = G(),
    bark = toon({ map: paint("bark").map, color: "#e6cdb8" }),
    cutM = toon({ color: "#e2b27a", coat: "wood" });
  for (const [x, y] of [
    [-0.22, 0.09],
    [0, 0.09],
    [0.22, 0.09],
    [-0.11, 0.26],
    [0.11, 0.26],
    [0, 0.43],
  ])
    logs.add(
      mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.7, 14), bark, [x, y, 0], [PI / 2, 0, 0]),
      mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.71, 14), cutM, [x, y, 0.002], [PI / 2, 0, 0]),
    );
  inkAll(logs, { px: 2.2 });
  g.add(put(logs, [-1.68, 0, -0.5], 0.1), contact(-1.68, -0.5, 0.5));
  g.add(pool(1.2, 1.2, 1.0, "#e6f6ff", 0.35), pool(0, -0.6, 1.4, "#ffb45a", 0.5));
  return g;
};

// ---------- under water: the bottom of the bucket ----------
/** measured from tools/props/glass_drop.sculta: half width of the drop at y (−1 the round end … 1 the tail) */
export const DROP_L = 0.12,
  DROP_GLSL = `float dr(float y){ float a = acos(clamp(-y, -1.0, 1.0)); a = 3.14159 - a; float s = max(0.0, sin(a * 0.5)); return 0.0035 / 0.12 + 0.629 * sin(a) * s * sqrt(s); }`;
export const deep = () => {
  const g = G(),
    R = 6.2,
    H = 13,
    n = 22;
  // staves all round, boards below, the bright water skin above
  const tones = ["#3f97bd", "#4aa6c8", "#3a8cb4", "#54b0cc"],
    w = 2 * R * Math.tan(PI / n);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI + 0.07;
    g.add(board(w - 0.05, H, 0.3, wood(tones[(i * 7) % 4]), paint("wood"), [Math.sin(a) * R, H / 2 - 0.2, Math.cos(a) * R], [0, a, 0], i * 0.37));
  }
  g.add(
    mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.12, H, 40, 1, true), toon({ color: "#17506e", side: THREE.DoubleSide, coat: false }), [
      0,
      H / 2 - 0.2,
      0,
    ]),
  );
  for (let i = 0; i < 12; i++)
    g.add(
      board(
        2 * R + 1,
        0.2,
        1.1,
        wood(["#7cc7d4", "#8ad2dc", "#70bccd"][(i * 5) % 3]),
        paint("wood"),
        [0, -0.1, -6.2 + 1.12 * i],
        [0, 0, 0],
        i * 0.61,
      ),
    );
  inkAll(g, { px: 2.2 });
  still(g);
  const top = mesh(new THREE.CircleGeometry(R + 0.3, 48), toon({ color: "#d9fbff", glow: 1, fog: 0.4 }), [0, H - 0.6, 0], [PI / 2, 0, 0]);
  top.castShadow = false;
  g.add(top);
  // pebbles of broken glass from the first two drops
  const r = rng(9),
    shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), toon({ color: "#ffffff", spec: 0.8, coat: false, flat: true }), 70),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  for (let i = 0; i < 70; i++) {
    const a = r() * 2 * PI,
      d = 1.5 + 3.8 * Math.sqrt(r()),
      s = 0.05 + 0.16 * r() * r();
    o.position.set(Math.sin(a) * d, s * 0.4, Math.cos(a) * d);
    o.rotation.set(r() * 6, r() * 6, r() * 6);
    o.scale.set(s, s * 0.7, s * 1.3);
    o.updateMatrix();
    shards.setMatrixAt(i, o.matrix);
    shards.setColorAt(i, c.set(["#c9f3f6", "#9fe0ea", "#e9fdff"][i % 3]));
  }
  inkAll(shards, { px: 2 });
  g.add(shards, pool(0, 0, 3.4, "#d8fbff", 0.35));
  // moving nets of light on the boards, beams from the surface, bubbles that rise
  const net = new THREE.Mesh(
    new THREE.CircleGeometry(R, 48).rotateX(-PI / 2).translate(0, 0.02, 0),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 } },
      vertexShader: "varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader:
        "varying vec2 p; uniform float uT; void main(){ vec2 q = p * 1.5; for (int i = 0; i < 3; i++) q += 0.55 * sin(q.yx * 1.6 + vec2(uT * 0.7, -uT * 0.6) + float(i)); float c = abs(sin(q.x) * sin(q.y)); float k = smoothstep(0.16, 0.02, c) * smoothstep(6.0, 2.0, length(p)); gl_FragColor = vec4(vec3(0.75, 1.0, 1.0) * k * 0.3, 1.0); }",
    }),
  );
  net.userData.noInk = true;
  g.add(net);
  for (const [x, z, l, a] of [
    [-2.6, -2.2, 0.8, 0.3],
    [-0.6, -3.4, 0.5, 0.24],
    [1.9, -2.6, -0.4, 0.3],
    [3.4, -1.2, -0.9, 0.22],
  ] as const)
    g.add(shaft([x, 12.2, z], [x + 0.9, 12.2, z], [l * 0.18, -1, 0.05], 12.4, { color: "#c9f8ff", strength: a }));
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), glass({ a: 0.12, color: "#eaffff", deep: "#9fe6f2", ink: "#2b7f9c" }), 60),
    B = Array.from({ length: 60 }, () => ({
      a: r() * 2 * PI,
      d: 1.2 + 4.2 * Math.sqrt(r()),
      s: 0.03 + 0.09 * r() * r(),
      p: r(),
      v: 0.7 + 0.8 * r(),
    }));
  bub.frustumCulled = false;
  bub.userData.noInk = true;
  bub.renderOrder = 4;
  g.add(bub);
  g.userData.play = (t: number) => {
    (net.material as THREE.ShaderMaterial).uniforms.uT.value = t;
    B.forEach((b, i) => {
      const y = (b.p * 12 + t * b.v) % 12;
      o.position.set(Math.sin(b.a) * b.d + 0.06 * Math.sin(y * 3 + i), y, Math.cos(b.a) * b.d);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(b.s);
      o.updateMatrix();
      bub.setMatrixAt(i, o.matrix);
    });
    bub.instanceMatrix.needsUpdate = true;
  };
  g.userData.play(0);
  return g;
};
