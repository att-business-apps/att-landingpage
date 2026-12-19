<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseStudyWorkWithUs from "@/components/CaseStudyWorkWithUs.vue";

gsap.registerPlugin(ScrollTrigger);

const heroMockup = new URL("../../assets/img/project/c25/project-pv.png", import.meta.url).href;

const challenges = [
  { num: "01", icon: "landscape", title: "Sell a feeling before a floor plan", desc: "PARVAT is a place to belong to, not just a plot to buy. The site has to build calm, trust and desire before it asks for anything." },
  { num: "02", icon: "view_carousel", title: "A lot of story, one calm experience", desc: "Philosophy, estate, five farm homes, amenities, community, sustainability and a wellness resort all needed a clear order and room to breathe." },
  { num: "03", icon: "devices", title: "Keep the design intact on every screen", desc: "A fluid, image-led Figma design with desktop and mobile frames had to land in code without losing its type, spacing or rhythm." },
  { num: "04", icon: "contact_mail", title: "Qualify enquiries, not just collect them", desc: "The right audience should be invited into a private introduction, with a short, simple form the team can act on." },
];

const strategy = [
  { title: "Let the place lead", desc: "Full-bleed landscape, architecture and a single serif voice carry the brand, with copy kept short and unhurried." },
  { title: "One idea per screen", desc: "Every section follows the Figma frame it came from: one headline, one image, one thought, with generous white space." },
  { title: "Move gently", desc: "Slow reveals, floating cards and in-frame image motion add life without ever competing with the content." },
];

const journey = [
  { week: "01", phase: "Arrive at PARVAT", desc: "A cinematic landscape opening and the “Come Home To You” poem set the tone." },
  { week: "02", phase: "Understand the estate", desc: "Philosophy, the estate story and the location show where PARVAT sits and what it stands for." },
  { week: "03", phase: "Explore the farm homes", desc: "Floating cards present each farm home with its own image, name and description." },
  { week: "04", phase: "Experience the community", desc: "Amenities, community, sustainability, hospitality and the wellness resort show how life at PARVAT feels." },
  { week: "05", phase: "Request a private introduction", desc: "A simple enquiry form leads to a dedicated thank-you page, ready for the team’s follow-up." },
];

const experiences = [
  { icon: "format_quote", title: "Philosophy & poem", desc: "A serif lockup and poem that introduce the idea of coming home." },
  { icon: "map", title: "Estate & location", desc: "The estate story and a location view that places PARVAT in its landscape." },
  { icon: "cottage", title: "Farm homes", desc: "Five homes in a floating-card carousel: tap, swipe or use the arrows." },
  { icon: "spa", title: "Amenities & wellness", desc: "Wellness, learning, waterfront, culture and everyday comforts, plus a luxury wellness resort page." },
  { icon: "diversity_3", title: "Community & sustainability", desc: "The people, the partners and the commitments behind the place." },
  { icon: "help", title: "FAQs", desc: "An olive-green accordion where one answer opens at a time and stays pinned in view." },
];

const buildSteps = [
  { icon: "design_services", title: "Read the Figma frames", desc: "Desktop and mobile frames were reviewed together to map sections, breakpoints, type scale and the order of the story." },
  { icon: "straighten", title: "Turn the design into a fluid system", desc: "Spacing, type and image sizes became viewport-based units so each page scales from phone to wide desktop without separate layouts." },
  { icon: "view_module", title: "Build page by page", desc: "Eighteen pages are generated from shared sections, header and footer, keeping one source for every repeated element." },
  { icon: "animation", title: "Add motion with GSAP", desc: "Smooth scrolling, image parallax, carousel depth and a slow pan inside the farm-home cards, all respecting reduced-motion settings." },
  { icon: "rate_review", title: "Refine through review rounds", desc: "Client feedback on spacing, type consistency, imagery and interactions was folded back in until every page matched the intent." },
  { icon: "terminal", title: "Hand off clean", desc: "A static site with a PHP-ready enquiry form and thank-you page, so the developer only has to add the server-side handling." },
];

