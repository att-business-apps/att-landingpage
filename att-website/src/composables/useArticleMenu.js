import { onBeforeUnmount, onMounted, nextTick } from "vue";
import { scrollToSection, isAnchorScrolling } from "@/composables/smoothAnchor";

/**
 * Makes the "On this page" menu of a long-form page reliable:
 *  - highlights the section being read (scroll-spy) and shows reading progress
 *  - keeps the menu pinned. Native `position: sticky` is used; if the browser keeps
 *    it travelling with the page (an ancestor blocks sticky) a fixed-position
 *    fallback takes over so the menu can never scroll away.
 *
 * Works on plain markup, so it can be dropped into any page:
 *   useArticleMenu({ layout: ".att-blog-layout", nav: ".att-blog-toc", content: ".att-blog-content", item: ".att-blog-toc-item" })
 */
export function useArticleMenu(options = {}) {
  const sel = {
    layout: ".att-blog-layout",
    nav: ".att-blog-toc",
    content: ".att-blog-content",
    item: ".att-blog-toc-item",
    ...options,
  };
  const DESKTOP = 1024;
  let layout, nav, content, items = [], sections = [];
  let ticking = false;
  let manual = false;
  let blocked = 0;
  let active = "";

  const stickyTop = () => {
    const nav = document.querySelector(".amor-mainmenu");
    if (!nav || nav.classList.contains("is-hidden")) return 24;
    return Math.round(Math.max(0, nav.getBoundingClientRect().bottom) + 16);
  };

  function clearManual() {
    nav.style.position = "";
    nav.style.top = "";
    nav.style.left = "";
    nav.style.width = "";
    nav.style.zIndex = "";
  }

  function spy() {
    if (!sections.length || isAnchorScrolling) return;
    const line = window.innerHeight * 0.28;
    let current = sections[0].id;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= line) current = s.id;
      else break;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    if (current === active) return;
    active = current;
    items.forEach((a) => {
      const on = a.getAttribute("href") === `#${current}`;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    // keep the active entry in view inside a scrollable menu
    const el = items.find((a) => a.classList.contains("is-active"));
    if (el) {
      if (nav.scrollWidth > nav.clientWidth + 2 && nav.scrollHeight <= nav.clientHeight + 2) {
        nav.scrollTo({ left: el.offsetLeft - nav.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
      } else if (nav.scrollHeight > nav.clientHeight + 2) {
        nav.scrollTo({ top: el.offsetTop - nav.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" });
      }
    }
  }

  function update() {
    ticking = false;
    if (!layout || !nav) return;
    spy();

    const r = content.getBoundingClientRect();
    const total = r.height - window.innerHeight * 0.5;
    const p = Math.min(1, Math.max(0, (window.innerHeight * 0.25 - r.top) / Math.max(total, 1)));
    nav.style.setProperty("--att-read", String(p));

    const top = stickyTop();
    nav.style.setProperty("--att-menu-top", `${top}px`);

    if (window.innerWidth <= DESKTOP) {
      clearManual();
      blocked = 0;
      return;
    }
    const lr = layout.getBoundingClientRect();
    const h = nav.offsetHeight;

    if (!manual) {
      const past = lr.top < top - 80 && lr.bottom > top + h + 80;
      if (past && Math.abs(nav.getBoundingClientRect().top - (parseFloat(getComputedStyle(nav).top) || top)) > 8) blocked += 1;
      else blocked = 0;
      if (blocked >= 3) manual = true;
      else return;
    }
    if (lr.top >= top) {
      clearManual();
      return;
    }
    const col = parseFloat(getComputedStyle(layout).gridTemplateColumns.split(" ")[0]) || 220;
    nav.style.position = "fixed";
    nav.style.top = `${Math.min(top, lr.bottom - h)}px`;
    nav.style.left = `${lr.left}px`;
    nav.style.width = `${col}px`;
    nav.style.zIndex = "5";
  }

  function onNavClick(e) {
    const a = e.target.closest(sel.item);
    if (!a) return;
    const id = (a.getAttribute("href") || "").slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    active = "";
    items.forEach((x) => { x.classList.toggle("is-active", x === a); });
    scrollToSection(id, { onDone: () => { active = ""; spy(); } });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  onMounted(async () => {
    await nextTick();
    layout = document.querySelector(sel.layout);
    nav = document.querySelector(sel.nav);
    content = document.querySelector(sel.content);
    if (!layout || !nav || !content) return;
    items = [...nav.querySelectorAll(sel.item)];
    sections = items.map((a) => document.getElementById((a.getAttribute("href") || "").slice(1))).filter(Boolean);
    nav.addEventListener("click", onNavClick);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  });

  onBeforeUnmount(() => {
    nav?.removeEventListener("click", onNavClick);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  });
}
