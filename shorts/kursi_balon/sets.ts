// Kursi balon · THE PLACES. Metres, y up. The flying chair stays where it is; the world under it moves (`ground.position.y`), so the camera can stay with the sitter.
import * as THREE from "three";
import { DAY, SUNSET, toon, type Look, type V3 } from "../../kit/toon/look";
import { city } from "../../kit/toon/city";
import { model } from "../../kit/toon/models";
import { contact, crate } from "../../kit/toon/props";
import { telegraph } from "../../kit/toon/places";
import { groundGrid } from "../../kit/toon/grass";
import { put } from "../../kit/toon/player";
import { cloud, skyDome } from "../../kit/toon/world";
import { rng } from "../../kit/toon/tex";
import { catenary } from "../../kit/rope";

const PI = Math.PI, v = (p: V3) => new THREE.Vector3(...p), clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const CHAIR: V3 = [1.0, 0, -5.9], CAR: V3 = [3.75, 0, -7.2], CAR_RY = 0.3 - PI / 2, MATE: V3 = [-0.75, 0, -6.35],
  /** the front bumper, where the chair is tied */ HITCH: V3 = [CAR[0] + 1.6 * Math.sin(CAR_RY), 0.27, CAR[2] + 1.6 * Math.cos(CAR_RY)],
  /** the crate with the provisions, from the chair, and what lies on it */ CRATE: V3 = [0.64, 0, 0.42], LOAD: Record<"sandwich" | "photo_camera" | "air_pistol", { p: V3; r: V3 }> = { sandwich: { p: [-0.08, 0.36, -0.06], r: [0, 0.5, 0] }, photo_camera: { p: [0.12, 0.36, -0.04], r: [0, -0.3, 0] }, air_pistol: { p: [0.02, 0.382, 0.09], r: [0, -1.15, PI / 2] } };
export const NOON: Look = { ...DAY, sun: [0.5, 0.72, 0.55] };
/** over the sea of clouds: the haze is white, so it melts into the sky without a line */
export const OVER: Look = { ...NOON, fog: "#f3ebe4", sky: [[0, "#f3ebe4"], [0.05, "#f1ebe6"], ...NOON.sky.slice(2)] as Look["sky"] };
/** five kilometres up: the air is thin and the sky deep blue */
export const HIGH: Look = { ...DAY, sun: [0.45, 0.62, 0.65], shade: "#8f8fc4", sky: [[0, "#e9f3ff"], [0.04, "#cfe6fb"], [0.1, "#9fcdf6"], [0.18, "#6aaeee"], [0.3, "#3f8ce0"], [0.5, "#2b6fce"], [0.75, "#1f55b0"], [1, "#183f92"]], fog: "#dcebfb", fogD: [60, 620] };
export const EVENING: Look = { ...SUNSET, sun: [0.66, 0.5, 0.42], fogD: [30, 420] };
/** the same street a moment later, without a lamp */
export const DARK: Look = { ...EVENING, lit: "#9d92c4", shade: "#54488a", cast: "#6a62a0", fog: "#6d5a94", sky: [[0, "#e07a72"], [0.03, "#c4607a"], [0.09, "#8f4a86"], [0.16, "#643c88"], [0.25, "#442f7e"], [0.35, "#30246c"], [0.46, "#231b58"], [1, "#171242"]], character: { light: "#dcd2ee", shade: "#a493c6", ink: "#241628" } };

