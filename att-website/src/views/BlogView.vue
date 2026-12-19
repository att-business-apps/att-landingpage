<script setup>
import { computed, ref } from "vue";

// ── Post data ────────────────────────────────────────────────────────────────
// Newest first. `date` is ISO (used for <time>), `dateLabel` is what readers see.
const posts = [
  {
    slug: "website-maintenance-checklist",
    title: "A Practical Website Maintenance Checklist for Small Businesses",
    excerpt: "A monthly and quarterly routine for keeping your business website secure, accurate, fast, and ready to turn visits into enquiries.",
    category: "Web Design",
    date: "2026-09-29",
    dateLabel: "Sep 29, 2026",
    readTime: "7 min read",
    featured: true,
    link: "/blog/website-maintenance-checklist",
  },
  {
    slug: "ecommerce-checkout-improvements",
    title: "7 Checkout Improvements That Make Buying Easier",
    excerpt: "Reduce avoidable friction in your online store with clearer delivery details, simpler forms, trusted payment options, and a better mobile checkout.",
    category: "Growth",
    date: "2026-09-09",
    dateLabel: "Sep 9, 2026",
    readTime: "6 min read",
    featured: false,
    link: "/blog/ecommerce-checkout-improvements",
  },
  {
    slug: "website-brief-checklist",
    title: "How to Write a Website Brief Your Designer Can Actually Use",
    excerpt: "Get clearer proposals and fewer surprises by gathering the goals, content, audience details, and practical requirements before a website project starts.",
    category: "Strategy",
    date: "2026-08-29",
    dateLabel: "Aug 29, 2026",
    readTime: "7 min read",
    featured: false,
    link: "/blog/website-brief-checklist",
  },
  {
    slug: "website-losing-customers",
    title: "7 Signs Your Website Is Losing You Customers",
    excerpt:
      "It's rarely just 'looking dated.' Seven concrete, checkable signs your website is actively costing you leads - and what to fix first.",
    category: "Strategy",
    date: "2026-07-20",
    dateLabel: "Jul 20, 2026",
    readTime: "8 min read",
    featured: false,
    link: "/blog/website-losing-customers",
  },
  {
    slug: "freelancer-vs-design-studio-vs-agency",
    title: "Freelancer vs. Design Studio vs. Agency: Who Should Build Your Website?",
    excerpt:
      "A practical guide to choosing between a freelancer, a boutique design studio, or a large agency for your business website - matched to budget, timeline, and what you actually need.",
    category: "Strategy",
    date: "2026-07-02",
    dateLabel: "Jul 2, 2026",
    readTime: "6 min read",
    featured: false,
    link: "/blog/freelancer-vs-design-studio-vs-agency",
  },
  {
    slug: "how-much-does-a-website-cost-in-india",
    title: "How Much Does a Website Really Cost in 2026?",
    excerpt:
      "A transparent, no-fluff pricing guide - what actually drives the cost, how the build process works, and how to budget without overpaying.",
    category: "Pricing",
    date: "2026-06-20",
    dateLabel: "Jun 20, 2026",
    readTime: "9 min read",
    featured: false,
    link: "/blog/how-much-does-a-website-cost-in-india",
  },
  {
    slug: "signs-you-need-a-website-redesign",
    title: "7 Signs Your Website Is Quietly Costing You Customers",
    excerpt:
      "Slow load times and confusing navigation don't just annoy visitors - they show up directly in your enquiry numbers. Here's what to check first.",
    category: "Strategy",
    date: "2026-05-12",
    dateLabel: "May 12, 2026",
    readTime: "6 min read",
    featured: false,
    link: "/blog/signs-you-need-a-website-redesign",
  },
  {
    slug: "seo-basics-small-business-india",
    title: "SEO Basics Every Small Business in India Should Get Right",
    excerpt:
      "You don't need a huge budget to rank locally. These are the fundamentals that move the needle before you spend a rupee on ads.",
    category: "SEO",
    date: "2026-04-28",
    dateLabel: "Apr 28, 2026",
    readTime: "8 min read",
    featured: false,
    link: "/blog/seo-basics-small-business-india",
  },
  {
    slug: "landing-page-vs-full-website",
    title: "Landing Page vs. Full Website: Which Do You Actually Need?",
    excerpt:
      "One converts a single offer. The other builds long-term authority. Picking the wrong one wastes both time and budget.",
    category: "Strategy",
    date: "2026-03-09",
    dateLabel: "Mar 9, 2026",
    readTime: "5 min read",
    featured: false,
    link: "/blog/landing-page-vs-full-website",
  },
  {
    slug: "whatsapp-lead-gen-for-local-business",
    title: "Turning WhatsApp Into Your Best Lead Gen Channel",
    excerpt:
      "For local and service businesses in India, a WhatsApp-first contact flow often outperforms a traditional contact form. Here's how to set it up right.",
    category: "Growth",
    date: "2026-02-22",
    dateLabel: "Feb 22, 2026",
    readTime: "7 min read",
    featured: false,
    link: "/blog/whatsapp-lead-gen-for-local-business",
  },
  {
    slug: "website-red-flags-before-hiring",
    title: "12 Website Red Flags to Check Before You Hire Anyone",
    excerpt:
      "Hiring a web designer or agency? Learn the 12 warning signs that can save you from costly mistakes, poor-quality websites, and disappointing results.",
    category: "Web Design",
    date: "2026-02-04",
    dateLabel: "Feb 4, 2026",
    readTime: "7 min read",
    featured: false,
    link: "/blog/website-red-flags-before-hiring",
  },
  {
    slug: "how-long-should-a-website-take-to-build",
    title: "How Long Should a Website Actually Take to Build?",
    excerpt:
      "Real timelines for landing pages, multi-page sites, and custom builds - what determines how long it takes, what slows projects down, and how to read a timeline quote.",
    category: "Pricing",
    date: "2026-01-24",
    dateLabel: "Jan 24, 2026",
    readTime: "7 min read",
    featured: false,
    link: "/blog/how-long-should-a-website-take-to-build",
  },
  {
    slug: "before-you-hire-a-web-designer",
    title: "12 Questions to Ask Before You Hire a Web Designer",
    excerpt:
      "The right questions upfront save you from vague quotes, missed deadlines, and a site you don't actually own.",
    category: "Pricing",
    date: "2026-01-03",
    dateLabel: "Jan 3, 2026",
    readTime: "6 min read",
    featured: false,
    link: "/blog/before-you-hire-a-web-designer",
  },
];

