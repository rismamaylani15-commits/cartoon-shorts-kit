// Cannonballs example · THE FILM: four places of the reference style in 15 s. A shot = a set, a light, a camera path, actors with key poses, and effects on their second.
import * as THREE from "three";
import { CABIN, DAY, DUSK, EMBER, mixLook, mountSun, setLook, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { renderToon } from "../../kit/toon/ao";
import { inkAll, inkHour } from "../../kit/toon/ink";
import { signFonts } from "../../kit/toon/tex";
import { breach, contact, crate, ironBall, kettle, tankard } from "../../kit/toon/props";
import { blast, flash, halo, smoke, sparks, splinters, type Fx } from "../../kit/toon/fx";
import { stageActors, toD } from "../../kit/drawn/stage";
import { perform, settle, swing, type Script } from "../../kit/drawn/perform";
import { CAST } from "../../kit/drawn/cast";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Pose3 } from "../../kit/character/skeleton";
import { kick, pathAt, type Station } from "../../kit/camera/moves";
import { battery, bay, farShip, hold, pirateDeck } from "./sets";
import type { Caption } from "../../kit/toon/ToonFilm";

export const FPS = 30,
  WIDTH = 1080,
  HEIGHT = 1920;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  D = (x: number, z: number): [number, number] => [x * 2, z * 2];
type Actor = {
  style: DrawnStyle;
  script: Script;
  /** hands on a moving thing: changes the pose after the body has moved */ fix?: (p: Pose3, t: number) => Pose3;
};
interface Shot {
  len: number;
  set: "deck" | "hold" | "fort";
  look: (t: number) => Look;
  cam: Station[];
  hits?: { t: number; px: number }[];
  actors: Actor[];
  build?: (g: THREE.Group, set: THREE.Group) => (t: number, actors: Pose3[]) => Glow[] | void;
  focus: V3;
  r?: number;
}
const st = (t: number, pos: V3, target: V3, fov: number): Station => ({ f: t * FPS, pos, target, fov }) as Station;
const at = (o: THREE.Object3D, p: V3, ry = 0) => {
  o.position.set(...p);
  o.rotation.y = ry;
  return o;
};
const run = (fx: [Fx, number][]) => (t: number) => fx.forEach(([f, t0]) => f.at(t - t0));