// ---------- the flying chair ----------
/** 42 balloons and where they hang: each on its own line, the lines meet in four knots round the sitter's head. Pushed apart until none is inside another */
export const N = 42, KNOT: V3 = [0, 1.95, -0.05], KNOTS: V3[] = [[-0.34, 1.95, 0.12], [0.34, 1.95, 0.12], [-0.34, 1.95, -0.3], [0.34, 1.95, -0.3]];
export const TINTS = ["#ee3f2b", "#ffb61e", "#2f86e8", "#fff4e2", "#35b86b", "#f47a2a"], tint = (i: number) => (i * 5 + (i >> 2)) % 6;
export const cluster = (() => {
  const G = 2.39996, p = Array.from({ length: N }, (_, i) => { const y = 1 - (i + 0.5) / N * 1.25, r = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.cos(i * G) * r * 1.25, 2.35 + y * 1.6, Math.sin(i * G) * r * 1.25); }), R = p.map((_, i) => 0.4 + 0.045 * Math.sin(i * 7.3)), d = new THREE.Vector3();
  for (let k = 0; k < 260; k++) {
    p.forEach((a) => a.lerp(d.set(0, 2.45, 0), 0.012));
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { d.subVectors(p[i], p[j]); const gap = R[i] + R[j] - d.length(); if (gap > 0) { d.setLength(gap / 2); p[i].add(d); p[j].sub(d); } }
  }
  return p.map((q, i) => ({ p: q, r: R[i] }));
})();
/** the middle of balloon i, from the seat's floor */
export const middle = (i: number): V3 => cluster[i].p.clone().add(v(KNOT)).toArray();

