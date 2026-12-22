// Cell and field example · THE SETS: a prison cell that opens on a corridor through its bars, and a hilltop in farmland that runs to the haze on every side.
import * as THREE from "three";
import { toon } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, rng } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { board, contact, crate, mesh } from "../../kit/toon/props";
import { bars, basket, bigMirror, bunk, farmland, blooms, grass, slitWindow, telegraph, tripod } from "../../kit/toon/places";
import { put } from "../../kit/toon/player";

const PI = Math.PI;

/** the cell: x −1.9…2.6, z −2.2…2.8, 3 m high; beyond the bars (z 2.8) a corridor with its own wall */
export const cell = () => {
  const g = new THREE.Group(),
    bt = paint("block"),
    ft = paint("painted_floor"),
    white = toon({ map: bt.map, color: "#f2efee", shade: "#b9b6c6", flat: true, relief: 0.4 }),
    blue = toon({ map: bt.map, color: "#7ea3c8", shade: "#5a7da8", flat: true, relief: 0.4 }),
    dark = toon({ color: "#2f4c66", shade: "#22364f", flat: true }),
    H = 3.7,
    X0 = -1.9,
    X1 = 2.6,
    Z0 = -2.2,
    Z1 = 2.8,
    Z2 = 4.6,
    W = X1 - X0,
    cx = (X0 + X1) / 2;
  const wall = (w: number, x: number, z: number, side: boolean) => {
    // painted blue up to 1.2 m, a dark line, white above
    const d = 0.12;
    for (const [y0, y1, m] of [
      [0, 1.2, blue],
      [1.2, H, white],
    ] as const)
      g.add(side ? board(d, y1 - y0, w, m, bt, [x, (y0 + y1) / 2, z]) : board(w, y1 - y0, d, m, bt, [x, (y0 + y1) / 2, z]));
    g.add(side ? board(d + 0.02, 0.05, w, dark, null, [x, 1.2, z]) : board(w, 0.05, d + 0.02, dark, null, [x, 1.2, z]));
    g.add(side ? board(d + 0.03, 0.09, w, dark, null, [x, 0.045, z]) : board(w, 0.09, d + 0.03, dark, null, [x, 0.045, z]));
  };
  wall(W, cx, Z0 - 0.06, false);
  wall(Z2 - Z0, X0 - 0.06, (Z0 + Z2) / 2, true);
  wall(Z2 - Z0, X1 + 0.06, (Z0 + Z2) / 2, true);
  wall(W, cx, Z2 + 0.06, false);
  g.add(
    board(W + 0.2, 0.1, Z2 - Z0 + 0.2, toon({ map: ft.map, flat: true, relief: 0.3 }), ft, [cx, -0.05, (Z0 + Z2) / 2]),
    board(W + 0.2, 0.1, Z2 - Z0 + 0.2, toon({ color: "#dcd8da", shade: "#a9a6b8", flat: true }), null, [cx, H + 0.05, (Z0 + Z2) / 2]),
    board(W, 0.12, 0.14, dark, null, [cx, 2.55, Z1]),
    board(0.9, 0.06, 0.3, toon({ color: "#ffffff", glow: 1 }), null, [cx, H - 0.03, 3.7]),
  );
  const vent = new THREE.Group().add(board(0.52, 0.24, 0.03, dark, null));
  for (let i = 0; i < 5; i++)
    vent.add(board(0.46, 0.02, 0.03, toon({ color: "#8ea4bd", flat: true }), null, [0, -0.08 + 0.04 * i, 0.012]));
  g.add(put(vent, [-0.35, 2.85, Z0 + 0.02]));
  inkAll(g, { px: 1.8 });
  const win = slitWindow(0.24, 1.35);
  g.add(put(win, [0.62, 2.05, Z0 + 0.02]));
  g.traverse((m) => {
    m.castShadow = false;
  }); // light comes in through the window: the room itself throws no shadow
  g.add(put(bars(W, 2.5), [X0, 0, Z1]));
  // the bunk along the left wall, a reading lamp on its near post
  g.add(put(bunk({ L: 2, w: 0.82 }), [X0 + 0.47, 0, -0.85]), contact(X0 + 0.5, -0.85, 0.6, 0.006, 0.4, 1.15));
  const lamp = new THREE.Group(),
    black = toon({ color: "#2c3038" });
  lamp.add(
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0.22, 0.02),
          new THREE.Vector3(-0.12, 0.33, 0.06),
          new THREE.Vector3(-0.3, 0.3, 0.1),
        ]),
        20,
        0.012,
        8,
      ),
      black,
    ),
    mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.09, 14), black, [-0.33, 0.27, 0.1], [0, 0, 0.5]),
    mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 14), black, [0, 0, 0]),
  );
  inkAll(lamp, { px: 2.4, edges: false });
  g.add(put(lamp, [X0 + 0.88, 2.08, 0.15]));
  g.userData.window = win.userData.pane;
  return g;
};

