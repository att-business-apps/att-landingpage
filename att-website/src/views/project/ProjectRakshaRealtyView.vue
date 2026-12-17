<script setup>
import { onMounted, onBeforeUnmount } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VueCompareImage } from "vue3-compare-image";
import CaseStudyWorkWithUs from "@/components/CaseStudyWorkWithUs.vue";

gsap.registerPlugin(ScrollTrigger);

const heroMockup = new URL("../../assets/img/project/c12/project-rr.png", import.meta.url).href;
const clientLogo = new URL("../../assets/img/project/c12/rr-logo-Horizontal.svg", import.meta.url).href;
const tabMockup = new URL("../../assets/img/project/c12/project-rr-tab.png", import.meta.url).href;
const compareBefore = new URL("../../assets/img/project/c12/before.png", import.meta.url).href;
const compareAfter = new URL("../../assets/img/project/c12/after.png", import.meta.url).href;
const brandAssets = [
  { src: new URL("../../assets/img/project/c12/rr-logo-Horizontal.svg", import.meta.url).href, alt: "Raksha Realty horizontal logo", title: "Primary horizontal logo", kind: "Logo system" },
  { src: new URL("../../assets/img/project/c12/rr-logo-Stacked.svg", import.meta.url).href, alt: "Raksha Realty stacked logo", title: "Stacked logo", kind: "Logo system" },
  { src: new URL("../../assets/img/project/c12/rr-logo-tagline.svg", import.meta.url).href, alt: "Raksha Realty logo with tagline", title: "Logo with tagline", kind: "Logo system" },
  { src: new URL("../../assets/img/project/c12/rr-logo-icon.svg", import.meta.url).href, alt: "Raksha Realty brand symbol", title: "Brand symbol", kind: "Brand mark" },
  { src: new URL("../../assets/img/project/c12/id-front.svg", import.meta.url).href, alt: "Front of Raksha Realty identity card", title: "Identity card · front", kind: "Identity collateral" },
  { src: new URL("../../assets/img/project/c12/id-back.svg", import.meta.url).href, alt: "Back of Raksha Realty identity card", title: "Identity card · back", kind: "Identity collateral" },
  { src: new URL("../../assets/img/project/c12/vc-front.svg", import.meta.url).href, alt: "Front of Raksha Realty visiting card", title: "Visiting card · front", kind: "Print collateral" },
  { src: new URL("../../assets/img/project/c12/vc-info.svg", import.meta.url).href, alt: "Information side of Raksha Realty visiting card", title: "Visiting card · information", kind: "Print collateral" },
  { src: new URL("../../assets/img/project/c12/ec.svg", import.meta.url).href, alt: "Raksha Realty email signature design", title: "Email signature", kind: "Digital collateral" },
  { src: new URL("../../assets/img/project/c12/id-tag.svg", import.meta.url).href, alt: "Raksha Realty identity tag artwork", title: "Identity tag", kind: "Brand detail" },
];
const logoAssets = brandAssets.slice(0, 4);
const printAssets = brandAssets.slice(4, 8);
const supportingAssets = brandAssets.slice(8);
const brandPalette = [
  { name: "Primary", color: "#0A2342" },
  { name: "Accent", color: "#C49A5A" },
  { name: "Neutral", color: "#5B5D63" },
];

const metrics = [
  { value: "3", label: "Logo arrangements for flexible use" },
  { value: "2", label: "Identity card sides designed" },
  { value: "2", label: "Visiting card sides designed" },
  { value: "01", label: "Distinctive brand symbol" },
  { value: "1", label: "Email signature design" },
  { value: "10", label: "Brand assets presented" },
];

const timeline = [
  { week: "01", phase: "Brand foundation", desc: "Ground the identity in Raksha Realty’s independent advisory model and its promise of clarity before commitment." },
  { week: "02", phase: "Logo family", desc: "Build a flexible family of horizontal, stacked, and tagline lockups for use across different formats." },
  { week: "03", phase: "Brand mark", desc: "Develop a distinct symbol to complement the wordmark and support compact applications." },
  { week: "04", phase: "Identity collateral", desc: "Apply the visual system to both sides of the identity card and visiting card." },
  { week: "05", phase: "Digital collateral", desc: "Extend the same identity into the email signature and supporting brand details." },
  { week: "06", phase: "Consistent application", desc: "Bring the identity together across the digital presence and the client-facing brand materials." },
];

