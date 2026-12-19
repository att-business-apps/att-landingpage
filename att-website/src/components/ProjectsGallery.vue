<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);
const props = defineProps({ items: { type: Array, required: true } });

const root = ref(null);
const canvas = ref(null);
const cursor = ref(null);
let renderer, scene, camera, geometry, ctx, seen, frame = 0, lastY = 0, velocity = 0, run = 0, moveX, moveY;
let planes = [];
const DEPTH = 900;

const vertexShader = `
  uniform float uVel, uHover, uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    vec4 world = modelMatrix * vec4(p, 1.0);
    float wave = sin(uv.x * 3.14159);
    world.y -= wave * uVel * 0.9;            // cloth-like bend while scrolling
    world.z += wave * abs(uVel) * 1.4;
    float d = distance(uv, uMouse);
    world.z += uHover * (sin(d * 14.0 - uTime * 4.0) * 7.0 + 18.0) * smoothstep(0.6, 0.0, d);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

const fragmentShader = `
  uniform sampler2D uMap;
  uniform vec2 uSize, uImage;
  uniform float uVel, uHover, uReveal, uShift;
  varying vec2 vUv;
  void main() {
    float ratio = (uSize.x / uSize.y) / (uImage.x / uImage.y);
    vec2 fit = vec2(min(ratio, 1.0), min(1.0 / ratio, 1.0));
    float zoom = 1.12 + (1.0 - uReveal) * 0.25 + uHover * 0.04;
    vec2 uv = (vUv - 0.5) * fit / zoom + 0.5 + vec2(0.0, uShift * 0.04);
    float split = clamp(uVel * 0.00018, -0.012, 0.012);
    vec3 color = vec3(
      texture2D(uMap, uv + vec2(0.0, split)).r,
      texture2D(uMap, uv).g,
      texture2D(uMap, uv - vec2(0.0, split)).b);
    vec2 q = abs(vUv * uSize - uSize * 0.5) - (uSize * 0.5 - 20.0);
    float alpha = 1.0 - smoothstep(19.0, 20.5, length(max(q, 0.0)));
    alpha *= step(vUv.y, uReveal * 1.001);     // wipes in from the bottom
    gl_FragColor = vec4(color, alpha);
  }`;

function resize() {
  const w = document.documentElement.clientWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / DEPTH));
  camera.updateProjectionMatrix();
}

function loop(now) {
  const y = window.scrollY;
  velocity += (THREE.MathUtils.clamp(y - lastY, -60, 60) - velocity) * 0.09;
  lastY = y;
  const W = document.documentElement.clientWidth, H = window.innerHeight;
  planes.forEach((p) => {
    const r = p.media.getBoundingClientRect();
    p.mesh.visible = r.bottom > -100 && r.top < H + 100;
    if (!p.mesh.visible) return;
    const u = p.mesh.material.uniforms;
    p.mesh.position.set(r.left + r.width / 2 - W / 2, H / 2 - r.top - r.height / 2, 0);
    p.mesh.scale.set(r.width, r.height, 1);
    p.mesh.rotation.x += ((p.over ? (u.uMouse.value.y - 0.5) * -0.14 : 0) - p.mesh.rotation.x) * 0.08;
    p.mesh.rotation.y += ((p.over ? (u.uMouse.value.x - 0.5) * 0.18 : 0) - p.mesh.rotation.y) * 0.08;
    u.uSize.value.set(r.width, r.height);
    u.uVel.value = velocity;
    u.uTime.value = now / 1000;
    u.uHover.value += ((p.over ? 1 : 0) - u.uHover.value) * 0.07;
    u.uReveal.value += ((r.top < H * 0.88 ? 1 : 0) - u.uReveal.value) * 0.055;
    u.uShift.value = (r.top + r.height / 2 - H / 2) / H;
  });
  renderer.render(scene, camera);
  frame = requestAnimationFrame(loop);
}

function clear() {
  run++;
  planes.forEach((p) => {
    p.media.classList.remove("is-gl");
    scene.remove(p.mesh);
    p.mesh.material.uniforms.uMap.value.dispose();
    p.mesh.material.dispose();
  });
  planes = [];
}

async function build() {
  await nextTick();
  ctx?.revert();
  ctx = gsap.context(() => {
    root.value.querySelectorAll(".pg-info").forEach((el) => {
      gsap.from(el.children, { y: 36, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });
  }, root.value);
  ScrollTrigger.refresh();
  if (!renderer) return;
  clear();
  const id = run;
  root.value.querySelectorAll(".pg-card").forEach((card) => {
    const media = card.querySelector(".pg-media");
    new THREE.TextureLoader().load(media.querySelector("img").src, (map) => {
      if (id !== run) return map.dispose(); // filter changed while loading
      const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
        vertexShader, fragmentShader, transparent: true,
        uniforms: {
          uMap: { value: map }, uSize: { value: new THREE.Vector2(1, 1) },
          uImage: { value: new THREE.Vector2(map.image.width, map.image.height) },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uVel: { value: 0 }, uHover: { value: 0 }, uReveal: { value: 0 }, uShift: { value: 0 }, uTime: { value: 0 },
        },
      }));
      mesh.frustumCulled = false;
      scene.add(mesh);
      planes.push({ media, mesh, over: false });
      media.classList.add("is-gl");
    });
  });
}

function onMove(e) {
  if (!renderer || e.pointerType === "touch") return;
  const media = e.target.closest(".pg-media");
  moveX?.(e.clientX);
  moveY?.(e.clientY);
  gsap.to(cursor.value, { scale: media ? 1 : 0, duration: 0.35, ease: "power3.out", overwrite: "auto" });
  planes.forEach((p) => {
    p.over = p.media === media;
    if (!p.over) return;
    const r = media.getBoundingClientRect();
    p.mesh.material.uniforms.uMouse.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  });
}
function onLeave() {
  planes.forEach((p) => (p.over = false));
  gsap.to(cursor.value, { scale: 0, duration: 0.25 });
}

onMounted(() => {
  // WebGL only for mouse users who allow motion; everyone else gets the plain images
  const rich = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;
  if (rich) {
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0); // always transparent, never a black sheet over the page
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, 1, 1, 3000);
      camera.position.z = DEPTH;
      geometry = new THREE.PlaneGeometry(1, 1, 32, 32);
      gsap.set(cursor.value, { xPercent: -50, yPercent: -50, scale: 0 });
      moveX = gsap.quickTo(cursor.value, "x", { duration: 0.4, ease: "power3" });
      moveY = gsap.quickTo(cursor.value, "y", { duration: 0.4, ease: "power3" });
      resize();
      window.addEventListener("resize", resize);
      seen = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(frame);
        lastY = window.scrollY;
        if (e.isIntersecting) {
          frame = requestAnimationFrame(loop);
          canvas.value.classList.add("is-live");
        } else {
          renderer.clear();
          canvas.value.classList.remove("is-live");
        }
      });
      seen.observe(root.value);
    } catch {
      renderer = null;
    }
  }
  build();
});

watch(() => props.items, build);

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("resize", resize);
  seen?.disconnect();
  ctx?.revert();
  if (renderer) clear();
  geometry?.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
});
</script>

<template>
  <div ref="root" class="pg" @pointermove="onMove" @pointerleave="onLeave">
    <a v-for="item in items" :key="item.id" :href="item.href" class="pg-card">
      <div class="pg-media"><img :src="item.img" :alt="item.title" /></div>
      <div class="pg-info">
        <h3>{{ item.title }}</h3>
        <span>{{ item.year }}</span>
        <p>{{ item.subtitle }}</p>
        <ul><li v-for="tag in item.categories.slice(0, 3)" :key="tag">{{ tag }}</li></ul>
      </div>
    </a>
    <Teleport to="body">
      <canvas ref="canvas" class="pg-canvas" aria-hidden="true"></canvas>
      <div ref="cursor" class="pg-cursor" aria-hidden="true">View</div>
    </Teleport>
  </div>
</template>

<style scoped lang="scss">
.pg { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6rem 2rem; padding: clamp(1.25rem, 4vw, 4rem); border-radius: 28px; background: #0b0b0b; }
.pg-card { grid-column: span 7; display: block; color: #fff;
  // editorial rhythm: wide, narrow and dropped, narrow, wide and dropped
  &:nth-child(4n + 2) { grid-column: span 5; margin-top: 9rem; }
  &:nth-child(4n + 3) { grid-column: span 5; }
  &:nth-child(4n) { margin-top: 7rem; }
  &:focus-visible { outline: 2px solid #eaa805; outline-offset: 8px; }
}
.pg-media { aspect-ratio: 4 / 3; border-radius: 20px; overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; }
  &.is-gl img { opacity: 0; }
}
.pg-info { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 0.5rem 1rem; padding-top: 1.25rem;
  h3 { margin: 0; color: #fff; font-size: clamp(1.5rem, 2.6vw, 2.4rem); letter-spacing: -0.03em; }
  span { color: #eaa805; }
  p, ul { grid-column: 1 / -1; margin: 0; }
  p { max-width: 36rem; color: #aaa; font-size: 1rem; line-height: 1.6; }
  ul { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0; list-style: none; }
  li { margin: 0; padding: 0.25rem 0.75rem; border: 1px solid #2e2e2e; border-radius: 99px; color: #bbb; font-size: 0.78rem; }
}
.pg-canvas { position: fixed; top: 0; left: 0; z-index: 2; width: 100%; height: 100vh; pointer-events: none; background: transparent; visibility: hidden; }
.pg-canvas.is-live { visibility: visible; }
.pg-cursor { position: fixed; top: 0; left: 0; z-index: 3; display: grid; place-items: center; width: 84px; height: 84px; border-radius: 50%; background: #eaa805; color: #111; font-weight: 700; pointer-events: none; transform: scale(0); }
@media (max-width: 800px) {
  .pg { grid-template-columns: minmax(0, 1fr); gap: 3rem; }
  .pg-card:nth-child(n) { grid-column: 1 / -1; margin-top: 0; }
}
</style>
