// Cannonballs example · THE SETS: a pirate deck between sea stacks, the hold, and the shot furnace on the beach. Metres, y up; the deck runs along X (bow +X).
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { leaves, plant } from "../../kit/toon/plants";
import { paint } from "../../kit/toon/tex";
import { cloud, farRange, island, jungle, mist, palm, rockArch, seaStack, skyDome, toonSea } from "../../kit/toon/world";
import {
  ballPile,
  board,
  bottle,
  bucket,
  bulwark,
  chest,
  contact,
  crate,
  farShip,
  flag,
  furnace,
  mat,
  mesh,
  oakBarrel,
  pool,
  ropeCoil,
  sail,
  shipCannon,
  shrouds,
  spar,
  wood,
} from "../../kit/toon/props";

const PI = Math.PI;
export const DECK_Z = 2.7,
  SEA_Y = -2.6;
const put = <T extends THREE.Object3D>(o: T, p: V3, ry = 0) => {
  o.position.set(...p);
  o.rotation.y = ry;
  return o;
};

/** the bay: stacks, an arch, a waterfall, far mountains; stands on the −Z side of the ship */
export const bay = () => {
  const g = new THREE.Group(),
    y = SEA_Y - 0.3;
  g.add(skyDome(), toonSea(SEA_Y));
  g.add(farRange(-330, 420, 34, 5), farRange(-300, 300, 22, 9, "#98a7bf"));
  g.add(
    seaStack({ at: [-9, y, -104], H: 27, R: 3.7, seed: 4, ledges: 3 }),
    seaStack({ at: [11, y, -104], H: 34, R: 4, seed: 12, ledges: 4 }),
    rockArch([-9, y, -105], [11, y, -105], 27, 3, 3.4, 7),
    seaStack({ at: [25, y, -84], H: 36, R: 5, seed: 23, ledges: 5 }),
    seaStack({ at: [-22, y, -150], H: 18, R: 2.2, seed: 9, ledges: 2, crown: 0.5 }),
    seaStack({ at: [-37, y, -84], H: 25, R: 9, seed: 2, ledges: 3, fall: 1.1, top: 1.1 }),
    seaStack({ at: [-52, y, -66], H: 40, R: 12, seed: 17, ledges: 4, top: 1.15 }),
    seaStack({ at: [47, y, -100], H: 26, R: 6, seed: 6, ledges: 3, fall: 1.8 }),
    seaStack({ at: [62, y, -72], H: 44, R: 11, seed: 15, ledges: 4, top: 1.1 }),
    seaStack({ at: [84, y, -40], H: 30, R: 8, seed: 19, ledges: 3 }),
    seaStack({ at: [-84, y, -30], H: 34, R: 9, seed: 21, ledges: 3 }),
  );
  g.add(
    leaves(60, 77, (_i, r) => ({ p: [-44 + 12 * r(), y + 3 * r() * r(), -72 + 6 * r()], s: 0.7 + 1.1 * r(), k: 0.4 })),
    palm({ at: [-41, y + 1, -70], h: 9, seed: 2, lean: 0.2 }),
    palm({ at: [-37, y + 1, -68], h: 7, seed: 5, lean: -0.15 }),
    palm({ at: [50, y + 1, -66], h: 9, seed: 4, lean: -0.22 }),
  );
  for (const [x, z, w] of [
    [-40, -70, 60],
    [0, -98, 80],
    [40, -80, 70],
    [20, -140, 160],
    [-30, -110, 60],
    [70, -60, 60],
  ] as const)
    g.add(mist([x, y + 1.6, z], w, 10));
  for (const [x, yy, z, w, s] of [
    [-52, 78, -420, 62, 1],
    [38, 60, -430, 52, 2],
    [104, 96, -400, 70, 3],
    [-150, 62, -400, 90, 4],
    [0, 42, -440, 40, 5],
    [190, 60, -300, 80, 1],
    [-230, 90, -200, 90, 2],
    [10, 150, -380, 70, 4],
  ] as const)
    g.add(cloud([x, yy, z], w, s));
  g.add(
    seaStack({ at: [38, y, 128], H: 30, R: 7, seed: 31, ledges: 3 }),
    seaStack({ at: [52, y, 116], H: 19, R: 4.5, seed: 32, ledges: 2 }),
    seaStack({ at: [-46, y, 140], H: 34, R: 8, seed: 33, ledges: 3, fall: -1.4 }),
    seaStack({ at: [120, y, 40], H: 36, R: 9, seed: 34, ledges: 3 }),
    farRange(-330, 520, 26, 12),
  );
  {
    const back = farRange(-330, 420, 26, 15),
      b2 = new THREE.Group().add(back);
    b2.rotation.y = PI;
    g.add(b2);
  }
  // behind and around: a calmer horizon
  for (const [x, yy, z, w, s] of [
    [430, 40, 60, 150, 3],
    [420, 60, -70, 120, 5],
    [-430, 45, 60, 160, 2],
    [60, 70, 430, 170, 4],
    [-120, 50, 420, 150, 1],
  ] as const)
    g.add(cloud([x, yy, z], w, s));
  return g;
};

