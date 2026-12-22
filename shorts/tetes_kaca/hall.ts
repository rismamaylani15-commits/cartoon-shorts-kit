// Tetes kaca · THE THRONE HALL, three times: the hook and the contest (A), the blows that do nothing (B), the snapped tail and the last picture, which is the first one (C).
import * as THREE from "three";
import { ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { bucket, contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { flash, halo, smoke, sparks, splinters, type Fx } from "../../kit/toon/fx";
import { run, st, type Actor } from "../../kit/toon/player";
import { hold, onHead } from "../../kit/drawn/actions";
import { swing } from "../../kit/drawn/perform";
import { clamp, mix, smooth } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import { GUARD, KING, MAKER, RIVAL, RIVAL_DUST } from "./cast";
import { glass, glassDrop, glassModel } from "./glass";
import { HORSE_STANDS, horse, type HorsePose } from "./horse";
import { during, hop, opening, quote, reach, tween, type Row, type TShot } from "./tools";

export const D = (x: number, z: number): [number, number] => [x * 2, z * 2];
const PI = Math.PI,
  HALL: Look = { ...ROOM, sun: [-0.55, 0.72, 0.5], lit: "#fff4e0", shade: "#a68a86", cast: "#b08f88", fog: "#e6cfae", fogD: [9, 40] },
  GLASS = ["#ffffff", "#dff8fc", "#b6ecf4", "#8fdcea"];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], o: Partial<Face> = {}): Face => ({ eyes, mouth, ...o });
const worried = { ang: -0.28, height: 0.05 },
  firm = { ang: 0.3, height: -0.01 },
  up = { ang: 0, height: 0.07 };

const crown = () => model("crown", { px: 3, line: 1.6 });
const wear = (c: THREE.Object3D, king: Parameters<typeof onHead>[0], cam: V3, y = 0, roll = 0) => {
  const h = onHead(king, KING, cam, 0.33);
  hold(c, h.p, cam, [0, y], h.tilt + roll, -0.05);
};
/** the hammer in a hand: roll in the picture, yaw round its own handle (−π/2 = the striking face looks at us) */
const inHand = (h: THREE.Object3D, hand: V3, cam: V3, [roll, yaw]: number[]) => {
  hold(h, hand, cam, [0, 0], roll, 0.03);
  h.rotateY(yaw);
};
const ANVIL: V3 = [-0.05, 0.71, 0.02],
  /** the picture of the first and of the last frame: the hammer raised beside his face */
  ZERO = {
    at: D(-0.74, 0.1),
    turn: 0.5,
    hand: [-1.02, 0.93, 0.36],
    spin: [0.1, -1.4],
    face: F("dot", "smile", { brows: { ang: -0.05, height: 0.03 } }),
    cam: st(0, [-0.62, 1.2, 1.62], [-0.86, 1.17, 0.1], 54),
  };
/** the maker's blow on the glass: the hand in metres, the hammer lies flat over it on the hit */
const HIT = [-0.47, 0.935, 0.12],
  HIT_KING = [0.37, 0.935, 0.12];
const guardStands = (t: number, hand = [0.5, 0.75, 0.25] as V3) => ({ t, handR: hand });

// ---------- A · 0 to 15.6 s: he hits it, the hammer is dented · the contest · the goblet dies at one tap ----------
const BLOW = 0.5,
  SET = 11.7,
  TAP = 13.86,
  FALL = 14.6,
  handA: Row[] = [
    [0, ZERO.hand],
    [0.24, [-1.06, 1.1, 0.22], "out"],
    [BLOW, HIT, "in"],
    [BLOW + 0.13, [-0.53, 1.1, 0.12], "out"],
    [1.0, [-0.55, 1.03, 0.14]],
    [2.15, [-0.55, 1.03, 0.16]],
    [2.75, [-0.34, 0.82, 0.46]],
    [4.9, [-0.34, 0.82, 0.46]],
  ],
  spinA: Row[] = [
    [0, ZERO.spin],
    [0.24, [0.55, -0.9], "out"],
    [BLOW, [-PI / 2, 0], "in"],
    [BLOW + 0.13, [-1.05, 0], "out"],
    [1.0, [-1.2, 0]],
    [2.15, [-1.15, 0]],
    [2.75, [-0.12, -1.42]],
    [3.6, [-0.05, -1.55]],
    [4.9, [-0.1, -1.5]],
  ],
  tapHand: Row[] = [
    [13.0, [0.5, 0.74, 0.16]],
    [13.6, [0.56, 0.74, 0.16]],
    [TAP, [0.43, 0.74, 0.12], "in"],
    [TAP + 0.15, [0.53, 0.74, 0.14], "out"],
    [15.6, [0.55, 0.72, 0.16]],
  ],
  kingSpinA: Row[] = [
    [0, [0.62, -0.7]],
    [12.6, [0.62, -0.7]],
    [13.1, [0, PI]],
    [13.6, [-0.42, PI]],
    [TAP, [0.24, PI], "in"],
    [TAP + 0.15, [-0.15, PI], "out"],
    [15.6, [-0.2, PI]],
  ];
