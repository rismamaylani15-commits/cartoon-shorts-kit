// KIT · TOON TEXTURES, painted in code on a canvas: flat base colour, a small change of tone per piece, soft brush streaks, and brown
// hand-drawn lines with an uneven width. No photo, no fine noise. `size` = the metres one repeat covers.
//   const t = planks({ base: "#d7a464" });   toon({ map: t.map, repeat: rep(t, 4, 2) })
import * as THREE from "three";
import { rgb } from "./look";

/** size = metres one repeat covers. level: courses that always lie flat (bricks, cut stone), however long the wall is */
export type Tex = { map: THREE.CanvasTexture; size: [number, number]; level?: boolean };
type Ctx = CanvasRenderingContext2D;
/** repeats of a texture over w × h metres */
export const rep = (t: Tex, w: number, h: number): [number, number] => [w / t.size[0], h / t.size[1]];
export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
};
/** a colour made lighter (+) or darker (−) and slightly warmer or cooler */
export const tone = (h: string, l: number, warm = 0) => {
  const v = rgb(h);
  const f = (n: number, w: number) => Math.round(255 * Math.min(1, Math.max(0, n * (1 + l) + w)));
  return `rgb(${f(v.x, 0.02 * warm)},${f(v.y, 0)},${f(v.z, -0.02 * warm)})`;
};

const cache = new Map<string, Tex>();
export const paintTex = (key: string, W: number, H: number, size: [number, number], fn: (x: Ctx, r: () => number) => void, seed = 7): Tex => {
  const had = cache.get(key);
  if (had) return had;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  x.lineCap = "round";
  x.lineJoin = "round";
  fn(x, rng(seed));
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 16;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  const t = { map, size };
  cache.set(key, t);
  return t;
};
/** a hand-drawn line: it wanders a little and its width breathes; it closes on itself at the ends so the texture repeats */
export const inkLine = (x: Ctx, r: () => number, x0: number, y0: number, x1: number, y1: number, w: number, wander = 1.5) => {
  const L = Math.hypot(x1 - x0, y1 - y0),
    n = Math.max(2, Math.round(L / 34)),
    nx = -(y1 - y0) / L,
    ny = (x1 - x0) / L;
  let px = x0,
    py = y0;
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      o = i === n ? 0 : (r() - 0.5) * 2 * wander,
      qx = x0 + (x1 - x0) * k + nx * o,
      qy = y0 + (y1 - y0) * k + ny * o;
    x.lineWidth = w * (0.72 + 0.5 * r());
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(qx, qy);
    x.stroke();
    px = qx;
    py = qy;
  }
};
/** long soft brush streaks along U, wrapped at both ends */
const streaks = (x: Ctx, r: () => number, W: number, y0: number, h: number, n: number, col: string, a: number, w = 3) => {
  x.save();
  x.beginPath();
  x.rect(0, y0, W, h);
  x.clip();
  x.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const y = y0 + h * r(),
      s = W * r(),
      L = W * (0.15 + 0.45 * r());
    x.globalAlpha = a * (0.4 + 0.6 * r());
    x.lineWidth = w * (0.4 + 1.2 * r());
    for (const k of [0, -W]) {
      x.beginPath();
      x.moveTo(s + k, y);
      x.quadraticCurveTo(s + k + L / 2, y + (r() - 0.5) * 5, s + k + L, y + (r() - 0.5) * 3);
      x.stroke();
    }
  }
  x.restore();
};

