// Duel Candi · THE TWO FIGHTERS as data: a quick young one in red with a keris, a broad old master in white with a lance.
import type { DrawnStyle } from "../../kit/drawn/build";
export const PEOPLE = {
  /** fire: slim, a red batik head cloth, a red silat jacket open over his shirt, black trousers, a golden sash */
  merah: { hats: [{ t: "blangkon", color: "#b3262c", motif: "#f7c65a" }], body: { shape: "slim", base: "#d8382f", layers: [{ t: "open", color: "#2a2230", top: 0.18, s: 0.5 }, { t: "band", color: "#2b2434", s0: -0.1, s1: 0.2 }, { t: "band", color: "#f2b632", s0: 0.22, s1: 0.31 }] } },
  /** the same boy ten years before: a plain shirt, a red sash, nothing of silk */
  baru: { hats: [{ t: "blangkon", color: "#7a5136", motif: "#d9b98c" }], body: { shape: "slim", base: "#f1e4c8", layers: [{ t: "band", color: "#6d5a4c", s0: -0.1, s1: 0.2 }, { t: "band", color: "#c9382f", s0: 0.22, s1: 0.29 }] } },
  /** water: broad, a white beard, an indigo head cloth, a white silat jacket with golden buttons, a blue sash, an indigo batik cloth */
  putih: { hats: [{ t: "blangkon", color: "#26408f", motif: "#dfe9ff", hair: "#565c74" }], wear: { beard: "#eef0f6" }, body: { shape: "barrel", base: "#eef1f8", layers: [{ t: "buttons", color: "#f2c24a" }, { t: "batik", base: "#2a3f86", color: "#dfe9ff", motif: "parang", s0: -0.1, s1: 0.22 }, { t: "band", color: "#2f8fe0", s0: 0.22, s1: 0.31 }] } },
} satisfies Record<string, DrawnStyle>;
