// Wabah Menari · THE PEOPLE as data: a town of about 1518, everybody invented (no likeness, no name).
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Hat } from "../../kit/drawn/hats";

const hair = (style: string, color: string) => ({ t: "hair", style, color }) as Hat,
  brim = (crown: [number, number, number], b: [number, number], color: string, band: string, sideburn?: string): Hat => ({ t: "brim", crown, brim: b, color, band, bandH: 0.06, y: -0.28, sideburn }) as Hat;
export const PEOPLE = {
  /** she dances: a brown bun with a flower, a red dress, a cream apron */
  dia: { hats: [{ t: "bun", color: "#7a4527", flower: "#f6c445" }], wear: {}, body: { shape: "slim", base: "#d2452f", layers: [{ t: "scarf", color: "#fdf0d8" }, { t: "belt", color: "#5a2f1e" }, { t: "band", color: "#fbeed2", s0: -0.1, s1: 0.26 }] } },
  /** the neighbour who laughs first: a round baker */
  tetangga: { hats: [{ t: "knit", color: "#f4e6c6", tail: "flop" }], wear: { mustache: { kind: "walrus", color: "#6b3f28" } }, body: { shape: "round", base: "#4d84b8", layers: [{ t: "overalls", color: "#fbf3e2" }, { t: "belt", color: "#8a5a3a" }] } },
  t2: { hats: [hair("bob", "#e0a03c")], wear: { freckles: true }, body: { shape: "slim", base: "#3f9a6e", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "belt", color: "#5a3a22" }, { t: "band", color: "#2f7a58", s0: -0.1, s1: 0.28 }] } },
  t3: { hats: [{ t: "bun", color: "#d9d2cc" }], wear: { glasses: "round" }, body: { shape: "barrel", base: "#8d5aa0", layers: [{ t: "scarf", color: "#f2c65a" }, { t: "band", color: "#6d3f82", s0: -0.1, s1: 0.26 }] } },
  t4: { hats: [brim([0.32, 0.26, 0.9], [0.6, 0.1], "#e9bd58", "#a8482e", "#4a2f26")], wear: { beard: "#4a2f26" }, body: { shape: "slim", base: "#e9d8b4", layers: [{ t: "suspenders", color: "#7a4a2c" }, { t: "band", color: "#7a5a3c", s0: -0.1, s1: 0.22 }] } },
  /** the mayor: a wide black hat with gold, a purple robe with white fur, a chain */
  wali: { hats: [brim([0.38, 0.24, 0.8], [0.66, 0.08], "#3a2a46", "#f0b93a", "#cfc6c0")], wear: { mustache: { kind: "walrus", color: "#d8d0ca" } }, body: { shape: "barrel", base: "#7a3f92", layers: [{ t: "scarf", color: "#f8f2ea" }, { t: "chain", color: "#f6c445" }, { t: "belt", color: "#3a2232", buckle: "#ffd257" }] } },
  /** two councillors */
  pejabat1: { hats: [hair("bald", "#8a5a34")], wear: { glasses: "round" }, body: { shape: "slim", base: "#2f6f8f", layers: [{ t: "scarf", color: "#f8f2ea" }, { t: "buttons", color: "#ffd257", n: 4 }] } },
  pejabat2: { hats: [brim([0.34, 0.3, 0.9], [0.5, 0.06], "#a8342c", "#f0b93a", "#3a2622")], wear: { beard: "#3a2622" }, body: { shape: "round", base: "#c8862f", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "belt", color: "#5a2f1e", buckle: "#ffd257" }] } },
  /** the hired players */
  drum: { hats: [{ t: "knit", color: "#d8362f", tail: "pom" }], wear: { mustache: { kind: "thin", color: "#3a2a26" } }, body: { shape: "round", base: "#f2c13f", layers: [{ t: "stripes", color: "#d8362f" }, { t: "belt", color: "#4a2f20" }] } },
  terompet: { hats: [{ t: "turban", color: "#2f6fb0", hair: "#5a3422", feather: "#f6c445" }], wear: {}, body: { shape: "slim", base: "#2f6fb0", layers: [{ t: "check", color: "#5a9ad8" }, { t: "belt", color: "#4a2f20" }] } },
  penari: { hats: [{ t: "turban", color: "#e0508a", hair: "#2e2024", feather: "#8ad0c0" }], wear: {}, body: { shape: "slim", base: "#ff8fb0", layers: [{ t: "dots", color: "#fff6e6" }, { t: "collar", color: "#f6c445" }, { t: "band", color: "#7a3f92", s0: -0.1, s1: 0.2 }] } },
  basah: { hats: [hair("bald", "#c9622e")], wear: { mustache: { kind: "walrus", color: "#d0662e" } }, body: { shape: "round", base: "#fdf4e2", layers: [{ t: "stripes", color: "#c8403a" }] } },
  /** the one who quarrels with his own leg */
  kaki: { hats: [hair("tuft", "#b5652c")], wear: { freckles: true }, body: { shape: "slim", base: "#57a0a8", layers: [{ t: "open", color: "#2f6f7a", top: 0.3, s: 0.6 }, { t: "belt", color: "#5a3a22" }] } },
  lapar: { hats: [{ t: "flatcap", color: "#8a6a4a" }, hair("crop", "#4a3426")], wear: {}, body: { shape: "slim", base: "#b89a78", layers: [{ t: "scarf", color: "#8a5a4a" }, { t: "belt", color: "#4a2f20" }] } },
  panci: { hats: [hair("side", "#2e2024")], wear: {}, body: { shape: "slim", base: "#e88a3c", layers: [{ t: "collar", color: "#fdf0dc" }, { t: "buttons", color: "#7a3f22", n: 3 }, { t: "band", color: "#7a4a30", s0: -0.1, s1: 0.2 }] } },
  /** the guard: an iron hat, a blue coat */
  penjaga: { hats: [brim([0.35, 0.3, 1], [0.52, 0.07], "#98a4b6", "#6b7688", "#5a3a2a")], wear: { mustache: { kind: "thin", color: "#5a3a2a" } }, body: { shape: "barrel", base: "#3f6cc0", layers: [{ t: "band", color: "#f3d264", s0: 0.22, s1: 0.42 }, { t: "belt", color: "#3a2a26", buckle: "#ffd257" }, { t: "collar", color: "#c9d2e4" }] } },
  /** the sister of the chapel */
  suster: { hats: [{ t: "bandana", color: "#fbf6ee", knot: false }], wear: {}, body: { shape: "slim", base: "#44506e", layers: [{ t: "scarf", color: "#fffaf0" }, { t: "band", color: "#37415c", s0: -0.1, s1: 0.3 }] } },
} satisfies Record<string, DrawnStyle>;
/** the rows of the painted crowd */
export const WARGA: DrawnStyle[] = [PEOPLE.t2, PEOPLE.t4, PEOPLE.t3, PEOPLE.lapar, PEOPLE.kaki, PEOPLE.pejabat2, PEOPLE.panci, PEOPLE.dia, { ...PEOPLE.tetangga, body: { ...PEOPLE.tetangga.body, base: "#a8483c" } }, { ...PEOPLE.t2, hats: [hair("bob", "#4a2a20")], body: { ...PEOPLE.t2.body, base: "#e2a13c" } }];
