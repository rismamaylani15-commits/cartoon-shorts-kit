// Pirate ship example · THE CAST: data only (styles and resting faces). The shape of the character is the kit's; here goes YOUR theme.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character, readable by the hat or the hair and one or two garments; at most ONE mark on the face.
// Invented designs: no names, logos or symbols from any existing series.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E3", SHIRT = "#F8EEDF";   // skin warmed by the afternoon light (the site light tints the whole character)
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.82, 0.78, 0.94] as [number, number, number], skinFlat: true, width: 0.86, headWobble: 1, headInk: 1.1, headSize: 1.2 };   // slimmer body: the round head reads bigger than the torso   // flat white face: no light or shade on the skin
const MAROON = "#8E1F26", GOLD = "#E2B44A", BROWN = "#7A4A2A", BLACK_HAT = "#231C22";
/** belt + diagonal shoulder strap + V collar: the crew's shared outfit over any shirt */
const crewGear: Layer[] = [
  { t: "vneck", s: 0.5, a: 0.34, color: "#F9F3EC" },
  { t: "strap", from: [0.75, 1.12], to: [-0.8, 0.24], width: 0.1, color: BROWN },
  { t: "band", s0: 0.15, s1: 0.26, color: BROWN },
  { t: "buckle", s: 0.205, w: 0.14, h: 0.15, color: "#C99A2E" },
];
const NEUTRAL: Face = { eyes: "lid", eyeScale: 1.35, mouth: "lens", mouthScale: 1.5, brows: null, eyesY: -0.03, mouthY: 0.14 };   // heavy lids right under the bandana or brim, small lens mouth low on the face, brows hidden under the headwear

export interface CastMember { id: string; style: Style3; face: Face }

/** the CAPTAIN: long maroon coat with a black belt and a gold star buckle, gold hem line, wide black pirate hat with a small skull */
export const CAPTAIN: CastMember = {
  id: "captain",
  style: {
    ...BASE,
    clothes: [{ t: "plain", color: MAROON }, { t: "band", s0: 0.06, s1: 0.1, color: GOLD }, { t: "band", s0: 0.42, s1: 0.53, color: "#1E1A22" },
      { t: "buckle", s: 0.475, w: 0.16, h: 0.16, color: GOLD, star: "#5A3A12" }, { t: "strap", from: [0.7, 1.12], to: [0.15, 0.53], width: 0.06, color: GOLD }],
    hat: { t: "pirate", color: BLACK_HAT, trim: GOLD, badge: "#F4ECE6" },
  },
  face: { ...NEUTRAL, brows: { ang: -0.06, height: -0.01, lift: 0.04 }, eyesY: 0.0, mouth: "smile", mouthScale: 0.75, mouthTilt: -0.28, mouthX: 0.03 },   // thick brows under the high brim, one raised; a sly smirk
};

/** the DECKHAND ("pirate red"): red-and-white striped shirt with the crew's strap and belt, red polka-dot bandana, dark hair over the ears */
export const DECKHAND: CastMember = {
  id: "deckhand",
  style: { ...BASE, clothes: [{ t: "stripes", a: "#D23A30", b: "#FFFFFF" }, ...crewGear], bandana: "#D63A30", dots: "#F6C9C2", dotScale: 1.7, knot: false, hair: { color: "#2E2628", theta: 0.5, back: false, sides: { width: 0.38, length: 1.2 } } },
  face: NEUTRAL,
};

/** the deckhand's face when he hears the order: a wide grin with raised brows */
export const DECKHAND_GRIN: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.16, height: 0.05 }, eyesY: 0.02 };
