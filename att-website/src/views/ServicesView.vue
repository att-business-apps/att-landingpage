<script setup>
import DotShape from "@/components/DotShape.vue";
import ServicesScroll from "@/components/ServicesScroll.vue";
import { onBeforeUnmount, onMounted } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    icon: "palette",
    tag: "Design",
    title: "Website Design",
    desc: "Build trust, strengthen credibility, and convert more visitors with strategic, conversion-focused website design.",
    bestFor: ["Startups", "Professional Services"],
    href: "/website-design",
  },
  {
    icon: "code",
    tag: "Engineering",
    title: "Web Development",
    desc: "Launch fast, scalable websites engineered to support long-term business growth.",
    bestFor: ["SaaS", "Growing Businesses"],
    href: "/web-development",
  },
  {
    icon: "design_services",
    tag: "Experience",
    title: "UI/UX Design",
    desc: "Deliver intuitive digital experiences that increase engagement and improve conversions.",
    bestFor: ["Product Teams", "Startups"],
    href: "/ui-ux-design",
  },
  {
    icon: "auto_awesome",
    tag: "Identity",
    title: "Branding",
    desc: "Create a memorable brand that earns trust, stands out, and supports long-term business growth.",
    bestFor: ["Startups", "New Businesses"],
    href: "/branding",
  },
  {
    icon: "campaign",
    tag: "Acquisition",
    title: "Digital Marketing",
    desc: "Generate qualified leads and maximize marketing ROI with measurable, performance-driven campaigns.",
    bestFor: ["Real Estate", "Healthcare"],
    href: "/digital-marketing",
  },
  {
    icon: "groups",
    tag: "Social",
    title: "Social Media Marketing",
    desc: "Build a stronger brand presence and convert engagement into business opportunities.",
    bestFor: ["Consumer Brands", "Startups"],
    href: "/social-media-marketing",
  },
  {
    icon: "hub",
    tag: "Growth",
    title: "Lead Generation",
    desc: "Build a predictable pipeline of qualified leads-not just website traffic.",
    bestFor: ["B2B Companies", "Service Businesses"],
    href: "/lead-generation",
  },
  {
    icon: "manage_search",
    tag: "Visibility",
    title: "SEO",
    desc: "Get found by the right customers and generate sustainable organic growth.",
    bestFor: ["Local Businesses", "SaaS"],
    href: "/seo",
  },
  {
    icon: "work",
    tag: "Social",
    title: "LinkedIn Marketing",
    desc: "Connect with decision-makers and generate high-quality B2B opportunities.",
    bestFor: ["B2B Companies", "Founders"],
    href: "/linkedin-marketing",
  },
  {
    icon: "shopping_bag",
    tag: "Commerce",
    title: "Ecommerce Development",
    desc: "Increase online sales with ecommerce experiences optimized for conversions and customer retention.",
    bestFor: ["D2C Brands", "Retailers"],
    href: "/ecommerce-development",
  },
  {
    icon: "storefront",
    tag: "Commerce",
    title: "Shopify Development",
    desc: "Grow revenue with Shopify stores optimized for conversions and repeat purchases.",
    bestFor: ["Shopify Stores", "D2C Brands"],
    href: "/shopify-development",
  },
  {
    icon: "build",
    tag: "Support",
    title: "Website Maintenance",
    desc: "Protect your investment with continuous improvements that keep your website secure, fast, and reliable.",
    bestFor: ["All Businesses", "Live Sites"],
    href: "/website-maintenance",
  },
];

let gsapContext;

onMounted(() => {
  gsapContext = gsap.context(() => {
    gsap.from(".svc-hero-eyebrow, .svc-hero-title, .svc-hero-sub", {
      y: 28,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
    });

    gsap.from(".svc-cta-inner", {
      y: 30,
      autoAlpha: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".svc-cta-section",
        start: "top 80%",
        once: true,
      },
    });
  });
});

onBeforeUnmount(() => {
  gsapContext && gsapContext.revert();
});
</script>