/** the line of balloon i from its knot to its neck, led up the middle of the bunch and round every other balloon in its way */
const clear = (a: THREE.Vector3, b: THREE.Vector3, i: number) => {
  const L = Array.from({ length: 15 }, (_, k) => { const q = a.clone().lerp(b, k / 14), m = 1 - 0.75 * Math.sin((PI * k) / 14); return k % 14 ? q.set(q.x * m, q.y, q.z * m) : q; }), knot = v(KNOT), c = new THREE.Vector3(), d = new THREE.Vector3();
  for (let n = 0; n < 60; n++) {
    for (let k = 1; k < 14; k++) {
      L[k].lerp(d.addVectors(L[k - 1], L[k + 1]).multiplyScalar(0.5), 0.3);
      cluster.forEach((q, j) => { if (j !== i && (d.subVectors(L[k], c.addVectors(knot, q.p))).length() < q.r * 1.06) L[k].copy(c).add(d.setLength(q.r * 1.06)); });
    }
  }
  return L;
};
const twineMat = new Map<string, THREE.Material>(), twine = (color: string) => twineMat.get(color) ?? twineMat.set(color, toon({ color })).get(color)!;
const tube = (pts: THREE.Vector3[], r: number, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6);
/** a rope that is laid anew every frame */
export const cord = (color: string, r: number) => {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), twine(color));
  m.userData.noInk = true; m.frustumCulled = false; m.castShadow = true;
  return Object.assign(m, { lay: (pts: V3[] | null) => { m.visible = !!pts; if (pts) { m.geometry.dispose(); m.geometry = tube(pts.map(v), r, 28); } }, hang: (a: V3, b: V3, sag: number) => { m.visible = true; m.geometry.dispose(); m.geometry = tube(catenary(v(a), v(b), sag, 12), r, 28); } });
};
/** a balloon that bursts: its skin flies off in curled rags, for half a second */
const burst = (color: string, seed: number) => {
  const r = rng(seed), n = 16, geo = new THREE.SphereGeometry(0.2, 5, 4, 0, 1.3, 0.8, 0.9), im = new THREE.InstancedMesh(geo, toon({ color, side: THREE.DoubleSide }), n), q = new THREE.Object3D(), S = Array.from({ length: n }, () => ({ d: new THREE.Vector3(r() - 0.5, r() - 0.4, r() - 0.5).normalize(), v: 3 + 4 * r(), w: 6 + 14 * r(), s: 0.5 + 0.8 * r() }));
  im.frustumCulled = false; im.userData.noInk = true; im.castShadow = false;
  return Object.assign(im, { at: (a: number) => { im.visible = a >= 0 && a < 0.75; if (!im.visible) return; S.forEach((s, i) => { const out = (1 - Math.exp(-a * 5)) / 5; q.position.copy(s.d).multiplyScalar(0.25 + s.v * out); q.position.y -= 3.5 * a * a; q.rotation.set(s.w * a, s.w * a * 0.7 + i, i); q.scale.setScalar(s.s * clamp((0.75 - a) / 0.35)); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true; } });
};

/** where the chair is: its floor, its turn, and how it swings about a point `pivot` over the floor (roll = sideways, pitch = forward) */
export interface Ride { p: V3; ry?: number; roll?: number; pitch?: number; pivot?: number }
export const rideM = (r: Ride) => {
  const c = r.pivot ?? 3, m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r.pitch ?? 0, r.ry ?? 0, r.roll ?? 0, "YXZ"));
  return new THREE.Matrix4().makeTranslation(r.p[0], r.p[1] + c, r.p[2]).multiply(m).multiply(new THREE.Matrix4().makeTranslation(0, -c, 0));
};
/** the chair with everything on it: the seat's floor at the origin, the sitter looks to +Z */
export const rig = (pops: number[] = []) => {
  const g = new THREE.Group(), body = new THREE.Group(), chair = model("lawn_chair", { px: 3, line: 1.2, angle: 40 }), foot0 = v(KNOT), Y = new THREE.Vector3(0, 1, 0);
  g.add(body); body.add(chair); g.matrixAutoUpdate = false;
  const balloons = cluster.map(({ p, r }, i) => {
    const b = model("balloon", { px: 3, line: 0, mats: { balloon: toon({ color: TINTS[tint(i)], spec: 1 }) } }), up = p.clone().normalize(), foot = foot0.clone().add(p).addScaledVector(up, -0.72 * r * 2), own = KNOTS.map(v).sort((a, c) => a.distanceTo(foot) - c.distanceTo(foot))[0], turn = new THREE.Quaternion().setFromUnitVectors(Y, up);
    b.position.copy(foot);
    const line = new THREE.Mesh(tube(clear(own, foot, i), 0.005), twine("#f4ead6")); line.userData.noInk = true; line.castShadow = false;
    body.add(b, line);
    return { b, line, up, foot, turn, r };
  });
  const gloves: THREE.Object3D[] = [], rags = pops.map((i) => { const x = burst(TINTS[tint(i)], i); x.position.set(...middle(i)); body.add(x); return x; });
  const ties = [...([[-0.27, 0.62, 0.24], [0.27, 0.62, 0.24], [-0.25, 0.93, -0.35], [0.25, 0.93, -0.35]] as V3[]).map((c, i) => [c, KNOTS[i], 0] as const), ...[[0, 1], [1, 3], [3, 2], [2, 0]].map(([a, b]) => [KNOTS[a], KNOTS[b], 0.02] as const)];
  ties.forEach(([a, b, s]) => { const m = new THREE.Mesh(tube(catenary(v(a), v(b), s, 8), 0.011), twine("#c99a58")); m.userData.noInk = true; body.add(m); });
  const jugs = Array.from({ length: 13 }, (_, i) => {
    const side = i < 5 ? -1 : i < 10 ? 1 : 0, k = i % 5, j = put(model("water_jug", { px: 2.4, line: 1, angle: 50 }), side ? [side * (0.42 + 0.09 * (k % 2)), 0, (side > 0 ? 0.02 : 0.3) - (side > 0 ? 0.13 : 0.17) * k] : [-0.18 + 0.18 * (i - 10), 0, -0.52], side > 0 ? PI : 0.6 * k), tie = cord("#c99a58", 0.006), top: V3 = side ? [side * 0.28, 0.6, (side > 0 ? 0.05 : 0.2) - 0.1 * k] : [-0.18 + 0.18 * (i - 10), 0.38, -0.25];
    tie.hang(top, [j.position.x, 0.26, j.position.z], 0.03);
    body.add(j, tie);
    return Object.assign(j, { tie, top, home: j.position.toArray() as V3 });
  });
  return Object.assign(g, {
    body, chair, jugs, balloons,
    /** hands = 0 balloons, 1 white gloves, for each of the 42; burst = the second each balloon of `pops` bursts; pull = how far balloon i strains on its line (m); loose = balloons that are not tied yet */
    play: (r: Ride, t: number, o: { hands?: (i: number) => number; burst?: number[]; pull?: (i: number) => number; hide?: (i: number) => boolean } = {}) => {
      g.matrix.copy(rideM(r)); g.matrixWorldNeedsUpdate = true;
      balloons.forEach(({ b, line, up, foot, turn, r: R }, i) => {
        const k = pops.indexOf(i), age = k < 0 ? -1 : t - (o.burst?.[k] ?? 1e9), h = clamp(o.hands?.(i) ?? 0), dead = age >= 0 || !!o.hide?.(i), q = o.pull?.(i) ?? 0;
        if (k >= 0) rags[k].at(age);
        // just before it bursts the skin gives a little under the pellet
        b.visible = !dead && h < 0.98; line.visible = !dead;
        const sway = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.035 * Math.sin(t * 1.3 + i), 0, 0.035 * Math.sin(t * 1.1 + i * 2.1)));
        b.quaternion.copy(sway).multiply(turn);
        b.position.copy(foot).addScaledVector(up, q);
        b.scale.setScalar(Math.max(0.001, R * 2 * (1 - h) * (1 + 0.008 * Math.sin(t * 2 + i))));
        if (h > 0 && !gloves[i]) { const m = model("glove_fist", { px: 2.8, line: 1, angle: 70, mats: { cuff: toon({ color: TINTS[tint(i)], spec: 0.6 }) } }); body.add(m); gloves[i] = m; }
        if (gloves[i]) { const m = gloves[i], s = h < 1 ? h * (1 + 0.5 * Math.sin(PI * h)) : 1; m.visible = h > 0.02 && !dead; m.scale.setScalar(Math.max(0.001, s * R * 2.05)); m.position.copy(foot).addScaledVector(up, 0.1 + q); m.quaternion.copy(sway).multiply(turn).multiply(new THREE.Quaternion().setFromAxisAngle(Y, 0.7 * Math.sin(i * 3.1))); }
      });
    },
  });
};

