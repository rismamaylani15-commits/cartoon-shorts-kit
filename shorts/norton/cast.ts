// Norton · THE CAST: data only (styles and resting faces). 2-4 big shapes per character, readable by the hat and one garment.
// Joshua Norton is a real historical person (1818-1880, public domain); the drawing is the kit's own character.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FDFCFA", SHIRT = "#F8EEDF", GOLD = "#E2B44A";   // white heads, like the reference sheet
/** stripe fields are required by Style3 but unused when `clothes` is set; the head look comes from STYLE_DEFAULTS (build.ts) */
const BASE = { stripeA: "#888", stripeB: "#fff", bandana: "#888", dots: "#fff", skin: SKIN, skinShade: [0.82, 0.71, 0.73] as [number, number, number], width: 0.86 };
/** faces: heavy lids, a lens mouth low on the face; brows only where the hat leaves room */
const FACE: Face = { eyes: "lid", eyeScale: 1.35, mouth: "lens", mouthScale: 1.5, brows: { ang: 0, height: 0 }, eyesY: -0.03, mouthY: 0.14 };

export interface CastMember { id: string; style: Style3; face: Face }

/** Norton the merchant (1850s): dark green frock coat open over a white shirt, a gold watch chain, black top hat, mustache */
export const NORTON_MERCHANT: CastMember = { id: "norton_m", face: FACE, style: { ...BASE, width: 0.92, mark: { t: "mustache" },
  clothes: [{ t: "plain", color: "#2E4A3A" }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.12, a1: 0.32, inner: SHIRT }, { t: "strap", from: [0.18, 0.62], to: [-0.12, 0.55], width: 0.025, color: GOLD }],
  hat: { t: "tophat", color: "#1E1A1E", band: "#3A2A24" }, hair: { color: "#6A5444", theta: 0.5, back: false, sides: { width: 0.38, length: 1.2 } } } };

/** Norton the Emperor: blue military coat with two rows of gold buttons, gold epaulettes, a red sash, a sword at the hip,
 *  a top hat with a green plume, mustache */
export const NORTON_EMPEROR: CastMember = { id: "norton_e", face: FACE, style: { ...BASE, width: 0.92, mark: { t: "mustache" },
  clothes: [{ t: "plain", color: "#2A4A8E" }, { t: "buttons", ang: 0.22, s0: 0.45, s1: 1.0, n: 4, r: 0.035, color: GOLD }, { t: "buttons", ang: -0.22, s0: 0.45, s1: 1.0, n: 4, r: 0.035, color: GOLD },
    { t: "band", s0: 0.3, s1: 0.4, color: "#C23A32" }, { t: "band", s0: 0.02, s1: 0.06, color: GOLD }],
  epaulettes: { color: GOLD }, hangings: [{ t: "sword", sheath: "#2A2A30", grip: GOLD, s: 0.35, ang: 1.4, out: 0.02, el: -1.25, az: 0.3 }],
  hat: { t: "tophat", color: "#1E1A1E", band: GOLD, feather: "#2A8A7A" }, hair: { color: "#6A5444", theta: 0.5, back: false, sides: { width: 0.38, length: 1.2 } } } };

/** townsman: brown vest open over a white shirt, flat cap */
export const TOWNSMAN: CastMember = { id: "townsman", face: FACE, style: { ...BASE,
  clothes: [{ t: "plain", color: "#7A4A2A" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.15, a1: 0.35, inner: SHIRT }, { t: "buttons", ang: 0.12, s0: 0.5, s1: 0.85, n: 3, r: 0.025, color: "#3A2A1E" }],
  hat: { t: "cap", color: "#6A6A5A" } } };
/** a second townsman (the "Frisco" man): checked-looking red shirt, cap */
export const TOWNSMAN2: CastMember = { id: "townsman2", face: FACE, style: { ...BASE, width: 1.45, /* the big one of the sheet */ clothes: [{ t: "stripes", a: "#B8402E", b: "#8A2A22" }, { t: "band", s0: 0.15, s1: 0.24, color: "#3A2A1E" }],
  hat: { t: "cap", color: "#3A4A5A" } } };
/** shopkeeper: blue shirt and a long white apron, sideburns */
export const SHOPKEEPER: CastMember = { id: "shopkeeper", face: FACE, style: { ...BASE,
  clothes: [{ t: "plain", color: "#4A6A9A" }, { t: "panel", s0: 0.0, s1: 0.95, a: 0.55, color: "#F4F0E6" }], hat: null, hair: { color: "#4A3426", theta: 0.8, back: true, amp: 0.06, spikes: 9 } } };
/** editor of THE BULLETIN: white shirt, black vest, green eyeshade */
export const EDITOR: CastMember = { id: "editor", face: FACE, style: { ...BASE, width: 0.68,   // the thin one
  clothes: [{ t: "plain", color: "#26222A" }, { t: "open", s0: 0.35, s1: 1.28, a0: 0.14, a1: 0.3, inner: SHIRT }], hat: { t: "visor", color: "#3AAA5A" },
  hair: { color: "#B0A090", theta: 0.6, back: true } } };
/** policeman: navy coat with brass buttons, kepi with a star badge */
export const POLICEMAN: CastMember = { id: "police", face: FACE, style: { ...BASE,
  clothes: [{ t: "plain", color: "#1E2E5A" }, { t: "buttons", ang: 0, s0: 0.35, s1: 1.0, n: 5, r: 0.032, color: GOLD }, { t: "band", s0: 0.28, s1: 0.36, color: "#141A2A" }],
  hat: { t: "kepi", color: "#1E2E5A", band: "#141A2A", badge: GOLD } } };
/** police chief: the same with a gold band on the kepi and a mustache */
export const CHIEF: CastMember = { id: "chief", face: FACE, style: { ...POLICEMAN.style, width: 1.0, mark: { t: "mustache" }, hat: { t: "kepi", color: "#1E2E5A", band: GOLD, badge: GOLD } } };

export const CAST = [NORTON_MERCHANT, NORTON_EMPEROR, TOWNSMAN, TOWNSMAN2, SHOPKEEPER, EDITOR, POLICEMAN, CHIEF];