const outcomes = [
  { icon: "auto_awesome", title: "A calm, premium presence", desc: "The brand’s tone carries from the first landscape to the last footer line." },
  { icon: "devices", title: "Faithful on every screen", desc: "Desktop and mobile follow their Figma frames, with fluid scaling between them." },
  { icon: "touch_app", title: "Interactions that feel considered", desc: "Floating-card carousels, a pinned FAQ accordion and in-frame image motion add depth without noise." },
  { icon: "mark_email_read", title: "A simple path to enquire", desc: "A short required-fields form leads to a thank-you page the team can build on." },
];
const getCaseIcon = (label = "") => {
  const value = String(label).toLowerCase();
  if (/brand|identity|position|visual/.test(value)) return "palette";
  if (/discover|research|audit|find|search/.test(value)) return "travel_explore";
  if (/develop|build|implement|frontend/.test(value)) return "code";
  if (/launch|deliver|deploy/.test(value)) return "rocket_launch";
  if (/review|test|quality/.test(value)) return "fact_check";
  if (/content|copy|story/.test(value)) return "edit_note";
  if (/journey|customer|flow|follow|track|lead|crm|enquiry|conversion/.test(value)) return "conversion_path";
  if (/store|operation|manage|inventory|catalog|admin/.test(value)) return "settings";
  if (/website|mobile|digital|responsive|experience|web/.test(value)) return "web";
  if (/trust|review|quality|proof|safety/.test(value)) return "verified";
  if (/strategy|approach|plan|goal|direction/.test(value)) return "lightbulb";
  if (/service|category|product|collection/.test(value)) return "grid_view";
  if (/book|appointment|schedule/.test(value)) return "event_available";
  if (/payment|checkout|order|purchase|price|cost/.test(value)) return "shopping_bag";
  if (/next|growth|future|scale/.test(value)) return "trending_up";
  return "task_alt";
};
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTl
      .from(".cs-hero-eyebrow", { y: 18, autoAlpha: 0, duration: 0.6 })
      .from(".cs-hero-title .cs-line", { y: 36, autoAlpha: 0, duration: 0.8 }, "-=0.35")
      .from(".cs-hero-sub", { y: 18, autoAlpha: 0, duration: 0.55 }, "-=0.45")
      .from(".cs-hero-stat", { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.45 }, "-=0.3")
      .from(".cs-hero-ctas", { y: 14, autoAlpha: 0, duration: 0.5 }, "-=0.25")
      .from(".cs-hero-mockup-wrap", { y: 50, autoAlpha: 0, scale: 0.97, duration: 1 }, "-=0.4");

    gsap.utils.toArray(".cs-reveal").forEach((el) => {
      gsap.from(el, { scrollTrigger: { trigger: el, start: "top 86%", once: true }, y: 25, autoAlpha: 0, duration: 0.65, ease: "power3.out" });
    });
    gsap.utils.toArray(".cs-stagger").forEach((grid) => {
      gsap.from(grid.children, { scrollTrigger: { trigger: grid, start: "top 84%", once: true }, y: 22, autoAlpha: 0, stagger: 0.07, duration: 0.5, ease: "power2.out" });
    });
  });
});

onBeforeUnmount(() => ctx?.revert());
</script>