/** the land far away, seen from high up: it rises into the haze as far as the eye, so there is ground up to the horizon at every height. at(h) = the ground is h metres below */
const farLand = (color: string) => {
  const m = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(330, -1), new THREE.Vector2(860, 0)], 72), toon({ color, side: THREE.DoubleSide }));
  m.userData.noInk = true; m.castShadow = m.receiveShadow = false; m.frustumCulled = false;
  return Object.assign(m, { at: (h: number) => { m.visible = h > 4; m.scale.y = Math.max(0.01, h); } });
};

// ---------- 1 · the front lawn ----------
const fence = (from: V3, n: number, ry: number) => {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) g.add(put(model("picket_fence", { px: 2.4, line: 1, angle: 40 }), [i * 1.44 + 0.72, 0, 0]));
  return put(g, from, ry);
};
/** house, fence, the car the chair is tied to. userData.ground = all that stays behind when the chair flies */
export const halaman = () => {
  const g = new THREE.Group(), ground = new THREE.Group(), town = city("village", { clear: [[CHAIR[0], CHAIR[2], 6]] }), car = put(model("pickup", { px: 2.6, line: 1.5 }), CAR, CAR_RY), box = put(crate({ w: 0.46, h: 0.36, d: 0.36 }), [CHAIR[0] + CRATE[0], 0, CHAIR[2] + CRATE[2]], 0);
  town.position.y = -town.ground;
  car.scale.setScalar(0.55);
  ground.add(town, car, box, contact(CAR[0], CAR[2], 1.25, 0.012, 0.4, 0.7), contact(CHAIR[0] + CRATE[0], CHAIR[2] + CRATE[2], 0.34, 0.012, 0.36), contact(MATE[0], MATE[2], 0.34, 0.012, 0.3), fence([-0.35, 0, -4.3], 3, PI / 2 - 0.12));
  // clouds the chair passes on its way up
  ([[-9, 22, -19, 9, 1], [10, 30, -20, 11, 2], [-13, 41, -14, 9, 3], [8, 52, -24, 13, 1], [-10, 66, -18, 12, 2], [14, 78, -20, 12, 3], [-15, 92, -22, 15, 1], [9, 106, -17, 11, 2], [-9, 122, -21, 13, 3], [16, 134, -24, 15, 1]] as const).forEach(([x, y, z, w, n]) => ground.add(cloud([CHAIR[0] + x, y, CHAIR[2] + z], w, n)));
  const land = farLand("#5f9a5a");
  g.add(ground, land, skyDome());
  return Object.assign(g, { userData: { ground, town, car, land } });
};