// ---------- 1 · day: a broadside comes through the rail ----------
const HITS = [0.95, 1.2, 1.5];
const broadside: Shot = {
  len: 3.5,
  set: "deck",
  look: () => DAY,
  focus: [-0.9, 0.6, -1.6],
  r: 5,
  cam: [
    st(0, [-0.95, 1.6, 1.75], [-0.86, 1.2, -4], 62),
    st(1.0, [-0.94, 1.48, 1.62], [-0.9, 1.1, -3], 63),
    st(3.5, [-0.55, 1.6, 2.5], [-0.72, 1.05, -2.7], 63),
  ],
  hits: HITS.map((t) => ({ t, px: 16 })),
  actors: [
    {
      style: CAST.purplePirate,
      script: {
        seed: 4,
        keys: [
          { t: 0, at: D(-0.3, -1.5), turn: -2.5, weight: 0.5, handR: [0.4, -0.05, 0.12], face: { eyes: "dot", mouth: "line" }, head: { turn: 0.3 } },
          {
            t: 0.97,
            turn: -0.45,
            k: 1.7,
            hip: 1.05,
            handR: [0.62, 1.25, 0.05],
            handL: [-0.6, 1.3, 0.05],
            elbowR: [1, -0.4, 0],
            elbowL: [-1, -0.4, 0],
            lean: [-0.05, -0.16],
            head: { turn: -0.1 },
            face: { eyes: "O", mouth: "teeth", mouthScale: 1.1, brows: { ang: 0.3, height: 0.06 }, look: [-0.5, 0.3] },
          },
          {
            t: 1.9,
            at: D(0.02, -1.05),
            turn: 0.45,
            hip: 1.0,
            lean: [0.05, 0.12],
            handR: [0.5, 1.0, 0.25],
            handL: [-0.5, 1.12, 0.2],
            face: { eyes: "O", mouth: "wavy", brows: { ang: 0.34, height: 0.06 }, look: [0.4, 0.1] },
          },
        ],
        hits: HITS.map((t) => ({ t: t + 0.02, dir: [0.35, 0.7] as [number, number], k: 0.85 })),
        jumps: [{ t: 1.12, h: 0.26 }],
      },
    },
    {
      style: CAST.gunner,
      script: {
        seed: 9,
        keys: [
          { t: 0, at: D(-1.52, -1.15), turn: -2.3, face: { eyes: "lid", mouth: "line" } },
          {
            t: 1.05,
            turn: 0.5,
            k: 1.6,
            hip: 0.92,
            handR: [0.25, 0.95, 0.35],
            handL: [-0.25, 1.0, 0.35],
            lean: [0, 0.2],
            face: { eyes: "chevron", mouth: "wavy" },
          },
        ],
        hits: [{ t: 1.22, dir: [0.8, 0.4], k: 1.1 }],
      },
    },
  ],
  build: (g) => {
    const ship = at(farShip({ L: 30, stripe: "#c9942e", hull: "#2b2428", flag: "us" }), [8, -2.7, -62], 0.12),
      far = Array.from({ length: 3 }, (_, i) => {
        const s = smoke({ R: 2.2, n: 12, seed: 5 + i, dir: [0.2, 0.05, 1], life: 5, rise: 0.4 });
        s.position.set(1 + i * 6.5, 0.2, -58);
        return s;
      });
    const holes = [
        [-1.15, 0.52, 0.34],
        [-2.35, 0.6, 0.3],
        [-0.42, 0.5, 0.32],
      ].map(([x, y, R], i) => {
        const b = breach(R, 3 + i, "#2aa3c4");
        b.position.set(x, y, -2.56);
        return b;
      }),
      bits = holes.map((h, i) => {
        const s = splinters({ n: 120, seed: 21 + i, v: 2.8, dir: [0.05, 0.55, 0.45], floor: -h.position.y + 0.02, size: 0.17 });
        s.position.copy(h.position).setZ(-2.45);
        return s;
      }),
      dust = holes.map((h, i) => {
        const s = smoke({ R: 0.26, n: 7, a: 0.55, seed: 3 + i, dir: [0, 0.35, 0.9], life: 1.1, top: "#eef6fb", low: "#a9c6da" });
        s.position.copy(h.position);
        return s;
      });
    g.add(ship, ...far, ...holes, ...bits, ...dust);
    const play = run([
      ...far.map((s, i) => [s, 0.25 + 0.16 * i] as [Fx, number]),
      ...bits.map((s, i) => [s, HITS[i]] as [Fx, number]),
      ...dust.map((s, i) => [s, HITS[i]] as [Fx, number]),
    ]);
    return (t) => {
      play(t);
      ship.position.y = -2.7 + 0.15 * Math.sin(t * 1.1);
      holes.forEach((h, i) => {
        const q = settle(t - HITS[i], 40, 0.6);
        h.visible = q > 0;
        h.scale.setScalar(Math.max(0.01, q));
      });
    };
  },
};

// ---------- 2 · below deck: a ball takes the mug out of his hand ----------
const MUG = 1.35,
  MUG_AT: V3 = [-0.12, 1.02, 0.78];