export const contest: TShot = {
  len: 15.6,
  set: "hall",
  look: () => HALL,
  focus: [0, 0.6, -0.4],
  r: 4.2,
  hits: [
    { t: BLOW, px: 16 },
    { t: SET + 0.02, px: 8 },
  ],
  gate: { at: [0, 0.98, 0.02], face: [0, 0.62, 0.78], near: 0.27, fly: 1.2555 },
  cam: [
    ZERO.cam,
    st(0.6, [-0.26, 1.08, 2.0], [-0.34, 0.92, 0.05], 57),
    st(1.5, [-0.46, 1.12, 1.72], [-0.54, 1.02, 0.1], 54),
    st(2.3, [0.12, 1.3, 2.75], [-0.18, 0.98, -0.3], 60),
    st(3.05, [-0.28, 1.2, 1.3], [-0.34, 1.15, 0.42], 54),
    st(4.2, [-0.3, 1.2, 1.9], [-0.56, 1.1, 0.15], 56),
    st(5.7, [0.4, 1.2, 1.7], [0.78, 1.1, -0.3], 58, 30),
    st(6.5, [0.58, 1.24, 1.1], [0.76, 1.16, -0.25], 58),
    st(7.6, [0.3, 1.24, 1.6], [1.4, 1.06, -1.2], 60),
    st(8.9, [0.66, 1.2, 0.5], [0.96, 0.9, -1.3], 60),
    st(9.8, [0.45, 1.16, 1.2], [0.8, 0.94, -1.3], 60),
    st(10.8, [0.04, 1.3, 2.75], [0.0, 1.0, -0.6], 60, 24),
    st(11.75, [0.0, 1.1, 1.6], [0.0, 1.0, -0.2], 58),
    st(12.6, [0.16, 0.9, 1.95], [0.06, 1.1, -0.4], 60),
    st(13.3, [0.3, 1.2, 2.4], [0.24, 1.0, -0.05], 60),
    st(13.95, [0.1, 1.14, 1.62], [0.08, 1.0, 0], 60),
    st(14.6, [0.1, 1.24, 1.9], [0.1, 0.96, 0], 58),
  ],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        hits: [{ t: BLOW + 0.02, dir: [-0.7, 0.3], k: 0.8 }],
        keys: [
          { t: 0, at: ZERO.at, turn: ZERO.turn, handR: [0.55, 0.65, 0.5], handL: [-0.45, 0.25, 0.35], hip: 1.17, face: ZERO.face, look: [0, 0] },
          { t: 0.05, k: 1.8, hip: 1.2, lean: [0.1, -0.12], face: F("dot", "gnash", { brows: firm }), look: [0.8, 0.6] },
          { t: 0.3, k: 2.2, hip: 1.02, lean: [-0.14, 0.3], head: { tilt: -0.05 }, face: F("chevron", "gnash", { brows: firm }) },
          { t: 0.85, k: 1.3, hip: 1.12, lean: [-0.05, 0.14], face: F("O", "o", { brows: up }), look: [0.8, 0.5], handL: [-0.55, 0.7, 0.4] },
          { t: 1.55, head: { turn: 0.15, tilt: 0.1 }, look: [0.7, 0.7], face: F("O", "wavy", { brows: worried }) },
          {
            t: 2.3,
            k: 1.1,
            hip: 1.17,
            lean: [0, 0],
            turn: 0.25,
            head: { turn: -0.2, tilt: -0.05 },
            look: [0.3, 0.1],
            face: F("dot", "o", { brows: up }),
            handL: [-0.45, 0.3, 0.35],
          },
          { t: 3.05, look: [0.4, 0.1], face: F("O", "teeth", { brows: up }), head: { dy: 0.03 } },
          {
            t: 3.85,
            k: 1.3,
            head: { turn: -0.05, tilt: 0.09, dy: 0 },
            look: [0, 0],
            face: F("lid", "line", { brows: { ang: 0, height: 0.02, lift: 0.07 } }),
          },
          {
            t: 5.4,
            at: D(-1.12, -0.5),
            turn: 0.7,
            handR: [0.12, 0.35, 0.36],
            handL: [-0.12, 0.33, 0.38],
            face: F("dot", "line", { brows: worried }),
            look: [0.8, 0],
          },
          { t: 11.6, head: { tilt: 0.08 }, face: F("O", "line", { brows: up }), look: [0.9, 0.1] },
          { t: 13.7, lean: [0, 0.1], look: [1, 0.1] },
          { t: 14.66, k: 1.6, lean: [0, -0.12], face: F("O", "o", { brows: up }), handR: [0.2, 0.9, 0.35], handL: [-0.2, 0.88, 0.35] },
        ],
      },
      fix: (p, t) => reach(p, "handR", handA, t),
    },
    {
      style: KING,
      script: {
        seed: 5,
        hits: [{ t: BLOW + 0.05, dir: [0.5, -0.4], k: 0.9 }],
        keys: [
          {
            t: 0,
            at: D(0.74, -0.2),
            turn: -0.5,
            handR: [0.35, 1.0, 0.25],
            handL: [-0.35, 1.02, 0.25],
            lean: [0, -0.1],
            face: F("line", "gnash"),
            look: [-0.7, 0.3],
          },
          {
            t: 0.95,
            k: 1.3,
            lean: [0.08, 0.2],
            handR: [0.4, 0.4, 0.4],
            handL: [-0.45, 0.2, 0.3],
            face: F("O", "o", { brows: up }),
            look: [-0.8, 0.5],
          },
          { t: 1.9, face: F("O", "teeth", { brows: up }), look: [-0.8, 0], lean: [0, 0.05] },
          {
            t: 4.0,
            turn: -0.1,
            handR: [0.55, 0.2, 0.3],
            handL: [-0.4, 0.1, 0.35],
            face: F("lid", "smirk", { brows: { ang: 0.1, height: 0.03 } }),
            look: [-0.2, 0],
          },
          {
            t: 5.4,
            k: 1.2,
            turn: 0.35,
            hip: 1.2,
            lean: [-0.04, -0.06],
            handL: [-0.75, 1.0, 0.25],
            face: F("lid", "grin", { brows: { ang: 0, height: 0.03, lift: 0.05 } }),
            look: [0, 0],
          },
          { t: 6.5, handL: [-0.85, 1.12, 0.15], look: [0.7, -0.1], turn: 0.6, face: F("dot", "smile", { brows: up }) },
          { t: 7.35, at: D(0.68, -1.22), hip: 1.06, turn: 0.25, handL: [-0.42, 0.2, 0.3], look: [0.6, 0.3], face: F("shine", "smile") },
          {
            t: 8.75,
            k: 1.2,
            hip: 1.18,
            turn: 0.3,
            lean: [-0.12, 0.1],
            handLAt: [2.1, 1.5, -2.55],
            face: F("shine", "grin", { brows: up }),
            look: [0.6, 0.5],
          },
          { t: 9.35, lean: [-0.06, 0.02], handLAt: [2.05, 1.72, -2.5], look: [0, 0] },
          { t: 9.6, handLAt: [2.1, 1.48, -2.5], face: F("arc", "grin", { brows: up }) },
          {
            t: 10.1,
            at: D(0.76, -0.12),
            turn: -0.55,
            lean: [0, 0],
            handLAt: null,
            handL: [-0.45, 0.15, 0.3],
            face: F("lid", "line", { brows: { ang: 0.05, height: 0.02 } }),
            look: [-0.7, 0.1],
          },
          { t: 12.6, head: { tilt: 0.07 }, look: [-0.8, 0.2], face: F("lid", "smirk", { brows: { ang: 0, height: 0.02, lift: 0.08 } }) },
          { t: 13.25, k: 0.8, lean: [0.08, 0.14], look: [-0.8, 0.4] },
          { t: 14.1, lean: [0, 0], face: F("lid", "line", { brows: { ang: 0, height: 0.02, lift: 0.08 } }), look: [-0.2, 0] },
        ],
      },
      fix: (p, t) => reach(p, "handR", tapHand, t),
    },
    {
      style: RIVAL,
      script: {
        seed: 8,
        hits: [{ t: BLOW + 0.05, dir: [0, -0.6], k: 0.6 }],
        keys: [
          {
            t: 0,
            at: D(-0.15, -1.8),
            turn: 0.1,
            handR: [0.3, 0.45, 0.35],
            handL: [-0.3, 0.45, 0.35],
            face: F("lid", "smirk", { brows: { ang: 0.2, height: 0.02 } }),
            look: [0, 0.2],
          },
          { t: 0.8, face: F("O", "o", { brows: up }) },
          {
            t: 9.2,
            face: F("dot", "gnash", { brows: firm, sweat: 0.5 }),
            lean: [0, -0.16],
            hip: 1.1,
            handR: [0.3, 0.35, 0.5],
            handL: [-0.3, 0.35, 0.5],
          },
          { t: 10.0, at: D(0, -0.5), turn: 0, face: F("chevron", "gnash", { brows: firm, sweat: 0.8 }) },
          { t: 11.45, k: 1.2, hip: 1.0, lean: [0, 0.34], face: F("chevron", "gnash", { brows: firm, sweat: 1 }) },
          {
            t: 11.95,
            k: 1.2,
            at: D(-0.36, -0.4),
            turn: 0.15,
            hip: 1.2,
            lean: [0, -0.1],
            handR: [0.5, 0.3, 0.3],
            handL: [-0.5, 0.3, 0.3],
            face: F("lid", "smirk", { brows: { ang: 0.12, height: 0.04 } }),
            look: [0, 0],
          },
          { t: 12.2, handL: [-0.4, 0.62, 0.6], look: [0.6, 0.4], lean: [0.05, 0.08] },
          {
            t: 12.75,
            handL: [-0.35, 0.5, 0.35],
            handR: [0.42, 0.95, 0.4],
            head: { tilt: 0.09 },
            face: F("arc", "grin", { brows: up }),
            lean: [0, -0.08],
          },
          { t: 13.4, handR: [0.35, 0.4, 0.35], handL: [-0.35, 0.4, 0.35], head: { tilt: 0 }, face: F("lid", "smirk"), look: [0.7, 0.2] },
          { t: TAP + 0.1, face: F("lid", "grin", { brows: { ang: 0.1, height: 0.05 } }), look: [0, 0], hip: 1.22 },
          {
            t: FALL + 0.02,
            k: 1.9,
            hip: 1.05,
            lean: [0, -0.16],
            handR: [0.45, 1.1, 0.25],
            handL: [-0.45, 1.1, 0.25],
            face: F("O", "teeth", { brows: worried }),
            look: [0, 0.8],
          },
        ],
      },
      fix: (p, t) => {
        if (t < 9 || t > SET + 0.25) return p;
        const c = goblet(t, p.hips),
          w = 1 - smooth(clamp((t - SET) / 0.25)),
          side = (s: number, h: V3): V3 => [mix(h[0], (c[0] - s * 0.17) * 2, w), mix(h[1], (c[1] + 0.3) * 2, w), mix(h[2], (c[2] + 0.02) * 2, w)];
        return { ...p, handR: side(1, p.handR), handL: side(-1, p.handL) };
      },
    },
    {
      style: GUARD,
      script: {
        seed: 11,
        hits: [{ t: BLOW + 0.06, dir: [0, -0.5], k: 0.5 }],
        keys: [
          { ...guardStands(0), at: D(0.62, -2.15), turn: -0.1, face: F("dot", "line"), look: [-0.2, 0.2] },
          { t: 0.9, face: F("O", "o", { brows: up }), look: [-0.4, 0.4] },
          { t: 3.5, face: F("lid", "line") },
          { t: 11.8, lean: [0.12, 0.05], face: F("O", "o", { brows: up }), look: [-0.4, 0.4] },
          { t: 14.7, lean: [0, -0.05], face: F("O", "teeth", { brows: up }) },
        ],
      },
    },
  ],
  build: (g) => {
    const c = crown(),
      dented = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_clean"] }),
      fresh = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_dent"] }),
      kings = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_dent"] }),
      d = glassDrop(),
      m = glass({ a: 0.3, color: "#e6f3ff", deep: "#7fb3e6", ink: "#27406e" }),
      cup = glassModel("goblet", m, { hide: ["stump"] }),
      stump = glassModel("goblet", m, { hide: ["whole"] }),
      nag = horse(),
      pike = model("halberd", { px: 2.6, line: 1.4 }),
      star = flash({ R: 0.5 }),
      sp = sparks({ n: 40, v: 2.2, dir: [-0.1, 0.9, 0.5], life: 0.6 }),
      bits = splinters({ n: 80, seed: 5, v: 1.7, dir: [0, 0.35, 0.25], floor: -1.0, size: 0.05, colors: GLASS }),
      ping = halo("#fff6d8", 0.5, 0);
    d.scale.setScalar(1.25);
    nag.mesh.position.set(-1.85, 0, -2.3);
    star.position.set(-0.05, 0.84, 0.16);
    sp.position.copy(star.position);
    bits.position.set(0, 1.02, 0.02);
    const gate = opening(new THREE.CircleGeometry(0.24, 40));
    gate.position.set(0, 0.98, 0.02);
    gate.rotation.x = -0.67;
    g.add(c, dented, fresh, kings, d, cup, stump, nag.mesh, pike, star, sp, bits, ping, gate);
    g.userData.gate = gate;
    const spots = [contact(0, 0, 0.28), contact(0, 0, 0.28), contact(0, 0, 0.28), contact(0, 0, 0.28)];
    g.add(...spots);
    const play = run([
      [star, BLOW],
      [sp, BLOW],
      [bits, FALL],
    ]);
    return (t, poses, cam) => {
      const [maker, king, rival, guard] = poses;
      play(t);
      poses.forEach((p, i) => spots[i].position.set(p.hips[0] / 2, spots[i].position.y, p.hips[2] / 2));
      wear(c, king, cam, hop(t - BLOW - 0.05, 0.06), 0.12 * swing(t - BLOW - 0.05, 12, 0.3));
      const his = t < 5.6;
      fresh.visible = his && t < BLOW;
      dented.visible = his && t >= BLOW;
      const h = fresh.visible ? fresh : dented;
      inHand(h, maker.handR, cam, tween(spinA, t));
      kings.visible = t > 4.1;
      inHand(kings, king.handR, cam, tween(kingSpinA, t));
      d.visible = his;
      d.position.set(ANVIL[0], ANVIL[1] + hop(t - BLOW, 0.13), ANVIL[2]);
      d.rotation.set(0, 0.15 + 0.5 * swing(t - BLOW, 9, 0.35), 0.35 * swing(t - BLOW - 0.02, 13, 0.25));
      const at = goblet(t, rival.hips),
        broken = t >= FALL;
      cup.visible = t > 9 && !broken;
      stump.visible = gate.visible = broken;
      cup.position.set(...at);
      stump.position.set(...at);
      const w = 0.09 * swing(t - TAP, 14, 0.12) + 0.05 * swing(t - SET, 16, 0.3);
      cup.rotation.z = w;
      cup.position.y += 0.02 * Math.abs(w);
      const k = clamp((t - TAP) / 0.05) * clamp((TAP + 0.5 - t) / 0.45);
      ping.position.set(0.18, 1.12, 0.14);
      ping.scale.setScalar(0.25 + 0.5 * clamp((t - TAP) * 2));
      (ping.material as THREE.ShaderMaterial).uniforms.uA.value = 0.8 * k;
      hold(pike, guard.handR, cam, [0, 0], 0.02);
      nag.show(
        {
          ...HORSE_STANDS,
          nod: 0.05 * Math.sin(t * 1.3) - 0.25 * swing(t - FALL, 9, 0.4) - 0.2 * swing(t - BLOW, 9, 0.4),
          blink: t % 3.1 < 0.12 ? 1 : 0,
        },
        cam,
      );
    };
  },
};
/** the foot of the goblet (m): in his arms, then on the anvil */
const goblet = (t: number, hips: V3): V3 => {
  const q = smooth(clamp((t - SET + 0.32) / 0.32)),
    a = Math.sin(q * PI) * 0.08;
  return [mix(hips[0] / 2, 0, q), mix(hips[1] / 2 + 0.03, 0.62, q) + a, mix(hips[2] / 2 + 0.3, 0.02, q)];
};

