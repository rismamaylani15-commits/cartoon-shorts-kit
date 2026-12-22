// Tetes kaca · THE CAST: our own people, as data. The crown is a real thing on the king's head (sets.ts: crown).
import type { DrawnStyle } from "../../kit/drawn/build";

export const MAKER: DrawnStyle = {
  hats: [{ t: "flatcap", color: "#2f8a96" }],
  body: { shape: "slim", base: "#f0e2c2", layers: [{ t: "overalls", color: "#96562e" }] },
};
export const KING: DrawnStyle = {
  hats: [{ t: "hair", style: "side", color: "#efe9e4" }],
  wear: { beard: "#f6f1ec", mustache: { kind: "walrus", color: "#f6f1ec" } },
  body: {
    shape: "barrel",
    base: "#c8283c",
    layers: [
      { t: "open", color: "#fbf1e2", top: 0.34, s: 0.6 },
      { t: "band", color: "#fbf6ee", s0: -0.1, s1: 0.1 },
      { t: "belt", color: "#7d1626", buckle: "#f2c23c", s: 0.3 },
      { t: "chain", color: "#f2c23c" },
    ],
  },
};
export const RIVAL: DrawnStyle = {
  hats: [
    {
      t: "brim",
      crown: [0.25, 0.36, 0.12],
      brim: [0.46, 0.05],
      color: "#3f3a86",
      band: "#f2c23c",
      bandH: 0.075,
      y: -0.3,
      tilt: 0.06,
      sideburn: "#2a1d22",
    },
  ],
  wear: { mustache: { kind: "handlebar" } },
  body: {
    shape: "bell",
    base: "#4a56b4",
    layers: [
      { t: "open", color: "#f7e7bf", top: 0.4, s: 0.62 },
      { t: "buttons", color: "#f2c23c", n: 3 },
      { t: "bow", color: "#f2b22c" },
      { t: "pocket", side: 1, tip: "#e5482e" },
    ],
  },
};
export const GUARD: DrawnStyle = {
  hats: [{ t: "brim", crown: [0.35, 0.27, 1], brim: [0.52, 0.06], color: "#8f99b0", band: "#5d6780", bandH: 0.05, y: -0.27, sideburn: "#6e3f1f" }],
  wear: { stubble: true },
  body: {
    shape: "bean",
    base: "#99a3b8",
    layers: [{ t: "band", color: "#d8a22c", s0: 0.2, s1: 0.86 }, { t: "seam" }, { t: "belt", color: "#4a2f28", buckle: "#e7ebf2", s: 0.2 }],
  },
};
/** the rival after the bang: the same man, floured with glass powder */
export const RIVAL_DUST: DrawnStyle = {
  hats: [
    {
      t: "brim",
      crown: [0.25, 0.36, 0.12],
      brim: [0.46, 0.05],
      color: "#dfe6ec",
      band: "#f3eede",
      bandH: 0.075,
      y: -0.3,
      tilt: -0.16,
      sideburn: "#cfd6dd",
    },
  ],
  wear: { mustache: { kind: "handlebar", color: "#dde4ea" } },
  body: {
    shape: "bell",
    base: "#d3dbe6",
    layers: [
      { t: "open", color: "#f6f4ee", top: 0.4, s: 0.62 },
      { t: "buttons", color: "#e9e2cc", n: 3 },
      { t: "bow", color: "#efe6cf" },
    ],
  },
};
