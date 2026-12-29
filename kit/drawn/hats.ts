// KIT · DRAWN · HATS AND HAIR of the references, painted in head space (D, y down, origin = centre of the head, radius 0.5 × 0.485).
// s = where the face points on screen (−1 left … +1 right): fronts (visor, badge) go there, backs (knot, tail) the other way.
import { STYLE, mixHex } from "../toon/look";
import { locks } from "./detail";
import { HAIR, drawHair, type HairName } from "./hair";
import { FACE, headPath } from "./head";
import { LINE, disc, patch, poly, sheen, type Ctx, type P2 } from "./pen";

export type Hat =
  | { t: "bandana"; color: string; dots?: string; knot?: boolean }
  | {
      t: "brim";
      /** half width, height and roundness (0 flat … 1 dome) */ crown: [number, number, number];
      brim: [number, number];
      color: string;
      brimColor?: string;
      band?: string;
      bandH?: number;
      y?: number;
      tilt?: number;
      sideburn?: string;
      /** woven straw: a pointed brim, stitches, loose ends */ straw?: boolean;
    }
  | { t: "knit"; color: string; tail?: "flop" | "pom" }
  | { t: "pirate"; color?: string; trim?: string; /** a round cockade of this colour in place of the skull: a soldier, no pirate */ cockade?: string }
  | { t: "kepi"; color: string }
  | { t: "cop"; color?: string; hair?: string }
  | { t: "flatcap"; color: string }
  | { t: "turban"; color: string; hair: string; feather?: string }
  | { t: "visor"; color: string }
  | { t: "hair"; style: "tuft" | "crop" | "bald" | "bob" | "side" | "wig" | /** thick clumps with ink, strands and a will of their own (hair.ts) */ HairName | /** powdered hair of about 1780: combed back, two rolls over each ear, a black bow behind */ "roll"; color: string }
  | { t: "lamp" }
  /** Java: a man's batik head cloth with its pleats over the brow and its knot behind */ | { t: "blangkon"; color: string; motif?: string; /** the hair under it, seen from behind */ hair?: string }
  /** Java: the king's tall stiff cap with golden ribs, a jewel in front */ | { t: "kuluk"; color: string; trim?: string; jewel?: string }
  /** Java: a farmer's pointed hat of bamboo */ | { t: "caping"; color?: string }
  /** a woman's hair drawn back into a bun (Java: sanggul), with flowers in it */ | { t: "bun"; color: string; flower?: string };

/** black straw hat of the navy sailor, boater, bowler and farmer hat: the same drawing with other numbers */
export const HATS = {
  sailor: { t: "brim", crown: [0.31, 0.25, 0.85], brim: [0.54, 0.062], color: "#2b2934", band: "#f1cdb9", bandH: 0.045, sideburn: "#3a2a2c" },
  straw: { t: "brim", crown: [0.33, 0.26, 0.8], brim: [0.55, 0.075], color: "#f3ead9", band: "#26222c", bandH: 0.06, sideburn: "#4a2f26" },
  boater: {
    t: "brim",
    crown: [0.2, 0.21, 0.06],
    brim: [0.31, 0.034],
    color: "#6a3a26",
    band: "#ead3a6",
    bandH: 0.075,
    brimColor: "#33262a",
    y: -0.44,
    tilt: 0.02,
  },
  bowler: { t: "brim", crown: [0.35, 0.28, 1], brim: [0.46, 0.05], color: "#54382f", band: "#2c2228", bandH: 0.045, y: -0.27, tilt: 0.12 },
  farmer: { t: "brim", crown: [0.32, 0.3, 1], brim: [0.8, 0.15], color: "#f2c13f", band: "#1f5fc4", bandH: 0.1, y: -0.3, straw: true },
} satisfies Record<string, Hat>;

const dome = (x: Ctx, w: number, y0: number, h: number, r: number) => {
  const y1 = y0 - h;
  x.moveTo(-w, y0);
  x.bezierCurveTo(-w * (1 + 0.04 * r), y0 - h * (0.55 + 0.35 * (1 - r)), -w * (0.94 - 0.24 * r), y1, -w * 0.9 * (1 - 0.72 * r), y1);
  x.lineTo(w * 0.9 * (1 - 0.72 * r), y1);
  x.bezierCurveTo(w * (0.94 - 0.24 * r), y1, w * (1 + 0.04 * r), y0 - h * (0.55 + 0.35 * (1 - r)), w, y0);
};
const glint = (x: Ctx, cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, c: string) => {
  x.save();
  x.strokeStyle = c;
  x.lineCap = "round";
  x.lineWidth = w;
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, 0, a0, a1);
  x.stroke();
  x.restore();
};
const PI = Math.PI;

/** the locks of a great court wig, one side: x, y, radius (D). Two humps on the crown, then curls down to the chest */
const LOCKS: [number, number, number][] = [[0.17, -0.6, 0.2], [0.4, -0.47, 0.2], [0.54, -0.25, 0.19], [0.6, 0, 0.19], [0.62, 0.25, 0.19], [0.58, 0.49, 0.18], [0.5, 0.71, 0.15], [0.42, 0.87, 0.1]];
const curls = (x: Ctx, L: [number, number, number][], c: string, w: number) => {
  patch(x, () => L.forEach(([a, b, r]) => disc(x, a, b, r)), c, w, () => sheen(x, -0.7, -0.8, 0.8, 0.9, 0.16, 0.3));
  x.save();
  x.lineCap = "round";
  for (const [a, b, r] of L) {
    x.strokeStyle = mixHex(c, "#1a0c10", 0.42);
    x.lineWidth = 0.016;
    x.beginPath();
    x.arc(a, b, r * 0.62, PI * 0.1, PI * 1.05);
    x.stroke();
    x.beginPath();
    x.arc(a, b, r * 0.26, PI * 0.9, PI * 2.1);
    x.stroke();
    glint(x, a, b, r * 0.8, r * 0.8, PI * 1.15, PI * 1.6, 0.02, "rgba(255,240,220,0.4)");
  }
  x.restore();
};

