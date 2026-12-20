<script setup>
import { useImmersive } from "@/composables/useImmersive";
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);
const props = defineProps({ values: { type: Array, required: true } });

const root = ref(null);
useImmersive(root);
const canvas = ref(null);
const active = ref(0);
const still = ref(false); // reduced motion: plain stacked list
let renderer, scene, camera, points, trigger, frame, observer, progress = 0, shown = 0;

// One emblem per value, drawn on a 200x200 pad, in the same order as the values
const EMBLEMS = [
  (c) => { c.beginPath(); [[115, 8], [42, 112], [92, 112], [78, 192], [160, 78], [108, 78]].forEach((p) => c.lineTo(...p)); c.fill(); },
  (c) => { c.stroke(new Path2D("M100 12 L172 40 V100 C172 145 140 174 100 190 C60 174 28 145 28 100 V40 Z")); c.stroke(new Path2D("M64 100 L90 126 L140 72")); },
  (c) => { for (const x of [72, 128]) { c.beginPath(); c.arc(x, 100, 52, 0, Math.PI * 2); c.stroke(); } },
  (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 40 : 94; c.lineTo(100 + Math.cos(a) * r, 104 + Math.sin(a) * r); } c.fill(); },
  (c) => c.fill(new Path2D("M100 180 C20 125 10 80 30 50 C52 20 88 28 100 58 C112 28 148 20 170 50 C190 80 180 125 100 180 Z")),
];

function sample(draw, count) {
  const pad = document.createElement("canvas");
  pad.width = pad.height = 200;
  const c = pad.getContext("2d", { willReadFrequently: true });
  c.fillStyle = c.strokeStyle = "#fff";
  c.lineWidth = 16;
  c.lineCap = c.lineJoin = "round";
  draw(c);
  const { data } = c.getImageData(0, 0, 200, 200);
  const pixels = [];
  for (let i = 0; i < 40000; i++) if (data[i * 4 + 3] > 128) pixels.push(i);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)];
    out.set([((p % 200) - 100 + Math.random()) / 36, (100 - Math.floor(p / 200) - Math.random()) / 36, (Math.random() - 0.5) * 0.7], i * 3);
  }
  return out;
}

const vertexShader = `
  attribute vec3 s1, s2, s3, s4;
  attribute float seed;
  uniform float uStage, uTime, uRatio;
  varying float vSeed;
  float w(float i) { return smoothstep(0.0, 1.0, 1.0 - abs(uStage - i)); }
  void main() {
    vec3 p = position * w(0.0) + s1 * w(1.0) + s2 * w(2.0) + s3 * w(3.0) + s4 * w(4.0);
    float burst = sin(fract(uStage) * 3.14159);
    p += vec3(sin(seed * 91.0), cos(seed * 47.0), sin(seed * 23.0)) * burst * 2.0;
    p += 0.04 * vec3(sin(uTime + seed * 30.0), cos(uTime + seed * 50.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + seed * 3.0) * uRatio * (9.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    vSeed = seed;
  }`;

const fragmentShader = `
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    vec3 color = mix(vec3(0.89, 0.23, 0.18), vec3(1.0, 0.72, 0.66), step(0.8, vSeed));
    gl_FragColor = vec4(color, 0.9 * smoothstep(0.5, 0.1, d));
  }`;

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas.value;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = Math.max(9, 8 / camera.aspect); // keep the emblem inside narrow screens
  camera.updateProjectionMatrix();
}

function loop(now) {
  shown += (progress - shown) * 0.09;
  points.material.uniforms.uStage.value = shown;
  points.material.uniforms.uTime.value = now / 1000;
  points.rotation.y = Math.sin(now / 1800) * 0.45;
  renderer.render(scene, camera);
  frame = requestAnimationFrame(loop);
}

function goTo(i) {
  if (!trigger) return;
  window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * i) / (props.values.length - 1), behavior: "smooth" });
}