// ---------- clouds from above ----------
const billow = (x: number, z: number) => 2.1 * Math.abs(Math.sin(0.105 * x + 1.3 * Math.sin(0.07 * z)) * Math.sin(0.098 * z + 1.1 * Math.sin(0.061 * x + 1))) + 0.9 * Math.abs(Math.sin(0.27 * x + Math.sin(0.19 * z)) * Math.sin(0.25 * z + Math.sin(0.23 * x))) + 0.3 * Math.abs(Math.sin(0.71 * x + z * 0.2) * Math.sin(0.66 * z));
/** a sea of clouds to the horizon, its tops about 2 m over its origin */
const deck = () => {
  const rim = (x: number, z: number) => 1 - clamp((Math.hypot(x, z) - 95) / 45), /* flat and even at the edge of the grid, whose last cells are drawn out to the horizon */ geo = groundGrid(300, 260, (x, z) => 1.2 + (billow(x, z) - 1.2) * rim(x, z)), g = new THREE.Group(), r = rng(4);
  geo.computeVertexNormals();
  const p = geo.attributes.position, tone = new Float32Array(p.count * 3), low = new THREE.Color("#a9b4e6"), top = new THREE.Color("#ffffff"), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) q.lerpColors(low, top, clamp(p.getY(i) / 1.7) ** 0.7).toArray(tone, 3 * i);
  geo.setAttribute("color", new THREE.BufferAttribute(tone, 3));
  const m = new THREE.Mesh(geo, toon({ color: "#ffffff", shade: "#b4b4e2", vertexColors: true }));
  m.userData.noInk = true; m.receiveShadow = false; // a shadow so far down reads as a stain
  g.add(m);
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = 26 + 100 * r(), w = 8 + 16 * r(); g.add(cloud([Math.cos(a) * d, 0.6 + w * 0.14, Math.sin(a) * d], w, 1 + (i % 3))); }
  return g;
};

// ---------- 2 · why it flies ----------
/** the big balloon is cut out of the bunch: R at rest, its neck at NECK; under it the gauge, far below the chair */
export const BIG = { R: 1.75, neck: [0, -2.52, 0] as V3 }, GAUGE: V3 = [0, -3.45, 0], BELOW: V3 = [0, -11.6, 0];
export const udara = () => {
  const g = new THREE.Group(), ground = new THREE.Group(), d = deck();
  d.position.y = -26;
  ground.add(d);
  ([[-12, 4, -16, 9, 1], [11, 9, -19, 11, 2], [-9, 15, -20, 10, 3], [13, 21, -17, 10, 1], [-14, -7, -18, 12, 2], [12, -4, -21, 12, 3], [-11, 27, -22, 13, 2]] as const).forEach(([x, y, z, w, n]) => ground.add(cloud([x, y, z], w, n)));
  const land = farLand("#dfe4fa");
  g.add(ground, land, skyDome());
  return Object.assign(g, { userData: { ground, land } });
};
/** the see-through balloon; scale it by `grow` about its neck */
export const glassBalloon = () => {
  const g = new THREE.Group(), back = toon({ color: "#f0503c", opacity: 0.55, side: THREE.BackSide, glow: 0.4 }), front = toon({ color: "#f0503c", opacity: 0.26, spec: 1, glow: 0.2 }), src = model("balloon", { px: 3.4, line: 0, mats: { balloon: front } });
  for (const m of [back, front]) m.depthWrite = false;
  const inner: THREE.Mesh[] = [];
  src.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && me.material === front) inner.push(me); });
  inner.forEach((me) => { me.renderOrder = 6; me.castShadow = false; const b = new THREE.Mesh(me.geometry, back); b.renderOrder = -3; b.castShadow = false; b.userData = { noInk: true }; me.add(b); });
  src.scale.setScalar(2 * BIG.R);
  g.add(src); g.position.set(...BIG.neck);
  return g;
};
/** the gauge in the line: needle(k) 0 = slack, 1 = strong; userData.dial = the disc the camera goes through */
export const gauge = () => {
  const g = model("pull_gauge", { px: 3, line: 1.4, angle: 40 }), n = g.getObjectByName("needle")!, dial = new THREE.Mesh(new THREE.CircleGeometry(0.36, 48).translate(0, 0, 0.066), toon({ color: "#faf3dc", opacity: 0 }));
  dial.userData.noInk = true;
  g.add(dial);
  return Object.assign(g, { dial, knob: g.getObjectByName("knob")!, needle: (k: number) => { n.rotation.z = 1.0 - 2.3 * k; } });
};

