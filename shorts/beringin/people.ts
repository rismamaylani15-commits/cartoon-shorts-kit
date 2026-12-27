// Beringin · THE PEOPLE as data: Mbah Sadiman in three ages, his neighbours of a village under Mount Lawu, the buyer of the goat, a woman who waits for water, a child.
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";
import { mixHex } from "../../kit/toon/look";

const kain = (base: string, color: string, motif: "parang" | "kawung" = "parang") => ({ t: "batik", base, color, motif, s0: -0.1, s1: 0.26 }) as const, crop = (color: string): Hat => ({ t: "hair", style: "crop", color });
/** Mbah Sadiman: lean, a brick red work shirt open over a white singlet, grey blue trousers with a rope for a belt, a slender mustache. Only his hair tells the years. A character of the kit, no likeness of the
 *  living man; no other hero of the shorts looks like him */
const mbah = (hair: string, more: DrawnStyle["wear"] = {}, hat: Hat[] = []): DrawnStyle => ({ hats: [crop(hair), ...hat], wear: { mustache: { kind: "thin", color: hair }, ...more }, body: { shape: "slim", base: "#cf4f2c", layers: [{ t: "open", color: "#fdf8ea", top: 0.2, s: 0.4 }, { t: "band", color: "#4a5f80", s0: -0.1, s1: 0.2 }, { t: "belt", color: "#d9b36a", s: 0.2 }, { t: "pocket", side: 1, s: 0.52 }] } });
export const HITAM = "#2a2228", ABU = "#8f8a94", PUTIH = "#f1eee9";
export const PEOPLE = {
  /** in his forties, when he begins */
  sadiman: mbah(HITAM),
  /** the same on the hill, under a farmer's hat of bamboo */
  sadimanCaping: mbah(HITAM, {}, [{ t: "caping" }]),
  /** half way */
  sadimanAbu: mbah(ABU),
  /** more than twenty years later */
  sadimanPutih: mbah(PUTIH, { beard: PUTIH }),
  /** the neighbour who laughs loudest: fat, a black cap, a sarong with checks */
  juragan: { hats: [{ t: "hair", style: "bald", color: "#2a2228" }], wear: { mustache: { kind: "walrus", color: "#2a2228" } }, body: { shape: "round", base: "#fbf6ea", layers: [{ t: "check", color: "#e9e0cc" }, { t: "band", color: "#7a3f9a", s0: -0.1, s1: 0.3 }, { t: "band", color: "#f2c24a", s0: 0.28, s1: 0.32 }] } },
  /** the same man, twenty years older */
  juraganTua: { hats: [{ t: "hair", style: "bald", color: "#d9d5d2" }], wear: { mustache: { kind: "walrus", color: "#d9d5d2" } }, body: { shape: "round", base: "#fbf6ea", layers: [{ t: "check", color: "#e9e0cc" }, { t: "band", color: "#7a3f9a", s0: -0.1, s1: 0.3 }, { t: "band", color: "#f2c24a", s0: 0.28, s1: 0.32 }] } },
  /** a woman with a bun, a turquoise kebaya */
  budhe: { hats: [{ t: "bun", color: "#2a2228", flower: "#ffd25a" }], body: { shape: "bell", base: "#1f9aa0", layers: [{ t: "open", color: "#fdf0d8", top: 0.12, s: 0.6 }, kain("#5e3422", "#f0d3a0", "kawung")] } },
  /** a young man with a cap of the nineties, a yellow football shirt */
  pemuda: { hats: [crop("#2a2228"), { t: "visor", color: "#2f6fc0" }], body: { shape: "bean", base: "#f2b92e", layers: [{ t: "band", color: "#2f6fc0", s0: 0.5, s1: 0.66 }, { t: "band", color: "#3a3f58", s0: -0.1, s1: 0.18 }] } },
  /** the trader who buys the goats */
  pembeli: { hats: [crop("#3a2a26"), { t: "caping", color: "#c9964e" }], wear: { beard: "#3a2a26" }, body: { shape: "barrel", base: "#3f7f58", layers: [{ t: "stripes", color: "#2f6646" }, { t: "band", color: "#5a4a3c", s0: -0.1, s1: 0.2 }] } },
  /** a girl who carries water */
  anak: { hats: [{ t: "hair", style: "bob", color: "#2a2228" }], body: { shape: "bell", base: "#f07aa0", layers: [{ t: "dots", color: "#ffe3ec" }] } },
  /** people of the village */
  warga: { hats: [{ t: "caping" }], body: { shape: "slim", base: "#6a8fd0", layers: [{ t: "lurik", color: "#4a6ab0" }, { t: "band", color: "#2b2a38", s0: -0.1, s1: 0.18 }] } },
  warga2: { hats: [{ t: "bun", color: "#4a3430" }], body: { shape: "bell", base: "#e88a3a", layers: [{ t: "open", color: "#fdf0d8", top: 0.12, s: 0.6 }, kain("#3a4a7a", "#f3ead2")] } },
} satisfies Record<string, DrawnStyle>;
/** the same man while the years go by: age(k) turns his hair from black (0) to grey (1) */
export const umur = () => { const hair = { t: "hair", style: "crop", color: HITAM }, mustache = { kind: "thin", color: HITAM }, me = mbah(HITAM); return { ...me, hats: [hair] as Hat[], wear: { ...me.wear, mustache } as DrawnStyle["wear"], age: (k: number) => { hair.color = mustache.color = mixHex(HITAM, ABU, k); } }; };
/** the small pictures of the crowds, by row */
export const CROWD: DrawnStyle[] = [PEOPLE.warga, PEOPLE.warga2, PEOPLE.pemuda, PEOPLE.budhe, PEOPLE.pembeli, PEOPLE.anak];
