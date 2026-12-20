<script setup>
import { useImmersive } from "@/composables/useImmersive";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import * as THREE from "three";

const props = defineProps({ items: { type: Array, required: true } });
const emit = defineEmits(["fail"]);
const router = useRouter();

const stage = ref(null);
useImmersive(stage);
const canvas = ref(null);
const active = ref(0);
const cursor = ref("grab");
const N = props.items.length;

const TW = 540, TH = 380;          // card size, matches the 1.42 thumbnails
const R = 1250;                    // ring radius
const STEP = (Math.PI * 2) / N;
const AUTOPLAY_MS = 4800;

let renderer, scene, camera, frame, observer, resizer, dust;
let inView = false, started = false, lost = false, disposed = false, last = 0, clock;
const cards = [];
const textures = [];
const ptr = { nx: 0, ny: 0, inside: false };
const drag = { on: false, x: 0, moved: 0, hit: -1 };
const spin = { pos: 0, target: 0, vel: 0 };
let hoverCard = -1, idleAt = 0, startAt = 0, hovering = false;
const ray = new THREE.Raycaster();

const current = computed(() => props.items[active.value]);
const tags = computed(() => current.value.categories.slice(0, 3));
const pad = (n) => String(n).padStart(2, "0");
const mod = (v) => ((v % N) + N) % N;
const wrapN = (v) => v - N * Math.round(v / N);
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function loadImage(src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
function cardTexture(item, img) {
  const W = 864, H = 608, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.save(); roundRect(g, 0, 0, W, H, 40); g.clip();
  g.fillStyle = "#151a21"; g.fillRect(0, 0, W, H);
  if (img) { // cover, anchored to the top like the page screenshots
    const k = Math.max(W / img.width, H / img.height);
    g.drawImage(img, (W - img.width * k) / 2, 0, img.width * k, img.height * k);
  } else {
    g.fillStyle = "#e9e5dd"; g.font = "600 52px sans-serif"; g.textAlign = "center"; g.fillText(item.title, W / 2, H / 2);
  }
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.2)"; roundRect(g, 1.5, 1.5, W - 3, H - 3, 39); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  textures.push(t);
  return t;
}
function frameTexture() {
  const W = 960, H = 700, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.shadowColor = "#ffd34d"; g.shadowBlur = 44; g.lineWidth = 9; g.strokeStyle = "#ffd34d";
  roundRect(g, 48, 46, 864, 608, 44); g.stroke();
  g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = "#fff1b8"; roundRect(g, 48, 46, 864, 608, 44); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; textures.push(t);
  return t;
}

async function build() {
  const imgs = await Promise.all(props.items.map((p) => loadImage(p.img)));
  if (disposed || !scene) return;
  const geo = new THREE.PlaneGeometry(TW, TH);
  const frameGeo = new THREE.PlaneGeometry(TW * (960 / 864), TH * (700 / 608));
  const glow = frameTexture();
  props.items.forEach((item, i) => {
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cardTexture(item, imgs[i]), transparent: true, toneMapped: false }));
    const ring = new THREE.Mesh(frameGeo, new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    ring.position.z = 1.5;
    mesh.userData.card = i;
    const group = new THREE.Group();
    group.add(mesh, ring);
    scene.add(group);
    cards.push({ group, mesh, ring, h: 0 });
  });
  const count = 800, pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, rad = 700 + Math.random() * 1800;
    pos.set([Math.sin(a) * rad, (Math.random() - 0.5) * 1400, -400 - Math.cos(a) * rad * 0.6 - Math.random() * 600], i * 3);
  }
  dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({ color: 0xffd34d, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  scene.add(dust);
  if (inView) kick();
}

function layout(time, dt) {
  const intro = started ? ease((time - startAt) / 1.4) : 0;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const d = wrapN(i - spin.pos);                 // signed distance from the front, in cards
    const a = d * STEP * (0.35 + 0.65 * intro);
    const front = Math.max(0, 1 - Math.abs(d));     // 1 on the front card, 0 a card away
    const lit = hoverCard === i || Math.round(spin.pos) % N === i || mod(Math.round(spin.pos)) === i;
    c.h += ((mod(Math.round(spin.pos)) === i ? 1 : 0) - c.h) * Math.min(1, dt * 8);
    c.group.visible = Math.abs(a) < 1.7 && intro > 0;
    c.group.position.set(Math.sin(a) * R, 0, Math.cos(a) * R - R);
    c.group.rotation.set(-ptr.ny * 0.1 * front, a + ptr.nx * 0.14 * front, 0);
    c.group.scale.setScalar((0.8 + 0.2 * intro) * (1 + 0.1 * front));
    c.mesh.position.z = 40 * c.h;
    c.ring.position.z = 40 * c.h + 1.5;
    const fall = Math.min(1, Math.abs(d) / 3.2);
    c.mesh.material.color.setScalar(1 - 0.62 * Math.min(1, Math.abs(d) * 0.6));
    c.mesh.material.opacity = intro * (1 - fall * fall);
    c.ring.material.opacity = c.h * intro * (hoverCard === i ? 1 : 0.8);
    void lit;
  }
}

