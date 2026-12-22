// Tetes kaca · THE KING'S HORSE: a drawn card like the people (white, black line legs, a red cloth with gold), seen from the side, the head to picture left.
// Units D (0.5 m), y down, the ground at 0; the raised front leg can come down on something. pose: { leg 0 = stands, 1 = knee high up; head: up/down; blink }
import * as THREE from "three";
import { LINE, disc, patch, pen, sheen, type Ctx, type P2 } from "../../kit/drawn/pen";
import { LOOK_GLSL, U, look, rgb } from "../../kit/toon/look";

const W = 5.2, // D: the card is W wide and W tall, its foot line at 0
  PX = 1300;
export type HorsePose = {
  hoof: P2;
  knee: P2;
  nod: number;
  blink?: number;
  eye?: P2;
  ear?: number;
  /** walking: phase (rad) and size 0..1 */ gait?: [number, number];
};
const leg = (x: Ctx, p: P2[], w = 0.085) => {
  x.strokeStyle = LINE;
  x.lineWidth = w;
  x.lineJoin = x.lineCap = "round";
  x.beginPath();
  x.moveTo(...p[0]);
  x.quadraticCurveTo(...p[1], ...p[2]);
  x.stroke();
};
const hoof = (x: Ctx, [a, b]: P2, r = 0) => {
  x.save();
  x.translate(a, b);
  x.rotate(r);
  patch(
    x,
    () => {
      x.moveTo(-0.11, -0.2);
      x.lineTo(0.1, -0.2);
      x.lineTo(0.15, 0);
      x.lineTo(-0.2, 0);
      x.closePath();
    },
    "#5b3a2e",
    0.03,
  );
  x.restore();
};
const paintHorse = (x: Ctx, o: HorsePose) => {
  const [ph, gk] = o.gait ?? [0, 0],
    sx = (f: number) => 0.42 * gk * Math.cos(ph + f),
    sy = (f: number) => -0.3 * gk * Math.max(0, Math.sin(ph + f));
  const white = "#fbf7f4",
    mane = "#e2a33c";
  // far legs, tail
  x.globalAlpha = 0.72;
  leg(x, [
    [0.35, -1.5],
    [0.32 + sx(3) / 2, -0.8 + sy(3) / 2],
    [0.22 + sx(3), -0.15 + sy(3)],
  ]);
  leg(x, [
    [2.0, -1.5],
    [2.2 + sx(0) / 2, -0.8 + sy(0) / 2],
    [1.95 + sx(0), -0.15 + sy(0)],
  ]);
  x.globalAlpha = 1;
  hoof(x, [0.22 + sx(3), sy(3)]);
  hoof(x, [1.95 + sx(0), sy(0)]);
  patch(
    x,
    () => {
      x.moveTo(2.2, -2.15);
      x.bezierCurveTo(2.75, -2.3, 2.8, -1.4, 2.5, -0.75);
      x.bezierCurveTo(2.5, -1.2, 2.45, -1.6, 2.1, -1.9);
      x.closePath();
    },
    mane,
  );
  leg(
    x,
    [
      [1.75, -1.45],
      [2.02 + sx(3) / 2, -0.8 + sy(3) / 2],
      [1.68 + sx(3), -0.15 + sy(3)],
    ],
    0.095,
  );
  hoof(x, [1.68 + sx(3), sy(3)]);
  // barrel and neck in one shape
  x.save();
  const hx = -0.62,
    hy = -3.2 + o.nod;
  patch(
    x,
    () => {
      x.moveTo(0.05, -1.45);
      x.bezierCurveTo(0.7, -1.22, 1.7, -1.22, 2.15, -1.5);
      x.bezierCurveTo(2.42, -1.75, 2.4, -2.2, 2.1, -2.35);
      x.bezierCurveTo(1.6, -2.45, 1.1, -2.2, 0.75, -2.4);
      x.bezierCurveTo(0.4, -2.65, 0.15, -3.1, hx + 0.42, hy - 0.12);
      x.lineTo(hx - 0.02, hy + 0.28);
      x.bezierCurveTo(-0.28, -2.6, -0.42, -1.9, 0.05, -1.45);
      x.closePath();
    },
    white,
    0.034,
    () => {
      const g = x.createLinearGradient(0, -2.6, 0.5, -1.2);
      g.addColorStop(0.45, "rgba(120,100,150,0)");
      g.addColorStop(1, "rgba(120,100,150,0.34)");
      x.fillStyle = g;
      x.fillRect(-2, -4, 5, 4);
    },
  );
  // the red cloth
  patch(
    x,
    () => {
      x.moveTo(0.72, -2.42);
      x.bezierCurveTo(1.1, -2.24, 1.6, -2.44, 2.02, -2.38);
      x.lineTo(2.16, -1.22);
      x.quadraticCurveTo(1.4, -1.0, 0.66, -1.2);
      x.closePath();
    },
    "#c8283c",
    0.032,
    () => {
      x.strokeStyle = "#f2c23c";
      x.lineWidth = 0.13;
      x.beginPath();
      x.moveTo(2.12, -1.31);
      x.quadraticCurveTo(1.4, -1.09, 0.7, -1.29);
      x.stroke();
      x.fillStyle = "#f2c23c";
      for (const [a, b] of [
        [1.05, -1.75],
        [1.45, -1.95],
        [1.8, -1.7],
        [1.42, -1.5],
      ] as P2[]) {
        x.beginPath();
        disc(x, a, b, 0.06);
        x.fill();
      }
      x.globalAlpha = 0.6;
      sheen(x, 0.6, -2.4, 2.2, -1, 0.2, 0.3);
    },
  );
  // mane down the back of the neck
  patch(
    x,
    () => {
      x.moveTo(hx + 0.2, hy - 0.42);
      x.bezierCurveTo(hx + 0.75, hy - 0.4, 0.45, -2.95, 0.72, -2.38);
      x.quadraticCurveTo(0.5, -2.36, 0.42, -2.5);
      x.quadraticCurveTo(0.32, -2.44, 0.22, -2.66);
      x.quadraticCurveTo(0.08, -2.6, 0.06, -2.86);
      x.quadraticCurveTo(-0.1, -2.84, hx + 0.36, hy + 0.02);
      x.closePath();
    },
    mane,
  );
  // the head
  x.translate(hx, hy);
  x.rotate(0.12 + 0.35 * o.nod);
  for (const s of [0.26, 0.08])
    patch(
      x,
      () => {
        x.moveTo(s - 0.08, -0.34);
        x.quadraticCurveTo(s - 0.06 + (o.ear ?? 0), -0.7, s + 0.06 + (o.ear ?? 0), -0.72);
        x.quadraticCurveTo(s + 0.16, -0.5, s + 0.1, -0.3);
        x.closePath();
      },
      white,
      0.03,
      () => {
        x.fillStyle = "#f0b7ae";
        x.beginPath();
        disc(x, s + 0.03, -0.46, 0.035, 0.12, 0.1);
        x.fill();
      },
    );
  patch(
    x,
    () => {
      x.moveTo(0.34, -0.26);
      x.bezierCurveTo(0.12, -0.5, -0.24, -0.38, -0.42, -0.14);
      x.bezierCurveTo(-0.66, 0.06, -1.0, 0.16, -1.04, 0.42);
      x.bezierCurveTo(-1.06, 0.66, -0.76, 0.76, -0.52, 0.66);
      x.bezierCurveTo(-0.2, 0.56, 0.2, 0.48, 0.38, 0.2);
      x.bezierCurveTo(0.46, 0.05, 0.44, -0.12, 0.34, -0.26);
      x.closePath();
    },
    white,
    0.036,
    () => {
      x.fillStyle = "#f4cfc6";
      x.beginPath();
      disc(x, -0.92, 0.5, 0.3, 0.26, 0.2);
      x.fill();
      const g = x.createLinearGradient(-0.4, 0.1, -0.2, 0.7);
      g.addColorStop(0.3, "rgba(120,100,150,0)");
      g.addColorStop(1, "rgba(120,100,150,0.36)");
      x.fillStyle = g;
      x.fillRect(-1.2, -0.6, 2, 1.6);
    },
  );
  x.fillStyle = LINE;
  x.strokeStyle = LINE;
  x.beginPath();
  disc(x, -0.93, 0.38, 0.03, 0.045, 0.4);
  x.fill();
  pen(x, [-0.98, 0.56], [-0.8, 0.62], [-0.66, 0.52], 0.026);
  // the straps, gold
  for (const [a, c, b] of [
    [
      [-0.5, -0.08],
      [-0.42, 0.3],
      [-0.54, 0.66],
    ],
    [
      [0.24, -0.34],
      [0.12, 0.1],
      [0.2, 0.42],
    ],
    [
      [-0.46, 0.26],
      [-0.1, 0.22],
      [0.16, 0.12],
    ],
  ] as P2[][]) {
    x.lineCap = "butt";
    x.strokeStyle = LINE;
    x.lineWidth = 0.11;
    x.beginPath();
    x.moveTo(...a);
    x.quadraticCurveTo(...c, ...b);
    x.stroke();
    x.strokeStyle = "#e0a52c";
    x.lineWidth = 0.055;
    x.stroke();
  }
  // the eye of the family: a straight lid with a half pupil
  const open = 1 - (o.blink ?? 0),
    [lx, ly] = o.eye ?? [0, 0];
  x.fillStyle = LINE;
  x.strokeStyle = LINE;
  x.beginPath();
  if (open > 0.1) disc(x, -0.12 + lx * 0.04, -0.01 + ly * 0.03, 0.06, 0.1 * open);
  x.fill();
  pen(x, [-0.24, -0.06], [-0.12, -0.1], [0.01, -0.05], 0.03, 0.8);
  x.fillStyle = "#fff";
  x.beginPath();
  if (open > 0.5) disc(x, -0.14 + lx * 0.04, -0.04, 0.02);
  x.fill();
  patch(
    x,
    () => {
      // forelock
      x.moveTo(0.22, -0.46);
      x.quadraticCurveTo(-0.2, -0.56, -0.3, -0.12);
      x.quadraticCurveTo(-0.06, -0.3, 0.14, -0.28);
      x.closePath();
    },
    mane,
    0.028,
  );
  x.restore();
  // near front leg, in front of everything: the one that steps
  leg(
    x,
    [
      [0.2, -1.55],
      [o.knee[0] + sx(0) / 2, o.knee[1] + sy(0) / 2],
      [o.hoof[0] + sx(0), o.hoof[1] - 0.15 + sy(0)],
    ],
    0.1,
  );
  hoof(x, [o.hoof[0] + sx(0), o.hoof[1] + sy(0)], 0);
};
export const HORSE_STANDS: HorsePose = { hoof: [-0.02, 0], knee: [0.02, -0.8], nod: 0 };
export const horse = () => {
  const c = document.createElement("canvas");
  c.width = c.height = PX;
  const x = c.getContext("2d")!,
    map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(W / 2, W / 2).translate(0.35, W / 4 - 0.06, 0),
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uMap: { value: map }, uL: { value: new THREE.Vector3() } },
      vertexShader:
        "varying vec2 v; varying vec3 p; void main(){ v = uv; vec4 w = modelMatrix * vec4(position, 1.0); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uL; varying vec2 v; varying vec3 p;\n${LOOK_GLSL}\nvoid main(){ vec4 t = texture2D(uMap, v); if (t.a < 0.04) discard; gl_FragColor = vec4(fogged(t.rgb * uL + glows(t.rgb, p, vec3(0.0, 0.0, 1.0)) * 0.5, p, 1.0), t.a); }`,
    }),
  );
  Object.assign((m.material as THREE.ShaderMaterial).uniforms, { uFogC: U.uFogC, uFogD: U.uFogD, uGlowP: U.uGlowP, uGlowC: U.uGlowC });
  m.userData.noInk = true;
  m.renderOrder = 1;
  let was = "";
  /** the pose, and the card turned to the camera */
  const show = (o: HorsePose, cam: readonly number[]) => {
    const k = JSON.stringify(o);
    if (k !== was) {
      was = k;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, PX, PX);
      const s = PX / W;
      x.setTransform(s, 0, 0, s, PX / 2 - 0.7 * s, PX - 0.12 * s);
      paintHorse(x, o);
      map.needsUpdate = true;
    }
    (m.material as THREE.ShaderMaterial).uniforms.uL.value.copy(rgb(look.character.light));
    m.rotation.y = Math.atan2(cam[0] - m.position.x, cam[2] - m.position.z);
  };
  return { mesh: m, show };
};
