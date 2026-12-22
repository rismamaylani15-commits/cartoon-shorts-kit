// Tetes kaca · THE CUT DROP UNDER WATER, 47.2 to 66.1 s: the skin sets, the inside pulls, a crack is pinched shut, the key hangs at the tail.
import * as THREE from "three";
import { DAY, type Look, type V3 } from "../../kit/toon/look";
import { contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { flash, halo, smoke, type Fx } from "../../kit/toon/fx";
import { put, run, st } from "../../kit/toon/player";

import { swing } from "../../kit/drawn/perform";
import { clamp, mix, smooth } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import { MAKER } from "./cast";
import { cutDrop } from "./drop";
import { D } from "./hall";
import { moved, opening, tween, type Row, type TShot } from "./tools";

const WATER: Look = {
  ...DAY,
  sun: [-0.2, 0.95, 0.35],
  lit: "#e2ffff",
  shade: "#5f9fc4",
  cast: "#6fb0c6",
  fog: "#3f9dbb",
  fogD: [6, 26],
  character: { light: "#eefeff", shade: "#cfe8f2", ink: "#2b1a20" },
};
const F = (eyes: Face["eyes"], mouth: Face["mouth"], o: Partial<Face> = {}): Face => ({ eyes, mouth, ...o });
const up = { ang: 0, height: 0.07 },
  firm = { ang: 0.3, height: -0.01 };
const X = 0.45, // the drop stands here
  LAND = 1.75, // it has sunk to its place
  LOCK = 15.6, // the shackle snaps shut
  S = 1.75,
  LOCK_AT: V3 = [X, 3.45, 0.25],
  CRACKS = [
    { t: 11.75, shut: 12.6 },
    { t: 13.05, shut: 13.55 },
  ],
  /** he swims up to the lock: metres above the floor */
  swim: Row[] = [
    [14.3, [0, 0]],
    [16.6, [2.05, 1]],
    [18.9, [2.15, 1]],
  ];
export const inside: TShot = {
  len: 18.9,
  set: "deep",
  look: () => WATER,
  focus: [0, 1.8, 0],
  r: 5.4,
  enter: 0.4,
  hits: [
    { t: LAND, px: 10 },
    { t: CRACKS[0].shut, px: 9 },
    { t: CRACKS[1].shut, px: 7 },
    { t: LOCK, px: 8 },
  ],
  gate: { at: [X, 3.45 + 0.24, 0.38], face: [0, 0.02, 1], near: 0.1, fly: 1.2555 },
  cam: [
    st(0, [0.1, 1.75, 5.6], [0.1, 2.5, 0], 66),
    st(1.2, [-0.05, 1.5, 4.3], [0.0, 1.7, 0], 64),
    st(2.6, [0.5, 1.6, 2.7], [0.5, 1.6, 0], 60),
    st(3.9, [0.1, 1.65, 5.1], [0.1, 1.95, 0], 64),
    st(5.2, [-0.2, 1.3, 3.3], [-0.15, 1.35, 0.2], 62),
    st(6.5, [0.45, 1.55, 2.6], [0.4, 1.5, 0], 60),
    st(7.7, [0.1, 1.6, 4.8], [0.12, 1.8, 0], 64),
    st(9.2, [0.32, 1.35, 2.7], [0.32, 1.35, 0], 60),
    st(10.5, [-0.05, 1.4, 4.1], [0.02, 1.5, 0], 64),
    st(11.8, [0.4, 1.4, 2.6], [0.4, 1.4, 0], 60),
    st(12.9, [0.5, 1.5, 2.2], [0.5, 1.5, 0], 58),
    st(14.2, [0.1, 1.7, 5.0], [0.12, 2.0, 0], 64),
    st(15.7, [0.16, 2.6, 3.4], [0.2, 2.7, 0], 62),
    st(17.2, [0.2, 3.55, 2.4], [0.24, 3.52, 0.1], 58),
  ],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        hits: [{ t: LAND + 0.04, dir: [-0.6, 0.3], k: 0.8 }],
        keys: [
          {
            t: 0,
            at: D(-0.5, 1.0),
            turn: 0.5,
            handR: [0.4, 0.9, 0.35],
            handL: [-0.45, 1.0, 0.35],
            lean: [0, -0.12],
            face: F("O", "o", { brows: up }),
            look: [0.6, -1],
          },
          {
            t: LAND + 0.1,
            k: 1.2,
            lean: [0, 0],
            handR: [0.4, 0.1, 0.3],
            handL: [-0.4, 0.3, 0.35],
            face: F("dot", "smile", { brows: up }),
            look: [0.7, -0.2],
          },
          { t: 2.35, k: 1.3, handL: [-0.8, 0.95, 0.25], turn: 0.4, look: [0.3, -0.1], face: F("dot", "grin", { brows: up }) },
          {
            t: 3.8,
            k: 1.4,
            lean: [0.12, -0.14],
            handL: [-0.3, 1.02, 0.45],
            handR: [0.4, 0.95, 0.4],
            face: F("line", "teeth", { brows: { ang: -0.2, height: 0.04 }, sweat: 0.8 }),
          },
          { t: 5.2, k: 0.7, lean: [0, 0.02], handR: [0.3, 0.55, 0.45], handL: [-0.3, 0.55, 0.45], face: F("O", "o", { brows: up }), look: [0.7, 0] },
          // he pulls on ropes nobody sees
          { t: 6.5, k: 1.5, lean: [0.1, -0.2], handR: [0.2, 0.6, 0.25], handL: [-0.1, 0.62, 0.35], face: F("chevron", "gnash", { brows: firm }) },
          { t: 7.3, k: 1.5, lean: [0.0, 0.05], handR: [0.1, 0.65, 0.7], handL: [-0.35, 0.68, 0.7] },
          {
            t: 7.75,
            k: 1.7,
            lean: [0.16, -0.26],
            hip: 1.08,
            handR: [0.25, 0.55, 0.2],
            handL: [-0.05, 0.6, 0.3],
            face: F("chevron", "gnash", { brows: firm, sweat: 1 }),
          },
          {
            t: 8.85,
            k: 1.3,
            hip: 1.17,
            lean: [0, 0],
            handR: [0.4, 0.1, 0.25],
            handL: [-0.42, 0.98, 0.5],
            face: F("lid", "smirk", { brows: { ang: 0.2, height: 0.02 } }),
            look: [0, 0],
          },
          { t: 9.6, k: 1.8, handL: [-0.42, 0.9, 0.62], lean: [0, 0.06], face: F("dot", "gnash", { brows: firm }), look: [0, 0] },
          { t: 10.9, k: 1.3, handL: [-0.35, 0.4, 0.4], lean: [0, 0.06], face: F("O", "o", { brows: up }), look: [0.8, -0.2] },
          {
            t: CRACKS[0].t,
            k: 1.7,
            lean: [0.05, -0.16],
            handR: [0.35, 0.95, 0.3],
            handL: [-0.35, 0.95, 0.3],
            face: F("O", "teeth", { brows: { ang: -0.3, height: 0.05 } }),
          },
          { t: CRACKS[0].shut + 0.05, k: 1.5, lean: [0, 0], handR: [0.35, 0.3, 0.3], handL: [-0.35, 0.3, 0.3], face: F("O", "smile", { brows: up }) },
          { t: CRACKS[1].shut + 0.05, face: F("arc", "grin", { brows: up }), head: { tilt: 0.07 } },
          {
            t: 14.3,
            k: 1.1,
            at: D(-0.5, 1.0),
            handR: [0.5, 1.1, 0.2],
            handL: [-0.5, 1.1, 0.2],
            face: F("dot", "smile", { cheeks: [0.5, 0.5] }),
            look: [0.4, -1],
            head: { tilt: 0 },
          },
          { t: 16.5, k: 1.2, turn: 0.55, handR: [0.45, 0.2, 0.3], handL: [-0.85, 0.72, 0.1], face: F("dot", "grin", { brows: up }), look: [0.7, 0] },
          { t: 17.3, look: [0, 0], face: F("lid", "smirk", { brows: { ang: 0, height: 0.03, lift: 0.08 } }) },
        ],
      },
      fix: (p, t) => {
        const [y, k] = tween(swim, t);
        if (!k) return p;
        const beat = Math.sin(t * 7),
          side = 0.5 * smooth(clamp((t - 14.6) / 2)),
          q = moved(p, [side, 2 * y + 0.07 * Math.sin(t * 2.4), -3.6 * side]);
        const swimArm = 0.35 * beat * k * (1 - smooth(clamp((t - 16.3) / 0.3)));
        return {
          ...q,
          footR: { ...q.footR, p: [q.footR.p[0] - 0.12 * k, q.footR.p[1] + 0.1 + 0.16 * beat * k, q.footR.p[2] - 0.35 * k], toe: 1.1 * k },
          footL: { ...q.footL, p: [q.footL.p[0] - 0.12 * k, q.footL.p[1] + 0.1 - 0.16 * beat * k, q.footL.p[2] - 0.35 * k], toe: 1.1 * k },
          handR: [q.handR[0] - 0.3 * Math.abs(swimArm), q.handR[1] - swimArm - 0.2 * Math.abs(beat) * k, q.handR[2]],
          handL: [q.handL[0] + 0.3 * Math.abs(swimArm), q.handL[1] - swimArm, q.handL[2]],
        };
      },
    },
  ],
  build: (g, set) => {
    const d = cutDrop(S),
      u = d.userData.u as Record<string, { value: number }>,
      hand = d.userData.hand as THREE.Mesh,
      lock = put(model("padlock", { px: 3.4, line: 1.8, hide: ["shackle"] }), LOCK_AT),
      bow = put(model("padlock", { px: 3.4, line: 1.8, hide: ["body", "plate", "rivets"] }), LOCK_AT),
      gate = opening(new THREE.PlaneGeometry(0.13, 0.26)),
      gleam = halo("#ffe9a8", 1.1, 0),
      cold = halo("#e9ffff", 5, 0),
      pinch = CRACKS.map(() => flash({ R: 0.3, color: "#dffcff" })),
      steam = [-1, 1].map((s) =>
        smoke({ R: 0.36, n: 10, a: 0.7, seed: 6 + s, dir: [s * 0.8, 0.5, 0.1], life: 1.9, top: "#ffffff", low: "#bfe9f2", rise: 1.1 }),
      );
    lock.scale.setScalar(1.5);
    bow.scale.setScalar(1.5);
    gate.position.set(X, 3.45 + 0.225, 0.36);
    gleam.position.set(X, 3.72, 0.5);
    pinch.forEach((p) => p.position.set(X + 0.6, 1.7, 0.25));

    steam.forEach((q) => q.position.set(X, 1.2, 0.2));
    const spots = [contact(X, 0, 1.1), contact(-0.5, 1.0, 0.28)];
    g.add(d, lock, bow, gate, gleam, cold, ...pinch, ...steam, ...spots);
    g.userData.gate = gate;

    const play = run([...pinch.map((p, i): [Fx, number] => [p, CRACKS[i].shut]), [steam[0], 0.9], [steam[1], 1.1]]);
    return (t, [maker]) => {
      play(t);
      set.userData.play(t);
      const fall = smooth(clamp((t + 1.2) / (LAND + 1.2))),
        y = mix(6.4, 1.85, fall) + (t > LAND ? 0.05 * swing(t - LAND, 9, 0.3) : 0),
        // the threads tighten: the whole drop is drawn in and trembles
        pull = smooth(clamp((t - 6.45) / 1.3)),
        strain = pull * (1 - smooth(clamp((t - 9.6) / 0.6)));
      d.position.set(X + 0.006 * strain * Math.sin(t * 60), y, 0);
      d.scale.setScalar(1 - 0.035 * smooth(clamp((t - 5.2) / 1.6)) - 0.02 * strain * Math.abs(Math.sin(t * 6)));
      d.rotation.z = 0.05 * Math.sin(t * 1.7) * (1 - smooth(clamp((t - LAND) / 1.4)));
      u.uT.value = t;
      u.uHard.value = smooth(clamp((t - 2.35) / 1.15));
      u.uCold.value = 0.55 * smooth(clamp((t - 5.15) / 1.4));
      u.uPull.value = pull;
      const c = CRACKS[t < 12.95 ? 0 : 1],
        a = t - c.t;
      u.uRun.value = a > 0 ? 0.92 * smooth(clamp(a / 0.45)) : 0;
      u.uPinch.value = smooth(clamp((t - c.shut + 0.14) / 0.14));
      u.uGlow.value = 0.9 * smooth(clamp((t - 14.1) / 1.2));
      const f = smooth(clamp((t - 8.75) / 0.35)),
        squeeze = 0.07 * swing(t - 9.62, 13, 0.25) + 0.03 * Math.sin(t * 5);
      hand.visible = f > 0;
      hand.scale.setScalar(Math.max(0.01, f * (1.15 - squeeze) - 0.15 * smooth(clamp((t - 9.6) / 0.15))));
      (cold.material as THREE.ShaderMaterial).uniforms.uA.value = 0.55 * clamp((t - 2.9) / 0.4) * clamp((4.0 - t) / 0.6);
      cold.position.set(X, 1.85, 0.4);
      const k = clamp((LOCK - t) / 0.12),
        in_ = smooth(clamp((t - 14.2) / 0.5));
      lock.visible = bow.visible = in_ > 0.01;
      const s = 1.5 * in_ * (1 + 0.05 * swing(t - LOCK, 14, 0.3));
      lock.scale.setScalar(s);
      bow.scale.setScalar(s);
      bow.position.y = LOCK_AT[1] + 0.16 * smooth(k);
      const sway = 0.1 * swing(t - LOCK, 6, 0.2);
      lock.rotation.z = bow.rotation.z = sway * (1 - clamp((t - 16.6) / 0.4));
      (gleam.material as THREE.ShaderMaterial).uniforms.uA.value =
        0.75 * clamp((t - LOCK) / 0.2) * (0.75 + 0.25 * Math.sin(t * 4)) * clamp((18.7 - t) / 0.8);
      (gleam.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.7;
      spots[0].scale.setScalar(mix(0.4, 1, fall));
      spots[1].visible = maker.footR.p[1] < 0.4;
    };
  },
};