function setActive() {
  const i = mod(Math.round(spin.pos));
  if (i !== active.value) active.value = i;
}

// which card is under the pointer right now (-1 for none)
function pick() {
  if (!ptr.inside || !camera) return -1;
  ray.setFromCamera({ x: ptr.nx, y: -ptr.ny }, camera);
  const hits = ray.intersectObjects(cards.filter((c) => c.group.visible).map((c) => c.mesh), false);
  return hits.length ? hits[0].object.userData.card : -1;
}

function draw(dt) {
  if (!renderer || lost || !cards.length) return;
  const time = clock.getElapsedTime();
  if (!drag.on) {
    // spring to the target card, carrying any momentum from a drag
    spin.pos += spin.vel * dt;
    spin.vel *= Math.pow(0.04, dt);
    spin.pos += (spin.target - spin.pos) * (1 - Math.exp(-dt * 6));
    if (Math.abs(spin.vel) < 0.05) spin.vel = 0;
    // gentle autoplay while nobody is interacting
    if (inView && started && !hovering && time - idleAt > AUTOPLAY_MS / 1000) { spin.target = Math.round(spin.target) + 1; idleAt = time; }
  }
  setActive();
  camera.position.x += (ptr.nx * 60 - camera.position.x) * Math.min(1, dt * 3);
  camera.lookAt(0, 0, -200);
  camera.updateMatrixWorld();
  if (dust) dust.rotation.y = time * 0.012;
  layout(started ? time : 0, dt);

  const hit = drag.on ? hoverCard : pick();
  if (hit !== hoverCard) { hoverCard = hit; cursor.value = hit === -1 ? "grab" : "pointer"; }
  renderer.render(scene, camera);
}

function loop(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now; draw(dt);
  frame = inView ? requestAnimationFrame(loop) : 0;
}
function kick() { if (!frame && !disposed) { last = 0; frame = requestAnimationFrame(loop); } }

function resize() {
  if (!renderer || !stage.value) return;
  const w = stage.value.clientWidth, h = Math.max(1, stage.value.clientHeight), a = w / h;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = a; camera.fov = 36;
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // fit the front card in height, and in width on narrow screens
  const z = Math.max((TH * 1.5) / (2 * t), (TW * 1.25) / (2 * t * a));
  camera.position.set(camera.position.x, 40, z);
  camera.updateProjectionMatrix();
}

function pointer(e) {
  const r = stage.value.getBoundingClientRect();
  ptr.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
  ptr.ny = ((e.clientY - r.top) / r.height) * 2 - 1;
  ptr.inside = true;
}
function touchIdle() { idleAt = clock ? clock.getElapsedTime() : 0; }

