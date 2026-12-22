// Tetes kaca · THE GLASS WORKSHOP, 15.6 to 35 s: molten glass over cold water, the rival rolls on the floor; two drops burst, the third just lies there.
import * as THREE from "three";
import { CABIN, rgb, type Look, type V3 } from "../../kit/toon/look";
import { contact } from "../../kit/toon/props";
import { model } from "../../kit/toon/models";
import { flash, halo, smoke, sparks, splinters, type Fx } from "../../kit/toon/fx";
import { run, st } from "../../kit/toon/player";
import { hold } from "../../kit/drawn/actions";
import { swing } from "../../kit/drawn/perform";
import { clamp, mix, smooth } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import { MAKER, RIVAL } from "./cast";
import { glass, glassModel } from "./glass";
import { D } from "./hall";
import { opening, reach, tween, type Row, type TShot } from "./tools";

const PI = Math.PI,
  SHOP: Look = { ...CABIN, sun: [0.55, 0.75, 0.5], lit: "#fff1dc", shade: "#b5846c", cast: "#b98c80", fog: "#8a4d28", fogD: [9, 30] };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], o: Partial<Face> = {}): Face => ({ eyes, mouth, ...o });
const worried = { ang: -0.28, height: 0.05 },
  firm = { ang: 0.3, height: -0.01 },
  up = { ang: 0, height: 0.07 };
const WATER_Y = 0.415,
  PAIL: V3 = [0, 0, 0.75],
  /** each drop: it grows out of the blob, lets go, bursts (the third never does) */
  DROPS = [
    { grow: 1.9, full: 3.6, fall: 10.24, pop: 10.72 },
    { grow: 11.1, full: 11.75, fall: 11.98, pop: 12.6 },
    { grow: 13.0, full: 13.9, fall: 14.26, pop: 99 },
  ],
  IN = (d: { fall: number }) => d.fall + 0.21, // it meets the water
  rodHand: Row[] = [
    [0, [-0.6, 1.12, 0.72]],
    [0.9, [-0.6, 1.14, 0.72]],
    [1.75, [-0.6, 1.02, 0.76]],
    [14.7, [-0.6, 1.02, 0.76]],
    [15.5, [-0.86, 0.78, 0.6]],
    [19.6, [-0.86, 0.78, 0.6]],
  ],
  rodRoll: Row[] = [
    [0, [0.42]],
    [0.9, [0.42]],
    [1.75, [-0.02]],
    [14.7, [-0.02]],
    [15.5, [1.42]],
    [19.6, [1.42]],
  ];
/** clear water with rings that run out from each splash */
const surface = () => {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uR: { value: [new THREE.Vector2(-9, 0), new THREE.Vector2(-9, 0), new THREE.Vector2(-9, 0)] },
      uG: { value: 0 },
      uC: { value: rgb("#3cb4e0") },
    },
    vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 p; uniform vec2 uR[3]; uniform float uG; uniform vec3 uC;
