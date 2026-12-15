<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const journey = ref(null);
const stage = ref(null);
const canvas = ref(null);
const progressBar = ref(null);
const activeStep = ref(0);

const steps = [
  {
    number: "01",
    label: "Understand",
    title: "Start with the right question.",
    body: "We get clear on your audience, your offer and the next business goal. Every good digital experience starts with knowing what it needs to change.",
    note: "Clarity before screens",
  },
  {
    number: "02",
    label: "Shape",
    title: "Give the idea a direction.",
    body: "Together, we turn the brief into a focused plan: the right story, useful user journeys and a realistic path from first draft to launch.",
    note: "Strategy shaped around you",
  },
  {
    number: "03",
    label: "Create",
    title: "Make every detail move it forward.",
    body: "Design and development work side by side. You see the work as it takes shape and work directly with Dinesh at every step.",
    note: "One-to-one collaboration",
  },
  {
    number: "04",
    label: "Grow",
    title: "Launch with a next step in mind.",
    body: "A launch is a beginning. We use real feedback and performance signals to keep improving the experience and help turn more visits into enquiries.",
    note: "Built to keep getting better",
  },
];

let renderer;
let scene;
let camera;
let world;
let core;
let wireCore;
let orbitGroup;
let satellites = [];
let animationFrame = 0;
let journeyContext;
let resizeObserver;
let visibilityObserver;
let isInView = true;
let pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
let currentStep = 0;
let scrollProgress = 0;
let reducedMotion = false;

function createScene() {
  if (!canvas.value) return;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas.value,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    journey.value?.classList.add("att-journey-no-webgl");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(canvas.value.clientWidth, canvas.value.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, canvas.value.clientWidth / canvas.value.clientHeight, 0.1, 80);
  camera.position.set(0, 0, 9.5);

  world = new THREE.Group();
  world.position.set(1.35, 0, 0);
  scene.add(world);

  scene.add(new THREE.AmbientLight(0xbfc9d9, 1.4));
  const keyLight = new THREE.PointLight(0xffd45a, 18, 20);
  keyLight.position.set(2.5, 3.5, 5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x528cff, 13, 18);
  rimLight.position.set(-4, -2, 3);
  scene.add(rimLight);

  core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.08, 4),
    new THREE.MeshPhysicalMaterial({
      color: 0xe9bb37,
      emissive: 0x553b04,
      emissiveIntensity: 0.52,
      roughness: 0.25,
      metalness: 0.52,
      clearcoat: 0.9,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0.92,
    }),
  );
  world.add(core);

  wireCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 2),
    new THREE.MeshBasicMaterial({ color: 0xffdf78, wireframe: true, transparent: true, opacity: 0.22 }),
  );
  world.add(wireCore);

  orbitGroup = new THREE.Group();
  world.add(orbitGroup);
  [1.58, 1.88, 2.2].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, index === 1 ? 0.009 : 0.006, 8, 180),
      new THREE.MeshBasicMaterial({
        color: index === 1 ? 0xffd45a : 0x9eb8dc,
        transparent: true,
        opacity: index === 1 ? 0.62 : 0.28,
      }),
    );
    ring.rotation.set(index * 0.78 + 0.35, index * 0.5, index * 0.95);
    orbitGroup.add(ring);
  });

  const particleCount = 540;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const radius = 2.3 + Math.random() * 1.8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ color: 0xc4d3ec, size: 0.025, transparent: true, opacity: 0.66, sizeAttenuation: true }),
  );
  world.add(particles);

  satellites = [];
  steps.forEach((step, index) => {
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(index === 0 ? 0.085 : 0.065, 18, 18),
      new THREE.MeshStandardMaterial({
        color: index === 0 ? 0xffd45a : 0xa7bce0,
        emissive: index === 0 ? 0x72500b : 0x172b4b,
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.25,
      }),
    );
    const angle = (index / steps.length) * Math.PI * 2 - Math.PI / 2;
    node.position.set(Math.cos(angle) * 2.18, Math.sin(angle) * 2.18, index % 2 ? 0.24 : -0.22);
    orbitGroup.add(node);
    satellites.push(node);
  });

  const onResize = () => {
    if (!canvas.value || !renderer || !camera) return;
    const { clientWidth, clientHeight } = canvas.value;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    camera.position.z = window.innerWidth < 700 ? 10.4 : 9.5;
  };
  resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(canvas.value);

  const render = () => {
    if (reducedMotion || !isInView) {
      renderer.render(scene, camera);
      animationFrame = 0;
      return;
    }
    animationFrame = requestAnimationFrame(render);
    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;
    world.rotation.x = pointer.y * 0.2 + scrollProgress * 0.56;
    world.rotation.y = pointer.x * 0.3 + scrollProgress * Math.PI * 1.6;
    world.rotation.z = scrollProgress * 0.22;
    orbitGroup.rotation.y = -scrollProgress * Math.PI * 1.1;
    orbitGroup.rotation.x = Math.sin(scrollProgress * Math.PI * 2) * 0.16;
    wireCore.rotation.x = -world.rotation.y * 0.7;
    wireCore.rotation.y = world.rotation.x * 0.8;
    core.scale.setScalar(1 + Math.sin(performance.now() * 0.0014) * (reducedMotion ? 0 : 0.018));

    satellites.forEach((node, index) => {
      const material = node.material;
      const isActive = index <= currentStep;
      material.color.set(isActive ? 0xffd45a : 0xa7bce0);
      material.emissive.set(isActive ? 0x72500b : 0x172b4b);
      material.emissiveIntensity = isActive ? 1.8 : 0.48;
    });
    renderer.render(scene, camera);
  };
  render();

  visibilityObserver = new IntersectionObserver(([entry]) => {
    isInView = entry.isIntersecting;
    if (isInView && !reducedMotion && !animationFrame) animationFrame = requestAnimationFrame(render);
    if (!isInView && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  }, { threshold: 0 });
  if (stage.value) visibilityObserver.observe(stage.value);

  stage.value?.addEventListener("pointermove", onPointerMove, { passive: true });
  stage.value?.addEventListener("pointerleave", onPointerLeave, { passive: true });
}