function onMove(e) {
  pointer(e);
  hovering = true;
  if (!drag.on) return;
  const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx);
  const dCards = -dx / (stage.value.clientWidth * 0.2);
  spin.pos += dCards; spin.target = spin.pos;
  spin.vel = dCards / Math.max(0.008, 0.016) * 0.6;
  touchIdle();
}
function onDown(e) {
  pointer(e); drag.hit = pick(); drag.on = true; drag.x = e.clientX; drag.moved = 0; spin.vel = 0;
  canvas.value.setPointerCapture?.(e.pointerId);
}
function onUp(e) {
  const click = drag.moved < 6;
  drag.on = false;
  spin.vel = Math.max(-6, Math.min(6, spin.vel));
  spin.target = Math.round(spin.pos + spin.vel * 0.18);
  spin.vel = 0;
  touchIdle();
  const hit = drag.hit;
  drag.hit = -1;
  if (click && hit !== -1) {
    if (mod(Math.round(spin.pos)) === hit) open(props.items[hit]);
    else spin.target = Math.round(spin.pos) + wrapN(hit - Math.round(spin.pos));
  }
  if (e.pointerType !== "mouse") { ptr.inside = false; hoverCard = -1; }
}
function onLeave() { ptr.inside = false; hovering = false; hoverCard = -1; cursor.value = "grab"; ptr.nx = ptr.ny = 0; }
function onWheel(e) {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical wheel keeps scrolling the page
  e.preventDefault();
  spin.target = Math.round(spin.target + Math.sign(e.deltaX) * 0.5 * (Math.abs(e.deltaX) > 20 ? 1 : 0.3));
  touchIdle();
}
function go(step) { spin.target = Math.round(spin.target) + step; touchIdle(); }
function goTo(i) { spin.target = Math.round(spin.pos) + wrapN(i - Math.round(spin.pos)); touchIdle(); }
function onKey(e) {
  if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
}
function open(item) { router.push(item.href); }

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch { renderer = null; emit("fail"); return; }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(36, 1, 10, 6000);
  clock = new THREE.Clock();
  canvas.value.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.value.addEventListener("webglcontextrestored", () => { lost = false; kick(); });
  canvas.value.addEventListener("wheel", onWheel, { passive: false });
  resize(); build();
  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.3 && !started) { started = true; startAt = clock.getElapsedTime(); idleAt = startAt + 1.5; }
    if (inView) kick();
  }, { threshold: [0, 0.3] });
  observer.observe(stage.value);
  resizer = new ResizeObserver(resize);
  resizer.observe(stage.value);
});

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(frame);
  observer?.disconnect(); resizer?.disconnect();
  canvas.value?.removeEventListener("wheel", onWheel);
  if (renderer) {
    scene?.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    textures.forEach((t) => t.dispose());
    renderer.dispose(); renderer.forceContextLoss(); renderer = null;
  }
});
</script>

<template>
  <div class="ps" role="region" aria-roledescription="carousel" aria-label="Selected projects" tabindex="0" @keydown="onKey" @pointerleave="onLeave">
    <div class="ps__head">
      <div>
        <span class="ps__eyebrow">Selected projects</span>
        <h2 id="work-title">Work shaped around<br /><em>real business needs.</em></h2>
      </div>
      <a class="ps__all" href="/projects">All {{ items.length }} projects
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12L12 4M5 4h7v7" /></svg>
      </a>
    </div>

    <div ref="stage" class="ps__stage">
      <canvas ref="canvas" class="ps__canvas" :style="{ cursor: drag.on ? 'grabbing' : cursor }" aria-hidden="true"
        @pointermove="onMove" @pointerdown="onDown" @pointerup="onUp" @pointercancel="onLeave"></canvas>
      <button type="button" class="ps__arrow ps__arrow--prev" aria-label="Previous project" @click="go(-1)">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
      </button>
      <button type="button" class="ps__arrow ps__arrow--next" aria-label="Next project" @click="go(1)">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
      </button>
    </div>

    <div class="ps__info" aria-live="polite">
      <div class="ps__count"><b>{{ pad(active + 1) }}</b> / {{ pad(items.length) }}</div>
      <div class="ps__copy">
        <div class="ps__tags"><span v-for="t in tags" :key="t">{{ t }}</span></div>
        <h3>{{ current.title }}</h3>
        <p>{{ current.blurb || current.subtitle }}</p>
      </div>
      <a class="ps__cta" :href="current.href" @click.prevent="open(current)">View project
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
      </a>
    </div>
    <div class="ps__dots" role="tablist" aria-label="Choose a project">
      <button v-for="(p, i) in items" :key="p.id" type="button" role="tab" :aria-selected="i === active" :aria-label="p.title" :class="{ 'is-on': i === active }" @click="goTo(i)"></button>
    </div>
  </div>
