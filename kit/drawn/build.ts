// KIT · DRAWN · CHARACTER. A drawn character of the reference, posed by the kit's own Pose3: the head, the hat, the face and the painted
// bean are drawn with the pen on two cards that face the camera; the arms and legs are ink lines in 3D, so hands really hold things and
// feet really stand. The limbs on the far side are paler. Units: D (put the group in a <group scale={D_SCALE}>).
//   const g = buildDrawn(pose, NAVY, { cam: camInD, k: pixelsPerD });
import * as THREE from "three";
import { DIM, solvePose, type Face, type Pose3, type V3 } from "../character/skeleton";
import { ENV_GLSL, LOOK_GLSL, STYLE, U, hex, look, mixHex, rgb } from "../toon/look";
import { drawBody, type BodyPlan } from "./body";
import { drawFeatures, type FaceWear } from "./face";
import { drawHat, hatBack, hatDrop, type Hat } from "./hats";
import { FACE, HEAD, edgeAt, headPath } from "./head";
import { HAIR, drawHair } from "./hair";
import { LINE, type Ctx, type P2 } from "./pen";

/** proportions measured on the reference: body 0.92 D under the chin, legs 1.2 D, arms 0.95 D */
export const DRAWN_DIM: typeof DIM = {
  ...DIM,
  spineLen: 1.14,
  chin: 0.92,
  thigh: 0.62,
  shin: 0.6,
  upperArm: 0.5,
  forearm: 0.46,
  stroke: 0.03,
  hand: 0.066,
  foot: 0.17,
  shoulderS: 0.79,
  shoulderX: 0.215,
  hipS: 0.06,
  hipX: 0.125,
};

export interface DrawnStyle {
  hats: Hat[];
  body: BodyPlan;
  wear?: FaceWear;
  skin?: string;
  /** bare face: eyes and mouth further apart for a big head … */ faceScale?: number;
  /** ink of the limbs when they are not black (bare or sleeved arms) */ sleeve?: string;
  /** against a grown-up (1): 0.72 = a child. He is drawn smaller round his hips, so a film lowers them by (1 - size) of their height */ size?: number;
}
export interface DrawnEnv {
  cam: V3;
  /** from where the light comes (world direction): the crescent on the head and the shade of the body turn away from it. Left out = from the upper left of the picture */ light?: V3;
  /** canvas pixels per D: about the size of one D on the final picture */ k?: number;
}

