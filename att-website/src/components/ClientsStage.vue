<script setup>
import { useImmersive } from "@/composables/useImmersive";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import * as THREE from "three";

const props = defineProps({ clients: { type: Array, required: true } });
const emit = defineEmits(["fail"]);
const router = useRouter();

const root = ref(null);
useImmersive(root);
const canvas = ref(null);
const tip = ref({ show: false, x: 0, y: 0, name: "" });
const dragged = ref(false); // hides the hint once the visitor has explored
const cursor = ref("grab");

// layout: you stand inside a cylinder of logo tiles, three rows that drift in opposite directions
const ROWS = 3, R = 900, TW = 290, TH = 160, ROW_GAP = 200, Y0 = -70;
// Rows drift together at one speed and each row starts 6 logos further along, so the logos on screen never repeat
const ROW_SPEED = [0.03, 0.03, 0.03]; // rad/s
const FOCUS_RING = 650 / 580;

let renderer, scene, camera, frame, observer, resizer, stars, clock;
let inView = false, started = false, lost = false, disposed = false;
const tiles = []; // { group, mesh, ring, idx, row, base, h, delay }
const ptr = { x: 0, y: 0, nx: 0, ny: 0, inside: false };
const drag = { on: false, x: 0, moved: 0, last: 0, hit: -1 };
const view = { yaw: 0, vel: 0, pitch: 0 };
let hoverIdx = -1, focusIdx = -1;
const ray = new THREE.Raycaster();
const textures = [];

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function logoTexture(client, img) {
  const W = 580, H = 320, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  roundRect(g, 0, 0, W, H, 34);
  g.fillStyle = client.plate || "#ffffff";
  g.fill();
  g.save();
  roundRect(g, 0, 0, W, H, 34);
  g.clip();
  if (img) {
    const k = Math.min((W * 0.74) / img.width, (H * 0.5) / img.height) * (client.zoom || 1);
    g.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
  } else {
    g.fillStyle = "#222"; g.font = "600 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(client.name, W / 2, H / 2);
  }
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.18)";
  roundRect(g, 1.5, 1.5, W - 3, H - 3, 33); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  textures.push(t);
  return t;
}

function glowTexture() {
  const W = 650, H = 370, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.shadowColor = "#ffd34d"; g.shadowBlur = 34; g.lineWidth = 7; g.strokeStyle = "#ffd34d";
  roundRect(g, 36, 25, 580 - 0, 320, 36); g.stroke();
  g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = "#fff1b8";
  roundRect(g, 36, 25, 580, 320, 36); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  textures.push(t);
  return t;
}

