<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CaseStudyWorkWithUs from "@/components/CaseStudyWorkWithUs.vue";

gsap.registerPlugin(ScrollTrigger);

const heroMockup = new URL("../../assets/img/project/c21/project-snn.png", import.meta.url).href;
const logoImg = new URL("../../assets/img/project/c21/snn-logo.png", import.meta.url).href;

// Optional collateral: drop files named snn-card-front.png / snn-card-back.png (business card) and
// snn-web-*.png (website screens) into assets/img/project/c21 and they appear automatically.
const optional = import.meta.glob("../../assets/img/project/c21/snn-{card,web}-*.{png,jpg,webp}", { eager: true, import: "default" });
const pick = (prefix, label) => Object.entries(optional)
  .filter(([p]) => p.includes(prefix))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([p, src]) => ({ src, label: label(p) }));
const cardAssets = pick("snn-card-", (p) => (p.includes("front") ? "Business card · front" : p.includes("back") ? "Business card · back" : "Business card"));
const webAssets = pick("snn-web-", () => "Website design");

const palette = [
  { name: "Deep navy", hex: "#1A2B3C", note: "Trust and stability" },
  { name: "Royal gold", hex: "#D4A84B", note: "Prestige and warmth" },
  { name: "Soft cream", hex: "#F6F1E7", note: "Light, calm surfaces" },
];

const challenges = [
  { num: "01", icon: "workspace_premium", title: "Look as premium as the deals", desc: "Properties here sit in the multi-crore range. The brand and website had to feel as established and trustworthy as the transactions." },
  { num: "02", icon: "apartment", title: "Many asset types, one clear path", desc: "Commercial buildings, land, pre-leased assets, hospitality and residential each needed a clear route in without overwhelming visitors." },
  { num: "03", icon: "query_stats", title: "Make investment assets easy to read", desc: "Pre-leased investments needed their key numbers laid out plainly, with honest notes on how figures should be read." },
  { num: "04", icon: "support_agent", title: "Turn interest into a conversation", desc: "Serious buyers and owners prefer talking to a person, so the quickest route needed to be a call back or a WhatsApp message." },
];

const strategy = [
  { title: "Lead with prestige", desc: "A gold-and-navy identity and a confident tagline, “Property Meets Prestige”, set the tone before any listing is seen." },
  { title: "Make browsing effortless", desc: "Filterable property cards, locality links and clear specs help visitors narrow down quickly." },
  { title: "Keep a human next step close", desc: "A short call-back form and pre-filled WhatsApp message sit within reach on every part of the page." },
];

const journey = [
  { week: "01", phase: "Meet the SNN family", desc: "A branded intro and the “Property Meets Prestige” hero introduce the firm." },
  { week: "02", phase: "See what we specialise in", desc: "Service cards cover land, commercial, pre-leased, hospitality, retail and luxury residential." },
  { week: "03", phase: "Browse featured properties", desc: "Filter by for sale, for rent, investment or land and compare key specs at a glance." },
  { week: "04", phase: "Review pre-leased assets", desc: "Investment-grade assets are presented with plain figures and a note on how to read them." },
  { week: "05", phase: "Request a call back", desc: "Choose an intent and budget, then request a call or continue on WhatsApp." },
];

const experiences = [
  { icon: "movie", title: "Branded intro and hero", desc: "A short branded intro with a skip option, followed by a confident full-screen hero." },
  { icon: "analytics", title: "At-a-glance stats bar", desc: "Listings, localities and investment highlights summarised right under the hero." },
  { icon: "category", title: "Specialisation cards", desc: "Seven focus areas, each routing to the enquiry form." },
  { icon: "filter_alt", title: "Filterable property cards", desc: "Switch between All, For Sale, For Rent, Investment and Land." },
  { icon: "trending_up", title: "Pre-leased investment section", desc: "Return, price and rent shown plainly, with an indicative-figures disclaimer." },
  { icon: "call", title: "Call back and WhatsApp", desc: "A short enquiry form with intent and budget, plus a pre-filled WhatsApp message." },
];

const deliverables = [
  { icon: "design_services", title: "Design", desc: "Art direction and the page design that carry the brand from first screen to footer." },
  { icon: "diamond", title: "Logo", desc: "A gold emblem with a house at its heart, paired with a bold SNN wordmark." },
  { icon: "language", title: "Website", desc: "A responsive property and investment site with listings, filters and enquiry paths." },
  { icon: "badge", title: "Business card", desc: "A printed card that extends the same navy-and-gold identity." },
  { icon: "palette", title: "Branding", desc: "Colour, type and tone applied consistently across every touchpoint." },
];

