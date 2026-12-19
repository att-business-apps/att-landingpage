<script setup>
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from "vue";
import { scrollToY, scrollToSection } from "@/composables/smoothAnchor";
import AuditWidget from "@/components/AuditWidget.vue";
import ClientsWall from "@/components/ClientsWall.vue";
import SiteCheck from "@/components/SiteCheck.vue";
import heroBackground from "@/assets/img/banner-bg.svg";
import founderPhoto from "@/assets/img/team/dinesh-founder.png";
import verdeScreen from "@/assets/img/project/c18/project-thum-vc.png";
import velourahScreen from "@/assets/img/project/c17/project-thum-vl.png";
import rakshaScreen from "@/assets/img/project/c12/project-thum-rr.png";
import solvedCubeLogo from "@/assets/img/project/c2/scit-logo.png";
import microrelicLogo from "@/assets/img/clients-logo/microrelic.svg";
import sprLogo from "@/assets/img/project/c6/spr-logo.svg";
import saveDeskLogo from "@/assets/img/project/c7/logo-sd.png";
import samsiddhiLogo from "@/assets/img/project/c9/sd-logo.png";
import rakshaLogo from "@/assets/img/project/c12/rr-logo-Horizontal.svg";
import alShamilLogo from "@/assets/img/project/c5/alshamil-logo-user.svg";
import alinSalonLogo from "@/assets/img/clients-logo/alinsalon.png";
import snnRealtyLogo from "@/assets/img/clients-logo/snnrealty.png";
import verdeLogo from "@/assets/img/clients-logo/theverdecozyco.png";
import velourahLogo from "@/assets/img/clients-logo/velourah.png";
import parvatLogo from "@/assets/img/clients-logo/parvat.png";
import steadyAssetLogo from "@/assets/img/clients-logo/steadyasset.png";
import visonVerseLogo from "@/assets/img/clients-logo/visonverse.png";
import uaeLinksLogo from "@/assets/img/clients-logo/uaelinks.png";
import pradvithLogo from "@/assets/img/clients-logo/pradvith.png";
import wurfelLogo from "@/assets/img/clients-logo/wurfel.png";

const page = ref(null);

const PageScene = defineAsyncComponent(() => import("@/components/PageScene.vue"));
const showScene = ref(false);
let sceneTimer;
const queueScene = () => { sceneTimer = window.setTimeout(() => { showScene.value = true; }, 600); };
onMounted(() => {
  if (window.innerWidth <= 720) return;
  if (document.readyState === "complete") queueScene();
  else window.addEventListener("load", queueScene, { once: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("load", queueScene);
  window.clearTimeout(sceneTimer);
});

const projects = [
  {
    name: "The Verde Cozy Co",
    type: "E-commerce · Home décor",
    summary: "A warm storefront that makes thoughtful home finds easier to discover.",
    image: verdeScreen,
    alt: "The Verde Cozy Co online store and home décor collection",
    href: "/project/the-verde-cozy-co",
    tone: "verde",
  },
  {
    name: "Velourah",
    type: "E-commerce · Luxury gifting",
    summary: "Curated collections and a clear ordering journey for considered gifting.",
    image: velourahScreen,
    alt: "Velourah luxury gifting website and curated product collection",
    href: "/project/velourah",
    tone: "velourah",
  },
  {
    name: "Raksha Realty",
    type: "Brand · Real estate",
    summary: "A confident digital presence designed to build trust before the first call.",
    image: rakshaScreen,
    alt: "Raksha Realty website for a modern real estate advisory",
    href: "/project/raksha-realty",
    tone: "raksha",
  },
];

const services = [
  { icon: "website", short: "Build", title: "Website design & development", copy: "A clear, fast website shaped around your customers, business goals, and next step.", outcome: "Build trust and earn more enquiries", href: "/website-design", label: "Explore website design" },
  { icon: "experience", short: "Improve", title: "UI/UX design", copy: "Useful journeys and thoughtful interfaces that make complex things easier to use.", outcome: "Make every step feel easier", href: "/ui-ux-design", label: "Explore UI/UX design" },
  { icon: "commerce", short: "Convert", title: "E-commerce & Shopify", copy: "A better storefront experience, from product discovery through checkout.", outcome: "Turn browsing into confident buying", href: "/ecommerce-development", label: "Explore e-commerce" },
  { icon: "growth", short: "Grow", title: "SEO & digital growth", copy: "Practical improvements that help the right people find you and take action.", outcome: "Reach people ready to take action", href: "/seo", label: "Explore SEO & growth" },
];

const clients = [
  { name: "The Verde Cozy Co", plate: "#2e2a27", zoom: 1.3, logo: verdeLogo, href: "/project/the-verde-cozy-co" },
  { name: "Velourah", plate: "#ebe3dc", logo: velourahLogo, href: "/project/velourah" },
  { name: "SteadyAsset", logo: steadyAssetLogo, href: "/project/steadyasset" },
  { name: "Al-Shamil", logo: alShamilLogo, href: "/project/al-shamil-computers" },
  { name: "UAE Links", plate: "#f7f7fe", logo: uaeLinksLogo, href: "/project/uae-links" },
  { name: "VisonVerse Technology", logo: visonVerseLogo, href: "/project/visonverse" },
  { name: "Alin Salon", plate: "#0d0d0d", logo: alinSalonLogo, href: "/project/alin-salon" },
  { name: "SNN Realty", plate: "#050505", logo: snnRealtyLogo, href: "/project/snn-realty" },
  { name: "Parvat", plate: "#fff3e6", logo: parvatLogo, href: "/project/parvat" },
  { name: "Raksha Realty", logo: rakshaLogo, href: "/project/raksha-realty" },
  { name: "SaveDesk", logo: saveDeskLogo, href: "/project/savedesk" },
  { name: "Microrelic Technologies", logo: microrelicLogo, href: "/project/microrelic" },
  { name: "SolvedCube IT Solutions", logo: solvedCubeLogo, href: "/project/solved-cube-it-solutions" },
  { name: "Samsiddhi Designs", logo: samsiddhiLogo, href: "/project/samsiddhi-designs" },
  { name: "SPR Real Estate", logo: sprLogo, href: "/projects" },
  { name: "Pradvith", logo: pradvithLogo, href: "/projects" },
  { name: "Wurfel", plate: "#050505", logo: wurfelLogo, href: "/projects" },
];
const steps = [
  { title: "Understand", copy: "I start with your business, customers, current challenges, and the outcome you need." },
  { title: "Plan", copy: "I map the content, structure, and priorities before moving into design." },
  { title: "Design & build", copy: "Your site is created, reviewed with you, and refined around real user needs." },
  { title: "Launch & improve", copy: "After launch, I can use feedback and data to keep making the experience better." },
];

const reviews = [
  {
    quote: "They were highly understanding of our needs, thoughtful in their design approach, and very practical in aligning their ideas with our vision.",
    author: "Ganesh Moorthy",
    role: "Founder, Raksha Realty",
    logo: new URL("../assets/img/project/c12/rr-logo-icon.svg", import.meta.url).href,
  },
  {
    quote: "They did an excellent job on our website. The site looks exactly how we envisioned it and performs better than we hoped.",
    author: "Suresh Babu",
    role: "Founder, SPR Real Estate",
    logo: new URL("../assets/img/project/c6/spr-logo.svg", import.meta.url).href,
  },
  {
    quote: "Amortree is a pleasure to work with. They're responsive, professional, and always willing to go the extra mile.",
    author: "Bharathkumar MS",
    role: "Manager, Samsiddhi Designs",
    logo: new URL("../assets/img/project/c9/icon-sd.svg", import.meta.url).href,
  },
];

const activeReview = ref(0);

// In-page links (#audit, #contact, #work) glide to their section instead of jumping.
// The audit card is centred in the free space under the header, then its URL field is focused.
function onAnchor(event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const id = link.getAttribute("href").slice(1);
  const el = id && document.getElementById(id);
  if (!el) return;
  event.preventDefault();
  if (id !== "audit") return void scrollToSection(id, { offset: 96 });
  const clearTop = 132; // room for the site header
  const rect = el.getBoundingClientRect();
  const free = window.innerHeight - clearTop - 24;
  const gap = rect.height < free ? (free - rect.height) / 2 : 0;
  scrollToY(rect.top + window.scrollY - clearTop - gap, {
    onDone: () => {
      el.querySelector("input")?.focus({ preventScroll: true });
      el.classList.remove("is-nudged");
      void el.offsetWidth; // restart the highlight if it is clicked twice
      el.classList.add("is-nudged");
      window.setTimeout(() => el.classList.remove("is-nudged"), 1400);
    },
  });
}

// Only one answer open at a time. The native `name` attribute does this in current browsers;
// this keeps older ones consistent too.
function onFaqToggle(event) {
  const opened = event.target;
  if (!opened.open) return;
  opened.parentElement.querySelectorAll("details[open]").forEach((d) => { if (d !== opened) d.open = false; });
}

const showMobileBar = ref(false);
let barObserver;
onMounted(() => {
  const targets = [page.value?.querySelector(".home-hero"), page.value?.querySelector("#contact")].filter(Boolean);
  const onScreen = new Map();
  barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => onScreen.set(entry.target, entry.isIntersecting));
    showMobileBar.value = ![...onScreen.values()].some(Boolean);
  });
  targets.forEach((target) => barObserver.observe(target));
});
onBeforeUnmount(() => barObserver?.disconnect());
const currentYear = new Date().getFullYear();

