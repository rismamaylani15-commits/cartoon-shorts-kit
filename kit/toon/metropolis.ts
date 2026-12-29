// KIT · A BIG CITY BY INSTANCING. Fourteen buildings of threejs-worldgen (npm run city metropolis → public/city/metropolis.glb), each kept once in memory and drawn thousands of times;
// a seed decides where they stand, how tall they are and their tint. Towers in the middle, houses at the rim. For a flight over a skyline; for people in a street use city() of city.ts.
//   await loadCity(url, "metropolis");   const m = metropolis({ path: [[0, 5, 60], [0, 40, -80]] });   g.add(m);   m.live(t)  → the traffic
// path = where the camera flies (scene units): buildings, trees and cars near it are the full ones, the rest the plain ones. m.count = how much is drawn, from how little.
import * as THREE from "three";
import { townParts } from "./city";
import { rgb, toon, type V3 } from "./look";
import { many } from "./models";
import { plants } from "./plants";
import { hills, land } from "./terrain";
import { paint, rng } from "./tex";

/** one city block and one street, metres */
export const BLOCK = { w: 112, d: 92, street: 18 };
const PX = BLOCK.w + BLOCK.street, PZ = BLOCK.d + BLOCK.street, UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1), PI = Math.PI, TINT = ["#ffffff", "#fff0dc", "#ffe0cc", "#e6f0ff", "#dcece4", "#ffd9c4", "#f4e6ff", "#fff6c8"];

/** where every building stands, a pure function of the seed (metres): kind, x, z, turn, stretch in height */
export const layout = (kinds: { w: number; d: number; style: string }[], radius: number, seed = 1) => {
  const r = rng(seed), out: { kind: number; x: number; z: number; turn: number; tall: number }[] = [], cells: { x: number; z: number; park: boolean }[] = [], n = Math.ceil(radius / PZ);
  const of = (s: string) => kinds.flatMap((k, i) => (k.style === s && k.d <= BLOCK.d / 2 + 4 ? [i] : [])), T = { tower: of("tower"), block: of("block"), house: of("house") };
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const cx = (i + 0.5) * PX, cz = (j + 0.5) * PZ, far = Math.hypot(cx, cz) / radius;
    if (far > 0.86 + 0.14 * r()) continue;
    const park = far > 0.12 && r() < 0.07; cells.push({ x: cx, z: cz, park });
    if (park) continue;
    for (const side of [1, -1]) for (let s = 0; ; ) { // two rows back to back, each with its front to a street
      const q = r(), centre = Math.exp(-((far / 0.36) ** 2)), L = q < 0.85 * centre ? T.tower : q < 1.25 - 0.75 * far ? T.block : T.house, kind = L[Math.floor(r() * L.length)], w = kinds[kind].w;
      if (s + w > BLOCK.w) break;
      const x = side * (s + w / 2 - BLOCK.w / 2); s += w + (L === T.house ? 5 : 1.2) + 2 * r();
      out.push({ kind, x: cx + x, z: cz + side * (BLOCK.d / 2 - 3.5), turn: side > 0 ? 0 : Math.PI, tall: L === T.tower ? 0.6 + 0.75 * centre * r() + 0.25 * r() : 0.85 + 0.5 * r() });
    }
  }
  return { houses: out, cells };
};

