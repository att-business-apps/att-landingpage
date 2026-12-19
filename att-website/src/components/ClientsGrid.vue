<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";

defineProps({ clients: { type: Array, required: true } });

const root = ref(null);
const canvas = ref(null);
const grid = ref(null);
const ready = ref(false); // true once tiles may start hidden
const shown = ref(false);

let renderer, scene, camera, frame, observer, resizer, halo, spark, floor;
let reduced = false, inView = false, start = 0, hovered = null;
const pointer = { x: 0, y: 0 };
// the comet: where it is on the hovered tile's outline (0..1), how fast it is going, and the mouse
const comet = { u: 0, target: 0, speed: 0, dir: 1, local: { x: 0, y: 0 } };
const TAIL = 84; // particles in the tail

const STAGGER = 0.05; // seconds between tiles
const PER_TILE = 140;

const vertex = `
  attribute vec3 from;
  attribute float delay, seed;
  uniform float uTime, uRatio;
  varying float vAlpha;
  void main() {
    float t = clamp((uTime - delay) / 1.25, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    vec3 p = mix(from, position, e);
    p.xy += vec2(sin(seed * 40.0 + uTime * 3.0), cos(seed * 60.0 + uTime * 3.0)) * 18.0 * (1.0 - e) * t;
    vAlpha = smoothstep(0.0, 0.15, t) * mix(1.0, 0.0, smoothstep(1.3, 2.2, uTime - delay));
    gl_PointSize = (1.6 + seed * 2.2) * uRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const floorVertex = `
  uniform float uTime, uRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += sin(p.x * 0.012 + uTime * 0.8) * 14.0 + cos(p.z * 0.016 + uTime * 0.6) * 14.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = 0.45 * (1.0 - smoothstep(200.0, 900.0, -p.z));
    gl_PointSize = 2.0 * uRatio;
    gl_Position = projectionMatrix * mv;
  }`;

const fragment = `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(1.0, 0.827, 0.302, vAlpha * smoothstep(0.5, 0.1, d));
  }`;

function material(vertexShader) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: fragment,
    uniforms: { uTime: { value: 0 }, uRatio: { value: renderer.getPixelRatio() } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

// point on a rounded-rectangle outline (corner radius r, like the tile's border-radius), u in [0, 1)
function onOutline(u, w, h, r = 0) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const sx = w - 2 * r, sy = h - 2 * r, arc = (Math.PI * r) / 2;
  let d = (((u % 1) + 1) % 1) * (2 * sx + 2 * sy + 4 * arc);
  const corner = (cx, cy, a0, dd) => { const a = a0 - dd / (r || 1); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  if (d < sx) return [-sx / 2 + d, h / 2];                                  // top edge, left to right
  d -= sx; if (d < arc) return corner(sx / 2, sy / 2, Math.PI / 2, d);      // top-right corner
  d -= arc; if (d < sy) return [w / 2, sy / 2 - d];                         // right edge, downward
  d -= sy; if (d < arc) return corner(sx / 2, -sy / 2, 0, d);               // bottom-right corner
  d -= arc; if (d < sx) return [sx / 2 - d, -h / 2];                        // bottom edge, right to left
  d -= sx; if (d < arc) return corner(-sx / 2, -sy / 2, -Math.PI / 2, d);   // bottom-left corner
  d -= arc; if (d < sy) return [-w / 2, -sy / 2 + d];                       // left edge, upward
  d -= sy; return corner(-sx / 2, sy / 2, Math.PI, d);                      // top-left corner
}

// the tile's real corner radius in px, so the particles follow the rounded shape
// outline position (0..1) closest to a point, so the comet can chase the mouse around the tile
function nearestOnOutline(px, py, w, h, r) {
  let best = 0, bestD = Infinity;
  for (let i = 0; i < 240; i++) {
    const [x, y] = onOutline(i / 240, w, h, r);
    const d = (x - px) * (x - px) + (y - py) * (y - py);
    if (d < bestD) { bestD = d; best = i / 240; }
  }
  return best;
}
const wrap = (v) => v - Math.round(v); // shortest way round the loop, in (-0.5, 0.5]

const radiusOf = (item) => parseFloat(getComputedStyle(item.querySelector(".cw__tile") || item).borderTopLeftRadius) || 0;

function clearScene() {
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  scene.clear();
}

// Rebuild particles so that 1 world unit = 1 CSS pixel and they land on the real tiles
function build() {
  if (!renderer) return;
  const box = root.value.getBoundingClientRect();
  const w = box.width, h = box.height;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.set(0, 0, h / 2 / Math.tan(THREE.MathUtils.degToRad(20)));
  camera.far = camera.position.z + 3000;
  camera.updateProjectionMatrix();
  clearScene();

  const to = [], from = [], delay = [], seed = [];
  [...grid.value.children].forEach((tile, i) => {
    // offset* values ignore CSS transforms, so mid-animation rebuilds stay accurate
    const cx = tile.offsetLeft + tile.offsetWidth / 2 - w / 2;
    const cy = h / 2 - (tile.offsetTop + tile.offsetHeight / 2);
    for (let n = 0; n < PER_TILE; n++) {
      const [x, y] = onOutline(n / PER_TILE, tile.offsetWidth, tile.offsetHeight, radiusOf(tile));
      to.push(cx + x, cy + y, 0);
      from.push((Math.random() - 0.5) * w * 1.4, (Math.random() - 0.5) * h * 1.4, -Math.random() * 900);
      delay.push(i * STAGGER + Math.random() * 0.2);
      seed.push(Math.random());
    }
  });
  const gather = new THREE.BufferGeometry();
  gather.setAttribute("position", new THREE.Float32BufferAttribute(to, 3));
  gather.setAttribute("from", new THREE.Float32BufferAttribute(from, 3));
  gather.setAttribute("delay", new THREE.Float32BufferAttribute(delay, 1));
  gather.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 1));
  const cloud = new THREE.Points(gather, material(vertex));
  cloud.name = "gather";
  cloud.frustumCulled = false;
  scene.add(cloud);

  const dots = [];
  for (let x = -w; x <= w; x += 34) for (let z = -900; z <= 150; z += 42) dots.push(x, -h / 2 + 30, z);
  floor = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(dots, 3)),
    material(floorVertex),
  );
  floor.frustumCulled = false;
  scene.add(floor);

  // comet that chases the mouse around the hovered tile: a fading tail plus a bright head
  const tail = new THREE.BufferGeometry();
  tail.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(TAIL * 3), 3));
  const tint = new Float32Array(TAIL * 3);
  tail.setAttribute("color", new THREE.BufferAttribute(tint, 3));
  halo = new THREE.Points(tail, new THREE.PointsMaterial({
    size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.frustumCulled = false;
  halo.visible = false;
  scene.add(halo);
  spark = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3)),
    new THREE.PointsMaterial({ color: 0xffe9a3, size: 9, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  spark.frustumCulled = false;
  spark.visible = false;
  scene.add(spark);
  draw(performance.now());
}

function draw(now) {
  if (!renderer) return;
  const time = reduced ? 10 : start ? (now - start) / 1000 : 0;
  scene.children.forEach((o) => { if (o.material.uniforms) o.material.uniforms.uTime.value = time; });

  if (halo) {
    const on = Boolean(hovered) && !reduced;
    halo.visible = spark.visible = on;
    if (on) {
      const t = hovered;
      const w = t.offsetWidth + 8, h = t.offsetHeight + 8, rad = radiusOf(t) + 4; // read once per frame
      const cx = t.offsetLeft + t.offsetWidth / 2 - root.value.clientWidth / 2;
      const cy = root.value.clientHeight / 2 - (t.offsetTop + t.offsetHeight / 2) + 5;

      // chase the mouse along the shortest way round the outline, easing in and out
      comet.target = nearestOnOutline(comet.local.x, comet.local.y, w, h, rad);
      const gap = wrap(comet.target - comet.u);
      const step = gap * 0.14;
      comet.u = (comet.u + step + 1) % 1;
      comet.speed += (Math.abs(step) - comet.speed) * 0.2;
      if (Math.abs(step) > 0.0004) comet.dir = Math.sign(step);

      // the faster it moves, the longer and brighter the tail; at rest it is a short glowing tip
      const len = 0.05 + Math.min(0.3, comet.speed * 7);
      const pos = halo.geometry.attributes.position;
      const col = halo.geometry.attributes.color;
      for (let i = 0; i < pos.count; i++) {
        const k = i / (pos.count - 1);
        const [x, y] = onOutline(comet.u - comet.dir * len * k, w, h, rad);
        pos.setXYZ(i, cx + x, cy + y, 0);
        const fade = Math.pow(1 - k, 1.6);
        col.setXYZ(i, fade, fade * 0.83, fade * 0.3);
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      const [hx, hy] = onOutline(comet.u, w, h, rad);
      spark.geometry.attributes.position.setXYZ(0, cx + hx, cy + hy, 0);
      spark.geometry.attributes.position.needsUpdate = true;
    }
  }
  if (floor) floor.position.x += (pointer.x * -24 - floor.position.x) * 0.04;
  renderer.render(scene, camera);
}

function loop(now) {
  draw(now);
  frame = inView && !reduced ? requestAnimationFrame(loop) : 0;
}

function trackComet(event, snap = false) {
  const r = event.currentTarget.getBoundingClientRect();
  comet.local.x = event.clientX - r.left - r.width / 2;
  comet.local.y = r.height / 2 - (event.clientY - r.top);
  if (snap) { // start right where the mouse came in, with no catching up
    const item = event.currentTarget.parentElement;
    comet.u = comet.target = nearestOnOutline(comet.local.x, comet.local.y, item.offsetWidth + 8, item.offsetHeight + 8, radiusOf(item) + 4);
    comet.speed = 0;
  }
}

function enter(event) {
  hovered = event.currentTarget.parentElement;
  trackComet(event, true);
}

function tilt(event) {
  if (reduced || event.pointerType === "touch") return;
  trackComet(event);
  const el = event.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (event.clientX - r.left) / r.width - 0.5;
  const y = (event.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--rx", `${-y * 12}deg`);
  el.style.setProperty("--ry", `${x * 14}deg`);
  el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
  el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
}

function leave(event) {
  hovered = null;
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

// "magnetic field": tiles near the cursor lean toward it, glow and grow; a soft spotlight follows the mouse
const field = { x: 0, y: 0, raf: 0, on: false };
const REACH = 280; // px of influence around the cursor

function applyField() {
  field.raf = 0;
  if (!root.value || !grid.value) return;
  const box = root.value.getBoundingClientRect();
  root.value.style.setProperty("--sx", `${field.x - box.left}px`);
  root.value.style.setProperty("--sy", `${field.y - box.top}px`);
  for (const item of grid.value.children) {
    const tile = item.firstElementChild;
    const r = item.getBoundingClientRect();
    const dx = field.x - (r.left + r.width / 2), dy = field.y - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    const near = field.on ? Math.pow(Math.max(0, 1 - d / REACH), 2) : 0;
    const pull = near * 9; // px the tile drifts toward the cursor
    tile.style.setProperty("--near", near.toFixed(3));
    tile.style.setProperty("--px", `${d ? (dx / d) * pull : 0}px`);
    tile.style.setProperty("--py", `${d ? (dy / d) * pull : 0}px`);
  }
}

function track(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  if (reduced || event.pointerType === "touch") return;
  field.x = event.clientX; field.y = event.clientY; field.on = true;
  if (!field.raf) field.raf = requestAnimationFrame(applyField);
}

function fieldOff() {
  field.on = false;
  hovered = null;
  if (!field.raf) field.raf = requestAnimationFrame(applyField);
}

onMounted(() => {
  reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (window.innerWidth <= 640) throw new Error("no 3D on phones");
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, 1, 1, 5000);
  } catch {
    renderer = null; // tiles still work without WebGL
  }
  ready.value = !reduced;

  observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (entry.intersectionRatio >= 0.25 && !shown.value) {
      shown.value = true;
      start = performance.now();
    }
    if (inView && !frame) frame = requestAnimationFrame(loop);
  }, { threshold: [0, 0.25] });
  observer.observe(root.value);

  resizer = new ResizeObserver(build);
  resizer.observe(root.value);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  cancelAnimationFrame(field.raf);
  observer?.disconnect();
  resizer?.disconnect();
  if (renderer) {
    clearScene();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }
});
</script>

<template>
  <div ref="root" class="cw" :class="{ 'cw--ready': ready, 'cw--shown': shown }" @pointermove="track" @pointerleave="fieldOff">
    <div class="cw__spot" aria-hidden="true"></div>
    <canvas ref="canvas" class="cw__canvas" aria-hidden="true"></canvas>
    <div class="cw__inner">
      <header class="cw__head">
        <h2 id="clients-title">Good work is built <em>together.</em></h2>
        <p>A few of the teams and businesses I’ve had the pleasure to work with.</p>
      </header>
      <ul ref="grid" class="cw__grid">
        <li v-for="(client, i) in clients" :key="client.name" class="cw__item" :style="{ '--delay': `${i * STAGGER + 0.85}s` }">
          <a class="cw__tile" :href="client.href" :style="{ '--plate': client.plate || '#fff', '--zoom': client.zoom || 1 }" :aria-label="`View work with ${client.name}`"
            @pointermove="tilt" @pointerenter="enter" @pointerleave="leave"
            @focus="hovered = $event.currentTarget.parentElement; comet.local.x = 0; comet.local.y = 999" @blur="leave">
            <img :src="client.logo" :alt="client.name" decoding="async" />
            <span class="cw__cap" aria-hidden="true">
              <span>{{ client.name }}</span>
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cw { position: relative; z-index: 2; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.cw__spot { position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: 0; transition: opacity 0.4s;
  background: radial-gradient(420px circle at var(--sx, 50%) var(--sy, 50%), rgba(255, 211, 77, 0.10), transparent 70%); }
.cw:hover .cw__spot { opacity: 1; }
.cw__canvas { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; pointer-events: none; }
/* grid and items stay unpositioned so tile offsets are measured from .cw */
.cw__inner { width: min(1200px, 100%); padding: 6rem clamp(1.15rem, 4vw, 3rem); }
.cw__head { position: relative; text-align: center; margin: 0 auto 3rem; }
.cw__head h2 { margin: 0; color: #f2f4f7; font-size: clamp(2rem, 4.2vw, 3.5rem); font-weight: 680; letter-spacing: -0.045em; line-height: 1.08; }
.cw__head em { color: #ffd34d; font-style: normal; }
.cw__head p { margin: 1rem 0 0; color: #a8b2bf; font-size: 1rem; line-height: 1.65; }
.cw__grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; margin: 0; padding: 0; list-style: none; }
.cw__item { flex: 0 0 calc((100% - 5rem) / 6); perspective: 700px; }
.cw__tile {
  position: relative; display: flex; align-items: center; justify-content: center; height: 104px; padding: 0 1rem; overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 14px; background: var(--plate);
  transform: translate(var(--px, 0px), var(--py, 0px)) scale(calc(1 + var(--near, 0) * 0.05)) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  border-color: rgba(255, 211, 77, calc(0.14 + var(--near, 0) * 0.45));
  transition: transform 0.22s ease-out, border-color 0.2s, box-shadow 0.2s, opacity 0.3s;
}
/* spotlight the tile under the cursor, quiet the rest */
.cw__grid:has(.cw__tile:hover) .cw__tile:not(:hover) { opacity: 0.55; }
.cw__tile::after { content: ""; position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 0.2s;
  background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 211, 77, 0.22), transparent 62%); }
.cw__tile:hover, .cw__tile:focus-visible { border-color: #ffd34d; box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45), 0 0 26px rgba(255, 211, 77, 0.18); transform: translate(var(--px, 0px), calc(var(--py, 0px) - 5px)) scale(1.04) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
.cw__tile:focus-visible { outline: 2px solid #ffd34d; outline-offset: 3px; }
.cw__tile:hover::after { opacity: 1; }
.cw__tile img { display: block; width: 100%; height: 58px; object-fit: contain; transform: scale(var(--zoom)); transition: transform 0.3s ease; }
.cw__tile:hover img, .cw__tile:focus-visible img { transform: translateY(-9px) scale(var(--zoom)); }
.cw__cap { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.42rem 0.75rem;
  background: #ffd34d; color: #080b0f; font-size: 0.72rem; font-weight: 650; letter-spacing: 0.01em; transform: translateY(101%); transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1); }
.cw__cap span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cw__cap svg { flex: none; transition: transform 0.25s; }
.cw__tile:hover .cw__cap, .cw__tile:focus-visible .cw__cap { transform: none; }
.cw__tile:hover .cw__cap svg { transform: translateX(3px); }
.cw--ready .cw__item { opacity: 0; transform: scale(0.94); }
.cw--shown .cw__item { opacity: 1; transform: none; transition: opacity 0.5s ease var(--delay), transform 0.6s ease var(--delay); }

@media (max-width: 900px) { .cw__item { flex-basis: calc((100% - 3rem) / 4); } }
@media (max-width: 640px) {
  .cw__inner { padding-block: 4rem; }
  .cw__head { margin-bottom: 1.75rem; }
  .cw__grid { gap: 0.6rem; }
  .cw__item { flex-basis: calc((100% - 1.2rem) / 3); }
  .cw__tile { height: 72px; padding: 0 0.5rem; border-radius: 10px; }
  .cw__tile img { height: 40px; }
  .cw__cap { display: none; }
  .cw__tile:hover img { transform: scale(var(--zoom)); }
}
@media (prefers-reduced-motion: reduce) { .cw__tile, .cw__tile img, .cw__cap { transition: none; } }
</style>
