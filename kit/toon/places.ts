// KIT · TOON PLACES: pieces of the other two reference worlds. Prison: painted block walls, bunk, bars, a slit window, a hole in the floor, a shovel.
// Open land: rolling farmland that never ends, tall grass, flowers, a telegraph line, a giant framed mirror on an easel, a tripod with a spyglass, a basket.
// Same rules as props.ts: metres, big clean shapes, painted textures, ready inked.
import * as THREE from "three";
import { Ropes } from "../rope";
import { rgb, toon, type V3 } from "./look";
import { inkAll } from "./ink";
import { model } from "./models";
import { paint, paintTex, rng, type Tex } from "./tex";
import { plants } from "./plants";
import { board, mat, mesh, HERO_INK, THIN_INK } from "./props";

const PI = Math.PI,
  group = (...c: THREE.Object3D[]) => {
    const g = new THREE.Group();
    if (c.length) g.add(...c);
    return g;
  };

// ---------- prison ----------
const bar = (h: number, r: number, m: THREE.Material, p: V3) => mesh(new THREE.CylinderGeometry(r, r, h, 12), m, p);
/** a two-level bunk along Z with a ladder and a lamp, its open side to +X; the origin is on the floor under its middle, the pillows at -Z */
export const bunk = (o: { L?: number; w?: number } = {}) => {
  const g = model("bunk", { px: THIN_INK, line: 1.6 });
  g.scale.set((o.w ?? 0.8) / 0.8, 1, (o.L ?? 2) / 2);
  return group(g);
};
/** a grid of round bars in the XY plane with cross rails; the origin is at its lower left corner */
export const bars = (w: number, h: number, o: { gap?: number; color?: string } = {}) => {
  const m = toon({ color: o.color ?? "#3fa596", shade: "#1f5a62" }),
    g = group(),
    n = Math.round(w / (o.gap ?? 0.13));
  for (let i = 0; i <= n; i++) g.add(bar(h, 0.017, m, [(w * i) / n, h / 2, 0]));
  for (const y of [0.05, h * 0.42, h * 0.47, h - 0.05]) g.add(board(w + 0.06, 0.05, 0.05, m, null, [w / 2, y, 0]));
  inkAll(g, { px: THIN_INK });
  return g;
};
/** a narrow barred window in a wall that faces +Z; the pane is userData.pane (its colour is the sky outside) */
export const slitWindow = (w: number, h: number) => {
  const f = toon({ color: "#4a627c", shade: "#2c3f58", flat: true }),
    pane = mesh(new THREE.PlaneGeometry(w, h), toon({ color: "#f7fbff", glow: 1, fog: 0 }), [0, 0, 0.012]),
    g = group(pane);
  pane.castShadow = false;
  for (const s of [-1, 1])
    g.add(board(0.055, h + 0.11, 0.09, f, null, [s * (w / 2 + 0.02), 0, 0.03]), board(w + 0.09, 0.055, 0.09, f, null, [0, s * (h / 2 + 0.02), 0.03]));
  g.add(board(0.03, h, 0.05, f, null, [0, 0, 0.03]));
  inkAll(g, { px: THIN_INK });
  g.userData.pane = pane;
  return g;
};
/** a hole dug through the floor: broken paint, a rim of orange dirt, dark inside, crumbs around. open(k): 0 = a crack, 1 = done. heat(k): light from below */
export const floorHole = (R = 0.5, seed = 4) => {
  const r = rng(seed),
    g = group(),
    ragged = (q: number, amp: number) => {
      const s = new THREE.Shape(),
        n = 40;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI,
          k = q * (1 + amp * (r() - 0.5));
        if (i) s.lineTo(Math.cos(a) * k, Math.sin(a) * k * 0.86);
        else s.moveTo(Math.cos(a) * k, Math.sin(a) * k * 0.86);
      }
      return new THREE.ShapeGeometry(s).rotateX(-PI / 2);
    },
    layers = (
      [
        [R * 1.08, 0.24, "#c9b9b4", 0, "#ff8a2a"],
        [R, 0.22, "#d08a3c", 0.35, "#ff7a1e"],
        [R * 0.76, 0.2, "#a8602a", 0.8, "#ff9a2c"],
        [R * 0.55, 0.16, "#4a2418", 1, "#ffe27a"],
      ] as const
    ).map(([q, amp, c, hot, fire], i) => {
      const m = mesh(ragged(q, amp), toon({ color: c, coat: "earth" }), [0, 0.004 + 0.003 * i, i * R * 0.05]);
      m.castShadow = false;
      m.userData = { base: rgb(c), hot, fire: rgb(fire) };
      g.add(m);
      return m;
    }),
    crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), toon({ color: "#ffffff", coat: "earth", flat: true }), 70),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  for (let i = 0; i < 70; i++) {
    const a = r() * 2 * PI,
      q = R * (0.92 + 1.1 * r() * r()),
      s = R * (0.02 + 0.07 * r() * r());
    o.position.set(Math.cos(a) * q, s * 0.5, Math.sin(a) * q * 0.86);
    o.rotation.set(r() * 3, r() * 3, 0);
    o.scale.setScalar(s);
    o.updateMatrix();
    crumbs.setMatrixAt(i, o.matrix);
    const v = rgb(r() < 0.5 ? "#b9adb0" : r() < 0.5 ? "#8c6f70" : "#c98240");
    crumbs.setColorAt(i, c.setRGB(v.x, v.y, v.z));
  }
  crumbs.castShadow = true;
  crumbs.frustumCulled = false;
  g.add(crumbs);
  inkAll(g, { px: THIN_INK, edges: false });

  return Object.assign(g, {
    gate: layers[3], // the camera can fly through it (player.ts: Shot.gate)
    open: (k: number) => {
      g.visible = k > 0.01;
      g.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k));
    },
    heat: (k: number) =>
      layers.forEach((m) => {
        const u = (m.material as THREE.ShaderMaterial).uniforms;
        u.uColor.value.copy(m.userData.base).lerp(m.userData.fire, k * m.userData.hot);
        u.uGlow.value = k * m.userData.hot * 0.95;
      }),
  });
};
/** a shovel along +Y: the tip of the blade at the origin, the grip at L */
export const shovel = (L = 1.05) => {
  const g = model("shovel", { px: 3, line: 1.6 });
  g.scale.setScalar(L / 1.05);
  return group(g);
};