const challenges = [
  { num: "01", icon: "balance", title: "Make independence visible", desc: "The identity needed to signal an advisory role clearly in a category often associated with inventory-led selling." },
  { num: "02", icon: "shield", title: "Give the name meaning", desc: "Raksha means protection. The brand needed to connect that name to the firm’s promise of avoiding preventable real estate mistakes." },
  { num: "03", icon: "grid_view", title: "Create a flexible logo family", desc: "A single lockup would not suit every format, so the identity includes horizontal, stacked, and tagline versions." },
  { num: "04", icon: "badge", title: "Carry trust into client materials", desc: "Identity cards and visiting cards needed to feel professional and consistent with the advisory’s positioning." },
  { num: "05", icon: "devices", title: "Extend the system digitally", desc: "The same brand needed to work in everyday digital communication, including the email signature." },
  { num: "06", icon: "palette", title: "Keep each touchpoint cohesive", desc: "The mark, logo, and collateral needed to read as one considered identity across print and digital use." },
];

const outcomes = [
  { icon: "verified", title: "Independent positioning", desc: "A considered identity supports Raksha Realty’s advisory-first, no-commission model." },
  { icon: "view_week", title: "Flexible logo system", desc: "Horizontal, stacked, and tagline lockups give the brand options for different placements." },
  { icon: "shield", title: "A meaningful brand idea", desc: "Protection is expressed as clarity and guidance before important decisions are made." },
  { icon: "badge", title: "Professional identity collateral", desc: "Identity and visiting cards extend the visual system into client-facing materials." },
  { icon: "alternate_email", title: "Digital brand consistency", desc: "An email signature brings the same visual identity into day-to-day correspondence." },
  { icon: "palette", title: "A cohesive set of touchpoints", desc: "Brand marks and collateral work together as one recognizable identity.", highlight: true },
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
      .from(".cs-hero-title .cs-line", { y: 36, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, "-=0.35")
      .from(".cs-hero-sub", { y: 18, autoAlpha: 0, duration: 0.55 }, "-=0.45")
      .from(".cs-hero-stat", { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.45 }, "-=0.3")
      .from(".cs-hero-ctas", { y: 14, autoAlpha: 0, duration: 0.5 }, "-=0.25")
      .from(".cs-hero-mockup-wrap", { y: 50, autoAlpha: 0, scale: 0.97, duration: 1 }, "-=0.4");

    gsap.utils.toArray(".cs-reveal").forEach((el) => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
        y: 30, autoAlpha: 0, duration: 0.7, ease: "power3.out",
      });
    });

    gsap.utils.toArray(".cs-stagger").forEach((grid) => {
      gsap.from(grid.children, {
        scrollTrigger: { trigger: grid, start: "top 84%", once: true },
        y: 26, autoAlpha: 0, stagger: 0.07, duration: 0.55, ease: "power2.out",
      });
    });

    gsap.from(".cs-metric-num", {
      scrollTrigger: { trigger: ".cs-metrics-strip", start: "top 80%", once: true },
      y: 24, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: "power3.out",
    });

    gsap.from(".timeline-row", {
      scrollTrigger: { trigger: ".cs-timeline", start: "top 84%", once: true },
      x: -24, autoAlpha: 0, stagger: 0.09, duration: 0.55, ease: "power2.out",
    });
  });
});

onBeforeUnmount(() => ctx?.revert());
</script>

