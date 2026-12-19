<script setup>
// The home "Selected projects" section: the 3D showcase, or a simple card grid when WebGL isn't available.
import { ref } from "vue";
import ProjectsShowcase from "./ProjectsShowcase.vue";

defineProps({ items: { type: Array, required: true } });

function canStage() {
  try {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch { return false; }
}
const stage = ref(canStage());
</script>

<template>
  <ProjectsShowcase v-if="stage" :items="items" @fail="stage = false" />
  <div v-else class="pw">
    <div class="pw__head">
      <div><span>Selected projects</span><h2 id="work-title">Work shaped around<br /><em>real business needs.</em></h2></div>
      <a href="/projects">All {{ items.length }} projects</a>
    </div>
    <ul class="pw__grid">
      <li v-for="p in items" :key="p.id">
        <a :href="p.href"><img :src="p.img" :alt="p.title" loading="lazy" decoding="async" /><b>{{ p.title }}</b><span>{{ p.categories.slice(0, 2).join(" · ") }}</span></a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.pw { width: min(1200px, 100%); margin: 0 auto; padding: clamp(4.5rem, 8vw, 7.5rem) clamp(1.15rem, 4vw, 3rem); }
.pw__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 2rem; }
.pw__head span { color: #ffd34d; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.pw__head h2 { margin: 0.6rem 0 0; color: #f2f4f7; font-size: clamp(2rem, 4vw, 3.2rem); letter-spacing: -0.05em; line-height: 1.05; }
.pw__head em { color: #ffd34d; font-style: normal; }
.pw__head > a { color: #ffd34d; font-weight: 700; text-decoration: none; }
.pw__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; margin: 0; padding: 0; list-style: none; }
.pw__grid a { display: flex; flex-direction: column; gap: 0.3rem; color: #f4f6f8; text-decoration: none; }
.pw__grid img { width: 100%; aspect-ratio: 1.42; object-fit: cover; object-position: top; border-radius: 0.9rem; border: 1px solid rgba(255, 255, 255, 0.12); }
.pw__grid b { margin-top: 0.5rem; }
.pw__grid span { color: #9ca8b6; font-size: 0.8rem; }
</style>
