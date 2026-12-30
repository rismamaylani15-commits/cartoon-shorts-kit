// The page in which rollshade plays a fight, picture by picture, seen by the camera of the film. Every picture is drawn over black and over white: from the two comes what it adds and what it covers.
import * as THREE from "three/webgpu";
import { FXSystem, MOVES, effect } from "rollshade";
let r, fx, cam, scene, seed = 1;
Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // the same fight in every render
const BLACK = new THREE.Color(0), WHITE = new THREE.Color(1, 1, 1), V = (p) => new THREE.Vector3(...p);
/** seconds from the start of a move to its strongest hit */
window.hitOf = (move) => { const L = MOVES[move].timeline; return L.length ? L.reduce((a, b) => (b[1] > a[1] ? b : a))[0] : 0; };
window.open_ = async (W, H, look) => {
  r = new THREE.WebGPURenderer({ antialias: false, forceWebGL: true }); r.setPixelRatio(1); r.setSize(W, H); document.body.append(r.domElement); await r.init();
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 300);
  fx = new FXSystem({ scene, camera: cam, renderer: r, post: true, feel: false, photosensitive: true, quality: "high", look });
};
window.begin = (n) => { fx.clear(); seed = n; };
/** one picture: moves that start now, the time that passes, the camera. Returns [over black, over white] */
window.frame = async ({ plays, dt, pos, target, fov, roll }) => {
  for (const p of plays) { const h = fx.play(effect(p.move, p.el, { id: p.id, ...(p.seed === undefined ? {} : { seed: p.seed }), ...(p.color ? { color: p.color } : {}), ...(p.params ? { params: p.params } : {}) }), { from: V(p.from), to: V(p.to), power: p.power ?? 1, scale: p.scale ?? 1, floorY: 0 }); if (p.late > 0) step(p.late); void h; }
  step(dt); cam.fov = fov; cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...target); cam.rotateZ((-(roll ?? 0) * Math.PI) / 180); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const out = []; for (const c of [BLACK, WHITE]) { scene.background = c; await new Promise((q) => requestAnimationFrame(q)); fx.render(); out.push(r.domElement.toDataURL("image/jpeg", 0.95).slice(23)); }
  return out;
};
const step = (dt) => { while (dt > 1e-6) { const d = Math.min(dt, 1 / 60); fx.update(d); dt -= d; } };