const toast: Shot = {
  len: 3.7,
  set: "hold",
  look: () => CABIN,
  focus: [0, 0.8, 0.3],
  r: 4,
  hits: [{ t: MUG, px: 20 }],
  cam: [
    st(0, [0.95, 1.2, 2.95], [-0.3, 1.02, -0.6], 66),
    st(1.25, [0.85, 1.12, 2.78], [-0.27, 1.05, -0.6], 66),
    st(1.9, [0.78, 0.98, 2.88], [-0.3, 1.18, -0.6], 70),
    st(3.7, [0.62, 1.05, 2.98], [-0.28, 1.12, -0.6], 68),
  ],
  actors: [
    {
      style: CAST.redPirate,
      script: {
        seed: 6,
        keys: [
          {
            t: 0,
            at: D(0.36, 0.5),
            turn: -0.42,
            weight: -0.7,
            feet: { width: 0.36 },
            handR: [0.62, 0.55, 0.42],
            handL: [-0.36, 0.22, 0.02],
            elbowL: [-1, 0, -0.2],
            elbowR: [0.5, -1, 0],
            face: { eyes: "lid", mouth: "smile", look: [-0.5, 0.1] },
            head: { turn: -0.15 },
          },
          { t: 0.45, handR: [0.78, 0.94, 0.5], lean: [0.08, 0.05], face: { eyes: "arc", mouth: "smile" }, head: { tilt: 0.05 } },
          {
            t: MUG,
            k: 1.8,
            handR: [0.62, 0.72, 0.34],
            lean: [-0.1, -0.12],
            hip: 1.08,
            face: { eyes: "O", mouth: "o", look: [-0.6, 0], brows: { ang: 0.05, height: 0.08 } },
            head: { turn: -0.35, tilt: -0.06 },
          },
          { t: 2.05, face: { eyes: "O", mouth: "line", look: [-0.5, -0.8] }, head: { turn: -0.2, dy: 0.03 }, lean: [0, -0.06] },
          { t: 2.7, hip: 1.17, handR: [0.6, 0.62, 0.42], lean: [0.02, 0.02], face: { eyes: "arc", mouth: "grin" }, head: { turn: 0.1, tilt: 0.07 } },
        ],
        hits: [{ t: MUG, dir: [0.7, 0.2], k: 0.8 }],
      },
    },
  ],
  build: (g) => {
    const mug = tankard(0.1),
      ball = ironBall(0.075),
      handle = new THREE.Group().add(
        tankard(0.1).children.length
          ? new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20, 3.5), (tankard(0.1).children[1] as THREE.Mesh).material)
          : new THREE.Group(),
      );
    inkAll(handle, { px: 3, edges: false });
    const star = flash({ R: 0.32 }),
      chips = splinters({ n: 34, seed: 8, v: 1.3, dir: [0, -0.25, 0.1], floor: -2.4, size: 0.06 }),
      hole = breach(0.17, 4, "#8fd0ec"),
      dent = breach(0.15, 9, "#3a1c0c"),
      beer = new THREE.Group(),
      foam = new THREE.Group();
    hole.position.set(-1.55, 1.3, -3.12);
    star.position.set(...MUG_AT);
    chips.position.set(-0.31, 2.42, 0.64);
    dent.position.set(-0.31, 2.445, 0.64);
    dent.rotation.x = Math.PI / 2; // it faces down
    const col = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.03, 0],
          [0.05, 0.05],
          [0.045, 0.3],
          [0.075, 0.55],
          [0.085, 0.72],
          [0, 0.74],
        ].map(([a, b]) => new THREE.Vector2(a, b)),
        26,
      ),
      toon({ color: "#e8961e", spec: 0.9 }),
    );
    const fm = toon({ color: "#fff6e4" });
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), fm);
      b.position.set(0.055 * Math.cos(i * 2.4), 0.73 + 0.02 * (i % 3), 0.055 * Math.sin(i * 2.4));
      foam.add(b);
    }
    beer.add(col, foam);
    inkAll(beer, { px: 3, edges: false });
    beer.position.set(-0.72, 0.86, 0.5);
    g.add(mug, ball, handle, star, chips, hole, dent, beer);
    return (t, [p]) => {
      const h: V3 = [p.handR[0] / 2, p.handR[1] / 2, p.handR[2] / 2],
        a = t - MUG,
        stuck = 0.28; // s: the mug flies up and stays in the ceiling
      mug.visible = true;
      handle.visible = a >= 0;
      handle.position.set(h[0] - 0.02, h[1], h[2] + 0.01);
      handle.rotation.set(0, 0, -2.0);
      if (a < 0) {
        mug.position.set(h[0] - 0.13, h[1] - 0.11, h[2] + 0.02);
        mug.rotation.set(0, 0, 0.02);
      } else {
        const q = Math.min(a, stuck);
        mug.position.set(MUG_AT[0] - 0.12 - 0.25 * q, MUG_AT[1] - 0.1 + 6.2 * q - 4.9 * q * q, MUG_AT[2] - 0.5 * q);
        mug.rotation.set((0.5 * q) / stuck, 0, (0.55 * q) / stuck + 0.12 * swing(a - stuck, 22, 0.16));
      }
      const b = (t - MUG) * 16;
      ball.visible = Math.abs(t - MUG) < 0.17;
      ball.position.set(MUG_AT[0] - 0.1 - b * 0.42, MUG_AT[1] + 0.02 + b * 0.07, MUG_AT[2] - b * 0.95 * (b > 0 ? 1 : 0.3));
      hole.visible = a > 0.15;
      star.at(a);
      chips.at(a - stuck);
      dent.visible = a > stuck;
      const j = clamp((a - 0.12) / 0.2) * (1 - clamp((a - 1.5) / 0.5));
      beer.visible = j > 0.01;
      beer.scale.set(1 + 0.06 * Math.sin(t * 13), j * (1 + 0.07 * Math.sin(t * 9)), 1 + 0.06 * Math.cos(t * 13));
      foam.position.y = 0.02 * Math.sin(t * 15);
      return [{ pos: [0.2, 1.4, 1.2], color: "#ffb861", strength: 0.1, reach: 3.4 }];
    };
  },
};

