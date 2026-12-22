// Batu rel · THE WORLD: one railway line through green country, closed on every side, and the things that stand along it.
import * as THREE from "three";
import { metal, toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, signTex } from "../../kit/toon/tex";
import { cloud, skyDome } from "../../kit/toon/world";
import { flowers, grass, telegraph } from "../../kit/toon/places";
import { plants, type PlantName } from "../../kit/toon/plants";
import { board, contact, mesh } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { CORR, RUNS, T, X, ease, hash, latAt, machineX, rainAt, sinkAt, strainAt, sunY } from "./layout";
import { RAIL_TOP, buildTrack } from "./track";
import { buildCut, facePlane } from "./cutaway";

export const DECK = 0.55; // height of the platforms


/** the hills: flat beside the track, then round and green, high at both ends of the line */
const hill = (x: number, z: number) => {
  const d = Math.max(0, Math.abs(z) - 16), e = Math.max(0, x - 420, -160 - x),
    n = 0.5 + 0.5 * Math.sin(x * 0.043 + Math.sin(z * 0.031) * 2 + (z > 0 ? 1.7 : 0)), m = 0.5 + 0.5 * Math.sin(x * 0.017 + z * 0.05);
  return -0.015 + Math.min(1, d / 45) ** 1.6 * (5 + 15 * n + 9 * m) + Math.min(1, e / 90) ** 1.5 * (17 + 7 * Math.sin(z * 0.045 + 1));
};
const land = () => {
  const g = new THREE.Group(), tex = paint("lawn"), far = paint("fields"),
    near = toon({ map: tex.map, color: "#a4cc8c", relief: 0.4 }), wide = toon({ map: far.map, color: "#d6efc0" });
  for (const [z0, z1, nz, m, size] of [[CORR, 16, 2, near, tex.size], [-16, -CORR, 2, near, tex.size], [16, 260, 34, wide, far.size], [-260, -16, 34, wide, far.size], [-CORR, CORR, 2, near, tex.size]] as const) {
    for (const [x0, x1] of z0 === -CORR ? [[-260, -160], [420, 640]] : [[-260, 640]]) {
      const nx = Math.round((x1 - x0) / 9), geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), P = geo.attributes.position, U = geo.attributes.uv;
      for (let i = 0; i < P.count; i++) { P.setY(i, hill(P.getX(i), P.getZ(i))); U.setXY(i, P.getX(i) / size[0], P.getZ(i) / size[1]); }
      geo.computeVertexNormals();
      const me = mesh(geo, m);
      me.castShadow = false;
      me.userData.noInk = true;
      g.add(me);
    }
  }
  return g;
};
const free = (x: number, z: number) => !(z > 0 && z < 11 && x > 58 && x < 80) && !(z < 0 && z > -8 && ((x > -11 && x < 9) || (x > 105 && x < 127)));

