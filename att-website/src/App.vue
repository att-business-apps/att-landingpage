<script setup>
import { ref, onMounted, watch, computed, defineAsyncComponent } from "vue";
import { RouterView, useRouter, useRoute } from "vue-router";
import HeaderSec from "./components/Header.vue";
import FooterSec from "./components/Footer.vue";
import SEOMeta from "./components/SEOMeta.vue";
import logoUrl from "./assets/img/shapes/bubble-2.png";
import "animate.css";

const isLoading = ref(true);
const isChatWidgetReady = ref(false);
const isChatWidgetOpen = ref(false);
const ChatWidget = defineAsyncComponent(() => import("./components/Chatwidget.vue"));
const router = useRouter();
const route = useRoute();
const showSiteChrome = computed(() => !route.meta.hideSiteChrome);
const showFooter = computed(() => showSiteChrome.value && route.path !== "/");

watch(showSiteChrome, (visible) => {
  if (!visible) isChatWidgetOpen.value = false;
});

const seoPages = {
  "/": ["amortree | Websites That Turn Attention Into Leads", "Work directly with Dinesh on a focused digital experience for your business. Explore the work, get a quick website audit, and start a conversation."],
  "/services": ["Digital Services | amortree", "Explore website design, development, SEO, ecommerce, branding, and digital marketing services from amortree."],
  "/about": ["Meet Dinesh | Founder of amortree", "Meet Dinesh, independent digital consultant, designer and developer behind amortree. Work directly with Dinesh from first idea to final launch."],
  "/careers": ["Careers | amortree", "Explore career opportunities at amortree and help build thoughtful digital experiences for growing businesses."],
  "/contact": ["Contact amortree | Start a Project", "Talk with amortree about your website, digital marketing, or growth project. Tell us what you want to build."],
  "/projects": ["Our Work | amortree Case Studies", "Explore website and digital projects by amortree, including the challenges, solutions, and results behind each case study."],
  "/blog": ["Digital Growth Articles | amortree Blog", "Practical guidance on websites, SEO, ecommerce, lead generation, and digital marketing for growing businesses."],
  "/privacy": ["Privacy Policy | amortree", "Read how amortree collects, uses, and protects information when you use our website or contact our team."],
  "/terms": ["Terms of Use | amortree", "Review the terms that apply to using the amortree website and its content."],
  "/pricing": ["Website Design Pricing | amortree", "Understand website project pricing and find the right scope for your business goals with amortree."],
  "/estimate": ["Request a Project Estimate | amortree", "Share your project goals and requirements to receive a tailored website or digital growth estimate from amortree."],
  "/audit": ["Free Website Audit | amortree", "Get a practical review of your website and discover opportunities to improve performance, search visibility, and enquiries."],
  "/website-design": ["Website Design Services | amortree", "Get a conversion-focused website designed around your customers, brand, and business goals."],
  "/web-development": ["Web Development Services | amortree", "Build a fast, secure, scalable website with custom web development from amortree."],
  "/ui-ux-design": ["UI/UX Design Services | amortree", "Create clear, intuitive digital experiences with user research, interface design, and thoughtful UX from amortree."],
  "/ecommerce-development": ["Ecommerce Development | amortree", "Launch or improve an online store with ecommerce strategy, development, and customer-friendly shopping experiences."],
  "/lead-generation": ["Lead Generation Services | amortree", "Attract qualified prospects and turn more website visits into enquiries with strategic lead generation."],
  "/shopify-development": ["Shopify Development Services | amortree", "Build and improve a Shopify store with tailored design, development, and ecommerce support."],
  "/seo": ["SEO Services | amortree", "Improve your search visibility and attract relevant organic traffic with practical SEO strategy and implementation."],
  "/digital-marketing": ["Digital Marketing Services | amortree", "Grow your reach and generate demand with coordinated digital marketing built around your business objectives."],
  "/social-media-marketing": ["Social Media Marketing | amortree", "Build a stronger social presence with content and campaigns tailored to your audience and business."],
  "/linkedin-marketing": ["LinkedIn Marketing Services | amortree", "Reach decision makers and build a stronger B2B pipeline with focused LinkedIn marketing."],
  "/branding": ["Branding Services | amortree", "Build a distinctive, consistent brand with strategic positioning and visual identity from amortree."],
  "/website-maintenance": ["Website Maintenance Services | amortree", "Keep your website secure, current, and performing well with ongoing website maintenance and support."],
  "/blog/how-much-does-a-website-cost-in-india": ["How Much Does a Website Cost in India? [2026 Pricing Guide] | Amortree", "Understand website design and development costs in India, what affects a project budget, and how to plan your investment."],
  "/blog/before-you-hire-a-web-designer": ["12 Questions to Ask Before You Hire a Web Designer | Amortree", "Use these practical questions to compare web designers, understand their process, and choose the right partner for your project."],
  "/blog/whatsapp-lead-gen-for-local-business": ["Turning WhatsApp Into Your Best Lead Gen Channel | Amortree", "Learn how local businesses can use WhatsApp to respond to prospects, qualify leads, and create a smoother path to enquiry."],
  "/blog/landing-page-vs-full-website": ["Landing Page vs. Full Website: Which Do You Actually Need? | Amortree", "Compare landing pages and full websites to choose the right option for your campaign, audience, and business goals."],
  "/blog/seo-basics-small-business-india": ["SEO Basics Every Small Business in India Should Get Right | Amortree", "A straightforward guide to local SEO, useful content, and on-page basics for small businesses in India."],
  "/blog/signs-you-need-a-website-redesign": ["7 Signs Your Website Is Quietly Costing You Customers | Amortree", "Spot the signs that an outdated or confusing website may be losing customers and learn what to improve first."],
  "/blog/freelancer-vs-design-studio-vs-agency": ["Freelancer vs. Design Studio vs. Agency: Who Should Build Your Website? | Amortree", "Compare freelancers, design studios, and agencies to find the right team for your website scope, budget, and support needs."],
  "/blog/website-losing-customers": ["7 Signs Your Website Is Losing You Customers | Amortree", "Learn how slow pages, unclear messaging, and poor mobile experiences can cost your business customers."],
  "/blog/how-long-should-a-website-take-to-build": ["How Long Should a Website Actually Take to Build? | Amortree", "See what shapes a website project timeline, from discovery and content to design, development, and launch."],
  "/blog/website-red-flags-before-hiring": ["12 Website Red Flags to Check Before You Hire Anyone | Amortree", "Know the warning signs to look for when evaluating a website provider, proposal, or project process."],
  "/blog/website-maintenance-checklist": ["A Practical Website Maintenance Checklist for Small Businesses | Amortree", "A monthly and quarterly routine for keeping your small business website secure, accurate, fast, and ready to turn visits into enquiries."],
  "/blog/ecommerce-checkout-improvements": ["7 Checkout Improvements That Make Buying Easier | Amortree", "Reduce avoidable friction in your online store with clearer delivery details, simpler forms, trusted payment options, and a better mobile checkout."],
  "/blog/website-brief-checklist": ["How to Write a Website Brief Your Designer Can Actually Use | Amortree", "Gather the goals, audience details, content, and practical requirements that lead to clearer website proposals and a smoother project."],
  "/project/uae-links": ["UAE Links Website Case Study | amortree", "See how amortree approached the UAE Links website project, from its requirements to the delivered digital experience."],
  "/project/solved-cube-it-solutions": ["Solved Cube IT Solutions Case Study | amortree", "Explore the website project amortree delivered for Solved Cube IT Solutions."],
  "/project/microrelic": ["Microrelic Website Case Study | amortree", "Explore the digital experience amortree created for Microrelic."],
  "/project/steadyasset": ["SteadyAsset Website Case Study | amortree", "Explore the website project and digital experience amortree created for SteadyAsset."],
  "/project/al-shamil-computers": ["Al Shamil Computers Case Study | amortree", "See the website project amortree delivered for Al Shamil Computers."],
  "/project/savedesk": ["SaveDesk Website Case Study | amortree", "Explore the website and digital project amortree delivered for SaveDesk."],
  "/project/visonverse": ["VisionVerse Technology Case Study | amortree", "Explore the website project amortree created for VisionVerse Technology."],
  "/project/samsiddhi-designs": ["Samsiddhi Designs Case Study | amortree", "See how amortree presented the work and digital experience for Samsiddhi Designs."],
  "/project/raksha-realty": ["Raksha Realty Website Case Study | amortree", "Explore the website experience amortree created for Raksha Realty."],
  "/project/alin-salon": ["Alin Salon Website Case Study | amortree", "Explore the website project amortree delivered for Alin Salon."],
  "/project/the-verde-cozy-co": ["The Verde Cozy Co E-commerce Case Study | amortree", "See how amortree shaped a warm, considered home décor brand into a connected e-commerce experience, from product discovery to order management."],
  "/project/velourah": ["Velourah Luxury Gifting Case Study | amortree", "Explore Velourah's luxury gifting experience, with curated product discovery, WhatsApp ordering, Lead CRM and Order CRM."],
  "/project/parvat": ["PARVAT Luxury Farm Community Case Study | amortree", "See how amortree took PARVAT's Figma design to a fluid, animated front-end website, from farm-home carousels to a private enquiry flow."],
  "/project/snn-realty": ["SNN Realty Brand & Website Case Study | amortree", "See how amortree designed the SNN Realty logo, branding, business card and property website for a premium Bengaluru real estate advisory."],
  "/crm": ["Amortree CRM", "Internal Amortree workspace."],
  "/pageNotFound": ["Page Not Found | amortree", "The page you requested could not be found. Explore amortree services, projects, or contact us."]
};
const pageSeo = computed(() => {
  const [pageTitle, pageDescription] = seoPages[route.path] || ["amortree | Digital Experiences That Grow Your Business", "amortree helps businesses grow with website design, development, and digital marketing."];
  return { pageTitle, pageDescription, noIndex: route.path === "/crm" || route.path === "/pageNotFound" };
});