// ---------- 3 · the beach battery: round shot goes into the furnace, the camera follows it in ----------
const heat: Shot = {
  len: 3.9,
  set: "fort",
  look: (t) => mixLook(DAY, EMBER, clamp((t - 2.3) / 0.8)),
  focus: [0, 0.8, 1.2],
  r: 6,
  cam: [
    st(0, [1.25, 1.62, 5.5], [-0.5, 1.12, 0], 62),
    st(1.7, [0.75, 1.4, 4.7], [-0.25, 1.1, 0], 60),
    st(2.9, [0.03, 1.14, 1.72], [0, 0.95, -2.2], 54),
    st(3.9, [0, 1.12, 1.18], [0, 0.88, -2.6], 58),
  ],
  actors: [
    {
      style: CAST.blueCap,
      script: {
        seed: 3,
        keys: [
          {
            t: 0,
            at: D(-0.92, 1.95),
            turn: 1.45,
            weight: -0.5,
            feet: { width: 0.2, stagger: 0.3 },
            lean: [0, 0.02],
            face: { eyes: "lid", mouth: "smirk", look: [0.6, 0.2] },
          },
          { t: 0.75, weight: 0.8, hip: 1.05, lean: [0, 0.26], feet: { stagger: 0.42 }, face: { eyes: "lid", mouth: "smile", look: [0.6, 0.3] } },
          { t: 1.75, hip: 1.17, weight: -0.4, lean: [0, -0.04], face: { eyes: "arc", mouth: "grin" }, turn: 1.0 },
        ],
      },
      fix: (p, t) => {
        const r = rod(t);
        return { ...p, handL: toD(mixV(r.a, r.b, 0.42)), handR: toD(mixV(r.a, r.b, 0.06)), elbowPoleL: [0, -1, 0.3], elbowPoleR: [-0.6, -0.8, 0.4] };
      },
    },
    {
      style: CAST.soldier,
      script: {
        seed: 12,
        keys: [
          {
            t: 0,
            at: D(0.98, 1.75),
            turn: -0.7,
            handR: [0.38, 0.2, 0.04],
            handL: [-0.38, 0.2, 0.04],
            face: { eyes: "lid", mouth: "lens", look: [-0.6, 0.1] },
            head: { turn: -0.2 },
          },
          {
            t: 1.2,
            head: { turn: -0.35, tilt: -0.05 },
            lean: [0, 0.05],
            face: { eyes: "lid", mouth: "smirk", look: [-0.7, 0.3], brows: { ang: -0.1, height: 0.01, lift: 0.06 } },
          },
        ],
      },
    },
  ],
  build: (g, set) => {
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1, 10), toon({ color: "#d8ad6a" })),
      cup = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 20), toon({ color: "#3d4152" })),
      ball = ironBall(0.1),
      rodG = new THREE.Group().add(wood, cup);
    inkAll(rodG, { px: 2.6, edges: false });
    const h = halo("#ff9a3c", 2.4, 0.32),
      sp = sparks({ n: 30, v: 0.5, dir: [0, 1, 0.1], life: 1.6, loop: true }),
      fires = Array.from({ length: 5 }, (_, i) => halo(i % 2 ? "#ffd27a" : "#ff8a2c", 0.4, 0.5));
    h.position.set(0, 1.0, -0.6);
    sp.position.set(0, 0.7, -0.4);
    fires.forEach((f, i) => f.position.set((i - 2) * 0.24, 0.68, 0.3 - i * 0.5));
    g.add(rodG, ball, h, sp, ...fires, contact(-0.92, 2.0, 0.3), contact(0.98, 1.75, 0.3));
    const balls = (set.userData.furnace as THREE.Group).userData.balls as THREE.Object3D[],
      z0 = balls.map((b) => b.position.z);
    return (t) => {
      const r = rod(t),
        a = new THREE.Vector3(...r.a),
        b = new THREE.Vector3(...r.b);
      wood.position.copy(a).lerp(b, 0.5);
      wood.scale.y = a.distanceTo(b);
      wood.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      cup.position.copy(b);
      cup.rotation.x = Math.PI / 2;
      const roll = clamp((t - 1.5) / 0.5);
      ball.position.set(b.x + 0.03, b.y + 0.07, b.z);
      ball.visible = roll <= 0;
      rodG.children.forEach((c) => {
        if (c !== wood && c !== cup) c.updateMatrix();
      });
      balls.forEach((q, i) => {
        q.position.z = z0[i] + (i === 0 ? 0.42 * (1 - settle(t - 1.5, 7, 0.9)) : 0);
        q.visible = i > 0 || roll > 0;
      });
      const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 11.3);
      (h.material as THREE.ShaderMaterial).uniforms.uA.value = 0.32 * fl;
      fires.forEach((f, i) => {
        const k = 0.7 + 0.3 * Math.sin(t * (11 + i * 2.3) + i * 2);
        f.scale.set(0.42 * k, 0.42 * k, 1);
        f.position.y = 0.66 + 0.04 * k;
      });
      sp.at(t + 1);
      return [{ pos: [0, 1.0, 1.0], color: "#ff8a3a", strength: 0.75 * fl, reach: 2.1 }];
    };
  },
};
const mixV = (a: V3, b: V3, q: number): V3 => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
/** the ladle: held at the hip, pushed through the door, pulled back */
const rod = (t: number) => {
  const q = settle(t - 0.8, 6.5, 0.92) - settle(t - 1.75, 6, 0.9),
    b = mixV([-0.22, 0.98, 1.45], [0.0, 0.86, 0.72], q),
    a = mixV([-1.12, 0.76, 2.08], [-0.8, 0.9, 1.95], q);
  return { a, b };
};