</template>

<style scoped>
.ps { position: relative; display: flex; flex-direction: column; min-height: max(100svh, 760px); padding: clamp(5.5rem, 10vh, 7rem) 0 clamp(1.4rem, 3vh, 2.2rem); outline: none; user-select: none; }
.ps__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem; width: min(1200px, 100%); margin: 0 auto; padding: 0 clamp(1.15rem, 4vw, 3rem); }
.ps__eyebrow { color: #ffd34d; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.ps__head h2 { margin: 0.7rem 0 0; color: #f2f4f7; font-size: clamp(2rem, 3.7vw, 3.3rem); font-weight: 650; letter-spacing: -0.055em; line-height: 1.04; }
.ps__head h2 em { color: #ffd34d; font-style: normal; }
.ps__all { display: inline-flex; align-items: center; gap: 0.45rem; margin-bottom: 0.4rem; color: #ffd34d; font-size: 0.85rem; font-weight: 700; text-decoration: none; white-space: nowrap; }
.ps__all:hover { text-decoration: underline; }
.ps__stage { position: relative; flex: 1; min-height: 340px; }
.ps__canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; }
.ps__arrow { position: absolute; top: 50%; z-index: 2; display: grid; width: 2.9rem; height: 2.9rem; place-items: center; transform: translateY(-50%); border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 50%;
  background: rgba(8, 11, 15, 0.65); backdrop-filter: blur(8px); color: #f2f4f7; cursor: pointer; transition: background 0.2s, color 0.2s, border-color 0.2s; }
.ps__arrow:hover, .ps__arrow:focus-visible { background: #ffd34d; border-color: #ffd34d; color: #080b0f; outline: none; }
.ps__arrow--prev { left: clamp(0.6rem, 3vw, 2.5rem); }
.ps__arrow--next { right: clamp(0.6rem, 3vw, 2.5rem); }
.ps__info { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: clamp(1rem, 3vw, 2.5rem); width: min(1200px, 100%); margin: 0 auto; padding: 0 clamp(1.15rem, 4vw, 3rem); }
.ps__count { color: #8793a1; font-size: 0.95rem; font-variant-numeric: tabular-nums; }
.ps__count b { color: #ffd34d; font-size: 2rem; font-weight: 650; letter-spacing: -0.04em; }
.ps__tags { display: flex; flex-wrap: wrap; gap: 0.4rem 0.9rem; color: #ffd34d; font-size: 0.64rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
.ps__copy h3 { margin: 0.4rem 0 0.35rem; color: #f4f6f8; font-size: clamp(1.3rem, 2.2vw, 1.8rem); letter-spacing: -0.035em; }
.ps__copy p { margin: 0; max-width: 60ch; color: #9ca8b6; font-size: 0.9rem; line-height: 1.6; }
.ps__cta { display: inline-flex; align-items: center; gap: 0.6rem; padding: 0.8rem 1.25rem; border-radius: 999px; background: #ffd34d; color: #080b0f; font-size: 0.85rem; font-weight: 700; text-decoration: none; white-space: nowrap; transition: transform 0.2s, box-shadow 0.2s; }
.ps__cta:hover { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(255, 211, 77, 0.25); }
.ps__cta svg { transition: transform 0.2s; }
.ps__cta:hover svg { transform: translateX(3px); }
.ps__dots { display: flex; justify-content: center; gap: 0.5rem; margin-top: 1.2rem; }
.ps__dots button { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 99px; background: rgba(255, 255, 255, 0.25); cursor: pointer; transition: width 0.25s, background 0.25s; }
.ps__dots button.is-on { width: 26px; background: #ffd34d; }
.ps__dots button:focus-visible { outline: 2px solid #ffd34d; outline-offset: 3px; }
@media (max-width: 760px) {
  .ps__head { flex-direction: column; align-items: flex-start; gap: 0.8rem; }
  .ps__info { grid-template-columns: 1fr; gap: 0.7rem; }
  .ps__count { display: none; }
  .ps__arrow { top: auto; bottom: 0.5rem; transform: none; }
  .ps__cta { justify-self: start; }
}
</style>