export interface PlankOpts {
  base: string;
  line?: string;
  plank?: number;
  len?: number;
  rows?: number;
  vary?: number;
  lineW?: number;
  nails?: boolean;
  joints?: boolean;
  streak?: number;
  seed?: number;
  px?: number;
}
/** planks running along U. plank = width of one (m), len = metres before a repeat */
export const planks = (o: PlankOpts): Tex => {
  const plank = o.plank ?? 0.2,
    rows = o.rows ?? 8,
    len = o.len ?? 3.2,
    line = o.line ?? "#6d4220",
    W = o.px ?? 2048,
    H = 1024,
    h = H / rows,
    lw = (o.lineW ?? 0.03) * h,
    vary = o.vary ?? 0.055;
  return paintTex(
    "planks" + JSON.stringify(o),
    W,
    H,
    [len, plank * rows],
    (x, r) => {
      const T = Array.from({ length: rows }, () => (r() - 0.5) * 2);
      for (let i = 0; i < rows; i++) {
        const y = i * h,
          cuts = [0, ...(o.joints === false ? [] : [W * ((i * 0.382 + 0.1 * r()) % 1)])].sort((a, b) => a - b);
        cuts.forEach((c0, j) => {
          const c1 = cuts[j + 1] ?? W;
          x.fillStyle = tone(o.base, vary * (T[i] + (j ? 0.5 * (r() - 0.5) : 0)), T[i]);
          x.fillRect(c0, y, c1 - c0 + 1, h + 1);
        });
        const g = x.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "rgba(255,226,170,0.16)");
        g.addColorStop(0.35, "rgba(255,226,170,0)");
        g.addColorStop(0.75, "rgba(80,30,10,0)");
        g.addColorStop(1, "rgba(80,30,10,0.13)");
        x.fillStyle = g;
        x.fillRect(0, y, W, h);
        const k = o.streak ?? 1;
        streaks(x, r, W, y, h, 16 * k, tone(o.base, -0.22), 0.2, h * 0.02);
        streaks(x, r, W, y, h, 9 * k, tone(o.base, 0.14, 1), 0.22, h * 0.045);
        x.strokeStyle = line;
        x.fillStyle = line;
        if (cuts.length > 1) {
          const c = cuts[1];
          inkLine(x, r, c, y, c, y + h, lw * 0.9, 1);
          if (o.nails !== false)
            for (const s of [-1, 1])
              for (const q of [0.3, 0.7]) {
                x.globalAlpha = 0.6;
                x.beginPath();
                x.arc(c + s * h * 0.17, y + h * q, h * 0.028, 0, 7);
                x.fill();
                x.globalAlpha = 1;
              }
        }
      }
      x.strokeStyle = line;
      for (let i = 0; i <= rows; i++) inkLine(x, rng(91 + (i % rows)), 0, i * h, W, i * h, lw, h * 0.012);
    },
    o.seed,
  );
};
export const deckTex = () => planks({ base: "#d6a263", line: "#70431f", plank: 0.19 });
export const hullRed = () => planks({ base: "#d4502a", line: "#8c3015", plank: 0.24, vary: 0.05, streak: 1.6, seed: 11, lineW: 0.024 });
export const hullDark = () => planks({ base: "#4a3029", line: "#2a1815", plank: 0.24, vary: 0.05, seed: 13, lineW: 0.024 });
export const cabinWall = () => planks({ base: "#de8a4c", line: "#6e3a1a", plank: 0.21, vary: 0.05, seed: 17 });
export const cabinFloor = () => planks({ base: "#d8995a", line: "#74431f", plank: 0.2, vary: 0.05, seed: 19 });
export const beamTex = () =>
  planks({ base: "#a5652f", line: "#5f3414", plank: 0.4, rows: 2, joints: false, streak: 2, vary: 0.03, seed: 23, lineW: 0.008 });
export const crateTex = () =>
  planks({ base: "#b87434", line: "#4c2811", plank: 0.2, rows: 4, joints: false, streak: 2, seed: 29, len: 1.2, px: 1024 });

/** barrel staves: U goes round the barrel (n staves), V from the bottom to the top */
export const staves = (n = 18): Tex =>
  paintTex(
    "staves" + n,
    2048,
    1024,
    [1, 1],
    (x, r) => {
      const w = 2048 / n;
      for (let i = 0; i < n; i++) {
        const t = (r() - 0.5) * 2;
        x.fillStyle = tone("#ad6b36", 0.085 * t, t);
        x.fillRect(i * w, 0, w + 1, 1024);
        const g = x.createLinearGradient(i * w, 0, (i + 1) * w, 0);
        g.addColorStop(0, "rgba(255,214,150,0.14)");
        g.addColorStop(0.5, "rgba(255,214,150,0)");
        g.addColorStop(1, "rgba(60,20,0,0.16)");
        x.fillStyle = g;
        x.fillRect(i * w, 0, w, 1024);
        for (let k = 0; k < 9; k++) {
          x.strokeStyle = tone("#bd7a3f", -0.3);
          x.globalAlpha = 0.24;
          x.lineWidth = 1.5 + 2.5 * r();
          const px = (i + 0.1 + 0.8 * r()) * w,
            y = 1024 * r(),
            L = 120 + 360 * r();
          x.beginPath();
          x.moveTo(px, y);
          x.quadraticCurveTo(px + 6 * (r() - 0.5), y + L / 2, px, y + L);
          x.stroke();
        }
        x.globalAlpha = 1;
      }
      x.strokeStyle = "#5e3216";
      for (let i = 0; i <= n; i++) inkLine(x, rng(5 + (i % n)), i * w, 0, i * w, 1024, 6, 1.6);
      const v = x.createLinearGradient(0, 0, 0, 1024);
      v.addColorStop(0, "rgba(40,10,0,0.5)");
      v.addColorStop(0.32, "rgba(40,10,0,0)");
      v.addColorStop(0.66, "rgba(40,10,0,0)");
      v.addColorStop(1, "rgba(40,10,0,0.5)");
      x.fillStyle = v;
      x.fillRect(0, 0, 2048, 1024);
    },
    3,
  );

