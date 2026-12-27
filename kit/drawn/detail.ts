// KIT · DRAWN · DETAIL of the toy look: hair painted in locks, clothes with hems, stitches and folds. Measured on a reference (references/toon_look.md); used when STYLE.toy is on.
import { mixHex } from "../toon/look";
import { rng } from "../toon/tex";
import { LINE, pen, type Ctx, type P2 } from "./pen";

/** locks of hair over a head of hair that is already clipped: they rise at `root` (the crown) and fall to the sides, dark ones between, pale ones on top */
export const locks = (x: Ctx, color: string, seed = 3, root: P2 = [0.1, -0.62], [w, h]: P2 = [0.58, 0.62]) => {
  const r = rng(seed), dark = mixHex(color, "#1a0a08", 0.5), pale = mixHex(color, "#e8a878", 0.34), side = mixHex(color, "#f0b080", 0.16);
  x.save();
  x.fillStyle = side; x.globalAlpha = 0.6; x.beginPath(); x.ellipse(-0.47, -0.2, 0.1, 0.2, 0.25, 0, 7); x.fill(); x.globalAlpha = 1; // the ear side, turned to the light
  const lock = (u: number, q: number, k: number, c: string, wide: number, a: number) => { // u −1 … 1 where it falls, q 0 … 1 how far down it starts
    const ex = root[0] * (1 - k) + u * w * 1.05, sx = root[0] + (ex - root[0]) * q, sy = root[1] + h * 0.5 * q * q, ey = root[1] + h * (0.5 * k + 0.34 * u * u) + 0.05;
    x.strokeStyle = x.fillStyle = c; x.globalAlpha = a; pen(x, [sx, sy], [sx + (ex - sx) * 0.62, sy - 0.05 - 0.05 * r()], [ex, ey], wide, 0.28);
  };
  for (let i = 0; i < 13; i++) lock(-0.95 + (1.9 * i) / 12 + 0.07 * (r() - 0.5), 0.1 + 0.4 * r(), 0.45 + 0.5 * r(), dark, 0.014 + 0.014 * r(), 0.62);
  for (let i = 0; i < 10; i++) lock(-0.85 + (1.75 * i) / 9 + 0.1 * (r() - 0.5), 0.25 + 0.4 * r(), 0.4 + 0.5 * r(), pale, 0.01 + 0.012 * r(), 0.55);
  for (const [a, b, l] of [[0.0, -0.5, 0.17], [0.07, -0.53, 0.19], [0.15, -0.54, 0.16], [0.21, -0.5, 0.13]]) { x.fillStyle = x.strokeStyle = dark; x.globalAlpha = 0.9; pen(x, [root[0] - 0.1 + a, b - 0.05], [root[0] - 0.02 + a, b - 0.1], [root[0] - 0.13 + a, b + l - 0.02], 0.02, 0.4); } // the whirl at the crown
  x.restore();
  x.fillStyle = x.strokeStyle = LINE;
};
