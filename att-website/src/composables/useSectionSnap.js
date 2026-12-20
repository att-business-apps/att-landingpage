// Gentle snap for full-screen sections: once scrolling stops and a screen-sized section is ~90%
// in view (so the particle transitions between sections are seen first), ease it to the top of the screen. Skipped on touch screens, small screens and reduced motion.
import { onBeforeUnmount, onMounted } from "vue";
import { isAnchorScrolling, scrollToY, softEase } from "./smoothAnchor";

export function useSectionSnap(pageRef, { idle = 260, min = 0.9 } = {}) {
  let timer = 0;
  let pressed = false;
  let enabled = false;

  const settle = () => {
    const root = pageRef.value;
    if (!root || pressed || isAnchorScrolling) return;
    const vh = window.innerHeight;
    let best = null;
    for (const el of root.querySelectorAll(":scope > section")) {
      const r = el.getBoundingClientRect();
      if (r.height < vh * 0.7 || r.height > vh * 1.2) continue; // only screen-sized sections (tall pinned ones are left alone)
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible / Math.min(r.height, vh) < min) continue;
      if (!best || visible > best.visible) best = { el, visible, top: r.top };
    }
    if (best && Math.abs(best.top) > 6) scrollToY(window.scrollY + best.top, { duration: Math.min(1100, Math.max(650, Math.abs(best.top) * 2.2)), easing: softEase });
  };

  const onScroll = () => {
    if (!enabled) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, idle);
  };
  const down = () => { pressed = true; window.clearTimeout(timer); };
  const up = () => { pressed = false; onScroll(); };

  onMounted(() => {
    enabled = window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 900 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", up, { passive: true });
  });
  onBeforeUnmount(() => {
    window.clearTimeout(timer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  });
}