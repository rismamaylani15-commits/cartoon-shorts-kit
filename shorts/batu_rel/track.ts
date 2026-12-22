// Batu rel · THE TRACK: ground, stones, sleepers and rails of the whole line. Everything is a pure function of the second (layout.ts).
import * as THREE from "three";
import { metal, toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, paintTex, rng } from "../../kit/toon/tex";
import { board, mesh } from "../../kit/toon/props";
import { CORR, SLAB, T, X, ease, goneAt, latAt, loadAt, sinkAt, slabY, strainAt } from "./layout";

export const RAIL_Z = 0.55,
  RAIL_TOP = 0.49,
  SLEEPER = 0.62;
const HEAP = 0.29,
  STONES = ["#a7a3b4", "#bdb5bb", "#8d8798", "#cbbfba", "#9a94a8", "#b0a7a4"],
  RIVER = ["#d9c7a4", "#a9bccb", "#c79f7d", "#e6dccb", "#93a5a9", "#b98d86"];
/** height of the pile of stones over the ground */
export const heap = (z: number) => HEAP * (1 - ease((Math.abs(z) - 1.12) / 0.66));

/** a lying strip whose texture keeps its size */
const strip = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, size: [number, number], depth = 0.08) => {
  const g = new THREE.BoxGeometry(x1 - x0, depth, z1 - z0),
    P = g.attributes.position,
    U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + (x0 + x1) / 2) / size[0], (P.getZ(i) + (z0 + z1) / 2) / size[1]);
  const me = mesh(g, m, [(x0 + x1) / 2, y - depth / 2, (z0 + z1) / 2]);
  me.castShadow = false;
  me.userData.noInk = true;
  return me;
};
const pebbles = () =>
  paintTex("ballast", 768, 768, [1.6, 1.6], (x, r) => {
    x.fillStyle = "#6f6979";
    x.fillRect(0, 0, 768, 768);
    for (let i = 0; i < 620; i++) {
      const X0 = r() * 768, Y0 = r() * 768, R = 15 + 17 * r(), n = 5 + Math.floor(r() * 3), a0 = r() * 6, c = STONES[Math.floor(r() * 6)], q = Array.from({ length: n }, () => 0.72 + 0.4 * r());
      for (const dx of [-768, 0, 768]) for (const dy of [-768, 0, 768]) {
        if (X0 + dx < -40 || X0 + dx > 808 || Y0 + dy < -40 || Y0 + dy > 808) continue;
        x.beginPath();
        q.forEach((k, j) => x.lineTo(X0 + dx + Math.cos(a0 + (j / n) * 6.283) * R * k, Y0 + dy + Math.sin(a0 + (j / n) * 6.283) * R * k));
        x.closePath();
        x.fillStyle = c;
        x.fill();
        x.strokeStyle = "#3b2f38";
        x.lineWidth = 3.5;
        x.stroke();
      }
    }
  });

const stoneGeo = (seed: number, round: boolean) => {
  const g = round ? new THREE.IcosahedronGeometry(1, 2) : new THREE.IcosahedronGeometry(1, 0),
    P = g.attributes.position,
    v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    if (!round) {
      const k = Math.sin(v.x * 12.9 + v.y * 78.2 + v.z * 37.7 + seed * 5.1) * 437.5, h = k - Math.floor(k);
      v.multiplyScalar(0.72 + 0.5 * h);
    }
    v.y *= round ? 0.78 : 0.86;
    P.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  if (round) for (let i = 0; i < P.count; i++) g.attributes.normal.setXYZ(i, ...(v.fromBufferAttribute(P, i).normalize().toArray() as V3));
  return g;
};
interface Stone { p: V3; s: number; q: THREE.Euler; r: number[] }
interface Chunk { x0: number; x1: number; round: boolean; list: Stone[]; im: THREE.InstancedMesh }

