// Acting example · THE FILM: one flying take through a cell, three small acts from close by. A thief stuffs a pile of money into his shirt until his cheeks
// blow up, his cellmate slurps noodles and says something about it, the guard eats a doughnut and drinks his coffee.
import * as THREE from "three";
import { ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { shaft, splinters, steam } from "../../kit/toon/fx";
import { bucket, cash, chopsticks, contact, crate, donut, mug, noodleCup } from "../../kit/toon/props";
import { inkAll } from "../../kit/toon/ink";
import { FPS, put, st, toonFilm, type Shot, type Sound } from "../../kit/toon/player";
import { acted, drink, eat, hold, onHead, sit, stuff } from "../../kit/drawn/actions";
import { spread } from "../../kit/drawn/speech";
import { CAST } from "../../kit/drawn/cast";
import type { DrawnStyle } from "../../kit/drawn/build";
import { cell } from "../cell_and_field/sets";

export { FPS };
export const WIDTH = 1080,
  HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2],
  LIGHT: Look = { ...ROOM, lit: "#f7f8fc", shade: "#9ba3c6", sun: [0.35, 0.8, 0.3] as V3 };

// ---------- the acts and their seconds ----------
const LOOT = stuff({ t: 0.55, side: -1, n: 3, reach: [-0.72, 0.5, 0] }),
  NOODLES = eat({ t: 5.0, side: 1, chews: 4, from: [0.06, 0.74, 0.62], dip: [0.0, 0.6, 0.62], grip: [0.29, 0.02], noodles: "#fbd76c" }),
  LINE = spread("Great. You broke into the wrong bank, buddy.", NOODLES.end + 0.05, 3.1),
  SAID = LINE[LINE.length - 1].f1 / FPS,
  SNACK = SAID + 0.7,
  DONUT = eat({
    t: SNACK,
    side: 1,
    bites: 2,
    chews: 4,
    from: [0.4, 0.9, 0.42],
    grip: [
      [0.11, 0.25],
      [0.03, 0.27],
    ],
    crumbs: "#e6b06a",
  }),
  COFFEE = drink({ t: DONUT.end + 0.1, side: -1, gulps: 3, cup: { r: 0.11, h: 0.21 } }),
  END = COFFEE.end + 0.75;