// ---------- 4 · dusk: the captain fires the gun ----------
const FIRE = 1.75,
  GUN: V3 = [1.2, 0, -1.72];
const fire: Shot = {
  len: 4.2,
  set: "deck",
  look: () => DUSK,
  focus: [0.3, 0.6, -1.4],
  r: 5,
  hits: [
    { t: FIRE, px: 30 },
    { t: 3.05, px: 6 },
  ],
  cam: [
    st(0, [0.12, 1.45, 1.75], [0.1, 1.1, -2.7], 60),
    st(1.5, [0.16, 1.6, 2.2], [0.24, 1.08, -2.7], 62),
    st(4.2, [0.1, 1.95, 2.5], [0.34, 1.12, -2.9], 63),
  ],
  actors: [
    {
      style: CAST.redPirate,
      script: {
        seed: 7,
        keys: [
          { t: 0, at: D(-0.42, -0.95), turn: 0.25, feet: { width: 0.3 }, face: { eyes: "O", mouth: "smirk", look: [0.7, 0.1] }, head: { turn: 0.3 } },
          {
            t: 0.7,
            hip: 0.72,
            feet: { width: 0.44 },
            lean: [-0.04, 0.16],
            bend: [0, 0.04],
            handR: [0.5, 1.34, 0.06],
            handL: [-0.5, 1.34, 0.06],
            elbowR: [1, 0.35, 0],
            elbowL: [-1, 0.35, 0],
            face: { eyes: "chevron", mouth: "wavy" },
            head: { turn: 0, dy: -0.03 },
          },
          {
            t: 2.75,
            hip: 1.12,
            feet: { width: 0.3 },
            lean: [0, 0],
            bend: [0, 0],
            handR: [0.44, 0.05, 0.16],
            handL: [-0.44, 0.05, 0.16],
            elbowR: [1, -0.1, -0.5],
            elbowL: [-1, -0.1, -0.5],
            turn: 0.5,
            face: { eyes: "arc", mouth: "smile" },
            head: { turn: 0.3 },
          },
        ],
        hits: [{ t: FIRE + 0.02, dir: [-0.8, 0.5], k: 1.1 }],
        jumps: [{ t: FIRE + 0.05, h: 0.16 }],
      },
    },
    {
      style: CAST.captain,
      script: {
        seed: 11,
        keys: [
          {
            t: 0,
            at: D(0.36, -1.35),
            turn: 0.95,
            handR: [0.35, 0.3, 0.3],
            handL: [-0.25, 0.75, 0.5],
            elbowL: [-0.6, -1, 0],
            face: { eyes: "lid", mouth: "smirk", look: [0.6, 0.2], brows: { ang: -0.25, height: -0.02 } },
          },
          {
            t: 1.0,
            turn: 1.25,
            handL: [-0.02, 0.62, 0.86],
            lean: [0, 0.16],
            hip: 1.1,
            face: { eyes: "chevron", mouth: "grin" },
            handR: [0.47, 1.28, 0.02],
          },
          { t: FIRE + 0.02, k: 1.5, handL: [-0.45, 0.95, 0.3], handR: [0.5, 1.3, 0.05], lean: [0, -0.2], face: { eyes: "chevron", mouth: "teeth" } },
          {
            t: 2.6,
            turn: 0.35,
            hip: 1.17,
            lean: [0, -0.05],
            handR: [0.4, 0.22, 0.02],
            handL: [-0.62, 1.2, 0.2],
            face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.9 },
          },
        ],
        hits: [{ t: FIRE + 0.03, dir: [-0.6, 0.7], k: 0.9 }],
      },
    },
  ],
  build: (g, set) => {
    const c = crate({ w: 0.62, h: 0.5, d: 0.42, text: ["ROUND", "SHOT"], straw: true }),
      pot = kettle(0.17),
      gun = (set.userData.guns as THREE.Group[])[1],
      ship = at(farShip({ L: 30, stripe: "#b98a2e", hull: "#2b2024", flag: "us" }), [19, -2.7, -78], 0.3);
    at(c, [-0.55, 0, -2.0], 0.12);
    at(pot, [-0.86, 0, -1.62]);
    const f = flash({ R: 1.0, color: "#ff9a3c" }),
      sm = smoke({ R: 0.62, n: 16, seed: 4, dir: [0, 0.1, -1], life: 3.2, top: "#f6e4e6", low: "#b98fa8", rise: 0.45 }),
      vent = smoke({ R: 0.16, n: 6, seed: 7, dir: [0, 1, 0.1], life: 1.2, top: "#f6e4e6", low: "#b98fa8", rise: 0.5 }),
      boom = blast({ R: 2.0, seed: 6, dir: [0, 0.6, 0.3] }),
      sp = sparks({ n: 18, v: 0.9, life: 0.4, loop: true }),
      h = halo("#ff9a3c", 0.55, 0.9),
      stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.62, 8), toon({ color: "#8a5a34" })),
      sG = new THREE.Group().add(stick),
      burn = halo("#ff9a4c", 6, 0.7);
    inkAll(sG, { px: 2.6, edges: false });
    f.position.set(GUN[0], 0.7, -3.15);
    sm.position.copy(f.position);
    vent.position.set(GUN[0], 0.92, -0.95);
    boom.position.set(15.5, 1.0, -74);
    burn.position.copy(boom.position);
    g.add(
      c,
      contact(-0.52, -1.95, 0.5),
      pot,
      contact(-0.84, -1.58, 0.26),
      ship,
      f,
      sm,
      vent,
      boom,
      sp,
      h,
      sG,
      burn,
      contact(-0.42, -0.92, 0.34),
      contact(0.36, -1.32, 0.3),
    );
    const z = gun.position.z;
    return (t, [, cap]) => {
      const a = t - FIRE;
      gun.position.z = z + 0.42 * swing(a, 7, 0.75) * 1.3;
      (gun.userData.barrel as THREE.Object3D).rotation.z = 0.05 * swing(a, 15, 0.3);
      f.at(a);
      sm.at(a);
      vent.at(a - 0.02);
      boom.at(t - 3.05);
      (burn.material as THREE.ShaderMaterial).uniforms.uA.value = 0.75 * clamp((t - 3.05) * 8) * (0.8 + 0.2 * Math.sin(t * 19));
      ship.position.y = -2.7 + 0.15 * Math.sin(t * 1.1);
      ship.rotation.z = 0.05 * swing(t - 3.05, 4, 0.2);
      const hd = new THREE.Vector3(...cap.handL).multiplyScalar(0.5),
        dir = new THREE.Vector3(0.62, a < 0 ? 0.12 : 0.7, 0.42).normalize(),
        tip = hd.clone().addScaledVector(dir, 0.42);
      stick.position.copy(hd).addScaledVector(dir, 0.13);
      stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      sp.position.copy(tip);
      h.position.copy(tip);
      sp.at(t + 1);
      const k = 0.8 + 0.2 * Math.sin(t * 23);
      (h.material as THREE.ShaderMaterial).uniforms.uA.value = 0.9 * k;
      return [
        { pos: [tip.x, tip.y, tip.z], color: "#ff8a2c", strength: 0.75 * k, reach: 1.5 },
        { pos: [GUN[0], 0.9, -2.9], color: "#ff9a3c", strength: 2.2 * clamp(1 - a / 0.3) * (a >= 0 ? 1 : 0), reach: 5 },
        { pos: [-0.86, 0.35, -1.55], color: "#ff8a2c", strength: 0.5 * k, reach: 1.1 },
      ];
    };
  },
};

