<script setup>
// Full-screen backdrop for the closing call-to-action: every project and client mockup image, each shown once,
// drifting through a tilted 3D wall. Moving the pointer over it sends water ripples through the picture.
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";

defineProps({ fallback: { type: String, default: "" } }); // still image when WebGL or motion isn't available

// Every raster image under assets/img/project (logos and icons are left out). New folders and files are picked up automatically.
const found = import.meta.glob("../assets/img/project/**/*.{png,jpg,jpeg,webp}", { eager: true, query: "?url", import: "default" });
const SKIP = /(logo|icon|before|after|color-plates)/i;
const SOURCES = (() => {
  const byFolder = new Map();
  Object.entries(found).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).forEach(([path, url]) => {
    if (SKIP.test(path.split("/").pop())) return;
    const folder = path.split("/").slice(-2, -1)[0];
    if (!byFolder.has(folder)) byFolder.set(folder, []);
    byFolder.get(folder).push(url);
  });
  // interleave folders so neighbouring cards come from different projects
  const lists = [...byFolder.values()], out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) lists.forEach((l) => l[i] && out.push(l[i]));
  return out;
})();

const root = ref(null);
const canvas = ref(null);
const live = ref(false);

const CW = 420, CH = 296, PITCH_X = 470, PITCH_Y = 340, CAM_Z = 1400, RIPPLES = 12;
// big, squarish or tall mockups (laptop + tablet + phone compositions) get a double-width card of their own
const WW = PITCH_X * 2 - (PITCH_X - CW), WH = 556, PITCH_YW = 620, BIG_ASPECT = 1.3;

let renderer, scene, camera, group, target, quad, quadScene, quadCam, frame, io, ro, clock;
let inView = false, started = false, startAt = 0, disposed = false, last = 0, lost = false, building = false;
const cards = [], textures = [];
let maps = [], geo, geoWide;
const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -999, py: -999, inside: false, lx: -999, ly: -999, lt: 0 };
const rip = new Float32Array(RIPPLES * 3).fill(-1e5);
let ripN = 0;
const uniforms = {
  uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uHover: { value: 0 },
  uMouse: { value: new THREE.Vector2(-999, -999) }, uRip: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector3(-1e5, -1e5, -1e5)) },
};

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const loadImage = (src) => new Promise((res) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// a soft blurred copy of the picture behind the picture itself, so tall phone mockups and wide screens both fill the card
function cardTexture(img, wide = false) {
  const W = wide ? 800 : 512, H = wide ? 500 : 360, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.save(); roundRect(g, 0, 0, W, H, wide ? 34 : 26); g.clip();
  g.fillStyle = "#141920"; g.fillRect(0, 0, W, H);
  const cover = Math.max(W / img.width, H / img.height);
  try { g.filter = "blur(16px)"; } catch { /* older Safari: no blur */ }
  g.drawImage(img, (W - img.width * cover) / 2, (H - img.height * cover) / 2, img.width * cover, img.height * cover);
  g.filter = "none";
  g.fillStyle = "rgba(8,11,15,0.22)"; g.fillRect(0, 0, W, H);
  const fit = Math.min((W * (wide ? 0.95 : 0.92)) / img.width, (H * (wide ? 0.95 : 0.92)) / img.height);
  const w = img.width * fit, h = img.height * fit;
  g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  g.restore();
  g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.2)"; roundRect(g, 1.5, 1.5, W - 3, H - 3, 25); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 2;
  textures.push(t);
  return t;
}