<template>
  <main class="parvat-case">
    <section class="cs-hero">
      <div class="cs-hero-noise" aria-hidden="true"></div>
      <div class="cs-hero-glow cs-hero-glow--1" aria-hidden="true"></div>
      <div class="cs-hero-glow cs-hero-glow--2" aria-hidden="true"></div>
      <div class="cs-shell">
        <nav class="cs-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>&#8226;</span><a href="/projects">Projects</a><span>&#8226;</span><span class="active">PARVAT</span></nav>
        <div class="cs-hero-eyebrow"><span class="eyebrow-pill">Luxury Farm Community</span>Figma to Front-end · Responsive Website · Motion · Enquiry Flow</div>
        <h1 class="cs-hero-title"><span class="cs-line">PARVAT</span></h1>
        <div class="cs-hero-split">
          <p class="cs-hero-sub">A luxury farm-home community, brought to life from Figma. We translated a calm, image-led design into a fast, fluid website: from the opening landscape and “Come Home To You” poem to floating farm-home cards, a wellness resort and a private enquiry form.</p>
          <div class="cs-hero-stats">
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">18</span><span class="cs-hero-stat-label">Pages built</span></div>
            <div class="cs-hero-stat-divider"></div>
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">2</span><span class="cs-hero-stat-label">Design sets: desktop &amp; mobile</span></div>
            <div class="cs-hero-stat-divider"></div>
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">1</span><span class="cs-hero-stat-label">Fluid system</span></div>
          </div>
        </div>
        <div class="cs-hero-ctas"><a href="https://parvat.world/" target="_blank" rel="noopener" class="cs-btn-primary">Visit Live Site <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a><a href="/projects" class="cs-btn-ghost">All Projects</a></div>
        <div class="cs-hero-mockup-wrap">
          <div class="cs-hero-mockup"><img :src="heroMockup" alt="PARVAT luxury farm community website on desktop and mobile" /></div>
          <div class="cs-hero-mockup-float"><span class="float-dot"></span>Figma to front-end</div>
          <div class="cs-hero-mockup-tags"><span>Figma</span><span>Responsive</span><span>GSAP motion</span><span>Enquiry form</span></div>
        </div>
      </div>
    </section>

    <section class="cs-meta-strip"><div class="cs-shell cs-meta-grid">
      <div class="cs-meta-item"><span class="cs-meta-label">Client</span><span class="cs-meta-value">Aventis Luxe Estate LLP</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Industry</span><span class="cs-meta-value">Luxury farm-home community</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Engagement</span><span class="cs-meta-value">Figma design to front-end development</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Delivery</span><span class="cs-meta-value">Responsive HTML, CSS &amp; JS &middot; PHP-ready form</span></div>
    </div></section>

    <section class="cs-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">landscape</span><div><div class="cs-eyebrow">The Brand</div><h2 class="cs-h2">A place to come home to</h2></div></div>
      <div class="cs-client-grid cs-reveal"><div class="cs-client-copy">
        <p class="cs-lead-text">PARVAT is a luxury farm-home community: considered homes set in nature, shared amenities, a wellness resort and a community of like-minded people. The website has to feel like the place itself: unhurried, rooted and quietly premium.</p>
        <p>The design is image-led and typographic, with one serif voice, a moss-green and cream palette and generous space. Our job was to carry every detail of that Figma design into a site that behaves as well as it looks.</p>
        <div class="cs-fact-list">
          <div class="cs-fact"><span class="material-symbols-outlined">cottage</span><div><strong>Five farm homes</strong><span>Each with its own image and story</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">spa</span><div><strong>Amenities</strong><span>Wellness, learning, waterfront &amp; more</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">devices</span><div><strong>Two design sets</strong><span>Desktop and mobile frames in Figma</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">palette</span><div><strong>Palette</strong><span>Moss green, cream &amp; deep ink</span></div></div>
        </div>
      </div><aside class="cs-client-card"><span class="cs-card-kicker">The idea</span><span class="cs-quote-mark material-symbols-outlined">format_quote</span><p class="cs-client-quote">“Come Home To You.”</p><div class="cs-client-quote-attr">The line the whole site is built around</div></aside></div>
    </div></section>

    <section class="cs-section cs-section--dark"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">target</span><div><div class="cs-eyebrow cs-eyebrow--accent">The Challenge</div><h2 class="cs-h2 cs-h2--light">Keep the calm, ship the detail</h2><p class="cs-section-sub cs-section-sub--light">A luxury, image-led design leaves little room for compromise: the build had to be as refined as the design.</p></div></div>
      <div class="cs-challenge-list cs-stagger"><div v-for="item in challenges" :key="item.num" class="cs-challenge-row"><span class="material-symbols-outlined cs-challenge-icon">{{ item.icon }}</span><div class="cs-challenge-body"><h3>{{ item.title }}</h3><p>{{ item.desc }}</p></div></div></div>
    </div></section>

    <section class="cs-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">lightbulb</span><div><div class="cs-eyebrow">Design Approach</div><h2 class="cs-h2">Quiet design, careful build</h2></div></div>
      <div class="cs-strategy-grid"><div class="cs-strategy-copy cs-reveal">
        <p class="cs-lead-text">Luxury is restraint. We kept every page to a few strong elements and let the photography, the typography and the space between them do the talking.</p>
        <div v-for="(item, i) in strategy" :key="item.title" class="cs-pillar"><span class="material-symbols-outlined cs-pillar-num" aria-hidden="true">{{ getCaseIcon(item.title) }}</span><div><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></div></div>
      </div><aside class="cs-insight cs-reveal"><span class="material-symbols-outlined cs-insight-icon">lightbulb</span><h4>Design and code, one language</h4><p>Figma spacing and type became fluid units in code, so what is designed at 1440px and 393px holds true everywhere in between.</p><div class="cs-insight-divider"></div><p class="cs-insight-action">Shared sections generate all eighteen pages, so a fix in one place updates the whole site.</p></aside></div>
    </div></section>

    <section class="cs-section cs-section--muted"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">conversion_path</span><div><div class="cs-eyebrow">Visitor Journey</div><h2 class="cs-h2">From the first landscape to a private introduction</h2><p class="cs-section-sub">A clear, unhurried path from curiosity to conversation.</p></div></div>
      <div class="cs-timeline"><div v-for="(item, i) in journey" :key="item.week" class="timeline-row"><span class="material-symbols-outlined timeline-week" aria-hidden="true">{{ getCaseIcon(item.phase || item.step) }}</span><div class="timeline-rail"><div class="timeline-dot"></div><div v-if="i < journey.length - 1" class="timeline-line"></div></div><div class="timeline-body"><h4>{{ item.phase }}</h4><p>{{ item.desc }}</p></div></div></div>
    </div></section>

    <section class="cs-section parvat-showcase-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">web</span><div><div class="cs-eyebrow">The Experience</div><h2 class="cs-h2">Six moments that make up PARVAT</h2><p class="cs-section-sub">Each part of the site maps to a frame in the Figma design and keeps its own rhythm.</p></div></div>
      <div class="cs-outcome-grid cs-stagger parvat-collection-grid"><article v-for="(item, i) in experiences" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
    </div></section>

    <section class="cs-section cs-section--dark parvat-crm-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">code</span><div><div class="cs-eyebrow cs-eyebrow--accent">Figma to Front-end</div><h2 class="cs-h2 cs-h2--light">How the design became the website</h2><p class="cs-section-sub cs-section-sub--light">A repeatable path from frames to a production-ready build.</p></div></div>
      <div class="cs-outcome-grid cs-stagger parvat-system-grid"><article v-for="item in buildSteps" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
      <div class="parvat-flow-note cs-reveal"><span class="material-symbols-outlined">conversion_path</span><p><strong>One source, many screens</strong>Design tokens, shared sections and a fluid unit system keep desktop, tablet and mobile faithful to the design from a single codebase.</p></div>
    </div></section>

    <section class="cs-metrics-strip parvat-outcomes"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">verified</span><div><div class="cs-eyebrow cs-eyebrow--accent">Outcome</div><h2 class="cs-h2 cs-h2--light">A website worthy of the place</h2><p class="cs-section-sub cs-section-sub--light">Brand, design and engineering working as one.</p></div></div>
      <div class="cs-outcome-grid cs-stagger parvat-outcome-grid"><article v-for="item in outcomes" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
      <p class="parvat-measure-note"><span class="material-symbols-outlined">info</span>No verified analytics or business performance figures were supplied, so outcomes describe the delivered experience rather than quantified growth.</p>
    </div></section>

    <section class="cs-section cs-section--muted"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">trending_up</span><div><div class="cs-eyebrow">Next Steps</div><h2 class="cs-h2">Measure, then keep refining</h2><p class="cs-section-sub">Connect the enquiry form to reporting, then use real visitor behaviour to guide what comes next.</p></div></div>
      <div class="parvat-next cs-reveal"><p>Track how visitors move from the farm-home cards to the enquiry form, and which pages bring the most private-introduction requests. That gives the team a baseline for refining content, imagery and the enquiry flow over time.</p><a href="/contact" class="cs-btn-primary">Start a Project <span aria-hidden="true">↗</span></a></div>
      <div class="cs-nav-row cs-reveal"><a href="/project/alin-salon" class="cs-nav-link"><span class="material-symbols-outlined">arrow_back</span> Previous Project</a><a href="/projects" class="cs-btn-ghost parvat-nav-projects">All Projects</a><a href="/project/the-verde-cozy-co" class="cs-nav-link cs-nav-link--right">Next Project <span class="material-symbols-outlined">arrow_forward</span></a></div>
    </div></section>

    <CaseStudyWorkWithUs project="PARVAT" industry="Luxury farm community" accent="#b99a5b" result="A calm, image-led website that carries a Figma design faithfully to every screen and gives visitors a simple path to a private introduction." :services="['Figma to front-end', 'Responsive build', 'GSAP motion', 'Enquiry flow']" :proof="['Pixel-faithful desktop and mobile', 'Fluid, single-source system', 'Developer-ready enquiry form']" />
  </main>