/** the whole ship: straight sides from the stern to x = 7, then the bow; quarterdeck and cabin aft, hull down to the water. It closes on every side.
 *  merchant: the same ship without guns, gun ports and black flag, her sails furled for a storm */
export const pirateDeck = (o: { merchant?: boolean } = {}) => {
  const g = new THREE.Group(),
    L = 15,
    x0 = -8,
    x1 = x0 + L,
    tip = 12.4,
    dt = paint("deck"),
    ports = o.merchant ? [] : [3.6, 6.4, 9.2, 12],
    red = paint("hull_red"),
    dark = paint("hull_dark"),
    deckM = toon({ map: dt.map, flat: true });
  g.add(board(L, 0.12, DECK_Z * 2, deckM, dt, [x0 + L / 2, -0.06, 0]));
  const far = bulwark({ L, ports });
  far.position.set(x0, 0, -DECK_Z);
  const near = bulwark({ L, ports });
  near.position.set(x1, 0, DECK_Z);
  near.rotation.y = PI;
  g.add(far, near);
  g.add(
    board(L, 0.05, 0.14, wood("#8a4a26"), paint("wood"), [x0 + L / 2, 0.025, -DECK_Z + 0.12]),
    board(L, 0.05, 0.14, wood("#8a4a26"), paint("wood"), [x0 + L / 2, 0.025, DECK_Z - 0.12]),
  );
  // bow: the deck narrows in three bends, the rail follows it
  const bow: [number, number][] = [
      [x1, DECK_Z],
      [x1 + 2.4, DECK_Z * 0.84],
      [x1 + 4.2, DECK_Z * 0.5],
      [tip, 0],
    ],
    sh = new THREE.Shape();
  [
    ...bow,
    ...[...bow]
      .reverse()
      .slice(1)
      .map(([x, z]) => [x, -z] as [number, number]),
  ].forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z)));
  const bg = new THREE.ShapeGeometry(sh).rotateX(PI / 2),
    uv = bg.attributes.uv,
    P = bg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) - x0) / dt.size[0], (P.getZ(i) + DECK_Z) / dt.size[1]);
  const bm = mesh(bg, toon({ map: dt.map, flat: true, side: THREE.DoubleSide }));
  bm.castShadow = false;
  g.add(bm);
  const rail = (ax: number, az: number, bx: number, bz: number) => {
    const l = Math.hypot(bx - ax, bz - az),
      b = bulwark({ L: l + 0.05 });
    b.position.set(ax, 0, az);
    b.rotation.y = -Math.atan2(bz - az, bx - ax);
    g.add(b);
  };
  for (let i = 0; i < 3; i++) {
    rail(bow[i][0], -bow[i][1], bow[i + 1][0], -bow[i + 1][1]);
    rail(bow[i + 1][0], bow[i + 1][1], bow[i][0], bow[i][1]);
  }
  g.add(spar(6, 0.14, [tip - 1.2, 0.9, 0], [0, 0, -PI / 2 + 0.3], 0.5));
  // hull: dark planks from the deck to below the water, all round
  const side = [[x0 - 4.4, DECK_Z * 0.92], [x0, DECK_Z], ...bow] as [number, number][],
    hm = toon({ map: dark.map, flat: true, side: THREE.DoubleSide }),
    rm = toon({ map: red.map, flat: true, side: THREE.DoubleSide }),
    strip = (ya: number, yb: number, k: number, m: THREE.Material, t: { size: [number, number] }) => {
      const ring = [
          ...side.map(([x, z]) => [x, -z]),
          ...[...side]
            .reverse()
            .slice(1)
            .map(([x, z]) => [x, z]),
          [side[0][0], -side[0][1]],
        ],
        p: number[] = [],
        u: number[] = [];
      let s = 0;
      for (let i = 0; i < ring.length - 1; i++) {
        const [ax, az] = ring[i],
          [bx, bz] = ring[i + 1],
          l = Math.hypot(bx - ax, bz - az);
        for (const [x, z, y, q] of [
          [ax, az, ya, 0],
          [bx, bz, ya, 1],
          [bx * 1, bz * k, yb, 1],
          [ax, az, ya, 0],
          [bx, bz * k, yb, 1],
          [ax, az * k, yb, 0],
        ] as number[][]) {
          p.push(x, y, z);
          u.push((s + q * l) / t.size[0], y / t.size[1]);
        }
        s += l;
      }
      const q = new THREE.BufferGeometry();
      q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      q.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2));
      q.computeVertexNormals();
      g.add(mesh(q, m));
    };
  strip(0, -0.75, 1.02, rm, red);
  strip(-0.75, SEA_Y - 0.8, 0.9, hm, dark);
  // stern: the cabin front with a door and two windows, stairs, and the quarterdeck on top of it
  const H = 1.85,
    wall = toon({ map: red.map, flat: true }),
    beam = mat.beam(),
    bt = paint("beam"),
    qx = x0 - 2.2;
  g.add(
    board(0.12, H, DECK_Z * 2, wall, red, [x0 + 0.06, H / 2, 0]),
    board(4.5, 0.1, DECK_Z * 2 + 0.1, deckM, dt, [qx, H + 0.02, 0]),
    board(0.2, 0.16, DECK_Z * 2 + 0.2, beam, bt, [x0 + 0.1, H + 0.02, 0]),
  );
  for (const s of [-1, 1]) g.add(board(4.4, H, 0.12, wall, red, [qx, H / 2, s * DECK_Z * 0.97]));
  g.add(board(0.12, H, DECK_Z * 1.86, wall, red, [x0 - 4.36, H / 2, 0]));
  g.add(board(0.08, 1.5, 0.84, wood("#7a4526"), paint("wood"), [x0 + 0.14, 0.76, 0]));
  for (const z of [-0.47, 0.47]) g.add(board(0.12, 1.6, 0.1, beam, bt, [x0 + 0.15, 0.8, z]));
  g.add(board(0.12, 0.1, 1.04, beam, bt, [x0 + 0.15, 1.62, 0]), mesh(new THREE.SphereGeometry(0.035, 12, 8), mat.gold(), [x0 + 0.21, 0.76, 0.3]));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(0.04, 0.46, 0.62), toon({ color: "#ffd98a", glow: 0.9 }), [x0 + 0.13, 1.08, s * 1.25]));
    for (const y of [0.83, 1.08, 1.33]) g.add(board(0.07, 0.05, 0.72, beam, bt, [x0 + 0.15, y, s * 1.25]));
    for (const z of [-0.34, 0, 0.34]) g.add(board(0.07, 0.55, 0.05, beam, bt, [x0 + 0.15, 1.08, s * 1.25 + z]));
    for (const z of [-0.33, 0.33]) g.add(board(2.1, 0.16, 0.05, beam, bt, [x0 + 0.78, 0.86, s * 2.25 + z], [0, 0, -0.94]));
    for (let i = 0; i < 6; i++) g.add(board(0.26, 0.05, 0.62, deckM, dt, [x0 + 0.2 + (5 - i) * 0.22, 0.3 + i * 0.3, s * 2.25]));
  }
  const top = (ax: number, az: number, bx: number, bz: number) => {
    const l = Math.hypot(bx - ax, bz - az),
      b = bulwark({ L: l, h: 0.8 });
    b.position.set(ax, H + 0.05, az);
    b.rotation.y = -Math.atan2(bz - az, bx - ax);
    g.add(b);
  };
  top(x0 - 4.4, -DECK_Z, x0, -DECK_Z);
  top(x0, DECK_Z, x0 - 4.4, DECK_Z);
  top(x0 - 4.4, DECK_Z, x0 - 4.4, -DECK_Z);
  for (let z = -1.7; z <= 1.71; z += 0.34) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 10), beam, [x0 + 0.06, H + 0.38, z]));
  g.add(board(0.12, 0.08, 3.7, beam, bt, [x0 + 0.06, H + 0.71, 0]));
  inkAll(g, { px: 2.2 });
  const guns = (o.merchant ? [] : [-4.4, 1.2]).map((x) => {
    const c = shipCannon();
    c.position.set(x, 0, -1.72);
    c.rotation.y = PI / 2;
    g.add(c, contact(x, -1.55, 0.85, 0.007, 0.3, 0.95));
    return c;
  });
  const others = (o.merchant ? [] : [
    [-1.6, 1.72],
    [4, 1.72],
  ]).map(([x, z]) => {
    const c = shipCannon();
    c.position.set(x, 0, z);
    c.rotation.y = -PI / 2;
    g.add(c, contact(x, z - 0.15, 0.85, 0.007, 0.3, 0.95));
    return c;
  });
  void others;
  const barrels: [number, number, number, number, string?, boolean?][] = [
    [2.55, -1.95, 0.95, 0, o.merchant ? undefined : "LANGRAGE", !o.merchant],
    [3.35, -2.15, 0.95, 1],
    [4.12, -2.02, 0.95, 2],
    [3.7, -2.1, 0.92, 3],
  ];
  barrels.forEach(([x, z, h, s, plate, open], i) => {
    const b = oakBarrel({ h, seed: plate ? 0 : s, plate, open });
    b.position.set(x, i === 3 ? 0.95 : 0, z);
    g.add(b);
    if (i < 3) g.add(contact(x + 0.08, z + 0.1, 0.52, 0.007, 0.34, 0.46));
  });
  g.add(spar(15, 0.17, [-2.4, 0, -0.1]), contact(-2.4, 0, 0.4));
  g.add(spar(15, 0.17, [6.2, 0, -0.1]));
  g.add(
    put(shrouds({ from: [0, 0, 0], to: [-0.4, 9, 2], w: 1.3, n: 6 }), [-2.6, 1.04, -DECK_Z]),
    put(shrouds({ from: [0, 0, 0], to: [-0.6, 9, 2], w: 1.6, n: 6 }), [6.0, 1.04, -DECK_Z]),
  );
  const s1 = sail(
    [
      [-3.6, 0],
      [3.4, 0],
      [3.0, 5],
      [-3.2, 5],
    ],
    { belly: 0.9 },
  );
  s1.position.set(-2.2, 4.8, 0); // high enough that its lower corner never hangs into the frame
  s1.rotation.y = PI / 2 - 0.5;
  const s2 = sail(
    [
      [0, 0],
      [4.4, 3.2],
      [4.4, 6.5],
      [-1.5, 6],
    ],
    { belly: 0.3 },
  );
  s2.position.set(2.2, 3.1, -0.9);
  s2.rotation.y = 0.35;
  if (o.merchant) for (const [x, y] of [[-2.4, 5.6], [6.2, 5.6], [-2.4, 9]] as const) {
    const w = new THREE.Group().add(spar(7, 0.1, [0, 0, -3.5], [PI / 2, 0, 0], 0.8), mesh(new THREE.CapsuleGeometry(0.2, 5.6, 6, 14).rotateX(PI / 2), toon({ color: "#e9dcc6" }), [0, -0.14, 0]));
    inkAll(w, { px: 2.2, edges: false });
    g.add(put(w, [x, y, -0.1], 0.12));
  }
  else g.add(s1, s2);
  g.add(put(ropeCoil(0.34), [0.3, 0, 1.6]), contact(0.3, 1.6, 0.5));
  g.add(put(bucket(), [-3.3, 0, -1.7]), contact(-3.3, -1.7, 0.33));
  if (!o.merchant) g.add(put(ballPile(4, 0.085), [-5.9, 0, -2.2]), contact(-5.9, -2.15, 0.5), put(flag("pirate", 1.3, 3.4), [-12.2, 1.9, 0]));
  return Object.assign(g, { guns });
};

