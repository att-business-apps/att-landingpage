// Smooth, flicker-free scrolling to a section of the current page.
// The browser's own anchor jump fights with sticky menus and the auto-hiding header, so we
// animate the scroll ourselves and tell scroll-spies to stand still until it has finished.
let raf = 0;
export let isAnchorScrolling = false;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// a softer curve for gentle snapping: slow start, long glide, barely-there landing
export const softEase = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function scrollToY(y, { onDone, duration: fixed, easing = ease } = {}) {
  cancelAnimationFrame(raf);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(y, max));
  const from = window.scrollY;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dist = Math.abs(to - from);
  const finish = () => {
    isAnchorScrolling = false;
    cleanup();
    onDone?.();
  };
  const cancel = () => { cancelAnimationFrame(raf); finish(); };
  const cleanup = () => ["wheel", "touchstart", "keydown"].forEach((e) => window.removeEventListener(e, cancel));
  if (reduced || dist < 4) {
    window.scrollTo({ top: to, behavior: "instant" });
    finish();
    return;
  }
  isAnchorScrolling = true;
  ["wheel", "touchstart", "keydown"].forEach((e) => window.addEventListener(e, cancel, { once: true, passive: true }));
  const duration = fixed ?? Math.min(900, Math.max(380, dist * 0.45));
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo({ top: from + (to - from) * easing(t), behavior: "instant" });
    if (t < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  raf = requestAnimationFrame(step);
}

/** Scroll so the section's heading sits just below the (possibly visible) header. */
export function scrollToSection(id, { offset = 150, onDone } = {}) {
  const el = document.getElementById(id);
  if (!el) return false;
  scrollToY(el.getBoundingClientRect().top + window.scrollY - offset, { onDone });
  try { window.history.replaceState(window.history.state, "", `#${id}`); } catch { /* ignore */ }
  return true;
}