</template>

<style lang="scss" scoped>
.cs-hero, .cs-section, .cs-metrics-strip, .cs-meta-strip {
  --accent: #55683c;
  --accent-deep: #2d3a1f;
  --gold: #b99a5b;
  --midnight: #2d3a1f;
  --frost: #fff3e6;
}

// ─── Testimonial ─────────────────────────────────────────────────────
.cs-testimonial {
  max-width: 760px;
  margin: 0 auto;
  text-align: center;
}

.cs-testimonial-mark { font-size: 3.5rem; color: var(--accent); opacity: 0.7; display: block; margin-bottom: 1rem; }

.cs-testimonial blockquote {
  font-size: clamp(1.1rem, 2vw, 1.4rem);
  color: rgba(255,255,255,0.92);
  line-height: 1.75;
  margin: 0 0 2.25rem;
}

.cs-testimonial-attr {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.cs-testimonial-avatar {
  width: 44px; height: 44px;
  border-radius: 50%;
  background: var(--gold);
  color: #2d3a1f;
  font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.cs-testimonial-text {
  text-align: left;
  strong { display: block; color: #fff; font-weight: 700; }
  span { display: block; color: rgba(255,255,255,0.5); font-size: 0.82rem; }
}

.cs-testimonial-stars {
  display: flex; gap: 1px; color: var(--accent);
  .material-symbols-outlined { font-size: 1rem; font-variation-settings: "FILL" 1; }
}

// ─── Shell ──────────────────────────────────────────────────────────
.cs-shell {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 2rem;

  @media (max-width: 768px) { padding: 0 1.25rem; }
}

// ─── Hero ───────────────────────────────────────────────────────────
.cs-hero {
  position: relative;
  background: #2d3a1f;
  overflow: hidden;
  padding: clamp(8rem, 13vh, 10rem) 0 0;
  background-image: url(../../assets/img/lite-line.svg);
  background-attachment: fixed;
  background-position: center -8.625rem;
  background-size: cover;
  background-repeat: no-repeat;
}

.cs-hero-noise {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px);
  background-size: 3px 3px;
  pointer-events: none;
}

.cs-hero-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(80px);

  &--1 {
    top: -180px; right: -120px;
    width: 560px; height: 560px;
    background: radial-gradient(circle, rgba(85,104,60,0.22), transparent 70%);
  }
  &--2 {
    bottom: -200px; left: -160px;
    width: 480px; height: 480px;
    background: radial-gradient(circle, rgba(185,154,91,0.1), transparent 70%);
  }
}

.cs-breadcrumb {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
  color: rgba(255,255,255,0.4);
  margin-bottom: 2.5rem;

  a { color: rgba(255,255,255,0.5); text-decoration: none; &:hover { color: var(--accent); } }
  span {
        color: var(--color-gray-2);

        &.active {
            color: var(--accent) !important;
        }
    }
}

.cs-hero-eyebrow {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: rgba(255,255,255,0.65);
  margin-bottom: 1.5rem;
}

.eyebrow-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  background: rgba(85,104,60,0.14);
  border: 1px solid rgba(85,104,60,0.35);
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 800;
}

.cs-hero-title {
  position: relative;
  z-index: 2;
  display: block;
  font-size: clamp(2.6rem, 7vw, 5.5rem);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: #fff;
  margin-bottom: 2.5rem;
  max-width: 920px;
}

.cs-line { display: block; }

.cs-hero-split {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 3rem;
  align-items: end;
  padding-bottom: 2.5rem;
  margin-bottom: 2.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.08);

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

.cs-hero-sub {
  color: rgba(255,255,255,0.62);
  font-size: 1.05rem;
  line-height: 1.8;
  max-width: 620px;
  margin: 0;
}

.cs-hero-stats {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-shrink: 0;

  @media (max-width: 860px) { gap: 1.25rem; }
}

.cs-hero-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.cs-hero-stat-val {
  font-size: 1.9rem;
  font-weight: 800;
  color: var(--accent);
  line-height: 1;
}

.cs-hero-stat-label {
  font-size: 0.75rem;
  color: rgba(255,255,255,0.4);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-top: 0.4rem;
}

.cs-hero-stat-divider {
  width: 1px;
  height: 36px;
  background: rgba(255,255,255,0.12);
}

.cs-hero-ctas {
  position: relative;
  z-index: 2;
  display: flex;
  gap: 0.85rem;
  flex-wrap: wrap;
  margin-bottom: 3.5rem;
}

.cs-btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 1.6rem;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-weight: 800;
  font-size: 0.88rem;
  text-decoration: none;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 36px rgba(85,104,60,0.32);
    color: #fff;
  }
}