router.beforeEach((_to, _from, next) => {
  isLoading.value = true;
  next();
});

router.afterEach(() => {
  // Small delay to avoid flicker on super fast routes
  setTimeout(() => {
    isLoading.value = false;
  }, 150);
});

router.onError(() => {
  isLoading.value = false;
});

onMounted(() => {
  router.isReady().then(() => {
    isLoading.value = false;
  });
});

function openChatWidget() {
  isChatWidgetOpen.value = true;
  isChatWidgetReady.value = true;
}

watch(isLoading, (loading) => {
  document.body.style.overflow = loading ? "hidden" : "";
});
</script>

<template>
  <SEOMeta v-bind="pageSeo" />
  <HeaderSec v-if="showSiteChrome" />
  <div
    v-if="isLoading"
    class="global-loader"
    role="status"
    aria-live="polite"
    aria-busy="true"
  >
    <img :src="logoUrl" alt="Loading" class="loader-logo" />
  </div>
  <RouterView />
  <ChatWidget
    v-if="showSiteChrome && isChatWidgetReady"
    :initial-open="isChatWidgetOpen"
  />
  <button
    v-else-if="showSiteChrome"
    class="chat-widget-launcher"
    type="button"
    aria-label="Open chat with amortree assistant"
    @click="openChatWidget"
  >
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 4h16v12H7l-3 3V4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="9" cy="10" r="1" fill="currentColor" />
      <circle cx="12" cy="10" r="1" fill="currentColor" />
      <circle cx="15" cy="10" r="1" fill="currentColor" />
    </svg>
  </button>
  <FooterSec v-if="showFooter" />
</template>

<style scoped>
.global-loader {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100vw;
  height: 100vh;
  background: #23232a;
  z-index: 9999;
  transition: opacity 120ms ease-in-out;
}

.loader-logo {
  width: 160px;
  height: auto;
  opacity: 0.95;
  filter: drop-shadow(0 4px 18px rgba(0, 0, 0, 0.5));
  -webkit-animation: spin 4s linear infinite;
  -moz-animation: spin 4s linear infinite;
  animation: spin 4s linear infinite;
}

.chat-widget-launcher {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 9998;
  display: flex;
  width: 56px;
  height: 56px;
  align-items: center;
  justify-content: center;
  border: 2px solid #facc15;
  border-radius: 50%;
  background: #0f172a;
  color: #facc15;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.35);
  cursor: pointer;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
  animation: shine 1s infinite;
}

@-moz-keyframes spin {
  100% {
    -moz-transform: rotate(360deg);
  }
}

@-webkit-keyframes spin {
  100% {
    -webkit-transform: rotate(360deg);
  }
}

@keyframes spin {
  100% {
    -webkit-transform: rotate(360deg);
    transform: rotate(360deg);
  }
}
</style>