const THIEF: DrawnStyle = {
  hats: [...CAST.tunneler.hats, { t: "lamp" }],
  wear: { glasses: "mask" },
  body: {
    shape: "round",
    base: "#f08a24",
    layers: [{ t: "seam" }, { t: "buttons", color: "#fff0dc" }, { t: "pocket", side: 1 }, { t: "collar", color: "#f59a3c", tee: "#fffaf2" }],
  },
};
const PILE: V3 = [0.5, 0.36, -1.35];
const shot: Shot<"cell"> = {
  len: END,
  set: "cell",
  look: () => LIGHT,
  focus: [0.6, 0.6, -0.7],
  r: 3.4,
  hits: [{ t: LOOT.beats.land, px: 8 }],
  cam: [
    st(0, [0.3, 1.14, 1.2], [0.02, 0.84, -1.15], 52),
    st(1.3, [0.1, 1.08, 0.7], [-0.02, 0.88, -1.15], 50),
    st(LOOT.end - 0.4, [0.24, 1.14, 1.15], [0.0, 0.86, -1.15], 52),
    st(LOOT.end + 0.9, [-0.04, 1.08, 0.4], [-0.12, 0.96, -1.15], 50),
    st(5.3, [0.75, 1.1, 1.0], [1.1, 0.8, -1.2], 54, 36),
    st(NOODLES.end - 1.0, [0.96, 1.02, 0.15], [1.22, 0.84, -1.2], 50),
    st(NOODLES.end + 0.4, [0.72, 1.1, 0.95], [1.14, 0.84, -1.2], 52),
    st(SAID - 1.4, [1.0, 1.04, 0.1], [1.24, 0.92, -1.2], 48),
    st(SAID - 0.2, [0.8, 1.06, 0.7], [1.2, 0.86, -1.2], 52),
    st(SNACK + 0.5, [1.15, 1.14, 0.75], [2.0, 0.92, -0.74], 54, 24),
    st(DONUT.end - 1.2, [1.3, 1.14, 0.25], [2.02, 1.0, -0.74], 50),
    st(DONUT.end + 0.2, [1.06, 1.14, 0.75], [2.0, 0.94, -0.74], 54),
    st(COFFEE.end - 0.8, [1.32, 1.14, 0.2], [2.02, 1.02, -0.74], 50),
    st(END, [1.1, 1.14, 0.6], [2.02, 0.98, -0.74], 52),
  ],
  actors: [
    acted(
      THIEF,
      {
        seed: 5,
        keys: [
          { t: 0, at: D(-0.12, -1.15), turn: 0.12, feet: { width: 0.24 }, face: { eyes: "lid", mouth: "line" }, look: [0.6, 0.3] },
          { t: 0.18, face: { eyes: "shine", mouth: "grin", mouthScale: 0.85 } },
          {
            t: LOOT.end + 0.86,
            face: { eyes: "dot", mouth: "grin", mouthScale: 0.8, sweat: 0.6, brows: { ang: 0.2, height: 0.03 } },
            look: [0.7, -0.2],
            head: { turn: 0.25 },
          },
        ],
      },
      LOOT,
    ),
    acted(
      CAST.bigInmate,
      {
        seed: 8,
        keys: [
          {
            t: 0,
            at: D(1.24, -1.2),
            turn: -0.3,
            hip: 0.84,
            feet: { width: 0.24, stagger: 0.05 },
            handL: [-0.2, 0.36, 0.6],
            handR: [0.24, 0.62, 0.6],
            elbowL: [-1, -0.7, 0],
            elbowR: [1, -0.7, 0],
            face: { eyes: "lid", mouth: "line", mouthTilt: 0.12, brows: { ang: 0.12, height: 0.0, lift: 0.03, thick: 1.5 } },
            look: [-0.8, 0.2],
          },
          { t: NOODLES.end, k: 0.9, handL: [-0.56, 0.86, 0.45], handR: [0.4, 0.2, 0.5], look: [-0.7, 0], head: { turn: -0.12, tilt: 0.04 } }, // the cup goes up like a toast
          {
            t: SAID,
            look: [-0.2, 0],
            face: { eyes: "lid", mouth: "smirk", mouthTilt: 0.12, brows: { ang: 0.1, height: 0.01, lift: 0.05, thick: 1.5 } },
          },
        ],
        words: LINE,
      },
      sit(0.5),
      NOODLES,
    ),
    acted(
      CAST.guard,
      {
        seed: 3,
        keys: [
          {
            t: 0,
            at: D(2.05, -0.75),
            turn: -0.62,
            handR: [0.4, 0.86, 0.42],
            handL: [-0.36, 0.42, 0.5],
            elbowL: [-1, -0.6, -0.1],
            elbowR: [1, -0.8, 0],
            face: { eyes: "lid", mouth: "line" },
            look: [-0.3, 0],
          },
          { t: DONUT.beats.bite[1] + 0.3, face: { eyes: "arc", mouth: "smile" } },
          { t: COFFEE.beats.aah + 0.55, face: { eyes: "dot", mouth: "smile" }, look: [-0.6, 0], k: 1.3, head: { turn: 0.2 } },
        ],
      },
      DONUT,
      COFFEE,
    ),
  ],
  build: (g) => {
    const box = crate({ w: 0.7, h: 0.4, d: 0.46, text: "EVIDENCE" }),
      seat = crate({ w: 0.62, h: 0.35, d: 0.5, text: "KITCHEN" }),
      bundle = cash(),
      top = cash(),
      heap = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) =>
        put(
          cash(),
          [PILE[0] - 0.2 + 0.2 * (i % 3) + 0.012 * Math.sin(i * 5), 0.4 + 0.052 * Math.floor(i / 3), PILE[2] + 0.02 * Math.cos(i * 3)],
          0.12 * Math.sin(i * 7),
        ),
      ),
      cup = noodleCup(),
      sticks = chopsticks(),
      snack = ([0, 1, 2] as const).map(donut),
      coffee = mug(),
      noodle = toon({ color: "#fbd76c", spec: 0.4 }),
      strands = [-1, 0, 1].map((i) => {
        const m = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(
              [0, 0.25, 0.5, 0.75, 1].map((v) => new THREE.Vector3(0.007 * i + 0.006 * Math.sin(v * 5 + i * 2), -0.13 * v, 0.004 * i)),
            ),
            18,
            0.0042,
            7,
          ),
          noodle,
        );
        return m;
      }),
      hang = new THREE.Group().add(...strands),
      crumbs = DONUT.beats.bite.map((_, i) =>
        splinters({
          n: 12,
          seed: 70 + i,
          v: 0.7,
          dir: [-0.5, 0.5, 0.1],
          floor: -1.05,
          size: 0.014,
          lumps: true,
          colors: ["#e6b06a", "#c98a45", "#f39ab4"],
        }),
      ),
      soup = steam({ H: 0.42, seed: 1 }),
      brew = steam({ H: 0.34, seed: 2 });
    inkAll(hang, { px: 1.6, edges: false });
    g.add(
      put(box, [PILE[0], 0, PILE[2]]),
      put(seat, [1.24, 0, -1.26], -0.3),
      put(bucket(), [1.86, 0, -1.72], 0.5),
      ...heap,
      bundle,
      top,
      cup,
      sticks,
      ...snack,
      coffee,
      hang,
      ...crumbs,
      soup,
      brew,
      contact(-0.12, -1.15, 0.3),
      contact(PILE[0], PILE[2], 0.46, 0.006, 0.4, 0.34),
      contact(1.24, -1.1, 0.46, 0.006, 0.4, 0.4),
      contact(2.05, -0.75, 0.26),
      contact(1.86, -1.72, 0.2),
      shaft([0.5, 2.7, -2.15], [0.74, 2.7, -2.15], [-0.05, -1.35, 1.2], 3.9, { strength: 0.35 }),
    );
    return (t, [thief, mate, guard], cam) => {
      // the money: one bundle less on the pile for each that goes into the shirt
      const th = LOOT.thing(thief, t),
        gone = LOOT.beats.grab.filter((b) => t >= b).length;
      heap.forEach((h, i) => (h.visible = i < heap.length - gone * 2));
      bundle.visible = !!th;
      if (th) {
        hold(bundle, th.p, cam, [0, -0.03 - 0.05 * th.sunk], 0.1 * Math.sin(t * 9), 0.05);
        bundle.scale.set(1.3, 1.3 * (1 - 0.85 * th.sunk), 1.3);
      }
      const fall = LOOT.drop(t);
      top.visible = fall !== null;
      if (fall !== null) {
        const h = onHead(thief, THIEF, cam, 0.5);
        hold(top, h.p, cam, [0, fall * 0.5], h.tilt, 0.02);
        top.scale.setScalar(2);
      }
      // noodles: the cup in one hand, the sticks go down into it, come up loaded and empty themselves into the mouth
      hold(cup, mate.handL, cam, [-0.062, -0.07], 0.03);
      const dip = NOODLES.dipping(t),
        aim = -0.1 - 1.1 * dip;
      hold(sticks, mate.handR, cam, [0, 0], aim);
      const load = NOODLES.load(t);
      hang.visible = load > 0.02;
      hang.scale.set(1, load, 1);
      hang.position.set(0.14, 0, 0).applyQuaternion(sticks.quaternion).add(sticks.position);
      // the guard's breakfast
      const n = DONUT.eaten(t);
      snack.forEach((d, i) => {
        d.visible = i === n;
        hold(d, guard.handR, cam, [0.012, -0.012], -0.12);
      });
      hold(coffee, guard.handL, cam, COFFEE.at, COFFEE.roll(t));
      DONUT.beats.bite.forEach((b, i) => {
        crumbs[i].position.set(1.93, 1.06, -0.63);
        crumbs[i].at(t - b);
      });
      soup.position.copy(cup.position).y += 0.13;
      soup.at(t);
      brew.position.copy(coffee.position).y += 0.1;
      brew.at(t);
    };
  },
};
/** the soft wet taps of a jaw that goes round */
const chewing = (b: { chew: number[]; CHEW: number; chews: number }, level: number): Sound["cues"] =>
  b.chew.flatMap((t) =>
    Array.from({ length: b.chews }, (_, i): Sound["cues"][number] => [
      0,
      t + (i + 0.5) * b.CHEW,
      i % 2 ? "sfx:felt_01" : "sfx:felt_03",
      level - i,
      0,
      3 - 2 * (i % 2),
    ]),
  );