onMounted(() => document.documentElement.classList.add("am-home-scroll"));
onBeforeUnmount(() => document.documentElement.classList.remove("am-home-scroll"));

const faqs = [
  {
    question: "How much does a website project cost?",
    answer: "Projects on the site typically range from ₹50,000 to ₹5,00,000, depending on scope—from a focused landing page to a larger website with integrations. I’ll provide a clear estimate after understanding what you need.",
  },
  {
    question: "How long does a project take?",
    answer: "Many projects take around 2-10 weeks from planning to launch. The timeline depends on the scope, feedback, and content readiness, and we agree on milestones before work begins.",
  },
  {
    question: "Can you help beyond the website build?",
    answer: "Yes. Support can include strategy, UI/UX, development, SEO, e-commerce, analytics, and ongoing improvements. I’ll choose the parts that fit your goals.",
  },
  {
    question: "What kinds of businesses do you work with?",
    answer: "I work with founders and growing businesses, including real estate, professional services, SaaS and technology, healthcare, manufacturing, and e-commerce teams.",
  },
  {
    question: "What happens after I get in touch?",
    answer: "We’ll discuss your goals and current website, identify the most useful next step, and agree on scope and an estimate. There’s no pressure to proceed.",
  },
];
</script>

<template>
  <PageScene v-if="showScene" />
  <main ref="page" class="home-page" @click="onAnchor">
    <a class="home-skip-link" href="#work">Skip to our work</a>
    <section class="home-hero" :style="{ '--home-hero-art': `url(${heroBackground})` }" aria-labelledby="home-title">
      <div class="home-hero-grid" aria-hidden="true"></div>
      <div class="home-hero-aurora" aria-hidden="true"><span></span><span></span></div>
      <div class="home-container home-hero-layout">
        <div class="home-hero-copy">
          <a class="home-hero-badge" href="/about">
            <img :src="founderPhoto" alt="" width="36" height="36" />
            <span><b>Dinesh</b> · Independent digital consultant</span>
            <small>Bengaluru, India</small>
          </a>
          <h1 id="home-title">Websites that <em>earn trust</em> and turn visits into <span class="home-hero-underline">enquiries.<svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 9c34-7 70-8 106-5 36 3 72 2 108-2" /></svg></span></h1>
          <p class="home-hero-lede">I’m Dinesh. Through <strong>amortree</strong>, I design and build clear, fast websites for businesses that want the next step to be obvious to every visitor.</p>
          <div class="home-hero-actions">
            <a class="home-button home-button-primary" href="#audit">Get a free website audit <span aria-hidden="true">↓</span></a>
            <a class="home-button home-button-secondary" href="#contact">Talk about your project</a>
          </div>
          <dl class="home-hero-stats">
            <div><dt>Building websites since</dt><dd>2014</dd></div>
            <div><dt>Brands served</dt><dd>{{ clients.length }}+</dd></div>
            <div><dt>Typical project</dt><dd>2-10 weeks</dd></div>
          </dl>
        </div>

        <div class="home-hero-stage">
          <div class="home-hero-mock" aria-hidden="true">
            <div class="home-hero-mock-bar"><i></i><i></i><i></i></div>
            <img :src="velourahScreen" alt="" loading="eager" decoding="async" />
          </div>
          <aside id="audit" class="home-audit-panel" aria-label="Free website audit">
            <AuditWidget />
          </aside>
          <figure class="home-hero-quote">
            <img :src="reviews[0].logo" alt="" width="40" height="40" />
            <div>
              <blockquote>“Very practical in aligning their ideas with our vision.”</blockquote>
              <figcaption><b>{{ reviews[0].author }}</b> · {{ reviews[0].role }}</figcaption>
            </div>
          </figure>
        </div>
      </div>
      <a class="home-scroll-cue" href="#work"><span></span>Explore the work</a>
    </section>

    <section class="home-client-wall home-section" aria-labelledby="clients-title">
      <ClientsWall :clients="clients" />
    </section>

    <section id="work" class="home-section home-work" aria-labelledby="work-title">
      <div class="home-container">
        <div class="home-section-heading home-work-heading">
          <div><span class="home-eyebrow">Selected projects</span><h2 id="work-title">Work shaped around<br /><em>real business needs.</em></h2></div>
          <a class="home-text-link" href="/projects">See all projects <span aria-hidden="true">↗</span></a>
        </div>
        <div class="home-project-grid">
          <a v-for="project in projects" :key="project.name" class="home-project-card" :class="`home-project-${project.tone}`" :href="project.href">
            <div class="home-project-image"><img :src="project.image" :alt="project.alt" loading="lazy" decoding="async" /><span class="home-project-open" aria-hidden="true">↗</span></div>
            <div class="home-project-copy"><span>{{ project.type }}</span><h3>{{ project.name }}</h3><p>{{ project.summary }}</p><b>View project <span aria-hidden="true">↗</span></b></div>
          </a>
        </div>
      </div>
    </section>

    <SiteCheck />

    <section id="services" class="home-section home-services" aria-labelledby="services-title">
      <div class="home-container">
        <div class="home-section-heading">
          <div><span class="home-eyebrow">How I can help</span><h2 id="services-title">One thoughtful partner.<br /><em>Everything your next step needs.</em></h2></div>
          <p>Start with the challenge you have today. I’ll shape the right combination of strategy, design, technology, and growth support around it.</p>
        </div>
        <div class="home-service-grid">
          <article v-for="service in services" :key="service.title" class="home-service-card" :class="`home-service-${service.icon}`">
            <div class="home-service-top"><span class="home-service-symbol" aria-hidden="true"><i></i><i></i><i></i></span><span class="home-service-kicker">{{ service.short }}</span></div>
            <h3>{{ service.title }}</h3>
            <p>{{ service.copy }}</p>
            <div class="home-service-outcome"><span aria-hidden="true">↗</span><span>{{ service.outcome }}</span></div>
            <a :href="service.href">{{ service.label }} <span aria-hidden="true">↗</span></a>
          </article>
        </div>
        <div class="home-industry-row"><span>Experience across</span><b>SaaS & technology</b><b>Real estate</b><b>Healthcare</b><b>Professional services</b><b>Manufacturing</b><b>E-commerce</b></div>
        <div class="home-services-audit"><span><b>Not sure where to start?</b><small>Get a clear next step based on your website and goals.</small></span><a href="#audit">Start with a free audit <span aria-hidden="true">↗</span></a></div>
      </div>
    </section>


    <section class="home-section home-process" aria-labelledby="process-title">
      <div class="home-container">
        <div class="home-section-heading">
          <div><span class="home-eyebrow">A clear process</span><h2 id="process-title">From first conversation<br /><em>to a better experience.</em></h2></div>
          <p>You’ll know what I’m doing, why it matters, and what comes next at every stage.</p>
        </div>
        <div class="home-process-grid">
          <article v-for="step in steps" :key="step.title" class="home-process-step"><div class="home-step-line"></div><h3>{{ step.title }}</h3><p>{{ step.copy }}</p></article>
        </div>
        <a class="home-text-link" href="/contact">Tell me what you’re working on <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <section class="home-section home-reviews" aria-labelledby="reviews-title">
      <div class="home-container home-reviews-layout">
        <div class="home-reviews-heading"><span class="home-eyebrow">Client feedback</span><h2 id="reviews-title">Good work starts with<br /><em>good collaboration.</em></h2><p>A few words from people I’ve worked with.</p>
          <div class="home-review-controls"><button type="button" aria-label="Previous review" @click="activeReview = (activeReview + reviews.length - 1) % reviews.length">←</button><button type="button" aria-label="Next review" @click="activeReview = (activeReview + 1) % reviews.length">→</button></div>
        </div>
        <article class="home-review-card" aria-live="polite"><span class="home-quote-mark" aria-hidden="true">“</span><blockquote>{{ reviews[activeReview].quote }}</blockquote><div class="home-review-author"><img :src="reviews[activeReview].logo" :alt="''" width="48" height="48" loading="lazy" /><span><strong>{{ reviews[activeReview].author }}</strong><small>{{ reviews[activeReview].role }}</small></span></div></article>
      </div>
    </section>

    <section class="home-section home-faq" aria-labelledby="faq-title">
      <div class="home-container home-faq-layout">
        <div class="home-faq-heading"><span class="home-eyebrow">Common questions</span><h2 id="faq-title">A few useful<br /><em>things to know.</em></h2><p>Still deciding? Start with a quick audit or tell me what you have in mind.</p><a class="home-text-link" href="/contact">Ask Dinesh a question <span aria-hidden="true">↗</span></a></div>
        <div class="home-faq-list"><details v-for="(faq, index) in faqs" :key="faq.question" name="home-faq" :open="index === 0" @toggle="onFaqToggle"><summary>{{ faq.question }}<span aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span></summary><p>{{ faq.answer }}</p></details></div>
      </div>
    </section>

    <section id="contact" class="home-final-cta" aria-labelledby="contact-title">
      <div class="home-close-backdrop" aria-hidden="true"><img :src="verdeScreen" alt="" loading="lazy" /><span></span></div>
      <div class="home-container home-close-layout">
        <div class="home-close-copy">
          <span class="home-eyebrow">Personal attention · Direct with Dinesh</span>
          <h2 id="contact-title">Make your next<br /><em>move count.</em></h2>
          <p>Tell me what you’re building, what’s stuck, or where you want to go. I’ll help you find a practical next step.</p>
          <div class="home-close-actions"><a class="home-button home-button-primary" href="/contact">Start a conversation <span aria-hidden="true">↗</span></a><a class="home-button home-button-outline" href="https://wa.me/917975859061/?text=Hi%20Dinesh%2C%20I%27d%20like%20to%20talk%20about%20a%20project.">WhatsApp Dinesh</a></div>
          <div class="home-close-email"><span>Or write directly</span><a href="mailto:hi@amortree.com">hi@amortree.com</a></div>
        </div>
      </div>
    </section>
    <nav class="home-mobile-bar" :class="{ 'is-visible': showMobileBar }" aria-label="Quick actions">
      <a class="home-button home-button-primary" href="#audit">Free website audit</a>
      <a class="home-button home-button-outline" href="https://wa.me/917975859061/?text=Hi%20Dinesh%2C%20I%27d%20like%20to%20talk%20about%20a%20project.">WhatsApp</a>
    </nav>
    <footer class="home-footer"><div class="home-container home-footer-inner"><nav aria-label="Footer"><a href="/services">Services</a><a href="/projects">Projects</a><a href="/about">About</a><a href="/privacy">Privacy</a></nav><small>© {{ currentYear }} amortree</small></div></footer>
  </main>