function populate() {
  cards.forEach((c) => { group.remove(c.mesh); c.mesh.material.dispose(); });
  cards.length = 0;
  if (!maps.length) return;
  const w = root.value.clientWidth, h = root.value.clientHeight;
  geo = geo || new THREE.PlaneGeometry(CW, CH);
  geoWide = geoWide || new THREE.PlaneGeometry(WW, WH);
  const normal = maps.filter((m) => !m.wide), big = maps.filter((m) => m.wide);

  // columns left to right: single, double, single, single, double ... (doubles only when there are big mockups)
  const units = Math.ceil(w / PITCH_X) + 3, colsList = [];
  for (let used = 0, i = 0; used < units; i++) {
    const wide = big.length > 0 && i % 3 === 1;
    colsList.push({ wide, units: wide ? 2 : 1 });
    used += wide ? 2 : 1;
  }
  const nN = colsList.filter((c) => !c.wide).length || 1, nW = colsList.filter((c) => c.wide).length || 1;
  const baseN = Math.ceil((h * 2.1) / PITCH_Y) + 2, baseW = Math.ceil((h * 2.1) / PITCH_YW) + 2;
  const rowsN = Math.max(baseN, Math.ceil(normal.length / nN)), rowsW = Math.max(baseW, Math.ceil(big.length / nW));

  const totalUnits = colsList.reduce((s, c) => s + c.units, 0);
  let x = -(totalUnits * PITCH_X) / 2, nCur = 0, wCur = 0;
  colsList.forEach((col, ci) => {
    const rows = col.wide ? rowsW : rowsN, pitch = col.wide ? PITCH_YW : PITCH_Y, list = col.wide ? big : normal;
    const cx = x + (col.units * PITCH_X) / 2;
    x += col.units * PITCH_X;
    col.length = rows * pitch;
    const speed = (ci % 2 ? -1 : 1) * (20 + (ci % 3) * 8);
    for (let r = 0; r < rows; r++) {
      if (!list.length) break;
      const entry = list[(col.wide ? wCur++ : nCur++) % list.length]; // each picture once; repeats only if the wall is bigger than the set
      const mat = new THREE.MeshBasicMaterial({ map: entry.tex, transparent: true, toneMapped: false, depthWrite: false });
      const mesh = new THREE.Mesh(col.wide ? geoWide : geo, mat);
      group.add(mesh);
      cards.push({ mesh, r, pitch, length: col.length, x: cx, phase: Math.random() * 6.28, speed });
    }
  });
}

function resize() {
  if (!renderer || !root.value) return;
  const w = root.value.clientWidth, h = Math.max(1, root.value.clientHeight), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  target.setSize(Math.round(w * dpr), Math.round(h * dpr));
  uniforms.uRes.value.set(w, h);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / CAM_Z));
  camera.updateProjectionMatrix();
  populate();
}

function addRipple(x, y, t, strong = 1) {
  const i = ripN++ % RIPPLES;
  uniforms.uRip.value[i].set(x, y, t - (strong > 1 ? 0 : 0));
}

function draw(dt) {
  if (!renderer || lost) return;
  const t = clock.getElapsedTime();
  uniforms.uTime.value = t;
  mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 2.5);
  mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 2.5);
  uniforms.uHover.value += ((mouse.inside ? 1 : 0) - uniforms.uHover.value) * Math.min(1, dt * 4);
  uniforms.uMouse.value.set(mouse.px, mouse.py);

  if (cards.length) {
    const intro = started ? 1 - Math.pow(1 - Math.min(1, (t - startAt) / 2), 3) : 0;
    group.rotation.set(-0.62 + mouse.sy * 0.06 + Math.sin(t * 0.15) * 0.03, mouse.sx * 0.1, 0.34 + Math.sin(t * 0.11) * 0.03);
    group.position.set(mouse.sx * -30, 0, -120);
    for (const k of cards) {
      const u = (((k.r * k.pitch + t * k.speed) % k.length) + k.length) % k.length / k.length;
      k.mesh.position.set(k.x, (u - 0.5) * k.length, Math.sin(t * 0.6 + k.phase) * 26);
      const wave = Math.pow(Math.max(0, Math.sin((k.x + (u - 0.5) * k.length) * 0.0021 - t * 0.7)), 5);
      k.mesh.material.color.setScalar(0.66 + wave * 0.3);
      k.mesh.material.opacity = smooth(0, 0.08, u) * (1 - smooth(0.92, 1, u)) * intro;
    }
  }
  camera.updateMatrixWorld();
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(quadScene, quadCam);
}

function loop(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now; draw(dt);
  frame = inView ? requestAnimationFrame(loop) : 0;
}
function kick() { if (!frame && !disposed) { last = 0; frame = requestAnimationFrame(loop); } }

function onMove(e) {
  const r = root.value.getBoundingClientRect();
  const inside = e.clientY >= r.top && e.clientY <= r.bottom && e.clientX >= r.left && e.clientX <= r.right;
  mouse.inside = inside;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  if (!inside || !clock) return;
  mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
  const now = clock.getElapsedTime();
  // a new ripple whenever the pointer has travelled a little, like a finger trailing through water
  if (Math.hypot(mouse.px - mouse.lx, mouse.py - mouse.ly) > 70 && now - mouse.lt > 0.09) {
    addRipple(mouse.px, mouse.py, now);
    mouse.lx = mouse.px; mouse.ly = mouse.py; mouse.lt = now;
  }
}
function onDown(e) {
  const r = root.value.getBoundingClientRect();
  if (!clock || e.clientY < r.top || e.clientY > r.bottom) return;
  addRipple(e.clientX - r.left, e.clientY - r.top, clock.getElapsedTime());
}