/** the hold: plank walls, low beams, a window, barrels, a chest */
export const hold = () => {
  const g = new THREE.Group(),
    ft = paint("cabin_floor"),
    wt = paint("cabin_wall"),
    bt = paint("beam"),
    L = 11,
    W = 6.4,
    H = 2.45,
    wall = toon({ map: wt.map, flat: true }),
    beam = mat.beam(),
    sky = toon({ color: "#8cc7ea", glow: 1 });
  g.add(
    board(L, 0.1, W, toon({ map: ft.map, flat: true }), ft, [0, -0.05, 0]),
    board(L, 0.1, W, toon({ map: wt.map, shade: "#a89c98", flat: true }), wt, [0, H + 0.05, 0]),
  );
  const win = [-2.6, 1.0, 3.6],
    y0 = 1.05,
    y1 = 1.62,
    ww = 0.5;
  g.add(board(L, y0, 0.12, wall, wt, [0, y0 / 2, -W / 2]), board(L, H - y1, 0.12, wall, wt, [0, (H + y1) / 2, -W / 2]));
  let x = -L / 2;
  for (const w of [...win, L / 2 + ww / 2]) {
    const b = w - ww / 2;
    g.add(board(b - x, y1 - y0, 0.12, wall, wt, [(x + b) / 2, (y0 + y1) / 2, -W / 2]));
    x = w + ww / 2;
  }
  for (const w of win) {
    g.add(mesh(new THREE.PlaneGeometry(ww, y1 - y0), sky, [w, (y0 + y1) / 2, -W / 2 - 0.05]));
    for (const s of [-1, 1])
      g.add(
        board(0.07, y1 - y0 + 0.14, 0.18, beam, bt, [w + s * (ww / 2 + 0.03), (y0 + y1) / 2, -W / 2 + 0.02]),
        board(ww + 0.2, 0.07, 0.18, beam, bt, [w, s > 0 ? y1 + 0.035 : y0 - 0.035, -W / 2 + 0.02]),
      );
  }
  for (const s of [-1, 1]) g.add(board(0.12, H, W, wall, wt, [(s * L) / 2, H / 2, 0]));
  g.add(board(L, H, 0.12, wall, wt, [0, H / 2, W / 2]));
  for (let i = 0; i < 8; i++) g.add(board(0.24, 0.26, W, beam, bt, [-L / 2 + 0.7 + i * 1.4, H - 0.13, 0], [0, 0, 0], i * 0.31));
  g.add(board(L, 0.2, 0.26, beam, bt, [0, H - 0.34, -0.9]));
  inkAll(g, { px: 2.2 });
  g.traverse((m) => {
    m.castShadow = false;
  }); // the light of the hold comes from everywhere: no shadow of the deck above
  const add = (o: THREE.Object3D, p: V3, r: number, ry = 0) => {
    put(o, p, ry);
    g.add(o, contact(p[0] + 0.06, p[2] + 0.08, r));
    return o;
  };
  add(oakBarrel({ h: 1.0, open: true }), [-0.72, 0, 0.5], 0.56);
  add(oakBarrel({ h: 0.74, open: true, seed: 2 }), [0.62, 0, -0.25], 0.42);
  g.add(pool(0.25, 1.35, 1.5));
  add(chest({ w: 0.86 }), [1.35, 0, -1.35], 0.62, -0.35);
  g.add(put(bottle(0.34), [0.9, 0.62, -1.42]));
  add(crate({ w: 0.8, h: 0.55, text: "RUM" }), [-3.1, 0, -2.4], 0.6, 0.2);
  add(oakBarrel({ h: 0.9, seed: 1 }), [3.2, 0, -2.4], 0.5);
  for (const [x, z, h, sd] of [
    [-4.7, -2.5, 0.95, 3],
    [-4.0, 2.4, 0.95, 4],
    [-4.85, 1.5, 0.95, 5],
    [4.75, 1.7, 0.95, 6],
    [4.6, -0.2, 0.8, 7],
    [4.1, 2.55, 0.95, 8],
  ] as const)
    add(oakBarrel({ h, seed: sd }), [x, 0, z], 0.5);
  add(crate({ w: 0.9, h: 0.6, text: "SALT" }), [-4.75, 0, -0.9], 0.6, PI / 2 + 0.1);
  add(ropeCoil(0.32), [2.9, 0, 2.5], 0.45);
  add(crate({ w: 0.8, h: 0.55 }), [0.3, 0, 2.75], 0.6, 0.05);
  return g;
};

