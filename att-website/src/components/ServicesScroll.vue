<script setup>
import { useImmersive } from "@/composables/useImmersive";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);
const props = defineProps({ services: { type: Array, required: true } });

const root = ref(null);
useImmersive(root);
const canvas = ref(null);
const overlay = ref(null);
const closer = ref(null);
const opener = ref(null);
const slides = ref([]);
const active = ref(0);
const open = ref(false);
const still = ref(false);
let renderer, scene, camera, points, trigger, ctx, frame = 0, seen, sizer;
let shapes = [], segment = -1, progress = 0, shown = 0, alive = true;
const num = (i) => String(i + 1).padStart(2, "0");

// Each particle shape is the service's own Material Symbol, sampled from a hidden canvas
function sample(icon, count, hasFont) {
  const pad = document.createElement("canvas");
  pad.width = pad.height = 200;
  const c = pad.getContext("2d", { willReadFrequently: true });
  c.fillStyle = "#fff";
  if (hasFont) {
    c.font = "190px 'Material Symbols Outlined'";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(icon, 100, 100);
  } else {
    c.arc(100, 100, 80, 0, Math.PI * 2);
    c.fill();
  }
  const { data } = c.getImageData(0, 0, 200, 200);
  const pixels = [];
  for (let i = 0; i < 40000; i++) if (data[i * 4 + 3] > 128) pixels.push(i);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pixels[Math.floor(Math.random() * pixels.length)] ?? 20100;
    out.set([((p % 200) - 100 + Math.random()) / 34, (100 - Math.floor(p / 200) - Math.random()) / 34, (Math.random() - 0.5) * 0.6], i * 3);
  }
  return out;
}

const vertexShader = `
  attribute vec3 next;
  attribute float seed;
  uniform float uMix, uTime, uRatio;
  varying float vSeed;
  void main() {
    vec3 p = mix(position, next, smoothstep(0.15, 0.85, uMix));
    p += vec3(sin(seed * 91.0), cos(seed * 47.0), sin(seed * 23.0)) * sin(uMix * 3.14159) * 1.3;
    p += 0.04 * vec3(sin(uTime + seed * 30.0), cos(uTime + seed * 50.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.8 + seed * 2.8) * uRatio * (9.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    vSeed = seed;
  }`;

const fragmentShader = `
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    vec3 color = mix(vec3(0.93, 0.68, 0.04), vec3(1.0, 0.91, 0.62), step(0.8, vSeed));
    gl_FragColor = vec4(color, 0.9 * smoothstep(0.5, 0.1, d));
  }`;

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas.value;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = Math.max(9, 8 / camera.aspect);
  camera.updateProjectionMatrix();
}

function loop(now) {
  shown += (progress - shown) * 0.07;
  const i = Math.max(0, Math.min(Math.floor(shown), shapes.length - 2));
  if (i !== segment) {
    segment = i;
    const { position, next } = points.geometry.attributes;
    position.array.set(shapes[i]);
    next.array.set(shapes[i + 1]);
    position.needsUpdate = next.needsUpdate = true;
  }
  points.material.uniforms.uMix.value = shown - i;
  points.material.uniforms.uTime.value = now / 1000;
  points.rotation.y = Math.sin(now / 2600) * 0.35;
  renderer.render(scene, camera);
  frame = requestAnimationFrame(loop);
}

function goTo(i) {
  if (!trigger) return;
  window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * i) / (props.services.length - 1), behavior: "smooth" });
}

const onKey = (e) => e.key === "Escape" && (open.value = false);

watch(open, async (value) => {
  document.body.style.overflow = value ? "hidden" : "";
  if (!value) return opener.value?.focus({ preventScroll: true });
  await nextTick();
  closer.value.focus();
  gsap.from(overlay.value.querySelectorAll(".ss-tile"), { y: 24, autoAlpha: 0, duration: 0.5, stagger: 0.035, ease: "power3.out" });
});

watch(active, (now, before) => {
  if (still.value) return;
  gsap.to(slides.value[before], { autoAlpha: 0, y: now > before ? -20 : 20, duration: 0.3, overwrite: true });
  gsap.fromTo(slides.value[now], { autoAlpha: 0, y: now > before ? 28 : -28 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: "power3.out", overwrite: true });
});