.cs-btn-ghost {
  display: inline-flex;
  align-items: center;
  padding: 0.85rem 1.6rem;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.18);
  color: #fff;
  font-weight: 700;
  font-size: 0.88rem;
  text-decoration: none;
  transition: border-color 0.25s ease, background 0.25s ease;

  &:hover {
    border-color: rgba(255,255,255,0.4);
    background: rgba(255,255,255,0.05);
    color: #fff;
  }
}

// ─── Hero mockup ───────────────────────────────────────────────────
.cs-hero-mockup-wrap {
  position: relative;
  z-index: 2;
}

.cs-hero-mockup {
  border-radius: 20px 20px 0 0;
  overflow: hidden;
  border: 1px solid rgba(85,104,60,0.25);
  border-bottom: none;
  box-shadow: 0 -20px 100px rgba(85,104,60,0.08), 0 40px 120px rgba(0,0,0,0.6);

  img { width: 100%; display: block; }
}

.cs-hero-mockup-float {
  position: absolute;
  top: 1.5rem;
  right: calc(2rem + 1.5rem);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(0,0,0,0.7);
  border: 1px solid rgba(85,104,60,0.4);
  backdrop-filter: blur(12px);
  border-radius: 999px;
  padding: 0.5rem 1rem;
  color: rgba(255,255,255,0.9);
  font-size: 0.78rem;
  font-weight: 600;

  @media (max-width: 768px) { display: none; }
}

.float-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: #55683c;
  box-shadow: 0 0 10px #55683c;
  animation: pulse-dot 1.5s ease infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

.cs-hero-mockup-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1.5rem 0;

  span {
    display: inline-flex;
    align-items: center;
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.14);
    background: rgba(255,255,255,0.03);
    color: rgba(255,255,255,0.85);
    font-size: 0.76rem;
    font-weight: 700;
  }
}

// ─── Meta strip ─────────────────────────────────────────────────────
.cs-meta-strip {
  background: #2d3a1f;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  padding: 2rem 0;
}

.cs-meta-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;

  @media (max-width: 768px) { grid-template-columns: repeat(2, 1fr); }
}

.cs-meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.cs-meta-label {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.35);
}

.cs-meta-value {
  font-size: 0.92rem;
  font-weight: 600;
  color: rgba(255,255,255,0.88);
}

.cs-meta-link {
  color: var(--accent);
  text-decoration: none;
  &:hover { text-decoration: underline; }
}

// ─── Section shells ──────────────────────────────────────────────────
.cs-section {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
  background: #fff;

  &--dark { background: #2d3a1f; }
  &--muted { background: var(--frost); }
  &--accent-deep { background: var(--accent-deep); }
}

.cs-section-head {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 3.5rem;
}

.cs-ghost-num {
  font-size: clamp(3rem, 6vw, 5.5rem);
  font-weight: 900;
  line-height: 0.8;
  color: rgba(51,31,52,0.06);
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;

  &--accent { color: rgba(255,255,255,0.05); }
}

.cs-eyebrow {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--accent-deep);
  margin-bottom: 0.6rem;

  &--accent { color: var(--accent); }
}

.cs-h2 {
  font-size: clamp(1.7rem, 3.2vw, 2.5rem);
  font-weight: 800;
  color: #2d3a1f;
  line-height: 1.15;
  margin: 0;

  &--light { color: #fff; }
}

.cs-section-sub {
  margin-top: 0.75rem;
  color: #889280;
  font-size: 0.95rem;
  line-height: 1.7;

  &--light { color: rgba(255,255,255,0.55); }
}

.cs-lead-text {
  font-size: 1.08rem;
  color: #55683c;
  line-height: 1.85;
  margin-bottom: 1.25rem;
}

// ─── Client ──────────────────────────────────────────────────────────
.cs-client-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 3.5rem;

  @media (max-width: 900px) { grid-template-columns: 1fr; }
}

.cs-client-copy p {
  color: #7d9158;
  line-height: 1.8;
  font-size: 1rem;
  margin-bottom: 1.1rem;
}

.cs-fact-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem;
  margin-top: 2rem;

  @media (max-width: 600px) { grid-template-columns: 1fr; }
}

.cs-fact {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  padding: 1rem;
  border-radius: 12px;
  background: var(--frost);

  .material-symbols-outlined { font-size: 1.2rem; color: var(--accent-deep); }
  strong { display: block; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent-deep); margin-bottom: 0.15rem; }
  span, a { font-size: 0.86rem; color: #55683c; text-decoration: none; }
  a:hover { color: var(--accent); }
}

.cs-client-card {
  position: relative;
  padding: 2.5rem 2rem;
  border-radius: 20px;
  background: #2d3a1f;
  text-align: left;
}

.cs-client-logo { height: 44px; margin-bottom: 1.75rem; }

.cs-quote-mark {
  font-size: 2.2rem;
  color: var(--accent);
  opacity: 0.5;
  display: block;
  margin-bottom: 0.5rem;
}

.cs-client-quote {
  font-size: 0.95rem;
  line-height: 1.75;
  color: rgba(255,255,255,0.82);
  margin-bottom: 1rem;
}

