<script setup>
// The audit "instrument": a particle core inside three gyroscope rings, one per pillar (performance, SEO, security).
// idle = calm dust, loading = scanning sweep, result = each ring fills to its score. Drag to turn it; hover or click a ring to pick that pillar.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as THREE from "three";

const props = defineProps({
  state: { type: String, default: "idle" },                 // idle | loading | result
  scores: { type: Object, default: () => ({ performance: 0, seo: 0, bestPractices: 0 }) },
  selected: { type: String, default: "" },
  interactive: { type: Boolean, default: true },
});
const emit = defineEmits(["select", "fail"]);

const KEYS = ["performance", "seo", "bestPractices"];
const RINGS = [
  { r: 1.1, rx: 1.2, rz: 0.0, spin: 0.16 },
  { r: 1.55, rx: 0.72, rz: 0.5, spin: -0.12 },
  { r: 2.0, rx: 0.3, rz: -0.45, spin: 0.09 },
];
const GOOD = new THREE.Color("#3ddc97"), OK = new THREE.Color("#ffd34d"), POOR = new THREE.Color("#ff6b5a"), IDLE = new THREE.Color("#ffd34d");
const bandColor = (s) => (s >= 90 ? GOOD : s >= 50 ? OK : POOR);

const wrap = ref(null);
const canvas = ref(null);
const cursor = ref("grab");

let renderer, scene, camera, root, frame, io, ro, clock, core, dust;
let inView = false, last = 0, disposed = false, lost = false;
const rings = [], hit = [];
const ptr = { nx: 0, ny: 0, inside: false };
const drag = { on: false, x: 0, y: 0, moved: 0, hit: -1 };
const view = { yaw: 0.3, pitch: 0.15, vy: 0, vx: 0 };
const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ray = new THREE.Raycaster();
let hover = -1, appearAt = -1;

const RING_VERT = `
attribute float aAngle; attribute float aRand;
uniform float uFill, uTime, uSel, uScan, uPx;
varying float vLit; varying float vHead; varying float vScan;
void main(){
  vLit = 1.0 - smoothstep(uFill - 0.006, uFill, aAngle);
  vHead = exp(-pow((aAngle - uFill) * 38.0, 2.0));
  vScan = pow(max(0.0, sin(aAngle * 6.2831 - uTime * 3.2)), 10.0) * uScan;
  vec3 p = position; p.z += sin(uTime * 1.4 + aRand * 6.2831) * 0.02 * (1.0 + uSel * 2.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (mix(1.9, 3.1, vLit) + vHead * 3.2 + vScan * 3.0 + uSel * 1.4) * uPx * (6.5 / -mv.z);
}`;
const RING_FRAG = `
uniform vec3 uColor; uniform float uDim;
varying float vLit; varying float vHead; varying float vScan;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 col = mix(vec3(0.55, 0.6, 0.7), uColor, vLit) + vec3(1.0, 0.95, 0.8) * (vHead + vScan) * 0.7;
  float alpha = (mix(0.34, 0.95, vLit) + vHead * 0.5 + vScan * 0.5) * uDim;
  gl_FragColor = vec4(col, alpha * a);
}`;
const CORE_VERT = `
attribute float aRand;
uniform float uTime, uLoad, uPx, uPulse;
varying float vR;
void main(){
  vec3 p = position;
  float w = sin(uTime * 4.0 - length(p) * 7.0 + aRand * 2.0);
  p *= 1.0 + (0.05 * w * uLoad) + uPulse * 0.08 + 0.015 * sin(uTime * 1.2 + aRand * 6.2831);
  vR = 0.5 + 0.5 * w;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.0 + vR * uLoad * 2.0) * uPx * (6.5 / -mv.z);
}`;
const CORE_FRAG = `
uniform vec3 uTint; varying float vR;
void main(){ float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(mix(uTint, vec3(1.0), vR * 0.35), 0.75 * a); }`;