const level = (t: Tex): Tex => {
  t.level = true;
  return t;
};
/** bricks with fat cream joints */
export const brickTex = (o: { base?: string; joint?: string } = {}): Tex =>
  level(
    paintTex(
      "brick" + (o.base ?? "") + (o.joint ?? ""),
      2048,
      2048,
      [2.2, 2.2],
      (x, r) => {
        x.fillStyle = o.joint ?? "#ffeccb";
        x.fillRect(0, 0, 2048, 2048);
        const rows = 14,
          cols = 6,
          h = 2048 / rows,
          w = 2048 / cols,
          m = 13;
        for (let j = 0; j < rows; j++)
          for (let i = -1; i < cols; i++) {
            const s = rng(j * 31 + ((i + cols) % cols) * 7 + 3),
              px = (i + (j % 2 ? 0.5 : 0)) * w,
              y = j * h,
              t = (s() - 0.5) * 2,
              q = () => (s() - 0.5) * 7;
            if (j % 2 === 0 && i < 0) continue;
            x.fillStyle = tone(o.base ?? "#ea652b", 0.09 * t, t);
            x.beginPath();
            x.moveTo(px + m + q(), y + m + q());
            x.lineTo(px + w - m + q(), y + m + q());
            x.lineTo(px + w - m + q(), y + h - m + q());
            x.lineTo(px + m + q(), y + h - m + q());
            x.closePath();
            x.fill();
            x.save();
            x.clip();
            x.fillStyle = "rgba(120,30,8,0.16)";
            x.fillRect(px, y + h * 0.78, w, h);
            x.fillStyle = "rgba(255,190,130,0.2)";
            x.fillRect(px, y, w, h * 0.2);
            for (let k = 0; k < 3; k++) {
              x.fillStyle = `rgba(110,30,10,${0.1 + 0.14 * s()})`;
              x.beginPath();
              x.ellipse(px + w * s(), y + h * s(), 10 + 34 * s(), 6 + 16 * s(), s() * 3, 0, 7);
              x.fill();
            }
            x.restore();
            x.strokeStyle = "rgba(120,46,20,0.55)";
            x.lineWidth = 3;
            x.stroke();
          }
      },
      5,
    ),
  );

/** courses of stone: flagstones (floor) or cut blocks (wall) */
export const stones = (o: {
  base: string;
  line: string;
  rows?: number;
  cols?: number;
  size?: [number, number];
  bevel?: number;
  speck?: number;
  seed?: number;
}): Tex =>
  level(
    paintTex(
      "stones" + JSON.stringify(o),
      2048,
      2048,
      o.size ?? [3.6, 3.6],
      (x, r) => {
        const rows = o.rows ?? 6,
          cols = o.cols ?? 4,
          h = 2048 / rows;
        x.fillStyle = o.line;
        x.fillRect(0, 0, 2048, 2048);
        const m = 9;
        for (let j = 0; j < rows; j++) {
          const off = (j * 0.43) % 1,
            w = 2048 / cols;
          for (let i = -1; i <= cols; i++) {
            const s = rng(1 + j * 53 + (((i % cols) + cols) % cols) * 11 + (o.seed ?? 0)),
              t = (s() - 0.5) * 2,
              px = (i + off) * w,
              y = j * h,
              q = () => (s() - 0.5) * 8,
              a = [px + m + q(), y + m + q(), px + w - m + q(), y + h - m + q()];
            const path = () => {
              x.beginPath();
              x.roundRect(a[0], a[1], a[2] - a[0], a[3] - a[1], 14);
            };
            x.fillStyle = tone(o.base, 0.06 * t, t);
            path();
            x.fill();
            x.save();
            path();
            x.clip();
            const b = o.bevel ?? 1;
            x.lineWidth = 16;
            x.strokeStyle = `rgba(255,250,235,${0.34 * b})`;
            x.beginPath();
            x.moveTo(a[0] + 9, a[3]);
            x.lineTo(a[0] + 9, a[1] + 9);
            x.lineTo(a[2], a[1] + 9);
            x.stroke();
            x.strokeStyle = `rgba(70,50,40,${0.2 * b})`;
            x.beginPath();
            x.moveTo(a[2] - 7, a[1]);
            x.lineTo(a[2] - 7, a[3] - 7);
            x.lineTo(a[0], a[3] - 7);
            x.stroke();
            for (let k = 0; k < 5; k++) {
              x.fillStyle = `rgba(90,70,50,${0.05 + 0.07 * s()})`;
              x.beginPath();
              x.ellipse(a[0] + (a[2] - a[0]) * s(), a[1] + (a[3] - a[1]) * s(), 10 + 36 * s(), 8 + 22 * s(), s() * 3, 0, 7);
              x.fill();
            }
            for (let k = 0; k < 26 * (o.speck ?? 1); k++) {
              x.fillStyle = `rgba(60,48,52,${0.2 + 0.3 * s()})`;
              x.beginPath();
              x.arc(a[0] + (a[2] - a[0]) * s(), a[1] + (a[3] - a[1]) * s(), 1.5 + 2 * s(), 0, 7);
              x.fill();
            }
            x.restore();
          }
        }
      },
      9,
    ),
  );
