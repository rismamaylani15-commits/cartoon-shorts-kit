// Cell and field example · THE FILM: one shot in each of the other two reference worlds, 4.6 s each. Time passes inside the shot: day to night, day to sunset.
import * as THREE from "three";
import { DAY, NIGHT, ROOM, SUNSET, mixHex, mixLook, rgb, type Look, type V3 } from "../../kit/toon/look";
import { flash, halo, shaft, smoke, sparks, splinters, type Fx } from "../../kit/toon/fx";
import { contact } from "../../kit/toon/props";
import { floorHole, shovel } from "../../kit/toon/places";
import { FPS, put, run, st, toonFilm, type Shot as AnyShot, type Sound } from "../../kit/toon/player";
import { toD } from "../../kit/drawn/stage";
import { settle } from "../../kit/drawn/perform";
import { CAST } from "../../kit/drawn/cast";
import { cell, field } from "./sets";

export { FPS };
export const WIDTH = 1080,
  HEIGHT = 1920;
type Shot = AnyShot<"cell" | "field">;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)),
  D = (x: number, z: number): [number, number] => [x * 2, z * 2],
  mix = (a: V3, b: V3, q: number): V3 => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];

// ---------- 1 · the cell: three blows of the shovel, then night, and the hole glows ----------
const BLOWS = [0.62, 1.32, 2.0],
  HOLE: V3 = [0.5, 0, 0.1],
  night = (t: number) => ease((t - 2.45) / 0.7),
  day = { ...ROOM, lit: "#f7f8fc", shade: "#9ba3c6", sun: [0.35, 0.8, 0.3] as V3 },
  dark = { ...NIGHT, sun: [0.35, 0.8, 0.3] as V3 };