const station = (x0: number) => {
  const g = new THREE.Group(), stone = paint("block"), flag = paint("flagstone"), wall = paint("plaster"), wood = paint("cabin_wall"),
    ink = (o: THREE.Object3D, px = 2.4) => (inkAll(o, { px }), o);
  g.add(ink(board(18, DECK, 3.4, toon({ map: stone.map, color: "#e9dfe0", flat: true, relief: 0.6 }), stone, [0, DECK / 2 - 0.02, -3.45])));
  g.add(ink(board(18.1, 0.08, 3.5, toon({ map: flag.map, color: "#f4e9dc", relief: 0.6 }), flag, [0, DECK - 0.04, -3.45])));
  const line = board(18, 0.012, 0.16, toon({ color: "#ffd23a" }), null, [0, DECK + 0.004, -1.98]);
  line.userData.noInk = true;
  g.add(line);
  // the little station house
  g.add(ink(board(8, 2.7, 2.2, toon({ map: wall.map, color: "#fff0d6", flat: true }), wall, [-1.2, DECK + 1.35, -6.2])), ink(board(8.05, 0.7, 2.25, toon({ map: wood.map, color: "#3f8f8a", flat: true }), wood, [-1.2, DECK + 0.35, -6.2])));
  const roof = new THREE.Shape([[-1.65, 0], [1.65, 0], [0, 1.15]].map((p) => new THREE.Vector2(...(p as [number, number]))));
  g.add(ink(mesh(new THREE.ExtrudeGeometry(roof, { depth: 8.8, bevelEnabled: false }), toon({ color: "#d4553a", flat: true }), [-5.6, DECK + 2.65, -6.2], [0, Math.PI / 2, 0])));
  for (const x of [-4, -1.6, 0.8]) {
    const door = x === -1.6;
    g.add(ink(board(0.95, door ? 1.9 : 1.0, 0.08, toon({ color: "#fff8ec" }), null, [x, DECK + (door ? 0.95 : 1.45), -5.08])), ink(board(0.75, door ? 1.75 : 0.8, 0.1, toon({ color: door ? "#7d4a30" : "#8fd0ee", glow: door ? 0 : 0.25 }), null, [x, DECK + (door ? 0.9 : 1.45), -5.07])));
  }
  // the canopy posts, a lamp, the name of the place
  for (const x of [-7.4, 5.6]) g.add(ink(mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 14), metal("iron"), [x, DECK + 1.3, -4.7])), ink(mesh(new THREE.SphereGeometry(0.17, 18, 14), toon({ color: "#fff2c4", glow: 0.5 }), [x, DECK + 2.7, -4.7])));
  const s = signTex("KERIKIL", { w: 2, h: 0.46, back: "#1f5f8f", ink: "#fff6e2", face: "roman", border: "#fff6e2" });
  for (const y of [0]) {
    const b = board(2, 0.46, 0.05, toon({ color: "#1f5f8f" }), null, [3.6, DECK + 1.75 + y, -4.6]), f = mesh(new THREE.PlaneGeometry(2, 0.46), toon({ map: s.map }), [3.6, DECK + 1.75, -4.57]);
    f.userData.noInk = true;
    g.add(ink(b), f, ...[2.75, 4.45].map((x) => ink(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.75, 10), metal("iron"), [x, DECK + 0.87, -4.62]))));
  }
  const bench = model("platform_bench", { px: 2.6 });
  bench.position.set(1.3, DECK, -3.55);
  g.add(bench, contact(1.3, -3.55, 1.0, DECK + 0.01, 0.3, 0.4));
  g.position.x = x0;
  g.userData.bench = bench;
  return g;
};

