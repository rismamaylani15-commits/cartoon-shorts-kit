// Batu rel · THE CUT: the ground sliced across the track at x = 44. Sharp stones as a Voronoi puzzle: they shake, get pressed and lock; the load runs down
// through them, the rain runs out between them, and a sulky tuft of grass finds no earth.
import * as THREE from "three";
import { rgb, toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, rng } from "../../kit/toon/tex";
import { board, mesh } from "../../kit/toon/props";
import { CORR, T, X, clamp, ease, hash, pushAt } from "./layout";

type P = [number, number];
const TOP = 0.3, LOW = -0.82;
const halfW = (v: number) => 1.2 + (TOP - v) * 0.62;
/** faces painted on things: brows, eyes, mouth */
export const faceTex = (kind: "sulk" | "tough" | "calm" | "sun") =>
  paintTex("face_" + kind, 512, 512, [1, 1], (x) => {
    x.clearRect(0, 0, 512, 512);
    x.strokeStyle = x.fillStyle = "#2b1a20";
    x.lineWidth = 30;
    const L = (p: P[]) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); };
    const eye = (cx: number, cy: number, rx: number, ry: number) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.save(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx - rx * 0.3, cy - ry * 0.4, rx * 0.32, ry * 0.28, 0, 0, 7); x.fill(); x.restore(); };
    eye(165, 235, 34, 50); eye(347, 235, 34, 50);
    if (kind === "calm") { x.beginPath(); x.arc(256, 300, 70, 0.35, Math.PI - 0.35); x.stroke(); L([[110, 150], [205, 140]]); L([[402, 150], [307, 140]]); }
    else {
      L([[95, 135], [225, 185]]); L([[417, 135], [287, 185]]);
      if (kind === "sulk") { x.beginPath(); x.arc(256, 425, 75, Math.PI + 0.4, -0.4); x.stroke(); }
      else { // gritted teeth
        x.fillStyle = "#fffaf2"; x.lineWidth = 20; x.beginPath(); x.roundRect(165, 340, 182, 72, 30); x.fill(); x.stroke(); L([[165, 376], [347, 376]]); L([[225, 342], [225, 410]]); L([[287, 342], [287, 410]]);
      }
    }
  });
/** the same shade as on the faces of the people: a soft crescent on the right and under the chin, to multiply with a colour */
export const shadeMap = () =>
  paintTex("face_shade", 256, 256, [1, 1], (x) => {
    const g = x.createRadialGradient(100, 93, 132, 100, 93, 180);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#e6c4bc"); g.addColorStop(1, "#b98a90");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  }).map;
export const facePlane = (kind: Parameters<typeof faceTex>[0], w: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), toon({ map: faceTex(kind).map, glow: 1, relief: 0, fog: 0 }));
  m.userData.noInk = m.userData.noAO = true;
  return m;
};

const clip = (poly: P[], a: P, b: P): P[] => {
  // keeps the part of poly nearer to a than to b
  const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n: P = [b[0] - a[0], b[1] - a[1]], d = (p: P) => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1], o: P[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], u = d(p), v = d(q);
    if (u <= 0) o.push(p);
    if (u * v < 0) o.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]);
  });
  return o;
};