onMounted(async () => {
  window.addEventListener("keydown", onKey);
  still.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still.value) return;
  await nextTick();
  const last = props.services.length - 1;
  ctx = gsap.context(() => {
    gsap.set(slides.value.slice(1), { autoAlpha: 0 });
    trigger = ScrollTrigger.create({
      trigger: root.value,
      start: "top top",
      end: () => `+=${window.innerHeight * 0.7 * last}`,
      pin: true,
      invalidateOnRefresh: true,
      snap: { snapTo: 1 / last, duration: { min: 0.3, max: 0.8 }, delay: 0.15, ease: "power2.inOut" },
      onUpdate: (self) => { progress = self.progress * last; active.value = Math.round(progress); },
    });
  });

  const font = await document.fonts.load("190px 'Material Symbols Outlined'").catch(() => []);
  if (!alive) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const count = window.innerWidth < 720 ? 2200 : 5000;
  shapes = props.services.map((s) => sample(s.icon, count, font.length > 0));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(shapes[0].slice(), 3));
  geometry.setAttribute("next", new THREE.BufferAttribute(shapes[1].slice(), 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: count }, Math.random), 1));
  points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false,
    uniforms: { uMix: { value: 0 }, uTime: { value: 0 }, uRatio: { value: renderer.getPixelRatio() } },
  }));
  points.frustumCulled = false;
  scene.add(points);
  sizer = new ResizeObserver(resize);
  sizer.observe(canvas.value);
  resize();
  seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) frame = requestAnimationFrame(loop);
  });
  seen.observe(root.value);
});

onBeforeUnmount(() => {
  alive = false;
  cancelAnimationFrame(frame);
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
  seen?.disconnect();
  sizer?.disconnect();
  trigger?.kill(true);
  ctx?.revert();
  points?.geometry.dispose();
  points?.material.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
});
</script>

<template>
  <div>
    <section ref="root" class="ss" :class="{ 'ss--still': still }" aria-labelledby="ss-title">
      <header class="ss__head">
        <h2 id="ss-title">Everything you need to <span>grow online</span></h2>
        <button ref="opener" type="button" class="ss__all" @click="open = true">
          <span class="material-symbols-outlined" aria-hidden="true">apps</span> View all {{ services.length }} services
        </button>
      </header>
      <canvas v-if="!still" ref="canvas" class="ss__canvas" aria-hidden="true"></canvas>
      <ol class="ss__list">
        <li v-for="(s, i) in services" :key="s.href" ref="slides">
          <b>{{ num(i) }} · {{ s.tag }}</b>
          <h3>{{ s.title }}</h3>
          <p>{{ s.desc }}</p>
          <ul aria-label="Best for"><li v-for="t in s.bestFor" :key="t">{{ t }}</li></ul>
          <a :href="s.href">Explore {{ s.title }}</a>
        </li>
      </ol>
      <nav v-if="!still" class="ss__rail" aria-label="Services">
        <button v-for="(s, i) in services" :key="s.href" type="button" :class="{ 'is-active': i === active }" :aria-label="s.title" :aria-current="i === active" @click="goTo(i)">
          <span class="material-symbols-outlined" aria-hidden="true">{{ s.icon }}</span>
          <em aria-hidden="true">{{ s.title }}</em>
        </button>
      </nav>
    </section>

    <Teleport to="body">
      <div v-if="open" ref="overlay" class="ss-over" role="dialog" aria-modal="true" aria-label="All services">
        <button ref="closer" type="button" class="ss-over__close" aria-label="Close" @click="open = false">
          <span class="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
        <div class="ss-over__grid">
          <a v-for="s in services" :key="s.href" :href="s.href" class="ss-tile">
            <span class="material-symbols-outlined" aria-hidden="true">{{ s.icon }}</span>
            <strong>{{ s.title }}</strong>
            <em>{{ s.desc }}</em>
          </a>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped lang="scss">
$gold: #eaa805;