export const SHOTS = [broadside, toast, heat, fire],
  STARTS = SHOTS.map((_, i) => SHOTS.slice(0, i).reduce((s, q) => s + q.len, 0)),
  FRAMES = Math.round(SHOTS.reduce((s, q) => s + q.len, 0) * FPS);
export const poseOf = (a: Actor, t: number): Pose3 => {
  const p = perform(a.script, t);
  return a.fix ? a.fix(p, t) : p;
};
const say = (shot: number, words: [string, number, number][]): Caption[] =>
  words.map(([t, a, b]) => ({ t, f0: Math.round((STARTS[shot] + a) * FPS), f1: Math.round((STARTS[shot] + b) * FPS) }));
export const CAPTIONS: Caption[] = [
  ...say(0, [
    ["A quiet", 0.1, 0.5],
    ["morning,", 0.5, 0.95],
    ["until", 0.95, 1.3],
    ["three balls", 1.3, 1.9],
    ["came", 1.9, 2.2],
    ["through", 2.2, 2.6],
    ["the rail.", 2.6, 3.4],
  ]),
  ...say(1, [
    ["Below deck,", 0.1, 0.8],
    ["one lifted", 0.8, 1.35],
    ["his mug.", 1.35, 2.1],
    ["Bad", 2.1, 2.5],
    ["timing.", 2.5, 3.5],
  ]),
  ...say(2, [
    ["On shore,", 0.1, 0.7],
    ["the gunners", 0.7, 1.3],
    ["fed iron", 1.3, 1.9],
    ["to the fire", 1.9, 2.7],
    ["until it", 2.7, 3.1],
    ["glowed.", 3.1, 3.8],
  ]),
  ...say(3, [
    ["At dusk", 0.1, 0.6],
    ["the captain", 0.6, 1.2],
    ["answered.", 1.2, 1.75],
    ["Once.", 2.6, 3.3],
  ]),
];