export const flagstones = () => stones({ base: "#d9c2a6", line: "#7a6a56", speck: 0.3 });
export const fortFloor = () => stones({ base: "#b3a8a8", line: "#6f6468", rows: 6, cols: 4, bevel: 0.5, seed: 4 });
export const fortWall = () => stones({ base: "#cabbb0", line: "#81756f", rows: 8, cols: 4, size: [3.2, 2.6], bevel: 0.7, seed: 8 });

/** lawn: mown bands and small dark dashes */
export const grassTex = (): Tex =>
  paintTex(
    "grass",
    1024,
    1024,
    [4, 4],
    (x, r) => {
      for (let i = 0; i < 4; i++) {
        x.fillStyle = i % 2 ? "#77bb3c" : "#6cb036";
        x.fillRect(0, i * 256, 1024, 256);
      }
      for (let i = 0; i < 420; i++) {
        x.strokeStyle = r() < 0.6 ? "rgba(58,122,30,0.55)" : "rgba(160,214,90,0.6)";
        x.lineWidth = 2 + 2.5 * r();
        const a = 1024 * r(),
          b = 1024 * r(),
          L = 8 + 26 * r();
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(a + L / 2, b - 5, a + L, b + 2);
        x.stroke();
      }
    },
    21,
  );
export const sandTex = (): Tex =>
  paintTex(
    "sand",
    1024,
    1024,
    [4, 4],
    (x, r) => {
      x.fillStyle = "#dfc188";
      x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 70; i++) {
        x.fillStyle = `rgba(150,105,55,${0.08 + 0.12 * r()})`;
        x.beginPath();
        x.ellipse(1024 * r(), 1024 * r(), 8 + 30 * r(), 6 + 14 * r(), r() * 3, 0, 7);
        x.fill();
      }
    },
    27,
  );

/** riveted iron plates with soft blotches and rust under the waterline side */
export const ironPlates = (): Tex =>
  paintTex(
    "plates",
    1024,
    2048,
    [1.5, 3],
    (x, r) => {
      const g = x.createLinearGradient(0, 0, 0, 2048);
      g.addColorStop(0, "#6b7280");
      g.addColorStop(1, "#4a505d");
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, 2048);
      for (let i = 0; i < 90; i++) {
        x.fillStyle = r() < 0.5 ? "rgba(150,160,175,0.09)" : "rgba(30,34,46,0.11)";
        x.beginPath();
        x.ellipse(1024 * r(), 2048 * r(), 16 + 40 * r(), 20 + 60 * r(), r() * 3, 0, 7);
        x.fill();
      }
      for (let i = 0; i < 14; i++) {
        x.strokeStyle = `rgba(170,80,50,${0.1 + 0.12 * r()})`;
        x.lineWidth = 12 + 16 * r();
        const a = 1024 * r(),
          b = 1250 + 500 * r();
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + 6 * (r() - 0.5), b + 90 + 160 * r());
        x.stroke();
      }
      x.strokeStyle = "#262a35";
      x.lineWidth = 10;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, 2048);
      x.moveTo(1024, 0);
      x.lineTo(1024, 2048);
      x.stroke();
      for (const cx of [38, 986])
        for (let y = 40; y < 2048; y += 86) {
          x.fillStyle = "#2a2e3a";
          x.beginPath();
          x.arc(cx + 2, y + 3, 11, 0, 7);
          x.fill();
          x.fillStyle = "#8d96a6";
          x.beginPath();
          x.arc(cx, y, 9, 0, 7);
          x.fill();
        }
    },
    33,
  );

