// Tetes kaca · THE CUT DROP: the drop as big as a house, cut in half. hard 0..1 the cold skin sets · cold 0..1 the inside cools and shrinks · pull 0..1 the threads are taut
// · crack [0..1 how far it runs, 0..1 how hard it is pinched shut]. All of it is one painted face on the cut, plus the glass shell behind it and the tail above.
import * as THREE from "three";
import { paintTex } from "../../kit/toon/tex";
import { patch, pen } from "../../kit/drawn/pen";
import { DROP_GLSL } from "./sets";
import { glass, glassModel } from "./glass";

/** the fist that never opens: a card in the middle of the drop */
const fist = (S: number) => {
  const t = paintTex("fist", 512, 512, [1, 1], (x) => {
    x.translate(256, 256);
    x.scale(300, 300);
    const c = "#ffe2ae",
      w = 0.034,
      shade = () => {
        const g = x.createLinearGradient(-0.3, -0.5, 0.4, 0.6);
        g.addColorStop(0.4, "rgba(214,96,52,0)");
        g.addColorStop(1, "rgba(214,96,52,0.6)");
        x.fillStyle = g;
        x.fillRect(-1, -1, 2, 2);
      };
    patch(x, () => x.roundRect(-0.5, -0.32, 0.98, 0.8, 0.3), c, w, shade);
    for (const i of [0, 1, 2, 3]) patch(x, () => x.roundRect(-0.53 + 0.255 * i, -0.52 + 0.03 * Math.abs(i - 1.2), 0.265, 0.56, 0.125), c, w, shade);
    patch(
      x,
      () => {
        x.moveTo(-0.52, 0.02);
        x.bezierCurveTo(-0.3, -0.04, 0.05, 0.0, 0.2, 0.06);
        x.bezierCurveTo(0.34, 0.12, 0.28, 0.33, 0.12, 0.32);
        x.bezierCurveTo(-0.1, 0.28, -0.3, 0.34, -0.5, 0.4);
        x.closePath();
      },
      c,
      w,
      shade,
    );
    pen(x, [0.06, 0.13], [0.16, 0.14], [0.19, 0.21], 0.018);
  });
  t.map.wrapS = t.map.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62 * S, 0.62 * S),
    new THREE.MeshBasicMaterial({ map: t.map, transparent: true, toneMapped: false }),
  );
  m.position.set(0, -0.42 * S, 0.06);
  m.renderOrder = 6;
  return m;
};
const F = `varying vec2 q; uniform float uT, uHard, uCold, uPull, uRun, uPinch, uGlow, uFront; ${DROP_GLSL}
float h1(float n){ return fract(sin(n * 91.7) * 4371.3); }
float inside(vec2 p){ float r = dr(p.y), e = 0.01, s = (dr(p.y + e) - dr(p.y - e)) / (2.0 * e); float a = (r - abs(p.x)) / sqrt(1.0 + s * s); float b = 1.0 - abs(p.y), k = 0.16, h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float band(float d, float w){ float f = fwidth(d) + 1e-5; return 1.0 - smoothstep(w - f, w + f, abs(d)); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 u = b - a; return length(p - a - u * clamp(dot(p - a, u) / dot(u, u), 0.0, 1.0)); }
void main(){
  vec2 p = q; float d = inside(p); if (d < 0.0) discard;
  float skin = 0.115, beat = 0.5 + 0.5 * sin(uT * 5.0);
  vec2 c = vec2(0.0, -0.42); float ang = atan(p.x - c.x, p.y - c.y), rad = length((p - c) * vec2(1.0, 0.72));
  // the inside: molten, then amber, drawing itself together
  float core = d - skin - 0.05 * uCold; vec3 hot = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.86, 0.42), smoothstep(0.42, 0.05, rad + 0.02 * sin(ang * 5.0 + uT * 1.4)));
  hot = mix(hot, vec3(1.0, 0.95, 0.72), smoothstep(0.17, 0.05, rad));
  vec3 amber = mix(vec3(0.90, 0.40, 0.27), vec3(1.0, 0.68, 0.36), smoothstep(0.42, 0.08, rad)); vec3 col = mix(hot, amber, uCold);
  // threads from the skin to the fist in the middle, taut: they pull it inwards
  float n = 30.0, th = abs(fract(ang / 6.28318 * n) - 0.5) / n * 6.28318 * rad, wob = 0.004 * sin(rad * 30.0 - uT * 9.0) * (1.0 - uPull);
  col = mix(col, vec3(0.36, 0.12, 0.10), uPull * (1.0 - smoothstep(0.0075, 0.0105, th + wob)) * smoothstep(0.17, 0.2, rad) * 0.75);
  col = mix(col, vec3(1.0, 0.95, 0.80), uPull * (1.0 - smoothstep(0.0040, 0.0065, th + wob)) * smoothstep(0.17, 0.2, rad));
  // the skin: melted at first, then hard, pale and bright
  float in_skin = 1.0 - smoothstep(skin - 0.004, skin + 0.004, d);
  vec3 ice = mix(vec3(0.62, 0.89, 0.95), vec3(0.93, 1.0, 1.0), smoothstep(0.0, skin, d)); ice = mix(ice, vec3(1.0), 0.7 * step(0.86, fract(p.y * 7.0 + abs(p.x) * 5.0)));
  col = mix(col, mix(vec3(1.0, 0.62, 0.26), ice, uHard), in_skin);
  float ink = max(band(d, 0.012), band(d - skin, 0.0065) * max(uHard, 0.25)); 
  // a crack from the right side, a black zigzag with a white edge; pinched, it closes from its end
  vec2 a = vec2(dr(-0.12) + 0.01, -0.12); float cr = 1.0, L = uRun * (1.0 - uPinch);
  for (int i = 0; i < 4; i++) { float k0 = float(i) / 4.0; if (k0 >= L) break; float k1 = min(L, k0 + 0.25);
    vec2 u = a + vec2(-0.30 * k0, 0.05 * (mod(float(i), 2.0) * 2.0 - 1.0) * step(0.01, k0)); vec2 e = a + vec2(-0.30 * (k0 + 0.25), 0.05 * (1.0 - mod(float(i), 2.0) * 2.0)); cr = min(cr, seg(p, u, mix(u, e, (k1 - k0) / 0.25)) / (1.0 - 0.7 * k0)); }
  col = mix(col, vec3(1.0), 1.0 - smoothstep(0.020, 0.026, cr)); ink = max(ink, 1.0 - smoothstep(0.009, 0.013, cr));
  col = mix(col, vec3(0.17, 0.09, 0.12), ink);
  // shattered from the tail down to p.y = uFront
  if (p.y > uFront) { vec2 w = p * 7.0; w += 0.6 * sin(w.yx * 1.7); vec2 z = abs(fract(w + 0.5 * floor(w.yx)) - 0.5); col = mix(mix(col, vec3(0.95, 0.99, 1.0), 0.6), vec3(0.1, 0.3, 0.42), 0.8 * (1.0 - smoothstep(0.04, 0.11, min(z.x, z.y)))); col = mix(vec3(1.0), col, smoothstep(0.0, 0.05, p.y - uFront)); }
  col += uGlow * vec3(1.0, 0.72, 0.25) * (0.25 + 0.25 * beat) * smoothstep(-0.2, 0.95, p.y);
  gl_FragColor = vec4(col, 1.0); }`;
