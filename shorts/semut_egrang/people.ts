// Semut Egrang · THE PEOPLE as data: the man who glues stilts to an ant, and his friend who does not believe it. Both invented; no likeness of the real researchers.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat;
export const PEOPLE = {
  /** the hero: a sun helmet, round glasses, a khaki vest full of pockets */
  ilmuwan: { hats: [hair("bob", "#7a3f22"), { t: "brim", crown: [0.4, 0.34, 1], brim: [0.68, 0.1], color: "#f3e2b8", band: "#c8502c", bandH: 0.08, y: -0.3 }], wear: { glasses: "round" }, body: { shape: "slim", base: "#fbf3e0", layers: [{ t: "open", color: "#fbf3e0", top: 0.3, s: 0.66 }, { t: "overalls", color: "#c9a25a" }, { t: "scarf", color: "#2f8fa0" }, { t: "band", color: "#8a6a3c", s0: -0.1, s1: 0.14 }] } },
  /** the friend: a big moustache, a striped shirt, a belly */
  teman: { hats: [hair("side", "#3a2620")], wear: { mustache: { kind: "walrus", color: "#3a2620" } }, body: { shape: "round", base: "#fff0d8", layers: [{ t: "stripes", color: "#2f9a86" }, { t: "suspenders", color: "#a8442c" }, { t: "band", color: "#4a4660", s0: -0.1, s1: 0.18 }] } },
} satisfies Record<string, DrawnStyle>;