async function build() {
  const n = props.clients.length;
  const images = await Promise.all(props.clients.map((c) => loadImage(c.logo)));
  if (disposed || !scene) return;
  const planeGeo = new THREE.PlaneGeometry(TW, TH);
  const ringGeo = new THREE.PlaneGeometry(TW * FOCUS_RING, TH * (370 / 320));
  const glow = glowTexture();
  const made = images.map((img, i) => logoTexture(props.clients[i], img));

  for (let r = 0; r < ROWS; r++) {
    for (let i = 0; i < n; i++) {
      const idx = (i + r * 6) % n;
      const mat = new THREE.MeshBasicMaterial({ map: made[idx], transparent: true, toneMapped: false });
      const mesh = new THREE.Mesh(planeGeo, mat);
      const ringMat = new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.z = 1.5;
      const group = new THREE.Group();
      mesh.userData.tile = tiles.length;
      group.add(mesh, ring);
      scene.add(group);
      tiles.push({ group, mesh, ring, idx, row: r, base: (i / n) * Math.PI * 2 + r * (Math.PI / n), h: 0, delay: (r * n + i) * 0.035 });
    }
  }

  // drifting dust in the distance
  const count = 900, pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const rad = 1300 + Math.random() * 1400, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 1800;
    pos.set([Math.sin(a) * rad, y, -Math.cos(a) * rad], i * 3);
  }
  stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({ color: 0xffd34d, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  stars.frustumCulled = false;
  scene.add(stars);
  place(0, 10);
  if (inView) kick();
}

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function place(time, dt) {
  const anyHover = hoverIdx !== -1 || focusIdx !== -1;
  for (const t of tiles) {
    const lit = (hoverIdx === t.mesh.userData.tile) || (focusIdx !== -1 && focusIdx === t.idx && t.row === 1);
    t.h += ((lit ? 1 : 0) - t.h) * Math.min(1, dt * 9);
    const e = started ? ease((time - t.delay) / 1.1) : 0;
    const a = t.base + ROW_SPEED[t.row] * time;
    t.angle = a;
    const rad = R * (1 + (1 - e) * 0.45);
    t.group.position.set(Math.sin(a) * rad, Y0 + (t.row - 1) * -ROW_GAP + (1 - e) * 140 * (t.row - 1), -Math.cos(a) * rad);
    t.group.rotation.y = -a;
    t.mesh.position.z = 70 * t.h;
    t.ring.position.z = 70 * t.h + 1.5;
    t.group.scale.setScalar((0.7 + 0.3 * e) * (1 + 0.07 * t.h));
    const dim = anyHover ? 0.45 + 0.55 * t.h : 1;
    t.mesh.material.color.setScalar(dim);
    t.mesh.material.opacity = e;
    t.ring.material.opacity = t.h * e;
  }
}

// which tile is under the pointer right now (-1 for none)
function pick() {
  if (!ptr.inside || !camera) return -1;
  ray.setFromCamera({ x: ptr.nx, y: -ptr.ny }, camera);
  const hits = ray.intersectObjects(tiles.map((t) => t.mesh), false);
  return hits.length ? hits[0].object.userData.tile : -1;
}

function draw(dt) {
  if (!renderer || lost || !tiles.length) return;
  const time = clock.getElapsedTime();

  // look around: dead zone in the middle, edges steer; dragging overrides
  if (turnTo !== null && !drag.on) {
    view.yaw += wrapPi(turnTo - view.yaw) * Math.min(1, dt * 3);
    view.vel = 0;
  } else if (!drag.on) {
    const steer = ptr.inside && Math.abs(ptr.nx) > 0.3 ? -Math.sign(ptr.nx) * (Math.abs(ptr.nx) - 0.3) * 0.7 : 0;
    const target = 0.035 + steer;
    view.vel += (target - view.vel) * Math.min(1, dt * 2.2);
    view.yaw += view.vel * dt;
  }
  view.pitch += ((ptr.inside ? -ptr.ny * 0.07 : 0) - view.pitch) * Math.min(1, dt * 3);
  camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
  camera.updateMatrixWorld();

  if (stars) stars.rotation.y = time * 0.01;
  place(started ? time - startAt : 0, dt);

  // what is under the cursor
  const hit = drag.on ? hoverIdx : pick();
  if (hit !== hoverIdx) {
    hoverIdx = hit;
    cursor.value = hit === -1 ? "grab" : "pointer";
    tip.value.name = hit === -1 ? "" : props.clients[tiles[hit].idx].name;
    tip.value.show = hit !== -1;
  }
  renderer.render(scene, camera);
}

let startAt = 0, last = 0;
function loop(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now;
  draw(dt);
  frame = inView ? requestAnimationFrame(loop) : 0;
}
function kick() {
  if (!frame && !disposed) { last = 0; frame = requestAnimationFrame(loop); }
}

function resize() {
  if (!renderer || !root.value) return;
  const w = root.value.clientWidth, h = root.value.clientHeight;
  const a = w / h;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = a;
  const fov = a >= 1.2 ? 62 : Math.min(84, 62 + (1.2 - a) * 40);
  // very wide screens: never show more than ~5 logos per row, or a logo could reappear in another row
  camera.fov = Math.min(fov, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(52)) / a)));
  camera.updateProjectionMatrix();
}

function setPointer(e) {
  const r = root.value.getBoundingClientRect();
  ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
  ptr.nx = (ptr.x / r.width) * 2 - 1;
  ptr.ny = (ptr.y / r.height) * 2 - 1;
  tip.value.x = ptr.x; tip.value.y = ptr.y;
}

function onMove(e) {
  setPointer(e);
  ptr.inside = true;
  if (drag.on) {
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    drag.moved += Math.abs(dx);
    const dyaw = dx * 0.0024;
    view.yaw += dyaw;
    view.vel = dyaw / Math.max(0.008, (e.timeStamp - drag.last) / 1000);
    drag.last = e.timeStamp;
    if (drag.moved > 6) { dragged.value = true; tip.value.show = false; }
  }
}
function onDown(e) {
  setPointer(e);
  ptr.inside = true;
  drag.hit = pick(); // remember what was pressed, so a tap on a tile opens it (touch has no hover)
  drag.on = true; drag.x = e.clientX; drag.moved = 0; drag.last = e.timeStamp;
  canvas.value.setPointerCapture?.(e.pointerId);
}
function onUp(e) {
  const wasClick = drag.moved < 6;
  drag.on = false;
  view.vel = Math.max(-1.6, Math.min(1.6, view.vel));
  const target = drag.hit;
  drag.hit = -1;
  if (wasClick && target !== -1 && tiles[target]) go(props.clients[tiles[target].idx].href);
  if (e.pointerType !== "mouse") { ptr.inside = false; hoverIdx = -1; }
}
function onLeave() { ptr.inside = false; hoverIdx = -1; tip.value.show = false; cursor.value = "grab"; }

