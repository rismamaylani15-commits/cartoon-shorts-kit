// Gelas api · THE PEOPLE and the light of the places.
import { DAY, NIGHT, type Look } from "../../kit/toon/look";
import type { DrawnStyle } from "../../kit/drawn/build";

/** the hiker with one paper cup left */
export const PENDAKI: DrawnStyle = { hats: [{ t: "knit", color: "#f08a2c", tail: "pom" }], body: { shape: "slim", base: "#2f9c94", layers: [{ t: "scarf", color: "#e2483a" }, { t: "band", color: "#f3ead9", s0: 0.18, s1: 0.32 }] } };
/** his friend, who laughs */
export const TEMAN: DrawnStyle = { hats: [{ t: "flatcap", color: "#5b4a8a" }], wear: { mustache: { kind: "walrus", color: "#6b3a24" } }, body: { shape: "barrel", base: "#f3c13a", layers: [{ t: "seam" }, { t: "collar", color: "#8a5a34" }, { t: "belt", color: "#4a2f20", buckle: "#ffe08a" }] } };

/** a clear night in the mountains; the fire lights the people */
export const MALAM: Look = { ...NIGHT, lit: "#9aa4e0", shade: "#3a489c", cast: "#5c66b4", fog: "#343f9a", fogD: [14, 85], character: { light: "#f4e6e2", shade: "#a184b0", ink: "#1b1530" } };
/** inside the cup: warm paper, clear water, the night outside */
export const DALAM: Look = { ...DAY, sun: [0.3, 0.72, 0.62], lit: "#fff3df", shade: "#86a4cc", cast: "#8fb0d6", sky: NIGHT.sky, fog: "#2a3184", fogD: [40, 160], cloud: { top: "#ffffff", low: "#c9ddf4" }, character: { light: "#fffaf2", shade: "#d3c3d6", ink: "#2b1a20" } };
