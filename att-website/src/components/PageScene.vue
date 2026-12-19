<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";
import logoUrl from "@/assets/img/att-icon-light.svg";

const canvas = ref(null);
let renderer, scene, camera, points, frame, observer;
let stops = [], stage = 0, reduced = false, mobile = false;
const mouse = new THREE.Vector2(9, 9);
const TAU = Math.PI * 2;

// One entry per page section, in page order. x = sideways offset on desktop.
const SECTIONS = [
  { el: ".home-hero", x: 0, alpha: 0.7 },             // Amortree logo (globe until it loads)
  { el: ".home-client-wall", x: 0, alpha: 0.12 },     // drifting dust
  { el: "#work", x: 0, alpha: 0.4 },                  // wave
  { el: "#services", x: 0, alpha: 0.28 },             // lattice
  { el: ".home-process", x: 0, alpha: 0.45 },         // double helix
  { el: ".home-reviews", x: -2.6, alpha: 0.45 },      // ring
  { el: "#contact", x: 0, alpha: 0.5 },               // torus knot
];

function shape(i, n, r) {
  const u = i / n;
  const a = r() * TAU;
  return [
    () => { const y = 1 - 2 * u, k = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * k * 2.3, y * 2.3, Math.sin(t) * k * 2.3]; },
    () => [(r() - 0.5) * 14, (r() - 0.5) * 9, (r() - 0.5) * 6],
    () => { const x = (r() - 0.5) * 14, z = (r() - 0.5) * 6; return [x, Math.sin(x * 0.9) * 0.5 + Math.cos(z * 1.4) * 0.4 - 2, z]; },
    () => [(i % 24) * 0.5 - 5.75, (Math.floor(i / 24) % 14) * 0.45 - 2.9, (Math.floor(i / 336) % 8) * 0.5 - 2.5],
    () => { const x = u * 13 - 6.5, t = x * 1.5 + (i % 2) * Math.PI; return [x, Math.sin(t) * 1.3 + (r() - 0.5) * 0.12, Math.cos(t) * 1.3]; },
    () => { const t = r() * TAU, R = 2.1 + Math.cos(a) * 0.3; return [Math.cos(t) * R, Math.sin(t) * R, Math.sin(a) * 0.3]; },
    () => { const t = u * TAU, R = 2 + Math.cos(3 * t); return [R * Math.cos(2 * t) * 0.9 + Math.cos(a) * 0.18, R * Math.sin(2 * t) * 0.9 + Math.sin(a) * 0.18, Math.sin(3 * t) * 1.1]; },
  ];
}

const vertexShader = `
  attribute vec3 s1, s2, s3, s4, s5, s6;
  attribute float seed;
  uniform float uStage, uTime, uRatio, uAspect;
  uniform vec2 uMouse;
  varying float vSeed, vGlow;
  float w(float i) { return smoothstep(0.0, 1.0, 1.0 - abs(uStage - i)); }
  void main() {
    vec3 p = position * w(0.0) + s1 * w(1.0) + s2 * w(2.0) + s3 * w(3.0) + s4 * w(4.0) + s5 * w(5.0) + s6 * w(6.0);
    // particles burst apart mid-transition, then settle
    float burst = sin(fract(uStage) * 3.14159);
    p += vec3(sin(seed * 91.0), cos(seed * 47.0), sin(seed * 23.0)) * burst * 1.2;
    p += 0.05 * vec3(sin(uTime + seed * 30.0), cos(uTime * 0.8 + seed * 50.0), 0.0);
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec2 d = (clip.xy / clip.w - uMouse) * vec2(uAspect, 1.0);
    float push = smoothstep(0.3, 0.0, length(d));
    clip.xy += normalize(d + 0.0001) * vec2(1.0 / uAspect, 1.0) * push * 0.12 * clip.w;
    gl_Position = clip;
    gl_PointSize = (1.5 + seed * 2.5 + push * 3.0) * uRatio * (8.0 / clip.w);
    vSeed = seed;
    vGlow = push;
  }`;

const fragmentShader = `
  uniform float uAlpha;
  varying float vSeed, vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    vec3 color = mix(vec3(1.0, 0.827, 0.302), vec3(0.46, 0.58, 0.78), step(0.72, vSeed));
    color = mix(color, vec3(1.0), vGlow * 0.6);
    gl_FragColor = vec4(color, uAlpha * smoothstep(0.5, 0.05, d));
  }`;

function measure() {
  let last = -1;
  stops = SECTIONS.map((s) => {
    const el = document.querySelector(s.el);
    // a section that is not in the page yet must not break the order of the others
    last = el ? Math.max(el.getBoundingClientRect().top + window.scrollY + el.offsetHeight / 2, last + 1) : last + 1;
    return last;
  });
}

