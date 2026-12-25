// A small round helicopter, put together with the mesh builder and the finishes of threejs-worldgen (its fleet has aeroplanes and fans, but no helicopter).
// The same shape of data as its buildVehicle(): palette and parts with mounts. +Z is the nose, the skids stand on y = 0, metres.
export const helicopter = ({ MeshBuilder, paint, kit }) => {
  const { BODY, GLASS, TRIM, DARK, CHROME, WHITE, GREY, TAIL } = kit, PI = Math.PI, N = 32, m = new MeshBuilder();
  // the hull: [z, half width, top, bottom], a smooth curve through them
  const S = [[-1.45, 0.17, 1.64, 1.3], [-1.05, 0.42, 1.88, 1.02], [-0.5, 0.7, 2.03, 0.76], [0, 0.83, 2.08, 0.62], [0.5, 0.85, 2.05, 0.56], [1, 0.76, 1.92, 0.58], [1.45, 0.58, 1.68, 0.66], [1.75, 0.37, 1.45, 0.78], [1.9, 0.19, 1.28, 0.9], [1.96, 0.02, 1.1, 1.06]];
  const at = (u) => { const i = Math.min(S.length - 2, Math.floor(u)), f = u - i, p = (k) => S[Math.min(S.length - 1, Math.max(0, k))]; return S[0].map((_, c) => { const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }); };
  const R = 54, rows = Array.from({ length: R + 1 }, (_, i) => { const [z, w, top, bot] = at((i / R) * (S.length - 1)); return Array.from({ length: N }, (_, j) => { const a = (j / N) * 2 * PI; return [Math.max(0.01, w) * Math.cos(a), (top + bot) / 2 + ((top - bot) / 2) * Math.sin(a), z]; }); });
  m.surface(rows, (i, j) => {
    const z = (rows[i][j][2] + rows[i + 1][j][2]) / 2, y = (rows[i][j][1] + rows[i][(j + 1) % N][1]) / 2, x = Math.abs(rows[i][j][0] + rows[i][(j + 1) % N][0]) / 2;
    if (z > 0.42 && y > 1.02 - 0.1 * (z - 0.42) && !(x < 0.05 && y > 1.3) && !(z > 0.42 && z < 0.5)) return GLASS; // the bubble, a bar down its middle
    if (z > -0.4 && z < 0.24 && y > 1.24 && y < 1.82) return GLASS; // side windows
    return y < 0.98 && y > 0.84 ? WHITE : BODY;
  }, true, [BODY, null]);
  // engine cowl, mast
  m.rounded([0, 2.08, -0.42], [0.74, 0.46, 1.3], BODY, 3, 24, 14).rounded([0, 2.12, 0.28], [0.44, 0.22, 0.12], DARK, 3, 16, 8);
  m.lathe("y", [0, 2.28, 0.02], [[0.16, 0], [0.1, 0.1], [0.06, 0.14], [0.06, 0.34]], TRIM, 20).lathe("z", [0.24, 2.1, -1.12], [[0.0, 0.16], [0.09, 0.16], [0.09, -0.14], [0.07, -0.14], [0.07, 0.1], [0, 0.1]], CHROME, 18);
  // tail boom, stabiliser, fin, bumper
  m.surface(Array.from({ length: 13 }, (_, i) => { const u = i / 12, r = 0.18 - 0.1 * u; return Array.from({ length: 20 }, (_, j) => [r * Math.cos((j / 20) * 2 * PI), 1.47 + 0.16 * u + r * Math.sin((j / 20) * 2 * PI), -1.3 - 2.75 * u]); }), (i) => (i === 8 || i === 9 ? WHITE : BODY), true, [null, BODY]);
  m.fin([[-0.72, -0.17], [0.72, -0.17], [0.66, 0.17], [-0.66, 0.17]], [0, 1.6, -3.3], [1, 0, 0], [0, 0, 1], 0.05, WHITE);
  m.fin([[1.5, -3.72], [2.42, -4.18], [2.42, -4.42], [1.62, -4.16]], [0, 0, 0], [0, 1, 0], [0, 0, 1], 0.07, BODY).fin([[1.6, -3.85], [1.18, -4.1], [1.18, -4.26], [1.6, -4.12]], [0, 0, 0], [0, 1, 0], [0, 0, 1], 0.06, WHITE);
  m.rounded([0, 2.46, -4.3], [0.1, 0.1, 0.1], TAIL, 2, 12, 8).cylinder("x", [0.08, 1.68, -4.0], 0.045, 0.2, TRIM, 14);
  // skids, door seam, hook
  for (const s of [-1, 1]) {
    m.cylinder("z", [s * 0.78, 0.05, 0.1], 0.05, 2.5, GREY, 14).beam([s * 0.78, 0.05, 1.33], [s * 0.78, 0.24, 1.62], 0.09, GREY);
    for (const z of [-0.55, 0.75]) m.beam([s * 0.78, 0.07, z], [s * 0.42, 0.74, z], 0.075, GREY);
    m.rounded([s * 0.83, 1.12, -0.28], [0.04, 0.05, 0.17], CHROME, 3, 12, 8);
  }
  m.rounded([0, 0.62, 1.2], [0.2, 0.14, 0.2], paint("#fff1c4", 0, 1, 1), 2, 14, 8).tube("z", [0, 0.44, 0.02], 0.1, 0.055, 0.05, CHROME, 18);
  /** n blades round an axis, `lead` red at their tips */
  const blades = (axis, r, n, w, th) => { const b = new MeshBuilder(), h = axis === "y" ? [0, 1, 0] : [1, 0, 0]; b.cylinder(axis, [0, 0, 0], r * 0.055, th * 5, TRIM, 18); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, u = axis === "y" ? [Math.cos(a), 0, Math.sin(a)] : [0, Math.cos(a), Math.sin(a)], v = [h[1] * u[2] - h[2] * u[1], h[2] * u[0] - h[0] * u[2], h[0] * u[1] - h[1] * u[0]]; b.fin([[0.03 * r, -w * 0.7], [0.86 * r, -w], [0.86 * r, w], [0.03 * r, w * 0.7]], [0, 0, 0], u, v, th, DARK).fin([[0.86 * r, -w], [r, -w * 0.8], [r, w * 0.8], [0.86 * r, w]], [0, 0, 0], u, v, th, paint("#d8342a")); } return b.build(); };
  return { palette: ["#ee7a1c"], parts: [kit.body(m.build()),
    { name: "rotor", mesh: blades("y", 3.0, 3, 0.11, 0.03), mounts: [{ position: [0, 2.62, 0.02], spin: { axis: 1, rate: 23, by: "time" } }] },
    { name: "tail_rotor", mesh: blades("x", 0.52, 4, 0.05, 0.02), mounts: [{ position: [0.2, 1.68, -4.0], spin: { axis: 0, rate: 31, by: "time" } }] }] };
};