// ---------- B · 35 to 47.2 s: threat, ting, and three more blows ----------
const B0 = 35.0,
  TING = 5.06,
  KINGS = 6.98,
  GUARDS = 7.98,
  HOOF = 9.82,
  makerB: Row[] = [
    [3.95, [-0.16, 1.02, 0.34]],
    [4.3, [-0.5, 0.95, 0.4]],
    [4.74, [-1.05, 1.12, 0.25], "out"],
    [TING, HIT, "in"],
    [TING + 0.13, [-0.53, 1.08, 0.12], "out"],
    [5.5, [-0.52, 1.02, 0.14]],
    [5.95, [-0.4, 1.02, 0.2]],
  ],
  kingB: Row[] = [
    [3.0, [0.42, 0.92, 0.2]],
    [3.7, [0.02, 1.05, 0.34]],
    [4.0, [0.0, 1.04, 0.34]],
    [4.3, [0.3, 0.8, 0.2]],
    [5.8, [0.2, 0.95, 0.24]],
    [6.05, [0.3, 1.0, 0.22]],
    [6.62, [1.02, 1.2, 0.25], "out"],
    [KINGS, HIT_KING, "in"],
    [KINGS + 0.14, [0.46, 1.1, 0.12], "out"],
    [7.6, [0.7, 0.8, 0.2]],
  ],
  guardB: Row[] = [
    [6.9, [-0.75, 1.0, -0.1]],
    [7.55, [-0.95, 1.36, -0.1], "out"],
    [GUARDS, [-0.88, 0.94, 0.0], "in"],
    [GUARDS + 0.1, [-0.88, 1.06, 0.0], "out"],
    [9.0, [-0.92, 0.95, -0.1]],
  ],
  spinB: Row[] = [
    [0, [0.62, -0.7]],
    [3.0, [0.62, -0.7]],
    [3.8, [0.5, -0.4]],
    [4.3, [-0.2, -0.6]],
    [4.74, [0.6, -0.8], "out"],
    [TING, [-PI / 2, 0], "in"],
    [TING + 0.13, [-1.1, 0], "out"],
    [5.75, [-1.2, 0]],
    [6.1, [0.9, PI]],
    [6.62, [-0.5, PI], "out"],
    [KINGS, [PI / 2, PI], "in"],
    [KINGS + 0.14, [1.1, PI], "out"],
    [7.6, [0.2, PI + 0.8]],
    [8.4, [2.75, PI + 0.8]],
  ],
  pikeB: Row[] = [
    [0, [0.02]],
    [6.9, [0.05]],
    [7.55, [-0.75], "out"],
    [GUARDS, [-PI / 2 - 0.02], "in"],
    [GUARDS + 0.1, [-1.42], "out"],
    [9.0, [-0.1]],
  ],
  /** the horse hops in from the right: x (m) */
  nagX = (t: number) =>
    tween(
      [
        [8.15, [2.9]],
        [9.35, [0.66]],
      ],
      t,
    )[0],
  nagPose = (t: number): HorsePose => {
    const w = smooth(clamp((t - 8.1) / 0.2)) * (1 - smooth(clamp((t - 9.2) / 0.2))),
      [hx, hy] = tween(
        [
          [9.3, [HORSE_STANDS.hoof[0], 0]],
          [9.58, [-0.95, -2.05], "out"],
          [HOOF, [-1.34, -1.56], "in"],
          [10.5, [-1.34, -1.56]],
          [10.9, [HORSE_STANDS.hoof[0], 0]],
        ],
        t,
      ),
      u = clamp(-hy / 1.66);
    return {
      hoof: [hx, hy],
      knee: [mix(HORSE_STANDS.knee[0], -0.75, u), mix(HORSE_STANDS.knee[1], -1.95, u)],
      nod: 0.12 * w * Math.sin(t * 15) + 0.22 * swing(t - HOOF, 9, 0.4) + 0.05 * Math.sin(t * 1.6),
      blink: t > 10.3 && t < 10.42 ? 1 : 0,
      eye: t > 9.4 ? [-0.6, 0.6] : [-0.4, 0],
      gait: [t * 15, w],
    };
  };
