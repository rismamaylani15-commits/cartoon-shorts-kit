// KIT · TOON TEXTURES. The materials are painted with tsl-textures, TSL node graphs (tools/materials): flat base colour, a small change of tone per piece, soft
// brush streaks, brown hand-drawn lines of uneven width, and a normal map. They cover only ground, sand, walls, concrete, roads, stone and wood.
// Lettering, flags, sailcloth, wicker and checked cloth are drawn here, on a canvas.
// `size` = the metres one repeat covers.   const t = paint("deck");   toon({ map: t.map, repeat: rep(t, 4, 2) })
import * as THREE from "three";
import { rgb, setCoat, type Coat } from "./look";

/** size = metres one repeat covers. level: courses that always lie flat (bricks, cut stone), however long the wall is. row: height of one board (m). coat: near-white, takes the colour of the thing (look.ts) */
export type Tex = { map: THREE.Texture; size: [number, number]; level?: boolean; row?: number; coat?: boolean };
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
/** the cloth and the wicker, drawn by hand; paint() and the Sculta models know them by name like the paints of public/mat */
const HAND: Record<string, () => Tex> = {
  sail: () =>
    paintTex("sail", 1024, 1024, [1, 1], (x, r) => {
      x.fillStyle = "#e6d8c4";
      x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 9; i++) {
        x.fillStyle = `rgba(${i % 2 ? "255,248,232" : "150,120,96"},${0.05 + 0.08 * r()})`; // each strip of canvas its own tone
        x.fillRect((i * 1024) / 9, 0, 1024 / 9, 1024);
        x.fillStyle = "rgba(110,95,85,0.6)";
        x.fillRect((i * 1024) / 9 - 1.5, 0, 3, 1024);
      }
      x.fillStyle = "rgba(95,80,72,0.8)"; // the reef points
      for (let i = 0; i < 16; i++)
        for (const [y, h] of [
          [84, 104],
          [220, 32],
        ])
          x.fillRect(i * 64 + 14, y, 17, h);
    }),
  wicker: () => ({
    ...paintTex("wicker", 768, 768, [0.36, 0.36], (x, r) => {
      x.fillStyle = "#5f3517";
      x.fillRect(0, 0, 768, 768);
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 12; j++) {
          const flat = (i + j) % 2 > 0,
            g = x.createLinearGradient(0, 0, flat ? 0 : 64, flat ? 64 : 0);
          [
            [0, "#8a5226"],
            [0.35, "#c98a4c"],
            [1, "#94592a"],
          ].forEach(([k, c]) => g.addColorStop(k as number, c as string));
          x.setTransform(1, 0, 0, 1, i * 64, j * 64);
          x.fillStyle = g;
          x.fillRect(flat ? 0 : 4, flat ? 4 : 0, flat ? 64 : 56, flat ? 56 : 64);
          x.fillStyle = "rgba(95,53,23,0.35)";
          for (let k = 0; k < 3; k++) flat ? x.fillRect(64 * r() * 0.4, 10 + 44 * r(), 38, 2) : x.fillRect(10 + 44 * r(), 64 * r() * 0.4, 2, 38);
        }
    }),
    level: true,
  }),
  gingham: () => ({
    ...paintTex("gingham", 256, 256, [0.12, 0.12], (x) => {
      x.fillStyle = "#f6efe6";
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = "rgba(214,40,46,0.6)";
      for (const a of [64, 192]) (x.fillRect(a, 0, 64, 256), x.fillRect(0, a, 256, 64));
    }),
    level: true,
  }),
};
/** the painted materials of public/mat (tsl-textures, tools/materials): boards, brick, stone, sand, bark … paint("deck") */
const paints = new Map<string, Tex>();
export const paint = (name: string): Tex => {
  const t = paints.get(name);
  if (!t) throw new Error(paints.size ? `no material "${name}" in public/mat, it has: ${[...paints.keys()].join(", ")}` : "loadPaints() has not run");
  return t;
};
/** a paint with its own colours (not a coat) */
export const hasPaint = (name: string) => paints.has(name) && !paints.get(name)!.coat;
let loading: Promise<void> | undefined;
/** loads them all, each with its normal map in map.userData.nor; toonFilm does it in init. Once, however many ask at the same time: towns and vehicles wait for it, or they would stay unpainted when they happen to load first */
export const loadPaints = (url: (p: string) => string) => (loading ??= readPaints(url));
const readPaints = async (url: (p: string) => string) => {
  const res = await fetch(url("mat/index.json"));
  if (!res.ok) throw new Error("public/mat is missing: npm run materials");
  const index = (await res.json()) as Record<string, { size: [number, number]; level: boolean; row?: number; coat?: boolean }>,
    ld = new THREE.TextureLoader(),
    get = async (n: string) => {
      const t = await ld.loadAsync(url(`mat/${n}.webp`));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 16;
      return t;
    };
  const all = await Promise.all(
    Object.entries(index).map(async ([n, i]): Promise<[string, Tex]> => {
      const [map, nor] = await Promise.all([get(n), get(n + "_n")]);
      map.userData = { nor, size: i.size };
      return [n, { map, ...i }];
    }),
  );
  all.forEach(([n, t]) => {
    paints.set(n, t);
    if (index[n].row) t.map.userData.board = new THREE.Vector3(...t.size, index[n].row);
    if (t.coat) setCoat(n as Coat, t.map, t.size, n === "wood" ? 0.16 : 0);
  });
  for (const n in HAND) paints.set(n, HAND[n]());
};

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
