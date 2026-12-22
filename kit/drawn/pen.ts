// KIT · DRAWN. The pen of the drawn characters. Everything is in D (head width = 1), y down, on a 2D canvas.
export type Ctx = CanvasRenderingContext2D;
export type P2 = [number, number];
export const LINE = "#2b1a20"; // measured: warm near-black, never pure black

/** brush stroke through a curve (a, control c, b), thick in the middle: brows, lids, mouth lines */
export const pen = (x: Ctx, a: P2, c: P2, b: P2, w: number, ends = 0.45) => {
  let nx = -(b[1] - a[1]),
    ny = b[0] - a[0];
  const l = Math.hypot(nx, ny) || 1;
  nx /= l;
  ny /= l;
  x.beginPath();
  x.moveTo(...a);
  x.quadraticCurveTo(c[0] + nx * w, c[1] + ny * w, ...b);
  x.quadraticCurveTo(c[0] - nx * w, c[1] - ny * w, ...a);
  x.closePath();
  x.fill();
  x.lineCap = "round";
  x.lineWidth = w * ends;
  x.beginPath();
  x.moveTo(...a);
  x.quadraticCurveTo(...c, ...b);
  x.stroke();
};
/** a closed shape with the outline of the reference: ink all round, flat colour inside, then what `inside` paints, clipped to it */
export const patch = (x: Ctx, path: () => void, fill: string, w = 0.032, inside?: () => void) => {
  x.save();
  x.lineJoin = "round";
  x.lineCap = "round";
  x.strokeStyle = LINE;
  x.lineWidth = w * 2;
  x.beginPath();
  path();
  x.stroke();
  x.fillStyle = fill;
  x.beginPath();
  path();
  x.fill();
  if (inside) {
    x.beginPath();
    path();
    x.clip();
    inside();
  }
  x.restore();
};
export const poly = (x: Ctx, p: P2[]) => {
  p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
  x.closePath();
};
export const disc = (x: Ctx, cx: number, cy: number, rx: number, ry = rx, rot = 0) => {
  x.moveTo(cx + rx * Math.cos(rot), cy + rx * Math.sin(rot));
  x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
};
/** painted light over a shape: soft and pale at the upper left, darker at the lower right */
export const sheen = (x: Ctx, x0: number, y0: number, x1: number, y1: number, hi = 0.28, lo = 0.3) => {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(255,244,230,${hi})`);
  g.addColorStop(0.38, "rgba(255,244,230,0)");
  g.addColorStop(0.55, "rgba(30,8,30,0)");
  g.addColorStop(1, `rgba(30,8,30,${lo})`);
  x.fillStyle = g;
  x.fillRect(-2, -2, 4, 4);
};
