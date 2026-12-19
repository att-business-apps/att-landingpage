<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { gsap } from "gsap";
import logoUrl from "@/assets/img/att-icon-light.svg";

const root = ref(null);
const LAYERS = 10; // stacked copies give the mark its thickness
let media;

onMounted(() => {
  media = gsap.matchMedia(root.value);
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const spin = (target, duration, rotation) =>
      gsap.to(target, { rotation, duration, svgOrigin: "200 200", ease: "none", repeat: -1 });
    spin(".ms-orbit-a", 24, 360);
    spin(".ms-orbit-b", 38, -360);
    spin(".ms-dashed", 80, 360);
    gsap.fromTo(".ms-logo", { rotationY: -22, rotationX: 6 }, { rotationY: 22, rotationX: -6, duration: 5, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".ms-logo", { y: -12, duration: 3.4, ease: "sine.inOut", repeat: -1, yoyo: true });
  });
});

onBeforeUnmount(() => media?.revert());
</script>

<template>
  <div ref="root" class="ms" aria-hidden="true">
    <div class="ms-box">
      <svg viewBox="0 0 400 400" fill="none">
        <circle cx="200" cy="200" r="196" stroke="#fff" stroke-opacity="0.07" />
        <circle class="ms-dashed" cx="200" cy="200" r="158" stroke="#e8c93a" stroke-opacity="0.4" stroke-dasharray="1 9" stroke-width="2" stroke-linecap="round" />
        <circle cx="200" cy="200" r="118" stroke="#fff" stroke-opacity="0.11" />
        <g class="ms-orbit-a">
          <circle cx="318" cy="200" r="6" fill="#e8c93a" />
        </g>
        <g class="ms-orbit-b">
          <circle cx="4" cy="200" r="4" fill="#fff" fill-opacity="0.7" />
        </g>
      </svg>
      <div class="ms-logo">
        <img v-for="n in LAYERS" :key="n" :src="logoUrl" alt="" :class="{ 'is-side': n < LAYERS }" :style="{ transform: `translateZ(${n - LAYERS}px)` }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* takes all the height the call-to-action leaves free */
.ms { flex: 1; min-height: 0; width: 100%; display: grid; place-items: center; container-type: size; pointer-events: none; }
.ms-box { position: relative; width: min(100cqw, 100cqh); aspect-ratio: 1; display: grid; place-items: center; perspective: 1000px; }
.ms-box::before { content: ""; position: absolute; inset: 20%; border-radius: 50%; background: radial-gradient(closest-side, rgba(232, 201, 58, 0.16), transparent); }
.ms-box svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.ms-logo { position: relative; width: 36%; aspect-ratio: 1; transform-style: preserve-3d; }
.ms-logo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.ms-logo img.is-side { filter: brightness(0.45); }
</style>

<style>
/* art on top, text anchored below it, so the two never compete for space */
div.amor-fsmenu-panel.amor-fsmenu-panel-right { justify-content: flex-end; gap: 1.75rem; min-height: auto; }
@media (max-width: 900px), (max-height: 560px) {
  .amor-fsmenu-panel-right .ms { display: none; }
}
</style>