export const metropolis = (o: { path: V3[]; /** metres from the middle to the rim */ radius?: number; /** scene units for a metre */ size?: number; seed?: number; /** within this many metres of the path stand the full buildings */ near?: number; cars?: number; /** x, z, radius (scene units) of places without trees, where people act */ clear?: [number, number, number][] }) => {
  const S = o.size ?? 0.3, R = o.radius ?? 1400, NEAR = o.near ?? 130, { g: file, plan } = townParts("metropolis"), kinds = plan.blocks!, { houses, cells } = layout(kinds, R, o.seed), r = rng((o.seed ?? 1) + 77);
  const g = new THREE.Group(), way = o.path.map((p) => [p[0] / S, p[2] / S]), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const gap = (x: number, z: number) => way.reduce((m, a, i) => { const b = way[Math.min(way.length - 1, i + 1)], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, k = l ? Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l)) : 0; return Math.min(m, Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - z)); }, 1e9);
  let drawn = 0, kept = 0, calls = 0;
  /** one thing, drawn at every place of the list */
  const copies = (geo: THREE.BufferGeometry, m: THREE.Material, L: { m: THREE.Matrix4; c?: THREE.Color }[], shadow = true) => {
    if (!L.length) return;
    const im = new THREE.InstancedMesh(geo, m, L.length), tris = (geo.index?.count ?? geo.attributes.position.count) / 3;
    L.forEach((q, i) => { im.setMatrixAt(i, q.m); if (q.c) im.setColorAt(i, q.c); });
    im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; g.add(im); drawn += tris * L.length; kept += tris; calls++;
  };
  // the buildings
  const lots = houses.map((h) => ({ ...h, full: gap(h.x, h.z) < NEAR, m: new THREE.Matrix4().compose(new THREE.Vector3(h.x, 0.1, h.z), new THREE.Quaternion().setFromAxisAngle(UP, h.turn), new THREE.Vector3(1, h.tall, 1)), c: new THREE.Color(...rgb(TINT[Math.floor(r() * TINT.length)])) }));
  file.traverse((k) => {
    const me = k as THREE.Mesh, id = /_(\d+)([nf])$/.exec(me.name);
    if (me.isMesh && id) copies(me.geometry, me.material as THREE.Material, lots.filter((l) => l.kind === +id[1] && l.full === (id[2] === "n")));
  });
  // streets, sidewalks and parks
  const flat = (w: number, d: number, y: number, name: string) => { const p = paint(name), q = new THREE.BoxGeometry(w, 0.3, d).translate(0, y - 0.15, 0), U = q.attributes.uv, P = q.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i) / p.size[0], P.getZ(i) / p.size[1]); return [q, p.map] as const; };
  const at = (x: number, z: number, sx = 1, sz = 1, turn = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(UP, turn), new THREE.Vector3(sx, 1, sz));
  const [road, asphalt] = flat(PX, PZ, 0, "asphalt"), [walk, stone] = flat(BLOCK.w, BLOCK.d, 0.18, "concrete"), lawn = new THREE.BoxGeometry(BLOCK.w - 8, 0.3, BLOCK.d - 8).translate(0, 0.1, 0);
  copies(road, toon({ map: asphalt, relief: 0.6, color: "#fff4ee", shade: "#8d84a4" }), cells.map((c) => ({ m: at(c.x, c.z) })), false); copies(walk, toon({ map: stone, relief: 0.35 }), cells.map((c) => ({ m: at(c.x, c.z) })), false);
  copies(lawn, toon({ color: "#86c048", shade: "#4f8a4a", coat: "leaf" }), cells.filter((c) => c.park).map((c) => ({ m: at(c.x, c.z) })), false);
  const paintLine = toon({ color: "#fff6e2", flat: true }), dash = new THREE.BoxGeometry(1, 0.02, 1).translate(0, 0.03, 0), close = cells.filter((c) => gap(c.x, c.z) < 420), L: { m: THREE.Matrix4 }[] = [];
  for (const c of close) {
    for (let a = -BLOCK.w / 2 + 12; a < BLOCK.w / 2 - 8; a += 9) L.push({ m: at(c.x + a, c.z + PZ / 2, 4, 0.28) });
    for (let a = -BLOCK.d / 2 + 12; a < BLOCK.d / 2 - 8; a += 9) L.push({ m: at(c.x + PX / 2, c.z + a, 0.28, 4) });
    for (let a = -6.5; a <= 6.6; a += 1.45) for (const q of [-1, 1]) { L.push({ m: at(c.x + PX / 2 + a, c.z + q * (BLOCK.d / 2 - 3), 0.7, 3.4) }); L.push({ m: at(c.x + q * (BLOCK.w / 2 - 3), c.z + PZ / 2 + a, 3.4, 0.7) }); }
  }
  copies(dash, paintLine, L, false);
  // trees along the kerbs and in the parks
  const wood: [number, number, number][] = [];
  for (const c of cells) {
    if (gap(c.x, c.z) > (c.park ? 700 : 260)) continue;
    if (c.park) for (let i = 0; i < 26; i++) wood.push([c.x + (r() - 0.5) * (BLOCK.w - 18), c.z + (r() - 0.5) * (BLOCK.d - 18), 8 + 5 * r()]);
    else for (const q of [-1, 1]) for (let a = -BLOCK.w / 2 + 8; a < BLOCK.w / 2 - 6; a += 19) wood.push([c.x + a + 3 * r(), c.z + q * (BLOCK.d / 2 - 1.6), 6 + 2.5 * r()]);
    if (!c.park) for (const q of [-1, 1]) for (let a = -BLOCK.d / 2 + 10; a < BLOCK.d / 2 - 8; a += 17) wood.push([c.x + q * (BLOCK.w / 2 - 1.6), c.z + a + 3 * r(), 6 + 2.5 * r()]);
  }
  const spots = wood.filter((q) => !o.clear?.some((c) => Math.hypot(q[0] * S - c[0], q[1] * S - c[1]) < c[2]));
  g.add(plants(["maple_far", "gum_far"], spots.length, 9, (i) => ({ p: [spots[i][0], 0.15, spots[i][1]], h: spots[i][2] })));
  // the country round it, closed by hills
  const rise = hills({ flat: R * 1.06, rise: 700, h: 175, freq: 0.0012 });
  g.add(land({ paint: "earth", color: "#9fcf6a", shade: "#5f9a5a", size: R * 4.4, cells: 150, height: (x, z) => rise(x, z) - 0.45 }));
  // the traffic: on the streets nearest the path, every lane with one speed, so nobody drives into anybody
  const X = way.map((q) => q[0]), Z = way.map((q) => q[1]), span = (a: number[], P: number, more: number) => { const k0 = Math.round(Math.min(...a) / P) - more, k1 = Math.round(Math.max(...a) / P) + more; return Array.from({ length: k1 - k0 + 1 }, (_, i) => (k0 + i) * P); }, mid = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2];
  const lanes = [...span(X, PX, 0).map((at) => ({ at, along: false })), ...span(Z, PZ, 0).map((at) => ({ at, along: true }))].flatMap((l) => [1, -1].map((side) => ({ ...l, side, v: 8 + 5 * r(), s: r() }))), LEN = 1100, n = o.cars ?? 120, each = Math.ceil(n / lanes.length);
  const cars = Array.from({ length: n }, (_, i) => ({ l: lanes[i % lanes.length], s: (Math.floor(i / lanes.length) + 0.5 * r()) / each }));
  const fleet = (["sedan", "pickup", "bus"] as const).map((name, k) => ({ L: cars.filter((_, i) => (i % 17 === 8 ? 2 : i % 2) === k), m: many(name, n) })); fleet.forEach((f) => g.add(f.m));
  const live = (t: number) => fleet.forEach(({ L: list, m }) => m.at((i) => {
    if (!list[i]) return null;
    const { l, s } = list[i], a = l.side * ((((s + l.s) * LEN + l.v * t) % LEN) - LEN / 2), off = 4.2 * l.side, k = Math.max(0.001, Math.min(1, (LEN / 2 - Math.abs(a)) / 30)); // far away it grows in and out, nothing pops
    return M.compose(l.along ? new THREE.Vector3(mid[0] + a, 0.02, l.at + off) : new THREE.Vector3(l.at - off, 0.02, mid[1] + a), Q.setFromAxisAngle(UP, l.along ? (l.side * PI) / 2 : l.side > 0 ? 0 : PI), ONE.setScalar(k));
  }));
  live(0); g.scale.setScalar(S);
  return Object.assign(new THREE.Group().add(g), { live, count: { buildings: houses.length, triangles: Math.round(drawn), kept: Math.round(kept), calls } });
};
