<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";

defineProps({ clients: { type: Array, required: true } });

const root = ref(null);
const canvas = ref(null);
const grid = ref(null);
const ready = ref(false); // true once tiles may start hidden
const shown = ref(false);

let renderer, scene, camera, frame, observer, resizer, halo, floor;
let reduced = false, inView = false, start = 0, hovered = null;
const pointer = { x: 0, y: 0 };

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

  // comet that circles the hovered tile
  const tail = new THREE.BufferGeometry();
  tail.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(60 * 3), 3));
  halo = new THREE.Points(tail, new THREE.PointsMaterial({
    color: 0xffd34d, size: 3, sizeAttenuation: false, transparent: true, depthWrite: false,
  }));
  halo.frustumCulled = false;
  halo.visible = false;
  scene.add(halo);
  draw(performance.now());
}

function draw(now) {
  if (!renderer) return;
  const time = reduced ? 10 : start ? (now - start) / 1000 : 0;
  scene.children.forEach((o) => { if (o.material.uniforms) o.material.uniforms.uTime.value = time; });

  if (halo) {
    halo.visible = Boolean(hovered) && !reduced;
    if (halo.visible) {
      const t = hovered;
      const cx = t.offsetLeft + t.offsetWidth / 2 - root.value.clientWidth / 2;
      const cy = root.value.clientHeight / 2 - (t.offsetTop + t.offsetHeight / 2) + 5;
      const pos = halo.geometry.attributes.position;
      const rad = radiusOf(t) + 4; // read once per frame, not per particle
      for (let i = 0; i < pos.count; i++) {
        const [x, y] = onOutline(time * 0.45 - i * 0.004, t.offsetWidth + 8, t.offsetHeight + 8, rad);
        pos.setXYZ(i, cx + x, cy + y, 0);
      }
      pos.needsUpdate = true;
    }
  }
  if (floor) floor.position.x += (pointer.x * -24 - floor.position.x) * 0.04;
  renderer.render(scene, camera);
}

function loop(now) {
  draw(now);
  frame = inView && !reduced ? requestAnimationFrame(loop) : 0;
}

function tilt(event) {
  if (reduced || event.pointerType === "touch") return;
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

function track(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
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
  <div ref="root" class="cw" :class="{ 'cw--ready': ready, 'cw--shown': shown }" @pointermove="track">
    <canvas ref="canvas" class="cw__canvas" aria-hidden="true"></canvas>
    <div class="cw__inner">
      <header class="cw__head">
        <h2 id="clients-title">Good work is built <em>together.</em></h2>
        <p>A few of the teams and businesses I’ve had the pleasure to work with.</p>
      </header>
      <ul ref="grid" class="cw__grid">
        <li v-for="(client, i) in clients" :key="client.name" class="cw__item" :style="{ '--delay': `${i * STAGGER + 0.85}s` }">
          <a class="cw__tile" :href="client.href" :style="{ '--plate': client.plate || '#fff', '--zoom': client.zoom || 1 }" :aria-label="`View work with ${client.name}`"
            @pointermove="tilt" @pointerenter="hovered = $event.currentTarget.parentElement" @pointerleave="leave"
            @focus="hovered = $event.currentTarget.parentElement" @blur="leave">
            <img :src="client.logo" :alt="client.name" decoding="async" />
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cw { position: relative; z-index: 2; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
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
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.18s ease-out, border-color 0.2s, box-shadow 0.2s;
}
.cw__tile::after { content: ""; position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 0.2s;
  background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 211, 77, 0.22), transparent 62%); }
.cw__tile:hover, .cw__tile:focus-visible { border-color: #ffd34d; box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45), 0 0 26px rgba(255, 211, 77, 0.18); transform: translateY(-5px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); }
.cw__tile:focus-visible { outline: 2px solid #ffd34d; outline-offset: 3px; }
.cw__tile:hover::after { opacity: 1; }
.cw__tile img { display: block; width: 100%; height: 58px; object-fit: contain; transform: scale(var(--zoom)); }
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
}
</style>