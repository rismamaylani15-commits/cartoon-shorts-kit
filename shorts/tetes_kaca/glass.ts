// Tetes kaca · GLASS: clear toon glass. The middle is thin and pale, the rim gathers colour and ends in a dark line (glass has no ink hull: it would show through),
// two hard white windows of light sit on it. `hot` 0..1 turns it to molten orange.
import * as THREE from "three";
import { rgb } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";

const V = `varying vec3 n, v; varying vec3 o; void main(){ vec4 q = vec4(position, 1.0); vec3 r = normal;
#ifdef USE_INSTANCING
  q = instanceMatrix * q; r = mat3(instanceMatrix) * r;
#endif
  vec4 m = modelViewMatrix * q; n = normalize(normalMatrix * r); v = normalize(-m.xyz); o = position; gl_Position = projectionMatrix * m; }`,
  F = `varying vec3 n, v, o; uniform vec3 uC, uD, uI; uniform float uA, uHot, uThin, uX;
void main(){ float k = abs(dot(normalize(n), normalize(v))), f = 1.0 - k;
  vec3 c = mix(uC, uD, smoothstep(0.25, 0.9, f)); float a = mix(uA, 0.92, smoothstep(0.1, 0.85, f));
  c += 0.35 * smoothstep(0.35, 0.0, abs(f - 0.55)) * (1.0 - uHot);
  vec3 h = mix(vec3(1.0, 0.93, 0.62), vec3(1.0, 0.36, 0.06), smoothstep(0.1, 0.95, f)); c = mix(c, h, uHot); a = mix(a, 1.0, uHot);
  float w = max(smoothstep(0.955, 0.965, dot(n, normalize(vec3(-0.5, 0.62, 0.62)))), 0.75 * smoothstep(0.975, 0.985, dot(n, normalize(vec3(0.55, -0.5, 0.66)))));
  c = mix(c, vec3(1.0), w * (1.0 - 0.6 * uHot)); a = max(a, w);
  float ink = smoothstep(0.70, 0.82, f) * uThin; c = mix(c, mix(uI, vec3(0.45, 0.08, 0.02), uHot), ink); a = max(a, ink);
  // shattering: behind the front x = uX the glass is a net of white cracks, the front itself shines
  float e = o.x - uX; if (e > 0.0) { vec2 g = vec2(o.x * 60.0, atan(o.y, o.z) * 2.6); g += 0.6 * sin(g.yx * 1.7); vec2 q = abs(fract(g + 0.5 * floor(g.yx)) - 0.5); float net = 1.0 - smoothstep(0.03, 0.10, min(q.x, q.y));
    c = mix(mix(c, vec3(0.93, 0.98, 1.0), 0.75), uI * 0.8, 0.75 * net); a = max(a, 0.93); c = mix(c, vec3(1.0), 1.0 - smoothstep(0.0, 0.022, e)); }
  gl_FragColor = vec4(c, a); }`;
export const glass = (o: { color?: string; deep?: string; ink?: string; a?: number; hot?: number; rim?: number } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: V,
    fragmentShader: F,
    transparent: true,
    uniforms: {
      uC: { value: rgb(o.color ?? "#c9f4fb") },
      uD: { value: rgb(o.deep ?? "#2fa9c9") },
      uI: { value: rgb(o.ink ?? "#123b4c") },
      uA: { value: o.a ?? 0.5 },
      uHot: { value: o.hot ?? 0 },
      uThin: { value: o.rim ?? 1 },
      uX: { value: 9 },
    },
  });
/** a Sculta thing whose parts named in `paint` are glass; the hull behind them goes, the thin lines on their edges stay */
export const glassModel = (
  name: string,
  m: THREE.ShaderMaterial,
  o: { px?: number; line?: number; angle?: number; hide?: string[]; names?: string[] } = {},
) => {
  const g = model(name, { px: o.px ?? 3, line: o.line ?? 1.4, angle: o.angle ?? 50, hide: o.hide });
  g.traverse((q) => {
    if (!(o.names ?? ["glass", "crystal"]).includes(q.userData.paint)) return;
    (q as THREE.Mesh).material = m;
    q.renderOrder = 3;
    q.children.filter((c) => c.userData.isInk && !(c as unknown as { isLineSegments2?: boolean }).isLineSegments2).forEach((c) => q.remove(c));
  });
  return g;
};
/** the drop: parts "drop", "tail", "tip"; the material is userData.glass */
export const glassDrop = () => {
  const m = glass(),
    g = new THREE.Group().add(glassModel("glass_drop", m, { line: 0.01 }));
  g.userData.glass = m;
  return g;
};
