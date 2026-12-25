// THE PIGEON (rock dove). procedural-animals has none: this is its crow, the proving bird of the library, with a dove's build (small head, thin bill, full breast, short legs)
// and a dove's coat (blue-grey, a green and purple neck, two dark bars on the wing, pink feet, orange eyes). Used by the bake (bake_real.mjs) and by the film (kit/toon/real_animals.ts).
import { registerSpecies } from "procedural-animals";
import crow from "procedural-animals/species/crow";
// not exported by the package: how a wing is folded, and the builder of its feathers
import { FEATHERS, WING } from "../../node_modules/procedural-animals/src/species/crow/motion.js";
import { MAT } from "../../node_modules/procedural-animals/src/core/build/coatKit.js";
import { featherCards } from "../../node_modules/procedural-animals/src/core/build/featherCards.js";

const lin = (hex) => [16, 8, 0].map((s) => { const c = ((hex >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const GREY = lin(0x9fb0c8), BELLY = lin(0xb4c0d2), HEAD = lin(0x5f7390), GREEN = lin(0x3f9a7c), PLUM = lin(0x9a5a94), BAR = lin(0x2c3446), QUILL = lin(0x78879e), BILL = lin(0x4a4650), CERE = lin(0xf4efe6), FEET = lin(0xe8646a);
const feather = (kind, i, side, t, c, layer) => {
  const bar = kind === "secondary" ? ss(0.66, 0.7, t) * (1 - ss(0.86, 0.9, t)) : kind === "secondaryCovert" ? ss(0.62, 0.68, t) : kind === "rectrix" ? ss(0.78, 0.84, t) : 0;
  const base = kind === "primary" ? mix(GREY, QUILL, 0.7 + 0.3 * ss(0.4, 1, t)) : GREY;
  return { rgb: mix(layer > 0 ? base : BELLY, BAR, bar), gloss: 0.25, irid: 0 };
};
export const pigeon = registerSpecies({
  ...crow, id: "pigeon", name: "Rock dove", latin: "Columba livia", variants: [{ id: "blue", name: "Blue bar" }],
  variation: (R, o) => { const p = crow.variation(R, { ...o, variant: "american", sex: "male", age: "adult" }); return { ...p, variant: "blue", wear: 0, gloss: 1, warps: [
    { type: "legs", k: 0.78, top: 0.1 },
    { type: "shift", a: [0, 0.2, 0.03], b: [0, 0.28, 0.07], d: [0, -0.022, 0.004] }, // a shorter neck
  ] }; },
  // the bill of a dove: half as long, a third as deep; a fuller breast
  sculpt: (m, rig) => {
    const base = [0, 0.2925, 0.128], thin = (p) => [p[0] * 0.55, base[1] + (p[1] - base[1]) * 0.5, base[2] + (p[2] - base[2]) * 0.5], bill = /^(bill|mandible|gonys|bristles)$/;
    crow.sculpt(new Proxy(m, { get: (t, k) => (k !== "ell" && k !== "cone" ? (typeof t[k] === "function" ? t[k].bind(t) : t[k]) : (o) => {
      if (bill.test(o.tag)) o = k === "ell" ? { ...o, c: thin(o.c), r: [o.r[0] * 0.55, o.r[1] * 0.5, o.r[2] * 0.5], k: o.k * 0.6 } : { ...o, a: thin(o.a), b: thin(o.b), ra: o.ra * 0.5, rb: Math.max(o.rb, 0.0011) };
      if (o.tag === "breast") o = { ...o, r: [0.052, 0.058, 0.07] };
      return t[k](o);
    }) }), rig);
  },
  coat: (ctx) => {
    const r = crow.coat(ctx), { pos, weights, rig, nV } = ctx, names = rig.BONES.map((b) => b.name);
    for (let v = 0; v < nV; v++) {
      const [x, y, z] = [pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]], n = names[weights.dominant[v]] ?? "", mat = r.tint[4 * v + 3], dark = (r.tint[4 * v] + r.tint[4 * v + 1] + r.tint[4 * v + 2]) / 3;
      let c;
      if (/^(tarsus|toe)/.test(n)) c = FEET;
      else if (mat === MAT.FUR) c = CERE; // the bristles of the crow are the white cere of the dove
      else if (mat === MAT.KERATIN && z > 0.128) c = BILL;
      else {
        const neck = ss(0.205, 0.225, y) * ss(-0.02, 0.03, z), hue = 0.5 + 0.5 * Math.sin(y * 170 + Math.abs(x) * 90);
        c = mix(mix(GREY, BELLY, ss(0.2, 0.13, y)), mix(GREEN, PLUM, ss(0.35, 0.65, hue * 0.35 + 0.65 * ss(0.255, 0.215, y))), neck); c = mix(c, HEAD, ss(0.262, 0.28, y));
        if (n === "head" && dark < 0.0125 && r.furLen[v] === 0) c = lin(0xd9cfd4); // the bare ring round the eye
        r.surf[4 * v + 3] = 0.55 * neck * (1 - ss(0.27, 0.29, y));
      }
      r.tint.set(c, 4 * v);
    }
    return r;
  },
  surfaces: (ctx) => featherCards({ ...ctx, wing: WING, feathers: FEATHERS, tail: { bindFan: 0.2 }, colour: feather }),
  eyeSpecs: (p) => crow.eyeSpecs(p).map((e) => ({ ...e, look: { ...e.look, iris: { inner: lin(0xf2a03a), mid: lin(0xf06a24), hi: lin(0xffb050), outer: lin(0xb8381c) }, lidColor: lin(0xb9b4bc), pupilSize: [0.34, 0.55] } })),
  motion: { ...crow.motion, wing: { ...WING, fold: { ...WING.fold, alpha: 63 } } },
  render: { ...crow.render, markColor: lin(0x9fb0c8) },
});
