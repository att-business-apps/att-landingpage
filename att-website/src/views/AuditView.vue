<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { gsap } from "gsap";
import { createLeadId, submitLead } from "@/utils/leadSync";
import AuditScene from "@/components/AuditScene.vue";

const waBase = "https://wa.me/917975859061/?text=";

const industryOptions = [
  "Manufacturing & Auto-Ancillary",
  "Healthcare & MedTech",
  "IT & Technology Services",
  "Fintech & Financial Services",
  "Logistics & Supply Chain",
  "Professional Services",
  "Other",
];

const websiteUrl = ref("");
const heroUrlError = ref("");
const isModalOpen = ref(false);
const formState = ref("idle"); // idle | submitting | success
const leadSaveWarning = ref(""); // soft, non-blocking note if the Sheet write couldn't be confirmed

const form = reactive({
  fullName: "",
  email: "",
  phone: "",
  companyName: "",
  companyWebsite: "",
  industry: "",
  _hp: "", // honeypot - must stay empty; bots tend to fill every field
});

const formErrors = ref({});

function isValidUrlish(value) {
  return /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(value.trim());
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function openModal(prefillUrl = "") {
  if (prefillUrl) form.companyWebsite = prefillUrl;
  formState.value = "idle";
  formErrors.value = {};
  isModalOpen.value = true;
  document.body.style.overflow = "hidden";
}

let successTimeoutId = null;

function closeModal() {
  if (successTimeoutId) {
    clearTimeout(successTimeoutId);
    successTimeoutId = null;
  }
  isModalOpen.value = false;
  document.body.style.overflow = "";
  if (formState.value === "success") {
    // Clean slate for the next visitor / next submission
    websiteUrl.value = "";
    form.fullName = "";
    form.email = "";
    form.phone = "";
    form.companyName = "";
    form.companyWebsite = "";
    form.industry = "";
    formState.value = "idle";
    leadSaveWarning.value = "";
  }
}

function submitHeroUrl() {
  const val = websiteUrl.value.trim();
  if (!val) {
    heroUrlError.value = "Enter your website to continue.";
    return;
  }
  if (!isValidUrlish(val)) {
    heroUrlError.value = "Enter a valid website, e.g. yourbusiness.com";
    return;
  }
  heroUrlError.value = "";
  openModal(normalizeUrl(val));
}

function validateForm() {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (form.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a valid phone number.";
  if (!form.companyName.trim()) errors.companyName = "Please enter your company name.";
  if (!isValidUrlish(form.companyWebsite)) errors.companyWebsite = "Enter a valid website.";
  if (!form.industry) errors.industry = "Please select your industry.";
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
}

function proceedToLiveCheck() {
  const site = form.companyWebsite;
  isModalOpen.value = false;
  document.body.style.overflow = "";
  // Clean slate for the next visitor / next submission
  websiteUrl.value = "";
  form.fullName = "";
  form.email = "";
  form.phone = "";
  form.companyName = "";
  form.companyWebsite = "";
  form.industry = "";
  formState.value = "idle";
  leadSaveWarning.value = "";

  runLiveCheck(site);
  requestAnimationFrame(() => {
    document.querySelector(".au-hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

async function submitAuditForm() {
  if (form._hp) {
    // Honeypot tripped - silently "succeed" without writing anything.
    formState.value = "success";
    successTimeoutId = setTimeout(proceedToLiveCheck, 1400);
    return;
  }
  if (!validateForm()) return;

  formState.value = "submitting";
  form.companyWebsite = normalizeUrl(form.companyWebsite);
  leadSaveWarning.value = "";

  const saved = await submitLead({
    leadId: createLeadId("growth-audit"),
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    companyName: form.companyName.trim(),
    companyWebsite: form.companyWebsite,
    industry: form.industry,
    source: "Growth Score Landing Page",
    page: window.location.pathname,
  });

  // Saving the lead is best-effort and must never block the live check -
  // that's the actual thing the visitor is here for. If the Sheet write
  // isn't configured or fails, we log it clearly (so it doesn't go
  // unnoticed) and surface a soft, non-blocking note instead of a hard
  // error screen.
  if (!saved) leadSaveWarning.value = "We couldn't confirm your details were saved - message us on WhatsApp just in case.";

  formState.value = "success";
  // Brief reassurance, then roll straight into the real live check regardless
  // of whether the Sheet write above succeeded.
  successTimeoutId = setTimeout(proceedToLiveCheck, 1600);
}

/* ---------------------------------------------------------------- */
/* Hero - REAL live check, powered by Google PageSpeed Insights       */
/*                                                                    */
/* This calls Google's public PageSpeed Insights API, which actually  */
/* loads the submitted URL server-side (the same way Google's own     */
/* Lighthouse tooling does) and returns real Performance, SEO, and    */
/* Best Practices scores plus real Core Web Vitals.                   */
/*                                                                    */
/* ⚠️ ACTION REQUIRED - READ THIS:                                    */
/* Without an API key below, EVERY unauthenticated caller of this API */
/* worldwide shares one small daily quota. In practice that means it  */
/* runs out almost immediately - this is not a bug, it's Google's     */
/* free-tier design. You WILL see "Quota exceeded" errors until you   */
/* set PAGESPEED_API_KEY. To fix, permanently:                        */
/*   1. https://console.cloud.google.com/ → create/select a project   */
/*   2. Enable the "PageSpeed Insights API" (no billing needed for     */
/*      normal traffic on this API)                                   */
/*   3. Credentials → Create Credentials → API key → copy it           */
/*   4. Paste it below                                                */
/* Takes about 5 minutes and raises your quota from "shared and tiny" */
/* to 25,000 requests/day, on your own account.                       */
/*                                                                    */
/* HONESTY NOTE: This instant check only measures the 3 of 6 Growth   */
/* Score pillars that are genuinely checkable from a public,          */
/* no-backend API call (Performance, on-page SEO signals, Security /  */
/* Best Practices). Design & UX quality, AI/search discoverability,   */
/* and conversion readiness need a real look at the site and are NOT  */
/* faked here - they're offered as the follow-up full audit via the   */
/* lead form instead of being invented as a live number. Don't remove */
/* this note without re-reading it.                                  */
/* ---------------------------------------------------------------- */
const PAGESPEED_API_KEY = "AIzaSyBcAN9sn1W_t1R-kuM00BT-IbCywvIdMjA"; // 👈 paste your free Google API key here - see note above

const pendingUrl = ref("");
const liveCheckStatus = ref("idle"); // idle | loading | success | error
const liveCheckError = ref("");

const liveResult = reactive({
  url: "",
  overall: 0,
  performance: 0,
  seo: 0,
  bestPractices: 0,
  lcp: "-",
  cls: "-",
  tbt: "-",
  httpsOk: null,
  titleOk: null,
  metaDescOk: null,
  crawlableOk: null,
});

const liveDisplay = reactive({ overall: 0, performance: 0, seo: 0, bestPractices: 0 });

function tierFor(score) {
  if (score < 30) return "Seedling";
  if (score < 60) return "Sapling";
  if (score < 80) return "Growing Tree";
  return "Full Canopy";
}

/* Lighthouse-style severity banding, reused for every pillar bar, the
   gauge ring, and the detail rows below - so colour always means the
   same thing everywhere on the card. */
function bandFor(score) {
  if (score >= 90) return "good";
  if (score >= 50) return "ok";
  return "poor";
}

// The overall gauge/tier colour follows the tier's own boundaries
// (0–59 / 60–79 / 80–100) rather than bandFor's stricter 90/50 split -
// otherwise an 85 "Full Canopy" would render in amber, which reads as
// a contradiction rather than nuance.
function tierBand(score) {
  if (score >= 80) return "good";
  if (score >= 60) return "ok";
  return "poor";
}

const PILLAR_META = {
  performance: { label: "Performance", metricLabel: "LCP", metricKey: "lcp" },
  seo: { label: "On-Page SEO Signals", metricLabel: "Meta setup", metricKey: null },
  bestPractices: { label: "Security & Best Practices", metricLabel: "HTTPS", metricKey: null },
};

// The single lowest-scoring pillar, surfaced as one clear "fix this first"
// callout instead of letting a high overall/tier number hide a real problem
// (e.g. an 85 overall next to a 16-second LCP).
const weakestPillar = computed(() => {
  const entries = ["performance", "seo", "bestPractices"].map((key) => ({
    key,
    ...PILLAR_META[key],
    score: liveResult[key],
  }));
  return entries.reduce((worst, cur) => (cur.score < worst.score ? cur : worst), entries[0]);
});

// True when the headline tier reads better than the worst pillar actually
// is - the exact "85 / Full Canopy next to a 16.7s LCP" mismatch. When
// this fires we show a caution note instead of letting the tier stand
// unqualified.
const hasHiddenWeakness = computed(() => liveResult.overall >= 60 && weakestPillar.value.score < 50);

function opportunityMessage(pillar) {
  if (pillar.key === "performance") {
    return `Largest Contentful Paint is ${liveResult.lcp} - anything past 2.5s starts losing visitors before the page even finishes loading.`;
  }
  if (pillar.key === "seo") {
    return "Thin or missing title tags and meta descriptions make it harder for both search engines and AI tools to understand what the page is about.";
  }
  return "A security or best-practices gap - often a missing HTTPS redirect or an outdated library - that browsers flag to visitors before they reach your content.";
}

function animateLiveResult() {
  ["overall", "performance", "seo", "bestPractices"].forEach((key, i) => {
    const proxy = { val: 0 };
    gsap.to(proxy, {
      val: liveResult[key],
      duration: 1,
      delay: i * 0.1,
      ease: "power2.out",
      onUpdate: () => {
        liveDisplay[key] = Math.round(proxy.val);
      },
    });
  });
}

const LIVE_CHECK_CACHE_TTL = 15 * 60 * 1000; // 15 minutes - avoids re-burning quota while testing/demoing

function getCachedLiveCheck(cacheKey) {
  try {
    const raw = sessionStorage.getItem("amortree_live_check:" + cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.savedAt > LIVE_CHECK_CACHE_TTL) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function setCachedLiveCheck(cacheKey, data) {
  try {
    sessionStorage.setItem("amortree_live_check:" + cacheKey, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // sessionStorage unavailable (private browsing, etc.) - caching is a nice-to-have, not required.
  }
}

const liveCheckErrorType = ref(""); // "" | "quota" | "timeout" | "network" | "generic"

async function runLiveCheck(rawUrl) {
  const target = normalizeUrl(rawUrl);
  pendingUrl.value = target;
  liveCheckError.value = "";
  liveCheckErrorType.value = "";

  const cacheKey = target.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  const cached = getCachedLiveCheck(cacheKey);
  if (cached) {
    // Same URL checked recently in this session - reuse it instead of
    // spending another call against Google's (easily-exhausted) free quota.
    liveCheckStatus.value = "loading";
    Object.assign(liveResult, cached);
    liveDisplay.overall = 0;
    liveDisplay.performance = 0;
    liveDisplay.seo = 0;
    liveDisplay.bestPractices = 0;
    setTimeout(() => {
      liveCheckStatus.value = "success";
      animateLiveResult();
    }, 350);
    return;
  }

  liveCheckStatus.value = "loading";

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", target);
  endpoint.searchParams.set("strategy", "mobile");
  ["performance", "seo", "best-practices"].forEach((c) => endpoint.searchParams.append("category", c));
  if (PAGESPEED_API_KEY) endpoint.searchParams.set("key", PAGESPEED_API_KEY);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000);

  try {
    const res = await fetch(endpoint.toString(), { signal: controller.signal });
    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(data?.error?.message || `Live check failed (HTTP ${res.status}).`);
    }

    const lh = data.lighthouseResult;
    const cats = lh?.categories;
    const audits = lh?.audits;
    if (!cats || !audits) throw new Error("Google returned an unexpected response for that URL.");

    const perf = Math.round((cats.performance?.score ?? 0) * 100);
    const seo = Math.round((cats.seo?.score ?? 0) * 100);
    const bp = Math.round((cats["best-practices"]?.score ?? 0) * 100);

    const resultData = {
      url: target.replace(/^https?:\/\//i, ""),
      performance: perf,
      seo,
      bestPractices: bp,
      overall: Math.round((perf + seo + bp) / 3),
      lcp: audits["largest-contentful-paint"]?.displayValue || "-",
      cls: audits["cumulative-layout-shift"]?.displayValue || "-",
      tbt: audits["total-blocking-time"]?.displayValue || "-",
      httpsOk: (audits["is-on-https"]?.score ?? 1) === 1,
      titleOk: (audits["document-title"]?.score ?? 1) === 1,
      metaDescOk: (audits["meta-description"]?.score ?? 1) === 1,
      crawlableOk: (audits["is-crawlable"]?.score ?? 1) === 1,
    };

    Object.assign(liveResult, resultData);
    setCachedLiveCheck(cacheKey, resultData);

    liveDisplay.overall = 0;
    liveDisplay.performance = 0;
    liveDisplay.seo = 0;
    liveDisplay.bestPractices = 0;
    liveCheckStatus.value = "success";
    animateLiveResult();
  } catch (err) {
    console.error("Live check failed:", err);
    const msg = err.message || "";

    if (/quota/i.test(msg) || /RESOURCE_EXHAUSTED/i.test(msg)) {
      liveCheckErrorType.value = "quota";
      liveCheckError.value =
        "Google's free PageSpeed quota for today is used up. Without an API key, every visitor to every site using this free tier shares one small daily quota - it runs out fast. Add a free key (takes about 5 minutes) to fix this permanently.";
    } else if (err.name === "AbortError") {
      liveCheckErrorType.value = "timeout";
      liveCheckError.value =
        "That scan took too long and timed out. Some sites block automated scanners - try again, or request a manual audit below.";
    } else if (msg.includes("Failed to fetch")) {
      liveCheckErrorType.value = "network";
      liveCheckError.value = "Couldn't reach Google's audit service - check your connection and try again.";
    } else {
      liveCheckErrorType.value = "generic";
      liveCheckError.value = `${msg || "We couldn't complete a live scan for that site."} It may be blocking automated tools, or the URL may be incorrect.`;
    }
    liveCheckStatus.value = "error";
  } finally {
    clearTimeout(timeoutId);
  }
}

/* ---------------------------------------------------------------- */
/* The 3D instrument + interactive result                            */
/* ---------------------------------------------------------------- */
const sceneState = computed(() => (liveCheckStatus.value === "loading" ? "loading" : liveCheckStatus.value === "success" ? "result" : "idle"));
const sceneScores = computed(() => ({ performance: liveResult.performance, seo: liveResult.seo, bestPractices: liveResult.bestPractices }));
const sceneFailed = ref(false);
const selected = ref("");

watch(liveCheckStatus, (s) => { if (s === "success") selected.value = weakestPillar.value.key; else if (s === "idle") selected.value = ""; });

const tierText = computed(() => tierFor(liveDisplay.overall));
const PILLARS = [
  { key: "performance", label: "Speed", full: "Performance" },
  { key: "seo", label: "Search", full: "On-page SEO" },
  { key: "bestPractices", label: "Security", full: "Security & best practices" },
];
const detail = computed(() => {
  const key = selected.value || weakestPillar.value.key;
  const score = liveResult[key];
  const band = bandFor(score);
  const ok = (v) => (v === null ? null : !!v);
  if (key === "performance") {
    return {
      key, score, band, title: "How fast it feels on a phone",
      text: band === "good" ? "Pages load quickly - visitors stay and read." : `Largest Contentful Paint is ${liveResult.lcp}. Anything past 2.5s starts losing visitors before the page finishes loading.`,
      facts: [{ label: "LCP", value: liveResult.lcp }, { label: "CLS", value: liveResult.cls }, { label: "TBT", value: liveResult.tbt }],
    };
  }
  if (key === "seo") {
    return {
      key, score, band, title: "How well Google can read it",
      text: band === "good" ? "The basics search engines look for are in place." : "Missing or thin titles and descriptions make it harder for Google and AI tools to understand each page.",
      facts: [{ label: "Title tag", ok: ok(liveResult.titleOk) }, { label: "Meta description", ok: ok(liveResult.metaDescOk) }, { label: "Crawlable", ok: ok(liveResult.crawlableOk) }],
    };
  }
  return {
    key, score, band, title: "How safe and well-built it is",
    text: band === "good" ? "Secure and following current best practice." : "A security or best-practice gap - often HTTPS or an outdated library - that browsers flag before visitors reach your content.",
    facts: [{ label: "HTTPS", ok: ok(liveResult.httpsOk) }],
  };
});
const isWeakest = computed(() => detail.value.key === weakestPillar.value.key && weakestPillar.value.score < 90);

function rescan() {
  liveCheckStatus.value = "idle";
  selected.value = "";
  requestAnimationFrame(() => document.querySelector(".au-url input")?.focus());
}

/* scroll-driven demo: the same instrument, played through the three steps as you scroll */
const steps = [
  { n: "01", title: "Share your site", text: "Enter your URL and a few details. It takes under a minute." },
  { n: "02", title: "A live scan", text: "We load your page the way Google does and score its speed, search readiness and security." },
  { n: "03", title: "A personal review", text: "Within 72 hours I send practical next steps - fixes in priority order, not generic advice." },
];
const stepsEl = ref(null);
const progress = ref(0);
const stepIndex = computed(() => Math.min(2, Math.floor(progress.value * 3)));
const demoState = computed(() => (stepIndex.value === 0 ? "idle" : stepIndex.value === 1 ? "loading" : "result"));
const demoScores = { performance: 86, seo: 94, bestPractices: 68 };
const demoSelected = ref("");
let scrollRaf = 0;
function onScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const el = stepsEl.value;
    if (!el) return;
    const r = el.getBoundingClientRect();
    progress.value = Math.max(0, Math.min(0.999, -r.top / Math.max(1, r.height - window.innerHeight)));
  });
}

const faqs = [
  { q: "What does the free audit include?", a: "An instant live scan of your speed, on-page SEO and security, followed by a personal review within 72 hours covering design, conversion and how easily AI tools and Google can understand your site." },
  { q: "Is it really free?", a: "Yes. There's no commitment and no sales pitch attached - you get the findings and decide what to do with them." },
  { q: "Who looks at my site?", a: "I do. amortree is run by me, Dinesh Babu, so the review comes from the person who would actually do the work." },
  { q: "What do you need from me?", a: "Just your website and a few contact details, so I can send the report to the right place." },
];

onMounted(() => {
  if (!PAGESPEED_API_KEY) console.warn("[amortree live check] No PAGESPEED_API_KEY set - the free shared Google quota runs out quickly.");
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
  gsap.from(".au-in", { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  cancelAnimationFrame(scrollRaf);
  document.body.style.overflow = "";
});

function scrollTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.setTimeout(() => document.querySelector(".au-url input")?.focus({ preventScroll: true }), 600);
}
</script>

<template>
  <div class="au">
    <main id="top">
      <!-- HERO: the live check, with the 3D instrument beside it -->
      <section class="au-hero">
        <div class="au-hero-stage">
          <AuditScene :state="sceneState" :scores="sceneScores" :selected="selected" @select="selected = $event" @fail="sceneFailed = true">
            <div class="au-core" :class="'is-' + sceneState" aria-live="polite">
              <template v-if="sceneState === 'result'">
                <b :class="'is-' + tierBand(liveDisplay.overall)">{{ liveDisplay.overall }}</b>
                <small>out of 100 · {{ tierText }}</small>
              </template>
              <template v-else-if="sceneState === 'loading'"><small>Scanning</small><b class="au-pulse">···</b></template>
              <template v-else><small>Your site's score</small><b>?</b></template>
            </div>
            <p v-if="sceneState === 'result'" class="au-hint" aria-hidden="true">Drag to turn · click a ring to explore</p>
          </AuditScene>
        </div>

        <div class="au-wrap au-hero-grid">
          <Transition name="au-swap" mode="out-in">
            <div v-if="liveCheckStatus === 'idle'" key="idle" class="au-panel">
              <span class="au-eyebrow au-in">Free website audit</span>
              <h1 class="au-title au-in">Find out what's costing you <em>customers.</em></h1>
              <p class="au-lede au-in">Paste your URL for an instant live scan of speed, search and security. Then I'll send you a personal review within 72 hours.</p>
              <form class="au-url au-in" @submit.prevent="submitHeroUrl">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
                <input v-model.trim="websiteUrl" type="text" inputmode="url" placeholder="yourbusiness.com" aria-label="Your website URL" @focus="heroUrlError = ''" />
                <button class="au-btn au-btn-primary" type="submit">Scan my site
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                </button>
              </form>
              <p v-if="heroUrlError" class="au-error">{{ heroUrlError }}</p>
              <ul class="au-chips au-in"><li>Free, no commitment</li><li>Results in about 30 seconds</li><li>Reviewed by Dinesh</li></ul>
            </div>

            <div v-else-if="liveCheckStatus === 'loading'" key="loading" class="au-panel">
              <span class="au-chip"><i class="au-dot"></i>{{ pendingUrl.replace(/^https?:\/\//, "") }}</span>
              <h2 class="au-title au-title-sm">Scanning your site…</h2>
              <p class="au-lede">We're loading the page the way Google does and measuring speed, search readiness and security. It can take up to 30 seconds.</p>
              <div class="au-bar" aria-hidden="true"><span></span></div>
            </div>

            <div v-else-if="liveCheckStatus === 'error'" key="error" class="au-panel">
              <span class="au-eyebrow">Couldn't finish the scan</span>
              <h2 class="au-title au-title-sm">{{ liveCheckErrorType === "quota" ? "Today's free scans are used up" : "That scan didn't complete" }}</h2>
              <p class="au-lede">{{ liveCheckError }}</p>
              <div class="au-actions">
                <button v-if="liveCheckErrorType !== 'quota'" class="au-btn au-btn-primary" type="button" @click="runLiveCheck(pendingUrl)">Try again</button>
                <a class="au-btn au-btn-ghost" :href="waBase + encodeURIComponent('Hi Dinesh, the live check for ' + pendingUrl + ' did not complete. Could you take a look?')" target="_blank" rel="noopener">Message Dinesh instead</a>
                <button class="au-link" type="button" @click="rescan">Try another site</button>
              </div>
            </div>

            <div v-else key="result" class="au-panel au-result">
              <div class="au-result-top">
                <span class="au-chip"><i class="au-dot au-dot-live"></i>{{ liveResult.url }}</span>
                <button class="au-link" type="button" @click="rescan">Check another site</button>
              </div>
              <h2 class="au-title au-title-sm">
                {{ liveDisplay.overall }}/100 <span :class="'is-' + tierBand(liveDisplay.overall)">{{ tierText }}</span>
                <span v-if="hasHiddenWeakness" class="au-warn" title="One area scores far below the headline number">Needs attention</span>
              </h2>

              <div class="au-tabs" role="tablist" aria-label="Choose an area">
                <button v-for="p in PILLARS" :key="p.key" type="button" role="tab" class="au-tab" :class="{ 'is-on': detail.key === p.key }" :aria-selected="detail.key === p.key" @click="selected = p.key">
                  <span class="au-tab-label">{{ p.label }}</span>
                  <b :class="'is-' + bandFor(liveDisplay[p.key])">{{ liveDisplay[p.key] }}</b>
                  <span class="au-tab-bar"><i :class="'is-' + bandFor(liveDisplay[p.key])" :style="{ width: liveDisplay[p.key] + '%' }"></i></span>
                </button>
              </div>

              <Transition name="au-swap" mode="out-in">
                <div :key="detail.key" class="au-detail" :class="'is-' + detail.band">
                  <p v-if="isWeakest" class="au-fix">Fix this first</p>
                  <h3>{{ detail.title }}</h3>
                  <p>{{ detail.text }}</p>
                  <ul class="au-facts">
                    <li v-for="f in detail.facts" :key="f.label" :class="{ 'is-pass': f.ok === true, 'is-fail': f.ok === false }">
                      <svg v-if="f.ok === true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
                      <svg v-else-if="f.ok === false" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                      {{ f.label }}<b v-if="f.value"> {{ f.value }}</b>
                    </li>
                  </ul>
                </div>
              </Transition>

              <p class="au-more">This scan covers speed, search and security. Design, conversion and AI visibility come with your personal review.</p>
              <div class="au-actions">
                <a class="au-btn au-btn-primary" :href="waBase + encodeURIComponent('Hi Dinesh, I just ran a live check for ' + liveResult.url + ' and would like to talk through the results.')" target="_blank" rel="noopener">Talk it through with Dinesh</a>
                <a class="au-btn au-btn-ghost" href="/contact">Start a project</a>
              </div>
            </div>
          </Transition>
        </div>
      </section>

      <!-- HOW IT WORKS: the same instrument, played through the steps as you scroll -->
      <section ref="stepsEl" class="au-steps" aria-labelledby="au-how">
        <div class="au-steps-sticky">
          <div class="au-wrap au-steps-grid">
            <div class="au-steps-copy">
              <span class="au-eyebrow">How it works</span>
              <h2 id="au-how" class="au-h2">Three steps. <em>No jargon.</em></h2>
              <ol class="au-step-list">
                <li v-for="(s, i) in steps" :key="s.n" :class="{ 'is-on': i === stepIndex, 'is-done': i < stepIndex }">
                  <span class="au-step-n">{{ s.n }}</span>
                  <div><h3>{{ s.title }}</h3><p>{{ s.text }}</p></div>
                </li>
              </ol>
            </div>
            <div class="au-steps-stage">
              <AuditScene :state="demoState" :scores="demoScores" :selected="demoSelected" @select="demoSelected = $event">
                <div class="au-core" :class="'is-' + demoState" aria-hidden="true">
                  <template v-if="demoState === 'result'"><b class="is-good">83</b><small>example result</small></template>
                  <template v-else-if="demoState === 'loading'"><small>Scanning</small><b class="au-pulse">···</b></template>
                  <template v-else><small>Your site</small><b>?</b></template>
                </div>
              </AuditScene>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="au-faq" aria-labelledby="au-faq-title">
        <div class="au-wrap au-faq-grid">
          <div>
            <span class="au-eyebrow">Good to know</span>
            <h2 id="au-faq-title" class="au-h2">Quick <em>answers.</em></h2>
          </div>
          <div class="au-faq-list">
            <details v-for="f in faqs" :key="f.q" name="au-faq">
              <summary>{{ f.q }}
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
              </summary>
              <p>{{ f.a }}</p>
            </details>
          </div>
        </div>
      </section>

      <!-- CLOSE -->
      <section class="au-close" id="final-cta">
        <div class="au-wrap">
          <h2 class="au-h2">Ready to see <em>where you stand?</em></h2>
          <p class="au-lede">It takes a minute, costs nothing, and you'll hear back from me directly.</p>
          <a class="au-btn au-btn-primary au-btn-lg" href="#top" @click.prevent="scrollTop">Scan my site
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </a>
        </div>
      </section>
    </main>

    <!-- details form, then the live scan runs -->
    <Transition name="au-fade">
      <div v-if="isModalOpen" class="au-modal-overlay" @click.self="closeModal">
        <div class="au-modal" role="dialog" aria-modal="true" aria-labelledby="auditModalTitle">
          <button class="au-modal-close" type="button" aria-label="Close" @click="closeModal">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>

          <template v-if="formState !== 'success'">
            <h3 id="auditModalTitle" class="au-modal-title">Where should I send your review?</h3>
            <p class="au-modal-sub">A few quick details, then your live scan starts straight away.</p>
            <form class="au-form" @submit.prevent="submitAuditForm">
              <input v-model="form._hp" type="text" tabindex="-1" autocomplete="off" class="au-hp" aria-hidden="true" />
              <label class="au-field"><span>Full name</span>
                <input v-model.trim="form.fullName" type="text" placeholder="Your name" autocomplete="name" />
                <em v-if="formErrors.fullName">{{ formErrors.fullName }}</em></label>
              <label class="au-field"><span>Phone number</span>
                <input v-model.trim="form.phone" type="tel" placeholder="+91 98765 43210" autocomplete="tel" />
                <em v-if="formErrors.phone">{{ formErrors.phone }}</em></label>
              <label class="au-field au-span"><span>Email</span>
                <input v-model.trim="form.email" type="email" placeholder="you@company.com" autocomplete="email" />
                <em v-if="formErrors.email">{{ formErrors.email }}</em></label>
              <label class="au-field"><span>Company name</span>
                <input v-model.trim="form.companyName" type="text" placeholder="Your company" autocomplete="organization" />
                <em v-if="formErrors.companyName">{{ formErrors.companyName }}</em></label>
              <label class="au-field"><span>Company website</span>
                <input v-model.trim="form.companyWebsite" type="text" placeholder="yourbusiness.com" />
                <em v-if="formErrors.companyWebsite">{{ formErrors.companyWebsite }}</em></label>
              <label class="au-field au-span"><span>Industry</span>
                <select v-model="form.industry">
                  <option value="" disabled>Select your industry</option>
                  <option v-for="opt in industryOptions" :key="opt" :value="opt">{{ opt }}</option>
                </select>
                <em v-if="formErrors.industry">{{ formErrors.industry }}</em></label>
              <button class="au-btn au-btn-primary au-btn-lg au-span" type="submit" :disabled="formState === 'submitting'">
                <span v-if="formState !== 'submitting'">Start my free scan</span>
                <span v-else>Sending…</span>
              </button>
            </form>
          </template>

          <template v-else>
            <div class="au-modal-done">
              <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#ffd34d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M7.5 12.5l3 3 6-7" /></svg>
              <h3 id="auditModalTitle" class="au-modal-title">Thanks{{ form.fullName ? ", " + form.fullName.split(" ")[0] : "" }}.</h3>
              <p class="au-modal-sub">Starting your live scan for <strong>{{ form.companyWebsite }}</strong>. My personal review follows within 72 hours.</p>
              <p v-if="leadSaveWarning" class="au-note">{{ leadSaveWarning }}</p>
              <button class="au-btn au-btn-primary" type="button" @click="proceedToLiveCheck">See my live scan</button>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.au { --gold: #ffd34d; --ink: #080b0f; --card: #11161d; --line: rgba(255, 255, 255, 0.12); --muted: #a4afbc; --good: #3ddc97; --ok: #ffd34d; --poor: #ff6b5a;
  min-height: 100vh; background: var(--ink); color: #f2f4f7; overflow-x: clip; }
.au *, .au *::before, .au *::after { box-sizing: border-box; }
.au-wrap { width: min(1180px, 100%); margin: 0 auto; padding: 0 clamp(1.15rem, 4vw, 3rem); }
.au em { color: var(--gold); font-style: normal; }
.au-eyebrow { color: var(--gold); font-size: 0.72rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
.au-h2 { margin: 0.7rem 0 0; font-size: clamp(2rem, 4vw, 3.2rem); font-weight: 650; letter-spacing: -0.05em; line-height: 1.05; }
.au-lede { margin: 1rem 0 0; max-width: 46ch; color: var(--muted); font-size: 1rem; line-height: 1.7; }

/* buttons */
.au-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.55rem; padding: 0.85rem 1.4rem; border: 1px solid transparent; border-radius: 999px; font: inherit; font-size: 0.9rem; font-weight: 700; text-decoration: none; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s, background 0.2s; }
.au-btn-primary { background: var(--gold); color: var(--ink); }
.au-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(255, 211, 77, 0.25); }
.au-btn-primary:disabled { opacity: 0.6; cursor: wait; transform: none; }
.au-btn-ghost { border-color: var(--line); background: rgba(255, 255, 255, 0.04); color: #f2f4f7; }
.au-btn-ghost:hover { border-color: rgba(255, 211, 77, 0.5); }
.au-btn-lg { padding: 1rem 1.8rem; font-size: 0.95rem; }
.au-link { padding: 0; border: 0; background: none; color: var(--gold); font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }

/* hero */
.au-hero { position: relative; display: flex; align-items: center; min-height: 100vh; min-height: 100svh; padding: 7.5rem 0 3.5rem; overflow: hidden; }
.au-hero::before { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at 74% 48%, rgba(255, 211, 77, 0.1), transparent 55%), radial-gradient(ellipse at 10% 90%, rgba(60, 90, 140, 0.18), transparent 45%); pointer-events: none; }
.au-hero-stage { position: absolute; inset: 0 0 0 36%; }
.au-hero-grid { position: relative; z-index: 2; pointer-events: none; }
.au-panel { width: min(540px, 100%); pointer-events: auto; }
.au-title { margin: 1rem 0 0; font-size: clamp(2.6rem, 5vw, 4.5rem); font-weight: 650; letter-spacing: -0.06em; line-height: 1; }
.au-title-sm { margin-top: 0.9rem; font-size: clamp(1.8rem, 3vw, 2.5rem); letter-spacing: -0.045em; }
.au-title-sm span.is-good { color: var(--good); } .au-title-sm span.is-ok { color: var(--ok); } .au-title-sm span.is-poor { color: var(--poor); }
.au-url { display: flex; align-items: center; gap: 0.4rem; margin-top: 1.7rem; padding: 0.4rem 0.4rem 0.4rem 1.1rem; border: 1px solid var(--line); border-radius: 999px; background: rgba(13, 17, 22, 0.8); backdrop-filter: blur(10px); transition: border-color 0.2s, box-shadow 0.2s; }
.au-url:focus-within { border-color: rgba(255, 211, 77, 0.7); box-shadow: 0 0 0 4px rgba(255, 211, 77, 0.12); }
.au-url svg { flex: none; color: var(--muted); }
.au-url input { flex: 1; min-width: 0; padding: 0.6rem 0.4rem; border: 0; outline: 0; background: none; color: #fff; font: inherit; font-size: 0.95rem; }
.au-url input::placeholder { color: #7e8a98; }
.au-error { margin: 0.6rem 0 0 1rem; color: var(--poor); font-size: 0.82rem; }
.au-chips { display: flex; flex-wrap: wrap; gap: 0.5rem 1.2rem; margin: 1.4rem 0 0; padding: 0; list-style: none; color: var(--muted); font-size: 0.82rem; }
.au-chips li::before { content: ""; display: inline-block; width: 5px; height: 5px; margin: 0 0.5rem 0.12rem 0; border-radius: 50%; background: var(--gold); }

/* the readout in the middle of the instrument */
.au-core { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 0.2rem; text-align: center; pointer-events: none; text-shadow: 0 2px 24px rgba(0, 0, 0, 0.7); }
.au-core b { font-size: clamp(2.4rem, 4.4vw, 4rem); font-weight: 650; letter-spacing: -0.05em; line-height: 1; color: #fff; }
.au-core b.is-good { color: var(--good); } .au-core b.is-ok { color: var(--ok); } .au-core b.is-poor { color: var(--poor); }
.au-core small { color: #c3ccd7; font-size: 0.74rem; letter-spacing: 0.08em; text-transform: uppercase; }
.au-pulse { animation: auPulse 1.1s ease-in-out infinite; }
@keyframes auPulse { 50% { opacity: 0.3; } }
.au-hint { position: absolute; left: 50%; bottom: 1.2rem; transform: translateX(-50%); margin: 0; padding: 0.45rem 0.9rem; border: 1px solid var(--line); border-radius: 999px; background: rgba(8, 11, 15, 0.6); backdrop-filter: blur(8px); color: #c3ccd7; font-size: 0.78rem; white-space: nowrap; pointer-events: none; }

/* loading / result panels */
.au-chip { display: inline-flex; align-items: center; gap: 0.5rem; max-width: 100%; padding: 0.35rem 0.8rem; border: 1px solid var(--line); border-radius: 999px; background: rgba(13, 17, 22, 0.8); font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--gold); }
.au-dot-live { background: var(--good); box-shadow: 0 0 0 4px rgba(61, 220, 151, 0.18); }
.au-bar { height: 4px; margin-top: 1.6rem; overflow: hidden; border-radius: 99px; background: rgba(255, 255, 255, 0.1); }
.au-bar span { display: block; width: 40%; height: 100%; border-radius: 99px; background: var(--gold); animation: auBar 1.3s ease-in-out infinite; }
@keyframes auBar { from { transform: translateX(-100%); } to { transform: translateX(260%); } }
.au-result { padding: 1.4rem; border: 1px solid var(--line); border-radius: 1.4rem; background: rgba(13, 17, 22, 0.78); backdrop-filter: blur(14px); }
.au-result-top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.au-warn { margin-left: 0.5rem; padding: 0.2rem 0.6rem; border-radius: 99px; background: rgba(255, 107, 90, 0.14); color: var(--poor); font-size: 0.7rem; font-weight: 700; letter-spacing: 0; vertical-align: middle; }
.au-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; margin-top: 1.1rem; }
.au-tab { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 0.35rem; padding: 0.7rem 0.8rem 0.6rem; border: 1px solid var(--line); border-radius: 0.9rem; background: rgba(255, 255, 255, 0.03); color: #dfe5ec; font: inherit; text-align: left; cursor: pointer; transition: border-color 0.2s, background 0.2s, transform 0.2s; }
.au-tab:hover { transform: translateY(-2px); }
.au-tab.is-on { border-color: rgba(255, 211, 77, 0.7); background: rgba(255, 211, 77, 0.07); }
.au-tab-label { font-size: 0.78rem; color: var(--muted); }
.au-tab b { font-size: 1.15rem; letter-spacing: -0.03em; }
.au-tab b.is-good, .au-tab-bar i.is-good { color: var(--good); background-color: var(--good); } .au-tab b.is-ok, .au-tab-bar i.is-ok { color: var(--ok); background-color: var(--ok); } .au-tab b.is-poor, .au-tab-bar i.is-poor { color: var(--poor); background-color: var(--poor); }
.au-tab b { background: none !important; }
.au-tab-bar { grid-column: 1 / -1; height: 4px; overflow: hidden; border-radius: 99px; background: rgba(255, 255, 255, 0.1); }
.au-tab-bar i { display: block; height: 100%; border-radius: 99px; transition: width 0.2s; }
.au-detail { margin-top: 0.8rem; padding: 1rem 1.1rem; border-left: 3px solid var(--ok); border-radius: 0.3rem 0.9rem 0.9rem 0.3rem; background: rgba(255, 255, 255, 0.04); }
.au-detail.is-good { border-color: var(--good); } .au-detail.is-poor { border-color: var(--poor); }
.au-detail h3 { margin: 0; font-size: 1rem; }
.au-detail p { margin: 0.4rem 0 0; color: var(--muted); font-size: 0.88rem; line-height: 1.6; }
.au-detail .au-fix { margin: 0 0 0.35rem; color: var(--poor); font-size: 0.68rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; }
.au-facts { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.8rem 0 0; padding: 0; list-style: none; }
.au-facts li { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.3rem 0.65rem; border: 1px solid var(--line); border-radius: 99px; font-size: 0.78rem; color: #dfe5ec; }
.au-facts li.is-pass { color: var(--good); } .au-facts li.is-fail { color: var(--poor); }
.au-more { margin: 1rem 0 0; color: #8793a1; font-size: 0.8rem; line-height: 1.6; }
.au-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin-top: 1rem; }

/* panel swap */
.au-swap-enter-active, .au-swap-leave-active { transition: opacity 0.28s, transform 0.28s; }
.au-swap-enter-from { opacity: 0; transform: translateY(12px); } .au-swap-leave-to { opacity: 0; transform: translateY(-8px); }

/* how it works: sticky, scroll-driven */
.au-steps { position: relative; height: 300vh; }
.au-steps-sticky { position: sticky; top: 0; display: flex; align-items: center; height: 100vh; height: 100svh; overflow: hidden; }
.au-steps-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); align-items: center; gap: clamp(1.5rem, 5vw, 5rem); width: 100%; }
.au-step-list { display: grid; gap: 0.4rem; margin: 2rem 0 0; padding: 0; list-style: none; }
.au-step-list li { display: grid; grid-template-columns: auto 1fr; gap: 1.1rem; padding: 1rem 1.2rem; border: 1px solid transparent; border-radius: 1.1rem; opacity: 0.4; transition: opacity 0.4s, border-color 0.4s, background 0.4s, transform 0.4s; }
.au-step-list li.is-done { opacity: 0.65; }
.au-step-list li.is-on { opacity: 1; border-color: rgba(255, 211, 77, 0.4); background: rgba(255, 211, 77, 0.05); transform: translateX(6px); }
.au-step-n { color: var(--gold); font-size: 0.85rem; font-weight: 800; letter-spacing: 0.08em; padding-top: 0.2rem; }
.au-step-list h3 { margin: 0; font-size: 1.15rem; letter-spacing: -0.02em; }
.au-step-list p { margin: 0.35rem 0 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; }
.au-steps-stage { position: relative; height: min(64vh, 560px); }

/* faq */
.au-faq { padding: clamp(4rem, 9vw, 7rem) 0; border-top: 1px solid var(--line); }
.au-faq-grid { display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); gap: clamp(1.5rem, 5vw, 5rem); }
.au-faq-list details { border-bottom: 1px solid var(--line); }
.au-faq-list summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.15rem 0; font-size: 1.02rem; font-weight: 600; cursor: pointer; list-style: none; }
.au-faq-list summary::-webkit-details-marker { display: none; }
.au-faq-list summary svg { flex: none; color: var(--gold); transition: transform 0.25s; }
.au-faq-list details[open] summary svg { transform: rotate(45deg); }
.au-faq-list details p { margin: 0 0 1.2rem; max-width: 62ch; color: var(--muted); line-height: 1.7; }

/* close */
.au-close { padding: clamp(4.5rem, 9vw, 7.5rem) 0; border-top: 1px solid var(--line); text-align: center; background: radial-gradient(ellipse at 50% 100%, rgba(255, 211, 77, 0.1), transparent 60%); }
.au-close .au-lede { margin-inline: auto; margin-bottom: 1.8rem; }

/* modal */
.au-modal-overlay { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: 1rem; background: rgba(4, 6, 9, 0.78); backdrop-filter: blur(6px); overflow-y: auto; }
.au-modal { position: relative; width: min(560px, 100%); padding: 2rem; border: 1px solid var(--line); border-radius: 1.5rem; background: var(--card); box-shadow: 0 40px 100px rgba(0, 0, 0, 0.6); }
.au-modal-close { position: absolute; top: 1rem; right: 1rem; display: grid; width: 2.2rem; height: 2.2rem; place-items: center; border: 1px solid var(--line); border-radius: 50%; background: none; color: #dfe5ec; cursor: pointer; }
.au-modal-title { margin: 0; padding-right: 2.5rem; font-size: 1.5rem; letter-spacing: -0.04em; }
.au-modal-sub { margin: 0.5rem 0 0; color: var(--muted); line-height: 1.6; }
.au-form { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem; margin-top: 1.4rem; }
.au-span { grid-column: 1 / -1; }
.au-field { display: grid; gap: 0.35rem; font-size: 0.78rem; color: var(--muted); }
.au-field input, .au-field select { width: 100%; padding: 0.75rem 0.9rem; border: 1px solid var(--line); border-radius: 0.8rem; background: rgba(255, 255, 255, 0.04); color: #fff; font: inherit; font-size: 0.92rem; outline: 0; }
.au-field select option { color: #111; }
.au-field input:focus, .au-field select:focus { border-color: rgba(255, 211, 77, 0.7); box-shadow: 0 0 0 3px rgba(255, 211, 77, 0.12); }
.au-field em { color: var(--poor); font-size: 0.76rem; }
.au-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.au-modal-done { display: grid; justify-items: center; gap: 0.7rem; padding: 1rem 0; text-align: center; }
.au-modal-done .au-modal-title { padding: 0; }
.au-note { margin: 0; padding: 0.6rem 0.9rem; border-radius: 0.8rem; background: rgba(255, 211, 77, 0.1); color: #f1d98a; font-size: 0.82rem; }
.au-fade-enter-active, .au-fade-leave-active { transition: opacity 0.25s; } .au-fade-enter-from, .au-fade-leave-to { opacity: 0; }

@media (max-width: 960px) {
  .au-hero { flex-direction: column-reverse; justify-content: flex-end; align-items: stretch; padding-top: 5.5rem; }
  .au-hero-stage { position: relative; inset: auto; height: 46svh; min-height: 300px; }
  .au-hero-grid { padding-top: 0.5rem; }
  .au-panel { width: 100%; }
  .au-steps { height: 260vh; }
  .au-steps-grid { grid-template-columns: 1fr; gap: 0.5rem; }
  .au-steps-stage { order: -1; height: 38svh; }
  .au-step-list { margin-top: 1rem; } .au-step-list li { padding: 0.7rem 0.9rem; } .au-step-list p { display: none; } .au-step-list li.is-on p { display: block; }
  .au-faq-grid { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .au-url { flex-wrap: wrap; border-radius: 1.2rem; padding: 0.5rem; } .au-url .au-btn { width: 100%; }
  .au-tabs { grid-template-columns: 1fr; } .au-form { grid-template-columns: 1fr; } .au-modal { padding: 1.4rem; }
  .au-hint { white-space: normal; text-align: center; width: max-content; max-width: 88%; }
}
@media (prefers-reduced-motion: reduce) { .au-swap-enter-active, .au-swap-leave-active, .au-step-list li, .au-tab { transition: none; } .au-bar span, .au-pulse { animation: none; } }
</style>