/** the beach battery: furnace, flagstones, palms, jungle hill, the sea behind */
export const battery = () => {
  const g = new THREE.Group(),
    st = paint("sand"),
    fl = paint("flagstone");
  g.add(skyDome(), toonSea(-0.7));
  const land = island({
    shore: (a) => 26 + 3 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 5) - 2 * Math.exp(-((a - 5.35) ** 2) / 0.25),
    sea: -0.7,
    tex: st.map,
  });
  land.position.set(-6, -0.02, 6);
  g.add(land);
  const stones = board(8, 0.1, 5.5, toon({ map: fl.map, flat: true }), fl, [0.3, -0.045, 3.6]);
  g.add(stones);
  const f = furnace({ sign: "HOT SHOT" });
  f.position.set(0, 0, -1);
  g.add(f, contact(0, 1.15, 1.9, 0.008, 0.3, 0.22));
  g.userData.furnace = f;
  g.add(put(ballPile(5, 0.1), [-2.35, 0, 1.55]), contact(-2.35, 1.55, 0.72));
  g.add(put(bucket({ r: 0.24 }), [2.15, 0, 1.55]), contact(2.15, 1.55, 0.34));
  const c = shipCannon();
  g.add(put(c, [4.2, 0, -0.6], -0.5), contact(4.2, -0.6, 1.1));
  g.userData.gun = c;
  g.add(
    jungle({ at: [-22, -3, -52], w: 74, h: 26, d: 34, n: 1500 }),
    jungle({ at: [-34, -1, 14], w: 30, h: 9, d: 24, n: 320, seed: 8, turn: PI / 2 }),
    jungle({ at: [-4, -1, 35], w: 44, h: 8, d: 20, n: 320, seed: 9, turn: PI }),
    farRange(-330, 420, 34, 5),
  );
  for (const [x, z, h, l] of [
    [-7, -8, 5, 0.1],
    [-4, -10, 5.6, -0.12],
    [3.5, -9, 5.2, 0.14],
    [6.2, -7.5, 4.6, 0.1],
    [9.5, -5, 4.8, -0.16],
  ] as const) {
    g.add(palm({ at: [x, 0, z], h, lean: l, seed: Math.round(h * 10) }), contact(x, z, 0.8));
  }
  for (const [kind, x, z, h] of [
    ["banana", -5.6, -4.4, 3.2],
    ["monstera", -4.2, -3.2, 1.3],
    ["fern", -3.4, -2.4, 0.8],
    ["hazel", -7.4, -3.4, 1.7],
    ["banana", 6.4, -5.4, 3],
    ["monstera", 7.4, -2.4, 1.4],
    ["fern", 3.2, -2.8, 0.8],
    ["hazel", 8.8, -3.4, 1.6],
    ["mango", 8.4, -9.6, 7],
    ["fig", -12, -13, 9],
    ["fern", 10.4, 0.6, 0.9],
    ["hawthorn", 11.6, 1.6, 1.7],
  ] as const)
    g.add(plant(kind, { at: [x, 0, z], h, k: 0.55, seed: Math.round(x * 7 + 100) }), contact(x, z, 0.3 * h));
  for (const [x, y, z, w, sd] of [
    [60, 110, -380, 70, 1],
    [-120, 130, -380, 90, 2],
    [160, 60, -300, 80, 3],
    [20, 150, -420, 60, 4],
  ] as const)
    g.add(cloud([x, y, z], w, sd));
  return g;
};
export { farShip };
