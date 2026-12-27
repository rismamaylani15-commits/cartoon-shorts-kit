// KIT · DRAWN · BODY. The bean of the reference: a glossy painted torso swept along the spine, so stripes, belts and buttons bend with it.
// Clothes are data: a base colour and layers in body space, u = −1 left edge … +1 right edge, s = D above the shirt hem (0 … 0.92 chin).
import type { Pose3 } from "../character/skeleton";
import { STYLE, mixHex } from "../toon/look";
import { LINE, disc, patch, pen, type Ctx, type P2 } from "./pen";

export type Shape = "bean" | "slim" | "bell" | "barrel" | "round";
/** half widths: low = the widest, at the height belly; top = under the head, 0.1 D over the chin. Measured: a barrel 0.67 D wide with round shoulders
 *  that draw in to 0.5 D where the head sits on them, and a flat hem with round corners. */
export const SHAPES: Record<Shape, { low: number; top: number; belly: number }> = {
  bean: { low: 0.335, top: 0.175, belly: 0.4 },
  slim: { low: 0.28, top: 0.15, belly: 0.4 },
  bell: { low: 0.41, top: 0.17, belly: 0.22 },
  barrel: { low: 0.44, top: 0.2, belly: 0.36 },
  round: { low: 0.455, top: 0.2, belly: 0.33 },
};
export type Layer =
  | { t: "stripes"; color: string; period?: number; duty?: number }
  | { t: "check"; color: string }
  | { t: "dots"; color: string }
  | { t: "band"; color: string; s0: number; s1: number } // sash, belt line, a sailor's broad stripe, trousers (s0 < 0)
  | { t: "belt"; color: string; buckle?: string; s?: number }
  | { t: "open"; color: string; top?: number; s?: number } // an open coat: the shirt shows in a wedge
  | { t: "scarf"; color: string; collar?: string }
  | { t: "tie"; color: string; collar?: string }
  | { t: "bow"; color: string; dots?: string }
  | { t: "collar"; color: string; tee?: string } // tee: the undershirt in the open collar
  | { t: "buttons"; color: string; n?: number; u?: number }
  | { t: "seam" }
  /** a hooded sweater: two cords with round tips, a big pocket with stitches, a ribbed hem */ | { t: "hoodie"; cord?: string }
  | { t: "pocket"; side: 1 | -1; s?: number; tip?: string }
  | { t: "suspenders"; color: string }
  | { t: "overalls"; color: string }
  | { t: "badge"; side?: 1 | -1 }
  | { t: "chain"; color?: string }
  /** a wrapped batik cloth from s0 to s1: diagonal knives (parang) or rows of four petals (kawung) */ | { t: "batik"; base: string; color: string; motif?: "parang" | "kawung"; s0?: number; s1?: number }
  /** lurik: narrow upright stripes of a woven jacket */ | { t: "lurik"; color: string; n?: number; s0?: number };

export interface BodyPlan {
  shape: Shape;
  base: string;
  layers: Layer[];
}
/** the spine on the card: point and direction (up) at s, in D */
export type Spine = (s: number) => { p: P2; n: P2 };

export const widthAt = (o: (typeof SHAPES)[Shape], s: number) => {
  const r = 0.28,
    e = Math.min(1, Math.max(0, s - o.belly) / (1.02 - o.belly)),
    k = s < o.belly ? 1 - 0.06 * ((o.belly - s) / o.belly) ** 2 : 1 - (1 - o.top / o.low) * (1 - Math.sqrt(1 - e * e));
  return o.low * k * (s < r ? Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (r - s) / r), 2.6))) : 1);
};