// ---------- the player ----------
type World = { scene: THREE.Scene; set: THREE.Group; sun: ReturnType<typeof mountSun>; actors: ReturnType<typeof stageActors> };
const worlds = new Map<string, World>(),
  built = new Map<Shot, { g: THREE.Group; play: ReturnType<NonNullable<Shot["build"]>> }>();
let cam: THREE.PerspectiveCamera;
export const init = async (_gl: THREE.WebGLRenderer, url: (p: string) => string) => {
  await signFonts(url);
  cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.06, 1400);
  worlds.clear();
  built.clear();
};
const world = (gl: THREE.WebGLRenderer, n: Shot["set"]): World => {
  const w = worlds.get(n);
  if (w) return w;
  const scene = new THREE.Scene(),
    set = n === "deck" ? pirateDeck() : n === "hold" ? hold() : battery();
  if (n === "deck") {
    scene.add(bay());
    set.userData.guns = (set as ReturnType<typeof pirateDeck>).guns;
  }
  scene.add(set);
  const out = { scene, set, sun: mountSun(scene, gl), actors: stageActors(scene) };
  worlds.set(n, out);
  return out;
};
export const drawShot = (gl: THREE.WebGLRenderer, s: Shot, t: number, view?: { pos: V3; target: V3; fov: number }) => {
  const w = world(gl, s.set);
  let b = built.get(s);
  const poses = s.actors.map((a) => poseOf(a, t));
  if (!b && s.build) {
    const g = new THREE.Group();
    w.scene.add(g);
    b = { g, play: s.build(g, w.set) };
    built.set(s, b);
  }
  for (const [q, x] of built) x.g.visible = q === s;
  const glow: Glow[] = b?.play(t, poses) || [];
  setLook(s.look(t), { t: t + STARTS[SHOTS.indexOf(s)], glows: glow });
  inkHour();
  const f = t * FPS,
    c = view
      ? { ...view, roll: 0 }
      : kick(
          pathAt(s.cam, f),
          f,
          (s.hits ?? []).map((h) => ({ f: h.t * FPS, px: h.px })),
        ),
    dt = STARTS[SHOTS.indexOf(s)] + t;
  cam.fov = c.fov;
  cam.aspect = gl.domElement.width / gl.domElement.height;
  cam.position.set(c.pos[0] + 0.008 * Math.sin(dt * 1.7), c.pos[1] + 0.006 * Math.sin(dt * 2.3 + 1), c.pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.target);
  cam.rotateZ((-(c.roll ?? 0) * Math.PI) / 180);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  w.sun.fit(new THREE.Vector3(...s.focus), s.r ?? 6);
  w.actors.show(
    cam,
    gl.domElement.height,
    s.actors.map((a, i) => ({ pose: poses[i], style: a.style })),
  );
  renderToon(gl, w.scene, cam);
};
export const draw = (gl: THREE.WebGLRenderer, f: number) => {
  let i = SHOTS.length - 1;
  while (i > 0 && f < Math.round(STARTS[i] * FPS)) i--;
  drawShot(gl, SHOTS[i], f / FPS - STARTS[i]);
};