const thermometer = () => {
  const g = new THREE.Group(), W = 0.95, H = 2.7,
    face = paintTex("thermo", 512, 1456, [1, 1], (x) => {
      x.fillStyle = "#fff6e4"; x.fillRect(0, 0, 512, 1456);
      x.strokeStyle = x.fillStyle = "#33222c";
      x.font = "900 96px ToonCaption, sans-serif"; x.textBaseline = "middle";
      for (let i = 0; i <= 20; i++) { const y = 1080 - i * 45, big = i % 5 === 0; x.lineWidth = big ? 14 : 7; x.beginPath(); x.moveTo(300, y); x.lineTo(big ? 372 : 340, y); x.stroke(); if (big && i) x.fillText(String(20 + (i / 5) * 10), 386, y); }
      x.fillText("°C", 370, 90);
    }),
    red = toon({ color: "#ff3b22", glow: 0.45, spec: 0.6 }), dark = toon({ color: "#8a4a30" });
  const back = board(W + 0.14, H + 0.14, 0.1, dark, null, [0, H / 2 + 0.35, -0.06]), plate = mesh(new THREE.PlaneGeometry(W, H), toon({ map: face.map }), [0, H / 2 + 0.35, 0]),
    glass = mesh(new THREE.CapsuleGeometry(0.075, 1.95, 8, 20), toon({ color: "#e6f4fb", spec: 0.8 }), [-0.12, 1.75, 0.03]), bulb = mesh(new THREE.SphereGeometry(0.2, 26, 20), red, [-0.12, 0.72, 0.06]),
    col = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 18).translate(0, 0.5, 0), red, [-0.12, 0.72, 0.1]);
  glass.scale.z = 0.5;
  plate.userData.noInk = true;
  for (const o of [back, glass, bulb, col]) inkAll(o, { px: 3, edges: false });
  g.add(back, plate, glass, bulb, col, ...[-0.4, 0.4].map((x) => { const p = board(0.09, 0.5, 0.09, dark, null, [x, 0.2, -0.06]); inkAll(p, { px: 2.6 }); return p; }));
  const y = (deg: number) => 0.35 + H * (1 - (1080 - (deg - 20) * 22.5) / 1456); // where the plate says so
  return { g, set: (deg: number) => { col.scale.y = y(deg) - 0.72; } };
};
/** a ruler for giants, and the free end of a rail that creeps along it. 5 cm of the world = 1 cm on the ruler */
export const RULE = { x: 66.55, k: 0.05, z: 1.62 };
const ruler = () => {
  const g = new THREE.Group(), W = 2.3, H = 0.62,
    tex = paintTex("ruler", 1840, 496, [1, 1], (x) => {
      x.fillStyle = "#ffd766"; x.fillRect(0, 0, 1840, 496);
      x.strokeStyle = x.fillStyle = "#3a2430"; x.textAlign = "center";
      const X0 = (c: number) => 120 + c * 40;
      for (let c = 0; c <= 40; c++) { const big = c % 10 === 0; x.lineWidth = big ? 11 : 6; x.beginPath(); x.moveTo(X0(c), 496); x.lineTo(X0(c), 496 - (big ? 175 : c % 5 ? 85 : 125)); x.stroke(); if (big) { x.font = "900 120px ToonCaption, sans-serif"; if (c !== 40) x.fillText(String(c), X0(c), 270); } }
      x.font = "900 76px ToonCaption, sans-serif"; x.textAlign = "left"; x.fillText("cm", 26, 90);
    }),
    b = board(W, H, 0.09, toon({ color: "#c98f2e" }), null, [0, 0.62, -0.05]), f = mesh(new THREE.PlaneGeometry(W, H), toon({ map: tex.map }), [0, 0.62, 0]);
  f.userData.noInk = true;
  inkAll(b, { px: 3 });
  g.add(b, f, ...[-0.95, 0.95].map((x) => { const p = board(0.08, 0.5, 0.08, toon({ color: "#8a4a30" }), null, [x, 0.12, -0.07]); inkAll(p, { px: 2.4 }); return p; }));
  g.position.set(RULE.x + 20 * RULE.k, 0, RULE.z);
  // the rail that grows, on two blocks; its end carries the flag with the answer
  const rail = new THREE.Group(), steel = metal("steel", { spec: 0.5 }), L = 9;
  for (const [h, w, y] of [[0.04, 0.2, 0], [0.13, 0.05, 0.05], [0.07, 0.12, 0.15]]) rail.add(board(L, h, w, steel, null, [-L / 2, y, 0]));
  inkAll(rail, { px: 3 });
  const sg = signTex("36 cm", { w: 0.66, h: 0.3, back: "#e23c2a", ink: "#fffaf0", face: "roman" }), flag = new THREE.Group(), p = board(0.035, 0.95, 0.035, metal("iron"), null, [0, 0.62, 0]), q = board(0.66, 0.3, 0.03, toon({ color: "#e23c2a" }), null, [0, 1.13, 0]), s = mesh(new THREE.PlaneGeometry(0.66, 0.3), toon({ map: sg.map }), [0, 1.13, 0.02]);
  s.userData.noInk = true;
  inkAll(p, { px: 2.2 }); inkAll(q, { px: 2.8 });
  flag.add(p, q, s);
  flag.position.set(-0.02, 0, 0);
  rail.add(flag);
  const root = new THREE.Group();
  for (const x of [64.2, 65.9]) { const m = board(0.24, 0.17, 0.6, toon({ map: paint("beam").map, color: "#e0a272" }), paint("beam"), [x, 0.085, RULE.z + 0.3]); inkAll(m, { px: 2.4 }); root.add(m); }
  root.add(g, rail);
  return { g: root, set: (cm: number, t: number) => { rail.position.set(RULE.x + cm * RULE.k, 0.2, RULE.z + 0.3); flag.scale.setScalar(Math.max(0.001, ease((cm - 34.5) / 1.5) * (1 + 0.16 * Math.exp(-6 * Math.max(0, t - T.grow - 1.5)) * Math.sin(t * 22)))); } };
};