function build() {
  root = new THREE.Group();
  scene.add(root);
  const px = renderer.getPixelRatio();
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

  RINGS.forEach((cfg, i) => {
    const N = 900, pos = new Float32Array(N * 3), ang = new Float32Array(N), rnd = new Float32Array(N);
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2, j = (Math.random() - 0.5) * 0.07;
      pos.set([Math.cos(a) * (cfg.r + j), Math.sin(a) * (cfg.r + j), (Math.random() - 0.5) * 0.06], k * 3);
      ang[k] = k / N; rnd[k] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aAngle", new THREE.BufferAttribute(ang, 1));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uFill: { value: 0.05 }, uTime: { value: 0 }, uSel: { value: 0 }, uScan: { value: 0 }, uPx: { value: px }, uColor: { value: IDLE.clone() }, uDim: { value: 1 } },
      vertexShader: RING_VERT, fragmentShader: RING_FRAG, ...add,
    });
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    const holder = new THREE.Group();
    holder.rotation.set(cfg.rx, 0, cfg.rz);
    const spinner = new THREE.Group();
    spinner.add(pts);
    holder.add(spinner);
    // invisible band used only for picking
    const pick = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.13, 6, 48), new THREE.MeshBasicMaterial({ visible: false }));
    pick.userData.ring = i;
    holder.add(pick);
    hit.push(pick);
    root.add(holder);
    rings.push({ mat, spinner, cfg, fill: 0.05, color: IDLE.clone(), sel: 0, dim: 1, scan: 0 });
  });

  // the particle core
  const n = 900, cp = new Float32Array(n * 3), cr = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const y = 1 - (k / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = k * 2.399963;
    cp.set([Math.cos(th) * rad * 0.58, y * 0.58, Math.sin(th) * rad * 0.58], k * 3);
    cr[k] = Math.random();
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute("position", new THREE.BufferAttribute(cp, 3));
  cg.setAttribute("aRand", new THREE.BufferAttribute(cr, 1));
  core = new THREE.Points(cg, new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLoad: { value: 0 }, uPx: { value: px }, uPulse: { value: 0 }, uTint: { value: IDLE.clone() } },
    vertexShader: CORE_VERT, fragmentShader: CORE_FRAG, ...add,
  }));
  core.frustumCulled = false;
  root.add(core);

  // far dust
  const dn = 360, dp = new Float32Array(dn * 3);
  for (let k = 0; k < dn; k++) {
    const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = 3.4 + Math.random() * 4;
    dp.set([Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r], k * 3);
  }
  dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dp, 3)),
    new THREE.PointsMaterial({ color: 0xffd34d, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  scene.add(dust);
}

function targetFill(i, t) {
  if (props.state === "loading") return 0.5 + 0.5 * Math.sin(t * 1.6 - i * 0.8);
  if (props.state === "result") return Math.max(0, Math.min(100, props.scores[KEYS[i]] || 0)) / 100;
  return 0.05 + 0.02 * Math.sin(t * 1.2 + i);
}

function draw(dt) {
  if (!renderer || lost || !root) return;
  const t = clock.getElapsedTime();
  const resultNow = props.state === "result";
  const sel = KEYS.indexOf(props.selected);
  const focus = hover !== -1 ? hover : sel;

  if (!drag.on) {
    view.yaw += view.vy * dt; view.pitch += view.vx * dt;
    view.vy *= Math.pow(0.05, dt); view.vx *= Math.pow(0.05, dt);
    if (!reduced) view.yaw += dt * (props.state === "loading" ? 0.5 : 0.1);
  }
  view.pitch = Math.max(-0.7, Math.min(0.8, view.pitch));
  root.rotation.set(view.pitch + ptr.ny * 0.08, view.yaw + ptr.nx * 0.12, 0);

  const overall = (props.scores.performance + props.scores.seo + props.scores.bestPractices) / 3;
  rings.forEach((r, i) => {
    const staggerOk = !resultNow || t - appearAt > i * 0.18;
    const target = staggerOk ? targetFill(i, t) : 0.02;
    r.fill += (target - r.fill) * Math.min(1, dt * (resultNow ? 2.4 : 6));
    r.scan += ((props.state === "loading" ? 1 : 0) - r.scan) * Math.min(1, dt * 4);
    const col = resultNow ? bandColor(props.scores[KEYS[i]]) : IDLE;
    r.color.lerp(col, Math.min(1, dt * 6));
    r.sel += ((i === focus ? 1 : 0) - r.sel) * Math.min(1, dt * 8);
    r.dim += ((focus !== -1 && i !== focus ? 0.45 : 1) - r.dim) * Math.min(1, dt * 8);
    const u = r.mat.uniforms;
    u.uFill.value = r.fill; u.uTime.value = t; u.uScan.value = r.scan; u.uSel.value = r.sel; u.uDim.value = r.dim; u.uColor.value.copy(r.color);
    r.spinner.rotation.z += r.cfg.spin * dt * (reduced ? 0 : 1 + r.sel * 2 + (props.state === "loading" ? 2 : 0));
    r.spinner.parent.scale.setScalar(1 + r.sel * 0.05);
  });
  const cu = core.material.uniforms;
  cu.uTime.value = t;
  cu.uLoad.value += ((props.state === "loading" ? 1 : 0) - cu.uLoad.value) * Math.min(1, dt * 3);
  cu.uPulse.value *= Math.pow(0.02, dt);
  cu.uTint.value.lerp(resultNow ? bandColor(overall) : IDLE, Math.min(1, dt * 4));
  dust.rotation.y = t * 0.02;

  if (props.interactive && ptr.inside && !drag.on) {
    ray.setFromCamera({ x: ptr.nx, y: -ptr.ny }, camera);
    const h = ray.intersectObjects(hit, false)[0];
    const idx = h ? h.object.userData.ring : -1;
    if (idx !== hover) { hover = idx; cursor.value = idx === -1 ? "grab" : "pointer"; }
  } else if (!ptr.inside && hover !== -1) { hover = -1; }
  renderer.render(scene, camera);
}

function loop(now) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now; draw(dt);
  frame = inView ? requestAnimationFrame(loop) : 0;
}
function kick() { if (!frame && !disposed) { last = 0; frame = requestAnimationFrame(loop); } }

