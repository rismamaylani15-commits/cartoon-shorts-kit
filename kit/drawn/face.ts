// KIT · DRAWN · FACE. The features of the reference: a straight lid with a half pupil hanging from it, brows that float, a small tilted
// mouth; rings and gritted teeth for fear, ^ ^ for joy, > < for pain. It draws the kit's own `Face`, so expressionAt, talk and faceChange act it.
import { STYLE, mixHex } from "../toon/look";
import type { Face, MouthShape } from "../character/skeleton";
import { drawRigFace } from "../face/draw";
import type { BeardName } from "./hair";
import { LINE, disc, patch, pen, type Ctx } from "./pen";

/** what the character always wears on the face */
export interface FaceWear {
  mustache?: { kind: "handlebar" | "walrus" | "thin" | "brush"; color?: string };
  glasses?: "round" | "monocle" | "shades" | "aviator" | "mask"; // mask: a burglar's black band, the eyes sit in white holes
  /** a sunburnt nose with freckles */
  freckles?: boolean;
  /** pushed up on the forehead */ up?: boolean;
  /** a colour, or a colour and a shape of BEARD (hair.ts); in the toy look a bare colour is the jaw beard of the reference */ beard?: string | { color: string; style: BeardName };
  stubble?: boolean;
  mole?: boolean;
  patch?: 1 | -1;
}

const MAROON = "#5a1a22",
  DARK = "#3a1f22", // the inside of a talking mouth
  TONGUE = "#e8646a",
  TEETH = "#fffaf2";

export const drawFeatures = (x: Ctx, face: Face, wear: FaceWear, dx: number, dy: number, comp: number, skin: string) => {
  x.save();
  x.lineCap = "round";
  x.lineJoin = "round";
  x.strokeStyle = LINE;
  x.fillStyle = LINE;
  if (wear.stubble) {
    x.fillStyle = "rgba(90,70,80,0.35)";
    for (let i = 0; i < 46; i++) {
      const a = 0.25 + (i / 46) * 2.6,
        r = 0.3 + (0.1 * ((i * 37) % 11)) / 11;
      x.beginPath();
      disc(x, dx * 1.2 + Math.cos(a) * r * 0.95, 0.03 + Math.sin(a) * r, 0.0055);
      x.fill();
    }
    x.fillStyle = LINE;
  }
  if (face.rig) drawRigFace(x, face, face.rig, dx, dy, comp, skin, false);
  else {
    eyes(x, face, wear, dx, dy, comp);
    mouth(x, face, dx, dy, comp);
  }
  wears(x, face, wear, dx, dy, comp);
  if (face.sweat) {
    const q = face.sweat,
      X = 0.3 * comp + dx * 0.6,
      Y = -0.2 + 0.12 * q;
    patch(
      x,
      () => {
        x.moveTo(X, Y - 0.095);
        x.bezierCurveTo(X + 0.02, Y - 0.04, X + 0.055, Y, X + 0.045, Y + 0.03);
        x.bezierCurveTo(X + 0.035, Y + 0.07, X - 0.035, Y + 0.07, X - 0.045, Y + 0.03);
        x.bezierCurveTo(X - 0.055, Y, X - 0.02, Y - 0.04, X, Y - 0.095);
      },
      "#9fd4f2",
      0.011,
      () => {
        x.fillStyle = "rgba(255,255,255,0.85)";
        x.beginPath();
        disc(x, X - 0.016, Y + 0.015, 0.012, 0.022);
        x.fill();
      },
    );
  }
  x.restore();
};

