<template>
  <!-- Breadcrumb hero - untouched -->
  <div class="breadcrum-area breadcrumb-banner pv-hero">
    <div class="container">
      <div class="breadcrumb">
        <ul class="list-unstyled">
          <li><a href="/">Home</a></li>
          <li class="active text-lg">Case Study</li>
        </ul>
        <div class="section-heading heading-left" ref="heroTitle">
          <h1 class="title h2 mb-3">Real Projects. <span class="text-ly">Real Business Results.</span></h1>
          <p>
            Gain first-hand insight into how our processes come to life across
            every project we undertake.
          </p>
        </div>
      </div>
      <div class="banner-thumbnail">
        <div
          class="banner-motion-wrap"
          style="position: relative; will-change: transform; transform: perspective(2000px) rotateX(-0.32deg) rotateY(-11.76deg) scale3d(1, 1, 1);"
        >
          <DotShape shape="web" class="w-75" />
        </div>
      </div>
    </div>
  </div>

  <!-- Portfolio section -->
  <section class="pv-section">
    <div class="pv-container">

      <!-- Section header -->
      <div class="pv-header" ref="sectionHeader">
        <div class="inline-block py-2 px-4 rounded bg-dark text-[10px] font-black uppercase tracking-[0.3em] mb-3">
          <span class="text-ly">Our Work</span>
        </div>
        <h2 class="pv-header-title">
          Projects That <span class="text-ly">Shipped &amp; Performed</span>
        </h2>
        <p class="pv-header-sub">each one scoped, built, and measured against real business outcomes.</p>
      </div>

      <!-- Sticky filter bar -->
      <div class="pv-bar-slot" ref="barSlot" :style="slotStyle">
      <div class="pv-bar" :class="{ 'pv-bar--low': !headerHidden, 'pv-bar--fixed': barFixed }" :style="barStyle" ref="filterBar">
        <div class="pv-filter" role="group" aria-label="Filter projects by type">
          <button
            v-for="cat in categories"
            :key="cat.name"
            type="button"
            class="pv-filter-btn"
            :class="{ 'pv-filter-btn--active': activeCategory === cat.name }"
            :aria-pressed="activeCategory === cat.name"
            @click="setCategory(cat.name)"
          >
            {{ cat.name }}<span class="pv-filter-count">{{ cat.count }}</span>
          </button>
        </div>
        <p class="pv-count" role="status" aria-live="polite">
          Showing <strong>{{ filteredProjects.length }}</strong> of {{ projects.length }} projects
          <button v-if="activeCategory !== 'All'" type="button" class="pv-clear" @click="setCategory('All')">Clear filter</button>
        </p>
      </div>
      </div>

      <!-- Project gallery -->
      <ProjectsGallery :items="filteredProjects" />

      <!-- Empty state -->
      <div v-if="filteredProjects.length === 0" class="pv-empty">
        <span class="material-symbols-outlined pv-empty-icon">search_off</span>
        <p>No projects in this category yet.</p>
        <button type="button" class="pv-clear pv-clear--solid" @click="setCategory('All')">Show all projects</button>
      </div>

    </div>

    <!-- CTA band -->
    <div class="pv-cta-band" ref="ctaBand">
      <div class="pv-cta-inner">
        <h2 class="pv-cta-title">
          Seen Enough to <span class="text-ly">Start a Conversation?</span>
        </h2>
        <p class="pv-cta-sub">
          A 20-minute call costs you nothing and tells you exactly what your project needs.
        </p>
        <div class="d-flex justify-content-center flex-wrap gap-3 mt-4">
          <a class="amor-btn btn-fill-primary btn-large"
            href="https://wa.me/917975859061/?text=I%27d%20like%20to%20book%20a%20free%20strategy%20call.">
            Book Your Free Strategy Call
          </a>
          <a href="/estimate" class="amor-btn btn-borderd light">Get a Project Estimate</a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import DotShape from "@/components/DotShape.vue";