<template>
  <!-- ── HERO ───────────────────────────────────────────────────── -->
  <section class="cs-hero">
    <div class="cs-hero-noise" aria-hidden="true"></div>
    <div class="cs-hero-glow cs-hero-glow--1" aria-hidden="true"></div>
    <div class="cs-hero-glow cs-hero-glow--2" aria-hidden="true"></div>

    <div class="cs-shell">
      <nav class="cs-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span>&#8226;</span>
        <a href="/projects">Projects</a>
        <span>&#8226;</span>
        <span class="active">Raksha Realty</span>
      </nav>

      <div class="cs-hero-eyebrow">
          <span class="eyebrow-pill">Brand Identity</span>
        Independent Real Estate Advisory · Coimbatore
      </div>

      <h1 class="cs-hero-title">
        <span class="cs-line">Raksha Realty</span>
      </h1>

      <div class="cs-hero-split">
        <p class="cs-hero-sub">
          Raksha Realty needed a brand that could express its promise of protection through
          clarity. We shaped a distinctive identity and applied it across the advisory’s
          digital presence and everyday client touchpoints.
        </p>

        <div class="cs-hero-stats">
          <div class="cs-hero-stat">
            <span class="cs-hero-stat-val">10</span>
            <span class="cs-hero-stat-label">Identity assets</span>
          </div>
          <div class="cs-hero-stat-divider"></div>
          <div class="cs-hero-stat">
            <span class="cs-hero-stat-val">3</span>
            <span class="cs-hero-stat-label">Logo arrangements</span>
          </div>
          <div class="cs-hero-stat-divider"></div>
          <div class="cs-hero-stat">
            <span class="cs-hero-stat-val">3</span>
            <span class="cs-hero-stat-label">Advisory tracks</span>
          </div>
        </div>
      </div>

      <div class="cs-hero-ctas">
        <a href="https://raksharealty.in/" target="_blank" rel="noopener" class="cs-btn-primary">
          Visit Live Site
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </a>
        <a href="/projects" class="cs-btn-ghost">All Projects</a>
      </div>

      <!-- Mockup -->
      <div class="cs-hero-mockup-wrap">
        <div class="cs-hero-mockup">
          <img :src="heroMockup" alt="Raksha Realty website on desktop" loading="lazy" />
        </div>
        <div class="cs-hero-mockup-float">
          <span class="float-dot"></span>
          Live &amp; Taking Enquiries
        </div>
        <div class="cs-hero-mockup-tags">
          <span>Brand Identity</span>
          <span>Logo System</span>
          <span>Identity Cards</span>
          <span>Visiting Cards</span>
          <span>Digital Collateral</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ── META STRIP ─────────────────────────────────────────────── -->
  <section class="cs-meta-strip">
    <div class="cs-shell cs-meta-grid">
      <div class="cs-meta-item">
        <span class="cs-meta-label">Client</span>
        <span class="cs-meta-value">Raksha Realty</span>
      </div>
      <div class="cs-meta-item">
        <span class="cs-meta-label">Industry</span>
        <span class="cs-meta-value">Real Estate Advisory</span>
      </div>
      <div class="cs-meta-item">
        <span class="cs-meta-label">Engagement</span>
        <span class="cs-meta-value">Brand Identity &middot; Logo System &middot; Identity &amp; Visiting Cards &middot; Digital Collateral</span>
      </div>
      <div class="cs-meta-item">
        <span class="cs-meta-label">Live Site</span>
        <span class="cs-meta-value">
          <a href="https://raksharealty.in/" target="_blank" rel="noopener" class="cs-meta-link">raksharealty.in</a>
        </span>
      </div>
    </div>
  </section>

  <!-- ── CLIENT ────────────────────────────────────────────────── -->
  <section class="cs-section">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">business_center</span>
        <div>
          <div class="cs-eyebrow">Client</div>
          <h2 class="cs-h2">What is Raksha Realty?</h2>
        </div>
      </div>

      <div class="cs-client-grid cs-reveal">
        <div class="cs-client-copy">
          <p class="cs-lead-text">
            Raksha Realty is an independent, RERA-registered real estate advisory firm based in
            Coimbatore, guiding developers, buyers, and investors with structured, zero-commission
            advice instead of sales pressure.
          </p>
          <p>
            The identity brings that independence into view and gives the firm a consistent way
            to speak to three different audiences - developers, buyers, and investors - without
            leaning on the sales cues of a typical real estate brokerage.
          </p>

          <div class="cs-fact-list">
            <div class="cs-fact">
              <span class="material-symbols-outlined">apartment</span>
              <div><strong>Sector</strong><span>Independent Real Estate Advisory</span></div>
            </div>
            <div class="cs-fact">
              <span class="material-symbols-outlined">group</span>
              <div><strong>Audience</strong><span>Developers, Buyers &amp; Investors</span></div>
            </div>
            <div class="cs-fact">
              <span class="material-symbols-outlined">location_on</span>
              <div><strong>Region</strong><span>Coimbatore, Tamil Nadu, India</span></div>
            </div>
            <div class="cs-fact">
              <span class="material-symbols-outlined">language</span>
              <div><strong>Website</strong><a href="https://raksharealty.in/" target="_blank" rel="noopener">raksharealty.in</a></div>
            </div>
          </div>
        </div>

        <aside class="cs-client-card">
          <img :src="clientLogo" alt="Raksha Realty logo" class="cs-client-logo" loading="lazy" />
          <span class="cs-quote-mark material-symbols-outlined">format_quote</span>
          <p class="cs-client-quote">
            We don't sell inventory or earn commission - our only obligation is to help
            developers, buyers, and investors decide with clarity, not urgency.
          </p>
          <div class="cs-client-quote-attr">Project Brief, Raksha Realty</div>
        </aside>
      </div>
    </div>
  </section>

  <!-- ── CHALLENGE ─────────────────────────────────────────────── -->
  <section class="cs-section cs-section--dark">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">target</span>
        <div>
          <div class="cs-eyebrow cs-eyebrow--accent">Challenge</div>
          <h2 class="cs-h2 cs-h2--light">What the identity needed to communicate</h2>
        </div>
      </div>

      <div class="cs-challenge-list cs-stagger">
        <div class="cs-challenge-row" v-for="c in challenges" :key="c.num">
          
          <span class="material-symbols-outlined cs-challenge-icon">{{ c.icon }}</span>
          <div class="cs-challenge-body">
            <h3>{{ c.title }}</h3>
            <p>{{ c.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ── STRATEGY ───────────────────────────────────────────────── -->
  <section class="cs-section">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">lightbulb</span>
        <div>
          <div class="cs-eyebrow">Strategy</div>
          <h2 class="cs-h2">A brand built around clarity and protection</h2>
        </div>
      </div>

      <div class="cs-strategy-grid">
        <div class="cs-strategy-copy cs-reveal">
          <p class="cs-lead-text">
            “Raksha” means protection. The identity translates that idea into a confident,
            considered presence for an independent real estate advisory: clear in its purpose,
            composed in its tone, and consistent wherever clients meet the brand.
          </p>

          <div class="cs-pillar" v-for="(p, i) in [
            { t: 'Protection through clarity', d: 'A brand idea grounded in Raksha Realty’s belief that structured guidance helps people avoid preventable mistakes.' },
            { t: 'Independent by design', d: 'A composed visual language supports the firm’s no-commission, advisory-first model across developer, buyer, and investor audiences.' },
            { t: 'One identity, many touchpoints', d: 'Flexible logo arrangements and a consistent graphic system carry the brand across digital and printed materials.' },
          ]" :key="p.t">
            <span class="material-symbols-outlined cs-pillar-num" aria-hidden="true">{{ getCaseIcon(p.t) }}</span>
            <div>
              <h4>{{ p.t }}</h4>
              <p>{{ p.d }}</p>
            </div>
          </div>
        </div>

        <div class="cs-insight cs-reveal">
          <span class="material-symbols-outlined cs-insight-icon">lightbulb</span>
          <h4>Clarity before commitment</h4>
          <p>
            Real estate decisions can be difficult to reverse. Raksha Realty’s role is to help
            developers, buyers, and investors think clearly before they commit.
          </p>
          <div class="cs-insight-divider"></div>
          <p class="cs-insight-action">
            The visual identity carries that principle through a distinctive logo system and
            practical collateral that feels consistent at every interaction.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- ── PROCESS ────────────────────────────────────────────────── -->
  <section class="cs-section cs-section--muted">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">conversion_path</span>
        <div>
          <div class="cs-eyebrow">Brand System</div>
          <h2 class="cs-h2">Identity design and application</h2>
        </div>
      </div>

      <div class="cs-brand-block cs-reveal">
        <div class="cs-brand-intro">
          <div class="cs-eyebrow">Identity Collateral</div>
          <h3>One identity, from first impression to every detail</h3>
          <p>The logo family and collateral created for Raksha Realty, shown across the touchpoints supplied with the project.</p>
        </div>
        <div class="cs-brand-feature cs-reveal">
          <div class="cs-brand-feature-copy">
            <span class="cs-brand-feature-kicker">The Raksha Realty identity</span>
            <h3>Protection through clarity.</h3>
            <p>An independent advisory identity, built to feel considered across every client interaction.</p>
            <div class="cs-brand-palette" aria-label="Brand color palette">
              <div v-for="swatch in brandPalette" :key="swatch.name" class="cs-brand-swatch">
                <span :style="{ backgroundColor: swatch.color }" aria-hidden="true"></span>
                <small>{{ swatch.name }} · {{ swatch.color }}</small>
              </div>
            </div>
          </div>
          <div class="cs-brand-primary-logo">
            <img :src="logoAssets[0].src" :alt="logoAssets[0].alt" loading="lazy" />
          </div>
        </div>

        <div class="cs-brand-group">
          <div class="cs-brand-group-head"><div><span class="cs-eyebrow">01 · Logo system</span><h3>One mark, three ways to use it</h3></div><p>Alternate lockups and a standalone symbol keep the identity flexible.</p></div>
          <div class="cs-brand-grid cs-brand-grid--logos cs-stagger">
            <article v-for="asset in logoAssets.slice(1)" :key="asset.title" class="cs-brand-card">
              <div class="cs-brand-art"><img :src="asset.src" :alt="asset.alt" loading="lazy" /></div>
              <div class="cs-brand-caption"><div><span>{{ asset.kind }}</span><h4>{{ asset.title }}</h4></div></div>
            </article>
          </div>
        </div>

        <div class="cs-brand-group">
          <div class="cs-brand-group-head"><div><span class="cs-eyebrow">02 · Printed identity</span><h3>Designed for real-world introductions</h3></div><p>Identity and visiting cards carry the same visual language into face-to-face client moments.</p></div>
          <div class="cs-brand-grid cs-brand-grid--print cs-stagger">
            <article v-for="asset in printAssets" :key="asset.title" class="cs-brand-card">
              <div class="cs-brand-art" :class="{ 'cs-brand-art--portrait': /Identity/.test(asset.title) }"><img :src="asset.src" :alt="asset.alt" loading="lazy" /></div>
              <div class="cs-brand-caption"><div><span>{{ asset.kind }}</span><h4>{{ asset.title }}</h4></div></div>
            </article>
          </div>
        </div>

        <div class="cs-brand-group cs-brand-group--supporting">
          <div class="cs-brand-group-head"><div><span class="cs-eyebrow">03 · Everyday brand details</span><h3>Consistent in digital communication</h3></div><p>Supporting artwork extends the identity into day-to-day use.</p></div>
          <div class="cs-brand-grid cs-brand-grid--supporting cs-stagger">
            <article v-for="asset in supportingAssets" :key="asset.title" class="cs-brand-card">
              <div class="cs-brand-art cs-brand-art--wide"><img :src="asset.src" :alt="asset.alt" loading="lazy" /></div>
              <div class="cs-brand-caption"><div><span>{{ asset.kind }}</span><h4>{{ asset.title }}</h4></div></div>
            </article>
          </div>
        </div>
        <div class="cs-brand-principle">
          <span class="material-symbols-outlined" aria-hidden="true">shield</span>
          <p><strong>Raksha means protection.</strong> The brand stands for protection from avoidable mistakes through independent advice, structured thinking, and clarity before commitment.</p>
        </div>
      </div>

      <div class="cs-timeline">
        <div v-for="(item, i) in timeline" :key="item.week" class="timeline-row">
          <span class="material-symbols-outlined timeline-week" aria-hidden="true">{{ getCaseIcon(item.phase || item.step) }}</span>
          <div class="timeline-rail">
            <div class="timeline-dot"></div>
            <div class="timeline-line" v-if="i < timeline.length - 1"></div>
          </div>
          <div class="timeline-body">
            <h4>{{ item.phase }}</h4>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ── BEFORE / AFTER ────────────────────────────────────────── -->
  <section class="cs-section">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">web</span>
        <div>
          <div class="cs-eyebrow">Transformation</div>
          <h2 class="cs-h2">The identity in its digital setting</h2>
          <p class="cs-section-sub">The website carries the same Raksha Realty identity into the brand’s primary digital touchpoint.</p>
        </div>
      </div>

      <div class="cs-compare-wrap cs-reveal">
        <VueCompareImage :left-image="compareBefore" :right-image="compareAfter" />
      </div>

      <div class="cs-mockup-wrap cs-reveal">
        <img :src="tabMockup" alt="Raksha Realty mobile view" loading="lazy" />
      </div>
    </div>
  </section>

  <!-- ── TESTIMONIAL ────────────────────────────────────────────── -->
  <section class="cs-section cs-section--accent-deep">
    <div class="cs-shell">
      <div class="cs-testimonial cs-reveal">
        <span class="material-symbols-outlined cs-testimonial-mark">format_quote</span>
        <blockquote>
          They did an excellent job on our website. They were highly understanding of our needs, thoughtful in their design approach, and very practical in aligning their ideas with our vision. Communication was clear and sensible throughout the process. I’d definitely recommend them.
        </blockquote>
        <div class="cs-testimonial-attr">
          <div class="cs-testimonial-avatar">GM</div>
          <div class="cs-testimonial-text">
            <strong>Ganesh Moorthy</strong>
            <span>Founder, Raksha Realty</span>
          </div>
          <div class="cs-testimonial-stars" aria-label="5 out of 5 stars">
            <span class="material-symbols-outlined" v-for="n in 4" :key="n">star</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ── METRICS ────────────────────────────────────────────────── -->
  <section class="cs-metrics-strip">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">settings</span>
        <div>
          <div class="cs-eyebrow cs-eyebrow--accent">Snapshot</div>
          <h2 class="cs-h2 cs-h2--light">The identity at a glance</h2>
          <p class="cs-section-sub cs-section-sub--light">A flexible logo system and a consistent set of client-facing brand touchpoints.</p>
        </div>
      </div>

      <div class="cs-metrics-grid">
        <div v-for="m in metrics" :key="m.label" class="cs-metric">
          <div class="cs-metric-num">{{ m.value }}</div>
          <div class="cs-metric-label">{{ m.label }}</div>
        </div>
      </div>
    </div>
  </section>

  <!-- ── OUTCOMES ───────────────────────────────────────────────── -->
  <section class="cs-section cs-section--muted">
    <div class="cs-shell">
      <div class="cs-section-head cs-reveal">
        <span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">verified</span>
        <div>
          <div class="cs-eyebrow">Result</div>
          <h2 class="cs-h2">What this built for Raksha Realty</h2>
        </div>
      </div>

      <div class="cs-outcome-grid cs-stagger">
        <div
          v-for="o in outcomes"
          :key="o.title"
          class="cs-outcome"
          :class="{ 'cs-outcome--highlight': o.highlight }"
        >
          <span class="material-symbols-outlined">{{ o.icon }}</span>
          <h4>{{ o.title }}</h4>
          <p>{{ o.desc }}</p>
        </div>
      </div>

      <div class="cs-nav-row cs-reveal">
        <a href="/project/samsiddhi-designs" class="cs-nav-link">
          <span class="material-symbols-outlined">arrow_back</span> Previous Project
        </a>
        <a href="/projects" class="cs-btn-ghost">All Projects</a>
        <a href="/project/alin-salon" class="cs-nav-link cs-nav-link--right">
          Next Project <span class="material-symbols-outlined">arrow_forward</span>
        </a>
      </div>
    </div>
  </section>

  <CaseStudyWorkWithUs
    project="Raksha Realty"
    industry="Real Estate Advisory"
    accent="#0A2342"
    result="A distinctive identity system that expresses Raksha Realty's independent advisory model across digital and printed client touchpoints."
    :services="['Brand Identity', 'Logo System', 'Identity Cards', 'Visiting Cards', 'Digital Collateral']"
    :proof="['Protection Through Clarity', 'Flexible Logo Arrangements', 'Consistent Brand Touchpoints']"
  />
</template>

<style lang="scss" scoped>
.cs-hero, .cs-section, .cs-metrics-strip, .cs-meta-strip {
  --accent: #0A2342;
  --accent-deep: #04132A;
  --gold: #C49A5A;
  --midnight: #04132A;
  --frost: #F3F4F6;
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
  color: #0f172a;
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
  background: #000000;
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
    background: radial-gradient(circle, rgba(10, 35, 66,0.22), transparent 70%);
  }
  &--2 {
    bottom: -200px; left: -160px;
    width: 480px; height: 480px;
    background: radial-gradient(circle, rgba(34,96,144,0.08), transparent 70%);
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
  background: rgba(10, 35, 66,0.14);
  border: 1px solid rgba(10, 35, 66,0.35);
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
    box-shadow: 0 16px 36px rgba(10, 35, 66,0.32);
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
  border: 1px solid rgba(10, 35, 66,0.25);
  border-bottom: none;
  box-shadow: 0 -20px 100px rgba(10, 35, 66,0.08), 0 40px 120px rgba(0,0,0,0.6);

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
  border: 1px solid rgba(10, 35, 66,0.4);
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
  background: #04132A;
  box-shadow: 0 0 10px #04132A;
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
  background: #04132A;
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

  &--dark { background: #04132A; }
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
  color: rgba(15,23,42,0.06);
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
  color: #0f172a;
  line-height: 1.15;
  margin: 0;

  &--light { color: #fff; }
}

.cs-section-sub {
  margin-top: 0.75rem;
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.7;

  &--light { color: rgba(255,255,255,0.55); }
}

.cs-lead-text {
  font-size: 1.08rem;
  color: #334155;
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
  color: #475569;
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
  span, a { font-size: 0.86rem; color: #334155; text-decoration: none; }
  a:hover { color: var(--accent); }
}

.cs-client-card {
  position: relative;
  padding: 2.5rem 2rem;
  border-radius: 20px;
  background: #04132A;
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

  h4 { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0 0 0.35rem; }
  p { font-size: 0.9rem; color: #64748b; line-height: 1.75; margin: 0; }
}

.cs-pillar-num {
  flex-shrink: 0;
  width: 38px; height: 38px;
  border-radius: 10px;
  background: rgba(10, 35, 66,0.1);
  border: 1px solid rgba(10, 35, 66,0.25);
  color: var(--accent-deep);
  font-weight: 800;
  font-size: 0.78rem;
  display: flex; align-items: center; justify-content: center;
}

.cs-insight {
  padding: 2.25rem 2rem;
  border-radius: 18px;
  background: linear-gradient(160deg, #04132A, #04132A);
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
  color: rgba(15,23,42,0.18);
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
  background: linear-gradient(180deg, var(--accent), rgba(10, 35, 66,0.15));
  margin-top: 0.25rem;
}

.timeline-body {
  padding-bottom: 2.25rem;
  h4 { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0 0 0.4rem; }
  p { font-size: 0.9rem; color: #64748b; line-height: 1.75; margin: 0; }
}

// ─── Compare wrap ──────────────────────────────────────────────────────
.cs-compare-wrap {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(10, 35, 66,0.15);
  margin-bottom: 2.5rem;
}

.cs-mockup-wrap {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(10, 35, 66,0.15);
  margin: 0 auto;

  img { width: 100%; display: block; }
}

// ─── Metrics strip ─────────────────────────────────────────────────────
.cs-metrics-strip {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
  background: #0c0803;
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
  border: 1px solid rgba(15,23,42,0.07);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover { transform: translateY(-4px); box-shadow: 0 18px 48px rgba(15,23,42,0.08); }
  &--highlight {
    background: linear-gradient(160deg, #04132A, #04132A);
    border-color: transparent;
    h4, p { color: #fff !important; }
    .material-symbols-outlined { color: var(--gold); }
  }

  .material-symbols-outlined { font-size: 1.5rem; color: var(--accent-deep); }
  h4 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin: 0.85rem 0 0.5rem; }
  p { font-size: 0.85rem; color: #64748b; line-height: 1.65; margin: 0; }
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
  border-top: 1px solid rgba(15,23,42,0.08);

  @media (max-width: 600px) { flex-direction: column; }
}

.cs-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: #475569;
  text-decoration: none;
  transition: color 0.25s ease;

  &:hover { color: #0f172a; }
  &--right { flex-direction: row; }

  .material-symbols-outlined { font-size: 1.1rem; }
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

.cs-brand-block { margin: 4rem 0 1rem; }
.cs-brand-intro { max-width: 680px; margin-bottom: 1.75rem; }
.cs-brand-intro h3 { margin: .4rem 0 .65rem; color: #171717; font-size: clamp(1.45rem, 2.6vw, 2rem); line-height: 1.2; }
.cs-brand-intro p { margin: 0; color: #68717c; line-height: 1.7; }
.cs-brand-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.cs-brand-card { min-width: 0; overflow: hidden; border: 1px solid rgba(15,23,42,.08); border-radius: 14px; background: #fff; }
.cs-brand-art { height: 190px; display: flex; align-items: center; justify-content: center; padding: 1.25rem; background: #f5f6f7; }
.cs-brand-art img { display: block; width: 100%; height: 100%; object-fit: contain; }
.cs-brand-art--portrait img { max-width: 112px; }
.cs-brand-art--wide img { height: auto; max-height: 92px; }
.cs-brand-caption { min-height: 76px; display:flex; align-items:center; justify-content:space-between; gap:.7rem; padding: .9rem 1rem; }
.cs-brand-caption > div > span { display:block; margin-bottom:.25rem; color:#7a8490; font-size:0.75rem; letter-spacing:.08em; text-transform:uppercase; }
.cs-brand-caption h4 { margin:0; color:#20252b; font-size:.92rem; font-weight:650; line-height:1.3; }
.cs-brand-caption > .material-symbols-outlined { color:var(--accent-deep); font-size:1.1rem; }
.cs-brand-principle { display:flex; align-items:center; gap:1rem; max-width:850px; margin:1.5rem auto 0; padding:1rem 1.25rem; border-radius:12px; background:#fff; }
.cs-brand-principle > .material-symbols-outlined { flex:0 0 auto; color:var(--accent-deep); font-size:1.6rem; }
.cs-brand-principle p { margin:0; color:#53606d; line-height:1.65; }
.cs-brand-principle strong { color:#20252b; }
.cs-brand-feature { display:grid; grid-template-columns:minmax(0, .8fr) minmax(0, 1.2fr); align-items:center; gap:2rem; padding:clamp(1.5rem,4vw,3.5rem); border-radius:20px; background:linear-gradient(125deg,#04132A,#0A2342); }
.cs-brand-feature-copy { max-width:370px; }
.cs-brand-feature-kicker { color:#C49A5A; font-size:.72rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
.cs-brand-feature-copy h3 { margin:.7rem 0; color:#fff; font-size:clamp(1.8rem,3.5vw,3rem); line-height:1.08; }
.cs-brand-feature-copy p { margin:0; color:rgba(255,255,255,.7); line-height:1.7; }
.cs-brand-palette { display:flex; flex-wrap:wrap; gap:.8rem 1rem; margin-top:1.25rem; }
.cs-brand-swatch { display:flex; align-items:center; gap:.45rem; }
.cs-brand-swatch > span { width:17px; height:17px; border:1px solid rgba(255,255,255,.4); border-radius:50%; }
.cs-brand-swatch small { color:rgba(255,255,255,.76); font-size:0.75rem; }
.cs-brand-primary-logo { display:flex; min-height:200px; align-items:center; justify-content:center; padding:2rem; border-radius:14px; background:#fff; }
.cs-brand-primary-logo img { display:block; width:min(100%,560px); max-height:150px; object-fit:contain; }
.cs-brand-group { margin-top:3.25rem; }
.cs-brand-group-head { display:flex; align-items:end; justify-content:space-between; gap:2rem; margin-bottom:1.15rem; }
.cs-brand-group-head h3 { margin:.35rem 0 0; color:#20252b; font-size:clamp(1.25rem,2.3vw,1.7rem); line-height:1.2; }
.cs-brand-group-head p { max-width:390px; margin:0; color:#68717c; font-size:.93rem; line-height:1.6; }
.cs-brand-grid--logos { grid-template-columns:repeat(3,minmax(0,1fr)); }
.cs-brand-grid--print { grid-template-columns:repeat(4,minmax(0,1fr)); }
.cs-brand-grid--supporting { grid-template-columns:repeat(2,minmax(0,1fr)); max-width:780px; }
@media (max-width: 900px) { .cs-brand-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .cs-brand-grid--print { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width: 650px) { .cs-brand-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap:.7rem; } .cs-brand-art { height:150px; padding:.8rem; } .cs-brand-caption { min-height:68px; padding:.7rem; } .cs-brand-caption h4 { font-size:.82rem; } .cs-brand-feature { grid-template-columns:1fr; gap:1.25rem; padding:1.25rem; } .cs-brand-primary-logo { min-height:140px; padding:1.25rem; } .cs-brand-group-head { display:block; } .cs-brand-group-head p { margin-top:.55rem; } }
</style>