const SEP = 0.255;
const eyes = (x: Ctx, face: Face, wear: FaceWear, dx: number, dy: number, comp: number) => {
  const ey = -0.035 + (face.eyesY ?? 0) + dy,
    open = 1 - Math.min(1, Math.max(0, face.blink ?? 0)),
    [lx, ly] = face.look ?? [0, 0],
    mask = wear.glasses === "mask";
  if (mask) {
    const y = ey + 0.012;
    x.fillStyle = "#1d1418";
    x.beginPath();
    x.moveTo(-0.6, y - 0.075);
    x.quadraticCurveTo(dx - 0.33, y - 0.04, dx - 0.24, y - 0.085);
    x.bezierCurveTo(dx - 0.1, y - 0.125, dx + 0.1, y - 0.125, dx + 0.24, y - 0.085);
    x.quadraticCurveTo(dx + 0.33, y - 0.04, 0.6, y - 0.075);
    x.lineTo(0.6, y - 0.015);
    x.quadraticCurveTo(dx + 0.34, y + 0.02, dx + 0.25, y + 0.07);
    x.bezierCurveTo(dx + 0.17, y + 0.125, dx + 0.06, y + 0.11, dx, y + 0.07);
    x.bezierCurveTo(dx - 0.06, y + 0.11, dx - 0.17, y + 0.125, dx - 0.25, y + 0.07);
    x.quadraticCurveTo(dx - 0.34, y + 0.02, -0.6, y - 0.015);
    x.closePath();
    x.fill();
    x.fillStyle = LINE;
  }
  for (const s of [-1, 1] as const) {
    if (wear.patch === s) continue;
    x.save();
    x.translate(dx + (s * SEP * comp) / 2, ey);
    x.scale((0.55 + 0.45 * comp) * (face.eyeScale ?? 1), face.eyeScale ?? 1);
    if (face.brows && !mask) {
      const lift = s > 0 ? (face.brows.lift ?? 0) : 0,
        up = face.eyes === "O" || face.eyes === "ring" || face.eyes === "big" ? 0.075 : 0;
      x.save();
      x.translate(s * 0.012, -0.105 - up - face.brows.height - lift);
      x.rotate(s * face.brows.ang);
      pen(x, [-0.072, 0.005], [0, -0.008 - lift * 0.5], [0.072, 0.003], 0.029 * (face.brows.thick ?? 1), 0.6);
      x.restore();
    }
    const kind = open < 0.1 ? "shut" : face.eyes,
      px = lx * 0.03,
      py = ly * 0.025;
    if (mask && kind !== "shine") {
      x.fillStyle = "#fffdfa";
      x.beginPath();
      disc(x, 0, 0.014, 0.084);
      x.fill();
      x.fillStyle = LINE;
      if (kind !== "O") x.scale(0.84, 0.84); // the lids stay inside the holes
    }
    if (kind === "shut" && mask) pen(x, [-0.1, 0.016], [0, 0.02], [0.1, 0.016], 0.02);
    else if (kind === "shut") pen(x, [-0.08, -0.004], [0, 0.022], [0.08, -0.004], 0.022);
    else if (kind === "lid" || kind === "moon") {
      const h = (kind === "moon" ? 0.07 + 0.04 * (face.lid ?? 0.75) : STYLE.toy ? 0.118 + 0.4 * py : 0.108) * open;
      x.beginPath();
      x.moveTo(px - 0.047, -0.004);
      x.bezierCurveTo(px - 0.054, h * 0.75, px - 0.033, h, px, h);
      x.bezierCurveTo(px + 0.033, h, px + 0.054, h * 0.75, px + 0.047, -0.004);
      x.closePath();
      x.fill();
      if (open > 0.5 && !STYLE.toy) {
        x.fillStyle = "#f6eef0";
        x.beginPath();
        disc(x, px - 0.014, 0.026, 0.0125);
        x.fill();
        x.fillStyle = LINE;
      }
      pen(x, [-0.088, 0.002], [0, -0.008], [0.09, -0.002], 0.025, 0.85);
    } else if (kind === "line") pen(x, [-0.08, 0], [0, 0.003], [0.08, 0], 0.022);
    else if (kind === "arc") pen(x, [-0.078, 0.036], [0, 0.036 - 0.15 * open], [0.078, 0.036], 0.023, 0.85);
    else if (kind === "chevron") {
      x.lineWidth = 0.023;
      x.beginPath();
      x.moveTo(s * 0.075, -0.06 * open);
      x.lineTo(-s * 0.068, 0.008);
      x.lineTo(s * 0.078, 0.058 * open);
      x.stroke();
    } else if (kind === "dot") {
      x.beginPath();
      disc(x, px, py + 0.02, 0.031, 0.05 * open);
      x.fill();
      x.fillStyle = STYLE.toy ? LINE : "#f6eef0";
      x.beginPath();
      disc(x, px - 0.009, py + 0.002, 0.008);
      x.fill();
      x.fillStyle = LINE;
    } else if (kind === "shine") {
      const r = 0.082;
      x.beginPath();
      disc(x, 0, 0.012, r + 0.012, (r + 0.012) * open);
      x.fill();
      x.strokeStyle = "rgba(255,253,250,0.75)";
      x.lineWidth = 0.007;
      x.beginPath();
      disc(x, 0, 0.012, r, r * open);
      x.stroke();
      x.strokeStyle = LINE;
      x.fillStyle = "#fffdfa";
      for (const [a, b, q] of [
        [0.022, -0.026, 0.024],
        [-0.03, 0.03, 0.014],
        [0.034, 0.03, 0.009],
      ]) {
        x.beginPath();
        disc(x, a + px * 0.5, 0.012 + (b + py * 0.5) * open, q, q * open);
        x.fill();
      }
      x.fillStyle = "rgba(255,206,92,0.9)"; // the gold in it
      x.beginPath();
      disc(x, -0.012 + px * 0.5, 0.012 + (0.048 + py * 0.3) * open, 0.03, 0.012 * open);
      x.fill();
      x.fillStyle = LINE;
    } else {
      // O, ring, blank, big: a wide-open ring with a small pupil
      const r = kind === "big" ? 0.118 : 0.103;
      x.fillStyle = "#fffdfa";
      x.lineWidth = 0.021;
      x.beginPath();
      disc(x, 0, 0, r, r * open);
      x.fill();
      x.stroke();
      x.fillStyle = LINE;
      if (kind !== "blank") {
        const p = kind === "big" ? 0.055 : 0.036;
        x.beginPath();
        disc(x, lx * (r - p - 0.012), ly * (r - p - 0.012) * open, p, p * Math.min(1, open * 1.2));
        x.fill();
        x.fillStyle = STYLE.toy ? LINE : "#fffdfa"; // the toy look: a plain dot
        x.beginPath();
        disc(x, lx * (r - p - 0.012) - p * 0.25, ly * (r - p - 0.012) - p * 0.3, p * 0.32);
        x.fill();
        x.fillStyle = LINE;
      }
    }
    x.restore();
  }
};