onMounted(async () => {
  still.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still.value) return;
  await nextTick();
  const last = props.values.length - 1;
  trigger = ScrollTrigger.create({
    trigger: root.value,
    start: "top top",
    end: () => `+=${window.innerHeight * last}`,
    pin: true,
    scrub: true,
    invalidateOnRefresh: true,
    snap: { snapTo: 1 / last, duration: { min: 0.2, max: 0.6 }, delay: 0.1 },
    onUpdate: (self) => { progress = self.progress * last; active.value = Math.round(progress); },
  });

  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true });
  } catch {
    return; // the text still scrolls through
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const count = window.innerWidth < 720 ? 2200 : 5000;
  const geometry = new THREE.BufferGeometry();
  EMBLEMS.forEach((draw, i) => geometry.setAttribute(i ? `s${i}` : "position", new THREE.BufferAttribute(sample(draw, count), 3)));
  geometry.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: count }, Math.random), 1));
  points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false,
    uniforms: { uStage: { value: 0 }, uTime: { value: 0 }, uRatio: { value: renderer.getPixelRatio() } },
  }));
  points.frustumCulled = false;
  scene.add(points);
  observer = new ResizeObserver(resize);
  observer.observe(canvas.value);
  resize();
  // draw only while the section is on screen
  const watch = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting && renderer) frame = requestAnimationFrame(loop);
  });
  watch.observe(root.value);
  const stopResize = observer;
  observer = { disconnect: () => { stopResize.disconnect(); watch.disconnect(); } };
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
  trigger?.kill(true);
  points?.geometry.dispose();
  points?.material.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
});
</script>

<template>
  <div>
    <section ref="root" class="vs" :class="{ 'vs--still': still }" aria-labelledby="vs-title">
      <header class="vs__head">
        <h2 id="vs-title">Why should you <span>work with us</span>?</h2>
        <p>With a passion for innovation and a dedication to excellence, amortree is committed to delivering high-quality solutions that drive your business forward.</p>
      </header>
      <canvas v-if="!still" ref="canvas" class="vs__canvas" aria-hidden="true"></canvas>
      <ol class="vs__list">
        <li v-for="(v, i) in values" :key="v.num" :class="{ 'is-active': i === active }">
          <span aria-hidden="true">{{ v.num }}</span>
          <h3>{{ v.title }}</h3>
          <p>{{ v.desc }}</p>
        </li>
      </ol>
      <nav v-if="!still" class="vs__dots" aria-label="Our values">
        <button v-for="(v, i) in values" :key="v.num" type="button" :class="{ 'is-active': i === active }" :aria-current="i === active" @click="goTo(i)">
          <span>{{ v.title }}</span>
        </button>
      </nav>
    </section>
  </div>
</template>

<style scoped>
.vs { display: grid; grid-template: "head canvas" auto "list canvas" 1fr "dots dots" auto / 1fr 1fr; column-gap: 3rem; height: 100vh; height: 100svh; padding: 6rem clamp(1.25rem, 6vw, 6rem) 2rem; overflow: hidden; background: #070707; color: #fff; }
.vs__head { grid-area: head; }
.vs__head h2 { margin: 0; color: #fff; font-size: clamp(1.8rem, 3.4vw, 3rem); letter-spacing: -0.03em; }
.vs__head h2 span { color: #e33b2e; }
.vs__head p { max-width: 36rem; margin: 0.8rem 0 0; color: #b9b9b9; line-height: 1.6; }
.vs__canvas { grid-area: canvas; width: 100%; height: 100%; min-height: 0; }
.vs__list { grid-area: list; display: grid; align-content: center; margin: 0; padding: 0; list-style: none; }
.vs__list li { grid-area: 1 / 1; opacity: 0; transform: translateY(24px); transition: opacity 0.4s, transform 0.4s; }
.vs__list li.is-active { opacity: 1; transform: none; }
.vs__list li > span { color: #e33b2e; font-weight: 700; }
.vs__list h3 { margin: 0.4rem 0 1rem; color: #fff; font-size: clamp(2.2rem, 5vw, 4.5rem); line-height: 1.05; letter-spacing: -0.04em; }
.vs__list p { max-width: 34rem; margin: 0; color: #cfcfcf; font-size: 1.15rem; line-height: 1.7; }
.vs__dots { grid-area: dots; display: flex; gap: 0.75rem; }
.vs__dots button { flex: 1; padding: 0.7rem 0 0; border: 0; border-top: 3px solid #2c2c2c; background: none; color: #999; font-size: 0.85rem; text-align: left; cursor: pointer; }
.vs__dots button.is-active { border-color: #e33b2e; color: #fff; }
.vs__dots button:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
.vs--still { display: block; height: auto; }
.vs--still .vs__list { display: block; }
.vs--still li { margin-top: 3rem; opacity: 1; transform: none; }
@media (max-width: 800px) {
  .vs { grid-template: "head" auto "canvas" 1fr "list" auto "dots" auto / 100%; padding-top: 5rem; }
  .vs__head p { display: none; }
  .vs__list p { font-size: 1rem; }
  .vs__list { margin-bottom: 1.25rem; }
  .vs__dots button span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .vs__dots button { height: 1.5rem; }
}
</style>