export const buildCut = () => {
  const g = new THREE.Group(), rock = paint("granite"), r = rng(31), seeds: P[] = [];
  for (let tries = 0; seeds.length < 150 && tries < 14000; tries++) {
    const v = LOW + (TOP - LOW) * r(), u = (r() * 2 - 1) * halfW(v);
    if (seeds.every((s) => Math.hypot(s[0] - u, (s[1] - v) * 1.1) > 0.152)) seeds.push([u, v]);
  }
  const outline: P[] = [[-halfW(TOP), TOP], [-halfW(LOW), LOW], [halfW(LOW), LOW], [halfW(TOP), TOP]],
    cells = seeds.map((s) => seeds.reduce((p, o) => (o === s ? p : clip(p, s, o)), outline)),
    TINT = ["#c9c7c6", "#e0d8d0", "#aeabad", "#ece2d6", "#bcb4ac", "#d6c8b8"],
    big = [...cells.keys()].sort((a, b) => area(cells[b]) - area(cells[a])).filter((i) => Math.abs(seeds[i][0]) < 0.95 && seeds[i][1] > -0.55).slice(0, 5);
  // rock: x of the picture = z of the world (we look along +x: +z is on the right)
  const stones = cells.map((poly, i) => {
    const s = seeds[i], sh = new THREE.Shape(poly.map((p) => { const q = shrink(p, s, poly); return new THREE.Vector2(q[0] - s[0], q[1] - s[1]); })),
      geo = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.008, bevelSegments: 1 }),
      m = toon({ map: rock.map, color: big.includes(i) ? "#fff6ea" : TINT[i % 6], shade: "#7b7880", flat: true }), me = mesh(geo, m);
    const uv = geo.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / rock.size[0] + hash(i), uv.getY(j) / rock.size[1] + hash(i + 9));
    me.rotation.y = -Math.PI / 2; // shape x → z, extrusion → −x
    const o = new THREE.Group();
    o.add(me);
    o.position.set(X.cut + 0.17, s[1], s[0]);
    inkAll(me, { px: 2, line: 0.9, angle: 30 });
    const k = big.indexOf(i);
    if (k >= 0) { const f = facePlane("tough", 0.185); f.rotation.y = -Math.PI / 2; f.position.set(-0.206, 0, 0); o.add(f); }
    g.add(o);
    return { o, m, s, base: rgb(big.includes(i) ? "#fff6ea" : TINT[i % 6]), d: Math.min(...[-0.55, 0.55].map((z) => Math.hypot(s[0] - z, (s[1] - TOP) * 1.0))), cone: Math.abs(s[0]) < 0.95 + (TOP - s[1]) * 0.75 };
  });
  // behind the gaps, below and beside: dark, fine gravel, earth, a turf edge
  const sand = paint("soil"), earth = toon({ map: sand.map, color: "#c79a78", shade: "#8a7470", flat: true }), clay = toon({ map: sand.map, color: "#efd6b8", flat: true }),
    side = (z0: number, z1: number, y0: number, y1: number, m: THREE.Material, dx = 0) => board(0.3, y1 - y0, Math.abs(z1 - z0), m, sand, [X.cut + 0.16 + dx, (y0 + y1) / 2, (z0 + z1) / 2]);
  const dark = mesh(new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0] * 0.98, p[1] - 0.03)))), toon({ color: "#4a3b46", glow: 0.5, side: THREE.DoubleSide }), [X.cut + 0.2, 0, 0], [0, -Math.PI / 2, 0]);
  dark.userData.noInk = true;
  g.add(dark, side(-CORR, CORR, LOW - 0.3, LOW, clay, -0.01), side(-CORR, CORR, -2.3, LOW - 0.3, earth));
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape([[s * halfW(0.0), 0.0], [s * CORR, 0.0], [s * CORR, LOW], [s * halfW(LOW), LOW]].map((p) => new THREE.Vector2(...(p as P)))),
      me = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), earth);
    const U = me.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) / 2.6, U.getY(i) / 2.6);
    me.rotation.y = -Math.PI / 2;
    me.position.x = X.cut + 0.31;
    g.add(me, board(0.34, 0.07, CORR - 1.95, toon({ color: "#5fae48", flat: true }), null, [X.cut + 0.15, 0.0, s * (CORR + 1.95) / 2]));
    inkAll(me, { px: 2 });
  }
  // pebbles in the gravel layer
  const pr = rng(5), pg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), toon({ map: rock.map }), 90), q = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < 90; i++) {
    const soil = i > 62;
    q.position.set(X.cut + 0.0, soil ? LOW - 0.4 - 0.5 * pr() : LOW - 0.04 - 0.22 * pr(), (pr() * 2 - 1) * 2.9);
    q.rotation.set(pr() * 6, pr() * 6, pr() * 6);
    q.scale.setScalar(0.022 + 0.03 * pr());
    q.updateMatrix();
    pg.setMatrixAt(i, q.matrix);
    pg.setColorAt(i, soil ? c.setRGB(0.8, 0.68, 0.62) : c.setRGB(0.92, 0.84, 0.76));
  }
  pg.frustumCulled = false;
  g.add(pg);
  inkAll(pg, { px: 1.6, edges: false });

  // the ways of the water: along the gaps, always down
  const key = (p: P) => `${Math.round(p[0] * 250)},${Math.round(p[1] * 250)}`, nodes = new Map<string, { p: P; to: Set<string> }>();
  cells.forEach((poly) => poly.forEach((p, i) => { const b = poly[(i + 1) % poly.length]; for (const [m, n] of [[p, b], [b, p]] as [P, P][]) { if (!nodes.has(key(m))) nodes.set(key(m), { p: m, to: new Set() }); if (n[1] < m[1] - 0.004) nodes.get(key(m))!.to.add(key(n)); } }));
  const tops = [...nodes.values()].filter((n) => n.p[1] > TOP - 0.02 && n.to.size), ways = Array.from({ length: 26 }, (_, i) => {
    let n = tops[i % tops.length]; const w: P[] = [[n.p[0], TOP + 1.1], n.p];
    for (let k = 0; k < 14 && n.to.size; k++) { const l = [...n.to]; n = nodes.get(l[Math.floor(hash(i * 7 + k) * l.length)])!; w.push(n.p); }
    w.push([w[w.length - 1][0], LOW - 0.3]);
    return w;
  });
  const dropM = toon({ color: "#4fb8f2", glow: 0.75, spec: 1 }), nD = 110, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), dropM, nD);
  drops.frustumCulled = false;
  drops.userData.noAO = true;
  g.add(drops);
  inkAll(drops, { px: 1.6, edges: false });

  // the sulky grass on the shoulder of the stones
  const weed = new THREE.Group(), blades: THREE.Mesh[] = [], green = toon({ color: "#6cc04a", shade: "#3d8a4c", side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.3, sh = new THREE.Shape();
    sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.045, 0.2, Math.sin(a) * 0.12, 0.34 + 0.06 * Math.cos(i * 2)); sh.quadraticCurveTo(0.045, 0.18, 0.035, 0);
    const b = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), toon({ color: i % 2 ? "#6cc04a" : "#8ad65c", shade: "#3d8a4c" }), [0.012 * i, 0.04, 0], [0, -Math.PI / 2, 0]);
    b.userData.a = a;
    blades.push(b);
    weed.add(b);
  }
  void green;
  const ball = new THREE.SphereGeometry(0.135, 26, 18), bp = ball.attributes.position;
  for (let i = 0; i < bp.count; i++) ball.attributes.uv.setXY(i, 0.5 + bp.getZ(i) / 0.27, 0.5 + bp.getY(i) / 0.27); // painted from the front (the camera looks along +x)
  const bulb = mesh(ball, toon({ map: shadeMap(), relief: 0, color: "#7fd05a", shade: "#3d8a4c" }), [-0.03, 0.06, 0]), sulk = facePlane("sulk", 0.23);
  sulk.rotation.y = -Math.PI / 2;
  sulk.position.set(-0.19, 0.055, 0);
  weed.add(bulb, sulk);
  inkAll(weed, { px: 3 });
  g.add(weed);

  const amber = rgb("#ffb23e"), hot = rgb("#ff7a2e"), col = new THREE.Vector3();
  const update = (t: number) => {
    const p = pushAt(t), lock = ease((t - T.push - 0.1) / 0.6), rattle = Math.exp(-3.2 * Math.max(0, t - T.push - 0.1)) * (t > T.push ? 1 : 0.25);
    stones.forEach((s, i) => {
      const loose = 1 - lock, h = hash(i), k = hash(i + 50);
      s.o.position.set(X.cut + 0.17 - 0.03 * loose * h, s.s[1] - 0.02 * p + 0.018 * loose * k + 0.012 * rattle * Math.sin(t * 40 + i * 3), s.s[0] + 0.014 * loose * (h - 0.5) + 0.01 * rattle * Math.sin(t * 47 + i));
      s.o.rotation.x = (0.2 * loose * (h - 0.5) + 0.03 * rattle * Math.sin(t * 38 + 2 * i));
      s.o.scale.setScalar(1 + 0.045 * lock - 0.05 * loose);
      // the load runs down and out: the stones light up one row after the other
      const a = t - T.load - s.d * 0.9, w = s.cone ? ease(a / 0.25) * (1 - ease((t - 29.7) / 0.7)) : 0, snap = Math.max(0, 1 - Math.abs(t - T.lock - 0.12 * h) / 0.16);
      col.copy(s.base).lerp(amber, 0.8 * w * (1 - 0.35 * clamp(s.d))).lerp(hot, 0.35 * w * clamp(1 - s.d * 1.6)).lerp(rgb("#fff3c8"), 0.55 * snap);
      s.m.uniforms.uColor.value.copy(col);
    });
    const on = ease((t - T.water + 0.7) / 0.4) * (1 - ease((t - 32.6) / 0.6));
    drops.visible = on > 0.01;
    if (drops.visible)
      for (let i = 0; i < nD; i++) {
        const w = ways[i % ways.length], L = w.slice(1).map((b, j) => Math.hypot(b[0] - w[j][0], b[1] - w[j][1])), all = L.reduce((a, b) => a + b, 0), v = 1.15, t0 = T.water - 0.7 + (i / nD) * 2.6;
        let d = (t - t0) * v * 1.5, j = 0, vis = d > 0 && d < all;
        while (vis && j < L.length - 1 && d > L[j]) d -= L[j++];
        const a = w[j], b = w[j + 1], f = clamp(d / L[j]), dir = Math.atan2(b[0] - a[0], a[1] - b[1]);
        q.position.set(X.cut - 0.05, a[1] + (b[1] - a[1]) * f, a[0] + (b[0] - a[0]) * f);
        q.rotation.set(-dir, 0, 0);
        q.scale.set(0.022, 0.036, 0.022).multiplyScalar(vis ? on * (0.8 + 0.5 * hash(i)) : 1e-4);
        q.updateMatrix();
        drops.setMatrixAt(i, q.matrix);
      }
    drops.instanceMatrix.needsUpdate = true;
    const up = ease((t - T.weed + 0.45) / 0.7), sag = ease((t - 32.35) / 0.5);
    weed.visible = up > 0.001;
    weed.scale.setScalar(Math.max(0.001, up)); // it sprouts out of the earth
    weed.position.set(X.cut - 0.1, 0.02 + 0.012 * Math.sin(t * 24) * (1 - sag), -1.42);
    blades.forEach((b, i) => { b.rotation.x = b.userData.a * 1.0 + sag * (b.userData.a >= 0 ? 1.05 : -1.05) + 0.05 * Math.sin(t * 6 + i); });
    sulk.scale.setScalar(1 + 0.04 * Math.sin(t * 11));
    g.visible = t > 21.5 && t < 34.5;
  };
  return { g, update };
};
const area = (p: P[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
/** a corner pulled in towards the middle of its stone by a fixed gap */
const shrink = (p: P, s: P, _poly: P[]): P => { const d = Math.hypot(p[0] - s[0], p[1] - s[1]) || 1, k = Math.max(0.2, 1 - 0.024 / d); return [s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k]; };
export type { V3 };