const mouth = (x: Ctx, face: Face, dx: number, dy: number, comp: number) => {
  const k = face.mouthScale ?? 1,
    o = face.mouthOpen ?? 1;
  x.save();
  x.translate(1.25 * dx + (face.mouthX ?? 0) * comp, 0.172 + (face.mouthY ?? 0) + dy * 1.1);
  x.rotate(face.mouthTilt ?? 0);
  x.scale((0.6 + 0.4 * comp) * k, 0.6 + 0.4 * k);
  x.fillStyle = LINE;
  const fill = (path: () => void) => {
    x.beginPath();
    path();
    x.closePath();
    x.fill();
  };
  const crescent = (w: number, a: number, b: number, up = 0) =>
    fill(() => {
      x.moveTo(-w, up);
      x.quadraticCurveTo(0, a, w, -up);
      x.quadraticCurveTo(0.004, b, -w, up);
    });
  /** an open mouth: dark inside, tongue, a strip of teeth */
  const openMouth = (w: number, h: number, teeth: number, tongue: number, round = false, top = 0.028) => {
    const path = () => {
      if (round) disc(x, 0, h * 0.32, w, h * 0.62);
      else {
        x.moveTo(-w, -0.012);
        x.quadraticCurveTo(0, top, w, -0.024);
        x.bezierCurveTo(w * 1.02, h * 0.5, w * 0.6, h, w * 0.02, h);
        x.bezierCurveTo(-w * 0.6, h, -w * 1.02, h * 0.5, -w, -0.012);
      }
    };
    patch(x, path, MAROON, 0.012, () => {
      if (tongue) {
        x.fillStyle = TONGUE;
        x.beginPath();
        disc(x, w * 0.08, h * 1.04, w * 0.68, h * 0.44);
        x.fill();
      }
      if (teeth) {
        x.fillStyle = TEETH;
        x.beginPath();
        x.moveTo(-w, -0.06);
        x.lineTo(w, -0.06);
        x.lineTo(w, teeth * 0.6);
        x.quadraticCurveTo(0, teeth + 0.02, -w, teeth * 0.8);
        x.fill();
      }
    });
  };
  /** a mouth in the middle of a word, as the reference draws it: pointed corners with a dot of ink, a dark inside, single upper teeth, the tongue low */
  const spoken = (t: MouthShape) => {
    const w = t.w / 2,
      h = t.h,
      top = t.round ? -0.42 * h : -0.24 * h,
      path = () => {
        x.moveTo(-w, 0);
        x.bezierCurveTo(-w * 0.55, top, w * 0.5, top, w, 0.004);
        x.bezierCurveTo(w * 0.72, h * 0.66, w * 0.34, h, 0, h);
        x.bezierCurveTo(-w * 0.4, h, -w * 0.78, h * 0.62, -w, 0);
      };
    patch(x, path, DARK, 0.011, () => {
      if (t.tongue) {
        x.fillStyle = TONGUE;
        x.beginPath();
        disc(x, w * 0.08, h * 1.02, w * 0.62, h * 0.42);
        x.fill();
      }
      if (t.teeth) {
        x.fillStyle = TEETH;
        for (let i = -2; i < 2; i++) {
          x.beginPath();
          x.roundRect((i + 0.08) * w * 0.42, top, w * 0.35, -top + Math.min(0.026, h * 0.2), 0.008);
          x.fill();
        }
      }
      if (t.low) {
        x.strokeStyle = TEETH;
        x.lineWidth = 0.013;
        x.beginPath();
        x.moveTo(-w * 0.8, h * 0.2);
        x.quadraticCurveTo(-w * 0.1, h * 1.22, w * 0.84, h * 0.22);
        x.stroke();
      }
    });
    for (const s of [-1, 1]) {
      x.beginPath();
      disc(x, s * w, 0.002, 0.0125);
      x.fill();
    }
    if (t.lip) pen(x, [-w * 0.3, top - 0.024], [w * 0.2, top - 0.036], [w * 0.62, top - 0.008], 0.014, 0.8);
  };
  switch (face.mouth) {
    case "lens":
      x.scale(1.2, 1.2);
      fill(() => {
        x.moveTo(-0.052, -0.014);
        x.quadraticCurveTo(0.004, -0.03, 0.05, 0.002);
        x.quadraticCurveTo(0.056, 0.026, 0.026, 0.028);
        x.quadraticCurveTo(-0.026, 0.024, -0.052, -0.014);
      });
      break;
    case "smirk":
      fill(() => {
        x.moveTo(-0.07, 0.014);
        x.quadraticCurveTo(0.012, 0.02, 0.072, -0.034);
        x.quadraticCurveTo(0.034, 0.058, -0.03, 0.044);
        x.quadraticCurveTo(-0.062, 0.034, -0.07, 0.014);
      });
      break;
    case "smile":
      crescent(0.08, 0.03, 0.086);
      break;
    case "frown":
      pen(x, [-0.07, 0.024], [0, -0.05], [0.07, 0.024], 0.021, 0.8);
      break;
    case "line":
      pen(x, [-0.05, 0], [0, 0.004], [0.052, -0.002], 0.021, 0.8);
      break;
    case "wavy":
      x.lineWidth = 0.022;
      x.beginPath();
      x.moveTo(-0.082, 0.022);
      x.quadraticCurveTo(-0.05, -0.036, -0.004, 0.004);
      x.quadraticCurveTo(0.038, -0.034, 0.082, 0.024);
      x.stroke();
      break;
    case "o":
      x.fillStyle = MAROON;
      x.lineWidth = 0.014;
      x.beginPath();
      disc(x, 0, 0.006, 0.03, 0.036 * o);
      x.fill();
      x.stroke();
      break;
    case "teeth": {
      // gritted: a rounded square with a grid
      const w = 0.098,
        h = 0.078 * (0.55 + 0.45 * o);
      x.fillStyle = TEETH;
      x.lineWidth = 0.021;
      x.beginPath();
      x.roundRect(-w, -h * 0.75, w * 2, h * 2, 0.05);
      x.fill();
      x.stroke();
      x.lineWidth = 0.0125;
      x.beginPath();
      for (const i of [-0.5, 0, 0.5]) {
        x.moveTo(i * w, -h * 0.72);
        x.lineTo(i * w, h * 1.22);
      }
      for (const j of [0.0, 0.5]) {
        x.moveTo(-w, h * j);
        x.lineTo(w, h * j);
      }
      x.stroke();
      break;
    }
    case "gnash": {
      // straining: two rows of crooked teeth pressed together, wider below
      const X = (i: number, j: number) => (i / 2 - 1) * (0.118 + 0.018 * j) + 0.007 * Math.sin(i * 2.1 + j * 3.3),
        Y = (i: number, j: number) => -0.062 + 0.068 * j * (0.7 + 0.3 * o) + 0.011 * Math.sin(i * 2.7 + j * 1.9),
        across = (j: number, back = false) => {
          for (let k = 0; k <= 4; k++) {
            const i = back ? 4 - k : k;
            !back && !k ? x.moveTo(X(i, j), Y(i, j)) : x.lineTo(X(i, j), Y(i, j));
          }
        };
      x.lineJoin = "round";
      x.fillStyle = TEETH;
      x.lineWidth = 0.019;
      x.beginPath();
      across(0);
      across(2, true);
      x.closePath();
      x.fill();
      x.stroke();
      x.lineWidth = 0.013;
      x.beginPath();
      across(1);
      for (const i of [1, 2, 3])
        for (const j of [0, 1]) {
          x.moveTo(X(i, j), Y(i, j));
          x.lineTo(X(i, j + 1), Y(i, j + 1));
        }
      x.stroke();
      break;
    }
    case "laugh":
      openMouth(0.118, 0.17 * o, 0.045, 1);
      break;
    case "grin": {
      // a wide row of teeth, corners up
      const w = 0.19,
        h = 0.115 * o;
      patch(
        x,
        () => {
          x.moveTo(-w, -0.03);
          x.quadraticCurveTo(0, 0.028, w, -0.036);
          x.quadraticCurveTo(w * 0.6, h, 0, h);
          x.quadraticCurveTo(-w * 0.6, h, -w, -0.03);
        },
        MAROON,
        0.0125,
        () => {
          x.fillStyle = TEETH;
          x.beginPath();
          x.moveTo(-w, -0.06);
          x.lineTo(w, -0.06);
          x.lineTo(w * 0.86, h * 0.3);
          x.quadraticCurveTo(0, h * 0.92, -w * 0.86, h * 0.32);
          x.closePath();
          x.fill();
          x.lineWidth = 0.009;
          x.stroke();
          x.beginPath();
          for (let i = -3; i <= 3; i++) {
            x.moveTo(i * 0.047, -0.04);
            x.lineTo(i * 0.044, h * 0.66);
          }
          x.stroke();
        },
      );
      x.lineWidth = 0.016;
      x.beginPath();
      x.moveTo(-w - 0.012, -0.044);
      x.lineTo(-w + 0.012, -0.012);
      x.moveTo(w + 0.012, -0.05);
      x.lineTo(w - 0.012, -0.018);
      x.stroke();
      break;
    }
    case "talk": {
      const t = face.talk ?? { w: 0.1, h: 0 };
      if (t.h < 0.018) pen(x, [-t.w / 2, 0], [0, 0.005], [t.w / 2, 0], 0.021, 0.8);
      else spoken(t);
    }
  }
  if (face.bits) {
    // what is left on the lips: crumbs or foam around them, noodles hanging out of them
    const { color, n = 7, long } = face.bits;
    x.strokeStyle = LINE;
    for (let i = 0; i < n; i++) {
      const u = ((i * 0.618) % 1) * 2 - 1,
        v = (i * 0.382) % 1;
      if (long)
        for (const [c, l] of [
          [LINE, 0.03],
          [color, 0.017],
        ] as const) {
          x.strokeStyle = c;
          x.lineWidth = l;
          x.beginPath();
          x.moveTo(u * 0.05, 0.005);
          x.bezierCurveTo(u * 0.09, 0.03 + 0.02 * v, u * 0.04, 0.06, u * 0.075, 0.07 + 0.05 * v);
          x.stroke();
        }
      else {
        x.fillStyle = color;
        x.lineWidth = 0.007;
        x.beginPath();
        disc(x, u * 0.115, 0.05 * v + 0.022 * (1 - Math.abs(u)) * (i % 2 ? -1.6 : 1.4), 0.009 + 0.008 * v);
        x.stroke();
        x.fill();
      }
    }
  }
  x.restore();
};