.ss { display: grid; grid-template: "head canvas" auto "list canvas" 1fr "rail rail" auto / 1fr 1fr; column-gap: 3rem; height: 100vh; height: 100svh; padding: 6.5rem clamp(1.25rem, 6vw, 6rem) 1.75rem; overflow: hidden; background: #070707; color: #fff;
  &__head { grid-area: head;
    h2 { margin: 0 0 1rem; color: #fff; font-size: clamp(1.6rem, 3vw, 2.7rem); letter-spacing: -0.03em; span { color: $gold; } }
  }
  &__all { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.55rem 1.1rem; border: 1px solid rgba($gold, 0.6); border-radius: 99px; background: none; color: $gold; font-size: 0.9rem; cursor: pointer; }
  &__canvas { grid-area: canvas; width: 100%; height: 100%; min-height: 0; }
  &__list { grid-area: list; display: grid; align-content: center; margin: 0; padding: 0; list-style: none;
    > li { grid-area: 1 / 1; }
    b { color: $gold; }
    h3 { margin: 0.4rem 0 1rem; color: #fff; font-size: clamp(2rem, 4.4vw, 4rem); line-height: 1.05; letter-spacing: -0.04em; }
    p { max-width: 34rem; color: #cfcfcf; font-size: 1.1rem; line-height: 1.7; }
    ul { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0 0 1.25rem; padding: 0; list-style: none;
      li { margin: 0; padding: 0.3rem 0.8rem; border: 1px solid #333; border-radius: 99px; color: #bbb; font-size: 0.8rem; }
    }
    a { color: #fff; border-bottom: 2px solid $gold; padding-bottom: 3px; }
  }
  &__rail { grid-area: rail; display: flex; justify-content: space-between; padding-right: 4rem; border-top: 1px solid #222;
    button { position: relative; flex: 1; display: grid; place-items: center; padding: 0.8rem 0 0.4rem; border: 0; border-top: 3px solid transparent; margin-top: -2px; background: none; color: #777; cursor: pointer;
      &.is-active { border-color: $gold; color: $gold; }
      em { position: absolute; bottom: calc(100% + 8px); padding: 0.35rem 0.7rem; border-radius: 6px; background: #fff; color: #111; font-size: 0.75rem; font-style: normal; white-space: nowrap; visibility: hidden; pointer-events: none; }
      &:hover, &:focus-visible { color: #fff; em { visibility: visible; } }
      &:first-child em { left: 0; }
      &:last-child em { right: 0; }
    }
  }
  &--still { display: block; height: auto; .ss__list { display: block; > li { margin-top: 3rem; } } }
}

.ss-over { position: fixed; inset: 0; z-index: 10000; display: grid; overflow-y: auto; padding: 5rem clamp(1rem, 5vw, 5rem) 2rem; background: #070707;
  &__close { position: fixed; top: 1.25rem; right: 1.25rem; display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #333; border-radius: 50%; background: #111; color: #fff; cursor: pointer; }
  &__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; width: 100%; max-width: 1200px; margin: auto; }
}
.ss-tile { position: relative; display: grid; justify-items: center; gap: 0.8rem; padding: 2rem 0.75rem; border: 1px solid #222; border-radius: 16px; color: #fff; text-align: center;
  > span { color: $gold; font-size: 2.6rem; }
  em { position: absolute; left: 0.5rem; right: 0.5rem; bottom: calc(100% - 0.75rem); z-index: 2; padding: 0.6rem 0.8rem; border-radius: 8px; background: #fff; color: #111; font-size: 0.78rem; font-style: normal; line-height: 1.45; visibility: hidden; pointer-events: none; }
  &:hover, &:focus-visible { border-color: $gold; color: #fff; em { visibility: visible; } }
}

@media (max-width: 800px) {
  .ss { grid-template: "head" auto "canvas" 1fr "list" auto "rail" auto / minmax(0, 1fr); padding: 5rem 1.25rem 4.5rem;
    &__list { p { font-size: 0.95rem; line-height: 1.55; } ul { display: none; } margin-bottom: 1rem; }
    &__rail { padding-right: 3.75rem; button { min-width: 0; em { display: none; } .material-symbols-outlined { font-size: 1.15rem; } } }
  }
  .ss-over__grid { grid-template-columns: repeat(2, 1fr); }
  .ss-tile em { display: none; }
}
</style>
