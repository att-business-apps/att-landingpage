<script setup>
// Picks the full-screen 3D stage when the browser can do WebGL, otherwise the classic tile grid.
import { ref } from "vue";
import ClientsGrid from "./ClientsGrid.vue";
import ClientsStage from "./ClientsStage.vue";

defineProps({ clients: { type: Array, required: true } });

function canStage() {
  try {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
const stage = ref(canStage());
</script>

<template>
  <ClientsStage v-if="stage" :clients="clients" @fail="stage = false" />
  <ClientsGrid v-else :clients="clients" />
</template>