/** hair and cloth behind the head: painted before it */
export const hatBack = (x: Ctx, o: Hat, s: number, mv: { swing: number; up: number } = { swing: 0, up: 0 }) => {
  if (o.t === "hair" && o.style in HAIR) return drawHair(x, o.style as HairName, o.color, s, mv, "back");
  const b = s > 0 ? -1 : 1;
  if (o.t === "hair" && o.style === "wig")
    curls(x, [...LOCKS, ...LOCKS.map(([a, c, r]): [number, number, number] => [-a, c, r])].map(([a, c, r]) => [a + 0.07 * b * Math.abs(s), c, r]), o.color, 0.03);
  if (o.t === "hair" && o.style === "roll") {
    // the tail and its black ribbon, on the side the face turns away from
    const X = b * (0.3 + 0.22 * Math.abs(s));
    patch(x, () => { x.moveTo(X - 0.09, 0.2); x.quadraticCurveTo(X + b * 0.1, 0.5, X + b * 0.02, 0.8); x.quadraticCurveTo(X - b * 0.1, 0.6, X + 0.09, 0.2); x.closePath(); }, o.color, 0.024);
    for (const q of [-1, 1]) patch(x, () => { x.moveTo(X, 0.27); x.quadraticCurveTo(X + q * 0.12, 0.1, X + q * 0.19, 0.2); x.quadraticCurveTo(X + q * 0.17, 0.36, X, 0.29); x.closePath(); }, "#2c2630", 0.02);
  }
  if (o.t === "blangkon") { const X = b * (0.3 + 0.17 * Math.abs(s)); patch(x, () => disc(x, X, -0.12, 0.13, 0.11), mixHex(o.color, "#1a1016", 0.18), 0.024); }
  if (o.t === "bun") {
    const X = b * (0.3 + 0.22 * Math.abs(s));
    patch(x, () => disc(x, X, -0.2, 0.235, 0.2), o.color, 0.028, () => { glint(x, X, -0.2, 0.15, 0.12, PI * 1.1, PI * 1.7, 0.02, "rgba(255,255,255,0.32)"); glint(x, X, -0.2, 0.09, 0.07, 0, PI * 1.6, 0.012, "rgba(0,0,0,0.4)"); });
    if (o.flower) for (let i = 0; i < 6; i++) { const a = -2.7 + 0.5 * i; patch(x, () => disc(x, X + 0.225 * Math.cos(a), -0.2 + 0.19 * Math.sin(a), 0.036), o.flower!, 0.01); }
  }
  if (o.t === "turban" || (o.t === "hair" && o.style === "bob")) {
    const c = o.t === "turban" ? o.hair : o.color;
    patch(
      x,
      () => {
        x.moveTo(-0.5, -0.25);
        x.bezierCurveTo(-0.62, 0.05, -0.6, 0.28, -0.44, 0.3);
        x.lineTo(0.44 + 0.1 * b * Math.abs(s), 0.3);
        x.bezierCurveTo(0.62, 0.28, 0.66, 0.02, 0.5, -0.25);
        x.closePath();
      },
      c,
      0.03,
      () => sheen(x, -0.6, -0.3, 0.6, 0.4),
    );
  }
};