function go(href) {
  if (/^https?:/.test(href)) window.location.href = href;
  else router.push(href);
}

// keyboard: tab through the real links, the stage turns to show each one
function focusClient(i) {
  focusIdx = i;
  const t = tiles.find((x) => x.idx === i && x.row === 1);
  if (t) turnTo = -t.angle;
}
function blurClient() { focusIdx = -1; turnTo = null; }
let turnTo = null;
const wrapPi = (v) => Math.atan2(Math.sin(v), Math.cos(v));

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    renderer = null; emit("fail"); return;
  }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, 1, 10, 4000);
  clock = new THREE.Clock();
  canvas.value.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.value.addEventListener("webglcontextrestored", () => { lost = false; kick(); });
  resize();
  build();

  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.3 && !started) { started = true; startAt = clock.getElapsedTime(); }
    if (inView) kick();
  }, { threshold: [0, 0.3] });
  observer.observe(root.value);
  resizer = new ResizeObserver(() => { resize(); });
  resizer.observe(root.value);
});

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(frame);
  observer?.disconnect();
  resizer?.disconnect();
  if (renderer) {
    scene?.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    textures.forEach((t) => t.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }
});
</script>

<template>
  <div ref="root" class="cs" @pointerleave="onLeave">
    <canvas ref="canvas" class="cs__canvas" :style="{ cursor: drag.on ? 'grabbing' : cursor }" aria-hidden="true"
      @pointermove="onMove" @pointerdown="onDown" @pointerup="onUp" @pointercancel="onLeave"></canvas>
    <div class="cs__fade" aria-hidden="true"></div>
    <header class="cs__head">
      <h2 id="clients-title">Good work is built <em>together.</em></h2>
      <p>A few of the teams and businesses I’ve had the pleasure to work with.</p>
    </header>
    <div class="cs__tip" :class="{ 'is-on': tip.show }" :style="{ transform: `translate(${tip.x + 18}px, ${tip.y + 18}px)` }" aria-hidden="true">
      <span>{{ tip.name }}</span>
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
    </div>
    <p class="cs__hint" :class="{ 'is-gone': dragged }" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" /></svg>
      Drag to look around · click a logo to see the work
    </p>
    <ul class="cs__sr">
      <li v-for="(client, i) in clients" :key="client.name">
        <a :href="client.href" @click.prevent="go(client.href)" @focus="focusClient(i)" @blur="blurClient">{{ client.name }}</a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.cs { position: relative; width: 100%; height: max(100svh, 620px); overflow: hidden; user-select: none; }
.cs__canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; }
.cs__fade { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(#080b0f 0, rgba(8, 11, 15, 0.85) 14%, transparent 34%, transparent 82%, rgba(8, 11, 15, 0.8)),
    radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(8, 11, 15, 0.7)); }
.cs__head { position: absolute; top: clamp(4.8rem, 11vh, 7rem); left: 0; right: 0; text-align: center; padding: 0 1.25rem; pointer-events: none; }
.cs__head h2 { margin: 0; color: #f2f4f7; font-size: clamp(2rem, 4.2vw, 3.5rem); font-weight: 680; letter-spacing: -0.045em; line-height: 1.08; }
.cs__head em { color: #ffd34d; font-style: normal; }
.cs__head p { margin: 0.8rem 0 0; color: #a8b2bf; font-size: 1rem; line-height: 1.6; }
.cs__tip { position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 0.5rem; padding: 0.45rem 0.8rem; border-radius: 999px; pointer-events: none;
  background: #ffd34d; color: #080b0f; font-size: 0.78rem; font-weight: 650; white-space: nowrap; opacity: 0; transition: opacity 0.18s; }
.cs__tip.is-on { opacity: 1; }
.cs__hint { position: absolute; left: 50%; bottom: clamp(1.2rem, 4vh, 2.2rem); transform: translateX(-50%); display: flex; align-items: center; gap: 0.6rem; margin: 0; padding: 0.55rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 999px; background: rgba(8, 11, 15, 0.6); backdrop-filter: blur(8px); color: #c3ccd7; font-size: 0.82rem; white-space: nowrap; pointer-events: none; transition: opacity 0.5s; }
.cs__hint svg { color: #ffd34d; }
.cs__hint.is-gone { opacity: 0; }
.cs__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); list-style: none; }
.cs__sr a:focus-visible { outline: 2px solid #ffd34d; }
@media (max-width: 640px) { .cs__hint { white-space: normal; text-align: center; width: max-content; max-width: 88vw; font-size: 0.76rem; } }
</style>