// ---------- open land ----------
/** the height of the farmland at (x, z): a flat hilltop, a valley of fields, high round hills behind it, whichever way you look */
export const landHeight = (x: number, z: number) => {
  const d = Math.hypot(x, z),
    a = Math.atan2(z, x),
    s = (e0: number, e1: number, v: number) => {
      const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
  return (
    -10 * s(9, 46, d) +
    (104 + 26 * Math.sin(a * 3 + 0.6) + 14 * Math.sin(a * 5 + 2)) * s(62, 400, d) +
    1.2 * s(12, 40, d) * Math.sin(x * 0.07) * Math.cos(z * 0.06)
  );
};
/** land all the way round: grass on the hilltop, fields below, hills that fade into the haze, trees and hedges. bare(x, z) = no trees there */
export const farmland = (seed = 3) => {
  const g = group(),
    ringMesh = (r0: number, r1: number, nR: number, t: Tex, m: THREE.Material, y = 0, wavy = 0) => {
      const nA = 128,
        p: number[] = [],
        uv: number[] = [],
        id: number[] = [];
      for (let j = 0; j <= nR; j++)
        for (let i = 0; i <= nA; i++) {
          const a = (i / nA) * 2 * PI,
            q = r0 + (r1 - r0) * (j / nR) ** 1.7,
            X = Math.cos(a) * q,
            Z = Math.sin(a) * q;
          p.push(X, landHeight(X, Z) + y, Z);
          uv.push(
            (X + wavy * (5 * Math.sin(Z * 0.06) + 3 * Math.sin(X * 0.11 + 1))) / t.size[0],
            (Z + wavy * (5 * Math.sin(X * 0.05 + 2) + 3 * Math.sin(Z * 0.13))) / t.size[1],
          );
          if (j < nR && i < nA) {
            const k = j * (nA + 1) + i;
            id.push(k, k + 1, k + nA + 1, k + 1, k + nA + 2, k + nA + 1);
          }
        }
      const b = new THREE.BufferGeometry();
      b.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      b.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      b.setIndex(id);
      b.computeVertexNormals();
      const me = mesh(b, m);
      me.castShadow = false;
      me.userData.noInk = true;
      return me;
    },
    gt = paint("lawn"),
    pt = paint("fields");
  g.add(ringMesh(0, 24, 16, gt, toon({ map: gt.map, color: "#a4cc8c", relief: 0.4 })));
  g.add(ringMesh(20, 620, 60, pt, toon({ map: pt.map, relief: 0 }), -0.25, 1));
  // hedges and loose bushes along the fields, lone trees between them
  const at = (i: number, r: () => number, d: number): V3 => {
    const a = i * 2.39996 + r(),
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    return [x, landHeight(x, z) - 0.15, z];
  };
  g.add(
    plants(["hazel_far", "hawthorn_far"], 700, seed, (i, r) => {
      const row = Math.floor(i / 7),
        a = row * 2.39996,
        d = 30 + ((row * 37) % 150),
        t = (i % 7) * 1.9 - 6,
        b = row * 1.7,
        x = Math.cos(a) * d + Math.cos(b) * t + r(),
        z = Math.sin(a) * d + Math.sin(b) * t + r();
      return { p: [x, landHeight(x, z) - 0.2, z], h: 1.8 + 1.6 * r(), k: 0.3 + 0.3 * r() };
    }),
    plants(["oak_far", "maple_far"], 130, seed + 1, (i, r) => ({ p: at(i, r, 34 + 170 * r() * r()), h: 6 + 5 * r(), k: 0.35 + 0.3 * r() })),
    plants(["oak", "maple", "hawthorn"], 9, seed + 2, (i, r) => ({ p: at(i * 1.7, r, 24 + 8 * r()), h: [9, 7, 3.4][i % 3] + r(), k: 0.5 })),
  );
  return g;
};
/** tall grass: bent blades, dark at the root. place(i, r) = where, and how tall (m) */
export const grass = (n: number, seed: number, place: (i: number, r: () => number) => { p: V3; h: number }) => {
  const r = rng(seed),
    p: number[] = [],
    c: number[] = [],
    lo = rgb("#2f7d2c"),
    hi = rgb("#a6dc62");
  for (let b = 0; b < 9; b++) {
    const a = r() * 2 * PI,
      x0 = (r() - 0.5) * 0.5,
      z0 = (r() - 0.5) * 0.3,
      H = 0.5 + 0.5 * r(),
      w = 0.035 + 0.03 * r(),
      lean = 0.15 + 0.4 * r(),
      X = Math.cos(a),
      Z = Math.sin(a) * 0.5,
      P = (t: number, s: number): V3 => [x0 + X * lean * t * t + s * w * (1 - t), H * t * (1 - 0.18 * t), z0 + Z * lean * t * t];
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4,
        t1 = (k + 1) / 4,
        q: [V3, number][] = [
          [P(t0, -1), t0],
          [P(t0, 1), t0],
          [P(t1, 1), t1],
          [P(t0, -1), t0],
          [P(t1, 1), t1],
          [P(t1, -1), t1],
        ];
      for (const e of [q, [...q].reverse()])
        for (const [v, t] of e) {
          p.push(...v);
          const k2 = lo.clone().lerp(hi, t);
          c.push(k2.x, k2.y, k2.z);
        }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  const im = new THREE.InstancedMesh(g, toon({ color: "#ffffff", coat: false, vertexColors: true }), n),
    o = new THREE.Object3D(),
    k = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const q = place(i, r);
    o.position.set(...q.p);
    o.rotation.set(0, (r() - 0.5) * 1.2, 0);
    o.scale.set(q.h * (r() < 0.5 ? -1 : 1), q.h, q.h);
    o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    const v = 0.82 + 0.26 * r();
    im.setColorAt(i, k.setRGB(v, v * (0.97 + 0.05 * r()), v * 0.95));
  }
  im.frustumCulled = false;
  im.receiveShadow = true;
  im.userData.noInk = true;
  return im;
};
/** small flowers on stems */
export const flowers = (n: number, seed: number, place: (i: number, r: () => number) => V3) => {
  const r = rng(seed),
    g = group(),
    stem = toon({ color: "#3f7d34", coat: "leaf" }),
    eye = toon({ color: "#f2b632" });
  for (let i = 0; i < n; i++) {
    const p = place(i, r),
      h = 0.14 + 0.16 * r(),
      m = toon({ color: ["#fbf7f2", "#e9649a", "#f08a3c", "#a06ad0", "#fbf7f2"][i % 5], coat: "leaf" }),
      f = group(mesh(new THREE.CylinderGeometry(0.006, 0.006, h, 5), stem, [0, h / 2, 0]));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 2 * PI,
        b = mesh(new THREE.SphereGeometry(0.02, 8, 6), m, [Math.cos(a) * 0.028, h + Math.sin(a) * 0.028, 0]);
      b.scale.z = 0.4;
      f.add(b);
    }
    f.add(mesh(new THREE.SphereGeometry(0.016, 8, 6), eye, [0, h, 0.008]));
    f.position.set(...p);
    f.rotation.set(-0.35, (r() - 0.5) * 1.2, 0);
    f.traverse((q) => (q.castShadow = false));
    g.add(f);
  }
  inkAll(g, { px: 1.6, edges: false });
  return g;
};
/** poles with cross arms along `line`, and the wires between their insulators */
export const telegraph = (line: V3[], h = 7) => {
  const g = group(),
    R = new Ropes(),
    k = h / 7,
    ends: THREE.Vector3[][] = [];
  line.forEach((p, i) => {
    const q = line[Math.min(i + 1, line.length - 1)],
      o = line[Math.max(i - 1, 0)],
      pole = model("telegraph", { px: 1.8, line: 0, angle: 180 });
    pole.position.set(...p);
    pole.rotation.y = Math.atan2(q[0] - o[0], q[2] - o[2]);
    pole.scale.setScalar(k);
    pole.updateMatrix();
    g.add(pole);
    ends.push(
      [-0.85, -0.45, 0.45, 0.85]
        .map((x) => [x, 6.81])
        .concat([-0.65, 0.65].map((x) => [x, 6.21]))
        .map(([x, y]) => new THREE.Vector3(x, y, 0.09).applyMatrix4(pole.matrix)),
    );
    if (i) ends[i].forEach((e, j) => R.rope(ends[i - 1][j], e, { r: 0.012, sag: 0.03 }));
  });
  const w = R.mesh(toon({ color: "#4a3a40" }));
  w.userData.noInk = true;
  g.add(w);
  g.traverse((o) => (o.castShadow = false)); // far away: a wire across the hero in the foreground would only look like a scratch
  return g;
};
/** the mirror's silver: sky above, fields below, soft streaks and a line of gold letters */
const silver = (text: string) =>
  paintTex("silver" + text, 1024, 1536, [1, 1], (x) => {
    const g = x.createLinearGradient(0, 0, 0, 1536);
    g.addColorStop(0, "#d3e6f2");
    g.addColorStop(0.45, "#c2dae6");
    g.addColorStop(0.7, "#bcd6b8");
    g.addColorStop(1, "#a8c96c");
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 1536);
    x.fillStyle = "rgba(255,255,255,0.34)";
    for (const [a, w] of [
      [120, 120],
      [300, 50],
      [760, 150],
    ]) {
      x.beginPath();
      x.moveTo(a + 420, 0);
      x.lineTo(a + 420 + w, 0);
      x.lineTo(a - 260 + w, 1536);
      x.lineTo(a - 260, 1536);
      x.fill();
    }
    x.font = "800 62px Cinzel, serif";
    x.textAlign = "center";
    x.fillStyle = "#a8802c";
    [...text].forEach((c, i) => {
      const a = (i - (text.length - 1) / 2) * 0.06;
      x.save();
      x.translate(512 + Math.sin(a) * 820, 1130 - Math.cos(a) * 820);
      x.rotate(a);
      x.fillText(c, 0, 0);
      x.restore();
    });
  });