/** sail cloth: cream, long seams, a few sewn patches and rows of reef points */
export const sailTex = (): Tex =>
  paintTex(
    "sail",
    1024,
    1024,
    [1, 1],
    (x, r) => {
      const g = x.createLinearGradient(0, 0, 1024, 0);
      g.addColorStop(0, "#efe3d0");
      g.addColorStop(0.55, "#e6d8c4");
      g.addColorStop(1, "#c9b39a");
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, 1024);
      x.strokeStyle = "rgba(110,95,85,0.42)";
      for (let i = 1; i < 9; i++) inkLine(x, r, i * 114, 0, i * 114 + 20 * (r() - 0.5), 1024, 2.4, 2);
      x.strokeStyle = "rgba(95,80,72,0.75)";
      for (const y of [170, 235])
        for (let i = 0; i < 16; i++) {
          x.lineWidth = 7;
          x.beginPath();
          x.moveTo(34 + i * 64, y);
          x.lineTo(34 + i * 64, y + 34);
          x.stroke();
        }
      for (let i = 0; i < 4; i++) {
        const a = 120 + 700 * r(),
          b = 380 + 480 * r();
        x.fillStyle = "rgba(196,170,140,0.7)";
        x.fillRect(a, b, 74, 74);
        x.setLineDash([9, 8]);
        x.strokeStyle = "rgba(90,70,60,0.7)";
        x.lineWidth = 3;
        x.strokeRect(a, b, 74, 74);
        x.setLineDash([]);
      }
    },
    41,
  );
export const sackTex = (): Tex =>
  paintTex("sack", 512, 512, [0.5, 0.5], (x) => {
    x.fillStyle = "#d3a94f";
    x.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        x.fillStyle = (i + j) % 2 ? "rgba(255,235,170,0.2)" : "rgba(120,80,20,0.18)";
        x.beginPath();
        x.arc(i * 16 + 8, j * 16 + 8, 6.5, 0, 7);
        x.fill();
      }
  });

/** a bed of coals: dark lumps with cracks of fire between them */
export const coalTex = (): Tex =>
  paintTex(
    "coal",
    1024,
    1024,
    [1.6, 1.6],
    (x, r) => {
      x.fillStyle = "#ff9a1c";
      x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = r() < 0.6 ? "rgba(255,226,96,0.75)" : "rgba(255,110,20,0.6)";
        x.beginPath();
        x.ellipse(1024 * r(), 1024 * r(), 30 + 70 * r(), 24 + 40 * r(), r() * 3, 0, 7);
        x.fill();
      }
      for (let i = 0; i < 150; i++) {
        const a = 1024 * r(),
          b = 1024 * r(),
          R = 20 + 42 * r(),
          n = 6,
          t = r() * 6,
          q = Array.from({ length: n }, () => 0.7 + 0.5 * r());
        for (const dx of [-1024, 0, 1024])
          for (const dy of [-1024, 0, 1024]) {
            if (a + dx < -80 || a + dx > 1104 || b + dy < -80 || b + dy > 1104) continue;
            x.beginPath();
            for (let k = 0; k < n; k++)
              x.lineTo(a + dx + Math.cos(t + (k * 6.283) / n) * R * q[k], b + dy + Math.sin(t + (k * 6.283) / n) * R * q[k] * 0.72);
            x.closePath();
            x.fillStyle = i % 3 ? "#7a3412" : "#96481a";
            x.fill();
            x.save();
            x.clip();
            x.fillStyle = "rgba(255,150,50,0.3)";
            x.fillRect(a + dx - R, b + dy - R, 2 * R, R * 0.62);
            x.restore();
            x.strokeStyle = "#3b1408";
            x.lineWidth = 5;
            x.stroke();
          }
      }
    },
    47,
  );