<template>
  <div class="breadcrum-area breadcrumb-banner">
    <div class="container">
      <div class="breadcrumb animate__animated fadeInUp" style="animation-duration: 2s">
        <ul class="list-unstyled">
          <li><a href="/">Home</a></li>
          <li class="active">Services</li>
        </ul>
        <div class="section-heading heading-left">
          <h1 class="title h2 mb-3">Digital Services That <span class="text-ly">Build Trust, Generate Leads & Drive Growth</span></h1>
          <p>Every service is built around one objective: helping your business attract better customers, convert more visitors, and grow with confidence.</p>
        </div>
      </div>
      <div class="banner-thumbnail" style="bottom: 0px;">
        <div class=""
          style="position: relative; will-change: transform; transform: perspective(2000px) rotateX(-0.32deg) rotateY(-11.76deg) scale3d(1, 1, 1);">
          <DotShape shape="tool" class="w-75" />
        </div>
      </div>
    </div>
  </div>

  <ServicesScroll :services="services" />

  <!-- Closing CTA -->
  <section class="svc-cta-section">
    <div class="svc-cta-inner">
      <div class="svc-cta-eyebrow">
        <span class="text-ly">Not Sure Where to Start?</span>
      </div>
      <h2 class="svc-cta-title">
        Let's Map the Right <span class="text-ly">Service Mix</span> for Your Goals
      </h2>
      <p class="svc-cta-sub">
        Most projects combine two or three of the above. Tell us where you're stuck and we'll
        recommend a scope - no obligation.
      </p>
      <div class="d-flex justify-content-center flex-wrap gap-3 mt-5">
        <a
          class="amor-btn btn-fill-primary btn-large"
          href="https://wa.me/917975859061/?text=I%27d%20like%20to%20book%20a%20free%20strategy%20call."
        >Book Your Free Strategy Call</a>
        <a href="/projects" class="amor-btn btn-borderd light">See Our Work</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* ─── Closing CTA ────────────────────────────────────────────────────── */
.svc-cta-section {
  padding: 7rem 4rem;
  text-align: center;
}

@media (max-width: 1100px) {
  .svc-cta-section { padding: 5rem 2rem; }
}

@media (max-width: 768px) {
  .svc-cta-section { padding: 4rem 1.25rem; }
}

.svc-cta-inner {
  max-width: 700px;
  margin: 0 auto;
}

.svc-cta-eyebrow {
  font-size: 0.65rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  font-weight: 700;
  margin-bottom: 1.25rem;
}

.svc-cta-title {
  font-size: clamp(2rem, 4.2vw, 3rem);
  font-weight: 700;
  line-height: 1.2;
  color: #fff;
  margin-bottom: 1.25rem;
}

.svc-cta-sub {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.75;
}

/* UI polish: same layout, clearer reading and feedback */
.svc-card { position: relative; overflow: hidden; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); }
.svc-card::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: #facc15; transform: scaleX(0); transform-origin: left; transition: transform 0.35s ease; }
.svc-card:hover::before, .svc-card:focus-visible::before { transform: scaleX(1); }
.svc-card:focus-visible { outline: 3px solid #0f172a; outline-offset: 3px; }
.svc-card-title { font-size: 1.35rem; line-height: 1.3; }
.svc-card-desc { font-size: 0.975rem; color: #475569; }
.svc-card-tag, .svc-card-best-for-label { font-size: 0.75rem; letter-spacing: 0.1em; color: #5b687a; }
.svc-card-tag-pill { font-size: 0.8rem; color: #334155; }
.svc-card-cta { font-size: 0.9rem; }
.svc-cta-eyebrow { font-size: 0.8rem; }
.svc-cta-sub { font-size: 1.05rem; color: rgba(255, 255, 255, 0.78); }
@media (max-width: 640px) { .svc-card { padding: 1.5rem 1.35rem; } }
@media (prefers-reduced-motion: reduce) { .svc-card, .svc-card::before, .svc-card-cta svg { transition: none; } .svc-card:hover { transform: none; } }
</style>