export const blows: TShot = {
  len: 12.2,
  set: "hall",
  look: () => HALL,
  focus: [0, 0.6, -0.4],
  r: 4.4,
  enter: 0.3,
  hits: [TING, KINGS, GUARDS, HOOF].map((t, i) => ({ t, px: [12, 16, 14, 22][i] })),
  gate: { at: [-0.05, 0.72, 0.16], face: [0, 0.3, 1], near: 0.2, fly: 1.2555 },
  cam: [
    st(0, [0.3, 1.18, 1.6], [0.66, 1.14, -0.1], 58),
    st(0.85, [0.56, 1.24, 1.15], [0.7, 1.16, -0.12], 58),
    st(1.95, [1.3, 1.36, 1.5], [-1.15, 1.34, -1.25], 54, 26),
    st(2.8, [-0.5, 1.2, 1.55], [-0.72, 1.12, 0.1], 56, 24),
    st(4.0, [-0.02, 1.26, 2.7], [-0.04, 1.04, 0], 60),
    st(TING, [-0.32, 1.08, 2.0], [-0.36, 0.94, 0.05], 58),
    st(5.8, [-0.1, 0.98, 1.15], [-0.12, 0.84, 0.05], 56),
    st(6.7, [0.22, 1.14, 2.2], [0.26, 1.0, 0], 60),
    st(7.65, [-0.3, 1.1, 1.75], [-0.36, 0.97, -0.1], 60),
    st(8.7, [0.2, 1.24, 2.7], [0.18, 1.06, 0], 62),
    st(9.55, [0.04, 0.94, 1.8], [0.06, 1.0, 0], 62),
    st(10.3, [0.0, 1.1, 2.2], [0.0, 0.94, 0], 62),
    st(10.95, [-0.02, 0.98, 1.3], [-0.03, 0.98, 0], 64),
  ],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        hits: [{ t: TING + 0.02, dir: [-0.6, 0.3], k: 0.7 }],
        keys: [
          {
            t: 0,
            at: D(-0.74, 0.1),
            turn: 0.6,
            handR: [0.12, 0.4, 0.36],
            handL: [-0.12, 0.38, 0.38],
            face: F("O", "wavy", { brows: worried, sweat: 0.3 }),
            look: [0.9, 0],
          },
          {
            t: 1.5,
            k: 1.4,
            lean: [0, -0.12],
            face: F("O", "teeth", { brows: worried, sweat: 0.8 }),
            handR: [0.18, 0.72, 0.36],
            handL: [-0.18, 0.7, 0.36],
          },
          { t: 3.6, turn: 0.45, lean: [0, 0.05], face: F("O", "line", { brows: worried, sweat: 1 }), look: [0.8, 0.2], handL: [-0.4, 0.2, 0.3] },
          { t: 4.35, k: 1.6, hip: 1.2, lean: [0.1, -0.12], face: F("line", "gnash", { brows: worried }) },
          { t: 4.84, k: 2.2, hip: 1.02, lean: [-0.12, 0.28], face: F("chevron", "gnash", { brows: worried }) },
          {
            t: 5.62,
            k: 1.1,
            hip: 1.12,
            lean: [-0.02, 0.1],
            face: F("dot", "line", { brows: { ang: -0.2, height: 0.03, lift: 0.09 } }),
            look: [0.7, 0.8],
          },
          {
            t: 6.1,
            at: D(-1.02, 0.16),
            turn: 0.7,
            hip: 1.17,
            lean: [0, -0.04],
            face: F("O", "smile", { brows: up }),
            look: [0.8, 0.3],
            handR: [0.3, 0.55, 0.4],
            handL: [-0.3, 0.55, 0.4],
          },
          { t: KINGS + 0.05, k: 1.5, lean: [0, -0.1], face: F("line", "teeth", { brows: worried }) },
          { t: 7.5, face: F("O", "o", { brows: up }), lean: [0, 0.03] },
          { t: HOOF + 0.05, k: 1.5, lean: [0, -0.1], face: F("line", "teeth", { brows: worried }) },
          { t: 10.35, at: D(-0.5, -0.12), turn: 0.35, hip: 1.02, lean: [-0.05, 0.3], face: F("O", "smile", { brows: up }), look: [0.5, 0.9] },
          { t: 11.3, face: F("O", "o", { brows: up }), look: [0, 0.2], head: { tilt: 0.08 } },
        ],
      },
      fix: (p, t) => reach(p, "handR", makerB, t),
    },
    {
      style: KING,
      script: {
        seed: 5,
        words: quote('"Kalau', 'penjara,"', B0),
        hits: [{ t: KINGS + 0.02, dir: [0.6, 0.2], k: 1 }],
        keys: [
          {
            t: 0,
            at: D(0.72, -0.12),
            turn: -0.35,
            hip: 1.17,
            handR: [0.55, 0.2, 0.3],
            handL: [-0.35, 1.05, 0.4],
            lean: [0.06, 0.12],
            face: F("lid", "line", { brows: { ang: 0.32, height: 0 } }),
            look: [-0.7, 0.1],
          },
          { t: 0.9, k: 1.4, handL: [-0.25, 0.8, 0.75], lean: [0.1, 0.16] },
          {
            t: 1.35,
            k: 1.5,
            turn: -0.9,
            handL: [0.5, 1.12, 0.62],
            lean: [0.02, -0.05],
            face: F("dot", "line", { brows: { ang: 0.36, height: 0 } }),
            look: [-1, -0.1],
          },
          {
            t: 2.8,
            turn: -0.45,
            handL: [-0.4, 0.15, 0.3],
            lean: [0, 0.05],
            face: F("lid", "smirk", { brows: { ang: 0.2, height: 0.02 } }),
            look: [-0.7, 0.2],
          },
          { t: 5.1, face: F("O", "o", { brows: up }), look: [-0.7, 0.6], lean: [0.04, 0.16] },
          { t: 5.7, face: F("dot", "frown", { brows: { ang: 0.34, height: -0.01 } }) },
          { t: 6.25, k: 1.7, hip: 1.22, lean: [-0.1, -0.16], face: F("dot", "gnash", { brows: firm }) },
          { t: 6.76, k: 2.3, hip: 0.98, lean: [0.14, 0.32], face: F("chevron", "gnash", { brows: firm }) },
          {
            t: 7.35,
            k: 1.1,
            at: D(0.98, -0.55),
            handR: [0.48, 0.05, 0.2],
            hip: 1.15,
            turn: -0.6,
            lean: [0, -0.02],
            face: F("O", "wavy", { brows: worried }),
            look: [-0.8, 0.4],
          },
          { t: 8.4, look: [0.6, 0], turn: -0.2 },
          { t: 10.2, at: D(0.32, -0.42), turn: -0.25, hip: 1.05, lean: [0.03, 0.3], face: F("O", "teeth", { brows: up }), look: [-0.4, 0.9] },
          { t: 11.35, face: F("O", "o", { brows: up }), look: [0, 0.2], head: { tilt: -0.08 } },
        ],
      },
      fix: (p, t) => reach(p, "handR", kingB, t),
    },
    {
      style: RIVAL,
      script: {
        seed: 8,
        hits: [KINGS, HOOF].map((t) => ({ t: t + 0.03, dir: [0, -0.5] as [number, number], k: 0.5 })),
        keys: [
          { t: 0, at: D(-0.12, -1.3), turn: 0, handR: [0.12, 0.5, 0.38], handL: [-0.12, 0.42, 0.38], face: F("lid", "smirk"), look: [0.3, 0.1] },
          { t: 1.6, face: F("arc", "grin", { brows: up }) },
          { t: 4.4, face: F("arc", "laugh", { mouthOpen: 0.6 }), handR: [0.2, 0.95, 0.4] },
          { t: 5.15, k: 1.4, face: F("O", "line", { brows: up }), look: [0, 0.6], handR: [0.3, 0.3, 0.3] },
          { t: 7.1, face: F("O", "wavy", { brows: worried }) },
          { t: 9.9, face: F("O", "teeth", { brows: worried }) },
          { t: 10.4, at: D(-0.08, -0.72), hip: 1.12, lean: [0, 0.2], face: F("lid", "frown", { brows: { ang: 0.3, height: 0 } }), look: [0, 0.8] },
        ],
      },
    },
    {
      style: GUARD,
      script: {
        seed: 11,
        hits: [{ t: GUARDS + 0.02, dir: [-0.5, 0], k: 1.1 }],
        keys: [
          { ...guardStands(0, [0.4, 0.75, 0.25]), at: D(-2.75, -2.5), turn: 0.7, face: F("lid", "line"), look: [0.5, 0], handL: [-0.4, 0, 0.12] },
          { t: 1.1, k: 1.3, handL: [-0.85, 0.75, -0.1], face: F("lid", "grin", { brows: { ang: 0.2, height: 0.03 } }), look: [0.4, 0] },
          { t: 1.45, k: 1.5, handL: [-0.75, 0.95, -0.1] },
          { t: 1.8, k: 1.5, handL: [-0.85, 0.7, -0.1] },
          { t: 2.9, at: D(-0.62, -0.62), turn: 0.45, handL: [-0.4, 0, 0.12], face: F("dot", "line"), look: [0.6, 0.3] },
          { t: 7.1, k: 1.6, hip: 1.22, lean: [0.08, -0.14], handL: [0.1, 0.9, 0.4], face: F("dot", "gnash", { brows: firm }), look: [0.6, 0.7] },
          { t: 7.74, k: 2.2, hip: 1.0, lean: [-0.1, 0.26], face: F("chevron", "gnash", { brows: firm }) },
          { t: 8.9, k: 1, hip: 1.15, lean: [0, 0], handL: [-0.4, 0, 0.12], face: F("O", "wavy", { brows: worried }), look: [0.5, 0.5] },
          { t: 10.4, hip: 1.12, lean: [-0.05, 0.16], face: F("O", "o", { brows: up }), look: [0.4, 0.8] },
        ],
      },
      fix: (p0, t) => {
        // the blow runs back into him: he rings like a bell
        const p = reach(p0, "handR", guardB, t),
          a = t - GUARDS,
          k = a > 0 && a < 1.1 ? 0.045 * (1 - a / 1.1) : 0;
        if (!k) return p;
        const j = k * Math.sin(t * 95);
        return {
          ...p,
          hips: [p.hips[0] + j, p.hips[1], p.hips[2]],
          handR: [p.handR[0] - j, p.handR[1] + j, p.handR[2]],
          head: { ...p.head, dx: (p.head?.dx ?? 0) - 1.4 * j, tilt: (p.head?.tilt ?? 0) + 1.2 * j },
        };
      },
    },
  ],
  build: (g) => {
    const c = crown(),
      hammer = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_clean"] }),
      d = glassDrop(),
      nag = horse(),
      pike = model("halberd", { px: 2.6, line: 1.4 }),
      fx: [Fx, number][] = [TING, KINGS, GUARDS, HOOF].flatMap((t, i): [Fx, number][] => {
        const a = flash({ R: 0.36 }),
          b = sparks({ n: 34, v: 2, dir: [i === 1 ? 0.3 : -0.1, 0.8, 0.5], life: 0.55, seed: 40 + i });
        a.position.set(-0.05, 0.84, 0.16);
        b.position.copy(a.position);
        return [
          [a, t],
          [b, t],
        ];
      }),
      gate = opening(new THREE.SphereGeometry(0.094, 40, 24).scale(1.55, 1, 0.9)),
      gleam = halo("#eafcff", 0.5, 0);
    d.scale.setScalar(1.25);

    gate.position.set(-0.05, 0.715, 0.03);
    gleam.position.set(-0.08, 0.77, 0.14);
    g.add(c, hammer, d, nag.mesh, pike, ...fx.map((f) => f[0]), gate, gleam);
    g.userData.gate = gate;
    const spots = [0, 1, 2, 3].map(() => contact(0, 0, 0.28)),
      shade = contact(0, -0.2, 0.7);
    g.add(...spots, shade);
    const play = run(fx),
      A = new THREE.Object3D(),
      B = new THREE.Object3D();
    return (t, poses, cam) => {
      const [maker, king, , guard] = poses;
      play(t);
      poses.forEach((p, i) => spots[i].position.set(p.hips[0] / 2, spots[i].position.y, p.hips[2] / 2));
      const jump = t > KINGS ? hop(t - KINGS, 0.2) : 0;
      wear(c, king, cam, jump, 0.5 * Math.sin(clamp((t - KINGS) / 0.42) * PI) + (t > KINGS + 0.3 ? 0.14 : 0));
      // the king holds it, the maker takes it, the king snatches it back
      const s = tween(spinB, t),
        w = smooth(clamp((t - 3.85) / 0.2)) - smooth(clamp((t - 5.85) / 0.2));
      inHand(A, king.handR, cam, s);
      inHand(B, maker.handR, cam, s);
      hammer.position.lerpVectors(A.position, B.position, w);
      hammer.quaternion.slerpQuaternions(A.quaternion, B.quaternion, w);
      let y = 0,
        wob = 0;
      for (const [q, h] of [
        [TING, 0.09],
        [KINGS, 0.12],
        [GUARDS, 0.07],
        [HOOF, 0.03],
      ]) {
        if (t >= q && t < q + 0.75) y = hop(t - q, h);
        wob += h * 3 * swing(t - q - 0.02, 14, 0.22);
      }
      d.position.set(ANVIL[0], ANVIL[1] + y, ANVIL[2]);
      d.rotation.set(0, 0.15 + 0.7 * wob, wob);
      hold(pike, guard.handR, cam, [0, 0], tween(pikeB, t)[0]);
      nag.mesh.position.set(nagX(t), t < 9.35 && t > 8.1 ? 0.07 * Math.abs(Math.sin((t - 8.15) * 7.8)) : 0, 0.06);
      nag.mesh.visible = t > 8.0;
      shade.position.x = nagX(t) + 0.55;
      nag.show(nagPose(t), cam);
      const q = clamp((t - 10.35) / 0.15) * clamp((11.2 - t) / 0.6);
      (gleam.material as THREE.ShaderMaterial).uniforms.uA.value = q;
      (gleam.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.9;
      gleam.scale.setScalar(0.35 + 0.25 * q);
    };
  },
};