const railGeo = (x0: number, x1: number, z: number) => {
  // foot, web and head of a rail, cut in short pieces so that it can bend
  const prof: [number, number][] = [[-0.075, 0], [0.075, 0], [0.075, 0.025], [0.02, 0.045], [0.02, 0.105], [0.045, 0.12], [0.045, 0.16], [-0.045, 0.16], [-0.045, 0.12], [-0.02, 0.105], [-0.02, 0.045], [-0.075, 0.025]],
    far = (x: number) => x < -20 || x > 130,
    xs = [x0];
  while (xs[xs.length - 1] < x1 - 0.01) xs.push(Math.min(x1, xs[xs.length - 1] + (far(xs[xs.length - 1]) ? 4 : 0.31)));
  const p: number[] = [], n: number[] = [], id: number[] = [];
  prof.forEach((a, i) => {
    const b = prof[(i + 1) % prof.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    xs.forEach((x, j) => {
      const k = p.length / 3;
      p.push(x, RAIL_TOP - 0.16 + a[1], z + a[0], x, RAIL_TOP - 0.16 + b[1], z + b[0]);
      n.push(0, N[1], N[0], 0, N[1], N[0]);
      if (j < xs.length - 1) id.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    });
  });
  // the two ends
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
    const k = p.length / 3;
    for (const [a, b] of prof) { p.push(x, RAIL_TOP - 0.16 + b, z + a); n.push(s, 0, 0); }
    const T0 = THREE.ShapeUtils.triangulateShape(prof.map((q) => new THREE.Vector2(...q)), []);
    for (const q of T0) id.push(...(s > 0 ? [k + q[0], k + q[1], k + q[2]] : [k + q[0], k + q[2], k + q[1]]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(id);
  return g;
};

export const buildTrack = () => {
  const g = new THREE.Group(),
    slab = new THREE.Group(),
    sand = paint("sand"),
    lawn = paint("lawn"),
    peb = pebbles(),
    dirtM = toon({ map: sand.map, color: "#c9a478", relief: 0.5 }),
    grassM = toon({ map: lawn.map, color: "#a4cc8c", relief: 0.4 }),
    fillM = toon({ map: peb.map });
  g.add(slab);
  // ground of the corridor: grass, and a bed of bare earth under the track
  for (const [a, b, to] of [[-160, SLAB[0], g], [SLAB[0], SLAB[1], slab], [SLAB[1], 420, g]] as const) {
    to.add(strip(a, b, -CORR, -2.0, 0, grassM, lawn.size), strip(a, b, 2.0, CORR, 0, grassM, lawn.size), strip(a, b, -2.0, 2.0, 0.005, dirtM, sand.size));
  }
  // the pit: walls of earth round the sunken slab
  const soil = toon({ map: sand.map, color: "#a87650", shade: "#8a6a72", flat: true, relief: 0.6 });
  g.add(board(10, 2.2, 0.1, soil, sand, [39, -1.1, -CORR - 0.05]), board(10, 2.2, 0.1, soil, sand, [39, -1.1, CORR + 0.05]), board(0.1, 2.2, 2 * CORR, soil, sand, [SLAB[0] - 0.05, -1.11, 0]));

  // under the loose stones: a painted heap, so that no gap shows the ground
  const fills: { me: THREE.Mesh; x0: number; x1: number }[] = [],
    fill = (x0: number, x1: number, to: THREE.Object3D) => {
      const z = [-1.78, -1.45, -1.12, 1.12, 1.45, 1.78], p: number[] = [], uv: number[] = [], id: number[] = [];
      z.forEach((q) => { for (const x of [x0, x1]) { p.push(x, Math.max(0.012, heap(q) - 0.04), q); uv.push(x / 1.6, q / 1.6); } });
      for (let i = 0; i < z.length - 1; i++) id.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
      const b = new THREE.BufferGeometry();
      b.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      b.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      b.setIndex(id);
      b.computeVertexNormals();
      const me = mesh(b, fillM);
      me.castShadow = false;
      me.userData.noInk = true;
      to.add(me);
      fills.push({ me, x0, x1 });
    };
  fill(-160, -14, g);
  for (let x = -14; x < 22; x += 3) fill(x, x + 3, g);
  fill(SLAB[0], SLAB[1], slab);
  fill(SLAB[1], 58, g);
  fill(79, 420, g);

  // the loose stones
  const geos = [1, 2, 3].map((s) => stoneGeo(s, false)),
    ball = stoneGeo(1, true),
    stoneM = toon({ color: "#ffffff", shade: "#7d7690" }),
    ballM = toon({ color: "#ffffff", spec: 0.35 }),
    chunks: Chunk[] = [],
    loose = new THREE.Group(),
    c = new THREE.Color(),
    lay = (x0: number, x1: number, round: boolean, to: THREE.Object3D) => {
      const r = rng(Math.round(x0 * 7 + 900)), list: Stone[] = [], gap = round ? 0.225 : 0.185;
      for (const layer of round ? [0, 1] : [0])
        for (let x = x0 + gap / 2; x < x1; x += gap)
          for (let z = -1.72; z <= 1.72; z += gap) {
            const s = round ? 0.1 + 0.05 * r() : 0.085 + 0.055 * r() ** 2, X0 = x + (r() - 0.5) * gap * 0.8, Z0 = z + (r() - 0.5) * gap * 0.8,
              onS = Math.abs(((((X0 / SLEEPER) % 1) + 1) % 1) - 0.5) * SLEEPER < 0.13 + s * 0.6 && Math.abs(Z0) < 1.06;
            const q = new THREE.Euler(r() * 6, r() * 6, r() * 6), e = [r(), r(), r(), r()];
            if (onS && layer === (round ? 1 : 0)) continue;
            if (Math.abs(Math.abs(Z0) - RAIL_Z) < 0.07 + s * 0.7 && layer === (round ? 1 : 0)) continue;
            const H = heap(Z0);
            list.push({ p: [X0, round ? Math.max(s * 0.7, H * (layer ? 0.86 : 0.3)) : Math.max(s * 0.4, H - s * 0.35), Z0], s, q, r: e });
          }
      const vs = round ? [ball] : geos;
      vs.forEach((geo, k) => {
        const own = list.filter((_, i) => i % vs.length === k), im = new THREE.InstancedMesh(geo, round ? ballM : stoneM, own.length);
        own.forEach((o, i) => { const t = new THREE.Color((round ? RIVER : STONES)[Math.floor(o.r[3] * 6)]); im.setColorAt(i, c.setRGB(...hexOf(t))); });
        im.castShadow = im.receiveShadow = true;
        im.frustumCulled = false;
        to.add(im);
        chunks.push({ x0, x1, round, list: own, im });
      });
    };
  for (let x = -15; x < 22 - 0.1; x += 3) lay(x, x + 3, false, loose);
  for (let x = 22; x < 34 - 0.1; x += 3) lay(x, x + 3, true, loose);
  for (let x = SLAB[0]; x < SLAB[1]; x += 2.5) lay(x, x + 2.5, false, slab);
  for (const [a, b] of [[44.3, 58], [79, 134]]) for (let x = a; x < b - 0.1; x += 3) lay(x, Math.min(b, x + 3), false, loose);
  inkAll(loose, { px: 1.7, edges: false });
  slab.children.filter((o) => (o as THREE.InstancedMesh).isInstancedMesh).forEach((o) => inkAll(o, { px: 1.7, edges: false }));
  g.add(loose);

  // sleepers and rails
  const N0 = Math.floor(-70 / SLEEPER), N1 = Math.floor(230 / SLEEPER), beam = paint("beam"),
    sg = board(0.24, 0.17, 2.1, toon({ map: beam.map, color: "#e2a878", flat: true }), beam).geometry,
    sleepers = new THREE.InstancedMesh(sg, toon({ map: beam.map, color: "#e0a272", flat: true, relief: 0.6 }), N1 - N0),
    plates = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.03, 0.26), metal("iron"), 2 * (N1 - N0));
  sleepers.castShadow = sleepers.receiveShadow = plates.receiveShadow = true;
  sleepers.frustumCulled = plates.frustumCulled = false;
  g.add(sleepers, plates);
  const rails = [[-160, SLAB[0]], [SLAB[0], SLAB[1]], [SLAB[1], 420]].flatMap(([a, b]) => [-1, 1].map((s) => {
    const me = mesh(railGeo(a, b, s * RAIL_Z), metal("steel", { spec: 0.5 }));
    me.userData = { side: s, base: (me.geometry.attributes.position.array as Float32Array).slice(), noEdges: true };
    me.frustumCulled = false;
    g.add(me);
    return me;
  }));
  inkAll(sleepers, { px: 2.4 });
  rails.forEach((m) => inkAll(m, { px: 2.6, edges: false }));

  const o = new THREE.Object3D(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ax = new THREE.Vector3();
  const update = (t: number, camX: number) => {
    slab.position.y = slabY(t);
    for (const f of fills) {
      const k = f.x0 >= 22 ? 1 : 1 - ease((t - goneAt(f.x0 < -20 ? -14 : (f.x0 + f.x1) / 2) + 0.05) / 0.12);
      f.me.visible = k > 0.01;
      f.me.scale.y = Math.max(0.01, k);
    }
    for (const q of chunks) {
      const near = q.x1 > camX - 9 && q.x0 < camX + 26, late = q.round ? t < T.pour : t > goneAt(Math.max(Math.abs(q.x0), Math.abs(q.x1)) * Math.sign(22 - q.x0)) + 0.7 && q.x0 < 22;
      q.im.visible = near && !late;
      if (!q.im.visible) continue;
      q.list.forEach((s, i) => {
        let [x, y, z] = s.p, k = s.s;
        o.rotation.copy(s.q);
        o.quaternion.setFromEuler(s.q);
        if (q.round) {
          // poured from above, then set rolling by the train like marbles
          const t0 = T.pour + 0.75 * s.r[0] + 0.25 * s.r[1], a = t - t0;
          if (a < 0) { k = 0; } else {
            const fall = Math.max(0, 2.6 - 4.9 * a * a * 1.6), b = Math.max(0, a - 0.576);
            y += fall + (fall > 0 ? 0 : 0.1 * s.r[2] * Math.exp(-5 * b) * Math.abs(Math.sin(b * 13)));
            if (fall > 0) o.quaternion.multiply(qa.setFromAxisAngle(ax.set(1, 0.4, 0).normalize(), a * 7));
          }
          const go = T.roll - 0.75 + 1.9 * s.r[0] + 0.05 * Math.abs(x - X.round), u = t - go;
          if (u > 0 && s.r[1] < 0.72) {
            const side = z >= 0 ? 1 : -1, way = (0.45 + 1.35 * s.r[2]) * (1 - Math.exp(-1.5 * u)), z1 = z + side * way, z2 = side * Math.min(3.1, Math.abs(z1));
            const h0 = heap(z), h1 = heap(z2);
            y = Math.max(s.s * 0.72, y - (h0 - h1) - 0.12 * ease(u / 0.8)) + 0.09 * s.r[3] * Math.abs(Math.sin(u * 9)) * Math.exp(-2.4 * u);
            z = z2;
            o.quaternion.premultiply(qb.setFromAxisAngle(ax.set(1, 0, 0), (side * way) / s.s));
          } else y -= 0.1 * ease((t - T.roll) / 2);
          y += 0.012 * loadAt(x, t) * Math.sin(t * 61 + i * 2.4);
          if (x > 24) z += latAt(x, t) * 0.5 * (Math.abs(z) < 1 ? 1 : 0);
        } else {
          if (x < 22) {
            const a = t - goneAt(x) - 0.06 * s.r[0];
            if (a > 0) { y += 0.55 * a * (1 + s.r[1]) * 3; k *= 1 - ease(a / 0.3); o.quaternion.premultiply(qa.setFromAxisAngle(ax.set(s.r[1] - 0.5, 1, s.r[2] - 0.5).normalize(), a * 12)); }
          }
          { const l = loadAt(x, t); if (l > 0) { y += 0.02 * l * Math.abs(Math.sin(t * 39 + i * 1.9)) * (0.4 + s.r[2]); x += 0.006 * l * Math.sin(t * 47 + i); } }
          if (x > 80 && x < 89) { const e = strainAt(t); x += 0.004 * e * Math.sin(t * 57 + i); }
          if (x > 90 && x < 101) {
            // before the machine: thrown about and too low; behind it: back in place
            const mx = X.machine + 3.9 - Math.max(0, t - T.tamp), m = 1 - ease((x - mx + 0.5) / 1.3) , w = m * ease((x - 90) / 1.5);
            y -= 0.12 * w * (Math.abs(z) < 1.1 ? 1 : 0);
            z += w * (s.r[2] - 0.5) * 0.5 + w * Math.sign(z) * 0.18 * s.r[1];
            y = Math.max(y, s.s * 0.4);
          }
        }
        o.position.set(x, y, z);
        o.scale.setScalar(Math.max(1e-4, k));
        o.updateMatrix();
        q.im.setMatrixAt(i, o.matrix);
      });
      q.im.instanceMatrix.needsUpdate = true;
    }
    for (let i = N0; i < N1; i++) {
      const x = i * SLEEPER + SLEEPER / 2, a = sinkAt(x, t, -1), b = sinkAt(x, t, 1), z = latAt(x, t), j = i - N0, dz = (latAt(x + 0.1, t) - latAt(x - 0.1, t)) / 0.2;
      const y0 = RAIL_TOP - 0.16 - 0.085 + (a + b) / 2;
      o.rotation.set(-(b - a) / 2.1, -Math.atan(dz) * 0.8, 0);
      o.scale.setScalar(1);
      o.position.set(x, y0, z);
      o.updateMatrix();
      sleepers.setMatrixAt(j, o.matrix);
      for (const s of [0, 1]) {
        o.position.set(x, RAIL_TOP - 0.155 + (s ? b : a), z + (s ? 1 : -1) * RAIL_Z);
        o.updateMatrix();
        plates.setMatrixAt(2 * j + s, o.matrix);
      }
    }
    sleepers.instanceMatrix.needsUpdate = plates.instanceMatrix.needsUpdate = true;
    for (const m of rails) {
      const P = m.geometry.attributes.position as THREE.BufferAttribute, B = m.userData.base as Float32Array, A = P.array as Float32Array;
      let lx = NaN, dy = 0, dz = 0;
      for (let i = 0; i < B.length; i += 3) {
        const x = B[i];
        if (x !== lx) { dy = m.userData.slab ? slabY(t) : sinkAt(x === SLAB[0] ? x - 0.001 : x, t, m.userData.side); dz = latAt(x, t); lx = x; }
        A[i + 1] = B[i + 1] + dy;
        A[i + 2] = B[i + 2] + dz;
      }
      P.needsUpdate = true;
    }
  };
  rails[2].userData.slab = rails[3].userData.slab = true;
  return { g, update, slab };
};
/** display colour as the look wants it: the painted hex, untouched by colour management */
export const hexOf = (c: THREE.Color): V3 => { const h = c.getHex(THREE.SRGBColorSpace); return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; };
