// Toraja · THE CAST: data only (styles and resting faces). 2-4 big shapes per character, invented designs.
// The family wears everyday village clothes (shirts, sarongs, a head cloth); the ancestor is a thin pale-brown stickman with closed eyes
// (never scary), dressed in stages during the rite; Pong Rumasek is the hunter of the legend.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FDFCFA";
const BASE = { stripeA: "#888", stripeB: "#fff", bandana: "#888", dots: "#888", skin: SKIN, skinShade: [0.82, 0.71, 0.73] as [number, number, number], width: 0.86 };
/** the rigged face of the kit (lid eyes, lens mouth); brows where the hair or the head cloth leaves room */
export const FACE: Face = { eyes: "lid", eyeScale: 1.35, mouth: "lens", mouthScale: 1.5, brows: { ang: 0, height: 0 }, eyesY: -0.03, mouthY: 0.14 };
/** the ancestor's face: eyes closed (the rig's lid line, see shots.ts CLOSED), a small closed mouth; no blinks, no speech */
export const SLEEP: Face = { eyes: "lid", eyeScale: 1.2, blink: 1, mouth: "lens", mouthScale: 0.8, brows: { ang: 0, height: 0 }, eyesY: -0.03, mouthY: 0.14 };

export interface CastMember { id: string; style: Style3; face: Face }
const sarong = (color: string, edge: string) => [{ t: "band" as const, s0: 0.0, s1: 0.34, color }, { t: "band" as const, s0: 0.3, s1: 0.34, color: edge }];

/** "kamu": the young grandchild the story speaks to: white shirt, a red sarong with a black edge, black spiky hair */
export const KAMU: CastMember = { id: "kamu", face: FACE, style: { ...BASE, width: 0.86,
  clothes: [{ t: "plain", color: "#F2ECE0" }, ...sarong("#9A2A1E", "#1E1414"), { t: "buttons", ang: 0, s0: 0.55, s1: 1.05, n: 4, r: 0.022, color: "#C9B896" }],
  hat: null, hair: { color: "#1E1614", theta: 0.75, back: true, amp: 0.07, spikes: 8 } } };
/** grandmother: a dark violet blouse over a brown sarong, grey hair pulled back into a short bun */
export const NENEK: CastMember = { id: "nenek", face: FACE, style: { ...BASE, width: 0.92, size: 0.94,
  clothes: [{ t: "plain", color: "#3E2C4E" }, ...sarong("#7A4A2A", "#E0B04A"), { t: "vneck", s: 1.0, a: 0.16, color: "#E8DCC8" }],
  hat: null, hair: { color: "#B8B0A8", theta: 0.95, back: true }, ponytail: { color: "#B8B0A8", band: "#7A4A2A", az: Math.PI, length: 0.25 } } };
/** father: black shirt, short black hair, a yellow sash strap */
export const AYAH: CastMember = { id: "ayah", face: FACE, style: { ...BASE, width: 1.02, hat: null, hair: { color: "#1E1614", theta: 0.65, back: true, amp: 0.04, spikes: 10 },
  clothes: [{ t: "plain", color: "#26222A" }, ...sarong("#3A3A4A", "#C9A23A"), { t: "strap", from: [0.35, 1.2], to: [-0.3, 0.5], width: 0.06, color: "#E0B04A" }] } };
/** mother: an ochre blouse, a dark red sarong, black hair */
export const IBU: CastMember = { id: "ibu", face: FACE, style: { ...BASE, width: 0.9,
  clothes: [{ t: "plain", color: "#D9A23A" }, ...sarong("#6A1E1A", "#1E1414"), { t: "vneck", s: 1.02, a: 0.14, color: "#F2ECE0" }],
  hat: null, hair: { color: "#1E1614", theta: 0.9, back: true }, ponytail: { color: "#1E1614", band: "#D9A23A", az: Math.PI, length: 0.45 } } };
/** grandchild (small): a red shirt with a yellow band, black hair */
export const CUCU: CastMember = { id: "cucu", face: FACE, style: { ...BASE, width: 0.8, size: 0.72,
  clothes: [{ t: "plain", color: "#C8382C" }, { t: "band", s0: 0.55, s1: 0.65, color: "#F0C040" }, ...sarong("#2E3A5A", "#F0C040")], hat: null, hair: { color: "#1E1614", theta: 0.7, back: true, amp: 0.05, spikes: 7 } } };

/** the ancestor: thin, pale brown skin, ribs, an old faded cloth; then a new white shirt; then a hat. Glasses and a cigarette are props / face fields. */
const ANC = { ...BASE, skin: "#CDA884", skinShade: [0.86, 0.78, 0.74] as [number, number, number], width: 0.64, hairs: 3 };
export const LELUHUR_OLD: CastMember = { id: "leluhur_old", face: SLEEP, style: { ...ANC, hat: null, clothes: [{ t: "plain", color: "#A89A82" }, { t: "ribs", s0: 0.55, s1: 1.0, n: 4, color: "#7A6A52" }, ...sarong("#7A6A52", "#5A4A3A")] } };
export const LELUHUR_SHIRT: CastMember = { id: "leluhur_shirt", face: SLEEP, style: { ...ANC, hat: null,
  clothes: [{ t: "plain", color: "#FAF6EE" }, { t: "buttons", ang: 0, s0: 0.5, s1: 1.05, n: 4, r: 0.022, color: "#2A2A2A" }, ...sarong("#2A3A6A", "#E0B04A")] } };
export const LELUHUR_HAT: CastMember = { id: "leluhur_hat", face: SLEEP, style: { ...LELUHUR_SHIRT.style, hat: { t: "straw", color: "#E8D29A", band: "#2A2A2A" } } };

/** Pong Rumasek, the hunter: an indigo shirt, a brown sarong, shaggy hair; shirtless when he has wrapped the body in his shirt */
export const PONG: CastMember = { id: "pong", face: FACE, style: { ...BASE, width: 0.96, hat: null, hair: { color: "#2A1E16", theta: 0.85, back: true, amp: 0.09, spikes: 7 },
  clothes: [{ t: "plain", color: "#2E3A5A" }, ...sarong("#6A4A2A", "#2A1E14")] } };
export const PONG_BARE: CastMember = { id: "pong_bare", face: FACE, style: { ...PONG.style, clothes: [{ t: "plain", color: "#F1E6D8" }, { t: "ribs", s0: 0.6, s1: 0.95, n: 2, color: "#C9B49A" }, ...sarong("#6A4A2A", "#2A1E14")] } };
/** the forgotten body in the forest (the same thin stickman), and the same wrapped in the hunter's indigo shirt */
export const STRANGER: CastMember = { id: "stranger", face: SLEEP, style: { ...ANC, hat: null, clothes: [{ t: "plain", color: "#8A7E68" }, { t: "ribs", s0: 0.55, s1: 1.0, n: 4, color: "#6A5E48" }] } };
export const STRANGER_WRAPPED: CastMember = { id: "stranger_w", face: SLEEP, style: { ...ANC, hat: null, clothes: [{ t: "plain", color: "#2E3A5A" }, { t: "band", s0: 0.4, s1: 0.46, color: "#1E2640" }] } };

export const CAST = [KAMU, NENEK, AYAH, IBU, CUCU, LELUHUR_OLD, LELUHUR_SHIRT, LELUHUR_HAT, PONG, PONG_BARE, STRANGER, STRANGER_WRAPPED];
