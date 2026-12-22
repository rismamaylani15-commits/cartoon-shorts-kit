// Tetes kaca · THE FILM (Prince Rupert's drop). One flying take: the throne hall → through the broken goblet → the glass workshop → through the drop in the bucket → the hall
// → into the drop → the cut drop under water → through the keyhole at its tail → the hall again, and the last picture is the first one.
import * as THREE from "three";
import { CABIN, DAY, ROOM, type Look, type V3 } from "../../kit/toon/look";
import { contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { hold, onHead } from "../../kit/drawn/actions";
import { GUARD, KING, MAKER, RIVAL } from "./cast";
import { deep, hall, workshop } from "./sets";
import { glassDrop, glassModel, glass } from "./glass";
import { HORSE_STANDS, horse } from "./horse";
import { cutDrop } from "./drop";

export { FPS };
export const WIDTH = 1080,
  HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2],
  HALL: Look = { ...ROOM, sun: [-0.55, 0.72, 0.5], lit: "#fff4e0", shade: "#a68a86", cast: "#b08f88", fog: "#e6cfae", fogD: [9, 40] },
  SHOP: Look = { ...CABIN, sun: [0.55, 0.75, 0.5], lit: "#fff1dc", shade: "#b5846c", cast: "#b98c80", fog: "#8a4d28", fogD: [9, 30] },
  WATER: Look = {
    ...DAY,
    sun: [-0.2, 0.95, 0.35],
    lit: "#e2ffff",
    shade: "#5f9fc4",
    cast: "#6fb0c6",
    fog: "#3f9dbb",
    fogD: [6, 26],
    character: { light: "#eefeff", shade: "#cfe8f2", ink: "#2b1a20" },
  };

/** the king's crown on his head */
const crown = () => model("crown", { px: 3, line: 1.6 });
const wear = (c: THREE.Object3D, king: Parameters<typeof onHead>[0], cam: V3) => {
  const h = onHead(king, KING, cam, 0.33);
  hold(c, h.p, cam, [0, 0], h.tilt, -0.05);
};