void main(){ float d = length(p), k = 0.0; for (int i = 0; i < 3; i++) { float a = uR[i].x; if (a > 0.0 && a < 2.2) { float w = abs(fract(d * 9.0 - a * 2.6) - 0.5); k += smoothstep(0.10, 0.04, w) * smoothstep(a * 0.42, a * 0.42 - 0.04, d) * (1.0 - a / 2.2); } }
  float edge = smoothstep(0.270, 0.285, d); vec3 c = mix(uC, vec3(0.86, 0.98, 1.0), clamp(k + 0.8 * edge * (1.0 - smoothstep(0.292, 0.297, d)), 0.0, 1.0));
  c = mix(c, vec3(1.0, 0.72, 0.36), uG * smoothstep(0.22, 0.0, d) * 0.8); float g = smoothstep(0.03, 0.0, abs(p.y + 0.5 * p.x - 0.1)) * smoothstep(0.26, 0.2, d); c += 0.22 * g;
  gl_FragColor = vec4(c, clamp(0.5 + 0.5 * k + 0.3 * edge + 0.2 * uG, 0.0, 0.95)); }`,
  });
  const q = new THREE.Mesh(new THREE.CircleGeometry(0.298, 56), m);
  q.rotation.x = -PI / 2;
  q.position.set(PAIL[0], WATER_Y, PAIL[2]);
  q.userData = { noInk: true, noAO: true };
  q.renderOrder = 6;
  return q;
};
const ROLL: [number, number] = [5.75, 8.0];
export const workshopShot: TShot = {
  len: 19.4,
  set: "shop",
  look: () => SHOP,
  focus: [0, 0.6, 0.5],
  r: 3.6,
  enter: 0.2,
  hits: [
    { t: 5.75, px: 10 },
    { t: DROPS[0].pop, px: 15 },
    { t: DROPS[1].pop, px: 17 },
  ],
  gate: { at: [-0.05, 0.13, 0.75], face: [0, 1, 0.5], near: 0.14, fly: 1.2555 },
  cam: [
    st(0, [0.05, 1.42, 3.2], [0, 1.02, -0.4], 64),
    st(1.0, [-0.46, 1.2, 1.95], [-0.54, 1.08, 0.4], 58),
    st(2.1, [0.1, 1.2, 3.0], [-0.06, 0.94, 0.5], 60),
    st(3.3, [-0.08, 0.98, 1.65], [-0.1, 0.66, 0.72], 58),
    st(4.5, [0.5, 1.2, 1.85], [0.62, 1.1, 0.3], 58, 28),
    st(5.3, [0.3, 1.14, 2.9], [0.45, 0.94, 0.4], 60),
    st(6.3, [0.62, 0.66, 2.3], [0.8, 0.46, 0.5], 60),
    st(7.6, [0.42, 0.95, 3.0], [0.7, 0.58, 0.5], 60),
    st(8.9, [0.46, 1.16, 2.1], [0.56, 1.0, 0.4], 58),
    st(10.0, [0.05, 1.3, 3.25], [0.02, 0.9, 0.5], 60),
    st(10.75, [-0.05, 1.02, 1.75], [-0.07, 0.7, 0.72], 60),
    st(11.6, [0.0, 1.26, 3.15], [0, 0.9, 0.5], 60),
    st(12.7, [0.24, 1.08, 2.25], [0.26, 0.86, 0.6], 60),
    st(13.5, [-0.12, 1.24, 3.1], [-0.1, 0.92, 0.5], 58),
    st(14.4, [-0.32, 1.12, 2.1], [-0.36, 0.94, 0.5], 58),
    st(15.4, [0, 1.3, 3.15], [0.02, 0.92, 0.5], 58),
    st(16.6, [0.0, 1.3, 2.65], [0.0, 0.86, 0.55], 60),
    st(17.9, [0.0, 1.62, 1.8], [0, 0.42, 0.72], 58),
  ],
  actors: [
    {
      style: MAKER,
      script: {
        seed: 3,
        hits: [DROPS[0].pop, DROPS[1].pop].map((t) => ({ t: t + 0.03, dir: [-0.8, 0.2] as [number, number], k: 1 })),
        keys: [
          {
            t: 0,
            at: D(-0.6, 0.45),
            turn: 0.5,
            handR: [0.4, 0.8, 0.45],
            handL: [-0.35, 0.45, 0.4],
            face: F("shine", "smile", { brows: up }),
            look: [0.6, -0.4],
          },
          { t: 1.3, k: 0.8, turn: 0.6, lean: [0, 0.1], hip: 1.12, face: F("dot", "line", { brows: firm }), look: [0.8, 0.4] },
          { t: 2.6, face: F("dot", "smirk", { brows: { ang: 0.12, height: 0.01 } }), look: [0.8, 0.6] },
          { t: 4.9, turn: 0.75, face: F("dot", "frown", { brows: worried }), look: [1, 0], lean: [0, 0] },
          { t: 8.9, turn: 0.6, face: F("lid", "line", { brows: { ang: 0.05, height: 0.02 } }), look: [0.7, 0.1] },
          { t: 9.9, k: 1.2, lean: [0, 0.14], face: F("O", "line", { brows: worried }), look: [0.8, 0.8] },
          { t: DROPS[0].pop + 0.03, k: 1.8, lean: [0.05, -0.18], face: F("chevron", "gnash"), handL: [-0.3, 1.0, 0.4] },
          { t: 11.35, k: 1, lean: [0, 0.08], face: F("O", "frown", { brows: worried, sweat: 0.6 }), handL: [-0.35, 0.45, 0.4], look: [0.8, 0.6] },
          { t: DROPS[1].pop + 0.03, k: 1.8, lean: [0.05, -0.18], face: F("chevron", "gnash"), handL: [-0.3, 1.0, 0.4] },
          { t: 13.05, k: 1, lean: [0, 0.1], face: F("dot", "gnash", { brows: firm, sweat: 0.9 }), handL: [-0.35, 0.45, 0.4], look: [0.8, 0.5] },
          { t: 14.5, k: 1.5, lean: [0.03, -0.1], face: F("line", "line", { cheeks: [0.9, 0.9], brows: worried }), handL: [-0.3, 0.95, 0.35] },
          {
            t: 15.5,
            k: 0.8,
            lean: [0, 0.05],
            face: F("O", "line", { brows: { ang: -0.1, height: 0.05, lift: 0.08 } }),
            look: [0.8, 0.6],
            handL: [-0.35, 0.5, 0.4],
          },
          { t: 16.35, at: D(-0.46, 0.3), turn: 0.55, hip: 1.04, lean: [-0.05, 0.32], face: F("O", "o", { brows: up }), look: [0.6, 1] },
          { t: 17.6, face: F("shine", "smile", { brows: up }) },
        ],
      },
      fix: (p, t) => reach(p, "handR", rodHand, t),
    },
    {
      style: RIVAL,
      script: {
        seed: 8,
        hits: [DROPS[0].pop, DROPS[1].pop].map((t) => ({ t: t + 0.03, dir: [0.4, -0.2] as [number, number], k: 0.5 })),
        keys: [
          {
            t: 0,
            at: D(0.64, 0.3),
            turn: -0.5,
            handR: [0.12, 0.5, 0.38],
            handL: [-0.12, 0.42, 0.38],
            face: F("lid", "line", { brows: { ang: 0, height: 0.02, lift: 0.08 } }),
            look: [-0.7, 0],
          },
          { t: 2.2, lean: [0.08, 0.14], face: F("dot", "line", { brows: up }), look: [-0.7, 0.4] },
          { t: 3.4, look: [-0.6, 0.7], face: F("O", "o", { brows: up }) },
          { t: 4.45, k: 1.5, lean: [0, -0.16], handR: [0.85, 0.85, 0.35], handL: [-0.12, 0.35, 0.36], face: F("arc", "laugh", { mouthOpen: 1 }) },
          { t: 5.1, k: 1.4, hip: 1.05, lean: [0, 0.26], handR: [0.14, 0.35, 0.36], face: F("chevron", "laugh", { mouthOpen: 1 }) },
          { t: 5.5, k: 1.5, hip: 0.3, lean: [0, -0.1], feet: { width: 0.3 }, handR: [0.16, 0.36, 0.38], handL: [-0.16, 0.34, 0.38] },
          {
            t: 8.0,
            k: 1.1,
            hip: 1.17,
            lean: [0, 0.05],
            feet: { width: 0.24 },
            face: F("arc", "grin", { brows: up }),
            handR: [0.4, 0.2, 0.3],
            handL: [-0.3, 0.6, 0.4],
          },
          {
            t: 8.55,
            k: 1.3,
            handL: [-0.36, 1.1, 0.42],
            lean: [0, -0.05],
            face: F("lid", "smirk", { brows: { ang: 0.05, height: 0.05 } }),
            look: [0, 0],
          },
          { t: 8.9, k: 1.6, handL: [-0.52, 1.08, 0.42] },
          { t: 9.2, k: 1.6, handL: [-0.32, 1.1, 0.42] },
          { t: 9.5, k: 1.6, handL: [-0.48, 1.06, 0.42] },
          { t: 9.95, handL: [-0.35, 0.35, 0.35], lean: [0.08, 0.16], look: [-0.6, 0.8], face: F("lid", "grin") },
          { t: DROPS[0].pop + 0.2, k: 1.5, lean: [0, -0.1], handR: [0.5, 1.1, 0.3], face: F("arc", "laugh", { mouthOpen: 0.9 }) },
          { t: 11.7, handR: [0.35, 0.4, 0.35], face: F("lid", "smirk"), look: [-0.6, 0.6], lean: [0.05, 0.1] },
          {
            t: DROPS[1].pop + 0.2,
            k: 1.5,
            lean: [0, -0.12],
            handR: [0.55, 1.2, 0.3],
            handL: [-0.55, 1.2, 0.3],
            face: F("arc", "laugh", { mouthOpen: 1 }),
          },
          { t: 13.7, handR: [0.3, 0.95, 0.2], handL: [-0.3, 0.97, 0.2], lean: [0, -0.06], face: F("lid", "smirk"), look: [-0.6, 0.5] },
          { t: 14.5, face: F("line", "teeth") },
          { t: 15.55, k: 0.9, handR: [0.36, 0.5, 0.35], handL: [-0.36, 0.5, 0.35], face: F("O", "line", { brows: up }), look: [-0.6, 0.6] },
          { t: 16.5, at: D(0.46, 0.3), hip: 1.04, lean: [0.05, 0.32], turn: -0.5, face: F("O", "o", { brows: up }), look: [-0.5, 1] },
          { t: 17.7, face: F("O", "frown", { brows: { ang: 0.25, height: 0.02 } }) },
        ],
      },
      fix: (p, t) => {
        // on the floor he rolls from side to side, his legs in the air
        const k = smooth(clamp((t - ROLL[0] + 0.12) / 0.25)) * (1 - smooth(clamp((t - ROLL[1]) / 0.3)));
        if (!k) return p;
        const a = Math.sin((t - ROLL[0]) * 5.2),
          kick = (s: number) => Math.sin(t * 17 + (s > 0 ? 0 : PI)),
          c = p.hips[0] + (0.45 + 0.5 * a) * k,
          foot = (f: typeof p.footR, s: number) => ({
            ...f,
            p: [mix(f.p[0], c - s * 0.3 - 0.75 * a, k), mix(f.p[1], 0.72 + 0.2 * kick(s), k), mix(f.p[2], p.hips[2] + 0.62, k)] as V3,
            toe: mix(f.toe ?? 0, 0.5, k),
          });
        return {
          ...p,
          hips: [c, mix(p.hips[1], 0.2, k), p.hips[2]],
          lean: [(p.lean?.[0] ?? 0) * (1 - k) + 0.95 * a * k, (p.lean?.[1] ?? 0) * (1 - k) - 0.3 * k],
          footR: foot(p.footR, 1),
          footL: foot(p.footL, -1),
          handR: [p.handR[0] + (0.45 + 0.5 * a) * k, p.handR[1], p.handR[2]],
          handL: [p.handL[0] + (0.45 + 0.5 * a) * k, p.handL[1], p.handL[2]],
        };
      },
    },
  ],
  build: (g) => {
    const rod = model("blow_rod", { px: 3, line: 1.4 }),
      hot = glass({ hot: 1 }),
      blob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 20).scale(1, 1.1, 1), hot),
      drops = DROPS.map(() => {
        const m = glass({ hot: 1 }),
          q = glassModel("glass_drop", m, { line: 0.01, hide: [] });
        q.userData.glass = m;
        return q;
      }),
      water = surface(),
      glow = halo("#ffae52", 0.42, 0.55),
      bang: [Fx, number][] = DROPS.slice(0, 2).flatMap((d, i): [Fx, number][] => {
        const a = flash({ R: 0.5, color: "#ffd59a" }),
          b = splinters({
            n: 46,
            seed: 31 + i,
            v: 1.9,
            dir: [0, 0.9, 0.15],
            floor: -WATER_Y + 0.02,
            size: 0.032,
            colors: ["#ffffff", "#c9f3f8", "#ffd9a0", "#9fe3ee"],
          }),
          c = splinters({
            n: 60,
            seed: 51 + i,
            v: 1.5,
            dir: [i ? 0 : -0.2, 1, 0.1],
            floor: -WATER_Y + 0.02,
            size: 0.03,
            lumps: true,
            colors: ["#7fd0ea", "#bfeaf6", "#5cbbdd"],
          }),
          e = smoke({ R: 0.17, n: 9, a: 0.75, seed: 5 + i, dir: [0, 1, 0], life: 1.35, top: "#ffffff", low: "#d9e6ea", rise: 0.45 });
        return [
          [a, d.pop],
          [b, d.pop],
          [c, d.pop],
          [e, d.pop + 0.02],
        ];
      }),
      hiss: [Fx, number][] = DROPS.map((d, i) => [
        smoke({ R: 0.13, n: 6, a: 0.7, seed: 15 + i, dir: [0, 1, 0], life: 1.3, top: "#ffffff", low: "#dfe9ec", rise: 0.4 }),
        IN(d),
      ]),
      drip: [Fx, number] = [
        splinters({ n: 22, seed: 71, v: 0.9, dir: [0, 1, 0.1], floor: -WATER_Y + 0.02, size: 0.024, lumps: true, colors: ["#7fd0ea", "#bfeaf6"] }),
        IN(DROPS[2]),
      ],
      embers = sparks({ n: 14, v: 0.45, dir: [0, 1, 0.3], life: 1.5, loop: true }),
      floorDust = smoke({ R: 0.2, n: 8, a: 0.6, seed: 8, dir: [0.2, 0.1, 0.6], life: 0.9, top: "#ffeccf", low: "#d8ab78" });
    for (const [f] of [...bang, ...hiss, drip]) f.position.set(0, WATER_Y + 0.02, 0.76);
    embers.position.set(0, 0.85, -1.6);
    floorDust.position.set(0.8, 0.08, 0.45);
    const gate = opening(new THREE.CircleGeometry(0.075, 36).scale(1.6, 1, 1));
    gate.position.set(-0.05, 0.17, 0.75);
    gate.rotation.x = -PI / 2 + 0.46;
    g.add(rod, blob, glow, water, ...drops, ...[...bang, ...hiss, drip].map((f) => f[0]), embers, floorDust, gate);
    g.userData.gate = gate;
    const spots = [contact(0, 0, 0.28), contact(0, 0, 0.3)];
    g.add(...spots);
    const wet = [bang[2], bang[6], drip],
      play = run([...bang, ...hiss, drip, [floorDust, 5.78]]),
      e = new THREE.Vector3();
    return (t, poses, cam) => {
      play(t);
      embers.at(t);
      wet.forEach(([f, t0]) => (f.visible = f.visible && t < t0 + 0.75)); // the drops of water fall and are gone
      poses.forEach((p, i) => spots[i].position.set(p.hips[0] / 2, spots[i].position.y, p.hips[2] / 2));
      hold(rod, poses[0].handR, cam, [0, 0], tween(rodRoll, t)[0]);
      e.set(0.6, 0, 0).applyQuaternion(rod.quaternion).add(rod.position);
      const heat = 1 - 0.75 * smooth(clamp((t - 14.6) / 3)),
        size = 1 - 0.13 * DROPS.filter((d) => t > d.fall).length;
      hot.uniforms.uHot.value = heat;
      blob.position.copy(e);
      blob.scale.set(size * (1 + 0.03 * Math.sin(t * 5)), size * (1 - 0.03 * Math.sin(t * 5)), size);
      glow.position.copy(e);
      (glow.material as THREE.ShaderMaterial).uniforms.uA.value = 0.5 * heat;
      let lit = 0;
      drops.forEach((q, i) => {
        const d = DROPS[i],
          m = q.userData.glass as THREE.ShaderMaterial;
        q.visible = t > d.grow && t < d.pop;
        if (!q.visible) return;
        const k = smooth(clamp((t - d.grow) / (d.full - d.grow))),
          len = 0.3 * k + 0.012 * Math.sin(t * 6) * k, // from the blob down to the middle of the drop
          s = 0.25 + 0.45 * k,
          y0 = e.y - 0.03 - len;
        let y = y0,
          turn = PI / 2;
        if (t < d.fall) {
          q.position.set(e.x + 0.012 * Math.sin(t * 2.3) * k, y, e.z);
          q.scale.set(s * (0.7 + 0.42 * k), s, s);
        } else {
          const a = t - d.fall,
            in_ = IN(d);
          if (t < in_) y = mix(y0, WATER_Y, (a / 0.21) ** 2);
          else {
            const u = smooth(clamp((t - in_) / 1.1));
            y = mix(WATER_Y, 0.115, i < 2 ? 0.6 * smooth(clamp((t - in_) / 0.35)) : u);
            turn = i < 2 ? PI / 2 : mix(PI / 2, PI, smooth(clamp((t - in_ - 0.35) / 0.8)));
            m.uniforms.uHot.value = i < 2 ? 1 : 1 - smooth(clamp((t - in_ - 0.1) / 1.3));
            lit = i < 2 ? 1 : m.uniforms.uHot.value;
          }
          // it comes to lie flat, its tail against the staves
          const flat = i < 2 ? 0 : smooth(clamp((t - in_ - 0.35) / 0.8));
          q.position.set(mix(0.0, -0.05, flat), y, 0.75);
          q.scale.setScalar(0.7);
          q.rotation.set(0, 0, turn);
          if (flat) q.quaternion.setFromEuler(new THREE.Euler(0, 0.35 * flat, turn));
          return;
        }
        q.rotation.set(0, 0, turn);
      });
      const w = (water.material as THREE.ShaderMaterial).uniforms;
      DROPS.forEach((d, i) => w.uR.value[i].set(t - (d.pop < 99 && t > d.pop ? d.pop : IN(d)), 0));
      w.uG.value = lit;
      water.position.y = WATER_Y + 0.006 * swing(t - DROPS[0].pop, 16, 0.12) + 0.008 * swing(t - DROPS[1].pop, 16, 0.12);
      return [
        { pos: [0, 0.95, -1.7], color: "#ff8a30", strength: 0.75 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23), reach: 2.6 },
        { pos: [e.x, e.y, e.z], color: "#ff9a40", strength: 0.5 * heat, reach: 0.9 },
      ];
    };
  },
};