export const drawHat = (x: Ctx, o: Hat, s: number, /** how far the hair lags behind the head, and how far it stands on end */ mv: { swing: number; up: number } = { swing: 0, up: 0 }) => {
  const b = s > 0 ? -1 : 1,
    f = -b,
    side = Math.min(1, Math.abs(s) * 1.4);
  x.save();
  switch (o.t) {
    case "bandana": {
      if (o.knot !== false && Math.abs(s) > 0.22) {
        // knot and two tails at the back
        const X = b * 0.485,
          Y = -0.2,
          dk = mixHex(o.color, "#5a1016", 0.4);
        for (const [dx, dy, w] of [
          [0.15, 0.13, 0.034],
          [0.05, 0.2, 0.034],
        ] as const)
          patch(
            x,
            () => {
              x.moveTo(X, Y - 0.02);
              x.quadraticCurveTo(X + b * dx * 0.9, Y + dy * 0.2, X + b * dx, Y + dy);
              x.lineTo(X + b * (dx - w * 1.6), Y + dy - 0.008);
              x.quadraticCurveTo(X + b * dx * 0.3, Y + dy * 0.45, X, Y + 0.02);
              x.closePath();
            },
            dk,
            0.013,
          );
        patch(x, () => disc(x, X, Y, 0.05, 0.042, b * 0.5), mixHex(o.color, "#5a1016", 0.15), 0.017);
      }
      const path = () => {
        x.moveTo(-0.478, -0.065);
        x.bezierCurveTo(-0.5, -0.31, -0.32, -0.505, 0, -0.505);
        x.bezierCurveTo(0.32, -0.505, 0.5, -0.31, 0.478, -0.08);
        x.quadraticCurveTo(0, -0.14, -0.478, -0.065);
        x.closePath();
      };
      patch(x, path, o.color, 0.026, () => {
        sheen(x, -0.35, -0.6, 0.45, 0.05, 0.1, 0.2);
        glint(x, 0, -0.03, 0.455, 0.445, PI * 1.12, PI * 1.56, 0.04, "rgba(255,190,160,0.42)");
        glint(x, 0, -0.03, 0.47, 0.462, PI * 1.2, PI * 1.45, 0.012, "rgba(255,235,220,0.5)");
        x.fillStyle = o.dots ?? "#ffe4c4";
        const k = 0.1 * s;
        for (const [px, py] of [
          [-0.01, -0.44],
          [-0.24, -0.36],
          [-0.095, -0.305],
          [0.075, -0.3],
          [0.225, -0.345],
          [-0.385, -0.185],
          [-0.235, -0.215],
          [0.205, -0.2],
          [-0.29, -0.088],
          [0.385, -0.17],
          [0.06, -0.135],
        ] as P2[]) {
          const u = px + k;
          if (Math.abs(u) > 0.44) continue;
          x.beginPath();
          disc(x, u, py + 0.03 * Math.abs(k), 0.0225 * Math.sqrt(1 - u * u), 0.0225);
          x.fill();
        }
      });
      break;
    }
    case "brim": {
      const y = o.y ?? -0.285,
        [w, h, r] = o.crown,
        [bx, by] = o.brim,
        bc = o.brimColor ?? o.color;
      if (o.sideburn && side > 0.2) {
        x.fillStyle = o.sideburn;
        x.beginPath();
        x.moveTo(b * 0.4, -0.27);
        x.lineTo(b * 0.47, -0.27);
        x.lineTo(b * 0.488, -0.06);
        x.lineTo(b * 0.452, -0.13);
        x.lineTo(b * 0.445, -0.075);
        x.lineTo(b * 0.41, -0.17);
        x.closePath();
        x.fill();
      }
      x.translate(0, y);
      x.rotate((o.tilt ?? 0) * (s || 1));
      const brim = () => {
        if (!o.straw) return disc(x, 0, 0, bx, by);
        x.moveTo(-bx, by * 0.1);
        x.bezierCurveTo(-bx * 0.7, -by * 1.05, -bx * 0.45, -by, 0, -by);
        x.bezierCurveTo(bx * 0.45, -by, bx * 0.7, -by * 0.9, bx, by * 0.28);
        x.bezierCurveTo(bx * 0.6, by * 0.75, bx * 0.3, by * 0.85, 0, by * 0.8);
        x.bezierCurveTo(-bx * 0.4, by * 0.75, -bx * 0.75, by * 0.7, -bx, by * 0.1);
        x.closePath();
      };
      const weave = (x0: number, x1: number, y0: number, y1: number, bend: number) => {
        x.fillStyle = "rgba(196,128,20,0.55)";
        for (let j = 0, v = y0; v < y1; v += 0.034, j++)
          for (let u = x0 + (j % 2) * 0.03; u < x1; u += 0.06) {
            x.beginPath();
            x.ellipse(u, v + bend * (u / x1) ** 2, 0.014, 0.0055, 0, 0, 7);
            x.fill();
          }
      };
      /** loose straws at a point, fanned round the direction a */
      const ends = (X: number, Y: number, a: number, n = 3, L = 0.1) => {
        for (let i = 0; i < n; i++) {
          const q = a + (i - (n - 1) / 2) * 0.42,
            l = L * (1 - 0.25 * (i % 2));
          for (const [w, c] of [
            [0.034, "#2a1a22"],
            [0.017, "#fbe9a8"],
          ] as const) {
            x.strokeStyle = c;
            x.lineWidth = w;
            x.lineCap = "round";
            x.beginPath();
            x.moveTo(X - Math.cos(q) * 0.02, Y - Math.sin(q) * 0.02);
            x.lineTo(X + Math.cos(q) * l, Y + Math.sin(q) * l);
            x.stroke();
          }
        }
      };
      patch(x, brim, bc, 0.024, () => {
        const g = x.createLinearGradient(0, -by, 0, by);
        g.addColorStop(0, "rgba(20,10,25,0.35)");
        g.addColorStop(0.45, "rgba(255,255,255,0)");
        g.addColorStop(0.62, "rgba(255,240,235,0.32)");
        g.addColorStop(1, "rgba(20,10,25,0.25)");
        x.fillStyle = g;
        x.fillRect(-1, -1, 2, 2);
        if (o.straw) weave(-bx, bx, -by, by, 0);
      });
      if (o.straw) {
        ends(-bx + 0.02, by * 0.1, PI - 0.1, 2, 0.08);
        ends(bx - 0.02, by * 0.28, 0.3, 3, 0.08);
        ends(-0.24, by * 0.72, PI / 2 + 0.3, 1, 0.07);
        ends(0.03, -h + 0.02, -PI / 2, 3, 0.15);
      }
      patch(
        x,
        () => {
          dome(x, w, 0, h, r);
          x.quadraticCurveTo(0, by * 0.95, -w, 0);
          x.closePath();
        },
        o.color,
        0.024,
        () => {
          sheen(x, -w, -h, w, 0.05, 0.12, 0.35);
          if (o.straw) weave(-w, w, -h + 0.03, 0, 0);
          if (o.band) {
            const bh = o.bandH ?? 0.05;
            x.fillStyle = o.band;
            x.beginPath();
            x.moveTo(-w - 0.05, -bh - 0.012);
            x.quadraticCurveTo(0, by * 0.95 - bh - 0.012, w + 0.05, -bh - 0.012);
            x.lineTo(w + 0.05, -0.012);
            x.quadraticCurveTo(0, by * 0.95 - 0.012, -w - 0.05, -0.012);
            x.closePath();
            x.fill();
            x.save();
            x.clip();
            x.fillStyle = "rgba(40,10,30,0.25)";
            x.fillRect(w * 0.45, -1, w, 2);
            x.restore();
          }
          x.fillStyle = "rgba(255,246,240,0.6)";
          x.beginPath();
          x.ellipse(-w * 0.58, -h * 0.62, 0.05, 0.02, -0.75, 0, 7);
          x.fill();
          x.fillStyle = "rgba(255,246,240,0.3)";
          x.beginPath();
          x.ellipse(-w * 0.12, -h * 0.84, 0.1, 0.016, -0.08, 0, 7);
          x.fill();
        },
      );
      break;
    }
    case "knit": {
      x.save();
      x.scale(b, 1);
      const dk = mixHex(o.color, "#3a0d18", 0.25);
      if (o.tail === "pom") {
        patch(
          x,
          () => {
            x.moveTo(0.05, -0.52);
            x.bezierCurveTo(0.35, -0.6, 0.55, -0.5, 0.62, -0.26);
            x.lineTo(0.5, -0.24);
            x.bezierCurveTo(0.48, -0.34, 0.4, -0.36, 0.3, -0.34);
            x.closePath();
          },
          o.color,
          0.026,
          () => sheen(x, 0, -0.7, 0.6, -0.1, 0.2, 0.35),
        );
      }
      patch(
        x,
        () => {
          x.moveTo(-0.485, -0.17);
          x.bezierCurveTo(-0.52, -0.4, -0.32, -0.54, 0, -0.55);
          if (o.tail === "flop") {
            x.bezierCurveTo(0.24, -0.6, 0.56, -0.56, 0.63, -0.4);
            x.bezierCurveTo(0.65, -0.3, 0.55, -0.27, 0.485, -0.32);
          } else x.bezierCurveTo(0.3, -0.54, 0.5, -0.42, 0.49, -0.3);
          x.lineTo(0.485, -0.17);
          x.quadraticCurveTo(0, -0.115, -0.485, -0.17);
          x.closePath();
        },
        o.color,
        0.026,
        () => {
          sheen(x, -0.4, -0.6, 0.45, -0.1, 0.22, 0.32);
          x.strokeStyle = dk;
          x.lineWidth = 0.011;
          x.beginPath();
          for (let i = -12; i <= 12; i++) {
            const u = i * 0.04;
            x.moveTo(u, -0.29 - 0.02 * (i % 2));
            x.lineTo(u * 1.02, -0.1);
          }
          x.stroke();
          x.strokeStyle = "rgba(43,20,28,0.75)";
          x.lineWidth = 0.013;
          x.beginPath();
          x.moveTo(-0.5, -0.29);
          x.quadraticCurveTo(0, -0.25, 0.5, -0.3);
          x.stroke();
        },
      );
      if (o.tail === "pom")
        patch(
          x,
          () => disc(x, 0.6, -0.21, 0.075),
          "#fbf3ec",
          0.024,
          () => sheen(x, 0.52, -0.3, 0.68, -0.12, 0, 0.25),
        );
      x.restore();
      break;
    }
    case "pirate": {
      const c = o.color ?? "#3c2f3a",
        trim = o.trim ?? "#d99a2e",
        e = 0.04 * s;
      patch(
        x,
        () => {
          x.moveTo(-0.38, -0.38);
          x.bezierCurveTo(-0.4, -0.56, -0.22, -0.665, 0.0, -0.665);
          x.bezierCurveTo(0.22, -0.665, 0.4, -0.56, 0.38, -0.38);
          x.closePath();
        },
        c,
        0.026,
        () => {
          sheen(x, -0.3, -0.7, 0.35, -0.35, 0.16, 0.3);
          glint(x, 0, -0.4, 0.31, 0.22, PI * 1.15, PI * 1.5, 0.018, "rgba(255,220,230,0.2)");
        },
      );
      patch(
        x,
        () => {
          x.moveTo(-0.6, -0.475);
          x.quadraticCurveTo(0, -0.075, 0.6, -0.475);
          x.bezierCurveTo(0.46, -0.36, 0.4, -0.36, 0.32, -0.42);
          x.bezierCurveTo(0.2, -0.495, 0.1, -0.49, 0, -0.465);
          x.bezierCurveTo(-0.1, -0.49, -0.2, -0.495, -0.32, -0.42);
          x.bezierCurveTo(-0.4, -0.36, -0.46, -0.36, -0.6, -0.475);
          x.closePath();
        },
        mixHex(c, "#000000", 0.08),
        0.026,
        () => {
          sheen(x, -0.3, -0.5, 0.4, -0.2, 0.14, 0.25);
          x.strokeStyle = trim;
          x.lineWidth = 0.034;
          x.beginPath();
          x.moveTo(-0.6, -0.482);
          x.quadraticCurveTo(0, -0.094, 0.6, -0.482);
          x.stroke();
          x.strokeStyle = "rgba(255,230,150,0.5)";
          x.lineWidth = 0.008;
          x.beginPath();
          x.moveTo(-0.5, -0.428);
          x.quadraticCurveTo(-0.2, -0.29, 0.0, -0.298);
          x.stroke();
        },
      );
      if (o.cockade) {
        patch(x, () => disc(x, e + 0.13 * b, -0.47, 0.075), o.cockade, 0.016);
        patch(x, () => disc(x, e + 0.13 * b, -0.47, 0.03), trim, 0.01);
        break;
      }
      x.fillStyle = "#e9dfe2";
      x.beginPath();
      disc(x, e, -0.53, 0.06, 0.055);
      x.fill();
      x.fillRect(e - 0.03, -0.5, 0.06, 0.036);
      x.fillStyle = c;
      x.beginPath();
      disc(x, e - 0.022, -0.53, 0.0125);
      disc(x, e + 0.022, -0.53, 0.0125);
      x.fill();
      break;
    }
    case "kepi": {
      x.scale(f, 1); // the front is at +x
      const bx = 0.3 * side;
      patch(
        x,
        () => {
          x.moveTo(-0.485, -0.15);
          x.lineTo(-0.46, -0.585);
          x.quadraticCurveTo(0, -0.63, 0.27, -0.56);
          x.quadraticCurveTo(0.35, -0.53, 0.38, -0.44);
          x.lineTo(0.475, -0.2);
          x.quadraticCurveTo(0, -0.12, -0.485, -0.15);
          x.closePath();
        },
        o.color,
        0.028,
        () => {
          sheen(x, 0.45, -0.65, -0.45, -0.1, 0.3, 0.28);
          glint(x, 0, 0.3, 0.42, 0.86, PI * 1.46, PI * 1.76, 0.022, "rgba(210,225,255,0.45)");
          x.strokeStyle = mixHex(o.color, "#0a0a22", 0.5);
          x.lineWidth = 0.03;
          x.beginPath();
          x.moveTo(-0.5, -0.19);
          x.quadraticCurveTo(0, -0.16, 0.5, -0.24);
          x.stroke();
        },
      );
      patch(
        x,
        () => {
          x.moveTo(-0.1 + bx, -0.175);
          x.quadraticCurveTo(0.24 + bx, -0.245, 0.46 + bx * 0.8, -0.205);
          x.quadraticCurveTo(0.35 + bx * 0.6, -0.14, -0.08 + bx, -0.145);
          x.closePath();
        },
        "#2c2b36",
        0.017,
        () => glint(x, 0.25 + bx, -0.12, 0.2, 0.08, PI * 1.2, PI * 1.7, 0.012, "rgba(255,255,255,0.5)"),
      );
      x.strokeStyle = LINE;
      x.lineCap = "round";
      for (const w of [0.034, 0.02]) {
        x.lineWidth = w;
        x.beginPath();
        for (const d of [-1, 1]) {
          x.moveTo(bx * 0.55 - 0.045, -0.4 - d * 0.034);
          x.lineTo(bx * 0.55 + 0.045, -0.4 + d * 0.034);
        }
        x.stroke();
        x.strokeStyle = "#f2c02c";
      }
      break;
    }
    case "cop": {
      const c = o.color ?? "#2f3344",
        u = f * 0.26 * side;
      if (o.hair) {
        x.save();
        x.beginPath();
        headPath(x, FACE, -0.008);
        x.clip();
        x.fillStyle = o.hair;
        x.beginPath();
        x.moveTo(b * 0.5, -0.3);
        x.lineTo(b * 0.5, 0.02);
        x.quadraticCurveTo(b * 0.34, 0.06, b * 0.2, -0.04);
        x.lineTo(b * 0.08, -0.25);
        x.closePath();
        x.fill();
        x.strokeStyle = LINE;
        x.lineWidth = 0.012;
        x.stroke();
        x.restore();
      }
      patch(
        x,
        () => {
          x.moveTo(-0.49, -0.24);
          x.bezierCurveTo(-0.6, -0.34, -0.64, -0.45, -0.5, -0.5);
          x.quadraticCurveTo(0, -0.64, 0.5, -0.5);
          x.bezierCurveTo(0.64, -0.45, 0.6, -0.34, 0.49, -0.24);
          x.quadraticCurveTo(0, -0.34, -0.49, -0.24);
          x.closePath();
        },
        c,
        0.028,
        () => {
          sheen(x, -0.4, -0.6, 0.5, -0.2, 0.25, 0.3);
          glint(x, 0, -0.22, 0.5, 0.3, PI * 1.2, PI * 1.55, 0.026, "rgba(215,225,255,0.35)");
        },
      );
      patch(
        x,
        () => {
          x.moveTo(-0.495, -0.27);
          x.quadraticCurveTo(0, -0.375, 0.495, -0.27);
          x.lineTo(0.49, -0.165);
          x.quadraticCurveTo(0, -0.27, -0.49, -0.165);
          x.closePath();
        },
        mixHex(c, "#000000", 0.35),
        0.022,
      );
      patch(
        x,
        () => {
          x.moveTo(u - 0.38, -0.205);
          x.quadraticCurveTo(u, -0.29, u + 0.38, -0.205);
          x.quadraticCurveTo(u + 0.34, -0.09, u, -0.105);
          x.quadraticCurveTo(u - 0.34, -0.09, u - 0.38, -0.205);
          x.closePath();
        },
        "#20212c",
        0.02,
        () => glint(x, u - 0.05, -0.05, 0.26, 0.12, PI * 1.2, PI * 1.6, 0.02, "rgba(230,235,255,0.55)"),
      );
      x.strokeStyle = "#e0ae35";
      x.lineWidth = 0.018;
      x.beginPath();
      x.moveTo(u - 0.37, -0.212);
      x.quadraticCurveTo(u, -0.297, u + 0.37, -0.212);
      x.stroke();
      patch(
        x,
        () => {
          const X = u * 0.8,
            Y = -0.415;
          x.moveTo(X, Y - 0.075);
          x.lineTo(X + 0.055, Y - 0.05);
          x.quadraticCurveTo(X + 0.055, Y + 0.035, X, Y + 0.07);
          x.quadraticCurveTo(X - 0.055, Y + 0.035, X - 0.055, Y - 0.05);
          x.closePath();
        },
        "#f0c23c",
        0.012,
        () => sheen(x, u - 0.06, -0.5, u + 0.06, -0.34, 0.4, 0.3),
      );
      break;
    }
    case "flatcap": {
      patch(
        x,
        () => {
          x.moveTo(-0.49, -0.2);
          x.bezierCurveTo(-0.6, -0.36, -0.42, -0.55, 0, -0.555);
          x.bezierCurveTo(0.42, -0.55, 0.6, -0.36, 0.49, -0.2);
          x.quadraticCurveTo(0, -0.33, -0.49, -0.2);
          x.closePath();
        },
        o.color,
        0.028,
        () => {
          sheen(x, -0.4, -0.6, 0.45, -0.15, 0.24, 0.3);
          x.strokeStyle = "rgba(30,15,30,0.4)";
          x.lineWidth = 0.011;
          x.beginPath();
          for (const u of [-0.75, -0.38, 0, 0.38, 0.75]) {
            x.moveTo(0, -0.555);
            x.quadraticCurveTo(u * 0.6, -0.5, u * 0.66, -0.22);
          }
          x.stroke();
        },
      );
      patch(
        x,
        () => {
          const u = f * 0.2 * side;
          x.moveTo(u - 0.34, -0.245);
          x.quadraticCurveTo(u, -0.35, u + 0.34, -0.245);
          x.quadraticCurveTo(u + 0.2, -0.16, u, -0.185);
          x.quadraticCurveTo(u - 0.2, -0.16, u - 0.34, -0.245);
          x.closePath();
        },
        mixHex(o.color, "#1a1020", 0.3),
        0.02,
      );
      x.fillStyle = LINE;
      x.beginPath();
      disc(x, 0, -0.565, 0.026, 0.016);
      x.fill();
      break;
    }
    case "turban": {
      if (o.feather) {
        x.save();
        x.translate(b * 0.12, -0.45);
        x.rotate(b * 0.35);
        patch(
          x,
          () => {
            x.moveTo(0, 0);
            x.bezierCurveTo(-0.13, -0.12, -0.1, -0.4, 0.06, -0.52);
            x.bezierCurveTo(0.14, -0.36, 0.1, -0.12, 0, 0);
          },
          o.feather!,
          0.016,
          () => {
            x.strokeStyle = "rgba(60,40,70,0.35)";
            x.lineWidth = 0.008;
            x.beginPath();
            x.moveTo(0, 0);
            x.quadraticCurveTo(-0.02, -0.25, 0.05, -0.5);
            for (let i = 1; i < 8; i++) {
              const t = -i * 0.06;
              x.moveTo(0, t);
              x.lineTo(-0.1, t - 0.05);
              x.moveTo(0.01, t);
              x.lineTo(0.1, t - 0.04);
            }
            x.stroke();
          },
        );
        x.restore();
      }
      patch(
        x,
        () => {
          x.moveTo(-0.5, -0.09);
          x.bezierCurveTo(-0.55, -0.36, -0.33, -0.54, 0, -0.54);
          x.bezierCurveTo(0.33, -0.54, 0.55, -0.36, 0.5, -0.12);
          x.quadraticCurveTo(0, -0.24, -0.5, -0.09);
          x.closePath();
        },
        o.color,
        0.028,
        () => {
          sheen(x, -0.35, -0.6, 0.45, -0.05, 0.25, 0.3);
          x.strokeStyle = "rgba(60,5,40,0.45)";
          x.lineWidth = 0.013;
          x.beginPath();
          for (const q of [0.0, 0.1, 0.19]) {
            x.moveTo(-0.52, -0.2 - q);
            x.quadraticCurveTo(0, -0.33 - q * 1.1, 0.52, -0.2 - q);
          }
          x.stroke();
        },
      );
      break;
    }
    case "blangkon": {
      const m = o.motif ?? "#f0d9a4", X = f * 0.16 * side; // the pleats lie over the middle of the brow
      patch(x, () => { x.moveTo(-0.5, -0.13); x.bezierCurveTo(-0.545, -0.38, -0.34, -0.55, 0, -0.55); x.bezierCurveTo(0.34, -0.55, 0.545, -0.38, 0.5, -0.13); x.quadraticCurveTo(0.3, -0.15, X, -0.31); x.quadraticCurveTo(-0.3, -0.15, -0.5, -0.13); x.closePath(); }, o.color, 0.028, () => {
        x.strokeStyle = m; x.fillStyle = m; x.lineWidth = 0.011; // kawung: rows of four petals
        for (let j = 0; j < 4; j++) for (let i = -5; i <= 5; i++) { const a = i * 0.105 + (j % 2) * 0.052, c = -0.19 - 0.1 * j; if (Math.abs(a - X) < 0.075) continue; for (let q = 0; q < 4; q++) { x.save(); x.translate(a, c); x.rotate(PI / 4 + (q * PI) / 2); x.beginPath(); x.ellipse(0.022, 0, 0.018, 0.009, 0, 0, 2 * PI); x.fill(); x.restore(); } }
        sheen(x, -0.35, -0.6, 0.45, -0.1, 0.2, 0.32);
        for (let i = -3; i <= 3; i++) { x.strokeStyle = "rgba(25,10,14,0.75)"; x.lineWidth = 0.011; x.beginPath(); x.moveTo(X + 0.012 * i, -0.3); x.quadraticCurveTo(X + 0.034 * i, -0.42, X + 0.022 * i, -0.56); x.stroke(); }
        x.strokeStyle = mixHex(o.color, "#fff2d0", 0.3); x.lineWidth = 0.02; x.beginPath(); x.moveTo(-0.5, -0.155); x.quadraticCurveTo(-0.3, -0.175, X, -0.335); x.quadraticCurveTo(0.3, -0.175, 0.5, -0.155); x.stroke();
      });
      break;
    }
    case "kuluk": {
      const g = o.trim ?? "#f0bf45", X = f * 0.14 * side;
      patch(x, () => { x.moveTo(-0.43, -0.2); x.lineTo(-0.335, -0.86); x.bezierCurveTo(-0.32, -0.93, 0.32, -0.93, 0.335, -0.86); x.lineTo(0.43, -0.2); x.quadraticCurveTo(0, -0.33, -0.43, -0.2); x.closePath(); }, o.color, 0.03, () => {
        x.strokeStyle = g; x.lineWidth = 0.02; for (let i = -5; i <= 5; i++) { const u = i / 5.4; x.beginPath(); x.moveTo(0.43 * u, -0.27 + 0.06 * u * u); x.lineTo(0.335 * u, -0.93); x.stroke(); }
        sheen(x, -0.4, -0.9, 0.42, -0.2, 0.2, 0.34);
        x.lineWidth = 0.055; x.beginPath(); x.moveTo(-0.45, -0.235); x.quadraticCurveTo(0, -0.365, 0.45, -0.235); x.stroke(); x.lineWidth = 0.05; x.beginPath(); x.moveTo(-0.36, -0.845); x.quadraticCurveTo(0, -0.915, 0.36, -0.845); x.stroke();
      });
      patch(x, () => { x.ellipse(0, -0.878, 0.322, 0.05, 0, 0, 2 * PI); }, mixHex(o.color, g, 0.35), 0.018);
      patch(x, () => { x.moveTo(X - 0.1, -0.36); x.quadraticCurveTo(X - 0.1, -0.52, X, -0.66); x.quadraticCurveTo(X + 0.1, -0.52, X + 0.1, -0.36); x.quadraticCurveTo(X, -0.3, X - 0.1, -0.36); x.closePath(); }, g, 0.016);
      patch(x, () => disc(x, X, -0.43, 0.045), o.jewel ?? "#d8263c", 0.012, () => { x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); disc(x, X - 0.014, -0.446, 0.013); x.fill(); });
      break;
    }
    case "caping": {
      const c = o.color ?? "#e2bd74", d = "rgba(110,64,22,0.5)";
      patch(x, () => { x.moveTo(-0.78, -0.2); x.quadraticCurveTo(-0.4, -0.52, -0.045, -0.86); x.quadraticCurveTo(0, -0.9, 0.045, -0.86); x.quadraticCurveTo(0.4, -0.52, 0.78, -0.2); x.bezierCurveTo(0.6, -0.1, -0.6, -0.1, -0.78, -0.2); x.closePath(); }, c, 0.03, () => {
        x.strokeStyle = d; x.lineWidth = 0.011; for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(0, -0.88); x.quadraticCurveTo(0.04 * i, -0.5, 0.115 * i, -0.08); x.stroke(); }
        for (let j = 1; j < 6; j++) { const k = j / 6; x.beginPath(); x.moveTo(-0.78 * k, -0.88 + 0.68 * k); x.quadraticCurveTo(0, -0.88 + 0.8 * k, 0.78 * k, -0.88 + 0.68 * k); x.stroke(); }
        sheen(x, -0.6, -0.8, 0.7, -0.1, 0.22, 0.34);
      });
      break;
    }
    case "bun": {
      patch(x, () => { x.moveTo(-0.5, -0.02); x.bezierCurveTo(-0.57, -0.36, -0.33, -0.55, 0, -0.55); x.bezierCurveTo(0.33, -0.55, 0.57, -0.36, 0.5, -0.02); x.bezierCurveTo(0.4, -0.24, 0.22, -0.3, f * 0.1 * side, -0.335); x.bezierCurveTo(-0.22, -0.3, -0.4, -0.24, -0.5, -0.02); x.closePath(); }, o.color, 0.028, () => { sheen(x, -0.35, -0.6, 0.45, -0.05, 0.2, 0.3); glint(x, 0, -0.1, 0.42, 0.39, PI * 1.15, PI * 1.42, 0.02, "rgba(255,255,255,0.3)"); });
      break;
    }
    case "visor": {
      patch(
        x,
        () => {
          x.moveTo(-0.5, -0.12);
          x.quadraticCurveTo(0, -0.24, 0.5, -0.12);
          x.lineTo(0.485, -0.2);
          x.quadraticCurveTo(0, -0.33, -0.485, -0.2);
          x.closePath();
        },
        mixHex(o.color, "#0b1c14", 0.35),
        0.02,
      );
      patch(
        x,
        () => {
          const u = f * 0.12 * side;
          x.moveTo(u - 0.45, -0.19);
          x.quadraticCurveTo(u, -0.31, u + 0.45, -0.19);
          x.quadraticCurveTo(u + 0.6, -0.1, u + 0.42, -0.1);
          x.quadraticCurveTo(u, -0.2, u - 0.42, -0.1);
          x.quadraticCurveTo(u - 0.6, -0.1, u - 0.45, -0.19);
          x.closePath();
        },
        o.color,
        0.022,
        () => {
          sheen(x, -0.4, -0.3, 0.45, -0.05, 0.35, 0.25);
          glint(x, 0, 0.1, 0.4, 0.3, PI * 1.25, PI * 1.5, 0.016, "rgba(255,255,255,0.6)");
        },
      );
      break;
    }
    case "hair": {
      const c = o.color;
      if (o.style === "bald") {
        x.save();
        x.beginPath();
        headPath(x, FACE, -0.008);
        x.clip();
        patch(
          x,
          () =>
            poly(x, [
              [b * 0.52, -0.3],
              [b * 0.3, -0.36],
              [b * 0.34, -0.2],
              [b * 0.4, -0.02],
              [b * 0.52, 0.05],
            ]),
          c,
          0.009,
        );
        x.restore();
        break;
      }
      if (o.style === "wig") {
        // parted in the middle, combed up into the two humps, a row of small curls down each cheek
        const m = 0.12 * s;
        patch(
          x,
          () => {
            x.moveTo(-0.51, 0.02);
            x.bezierCurveTo(-0.58, -0.34, -0.4, -0.66, -0.17, -0.66);
            x.quadraticCurveTo(-0.04, -0.66, m * 0.5, -0.55);
            x.quadraticCurveTo(0.04, -0.66, 0.17, -0.66);
            x.bezierCurveTo(0.4, -0.66, 0.58, -0.34, 0.51, 0.02);
            x.quadraticCurveTo(0.42 + 0.5 * m, -0.2, m, -0.32);
            x.quadraticCurveTo(-0.42 + 0.5 * m, -0.2, -0.51, 0.02);
            x.closePath();
          },
          c,
          0.024,
          () => {
            sheen(x, -0.4, -0.7, 0.5, 0, 0.16, 0.3);
            for (const q of [-1, 1]) glint(x, q * 0.19, -0.36, 0.2, 0.22, PI * 1.15, PI * 1.7, 0.03, "rgba(255,240,220,0.4)");
          },
        );
        for (const q of [-1, 1] as const) curls(x, ([[0.47, -0.03, 0.09], [0.485, 0.13, 0.095], [0.46, 0.3, 0.095]] as const).map(([a, y, r]) => [q * a + 0.05 * s, y, r]), c, 0.018);
        break;
      }
      if (o.style === "roll") {
        const m = 0.1 * s;
        patch(
          x,
          () => {
            x.moveTo(-0.5, 0.0);
            x.bezierCurveTo(-0.57, -0.4, -0.36, -0.64, 0, -0.64);
            x.bezierCurveTo(0.36, -0.64, 0.57, -0.4, 0.5, 0.0);
            x.quadraticCurveTo(0.4 + 0.4 * m, -0.24, 0.2 + m, -0.29);
            x.quadraticCurveTo(m, -0.33, -0.2 + m, -0.29);
            x.quadraticCurveTo(-0.4 + 0.4 * m, -0.24, -0.5, 0.0);
            x.closePath();
          },
          c,
          0.024,
          () => {
            sheen(x, -0.4, -0.7, 0.5, 0, 0.16, 0.3);
            x.strokeStyle = mixHex(c, "#1a0c10", 0.3);
            x.lineWidth = 0.013;
            for (const q of [-0.3, -0.1, 0.12, 0.32]) { x.beginPath(); x.moveTo(q * 0.62 + m, -0.33); x.quadraticCurveTo(q * 0.9, -0.48, q * 0.8, -0.6); x.stroke(); }
          },
        );
        for (const q of [-1, 1]) for (const [y, w] of [[-0.09, 0.15], [0.05, 0.13]] as const) {
          const X = q * 0.5 + 0.05 * s;
          patch(x, () => x.roundRect(X - w, y - 0.072, 2 * w, 0.144, 0.072), c, 0.02);
          x.strokeStyle = mixHex(c, "#1a0c10", 0.42); x.lineWidth = 0.013; x.beginPath(); x.arc(X + q * (w - 0.07), y, 0.036, 0, 7); x.stroke();
        }
        break;
      }
      if (o.style in HAIR) { drawHair(x, o.style as HairName, c, s, mv, "front"); break; }
      if (o.style === "side") {
        x.save();
        x.beginPath();
        headPath(x, FACE, -0.008);
        x.clip();
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(b * 0.6, -0.6);
        x.lineTo(b * 0.6, 0.03);
        x.quadraticCurveTo(b * 0.36, 0.06, b * 0.27, -0.12);
        x.quadraticCurveTo(b * 0.02, -0.18, f * 0.5, -0.28);
        x.lineTo(f * 0.5, -0.6);
        x.fill();
        if (STYLE.toy) { x.save(); x.clip(); locks(x, c, 5, [f * 0.3, -0.5], [0.5, 0.5]); x.restore(); }
        x.strokeStyle = LINE;
        x.lineWidth = 0.014;
        x.stroke();
        x.restore();
        break;
      }
      if (o.style === "tuft")
        patch(
          x,
          () => {
            x.moveTo(b * 0.02, -0.46);
            x.bezierCurveTo(b * -0.05, -0.6, b * 0.03, -0.72, b * 0.12, -0.78);
            x.bezierCurveTo(b * 0.2, -0.66, b * 0.2, -0.54, b * 0.15, -0.44);
            x.closePath();
          },
          c,
          0.026,
          () => sheen(x, -0.1, -0.8, 0.2, -0.4, 0.3, 0.25),
        );
      const low = o.style === "bob" ? 0.02 : -0.08;
      patch(
        x,
        () => {
          x.moveTo(-0.49, low);
          x.bezierCurveTo(-0.53, -0.34, -0.32, -0.51, 0, -0.512);
          x.bezierCurveTo(0.32, -0.51, 0.53, -0.34, 0.49, low + 0.02);
          if (o.style === "tuft") {
            const n = 9;
            for (let i = 0; i < n; i++) {
              const u0 = 0.49 - (0.98 * i) / n,
                u1 = 0.49 - (0.98 * (i + 1)) / n,
                um = (u0 + u1) / 2,
                y = (u: number) => -0.17 - 0.1 * (1 - (u / 0.49) ** 2) + 0.09 * Math.abs(u);
              x.quadraticCurveTo(um, y(um) + 0.055, u1, i === n - 1 ? low : y(u1));
            }
          } else {
            x.quadraticCurveTo(0.4 * 1, -0.14, 0.31 - 0.1 * f, -0.2);
            x.quadraticCurveTo(0.12, -0.235, -0.05 - 0.1 * f, -0.2);
            x.quadraticCurveTo(-0.3, -0.16, -0.49, low);
          }
          x.closePath();
        },
        c,
        0.024,
        () => {
          sheen(x, -0.35, -0.6, 0.45, 0, 0.14, 0.3);
          if (STYLE.toy) locks(x, c, o.style.length, [0.08, -0.5], [0.5, 0.44]);
          else glint(x, 0, 0, 0.42, 0.44, PI * 1.56, PI * 1.85, 0.03, "rgba(255,225,190,0.4)");
        },
      );
      break;
    }
    case "lamp": {
      const u = f * 0.2 * side;
      patch(
        x,
        () => {
          x.moveTo(-0.51, -0.13);
          x.quadraticCurveTo(0, -0.28, 0.51, -0.13);
          x.lineTo(0.505, -0.2);
          x.quadraticCurveTo(0, -0.355, -0.505, -0.2);
          x.closePath();
        },
        "#f3efe8",
        0.018,
        () => sheen(x, -0.4, -0.3, 0.5, -0.1, 0, 0.25),
      );
      patch(
        x,
        () => x.roundRect(u - 0.055, -0.33, 0.11, 0.13, 0.03),
        "#8f939c",
        0.018,
        () => sheen(x, u - 0.06, -0.33, u + 0.06, -0.2, 0.4, 0.3),
      );
      x.fillStyle = "#fff6cf";
      x.beginPath();
      disc(x, u, -0.262, 0.032);
      x.fill();
      break;
    }
  }
  x.restore();
};
/** hats that come down to the brows: the face sits a little lower under them */
export const hatDrop = (hats: Hat[]) =>
  hats.some((h) => ["bandana", "knit", "cop", "turban", "kepi", "visor", "flatcap", "blangkon", "kuluk", "caping"].includes(h.t) || (h.t === "hair" && ["tuft", "bowl", "mullet", "dreads", "messy", "spiky", "quiff"].includes(h.style)))
    ? 0.045
    : 0;