// ---------- 3 · five kilometres up ----------
export const atas = () => {
  const g = new THREE.Group(), ground = new THREE.Group();
  ground.add(deck());
  ([[-10, 5.5, -9, 5, 1], [9, 8.5, -11, 6, 2], [-6, 11.5, -13, 5, 3], [11, 3.6, -8, 5, 1]] as const).forEach(([x, y, z, w, n]) => ground.add(cloud([x, y, z], w, n)));
  const land = farLand("#dfe4fa");
  g.add(ground, land, skyDome());
  return Object.assign(g, { userData: { ground, land } });
};

// ---------- 4 · the street at sunset ----------
/** the wire that crosses the street, W over it; the chair ends FLOOR over the street */
export const FLOOR = 1.1, W = FLOOR + 2.55;
export const kota = () => {
  const g = new THREE.Group(), ground = new THREE.Group(), town = city("town", { hills: 38, clear: [[0, -5, 5], [0, 5, 5], [6, 5, 4], [6, -5, 4]] }), h = ((W + 0.32) / 6.81) * 7, car = put(model("car", { px: 2.6, line: 1.4 }), [-30, 0, -1.6], PI / 2), bar = put(model("siren_bar", { px: 2.4, line: 1.2, angle: 40 }), [0, 1.52, -0.1]);
  car.scale.setScalar(0.55);
  car.add(bar);
  // the red of the family car becomes the white of a patrol car
  car.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh || o.userData.paint !== "truck_paint") return; const c = new THREE.Vector3().setFromColor(new THREE.Color().fromArray(Object.values((me.material as THREE.ShaderMaterial).uniforms.uColor.value as object) as number[])); if (c.x > 2 * c.y && c.x > 0.3) me.material = toon({ color: "#f2f0ea", spec: 0.6 }); });
  const lines = telegraph([[-26, 0.1, -4.7], [-13, 0.1, -4.7], [0, 0.1, -4.7], [13, 0.1, -4.7], [26, 0.1, -4.7]], h), over = put(model("telegraph", { px: 2, line: 0, angle: 180 }), [0, 0.1, 4.7]);
  over.scale.setScalar(h / 7);
  ground.add(town, lines, over, car);
  // every window and lamp by itself, so the light can go out house by house
  const lit = toon({ color: "#ffd27c", glow: 0.94 }), dim = toon({ color: "#ffb765", glow: 0.86 }), off = toon({ color: "#2f3358", spec: 0.6 }), lamp = toon({ color: "#fff0b8", glow: 1 }), panes: { m: THREE.Mesh; on: THREE.Material; x: number }[] = [], c = new THREE.Vector3();
  town.updateMatrixWorld(true);
  const r = rng(12);
  town.traverse((o) => {
    const me = o as THREE.Mesh, k = /^(far_|prop_)?(glass|lamp)_/.exec(me.name);
    if (!me.isMesh || !k || me.userData.isInk) return;
    me.geometry.computeBoundingSphere();
    c.copy(me.geometry.boundingSphere!.center).applyMatrix4(me.matrixWorld);
    panes.push({ m: me, on: k[2] === "lamp" ? lamp : r() < 0.3 ? dim : lit, x: Math.abs(c.x) });
  });
  g.add(ground, skyDome());
  return Object.assign(g, { userData: { ground, town, car, bar, panes, /** age = seconds since the light went: the dark runs down the street */ power: (age: number) => panes.forEach((p) => { p.m.material = age > 0 && age * 90 > p.x ? off : p.on; }) } });
};