function onPointerMove(event) {
  if (!stage.value) return;
  const bounds = stage.value.getBoundingClientRect();
  pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
  pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
}

function onPointerLeave() {
  pointer.targetX = 0;
  pointer.targetY = 0;
}

function goToStep(index) {
  const trigger = ScrollTrigger.getById("amortree-growth-journey");
  if (!trigger || reducedMotion) {
    activeStep.value = index;
    currentStep = index;
    return;
  }
  const ratio = index / (steps.length - 1);
  window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * ratio, behavior: "smooth" });
}

function setupScrollJourney() {
  if (!journey.value || !stage.value) return;
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    journey.value.classList.add("att-journey-reduced-motion");
    return;
  }

  journeyContext = gsap.context(() => {
    const state = { progress: 0 };
    gsap.to(state, {
      progress: 1,
      ease: "none",
      scrollTrigger: {
        id: "amortree-growth-journey",
        trigger: journey.value,
        pin: stage.value,
        start: "top top",
        end: `+=${steps.length * 920}`,
        scrub: 1,
        anticipatePin: 1,
        pinType: "transform",
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollProgress = self.progress;
          if (progressBar.value) progressBar.value.style.transform = `scaleX(${self.progress})`;
          const nextStep = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
          if (nextStep !== currentStep) {
            currentStep = nextStep;
            activeStep.value = nextStep;
          }
        },
      },
    });
  }, journey.value);
}

onMounted(async () => {
  await nextTick();
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  createScene();
  setupScrollJourney();
  requestAnimationFrame(() => ScrollTrigger.refresh());
});

onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrame);
  journeyContext?.revert();
  resizeObserver?.disconnect();
  visibilityObserver?.disconnect();
  stage.value?.removeEventListener("pointermove", onPointerMove);
  stage.value?.removeEventListener("pointerleave", onPointerLeave);
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
  }
  scene?.traverse((object) => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
    else object.material?.dispose?.();
  });
});
</script>