/** a point beside the digger: u to the right in the picture, y up, w towards the lens. In front of the card (w > 0.1) nothing cuts through the drawing */
const by = (u: number, y: number, w: number): V3 => [-0.18 + 0.92 * u + 0.39 * w, y, -0.3 - 0.39 * u + 0.92 * w];
/** the shovel: blade up on the wind-up, into the floor on each blow, planted at night. a = the upper hand, b = edge of the blade. The arm is 0.48 m long */
const tool = (t: number) => {
  let up = 0;
  for (const h of BLOWS) up = Math.max(up, t < h ? ease((t - h + 0.5) / 0.34) * (1 - clamp((t - h + 0.1) / 0.1) ** 2) : 0);
  const q = settle(t - 2.6, 6, 0.85),
    go = (low: V3, high: V3, end: V3) => mix(mix(low, high, up), end, q);
  return {
    a: go(by(-0.06, 0.74, 0.15), by(-0.24, 0.58, 0.14), by(0.3, 0.76, 0.14)),
    b: go(by(0.42, 0.02, 0.48), by(0.52, 0.92, 0.32), by(0.34, -0.12, 0.2)),
    q,
  };
};
const digs: Shot = {
  len: 5.7,
  gate: { at: [0.5, 0.02, 0.12], face: [0.1, 0.8, 0.6], near: 0.34, fly: 1.3 }, // down the hole and out into the field
  set: "cell",
  look: (t) => mixLook(day, dark, night(t)),
  focus: [0.1, 0.7, 0],
  r: 3.4,
  hits: BLOWS.map((t, i) => ({ t, px: 9 + 5 * i })),
  cam: [
    st(0, [1.0, 1.5, 2.6], [0.04, 1.2, -0.7], 62),
    st(0.62, [0.62, 1.2, 1.5], [-0.05, 1.0, -0.6], 60),
    st(1.5, [1.0, 1.55, 2.7], [0.08, 1.05, -0.6], 62),
    st(2.3, [0.5, 1.3, 1.6], [-0.08, 1.02, -0.6], 60),
    st(3.3, [0.95, 1.6, 2.5], [0.2, 0.9, -0.5], 62),
    st(4.3, [0.72, 1.6, 1.9], [0.24, 0.66, -0.2], 60),
  ],
  actors: [
    {
      style: { ...CAST.tunneler, hats: [...CAST.tunneler.hats, { t: "lamp" }] },
      script: {
        seed: 5,
        keys: [
          {
            t: 0,
            at: D(-0.18, -0.3),
            turn: 0.5,
            feet: { width: 0.3, stagger: 0.12 },
            face: { eyes: "lid", mouth: "teeth", mouthScale: 0.8, brows: { ang: -0.5, height: -0.04 }, look: [0.5, 0.5] },
          },
          ...BLOWS.flatMap((h, i) => [
            { t: h - 0.46, hip: 1.17, lean: [-0.06, -0.12] as [number, number], weight: -0.6, k: 1.1 },
            {
              t: h - 0.08,
              hip: 0.98,
              lean: [0.12, 0.3] as [number, number],
              weight: 0.7,
              k: 1.9,
              calm: true,
              face: {
                eyes: i === 2 ? ("chevron" as const) : ("lid" as const),
                mouth: "teeth" as const,
                mouthScale: 0.9,
                brows: { ang: -0.55, height: -0.05 },
              },
            },
          ]),
          {
            t: 2.55,
            hip: 1.15,
            lean: [0, -0.02],
            weight: -0.4,
            k: 0.7,
            face: { eyes: "O", mouth: "o", look: [0.4, 0.7], brows: { ang: -0.2, height: 0.06 } },
            head: { tilt: 0.05 },
          },
          { t: 3.35, lean: [0.03, 0.05], face: { eyes: "arc", mouth: "grin" }, head: { turn: 0.15, tilt: -0.05 } },
        ],
        hits: BLOWS.map((t) => ({ t, dir: [-0.5, -0.4] as [number, number], k: 0.35 })),
      },
      fix: (p, t) => {
        const s = tool(t);
        return {
          ...p,
          handR: mix(toD(mix(s.a, s.b, 0.03)), p.handR, s.q), // at night this hand is free
          handL: toD(mix(s.a, s.b, 0.36 - 0.34 * s.q)),
          elbowPoleR: [-0.8, -0.5, 0.2],
          elbowPoleL: [0.8, -0.6, 0.3],
        };
      },
    },
  ],
  build: (g, set) => {
    const hole = floorHole(0.42),
      spade = shovel(0.95),
      lit = halo("#ffb04a", 1.6, 0),
      beam = shaft([0.5, 2.7, -2.15], [0.74, 2.7, -2.15], [-0.05, -1.35, 1.2], 3.9, { strength: 0.4 }),
      beam2 = shaft([0.5, 1.4, -2.15], [0.74, 2.7, -2.15], [-0.05, -1.35, 1.2], 3.2, { strength: 0.2 }),
      dirt = BLOWS.map((_, i) =>
        splinters({
          n: 16 + 10 * i,
          seed: 40 + i,
          v: 1.9,
          dir: [-0.05, 0.75, 0.25],
          floor: 0,
          size: 0.05,
          lumps: true,
          clear: [0.16, 0.28, 0.46][i],
          colors: ["#d08a3c", "#a8602a", "#c9b9b4", "#8c6f70"],
        }),
      ),
      dust = BLOWS.map((_, i) =>
        smoke({ R: 0.16 + 0.05 * i, n: 6, a: 0.5, seed: 9 + i, dir: [0, 0.5, 0.3], life: 0.9, top: "#f0e6e2", low: "#c9b2b0" }),
      ),
      star = BLOWS.map(() => flash({ R: 0.22, color: "#fff0c8" })),
      glint = sparks({ n: 22, v: 0.9, dir: [0, 1, 0], life: 1.5, loop: true, color: "#ffd98a" }),
      pane = (set.userData.window as THREE.Mesh).material as THREE.ShaderMaterial,
      noon = rgb("#f7fbff"),
      moon = rgb("#3f58d8");
    hole.position.set(...HOLE);
    lit.position.set(HOLE[0], 0.12, HOLE[2]);
    (lit.material as THREE.ShaderMaterial).depthTest = false; // the glow lies over the floor, not half inside it

    glint.position.set(HOLE[0], 0.03, HOLE[2]);
    for (const f of [...dirt, ...dust, ...star]) f.position.set(HOLE[0], 0.03, HOLE[2]);
    g.add(hole, contact(-0.18, -0.3, 0.42, 0.006, 0.3), spade, lit, beam, beam2, glint, ...dirt, ...dust, ...star);
    g.userData.gate = hole.gate;
    const play = run([dirt, dust, star].flatMap((l) => l.map((f, i) => [f, BLOWS[i]] as [Fx, number])));
    return (t) => {
      play(t);
      const s = tool(t),
        a = new THREE.Vector3(...s.a),
        b = new THREE.Vector3(...s.b),
        n = night(t);
      spade.position.copy(b);
      spade.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.sub(b).normalize());
      hole.open(0.34 * settle(t - BLOWS[0], 20, 0.7) + 0.26 * settle(t - BLOWS[1], 20, 0.7) + 0.4 * settle(t - BLOWS[2], 16, 0.7));
      const fl = n * (0.9 + 0.1 * Math.sin(t * 15) * Math.sin(t * 9.7));
      hole.heat(fl);
      glint.at(t);
      glint.visible = n > 0.3 && t < 4.6; // no sparks right at the lens
      (lit.material as THREE.ShaderMaterial).uniforms.uA.value = 0.24 * fl;
      for (const [q, k] of [
        [beam, 0.4],
        [beam2, 0.2],
      ] as const)
        (q.material as THREE.ShaderMaterial).uniforms.uA.value = k * (1 - 0.86 * n);
      pane.uniforms.uColor.value.copy(noon).lerp(moon, n);
      return [{ pos: [HOLE[0], 0.15, HOLE[2]], color: "#ff9c38", strength: 1.15 * fl, reach: 2.6 }];
    };
  },
};