/** S = metres of half its length. It stands on its round end, the tail goes up; origin = the middle of the drop */
export const cutDrop = (S = 1.75) => {
  const g = new THREE.Group(),
    k = S / 0.12,
    u = {
      uT: { value: 0 },
      uHard: { value: 1 },
      uCold: { value: 0.5 },
      uPull: { value: 1 },
      uRun: { value: 0 },
      uPinch: { value: 0 },
      uGlow: { value: 0 },
      uFront: { value: 9 },
    },
    face = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * S, 2 * S),
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: "varying vec2 q; void main(){ q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: F,
        side: THREE.DoubleSide,
      }),
    ),
    m = glass({ a: 0.55, rim: 0.8 }),
    shell = glassModel("glass_drop", m, { line: 0.01 });
  shell.scale.setScalar(k);
  shell.rotation.z = Math.PI / 2; // tail up
  shell.scale.z = k * 0.9;
  shell.position.z = -0.02;
  face.position.z = 0.03;
  face.renderOrder = 5;
  // only the back half of the shell: the front is cut away
  (m as THREE.ShaderMaterial).fragmentShader = (m as THREE.ShaderMaterial).fragmentShader.replace(
    "void main(){",
    "void main(){ if (o.z > 0.0 && o.x < 0.112) discard;",
  );
  const hand = fist(S);
  g.add(shell, face, hand);
  g.userData = { u, glass: m, shell, hand };
  return g;
};