const theSun = () => {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CircleGeometry(1, 72), toon({ color: "#ffd02e", glow: 1, fog: 0 })), rim = new THREE.Mesh(new THREE.CircleGeometry(1.035, 72), toon({ color: "#8a3a10", glow: 1, fog: 0 })), rays = new THREE.Group();
  rim.position.z = -0.02;
  for (let i = 0; i < 16; i++) {
    const L = i % 2 ? 0.34 : 0.5, sh = new THREE.Shape([[-0.13, 0], [0.13, 0], [0, L]].map((p) => new THREE.Vector2(...(p as [number, number])))), a = (i / 16) * 6.283;
    for (const [k, c, z] of [[1.16, "#8a3a10", -0.06], [1, i % 2 ? "#ff9a1f" : "#ffb81f", -0.04]] as const) {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon({ color: c, glow: 1, fog: 0 }));
      m.position.set(-Math.sin(a) * 1.07, Math.cos(a) * 1.07, z); m.rotation.z = a; m.scale.set(k, k, 1);
      rays.add(m);
    }
  }
  const f = facePlane("sulk", 1.35), t = facePlane("tough", 1.35);
  f.position.z = t.position.z = 0.03;
  f.visible = false;
  g.add(rays, rim, body, t);
  g.traverse((o) => { o.userData.noInk = o.userData.noAO = true; o.castShadow = false; o.frustumCulled = false; });
  g.scale.setScalar(100);
  g.rotation.y = -Math.PI / 2;
  return { g, rays };
};