const featured = posts.find((p) => p.featured) ?? posts[0];
const rest = posts.filter((p) => p !== featured);

// Per-topic look for the generated cover art (no image files needed).
const topicArt = {
  "Web Design": { a: "#ffd34d", b: "#ff8a3d", icon: "M4 5h16v11H4zM8 20h8M12 16v4" },
  Strategy: { a: "#7cc4ff", b: "#4a70a8", icon: "M4 18l5-6 4 3 7-9M15 6h5v5" },
  Pricing: { a: "#8ff0b8", b: "#2f9e6b", icon: "M7 6h10M7 10h10M9 6c5 0 5 8 0 8l6 5" },
  Growth: { a: "#ff9ac1", b: "#c2467d", icon: "M5 19V9M12 19V5M19 19v-7" },
  SEO: { a: "#c7a6ff", b: "#6b4bd1", icon: "M11 4a7 7 0 105 12l4 4M11 8v6M8 11h6" },
};
const cover = (slug) => new URL(`../assets/img/blog/${slug}.svg`, import.meta.url).href;
const artFor = (cat) => topicArt[cat] ?? topicArt["Web Design"];
const artStyle = (cat) => ({ "--art-a": artFor(cat).a, "--art-b": artFor(cat).b });

const categories = computed(() => {
  const counts = new Map();
  posts.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
  return [{ name: "All", count: posts.length }, ...[...counts].map(([name, count]) => ({ name, count }))];
});