import ProjectsGallery from "@/components/ProjectsGallery.vue";
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import { useRoute } from "vue-router";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const route = useRoute();

const heroTitle = ref(null);
const sectionHeader = ref(null);
const filterBar = ref(null);
const ctaBand = ref(null);
const headerHidden = ref(false);
const barSlot = ref(null);
const barFixed = ref(false);
const barStyle = ref({});
const slotStyle = ref({});
let gsapContext;
let headerObserver;

// The filter bar is pinned with JS (position: fixed) instead of CSS sticky. Sticky silently
// stops working when any ancestor has overflow set; this works in every layout.
const pinTop = () => {
  const narrow = window.innerWidth <= 768;
  // a clear gap below the site header while it is showing, the top edge when it hides
  const nav = document.querySelector(".amor-mainmenu");
  const navBottom = nav && !headerHidden.value ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
  return navBottom ? Math.round(navBottom + 14) : (narrow ? 8 : 16);
};
const pinBar = () => {
  const slot = barSlot.value, bar = filterBar.value;
  if (!slot || !bar) return;
  const narrow = window.innerWidth <= 768;
  const top = pinTop();
  const s = slot.getBoundingClientRect();
  const end = slot.closest(".pv-container").getBoundingClientRect().bottom;
  const h = bar.offsetHeight;
  if (s.top <= top && end > top + h + 24) {
    barFixed.value = true;
    slotStyle.value = { height: `${h}px` };
    barStyle.value = { top: `${top}px`, left: `${s.left}px`, width: `${s.width}px` };
  } else if (barFixed.value) {
    barFixed.value = false;
    barStyle.value = {};
    slotStyle.value = {};
  }
};

