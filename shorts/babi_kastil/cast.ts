// Babi kastil · THE PEOPLE and the light of the places.
import { DAY, type Look } from "../../kit/toon/look";
import type { DrawnStyle } from "../../kit/drawn/build";

/** the king: a brown beard, a red robe with white fur; his crown is a thing of Sculta */
export const RAJA: DrawnStyle = { hats: [{ t: "hair", style: "side", color: "#7a4527" }], wear: { beard: "#8a4f2c" }, body: { shape: "barrel", base: "#c2342c", layers: [{ t: "scarf", color: "#f6efe4" }, { t: "belt", color: "#5a2f1e", buckle: "#ffd257" }, { t: "buttons", color: "#ffd257", n: 3 }] } };
/** the besieged, in blue; their helmets are things of Sculta */
export const MUSUH: DrawnStyle[] = [
  { hats: [{ t: "hair", style: "bald", color: "#c9622e" }], wear: { mustache: { kind: "walrus", color: "#d0662e" } }, body: { shape: "barrel", base: "#3f6cc0", layers: [{ t: "collar", color: "#c9d2e4" }, { t: "belt", color: "#3a2a26", buckle: "#ffd257" }] } },
  { hats: [{ t: "hair", style: "bald", color: "#2c2228" }], wear: { beard: "#2f2630" }, body: { shape: "round", base: "#4a7bd0", layers: [{ t: "band", color: "#f3d264", s0: 0.2, s1: 0.42 }, { t: "collar", color: "#c9d2e4" }] } },
  { hats: [{ t: "hair", style: "bald", color: "#8a5a34" }], body: { shape: "slim", base: "#5a8adb", layers: [{ t: "stripes", color: "#3f6cc0" }, { t: "belt", color: "#3a2a26" }] } },
];
/** two miners of the king */
export const PENGGALI: DrawnStyle[] = [
  { hats: [{ t: "flatcap", color: "#8a5a34" }], wear: { mustache: { kind: "thin", color: "#3a2a26" } }, body: { shape: "round", base: "#e9d8b4", layers: [{ t: "suspenders", color: "#7a4a2c" }, { t: "band", color: "#7a4a2c", s0: -0.1, s1: 0.2 }] } },
  { hats: [{ t: "bandana", color: "#4f9a58" }], wear: { beard: "#b8652e" }, body: { shape: "slim", base: "#c98a4a", layers: [{ t: "belt", color: "#4a2f20" }] } },
];
export const TUKANG: DrawnStyle = { hats: [{ t: "knit", color: "#e0913a", tail: "flop" }], wear: { mustache: { kind: "walrus", color: "#efe6dc" } }, body: { shape: "barrel", base: "#f0e2c4", layers: [{ t: "overalls", color: "#5b7a52" }] } };
/** visitors of today */
export const TURIS: DrawnStyle[] = [
  { hats: [{ t: "brim", crown: [0.33, 0.26, 0.8], brim: [0.55, 0.075], color: "#f3ead9", band: "#e2564a", bandH: 0.06, sideburn: "#4a2f26" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#33a7a0", layers: [{ t: "dots", color: "#ffd75e" }, { t: "collar", color: "#33a7a0", tee: "#ffffff" }] } },
  { hats: [{ t: "hair", style: "bob", color: "#5a3426" }], body: { shape: "slim", base: "#ff8f5a", layers: [{ t: "stripes", color: "#ffffff" }] } },
];

export const PERANG: Look = { ...DAY, sun: [0.46, 0.74, 0.55], character: { light: "#fffaf0", shade: "#d3bcc0", ink: "#2b1a20" } },
  SORE: Look = { ...PERANG, lit: "#ffe2b8", shade: "#a47c70", cast: "#c08e70", sky: [[0, "#ffdca6"], [0.1, "#ffd3a0"], [0.25, "#f6cfae"], [0.5, "#bcbcd2"], [1, "#6f92cc"]], cloud: { top: "#fff0dc", low: "#dba894" } },
  /** the ground cut open */ TANAH: Look = { ...DAY, sun: [0.42, 0.72, 0.62], character: { light: "#fff6ea", shade: "#d9b9b0", ink: "#2b1a20" } },
  KINI: Look = PERANG;