function resize() {
  if (!renderer || !wrap.value) return;
  const w = wrap.value.clientWidth, h = Math.max(1, wrap.value.clientHeight), a = w / h;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  const px = renderer.getPixelRatio();
  rings.forEach((r) => (r.mat.uniforms.uPx.value = px));
  core.material.uniforms.uPx.value = px;
  camera.aspect = a;
  camera.position.z = Math.max(6.9, 2.6 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a));
  camera.updateProjectionMatrix();
}

function setPtr(e) {
  const r = wrap.value.getBoundingClientRect();
  ptr.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
  ptr.ny = ((e.clientY - r.top) / r.height) * 2 - 1;
  ptr.inside = true;
}
function onMove(e) {
  setPtr(e);
  if (!drag.on) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  view.yaw += dx * 0.008; view.pitch += dy * 0.006;
  view.vy = dx * 0.008 / 0.016 * 0.4; view.vx = dy * 0.006 / 0.016 * 0.4;
}
function onDown(e) {
  setPtr(e);
  drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.hit = hover;
  if (e.pointerType !== "mouse") { // touch has no hover: pick what was tapped
    ray.setFromCamera({ x: ptr.nx, y: -ptr.ny }, camera);
    const h = ray.intersectObjects(hit, false)[0];
    drag.hit = h ? h.object.userData.ring : -1;
  }
  canvas.value.setPointerCapture?.(e.pointerId);
}
function onUp(e) {
  drag.on = false;
  if (drag.moved < 6 && drag.hit !== -1 && props.interactive) {
    emit("select", KEYS[drag.hit]);
    core.material.uniforms.uPulse.value = 1;
  }
  drag.hit = -1;
  if (e.pointerType !== "mouse") { ptr.inside = false; hover = -1; }
}
function onLeave() { ptr.inside = false; hover = -1; cursor.value = "grab"; }

watch(() => props.state, (s) => { if (s === "result") appearAt = clock ? clock.getElapsedTime() : 0; });

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch { renderer = null; emit("fail"); return; }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0, 7.2);
  clock = new THREE.Clock();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  build();
  canvas.value.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.value.addEventListener("webglcontextrestored", () => { lost = false; kick(); });
  resize();
  io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) kick(); }, { threshold: 0 });
  io.observe(wrap.value);
  ro = new ResizeObserver(resize);
  ro.observe(wrap.value);
  if (props.state === "result") appearAt = 0;
});

onBeforeUnmount(() => {
  disposed = true;
  cancelAnimationFrame(frame);
  io?.disconnect(); ro?.disconnect();
  if (renderer) {
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    renderer.dispose(); renderer.forceContextLoss(); renderer = null;
  }
});
</script>

<template>
  <div ref="wrap" class="as3d" @pointerleave="onLeave">
    <canvas ref="canvas" class="as3d__canvas" :style="{ cursor: drag.on ? 'grabbing' : cursor }" aria-hidden="true"
      @pointermove="onMove" @pointerdown="onDown" @pointerup="onUp" @pointercancel="onLeave"></canvas>
    <slot />
  </div>
</template>

<style scoped>
.as3d { position: relative; width: 100%; height: 100%; }
.as3d__canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; }
</style>