/** a mirror taller than a man (1.5 × 2.1 m) in a carved gold frame, on a wooden easel, a dust sheet over its top. userData.sheet, userData.glass (faces +Z) */
export const bigMirror = (o: { text?: string } = {}) => {
  const w = 1.5,
    h = 2.1,
    y0 = 0.34,
    g = model("mirror", { px: HERO_INK * 0.8, line: 1.6, angle: 45 }),
    glass = g.getObjectByName("glass") as THREE.Mesh,
    G = glass.geometry.clone(),
    P = G.attributes.position;
  for (let i = 0; i < P.count; i++) G.attributes.uv.setXY(i, P.getX(i) / w + 0.5, (P.getY(i) - y0) / h);
  glass.geometry = G;
  glass.material = toon({ map: silver(o.text ?? "GRAND MIRROR").map, glow: 0.45, relief: 0 });
  glass.castShadow = false;
  // the outer edge of the frame, m metres in
  const arch = (m: number) => {
    const W = w / 2 - m,
      top = h - m,
      sh = h * 0.8 - m * 0.3,
      s = new THREE.Shape();
    s.moveTo(-W, m);
    s.lineTo(W, m);
    s.lineTo(W, sh);
    s.bezierCurveTo(W * 0.92, sh + (top - sh) * 0.75, W * 0.5, top, 0, top);
    s.bezierCurveTo(-W * 0.5, top, -W * 0.92, sh + (top - sh) * 0.75, -W, sh);
    s.lineTo(-W, m);
    return s;
  };
  // the sheet: a strip that follows the arch, folded over the front, with an uneven hem
  const top = arch(-0.03)
      .getSpacedPoints(90)
      .filter((p) => p.y > h * 0.79)
      .sort((a, b) => a.x - b.x),
    r = rng(8),
    pos: number[] = [],
    id: number[] = [];
  top.forEach((p, i) => {
    const e = i / (top.length - 1),
      hem =
        0.075 + 0.1 * Math.min(1, Math.abs(e - 0.5) * 5) + 0.035 * Math.sin(e * 21) + 0.03 * r() + 0.16 * Math.max(0, Math.abs(e - 0.5) * 2 - 0.7);
    for (const [y, z] of [
      [p.y - 0.12, -0.09],
      [p.y + 0.02, -0.06],
      [p.y + 0.03, 0.09],
      [p.y - hem * 0.5, 0.125 + 0.015 * Math.sin(e * 40)],
      [p.y - hem, 0.12 + 0.02 * Math.sin(e * 40)],
    ])
      pos.push(p.x, y0 + y, z);
    if (i < top.length - 1) for (let k = 0; k < 4; k++) id.push(i * 5 + k, i * 5 + k + 1, i * 5 + k + 5, i * 5 + k + 1, i * 5 + k + 6, i * 5 + k + 5);
  });
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  sg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  sg.setIndex(id);
  sg.computeVertexNormals();
  const sheet = mesh(sg, toon({ color: "#d8d0b8", coat: "cloth", shade: "#8f8a88", side: THREE.DoubleSide }));
  g.add(sheet);
  inkAll(sheet, { px: HERO_INK * 0.8 });
  g.userData.sheet = sheet;
  g.userData.glass = glass;
  return g;
};
/** a tripod with a brass spyglass that points along +Z */
export const tripod = (h = 1.15) => {
  const g = model("tripod", { px: 3, line: 1.4 });
  g.scale.setScalar(h / 1.15);
  return group(g);
};
/** a wicker basket with a red checked cloth */
export const basket = () => model("basket", { px: 2.6, line: 1.4, angle: 50 });