<template>
  <section ref="journey" class="att-growth-journey" aria-label="How a project with Dinesh comes together">
    <div ref="stage" class="att-journey-stage">
      <div class="att-journey-background" aria-hidden="true"></div>
      <canvas ref="canvas" class="att-journey-canvas" aria-hidden="true"></canvas>

      <div class="att-journey-shell">
        <header class="att-journey-topline">
          <span class="att-journey-overline"><i aria-hidden="true"></i> A clear path from idea to impact</span>
          <span class="att-journey-counter">{{ steps[activeStep].number }} <span>/ 04</span></span>
        </header>

        <div class="att-journey-copy" aria-live="polite">
          <article
            v-for="(step, index) in steps"
            :key="step.number"
            class="att-journey-step"
            :class="{ 'is-active': activeStep === index }"
            :aria-hidden="activeStep !== index"
          >
            <span class="att-journey-step-label">{{ step.number }} / {{ step.label }}</span>
            <h2>{{ step.title }}</h2>
            <p>{{ step.body }}</p>
            <span class="att-journey-note"><span aria-hidden="true">↗</span>{{ step.note }}</span>
            <a v-if="index === steps.length - 1" class="att-journey-cta" href="/contact">
              Plan your next step <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>

        <nav class="att-journey-nav" aria-label="Project journey steps">
          <button
            v-for="(step, index) in steps"
            :key="step.number"
            type="button"
            :aria-current="activeStep === index ? 'step' : undefined"
            :class="{ 'is-active': activeStep === index }"
            @click="goToStep(index)"
          >
            <span class="att-journey-nav-number">{{ step.number }}</span>
            <span class="att-journey-nav-label">{{ step.label }}</span>
          </button>
        </nav>

        <div class="att-journey-progress" aria-hidden="true">
          <span ref="progressBar"></span>
        </div>
        <span class="att-journey-hint" aria-hidden="true">Scroll to explore <span>↓</span></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.att-growth-journey {
  position: relative;
  z-index: 1;
  background: #080a0d;
  color: #f7f8fb;
}