const outcomes = [
  { icon: "auto_awesome", title: "A distinctive, premium identity", desc: "The emblem and palette set SNN Realty apart in a crowded property market." },
  { icon: "view_list", title: "Clear property discovery", desc: "Filters, localities and concise specs make it simple to find a relevant asset." },
  { icon: "insights", title: "Investment assets made readable", desc: "Pre-leased opportunities are presented with plain figures and honest context." },
  { icon: "forum", title: "Fast routes to a conversation", desc: "A call-back request and WhatsApp enquiry keep the next step one tap away." },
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
  <main class="snn-case">
    <section class="cs-hero">
      <div class="cs-hero-noise" aria-hidden="true"></div>
      <div class="cs-hero-glow cs-hero-glow--1" aria-hidden="true"></div>
      <div class="cs-hero-glow cs-hero-glow--2" aria-hidden="true"></div>
      <div class="cs-shell">
        <nav class="cs-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>&#8226;</span><a href="/projects">Projects</a><span>&#8226;</span><span class="active">SNN Realty</span></nav>
        <div class="cs-hero-eyebrow"><span class="eyebrow-pill">Real Estate Advisory</span>Design · Logo · Website · Business Card · Branding</div>
        <h1 class="cs-hero-title"><span class="cs-line">SNN Realty</span></h1>
        <div class="cs-hero-split">
          <p class="cs-hero-sub">Property meets prestige. We built the SNN Realty brand from the ground up: a gold emblem and logo, a navy-and-gold identity, a business card and a responsive property and investment website that turns interest into a conversation.</p>
          <div class="cs-hero-stats">
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">Identity</span><span class="cs-hero-stat-label">Logo &amp; branding</span></div>
            <div class="cs-hero-stat-divider"></div>
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">Website</span><span class="cs-hero-stat-label">Listings &amp; enquiries</span></div>
            <div class="cs-hero-stat-divider"></div>
            <div class="cs-hero-stat"><span class="cs-hero-stat-val">Print</span><span class="cs-hero-stat-label">Business card</span></div>
          </div>
        </div>
        <div class="cs-hero-ctas"><a href="https://snnrealty.com/" target="_blank" rel="noopener noreferrer" class="cs-btn-primary">Visit Live Site <span aria-hidden="true">↗</span></a><a href="/projects" class="cs-btn-ghost">All Projects</a></div>
        <div class="cs-hero-mockup-wrap">
          <div class="cs-hero-mockup"><img :src="heroMockup" alt="SNN Realty brand identity and website" /></div>
          <div class="cs-hero-mockup-float"><span class="float-dot"></span>Live property site</div>
          <div class="cs-hero-mockup-tags"><span>Logo</span><span>Branding</span><span>Website</span><span>Business card</span></div>
        </div>
      </div>
    </section>

    <section class="cs-meta-strip"><div class="cs-shell cs-meta-grid">
      <div class="cs-meta-item"><span class="cs-meta-label">Client</span><span class="cs-meta-value">SNN Realty</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Industry</span><span class="cs-meta-value">Real estate &amp; investment advisory, Bengaluru</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Work done</span><span class="cs-meta-value">Design &middot; Logo &middot; Website &middot; Business card &middot; Branding</span></div>
      <div class="cs-meta-item"><span class="cs-meta-label">Live Site</span><span class="cs-meta-value"><a href="https://snnrealty.com/" target="_blank" rel="noopener noreferrer" class="cs-meta-link">snnrealty.com ↗</a></span></div>
    </div></section>

    <section class="cs-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">business_center</span><div><div class="cs-eyebrow">The Brand</div><h2 class="cs-h2">Beyond property. Beyond possibilities.</h2></div></div>
      <div class="cs-client-grid cs-reveal"><div class="cs-client-copy">
        <p class="cs-lead-text">SNN Realty is a premium real estate and investment advisory firm in Bengaluru, connecting owners, investors, businesses and buyers with commercial buildings, land, pre-leased assets and luxury residential opportunities.</p>
        <p>The brand needed to feel established, discreet and confident. We designed the identity, the logo, the business card and the website together, so every first impression, in print or online, says the same thing.</p>
        <div class="cs-fact-list">
          <div class="cs-fact"><span class="material-symbols-outlined">apartment</span><div><strong>Asset types</strong><span>Commercial, land, pre-leased, residential</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">location_on</span><div><strong>Focus</strong><span>Namma Bengaluru localities</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">palette</span><div><strong>Identity</strong><span>Navy, gold and cream</span></div></div>
          <div class="cs-fact"><span class="material-symbols-outlined">language</span><div><strong>Live site</strong><a href="https://snnrealty.com/" target="_blank" rel="noopener noreferrer">snnrealty.com</a></div></div>
        </div>
      </div><aside class="cs-client-card"><span class="cs-card-kicker">The brand promise</span><span class="cs-quote-mark material-symbols-outlined">format_quote</span><p class="cs-client-quote">“Property Meets Prestige.”</p><div class="cs-client-quote-attr">The line behind the whole identity</div></aside></div>
    </div></section>

    <section class="cs-section cs-section--dark"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">target</span><div><div class="cs-eyebrow cs-eyebrow--accent">The Challenge</div><h2 class="cs-h2 cs-h2--light">Earn trust in a high-value market</h2><p class="cs-section-sub cs-section-sub--light">Big-ticket property decisions are made on confidence. The brand and the site both had to build it quickly.</p></div></div>
      <div class="cs-challenge-list cs-stagger"><div v-for="item in challenges" :key="item.num" class="cs-challenge-row"><span class="material-symbols-outlined cs-challenge-icon">{{ item.icon }}</span><div class="cs-challenge-body"><h3>{{ item.title }}</h3><p>{{ item.desc }}</p></div></div></div>
    </div></section>

    <section class="cs-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">lightbulb</span><div><div class="cs-eyebrow">Brand Strategy</div><h2 class="cs-h2">Premium, plain-spoken, personal</h2></div></div>
      <div class="cs-strategy-grid"><div class="cs-strategy-copy cs-reveal">
        <p class="cs-lead-text">The identity signals prestige; the website keeps things simple. Together they make a high-value decision feel clear and unhurried.</p>
        <div v-for="(item, i) in strategy" :key="item.title" class="cs-pillar"><span class="material-symbols-outlined cs-pillar-num" aria-hidden="true">{{ getCaseIcon(item.title) }}</span><div><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></div></div>
      </div><aside class="cs-insight cs-reveal"><span class="material-symbols-outlined cs-insight-icon">lightbulb</span><h4>One identity, every touchpoint</h4><p>The same emblem, colours and tone run from the business card in a client’s hand to the first screen of the website.</p><div class="cs-insight-divider"></div><p class="cs-insight-action">Every listing and enquiry path stays one clear step from a real conversation.</p></aside></div>
    </div></section>

    <section class="cs-section cs-section--muted"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">diamond</span><div><div class="cs-eyebrow">Logo &amp; Branding</div><h2 class="cs-h2">A gold emblem with a home at its heart</h2><p class="cs-section-sub">An ornate golden crest holding a house, paired with a bold SNN wordmark and the word Realty set between gold rules.</p></div></div>
      <div class="snn-brand-grid cs-reveal">
        <div class="snn-logo-tile"><img :src="logoImg" alt="SNN Realty logo" loading="lazy" /></div>
        <div class="snn-palette"><div v-for="c in palette" :key="c.hex" class="snn-swatch"><i :style="{ background: c.hex }"></i><div><strong>{{ c.name }}</strong><span>{{ c.hex }} · {{ c.note }}</span></div></div></div>
      </div>
      <div v-if="cardAssets.length" class="snn-collateral cs-reveal"><figure v-for="a in cardAssets" :key="a.src"><img :src="a.src" :alt="a.label" loading="lazy" /><figcaption>{{ a.label }}</figcaption></figure></div>
      <div v-if="webAssets.length" class="snn-collateral cs-reveal"><figure v-for="a in webAssets" :key="a.src"><img :src="a.src" :alt="a.label" loading="lazy" /><figcaption>{{ a.label }}</figcaption></figure></div>
    </div></section>

    <section class="cs-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">inventory_2</span><div><div class="cs-eyebrow">What We Delivered</div><h2 class="cs-h2">One brand, five deliverables</h2></div></div>
      <div class="cs-outcome-grid cs-stagger snn-collection-grid"><article v-for="item in deliverables" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
    </div></section>

    <section class="cs-section cs-section--muted"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">conversion_path</span><div><div class="cs-eyebrow">Visitor Journey</div><h2 class="cs-h2">From first look to a call back</h2><p class="cs-section-sub">A direct path from curiosity to a conversation with the SNN team.</p></div></div>
      <div class="cs-timeline"><div v-for="(item, i) in journey" :key="item.week" class="timeline-row"><span class="material-symbols-outlined timeline-week" aria-hidden="true">{{ getCaseIcon(item.phase || item.step) }}</span><div class="timeline-rail"><div class="timeline-dot"></div><div v-if="i < journey.length - 1" class="timeline-line"></div></div><div class="timeline-body"><h4>{{ item.phase }}</h4><p>{{ item.desc }}</p></div></div></div>
    </div></section>

    <section class="cs-section cs-section--dark snn-crm-section"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">web</span><div><div class="cs-eyebrow cs-eyebrow--accent">The Website</div><h2 class="cs-h2 cs-h2--light">Six parts of the property experience</h2><p class="cs-section-sub cs-section-sub--light">From a branded first impression to a quick, personal way to get in touch.</p></div></div>
      <div class="cs-outcome-grid cs-stagger snn-system-grid"><article v-for="item in experiences" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
    </div></section>

    <section class="cs-metrics-strip snn-outcomes"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num cs-ghost-num--accent" aria-hidden="true">verified</span><div><div class="cs-eyebrow cs-eyebrow--accent">Outcome</div><h2 class="cs-h2 cs-h2--light">A brand and a site that work as one</h2><p class="cs-section-sub cs-section-sub--light">Identity, print and web designed together for a premium real estate firm.</p></div></div>
      <div class="cs-outcome-grid cs-stagger snn-outcome-grid"><article v-for="item in outcomes" :key="item.title" class="cs-outcome"><span class="material-symbols-outlined">{{ item.icon }}</span><h4>{{ item.title }}</h4><p>{{ item.desc }}</p></article></div>
      <p class="snn-measure-note"><span class="material-symbols-outlined">info</span>No verified analytics or business performance figures were supplied, so outcomes describe the delivered brand and experience rather than quantified growth.</p>
    </div></section>

    <section class="cs-section cs-section--muted"><div class="cs-shell">
      <div class="cs-section-head cs-reveal"><span class="material-symbols-outlined cs-ghost-num" aria-hidden="true">trending_up</span><div><div class="cs-eyebrow">Next Steps</div><h2 class="cs-h2">Measure the enquiries, then refine</h2><p class="cs-section-sub">Track which listings and filters lead to call-back and WhatsApp requests.</p></div></div>
      <div class="snn-next cs-reveal"><p>Connecting enquiries to reporting shows which property types and localities draw the most interest. That gives the SNN team a baseline for sharpening listings, content and follow-up over time.</p><a href="https://snnrealty.com/" target="_blank" rel="noopener noreferrer" class="cs-btn-primary">Visit SNN Realty <span aria-hidden="true">↗</span></a></div>
      <div class="cs-nav-row cs-reveal"><a href="/project/parvat" class="cs-nav-link"><span class="material-symbols-outlined">arrow_back</span> Previous Project</a><a href="/projects" class="cs-btn-ghost snn-nav-projects">All Projects</a><a href="/project/the-verde-cozy-co" class="cs-nav-link cs-nav-link--right">Next Project <span class="material-symbols-outlined">arrow_forward</span></a></div>
    </div></section>

    <CaseStudyWorkWithUs project="SNN Realty" industry="Real estate advisory" accent="#d4a84b" result="A premium navy-and-gold brand, logo, business card and property website that builds trust fast and makes the next conversation easy." :services="['Design', 'Logo', 'Website', 'Business card', 'Branding']" :proof="['Distinctive gold emblem', 'Filterable listings and investment assets', 'Call-back and WhatsApp enquiries']" />
  </main>
</template>

<style lang="scss" scoped>
.cs-hero, .cs-section, .cs-metrics-strip, .cs-meta-strip {
  --accent: #1f3550;
  --accent-deep: #14212e;
  --gold: #d4a84b;
  --midnight: #14212e;
  --frost: #f6f1e7;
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
  color: #14212e;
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
  background: #14212e;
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
    background: radial-gradient(circle, rgba(31,53,80,0.22), transparent 70%);
  }
  &--2 {
    bottom: -200px; left: -160px;
    width: 480px; height: 480px;
    background: radial-gradient(circle, rgba(212,168,75,0.1), transparent 70%);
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
  background: rgba(31,53,80,0.14);
  border: 1px solid rgba(31,53,80,0.35);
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
    box-shadow: 0 16px 36px rgba(31,53,80,0.32);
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
  border: 1px solid rgba(31,53,80,0.25);
  border-bottom: none;
  box-shadow: 0 -20px 100px rgba(31,53,80,0.08), 0 40px 120px rgba(0,0,0,0.6);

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
  border: 1px solid rgba(31,53,80,0.4);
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
  background: #1f3550;
  box-shadow: 0 0 10px #1f3550;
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
  background: #14212e;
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

  &--dark { background: #14212e; }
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
  color: #14212e;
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
  color: #1f3550;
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
  color: #3a557a;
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
  span, a { font-size: 0.86rem; color: #1f3550; text-decoration: none; }
  a:hover { color: var(--accent); }
}

.cs-client-card {
  position: relative;
  padding: 2.5rem 2rem;
  border-radius: 20px;
  background: #14212e;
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

  h4 { font-size: 1rem; font-weight: 700; color: #14212e; margin: 0 0 0.35rem; }
  p { font-size: 0.9rem; color: #889280; line-height: 1.75; margin: 0; }
}

.cs-pillar-num {
  flex-shrink: 0;
  width: 38px; height: 38px;
  border-radius: 10px;
  background: rgba(31,53,80,0.1);
  border: 1px solid rgba(31,53,80,0.25);
  color: var(--accent-deep);
  font-weight: 800;
  font-size: 0.78rem;
  display: flex; align-items: center; justify-content: center;
}

.cs-insight {
  padding: 2.25rem 2rem;
  border-radius: 18px;
  background: linear-gradient(160deg, #14212e, #1f3550);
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
  background: linear-gradient(180deg, var(--accent), rgba(31,53,80,0.15));
  margin-top: 0.25rem;
}

.timeline-body {
  padding-bottom: 2.25rem;
  h4 { font-size: 1rem; font-weight: 700; color: #14212e; margin: 0 0 0.4rem; }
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
    border: 1px solid rgba(31,53,80,0.15);
    margin-bottom: 2rem; 
  }
}

// ─── Metrics strip ─────────────────────────────────────────────────────
.cs-metrics-strip {
  padding: clamp(4.5rem, 8vw, 7rem) 0;
  background: #14212e;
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
    background: linear-gradient(160deg, #14212e, #1f3550);
    border-color: transparent;
    h4, p { color: #fff !important; }
    .material-symbols-outlined { color: var(--gold); }
  }

  .material-symbols-outlined { font-size: 1.5rem; color: var(--accent-deep); }
  h4 { font-size: 0.95rem; font-weight: 700; color: #14212e; margin: 0.85rem 0 0.5rem; }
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
  color: #3a557a;
  text-decoration: none;
  transition: color 0.25s ease;

  &:hover { color: #14212e; }
  &--right { flex-direction: row; }

  .material-symbols-outlined { font-size: 1.1rem; }
}


/* Velourah palette and CRM showcase styles */

.snn-case {
  --accent: #1f3550;
  --accent-deep: #14212e;
  --gold: #d4a84b;
  --midnight: #14212e;
  --frost: #f6f1e7;
  --plum: #1f3550;
  --plum-light: #3a557a;
  --plum-dark: #14212e;
  --lav: #d4a84b;
  --lav-light: #e8cf8f;
  --lav-subtle: #e8cf8f;
  --blush: #f1e6cf;
  --cream: #f6f1e7;
  --gold-dark: #a6811f;
}

.cs-hero, .cs-section, .cs-metrics-strip, .cs-meta-strip { font-family: 'Poppins', sans-serif; }
.cs-hero { --accent: #d4a84b; --accent-deep: #a6811f; --gold: #d4a84b; --midnight: #14212e; --frost: #f6f1e7; }
.cs-section { --accent: #d4a84b; --accent-deep: #14212e; --gold: #d4a84b; --midnight: #14212e; --frost: #f6f1e7; background: var(--cream); }
.cs-section--dark, .cs-metrics-strip { background: #14212e; }
.cs-section--muted { background: var(--cream); }
.cs-section--accent-deep { background: var(--plum-light); }
.cs-meta-strip { background: #14212e; }
.cs-hero-glow--1 { background: radial-gradient(ellipse, rgba(212,168,75,.22), transparent 68%); }
.cs-hero-glow--2 { background: radial-gradient(ellipse, rgba(212,168,75,.12), transparent 68%); }
.cs-hero-title { color: var(--cream); }
.cs-hero-sub { color: rgba(246,241,231,.76); }
.cs-hero-stat-val { color: var(--gold); }
.cs-hero-stat-label { color: rgba(246,241,231,.62); }
.cs-hero-stat-divider { background: rgba(246,241,231,.22); }
.cs-btn-primary { background: var(--gold); border-color: var(--gold); color: #14212e; }
.cs-btn-primary:hover { background: var(--gold-dark); border-color: var(--gold-dark); color: var(--cream); }
.cs-btn-ghost { border-color: rgba(246,241,231,.35); color: var(--cream); }
.cs-btn-ghost:hover { background: rgba(246,241,231,.08); border-color: var(--lav-light); color: var(--cream); }
.cs-hero-mockup { border-color: rgba(212,168,75,.38); box-shadow: 0 -20px 100px rgba(212,168,75,.13), 0 40px 100px rgba(0,0,0,.35); }
.cs-hero-mockup-float { border-color: rgba(212,168,75,.48); color: var(--cream); }
.float-dot { background: var(--gold); box-shadow: 0 0 10px var(--gold); }
.cs-hero-mockup-tags span { border-color: rgba(201,179,211,.3); color: var(--cream); }
.cs-meta-strip { border-color: rgba(246,241,231,.12); }
.cs-meta-label { color: rgba(246,241,231,.55); }
.cs-meta-value { color: var(--cream); }
.cs-meta-link { color: var(--gold)!important; }
.cs-ghost-num { color: rgba(31,53,80,.1); }
.cs-ghost-num--accent { color: rgba(246,241,231,.1); }
.cs-eyebrow { color: var(--plum); }
.cs-eyebrow--accent { color: var(--gold); }
.cs-h2 { color: #14212e; }
.cs-h2--light { color: var(--cream); }
.cs-section-sub { color: #786b78; }
.cs-section-sub--light { color: rgba(246,241,231,.7); }
.cs-lead-text { color: #14212e; }
.cs-client-copy p { color: #655866; }
.cs-fact { background: var(--blush); }
.cs-fact .material-symbols-outlined, .cs-fact strong { color: var(--plum); }
.cs-fact span, .cs-fact a { color: #14212e; }
.cs-client-card { background: var(--plum); border: 1px solid rgba(232,207,143,.28); }
.cs-card-kicker { color: var(--lav-light); font-size: 0.75rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.cs-quote-mark { color: var(--gold); }
.cs-client-quote { color: var(--cream); font-family: Georgia, serif; font-size: 1.3rem; }
.cs-client-quote-attr { color: var(--lav-light); }
.cs-challenge-row { border-color: rgba(246,241,231,.16); }
.cs-challenge-num { color: rgba(246,241,231,.46); }
.cs-challenge-icon { color: var(--gold); }
.cs-challenge-body h3 { color: var(--cream); }
.cs-challenge-body p { color: rgba(246,241,231,.7); }
.cs-pillar-num { background: rgba(212,168,75,.15); border-color: rgba(212,168,75,.36); color: var(--plum); }
.cs-pillar h4, .timeline-body h4 { color: #14212e; }
.cs-pillar p, .timeline-body p { color: #786b78; }
.cs-insight { background: linear-gradient(155deg, var(--plum), #14212e); border: 1px solid rgba(232,207,143,.2); }
.cs-insight-icon { color: var(--gold); }
.cs-insight h4 { color: var(--cream); }
.cs-insight p { color: rgba(246,241,231,.75); }
.cs-insight-action { color: var(--lav-light)!important; }
.timeline-week { color: rgba(31,53,80,.38); }
.timeline-dot { background: var(--gold); box-shadow: 0 0 0 2px var(--gold); border-color: var(--cream); }
.timeline-line { background: linear-gradient(180deg, var(--gold), rgba(212,168,75,.2)); }
.cs-mockup-wrap img { border-color: rgba(31,53,80,.15); }
.snn-collection-grid .cs-outcome { position: relative; overflow: hidden; background: #fffaf4; border-color: var(--blush); }
.snn-collection-grid .cs-outcome::after { position: absolute; content: ""; width: 120px; height: 120px; right: -66px; bottom: -67px; border: 1px solid rgba(212,168,75,.24); border-radius: 50%; box-shadow: 0 0 0 14px rgba(212,168,75,.06), 0 0 0 28px rgba(212,168,75,.04); }
.snn-collection-num { display: block; color: var(--gold-dark); font-size: 0.75rem; font-weight: 800; letter-spacing: .12em; margin-bottom: .7rem; }
.cs-outcome { background: var(--cream); border-color: rgba(31,53,80,.13); }
.cs-outcome .material-symbols-outlined { color: var(--plum); }
.cs-outcome h4 { color: #14212e; }
.cs-outcome p { color: #786b78; }
.snn-crm-section .cs-outcome { background: rgba(246,241,231,.07); border-color: rgba(232,207,143,.23); }
.snn-crm-section .cs-outcome .material-symbols-outlined { color: var(--gold); }
.snn-crm-section .cs-outcome h4 { color: var(--cream); }
.snn-crm-section .cs-outcome p { color: rgba(246,241,231,.72); }
.snn-flow-note { display: flex; gap: 1rem; align-items: flex-start; padding: 1.2rem 1.4rem; border: 1px solid rgba(232,207,143,.22); border-radius: 12px; background: rgba(246,241,231,.05); }
.snn-flow-note .material-symbols-outlined { color: var(--gold); }
.snn-flow-note p { margin: 0; color: rgba(246,241,231,.72); font-size: .85rem; line-height: 1.7; }
.snn-flow-note strong { display: block; color: var(--lav-light); margin-bottom: .25rem; }
.snn-outcomes { background: #14212e; }
.snn-outcome-grid .cs-outcome { background: rgba(246,241,231,.065); border-color: rgba(232,207,143,.2); }
.snn-outcome-grid .cs-outcome h4 { color: var(--cream); }
.snn-outcome-grid .cs-outcome p { color: rgba(246,241,231,.72); }
.snn-outcome-grid .cs-outcome .material-symbols-outlined { color: var(--gold); }
.snn-measure-note { display: flex; align-items: flex-start; gap: .55rem; margin: 1.5rem 0 0; padding-top: 1rem; border-top: 1px solid rgba(246,241,231,.15); color: rgba(246,241,231,.63); font-size: .76rem; line-height: 1.65; }
.snn-measure-note .material-symbols-outlined { font-size: 17px; color: var(--lav-light); }
.snn-next { display: flex; align-items: center; justify-content: space-between; gap: 2rem; }
.snn-next p { max-width: 700px; color: #655866; line-height: 1.8; }
.cs-nav-row { border-color: rgba(31,53,80,.16); }
.cs-nav-link { color: #14212e; }
.cs-nav-link:hover { color: var(--plum-light); }
.snn-nav-projects { border-color: var(--lav); color: var(--plum); }
.snn-nav-projects:hover { color: #14212e; background: var(--blush); }

@media (max-width: 768px) {
  .snn-next { align-items: flex-start; flex-direction: column; gap: 1rem; }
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

// ─── Brand identity showcase ────────────────────────────────────────
.snn-brand-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.5rem; margin-top: 2.5rem; @media (max-width: 860px) { grid-template-columns: 1fr; } }
.snn-logo-tile { background: radial-gradient(circle at 70% 20%, #2c4562, #14212e 70%); border-radius: 22px; padding: clamp(2rem, 5vw, 4rem); display: flex; align-items: center; justify-content: center; min-height: 280px; img { width: min(100%, 520px); height: auto; filter: drop-shadow(0 14px 30px rgba(0,0,0,.4)); } }
.snn-palette { display: grid; gap: .8rem; align-content: start; }
.snn-swatch { display: flex; align-items: center; gap: 1rem; padding: .9rem 1rem; border-radius: 16px; background: #fff; border: 1px solid rgba(20,33,46,.1);
  i { width: 52px; height: 52px; border-radius: 12px; flex-shrink: 0; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
  strong { display: block; font-size: .95rem; color: #14212e; }
  span { font-size: .8rem; color: #5b6572; letter-spacing: .04em; } }
.snn-collateral { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; margin-top: 1.5rem; }
.snn-collateral figure { margin: 0; background: #fff; border-radius: 18px; padding: 1rem; border: 1px solid rgba(20,33,46,.1); box-shadow: 0 18px 40px -26px rgba(20,33,46,.4);
  img { width: 100%; height: auto; border-radius: 10px; display: block; }
  figcaption { margin-top: .75rem; font-size: .82rem; font-weight: 600; color: #14212e; } }
</style>