// ---------- 2 · the field: the mirror catches the sun, the day goes by ----------
const GLINT = 1.5,
  late = (t: number) => ease((t - 2.5) / 0.9),
  noon: Look = {
    ...DAY,
    sun: [-0.4, 0.75, 0.55],
    fog: "#bfdbe8",
    fogD: [50, 330],
    sky: DAY.sky.map(([h, c]) => [h, h < 0.2 ? "#b4daf6" : mixHex(c, "#9fd4ff", 0.42)]),
  },
  // the hills hide the lowest 14 degrees of the sky: its bands start above them, and the haze takes the hills into the glow
  dusk: Look = {
    ...SUNSET,
    sun: [0.75, 0.42, 0.4],
    fog: "#ff9566",
    fogD: [22, 190],
    sky: SUNSET.sky.map(([h, c]) => [h === 1 ? 1 : h ? 0.2 + 0.66 * h : 0, c]),
  };
const glints: Shot = {
  len: 4.6,
  set: "field",
  look: (t) => mixLook(noon, dusk, late(t)),
  focus: [0.1, 0.8, 0.2],
  r: 5,
  cam: [
    st(0, [-0.1, 1.3, 3.75], [0.1, 1.42, 0], 62),
    st(1.0, [-0.5, 1.3, 2.7], [-0.4, 1.3, 0.4], 58),
    st(2.0, [0.05, 1.3, 4.2], [0.15, 1.45, 0], 62),
    st(3.0, [0.4, 1.25, 2.9], [0.5, 1.3, 0.2], 60),
    st(4.3, [-0.35, 1.45, 4.7], [0.25, 1.6, 0], 62),
  ],
  hits: [{ t: GLINT, px: 5 }],
  actors: [
    {
      style: CAST.photographer,
      script: {
        seed: 8,
        keys: [
          {
            t: 0,
            at: D(-0.52, 0.72),
            turn: 0.1,
            weight: -0.5,
            handR: [0.36, 0.1, 0.05],
            handL: [-0.36, 0.1, 0.05],
            face: { eyes: "O", mouth: "smile", look: [0, 0] },
          },
          {
            t: 0.65,
            turn: 0.6,
            head: { turn: 0.35, tilt: 0.04 },
            weight: 0.4,
            handR: [0.62, 0.86, 0.1],
            elbowR: [0.5, -1, 0],
            face: { eyes: "O", mouth: "smile", look: [0.6, 0.1] },
          },
          {
            t: GLINT,
            k: 1.8,
            turn: 0.15,
            hip: 1.06,
            lean: [-0.1, -0.08],
            handR: [0.4, 1.2, 0.32],
            elbowR: [1, -0.2, 0.1],
            face: { eyes: "chevron", mouth: "grin" },
            head: { turn: -0.1 },
          },
          {
            t: 2.5,
            hip: 1.17,
            lean: [0, 0],
            turn: -0.3,
            weight: -0.6,
            handR: [0.34, 0.24, 0.02],
            elbowR: [1, 0, -0.1],
            face: { eyes: "O", mouth: "smile", look: [-0.5, 0.2] },
            head: { turn: -0.25, tilt: -0.04 },
            k: 0.8,
          },
          { t: 3.5, weight: 0.5, turn: 0.15, face: { eyes: "arc", mouth: "smile" }, head: { turn: 0.1, tilt: 0.05 } },
        ],
      },
    },
  ],
  build: (g) => {
    const star = halo("#fff4cf", 1, 0),
      ray = halo("#ffe9a8", 2.6, 0),
      beam = shaft([0.3, 1.55, -0.12], [1.05, 2.25, -0.3], [-1.6, 0.5, 2.4], 6, { strength: 0, color: "#fff3c4" });
    (star.material as THREE.ShaderMaterial).uniforms.uRay.value = 0.9;
    (ray.material as THREE.ShaderMaterial).uniforms.uRay.value = 1;
    put(star, [0.86, 2.02, -0.22]);
    put(ray, [0.86, 2.02, -0.2]);
    g.add(star, ray, beam, contact(-0.52, 0.74, 0.34, 0.02, 0.28));
    return (t) => {
      const a = t - GLINT,
        k = a < 0 ? 0 : clamp(a / 0.08) * Math.exp(-1.7 * a),
        low = 0.35 * late(t);
      (star.material as THREE.ShaderMaterial).uniforms.uA.value = 0.9 * k + low;
      (ray.material as THREE.ShaderMaterial).uniforms.uA.value = 0.5 * k + 0.4 * low;
      (beam.material as THREE.ShaderMaterial).uniforms.uA.value = 0.3 * k;
      return k > 0.02 ? [{ pos: [0.5, 1.9, 0.4], color: "#ffe9a8", strength: 0.5 * k, reach: 2.4 }] : [];
    };
  },
};