export const SHOTS = [shot],
  film = toonFilm({ cell }, SHOTS),
  { init, draw, drawShot } = film,
  FRAMES = film.frames,
  CAPTIONS = [
    ...film.say(0, [
      ["Every", 0.5, 0.8],
      ["last", 0.8, 1.1],
      ["dollar", 1.1, 1.7],
      ["goes", 1.7, 2.0],
      ["in the", 2.0, 2.3],
      ["shirt.", 2.3, 3.2],
    ]),
    ...LINE,
    ...film.say(0, [
      ["And", SNACK - 0.2, SNACK + 0.1],
      ["the guard?", SNACK + 0.1, SNACK + 0.9],
      ["Busy.", SNACK + 2.0, SNACK + 3.0],
    ]),
  ];

// ---------- sound: every cue sits on the second of the movement it belongs to ----------
export const SOUND: Sound = {
  beds: [[0, "room_tone/quiet", -12]],
  cues: [
    ...LOOT.beats.grab.flatMap((t, i): Sound["cues"] => [
      [0, t - 0.06, "next/page", -13, 0.2, -7 + i],
      [0, LOOT.beats.in[i] - 0.05, "cloth/rustle", -8, 0, -4 - i],
      [0, LOOT.beats.in[i] + 0.06, "sfx:felt_02", -9, 0, -3 * i],
    ]),
    [0, LOOT.end + 0.05, "toy/squeak", -13, 0, -5], // the cheeks
    [0, LOOT.beats.land, "heavy_drop/floor", -9, 0, 2],
    [0, LOOT.beats.land, "next/page", -14, 0, -8],
    [0, LOOT.end + 0.75, "step/concrete", -16, -0.1],
    [0, LOOT.end + 1.05, "step/concrete", -16, 0.1, -1],
    ...NOODLES.beats.bite.flatMap((t): Sound["cues"] => [
      [0, t - 0.75, "sfx:tick_02", -14, 0.1, -4],
      [0, t - 0.42, "sfx:tick_01", -15, 0.1, -3],
      [0, t, "straw/bubbles", -15, 0, 5],
    ]),
    ...chewing(NOODLES.beats, -18),
    [0, NOODLES.end + 0.05, "cloth/rustle", -12, 0.2],
    ...DONUT.beats.bite.map((t): Sound["cues"][number] => [0, t - 0.02, "apple/bite", -9, 0, -5]),
    ...chewing(DONUT.beats, -16),
    [0, COFFEE.beats.gulp[0] - 0.5, "cloth/rustle", -13, 0.1],
    ...COFFEE.beats.gulp.map((t, i): Sound["cues"][number] => [0, t, "water/plop", -8, 0, -2 + i]),
    [0, COFFEE.beats.aah - 0.1, "cloth/rustle", -13, 0.1, -2],
  ],
};
