// KIT · DRAWN · CAST. The people of the references, as data. Copy one and change it: a hat, a base colour and two or three layers make a new person.
import { HATS } from "./hats";
import type { DrawnStyle } from "./build";

const pirate = (hat: string, a: string, b = "#f8f2e8"): DrawnStyle => ({
  hats: [{ t: "bandana", color: hat }],
  body: { shape: "bean", base: b, layers: [{ t: "stripes", color: a }] },
});
const uniform = (o: Partial<DrawnStyle["body"]> = {}): DrawnStyle["body"] => ({
  shape: "bean",
  base: "#9aa0ab",
  layers: [
    { t: "seam" },
    { t: "pocket", side: -1 },
    { t: "pocket", side: 1 },
    { t: "tie", color: "#26262f", collar: "#adb3bd" },
    { t: "band", color: "#2b2b35", s0: -0.1, s1: 0.16 },
    { t: "belt", color: "#1f1f28", buckle: "#c9ccd2", s: 0.14 },
    { t: "badge", side: 1 },
  ],
  ...o,
});

export const CAST = {
  // cannonballs
  redPirate: pirate("#e83c20", "#e54824"),
  bluePirate: pirate("#2c74cf", "#33499a"),
  purplePirate: { hats: [{ t: "bandana", color: "#6f45b6" }], body: { shape: "bean", base: "#e8980f", layers: [] } },
  navySailor: { hats: [HATS.sailor], body: { shape: "bean", base: "#2366d4", layers: [{ t: "scarf", color: "#e5381f", collar: "#f4f1f4" }] } },
  strawSailor: { hats: [HATS.straw], body: { shape: "bean", base: "#2f7ae0", layers: [{ t: "scarf", color: "#e5381f", collar: "#f4f1f4" }] } },
  gunner: {
    hats: [{ t: "knit", color: "#e04b1f", tail: "flop" }],
    wear: { mustache: { kind: "handlebar" } },
    body: { shape: "bean", base: "#f3eef2", layers: [{ t: "band", color: "#2f5fae", s0: 0.36, s1: 0.68 }] },
  },
  greenSailor: { hats: [{ t: "knit", color: "#1f7f5c", tail: "pom" }], body: { shape: "bean", base: "#e2a01c", layers: [] } },
  blueCap: { ...pirate("#000000", "#df3f26"), hats: [{ t: "knit", color: "#2a5cb8", tail: "pom" }] },
  captain: {
    hats: [{ t: "pirate" }],
    body: {
      shape: "bean",
      base: "#a3283f",
      layers: [
        { t: "open", color: "#fbefe4" },
        { t: "band", color: "#e7a720", s0: 0.21, s1: 0.33 },
      ],
    },
  },
  soldier: {
    hats: [{ t: "kepi", color: "#2b4aa0" }],
    wear: { mustache: { kind: "handlebar" } },
    body: {
      shape: "bean",
      base: "#2f4fb0",
      layers: [
        { t: "buttons", color: "#f0c23c", n: 4 },
        { t: "belt", color: "#1f1e2c", buckle: "#f0c23c" },
      ],
    },
  },
  // prison
  tunneler: {
    hats: [{ t: "hair", style: "tuft", color: "#6e3f1f" }],
    body: { shape: "round", base: "#f08a24", layers: [{ t: "seam" }, { t: "buttons", color: "#fff0dc" }] },
  },
  boss: {
    hats: [{ t: "hair", style: "tuft", color: "#6e3f1f" }],
    wear: { glasses: "shades" },
    body: { shape: "round", base: "#f08a24", layers: [{ t: "collar", color: "#ffb05c" }, { t: "buttons", color: "#fff0dc" }, { t: "chain" }] },
  },
  bigInmate: {
    hats: [{ t: "hair", style: "side", color: "#4a3026" }],
    body: { shape: "barrel", base: "#f3efe9", layers: [{ t: "band", color: "#e8872a", s0: -0.1, s1: 0.4 }] },
  },
  oldInmate: {
    hats: [{ t: "hair", style: "bald", color: "#e3dfe2" }],
    wear: { glasses: "round", beard: "#f4f1f0" },
    body: { shape: "bean", base: "#f0a05a", layers: [{ t: "seam" }, { t: "buttons", color: "#fff0dc" }, { t: "pocket", side: 1 }] },
  },
  guard: { hats: [{ t: "cop", hair: "#b8622c" }], body: uniform() },
  chief: { hats: [{ t: "cop" }], wear: { glasses: "aviator", mustache: { kind: "walrus", color: "#4a4450" } }, body: uniform({ shape: "bell" }) },
  // race
  gambler: { hats: [HATS.boater], body: { shape: "bean", base: "#46c4a4", layers: [{ t: "bow", color: "#e02d3c" }] } },
  sharp: {
    hats: [HATS.bowler],
    body: {
      shape: "slim",
      base: "#d8a94e",
      layers: [
        { t: "check", color: "rgba(80,50,30,0.65)" },
        { t: "open", color: "#6a3f86", top: 0.3, s: 0.6 },
        { t: "buttons", color: "#5b3b72", n: 3 },
        { t: "pocket", side: 1, tip: "#d8432e" },
      ],
    },
  },
  oldBanker: {
    hats: [{ t: "hair", style: "bald", color: "#dfe0ea" }],
    wear: { glasses: "round", up: true, mustache: { kind: "walrus" } },
    body: { shape: "bell", base: "#7d8fb4", layers: [{ t: "open", color: "#f5f3f6", top: 0.42, s: 0.62 }, { t: "seam" }] },
  },
  lady: {
    hats: [{ t: "turban", color: "#cf2f73", hair: "#a8352c", feather: "#f4eef2" }],
    wear: { mole: true },
    body: { shape: "bean", base: "#1c9a8e", layers: [{ t: "chain", color: "#f3eee4" }] },
  },
  clerk: {
    hats: [{ t: "visor", color: "#2fae62" }],
    wear: { mustache: { kind: "walrus" } },
    body: {
      shape: "barrel",
      base: "#b79ae6",
      layers: [
        { t: "tie", color: "#5a3a63", collar: "#c9b2f0" },
        { t: "pocket", side: 1, tip: "#f2c02c" },
      ],
    },
  },
  boy: { hats: [{ t: "flatcap", color: "#5a7fae" }], body: { shape: "slim", base: "#2f8fe0", layers: [{ t: "suspenders", color: "#6b4a34" }] } },
  photographer: {
    hats: [HATS.farmer],
    wear: { glasses: "round" },
    body: { shape: "slim", base: "#3f9a4e", layers: [{ t: "overalls", color: "#3f6fb8" }] },
  },
} satisfies Record<string, DrawnStyle>;