// ---------- C · 66.1 to 84.8 s: he snaps the tail ----------
const C0 = 66.1,
  GRAB = 3.05,
  SNAP = 5.8,
  RUN: [number, number] = [7.45, 10.3],
  BANG = 10.52,
  GIVE = 13.3,
  LEN = 18.7,
  dropC = (t: number): number[] =>
    tween(
      [
        [GRAB, [...ANVIL, 0.15, 0]],
        [3.6, [0.34, 0.98, 0.44, 0.0, 0.06]],
        [4.3, [0.34, 1.0, 0.46, 0, 0.02]],
        [SNAP - 0.05, [0.33, 0.99, 0.46, 0, -0.03]],
        [SNAP + 0.1, [0.31, 0.99, 0.46, 0, 0.03], "out"],
        [LEN, [0.31, 0.99, 0.46, 0, 0.03]],
      ],
      t,
    ),
  tipC = (t: number): V3 => {
    const d = dropC(t),
      bend = smooth(clamp((t - 4.4) / (SNAP - 4.4))) * 0.05;
    return [d[0] + 0.55, d[1] + 0.12 - bend, d[2] + 0.02];
  },
  takeR: Row[] = [
    [GRAB - 0.1, [ANVIL[0] + 0.12, ANVIL[1] + 0.02, 0.12]],
    [GRAB + 0.05, [ANVIL[0] + 0.12, ANVIL[1] + 0.02, 0.12]],
  ],
  makerC: Row[] = [
    [15.35, [-0.56, 1.0, 0.24]],
    [15.75, [-0.66, 0.98, 0.42]],
    [16.35, [-0.94, 0.86, 0.5]],
    [17.5, [-0.94, 0.86, 0.5]],
    [LEN - 0.35, ZERO.hand],
    [LEN + 1, ZERO.hand],
  ],
  kingC: Row[] = [
    [14.6, [-0.42, 0.8, -0.2]],
    [15.3, [-0.52, 1.02, 0.16]],
    [15.6, [-0.52, 1.0, 0.16]],
  ],
  spinC: Row[] = [
    [0, [2.75, -0.7]],
    [14.0, [2.75, -0.7]],
    [14.7, [0.6, -0.7]],
    [15.4, [0.35, -0.8]],
    [16.35, [0.02, -1.5]],
    [17.3, [0.0, -PI / 2]],
    [LEN - 0.35, ZERO.spin],
  ],
  pailC = (t: number, hips: V3): number[] =>
    tween(
      [
        [11.95, [-0.98, 0, 0.42]],
        [12.3, [-0.72, 0.4, 0.5]],
        [12.6, [-0.42, 0.66, 0.5]],
        [GIVE - 0.45, [-0.2, 0.78, 0.52]],
        [GIVE, [hips[0] / 2 - 0.02, 0.58, 0.42]],
        [LEN, [hips[0] / 2 - 0.02, 0.56, 0.42]],
      ],
      t,
    );