export const SHOTS = [digs, glints],
  film = toonFilm({ cell, field }, SHOTS),
  { init, draw, drawShot, say } = film,
  FRAMES = film.frames;
export const CAPTIONS = [
  ...say(0, [
    ["He dug", 0.1, 0.62],
    ["all day.", 0.62, 1.32],
    ["By night", 2.5, 3.2],
    ["the floor", 3.2, 3.7],
    ["was open.", 3.7, 4.5],
  ]),
  ...say(1, [
    ["He caught", 0.1, 0.8],
    ["the sun", 0.8, 1.5],
    ["in a mirror", 1.5, 2.4],
    ["and kept it", 2.6, 3.4],
    ["till evening.", 3.4, 4.5],
  ]),
];
/** the blows of the picture, heard: the same constants move both */
export const SOUND: Sound = {
  beds: [
    [0, "room_tone/quiet", -15],
    [0, "night/crickets", -14, 2.6],
    [1, "forest/morning", -7],
    [1, "wind/trees", -15],
    [1, "night/crickets", -10, 2.7],
  ],
  cues: [
    [0, 0.02, "cloth/rustle", -13, -0.1],
    ...BLOWS.flatMap((t, i): Sound["cues"] => [
      [0, t - 0.2, "whoosh/soft", -12, 0, i],
      [0, t, "land/dirt", 0, 0.1, -i],
      [0, t, "hit/metal", -10, 0.1, 4 - i],
      [0, t + 0.02, "break/rock", -9 + 3 * i, 0.1, 2 - i],
    ]),
    [0, 2.3, "step/gravel", -12, 0.2],
    [0, 2.62, "step/gravel", -9, 0.1, -2],
    [0, 2.75, "shine/sweep", -13, 0.1],
    [0, 3.3, "sfx:knock_01", -13, -0.2],
    [1, 0.7, "cloth/rustle", -14, -0.3],
    [1, GLINT, "shine/glint", -4, 0.3],
    [1, GLINT + 0.05, "sfx:chime_01", -12, 0.3],
    [1, 2.6, "step/grass", -12, -0.3],
    [1, 3.5, "sfx:pop_01", -14, -0.3],
  ],
};