async function build() {
  if (building || !SOURCES.length) return;
  building = true;
  const made = [];
  // load and shrink the pictures in small batches so the page never stalls
  for (let i = 0; i < SOURCES.length && !disposed; i += 4) {
    const imgs = await Promise.all(SOURCES.slice(i, i + 4).map(loadImage));
    imgs.forEach((img) => { if (img) { const wide = img.width / img.height < BIG_ASPECT; made.push({ wide, tex: cardTexture(img, wide) }); } });
    await new Promise((r) => requestAnimationFrame(r));
  }
  if (disposed) return;
  maps = made;
  populate();
  live.value = true;
  if (inView) kick();
}

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, antialias: false, powerPreference: "low-power" });
  } catch { renderer = null; return; }
  renderer.setClearColor(0x080b0f, 1);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 100, 6000);
  camera.position.set(0, 0, CAM_Z);
  group = new THREE.Group();
  scene.add(group);
  target = new THREE.WebGLRenderTarget(2, 2, { samples: 4 });
  target.texture.colorSpace = THREE.NoColorSpace;
  uniforms.uTex.value = target.texture;

  // the water: the scene is drawn into a texture, then bent by the ripples
  quadScene = new THREE.Scene();
  quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uRes, uMouse; uniform float uTime, uHover; uniform vec3 uRip[${RIPPLES}];
      void main(){
        vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
        vec2 off = vec2(0.0); float h = 0.0;
        for (int i = 0; i < ${RIPPLES}; i++) {
          float age = uTime - uRip[i].z;
          if (age < 0.0 || age > 4.0) continue;
          vec2 dv = px - uRip[i].xy; float d = length(dv) + 0.001;
          float front = age * 300.0;
          float env = exp(-pow((d - front) / 120.0, 2.0)) * exp(-age * 0.85);
          float s = sin((d - front) * 0.085) * env;
          off += dv / d * s * 22.0; h += s;
        }
        float dm = length(px - uMouse);
        float amb = exp(-dm / 240.0) * uHover;
        off += vec2(sin(px.y * 0.022 + uTime * 2.1), cos(px.x * 0.022 + uTime * 1.7)) * 6.0 * amb;
        h += sin(px.x * 0.03 + px.y * 0.02 - uTime * 2.4) * 0.25 * amb;
        vec2 o = vec2(off.x, -off.y) / uRes;
        vec3 c;
        c.r = texture2D(uTex, vUv + o * 1.15).r;
        c.g = texture2D(uTex, vUv + o).g;
        c.b = texture2D(uTex, vUv + o * 0.85).b;
        c += vec3(0.55, 0.7, 0.85) * max(h, 0.0) * 0.16 + vec3(1.0, 0.9, 0.6) * pow(max(h, 0.0), 3.0) * 0.2;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  quadScene.add(quad);

  clock = new THREE.Clock();
  canvas.value.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.value.addEventListener("webglcontextrestored", () => { lost = false; kick(); });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  resize();

  io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) { build(); kick(); }
    if (entry.intersectionRatio >= 0.15 && !started) { started = true; startAt = clock.getElapsedTime(); }
  }, { threshold: [0, 0.15], rootMargin: "700px 0px" });
  io.observe(root.value);
  ro = new ResizeObserver(resize);
  ro.observe(root.value);
});

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(frame);
  io?.disconnect(); ro?.disconnect();
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerdown", onDown);
  if (renderer) {
    cards.forEach((c) => c.mesh.material.dispose());
    geo?.dispose(); geoWide?.dispose(); quad.geometry.dispose(); quad.material.dispose(); target.dispose();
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
  background: radial-gradient(ellipse 48% 58% at 50% 50%, rgba(8, 11, 15, 0.8), rgba(8, 11, 15, 0.34) 62%, rgba(8, 11, 15, 0)),
    linear-gradient(#080b0f, transparent 18%, transparent 82%, #080b0f); }
</style>