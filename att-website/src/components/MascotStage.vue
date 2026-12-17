<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";
import mascotUrl from "@/assets/img/amorboy/laptop-poses-banner.png";

const root = ref(null);
const canvas = ref(null);
const live = ref(false); // the plain image shows until the 3D scene is ready
let renderer, scene, camera, figure, orbits, frame = 0, watch, size, alive = true;
const look = { x: 0, y: 0 };

function dots(count, place, color, pointSize) {
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) data.set(place(i / count), i * 3);
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(data, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color, size: pointSize, transparent: true, opacity: 0.85, depthWrite: false }));
}

// a tilted ring of dots that passes in front of and behind the figure
function orbit(radius, tiltX, tiltZ, color, speed) {
  const ring = dots(420, (u) => {
    const a = u * Math.PI * 2, r = radius + (Math.random() - 0.5) * 0.18;
    return [Math.cos(a) * r, (Math.random() - 0.5) * 0.1, Math.sin(a) * r];
  }, color, 0.035);
  const holder = new THREE.Group();
  holder.rotation.set(tiltX, 0, tiltZ);
  holder.add(ring);
  holder.userData.speed = speed;
  return holder;
}

function draw(now = 0) {
  const t = now / 1000;
  figure.position.y = Math.sin(t * 1.2) * 0.07;
  figure.rotation.y += (look.x * 0.22 - figure.rotation.y) * 0.06;
  figure.rotation.x += (look.y * 0.08 - figure.rotation.x) * 0.06;
  orbits.children.forEach((o) => { if (o.userData.speed) o.children[0].rotation.y = t * o.userData.speed; });
  orbits.rotation.y += (look.x * 0.35 - orbits.rotation.y) * 0.05;
  camera.position.x += (look.x * 0.5 - camera.position.x) * 0.05;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}

function loop(now) {
  draw(now);
  frame = requestAnimationFrame(loop);
}

const move = (e) => {
  if (e.pointerType === "touch") return;
  look.x = (e.clientX / window.innerWidth) * 2 - 1;
  look.y = (e.clientY / window.innerHeight) * 2 - 1;
};

onMounted(() => {
  new THREE.TextureLoader().load(mascotUrl, (texture) => {
    if (!alive) return texture.dispose();
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    texture.colorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.z = 8;

    const ratio = texture.image.width / texture.image.height;
    const height = 3.9;
    figure = new THREE.Mesh(
      new THREE.PlaneGeometry(height * ratio, height),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.5 }),
    );
    orbits = new THREE.Group();
    orbits.add(
      orbit(2.35, 0.35, 0.18, 0xffd34d, 0.25),
      orbit(2.55, -0.3, -0.45, 0x7f93bd, -0.18),
      dots(260, () => [(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 6, -1 - Math.random() * 3], 0xffd34d, 0.03),
    );
    scene.add(figure, orbits);
    live.value = true;

    size = new ResizeObserver(() => {
      const w = root.value.clientWidth;
      if (!w) return;
      renderer.setSize(w, w, false);
      draw();
    });
    size.observe(root.value);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.addEventListener("pointermove", move, { passive: true });
    watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    });
    watch.observe(root.value);
  });
});

onBeforeUnmount(() => {
  alive = false;
  cancelAnimationFrame(frame);
  watch?.disconnect();
  size?.disconnect();
  window.removeEventListener("pointermove", move);
  scene?.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
  renderer?.dispose();
  renderer?.forceContextLoss();
});
</script>

<template>
  <div ref="root" class="mascot">
    <img v-show="!live" :src="mascotUrl" alt="" width="578" height="530" loading="lazy" decoding="async" />
    <canvas v-show="live" ref="canvas"></canvas>
  </div>
</template>

<style scoped>
.mascot { position: relative; z-index: 1; width: clamp(280px, 38vw, 560px); max-width: 100%; aspect-ratio: 1; margin-inline: auto; display: grid; place-items: center; }
.mascot img { width: 80%; height: auto; }
.mascot canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
</style>