</template>

<style>
@keyframes homeAuditNudge { 0% { box-shadow: 0 0 0 0 rgba(255,211,77,.55); } 100% { box-shadow: 0 0 0 22px rgba(255,211,77,0); } }
.home-page .home-audit-panel.is-nudged { animation: homeAuditNudge 1.2s ease-out; }
html.am-home-scroll { scroll-behavior: smooth; scroll-padding-top: 6rem; }
.home-page,.home-page *,.home-page *::before,.home-page *::after { box-sizing:border-box; }
.home-page { --home-ink:#090c10; --home-ink-soft:#11161d; --home-paper:#f5f6f7; --home-gold:#ffd34d; --home-text:#f5f7fa; --home-muted:#a8b2bf; width:100%; min-width:0; color:var(--home-text); background:var(--home-ink); font-family:inherit; overflow:hidden; }
.home-container,.home-scroll-cue { position:relative; z-index:2; }
.home-container { width:min(1200px,100%); min-width:0; margin-inline:auto; padding-inline:clamp(1.25rem,5vw,4.5rem); }
/* ───────────────────────── Hero ───────────────────────── */
.home-hero { position:relative; display:flex; align-items:center; min-height:100vh; min-height:100svh; padding:8rem 0 5.5rem; overflow:hidden; background-color:#080b0f; background-image:linear-gradient(90deg,rgba(7,10,14,.92) 0%,rgba(7,10,14,.74) 55%,rgba(7,10,14,.86) 100%),linear-gradient(0deg,#080b0f 0%,rgba(8,11,15,.1) 45%,rgba(8,11,15,.34) 100%),var(--home-hero-art); background-position:center,center,center 44%; background-size:cover; }
.home-hero-grid { position:absolute; inset:0; opacity:.14; background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px); background-size:74px 74px; mask-image:radial-gradient(ellipse 80% 70% at 28% 42%,#000,transparent 78%); -webkit-mask-image:radial-gradient(ellipse 80% 70% at 28% 42%,#000,transparent 78%); pointer-events:none; }
.home-hero-aurora span { position:absolute; border-radius:50%; filter:blur(90px); pointer-events:none; }
.home-hero-aurora span:first-child { top:-14%; right:2%; width:40rem; height:40rem; background:radial-gradient(circle,rgba(255,211,77,.2),transparent 66%); }
.home-hero-aurora span:last-child { bottom:-22%; left:-10%; width:36rem; height:36rem; background:radial-gradient(circle,rgba(74,112,168,.22),transparent 66%); }
.home-hero-layout { position:relative; display:grid; grid-template-columns:minmax(0,1.14fr) minmax(0,.86fr); align-items:center; gap:clamp(2.5rem,5vw,6rem); }
.home-hero-copy { min-width:0; max-width:48rem; }
.home-hero-badge { display:inline-flex; max-width:100%; align-items:center; gap:.7rem; margin-bottom:1.7rem; padding:.32rem 1rem .32rem .32rem; border:1px solid rgba(255,255,255,.14); border-radius:999px; background:rgba(255,255,255,.045); backdrop-filter:blur(8px); color:#c3ccd8; font-size:.82rem; text-decoration:none; transition:border-color .2s ease,background .2s ease; }
.home-hero-badge:hover { border-color:rgba(255,211,77,.5); background:rgba(255,211,77,.07); }
.home-hero-badge img { width:2.3rem; height:2.3rem; flex:none; border:1.5px solid var(--home-gold); border-radius:50%; object-fit:cover; object-position:center 18%; }
.home-hero-badge b { color:#fff; font-weight:700; }
.home-hero-badge small { padding-left:.75rem; border-left:1px solid rgba(255,255,255,.18); color:#8f9baa; font-size:.74rem; white-space:nowrap; }
.home-hero h1 { max-width:100%; margin:0; color:#f6f8fb; font-size:clamp(2.8rem,min(4.9vw,8.4vh),6rem); font-weight:650; letter-spacing:-.055em; line-height:1.01; text-wrap:balance; }
.home-hero h1 em { padding-right:.05em; white-space:nowrap; color:var(--home-gold); font-family:var(--font-instrument,"Instrument Serif",Georgia,serif); font-size:1.12em; font-style:italic; font-weight:400; letter-spacing:-.03em; }
.home-hero-underline { position:relative; display:inline-block; }
.home-hero-underline svg { position:absolute; left:-1%; bottom:-.2em; width:102%; height:.26em; overflow:visible; pointer-events:none; }
.home-hero-underline path { fill:none; stroke:var(--home-gold); stroke-width:4; stroke-linecap:round; vector-effect:non-scaling-stroke; stroke-dasharray:1; }
.home-hero-lede { max-width:36rem; margin:1.6rem 0 0; color:#b9c3d0; font-size:clamp(1.02rem,1.2vw,1.2rem); line-height:1.7; }
.home-hero-lede strong { color:#fff; font-weight:650; }
.home-hero-actions { display:flex; flex-wrap:wrap; gap:.75rem; margin-top:2rem; }
.home-hero-actions .home-button { min-height:3.4rem; padding-inline:1.6rem; font-size:.92rem; }
.home-hero-actions .home-button-primary span { display:inline-block; transition:transform .2s ease; }
.home-hero-actions .home-button-primary:hover span { transform:translateY(3px); }
.home-hero-stats { display:flex; flex-wrap:wrap; gap:1.25rem 2.75rem; margin:2.5rem 0 0; padding-top:1.5rem; border-top:1px solid rgba(255,255,255,.1); }
.home-hero-stats div { display:flex; flex-direction:column-reverse; gap:.2rem; }
.home-hero-stats dt { color:#8f9baa; font-size:.78rem; }
.home-hero-stats dd { margin:0; color:#f4f6f9; font-size:1.45rem; font-weight:650; letter-spacing:-.035em; }
.home-hero-stage { position:relative; display:flex; flex-direction:column; gap:1rem; justify-self:end; width:100%; max-width:clamp(440px,33vw,620px); padding-top:1.5rem; }
.home-hero-mock { position:absolute; top:-1rem; right:-2.5rem; width:86%; overflow:hidden; border:1px solid rgba(255,255,255,.16); border-radius:1rem; background:#0f141a; box-shadow:0 34px 80px rgba(0,0,0,.5); opacity:.5; transform:rotate(4.5deg); pointer-events:none; }
.home-hero-mock-bar { display:flex; align-items:center; gap:.35rem; height:1.7rem; padding:0 .8rem; border-bottom:1px solid rgba(255,255,255,.1); background:#151b22; }
.home-hero-mock-bar i { width:.5rem; height:.5rem; border-radius:50%; background:rgba(255,255,255,.22); }
.home-hero-mock img { display:block; width:100%; aspect-ratio:1.5; object-fit:cover; object-position:top center; }
.home-audit-panel { position:relative; width:100%; padding:1px; border-radius:25px; background:linear-gradient(150deg,rgba(255,211,77,.8),rgba(255,211,77,.1) 36%,rgba(255,255,255,.1) 64%,rgba(255,211,77,.5)); box-shadow:0 40px 100px rgba(0,0,0,.5),0 0 90px rgba(255,211,77,.09); }
.home-page .home-audit-panel .aw-card { max-width:none; padding:1.6rem 1.5rem; border:0; border-radius:24px; background:rgba(13,17,22,.78); backdrop-filter:blur(14px); }
.home-hero-quote { position:relative; display:flex; align-items:center; gap:.9rem; max-width:25rem; margin:0 0 0 -1.5rem; padding:.85rem 1.1rem .85rem .85rem; border:1px solid rgba(255,255,255,.13); border-radius:1rem; background:rgba(10,13,18,.9); box-shadow:0 18px 50px rgba(0,0,0,.4); backdrop-filter:blur(12px); }
.home-hero-quote img { width:2.5rem; height:2.5rem; flex:none; padding:.3rem; border-radius:50%; background:#fff; object-fit:contain; }
.home-hero-quote blockquote { margin:0; color:#eef1f6; font-size:.86rem; font-weight:550; line-height:1.45; }
.home-hero-quote figcaption { margin-top:.3rem; color:#8f9baa; font-size:.72rem; }
.home-hero-quote figcaption b { color:#c9d1db; font-weight:650; }
@keyframes homeRise { from { opacity:0; transform:translateY(20px); } }
@keyframes homeDraw { from { stroke-dashoffset:1; } to { stroke-dashoffset:0; } }
@keyframes homeDrift { to { transform:translate3d(-3rem,2rem,0) scale(1.08); } }
@media(prefers-reduced-motion:no-preference) {
  .home-hero-copy > *,.home-hero-stage > * { animation:homeRise .85s cubic-bezier(.2,.7,.2,1) backwards; }
  .home-hero-copy > :nth-child(2) { animation-delay:.07s; }
  .home-hero-copy > :nth-child(3) { animation-delay:.14s; }
  .home-hero-copy > :nth-child(4) { animation-delay:.21s; }
  .home-hero-copy > :nth-child(5) { animation-delay:.28s; }
  .home-hero-stage > :nth-child(2) { animation-delay:.18s; }
  .home-hero-stage > :nth-child(3) { animation-delay:.34s; }
  .home-hero-underline path { animation:homeDraw 1.1s cubic-bezier(.5,0,.2,1) .85s backwards; }
  .home-hero-aurora span:first-child { animation:homeDrift 18s ease-in-out infinite alternate; }
  .home-hero-aurora span:last-child { animation:homeDrift 22s ease-in-out infinite alternate-reverse; }
}
@media(max-width:1180px) {
  .home-hero-mock { display:none; }
  .home-hero-quote { margin-left:0; }
}
@media(max-width:920px) {
  .home-hero { min-height:0; padding:7rem 0 3.5rem; }
  .home-hero-layout { grid-template-columns:minmax(0,1fr); gap:2.75rem; }
  .home-hero-copy { max-width:40rem; }
  .home-hero-stage { justify-self:stretch; max-width:34rem; padding-top:0; }
  .home-scroll-cue { display:none; }
}
@media(max-width:720px) {
  .home-hero { padding:6.4rem 0 3rem; }
  .home-hero-badge { margin-bottom:1.3rem; font-size:.78rem; }
  .home-hero-badge small { display:none; }
  .home-hero h1 { font-size:clamp(2.55rem,11.4vw,3.7rem); }
  .home-hero-lede { margin-top:1.1rem; font-size:.98rem; line-height:1.65; }
  .home-hero-actions { flex-direction:column; align-items:stretch; margin-top:1.5rem; }
  .home-hero-actions .home-button { width:100%; }
  .home-hero-stats { gap:1rem 1.75rem; margin-top:1.75rem; padding-top:1.15rem; }
  .home-hero-stats dd { font-size:1.2rem; }
  .home-hero-stats dt { font-size:.72rem; }
  .home-hero-stage { max-width:none; }
  .home-page .home-audit-panel .aw-card { padding:1.25rem 1.05rem; }
  .home-hero-quote { max-width:none; }
}
.home-eyebrow { display:inline-flex; align-items:center; gap:.6rem; color:#e8c756; font-size:.68rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
.home-button { display:inline-flex; min-height:3.2rem; align-items:center; justify-content:center; gap:.75rem; padding:.85rem 1.15rem; border:1px solid transparent; border-radius:999px; font-size:.83rem; font-weight:800; text-align:center; text-decoration:none; transition:transform .2s ease,background .2s ease,border-color .2s ease; }
.home-button:hover { transform:translateY(-2px); }
.home-button-primary { color:#111318; background:var(--home-gold); box-shadow:0 12px 32px rgba(255,211,77,.13); }
.home-button-primary:hover { color:#111318; background:#ffe071; }
.home-button-secondary,.home-button-outline { color:#eef1f6; border-color:rgba(255,255,255,.24); background:rgba(255,255,255,.025); }
.home-button-secondary:hover,.home-button-outline:hover { color:#fff; border-color:rgba(255,211,77,.7); }
.home-page .aw-card { width:100%; max-width:none; padding:1.4rem 1.2rem; border-color:rgba(255,211,77,.22); background:#14181e; box-shadow:none; }
.home-page .aw-title { font-size:1.2rem; }
.home-page .aw-sub { font-size:.82rem; line-height:1.55; }
.home-page .aw-trust-row { gap:.55rem; font-size:.68rem; }
.home-page .aw-slide-switch { margin-top:.75rem; }
.home-page .aw-card .material-symbols-outlined { font-family:Arial,sans-serif!important; font-size:0!important; font-style:normal; }
.home-page .aw-card .aw-badge .material-symbols-outlined::before { content:"✦"; font-size:1rem; }
.home-page .aw-card .aw-input-icon::before { content:"↗"; font-size:1rem; }
.home-page .aw-card .aw-btn .material-symbols-outlined::before,.home-page .aw-card .aw-slide-cta .material-symbols-outlined::before { content:"→"; font-size:1.1rem; }
.home-page .aw-card .aw-error .material-symbols-outlined::before { content:"!"; font-size:.9rem; font-weight:800; }
.home-page .aw-card .aw-cta-ghost .material-symbols-outlined::before { content:"←"; font-size:1rem; }
.home-page .aw-card .aw-trust-row .material-symbols-outlined,.home-page .aw-card .aw-new-site-list .material-symbols-outlined { display:none; }
.home-scroll-cue { position:absolute; right:max(calc((100vw - 1110px)/2),1.25rem); bottom:1.5rem; display:flex; align-items:center; gap:.65rem; color:#8793a2; font-size:.66rem; letter-spacing:.08em; text-decoration:none; text-transform:uppercase; }
.home-scroll-cue span { width:1.35rem; height:1.35rem; border:1px solid rgba(255,255,255,.25); border-radius:50%; background:linear-gradient(var(--home-gold),var(--home-gold)) center 42%/1px 5px no-repeat; }
.home-client-wall { position:relative; overflow:hidden; border-top:1px solid rgba(255,255,255,.08); border-bottom:1px solid rgba(255,255,255,.08); background:linear-gradient(135deg,#0b0f14,#080b0f 54%,#10151c); }
.home-client-wall.home-section { padding:0; }
.home-section { padding-block:clamp(4.5rem,8vw,7.5rem); }
.home-section-heading { display:flex; align-items:end; justify-content:space-between; gap:2rem; margin-bottom:2.4rem; }
.home-section-heading h2,.home-reviews-heading h2,.home-faq-heading h2 { margin:.8rem 0 0; color:#f2f4f7; font-size:clamp(2.25rem,4.6vw,4.15rem); font-weight:650; letter-spacing:-.06em; line-height:1.03; }
.home-section-heading h2 em,.home-reviews-heading h2 em,.home-faq-heading h2 em { color:var(--home-gold); font-style:normal; }
.home-section-heading > p { max-width:390px; margin:0 0 .35rem; color:#99a5b3; font-size:.92rem; line-height:1.7; }
.home-services { background:#0b0f14; }
.home-service-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.85rem; }
.home-service-card { position:relative; isolation:isolate; display:flex; min-height:330px; flex-direction:column; overflow:hidden; padding:1.25rem; border:1px solid rgba(255,255,255,.11); border-radius:1.05rem; background:linear-gradient(145deg,#151a20,#0e1217); transition:transform .28s cubic-bezier(.2,.7,.2,1),border-color .24s ease,box-shadow .24s ease; }
.home-service-card::before { position:absolute; z-index:-1; top:-6rem; right:-5rem; width:13rem; height:13rem; border-radius:50%; background:radial-gradient(circle,rgba(255,211,77,.14),transparent 68%); content:""; opacity:0; transition:opacity .3s ease,transform .4s ease; transform:scale(.78); }
.home-service-card::after { position:absolute; top:0; right:1.25rem; left:1.25rem; height:2px; border-radius:0 0 2px 2px; background:linear-gradient(90deg,transparent,var(--home-gold),transparent); content:""; opacity:0; transition:opacity .24s ease; }
.home-service-card:hover,.home-service-card:focus-within { transform:translateY(-5px); border-color:rgba(255,211,77,.42); box-shadow:0 18px 46px rgba(0,0,0,.24),0 0 32px rgba(255,211,77,.045); }
.home-service-card:hover::before,.home-service-card:focus-within::before { opacity:1; transform:scale(1); }
.home-service-card:hover::after,.home-service-card:focus-within::after { opacity:1; }
.home-service-top { display:flex; min-height:3.1rem; align-items:center; justify-content:space-between; gap:.6rem; color:var(--home-gold); }
.home-service-symbol { position:relative; display:block; width:2.75rem; height:2.75rem; flex:none; border:1px solid rgba(255,211,77,.3); border-radius:.85rem; background:linear-gradient(145deg,rgba(255,211,77,.12),rgba(255,255,255,.025)); transition:transform .3s ease,border-color .25s ease,background .25s ease; }
.home-service-card:hover .home-service-symbol,.home-service-card:focus-within .home-service-symbol { transform:translateY(-2px) rotate(-4deg); border-color:rgba(255,211,77,.75); background:linear-gradient(145deg,rgba(255,211,77,.22),rgba(255,255,255,.04)); }
.home-service-symbol::before,.home-service-symbol::after,.home-service-symbol i { position:absolute; display:block; content:""; }
.home-service-kicker { color:#778493; font-size:.62rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
.home-service-website .home-service-symbol::before { inset:.62rem .48rem; border:1px solid rgba(255,218,105,.9); border-radius:.2rem; }
.home-service-website .home-service-symbol::after { top:.9rem; right:.54rem; left:.54rem; height:1px; background:rgba(255,218,105,.75); }
.home-service-website .home-service-symbol i:first-child { top:1.15rem; left:.6rem; width:.55rem; height:.55rem; border-radius:.12rem; background:rgba(255,211,77,.66); }
.home-service-website .home-service-symbol i:nth-child(2) { top:1.15rem; left:1.28rem; width:.5rem; height:.55rem; border-radius:.12rem; background:rgba(255,255,255,.22); }
.home-service-website .home-service-symbol i:nth-child(3) { display:none; }
.home-service-experience .home-service-symbol::before { inset:.53rem; border:1px solid rgba(255,218,105,.8); border-radius:50%; }
.home-service-experience .home-service-symbol::after { top:.85rem; left:.85rem; width:.85rem; height:.85rem; border:1px solid var(--home-gold); border-radius:50%; }
.home-service-experience .home-service-symbol i:first-child { top:.48rem; left:1.22rem; width:1px; height:1.7rem; background:rgba(255,218,105,.7); }
.home-service-experience .home-service-symbol i:nth-child(2) { top:1.32rem; left:.48rem; width:1.7rem; height:1px; background:rgba(255,218,105,.7); }
.home-service-experience .home-service-symbol i:nth-child(3) { display:none; }
.home-service-commerce .home-service-symbol::before { top:.92rem; right:.53rem; bottom:.48rem; left:.53rem; border:1px solid rgba(255,218,105,.9); border-radius:.2rem .2rem .45rem .45rem; }
.home-service-commerce .home-service-symbol::after { top:.52rem; left:1rem; width:.72rem; height:.72rem; border:1px solid var(--home-gold); border-bottom:0; border-radius:.55rem .55rem 0 0; }
.home-service-commerce .home-service-symbol i { display:none; }
.home-service-growth .home-service-symbol i { bottom:.55rem; width:.32rem; border-radius:.12rem .12rem 0 0; background:linear-gradient(#ffe27a,#d8a900); }
.home-service-growth .home-service-symbol i:first-child { left:.55rem; height:.62rem; }
.home-service-growth .home-service-symbol i:nth-child(2) { left:1.1rem; height:1.05rem; }
.home-service-growth .home-service-symbol i:nth-child(3) { left:1.65rem; height:1.5rem; }
.home-service-card h3 { margin:1.3rem 0 .55rem; color:#f3f5f8; font-size:1rem; letter-spacing:-.025em; }
.home-service-card p { margin:0; color:#aab4c0; font-size:.78rem; line-height:1.65; }
.home-service-outcome { display:flex; align-items:flex-start; gap:.45rem; margin-top:1rem; padding-top:.75rem; border-top:1px solid rgba(255,255,255,.08); color:#c9d1db; font-size:.68rem; line-height:1.45; }
.home-service-outcome > span:first-child { color:var(--home-gold); font-weight:800; }
.home-service-card a,.home-text-link { display:inline-flex; align-items:center; gap:.5rem; color:var(--home-gold); font-size:.73rem; font-weight:800; text-decoration:none; }
.home-service-card a { margin-top:auto; padding-top:1.15rem; }
.home-service-card a span { display:inline-block; transition:transform .2s ease; }
.home-service-card:hover a span,.home-service-card:focus-within a span { transform:translate(3px,-2px); }
.home-industry-row { display:flex; align-items:center; flex-wrap:wrap; gap:.55rem; margin-top:1.6rem; }
.home-industry-row > span { margin-right:.3rem; color:#788493; font-size:.68rem; }
.home-industry-row b { padding:.45rem .68rem; border-radius:999px; background:rgba(255,255,255,.055); color:#aab4c0; font-size:.65rem; font-weight:600; }
.home-services-audit { display:flex; align-items:center; justify-content:space-between; gap:1.2rem; margin-top:1.5rem; padding:1rem 1.1rem; border:1px solid rgba(255,211,77,.19); border-radius:.9rem; background:linear-gradient(100deg,rgba(255,211,77,.065),rgba(255,255,255,.018)); }
.home-services-audit > span { display:flex; flex-direction:column; gap:.22rem; }
.home-services-audit b { color:#ecf0f4; font-size:.78rem; }
.home-services-audit small { color:#93a0af; font-size:.7rem; }
.home-services-audit a { display:inline-flex; flex:none; align-items:center; gap:.55rem; color:var(--home-gold); font-size:.75rem; font-weight:800; text-decoration:none; }
.home-services-audit a span { transition:transform .2s ease; }
.home-services-audit a:hover span { transform:translate(3px,-2px); }
.home-work { background:#11161c; }
.home-work-heading { align-items:end; }
.home-work-heading .home-text-link { margin-bottom:.45rem; }
.home-project-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; }
.home-project-card { display:flex; min-width:0; flex-direction:column; overflow:hidden; border:1px solid rgba(255,255,255,.11); border-radius:1rem; background:#0c1015; color:inherit; text-decoration:none; transition:transform .24s ease,border-color .24s ease,box-shadow .24s ease; }
.home-project-card:hover { transform:translateY(-4px); border-color:rgba(255,211,77,.5); box-shadow:0 18px 45px rgba(0,0,0,.24); }
.home-project-image { position:relative; aspect-ratio:1.42; overflow:hidden; background:#e9e5dd; }
.home-project-image::after { position:absolute; inset:45% 0 0; background:linear-gradient(transparent,rgba(5,8,12,.2)); content:""; pointer-events:none; }
.home-project-image img { width:100%; height:100%; object-fit:cover; object-position:top center; transition:transform .5s cubic-bezier(.2,.7,.2,1); }
.home-project-card:hover img { transform:scale(1.035); }
.home-project-open { position:absolute; z-index:1; top:.75rem; right:.75rem; display:grid; width:2.1rem; height:2.1rem; place-items:center; border:1px solid rgba(255,255,255,.4); border-radius:50%; background:rgba(10,13,17,.7); color:#fff; }
.home-project-copy { padding:1.05rem 1.1rem 1.1rem; }
.home-project-copy > span { color:var(--home-gold); font-size:.62rem; font-weight:800; letter-spacing:.09em; text-transform:uppercase; }
.home-project-copy h3 { margin:.5rem 0 .4rem; color:#f4f6f8; font-size:1.12rem; letter-spacing:-.03em; }
.home-project-copy p { min-height:2.7em; margin:0; color:#9ca8b6; font-size:.77rem; line-height:1.6; }
.home-project-copy b { display:inline-flex; align-items:center; gap:.45rem; margin-top:1rem; color:#e5eaf0; font-size:.7rem; }
.home-process { background:#f1f3f4; color:#1b2027; }
.home-process .home-section-heading h2 { color:#1b2027; }
.home-process .home-section-heading h2 em { color:#936f00; }
.home-process .home-eyebrow { color:#8b6b00; }
.home-process .home-section-heading > p { color:#58616d; }
.home-process-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1rem; margin:2.8rem 0 1.8rem; }
.home-process-step { padding:0 1rem 0 0; }
.home-step-line { height:1px; margin:1rem 0 1.25rem; background:linear-gradient(90deg,#c8a735,#cbd0d3); }
.home-process-step h3 { margin:0 0 .5rem; color:#1b2027; font-size:1rem; }
.home-process-step p { max-width:250px; margin:0; color:#59626d; font-size:.78rem; line-height:1.7; }
.home-process > .home-container > .home-text-link { color:#795e00; }
.home-reviews { background:#0c1015; }
.home-reviews-layout { display:grid; grid-template-columns:.8fr 1.2fr; align-items:center; gap:clamp(2rem,8vw,8rem); }
.home-reviews-heading h2 { font-size:clamp(2.3rem,4.3vw,3.7rem); }
.home-reviews-heading > p,.home-faq-heading > p { max-width:330px; margin:1rem 0 0; color:#9aa6b4; font-size:.88rem; line-height:1.7; }
.home-review-controls { display:flex; align-items:center; gap:.65rem; margin-top:1.7rem; color:#8894a2; font-size:.67rem; }
.home-review-controls button { display:grid; width:2.5rem; height:2.5rem; place-items:center; border:1px solid rgba(255,255,255,.18); border-radius:50%; background:transparent; color:#f4f6f8; font-size:1rem; cursor:pointer; transition:border-color .18s ease,color .18s ease; }
.home-review-controls button:hover { border-color:var(--home-gold); color:var(--home-gold); }
.home-review-card { position:relative; min-height:280px; padding:2.2rem; border:1px solid rgba(255,255,255,.12); border-radius:1.2rem; background:linear-gradient(140deg,rgba(255,255,255,.065),rgba(255,255,255,.018)); }
.home-quote-mark { position:absolute; top:.5rem; right:1.5rem; color:rgba(255,211,77,.28); font-family:Georgia,serif; font-size:6rem; line-height:1; }
.home-review-card blockquote { position:relative; max-width:610px; margin:1rem 0 2rem; color:#edf0f4; font-size:clamp(1.1rem,2.2vw,1.6rem); font-weight:500; letter-spacing:-.025em; line-height:1.55; }
.home-review-author { display:flex; align-items:center; gap:.75rem; }
.home-review-author img { width:2.7rem; height:2.7rem; padding:.25rem; border:1px solid rgba(255,255,255,.15); border-radius:50%; background:#fff; object-fit:contain; }
.home-review-author span { display:flex; flex-direction:column; gap:.2rem; }
.home-review-author strong { color:#f4f6f8; font-size:.8rem; }
.home-review-author small { color:#8e99a8; font-size:.7rem; }
.home-faq { background:#11161c; }
.home-faq-layout { display:grid; grid-template-columns:.75fr 1.25fr; gap:clamp(2.5rem,8vw,8rem); }
.home-faq-heading h2 { font-size:clamp(2.25rem,4vw,3.5rem); }
.home-faq-heading .home-text-link { margin-top:1.3rem; }
.home-faq-list details { border-bottom:1px solid rgba(255,255,255,.13); }
.home-faq-list details:first-child { border-top:1px solid rgba(255,255,255,.13); }
.home-faq-list summary { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:1.2rem 0; color:#edf0f4; font-size:.93rem; font-weight:650; list-style:none; cursor:pointer; }
.home-faq-list summary::-webkit-details-marker { display:none; }
.home-faq-list summary span { display:grid; place-items:center; flex:none; color:var(--home-gold); font-size:1.15rem; transition:transform .25s ease; }
.home-faq-list details[open] summary span { transform:rotate(45deg); }
.home-faq-list details p { max-width:670px; margin:-.25rem 2.2rem 1.25rem 0; color:#a5afbb; font-size:.82rem; line-height:1.75; }
.home-final-cta { position:relative; isolation:isolate; overflow:hidden; padding-block:clamp(4.5rem,8vw,7rem); background:radial-gradient(ellipse at 12% 80%,rgba(46,69,96,.2),transparent 42%),#080b0f; }
.home-close-backdrop { position:absolute; z-index:-1; inset:0 0 0 42%; overflow:hidden; opacity:.2; pointer-events:none; }
.home-close-backdrop img { width:100%; height:100%; object-fit:cover; object-position:top center; filter:grayscale(.25) saturate(.7); }
.home-close-backdrop span { position:absolute; inset:0; background:linear-gradient(90deg,#080b0f 0%,rgba(8,11,15,.74) 38%,rgba(8,11,15,.55)),linear-gradient(0deg,#080b0f 0%,transparent 40%,rgba(8,11,15,.35)); }
.home-close-layout { display:grid; grid-template-columns:minmax(0,.9fr) minmax(400px,1fr); align-items:center; gap:clamp(3rem,8vw,8rem); min-height:570px; }
.home-close-copy,.home-close-work { min-width:0; }
.home-close-copy { max-width:540px; }
.home-close-copy h2 { margin:.9rem 0 0; color:#f3f5f8; font-size:clamp(3.5rem,6vw,6.2rem); font-weight:650; letter-spacing:-.075em; line-height:.95; }
.home-close-copy h2 em { color:var(--home-gold); font-style:normal; }
.home-close-copy > p { max-width:480px; margin:1.25rem 0 0; color:#a4afbc; font-size:.97rem; line-height:1.75; }
.home-close-actions { display:flex; flex-wrap:wrap; gap:.65rem; margin-top:1.6rem; }
.home-close-actions .home-button { min-height:3rem; }
.home-close-email { display:flex; flex-direction:column; gap:.35rem; margin-top:1.65rem; }
.home-close-email span { color:#8290a0; font-size:.65rem; letter-spacing:.12em; text-transform:uppercase; }
.home-close-email a { color:#e5e9ef; font-size:.88rem; font-weight:750; text-decoration:none; }
.home-close-work { display:flex; flex-direction:column; gap:.65rem; }
.home-close-work-heading { margin-bottom:.25rem; }
.home-close-work-heading p { max-width:440px; margin:.65rem 0 .4rem; color:#a5afbc; font-size:.82rem; line-height:1.6; }
.home-close-project { display:grid; grid-template-columns:112px minmax(0,1fr) 2rem; align-items:center; gap:1rem; min-width:0; padding:.65rem; border:1px solid rgba(255,255,255,.13); border-radius:1rem; background:rgba(12,16,21,.94); color:inherit; text-decoration:none; transition:transform .22s ease,border-color .22s ease,background .22s ease; }
.home-close-project:hover { transform:translateX(4px); border-color:rgba(255,211,77,.5); background:#11161d; }
.home-close-project-image { display:block; height:68px; overflow:hidden; border-radius:.55rem; background:#20252b; }
.home-close-project-image img { width:100%; height:100%; object-fit:cover; object-position:top center; transition:transform .35s ease; }
.home-close-project:hover img { transform:scale(1.05); }
.home-close-project-copy { display:flex; min-width:0; flex-direction:column; gap:.35rem; }
.home-close-project-copy small { overflow:hidden; color:var(--home-gold); font-size:.63rem; font-weight:750; letter-spacing:.035em; text-overflow:ellipsis; white-space:nowrap; }
.home-close-project-copy strong { color:#f1f3f6; font-size:.96rem; }
.home-close-project-arrow { display:grid; width:1.85rem; height:1.85rem; place-items:center; border:1px solid rgba(255,255,255,.14); border-radius:50%; color:#d5dce5; }
.home-close-work > .home-text-link { align-self:flex-start; margin-top:.5rem; }
.home-page a:focus-visible,.home-page button:focus-visible,.home-faq-list summary:focus-visible { outline:2px solid var(--home-gold); outline-offset:4px; }
.home-skip-link { position:absolute; z-index:50; top:-5rem; left:1rem; padding:.75rem 1rem; border-radius:.5rem; background:var(--home-gold); color:#12151a; font-weight:750; }
.home-skip-link:focus { top:1rem; }
.home-footer { border-top:1px solid rgba(255,255,255,.1); background:#080b0f; }
.home-footer-inner { display:flex; min-height:76px; align-items:center; justify-content:space-between; gap:1rem; }
.home-footer-brand { color:#f3f5f8; font-size:1rem; font-weight:800; letter-spacing:-.03em; text-decoration:none; }
.home-footer-inner > span,.home-footer-inner small { color:#7f8b99; font-size:.64rem; }
.home-footer nav { display:flex; flex-wrap:wrap; gap:1rem; }
.home-footer nav a { color:#b7c0cb; font-size:.67rem; text-decoration:none; }
.home-footer nav a:hover { color:var(--home-gold); }
@media(max-width:1000px) {
  .home-service-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .home-project-grid { gap:.75rem; }
  .home-project-copy { padding-inline:.85rem; }
  .home-contact-bottom { display:none; }
}
@media(max-width:900px) {
  .home-close-layout { grid-template-columns:minmax(0,1fr); gap:2.5rem; min-height:0; }
  .home-close-copy { max-width:640px; }
}
@media(max-width:720px) {
  .home-container { padding-inline:1.15rem; }
  .home-page .aw-card { padding:1.05rem .9rem; border-radius:1rem; }
  .home-page .aw-title { font-size:1.06rem; }
  .home-page .aw-sub { font-size:.76rem; }
  .home-page .aw-trust-row { display:none; }
  .home-scroll-cue { display:none; }
  .home-section { padding-block:4rem; }
  .home-section-heading { align-items:flex-start; flex-direction:column; gap:.8rem; margin-bottom:1.6rem; }
  .home-section-heading h2,.home-reviews-heading h2,.home-faq-heading h2 { margin-top:.6rem; font-size:clamp(2rem,8vw,2.9rem); }
  .home-section-heading > p { font-size:.84rem; }
  .home-service-grid { grid-template-columns:1fr; gap:.65rem; }
  .home-service-card { min-height:0; padding:1rem; }
  .home-service-card h3 { margin-top:1rem; }
  .home-service-card a { padding-top:.9rem; }
  .home-services-audit { align-items:flex-start; flex-direction:column; gap:.7rem; padding:.9rem; }
  .home-industry-row { gap:.4rem; }
  .home-industry-row > span { flex-basis:100%; }
  .home-industry-row b { font-size:.6rem; }
  .home-work-heading { align-items:flex-start; flex-direction:column; }
  .home-work-heading .home-text-link { margin:0; }
  .home-project-grid { grid-template-columns:1fr; gap:.85rem; }
  .home-project-image { aspect-ratio:1.6; }
  .home-project-copy { padding:1rem; }
  .home-project-copy p { min-height:0; }
  .home-process-grid { grid-template-columns:1fr; gap:1.3rem; margin:1.8rem 0; }
  .home-process-step { display:block; }
  .home-step-line { margin:.5rem 0 .7rem; }
  .home-process-step h3 { margin-bottom:.35rem; }
  .home-process-step p { max-width:none; }
  .home-reviews-layout,.home-faq-layout { grid-template-columns:1fr; gap:1.8rem; }
  .home-review-card { min-height:0; padding:1.35rem; }
  .home-review-card blockquote { margin:1.1rem 0 1.5rem; font-size:1.1rem; }
  .home-quote-mark { right:1rem; font-size:4.5rem; }
  .home-faq-list summary { padding:1rem 0; font-size:.85rem; }
  .home-faq-list details p { font-size:.78rem; }
  .home-close-layout { grid-template-columns:minmax(0,1fr); gap:2.5rem; min-height:0; }
  .home-close-copy h2 { max-width:100%; font-size:clamp(2.55rem,10.5vw,3.3rem); }
  .home-close-copy > p { font-size:.86rem; }
  .home-close-actions { align-items:stretch; flex-direction:column; }
  .home-close-actions .home-button { width:100%; }
  .home-close-email { align-items:flex-start; }
  .home-close-work { gap:.55rem; }
  .home-close-project { grid-template-columns:86px minmax(0,1fr) 1.85rem; gap:.7rem; padding:.55rem; }
  .home-close-project-image { height:60px; }
  .home-close-project-copy strong { font-size:.87rem; }
  .home-close-project-copy small { font-size:.57rem; }
  .home-close-backdrop { inset:0; opacity:.12; }
  .home-page ~ .chat-widget-launcher { display:none; }
  .home-footer-inner { align-items:flex-start; flex-wrap:wrap; padding-block:1rem; }
  .home-footer-inner > span { flex-basis:calc(100% - 7rem); text-align:right; }
  .home-footer nav { order:3; width:100%; gap:.9rem; }
}
@media(max-width:360px) {
}
@media(max-width:720px) {
}
@media(prefers-reduced-motion:reduce) {
  html.am-home-scroll { scroll-behavior:auto; }
  .home-page *, .home-page *::before, .home-page *::after { scroll-behavior:auto!important; animation-duration:.01ms!important; transition-duration:.01ms!important; }
}
/* UX pass: readable small text, calmer closing block, mobile action bar */
.home-page .home-eyebrow { font-size:.75rem; }
.home-page .home-section-heading > p { font-size:1rem; line-height:1.7; }
.home-page .home-close-layout { grid-template-columns:minmax(0,1fr); justify-items:center; min-height:0; text-align:center; }
.home-page .home-close-copy { max-width:720px; }
.home-page .home-close-copy > p { margin-inline:auto; }
.home-page .home-close-actions,.home-page .home-close-email { justify-content:center; }
.home-page a:focus-visible,.home-page button:focus-visible,.home-page summary:focus-visible { outline:2px solid var(--home-gold); outline-offset:3px; }
.home-mobile-bar { display:none; }
@media(max-width:720px) {
  .home-mobile-bar { position:fixed; z-index:30; inset:auto 0 0; display:grid; grid-template-columns:1.4fr 1fr; gap:.6rem; padding:.7rem .9rem calc(.7rem + env(safe-area-inset-bottom,0px)); border-top:1px solid rgba(255,255,255,.12); background:rgba(9,12,16,.94); backdrop-filter:blur(12px); transform:translateY(100%); visibility:hidden; transition:transform .25s ease,visibility .25s; }
  .home-mobile-bar.is-visible { transform:none; visibility:visible; }
  .home-page .home-section-heading > p { font-size:.95rem; }
}
/* glass audit card so the particle logo shows through */
/* shorter hero, one audit card, readable small text */
.home-page .aw-card .aw-sub { color:#c3ccd8; font-size:.9rem; }
.home-page .aw-card .aw-trust-row span { display:none; }
.home-page .aw-card .aw-trust-row span:last-child { display:inline; color:#c3ccd8; font-size:.875rem; }
@media(min-width:721px) {
}

/* services section: compact centred heading, clickable cards, clear actions */
.home-page .home-services .home-section-heading { flex-direction:column; align-items:center; gap:1rem; margin-bottom:2.5rem; text-align:center; }
.home-page .home-services h2 { font-size:clamp(2rem,3.6vw,3.25rem); line-height:1.12; letter-spacing:-.04em; }
.home-page .home-services .home-section-heading > p { max-width:38rem; margin:0; color:#b7c1ce; }
.home-page .home-service-card { min-height:0; padding:1.5rem; }
.home-page .home-service-card h3 { font-size:1.2rem; line-height:1.3; }
.home-page .home-service-card p { color:#b7c1ce; font-size:.95rem; }
.home-page .home-service-kicker { padding:.3rem .65rem; border:1px solid rgba(255,255,255,.14); border-radius:999px; color:#c3ccd8; font-size:.7rem; }
.home-page .home-service-outcome { margin-bottom:1.25rem; font-size:.875rem; }
.home-page .home-service-card > a { margin-top:auto; padding-top:1rem; border-top:1px solid rgba(255,255,255,.1); font-size:.9rem; }
.home-page .home-service-card > a::after { content:""; position:absolute; inset:0; }
.home-page .home-industry-row { justify-content:center; margin-top:1.75rem; }
.home-page .home-industry-row > span,.home-page .home-industry-row b { color:#c3ccd8; font-size:.85rem; }
.home-page .home-services-audit { margin-top:1.75rem; padding:1.5rem 1.75rem; flex-wrap:wrap; gap:1rem; }
.home-page .home-services-audit b { display:block; font-size:1.15rem; }
.home-page .home-services-audit small { color:#b7c1ce; font-size:.9rem; }
.home-page .home-services-audit a { padding:.85rem 1.4rem; border-radius:999px; background:var(--home-gold); color:#111318; font-weight:700; }
@media(min-width:721px) and (max-width:1100px) { .home-page .home-service-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }

/* Full-screen layout: content follows the device width */
.home-page .home-container { width:100%; max-width:min(2200px,100%) !important; padding-inline:clamp(1.25rem,4.5vw,7rem) !important; }
.home-scroll-cue { right:clamp(1.25rem,4.5vw,7rem); }
@media(min-width:1001px) {
  /* grows with width, but never taller than the screen can hold */
}
</style>