/** the hilltop: a dirt path, a mirror taller than a man, tall grass and flowers all around */
export const field = () => {
  const g = new THREE.Group();
  g.add(skyDome(), farmland(3));
  for (const [x, y, z, w, s] of [
    [150, 262, -600, 190, 1],
    [-190, 300, -560, 210, 2],
    [-20, 380, -560, 150, 3],
    [430, 270, -330, 180, 4],
    [-480, 280, -180, 220, 5],
    [-200, 270, 520, 200, 6],
    [280, 300, 470, 180, 7],
  ] as const)
    g.add(cloud([x, y, z], w, s));
  // the path: a band of dirt with an uneven edge, pebbles on it
  const r = rng(5),
    st = paint("sand"),
    mid = (x: number) => 0.25 + 0.16 * Math.sin(x * 0.7) + 0.018 * x * x * (x < 0 ? 1 : -0.6),
    half = (x: number) => 0.92 + 0.14 * Math.sin(x * 1.9 + 1) + 0.06 * Math.sin(x * 5.3),
    pos: number[] = [],
    uv: number[] = [],
    id: number[] = [],
    N = 120;
  for (let i = 0; i <= N; i++) {
    const x = -9 + (18 * i) / N;
    for (const s of [-1, 1]) {
      const z = mid(x) + s * (half(x) + 0.05 * r());
      pos.push(x, 0.012, z);
      uv.push(x / 4, z / 4);
    }
    if (i < N) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const b = new THREE.BufferGeometry();
  b.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  b.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  b.setIndex(id);
  b.computeVertexNormals();
  const path = mesh(b, toon({ map: st.map, color: "#cbc696" }));
  path.castShadow = false;
  path.userData.noInk = true;
  g.add(path);
  const onPath = (x: number, z: number, m = 0) => Math.abs(x) < 9 && Math.abs(z - mid(x)) < half(x) + m,
    stones = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), toon({ color: "#ffffff", coat: "earth" }), 90),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  for (let i = 0; i < 90; i++) {
    const x = -5 + 10 * r(),
      z = mid(x) + (r() - 0.5) * 1.7 * half(x),
      s = 0.012 + 0.03 * r() * r();
    o.position.set(x, 0.012, z);
    o.rotation.set(0, r() * 3, 0);
    o.scale.set(s * 1.4, s * 0.45, s);
    o.updateMatrix();
    stones.setMatrixAt(i, o.matrix);
    const v = 0.72 + 0.2 * r();
    stones.setColorAt(i, c.setRGB(v, v * 0.88, v * 0.62));
  }
  stones.userData.noInk = true;
  stones.frustumCulled = false;
  g.add(stones);
  const spot = (q: () => number, d0: number, d1: number) => {
    for (;;) {
      const a = q() * 2 * PI,
        d = d0 + (d1 - d0) * q(),
        x = Math.cos(a) * d,
        z = 0.3 + Math.sin(a) * d;
      if (!onPath(x, z, 0.12)) return [x, z] as const;
    }
  };
  g.add(
    // like the reference: smooth green in front with single tufts, a thick tall edge behind the path, flowers in groups
    grass(330, 11, (_i, q) => {
      const [x, z] = spot(q, 0.8, 5);
      return { p: [x, 0, z], h: 0.26 + 0.26 * q() };
    }),
    grass(1500, 14, (_i, q) => {
      let [x, z] = spot(q, 1.4, 9);
      if (z > 0.3) [x, z] = [x * 1.6, 0.6 - z];
      return { p: [x, 0, onPath(x, z, 0.12) ? z - 2.4 : z], h: 0.26 + 0.3 * q() };
    }),
    grass(900, 12, (_i, q) => {
      const [x, z] = spot(q, 8, 15);
      return { p: [x, -0.05 - 0.02 * Math.max(0, Math.hypot(x, z) - 9) ** 1.6, z], h: 0.3 + 0.25 * q() };
    }),
    blooms({ r: 7, h: 0.36, flowers: 1.1, seed: 5, bare: (x, z) => onPath(x, z, 0.12) }),
  );
  const m = bigMirror({ text: "GRAND MIRROR" });
  g.add(put(m, [0.62, 0, -0.35], -0.22), contact(0.62, -0.2, 1.25, 0.02, 0.34, 0.42));
  g.userData.mirror = m;
  g.add(put(tripod(1.12), [-1.02, 0.01, 0.3], 0.5), contact(-1.02, 0.3, 0.42, 0.02, 0.26));
  g.add(put(crate({ w: 0.6, h: 0.5, d: 0.5 }), [-1.05, 0.01, 1.35], 0.3), contact(-1.05, 1.35, 0.5, 0.02));
  g.add(put(basket(), [1.0, 0.01, 1.05], -0.3), contact(1.0, 1.05, 0.4, 0.02));
  g.add(
    telegraph(
      [
        [7.5, -0.4, -3],
        [8.6, -1.6, -17],
        [10, -5.5, -34],
        [12, -10.5, -54],
        [15, -14.6, -78],
      ],
      6.5,
    ),
    telegraph(
      [
        [7.5, -0.4, -3],
        [6.4, -1.0, 12],
        [5, -4, 28],
        [2, -9.5, 48],
        [-4, -14, 72],
      ],
      6.5,
    ),
  );
  return g;
};