const wears = (x: Ctx, face: Face, w: FaceWear, dx: number, dy: number, comp: number) => {
  const ey = -0.035 + (face.eyesY ?? 0) + dy,
    ex = (s: number) => dx + (s * SEP * comp) / 2,
    mx = 1.25 * dx + (face.mouthX ?? 0) * comp,
    my = 0.172 + dy * 1.1;
  if (w.patch) {
    const px = ex(w.patch),
      k = w.patch * 0.5;
    x.strokeStyle = "#241d28";
    x.lineWidth = 0.026;
    x.beginPath();
    x.moveTo(px - 0.8, ey - 0.8 * k);
    x.lineTo(px + 0.8, ey + 0.8 * k);
    x.stroke();
    x.fillStyle = "#241d28";
    x.beginPath();
    x.moveTo(px - 0.1, ey - 0.05);
    x.quadraticCurveTo(px, ey - 0.09, px + 0.1, ey - 0.05);
    x.quadraticCurveTo(px + 0.1, ey + 0.06, px, ey + 0.105);
    x.quadraticCurveTo(px - 0.1, ey + 0.06, px - 0.1, ey - 0.05);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,0.25)";
    x.lineWidth = 0.012;
    x.beginPath();
    x.moveTo(px - 0.066, ey - 0.028);
    x.quadraticCurveTo(px - 0.02, ey - 0.055, px + 0.04, ey - 0.046);
    x.stroke();
  }
  if (typeof w.beard === "string" && !STYLE.toy) {
    const k = 0.7 + 0.3 * comp;
    patch(
      x,
      () => {
        x.moveTo(mx - 0.36 * k, my - 0.1);
        x.quadraticCurveTo(mx - 0.2 * k, my + 0.02, mx - 0.1, my - 0.03);
        x.quadraticCurveTo(mx, my + 0.05, mx + 0.1, my - 0.03);
        x.quadraticCurveTo(mx + 0.2 * k, my + 0.02, mx + 0.36 * k, my - 0.1);
        x.bezierCurveTo(mx + 0.38 * k, my + 0.2, mx + 0.16, my + 0.33, mx, my + 0.36);
        x.bezierCurveTo(mx - 0.16, my + 0.33, mx - 0.38 * k, my + 0.2, mx - 0.36 * k, my - 0.1);
      },
      w.beard,
      0.013,
    );
    mouth(x, face, dx, dy + 0.03, comp);
  }
  if (w.mustache) {
    const m = w.mustache,
      c = m.color ?? "#fbf4ef";
    x.save();
    x.translate(mx, my - 0.05);
    x.scale(0.6 + 0.4 * comp, 1);
    if (m.kind === "thin") {
      x.fillStyle = x.strokeStyle = m.color ?? LINE;
      for (const s of [-1, 1]) pen(x, [s * 0.008, 0.004], [s * 0.05, -0.03], [s * 0.105, 0.026], 0.022, 0.4);
    } else if (STYLE.toy || m.kind === "brush") { // short hairs in it, all combed from the middle outwards, and a thin ink; it sits on the upper lip and lifts at the ends when he smiles
      const L: Record<string, number[][]> = {
          brush: [[0, -0.052], [0.04, -0.082, 0.085, -0.072, 0.118, -0.03], [0.136, -0.004, 0.146, 0.018, 0.168, 0.028], [0.135, 0.05, 0.09, 0.02, 0, 0.022]],
          walrus: [[0, -0.056], [0.05, -0.088, 0.115, -0.066, 0.146, -0.01], [0.166, 0.03, 0.182, 0.064, 0.19, 0.1], [0.145, 0.102, 0.09, 0.026, 0, 0.026]],
          handlebar: [[0, -0.042], [0.05, -0.078, 0.11, -0.05, 0.15, -0.012], [0.185, 0.018, 0.222, -0.008, 0.206, -0.056], [0.276, -0.02, 0.246, 0.064, 0.165, 0.05], [0.11, 0.04, 0.05, 0.022, 0, 0.022]] },
        P = L[m.kind], smile = 0.022 * (/laugh|grin|smile|smirk/.test(face.mouth) ? 1 : 0), up = (a: number) => -smile * (a / 0.17) ** 2;
      patch(x, () => { for (const s of [1, -1]) { x.moveTo(0, P[0][1]); for (const [a, b, c1, d, e, f] of P.slice(1)) x.bezierCurveTo(s * a, b + up(a), s * c1, d + up(c1), s * e, f + up(e)); x.closePath(); } }, c, 0.0135, () => {
        const dk = mixHex(c, "#1a090c", 0.62), lt = mixHex(c, "#fff0d8", 0.4);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = 0.018 + 0.027 * i, y = -0.04 + 0.009 * i; x.fillStyle = x.strokeStyle = i % 3 === 1 ? lt : dk; x.globalAlpha = 0.7; pen(x, [s * a, y], [s * (a + 0.012), y + 0.02], [s * (a + 0.032), y + 0.044], 0.0085, 0.12); }
        x.globalAlpha = 1; });
    } else if (m.kind === "walrus")
      patch(
        x,
        () => {
          x.moveTo(0, -0.05);
          x.bezierCurveTo(0.08, -0.07, 0.13, 0, 0.175, 0.085);
          x.bezierCurveTo(0.11, 0.072, 0.07, 0.045, 0, 0.034);
          x.bezierCurveTo(-0.07, 0.045, -0.11, 0.072, -0.175, 0.085);
          x.bezierCurveTo(-0.13, 0, -0.08, -0.07, 0, -0.05);
        },
        c,
        0.015,
        () => sheenSmall(x),
      );
    else
      patch(
        x,
        () => {
          for (const s of [-1, 1]) {
            x.moveTo(0, -0.018);
            x.bezierCurveTo(s * 0.05, -0.062, s * 0.11, -0.03, s * 0.145, 0.004);
            x.bezierCurveTo(s * 0.175, 0.026, s * 0.205, -0.01, s * 0.186, -0.046);
            x.bezierCurveTo(s * 0.25, -0.03, s * 0.225, 0.065, s * 0.15, 0.056);
            x.bezierCurveTo(s * 0.1, 0.05, s * 0.05, 0.03, 0, 0.03);
            x.closePath();
          }
        },
        c,
        0.014,
      );
    x.restore();
  }
  if (w.mole) {
    x.fillStyle = LINE;
    x.beginPath();
    disc(x, mx + 0.17 * comp, my - 0.03, 0.012);
    x.fill();
  }
  if (w.freckles) {
    const X = 1.2 * dx,
      Y = ey + 0.13,
      g = x.createRadialGradient(X, Y, 0, X, Y, 0.13);
    g.addColorStop(0, "rgba(240,130,110,0.42)");
    g.addColorStop(1, "rgba(240,130,110,0)");
    x.fillStyle = g;
    x.fillRect(X - 0.13, Y - 0.13, 0.26, 0.26);
    x.fillStyle = "#b8604a";
    for (const [a, b] of [
      [-0.05, 0.02],
      [-0.022, 0.034],
      [-0.034, -0.004],
      [0.026, 0.03],
      [0.05, 0.012],
      [0.034, -0.008],
    ]) {
      x.beginPath();
      disc(x, X + a * comp, Y + b, 0.0065);
      x.fill();
    }
  }
  if (w.glasses === "round") {
    const u = w.up ? -0.24 : 0,
      r = w.up ? 0.07 : 0.098,
      d = w.up ? 0.7 : 1;
    x.strokeStyle = LINE;
    x.lineWidth = 0.015;
    for (const s of [-1, 1]) {
      x.fillStyle = "rgba(215,232,246,0.35)";
      x.beginPath();
      disc(x, dx + (s * SEP * comp * d) / 2 + (w.up ? 0.06 : 0), ey + 0.02 + u, r * (0.55 + 0.45 * comp), r);
      x.fill();
      x.stroke();
    }
    if (w.up) {
      x.beginPath();
      x.moveTo(dx + 0.04, ey + u + 0.01);
      x.quadraticCurveTo(dx + 0.06, ey + u - 0.015, dx + 0.08, ey + u + 0.01);
      x.stroke();
    }
  }
  if (w.glasses === "monocle") {
    x.strokeStyle = "#c9962e";
    x.lineWidth = 0.02;
    x.beginPath();
    disc(x, ex(1), ey + 0.02, 0.1 * (0.55 + 0.45 * comp), 0.1);
    x.stroke();
    x.lineWidth = 0.009;
    x.beginPath();
    x.moveTo(ex(1) + 0.09 * comp, ey + 0.06);
    x.quadraticCurveTo(ex(1) + 0.17 * comp, ey + 0.25, ex(1) + 0.1 * comp, ey + 0.47);
    x.stroke();
  }
  if (w.glasses === "shades" || w.glasses === "aviator") {
    const av = w.glasses === "aviator",
      rim = av ? "#d9a032" : "#17131a";
    x.strokeStyle = rim;
    x.lineWidth = 0.018;
    x.beginPath();
    x.moveTo(ex(-1) - 0.1, ey - 0.02);
    x.lineTo(-0.5, ey - 0.05);
    x.moveTo(ex(1) + 0.1, ey - 0.02);
    x.lineTo(0.5, ey - 0.05);
    x.moveTo(ex(-1), ey - 0.03);
    x.lineTo(ex(1), ey - 0.03);
    x.stroke();
    for (const s of [-1, 1]) {
      const X = ex(s),
        a = 0.105 * (0.55 + 0.45 * comp);
      const path = () =>
        av
          ? (x.moveTo(X - a, ey - 0.05),
            x.quadraticCurveTo(X, ey - 0.075, X + a, ey - 0.05),
            x.quadraticCurveTo(X + a * 0.95, ey + 0.08, X, ey + 0.085),
            x.quadraticCurveTo(X - a * 0.95, ey + 0.08, X - a, ey - 0.05))
          : x.roundRect(X - a, ey - 0.055, 2 * a, 0.115, 0.018);
      x.save();
      x.lineWidth = 0.02;
      x.beginPath();
      path();
      const g = x.createLinearGradient(0, ey - 0.06, 0, ey + 0.08);
      if (av) {
        g.addColorStop(0, "#3f7fc4");
        g.addColorStop(0.45, "#a9d6ea");
        g.addColorStop(0.55, "#f0a24a");
        g.addColorStop(1, "#b0532a");
      } else {
        g.addColorStop(0, "#2c2833");
        g.addColorStop(1, "#141018");
      }
      x.fillStyle = g;
      x.fill();
      x.clip();
      x.strokeStyle = "rgba(255,255,255,0.8)";
      x.lineWidth = 0.016;
      for (const u of [-0.03, 0.012]) {
        x.beginPath();
        x.moveTo(X + u + 0.02, ey - 0.045);
        x.lineTo(X + u - 0.012, ey + 0.045);
        x.stroke();
      }
      x.restore();
      x.beginPath();
      path();
      x.stroke();
    }
  }
};
const sheenSmall = (x: Ctx) => {
  const g = x.createLinearGradient(0, -0.06, 0, 0.08);
  g.addColorStop(0, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(30,10,30,0.3)");
  x.fillStyle = g;
  x.fillRect(-0.3, -0.1, 0.6, 0.3);
};