// Move the hero particles onto the visible pixels of the logo
function formLogo(image) {
  if (!points) return;
  const size = 260;
  const ratio = (image.naturalWidth || 1) / (image.naturalHeight || 1);
  const w = Math.round(ratio >= 1 ? size : size * ratio), h = Math.round(ratio >= 1 ? size / ratio : size);
  const pad = document.createElement("canvas");
  pad.width = w;
  pad.height = h;
  const ctx = pad.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const pixels = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 128) pixels.push(i);
  if (!pixels.length) return;
  const position = points.geometry.attributes.position;
  const unit = 5.4 / size; // logo spans 5.4 world units, a little wider than the audit card
  for (let i = 0; i < position.count; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];
    position.setXYZ(i,
      ((p % w) + Math.random() - w / 2) * unit,
      (h / 2 - Math.floor(p / w) - Math.random()) * unit,
      (Math.random() - 0.5) * 0.25);
  }
  position.needsUpdate = true;
  if (reduced) render();
}

function targetStage() {
  const y = window.scrollY + window.innerHeight / 2;
  const i = stops.findIndex((s) => s > y);
  if (i === 0) return 0;
  if (i < 0) return stops.length - 1;
  const t = (y - stops[i - 1]) / (stops[i] - stops[i - 1]);
  // hold each shape while its section is being read, morph between sections
  return i - 1 + THREE.MathUtils.smoothstep(t, 0.3, 0.7);
}

function render(now = 0) {
  if (!renderer) return;
  const target = targetStage();
  stage = reduced ? Math.round(target) : stage + (target - stage) * 0.08;
  const i = Math.min(Math.floor(stage), SECTIONS.length - 2);
  const t = stage - i;
  const time = reduced ? 0 : now / 1000;
  const u = points.material.uniforms;
  u.uStage.value = stage;
  u.uTime.value = time;
  u.uAlpha.value = THREE.MathUtils.lerp(SECTIONS[i].alpha, SECTIONS[i + 1].alpha, t) * (mobile ? 0.6 : 1);
  points.position.x = mobile ? 0 : THREE.MathUtils.lerp(SECTIONS[i].x, SECTIONS[i + 1].x, t);
  points.rotation.y = Math.sin(time * 0.2) * THREE.MathUtils.lerp(0.12, 0.3, Math.min(stage, 1));
  points.rotation.x = Math.sin(time * 0.13) * 0.08;
  renderer.render(scene, camera);
}

function loop(now) {
  if (!renderer) return;
  render(now);
  frame = requestAnimationFrame(loop);
}

function resize() {
  if (!renderer || !points) return;
  const w = window.innerWidth, h = window.innerHeight;
  mobile = w <= 720;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  points.material.uniforms.uAspect.value = w / h;
  points.scale.setScalar(mobile ? 0.6 : 1);
  measure();
  if (reduced) render();
}

const onMove = (e) => {
  if (e.pointerType !== "touch") mouse.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
};
const onScroll = () => reduced && render();
// the browser may drop the GL context (background tab, too many contexts): keep it restorable
const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; };
const onRestored = () => { resize(); if (!reduced && !frame) frame = requestAnimationFrame(loop); else if (reduced) render(); };

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, powerPreference: "low-power" });
  } catch {
    return; // the page works without the effect
  }
  reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
  camera.position.z = 8;

  const count = window.innerWidth <= 720 ? 1800 : 4500;
  let s = 7;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const data = SECTIONS.map(() => new Float32Array(count * 3));
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    shape(i, count, random).forEach((make, k) => data[k].set(make(), i * 3));
    seeds[i] = random();
  }
  const geometry = new THREE.BufferGeometry();
  data.forEach((array, k) => geometry.setAttribute(k ? `s${k}` : "position", new THREE.BufferAttribute(array, 3)));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
  points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uStage: { value: 0 }, uTime: { value: 0 }, uAlpha: { value: 0 }, uAspect: { value: 1 },
      uRatio: { value: renderer.getPixelRatio() }, uMouse: { value: mouse },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  points.frustumCulled = false;
  scene.add(points);

  const logo = new Image();
  logo.onload = () => formLogo(logo);
  logo.src = logoUrl;

  observer = new ResizeObserver(resize); // also catches page height changes
  const homePage = document.querySelector(".home-page");
  if (homePage) observer.observe(homePage);
  observer.observe(document.body);
  canvas.value.addEventListener("webglcontextlost", onLost);
  canvas.value.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("load", resize);
  document.fonts?.ready.then(() => renderer && resize());
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  resize();
  if (!reduced) frame = requestAnimationFrame(loop);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
  canvas.value?.removeEventListener("webglcontextlost", onLost);
  canvas.value?.removeEventListener("webglcontextrestored", onRestored);
  window.removeEventListener("load", resize);
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("scroll", onScroll);
  points?.geometry.dispose();
  points?.material.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
});
</script>

<template>
  <Teleport to="body">
    <canvas ref="canvas" class="page-scene" aria-hidden="true"></canvas>
  </Teleport>
</template>

<style scoped>
.page-scene { position: fixed; inset: 0; z-index: 1; width: 100vw; height: 100vh; height: 100lvh; pointer-events: none; }
</style>