.cs-client-quote-attr {
  font-size: 0.76rem;
  color: var(--accent);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

// ─── Challenges ───────────────────────────────────────────────────────
.cs-challenge-list {
  display: flex;
  flex-direction: column;
}

.cs-challenge-row {
  display: grid;
  grid-template-columns: 50px 50px 1fr;
  gap: 1.25rem;
  align-items: flex-start;
  padding: 1.75rem 0;
  border-bottom: 1px solid rgba(255,255,255,0.07);

  &:last-child { border-bottom: none; }

  @media (max-width: 600px) {
    grid-template-columns: 36px 36px 1fr;
    gap: 0.85rem;
  }
}

.cs-challenge-num {
  font-size: 0.78rem;
  font-weight: 800;
  color: rgba(255,255,255,0.25);
  padding-top: 0.2rem;
  font-variant-numeric: tabular-nums;
}

.cs-challenge-icon {
  font-size: 1.5rem;
  color: var(--accent);
}

.cs-challenge-body {
  h3 { color: #fff; font-size: 1.05rem; font-weight: 700; margin: 0 0 0.4rem; }
  p { color: rgba(255,255,255,0.55); font-size: 0.9rem; line-height: 1.7; margin: 0; max-width: 640px; }
}

// ─── Strategy ────────────────────────────────────────────────────────
.cs-strategy-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 3.5rem;
  align-items: start;

  @media (max-width: 900px) { grid-template-columns: 1fr; }
}

.cs-pillar {
  display: flex;
  gap: 1.25rem;
  margin-bottom: 1.75rem;

  h4 { font-size: 1rem; font-weight: 700; color: #2d3a1f; margin: 0 0 0.35rem; }
  p { font-size: 0.9rem; color: #889280; line-height: 1.75; margin: 0; }
}

.cs-pillar-num {
  flex-shrink: 0;
  width: 38px; height: 38px;
  border-radius: 10px;
  background: rgba(85,104,60,0.1);
  border: 1px solid rgba(85,104,60,0.25);
  color: var(--accent-deep);
  font-weight: 800;
  font-size: 0.78rem;
  display: flex; align-items: center; justify-content: center;
}

.cs-insight {
  padding: 2.25rem 2rem;
  border-radius: 18px;
  background: linear-gradient(160deg, #2d3a1f, #55683c);
  position: sticky;
  top: 2rem;

  h4 { font-size: 1rem; font-weight: 800; color: #fff; margin: 0.85rem 0 0.75rem; }
  p { font-size: 0.9rem; color: rgba(255,255,255,0.62); line-height: 1.75; margin: 0; }
}

.cs-insight-icon { font-size: 1.7rem; color: var(--gold); }
.cs-insight-divider { height: 1px; background: rgba(255,255,255,0.1); margin: 1.25rem 0; }
.cs-insight-action { color: rgba(255,255,255,0.85) !important; font-weight: 500 !important; }

// ─── Timeline ────────────────────────────────────────────────────────
.cs-timeline { display: flex; flex-direction: column; }

.timeline-row {
  display: grid;
  grid-template-columns: 56px 36px 1fr;
  gap: 0 1.25rem;
}

.timeline-week {
  font-size: 0.95rem;
  font-weight: 900;
  color: rgba(51,31,52,0.18);
  padding-top: 0.1rem;
}

.timeline-rail { display: flex; flex-direction: column; align-items: center; }

.timeline-dot {
  width: 14px; height: 14px;
  border-radius: 50%;
  background: var(--accent);
  border: 3px solid var(--frost);
  box-shadow: 0 0 0 2px var(--accent);
  margin-top: 0.3rem;
  flex-shrink: 0;
}

.timeline-line {
  flex: 1;
  width: 2px;
  min-height: 44px;
  background: linear-gradient(180deg, var(--accent), rgba(85,104,60,0.15));
  margin-top: 0.25rem;
}

.timeline-body {
  padding-bottom: 2.25rem;
  h4 { font-size: 1rem; font-weight: 700; color: #2d3a1f; margin: 0 0 0.4rem; }
  p { font-size: 0.9rem; color: #889280; line-height: 1.75; margin: 0; }
}

// ─── Mockup wrap ──────────────────────────────────────────────────────
.cs-mockup-wrap {
  overflow: hidden;
  margin: 0 auto;
  max-width: 100%;

  img { 
    border-radius: 18px;
    width: 100%; 
    display: block;
    border: 1px solid rgba(85,104,60,0.15);
    margin-bottom: 2rem; 
  }
}

// ─── Metrics strip ─────────────────────────────────────────────────────
.cs-metrics-strip {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
  background: #2d3a1f;
}

.cs-metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);

  @media (max-width: 860px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 480px) { grid-template-columns: 1fr; }
}

.cs-metric {
  padding: 2.5rem 1.5rem;
  border-top: 1px solid rgba(255,255,255,0.08);
  border-right: 1px solid rgba(255,255,255,0.08);

  &:nth-child(3n) { border-right: none; }
  @media (max-width: 860px) {
    &:nth-child(2n) { border-right: none; }
    &:nth-child(3n) { border-right: 1px solid rgba(255,255,255,0.08); }
    &:nth-child(2n):not(:nth-child(3n)) { border-right: none; }
  }
}

.cs-metric-num {
  font-size: clamp(2.2rem, 4.5vw, 3.4rem);
  font-weight: 900;
  color: var(--gold);
  line-height: 1;
  margin-bottom: 0.6rem;
  font-variant-numeric: tabular-nums;
}

.cs-metric-label {
  font-size: 0.85rem;
  color: rgba(255,255,255,0.5);
  line-height: 1.5;
}

// ─── Outcomes ────────────────────────────────────────────────────────
.cs-outcome-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  margin-bottom: 4rem;

  @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 600px) { grid-template-columns: 1fr; }
}

.cs-outcome {
  padding: 1.75rem 1.5rem;
  border-radius: 16px;
  background: #fff;
  border: 1px solid rgba(51,31,52,0.07);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover { transform: translateY(-4px); box-shadow: 0 18px 48px rgba(51,31,52,0.08); }
  &--highlight {
    background: linear-gradient(160deg, #2d3a1f, #55683c);
    border-color: transparent;
    h4, p { color: #fff !important; }
    .material-symbols-outlined { color: var(--gold); }
  }

  .material-symbols-outlined { font-size: 1.5rem; color: var(--accent-deep); }
  h4 { font-size: 0.95rem; font-weight: 700; color: #2d3a1f; margin: 0.85rem 0 0.5rem; }
  p { font-size: 0.85rem; color: #889280; line-height: 1.65; margin: 0; }
}

.cs-outcome--highlight p { opacity: 0.7; }

// ─── Nav row ─────────────────────────────────────────────────────────
.cs-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding-top: 2.5rem;
  border-top: 1px solid rgba(51,31,52,0.08);

  @media (max-width: 600px) { flex-direction: column; }
}

.cs-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: #7d9158;
  text-decoration: none;
  transition: color 0.25s ease;

  &:hover { color: #2d3a1f; }
  &--right { flex-direction: row; }

  .material-symbols-outlined { font-size: 1.1rem; }
}


/* Velourah palette and CRM showcase styles */

.parvat-case {
  --accent: #55683c;
  --accent-deep: #2d3a1f;
  --gold: #b99a5b;
  --midnight: #2d3a1f;
  --frost: #fff3e6;
  --plum: #55683c;
  --plum-light: #7d9158;
  --plum-dark: #2d3a1f;
  --lav: #b99a5b;
  --lav-light: #d8c493;
  --lav-subtle: #d8c493;
  --blush: #efe3cf;
  --cream: #fff3e6;
  --gold-dark: #a9862a;
}

.cs-hero, .cs-section, .cs-metrics-strip, .cs-meta-strip { font-family: 'Poppins', sans-serif; }
.cs-hero { --accent: #b99a5b; --accent-deep: #a9862a; --gold: #b99a5b; --midnight: #2d3a1f; --frost: #fff3e6; }
.cs-section { --accent: #b99a5b; --accent-deep: #2d3a1f; --gold: #b99a5b; --midnight: #2d3a1f; --frost: #fff3e6; background: var(--cream); }
.cs-section--dark, .cs-metrics-strip { background: #2d3a1f; }
.cs-section--muted { background: var(--cream); }
.cs-section--accent-deep { background: var(--plum-light); }
.cs-meta-strip { background: #2d3a1f; }
.cs-hero-glow--1 { background: radial-gradient(ellipse, rgba(185,154,91,.22), transparent 68%); }
.cs-hero-glow--2 { background: radial-gradient(ellipse, rgba(185,154,91,.12), transparent 68%); }
.cs-hero-title { color: var(--cream); }
.cs-hero-sub { color: rgba(255,243,230,.76); }
.cs-hero-stat-val { color: var(--gold); }
.cs-hero-stat-label { color: rgba(255,243,230,.62); }
.cs-hero-stat-divider { background: rgba(255,243,230,.22); }
.cs-btn-primary { background: var(--gold); border-color: var(--gold); color: #2d3a1f; }
.cs-btn-primary:hover { background: var(--gold-dark); border-color: var(--gold-dark); color: var(--cream); }
.cs-btn-ghost { border-color: rgba(255,243,230,.35); color: var(--cream); }
.cs-btn-ghost:hover { background: rgba(255,243,230,.08); border-color: var(--lav-light); color: var(--cream); }
.cs-hero-mockup { border-color: rgba(185,154,91,.38); box-shadow: 0 -20px 100px rgba(185,154,91,.13), 0 40px 100px rgba(0,0,0,.35); }
.cs-hero-mockup-float { border-color: rgba(185,154,91,.48); color: var(--cream); }
.float-dot { background: var(--gold); box-shadow: 0 0 10px var(--gold); }
.cs-hero-mockup-tags span { border-color: rgba(201,179,211,.3); color: var(--cream); }
.cs-meta-strip { border-color: rgba(255,243,230,.12); }
.cs-meta-label { color: rgba(255,243,230,.55); }
.cs-meta-value { color: var(--cream); }
.cs-meta-link { color: var(--gold)!important; }
.cs-ghost-num { color: rgba(85,104,60,.1); }
.cs-ghost-num--accent { color: rgba(255,243,230,.1); }
.cs-eyebrow { color: var(--plum); }
.cs-eyebrow--accent { color: var(--gold); }
.cs-h2 { color: #2d3a1f; }
.cs-h2--light { color: var(--cream); }
.cs-section-sub { color: #786b78; }
.cs-section-sub--light { color: rgba(255,243,230,.7); }
.cs-lead-text { color: #2d3a1f; }
.cs-client-copy p { color: #655866; }
.cs-fact { background: var(--blush); }
.cs-fact .material-symbols-outlined, .cs-fact strong { color: var(--plum); }
.cs-fact span, .cs-fact a { color: #2d3a1f; }
.cs-client-card { background: var(--plum); border: 1px solid rgba(216,196,147,.28); }
.cs-card-kicker { color: var(--lav-light); font-size: 0.75rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.cs-quote-mark { color: var(--gold); }
.cs-client-quote { color: var(--cream); font-family: Georgia, serif; font-size: 1.3rem; }
.cs-client-quote-attr { color: var(--lav-light); }
.cs-challenge-row { border-color: rgba(255,243,230,.16); }
.cs-challenge-num { color: rgba(255,243,230,.46); }
.cs-challenge-icon { color: var(--gold); }
.cs-challenge-body h3 { color: var(--cream); }
.cs-challenge-body p { color: rgba(255,243,230,.7); }
.cs-pillar-num { background: rgba(185,154,91,.15); border-color: rgba(185,154,91,.36); color: var(--plum); }
.cs-pillar h4, .timeline-body h4 { color: #2d3a1f; }
.cs-pillar p, .timeline-body p { color: #786b78; }
.cs-insight { background: linear-gradient(155deg, var(--plum), #2d3a1f); border: 1px solid rgba(216,196,147,.2); }
.cs-insight-icon { color: var(--gold); }
.cs-insight h4 { color: var(--cream); }
.cs-insight p { color: rgba(255,243,230,.75); }
.cs-insight-action { color: var(--lav-light)!important; }
.timeline-week { color: rgba(85,104,60,.38); }
.timeline-dot { background: var(--gold); box-shadow: 0 0 0 2px var(--gold); border-color: var(--cream); }
.timeline-line { background: linear-gradient(180deg, var(--gold), rgba(185,154,91,.2)); }
.cs-mockup-wrap img { border-color: rgba(85,104,60,.15); }
.parvat-collection-grid .cs-outcome { position: relative; overflow: hidden; background: #fffaf4; border-color: var(--blush); }
.parvat-collection-grid .cs-outcome::after { position: absolute; content: ""; width: 120px; height: 120px; right: -66px; bottom: -67px; border: 1px solid rgba(185,154,91,.24); border-radius: 50%; box-shadow: 0 0 0 14px rgba(185,154,91,.06), 0 0 0 28px rgba(185,154,91,.04); }
.parvat-collection-num { display: block; color: var(--gold-dark); font-size: 0.75rem; font-weight: 800; letter-spacing: .12em; margin-bottom: .7rem; }
.cs-outcome { background: var(--cream); border-color: rgba(85,104,60,.13); }
.cs-outcome .material-symbols-outlined { color: var(--plum); }
.cs-outcome h4 { color: #2d3a1f; }
.cs-outcome p { color: #786b78; }
.parvat-crm-section .cs-outcome { background: rgba(255,243,230,.07); border-color: rgba(216,196,147,.23); }
.parvat-crm-section .cs-outcome .material-symbols-outlined { color: var(--gold); }
.parvat-crm-section .cs-outcome h4 { color: var(--cream); }
.parvat-crm-section .cs-outcome p { color: rgba(255,243,230,.72); }
.parvat-flow-note { display: flex; gap: 1rem; align-items: flex-start; padding: 1.2rem 1.4rem; border: 1px solid rgba(216,196,147,.22); border-radius: 12px; background: rgba(255,243,230,.05); }
.parvat-flow-note .material-symbols-outlined { color: var(--gold); }
.parvat-flow-note p { margin: 0; color: rgba(255,243,230,.72); font-size: .85rem; line-height: 1.7; }
.parvat-flow-note strong { display: block; color: var(--lav-light); margin-bottom: .25rem; }
.parvat-outcomes { background: #2d3a1f; }
.parvat-outcome-grid .cs-outcome { background: rgba(255,243,230,.065); border-color: rgba(216,196,147,.2); }
.parvat-outcome-grid .cs-outcome h4 { color: var(--cream); }
.parvat-outcome-grid .cs-outcome p { color: rgba(255,243,230,.72); }
.parvat-outcome-grid .cs-outcome .material-symbols-outlined { color: var(--gold); }
.parvat-measure-note { display: flex; align-items: flex-start; gap: .55rem; margin: 1.5rem 0 0; padding-top: 1rem; border-top: 1px solid rgba(255,243,230,.15); color: rgba(255,243,230,.63); font-size: .76rem; line-height: 1.65; }
.parvat-measure-note .material-symbols-outlined { font-size: 17px; color: var(--lav-light); }
.parvat-next { display: flex; align-items: center; justify-content: space-between; gap: 2rem; }
.parvat-next p { max-width: 700px; color: #655866; line-height: 1.8; }
.cs-nav-row { border-color: rgba(85,104,60,.16); }
.cs-nav-link { color: #2d3a1f; }
.cs-nav-link:hover { color: var(--plum-light); }
.parvat-nav-projects { border-color: var(--lav); color: var(--plum); }
.parvat-nav-projects:hover { color: #2d3a1f; background: var(--blush); }

@media (max-width: 768px) {
  .parvat-next { align-items: flex-start; flex-direction: column; gap: 1rem; }
  .cs-hero-mockup-tags { gap: .4rem; }
  .cs-hero-mockup-tags span { font-size: 0.75rem; }
}

/* Replace repetitive section counters with semantic iconography. */
.cs-ghost-num { font-family:"Material Symbols Outlined";font-size:clamp(3rem,6vw,5.5rem);line-height:.8;font-weight:400;font-variant-numeric:normal;font-variation-settings:"FILL" 0,"wght" 400; }

.cs-challenge-row { grid-template-columns:50px minmax(0,1fr); }
.cs-pillar-num { font-family:"Material Symbols Outlined";font-size:1.2rem;font-weight:400; }
.timeline-week { display:flex;align-items:flex-start;justify-content:center;font-family:"Material Symbols Outlined";font-size:1.25rem;font-weight:400;line-height:1;color:var(--accent);padding-top:.05rem; }
@media (max-width:600px) { .cs-challenge-row { grid-template-columns:36px minmax(0,1fr); } }
@media (max-width:768px) {
  .cs-nav-row { display:grid;grid-template-columns:1fr 1fr;gap:1rem; }
  .cs-nav-row > .cs-btn-ghost { display:none!important; }
  .cs-nav-link--right { justify-self:end; }
}
</style>