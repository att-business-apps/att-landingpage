<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";

const props = defineProps({ shape: { type: String, default: "spark" } });
const root = ref(null);
const canvas = ref(null);
defineOptions({ inheritAttrs: false }); // old image classes (w-50, w-100) must not resize this
const look = { x: 0, y: 0 };
let born = 0, burst = 0, rings = [];
let renderer, scene, camera, points, frame = 0, watch, size, still = false;
let ratio = 1, width = 0, height = 0;

// SVG paths on a 200x200 pad, drawn as thick strokes
const PATHS = {
  spark: "M100 15 L118 82 L185 100 L118 118 L100 185 L82 118 L15 100 L82 82 Z",
  code: "M62 55 L18 100 L62 145 M138 55 L182 100 L138 145 M115 35 L85 165",
  web: "M20 35 H180 V165 H20 Z M20 68 H180 M45 100 H105 M45 130 H155",
  search: "M85 30 a55 55 0 1 0 0.1 0 M125 125 L175 175",
  cart: "M20 35 H45 L65 130 H155 L178 60 H52 M80 165 h1 M145 165 h1",
  chart: "M25 25 V175 H180 M55 140 V110 M95 140 V80 M135 140 V55",
  chat: "M25 35 H175 V135 H95 L55 172 V135 H25 Z M60 72 H140 M60 100 H115",
  target: "M100 20 a80 80 0 1 0 0.1 0 M100 60 a40 40 0 1 0 0.1 0 M100 99 h1",
  people: "M70 45 a28 28 0 1 0 0.1 0 M20 165 C20 100 120 100 120 165 M145 62 a22 22 0 1 0 0.1 0 M135 112 C170 110 182 135 182 165",
  mail: "M22 45 H178 V155 H22 Z M22 48 L100 110 L178 48",
  tool: "M135 30 a38 38 0 0 0 -35 52 L35 148 a14 14 0 0 0 20 20 L120 103 a38 38 0 0 0 52 -38 L145 90 L112 58 Z",
};

function glyph(count) {
  const pad = document.createElement("canvas");
  pad.width = pad.height = 200;
  const c = pad.getContext("2d", { willReadFrequently: true });
  c.lineWidth = 13;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D(PATHS[props.shape] || PATHS.spark));
  const { data } = c.getImageData(0, 0, 200, 200);
  const pixels = [];
  for (let i = 0; i < 40000; i++) if (data[i * 4 + 3] > 128) pixels.push(i);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];
    out.set([((p % 200) - 100) / 40, (100 - Math.floor(p / 200)) / 40, (Math.random() - 0.5) * 0.5], i * 3);
  }
  return out;
}

const vertexShader = `
  attribute vec3 ball;
  attribute float seed;
  uniform float uMix, uTime, uScale, uScatter, uIntro;
  varying float vSeed;
  void main() {
    vec3 p = mix(position, ball, uMix);
    p += vec3(sin(seed * 91.0), cos(seed * 47.0), sin(seed * 23.0)) * sin(uMix * 3.14159) * 0.8;
    p += vec3(sin(seed * 13.0), cos(seed * 71.0), sin(seed * 37.0)) * uScatter * (1.0 + seed * 3.0);
    p += 0.04 * vec3(sin(uTime + seed * 30.0), cos(uTime + seed * 50.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.2 + seed * 3.2) * uScale * (9.0 / -mv.z);
    vec4 clip = projectionMatrix * mv;
    // intro: dots start anywhere on screen and gather, each with its own slight delay
    vec2 from = vec2(fract(seed * 91.73), fract(seed * 47.31)) * 2.0 - 1.0;
    float k = smoothstep(seed * 0.35, 0.65 + seed * 0.35, uIntro);
    clip.xy = mix(from * clip.w, clip.xy, k);
    gl_Position = clip;
    vSeed = seed;
  }`;

// normal blending, so the dots show on light and dark pages
const fragmentShader = `
  uniform float uIntro;
  varying float vSeed;
  void main() {
    vec3 color = mix(vec3(0.93, 0.66, 0.02), vec3(0.42, 0.49, 0.6), step(0.72, vSeed));
    gl_FragColor = vec4(color, smoothstep(0.5, 0.25, length(gl_PointCoord - 0.5)) * mix(0.55, 1.0, uIntro));
  }`;

// The canvas spans the page width; this draws the shape where the placeholder box sits.
function fit() {
  const box = root.value.getBoundingClientRect();
  const side = box.width;
  if (!side) return false;
  const left = box.left + window.scrollX, top = box.top + window.scrollY;
  const w = document.documentElement.clientWidth;
  const h = Math.ceil(Math.max(window.innerHeight, top + box.height * 1.2));
  if (w !== width || Math.abs(h - height) > 2) {
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    canvas.value.style.width = `${w}px`;
    canvas.value.style.height = `${h}px`;
  }
  camera.setViewOffset(side, side, -left, -(top + (box.height - side) / 2), width, height);
  points.material.uniforms.uScale.value = ratio * Math.min(1, side / 420);
  // ring dots size off canvas height by default, so keep them sized to the shape
  rings.forEach((r) => { r.children[0].material.size = (0.06 * side) / height; });
  return true;
}