const activeCategory = ref("All");
const query = ref("");

const results = computed(() => {
  const q = query.value.trim().toLowerCase();
  return rest.filter((p) => {
    if (activeCategory.value !== "All" && p.category !== activeCategory.value) return false;
    if (!q) return true;
    return `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q);
  });
});

// The featured post stays pinned above the grid unless a filter/search would exclude it.
const showFeatured = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (activeCategory.value !== "All" && featured.category !== activeCategory.value) return false;
  if (!q) return true;
  return `${featured.title} ${featured.excerpt} ${featured.category}`.toLowerCase().includes(q);
});

const totalShown = computed(() => results.value.length + (showFeatured.value ? 1 : 0));
const isFiltering = computed(() => activeCategory.value !== "All" || query.value.trim() !== "");

function reset() {
  activeCategory.value = "All";
  query.value = "";
}
</script>

<template>
  <main class="att-blog-idx-page">
    <!-- Hero -->
    <div class="att-blog-idx-hero-wrap">
      <header class="att-blog-idx-hero">
        <div class="att-blog-idx-hero-grid" aria-hidden="true"></div>
        <div class="att-blog-idx-hero-inner">
          <p class="att-blog-idx-eyebrow"><span aria-hidden="true"></span>Amortree Journal</p>
          <h1 class="att-blog-idx-title">Ideas on <em>design</em>, pricing &amp; growth</h1>
          <p class="att-blog-idx-dek">Straight-talking guides on web design, pricing and digital growth, written for founders and small business owners, not other agencies.</p>

          <label class="att-blog-idx-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <span class="att-blog-idx-sr">Search articles</span>
            <input v-model="query" type="search" placeholder="Search articles, e.g. cost, SEO, checkout" autocomplete="off" />
            <kbd v-if="!query" aria-hidden="true">{{ posts.length }} articles</kbd>
          </label>
        </div>
      </header>
    </div>

    <div class="att-blog-idx-body">
      <!-- Topics -->
      <div class="att-blog-idx-toolbar">
        <div class="att-blog-idx-filters" role="group" aria-label="Filter articles by topic">
          <button
            v-for="cat in categories"
            :key="cat.name"
            type="button"
            class="att-blog-idx-filter"
            :class="{ 'is-active': activeCategory === cat.name }"
            :aria-pressed="activeCategory === cat.name"
            @click="activeCategory = cat.name"
          >
            {{ cat.name }} <span>{{ cat.count }}</span>
          </button>
        </div>
        <p class="att-blog-idx-count" aria-live="polite">
          {{ totalShown }} {{ totalShown === 1 ? "article" : "articles" }}
          <button v-if="isFiltering" type="button" @click="reset">Clear filters</button>
        </p>
      </div>

      <!-- Featured -->
      <router-link v-if="showFeatured" :to="featured.link" class="att-blog-idx-featured" :style="artStyle(featured.category)">
        <div class="att-blog-idx-featured-art" aria-hidden="true">
          <img :src="cover(featured.slug)" :alt="featured.title" loading="eager" />
        </div>
        <div class="att-blog-idx-featured-content">
          <div class="att-blog-idx-badges">
            <span class="att-blog-idx-latest">Latest</span>
            <span class="att-blog-idx-cat">{{ featured.category }}</span>
          </div>
          <h2 class="att-blog-idx-featured-title">{{ featured.title }}</h2>
          <p class="att-blog-idx-featured-excerpt">{{ featured.excerpt }}</p>
          <div class="att-blog-idx-featured-foot">
            <span class="att-blog-idx-meta"><time :datetime="featured.date">{{ featured.dateLabel }}</time><i aria-hidden="true"></i>{{ featured.readTime }}</span>
            <span class="att-blog-idx-read">Read article <b aria-hidden="true"><svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></b></span>
          </div>
        </div>
      </router-link>

      <!-- Grid -->
      <div class="att-blog-idx-grid">
        <router-link v-for="post in results" :key="post.slug" :to="post.link" class="att-blog-idx-card" :style="artStyle(post.category)">
          <div class="att-blog-idx-card-thumb">
            <img :src="cover(post.slug)" alt="" loading="lazy" />
            <span>{{ post.readTime.replace(" read", "") }}</span>
          </div>
          <div class="att-blog-idx-card-body">
            <span class="att-blog-idx-cat att-blog-idx-cat--light">{{ post.category }}</span>
            <h3 class="att-blog-idx-card-title">{{ post.title }}</h3>
            <p class="att-blog-idx-card-excerpt">{{ post.excerpt }}</p>
            <div class="att-blog-idx-card-foot">
              <span class="att-blog-idx-meta"><time :datetime="post.date">{{ post.dateLabel }}</time></span>
              <span class="att-blog-idx-read">Read <b aria-hidden="true"><svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></b></span>
            </div>
          </div>
        </router-link>
      </div>

      <div v-if="!totalShown" class="att-blog-idx-empty">
        <strong>No articles match that.</strong>
        <span>Try a different word, or browse every topic.</span>
        <button type="button" @click="reset">Show all articles</button>
      </div>
    </div>

    <!-- CTA -->
    <div class="att-blog-idx-cta">
      <div class="att-blog-idx-cta-inner">
        <div>
          <p class="att-blog-idx-cta-title">Have a project in mind?</p>
          <p class="att-blog-idx-cta-sub">Get a free audit and a straight-up quote. No vague ranges, no pressure.</p>
        </div>
        <a href="/audit" class="att-blog-idx-cta-btn">Claim your free audit <span aria-hidden="true" class="att-ico-wrap"><svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></span></a>
      </div>
    </div>
  </main>
</template>

<style scoped>
.att-blog-idx-page { --gold: #ffd34d; --ink: #080b0f; min-height: 100vh; background: #f1f3f5; color: #334155; font-family: var(--font-secondary, "Google Sans Flex", Inter, system-ui, sans-serif); }
.att-blog-idx-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* hero */
.att-blog-idx-hero { position: relative; overflow: hidden; padding: clamp(8rem, 14vh, 10.5rem) clamp(1.25rem, 5vw, 4rem) clamp(3rem, 6vw, 4.5rem); background: url(../assets/img/lite-line.svg) center -8.625rem / cover no-repeat, radial-gradient(ellipse 60% 80% at 85% 0%, rgba(255, 211, 77, 0.13), transparent 62%), radial-gradient(ellipse 50% 70% at 0% 100%, rgba(74, 112, 168, 0.2), transparent 65%), var(--ink); }
.att-blog-idx-hero-grid { position: absolute; inset: 0; opacity: 0.12; background-image: linear-gradient(rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.09) 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: linear-gradient(180deg, #000, transparent 90%); mask-image: linear-gradient(180deg, #000, transparent 90%); pointer-events: none; }
.att-blog-idx-hero-inner { position: relative; max-width: 1200px; margin: 0 auto; }
.att-blog-idx-eyebrow { display: inline-flex; align-items: center; gap: 0.6rem; margin: 0 0 1.4rem; color: var(--gold); font-size: 0.75rem; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; }
.att-blog-idx-eyebrow span { width: 0.45rem; height: 0.45rem; border-radius: 50%; background: var(--gold); box-shadow: 0 0 16px rgba(255, 211, 77, 0.7); }
.att-blog-idx-title { max-width: 14ch; margin: 0; color: #f6f8fb; font-size: clamp(2.9rem, 7vw, 5.6rem); font-weight: 650; letter-spacing: -0.055em; line-height: 1; text-wrap: balance; }
.att-blog-idx-title em { color: var(--gold); font-family: var(--font-instrument, "Instrument Serif", Georgia, serif); font-size: 1.1em; font-style: italic; font-weight: 400; letter-spacing: -0.03em; }
.att-blog-idx-dek { max-width: 40rem; margin: 1.4rem 0 0; color: #aeb9c7; font-size: clamp(1rem, 1.3vw, 1.18rem); line-height: 1.7; }
.att-blog-idx-search { position: relative; display: flex; align-items: center; gap: 0.75rem; max-width: 34rem; margin-top: 2.2rem; padding: 0 1.1rem; border: 1px solid rgba(255,255,255,.16); border-radius: 999px; background: rgba(255,255,255,.06); color: #9ba7b6; backdrop-filter: blur(10px); transition: border-color .2s, background .2s; }
.att-blog-idx-search:focus-within { border-color: var(--gold); background: rgba(255,255,255,.09); }
.att-blog-idx-search input { flex: 1; min-width: 0; height: 3.4rem; border: 0; outline: 0; background: none; color: #f6f8fb; font: inherit; font-size: 0.98rem; }
.att-blog-idx-search input::placeholder { color: #7f8b9a; }
.att-blog-idx-search kbd { padding: 0.2rem 0.6rem; border-radius: 999px; background: rgba(255,255,255,.08); color: #9ba7b6; font: inherit; font-size: 0.72rem; font-weight: 700; white-space: nowrap; }

/* body */
.att-blog-idx-body { max-width: calc(1200px + 2 * clamp(1.25rem, 5vw, 4rem)); margin: 0 auto; padding: clamp(1.75rem, 4vw, 3rem) clamp(1.25rem, 5vw, 4rem) clamp(3rem, 6vw, 5rem); }
.att-blog-idx-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.75rem; }
.att-blog-idx-filters { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.att-blog-idx-filter { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.55rem 1rem; border: 1px solid #dde2e8; border-radius: 999px; background: #fff; color: #475569; font: inherit; font-size: 0.86rem; font-weight: 600; cursor: pointer; transition: all .18s ease; }
.att-blog-idx-filter span { color: #94a3b8; font-size: 0.74rem; font-weight: 700; }
.att-blog-idx-filter:hover { border-color: #b8c0ca; color: #0b0f14; }
.att-blog-idx-filter.is-active { border-color: var(--ink); background: var(--ink); color: #fff; }
.att-blog-idx-filter.is-active span { color: var(--gold); }
.att-blog-idx-count { display: flex; align-items: center; gap: 0.9rem; margin: 0; color: #64748b; font-size: 0.86rem; font-weight: 600; }
.att-blog-idx-count button { padding: 0; border: 0; background: none; color: #0b0f14; font: inherit; font-weight: 700; text-decoration: underline; text-decoration-color: var(--gold); text-decoration-thickness: 2px; text-underline-offset: 3px; cursor: pointer; }

/* shared bits */
.att-blog-idx-cat { display: inline-block; padding: 0.3rem 0.75rem; border-radius: 999px; background: rgba(255,255,255,.12); color: #fff; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
.att-blog-idx-cat--light { background: #fff4c7; color: #6b4e00; }
.att-blog-idx-meta { display: inline-flex; align-items: center; gap: 0.6rem; font-size: 0.82rem; font-weight: 600; }
.att-blog-idx-meta i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: 0.6; }
.att-blog-idx-read { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.86rem; font-weight: 700; }
.att-ico { width: 1em; height: 1em; flex: none; vertical-align: -0.125em; }
.att-blog-idx-read b { display: inline-block; font-weight: 700; transition: transform .2s ease; }
a.att-blog-idx-featured:hover .att-blog-idx-read b,
a.att-blog-idx-card:hover .att-blog-idx-read b { transform: translateX(5px); }

/* featured */
.att-blog-idx-featured { position: relative; display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); margin-bottom: 1.75rem; overflow: hidden; border-radius: 1.6rem; background: var(--ink); color: #fff; text-decoration: none; box-shadow: 0 24px 60px rgba(8, 11, 15, 0.18); transition: transform .3s ease, box-shadow .3s ease; }
.att-blog-idx-featured:hover { color: #fff; transform: translateY(-3px); box-shadow: 0 32px 70px rgba(8, 11, 15, 0.26); }
.att-blog-idx-featured-art { position: relative; display: grid; min-height: 18rem; place-items: center; overflow: hidden; background: radial-gradient(circle at 30% 20%, var(--art-a), transparent 60%), linear-gradient(135deg, var(--art-b), #0d1218 85%); color: rgba(255,255,255,.92); }
.att-blog-idx-featured-art::before { content: ""; position: absolute; inset: 0; opacity: .2; background-image: linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px); background-size: 38px 38px; -webkit-mask-image: radial-gradient(circle, #000, transparent 75%); mask-image: radial-gradient(circle, #000, transparent 75%); }
.att-blog-idx-featured-art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.att-blog-idx-featured-art::before { display: none; }
.att-blog-idx-featured-content { display: flex; flex-direction: column; justify-content: center; gap: 1rem; padding: clamp(1.75rem, 4vw, 3.2rem); }
.att-blog-idx-badges { display: flex; align-items: center; gap: 0.5rem; }
.att-blog-idx-latest { padding: 0.3rem 0.75rem; border-radius: 999px; background: var(--gold); color: #0b0f14; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
.att-blog-idx-featured-title { margin: 0; color: #f6f8fb; font-size: clamp(1.7rem, 3vw, 2.5rem); font-weight: 650; letter-spacing: -0.035em; line-height: 1.12; text-wrap: balance; }
.att-blog-idx-featured-excerpt { max-width: 38rem; margin: 0; color: #a7b2c0; font-size: 1.02rem; line-height: 1.7; }
.att-blog-idx-featured-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 0.6rem; padding-top: 1.2rem; border-top: 1px solid rgba(255,255,255,.1); }
.att-blog-idx-featured-foot .att-blog-idx-meta { color: #8f9baa; }
.att-blog-idx-featured-foot .att-blog-idx-read { color: var(--gold); }

/* grid */
.att-blog-idx-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.4rem; }
.att-blog-idx-card { display: flex; flex-direction: column; overflow: hidden; border: 1px solid #e1e5ea; border-radius: 1.3rem; background: #fff; color: inherit; text-decoration: none; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
.att-blog-idx-card:hover { border-color: #d3d9e0; color: inherit; transform: translateY(-4px); box-shadow: 0 22px 44px rgba(15, 23, 42, 0.1); }
.att-blog-idx-card-thumb { position: relative; display: block; aspect-ratio: 1200 / 630; place-items: center; overflow: hidden; background: radial-gradient(circle at 25% 15%, var(--art-a), transparent 62%), linear-gradient(135deg, var(--art-b), #0d1218 95%); color: rgba(255,255,255,.92); }
.att-blog-idx-card-thumb::before { content: ""; position: absolute; inset: 0; opacity: .18; background-image: linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px); background-size: 30px 30px; -webkit-mask-image: radial-gradient(circle, #000, transparent 78%); mask-image: radial-gradient(circle, #000, transparent 78%); }
.att-blog-idx-card-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease; }
.att-blog-idx-card:hover .att-blog-idx-card-thumb img { transform: scale(1.05); }
.att-blog-idx-card-thumb::before { display: none; }
.att-blog-idx-card-thumb span { position: absolute; right: 0.8rem; bottom: 0.7rem; padding: 0.2rem 0.6rem; border-radius: 999px; background: rgba(8, 11, 15, 0.55); color: #fff; font-size: 0.7rem; font-weight: 700; backdrop-filter: blur(6px); }
.att-blog-idx-card-body { display: flex; flex: 1; flex-direction: column; align-items: flex-start; gap: 0.75rem; padding: 1.35rem 1.4rem 1.3rem; }
.att-blog-idx-card-title { margin: 0; color: #0b0f14; font-size: 1.15rem; font-weight: 650; letter-spacing: -0.022em; line-height: 1.3; }
.att-blog-idx-card-excerpt { display: -webkit-box; margin: 0; overflow: hidden; color: #5b6778; font-size: 0.92rem; line-height: 1.62; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.att-blog-idx-card-foot { display: flex; width: 100%; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 0.95rem; border-top: 1px solid #edf0f3; }
.att-blog-idx-card-foot .att-blog-idx-meta { color: #7b8797; }
.att-blog-idx-card-foot .att-blog-idx-read { color: #0b0f14; }

/* empty */
.att-blog-idx-empty { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 4rem 1rem; border: 1px dashed #c9d0d8; border-radius: 1.3rem; background: #fff; text-align: center; }
.att-blog-idx-empty strong { color: #0b0f14; font-size: 1.15rem; }
.att-blog-idx-empty button { margin-top: 0.6rem; padding: 0.65rem 1.3rem; border: 0; border-radius: 999px; background: var(--ink); color: #fff; font: inherit; font-size: 0.86rem; font-weight: 700; cursor: pointer; }

/* cta */
.att-blog-idx-cta { padding: 3rem clamp(1.25rem, 5vw, 4rem); background: var(--ink); }
.att-blog-idx-cta-inner { display: flex; max-width: 1200px; margin: 0 auto; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.5rem; }
.att-blog-idx-cta-title { margin: 0 0 0.3rem; color: #f6f8fb; font-size: clamp(1.4rem, 2.6vw, 2rem); font-weight: 650; letter-spacing: -0.03em; }
.att-blog-idx-cta-sub { margin: 0; color: #9ba7b6; }
.att-blog-idx-cta-btn { display: inline-flex; align-items: center; gap: 0.6rem; padding: 0.95rem 1.7rem; border-radius: 999px; background: var(--gold); color: #0b0f14; font-size: 0.92rem; font-weight: 700; text-decoration: none; transition: transform .2s, box-shadow .2s; }
.att-blog-idx-cta-btn:hover { color: #0b0f14; transform: translateY(-2px); box-shadow: 0 10px 28px rgba(255, 211, 77, 0.25); }

.att-blog-idx-page a:focus-visible, .att-blog-idx-page button:focus-visible { outline: 2px solid #b88700; outline-offset: 3px; }

@media (prefers-reduced-motion: no-preference) {
  .att-blog-idx-card { animation: blogRise .6s cubic-bezier(.2,.7,.2,1) backwards; }
  .att-blog-idx-card:nth-child(3n+2) { animation-delay: .06s; }
  .att-blog-idx-card:nth-child(3n) { animation-delay: .12s; }
  @keyframes blogRise { from { opacity: 0; transform: translateY(18px); } }
}
@media (max-width: 1024px) { .att-blog-idx-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 820px) {
  .att-blog-idx-featured { grid-template-columns: 1fr; }
  .att-blog-idx-featured-art { min-height: 11rem; }
}
@media (max-width: 600px) {
  .att-blog-idx-grid { grid-template-columns: 1fr; }
  .att-blog-idx-filters { flex-wrap: nowrap; margin-inline: calc(clamp(1.25rem, 5vw, 4rem) * -1); padding-inline: clamp(1.25rem, 5vw, 4rem); overflow-x: auto; scrollbar-width: none; }
  .att-blog-idx-filter { flex: none; }
  .att-blog-idx-toolbar { display: grid; grid-template-columns: minmax(0, 1fr); }
  .att-blog-idx-search kbd { display: none; }
  .att-blog-idx-cta-inner { flex-direction: column; align-items: flex-start; }
}
</style>
