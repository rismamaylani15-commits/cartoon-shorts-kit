// KIT · DRAWN · HEAD. The outline every head shares (the build paints it, the hats clip hair to it).
import type { Face } from "../character/skeleton";
import type { Ctx, P2 } from "./pen";

/** The reference draws every head from one template and it is no circle: flat at the upper right, straight low sides, the chin a little to the left.
 *  HEAD is the outer edge of the ink, FACE the edge inside it (0.02 D thin on the left, 0.05 D on the right, 0.075 D under the chin), both traced on ten
 *  heads, one of them bare. at = middle, r = radii, lumps = cos and sin of 1a … 5a. The template does not mirror when the face turns. */
interface Edge {
  at: P2;
  r: P2;
  lumps: number[];
}
export const HEAD: Edge = {
    at: [0, 0],
    r: [0.497, 0.481],
    lumps: [-0.0076, 0.0008, -0.0002, 0.0114, 0.0196, -0.0097, 0.0057, 0.001, -0.009, -0.0064],
  },
  FACE: Edge = {
    at: [-0.0204, -0.0212],
    r: [0.46, 0.437],
    lumps: [-0.0022, 0.0008, 0.0006, -0.0017, 0.0216, -0.0049, 0.0046, 0.0003, -0.0131, -0.0121],
  };
/** the toy look: thicker ink on the left and on top, measured on its reference (0.035 D left, 0.057 right, 0.07 chin) */
export const heavyInk = () => { FACE.at = [-0.011, -0.02]; FACE.r = [0.452, 0.432]; };
/** the point of an edge at the angle a (0 = right, down is positive), g further in, moved by (dx, dy) */
export const edgeAt = (o: Edge, a: number, g = 0, [dx, dy]: P2 = [0, 0], cheeks: Face["cheeks"] = [0, 0]): P2 => {
  const puff = cheeks[1] * Math.exp(-(((a - 0.66) / 0.31) ** 2)) + cheeks[0] * Math.exp(-(((a - Math.PI + 0.66) / 0.31) ** 2)), // stuffed cheeks: low on the sides
    l = o.lumps.reduce((v, k, i) => v + k * (i % 2 ? Math.sin : Math.cos)(((i >> 1) + 1) * a), 1 + 0.29 * puff);
  return [o.at[0] + dx + Math.cos(a) * (o.r[0] - g) * l, o.at[1] + dy + Math.sin(a) * (o.r[1] - g) * l];
};
export const headPath = (x: Ctx, o: Edge, g?: number, d?: P2, cheeks?: Face["cheeks"]) => {
  for (let i = 0; i <= 72; i++) x[i ? "lineTo" : "moveTo"](...edgeAt(o, (i / 72) * Math.PI * 2, g, d, cheeks));
  x.closePath();
};
