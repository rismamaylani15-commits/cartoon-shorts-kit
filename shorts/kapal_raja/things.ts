// Kapal raja · THE THINGS that move: the king's warship with its sails and flags. The ship itself is `royal_warship` of threejs-worldgen (tools/vehicles/build.mjs): bow to +Z, water line y = 0, waist deck y = DECK.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh, sail } from "../../kit/toon/props";
import { paintTex } from "../../kit/toon/tex";

/** half the width of her hull at z (build.mjs) */
export const beam = (z: number) => { const u = z / 47; return 5.6 * (u > 0.14 ? Math.max(0.03, 1 - ((u - 0.14) / 0.36) ** 2.6) ** 0.8 : u < -0.2 ? 1 - 0.36 * ((-0.2 - u) / 0.3) ** 1.6 : 1); };
/** the deck between the castles, half its width there; the yards as build.mjs sets them: z, height, length */
export const DECK = 5.28, HALF = 5.1, YARD = { fore: [14.8, 14.4, 17], foreTop: [14.8, 23.6, 10.5], main: [1.8, 16, 17], mainTop: [1.8, 26.8, 10.5] } as const;
/** the flag of Sweden: a yellow cross on blue */
export const swedish = () => paintTex("kapal_swedia", 512, 320, [1, 1], (x) => { x.fillStyle = "#2a64a8"; x.fillRect(0, 0, 512, 320); x.fillStyle = "#f6c838"; x.fillRect(150, 0, 66, 320); x.fillRect(0, 127, 512, 66); });
type Cloth = ReturnType<typeof sail>;
const cloth = (c: [number, number][], p: V3, o: Parameters<typeof sail>[1], ry = 0): Cloth => { const s = sail(c, o); s.position.set(...p); s.rotation.y = ry; return s; };
/** the warship. far = thinner lines for a ship seen whole; furled = the sails lie rolled up on their yards */
export const warship = (o: { px?: number; line?: number; name?: string; rig?: boolean } = {}) => {
  const g = new THREE.Group(), body = model(o.name ?? "royal_warship", { px: o.px ?? 1.8, line: o.line ?? 0.8, angle: 38 }), sails = new THREE.Group(), rolls = new THREE.Group(), flags = new THREE.Group(); g.add(body);
  if (o.rig === false) return Object.assign(g, { body, at: () => undefined });
  const square = (top: readonly [number, number, number], y0: number, w: number, belly: number) => cloth([[-w / 2, y0 - top[1]], [w / 2, y0 - top[1]], [top[2] * 0.47, -0.2], [-top[2] * 0.47, -0.2]], [0, top[1], top[0] + 0.3], { belly });
  const S = [square(YARD.fore, 9.6, 16.4, 2.6), square(YARD.foreTop, 14.9, 15, 2.2), square(YARD.mainTop, 16.6, 15.4, 2.4), cloth([[-6, -4.6], [5.0, -7.4], [5.6, -7.2], [-6.4, 5.4]], [0.2, 17.0, -11.6], { belly: 1.1 }, -Math.PI / 2)], B = S.map((s) => (s.material as THREE.ShaderMaterial).uniforms.uBelly.value as number); sails.add(...S);
  const ROLL: THREE.Object3D[] = [], linen = toon({ color: "#f3e6c6", shade: "#b9a68c" }); for (const [z, y, w] of [YARD.fore, YARD.foreTop, YARD.main, YARD.mainTop]) for (let i = 0; i < 7; i++) { const e = mesh(new THREE.SphereGeometry(1, 18, 12), linen, [w * 0.92 * ((i + 0.5) / 7 - 0.5), y + 0.12, z + 0.12]); e.scale.set(w * 0.076, 0.5, 0.52); rolls.add(e); ROLL.push(e); } inkAll(rolls, { px: 1.4, edges: false });
  const F = (w: number, p: V3) => cloth([[0, 0], [w, 0], [w, w * 0.62], [0, w * 0.62]], p, { belly: 0, wave: 0.07 * w, tex: swedish() }, -Math.PI / 2 + 0.25); // the wind comes from behind: they stream to the bow
  const pole = mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.4, 14), toon({ color: "#c08748" }), [0, 17.6, -23.9], [-0.16, 0, 0]); inkAll(pole, { px: 1.4, edges: false }); flags.add(pole, F(6.4, [0, 17.0, -24.3]), F(3.4, [0, 31.0, 1.4]), F(3.0, [0, 27.0, 14.3]), F(2.6, [0, 24.2, -11.1])); g.add(sails, rolls, flags);
  /** wind = how full the sails stand (0 slack, 1 full); furled = rolled up */
  return Object.assign(g, { body, at: (q: { wind?: number; furled?: boolean } = {}) => { sails.visible = !q.furled; for (let i = 0; i < 28; i++) ROLL[i].visible = !!q.furled || Math.floor(i / 7) === 2; /* the great sail under the main yard stays rolled up: one sees the deck */ S.forEach((s, i) => { (s.material as THREE.ShaderMaterial).uniforms.uBelly.value = B[i] * (0.12 + 0.88 * (q.wind ?? 0.6)); }); } });
};