const CARD_V = /* glsl */ `varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const CARD_F = /* glsl */ `uniform sampler2D uMap; uniform vec3 uL, uS, uR, uU, uF; uniform vec2 uAway; uniform float uMask, uLamp; varying vec2 vUv; varying vec3 vWp;
${LOOK_GLSL}
${ENV_GLSL}
void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.04) discard; if (uMask > 0.5) { gl_FragColor = vec4(vec3(-1.0), t.a); return; } vec2 p = vUv * 2.0 - 1.0; vec3 c = t.rgb * mix(uL, uS, smoothstep(-0.1, 0.75, dot(p, uAway)));
  if (uEnvK > 0.0) { vec3 e = max(envSoft(normalize(uF)), vec3(0.05)); c *= mix(vec3(1.0), e / max(e.r, max(e.g, e.b)), 0.25 * uEnvK); }   // only the tint of the place on that side: a drawing stays flat and bright
  vec3 N = normalize(uR * p.x * 1.5 + uU * p.y * 1.5 + uF); vec3 g = glows(t.rgb, vWp, N) * 0.8;
  if (uLamp > 0.5) { float m = max(max(g.r, g.g), max(g.b, 1e-3)); g *= min(1.0, 0.8 / m); m = min(m, 0.8); float ink = smoothstep(0.1, 0.45, dot(t.rgb, vec3(0.3, 0.59, 0.11))); c *= mix(vec3(1.0), g / m, 0.42 * min(1.0, m / 0.45)); c += 1.6 * ink * g * (1.0 - min(c, 1.0)); }   // a white face takes the colour of the fire and keeps its crescent; the ink stays ink, also a hand's breadth from the lamp (0.8)
  else c += g;
  gl_FragColor = vec4(fogged(c, vWp, 1.0), t.a); }`;
const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); // seen by the sun only: the head and the body throw their shadow
const HEAD_GEO = new THREE.SphereGeometry(0.5, 20, 14),
  CARD_GEO = new THREE.PlaneGeometry(1, 1),
  BALL = new THREE.SphereGeometry(1, 14, 10);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ss = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

/** the painter's shade on every head: a flat face and one soft lavender crescent along the outline, low on the right (about 0.05 D deep, then
 *  0.09 D of fade), measured on ten heads of the reference in day, street, night and dusk light. The light part is a smaller copy of the
 *  face's own edge moved up and left, so the crescent follows full cheeks; it stays on the right of the picture when the head tilts. */
const CRESCENT = { move: [-0.057, -0.058] as P2, inset: 0.0165, soft: 0.047, color: "#e8e2f1" };
/** an open mouth pushes the chin down, and the beard with it */
const CHIN = (f: Face) => (f.mouth === "talk" ? 0.4 * (f.talk?.h ?? 0) : f.mouth === "laugh" ? 0.045 * clamp(f.mouthOpen ?? 0.8) : f.mouth === "o" ? 0.02 : 0);
const paintHead = (x: Ctx, pose: Pose3, st: DrawnStyle, rel: number, tilt: number, rim?: string, light?: P2) => {
  const s = Math.sin(rel),
    c = Math.cos(rel),
    skin = st.skin ?? "#fcf7f3",
    front = ss(-0.45, -0.05, c);
  st.hats.forEach((h) => hatBack(x, h, s, { swing: pose.head?.hair?.[0] ?? 0, up: pose.head?.hair?.[1] ?? 0 }));
  x.fillStyle = LINE;
  x.beginPath();
  headPath(x, HEAD, 0, [0, 0], pose.face.cheeks);
  x.fill();
  x.save();
  x.beginPath();
  headPath(x, FACE, 0, [0, 0], pose.face.cheeks);
  x.clip();
  const { inset, soft, color } = CRESCENT,
    move: P2 = light ? [0.0813 * light[0], -0.0813 * light[1]] : CRESCENT.move,
    dark = rgb(skin).multiply(rgb(color)),
    onScreen = ([a, b]: P2): P2 => [a * Math.cos(tilt) + b * Math.sin(tilt), b * Math.cos(tilt) - a * Math.sin(tilt)], // undoes the head's tilt
    to = onScreen(move);
  x.fillStyle = hex(dark);
  x.fillRect(-1, -1, 2, 2);
  for (let k = 1 / 16; k <= 1; k += 1 / 16) {
    x.fillStyle = hex(dark.clone().lerp(rgb(skin), ss(0, 1, k)));
    x.beginPath();
    headPath(x, FACE, inset + soft * (2 * k - 1), to, pose.face.cheeks);
    x.fill();
  }
  const back = st.hats.find((h) => h.t === "hair") as { color: string } | undefined, under = st.hats.find((h) => h.t === "blangkon") as { hair?: string } | undefined;
  if (front < 0.99 && st.hats.length) { // seen from behind: hair down to the neck, no empty face
    x.globalAlpha = 1 - front; x.fillStyle = back?.color ?? under?.hair ?? "#33262a"; x.fillRect(-1, -1, 2, 2);
    x.strokeStyle = "rgba(255,226,200,0.16)"; x.lineWidth = 0.014; x.lineCap = "round";
    for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(0.05 * i, -0.3); x.quadraticCurveTo(0.125 * i, 0, 0.085 * i, 0.34 - 0.012 * i * i); x.stroke(); }
    x.globalAlpha = 1;
  }
  if (rim) {
    const g = x.createLinearGradient(...onScreen([0, -0.3]), ...onScreen([0, 0.4])); // a low sun lights the face from below: violet on top
    g.addColorStop(0, "#e6ebff");
    g.addColorStop(1, "#ffffff");
    x.globalCompositeOperation = "multiply";
    x.fillStyle = g;
    x.fillRect(-1, -1, 2, 2);
    x.globalCompositeOperation = "source-over";
    x.strokeStyle = rim;
    x.lineWidth = 0.04;
    x.lineCap = "butt";
    for (const [a, b] of [
      [0.22, 0.95],
      [2.15, 2.75],
    ]) {
      x.beginPath();
      for (let i = 0; i <= 12; i++) x.lineTo(...edgeAt(FACE, a + ((b - a) * i) / 12, 0, [0, 0], pose.face.cheeks));
      x.stroke();
    }
  }
  x.restore();
  if (front > 0.01) {
    x.save();
    x.globalAlpha = front;
    x.beginPath();
    headPath(x, HEAD, -0.02, [0, 0], pose.face.cheeks);
    x.clip();
    drawFeatures(
      x,
      pose.face,
      st.wear ?? {},
      0.2 * clamp(s * 1.15, -1, 1),
      hatDrop(st.hats) + (pose.head?.faceY ?? 0),
      0.72 + 0.28 * Math.max(0, c),
      skin,
    );
    x.restore();
    const bd = st.wear?.beard;
    if (bd && (STYLE.toy || typeof bd !== "string")) { x.save(); x.globalAlpha = front; drawHair(x, typeof bd === "string" ? "jaw" : bd.style, typeof bd === "string" ? bd : bd.color, s, { swing: pose.head?.hair?.[0] ?? 0, up: pose.head?.hair?.[1] ?? 0, dx: 0.2 * clamp(s * 1.15, -1, 1), low: hatDrop(st.hats) * 0.5 + CHIN(pose.face) }, "beard"); x.restore(); }
  }
  const hy = pose.head?.hatY ?? 0,
    ht = pose.head?.hatTilt ?? 0;
  x.save();
  x.translate(0, -hy);
  x.rotate(ht);
  const [hs, up] = pose.head?.hair ?? [0, 0];
  st.hats.forEach((h) => {
    if (h.t !== "hair" || h.style in HAIR || (!hs && !up)) return drawHat(x, h, s, { swing: hs, up });
    x.save();
    x.transform(1, 0, hs, 1, 0.2 * hs, 0); // leans over the brow: the tips move most
    x.transform(1, 0, 0, 1 + 0.1 * up, 0, 0.02 * up);
    drawHat(x, h, s, { swing: hs, up });
    x.restore();
  });
  x.restore();
  if (front > 0.01 && pose.face.cigar) {
    const l = pose.face.cigar.side ?? 1;
    x.save();
    x.translate(0.25 * s + l * 0.05, 0.185);
    x.rotate(l * 0.12 + (pose.face.cigar.ang ?? 0));
    x.fillStyle = LINE;
    x.beginPath();
    x.roundRect(l > 0 ? 0 : -0.21, -0.026, 0.21, 0.052, 0.02);
    x.fill();
    x.fillStyle = pose.face.cigar.kind === "cigar" ? "#8a4f2b" : "#fdfaf4";
    x.beginPath();
    x.roundRect(l > 0 ? 0.008 : -0.202, -0.015, 0.192, 0.03, 0.012);
    x.fill();
    x.restore();
  }
};

/** a limb: straight pieces with a round bend at the joint */
const bend = (a: THREE.Vector3, j: THREE.Vector3, b: THREE.Vector3, k = 0.62) => {
  const p: THREE.Vector3[] = [a.clone()],
    A = j.clone().lerp(a, k),
    B = j.clone().lerp(b, k);
  for (let i = 1; i < 3; i++) p.push(a.clone().lerp(A, i / 3));
  for (let i = 0; i <= 8; i++) {
    const t = i / 8,
      u = 1 - t;
    p.push(
      A.clone()
        .multiplyScalar(u * u)
        .addScaledVector(j, 2 * u * t)
        .addScaledVector(B, t * t),
    );
  }
  for (let i = 1; i < 3; i++) p.push(B.clone().lerp(b, i / 3));
  p.push(b.clone());
  return p;
};

/** the axes of the cards: towards the camera, to picture right, up */
const facing = (pose: Pose3, cam: THREE.Vector3) => {
  const F = cam
      .clone()
      .sub(new THREE.Vector3(pose.hips[0], pose.hips[1] + 0.6, pose.hips[2]))
      .normalize(),
    R = new THREE.Vector3(0, 1, 0).cross(F);
  if (R.lengthSq() < 1e-6) R.set(1, 0, 0);
  R.normalize();
  return { F, R, Uc: F.clone().cross(R) };
};
/** a point of the drawn head in the world (D): (0, 0) its middle, x to picture right, y down, `out` D nearer to the camera on the same pixel; and where the mouth is.
 *  For a hand that brings something to the mouth, or a thing that lands on the head. */
export const headAt = (pose: Pose3, st: DrawnStyle, camD: V3) => {
  const cam = new THREE.Vector3(...camD),
    { F, R, Uc } = facing(pose, cam),
    jt = solvePose(pose, F, DRAWN_DIM),
    tilt = Math.atan2(jt.headAxis.dot(R), jt.headAxis.dot(Uc)),
    rel = pose.turn + (pose.head?.turn ?? 0) - Math.atan2(F.x, F.z),
    dy = hatDrop(st.hats) + (pose.head?.faceY ?? 0);
  return {
    tilt,
    mouth: [0.25 * clamp(Math.sin(rel) * 1.15, -1, 1), 0.182 + dy * 1.1] as P2,
    at: (x: number, y: number, out = 0): V3 => {
      const c = Math.cos(tilt),
        s = Math.sin(tilt),
        p = jt.head
          .clone()
          .addScaledVector(R, x * c - y * s)
          .addScaledVector(Uc, -(x * s + y * c));
      return p.addScaledVector(cam.clone().sub(p).normalize(), 0.1 + out).toArray() as V3;
    },
  };
};

export const buildDrawn = (pose: Pose3, st: DrawnStyle, env: DrawnEnv): THREE.Group => {
  const M = DRAWN_DIM,
    group = new THREE.Group(),
    trash: { dispose(): void }[] = [],
    cam = new THREE.Vector3(...env.cam),
    K = clamp(env.k ?? 320, 60, 900);
  const { F, R, Uc } = facing(pose, cam);
  // where the light stands on the picture (x right, y up), never from below: the crescent stays a shade, it does not become a beard of light
  const light = ((l?: V3): P2 | undefined => { if (!l) return; const q = new THREE.Vector3(...l), x = q.dot(R), y = Math.max(q.dot(Uc), 0.3 * Math.abs(x) + 0.12), h = Math.hypot(x, y); return [x / h, y / h]; })(env.light);
  const jt = solvePose(pose, F, M),
    to2 = (p: THREE.Vector3, o: THREE.Vector3): P2 => {
      const d = p.clone().sub(o);
      return [d.dot(R), -d.dot(Uc)];
    };
  const camAz = Math.atan2(F.x, F.z),
    bodyRel = pose.turn - camAz,
    headRel = pose.turn + (pose.head?.turn ?? 0) - camAz;
  /** moves a point towards the camera (D): it stays on the same pixel */
  const lift = (p: THREE.Vector3, d: number) => p.clone().addScaledVector(cam.clone().sub(p).normalize(), d);
  const near = LINE,
    far = mixHex("#75606c", look.character.ink, 0.12),
    tint = rgb(look.character.light),
    ink = (k: number) => {
      const v = rgb(mixHex(look.character.ink || near, far, k * 0.85));
      if (k > 0) v.multiply(tint.clone().lerp(new THREE.Vector3(1, 1, 1), 0.3));
      return new THREE.Color().setRGB(v.x, v.y, v.z, THREE.SRGBColorSpace);
    };

  /** flat: the light does not shade it (the head: its crescent is painted) */
  const card = (o: THREE.Vector3, size: number, order: number, pale: number, flat: boolean, paint: (x: Ctx) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = Math.max(32, Math.round(size * K));
    const x = c.getContext("2d")!,
      k = c.width / size;
    x.setTransform(k, 0, 0, k, c.width / 2, c.width / 2);
    paint(x);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.ShaderMaterial({
      vertexShader: CARD_V,
      fragmentShader: CARD_F,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: tex },
        uL: { value: rgb(mixHex(look.character.light, "#ffffff", pale)) },
        uS: { value: rgb(mixHex(flat ? look.character.light : look.character.shade, "#ffffff", pale)) },
        uR: { value: R },
        uU: { value: Uc },
        uF: { value: F },
        uAway: { value: light ? new THREE.Vector2(-0.796 * light[0], -0.796 * light[1]) : new THREE.Vector2(0.62, -0.5) },
      },
    });
    Object.assign(m.uniforms, U);
    const me = new THREE.Mesh(CARD_GEO, m);
    me.position.copy(o);
    me.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, Uc, F));
    me.scale.set(size, size, 1);
    me.renderOrder = order;
    me.layers.enable(4); // CARD_LAYER (toy.ts)
    trash.push(tex, m);
    group.add(me);
    return me;
  };

  // --- body
  const mid = jt.spine(0.42).p;
  const spine = (s: number) => {
    const t = clamp(s / M.spineLen),
      a = jt.spine(t),
      d: P2 = [a.tan.dot(R), -a.tan.dot(Uc)],
      h = Math.hypot(...d) || 1;
    return { p: to2(a.p, mid), n: [-d[1] / h, d[0] / h] as P2 };
  };
  card(mid, pose.fat ? 2.3 : 1.9, 0, 0.35, false, (x) =>
    drawBody(x, st.body, spine, Math.sin(bodyRel), M.chin + 0.1, look.character.rim, pose.fat, pose.loot, pose.head?.hair?.[0]),
  );

  // --- head, on top of the neck
  const hs = pose.head?.squash ?? 1,
    up2: P2 = [jt.headAxis.dot(R), jt.headAxis.dot(Uc)],
    tilt = Math.atan2(up2[0], up2[1]);
  card(lift(jt.head, 0.1), 2.5, 0.2, 0, true, (x) => {
    x.rotate(tilt);
    x.translate(0, 0.487);
    x.scale(1 / Math.sqrt(hs), hs);
    x.translate(0, -0.487);
    if (st.faceScale) x.scale(st.faceScale, st.faceScale);
    paintHead(x, pose, st, headRel, tilt, look.character.rim, light);
  });

  // --- limbs
  const tube = (p: THREE.Vector3[], r: number, col: THREE.Color) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, "centripetal"), 30, r, 7),
      m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
    const me = new THREE.Mesh(g, m);
    me.castShadow = true;
    trash.push(g, m);
    group.add(me);
    for (const e of [p[0], p[p.length - 1]]) {
      const b = new THREE.Mesh(BALL, m);
      b.position.copy(e);
      b.scale.setScalar(r);
      group.add(b);
    }
    return m;
  };
  const depth = (p: THREE.Vector3) => p.clone().sub(mid).dot(F);
  for (const sd of ["R", "L"] as const) {
    const hip = jt[`hip${sd}`],
      away = -depth(hip) + -depth(jt[`hip${sd === "R" ? "L" : "R"}`]) * -1,
      k = ss(0.09, 0.2, away),
      knee = jt[`knee${sd}`],
      an = jt[`ankle${sd}`],
      toe = jt[`toe${sd}`];
    // hips hide behind the bean, the rest keeps its real depth (a sitting thigh comes out in front)
    const pts = bend(hip, knee, an, 0.62 - 0.36 * (pose.sit ?? 0)).map((p, i, l) => lift(p, -(0.06 + Math.max(0, depth(hip))) * (1 - i / (l.length - 1)) ** 2 - 0.03 * k));
    const m = tube(pts, M.stroke, ink(k));
    m.userData.leg = sd;
    tube(
      [an, an.clone().lerp(toe, 0.5), toe].map((p) => lift(p, -0.03 * k)),
      M.stroke * 0.96,
      ink(k),
    );
    const sh = jt[`shoulder${sd}`],
      el = jt[`elbow${sd}`],
      ha = jt[`hand${sd}`],
      hd = depth(ha),
      sdp = depth(sh);
    const inFront = Math.max(ss(-0.13, -0.04, sdp), ss(-0.02, 0.12, hd)),
      arm = pose.rubber?.[sd] ? [sh, ...pose.rubber[sd]!.map((v) => new THREE.Vector3(...v))] : bend(sh, el, ha, 0.55);
    const ka = (1 - inFront) * 0.9,
      over = ss(0.4, 0.6, inFront), // before or behind the body: hardly ever half-way, or the shoulder pokes through the shirt
      L = arm.map((p) => {
        const d = depth(p);
        return lift(p, (Math.max(d, 0.05) - d) * over + (Math.min(d, -0.05) - d) * (1 - over) * (Math.abs(to2(p, mid)[0]) < 0.4 ? 1 : 0));
      });
    tube(L, M.stroke * 1.02, ink(ka));
    const H = L[L.length - 1],
      f = new THREE.Mesh(BALL, new THREE.MeshBasicMaterial({ color: ink(ka), toneMapped: false }));
    f.position.copy(H);
    f.scale.setScalar(M.hand * (pose.rubber?.fist ?? 1));
    f.castShadow = true;
    trash.push(f.material as THREE.Material);
    group.add(f);
    if (ka < 0.5 && !STYLE.toy) {
      const d = new THREE.Mesh(
        BALL,
        new THREE.MeshBasicMaterial({ color: new THREE.Color(look.character.rim ? "#a8653a" : "#8d7a72"), toneMapped: false }),
      );
      d.position
        .copy(H)
        .addScaledVector(F, M.hand * 0.93)
        .addScaledVector(R, -0.012)
        .addScaledVector(Uc, 0.018);
      d.scale.setScalar(0.011);
      trash.push(d.material as THREE.Material);
      group.add(d);
    }
  }
  // --- shadow casters
  const hc = new THREE.Mesh(HEAD_GEO, ghost),
    bc = new THREE.Mesh(BALL, ghost);
  hc.position.copy(jt.head);
  bc.position.copy(jt.spine(0.4).p);
  bc.scale.set(0.32, 0.52, 0.32);
  bc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), jt.spine(0.4).tan);
  hc.castShadow = bc.castShadow = true;
  group.add(hc, bc);
  group.userData.trash = trash;
  group.userData.joints = jt;
  return group;
};
export const disposeDrawn = (g: THREE.Object3D) => (g.userData.trash as { dispose(): void }[] | undefined)?.forEach((d) => d.dispose());