const hallShot: Shot<"hall" | "shop" | "deep"> = {
  len: 4,
  set: "hall",
  look: () => HALL,
  focus: [0, 0.6, -0.4],
  r: 4.2,
  cam: [st(0, [0.1, 1.35, 3.75], [0.05, 0.98, -0.6], 58), st(4, [0.1, 1.35, 3.7], [0.05, 0.98, -0.6], 58)],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        keys: [
          {
            t: 0,
            at: D(-0.66, 0.05),
            turn: 0.5,
            handR: [0.62, 0.95, 0.3],
            handL: [-0.4, 0.1, 0.3],
            face: { eyes: "dot", mouth: "smile", brows: { ang: -0.15, height: 0.04 } },
            look: [0.6, 0.2],
          },
        ],
      },
    },
    {
      style: KING,
      script: {
        seed: 5,
        keys: [
          {
            t: 0,
            at: D(0.66, -0.1),
            turn: -0.45,
            handR: [0.35, 0.3, 0.3],
            handL: [-0.5, 1.0, 0.42],
            face: { eyes: "O", mouth: "o", brows: { ang: 0, height: 0.05 } },
            look: [-0.7, 0.3],
          },
        ],
      },
    },
    {
      style: RIVAL,
      script: {
        seed: 8,
        keys: [
          {
            t: 0,
            at: D(-0.2, -1.75),
            turn: 0.5,
            handR: [0.3, 0.55, 0.35],
            handL: [-0.35, 0.45, 0.3],
            face: { eyes: "lid", mouth: "smirk", brows: { ang: 0.2, height: 0.02 } },
            look: [0.7, 0.1],
          },
        ],
      },
    },
    {
      style: GUARD,
      script: {
        seed: 11,
        keys: [{ t: 0, at: D(0.62, -2.15), turn: -0.1, handR: [0.5, 0.75, 0.25], face: { eyes: "dot", mouth: "line" }, look: [-0.2, 0.2] }],
      },
    },
  ],
  build: (g) => {
    const c = crown(),
      hammer = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_clean"] }),
      d = glassDrop(),
      nag = horse(),
      pike = model("halberd", { px: 2.6, line: 1.4 });
    nag.mesh.position.set(1.95, 0, -1.6);
    d.scale.setScalar(1.25);
    put(d, [-0.05, 0.69, 0.02], 0.15);
    g.add(c, hammer, d, nag.mesh, pike);
    for (const [x, z] of [
      [-0.66, 0.05],
      [0.66, -0.1],
      [-0.2, -1.75],
      [0.62, -2.15],
    ])
      g.add(contact(x, z, 0.28));
    return (_t, [maker, king, , guard], cam) => {
      wear(c, king, cam);
      hold(hammer, maker.handR, cam, [0, 0], 0.25);
      hammer.rotateY(-0.9);
      hold(pike, guard.handR, cam, [0, 0.0], 0.02);
      nag.show(HORSE_STANDS, cam);
    };
  },
};
const shopShot: Shot<"hall" | "shop" | "deep"> = {
  len: 4,
  set: "shop",
  look: () => SHOP,
  focus: [0, 0.6, 0.4],
  r: 3.6,
  cam: [st(0, [0.05, 1.4, 3.4], [0, 1.02, -0.4], 66), st(4, [0.05, 1.4, 3.35], [0, 1.02, -0.4], 66)],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        keys: [
          {
            t: 0,
            at: D(-0.68, 0.45),
            turn: 0.6,
            handR: [0.42, 0.62, 0.45],
            handL: [-0.1, 0.4, 0.5],
            face: { eyes: "dot", mouth: "line", brows: { ang: 0.1, height: 0.02 } },
            look: [0.7, 0.4],
          },
        ],
      },
    },
    {
      style: RIVAL,
      script: {
        seed: 8,
        keys: [
          {
            t: 0,
            at: D(0.78, 0.3),
            turn: -0.5,
            lean: [0.12, -0.12],
            handR: [0.35, 0.35, 0.35],
            handL: [-0.6, 1.1, 0.4],
            face: { eyes: "arc", mouth: "laugh", mouthOpen: 1 },
            look: [-0.6, 0],
          },
        ],
      },
    },
  ],
  build: (g) => {
    const rod = model("blow_rod", { px: 3, line: 1.4 }),
      m = glass({ hot: 1 }),
      blob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 20).scale(1, 1.15, 1), m),
      drop = glassModel("glass_drop", m, { line: 0.01, hide: ["tip"] });
    drop.scale.setScalar(0.8);
    g.add(rod, blob, drop, contact(-0.68, 0.45, 0.28), contact(0.78, 0.3, 0.3));
    return (_t, [maker], cam) => {
      hold(rod, maker.handR, cam, [0, 0], 0.12);
      const e = new THREE.Vector3(0.6, 0, 0).applyQuaternion(rod.quaternion).add(rod.position);
      blob.position.copy(e);
      drop.position.set(e.x, e.y - 0.26, e.z);
      drop.rotation.z = Math.PI / 2;
      return [
        { pos: [0, 0.95, -1.7], color: "#ff8a30", strength: 0.75, reach: 2.6 },
        { pos: [e.x, e.y, e.z], color: "#ff9a40", strength: 0.5, reach: 0.9 },
      ];
    };
  },
};
const deepShot: Shot<"hall" | "shop" | "deep"> = {
  len: 4,
  set: "deep",
  look: () => WATER,
  focus: [0, 1.5, 0],
  r: 5,
  cam: [st(0, [0.1, 1.7, 5.2], [0.1, 2.1, 0], 66), st(4, [0.1, 1.7, 5.1], [0.1, 2.1, 0], 66)],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        keys: [
          {
            t: 0,
            at: D(-0.92, 1.3),
            turn: 0.5,
            handR: [0.55, 0.95, 0.3],
            handL: [-0.35, 0.2, 0.3],
            face: { eyes: "dot", mouth: "smile", brows: { ang: -0.1, height: 0.04 } },
            look: [0.7, -0.4],
          },
        ],
      },
    },
  ],
  build: (g, set) => {
    const d = cutDrop(1.75);
    d.position.set(0.45, 1.85, 0);
    const lock = put(model("padlock", { px: 3.4, line: 1.8 }), [0.45, 3.45, 0.25]);
    lock.scale.setScalar(1.5);
    g.add(d, lock, contact(0.45, 0, 1.1), contact(-0.92, 1.3, 0.28));
    return (t) => {
      d.userData.u.uT.value = t;
      set.userData.play(t);
    };
  },
};
export const SHOTS = [hallShot, shopShot, deepShot],
  film = toonFilm({ hall, shop: workshop, deep }, SHOTS),
  { init, draw, drawShot } = film,
  FRAMES = film.frames;