.att-journey-stage {
  position: relative;
  display: grid;
  min-height: 100svh;
  overflow: hidden;
  isolation: isolate;
  align-items: center;
  background: radial-gradient(ellipse at 72% 48%, #14202b 0%, #0b0e12 38%, #080a0d 76%);
}

.att-journey-background {
  position: absolute;
  z-index: -1;
  inset: 0;
  opacity: .25;
  background-image: linear-gradient(rgba(210, 224, 245, .06) 1px, transparent 1px), linear-gradient(90deg, rgba(210, 224, 245, .06) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: linear-gradient(90deg, transparent, #000 32%, #000 85%, transparent);
}

.att-journey-canvas {
  position: absolute;
  z-index: 0;
  top: 50%;
  right: 0;
  width: min(65vw, 980px);
  height: min(90vh, 900px);
  transform: translateY(-50%);
  opacity: .9;
  pointer-events: none;
}

.att-journey-shell {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  width: min(1320px, 100%);
  min-height: 100svh;
  margin: 0 auto;
  padding: clamp(6.5rem, 10vh, 8rem) clamp(1.25rem, 6vw, 5.5rem) 2.6rem;
}

.att-journey-topline { display: flex; align-items: center; justify-content: space-between; gap: 1.25rem; }
.att-journey-overline, .att-journey-counter { display: inline-flex; align-items: center; gap: .65rem; color: #c4ccda; font-size: .68rem; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; }
.att-journey-overline i { width: .45rem; height: .45rem; border-radius: 50%; background: #ffd45a; box-shadow: 0 0 14px #ffd45a; }
.att-journey-counter { color: #ffd45a; font-variant-numeric: tabular-nums; }
.att-journey-counter span { color: #647083; }

.att-journey-copy { position: relative; display: flex; align-items: center; width: min(48%, 550px); min-height: 440px; }
.att-journey-step { position: absolute; inset: auto 0; opacity: 0; transform: translate3d(0, 24px, 0); transition: opacity .55s ease, transform .65s cubic-bezier(.2,.7,.15,1); pointer-events: none; }
.att-journey-step.is-active { opacity: 1; transform: translate3d(0, 0, 0); pointer-events: auto; }
.att-journey-step-label { color: #ffd45a; font-size: .72rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
.att-journey-step h2 { max-width: 11ch; margin: 1.15rem 0 1.1rem; color: #f7f8fb; font-size: clamp(2.75rem, 5.2vw, 5.2rem); font-weight: 650; letter-spacing: -.065em; line-height: .99; }
.att-journey-step p { max-width: 490px; margin: 0; color: #a6b0bf; font-size: clamp(.98rem, 1.25vw, 1.1rem); line-height: 1.85; }
.att-journey-note { display: inline-flex; align-items: center; gap: .55rem; margin-top: 1.65rem; color: #e5eaf2; font-size: .82rem; font-weight: 650; }
.att-journey-note span { color: #ffd45a; font-size: 1.05rem; }
.att-journey-cta { display: inline-flex; align-items: center; gap: .8rem; margin-top: 1.8rem; padding: .9rem 1.2rem; border-radius: 999px; background: #ffd45a; color: #101216; font-size: .88rem; font-weight: 800; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }
.att-journey-cta:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(255, 212, 90, .25); }

.att-journey-nav { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .75rem; max-width: 720px; }
.att-journey-nav button { display: flex; align-items: center; gap: .75rem; min-width: 0; padding: .8rem .2rem; border: 0; border-top: 1px solid rgba(197, 211, 231, .2); background: transparent; color: #697487; text-align: left; cursor: pointer; transition: border-color .25s ease, color .25s ease; }
.att-journey-nav button.is-active { border-color: #ffd45a; color: #fff; }
.att-journey-nav-number { color: #ffd45a; font-size: .68rem; font-variant-numeric: tabular-nums; }
.att-journey-nav-label { overflow: hidden; font-size: .76rem; font-weight: 700; text-overflow: ellipsis; }
.att-journey-progress { position: absolute; right: clamp(1.25rem, 6vw, 5.5rem); bottom: 1.15rem; left: clamp(1.25rem, 6vw, 5.5rem); height: 1px; overflow: hidden; background: rgba(197, 211, 231, .15); transform-origin: left; }
.att-journey-progress span { display: block; width: 100%; height: 100%; background: #ffd45a; transform-origin: left; }
.att-journey-hint { position: absolute; right: clamp(1.25rem, 6vw, 5.5rem); bottom: 2.8rem; color: #788396; font-size: .65rem; letter-spacing: .1em; text-transform: uppercase; }
.att-journey-hint span { display: inline-block; margin-left: .45rem; color: #ffd45a; animation: journey-nudge 1.5s ease-in-out infinite; }
.att-journey-no-webgl .att-journey-stage::after { position: absolute; z-index: 0; top: 50%; right: 7%; width: min(38vw, 520px); aspect-ratio: 1; border: 1px solid rgba(255, 212, 90, .3); border-radius: 50%; background: radial-gradient(circle, rgba(255, 212, 90, .14), transparent 66%); content: ""; transform: translateY(-50%); }

.att-journey-reduced-motion .att-journey-stage { min-height: 0; display: block; padding: 5rem 1.5rem; }
.att-journey-reduced-motion .att-journey-shell { min-height: 0; padding: 0; }
.att-journey-reduced-motion .att-journey-copy { display: grid; width: 100%; min-height: 0; gap: 2rem; padding: 4rem 0; }
.att-journey-reduced-motion .att-journey-step { position: relative; inset: auto; opacity: 1; transform: none; }
.att-journey-reduced-motion .att-journey-nav { display: none; }
.att-journey-reduced-motion .att-journey-progress, .att-journey-reduced-motion .att-journey-hint { display: none; }

@keyframes journey-nudge { 50% { transform: translateY(4px); } }

@media (max-width: 760px) {
  .att-journey-stage { min-height: 100svh; align-items: stretch; }
  .att-journey-canvas { top: 36%; right: -22%; width: 105vw; height: 56vh; opacity: .55; }
  .att-journey-shell { min-height: 100svh; grid-template-rows: auto 1fr auto auto; padding: 6.5rem 1.25rem 2.4rem; }
  .att-journey-overline { max-width: 70%; font-size: .58rem; letter-spacing: .1em; line-height: 1.5; }
  .att-journey-copy { align-items: end; width: 100%; min-height: 0; padding: 18vh 0 2rem; }
  .att-journey-step { inset: auto 0 0; padding-bottom: .8rem; }
  .att-journey-step h2 { max-width: 12ch; font-size: clamp(2.8rem, 12vw, 4rem); }
  .att-journey-step p { max-width: 38ch; font-size: .96rem; }
  .att-journey-nav { gap: .4rem; }
  .att-journey-nav button { flex-direction: column; align-items: flex-start; gap: .4rem; padding-top: .7rem; }
  .att-journey-nav-label { font-size: .63rem; }
  .att-journey-hint { display: none; }
  .att-journey-progress { bottom: 1.1rem; }
  .att-journey-no-webgl .att-journey-stage::after { top: 28%; right: -12%; width: 70vw; }
}

@media (prefers-reduced-motion: reduce) {
  .att-journey-step, .att-journey-cta, .att-journey-nav button { transition: none; }
  .att-journey-hint span { animation: none; }
}
</style>