const projects = ref([
  {
    id: "snn-realty",
    title: "SNN Realty",
    href: "/project/snn-realty",
    img: new URL("../assets/img/project/c21/project-thum-snn.png", import.meta.url).href,
    subtitle: "A gold-and-navy brand, logo, business card and property website for a premium Bengaluru real estate advisory.",
    year: "2026",
    categories: ["Logo", "Branding", "UI/UX Design", "Website"],
  },
  {
    id: "the-verde-cozy-co",
    title: "The Verde Cozy Co",
    href: "/project/the-verde-cozy-co",
    img: new URL("../assets/img/project/c18/project-thum-vc.png", import.meta.url).href,
    subtitle: "A calm, brand-led home décor store built around an easier way to discover and shop.",
    year: "2026",
    categories: ["UI/UX Design", "Website", "E-commerce", "Custom Development"],
  },
  {
    id: "parvat",
    title: "PARVAT",
    href: "/project/parvat",
    img: new URL("../assets/img/project/c25/project-thum-pv.png", import.meta.url).href,
    subtitle: "A luxury farm-community website carried faithfully from Figma design to fluid, animated front-end.",
    year: "2026",
    categories: ["UI/UX Design", "Website", "Custom Development"],
  },
  {
    id: "velourah",
    title: "Velourah",
    href: "/project/velourah",
    img: new URL("../assets/img/project/c17/project-thum-vl.png", import.meta.url).href,
    subtitle: "A luxury gifting experience connecting curated collections, WhatsApp orders and customer workflows.",
    year: "2026",
    categories: ["UI/UX Design", "Logo", "Website", "E-commerce", "Custom Development"],
  },
  {
    id: "raksha-realty",
    title: "Raksha Realty",
    href: "/project/raksha-realty",
    img: new URL("../assets/img/project/c12/project-thum-rr.png", import.meta.url).href,
    subtitle: "Designing a modern real estate advisory brand identity and digital presence for Raksha Realty.",
    year: "2026",
    categories: ["Redesign", "Logo", "UI/UX Design", "Custom Development", "Branding", "Pitch Deck", "GA"],
  },
  {
    id: "steadyasset",
    title: "SteadyAsset",
    href: "/project/steadyasset",
    img: new URL("../assets/img/project/c4/project-thum-sa.png", import.meta.url).href,
    subtitle: "Logo, Branding, UI/UX Design, Website, GMB, GA",
    year: "2024",
    categories: ["Branding", "Logo", "UI/UX Design", "Website", "GMB"],
  },
  {
    id: "savedesk",
    title: "SaveDesk",
    href: "/project/savedesk",
    img: new URL("../assets/img/project/c7/project-thum-sd.png", import.meta.url).href,
    subtitle: "Designing a scalable customer support platform for modern enterprises.",
    year: "2025",
    categories: ["Product Design", "UI/UX Design", "SaaS Application", "Enterprise Dashboard"],
  },
  {
    id: "microrelic",
    title: "Microrelic Technologies",
    href: "/project/microrelic",
    img: new URL("../assets/img/project/c3/project-thum-mr.png", import.meta.url).href,
    subtitle: "Transforming an IT consulting brand into a modern digital experience.",
    year: "2023",
    categories: ["Branding", "Website", "Redesign", "GA", "UI/UX Design"],
  },
  {
    id: "al-shamil",
    title: "Al-Shamil",
    href: "/project/al-shamil-computers",
    img: new URL("../assets/img/project/c5/project-thum-als.png", import.meta.url).href,
    subtitle: "Empowering businesses with a modern digital presence for enterprise IT solutions.",
    year: "2024",
    categories: ["UI/UX Design", "Corporate Website", "Web Development", "Digital Strategy"],
  },
  {
    id: "uae-links",
    title: "UAE Links",
    href: "/project/uae-links",
    img: new URL("../assets/img/project/c1/project-thum-uaeLinks.png", import.meta.url).href,
    subtitle: "One Portal. Every UAE Government Service.",
    year: "2024",
    categories: ["UI/UX Design", "Logo", "Website Design", "Web Development"],
  },
  {
    id: "solved-cube",
    title: "SolvedCube IT Solutions",
    href: "/project/solved-cube-it-solutions",
    img: new URL("../assets/img/project/c2/project-thum-sc.png", import.meta.url).href,
    subtitle: "Elevating an IT consulting brand with a modern digital presence.",
    year: "2024",
    categories: ["Branding", "Logo", "UI/UX Design", "Website", "Web Development", "GMB"],
  },
  {
    id: "visonverse",
    title: "VisonVerse Technology",
    href: "/project/visonverse",
    img: new URL("../assets/img/project/c8/project-thum-vv.png", import.meta.url).href,
    subtitle: "Building a memorable technology brand from identity to local search visibility.",
    year: "2025",
    categories: ["Logo Design", "Logo", "Brand Identity", "Website Design", "Google Business Profile", "Local SEO"],
  },
  {
    id: "samsiddhi-designs",
    title: "Samsiddhi Designs",
    href: "/project/samsiddhi-designs",
    img: new URL("../assets/img/project/c9/project-thum-sd.png", import.meta.url).href,
    subtitle: "Logo, Branding, UI/UX Design, Website, GMB, GA",
    year: "2025",
    categories: ["Branding", "Logo", "UI/UX Design", "Website", "GMB"],
  },
  {
    id: "alin-salon",
    title: "Alin Salon",
    href: "/project/alin-salon",
    img: new URL("../assets/img/project/c13/project-thum-as.png", import.meta.url).href,
    subtitle: "Designing a modern salon brand identity and digital presence for Alin Salon.",
    year: "2026",
    categories: ["Website Design", "Logo", "UI/UX Design", "Custom Development", "GMB"],
  },
]);

// Several projects tag the same thing differently ("Website Design", "Logo Design"...).
// Map them onto the filter names so every project shows up where people expect it.
const ALIASES = {
  "Website Design": "Website",
  "Corporate Website": "Website",
  "Logo Design": "Logo",
  "Brand Identity": "Branding",
  "Google Business Profile": "GMB",
};
const FILTERS = ["Logo", "Branding", "UI/UX Design", "Website", "E-commerce", "GMB"];
const tagsOf = (p) => new Set(p.categories.map((c) => ALIASES[c] ?? c));