const rivalKeys = {
  at: D(0.56, 0.1),
  turn: -0.12,
};
const armsOnDrop = (p: Parameters<NonNullable<Actor["fix"]>>[0], t: number) => {
  const w = smooth(clamp((t - GRAB - 0.05) / 0.12)),
    d = dropC(t),
    tip = tipC(t),
    free = smooth(clamp((t - SNAP) / 0.18)),
    q = reach(p, "handR", takeR, t, 0.25);
  const L: V3 = [tip[0] + 0.05 * free, tip[1] + 0.07 * free, tip[2]],
    l = smooth(clamp((t - 3.75) / 0.3));
  return {
    ...q,
    handR: [0, 1, 2].map((i) => mix(q.handR[i], [d[0] + 0.1, d[1] - 0.03, d[2] + 0.06][i] * 2, w)) as V3,
    handL: [0, 1, 2].map((i) => mix(q.handL[i], L[i] * 2, l)) as V3,
  };
};
export const burst: TShot = {
  len: LEN,
  set: "hall",
  look: () => HALL,
  focus: [0, 0.6, -0.3],
  r: 4.2,
  enter: 0.3,
  hits: [
    { t: SNAP, px: 5 },
    { t: BANG, px: 34 },
    { t: BANG + 0.24, px: 18 },
    { t: BANG + 0.5, px: 9 },
  ],
  cam: [
    st(0, [0.2, 1.18, 2.1], [0.4, 1.04, 0], 58),
    st(1.25, [0.42, 1.2, 1.4], [0.5, 1.12, 0.05], 56),
    st(2.6, [0.02, 1.24, 2.7], [0.14, 1.0, 0], 60),
    st(3.7, [0.46, 1.16, 1.75], [0.5, 1.08, 0.2], 56),
    st(SNAP, [0.6, 1.12, 1.3], [0.58, 1.08, 0.44], 55),
    st(6.3, [0.5, 1.14, 1.9], [0.52, 1.08, 0.3], 56),
    st(7.5, [0.54, 1.12, 1.5], [0.54, 1.08, 0.44], 55),
    st(8.5, [0.36, 1.12, 1.95], [0.44, 1.06, 0.3], 56),
    st(9.9, [0.44, 1.12, 1.4], [0.44, 1.08, 0.44], 54),
    st(10.45, [0.32, 1.12, 1.6], [0.36, 1.04, 0.3], 58),
    st(11.2, [0.05, 1.26, 2.75], [0.1, 1.05, 0], 62),
    st(12.4, [0.36, 1.18, 1.6], [0.44, 1.08, 0.1], 56),
    st(13.5, [0.1, 1.24, 2.7], [0.18, 1.0, 0], 60),
    st(14.5, [0.34, 1.06, 1.7], [0.46, 0.98, 0.1], 58),
    st(16.0, [-0.62, 1.18, 1.85], [-0.76, 1.12, 0.1], 55, 30),
    st(17.0, [-0.8, 1.2, 1.3], [-0.86, 1.18, 0.4], 48),
    { ...ZERO.cam, f: LEN * 30 },
  ],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        hits: [{ t: BANG, dir: [-0.9, 0.1], k: 1.5 }],
        keys: [
          {
            t: 0,
            at: D(-0.74, 0.1),
            turn: 0.5,
            handR: [0.4, 0.05, 0.2],
            handL: [-0.4, 0.05, 0.2],
            face: F("dot", "line", { brows: up }),
            look: [0.8, 0],
          },
          { t: 3.0, k: 1.4, face: F("O", "teeth", { brows: worried }), handR: [0.4, 0.8, 0.5], handL: [-0.5, 0.85, 0.55], lean: [0, 0.1] },
          { t: 5.9, k: 1.5, face: F("O", "line", { brows: worried }), lean: [0, -0.06] },
          {
            t: 8.6,
            k: 1.4,
            at: D(-0.92, 0.02),
            hip: 0.86,
            lean: [0, 0.35],
            handR: [0.32, 1.08, 0.2],
            handL: [-0.32, 1.08, 0.2],
            face: F("chevron", "gnash"),
          },
          {
            t: 11.6,
            k: 0.9,
            hip: 1.1,
            lean: [0, 0.08],
            handR: [0.4, 0.4, 0.3],
            handL: [-0.4, 0.4, 0.3],
            face: F("O", "o", { brows: up }),
            look: [0.8, 0],
          },
          { t: 12.25, at: D(-0.5, 0.42), turn: 0.95, hip: 1.17, lean: [0, 0.02], face: F("arc", "smile"), look: [0.8, 0] },
          {
            t: GIVE + 0.35,
            at: ZERO.at,
            turn: 0.35,
            face: F("arc", "grin", { brows: up }),
            look: [0.4, 0],
            handR: [0.4, 0.2, 0.3],
            handL: [-0.4, 0.2, 0.3],
          },
          { t: 15.1, turn: 0.2, face: F("dot", "smile", { brows: up }), look: [0.4, 0] },
          {
            t: 16.0,
            turn: 0.15,
            head: { turn: -0.15, tilt: -0.06 },
            look: [-0.6, 0.1],
            face: F("dot", "o", { brows: up }),
            handL: [-0.45, 0.25, 0.35],
          },
          { t: 17.25, turn: ZERO.turn, head: { turn: 0, tilt: 0 }, handR: [0.55, 0.65, 0.5], look: [0, 0], face: ZERO.face },
        ],
      },
      fix: (p, t) => {
        const q = reach(p, "handR", makerC, t, 0.35),
          c = pailC(t, [1.12, 0, 0]),
          w = smooth(clamp((t - 11.75) / 0.2)) * (1 - smooth(clamp((t - GIVE) / 0.2))),
          to = (s: number, h: V3): V3 => [mix(h[0], (c[0] - 0.14 * s) * 2, w), mix(h[1], (c[1] + 0.24) * 2, w), mix(h[2], (c[2] + 0.12) * 2, w)];
        return w > 0 ? { ...q, handR: to(1, q.handR), handL: to(-0.4, q.handL) } : q;
      },
    },
    {
      style: KING,
      script: {
        seed: 5,
        hits: [{ t: BANG, dir: [-0.4, -0.7], k: 1.5 }],
        keys: [
          {
            t: 0,
            at: D(-0.18, -0.85),
            turn: 0.3,
            handR: [0.45, 0.05, 0.25],
            handL: [-0.4, 0.1, 0.3],
            face: F("lid", "line", { brows: { ang: 0.1, height: 0.02 } }),
            look: [0.6, 0],
          },
          { t: 3.1, face: F("O", "o", { brows: up }), look: [0.7, 0.2] },
          { t: 6.0, face: F("O", "line", { brows: up }) },
          { t: 9.6, k: 1.5, hip: 0.92, lean: [0, 0.2], face: F("O", "teeth", { brows: worried }), handL: [-0.3, 1.05, 0.25] },
          { t: 11.8, k: 0.9, hip: 1.15, lean: [0, 0], handL: [-0.4, 0.2, 0.3], face: F("O", "o", { brows: up }), look: [0.7, 0.1] },
          { t: 13.4, face: F("arc", "grin", { brows: up }), hip: 1.18 },
          { t: 14.5, at: D(-0.3, -0.3), turn: -0.4, face: F("lid", "smile", { brows: up }), look: [-0.8, 0.1] },
          { t: 16.2, at: D(0.55, -1.0), hip: 1.05, turn: -0.2, handR: [0.42, 0.1, 0.3], face: F("lid", "smile") },
        ],
      },
      fix: (p, t) => reach(p, "handR", kingC, t, 0.3),
    },
    during(
      {
        style: RIVAL,
        script: {
          seed: 8,
          words: quote('"Ah,', 'biasa!"', C0),
          keys: [
            {
              t: 0,
              ...rivalKeys,
              handR: [0.35, 0.35, 0.35],
              handL: [-0.5, 0.75, 0.4],
              hip: 1.17,
              lean: [0, 0.04],
              face: F("lid", "smirk", { brows: { ang: 0.12, height: 0.03 } }),
              look: [-0.3, 0.1],
            },
            { t: 0.7, k: 1.4, handL: [-0.72, 0.9, 0.3], lean: [-0.06, -0.06], head: { tilt: 0.1 }, look: [0, 0] },
            { t: 1.35, k: 1.5, handL: [-0.4, 0.45, 0.55], lean: [0.05, 0.1], head: { tilt: -0.05 } },
            {
              t: 2.45,
              k: 1.3,
              handL: [-0.4, 0.2, 0.3],
              hip: 1.08,
              lean: [0.16, 0.24],
              look: [-0.7, 0.7],
              face: F("lid", "grin", { brows: { ang: 0.25, height: 0.01 } }),
              head: { tilt: 0 },
            },
            { t: 3.2, k: 1.2, hip: 1.17, lean: [0, -0.03], look: [-0.2, 0.7], face: F("arc", "grin", { brows: up }) },
            { t: 4.2, look: [0.5, 0.6], face: F("lid", "smirk", { brows: { ang: 0.2, height: 0.02 } }) },
            { t: 5.1, k: 0.8, face: F("lid", "gnash", { brows: firm }), look: [0.6, 0.6], lean: [-0.02, 0.06] },
            { t: SNAP + 0.05, k: 1.6, face: F("lid", "grin", { brows: { ang: 0.05, height: 0.05 } }), look: [0, 0], lean: [0, -0.05], calm: true },
            { t: 7.6, k: 1.4, face: F("dot", "grin", { brows: { ang: 0, height: 0.05 } }), look: [0.6, 0.6] },
            { t: 8.5, face: F("O", "line", { brows: up }), look: [0.2, 0.7] },
            { t: 9.5, k: 1.3, face: F("O", "teeth", { brows: worried }), look: [-0.3, 0.7], lean: [0, -0.14], head: { dy: 0.02 } },
          ],
        },
        fix: (p, t) => armsOnDrop(p, t),
      },
      -9, // he is already there, seen through the keyhole
      BANG + 0.05,
    ),
    during(
      {
        style: RIVAL_DUST,
        script: {
          seed: 8,
          hits: [{ t: BANG, dir: [0.6, -0.5], k: 1.6 }],
          keys: [
            {
              t: 0,
              ...rivalKeys,
              handR: [0.55, 0.65, 0.4],
              handL: [-0.55, 0.65, 0.4],
              lean: [0, -0.1],
              face: F("O", "line", { brows: up }),
              look: [0, 0],
            },
            { t: 11.6, handR: [0.45, 0.45, 0.45], handL: [-0.45, 0.45, 0.45], lean: [0, 0], look: [-0.3, 0.8], face: F("O", "line", { brows: up }) },
            { t: 12.5, look: [0, 0], face: F("dot", "line", { brows: { ang: -0.1, height: 0.03 } }) },
            { t: GIVE, k: 1.5, hip: 1.05, lean: [0, 0.08], face: F("O", "o", { brows: up }), look: [-0.2, 0.7] },
            { t: GIVE + 0.7, hip: 1.12, lean: [0, 0], face: F("lid", "frown", { brows: worried }), look: [0, 0] },
          ],
        },
        fix: (p, t) => {
          const c = pailC(t, p.hips),
            w = smooth(clamp((t - GIVE + 0.2) / 0.25)),
            to = (s: number, h: V3): V3 => [mix(h[0], (c[0] - 0.2 * s) * 2, w), mix(h[1], (c[1] + 0.12) * 2, w), mix(h[2], (c[2] + 0.1) * 2, w)];
          return { ...p, handR: to(1, p.handR), handL: to(-1, p.handL) };
        },
      },
      BANG + 0.05,
      99,
    ),
    {
      style: GUARD,
      script: {
        seed: 11,
        hits: [{ t: BANG, dir: [0.3, -0.8], k: 1.5 }],
        keys: [
          { ...guardStands(0), at: D(1.1, -1.35), turn: -0.3, face: F("dot", "line"), look: [-0.5, 0.1] },
          { t: 3.2, face: F("O", "o", { brows: up }), look: [-0.6, 0.2] },
          { t: 9.7, k: 1.4, hip: 0.95, handL: [-0.25, 1.1, 0.25], face: F("chevron", "gnash") },
          { t: 12.0, hip: 1.17, handL: [-0.4, 0, 0.12], face: F("O", "o", { brows: up }) },
          { t: 13.6, face: F("arc", "laugh", { mouthOpen: 0.7 }) },
        ],
      },
    },
  ],
  build: (g, set) => {
    const c = crown(),
      hammer = model("gold_hammer", { px: 3.4, line: 1.6, hide: ["face_clean"] }),
      m = glass(),
      d = glassModel("glass_drop", m, { line: 0.01, hide: ["tip"] }),
      tip = glassModel("glass_drop", glass(), { line: 0.01, hide: ["drop", "tail"] }),
      nag = horse(),
      pike = model("halberd", { px: 2.6, line: 1.4 }),
      pail = bucket({ r: 0.2 }),
      front = halo("#ffffff", 0.4, 0),
      snap = flash({ R: 0.09, color: "#dffaff" }),
      star = flash({ R: 1.5, color: "#c9f6ff" }),
      bits = splinters({ n: 170, seed: 12, v: 3.4, dir: [0, 0.45, 0.3], floor: -0.97, size: 0.05, colors: GLASS }),
      clouds = [
        smoke({ R: 0.42, n: 12, a: 0.95, seed: 3, dir: [-0.9, 0.5, 0.35], life: 1.7, top: "#ffffff", low: "#cfe3ea", rise: 0.12 }),
        smoke({ R: 0.42, n: 12, a: 0.95, seed: 7, dir: [0.85, 0.6, 0.3], life: 1.8, top: "#ffffff", low: "#cfe3ea", rise: 0.12 }),
        smoke({ R: 0.4, n: 10, a: 0.95, seed: 9, dir: [0, 1, -0.1], life: 1.7, top: "#ffffff", low: "#d8e8ee", rise: 0.25 }),
      ],
      slug = new THREE.Group();
    // the bullet that loses the race against the crack
    const brass = toon({ color: "#d99a3a", spec: 0.9 });
    slug.add(
      new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.03, 8, 18).rotateZ(PI / 2), brass),
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.0145, 0.0145, 0.006, 20).rotateZ(PI / 2).translate(0.012, 0, 0),
        toon({ color: "#b5602c", spec: 0.7 }),
      ),
    );
    inkAll(slug, { px: 2.4, edges: false });
    const wake = [0, 1, 2].map((i) => {
      const q = new THREE.Mesh(
        new THREE.PlaneGeometry(0.16, 0.004).translate(0.1, 0, 0),
        new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }),
      );
      q.position.set(0.02 + 0.03 * (i % 2), (i - 1) * 0.014, 0);
      q.userData.noInk = true;
      return q;
    });
    slug.add(...wake);
    d.scale.setScalar(1.25);
    tip.scale.setScalar(1.25);
    nag.mesh.position.set(-1.9, 0, -2.3);
    for (const f of [star, bits, ...clouds]) f.position.set(0.34, 0.99, 0.5);
    g.add(c, hammer, d, tip, nag.mesh, pike, pail, front, snap, star, bits, ...clouds, slug);
    const spots = [0, 1, 2, 3, 4].map(() => contact(0, 0, 0.28));
    g.add(...spots);
    const play = run([[snap, SNAP], [star, BANG], [bits, BANG], ...clouds.map((q, i): [Fx, number] => [q, BANG + 0.03 * i])]),
      lamps = set.userData.lamps as THREE.Object3D[];
    return (t, poses, cam) => {
      const [maker, king, , dusty, guard] = poses;
      play(t);
      poses.forEach((p, i) => spots[i].position.set(p.hips[0] / 2, spots[i].position.y, p.hips[2] / 2));
      lamps.forEach((l, i) => (l.rotation.z = 0.2 * swing(t - BANG - 0.1, 3.4 + 0.3 * i, 0.06)));
      wear(c, king, cam, hop(t - BANG - 0.05, 0.28), 0.6 * Math.sin(clamp((t - BANG) / 0.5) * PI) + (t > BANG + 0.4 ? -0.16 : 0));
      const s = tween(spinC, t),
        w = smooth(clamp((t - 15.4) / 0.25)),
        A = new THREE.Object3D(),
        B = new THREE.Object3D();
      inHand(A, king.handR, cam, s);
      inHand(B, maker.handR, cam, s);
      hammer.position.lerpVectors(A.position, B.position, w);
      hammer.quaternion.slerpQuaternions(A.quaternion, B.quaternion, w);
      const q = dropC(t);
      d.visible = tip.visible = t < BANG;
      d.position.set(q[0], q[1], q[2]);
      d.rotation.set(0, q[3], q[4] + (t > 9.4 ? 0.02 * Math.sin(t * 80) * clamp((t - 9.4) / 0.8) : 0));
      tip.position.copy(d.position);
      tip.rotation.copy(d.rotation);
      if (t < SNAP) {
        // it bends before it breaks
        const b = smooth(clamp((t - 4.4) / (SNAP - 4.4)));
        tip.rotation.z -= 0.09 * b;
        tip.position.y += 0.035 * b;
      } else {
        const e = smooth(clamp((t - SNAP) / 0.18));
        tip.position.x += 0.06 * e;
        tip.position.y += 0.07 * e;
        tip.rotation.z += 0.12 * e;
      }
      snap.position.set(q[0] + 0.39, q[1] + 0.07, q[2] + 0.02);
      // the crack: from the snapped end to the head
      const u = clamp((t - RUN[0]) / (RUN[1] - RUN[0])),
        x = t < RUN[0] ? 9 : mix(0.31, -0.125, u);
      m.uniforms.uX.value = x;
      const on = t > RUN[0] && t < BANG;
      front.visible = on;
      const bow = x > 0.1 ? 0.055 * smooth(clamp((x - 0.12) / 0.12)) : 0;
      front.position.set(q[0] + Math.max(-0.12, Math.min(0.31, x)) * 1.25, q[1] + bow * 1.25, q[2] + 0.06);
      front.scale.setScalar(0.22 + 0.05 * Math.sin(t * 60) + 0.5 * clamp((t - 10.2) / 0.3));
      (front.material as THREE.ShaderMaterial).uniforms.uA.value = 1;
      (front.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.8;
      slug.visible = t > RUN[0] && t < BANG;
      slug.position.set(mix(1.18, 0.62, clamp((t - RUN[0]) / 3.0)), 1.2, 0.5);

      const b = pailC(t, dusty.hips);
      pail.position.set(b[0], b[1] + (t > GIVE ? 0.02 * swing(t - GIVE, 12, 0.3) : 0), b[2]);
      hold(pike, guard.handR, cam, [0, 0], 0.02);
      nag.show(
        {
          ...HORSE_STANDS,
          nod: 0.05 * Math.sin(t * 1.3) - 0.5 * swing(t - BANG, 8, 0.4),
          blink: t % 3.1 < 0.12 ? 1 : 0,
          eye: [0.6, 0],
          ear: t > SNAP && t < BANG ? -0.08 : 0,
        },
        cam,
      );
    };
  },
};