/** lettering for signs, crates and plates. face: "stencil" (Rye), "roman" (Cinzel). Call signFonts() inside delayRender first. */
export const signFonts = async (url: (p: string) => string) => {
  await Promise.all(
    [
      ["Rye", "fonts/Rye.ttf"],
      ["Cinzel", "fonts/Cinzel.ttf"],
    ].map(async ([n, p]) => {
      try {
        document.fonts.add(await new FontFace(n, `url(${url(p)})`, { weight: "100 900" }).load());
      } catch {
        console.warn(p, "missing (npm run fetch-assets)");
      }
    }),
  );
};
export const signTex = (
  text: string | string[],
  o: {
    w: number;
    h: number;
    back: string | null;
    ink: string;
    face?: "stencil" | "roman";
    bevel?: boolean;
    scale?: number[];
    border?: string;
    /** letters stretched sideways (1 = none) */ wide?: number;
    /** colour of a round nail at each end */ nails?: string;
  },
): Tex =>
  paintTex("sign" + JSON.stringify([text, o]), 1024, Math.round((1024 * o.h) / o.w), [o.w, o.h], (x) => {
    const W = 1024,
      H = Math.round((1024 * o.h) / o.w),
      L = Array.isArray(text) ? text : [text];
    if (o.back) {
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, tone(o.back, 0.12, 1));
      g.addColorStop(0.5, o.back);
      g.addColorStop(1, tone(o.back, -0.18));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    if (o.border) {
      x.strokeStyle = o.border;
      x.lineWidth = 14;
      x.strokeRect(16, 16, W - 32, H - 32);
    }
    if (o.nails)
      for (const nx of [W * 0.045, W * 0.955]) {
        const r = H * 0.075;
        x.fillStyle = tone(o.nails, -0.45);
        x.beginPath();
        x.arc(nx, H / 2, r * 1.3, 0, 7);
        x.fill();
        x.fillStyle = o.nails;
        x.beginPath();
        x.arc(nx - r * 0.12, H / 2 - r * 0.15, r, 0, 7);
        x.fill();
      }
    const wide = o.wide ?? 1,
      cx = W / 2 / wide;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.scale(wide, 1);
    L.forEach((s, i) => {
      const k = o.scale?.[i] ?? 1;
      let f = (H / L.length) * 0.72 * k;
      const set = () => {
        x.font = `${o.face === "roman" ? "800" : "400"} ${f}px ${o.face === "roman" ? "Cinzel" : "Rye"}, serif`;
      };
      set();
      const mw = x.measureText(s).width * wide;
      if (mw > W * 0.86) {
        f *= (W * 0.86) / mw;
        set();
      }
      const y = (H * (i + 0.5)) / L.length + f * 0.05;
      if (o.bevel) {
        x.fillStyle = "rgba(255,248,200,0.9)";
        x.fillText(s, cx + 4, y + 5);
        x.fillStyle = "rgba(80,40,0,0.75)";
        x.fillText(s, cx - 3, y - 4);
      }
      x.fillStyle = o.ink;
      x.fillText(s, cx, y);
    });
  });

export const usFlag = (): Tex =>
  paintTex("us", 1024, 640, [1, 1], (x) => {
    for (let i = 0; i < 13; i++) {
      x.fillStyle = i % 2 ? "#f4ead9" : "#d9402f";
      x.fillRect(0, (i * 640) / 13, 1024, 640 / 13 + 1);
    }
    x.fillStyle = "#2c4a9c";
    x.fillRect(0, 0, 430, (640 * 7) / 13);
    x.fillStyle = "#ffffff";
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 6; i++) {
        x.beginPath();
        x.arc(45 + i * 68, 32 + j * 56, 9, 0, 7);
        x.fill();
      }
  });
export const pirateFlag = (): Tex =>
  paintTex("jolly", 512, 360, [1, 1], (x) => {
    x.fillStyle = "#17151d";
    x.fillRect(0, 0, 512, 360);
    x.strokeStyle = x.fillStyle = "#f3efe6";
    x.lineWidth = 20;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(256 - s * 96, 226);
      x.lineTo(256 + s * 96, 296);
      x.stroke();
    }
    x.beginPath();
    x.arc(256, 142, 66, 0, 7);
    x.fill();
    x.fillRect(226, 180, 60, 46);
    x.fillStyle = "#17151d";
    for (const s of [-1, 1]) {
      x.beginPath();
      x.ellipse(256 + s * 26, 144, 17, 20, 0, 0, 7);
      x.fill();
    }
  });