// Only filters that have projects are shown, each with its count.
const categories = computed(() => [
  { name: "All", count: projects.value.length },
  ...FILTERS.map((name) => ({ name, count: projects.value.filter((p) => tagsOf(p).has(name)).length })).filter((c) => c.count),
]);

// The chosen filter lives in the URL (?type=Website) so refresh, back and shared links keep it.
const valid = (v) => categories.value.some((c) => c.name === v);
const activeCategory = ref(valid(route.query.type) ? route.query.type : "All");

const filteredProjects = computed(() =>
  activeCategory.value === "All" ? projects.value : projects.value.filter((p) => tagsOf(p).has(activeCategory.value))
);

const setCategory = (name) => {
  if (name === activeCategory.value) return;
  activeCategory.value = name;
  // replaceState, not router.replace: the router would scroll the page back to the top
  const url = new URL(window.location.href);
  if (name === "All") url.searchParams.delete("type");
  else url.searchParams.set("type", name);
  window.history.replaceState(window.history.state, "", url);
};

// After a filter click, snap back to the start of the results. The list usually gets shorter,
// so without this the browser leaves you far down the page (often at the footer).
let snapRun = 0;
watch(activeCategory, async () => {
  const run = ++snapRun;
  await nextTick();
  await new Promise((r) => requestAnimationFrame(r));
  const slot = barSlot.value;
  if (!slot || run !== snapRun) return;
  // where the bar would sit unpinned, with the results directly below it
  const target = () => Math.max(0, slot.getBoundingClientRect().top + window.scrollY - pinTop());
  const goal = target();
  if (window.scrollY <= goal) { ScrollTrigger.refresh(); return; }
  window.scrollTo({ top: goal, behavior: "instant" });
  // Layout keeps changing for a moment (images load, ScrollTrigger refreshes and can restore the
  // old scroll position), so hold the snap for a second unless the user scrolls themselves.
  let moved = false;
  const stop = () => (moved = true);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
  const until = performance.now() + 1200;
  const hold = () => {
    if (moved || run !== snapRun || performance.now() > until) {
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => window.removeEventListener(e, stop));
      return;
    }
    const g = target();
    if (Math.abs(window.scrollY - g) > 2 && window.scrollY > g) window.scrollTo({ top: g, behavior: "instant" });
    requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
  ScrollTrigger.refresh();
  pinBar();
});

const animatePage = async () => {
  await nextTick();
  gsapContext?.revert();
  gsapContext = gsap.context(() => {
    const heroH = heroTitle.value?.querySelector("h1");
    const heroP = heroTitle.value?.querySelector("p");
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (heroH) tl.from(heroH, { y: 24, duration: 1 });
    if (heroP) tl.from(heroP, { y: 16, duration: 0.9 }, "-=0.75");
    if (sectionHeader.value) tl.from(sectionHeader.value, { y: 24, duration: 0.85 }, "-=0.7");
    if (ctaBand.value) {
      gsap.from(ctaBand.value, {
        y: 40, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: ctaBand.value, start: "top 85%", once: true },
      });
    }
  });
};

