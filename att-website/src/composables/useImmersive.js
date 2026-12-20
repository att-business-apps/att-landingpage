import { onBeforeUnmount, onMounted } from "vue";

// While a full-screen section is on screen, the mobile tab bar slides away
// (html.is-immersive). Counted so overlapping sections don't fight each other.
let active = 0;
const sync = () => document.documentElement.classList.toggle("is-immersive", active > 0);

export function useImmersive(elRef, share = 0.55) {
  let on = false, raf = 0;
  const set = (v) => {
    if (v === on) return;
    on = v;
    active += v ? 1 : -1;
    sync();
  };
  // Geometry check (not IntersectionObserver): pinned sections flip-flop there while GSAP pins.
  const check = () => {
    raf = 0;
    const el = elRef.value;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const shown = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    set(r.height > 0 && shown / Math.min(r.height, vh) >= share);
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
  onMounted(() => {
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    setTimeout(queue, 600);
  });
  onBeforeUnmount(() => {
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    cancelAnimationFrame(raf);
    set(false);
  });
}
