// A small grey warship, put together with the mesh builder and the finishes of threejs-worldgen (its fleet has fishing boats, liners and a 300 m carrier, but nothing a drawn captain can stand on).
// The same shape of data as its buildVehicle(). +Z is the bow, y = 0 lies 0.5 m under the water line, the deck is at y = 1.74, the bridge has its round windows to -X, metres.
export const warship = ({ MeshBuilder, paint, kit }) => {
  const { BODY, WHITE, GLASS, TRIM, CHROME, GREY } = kit, m = new MeshBuilder(), DARK = paint("#5c6b8a"), RED = paint("#db3329"), WOOD = paint("#c08a58"), SEAM = paint("#8a5c38"), BRASS = paint("#e6b34d"), ORANGE = paint("#ed6b29"), PANE = paint("#6b99cc", 0, 0.15);
  const H = [[-7, 0.35], [-6.6, 1.1], [-5.6, 1.5], [-4.5, 1.7], [-1, 1.76], [2.5, 1.75], [4, 1.52], [5.2, 1.2], [6.5, 0.6], [7.6, 0.03]];
  m.loft(H.map(([z, w], i) => ({ z: z * (z > 0 ? 1 : 1), w, top: 1.7, bottom: -0.8 + (i === H.length - 1 ? 0.6 : 0), round: 0.1, keel: 0.3 })), BODY, 28, { y: 0.62, paint: RED });
  const edge = (k) => [...H.map(([z, w]) => [w * k, z]), ...[...H].reverse().map(([z, w]) => [-w * k, z])];
  m.fin(edge(1.03), [0, 1.69, 0], [1, 0, 0], [0, 0, 1], 0.07, DARK).fin(edge(0.965), [0, 1.71, 0], [1, 0, 0], [0, 0, 1], 0.06, WOOD);
  const half = (z) => { const i = Math.max(1, H.findIndex(([a]) => a >= z)), [a, p] = H[i - 1], [b, q] = H[i]; return p + ((q - p) * (z - a)) / (b - a); };
  for (let i = -7; i <= 7; i++) { const x = i * 0.22, l = []; for (let z = -6.8; z < 7.3; z += 0.05) if (half(z) * 0.95 > Math.abs(x)) l.push(z); m.box([x, 1.741, (l[0] + l.at(-1)) / 2], [0.014, 0.004, l.at(-1) - l[0]], SEAM); }
  // the bridge: two floors, roofs, windows
  m.box([0.55, 2.65, -0.6], [1.7, 1.9, 3.8], BODY).box([0.55, 4.2, -0.3], [1.4, 1.2, 2.4], BODY).box([0.55, 3.62, -0.6], [1.9, 0.09, 4.0], DARK).box([0.55, 4.85, -0.3], [1.7, 0.1, 2.7], DARK);
  m.box([-0.155, 4.35, -0.3], [0.03, 0.38, 2.24], DARK).box([-0.17, 4.35, -0.3], [0.03, 0.3, 2.14], PANE); for (const z of [-0.85, -0.3, 0.25]) m.box([-0.185, 4.35, z], [0.02, 0.3, 0.05], DARK);
  const ring = (z, R, r) => m.lathe("x", [-0.31, 2.95, z], Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [R + r * Math.cos(a), r * Math.sin(a)]; }), BRASS, 40);
  ring(0.6, 0.31, 0.05); ring(-0.5, 0.2, 0.04); ring(-1.6, 0.2, 0.04); for (const z of [-0.5, -1.6]) m.cylinder("x", [-0.31, 2.95, z], 0.19, 0.03, PANE, 30);
  m.box([-0.315, 2.45, -2.15], [0.05, 1.42, 0.62], DARK).rounded([-0.36, 2.42, -1.95], [0.05, 0.07, 0.07], CHROME, 2, 12, 8); // a door
  // funnel, mast, gun
  m.cylinder("y", [0.5, 3.0, -3.6], 0.52, 2.6, BODY, 36).cylinder("y", [0.5, 4.32, -3.6], 0.55, 0.42, RED, 36).cylinder("y", [0.5, 4.54, -3.6], 0.44, 0.03, TRIM, 30);
  m.cylinder("y", [0.7, 6.2, -0.3], 0.06, 2.7, DARK, 14).box([0.7, 6.7, -0.3], [0.07, 0.07, 1.5], DARK).box([0.7, 6.2, -0.3], [0.06, 0.06, 0.9], DARK).rounded([0.7, 7.6, -0.3], [0.16, 0.16, 0.16], paint("#ffd257", 0, 0.6), 2, 14, 10);
  m.cylinder("y", [0.1, 1.84, 3.7], 0.78, 0.2, GREY, 36).rounded([0.1, 2.24, 3.65], [1.3, 0.8, 1.5], DARK, 5, 28, 16).cylinder("z", [-0.14, 2.32, 5.2], 0.075, 2.0, TRIM, 18).cylinder("z", [0.34, 2.32, 5.2], 0.075, 2.0, TRIM, 18);
  // rail on the side of the round windows, lifebuoy, bollards, anchor
  for (let z = -4; z <= 2; z++) m.cylinder("y", [-1.55, 2.09, z], 0.026, 0.7, WHITE, 12); for (const y of [2.12, 2.43]) m.cylinder("z", [-1.55, y, -1], 0.026, 6.05, WHITE, 12);
  m.lathe("x", [-0.36, 2.5, -1.05], Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [0.24 + 0.07 * Math.cos(a), 0.07 * Math.sin(a)]; }), ORANGE, 34);
  for (const z of [-5.4, 2.7]) m.cylinder("y", [-1.1, 1.88, z], 0.09, 0.28, TRIM, 16).cylinder("y", [-1.1, 2.03, z], 0.13, 0.05, TRIM, 16);
  return { palette: ["#9eb3cc"], parts: [kit.body(m.build())] };
};
