<script setup>
// Animated backdrop for the closing call-to-action: every project screenshot drifting through a tilted 3D wall.
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";

const props = defineProps({
  items: { type: Array, required: true },   // case studies, each with .img
  fallback: { type: String, default: "" },  // still image when WebGL or motion isn't available
});

const root = ref(null);
const canvas = ref(null);
const live = ref(false);   // true once WebGL is running, hides the still fallback

const CW = 420, CH = 296;            // card size (1.42 thumbnails)
const PITCH_X = 470, PITCH_Y = 340;  // spacing between cards
const CAM_Z = 1400;

let renderer, scene, camera, group, frame, observer, resizer, clock;
let inView = false, started = false, startAt = 0, disposed = false, last = 0, lost = false;
const cards = [];
const textures = [];
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
let cols = 0, rows = 0, length = 0;

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
const loadImage = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

function texture(img) {
  const W = 640, H = 450, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.save(); roundRect(g, 0, 0, W, H, 30); g.clip();
  g.fillStyle = "#161b22"; g.fillRect(0, 0, W, H);
  if (img) { const k = Math.max(W / img.width, H / img.height); g.drawImage(img, (W - img.width * k) / 2, 0, img.width * k, img.height * k); }
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.22)"; roundRect(g, 1.5, 1.5, W - 3, H - 3, 29); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  textures.push(t);
  return t;
}

let maps = [];
function populate() {
  cards.forEach((c) => { group.remove(c.mesh); c.mesh.material.dispose(); });
  cards.length = 0;
  const w = root.value.clientWidth, h = root.value.clientHeight;
  cols = Math.ceil(w / PITCH_X) + 4;
  rows = Math.ceil((h * 2.1) / PITCH_Y) + 2;
  length = rows * PITCH_Y;
  const n = maps.length;
  const geo = populate.geo || (populate.geo = new THREE.PlaneGeometry(CW, CH));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const mat = new THREE.MeshBasicMaterial({ map: maps[(c * 5 + r * 3) % n], transparent: true, toneMapped: false, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      group.add(mesh);
      cards.push({ mesh, c, r, x: (c - (cols - 1) / 2) * PITCH_X, phase: Math.random() * 6.28, speed: (c % 2 ? -1 : 1) * (22 + (c % 3) * 9) });
    }
  }
}

function resize() {
  if (!renderer || !root.value) return;
  const w = root.value.clientWidth, h = Math.max(1, root.value.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / CAM_Z));
  camera.updateProjectionMatrix();
  if (maps.length) populate();
}

function draw(dt) {
  if (!renderer || lost || !cards.length) return;
  const t = clock.getElapsedTime();
  const intro = started ? 1 - Math.pow(1 - Math.min(1, (t - startAt) / 2), 3) : 0;
  mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 2.5);
  mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 2.5);
  // a slanted wall that slowly breathes and leans toward the pointer
  group.rotation.set(-0.62 + mouse.sy * 0.06 + Math.sin(t * 0.15) * 0.03, mouse.sx * 0.1, 0.34 + Math.sin(t * 0.11) * 0.03);
  group.position.set(mouse.sx * -30, 0, -120);

  for (const k of cards) {
    const u = (((k.r * PITCH_Y + t * k.speed) % length) + length) % length / length; // 0..1 along the column
    const y = (u - 0.5) * length;
    k.mesh.position.set(k.x, y, Math.sin(t * 0.6 + k.phase) * 26);
    const wave = Math.pow(Math.max(0, Math.sin((k.x + y) * 0.0021 - t * 0.7)), 5); // a light sweep crossing the wall
    const edge = smooth(0, 0.1, u) * (1 - smooth(0.9, 1, u));
    const lum = 0.3 + wave * 0.36;
    k.mesh.material.color.setScalar(lum);
    k.mesh.material.opacity = edge * intro;
  }
  renderer.render(scene, camera);
}

function loop(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now; draw(dt);
  frame = inView ? requestAnimationFrame(loop) : 0;
}
function kick() { if (!frame && !disposed) { last = 0; frame = requestAnimationFrame(loop); } }

function onMouse(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
}

onMounted(async () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch { renderer = null; return; }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 100, 6000);
  camera.position.set(0, 0, CAM_Z);
  group = new THREE.Group();
  scene.add(group);
  clock = new THREE.Clock();
  canvas.value.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.value.addEventListener("webglcontextrestored", () => { lost = false; kick(); });
  window.addEventListener("pointermove", onMouse, { passive: true });
  resize();

  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.15 && !started) { started = true; startAt = clock.getElapsedTime(); }
    if (inView) kick();
  }, { threshold: [0, 0.15] });
  observer.observe(root.value);
  resizer = new ResizeObserver(resize);
  resizer.observe(root.value);

  const imgs = await Promise.all(props.items.map((p) => loadImage(p.img)));
  if (disposed) return;
  maps = imgs.map(texture);
  populate();
  live.value = true;
  if (inView) kick();
});

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(frame);
  observer?.disconnect(); resizer?.disconnect();
  window.removeEventListener("pointermove", onMouse);
  if (renderer) {
    cards.forEach((c) => c.mesh.material.dispose());
    populate.geo?.dispose();
    textures.forEach((t) => t.dispose());
    renderer.dispose(); renderer.forceContextLoss(); renderer = null;
  }
});
</script>

<template>
  <div ref="root" class="pb" aria-hidden="true">
    <img v-if="fallback && !live" class="pb__still" :src="fallback" alt="" loading="lazy" />
    <canvas ref="canvas" class="pb__canvas" :class="{ 'is-live': live }"></canvas>
    <span class="pb__shade"></span>
  </div>
</template>

<style scoped>
.pb { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.pb__still { position: absolute; inset: 0 0 0 42%; width: 58%; height: 100%; object-fit: cover; object-position: top center; opacity: 0.2; filter: grayscale(0.25) saturate(0.7); }
.pb__canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 1.2s; }
.pb__canvas.is-live { opacity: 1; }
/* keep the copy readable: dark in the middle, fading to the section edges */
.pb__shade { position: absolute; inset: 0;
  background: radial-gradient(ellipse 52% 62% at 50% 50%, rgba(8, 11, 15, 0.88), rgba(8, 11, 15, 0.5) 62%, rgba(8, 11, 15, 0.18)),
    linear-gradient(#080b0f, transparent 22%, transparent 78%, #080b0f); }
</style>