const RAIN = 420;
export const line = () => {
  const g = new THREE.Group(), track = buildTrack(), cut = buildCut();
  g.add(skyDome(), land(), track.g, cut.g, station(X.station), station(X.home));
  // clouds, trees, bushes, grass, flowers, wires
  const clouds = new THREE.Group();
  for (let i = 0; i < 26; i++) clouds.add(cloud([-150 + i * 27 + 20 * hash(i), 58 + 46 * hash(i + 40), (i % 2 ? 1 : -1) * (120 + 130 * hash(i + 9))], 60 + 50 * hash(i + 3), 1 + (i % 4)));
  for (let i = 0; i < 5; i++) clouds.add(cloud([520, 80 + 30 * hash(i + 70), [-400, -270, 280, 390, 500][i]], 120, 1 + (i % 4)));
  g.add(clouds);
  const trees: PlantName[] = ["oak_far", "maple_far", "mango_far", "banana_far", "palm_far"], bushes: PlantName[] = ["hazel_far", "hawthorn_far"];
  const spot = (r: () => number, near: number, far: number): [number, number] => { for (let k = 0; ; k++) { const x = -40 + 240 * r(), z = (r() < 0.5 ? -1 : 1) * (near + (far - near) * r() ** 1.5); if (free(x, z) || k > 30) return [x, z]; } };
  g.add(plants(trees, 150, 4, (_, r) => { const [x, z] = spot(r, 11, 70); return { p: [x, hill(x, z) - 0.05, z], h: 4 + 4 * r(), k: 0.25 + 0.5 * r() }; }));
  g.add(plants(bushes, 90, 8, (_, r) => { const [x, z] = spot(r, 5.2, 13); return { p: [x, -0.05, z], h: 0.8 + 1.1 * r(), k: 0.35 + 0.5 * r() }; }));
  g.add(grass(620, 12, (_, r) => { const [x, z] = spot(r, 3.5, 8); return { p: [x * 0.72 + 22, -0.03, z], h: 0.22 + 0.3 * r() }; }));
  g.add(flowers(60, 6, (_, r) => { const [x, z] = spot(r, 3.6, 6); return [x * 0.6 + 40, -0.02, z]; }));
  g.add(telegraph(Array.from({ length: 13 }, (_, i) => [-60 + i * 24, 0, 8.5] as V3), 6.2));

  // the mud
  const mudM = toon({ map: paint("sand").map, color: "#84553a", spec: 0.45, opacity: 0, relief: 0.8 }), mud = new THREE.Mesh(new THREE.PlaneGeometry(17, 3.9, 1, 1).rotateX(-Math.PI / 2), mudM);
  mud.position.set(X.mud - 0.4, 0.012, 0);
  mud.receiveShadow = true;
  mud.userData.noInk = true;
  mudM.transparent = true;
  mudM.depthWrite = false;
  g.add(mud);
  const puddles = Array.from({ length: 13 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2), toon({ color: i % 2 ? "#9db9cf" : "#b08a6c", spec: 0.6, side: THREE.DoubleSide })); m.position.set(X.mud - 4.5 + 9 * hash(i + 5), 0.02 + 0.001 * i, (hash(i + 25) * 2 - 1) * 1.7); m.userData.noInk = true; g.add(m); return m; });

  // trains, the machine
  const trains = [0, 1].map(() => { const cars = ["loco", "coach", "coach"].map((n) => model(n, { px: 3 })); g.add(...cars); return cars; });
  const tamper = model("tamper", { px: 3 }), tines = tamper.getObjectByName("tines")!, y0 = tines.position.y;
  g.add(tamper);

  const th = thermometer(), ru = ruler(), sun = theSun();
  th.g.position.set(63.4, 0, -2.05);
  th.g.rotation.y = Math.atan2(-3.4, 3.0);
  g.add(th.g, ru.g, sun.g);

  // the guards of the held track: big stones with a face, shoulder to the sleepers
  const guards = Array.from({ length: 5 }, (_, i) => {
    const o = new THREE.Group(), geo = new THREE.IcosahedronGeometry(0.25, 0), P = geo.attributes.position;
    for (let j = 0; j < P.count; j++) { const h = hash(Math.round(P.getX(j) * 50) + Math.round(P.getY(j) * 70) * 3 + Math.round(P.getZ(j) * 90) * 7 + i); P.setXYZ(j, P.getX(j) * (0.95 + 0.3 * h), P.getY(j) * (0.85 + 0.2 * h), P.getZ(j)); }
    geo.computeVertexNormals();
    const b = mesh(geo, toon({ color: ["#b9b3c4", "#cfc3bd", "#a49db2"][i % 3], shade: "#7a7390", flat: true })), f = facePlane("tough", 0.3);
    f.position.set(0, 0.01, 0.29);
    o.add(b, f);
    inkAll(b, { px: 3, line: 1.6, angle: 20 });
    o.position.set(82.9 + i * SLEEP, 0.36, -1.3);
    g.add(o);
    return o;
  });

  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.007, 0.4, 0.007), new THREE.MeshBasicMaterial({ color: "#dff0ff", transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }), RAIN),
    ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.75, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0.7, toneMapped: false, depthWrite: false }), 90), o = new THREE.Object3D();
  rain.frustumCulled = ring.frustumCulled = false;
  rain.userData.noInk = ring.userData.noInk = rain.userData.noAO = ring.userData.noAO = true;
  g.add(rain, ring);

  const mod = (a: number, b: number) => ((a % b) + b) % b;
  g.userData.update = (t: number, cam: V3) => {
    track.update(t, cam[0]);
    cut.update(t);
    sun.g.position.set(cam[0] + 700, sunY(t) + cam[1], cam[2] + 10);
    sun.g.visible = t > T.sun - 0.1 && t < 53;
    sun.rays.rotation.z = t * 0.25;
    sun.g.scale.setScalar(100 * (1 + 0.02 * Math.sin(t * 5)));
    trains.forEach((cars, k) => {
      const r = RUNS.find((q, i) => i % 2 === k && t >= q.t0 && t < q.t1);
      cars.forEach((c, i) => {
        c.visible = !!r;
        if (!r) return;
        const x = r.front(t) - 3.7 - 7.9 * i, a = sinkAt(x - 2.4, t), b = sinkAt(x + 2.4, t), press = ease((t - T.push) / 0.25) * (1 - ease((t - 32.7) / 0.6)), za = latAt(x - 2.4, t), zb = latAt(x + 2.4, t);
        c.position.set(x, RAIL_TOP + (a + b) / 2 + (t > 22.9 && t < 33.3 ? 0.03 * (1 - press) - 0.05 * press * Math.exp(-3 * (t - T.push)) * Math.sin((t - T.push) * 20) : 0.007 * Math.sin(t * 31 + i)), (za + zb) / 2);
        c.rotation.set(0.01 * Math.sin(t * 9 + i) * (t > 22.9 && t < 33.3 ? 0 : 1) + (sinkAt(x, t, -1) - sinkAt(x, t, 1)) / 1.1, -Math.atan2(zb - za, 4.8), Math.atan2(b - a, 4.8));
      });
    });
    const mx = machineX(t), a = sinkAt(mx - 2.2, t), b = sinkAt(mx + 2.2, t), beat = mod((t - T.tamp) / 0.62, 1), down = t < T.tamp - 0.3 ? 0 : Math.max(0, Math.sin(beat * Math.PI)) ** 0.7;
    tamper.position.set(mx, RAIL_TOP + (a + b) / 2, 0);
    tamper.rotation.set(0, Math.PI, Math.atan2(a - b, 4.4));
    tines.position.y = y0 - 0.62 * down + 0.012 * Math.sin(t * 90) * (down > 0.7 ? 1 : 0);

    th.set(30 + 30 * ease((t - T.warm) / 1.5) + (t > T.warm + 1.5 ? 0.35 * Math.sin(t * 17) : 0));
    ru.set(36 * ease((t - T.grow) / 1.75), t);
    guards.forEach((q, i) => {
      const e = strainAt(t);
      q.rotation.set(0, Math.atan2(82 - q.position.x, -2.95 + 1.3), 0.05 * e * Math.sin(t * 43 + i));
      q.position.z = -1.3 + 0.03 * e + 0.008 * e * Math.sin(t * 57 + 2 * i);
      q.scale.setScalar(1 + 0.05 * e * Math.sin(t * 8 + i));
    });

    const wet = ease((t - 11.8) / 1.6);
    mudM.uniforms.uOpacity.value = 0.95 * wet;
    mud.visible = wet > 0.01;
    mud.scale.x = 0.7 + 0.3 * wet;
    puddles.forEach((m, i) => { const k = ease((t - 12.3 - 0.13 * i) / 0.9); m.visible = k > 0.01; m.scale.set(k * (0.28 + 0.3 * hash(i)), 1, k * (0.15 + 0.13 * hash(i + 60))); });
    const k = rainAt(t);
    rain.visible = ring.visible = k > 0.02;
    if (rain.visible) {
      for (let i = 0; i < RAIN; i++) {
        const on = i / RAIN < k, bx = cam[0] - 1 + mod(hash(i) * 15 - (cam[0] - 1), 15), bz = cam[2] - 5 + mod(hash(i + 500) * 11 - (cam[2] - 5), 11), y = 6.5 - mod(hash(i + 900) * 6.5 + t * 11, 6.5);
        o.position.set(bx, y + 0.1, bz - (6.5 - y) * 0.06);
        o.rotation.set(-0.06, 0, 0);
        o.scale.setScalar(on ? 1 : 1e-4);
        o.updateMatrix();
        rain.setMatrixAt(i, o.matrix);
      }
      for (let i = 0; i < 90; i++) {
        const p = mod(t * 2.6 + hash(i), 1), n = Math.floor(t * 2.6 + hash(i));
        o.position.set(X.mud - 4 + 9 * hash(i * 3 + n * 7.7), 0.04, (hash(i * 5 + n * 3.3) * 2 - 1) * 2.4);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(k * (0.02 + 0.13 * p) * (p > 0.9 ? 1e-3 : 1));
        o.updateMatrix();
        ring.setMatrixAt(i, o.matrix);
      }
      rain.instanceMatrix.needsUpdate = ring.instanceMatrix.needsUpdate = true;
    }
  };
  return g;
};
const SLEEP = 0.62;