onMounted(() => {
  animatePage();
  window.addEventListener("scroll", pinBar, { passive: true });
  window.addEventListener("resize", pinBar, { passive: true });
  // the site header hides while scrolling down; the sticky filter bar follows it up
  const nav = document.querySelector(".amor-mainmenu");
  if (nav) {
    const sync = () => { headerHidden.value = nav.classList.contains("is-hidden"); pinBar(); };
    headerObserver = new MutationObserver(sync);
    headerObserver.observe(nav, { attributes: true, attributeFilter: ["class"] });
    sync();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", pinBar);
  window.removeEventListener("resize", pinBar);
  gsapContext?.revert();
  headerObserver?.disconnect();
});
</script>

<style lang="scss" scoped>
/* shorter than a full screen, so the first projects show without scrolling */
.breadcrumb-banner.pv-hero:not(.single-breadcrumb) { min-height: 72svh; }


.text-ly {
      background: linear-gradient(270deg, var(--logo-light) 21.9%, var(--logo-green) 53.55%);
      background-size: 200% 200%;
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: gradientShift 3s ease-in-out 2s;
    }

// ─── Section shell ────────────────────────────────────────────────────
.pv-section {
  background: #f8fafc;
  padding-bottom: 0;
}

.pv-container {
  max-width: 1360px;
  margin: 0 auto;
  padding: 5rem 2rem 4rem;

  @media (max-width: 768px) {
    padding: 3rem 1.25rem 2.5rem;
  }
}

// ─── Section header ───────────────────────────────────────────────────
.pv-header {
  margin-bottom: 2rem;
}

.pv-header-title {
  font-size: clamp(2rem, 3.5vw, 3rem);
  font-weight: 700;
  color: #0f172a;
  line-height: 1.15;
  margin-bottom: 0.6rem;
}

.pv-header-sub {
  font-size: 0.88rem;
  color: #64748b;
  margin: 0;
}

// ─── Sticky filter bar ────────────────────────────────────────────────
.pv-bar-slot { margin: 0 0 2.5rem; }

.pv-bar {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  flex-wrap: wrap;
  margin: 0;
  padding: 0.5rem;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.07);
  backdrop-filter: blur(12px);

  &--fixed {
    position: fixed;
    transition: top 0.3s ease;
  }

  @media (max-width: 768px) {
    border-radius: 18px;
  }
}

.pv-filter {
  display: flex;
  gap: 0.4rem;
  min-width: 0;

  @media (max-width: 768px) {
    width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
}

.pv-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1.1rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border: none;
  cursor: pointer;
  background: transparent;
  color: #64748b;
  transition: background 0.25s ease, color 0.25s ease;
  white-space: nowrap;

  &:hover {
    background: rgba(15, 23, 42, 0.06);
    color: #0f172a;
  }

  &:focus-visible {
    outline: 2px solid var(--logo-green);
    outline-offset: 2px;
  }

  &--active {
    background: #0f172a;
    color: var(--logo-green);

    &:hover {
      background: #0f172a;
      color: var(--logo-green);
    }
  }
}

.pv-filter-count {
  font-size: 0.68rem;
  font-weight: 700;
  opacity: 0.6;
}

.pv-count {
  margin: 0 0.9rem 0 0;
  font-size: 0.8rem;
  color: #64748b;
  white-space: nowrap;

  strong { color: #0f172a; }

  @media (max-width: 768px) {
    margin: 0 0.5rem 0.25rem;
  }
}

.pv-clear {
  margin-left: 0.6rem;
  padding: 0;
  border: 0;
  background: none;
  color: #0f172a;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;

  &--solid {
    margin: 1.25rem 0 0;
    padding: 0.65rem 1.4rem;
    border-radius: 999px;
    background: #0f172a;
    color: #fff;
    text-decoration: none;
  }
}

// ─── Empty state ──────────────────────────────────────────────────────
.pv-empty {
  text-align: center;
  padding: 5rem 2rem;
  color: #94a3b8;

  .pv-empty-icon {
    font-size: 3rem;
    display: block;
    margin-bottom: 1rem;
    color: #cbd5e1;
  }

  p {
    font-size: 1rem;
    margin: 0;
  }
}

// ─── CTA band ─────────────────────────────────────────────────────────
.pv-cta-band {
  margin-top: 5rem;
  padding: 6rem 2rem;
  background: #000000;
  text-align: center;
}

.pv-cta-inner {
  max-width: 680px;
  margin: 0 auto;
}

.pv-cta-title {
  font-size: clamp(1.9rem, 3.8vw, 2.9rem);
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
  margin-bottom: 1rem;
}

.pv-cta-sub {
  font-size: 1rem;
  color: rgba(255,255,255,0.6);
  line-height: 1.75;
}

// ─── Hero helpers (kept from original) ────────────────────────────────
.banner-motion-wrap {
  position: relative;
}

</style>