function draw(now = 0) {
  if (!fit()) return;
  if (!born && now) born = now;
  const age = born ? now - born : 0;
  const t = now / 1000;
  // hold the icon, morph to a globe, hold, and return
  const wave = THREE.MathUtils.smoothstep(Math.sin((age / 1000) * 0.6 - 2.4), 0.45, 0.95);
  points.material.uniforms.uMix.value = wave;
  points.material.uniforms.uTime.value = t;
  const p = still ? 1 : Math.min(1, age / 2400);
  points.material.uniforms.uIntro.value = 1 - Math.pow(1 - p, 3); // ease out
  burst *= 0.94;
  points.material.uniforms.uScatter.value = burst;
  rings.forEach((r) => { r.children[0].material.opacity = p * p; });
  points.rotation.y += (Math.sin(t * 0.7) * 0.35 + wave * Math.sin(t) * 0.6 + look.x * 0.5 - points.rotation.y) * 0.08;
  points.rotation.x += (look.y * 0.3 - points.rotation.x) * 0.08;
  rings.forEach((ring, i) => { ring.children[0].rotation.y = t * (i ? -0.35 : 0.5); });
  renderer.render(scene, camera);
}

function orbit(radius, tiltX, tiltZ, color) {
  const data = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI * 2;
    // denser toward one end, like a comet tail
    data.set([Math.cos(a * a / 6.283) * radius, 0, Math.sin(a * a / 6.283) * radius], i * 3);
  }
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(data, 3));
  const holder = new THREE.Group();
  holder.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color, size: 0.06, transparent: true, depthWrite: false })));
  holder.rotation.set(tiltX, 0, tiltZ);
  return holder;
}

const move = (e) => {
  if (e.pointerType === "touch") return;
  look.x = (e.clientX / window.innerWidth) * 2 - 1;
  look.y = (e.clientY / window.innerHeight) * 2 - 1;
};
const pop = () => { burst = 0.9; };

function loop(now) {
  draw(now);
  frame = requestAnimationFrame(loop);
}

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true });
  } catch {
    return;
  }
  ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(ratio);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 10;
  const count = 2600;
  const ball = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * i) / count, k = Math.sqrt(1 - y * y), a = i * 2.39996;
    ball.set([Math.cos(a) * k * 2.4, y * 2.4, Math.sin(a) * k * 2.4], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(glyph(count), 3));
  geometry.setAttribute("ball", new THREE.BufferAttribute(ball, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: count }, Math.random), 1));
  points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false,
    uniforms: { uIntro: { value: 0 }, uScatter: { value: 0 }, uMix: { value: 0 }, uTime: { value: 0 }, uScale: { value: ratio } },
  }));
  points.frustumCulled = false;
  rings = [orbit(2.9, 0.45, 0.25, 0xeaa805), orbit(3.1, -0.35, -0.5, 0x6b7d99)];
  scene.add(points, ...rings);

  still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // the running loop handles resizes; this covers reduced motion, where there is no loop
  size = new ResizeObserver(() => still && draw());
  size.observe(document.body);
  if (still) return;
  window.addEventListener("pointermove", move, { passive: true });
  watch = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) frame = requestAnimationFrame(loop);
  });
  watch.observe(root.value);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  watch?.disconnect();
  size?.disconnect();
  window.removeEventListener("pointermove", move);
  rings.forEach((r) => r.children.forEach((c) => { c.geometry.dispose(); c.material.dispose(); }));
  points?.geometry.dispose();
  points?.material.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
});
</script>

<template>
  <div ref="root" class="dot-shape" aria-hidden="true" @click="pop"></div>
  <Teleport to="body">
    <canvas ref="canvas" class="dot-shape-canvas"></canvas>
  </Teleport>
</template>

<style scoped>
.dot-shape { position: relative; flex: none; width: min(100%, 460px); aspect-ratio: 1; margin-inline: auto; }
.dot-shape { cursor: pointer; }
.dot-shape-canvas { position: absolute; top: 0; left: 0; z-index: 1; pointer-events: none; }
</style>

<!-- Global on purpose: places the shape in every page hero from this one file.
     !important beats the per-page inline right/bottom offsets. -->
<style>
/* gentler hero text entrance: the default rises a full block height over 2s */
.breadcrumb-banner .breadcrumb.animate__fadeInUp {
  animation-name: hero-rise !important;
  animation-duration: 0.9s !important;
}
@keyframes hero-rise {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
}

@media (min-width: 992px) {
  .breadcrumb-banner > .container { position: relative; }

  /* the free column beside the text (title is 55% wide), centred against the text block */
  .breadcrumb-banner .banner-thumbnail:has(.dot-shape) {
    position: absolute;
    top: 0 !important;
    bottom: 0 !important;
    left: auto;
    right: 0 !important;
    width: 42%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
  }
}

@media (max-width: 991px) {
  .breadcrumb-banner .banner-thumbnail:has(.dot-shape) {
    position: static;
    display: flex;
    justify-content: center;
    width: 100%;
    margin: -16px 0 0;
    padding-bottom: 24px;
  }
  .breadcrumb-banner .dot-shape { width: min(100%, 340px); }
}

.breadcrumb-banner .banner-thumbnail:has(.dot-shape) > div { width: 100%; }

/* One hero size for every page (Projects, Services, service pages, About, Contact...):
   a fixed 72% of the screen, so the next section always peeks in. */
@media (min-width: 992px) {
  .breadcrumb-banner:not(.single-breadcrumb) {
    min-height: 72svh;
    padding: clamp(9.5rem, 27vh, 15rem) 0 clamp(2.5rem, 5vh, 3.5rem) !important;
  }
  .breadcrumb-banner .breadcrumb ul { margin-bottom: 1.6rem; }
  .breadcrumb-banner .section-heading .title { width: 58%; margin-bottom: 1rem !important; font-size: clamp(2.1rem, 3.3vw, 3.3rem); line-height: 1.14; }
  .breadcrumb-banner .section-heading p { width: 46%; margin-bottom: 0; }
}
@media (max-width: 991px) {
  .breadcrumb-banner:not(.single-breadcrumb) { min-height: 0; padding: 9rem 0 1rem !important; }
}
</style>