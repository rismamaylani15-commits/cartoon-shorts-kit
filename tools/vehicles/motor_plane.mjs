// A home-made aeroplane, put together with the mesh builder and the finishes of threejs-worldgen, like helicopter.mjs. A frame of steel tube, a wing 8 m wide of old
// car covers, the wheels of sand carts, the engine and the handlebar of a motorcycle, a plastic chair. +Z is the nose, the wheels stand on y = 0, metres.
// The parts have their own names, so a film can take them off: cloth, engine, seat, prop, wheel_l, wheel_r, wheel_t (the mounts are <name>_mount_0).
export const motorPlane = ({ MeshBuilder, paint, kit }) => {
  const { BODY, TRIM, DARK, CHROME, GREY, TYRE, RIM } = kit, PI = Math.PI, m = new MeshBuilder(), W = 0.46, UP = 2.12, C = [paint("#cfd6dc"), paint("#c2ccd6"), paint("#d9dee0")], BLUE = paint("#2f7fc0"), PATCH = [paint("#e8a02c"), paint("#d8482c"), paint("#3f9a6c")], WOOD = paint("#a8672f"), TIP = paint("#f1e4c4"), RED = paint("#d8372c"), CAN = paint("#2f6fc4");
  const rod = (a, b, w = 0.05, s = BODY) => m.beam(a, b, w, s);
  // the frame: two sides that meet at the tail
  for (const s of [-1, 1]) {
    const x = s * W; rod([x, 0.42, 1.0], [x, 0.42, -0.85]); rod([x, 0.42, -0.85], [0, 1.02, -3.0]); rod([x, UP - 0.05, -0.62], [0, 1.18, -3.0]); rod([x, 0.42, 0.92], [x, UP, 0.5]); rod([x, 0.42, -0.72], [x, UP, -0.55]); rod([x, 0.42, 0.98], [s * 0.2, 0.62, 1.46]);
    for (const [k, l] of [[0.25, 0.45], [0.55, 0.72]]) { const a = [x * (1 - k), 0.42 + 0.6 * k, -0.85 - 2.15 * k], b = [x * (1 - l), UP - 0.05 - 0.89 * l, -0.62 - 2.38 * l]; rod(a, b, 0.034); }
    // the struts of the wing, the legs of the wheels
    rod([x, 0.44, 0.36], [s * 2.35, UP + 0.03, 0.34], 0.045); rod([x, 0.44, -0.4], [s * 2.35, UP + 0.03, -0.42], 0.045); rod([x, 0.42, 0.62], [s * 0.86, 0.22, 0.45], 0.055); rod([x, 0.42, 0.1], [s * 0.86, 0.22, 0.45], 0.045);
  }
  for (const z of [0.98, 0.1, -0.8]) rod([-W, 0.42, z], [W, 0.42, z], 0.045);
  rod([-W, UP, 0.5], [W, UP, 0.5]); rod([-W, UP, -0.55], [W, UP, -0.55]); m.cylinder("x", [0, 0.22, 0.45], 0.026, 1.72, GREY, 12);
  // spars and ribs of the wing, bare until the cloth is on
  const S = 4.0, lift = (x) => UP + 0.05 + 0.022 * Math.abs(x); for (const z of [0.5, -0.45]) for (const s of [-1, 1]) rod([0, lift(0), z], [s * S, lift(S), z], 0.05, GREY);
  const rib = (x, e, puff) => { const Q = [[0.66, 0], [0.58, 0.075], [0.36, 0.13], [0.05, 0.135], [-0.32, 0.095], [-0.74, 0.012], [-0.74, 0], [-0.3, -0.02], [0.2, -0.035], [0.55, -0.03]]; return Q.map(([z, y]) => [x, lift(x) + y + (y > 0.05 ? e - puff : y < -0.01 ? -e + puff * 0.7 : 0), z * (Math.abs(x) > 3.7 ? 0.93 : 1)]); };
  const N = 10; for (let i = 0; i <= N; i++) { const x = -S + (2 * S * i) / N, r = rib(x, -0.012, 0); for (let k = 0; k < r.length; k++) rod(r[k], r[(k + 1) % r.length], 0.02, GREY); }
  // tail skid and frame of the tail
  rod([0, 1.02, -2.9], [0, 0.18, -2.95], 0.045); rod([-1.15, 1.12, -3.02], [1.15, 1.12, -3.02], 0.035, GREY); rod([0, 1.0, -3.02], [0, 1.98, -3.12], 0.04, GREY);
  // handlebar: the grips are at x ±0.33, y 1.16, z 0.38
  rod([0, 0.44, 0.62], [0, 1.08, 0.44], 0.045, DARK); m.cylinder("x", [0, 1.12, 0.42], 0.02, 0.5, CHROME, 12); for (const s of [-1, 1]) { rod([s * 0.24, 1.12, 0.42], [s * 0.29, 1.16, 0.38], 0.034, CHROME); m.cylinder("x", [s * 0.33, 1.16, 0.38], 0.028, 0.13, TYRE, 14); }
  // a jerry can as the tank
  m.rounded([0, 0.72, -0.72], [0.34, 0.44, 0.24], CAN, 5, 24, 14).cylinder("y", [0.09, 0.97, -0.72], 0.035, 0.07, RED, 14);

  // the cloth: car covers, sewn, hanging a little between the ribs, patched
  const c = new MeshBuilder(), H = 4, rows = Array.from({ length: N * H + 1 }, (_, i) => rib(-S + (2 * S * i) / (N * H), 0.012, 0.02 * Math.sin((PI * (i % H)) / H)));
  c.surface(rows, (i, j) => { const k = Math.floor(i / H); return j === 0 ? BLUE : j === 2 && (i === 5 || i === 6) ? PATCH[0] : j === 3 && i === 29 ? PATCH[1] : j === 8 && (i === 33 || i === 34) ? PATCH[2] : j === 7 && i === 9 ? PATCH[1] : C[k % 3]; }, true, [BLUE, BLUE]);
  c.fin([[-1.2, -0.42], [1.2, -0.42], [1.05, 0.3], [-1.05, 0.3]], [0, 1.13, -3.02], [1, 0, 0], [0, 0, 1], 0.05, C[0]).fin([[-1.2, -0.47], [1.2, -0.47], [1.2, -0.4], [-1.2, -0.4]], [0, 1.13, -3.02], [1, 0, 0], [0, 0, 1], 0.054, BLUE);
  c.fin([[1.02, -2.72], [1.95, -3.05], [2.02, -3.42], [1.02, -3.46]], [0, 0, 0], [0, 1, 0], [0, 0, 1], 0.05, BLUE).fin([[1.35, -2.95], [1.6, -3.05], [1.6, -3.44], [1.35, -3.44]], [0, 0, 0], [0, 1, 0], [0, 0, 1], 0.056, C[2]);

  // the engine of a motorcycle: case, cylinder with its fins, carburettor, exhaust. Its own origin is the middle of the case
  const e = new MeshBuilder(); e.rounded([0, 0, 0], [0.36, 0.3, 0.44], GREY, 5, 28, 16).cylinder("x", [0.19, -0.01, 0.02], 0.115, 0.05, CHROME, 26).cylinder("x", [-0.19, -0.01, -0.03], 0.13, 0.05, DARK, 26).cylinder("x", [0.222, -0.01, 0.02], 0.05, 0.03, TRIM, 18);
  for (let i = 0; i < 7; i++) e.rounded([0, 0.17 + 0.032 * i, 0.03], [0.27 - 0.012 * (i === 6 ? 2 : 0), 0.016, 0.29], i % 2 ? CHROME : GREY, 6, 24, 6); e.rounded([0, 0.29, 0.03], [0.19, 0.25, 0.2], DARK, 5, 20, 10).rounded([0, 0.42, 0.03], [0.2, 0.09, 0.2], CHROME, 4, 20, 10);
  e.cylinder("x", [-0.17, 0.27, -0.08], 0.05, 0.14, DARK, 16).rounded([-0.27, 0.27, -0.08], [0.1, 0.15, 0.15], RED, 3, 18, 10).cylinder("z", [0, 0.02, 0.36], 0.04, 0.34, CHROME, 16);
  const pipe = [[0.06, 0.26, 0.16], [0.16, 0.16, 0.26], [0.24, -0.06, 0.24], [0.28, -0.14, 0.0], [0.3, -0.15, -0.3]]; for (let i = 0; i < 4; i++) e.beam(pipe[i], pipe[i + 1], 0.05, CHROME); e.cylinder("z", [0.3, -0.14, -0.52], 0.06, 0.5, CHROME, 20).cylinder("z", [0.3, -0.14, -0.78], 0.034, 0.05, DARK, 16);

  // a plastic chair without legs: the seat is 0.74 m high
  const q = new MeshBuilder(); q.rounded([0, 0.7, -0.1], [0.54, 0.09, 0.5], RED, 5, 28, 12); for (let i = -2; i <= 2; i++) q.rounded([0.105 * i, 0.98, -0.36], [0.075, 0.52, 0.045], RED, 5, 16, 10); q.rounded([0, 1.24, -0.37], [0.54, 0.09, 0.06], RED, 5, 24, 10); for (const s of [-1, 1]) for (const z of [0.06, -0.26]) q.beam([s * 0.2, 0.44, z], [s * 0.22, 0.68, z], 0.05, GREY); q.beam([-W, 0.44, 0.06], [W, 0.44, 0.06], 0.04, GREY).beam([-W, 0.44, -0.26], [W, 0.44, -0.26], 0.04, GREY);

  // the propeller, carved from wood, light tips
  const p = new MeshBuilder(), R = 0.7; for (const s of [-1, 1]) { const L = Array.from({ length: 9 }, (_, i) => { const u = i / 8, r = 0.04 + (R - 0.04) * u, w = 0.045 + 0.075 * Math.sin(PI * Math.min(1, 0.18 + 0.72 * u)) , a = s * (0.95 - 0.6 * u); return Array.from({ length: 12 }, (_, j) => { const t = (j / 12) * 2 * PI, x = w * Math.cos(t), y = (0.026 - 0.014 * u) * Math.sin(t); return [x * Math.cos(a) - y * Math.sin(a), s * r, x * Math.sin(a) + y * Math.cos(a)]; }); }); p.surface(L, (i) => (i > 6 ? TIP : WOOD), true, [WOOD, TIP]); }
  p.cylinder("z", [0, 0, 0], 0.085, 0.09, WOOD, 26).cylinder("z", [0, 0, 0.06], 0.05, 0.04, CHROME, 20);

  // the wheel of a sand cart: a fat tyre, a pressed rim
  const wheel = (r, w) => { const b = new MeshBuilder(); b.lathe("x", [0, 0, 0], Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * PI; return [r - w * 0.5 + w * 0.5 * Math.cos(a), w * 0.5 * Math.sin(a)]; }), TYRE, 34).cylinder("x", [0, 0, 0], r - w * 0.86, w * 0.5, BLUE, 28).cylinder("x", [0, 0, 0], r * 0.22, w * 0.9, RIM, 18); for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; b.cylinder("x", [0, r * 0.42 * Math.cos(a), r * 0.42 * Math.sin(a)], r * 0.09, w * 0.56, DARK, 12); } return b.build(); };
  const spin = (r) => ({ axis: 0, rate: 1 / r, by: "distance" });
  return { palette: ["#e8622a"], parts: [kit.body(m.build()),
    { name: "cloth", mesh: c.build(), mounts: [{ position: [0, 0, 0] }] },
    { name: "engine", mesh: e.build(), mounts: [{ position: [0, 0.76, 1.24] }] },
    { name: "seat", mesh: q.build(), mounts: [{ position: [0, 0, 0] }] },
    { name: "prop", mesh: p.build(), mounts: [{ position: [0, 0.78, 1.8], spin: { axis: 2, rate: 21, by: "time" } }] },
    { name: "wheel_l", mesh: wheel(0.22, 0.12), mounts: [{ position: [0.92, 0.22, 0.45], spin: spin(0.22) }] },
    { name: "wheel_r", mesh: wheel(0.22, 0.12), mounts: [{ position: [-0.92, 0.22, 0.45], spin: spin(0.22) }] },
    { name: "wheel_t", mesh: wheel(0.11, 0.07), mounts: [{ position: [0, 0.11, -2.98], spin: spin(0.11) }] }] };
};