export const drawBody = (x: Ctx, plan: BodyPlan, spine: Spine, side: number, top: number, rim?: string, fat = 0, loot?: Pose3["loot"], /** what hangs lags behind (rad) */ sway = 0) => {
  const s0 = SHAPES[plan.shape],
    sh = { low: s0.low + 0.42 * fat, top: s0.top + 0.1 * fat, belly: s0.belly + 0.03 * fat }, // measured: 65 px wide empty, 135 px full
    N = 26;
  const q = (u: number, s: number): P2 => {
    const { p, n } = spine(s),
      w = widthAt(sh, Math.max(s, 0.27)) * u;
    return [p[0] + n[0] * w, p[1] + n[1] * w];
  }; // layers keep their width at the round hem: the outline cuts them
  /** the outline moved in by a on the left, b on the right and c at the hem */
  const outline = (a = 0, b = 0, c = 0) => {
    const L: P2[] = [],
      R: P2[] = [];
    for (let i = 0; i <= N; i++) {
      const e = i / N,
        s = c + (top - c) * e * e * (1.6 - 0.6 * e),
        { p, n } = spine(s),
        w = widthAt(sh, Math.max(0, s - c)),
        l = w * (1 - a / sh.low),
        r = w * (1 - b / sh.low);
      L.push([p[0] - n[0] * l, p[1] - n[1] * l]);
      R.push([p[0] + n[0] * r, p[1] + n[1] * r]);
    }
    [...L.reverse(), ...R].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    x.closePath();
  };
  const quad = (pts: [number, number][]) => {
    x.beginPath();
    pts.forEach(([u, s], i) => (i ? x.lineTo(...q(u, s)) : x.moveTo(...q(u, s))));
    x.closePath();
  };
  /** a strip across the body between two heights, or along it between two sides */
  const across = (s0: number, s1: number, u0 = -1.2, u1 = 1.2) => {
    const n = 6,
      p: [number, number][] = [];
    for (let i = 0; i <= n; i++) p.push([u0 + ((u1 - u0) * i) / n, s0]);
    for (let i = n; i >= 0; i--) p.push([u0 + ((u1 - u0) * i) / n, s1]);
    quad(p);
  };
  const along = (u0: number, u1: number, s0 = 0, s1 = top) => {
    const n = 12,
      p: [number, number][] = [];
    for (let i = 0; i <= n; i++) p.push([u0, s0 + ((s1 - s0) * i) / n]);
    for (let i = n; i >= 0; i--) p.push([u1, s0 + ((s1 - s0) * i) / n]);
    quad(p);
  };
  const line = (pts: [number, number][], w: number, c = LINE) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = "round";
    x.beginPath();
    pts.forEach(([u, s], i) => (i ? x.lineTo(...q(u, s)) : x.moveTo(...q(u, s))));
    x.stroke();
  };
  const mid = 0.62 * side; // the middle of the chest slides to where the body faces
  const inkL = 0.027,
    inkR = 0.05,
    inkB = 0.045;

  x.save();
  x.lineJoin = "round";
  x.fillStyle = LINE;
  x.beginPath();
  outline();
  x.fill();
  x.save();
  x.beginPath();
  outline(inkL, inkR, inkB);
  x.clip();
  x.fillStyle = plan.base;
  x.fillRect(-3, -3, 6, 6);
  for (const l of plan.layers)
    switch (l.t) {
      case "stripes": {
        const p = l.period ?? 0.258,
          d = l.duty ?? 0.5;
        x.fillStyle = l.color;
        for (let s = -p * 0.27; s < top + p; s += p) {
          across(s, s + p * d);
          x.fill();
        }
        break;
      }
      case "check":
        for (let s = 0; s < top; s += 0.062)
          line(
            [
              [-1, s],
              [-0.3, s],
              [0.3, s],
              [1, s],
            ],
            0.007,
            l.color,
          );
        for (let u = -1; u <= 1; u += 0.17)
          line(
            [
              [u, 0],
              [u, 0.3],
              [u, 0.6],
              [u, top],
            ],
            0.007,
            l.color,
          );
        break;
      case "dots":
        x.fillStyle = l.color;
        for (let j = 0; j < 9; j++)
          for (let i = -4; i <= 4; i++) {
            const u = (i + (j % 2) * 0.5) * 0.24,
              s = 0.05 + j * 0.105;
            if (Math.abs(u) < 0.98) {
              x.beginPath();
              disc(x, ...q(u, s), 0.022);
              x.fill();
            }
          }
        break;
      case "band":
        x.fillStyle = l.color;
        across(l.s0, l.s1);
        x.fill();
        break;
      case "batik": {
        const a = l.s0 ?? -0.1, b = l.s1 ?? 0.24, up = b - a;
        x.save(); across(a, b); x.clip(); x.fillStyle = l.base; x.fillRect(-3, -3, 6, 6);
        if (l.motif === "kawung") { x.fillStyle = l.color; for (let j = 0; j * 0.085 < up; j++) for (let i = -6; i <= 6; i++) { const c = q(i * 0.2 + (j % 2) * 0.1, a + 0.045 + j * 0.085); for (let k = 0; k < 4; k++) { x.save(); x.translate(...c); x.rotate(Math.PI / 4 + (k * Math.PI) / 2); x.beginPath(); x.ellipse(0.022, 0, 0.019, 0.01, 0, 0, 2 * Math.PI); x.fill(); x.restore(); } } }
        else for (let i = -9; i <= 9; i++) { line([[i * 0.24 - 0.3, a], [i * 0.24, a + up / 2], [i * 0.24 + 0.3, b]], 0.034, l.color); for (let j = 0; j < 5; j++) { const c = q(i * 0.24 - 0.18 + 0.12 * j, a + (up * (j + 0.5)) / 5); x.fillStyle = l.color; x.beginPath(); disc(x, c[0] + 0.024, c[1], 0.015); x.fill(); } }
        x.restore(); line([[-1, b], [0, b], [1, b]], 0.013);
        break;
      }
      case "lurik": { const n = l.n ?? 9; for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; line([[u, l.s0 ?? 0], [u, 0.35], [u, 0.7], [u, top]], i % 2 ? 0.012 : 0.026, l.color); } break; }
      case "belt": {
        const s = l.s ?? 0.2,
          h = 0.075;
        x.fillStyle = l.color;
        across(s, s + h);
        x.fill();
        line(
          [
            [-1, s],
            [0, s],
            [1, s],
          ],
          0.012,
        );
        line(
          [
            [-1, s + h],
            [0, s + h],
            [1, s + h],
          ],
          0.012,
        );
        if (l.buckle) {
          const a = q(mid, s + h / 2);
          patch(x, () => x.roundRect(a[0] - 0.062, a[1] - 0.05, 0.124, 0.1, 0.014), l.buckle, 0.012);
          x.strokeStyle = "rgba(90,50,10,0.6)";
          x.lineWidth = 0.01;
          x.strokeRect(a[0] - 0.03, a[1] - 0.024, 0.06, 0.048);
        }
        break;
      }
      case "open": {
        const s0 = l.s ?? 0.4,
          w = l.top ?? 0.36;
        x.fillStyle = l.color;
        quad([
          [mid - w, top],
          [mid - 0.13, s0],
          [mid + 0.13, s0],
          [mid + w, top],
        ]);
        x.fill();
        x.fillStyle = "rgba(70,20,40,0.14)";
        quad([
          [mid + w * 0.45, top],
          [mid + 0.06, s0],
          [mid + 0.13, s0],
          [mid + w, top],
        ]);
        x.fill();
        break;
      }
      case "scarf": {
        if (l.collar) {
          const c = l.collar;
          for (const d of [-1, 1])
            patch(
              x,
              () => {
                const a = q(mid * 0.7 + d * 0.06, 0.9),
                  b = q(mid * 0.7 + d * 0.62, 0.93),
                  e = q(mid * 0.7 + d * 0.5, 0.77),
                  g = q(mid * 0.7 + d * 0.3, 0.8);
                x.moveTo(...a);
                x.lineTo(...b);
                x.lineTo(...e);
                x.lineTo(...g);
                x.closePath();
              },
              c,
              0.008,
            );
        }
        patch(
          x,
          () => {
            const a = q(mid - 0.24, 0.9),
              b = q(mid + 0.24, 0.9),
              e = q(mid + 0.13, 0.66),
              g = q(mid - 0.09, 0.67);
            x.moveTo(...a);
            x.lineTo(...b);
            x.lineTo(...e);
            x.lineTo(...g);
            x.closePath();
          },
          l.color,
          0.008,
        );
        break;
      }
      case "tie": {
        if (l.collar)
          for (const d of [-1, 1])
            patch(
              x,
              () => {
                const a = q(mid + d * 0.03, 0.8),
                  b = q(mid + d * 0.55, 0.92),
                  e = q(mid + d * 0.42, 0.72);
                x.moveTo(...a);
                x.lineTo(...b);
                x.lineTo(...e);
                x.closePath();
              },
              l.collar,
              0.009,
            );
        patch(
          x,
          () => {
            const pts = [
              q(mid - 0.09, 0.86),
              q(mid + 0.09, 0.86),
              q(mid + 0.06, 0.78),
              q(mid + 0.16, 0.38),
              q(mid, 0.31),
              q(mid - 0.16, 0.38),
              q(mid - 0.06, 0.78),
            ];
            pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
            x.closePath();
          },
          l.color,
          0.01,
        );
        break;
      }
      case "bow":
        break; // over the outline, below
      case "collar":
        if (l.tee) {
          x.fillStyle = l.tee;
          quad([
            [mid - 0.42, 0.98],
            [mid, 0.68],
            [mid + 0.42, 0.98],
          ]);
          x.fill();
        }
        for (const d of [-1, 1])
          patch(
            x,
            () => {
              const a = q(mid + d * 0.02, 0.76),
                b = q(mid + d * 0.6, 0.94),
                e = q(mid + d * 0.52, 0.72);
              x.moveTo(...a);
              x.lineTo(...b);
              x.lineTo(...e);
              x.closePath();
            },
            l.color,
            0.01,
          );
        break;
      case "buttons": {
        const n = l.n ?? 4;
        for (let i = 0; i < n; i++) {
          const a = q(mid + (l.u ?? 0), 0.72 - (i * 0.56) / n);
          patch(x, () => disc(x, ...a, 0.021), l.color, 0.008);
        }
        break;
      }
      case "seam":
        line(
          [
            [mid, 0],
            [mid, 0.3],
            [mid, 0.6],
            [mid, top],
          ],
          0.009,
          "rgba(43,20,28,0.7)",
        );
        break;
      case "pocket": {
        const s = l.s ?? 0.56,
          u = mid * 0.6 + l.side * 0.52;
        line(
          [
            [u - 0.2, s],
            [u + 0.2, s],
            [u + 0.18, s - 0.14],
            [u - 0.18, s - 0.14],
            [u - 0.2, s],
          ],
          0.01,
          "rgba(43,20,28,0.8)",
        );
        if (l.tip) {
          x.fillStyle = l.tip;
          quad([
            [u - 0.15, s],
            [u - 0.05, s + 0.06],
            [u + 0.04, s + 0.02],
            [u + 0.13, s + 0.055],
            [u + 0.15, s],
          ]);
          x.fill();
        }
        break;
      }
      case "suspenders":
        for (const d of [-0.5, 0.5]) {
          x.fillStyle = l.color;
          along(mid * 0.6 + d - 0.07, mid * 0.6 + d + 0.07);
          x.fill();
          line(
            [
              [mid * 0.6 + d - 0.07, 0],
              [mid * 0.6 + d - 0.07, 0.5],
              [mid * 0.6 + d - 0.07, top],
            ],
            0.008,
          );
          line(
            [
              [mid * 0.6 + d + 0.07, 0],
              [mid * 0.6 + d + 0.07, 0.5],
              [mid * 0.6 + d + 0.07, top],
            ],
            0.008,
          );
        }
        break;
      case "overalls": {
        const M = mid * 0.6,
          bib = [
            [-0.86, -0.1],
            [-0.8, 0.3],
            [-0.62, 0.62],
            [0.62, 0.62],
            [0.8, 0.3],
            [0.86, -0.1],
          ].map(([u, s]) => [M + u, s] as [number, number]);
        // the shirt's collar: two points under the chin
        for (const d of [-0.2, 0.2])
          line(
            [
              [M + d - 0.2, 0.84],
              [M + d, 0.7],
              [M + d + 0.2, 0.84],
            ],
            0.014,
          );
        for (const d of [-0.5, 0.5]) {
          x.fillStyle = l.color;
          along(M + d - 0.13, M + d + 0.13, 0.55, top);
          x.fill();
          for (const e of [-0.13, 0.13])
            line(
              [
                [M + d + e, 0.6],
                [M + d + e, 0.78],
                [M + d + e, top],
              ],
              0.013,
            );
        }
        x.fillStyle = l.color;
        quad(bib);
        x.fill();
        line(bib, 0.016);
        x.setLineDash([0.028, 0.022]);
        const white = "rgba(240,246,255,0.85)";
        line(
          [
            [M - 0.5, 0.585],
            [M, 0.585],
            [M + 0.5, 0.585],
          ],
          0.009,
          white,
        );
        line(
          [
            [M - 0.3, 0.5],
            [M + 0.3, 0.5],
            [M + 0.3, 0.3],
            [M - 0.3, 0.3],
            [M - 0.3, 0.5],
          ],
          0.01,
          white,
        );
        x.setLineDash([]);
        for (const d of [-0.5, 0.5]) {
          const a = q(M + d, 0.585);
          patch(x, () => disc(x, ...a, 0.036), "#f2b62e", 0.012);
        }
        break;
      }
      case "badge": {
        const a = q(mid * 0.6 + (l.side ?? 1) * 0.5, 0.66);
        patch(
          x,
          () => {
            for (let i = 0; i < 10; i++) {
              const r = i % 2 ? 0.022 : 0.048,
                an = -Math.PI / 2 + (i * Math.PI) / 5;
              i ? x.lineTo(a[0] + Math.cos(an) * r, a[1] + Math.sin(an) * r) : x.moveTo(a[0], a[1] - r);
            }
            x.closePath();
          },
          "#f0c23c",
          0.009,
        );
        break;
      }
      case "chain": {
        const c = l.color ?? "#e9b530";
        x.lineCap = "round";
        const A = q(mid - 0.75, 0.88),
          M = q(mid, 0.48),
          B = q(mid + 0.75, 0.88),
          C: P2 = [2 * M[0] - (A[0] + B[0]) / 2, 2 * M[1] - (A[1] + B[1]) / 2];
        for (const [w, k, dash] of [
          [0.052, LINE, []],
          [0.034, c, []],
          [0.012, "rgba(120,70,10,0.6)", [0.012, 0.03]],
        ] as [number, string, number[]][]) {
          x.setLineDash(dash);
          x.strokeStyle = k;
          x.lineWidth = w;
          x.beginPath();
          x.moveTo(...A);
          x.quadraticCurveTo(...C, ...B);
          x.stroke();
        }
        x.setLineDash([]);
        patch(
          x,
          () => disc(x, M[0], M[1] + 0.04, 0.062),
          c,
          0.013,
          () => {
            x.fillStyle = "rgba(120,70,10,0.55)";
            x.beginPath();
            disc(x, M[0], M[1] + 0.04, 0.03);
            x.fill();
          },
        );
        break;
      }
    }
  if (STYLE.toy) {
    // the tailor's work: a hem with ribs, stitches along the side seams, folds where the arm and the waist press
    const deep = mixHex(plan.base, "#1c0a12", 0.42), pale = mixHex(plan.base, "#ffe9cf", 0.5), hood = plan.layers.find((l) => l.t === "hoodie") as { cord?: string } | undefined,
      dash = (pts: [number, number][], c = pale) => { x.setLineDash([0.02, 0.018]); line(pts, 0.0085, c); x.setLineDash([]); };
    if (!plan.layers.some((l) => (l.t === "band" && l.s0 < 0.1) || l.t === "batik" || l.t === "overalls")) {
      if (hood) { x.fillStyle = mixHex(plan.base, "#1c0a12", 0.16); across(-0.1, 0.135); x.fill(); for (let i = -7; i <= 7; i++) line([[i * 0.135, 0.02], [i * 0.135, 0.125]], 0.007, deep); }
      line([[-1, 0.135], [0, 0.128], [1, 0.135]], hood ? 0.014 : 0.008, hood ? LINE : deep);
      if (!hood) dash([[-1, 0.155], [0, 0.148], [1, 0.155]]);
    }
    for (const [u, s, k] of [[-0.9, 0.52, 1], [-0.8, 0.36, 0.8], [0.62, 0.3, -0.9], [0.7, 0.6, -0.7]] as const) { const a = q(u, s), b = q(u + 0.2 * k, s - 0.1), c = q(u + 0.24 * k, s + 0.02); x.strokeStyle = x.fillStyle = deep; x.globalAlpha = 0.55; pen(x, a, c, b, 0.012, 0.25); x.globalAlpha = 1; }
    if (hood) {
      const u0 = mid, P: [number, number][] = [[u0 - 0.36, 0.47], [u0 + 0.36, 0.47], [u0 + 0.58, 0.31], [u0 + 0.58, 0.17], [u0 - 0.58, 0.17], [u0 - 0.58, 0.31]];
      x.fillStyle = mixHex(plan.base, "#1c0a12", 0.05); quad(P); x.fill(); x.strokeStyle = LINE; x.lineWidth = 0.013; x.lineJoin = "round"; x.stroke();
      dash([[u0 - 0.33, 0.45], [u0 - 0.53, 0.305], [u0 - 0.53, 0.18]]); dash([[u0 + 0.33, 0.45], [u0 + 0.53, 0.305], [u0 + 0.53, 0.18]]);
      for (const d of [-1, 1]) { const a = q(u0 + d * 0.2, 0.92), l = d > 0 ? 0.33 : 0.29, e: P2 = [a[0] + l * Math.sin(sway * 1.4), a[1] + l * Math.cos(sway * 1.4)], m: P2 = [a[0] + 0.5 * l * Math.sin(sway * 0.5), a[1] + 0.5 * l];
        for (const [w, c] of [[0.04, LINE], [0.02, hood.cord ?? "#f6f1ea"]] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...m, ...e); x.stroke(); }
        patch(x, () => disc(x, e[0], e[1], 0.02), "#dfe3ea", 0.012); }
    }
  }
  // painted gloss: a soft pale band on the left, a crisp thin light at the very edge, a dark band on the right and a faint bounce after it
  const wash = (u: number, a: number, c: string) => {
    x.fillStyle = c.replace("A", a.toFixed(3));
    along(u, 1.3);
    x.fill();
  };
  for (let i = 0; i < 16; i++) wash(0.02 + i * 0.032, 0.0165, "rgba(38,6,38,A)"); // darker and darker to the right (each strip covers the rest: no seams)
  for (let i = 0; i < 9; i++) {
    const e = 0.05 + i * 0.028;
    x.fillStyle = "rgba(255,236,228,0.032)";
    along(-0.62 - e, -0.62 + e, 0.05, top);
    x.fill();
  }
  {
    const g = x.createLinearGradient(...q(0, 0.34), ...q(0, 0));
    g.addColorStop(0, "rgba(38,6,38,0)");
    g.addColorStop(1, "rgba(38,6,38,0.2)");
    x.fillStyle = g;
    x.fillRect(-3, -3, 6, 6);
  }
  {
    const g = x.createLinearGradient(...q(0, 0.98), ...q(0, 0.72));
    g.addColorStop(0, "rgba(38,6,38,0.3)");
    g.addColorStop(1, "rgba(38,6,38,0)");
    x.fillStyle = g;
    x.fillRect(-3, -3, 6, 6);
  } // the head's shadow on the chest
  line(
    [
      [-0.84, 0.2],
      [-0.86, 0.35],
      [-0.85, 0.55],
      [-0.82, 0.74],
    ],
    0.016,
    "rgba(255,240,232,0.42)",
  );
  if (STYLE.toy) {
    // the light catches the edge of the cloth all along the ink
    x.strokeStyle = mixHex(plan.base, "#fff4e6", 0.55); x.globalAlpha = 0.5; x.lineWidth = 0.008; x.beginPath(); outline(inkL + 0.022, inkR + 0.02, inkB + 0.02); x.stroke(); x.globalAlpha = 1;
  }
  if (rim) {
    x.lineCap = "butt";
    x.strokeStyle = rim;
    x.lineWidth = 0.035;
    for (const [d, a, e] of [
      [-1, 0.06, 0.2],
      [1, 0.05, 0.3],
    ] as const) {
      x.beginPath();
      for (let i = 0; i <= 8; i++) {
        const s0 = a + ((e - a) * i) / 8,
          { p, n } = spine(s0 + inkB * 0.6),
          w = d * (widthAt(sh, s0) - (d < 0 ? inkL : inkR));
        i ? x.lineTo(p[0] + n[0] * w, p[1] + n[1] * w) : x.moveTo(p[0] + n[0] * w, p[1] + n[1] * w);
      }
      x.stroke();
    }
  } // a low sun: glowing strokes at the hem
  x.restore();
  // banknotes (or cloth, letters …) that did not fit: out of the collar, between the buttons, out of the pocket
  const OUT = [
    [mid + 0.42, 0.87, 0.55],
    [mid + 0.1, 0.6, -1.15],
    [mid * 0.6 + 0.62, 0.63, -0.35],
    [mid - 0.02, 0.47, 1.0],
    [mid - 0.5, 0.88, -0.5],
    [mid + 0.12, 0.34, -1.2],
  ];
  for (const [u, s, r] of OUT.slice(0, loot?.n ?? 0)) {
    x.save();
    x.translate(...q(u, s));
    x.rotate(r);
    patch(
      x,
      () => x.roundRect(-0.085, -0.045, 0.17, 0.09, 0.01),
      loot!.color,
      0.014,
      () => {
        x.strokeStyle = "rgba(255,255,240,0.65)";
        x.lineWidth = 0.009;
        x.strokeRect(-0.066, -0.028, 0.132, 0.056);
        x.fillStyle = "rgba(20,70,40,0.55)";
        x.beginPath();
        disc(x, 0, 0, 0.018);
        x.fill();
      },
    );
    x.restore();
  }
  for (const l of plan.layers)
    if (l.t === "bow") {
      const a = q(mid * 0.7, 0.83);
      x.save();
      x.translate(...a);
      for (const d of [-1, 1])
        patch(
          x,
          () => {
            x.moveTo(d * 0.03, -0.03);
            x.quadraticCurveTo(d * 0.12, -0.1, d * 0.2, -0.085);
            x.quadraticCurveTo(d * 0.225, 0, d * 0.2, 0.085);
            x.quadraticCurveTo(d * 0.12, 0.09, d * 0.03, 0.035);
            x.closePath();
          },
          l.color,
          0.018,
          () => {
            x.fillStyle = l.dots ?? "#ffffff";
            for (const [u, v] of [
              [0.07, 0],
              [0.12, -0.045],
              [0.12, 0.045],
              [0.17, 0],
              [0.185, -0.07],
              [0.185, 0.07],
            ]) {
              x.beginPath();
              disc(x, d * u, v, 0.017);
              x.fill();
            }
          },
        );
      patch(x, () => x.roundRect(-0.042, -0.05, 0.084, 0.1, 0.02), mixHex(l.color, "#7a0a14", 0.15), 0.018);
      x.restore();
    }
  x.restore();
};
